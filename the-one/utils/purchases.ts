// In-app purchases (App Store / Google Play) for courses and custom programs.
//
// Only the iOS / Android app buys through the store; the browser keeps the web
// checkout. The app never grants a course itself: after the store sheet
// succeeds it sends the signed proof (StoreKit 2 JWS or Play purchase token) to
// the verifyPurchase function, which checks it with Apple / Google and adds the
// course to the user's enrolledCourseIds. Only then is the store transaction
// finished, so a purchase whose check failed (no signal, server down) comes
// back from the store on the next launch and is checked again.

import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE, type Transaction } from '@capgo/native-purchases';
import { getApp } from 'firebase/app';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { Course } from '../types';
import { accountTokenForUid } from './purchaseToken';

export type StorePlatform = 'ios' | 'android';

/** Consumable store product for custom programs (they can be bought again). */
export const CUSTOM_PRODUCT_ID = 'custom_program';

/** Checkout ids of custom programs: `custom-<disciplineId>`. */
export const isCustomCheckoutId = (id: string | null | undefined): boolean => !!id && id.startsWith('custom-');

/** Event fired after the server granted something, so screens re-read the user's enrollments. */
export const ENROLLMENT_EVENT = 'theone:enrollment-changed';

/**
 * - 'web': a normal browser — the web checkout applies.
 * - 'store': the iOS / Android app with the purchases plugin — buy through the store.
 * - 'needs-update': an app build from before in-app purchases — it must be updated to buy.
 */
export type PurchaseMode = 'web' | 'store' | 'needs-update';

export function purchaseMode(): PurchaseMode {
  if (!Capacitor.isNativePlatform()) return 'web';
  const p = Capacitor.getPlatform();
  if (p !== 'ios' && p !== 'android') return 'web';
  return Capacitor.isPluginAvailable('NativePurchases') ? 'store' : 'needs-update';
}

/** True inside the iOS / Android app, whether or not the build can buy yet. */
export const isNativeApp = (): boolean => purchaseMode() !== 'web';

export function storePlatform(): StorePlatform | null {
  const p = Capacitor.getPlatform();
  return p === 'ios' || p === 'android' ? p : null;
}

/** Store product ids: lowercase letters, digits, `_` and `.`. */
export function sanitizeProductId(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '_').replace(/^[_.]+/, '').slice(0, 100);
}

/** Suggested product id for a course: `course_<courseId>`. */
export const defaultCourseProductId = (courseId: string): string => sanitizeProductId(`course_${courseId}`);

/** The course's product id on this device's store, or null if none is set (not for sale in the app). */
export function courseProductId(course: Pick<Course, 'iosProductId' | 'androidProductId'> | null | undefined, platform = storePlatform()): string | null {
  if (!course || !platform) return null;
  const id = (platform === 'ios' ? course.iosProductId : course.androidProductId)?.trim();
  return id ? id : null;
}

/** Custom programs: the discipline's own product if it names one, else custom_program. */
export function customProductId(discipline: { iosProductId?: string; androidProductId?: string } | null | undefined, platform = storePlatform()): string {
  return courseProductId(discipline, platform) ?? CUSTOM_PRODUCT_ID;
}

// ── Store products ───────────────────────────────────────────────────────

export interface StoreProduct {
  id: string;
  /** Localized price from the store, e.g. "$4.99" or "4.99 US$". */
  priceString: string;
  title: string;
}

export type ProductLookup = { kind: 'found'; product: StoreProduct } | { kind: 'missing' } | { kind: 'offline' } | { kind: 'error' };

interface PluginError { code?: string; message?: string }
const asPluginError = (e: unknown): PluginError => (typeof e === 'object' && e !== null ? (e as PluginError) : { message: String(e) });

const NETWORK_CODES = new Set(['NETWORK_ERROR', 'SERVICE_UNAVAILABLE', 'SERVICE_TIMEOUT', 'SERVICE_DISCONNECTED', 'BILLING_SETUP_TIMEOUT']);
const looksOffline = (e: PluginError): boolean =>
  (typeof navigator !== 'undefined' && navigator.onLine === false) ||
  NETWORK_CODES.has(e.code ?? '') ||
  /network|internet|offline|not connected|timed out/i.test(e.message ?? '');

/** Fetches one store product (consumable custom program or a non-consumable course). */
export async function fetchStoreProduct(productId: string): Promise<ProductLookup> {
  if (purchaseMode() !== 'store') return { kind: 'error' };
  try {
    const { products } = await NativePurchases.getProducts({ productIdentifiers: [productId], productType: PURCHASE_TYPE.INAPP });
    const p = products.find(x => x.identifier === productId) ?? products[0];
    if (!p) return { kind: 'missing' };
    return { kind: 'found', product: { id: p.identifier, priceString: p.priceString, title: p.title } };
  } catch (err) {
    const e = asPluginError(err);
    if (e.code === 'PRODUCT_NOT_FOUND' || e.code === 'ITEM_UNAVAILABLE' || /not found|cannot find/i.test(e.message ?? '')) return { kind: 'missing' };
    if (looksOffline(e)) return { kind: 'offline' };
    console.warn('[iap] getProducts failed', e.code, e.message);
    return { kind: 'error' };
  }
}

// ── Server verification ──────────────────────────────────────────────────

interface VerifyRequest {
  platform: StorePlatform;
  courseId?: string;
  productId: string;
  jws?: string;
  purchaseToken?: string;
}

export interface VerifyResult {
  status: 'granted' | 'already' | 'pending';
  courseId?: string;
  enrolledId?: string;
  isCustom?: boolean;
  acknowledged?: boolean;
}

function callVerify(req: VerifyRequest): Promise<VerifyResult> {
  const call = httpsCallable<VerifyRequest, VerifyResult>(getFunctions(getApp(), 'me-central1'), 'verifyPurchase', { timeout: 45000 });
  return call(req).then(r => r.data);
}

export type PurchaseErrorReason =
  | 'offline'          // no connection to the store or our server
  | 'not-available'    // product not in the store (yet)
  | 'billing-unavailable' // store payments off on this device / account
  | 'other-account'    // the purchase is linked to another account
  | 'verify-failed'    // paid, but our server could not confirm it yet (retried later)
  | 'sign-in'          // signed out, or the session does not match
  | 'unknown';

function serverErrorReason(err: unknown): PurchaseErrorReason {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'functions/already-exists') return 'other-account';
  if (code === 'functions/unauthenticated') return 'sign-in';
  if (code === 'functions/unavailable' || code === 'functions/deadline-exceeded' || (code === 'functions/internal' && navigator.onLine === false)) return 'offline';
  return 'verify-failed';
}

/** Finish the store transaction once the server has granted it. */
async function finishTransaction(platform: StorePlatform, tx: Transaction, consumable: boolean, serverAcknowledged: boolean | undefined): Promise<void> {
  try {
    if (platform === 'ios') {
      await NativePurchases.finishTransaction({ transactionId: tx.transactionId });
    } else if (!serverAcknowledged && tx.purchaseToken) {
      if (consumable) await NativePurchases.consumePurchase({ purchaseToken: tx.purchaseToken });
      else await NativePurchases.acknowledgePurchase({ purchaseToken: tx.purchaseToken });
    }
  } catch (e) {
    console.warn('[iap] finishing the transaction failed', asPluginError(e).message);
  }
}

/** Custom purchases remember which discipline they were for, in case they are recovered later. */
const PENDING_KEY = 'theone_iap_pending';
function rememberPending(productId: string, courseId: string): void {
  try {
    const map = JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') as Record<string, string>;
    map[productId] = courseId;
    localStorage.setItem(PENDING_KEY, JSON.stringify(map));
  } catch { /* storage full or blocked: recovery then needs a retry from the screen */ }
}
function pendingCourseFor(productId: string): string | undefined {
  try {
    return (JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') as Record<string, string>)[productId];
  } catch {
    return undefined;
  }
}
function forgetPending(productId: string): void {
  try {
    const map = JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') as Record<string, string>;
    delete map[productId];
    localStorage.setItem(PENDING_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}

const inFlight = new Set<string>();

/** Sends one store transaction to the server, then finishes it. */
async function verifyTransaction(platform: StorePlatform, tx: Transaction, courseId: string | undefined): Promise<VerifyResult> {
  const productId = tx.productIdentifier;
  const consumable = isCustomCheckoutId(courseId) || productId === CUSTOM_PRODUCT_ID;
  const result = await callVerify({
    platform,
    productId,
    courseId,
    jws: platform === 'ios' ? tx.jwsRepresentation : undefined,
    purchaseToken: platform === 'android' ? tx.purchaseToken : undefined,
  });
  if (result.status === 'granted' || result.status === 'already') {
    await finishTransaction(platform, tx, consumable || result.isCustom === true, result.acknowledged);
    if (consumable) forgetPending(productId);
    window.dispatchEvent(new CustomEvent(ENROLLMENT_EVENT));
  }
  return result;
}

// ── Buying ───────────────────────────────────────────────────────────────

export type BuyOutcome =
  | { kind: 'success'; enrolledId: string; isCustom: boolean }
  | { kind: 'cancelled' }
  | { kind: 'pending' }
  | { kind: 'error'; reason: PurchaseErrorReason };

/**
 * Buys a course (`courseId`) or custom program (`custom-<id>`) with the store
 * and has the server verify it.
 */
export async function buyWithStore(courseId: string, productId: string, currentUserId: string, onVerifying?: () => void): Promise<BuyOutcome> {
  const platform = storePlatform();
  if (purchaseMode() !== 'store' || !platform) return { kind: 'error', reason: 'unknown' };
  const uid = auth.currentUser?.uid;
  // The purchase is granted to the signed-in Firebase account; refuse if the
  // screen shows someone else (admin "view as user").
  if (!uid || uid !== currentUserId) return { kind: 'error', reason: 'sign-in' };
  if (navigator.onLine === false) return { kind: 'error', reason: 'offline' };

  const custom = isCustomCheckoutId(courseId);
  if (custom) rememberPending(productId, courseId);

  let tx: Transaction;
  try {
    tx = await NativePurchases.purchaseProduct({
      productIdentifier: productId,
      productType: PURCHASE_TYPE.INAPP,
      quantity: 1,
      appAccountToken: await accountTokenForUid(uid),
      // Finish only after the server granted it.
      autoAcknowledgePurchases: false,
      isConsumable: false,
    });
  } catch (err) {
    const e = asPluginError(err);
    const msg = e.message ?? '';
    if (e.code === 'USER_CANCELED' || /cancel/i.test(msg)) return { kind: 'cancelled' };
    if (e.code === 'PURCHASE_PENDING' || /pending|deferred/i.test(msg)) return { kind: 'pending' };
    if (e.code === 'ITEM_ALREADY_OWNED') {
      // Android: bought before (maybe from another account on this device) — check the existing purchase.
      const restored = await restoreOne(platform, productId, courseId);
      return restored ?? { kind: 'error', reason: 'unknown' };
    }
    if (e.code === 'BILLING_UNAVAILABLE' || e.code === 'FEATURE_NOT_SUPPORTED') return { kind: 'error', reason: 'billing-unavailable' };
    if (e.code === 'PRODUCT_NOT_FOUND' || e.code === 'ITEM_UNAVAILABLE' || /cannot find product|not found/i.test(msg)) return { kind: 'error', reason: 'not-available' };
    if (looksOffline(e)) return { kind: 'error', reason: 'offline' };
    console.warn('[iap] purchase failed', e.code, msg);
    return { kind: 'error', reason: 'unknown' };
  }

  if (platform === 'android' && tx.purchaseState && tx.purchaseState !== '1') return { kind: 'pending' };

  inFlight.add(tx.transactionId);
  onVerifying?.();
  try {
    const result = await verifyTransaction(platform, tx, courseId);
    if (result.status === 'pending') return { kind: 'pending' };
    return { kind: 'success', enrolledId: result.enrolledId ?? courseId, isCustom: result.isCustom === true };
  } catch (err) {
    console.warn('[iap] verification failed', (err as { code?: string })?.code, (err as Error)?.message);
    return { kind: 'error', reason: serverErrorReason(err) };
  } finally {
    inFlight.delete(tx.transactionId);
  }
}

/** Android "already owned": find that purchase on the device and verify it. */
async function restoreOne(platform: StorePlatform, productId: string, courseId: string): Promise<BuyOutcome | null> {
  try {
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP });
    const tx = purchases.find(p => p.productIdentifier === productId);
    if (!tx) return null;
    const result = await verifyTransaction(platform, tx, courseId);
    if (result.status === 'pending') return { kind: 'pending' };
    return { kind: 'success', enrolledId: result.enrolledId ?? courseId, isCustom: result.isCustom === true };
  } catch (err) {
    return { kind: 'error', reason: serverErrorReason(err) };
  }
}

/** Free course in the app: the server enrolls it (the client no longer writes enrollments there). */
export async function enrollFree(courseId: string): Promise<BuyOutcome> {
  if (navigator.onLine === false) return { kind: 'error', reason: 'offline' };
  try {
    const call = httpsCallable<{ courseId: string }, { status: string }>(getFunctions(getApp(), 'me-central1'), 'enrollFreeCourse', { timeout: 30000 });
    await call({ courseId });
    window.dispatchEvent(new CustomEvent(ENROLLMENT_EVENT));
    return { kind: 'success', enrolledId: courseId, isCustom: false };
  } catch (err) {
    return { kind: 'error', reason: serverErrorReason(err) };
  }
}

// ── Restore ──────────────────────────────────────────────────────────────

export interface RestoreSummary {
  restored: number;
  otherAccount: number;
  failed: number;
  error?: PurchaseErrorReason;
}

/**
 * "Restore purchases": asks the store for everything this store account owns
 * and has the server re-check each course purchase.
 */
export async function restoreStorePurchases(currentUserId: string): Promise<RestoreSummary> {
  const summary: RestoreSummary = { restored: 0, otherAccount: 0, failed: 0 };
  const platform = storePlatform();
  if (purchaseMode() !== 'store' || !platform) return { ...summary, error: 'unknown' };
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== currentUserId) return { ...summary, error: 'sign-in' };
  if (navigator.onLine === false) return { ...summary, error: 'offline' };

  let purchases: Transaction[];
  try {
    await NativePurchases.restorePurchases();
    ({ purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP, onlyCurrentEntitlements: true }));
  } catch (err) {
    const e = asPluginError(err);
    if (/cancel/i.test(e.message ?? '') || e.code === 'USER_CANCELED') return summary;
    return { ...summary, error: looksOffline(e) ? 'offline' : 'unknown' };
  }

  for (const tx of purchases) {
    // Custom programs are consumable: they are not restorable.
    if (tx.productIdentifier === CUSTOM_PRODUCT_ID) continue;
    if (platform === 'android' && tx.purchaseState && tx.purchaseState !== '1') continue; // Android: 1 = purchased
    if (platform === 'ios' && tx.revocationDate) continue;
    try {
      const r = await verifyTransaction(platform, tx, undefined);
      if (r.status === 'granted' || r.status === 'already') summary.restored++;
    } catch (err) {
      const reason = serverErrorReason(err);
      if (reason === 'other-account') summary.otherAccount++;
      else if ((err as { code?: string })?.code === 'functions/not-found') continue; // not one of our courses
      else summary.failed++;
    }
  }
  return summary;
}

// ── Recovery ─────────────────────────────────────────────────────────────

let listenerStarted = false;

async function recoverTransaction(tx: Transaction): Promise<void> {
  const platform = storePlatform();
  const uid = auth.currentUser?.uid;
  if (!platform || !uid || inFlight.has(tx.transactionId) || tx.verificationError) return;
  if (platform === 'android' && tx.purchaseState && tx.purchaseState !== '1') return; // still pending
  const courseId = tx.productIdentifier === CUSTOM_PRODUCT_ID ? pendingCourseFor(tx.productIdentifier) : undefined;
  if (tx.productIdentifier === CUSTOM_PRODUCT_ID && !courseId) return; // unknown discipline: leave it for support
  inFlight.add(tx.transactionId);
  try {
    await verifyTransaction(platform, tx, courseId);
  } catch (err) {
    console.warn('[iap] recovery failed, will retry later', (err as { code?: string })?.code);
  } finally {
    inFlight.delete(tx.transactionId);
  }
}

/**
 * Picks up purchases that finished outside the buy button: Ask to Buy / Play
 * pending payments approved later, and purchases whose verification failed
 * last time. Safe to call from every screen that sells; runs once.
 */
export function startPurchaseRecovery(): void {
  if (listenerStarted || purchaseMode() !== 'store') return;
  listenerStarted = true;
  void (async () => {
    try {
      // Native config sets this too (capacitor.config.ts); the call covers older configs.
      await NativePurchases.configure({ autoFinishTransactions: false });
    } catch { /* older plugin builds: purchaseProduct still runs unfinished */ }
    try {
      await NativePurchases.addListener('transactionUpdated', tx => { void recoverTransaction(tx); });
    } catch (e) {
      console.warn('[iap] listener failed', asPluginError(e).message);
    }
    try {
      const { transactions } = await NativePurchases.getUnfinishedTransactions();
      for (const tx of transactions) await recoverTransaction(tx);
    } catch { /* nothing to recover, or the store is unreachable: next launch */ }
  })();
}

/** Re-reads the user's enrolled courses from Firestore (the server just changed them). */
export async function readEnrolledCourseIds(userId: string): Promise<string[] | null> {
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    const ids = snap.data()?.enrolledCourseIds;
    return Array.isArray(ids) ? (ids as string[]) : [];
  } catch {
    return null;
  }
}

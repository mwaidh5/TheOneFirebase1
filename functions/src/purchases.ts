// In-app purchases (App Store / Google Play) for The One Training app.
//
// The app buys a course with StoreKit 2 or Play Billing, then calls
// `verifyPurchase` with the signed proof. Only this server grants access: it
// verifies the proof with Apple / Google, records the purchase in `purchases`,
// and adds the course to users/{uid}.enrolledCourseIds.
//
// Owner setup (see the PR / report for the full steps):
// - APPLE_APP_ID: the numeric Apple ID of the app in App Store Connect
//   (App Information > Apple ID), default 6777401855 (from codemagic.yaml).
//   Needed for Production (App Store) purchases; Sandbox / TestFlight
//   purchases verify without it.
// - Google Play: invite this project's default compute service account
//   (<project-number>-compute@developer.gserviceaccount.com) in Play Console >
//   Users and permissions, with "View financial data" and "Manage orders".

import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onMessagePublished } from 'firebase-functions/v2/pubsub';
import { defineString } from 'firebase-functions/params';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue, Firestore, DocumentReference } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { JWSTransactionDecodedPayload, SignedDataVerifier } from '@apple/app-store-server-library';
import {
  APP_ID,
  StorePlatform,
  androidPurchaseState,
  checkAccountToken,
  courseProductId,
  customDisciplineId,
  customProductId,
  decideLink,
  isCustomCheckoutId,
  priceFromMilli,
  productField,
  purchaseDocId,
} from './purchasesLogic';

const REGION = 'me-central1';

/**
 * Numeric Apple ID of the app (App Store Connect > App Information > Apple ID).
 * The default is the id codemagic.yaml publishes to (APP_STORE_APP_ID); set the
 * param (functions/.env.<projectId> or the deploy prompt) if that ever changes.
 */
const APPLE_APP_ID = defineString('APPLE_APP_ID', {
  default: '6777401855',
  description: 'Numeric Apple ID of The One Training in App Store Connect (App Information > Apple ID). Needed to verify App Store (Production) purchases.',
});

/** Pub/Sub topic that Google Play Real-time developer notifications publish to. */
const PLAY_RTDN_TOPIC = 'play-billing';

function db(): Firestore {
  if (!getApps().length) initializeApp();
  return getFirestore();
}

// ── Apple ────────────────────────────────────────────────────────────────

let appleRoots: Buffer[] | null = null;
function appleRootCertificates(): Buffer[] {
  if (!appleRoots) {
    // functions/certs, next to lib/ after the build.
    const dir = join(__dirname, '..', 'certs');
    appleRoots = ['AppleRootCA-G3.cer', 'AppleRootCA-G2.cer'].map(f => readFileSync(join(dir, f)));
  }
  return appleRoots;
}

const verifiers = new Map<string, SignedDataVerifier>();

async function appleVerifier(environment: 'Production' | 'Sandbox'): Promise<SignedDataVerifier> {
  const cached = verifiers.get(environment);
  if (cached) return cached;
  const lib = await import('@apple/app-store-server-library');
  let verifier: SignedDataVerifier;
  if (environment === 'Production') {
    const appAppleId = Number(APPLE_APP_ID.value());
    if (!Number.isInteger(appAppleId) || appAppleId <= 0) {
      console.error('APPLE_APP_ID is not set: App Store purchases cannot be verified until it is.');
      throw new HttpsError('failed-precondition', 'App Store verification is not configured yet.');
    }
    verifier = new lib.SignedDataVerifier(appleRootCertificates(), true, lib.Environment.PRODUCTION, APP_ID, appAppleId);
  } else {
    verifier = new lib.SignedDataVerifier(appleRootCertificates(), true, lib.Environment.SANDBOX, APP_ID);
  }
  verifiers.set(environment, verifier);
  return verifier;
}

/** Environment the JWS claims (unverified) — only used to pick which verifier to run. */
function claimedEnvironment(jws: string): string | undefined {
  try {
    const payload = JSON.parse(Buffer.from(jws.split('.')[1] ?? '', 'base64url').toString('utf8')) as { environment?: unknown };
    return typeof payload.environment === 'string' ? payload.environment : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Verifies a StoreKit 2 signed transaction against Apple's root certificates.
 * Production (App Store) first; Sandbox (TestFlight, App Review, sandbox
 * testers) is accepted too.
 */
async function verifyAppleTransaction(jws: string): Promise<JWSTransactionDecodedPayload> {
  const lib = await import('@apple/app-store-server-library');
  const order: Array<'Production' | 'Sandbox'> = claimedEnvironment(jws) === 'Sandbox' ? ['Sandbox'] : ['Production', 'Sandbox'];
  let lastError: unknown;
  let configError: HttpsError | null = null;
  for (const env of order) {
    try {
      return await (await appleVerifier(env)).verifyAndDecodeTransaction(jws);
    } catch (err) {
      lastError = err;
      if (err instanceof HttpsError) {
        configError = err; // APPLE_APP_ID missing: Sandbox may still verify.
        continue;
      }
      if (err instanceof lib.VerificationException && err.status === lib.VerificationStatus.INVALID_ENVIRONMENT) continue;
      break;
    }
  }
  if (configError) throw configError;
  if (lastError instanceof lib.VerificationException) {
    console.warn('Apple verification failed, status', lastError.status, lastError.cause?.message ?? '');
    if (lastError.status === lib.VerificationStatus.RETRYABLE_VERIFICATION_FAILURE) {
      throw new HttpsError('unavailable', 'Could not reach Apple to check the purchase. Try again.');
    }
  } else {
    console.warn('Apple verification failed', lastError);
  }
  throw new HttpsError('permission-denied', 'The App Store purchase could not be verified.');
}

// ── Google ───────────────────────────────────────────────────────────────

type Publisher = import('googleapis/build/src/apis/androidpublisher').androidpublisher_v3.Androidpublisher;
let publisher: Publisher | null = null;

async function playPublisher(): Promise<Publisher> {
  if (publisher) return publisher;
  const mod = await import('googleapis/build/src/apis/androidpublisher');
  // The functions' default service account; it must be invited in Play Console.
  const auth = new mod.auth.GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] });
  publisher = mod.androidpublisher({ version: 'v3', auth });
  return publisher;
}

function httpStatus(err: unknown): number | undefined {
  const e = err as { code?: unknown; response?: { status?: unknown } };
  if (typeof e?.response?.status === 'number') return e.response.status;
  return typeof e?.code === 'number' ? e.code : undefined;
}

// ── verifyPurchase ───────────────────────────────────────────────────────

interface VerifyRequest {
  platform?: unknown;
  courseId?: unknown;
  productId?: unknown;
  jws?: unknown;
  purchaseToken?: unknown;
}

export interface VerifyResult {
  status: 'granted' | 'already' | 'pending';
  courseId?: string;
  /** What the client opens next: the course id, or the new custom request's id. */
  enrolledId?: string;
  isCustom?: boolean;
  /** Android: whether the server acknowledged / consumed the purchase. */
  acknowledged?: boolean;
}

interface VerifiedTransaction {
  platform: StorePlatform;
  productId: string;
  docId: string;
  transactionId: string;
  orderId: string | null;
  purchaseToken: string | null;
  accountToken: string | null;
  environment: string;
  purchaseDate: number | null;
  price: number | null;
  currency: string | null;
  storefront: string | null;
  /** Android only, read before granting so we know what to do afterwards. */
  acknowledgementState?: number;
  consumptionState?: number;
}

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

interface ResolvedProduct {
  courseId: string;
  isCustom: boolean;
  title: string;
  listPrice: number | null;
  /** custom programs: the discipline config used to create the request. */
  discipline: Record<string, unknown> | null;
}

/** Finds the course (or custom discipline) the product belongs to and checks they match. */
async function resolveProduct(platform: StorePlatform, productId: string, courseIdIn: string): Promise<ResolvedProduct> {
  const store = db();
  if (courseIdIn && isCustomCheckoutId(courseIdIn)) {
    const sportId = customDisciplineId(courseIdIn);
    const snap = await store.collection('custom_disciplines').doc(sportId).get();
    const discipline = snap.exists ? (snap.data() as Record<string, unknown>) : null;
    if (!discipline) throw new HttpsError('not-found', 'Unknown custom program.');
    if (customProductId(discipline, platform) !== productId) {
      throw new HttpsError('invalid-argument', 'This purchase is not for this program.');
    }
    return {
      courseId: courseIdIn,
      isCustom: true,
      title: typeof discipline.name === 'string' ? discipline.name : 'Custom Program',
      listPrice: typeof discipline.price === 'number' ? discipline.price : null,
      discipline: { ...discipline, id: sportId },
    };
  }

  let courseId = courseIdIn;
  let course: Record<string, unknown> | null = null;
  if (courseId) {
    const snap = await store.collection('courses').doc(courseId).get();
    course = snap.exists ? (snap.data() as Record<string, unknown>) : null;
    if (!course) throw new HttpsError('not-found', 'Course not found.');
  } else {
    // Restore: the app knows only the product, so look the course up by it.
    const q = await store.collection('courses').where(productField(platform), '==', productId).limit(2).get();
    if (q.size !== 1) throw new HttpsError('not-found', 'No course is sold under this product.');
    courseId = q.docs[0].id;
    course = q.docs[0].data() as Record<string, unknown>;
  }
  if (courseProductId(course, platform) !== productId) {
    throw new HttpsError('invalid-argument', 'This purchase is not for this course.');
  }
  return {
    courseId,
    isCustom: false,
    title: typeof course.title === 'string' ? course.title : courseId,
    listPrice: typeof course.price === 'number' ? course.price : null,
    discipline: null,
  };
}

async function verifyIos(jws: string, productIdIn: string): Promise<VerifiedTransaction> {
  const tx = await verifyAppleTransaction(jws);
  if (tx.bundleId !== APP_ID) throw new HttpsError('permission-denied', 'Purchase is for another app.');
  if (!tx.productId || !tx.transactionId) throw new HttpsError('invalid-argument', 'Incomplete App Store transaction.');
  if (productIdIn && tx.productId !== productIdIn) throw new HttpsError('invalid-argument', 'Product does not match the purchase.');
  if (tx.revocationDate) throw new HttpsError('permission-denied', 'This purchase was refunded or revoked.');
  return {
    platform: 'ios',
    productId: tx.productId,
    docId: purchaseDocId('ios', { transactionId: tx.transactionId }),
    transactionId: tx.transactionId,
    orderId: null,
    purchaseToken: null,
    accountToken: tx.appAccountToken ?? null,
    environment: String(tx.environment ?? ''),
    purchaseDate: tx.purchaseDate ?? null,
    price: priceFromMilli(tx.price),
    currency: tx.currency ?? null,
    storefront: tx.storefront ?? null,
  };
}

async function verifyAndroid(purchaseToken: string, productId: string): Promise<VerifiedTransaction | 'pending'> {
  if (!productId) throw new HttpsError('invalid-argument', 'productId is required.');
  const api = await playPublisher();
  let data;
  try {
    ({ data } = await api.purchases.products.get({ packageName: APP_ID, productId, token: purchaseToken }));
  } catch (err) {
    const status = httpStatus(err);
    console.warn('Play purchases.products.get failed', status, (err as Error)?.message);
    if (status === 400 || status === 404 || status === 410) {
      throw new HttpsError('permission-denied', 'The Google Play purchase could not be verified.');
    }
    if (status === 401 || status === 403) {
      // The service account has no Play Console access yet.
      throw new HttpsError('failed-precondition', 'Google Play verification is not configured yet.');
    }
    throw new HttpsError('unavailable', 'Could not reach Google Play to check the purchase. Try again.');
  }
  const state = androidPurchaseState(data.purchaseState);
  if (state === 'pending') return 'pending';
  if (state !== 'purchased') throw new HttpsError('permission-denied', 'This purchase was cancelled or refunded.');
  return {
    platform: 'android',
    productId,
    docId: purchaseDocId('android', { orderId: data.orderId, purchaseToken }),
    transactionId: data.orderId || purchaseToken,
    orderId: data.orderId ?? null,
    purchaseToken,
    accountToken: data.obfuscatedExternalAccountId ?? null,
    // purchaseType 0 = test purchase (license testers).
    environment: data.purchaseType === 0 ? 'Test' : 'Production',
    purchaseDate: data.purchaseTimeMillis ? Number(data.purchaseTimeMillis) : null,
    price: null, // Play's purchase record has no price.
    currency: null,
    storefront: data.regionCode ?? null,
    acknowledgementState: data.acknowledgementState ?? 0,
    consumptionState: data.consumptionState ?? 0,
  };
}

/** Android: acknowledge (courses) or consume (custom programs, bought again later). */
async function finishAndroid(tx: VerifiedTransaction, consumable: boolean): Promise<boolean> {
  if (!tx.purchaseToken) return false;
  const api = await playPublisher();
  try {
    if (tx.acknowledgementState !== 1) {
      await api.purchases.products.acknowledge({ packageName: APP_ID, productId: tx.productId, token: tx.purchaseToken, requestBody: {} });
    }
    if (consumable && tx.consumptionState !== 1) {
      await api.purchases.products.consume({ packageName: APP_ID, productId: tx.productId, token: tx.purchaseToken });
    }
    return true;
  } catch (err) {
    // Not fatal: the app acknowledges / consumes itself when told we did not.
    console.warn('Play acknowledge/consume failed', httpStatus(err), (err as Error)?.message);
    return false;
  }
}

/** Records the purchase and grants access, once per transaction. */
async function grant(uid: string, tx: VerifiedTransaction, product: ResolvedProduct): Promise<VerifyResult> {
  const store = db();
  const purchaseRef = store.collection('purchases').doc(tx.docId);
  const userRef = store.collection('users').doc(uid);

  return store.runTransaction(async t => {
    const [existingSnap, userSnap] = await Promise.all([t.get(purchaseRef), t.get(userRef)]);
    const existing = existingSnap.exists ? existingSnap.data() : null;
    const link = decideLink(existing, uid);
    if (link === 'other-user') {
      throw new HttpsError('already-exists', 'This purchase is already linked to another account.');
    }
    if (link === 'same-user' && existing) {
      if (existing.revoked === true) throw new HttpsError('permission-denied', 'This purchase was refunded or revoked.');
      const enrolledId = typeof existing.enrolledId === 'string' ? existing.enrolledId : product.courseId;
      // Make sure access is there (e.g. an admin removed it by mistake).
      t.set(userRef, { enrolledCourseIds: FieldValue.arrayUnion(enrolledId) }, { merge: true });
      return { status: 'already', courseId: product.courseId, enrolledId, isCustom: product.isCustom };
    }

    const user = (userSnap.exists ? userSnap.data() : {}) as Record<string, unknown>;
    const userName = `${str(user.firstName)} ${str(user.lastName)}`.trim();

    let enrolledId = product.courseId;
    if (product.isCustom && product.discipline) {
      // Same request the web checkout creates after payment.
      const d = product.discipline;
      const requestRef = store.collection('custom_requests').doc();
      enrolledId = requestRef.id;
      t.set(requestRef, {
        athleteId: uid,
        athleteName: userName,
        phone: '',
        sport: d.id,
        goal: typeof d.name === 'string' ? d.name : 'Custom Program',
        biometrics: { height: '', weight: '', age: '' },
        status: 'DIAGNOSTIC',
        price: tx.price ?? product.listPrice ?? 0,
        currency: tx.currency ?? null,
        paidVia: tx.platform === 'ios' ? 'app_store' : 'google_play',
        purchaseId: tx.docId,
        createdAt: FieldValue.serverTimestamp(),
        assignedCoachIds: typeof d.assignedCoachId === 'string' && d.assignedCoachId ? [d.assignedCoachId] : [],
        weeks: [],
        hasMealPlan: false,
        durationWeeks: 4,
        diagnostics: Array.isArray(d.diagnostics) ? d.diagnostics : [],
        submissions: [],
      });
    }

    t.set(purchaseRef, {
      uid,
      platform: tx.platform,
      productId: tx.productId,
      courseId: product.courseId,
      enrolledId,
      isCustom: product.isCustom,
      transactionId: tx.transactionId,
      orderId: tx.orderId,
      purchaseToken: tx.purchaseToken,
      environment: tx.environment,
      price: tx.price,
      currency: tx.currency,
      storefront: tx.storefront,
      purchaseDate: tx.purchaseDate,
      verifiedAt: FieldValue.serverTimestamp(),
      revoked: false,
    });
    t.set(userRef, { enrolledCourseIds: FieldValue.arrayUnion(enrolledId) }, { merge: true });

    const amount = tx.price !== null && tx.currency ? `${tx.price} ${tx.currency}` : tx.platform === 'ios' ? 'App Store' : 'Google Play';
    const who = userName || str(user.email) || uid;
    t.set(store.collection('system_logs').doc(), {
      type: product.isCustom ? 'CUSTOM_REQUEST' : 'COURSE_ENROLL',
      title: product.isCustom ? 'Custom Program Purchased' : 'Course Enrollment',
      description: product.isCustom
        ? `${who} purchased a custom program (${amount}).`
        : `${who} enrolled in "${product.title}" (${amount}).`,
      userId: uid,
      userName,
      userEmail: str(user.email),
      userAvatar: str(user.avatar),
      meta: {
        courseId: enrolledId,
        courseTitle: product.title,
        amount: tx.price,
        currency: tx.currency,
        platform: tx.platform,
        productId: tx.productId,
        purchaseId: tx.docId,
        environment: tx.environment,
      },
      createdAt: FieldValue.serverTimestamp(),
    });

    return { status: 'granted', courseId: product.courseId, enrolledId, isCustom: product.isCustom };
  });
}

export const verifyPurchase = onCall({ region: REGION, timeoutSeconds: 60 }, async (request): Promise<VerifyResult> => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in to verify a purchase.');

  const data = (request.data ?? {}) as VerifyRequest;
  const platform = data.platform;
  if (platform !== 'ios' && platform !== 'android') throw new HttpsError('invalid-argument', 'platform must be ios or android.');
  const courseIdIn = str(data.courseId);
  const productIdIn = str(data.productId);
  if (courseIdIn.length > 200 || productIdIn.length > 150) throw new HttpsError('invalid-argument', 'Bad ids.');

  let tx: VerifiedTransaction;
  if (platform === 'ios') {
    const jws = str(data.jws);
    if (!jws || jws.length > 20000) throw new HttpsError('invalid-argument', 'jws is required.');
    tx = await verifyIos(jws, productIdIn);
  } else {
    const token = str(data.purchaseToken);
    if (!token || token.length > 2000) throw new HttpsError('invalid-argument', 'purchaseToken is required.');
    const result = await verifyAndroid(token, productIdIn);
    if (result === 'pending') return { status: 'pending' };
    tx = result;
  }

  // The app tags each purchase with a token derived from the uid; a purchase
  // tagged for someone else is theirs.
  if (checkAccountToken(tx.accountToken, uid) === 'mismatch') {
    throw new HttpsError('already-exists', 'This purchase belongs to another account.');
  }

  const product = await resolveProduct(platform, tx.productId, courseIdIn);
  const result = await grant(uid, tx, product);

  if (platform === 'android') {
    result.acknowledged = await finishAndroid(tx, product.isCustom);
  }
  return result;
});

// ── Free courses ─────────────────────────────────────────────────────────

/**
 * In the app the client no longer writes enrolledCourseIds itself, so free
 * courses (price 0) are enrolled here.
 */
export const enrollFreeCourse = onCall({ region: REGION }, async (request): Promise<{ status: 'granted' }> => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  const courseId = str((request.data as { courseId?: unknown } | undefined)?.courseId);
  if (!courseId || courseId.length > 200 || isCustomCheckoutId(courseId)) throw new HttpsError('invalid-argument', 'courseId is required.');
  const store = db();
  const snap = await store.collection('courses').doc(courseId).get();
  if (!snap.exists) throw new HttpsError('not-found', 'Course not found.');
  const course = snap.data() as Record<string, unknown>;
  const price = typeof course.price === 'number' ? course.price : Number(course.price);
  if (!(price <= 0)) throw new HttpsError('permission-denied', 'This course is not free.');

  const userRef = store.collection('users').doc(uid);
  const userSnap = await userRef.get();
  const user = (userSnap.data() ?? {}) as Record<string, unknown>;
  const already = Array.isArray(user.enrolledCourseIds) && user.enrolledCourseIds.includes(courseId);
  await userRef.set({ enrolledCourseIds: FieldValue.arrayUnion(courseId) }, { merge: true });
  if (!already) {
    const userName = `${str(user.firstName)} ${str(user.lastName)}`.trim();
    await store.collection('system_logs').add({
      type: 'COURSE_ENROLL',
      title: 'Course Enrollment',
      description: `${userName || str(user.email) || uid} enrolled in "${str(course.title) || courseId}" (free).`,
      userId: uid,
      userName,
      userEmail: str(user.email),
      userAvatar: str(user.avatar),
      meta: { courseId, courseTitle: str(course.title), amount: 0 },
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  return { status: 'granted' };
});

// ── Refunds ──────────────────────────────────────────────────────────────

/**
 * Marks a purchase refunded and takes the access away again, unless the user
 * still owns the same course through another purchase.
 */
async function revokePurchase(purchaseRef: DocumentReference, reason: string): Promise<boolean> {
  const store = db();
  return store.runTransaction(async t => {
    const snap = await t.get(purchaseRef);
    if (!snap.exists) return false;
    const p = snap.data() as Record<string, unknown>;
    if (p.revoked === true) return true;
    const uid = str(p.uid);
    const enrolledId = str(p.enrolledId) || str(p.courseId);
    // Transactions read everything before the first write.
    const others = uid && enrolledId
      ? await t.get(store.collection('purchases').where('uid', '==', uid).where('enrolledId', '==', enrolledId).where('revoked', '==', false).limit(5))
      : null;
    t.update(purchaseRef, { revoked: true, revokedAt: FieldValue.serverTimestamp(), revokeReason: reason });
    if (uid && enrolledId && others) {
      const stillOwned = others.docs.some(d => d.id !== purchaseRef.id);
      if (!stillOwned) t.set(store.collection('users').doc(uid), { enrolledCourseIds: FieldValue.arrayRemove(enrolledId) }, { merge: true });
      if (p.isCustom === true) t.set(store.collection('custom_requests').doc(enrolledId), { paymentRevoked: true }, { merge: true });
      t.set(store.collection('system_logs').doc(), {
        type: 'SYSTEM',
        title: 'In-app purchase refunded',
        description: `A ${p.platform === 'ios' ? 'App Store' : 'Google Play'} purchase of ${str(p.productId)} was refunded (${reason}); access ${stillOwned ? 'kept (owned twice)' : 'removed'}.`,
        userId: uid,
        meta: { courseId: enrolledId, purchaseId: purchaseRef.id, platform: p.platform },
        createdAt: FieldValue.serverTimestamp(),
      });
    }
    return true;
  });
}

/**
 * App Store Server Notifications V2. Set this function's URL as the
 * Production and Sandbox Server URL in App Store Connect (App Information >
 * App Store Server Notifications, Version 2).
 */
export const appStoreNotifications = onRequest({ region: REGION }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('POST only');
    return;
  }
  const signedPayload = str((req.body as { signedPayload?: unknown } | undefined)?.signedPayload);
  if (!signedPayload) {
    res.status(400).send('signedPayload missing');
    return;
  }
  try {
    const env = claimedEnvironment(signedPayload) ?? '';
    // Notification payloads carry the environment inside data, so try both.
    let decoded;
    let lastErr: unknown;
    for (const e of (env === 'Sandbox' ? ['Sandbox'] : ['Production', 'Sandbox']) as Array<'Production' | 'Sandbox'>) {
      try {
        decoded = await (await appleVerifier(e)).verifyAndDecodeNotification(signedPayload);
        break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!decoded) throw lastErr;
    const type = String(decoded.notificationType ?? '');
    if ((type === 'REFUND' || type === 'REVOKE') && decoded.data?.signedTransactionInfo) {
      const tx = await verifyAppleTransaction(decoded.data.signedTransactionInfo);
      if (tx.transactionId) {
        const ref = db().collection('purchases').doc(purchaseDocId('ios', { transactionId: tx.transactionId }));
        await revokePurchase(ref, type.toLowerCase());
      }
    }
    res.status(200).send('ok');
  } catch (err) {
    console.warn('App Store notification rejected', (err as Error)?.message);
    // 200 for payloads we can never verify would hide real problems; Apple retries on non-2xx.
    res.status(400).send('unverified');
  }
});

/**
 * Google Play Real-time developer notifications (Pub/Sub topic `play-billing`).
 * Handles voided (refunded / charged back) one-time purchases.
 */
export const playBillingNotifications = onMessagePublished({ region: REGION, topic: PLAY_RTDN_TOPIC }, async event => {
  const message = event.data.message.json as {
    packageName?: string;
    voidedPurchaseNotification?: { purchaseToken?: string; orderId?: string; productType?: number };
    testNotification?: unknown;
  } | undefined;
  if (!message || message.packageName !== APP_ID) return;
  const voided = message.voidedPurchaseNotification;
  if (!voided) return;
  const store = db();
  let ref: DocumentReference | null = null;
  if (voided.orderId) {
    const byOrder = store.collection('purchases').doc(purchaseDocId('android', { orderId: voided.orderId }));
    if ((await byOrder.get()).exists) ref = byOrder;
  }
  if (!ref && voided.purchaseToken) {
    const q = await store.collection('purchases').where('purchaseToken', '==', voided.purchaseToken).limit(1).get();
    if (!q.empty) ref = q.docs[0].ref;
  }
  if (ref) await revokePurchase(ref, 'voided');
});

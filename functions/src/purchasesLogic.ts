// Pure rules for in-app purchase verification (no Firebase, no network), so
// they can be tested on their own: product id mapping, which purchase record a
// store transaction belongs to, and whether a transaction may be linked to a
// given account.

import { createHash } from 'crypto';

export type StorePlatform = 'ios' | 'android';

/** iOS bundle id and Android package name of The One Training. */
export const APP_ID = 'com.theone.training';

/**
 * Store product for custom (bespoke) programs. A custom program can be bought
 * more than once, so it is a CONSUMABLE product in App Store Connect and Play
 * Console, unlike courses (non-consumable, bought once).
 */
export const CUSTOM_PRODUCT_ID = 'custom_program';

/** Checkout ids of custom programs look like `custom-<disciplineId>`. */
export const CUSTOM_PREFIX = 'custom-';

/** Store product ids: lowercase letters, digits, `_` and `.` (valid on both stores). */
export function sanitizeProductId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '_')
    .replace(/^[_.]+/, '')
    .slice(0, 100);
}

/** The suggested product id for a course: `course_<courseId>`. */
export function defaultCourseProductId(courseId: string): string {
  return sanitizeProductId(`course_${courseId}`);
}

export function isCustomCheckoutId(courseId: string): boolean {
  return courseId.startsWith(CUSTOM_PREFIX) && courseId.length > CUSTOM_PREFIX.length;
}

export function customDisciplineId(courseId: string): string {
  return courseId.slice(CUSTOM_PREFIX.length);
}

/** Firestore field that holds a course's product id on each store. */
export function productField(platform: StorePlatform): 'iosProductId' | 'androidProductId' {
  return platform === 'ios' ? 'iosProductId' : 'androidProductId';
}

interface ProductFields {
  iosProductId?: unknown;
  androidProductId?: unknown;
}

/**
 * The product id a course is sold under on a store, or null when the course has
 * none configured (it is then not for sale in the app).
 */
export function courseProductId(course: ProductFields | undefined | null, platform: StorePlatform): string | null {
  const value = course?.[productField(platform)];
  if (typeof value !== 'string') return null;
  const id = value.trim();
  return id ? id : null;
}

/** Custom programs use `custom_program` unless the discipline names its own product. */
export function customProductId(discipline: ProductFields | undefined | null, platform: StorePlatform): string {
  return courseProductId(discipline, platform) ?? CUSTOM_PRODUCT_ID;
}

/**
 * Document id in `purchases` for a store transaction. iOS: the StoreKit
 * transaction id. Android: the Play order id, or a hash of the purchase token
 * when Play gives no order id.
 */
export function purchaseDocId(platform: StorePlatform, ids: { transactionId?: string | null; orderId?: string | null; purchaseToken?: string | null }): string {
  if (platform === 'ios') {
    if (!ids.transactionId) throw new Error('transactionId missing');
    return `ios_${ids.transactionId.replace(/[^A-Za-z0-9_.-]/g, '_')}`;
  }
  if (ids.orderId) return `android_${ids.orderId.replace(/[^A-Za-z0-9_.-]/g, '_')}`;
  if (!ids.purchaseToken) throw new Error('purchaseToken missing');
  return `android_t_${createHash('sha256').update(ids.purchaseToken).digest('hex')}`;
}

export type LinkDecision = 'new' | 'same-user' | 'other-user';

/** A transaction is linked to the first account that verifies it, and only to that account. */
export function decideLink(existing: { uid?: unknown } | null | undefined, uid: string): LinkDecision {
  if (!existing) return 'new';
  return existing.uid === uid ? 'same-user' : 'other-user';
}

/**
 * Account token the app passes to the store with each purchase (StoreKit
 * `appAccountToken`, Play `obfuscatedAccountId`). It is a UUID derived from the
 * Firebase uid, so it carries no personal data, and the server can tell which
 * account a purchase was made from. Must match `accountTokenForUid` in
 * the-one/utils/purchaseToken.ts.
 */
export function accountTokenForUid(uid: string): string {
  const hex = createHash('sha256').update(`theone-iap:${uid}`).digest('hex');
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export type TokenCheck = 'absent' | 'match' | 'mismatch';

/** Compares the token stored on the transaction with the caller's. */
export function checkAccountToken(token: string | null | undefined, uid: string): TokenCheck {
  if (!token) return 'absent';
  return token.toLowerCase() === accountTokenForUid(uid) ? 'match' : 'mismatch';
}

export type AndroidState = 'purchased' | 'canceled' | 'pending' | 'unknown';

/** Play `purchases.products.get` purchaseState: 0 purchased, 1 canceled, 2 pending. */
export function androidPurchaseState(purchaseState: number | null | undefined): AndroidState {
  if (purchaseState === 0) return 'purchased';
  if (purchaseState === 1) return 'canceled';
  if (purchaseState === 2) return 'pending';
  return 'unknown';
}

/** Price in the store currency from StoreKit's milli-units, e.g. 4990 -> 4.99. */
export function priceFromMilli(milli: number | null | undefined): number | null {
  if (typeof milli !== 'number' || !Number.isFinite(milli)) return null;
  return Math.round(milli) / 1000;
}

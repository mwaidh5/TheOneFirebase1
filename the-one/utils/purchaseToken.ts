// Account token sent to the App Store / Google Play with each purchase
// (StoreKit appAccountToken, Play obfuscatedAccountId). A UUID derived from the
// Firebase uid: no personal data, and the server can check which account a
// purchase was made from. Must match accountTokenForUid in
// functions/src/purchasesLogic.ts.

export async function accountTokenForUid(uid: string): Promise<string> {
  const bytes = new TextEncoder().encode(`theone-iap:${uid}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

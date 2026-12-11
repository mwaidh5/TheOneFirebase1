// Run: cd functions && npx tsx --test test/purchasesLogic.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTOM_PRODUCT_ID,
  accountTokenForUid,
  androidPurchaseState,
  checkAccountToken,
  courseProductId,
  customDisciplineId,
  customProductId,
  decideLink,
  defaultCourseProductId,
  isCustomCheckoutId,
  priceFromMilli,
  purchaseDocId,
  sanitizeProductId,
} from '../src/purchasesLogic';
import { accountTokenForUid as clientToken } from '../../the-one/utils/purchaseToken';

test('product ids are sanitized to [a-z0-9_.]', () => {
  assert.equal(sanitizeProductId(' Course-ABC 12 '), 'course_abc_12');
  assert.equal(sanitizeProductId('__.x'), 'x');
  assert.equal(defaultCourseProductId('1712345678901'), 'course_1712345678901');
  assert.equal(defaultCourseProductId('Ab-C'), 'course_ab_c');
  assert.equal(sanitizeProductId('a'.repeat(150)).length, 100);
});

test('course product id comes only from the configured field', () => {
  assert.equal(courseProductId({ iosProductId: 'course_1', androidProductId: 'course_1a' }, 'ios'), 'course_1');
  assert.equal(courseProductId({ iosProductId: 'course_1', androidProductId: 'course_1a' }, 'android'), 'course_1a');
  assert.equal(courseProductId({ iosProductId: '  ' }, 'ios'), null);
  assert.equal(courseProductId({}, 'android'), null);
  assert.equal(courseProductId(null, 'ios'), null);
  assert.equal(courseProductId({ iosProductId: 42 }, 'ios'), null);
});

test('custom programs default to custom_program', () => {
  assert.equal(customProductId(null, 'ios'), CUSTOM_PRODUCT_ID);
  assert.equal(customProductId({ androidProductId: 'custom_hyrox' }, 'android'), 'custom_hyrox');
  assert.equal(customProductId({ androidProductId: 'custom_hyrox' }, 'ios'), CUSTOM_PRODUCT_ID);
  assert.ok(isCustomCheckoutId('custom-crossfit'));
  assert.ok(!isCustomCheckoutId('custom-'));
  assert.ok(!isCustomCheckoutId('1712345678901'));
  assert.equal(customDisciplineId('custom-crossfit'), 'crossfit');
});

test('purchase doc ids', () => {
  assert.equal(purchaseDocId('ios', { transactionId: '2000001043762129' }), 'ios_2000001043762129');
  assert.equal(purchaseDocId('android', { orderId: 'GPA.3345-1234-5678-90123', purchaseToken: 'tok' }), 'android_GPA.3345-1234-5678-90123');
  const byToken = purchaseDocId('android', { purchaseToken: 'abc' });
  assert.match(byToken, /^android_t_[0-9a-f]{64}$/);
  assert.equal(byToken, purchaseDocId('android', { orderId: null, purchaseToken: 'abc' }));
  assert.throws(() => purchaseDocId('ios', {}));
  assert.throws(() => purchaseDocId('android', {}));
});

test('a transaction links to its first account only', () => {
  assert.equal(decideLink(null, 'u1'), 'new');
  assert.equal(decideLink(undefined, 'u1'), 'new');
  assert.equal(decideLink({ uid: 'u1' }, 'u1'), 'same-user');
  assert.equal(decideLink({ uid: 'u2' }, 'u1'), 'other-user');
});

test('account token: UUID, stable, same on client and server', async () => {
  const t = accountTokenForUid('abcDEF123');
  assert.match(t, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(t, accountTokenForUid('abcDEF123'));
  assert.notEqual(t, accountTokenForUid('abcDEF124'));
  for (const uid of ['abcDEF123', 'x', 'Zr7pQ2LmN0aB9cD8eF7gH6iJ5kL4']) {
    assert.equal(await clientToken(uid), accountTokenForUid(uid));
  }
  assert.equal(checkAccountToken(null, 'u1'), 'absent');
  assert.equal(checkAccountToken(accountTokenForUid('u1').toUpperCase(), 'u1'), 'match');
  assert.equal(checkAccountToken(accountTokenForUid('u2'), 'u1'), 'mismatch');
});

test('android purchase states and prices', () => {
  assert.equal(androidPurchaseState(0), 'purchased');
  assert.equal(androidPurchaseState(1), 'canceled');
  assert.equal(androidPurchaseState(2), 'pending');
  assert.equal(androidPurchaseState(undefined), 'unknown');
  assert.equal(priceFromMilli(4990), 4.99);
  assert.equal(priceFromMilli(undefined), null);
});

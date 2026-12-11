// In-app purchases (App Store / Google Play) — Arabic/English UI strings.
// Keys are prefixed 'iap.' so the dictionaries never collide.
export const iapTranslations = {
  // Buy panel
  'iap.price': { en: 'Price', ar: 'السعر' },
  'iap.loading_price': { en: 'Loading price…', ar: 'جارٍ تحميل السعر…' },
  'iap.buy': { en: 'Buy · {price}', ar: 'شراء · {price}' },
  'iap.free': { en: 'Free', ar: 'مجاني' },
  'iap.enroll_free': { en: 'Enroll for free', ar: 'اشترك مجاناً' },
  'iap.sign_in_to_buy': { en: 'Sign in to buy', ar: 'سجّل الدخول للشراء' },
  'iap.one_time': { en: 'One-time purchase', ar: 'شراء لمرة واحدة' },
  'iap.paid_by_apple': { en: 'Payment is handled by Apple.', ar: 'تتم عملية الدفع عبر Apple.' },
  'iap.paid_by_google': { en: 'Payment is handled by Google Play.', ar: 'تتم عملية الدفع عبر Google Play.' },
  'iap.purchasing': { en: 'Waiting for payment…', ar: 'بانتظار الدفع…' },
  'iap.verifying': { en: 'Confirming your purchase…', ar: 'جارٍ تأكيد عملية الشراء…' },
  'iap.not_available': { en: 'Not available in the app yet', ar: 'غير متاح في التطبيق بعد' },
  'iap.not_available_sub': { en: 'This program can’t be bought in the app at the moment.', ar: 'لا يمكن شراء هذا البرنامج داخل التطبيق حالياً.' },
  'iap.update_title': { en: 'Update the app to buy courses', ar: 'حدّث التطبيق لشراء الدورات' },
  'iap.update_body': { en: 'This version of the app can’t make purchases. Install the latest version, then come back here.', ar: 'هذا الإصدار من التطبيق لا يدعم الشراء. ثبّت أحدث إصدار ثم عُد إلى هنا.' },
  'iap.store_offline': { en: 'Can’t reach the store. Check your connection and try again.', ar: 'تعذّر الاتصال بالمتجر. تحقّق من اتصالك وحاول مرة أخرى.' },
  'iap.store_error': { en: 'The store isn’t responding right now. Try again in a moment.', ar: 'المتجر لا يستجيب حالياً. حاول مرة أخرى بعد قليل.' },
  'iap.retry': { en: 'Try again', ar: 'حاول مرة أخرى' },

  // Outcomes
  'iap.success': { en: 'Purchase complete — you’re enrolled!', ar: 'تمت عملية الشراء — أنت مشترك الآن!' },
  'iap.success_custom': { en: 'Purchase complete! Next, a few questions for your coach.', ar: 'تمت عملية الشراء! والآن بعض الأسئلة لمدربك.' },
  'iap.cancelled': { en: 'Purchase cancelled.', ar: 'تم إلغاء عملية الشراء.' },
  'iap.pending': { en: 'Your purchase is waiting for approval. You’ll get access as soon as it’s approved.', ar: 'عملية الشراء بانتظار الموافقة. ستحصل على الوصول فور الموافقة عليها.' },
  'iap.err_offline': { en: 'You’re offline. Connect to the internet and try again.', ar: 'أنت غير متصل بالإنترنت. اتصل وحاول مرة أخرى.' },
  'iap.err_not_available': { en: 'This item isn’t available in the store right now.', ar: 'هذا العنصر غير متاح في المتجر حالياً.' },
  'iap.err_billing': { en: 'Purchases aren’t available on this device or store account. Check your store settings.', ar: 'الشراء غير متاح على هذا الجهاز أو حساب المتجر. تحقّق من إعدادات المتجر.' },
  'iap.err_other_account': { en: 'This purchase is linked to another The One account. Sign in with that account to use it.', ar: 'عملية الشراء هذه مرتبطة بحساب آخر في The One. سجّل الدخول بذلك الحساب لاستخدامها.' },
  'iap.err_verify': { en: 'Your payment went through, but we couldn’t confirm it yet. We’ll keep trying automatically, or tap “Restore purchases”.', ar: 'تمت عملية الدفع لكن لم نتمكن من تأكيدها بعد. سنعيد المحاولة تلقائياً، أو اضغط «استعادة المشتريات».' },
  'iap.err_sign_in': { en: 'Please sign out and sign in again to buy.', ar: 'يرجى تسجيل الخروج ثم الدخول مرة أخرى للشراء.' },
  'iap.err_unknown': { en: 'Something went wrong. Please try again.', ar: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.' },

  // Restore
  'iap.restore': { en: 'Restore purchases', ar: 'استعادة المشتريات' },
  'iap.restoring': { en: 'Restoring…', ar: 'جارٍ الاستعادة…' },
  'iap.restore_done': { en: 'Restored {n} purchase(s).', ar: 'تمت استعادة {n} من المشتريات.' },
  'iap.restore_none': { en: 'No purchases to restore for this store account.', ar: 'لا توجد مشتريات لاستعادتها لحساب المتجر هذا.' },
  'iap.restore_other_account': { en: '{n} purchase(s) belong to another The One account.', ar: '{n} من المشتريات تابعة لحساب آخر في The One.' },
  'iap.restore_failed': { en: 'Some purchases couldn’t be checked. Try again later.', ar: 'تعذّر التحقق من بعض المشتريات. حاول لاحقاً.' },

  // Checkout in the app
  'iap.checkout_title': { en: 'Get this program', ar: 'احصل على هذا البرنامج' },
  'iap.custom_program': { en: 'Custom program', ar: 'برنامج مخصص' },

  // Course editor (admin)
  'iap.store_products': { en: 'Store products', ar: 'منتجات المتجر' },
  'iap.store_products_hint': { en: 'To sell this course in the iOS / Android app, create a non-consumable (one-time) in-app product with exactly this id in App Store Connect and in Google Play Console. Leave empty to keep the course out of the app’s store.', ar: 'لبيع هذه الدورة في تطبيق iOS / Android، أنشئ منتجاً داخل التطبيق غير مستهلك (لمرة واحدة) بنفس هذا المعرّف تماماً في App Store Connect وفي Google Play Console. اتركه فارغاً لإبقاء الدورة خارج متجر التطبيق.' },
  'iap.ios_product_id': { en: 'App Store product id', ar: 'معرّف منتج App Store' },
  'iap.android_product_id': { en: 'Google Play product id', ar: 'معرّف منتج Google Play' },
  'iap.use_default_ids': { en: 'Use default ids', ar: 'استخدم المعرّفات الافتراضية' },
} as const;

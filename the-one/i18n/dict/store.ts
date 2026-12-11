// Store compliance: Sign in with Apple, account deletion, privacy/terms pages — Arabic/English UI strings.
// Keys are prefixed 'store.' so the dictionaries never collide.
//
// Legal bodies: a blank line starts a new paragraph; lines starting with "• "
// become a bulleted list (see pages/legal/LegalLayout.tsx). {operator} and
// {country} come from utils/legal.ts.
export const storeTranslations = {
  // ── Sign in ────────────────────────────────────────────────────────────
  'store.auth.continue_apple': { en: 'Continue with Apple', ar: 'المتابعة باستخدام Apple' },
  'store.auth.continue_google': { en: 'Continue with Google', ar: 'المتابعة باستخدام Google' },
  'store.auth.apple_cancelled': { en: 'Sign in with Apple was cancelled.', ar: 'تم إلغاء تسجيل الدخول باستخدام Apple.' },
  'store.auth.apple_failed': { en: "Sign in with Apple didn't work. Please try again.", ar: 'تعذّر تسجيل الدخول باستخدام Apple. يُرجى المحاولة مرة أخرى.' },
  'store.auth.exists_other_method': { en: 'An account with this email already exists. Sign in the way you used before.', ar: 'يوجد حساب مسجّل بهذا البريد الإلكتروني. سجّل الدخول بالطريقة التي استخدمتها سابقاً.' },

  // ── Shared legal bits ──────────────────────────────────────────────────
  'store.legal.section': { en: 'Legal', ar: 'المعلومات القانونية' },
  'store.legal.agree_prefix': { en: 'By continuing, you agree to our ', ar: 'بالمتابعة، فإنك توافق على ' },
  'store.legal.agree_and': { en: ' and ', ar: ' و' },
  'store.legal.agree_suffix': { en: '.', ar: '.' },
  'store.legal.updated': { en: 'Last updated: {date}', ar: 'آخر تحديث: {date}' },
  'store.legal.contact_title': { en: 'Contact us', ar: 'تواصل معنا' },
  'store.legal.contact_email': { en: 'Questions about your privacy, these terms or your account? Email us at', ar: 'لديك سؤال عن خصوصيتك أو هذه الشروط أو حسابك؟ راسلنا على' },
  'store.legal.contact_chat': { en: 'Questions about your privacy, these terms or your account? Message our team in the app:', ar: 'لديك سؤال عن خصوصيتك أو هذه الشروط أو حسابك؟ راسل فريقنا داخل التطبيق:' },
  'store.legal.contact_chat_link': { en: 'open the support chat', ar: 'افتح محادثة الدعم' },
  'store.legal.contact_chat_after': { en: ' (you need to be signed in).', ar: ' (يتطلب تسجيل الدخول).' },

  // ── Settings ───────────────────────────────────────────────────────────
  'store.settings.tab_account': { en: 'Account', ar: 'الحساب' },
  'store.settings.legal_heading': { en: 'Legal', ar: 'المعلومات القانونية' },

  // ── Purchases (replaces the sample invoices) ───────────────────────────
  'store.billing.title': { en: 'Purchases', ar: 'المشتريات' },
  'store.billing.subtitle': { en: 'Programs unlocked on your account.', ar: 'البرامج المفعّلة في حسابك.' },
  'store.billing.empty_title': { en: 'No purchases yet', ar: 'لا توجد مشتريات بعد' },
  'store.billing.empty_body': { en: 'Programs you buy will appear here.', ar: 'ستظهر هنا البرامج التي تشتريها.' },
  'store.billing.browse': { en: 'Browse programs', ar: 'تصفّح البرامج' },
  'store.billing.owned': { en: 'Unlocked', ar: 'مفعّل' },
  'store.billing.custom_program': { en: 'Custom program · {sport}', ar: 'برنامج مخصّص · {sport}' },
  'store.billing.receipts_note': { en: 'Payments made in the app are handled by Apple or Google. Your receipts are in your App Store or Google Play account.', ar: 'تُعالَج المدفوعات داخل التطبيق عبر Apple أو Google، وتجد إيصالاتك في حسابك على App Store أو Google Play.' },

  // ── Account deletion (settings + confirmation) ─────────────────────────
  'store.delete.title': { en: 'Delete account', ar: 'حذف الحساب' },
  'store.delete.intro': { en: 'Permanently delete your account and your data. This cannot be undone.', ar: 'احذف حسابك وبياناتك نهائياً. لا يمكن التراجع عن ذلك.' },
  'store.delete.button': { en: 'Delete my account', ar: 'احذف حسابي' },
  'store.delete.modal_title': { en: 'Delete your account?', ar: 'هل تريد حذف حسابك؟' },
  'store.delete.modal_sub': { en: 'This permanently deletes the following and cannot be undone:', ar: 'سيؤدي ذلك إلى حذف ما يلي نهائياً، ولا يمكن التراجع عنه:' },
  'store.delete.item_profile': { en: 'Your profile: name, email, phone number and photo', ar: 'ملفك الشخصي: الاسم والبريد الإلكتروني ورقم الهاتف والصورة' },
  'store.delete.item_training': { en: 'Your workouts, progress, personal bests and body measurements', ar: 'تمارينك وتقدّمك وأرقامك القياسية وقياسات جسمك' },
  'store.delete.item_nutrition': { en: 'Your food log, your own foods and your grocery list', ar: 'سجل طعامك والأطعمة التي أضفتها وقائمة مشترياتك الغذائية' },
  'store.delete.item_messages': { en: 'Your support chats, and the messages and files you sent to coaches', ar: 'محادثاتك مع الدعم، والرسائل والملفات التي أرسلتها إلى المدربين' },
  'store.delete.item_programs': { en: 'Your custom program requests with the photos and videos you submitted, and access to programs you bought', ar: 'طلبات البرامج المخصّصة مع الصور والفيديوهات التي أرسلتها، والوصول إلى البرامج التي اشتريتها' },
  'store.delete.item_login': { en: 'Your sign-in — you will be signed out on every device', ar: 'بيانات تسجيل الدخول — سيتم تسجيل خروجك من جميع الأجهزة' },
  'store.delete.subscriptions_note': { en: 'Deleting your account does not cancel a subscription bought through the App Store or Google Play. Cancel it in your store account settings.', ar: 'حذف الحساب لا يلغي أي اشتراك اشتريته عبر App Store أو Google Play. ألغِه من إعدادات حسابك في المتجر.' },
  'store.delete.records_note': { en: 'Activity records (for example, that a purchase was made) are kept without your name, email or photo.', ar: 'نحتفظ بسجلات النشاط (مثل حدوث عملية شراء) بعد إزالة اسمك وبريدك الإلكتروني وصورتك منها.' },
  'store.delete.type_prompt': { en: 'To confirm, type {word} below', ar: 'للتأكيد، اكتب {word} في الحقل أدناه' },
  'store.delete.confirm_word': { en: 'DELETE', ar: 'احذف' },
  'store.delete.cancel': { en: 'Cancel', ar: 'إلغاء' },
  'store.delete.confirm_button': { en: 'Delete my account', ar: 'احذف حسابي' },
  'store.delete.deleting': { en: 'Deleting…', ar: 'جارٍ الحذف…' },
  'store.delete.done': { en: 'Your account has been deleted.', ar: 'تم حذف حسابك.' },
  'store.delete.err_signin': { en: 'For your security, please sign out, sign in again and try once more.', ar: 'حفاظاً على أمانك، سجّل الخروج ثم سجّل الدخول مجدداً وحاول مرة أخرى.' },
  'store.delete.err_staff': { en: "Coach, support and admin accounts can't be deleted here. Ask an administrator to remove the account.", ar: 'لا يمكن حذف حسابات المدربين والدعم والإدارة من هنا. اطلب من أحد المسؤولين إزالة الحساب.' },
  'store.delete.err_generic': { en: "We couldn't delete your account. Please try again.", ar: 'تعذّر حذف حسابك. يُرجى المحاولة مرة أخرى.' },

  // ── Public "delete your account" page (/delete-account) ────────────────
  'store.delete.page_title': { en: 'Delete your account', ar: 'حذف حسابك' },
  'store.delete.page_intro': {
    en: 'You can delete your The One Training account and its data yourself at any time, in the app or on our website ({site}). Deletion happens straight away and cannot be undone.',
    ar: 'يمكنك حذف حسابك في The One Training وبياناته بنفسك في أي وقت، من التطبيق أو من موقعنا ({site}). يتم الحذف فوراً ولا يمكن التراجع عنه.',
  },
  'store.delete.page_go': { en: 'Go to account deletion', ar: 'الانتقال إلى حذف الحساب' },
  'store.delete.page_signin': { en: 'Sign in to delete your account', ar: 'سجّل الدخول لحذف حسابك' },
  'store.delete.steps_title': { en: 'How to delete your account', ar: 'كيف تحذف حسابك' },
  'store.delete.steps_body': {
    en: '• In the app: open the Settings tab (the gear icon), open the Settings section and tap Delete account.\n• On the website: sign in at {site}, open your profile menu, choose Settings, then the Account tab.\n• Read the summary, type the confirmation word and tap Delete my account.\n\nYour account is deleted straight away and you are signed out.',
    ar: '• في التطبيق: افتح تبويب الإعدادات (رمز الترس)، ثم قسم «الإعدادات»، واضغط «حذف الحساب».\n• على الموقع: سجّل الدخول في {site}، وافتح قائمة ملفك الشخصي، واختر «الإعدادات» ثم تبويب «الحساب».\n• اقرأ الملخّص، واكتب كلمة التأكيد، ثم اضغط «احذف حسابي».\n\nيُحذف حسابك فوراً ويتم تسجيل خروجك.',
  },
  'store.delete.what_title': { en: 'What is deleted', ar: 'ما الذي يُحذف' },
  'store.delete.what_body': {
    en: '• Your profile: name, email address, phone number and profile photo.\n• Your body measurements and their history.\n• Your workouts, progress and personal bests.\n• Your food log, your own foods and your grocery list.\n• Your custom program requests, with the photos and videos you submitted.\n• Your support conversations, and the messages and files you sent to coaches.\n• Your sign-in (email and password, Google or Apple).',
    ar: '• ملفك الشخصي: الاسم والبريد الإلكتروني ورقم الهاتف وصورة الملف الشخصي.\n• قياسات جسمك وسجلّها.\n• تمارينك وتقدّمك وأرقامك القياسية.\n• سجل طعامك والأطعمة التي أضفتها وقائمة مشترياتك الغذائية.\n• طلبات البرامج المخصّصة مع الصور والفيديوهات التي أرسلتها.\n• محادثاتك مع فريق الدعم، والرسائل والملفات التي أرسلتها إلى المدربين.\n• بيانات تسجيل الدخول (البريد الإلكتروني وكلمة المرور، أو Google، أو Apple).',
  },
  'store.delete.kept_title': { en: 'What is kept', ar: 'ما الذي نحتفظ به' },
  'store.delete.kept_body': {
    en: '• Activity-log entries (for example, that a purchase was made) are kept for our business records with your name, email and photo removed.\n• Messages your coaches sent you stay in their inbox, shown as coming from a deleted user.\n• Apple and Google keep their own purchase records under their policies. Deleting your account does not cancel a subscription — cancel it in your App Store or Google Play account.\n• Copies held in our service providers\' backups and logs are removed on their regular schedule.',
    ar: '• نحتفظ بقيود سجل النشاط (مثل حدوث عملية شراء) لأغراض سجلاتنا التجارية بعد إزالة اسمك وبريدك الإلكتروني وصورتك منها.\n• تبقى الرسائل التي أرسلها إليك المدربون في صناديق بريدهم، وتظهر على أنها مع مستخدم محذوف.\n• تحتفظ Apple وGoogle بسجلات الشراء الخاصة بهما وفق سياساتهما. حذف الحساب لا يلغي الاشتراك — ألغِه من حسابك على App Store أو Google Play.\n• تُحذف النسخ الموجودة في النسخ الاحتياطية والسجلات لدى مزوّدي الخدمة وفق جداولهم المعتادة.',
  },
  'store.delete.help_title': { en: "Can't sign in?", ar: 'لا تستطيع تسجيل الدخول؟' },
  'store.delete.help_body': {
    en: 'If you can no longer sign in, first try "Forgot password" on the sign-in screen. If that does not help, contact us and we will delete the account for you once we have confirmed it is yours.',
    ar: 'إذا لم تعد قادراً على تسجيل الدخول، جرّب أولاً «نسيت كلمة المرور» في شاشة تسجيل الدخول. وإن لم ينجح ذلك، تواصل معنا وسنحذف الحساب نيابةً عنك بعد التأكد من أنه يخصّك.',
  },

  // ── Privacy Policy ─────────────────────────────────────────────────────
  'store.privacy.title': { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
  'store.privacy.intro': {
    en: 'This policy explains what personal data {operator} ("we") collects through The One Training app and website, why we collect it, who it is shared with, and the choices you have.',
    ar: 'توضّح هذه السياسة البيانات الشخصية التي يجمعها {operator} («نحن») عبر تطبيق The One Training وموقعه الإلكتروني، وسبب جمعها، والجهات التي تُشارَك معها، والخيارات المتاحة لك.',
  },
  'store.privacy.s1_title': { en: 'Who we are', ar: 'من نحن' },
  'store.privacy.s1_body': {
    en: 'The One Training app and website are operated by {operator}, based in {country}. We provide online training programs, coaching, workout tracking and nutrition tools. In this policy, "the app" means both the mobile apps and the website.',
    ar: 'يُشغِّل {operator} تطبيق The One Training وموقعه الإلكتروني، ومقرّه في {country}. نقدّم برامج تدريب عبر الإنترنت، وتدريباً شخصياً، وأدوات لمتابعة التمارين والتغذية. ويُقصد بـ«التطبيق» في هذه السياسة تطبيقات الهاتف والموقع الإلكتروني معاً.',
  },
  'store.privacy.s2_title': { en: 'Account and profile information', ar: 'معلومات الحساب والملف الشخصي' },
  'store.privacy.s2_body': {
    en: 'When you create an account or update your profile, we collect:\n\n• Your first and last name, email address and phone number (the phone number is requested when you sign up with email).\n• Your password, which is handled by Firebase Authentication (Google). We never see or store it.\n• If you sign in with Google: the name, email address and profile photo of your Google account.\n• If you sign in with Apple: the name and email address Apple shares with us. If you choose to hide your email, Apple gives us a private relay address that forwards messages to you.\n• A profile photo, if you upload one, and your language preference.',
    ar: 'عند إنشاء حساب أو تحديث ملفك الشخصي، نجمع ما يلي:\n\n• اسمك الأول واسم العائلة وبريدك الإلكتروني ورقم هاتفك (يُطلب رقم الهاتف عند التسجيل بالبريد الإلكتروني).\n• كلمة المرور، وتتولّى خدمة Firebase Authentication من Google التعامل معها، فلا نطّلع عليها ولا نخزّنها.\n• عند تسجيل الدخول باستخدام Google: الاسم والبريد الإلكتروني وصورة الملف الشخصي في حسابك على Google.\n• عند تسجيل الدخول باستخدام Apple: الاسم والبريد الإلكتروني اللذان تشاركهما Apple معنا. وإذا اخترت إخفاء بريدك، تزوّدنا Apple بعنوان ترحيل خاص يعيد توجيه الرسائل إليك.\n• صورة الملف الشخصي إن رفعتها، واللغة التي تفضّلها.',
  },
  'store.privacy.s3_title': { en: 'Health and fitness data', ar: 'بيانات الصحة واللياقة' },
  'store.privacy.s3_body': {
    en: 'To run your programs and track your progress, the app stores data you enter or create:\n\n• Body measurements such as weight, height, age, body-fat percentage, resting heart rate, fitness level and training goal, and their history.\n• Workout progress: completed sessions, sets, weights, times, personal bests and training minutes.\n• Nutrition: your food log, ticked meal-plan items, foods you add yourself and your grocery list.\n• For custom programs: the answers, photos and videos you submit for your assessment.\n\nSome of this information relates to your health. We use it only to provide the app\'s features and coaching. It is never used for advertising and is never sold.',
    ar: 'لتشغيل برامجك ومتابعة تقدّمك، يحفظ التطبيق البيانات التي تُدخلها أو تُنشئها:\n\n• قياسات الجسم مثل الوزن والطول والعمر ونسبة الدهون ومعدّل نبض القلب أثناء الراحة ومستوى اللياقة وهدف التدريب، وسجلّها عبر الوقت.\n• تقدّم التمارين: الحصص المكتملة والمجموعات والأوزان والأزمنة والأرقام القياسية الشخصية ودقائق التدريب.\n• التغذية: سجل طعامك، ووجبات خطتك التي أشرت إليها، والأطعمة التي تضيفها بنفسك، وقائمة مشترياتك الغذائية.\n• للبرامج المخصّصة: الإجابات والصور والفيديوهات التي ترسلها لتقييمك.\n\nيتعلّق بعض هذه المعلومات بصحتك، ولا نستخدمها إلا لتقديم ميزات التطبيق والتدريب. ولا تُستخدم أبداً للإعلانات ولا تُباع.',
  },
  'store.privacy.s4_title': { en: 'Food photos and food lookups', ar: 'صور الطعام والبحث عن الأطعمة' },
  'store.privacy.s4_body': {
    en: 'When you scan a meal with the camera, the photo is sent from our server to Anthropic, the provider of the Claude AI model, to estimate the foods and their calories and macronutrients. We do not save the photo: it is used only for that estimate. According to Anthropic\'s commercial terms, data sent through its API is not used to train its models. The foods you choose to log from the result are saved in your food log.\n\nWhen you search for a food or scan a barcode, the search words or the barcode number are sent from our server to Open Food Facts, a public food database. No account details are sent with them.',
    ar: 'عند تصوير وجبة بالكاميرا، تُرسَل الصورة من خادمنا إلى شركة Anthropic، مزوّدة نموذج الذكاء الاصطناعي Claude، لتقدير الأطعمة وسعراتها الحرارية وعناصرها الغذائية. لا نحفظ الصورة، بل تُستخدم لهذا التقدير فقط. ووفقاً للشروط التجارية لشركة Anthropic، لا تُستخدم البيانات المرسَلة عبر واجهتها البرمجية لتدريب نماذجها. أما الأطعمة التي تختار تسجيلها من النتيجة فتُحفظ في سجل طعامك.\n\nعند البحث عن طعام أو مسح رمز شريطي، تُرسَل كلمات البحث أو رقم الرمز من خادمنا إلى Open Food Facts، وهي قاعدة بيانات عامة للأغذية، دون إرسال أي من بيانات حسابك معها.',
  },
  'store.privacy.s5_title': { en: 'Messages and uploads', ar: 'الرسائل والملفات المرفوعة' },
  'store.privacy.s5_body': {
    en: 'When you chat with a coach or with our support team, we store your messages and any photos or videos you send, so the conversation is available to both sides. Coaches and support staff can read the conversations they are part of.',
    ar: 'عند مراسلة مدرب أو فريق الدعم، نحفظ رسائلك وأي صور أو فيديوهات ترسلها، لتبقى المحادثة متاحة للطرفين. ويستطيع المدربون وفريق الدعم قراءة المحادثات التي يشاركون فيها.',
  },
  'store.privacy.s6_title': { en: 'Purchases', ar: 'المشتريات' },
  'store.privacy.s6_body': {
    en: 'Purchases in the iPhone and Android apps are processed by Apple (App Store) or Google (Google Play). We never receive or store your card or payment details. We store which programs your account has unlocked and, for custom programs, the request details including the price. Apple and Google handle receipts, refunds and subscription management under their own terms.',
    ar: 'تُعالِج Apple (عبر App Store) أو Google (عبر Google Play) عمليات الشراء في تطبيقَي iPhone وAndroid، ولا نتلقّى بيانات بطاقتك أو الدفع ولا نخزّنها. نحفظ البرامج المفعّلة في حسابك، وتفاصيل طلبات البرامج المخصّصة بما فيها السعر. وتتولّى Apple وGoogle الإيصالات والاسترداد وإدارة الاشتراكات وفق شروطهما.',
  },
  'store.privacy.s7_title': { en: 'Technical data, activity log and notifications', ar: 'البيانات التقنية وسجل النشاط والإشعارات' },
  'store.privacy.s7_body': {
    en: '• Our backend is Google Firebase. When you use the app, Google processes technical data such as your IP address, device and browser type and sign-in times to run the service and keep it secure.\n• On the website we use Google reCAPTCHA (through Firebase App Check) to block automated abuse; it collects device and browser information. Fonts and page styles are loaded from Google Fonts and a public content network, which receive your IP address.\n• We keep an activity log of key events — sign-ups, sign-ins, purchases and completed workouts — with your name and email. Only our administrators can see it, and we use it to run and support the service.\n• If you allow notifications in your web browser, we store a notification token so we can send you notifications.\n• The app saves some settings on your device, such as your language and your signed-in session.\n\nWe do not use advertising trackers or third-party analytics, and we do not track you across other companies\' apps or websites.',
    ar: '• تعمل خوادمنا على منصة Google Firebase. وعند استخدامك التطبيق، تعالج Google بيانات تقنية مثل عنوان IP ونوع الجهاز والمتصفح وأوقات تسجيل الدخول، لتشغيل الخدمة والحفاظ على أمانها.\n• نستخدم على الموقع خدمة Google reCAPTCHA (عبر Firebase App Check) لمنع الإساءة الآلية، وهي تجمع معلومات عن الجهاز والمتصفح. كما تُحمَّل الخطوط وأنماط الصفحات من Google Fonts ومن شبكة توزيع محتوى عامة، فيصل إليهما عنوان IP الخاص بك.\n• نحتفظ بسجل نشاط للأحداث الرئيسية — إنشاء الحساب وتسجيل الدخول والمشتريات والتمارين المكتملة — مع اسمك وبريدك الإلكتروني. لا يطّلع عليه إلا مسؤولو المنصة، ونستخدمه لتشغيل الخدمة ودعمها.\n• إذا سمحت بالإشعارات في متصفحك، نحفظ رمز إشعارات لنتمكّن من إرسال الإشعارات إليك.\n• يحفظ التطبيق بعض الإعدادات على جهازك، مثل اللغة وجلسة تسجيل الدخول.\n\nلا نستخدم أدوات تتبّع إعلانية ولا خدمات تحليلات من أطراف ثالثة، ولا نتتبّعك عبر تطبيقات الشركات الأخرى أو مواقعها.',
  },
  'store.privacy.s8_title': { en: 'How we use your data', ar: 'كيف نستخدم بياناتك' },
  'store.privacy.s8_body': {
    en: '• To create and protect your account and sign you in.\n• To deliver your programs, track your workouts, measurements and nutrition, and show your progress.\n• To let your coaches and our support team help you.\n• To estimate food from photos and look up food information when you ask.\n• To unlock what you have bought.\n• To keep the service working, fix problems and prevent abuse.\n\nWe do not sell your personal data and do not use it for advertising.',
    ar: '• لإنشاء حسابك وحمايته وتسجيل دخولك.\n• لتقديم برامجك ومتابعة تمارينك وقياساتك وتغذيتك وعرض تقدّمك.\n• لتمكين مدربيك وفريق الدعم من مساعدتك.\n• لتقدير الطعام من الصور والبحث عن معلومات الأطعمة عند طلبك.\n• لتفعيل ما اشتريته.\n• للحفاظ على عمل الخدمة وإصلاح المشكلات ومنع إساءة الاستخدام.\n\nلا نبيع بياناتك الشخصية ولا نستخدمها للإعلانات.',
  },
  'store.privacy.s9_title': { en: 'Who can see your data', ar: 'من يمكنه الاطلاع على بياناتك' },
  'store.privacy.s9_body': {
    en: '• Coaches and our staff: the coaches and administrators of The One Training can see your profile, body measurements, workouts and nutrition so they can coach and support you.\n• Service providers who process data for us: Google (Firebase — hosting, database, file storage, sign-in and server functions), Anthropic (food-photo estimates, and the AI tools our coaches use to draft training programs from the program details they write), Open Food Facts (food search and barcodes), and Apple or Google for sign-in and in-app purchases.\n• Authorities, when the law requires it.\n\nWe do not share your personal data with anyone else.',
    ar: '• المدربون وفريقنا: يستطيع مدربو The One Training ومسؤولوها الاطلاع على ملفك الشخصي وقياسات جسمك وتمارينك وتغذيتك، ليتمكّنوا من تدريبك ودعمك.\n• مزوّدو الخدمات الذين يعالجون البيانات لصالحنا: Google (منصة Firebase — الاستضافة وقاعدة البيانات وتخزين الملفات وتسجيل الدخول ووظائف الخادم)، وAnthropic (تقدير الطعام من الصور، وأدوات الذكاء الاصطناعي التي يستخدمها مدربونا لصياغة برامج التدريب انطلاقاً من تفاصيل البرامج التي يكتبونها)، وOpen Food Facts (البحث عن الأطعمة والرموز الشريطية)، وApple أو Google لتسجيل الدخول والمشتريات داخل التطبيق.\n• الجهات الرسمية، عندما يفرض القانون ذلك.\n\nلا نشارك بياناتك الشخصية مع أي جهة أخرى.',
  },
  'store.privacy.s10_title': { en: 'Where your data is stored', ar: 'أين تُخزَّن بياناتك' },
  'store.privacy.s10_body': {
    en: 'Your data is stored and processed on Google Cloud through Firebase. Our server functions run in Google\'s Middle East (Doha) region; other parts of Firebase and our service providers may store or process data in other countries, including the United States. They protect it under their own security and data-protection terms.',
    ar: 'تُخزَّن بياناتك وتُعالَج على Google Cloud عبر Firebase. تعمل وظائف خادمنا في منطقة الشرق الأوسط (الدوحة) لدى Google، وقد تخزّن أجزاء أخرى من Firebase ومزوّدو خدماتنا البيانات أو تعالجها في دول أخرى، منها الولايات المتحدة، مع حمايتها وفق شروط الأمان وحماية البيانات الخاصة بهم.',
  },
  'store.privacy.s11_title': { en: 'How long we keep your data', ar: 'مدة الاحتفاظ بالبيانات' },
  'store.privacy.s11_body': {
    en: 'We keep your data for as long as your account exists. When you delete your account, your profile, measurements, workouts, nutrition data, custom program requests, support conversations, the messages and files you sent to coaches, and your profile photo are deleted from our live systems straight away. Activity-log entries are kept for our records with your name, email and photo removed. Copies in our service providers\' backups and logs are removed on their regular schedule.',
    ar: 'نحتفظ ببياناتك ما دام حسابك قائماً. وعند حذف حسابك، تُحذف فوراً من أنظمتنا العاملة بيانات ملفك الشخصي وقياساتك وتمارينك وتغذيتك وطلبات البرامج المخصّصة ومحادثات الدعم والرسائل والملفات التي أرسلتها إلى المدربين وصورة ملفك الشخصي. ونحتفظ بقيود سجل النشاط لأغراض سجلاتنا بعد إزالة اسمك وبريدك الإلكتروني وصورتك منها. أما النسخ الموجودة في النسخ الاحتياطية والسجلات لدى مزوّدي الخدمة فتُحذف وفق جداولهم المعتادة.',
  },
  'store.privacy.s12_title': { en: 'Your choices and rights', ar: 'خياراتك وحقوقك' },
  'store.privacy.s12_body': {
    en: '• View and correct your profile in Settings, and your measurements in My Vitals.\n• Delete your account and its data at any time in Settings → Account → Delete account (see our Delete account page for details).\n• Ask us for a copy of your data, or ask any privacy question, using the contact details below.\n• Turn off camera or notification access at any time in your device or browser settings.\n\nDepending on where you live, local law may give you further rights, such as the right to object to processing or to complain to a data protection authority.',
    ar: '• اطّلع على ملفك الشخصي وصحّحه من «الإعدادات»، وقياساتك من صفحة «مؤشراتي».\n• احذف حسابك وبياناته في أي وقت من «الإعدادات» ← «الحساب» ← «حذف الحساب» (التفاصيل في صفحة حذف الحساب).\n• اطلب نسخة من بياناتك أو اطرح أي سؤال عن الخصوصية عبر وسيلة التواصل أدناه.\n• أوقف صلاحية الكاميرا أو الإشعارات متى شئت من إعدادات جهازك أو متصفحك.\n\nوقد يمنحك القانون المحلي في بلدك حقوقاً إضافية، مثل حق الاعتراض على المعالجة أو تقديم شكوى إلى هيئة حماية البيانات.',
  },
  'store.privacy.s13_title': { en: 'Children', ar: 'الأطفال' },
  'store.privacy.s13_body': {
    en: 'The app is not intended for children under 16, and we do not knowingly collect data from them. If you believe a child has given us personal data, contact us and we will delete it.',
    ar: 'التطبيق غير موجّه للأطفال دون سن 16 عاماً، ولا نجمع بياناتهم عن علم. إذا كنت تعتقد أن طفلاً زوّدنا ببيانات شخصية، فتواصل معنا وسنحذفها.',
  },
  'store.privacy.s14_title': { en: 'Changes to this policy', ar: 'التغييرات على هذه السياسة' },
  'store.privacy.s14_body': {
    en: 'If we change this policy, we will update the date at the top of this page and, for important changes, let you know in the app.',
    ar: 'إذا عدّلنا هذه السياسة، فسنحدّث التاريخ في أعلى هذه الصفحة، ونبلغك داخل التطبيق بالتغييرات المهمة.',
  },

  // ── Terms of Use ───────────────────────────────────────────────────────
  'store.terms.title': { en: 'Terms of Use', ar: 'شروط الاستخدام' },
  'store.terms.intro': {
    en: 'These Terms of Use are an agreement between you and {operator}. They apply whenever you use The One Training app or website. Please read them carefully.',
    ar: 'شروط الاستخدام هذه اتفاقية بينك وبين {operator}، وتسري كلما استخدمت تطبيق The One Training أو موقعه الإلكتروني. يُرجى قراءتها بعناية.',
  },
  'store.terms.s1_title': { en: 'Accepting these terms', ar: 'قبول الشروط' },
  'store.terms.s1_body': {
    en: 'By creating an account or using the app, you agree to these terms and to our Privacy Policy. If you do not agree, please do not use the app.',
    ar: 'بإنشاء حساب أو استخدام التطبيق، فإنك توافق على هذه الشروط وعلى سياسة الخصوصية. وإذا لم توافق عليها، فيُرجى عدم استخدام التطبيق.',
  },
  'store.terms.s2_title': { en: 'Your account', ar: 'حسابك' },
  'store.terms.s2_body': {
    en: '• You must be at least 16 years old, or have permission from a parent or guardian.\n• Give accurate information and keep your sign-in details safe. You are responsible for what happens on your account.\n• An account is for one person; do not share it.',
    ar: '• يجب ألا يقل عمرك عن 16 عاماً، أو أن تحصل على إذن أحد والديك أو وليّ أمرك.\n• قدّم معلومات صحيحة وحافظ على سرية بيانات تسجيل دخولك، فأنت مسؤول عمّا يجري في حسابك.\n• الحساب مخصّص لشخص واحد، فلا تشاركه مع غيرك.',
  },
  'store.terms.s3_title': { en: 'Health and safety', ar: 'الصحة والسلامة' },
  'store.terms.s3_body': {
    en: 'The app provides general fitness and nutrition information and coaching. It is not medical advice and does not replace a doctor.\n\n• Talk to a doctor before starting a new exercise or nutrition program, especially if you have a medical condition or an injury, or are pregnant.\n• Stop exercising and seek medical help if you feel pain, dizziness or shortness of breath.\n• Train within your own limits. You take part at your own risk.',
    ar: 'يقدّم التطبيق معلومات عامة عن اللياقة والتغذية وخدمات تدريب، ولا يُعدّ نصيحة طبية ولا يغني عن الطبيب.\n\n• استشر طبيباً قبل بدء برنامج تمارين أو تغذية جديد، خصوصاً إذا كانت لديك حالة صحية أو إصابة، أو كنتِ حاملاً.\n• توقّف عن التمرين واطلب المساعدة الطبية إذا شعرت بألم أو دوار أو ضيق في التنفس.\n• تدرّب في حدود قدراتك، فمشاركتك على مسؤوليتك الشخصية.',
  },
  'store.terms.s4_title': { en: 'Programs, coaching and estimates', ar: 'البرامج والتدريب والتقديرات' },
  'store.terms.s4_body': {
    en: 'Programs, coaching messages and nutrition plans are general guidance. Calorie and nutrition figures — including estimates made by AI from food photos — are approximate and may be wrong. Results differ from person to person and are not guaranteed.',
    ar: 'البرامج ورسائل المدربين وخطط التغذية إرشادات عامة. وأرقام السعرات والعناصر الغذائية — بما فيها التقديرات التي يُعدّها الذكاء الاصطناعي من صور الطعام — تقريبية وقد تكون غير دقيقة. وتختلف النتائج من شخص لآخر ولا يمكن ضمانها.',
  },
  'store.terms.s5_title': { en: 'Purchases and refunds', ar: 'المشتريات والاسترداد' },
  'store.terms.s5_body': {
    en: '• Programs bought in the iPhone or Android app are sold through Apple\'s App Store or Google Play, and their terms apply to payment, billing and refunds. Refund requests are made to Apple or Google.\n• A purchased program is for your personal use with your account.\n• Prices are shown before you buy. Program content may be updated or improved over time.',
    ar: '• تُباع البرامج المشتراة في تطبيقَي iPhone وAndroid عبر App Store من Apple أو Google Play، وتسري شروطهما على الدفع والفوترة والاسترداد، وتُقدَّم طلبات الاسترداد إلى Apple أو Google.\n• البرنامج المشترى مخصّص لاستخدامك الشخصي من خلال حسابك.\n• تُعرض الأسعار قبل الشراء، وقد يُحدَّث محتوى البرامج أو يُحسَّن مع الوقت.',
  },
  'store.terms.s6_title': { en: 'Acceptable use', ar: 'الاستخدام المقبول' },
  'store.terms.s6_body': {
    en: 'Please do not:\n\n• break the law or these terms, or harm other users, coaches or staff;\n• post or send content that is abusive, hateful, sexual or misleading, or that you have no right to share;\n• copy, resell or share paid programs, or try to access accounts or data that are not yours;\n• interfere with the app\'s security or operation, or use bots or scripts to access it.',
    ar: 'يُرجى عدم القيام بما يلي:\n\n• مخالفة القانون أو هذه الشروط، أو إيذاء المستخدمين الآخرين أو المدربين أو فريق العمل؛\n• نشر أو إرسال محتوى مسيء أو يحضّ على الكراهية أو جنسي أو مضلِّل، أو محتوى لا يحق لك مشاركته؛\n• نسخ البرامج المدفوعة أو إعادة بيعها أو مشاركتها، أو محاولة الوصول إلى حسابات أو بيانات لا تخصّك؛\n• التدخّل في أمان التطبيق أو تشغيله، أو استخدام برامج آلية للوصول إليه.',
  },
  'store.terms.s7_title': { en: 'Your content', ar: 'المحتوى الخاص بك' },
  'store.terms.s7_body': {
    en: 'You keep ownership of the messages, photos, videos and data you add. You allow us to store and process them to run the app, and to share them with your coaches and our support team as described in the Privacy Policy.',
    ar: 'تبقى ملكية الرسائل والصور والفيديوهات والبيانات التي تضيفها لك. وتأذن لنا بحفظها ومعالجتها لتشغيل التطبيق، ومشاركتها مع مدربيك وفريق الدعم على النحو الموضّح في سياسة الخصوصية.',
  },
  'store.terms.s8_title': { en: 'Our content', ar: 'المحتوى الخاص بنا' },
  'store.terms.s8_body': {
    en: 'The app, its design, programs, videos and text belong to {operator} or to its coaches and partners, and are protected by law. You may use them only inside the app, for your own training.',
    ar: 'التطبيق وتصميمه وبرامجه وفيديوهاته ونصوصه مملوكة لـ{operator} أو لمدربيه وشركائه، ويحميها القانون. ولا يجوز لك استخدامها إلا داخل التطبيق ولأغراض تدريبك الشخصي.',
  },
  'store.terms.s9_title': { en: 'Ending your account', ar: 'إنهاء حسابك' },
  'store.terms.s9_body': {
    en: 'You can delete your account at any time in Settings → Account. We may suspend or close accounts that break these terms. Deleting your account does not cancel a subscription bought through Apple or Google — cancel it in your store account.',
    ar: 'يمكنك حذف حسابك في أي وقت من «الإعدادات» ← «الحساب». ويجوز لنا إيقاف الحسابات التي تخالف هذه الشروط أو إغلاقها. ولا يؤدي حذف الحساب إلى إلغاء أي اشتراك اشتريته عبر Apple أو Google، بل يجب إلغاؤه من حسابك في المتجر.',
  },
  'store.terms.s10_title': { en: 'Disclaimers and liability', ar: 'إخلاء المسؤولية وحدودها' },
  'store.terms.s10_body': {
    en: 'The app is provided "as is". We work to keep it accurate and available, but we cannot promise that it will always be free of errors or interruptions. To the extent the law allows, {operator} is not liable for indirect losses, or for injuries resulting from exercise you choose to do. Nothing in these terms limits rights you have under laws that cannot be excluded.',
    ar: 'يُقدَّم التطبيق «كما هو». ونعمل على أن يبقى دقيقاً ومتاحاً، لكننا لا نضمن خلوّه الدائم من الأخطاء أو الانقطاعات. وفي الحدود التي يسمح بها القانون، لا يتحمّل {operator} المسؤولية عن الخسائر غير المباشرة، ولا عن الإصابات الناتجة عن تمارين تختار أداءها. ولا يحدّ أيٌّ مما ورد في هذه الشروط من الحقوق التي تكفلها لك القوانين التي لا يجوز استثناؤها.',
  },
  'store.terms.s11_title': { en: 'Apple and Google', ar: 'Apple وGoogle' },
  'store.terms.s11_body': {
    en: 'If you downloaded the app from the Apple App Store, Apple\'s standard Licensed Application End User License Agreement also applies, and Apple is not responsible for the app or its support. Likewise, Google is not responsible for the app if you downloaded it from Google Play.',
    ar: 'إذا نزّلت التطبيق من App Store، فتسري أيضاً اتفاقية ترخيص المستخدم النهائي القياسية من Apple، ولا تتحمّل Apple المسؤولية عن التطبيق أو دعمه. وكذلك لا تتحمّل Google المسؤولية عن التطبيق إذا نزّلته من Google Play.',
  },
  'store.terms.s12_title': { en: 'Changes and governing law', ar: 'التعديلات والقانون الحاكم' },
  'store.terms.s12_body': {
    en: 'We may update these terms. When we do, we will change the date at the top of this page and let you know in the app about important changes. Continuing to use the app means you accept the updated terms. These terms are governed by the laws of {country}.',
    ar: 'قد نُحدّث هذه الشروط، وعندها سنغيّر التاريخ في أعلى هذه الصفحة ونبلغك داخل التطبيق بالتغييرات المهمة. ويعني استمرارك في استخدام التطبيق قبولك للشروط المحدَّثة. وتخضع هذه الشروط لقوانين {country}.',
  },
} as const;

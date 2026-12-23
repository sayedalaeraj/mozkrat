/* مذكرة التفوق — طبقة اللغة (عربي / إنجليزي)
   ملف مستقل بيتحمّل في الهيدر قبل app.js: بيحدد لغة الصفحة واتجاهها،
   وبيترجم واجهة التطبيق كلها من غير ما يلمس التصميم أو المحتوى العربي.
   اللغة الافتراضية عربي، والاختيار بيتحفظ في localStorage (mt_lang). */
(function () {
  'use strict';

  var LANG_KEY = 'mt_lang';
  var S = { lang: 'ar' };
  try { S.lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'; } catch (e) { S.lang = 'ar'; }
  /* لينك بلغة محددة: ?lang=en أو ?lang=ar (بيتخزن زيه زي الزرار) */
  try {
    var urlLang = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (urlLang === 'en' || urlLang === 'ar') {
      S.lang = urlLang;
      try { localStorage.setItem(LANG_KEY, urlLang); } catch (e2) { }
    }
  } catch (e) { }

  /* ================= أدوات نصية ================= */
  function latinDigits(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ================= قاموس الواجهة (نص عربي كامل ← إنجليزي) ================= */
  var EXACT = {
    /* العلامة والاسم */
    'مذكرة التفوق': 'Mozkrat El Tafawok',
    'مذكرة التفوق — رياضيات': 'Mozkrat El Tafawok — Mathematics',
    'مذكرة التفوق — رياضيات السيد الأعرج': 'Mozkrat El Tafawok — Elsayed Elaeraj Mathematics',
    'مذكرة التفوق — جديد': 'Mozkrat El Tafawok — new',
    'رياضيات · السيد الأعرج': 'Mathematics · Elsayed Elaeraj',
    'الأستاذ السيد الأعرج': 'Mr. Elsayed Elaeraj',
    'السيد الأعرج': 'Elsayed Elaeraj',
    'مدرس رياضيات': 'Mathematics teacher',
    'مساعد مذكرة التفوق': 'Mozkrat El Tafawok assistant',
    'المساعد': 'Assistant',

    /* التابات والأقسام */
    'الرئيسية': 'Home',
    'المكتبة': 'Library',
    'الفيديوهات': 'Videos',
    'تواصل': 'Contact',
    'الصفوف': 'Grades',
    'الأقسام': 'Sections',
    'المذكرات والملازم': 'Notes & booklets',
    'النماذج والحلول': 'Exams & solutions',
    'نماذج امتحانات': 'Model exams',
    'تقييمات وزارية': 'Ministry assessments',
    'حل الكتب': 'Book solutions',
    'كتب الوزارة': 'Ministry books',
    'ملازم': 'Booklets',
    'مذكرات وملازم': 'Notes & booklets',
    'مقالات تعليمية': 'Articles',
    'مقالات': 'Articles',
    'مراجعات': 'Revision',
    'مراجعة': 'Revision',
    'فيديوهات الشرح': 'Video lessons',
    'تيك توك': 'TikTok',
    'تليجرام': 'Telegram',
    'يوتيوب': 'YouTube',
    'فيسبوك': 'Facebook',
    'الكل': 'All',
    'كل الصفوف': 'All grades',
    'الترم الأول': 'Term 1',
    'الترم الثاني': 'Term 2',
    'ترم أول': 'Term 1',
    'ترم تاني': 'Term 2',
    'أحدث الملفات': 'Latest files',
    'شوف الكل': 'See all',
    'جديد': 'New',

    /* الصفوف */
    'أولى ابتدائي': 'Primary 1',
    'تانية ابتدائي': 'Primary 2',
    'تالتة ابتدائي': 'Primary 3',
    'رابعة ابتدائي': 'Primary 4',
    'خامسة ابتدائي': 'Primary 5',
    'سادسة ابتدائي': 'Primary 6',
    'أولى إعدادي': 'Prep 1',
    'تانية إعدادي': 'Prep 2',
    'تالتة إعدادي': 'Prep 3',
    'أولى ثانوي': 'Secondary 1',
    'تانية ثانوي': 'Secondary 2',
    'تالتة ثانوي': 'Secondary 3',

    /* الشهور */
    'يناير': 'Jan', 'فبراير': 'Feb', 'مارس': 'Mar', 'أبريل': 'Apr',
    'مايو': 'May', 'يونيو': 'Jun', 'يوليو': 'Jul', 'أغسطس': 'Aug',
    'سبتمبر': 'Sep', 'أكتوبر': 'Oct', 'نوفمبر': 'Nov', 'ديسمبر': 'Dec',

    /* أزرار وواجهة عامة */
    '→ رجوع': '← Back',
    'تفعيل': 'Enable',
    'تثبيت': 'Install',
    'تمام': 'OK',
    'إغلاق': 'Close',
    'إرسال': 'Send',
    'يلا نبدأ': "Let's start",
    'ابحث عن مذكرة': 'Search for a note',
    '🔊 اسمع': '🔊 Play',
    '🔊 اسمع الترحيب': '🔊 Play the welcome',
    'اسمع الترحيب': 'Play the welcome',
    'رسالة الترحيب بالصوت': 'Welcome message audio',
    'شوف رسالة الترحيب': 'Show the welcome message',
    'تظهر رسالة الترحيب من الأول': 'Shows the welcome message again',
    'بحث': 'Search',
    'بحث في المكتبة': 'Search the library',
    'أقسام التطبيق': 'App sections',
    'فهرس المكتبة': 'Library index',
    'فهرس المكتبة كامل': 'Full library index',
    'فهرس المكتبة كامل (كل الملفات)': 'Full library index (all files)',
    'كل الفيديوهات': 'All videos',
    'شروط الاستخدام': 'Terms of use',
    'بيانات الموقع': 'Site info',
    'حمّل نسخة الأندرويد': 'Download the Android version',
    'ابحث عن درس أو نموذج أو صف…': 'Search a lesson, exam or grade…',
    'ابحث بالاسم أو الدرس…': 'Search by name or lesson…',
    'اكتب أو اختار من فوق…': 'Type or pick from above…',
    'اسأل عن مذكرة أو اكتب معادلة زي 2x+5=15': 'Ask for a note or type an equation like 2x+5=15',
    'سؤال للمساعد': 'Ask the assistant',
    'تثبيت التطبيق': 'Install the app',
    'قناة الأستاذ السيد الأعرج على يوتيوب — افتح القناة': 'Mr. Elsayed Elaeraj on YouTube — open the channel',
    'الوضع الليلي': 'Dark mode',
    'الوضع النهاري': 'Light mode',

    /* الرئيسية */
    'جديد على قناة الأستاذ السيد الأعرج — شرح وحلول رياضيات لكل الصفوف · اضغط واشترك في القناة ·':
      'New on Mr. Elsayed Elaeraj’s channel — maths explanations and solutions for every grade · tap and subscribe ·',
    'فعّل إشعارات التطبيق': 'Turn on app notifications',
    'يوصلك تنبيه بأي مذكرة أو نموذج أو فيديو جديد — حتى والتطبيق مقفول.':
      'Get an alert for any new note, exam or video — even while the app is closed.',
    'أهلاً بك في مذكرة التفوق': 'Welcome to Mozkrat El Tafawok',
    'ملازم ونماذج وحلول وفيديوهات — اختار صفك وابدأ': 'Notes, exams, solutions and videos — pick your grade and start',
    'ملازم ومذكرات الرياضيات، ونماذج الامتحانات وحلولها، وشرح بالفيديو — من أولى ابتدائي لتالتة ثانوي.':
      'Maths notes and booklets, ministry exam models with full solutions, and video explanations — from Primary 1 to Secondary 3.',
    'مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات.': 'Mozkrat El Tafawok — a free app for maths students.',
    'تطبيق مجاني لطلاب الرياضيات': 'a free app for maths students',
    'ثبّت التطبيق على شاشتك': 'Install the app on your home screen',
    'يفتح بضغطة، ويشتغل بدون إنترنت.': 'Opens in one tap and works offline.',
    'من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية': 'In Safari: Share button → Add to Home Screen',

    /* صفحة الترحيب */
    'أهلاً بيك في مذكرة التفوق': 'Welcome to Mozkrat El Tafawok',
    'مذكرات وملازم الرياضيات ونماذج الامتحانات وحلولها وفيديوهات الشرح — من أولى ابتدائي لتالتة ثانوي':
      'Maths notes and booklets, ministry exam models with solutions, and video lessons — from Primary 1 to Secondary 3',

    /* المكتبة والصف */
    'مفيش نتائج مطابقة.': 'No matching results.',
    'امسح الفلاتر': 'Clear filters',
    'مفيش مواد في الترم ده.': 'No items in this term.',
    'عنصر': 'items',
    'مادة': 'items',

    /* الفيديوهات */
    'شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.': 'Explanations and solutions on Mr. Elsayed Elaeraj’s YouTube channel.',
    'آخر منشورات قناة أخبارنا على تليجرام.': 'The latest posts from the Akhbarona Telegram channel.',
    'مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.': 'Short clips from Mr. Elsayed Elaeraj’s TikTok account.',
    'افتح القناة على يوتيوب': 'Open the channel on YouTube',
    'افتح الحساب على تيك توك': 'Open the account on TikTok',
    'فيديو شرح': 'Video lesson',
    'منشور على تليجرام': 'Telegram post',
    'فيديو من مذكرة التفوق': 'A video from Mozkrat El Tafawok',

    /* الكروت والملفات */
    'ملف PDF': 'PDF file',
    'ملفات PDF': 'PDF files',
    'صفحة': 'page',
    'صفحات': 'pages',
    'مقال على الموقع': 'Article on the site',
    'نسخ اللينك': 'Copy link',
    'نسخ لينك المنشور / مشاركة': 'Copy link / share',
    'اتنسخ اللينك ✓': 'Link copied ✓',
    'افتح الملف': 'Open file',
    'افتح المقال': 'Open article',
    'افتح على تليجرام': 'Open on Telegram',
    'الصفحة على الموقع': 'Page on the site',
    'شارك': 'Share',
    'شارك التطبيق': 'Share the app',
    'ابعته لصاحبك أو لطلابك': 'Send it to a friend or your students',
    'استكمال القراءة والتحميل — اقرأ الباقي على الموقع': 'Continue reading & download — read the rest on the site',
    'مفيش صفحة على الموقع للمذكرة دي.': 'This note has no page on the site.',
    'تحميل من موقع الوزارة': 'Download from the ministry site',
    'فتح في جوجل درايف': 'Open in Google Drive',
    'انسخ اللينك من هنا وابعته:': 'Copy the link here and send it:',

    /* تواصل */
    'تواصل واتساب': 'WhatsApp',
    'لطلب المذكرات أو الاستفسار': 'Order notes or ask a question',
    'موقع أخبارنا': 'Akhbarona website',
    'كل المقالات والملازم على الموقع': 'All articles and notes on the site',
    'قناة يوتيوب': 'YouTube channel',
    'صفحة الأستاذ السيد الأعرج': 'Mr. Elsayed Elaeraj’s page',
    'عنوان الدروس': 'Lessons address',
    'افتح الموقع على الخريطة': 'Open the location on the map',
    'حمّل التطبيق': 'Download the app',
    'نسخة أندرويد (APK) — تثبيت مباشر': 'Android version (APK) — direct install',
    'إشعارات المحتوى الجديد': 'New content notifications',
    'اضغط للتفعيل — خبر أو فيديو أو منشور جديد': 'Tap to enable — new article, video or post',
    'مفعّلة — هيوصلك تنبيه بأي جديد': 'On — you get an alert for anything new',
    'مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات': 'Off — tap Enable and accept the permission to get alerts',
    'الإشعارات مرفوضة من إعدادات المتصفح': 'Notifications are blocked in the browser settings',
    'الإشعارات مرفوضة — فعّلها من إعدادات المتصفح': 'Notifications are blocked — enable them in the browser settings',
    'الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك': 'Permission granted but the subscription is incomplete — tap to renew',
    'التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات':
      'The app is open inside another app’s browser — open it in Chrome to turn on notifications',
    'المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم': 'This browser does not support notifications — open the link in Chrome',
    'المتصفح ده مش بيدعم الإشعارات — جرّب كروم': 'This browser does not support notifications — try Chrome',
    'الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني':
      'Notifications will not turn on here — open the link in Chrome and try again',
    'مش قدرنا نفعّل الإشعارات — جرّب من كروم': 'We could not turn notifications on — try Chrome',
    'تم تفعيل الإشعارات': 'Notifications are on',
    'الإشعارات اتقفلت': 'Notifications are off',
    'الإشعارات شغالة — بعتنالك تجربة': 'Notifications work — we sent you a test',
    'هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.': 'You get an alert as soon as a new article, video or post is out.',
    'افتح التطبيق في كروم عشان تشغّل الإشعارات': 'Open the app in Chrome to turn on notifications',
    'كل الملفات PDF على جوجل درايف، والفيديوهات على يوتيوب. التطبيق بيشتغل من غير إنترنت للقوائم المحفوظة.':
      'All files are PDFs on Google Drive, and the videos are on YouTube. The app works offline for saved lists.',
    'الإصدار': 'Version',

    /* وحدات وأعداد */
    'فيديو': 'videos',
    'منشور': 'posts',
    'ملف جديد': 'new files',
    'فيديو جديد': 'new videos',
    'منشور جديد': 'new posts',
    'آخر تحديث': 'Updated',
    'مصر': 'Egypt',

    /* لوحة الإشعارات (fix.js) */
    'اقرأ': 'Read',
    'إعادة المحاولة': 'Retry',
    'تم': 'Done',
    'بيفعّل…': 'Enabling…',
    'الإشعارات اتفعّلت ✓': 'Notifications are on ✓',
    'الإشعارات لسه مش مفعّلة': 'Notifications are still off',
    'الإشعارات مش متسجّلة': 'Notifications are not registered',
    'الإشعارات مقفولة من إعدادات المتصفح': 'Notifications are blocked in the browser settings',
    'افتح التطبيق في كروم واسمح بالإشعارات.': 'Open the app in Chrome and allow notifications.',
    'افتح إعدادات الموقع في كروم واسمح بالإشعارات، وبعدها ارجع هنا.': 'Open the site settings in Chrome, allow notifications, then come back here.',
    'دوس تفعيل عشان الاشتراك يتسجل ويوصلك كل جديد.': 'Tap Enable so the subscription registers and you get everything new.',
    'هيوصلك تنبيه بكل جديد على طول.': 'You get an alert for everything new right away.',
    'المتصفح مش بيدعم الإشعارات هنا.': 'This browser does not support notifications here.',
    'المتصفح رفض الصلاحية. من إعدادات الموقع في كروم اسمح بالإشعارات.':
      'The browser denied the permission. Allow notifications from the site settings in Chrome.',
    'الصلاحية اتقبلت بس الاشتراك ما اتسجلش. جرّب تاني.': 'The permission was accepted but the subscription did not register. Try again.',
    'حصل خطأ أثناء التفعيل. جرّب تاني.': 'Something went wrong while enabling. Try again.',
    'كتب السيد الأعرج': 'By Elsayed Elaeraj',
    'قناة يوتيوب — شرح الرياضيات': 'YouTube channel — maths explanations',
    'واتساب للاستفسار وطلب المذكرات': 'WhatsApp to ask or order notes',

    /* حالات ورسائل */
    'اللينك ده مش موجود — دي المكتبة': 'That link does not exist — here is the library',
    'فيه تحديث جديد للتطبيق — اضغط للتحديث': 'A new app version is ready — tap to update',
    'بنحدّث…': 'Updating…',
    'وضع بدون إنترنت — بتحتاج نت لفتح الملفات والفيديوهات': 'Offline — you need internet to open files and videos',
    'تطبيق مذكرة التفوق — ملازم ونماذج رياضيات': 'Mozkrat El Tafawok app — maths notes and exams',
    'مذكرة التفوق — تطبيق مجاني': 'Mozkrat El Tafawok — free app',
    'مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.': 'No content loaded yet. Connect to the internet once.',
    'لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.': 'No content loaded yet. Connect to the internet once.',

    /* المساعد */
    'أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟': 'Hi — I am Mr. Elsayed’s assistant. How can I help?',
    'لقيت ده:': 'Found this:',
    'أقرب': 'Closest',
    'نتائج:': 'results:',
    'مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:': 'Nothing under that name — try another word or pick a grade:',
    'مذكرة أولى إعدادي': 'Prep 1 notes',
    'نماذج تالتة إعدادي': 'Prep 3 model exams',
    '✍️ حل معادلة': '✍️ Solve an equation',
    '📚 مذكرة تالتة إعدادي ترم أول': '📚 Prep 3 · Term 1 notes',
    'أهلاً بيك 🌿 اسألني عن درس أو اكتب مسألة وأنا أحلها لك.': 'Hi 🌿 Ask me about a lesson or type a problem and I will solve it.',
    'أنا معاك — اكتب مسألتك أو اسم المذكرة اللي بتدور عليها.': 'Here with you — type your problem or the name of the note you want.',
    'اتفضل، اكتب السؤال أو المسألة وأنا أحلها لك خطوة بخطوة.': 'Go ahead — type the question or problem and I will solve it step by step.',
    'مع السلامة 👋 أي وقت تحتاجني أنا هنا.': 'Bye 👋 I am here whenever you need me.',
    'الخطوات': 'Steps',
    'النتيجة': 'Result',
    'الحل': 'Solution'
  };

  /* عبارات بتتطابق جوه نص أطول (الأطول الأول) */
  var PHRASES = [
    ['ديسمبر', 'Dec'], ['نوفمبر', 'Nov'], ['أكتوبر', 'Oct'], ['سبتمبر', 'Sep'],
    ['أغسطس', 'Aug'], ['يوليو', 'Jul'], ['يونيو', 'Jun'], ['مايو', 'May'],
    ['أبريل', 'Apr'], ['مارس', 'Mar'], ['فبراير', 'Feb'], ['يناير', 'Jan'],
    [' ملفات PDF', ' PDF files'],
    [' ملف PDF', ' PDF file'],
    [' ملف جديد', ' new files'],
    [' ملفات جديدة', ' new files'],
    [' فيديو جديد', ' new videos'],
    [' فيديوهات جديدة', ' new videos'],
    [' منشور جديد', ' new posts'],
    [' منشورات جديدة', ' new posts'],
    [' فيديو', ' videos'],
    [' منشور', ' posts'],
    [' عنصر', ' items'],
    [' مادة', ' items'],
    [' صفحة', ' pages'],
    [' صفحات', ' pages'],
    ['آخر تحديث ', 'Updated '],
    ['أحدث الملفات', 'Latest files'],
    ['شوف الكل', 'See all'],
    ['ملفات PDF', 'PDF files'],
    ['ملف PDF', 'PDF file'],
    ['مذكرة التفوق', 'Mozkrat El Tafawok'],
    ['الأستاذ السيد الأعرج', 'Mr. Elsayed Elaeraj'],
    ['السيد الأعرج', 'Elsayed Elaeraj'],
    ['الترم الأول', 'Term 1'],
    ['الترم الثاني', 'Term 2'],
    ['ترم أول', 'Term 1'],
    ['ترم تاني', 'Term 2'],
    ['مراجعة', 'Revision'],
    ['مراجعات', 'Revision'],
    ['المكتبة', 'Library'],
    ['الفيديوهات', 'Videos'],
    ['الصفوف', 'Grades'],
    ['مذكرات وملازم', 'Notes & booklets'],
    ['نماذج امتحانات', 'Model exams'],
    ['حل الكتب', 'Book solutions'],
    ['كتب الوزارة', 'Ministry books'],
    ['تقييمات وزارية', 'Ministry assessments'],
    ['ملازم', 'Booklets'],
    ['مقالات تعليمية', 'Articles'],
    ['تليجرام', 'Telegram'],
    ['تيك توك', 'TikTok'],
    ['أولى ابتدائي', 'Primary 1'],
    ['تانية ابتدائي', 'Primary 2'],
    ['تالتة ابتدائي', 'Primary 3'],
    ['رابعة ابتدائي', 'Primary 4'],
    ['خامسة ابتدائي', 'Primary 5'],
    ['سادسة ابتدائي', 'Primary 6'],
    ['أولى إعدادي', 'Prep 1'],
    ['تانية إعدادي', 'Prep 2'],
    ['تالتة إعدادي', 'Prep 3'],
    ['أولى ثانوي', 'Secondary 1'],
    ['تانية ثانوي', 'Secondary 2'],
    ['تالتة ثانوي', 'Secondary 3']
  ];

  function tidy(s) {
    return s
      .replace(/[،]/g, ', ')
      .replace(/[؟]/g, '?')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.:;])/g, '$1')
      .trim();
  }

  /* ترجمة نص واحد: قاموس كامل أولاً، بعدها عبارات جوه النص */
  function tr(text) {
    if (text == null) return text;
    var raw = String(text);
    var core = raw.trim();
    if (!core) return raw;
    var out = EXACT[core];
    if (out === undefined) {
      out = core;
      for (var i = 0; i < PHRASES.length; i++) {
        if (out.indexOf(PHRASES[i][0]) !== -1) out = out.split(PHRASES[i][0]).join(PHRASES[i][1]);
      }
      out = tidy(out);
      if (out === core) {
        /* مفيش ترجمة: المحتوى العربي بيفضل زي ما هو، بس الأرقام العربية بتتحول */
        return /[\u0660-\u0669\u06F0-\u06F9]/.test(core) ? raw.replace(core, latinDigits(core)) : raw;
      }
    } else {
      out = tidy(out);
    }
    return raw.replace(core, latinDigits(out));
  }

  /* تاريخ قصير بالإنجليزي: 18 Dec 2026 */
  function dateEn(d) {
    if (!d) return '';
    var p = String(d).split('-');
    var m = parseInt(p[1], 10);
    if (!m) return latinDigits(d);
    return parseInt(p[2], 10) + ' ' + MONTHS_EN[m - 1] + (p[0] ? ' ' + p[0] : '');
  }

  /* وصف إنجليزي مختصر للمادة (نوعها وصفها وترمها) — العنوان الأصلي بيفضل عربي */
  function titleEn(g) {
    if (!g) return '';
    var parts = [];
    if (g.k) parts.push(tr(g.k));
    if (g.g) parts.push(tr(g.g));
    if (g.term) parts.push(tr(g.term));
    if (g.d) parts.push(dateEn(g.d));
    return parts.join(' · ');
  }

  /* بحث بالإنجليزي: بنحوّل كلمات البحث العربية المقابلة عشان الفلترة تشتغل */
  var QMAP = [
    ['primary 1', 'أولى ابتدائي'], ['primary 2', 'تانية ابتدائي'], ['primary 3', 'تالتة ابتدائي'],
    ['primary 4', 'رابعة ابتدائي'], ['primary 5', 'خامسة ابتدائي'], ['primary 6', 'سادسة ابتدائي'],
    ['prep 1', 'أولى إعدادي'], ['prep 2', 'تانية إعدادي'], ['prep 3', 'تالتة إعدادي'],
    ['secondary 1', 'أولى ثانوي'], ['secondary 2', 'تانية ثانوي'], ['secondary 3', 'تالتة ثانوي'],
    ['term 1', 'الترم الأول'], ['term 2', 'الترم الثاني'],
    ['book solutions', 'حل الكتب'], ['solutions', 'حل الكتب'], ['solution', 'حل الكتب'],
    ['model exams', 'نماذج امتحانات'], ['exam', 'نماذج امتحانات'], ['exams', 'نماذج امتحانات'],
    ['assessments', 'تقييمات وزارية'], ['assessment', 'تقييمات وزارية'],
    ['ministry books', 'كتب الوزارة'], ['book', 'كتب الوزارة'],
    ['booklets', 'ملازم'], ['booklet', 'ملازم'], ['notes', 'مذكرات وملازم'], ['note', 'مذكرات وملازم'],
    ['revision', 'مراجعة'], ['review', 'مراجعة'], ['articles', 'مقالات'], ['article', 'مقالات'],
    ['videos', 'فيديو'], ['video', 'فيديو']
  ];
  function expandQuery(q) {
    var s = ' ' + String(q || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    for (var i = 0; i < QMAP.length; i++) {
      if (s.indexOf(' ' + QMAP[i][0] + ' ') !== -1) s = s.split(' ' + QMAP[i][0] + ' ').join(' ' + QMAP[i][1] + ' ');
    }
    return s.trim();
  }

  /* ================= تطبيق الترجمة على الصفحة ================= */
  var SKIP = [
    '#itemBody .item-full', '#itemBody .item-title', '#itemBody .item-imgs', '#itemBody .item-en-title',
    '#itemBody .item-ar-note', '.card-title', '.vcard h3', '.ttcard h3', '#sheetTitle',
    '.assist-log .amsg', '.acard strong', '.asst-answer', '.tgthumb', '.lf-thumb',
    'script', 'style', 'noscript', 'textarea', '[data-noi18n]'
  ].join(',');

  function skipped(el) {
    if (!el || el.nodeType !== 1) return true;
    try { return !!(el.closest && el.closest(SKIP)); } catch (e) { return false; }
  }

  var mem = (typeof WeakMap === 'function') ? new WeakMap() : null;
  var attrMem = (typeof WeakMap === 'function') ? new WeakMap() : null;
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  function doTextNode(n) {
    var data = n.nodeValue;
    if (data == null) return;
    var rec = mem ? mem.get(n) : null;
    if (S.lang === 'ar') {
      if (rec && rec.ar !== data) { try { n.nodeValue = rec.ar; } catch (e) { } }
      return;
    }
    if (rec) {
      if (data === rec.en) return;                     /* ده نص ترجمتنا — مش محتاج حاجة */
      if (rec.ar !== data) { rec.ar = data; rec.en = tr(data); }
      if (rec.en !== data) { try { n.nodeValue = rec.en; } catch (e) { } }
      return;
    }
    if (!/[\u0600-\u06FF\u0660-\u0669]/.test(data)) return;
    var en = tr(data);
    if (en === data) return;
    if (mem) mem.set(n, { ar: data, en: en });
    try { n.nodeValue = en; } catch (e) { }
  }

  function doAttrs(el) {
    if (!el.getAttribute) return;
    var store = attrMem ? attrMem.get(el) : null;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute(a);
      if (!v) continue;
      var saved = store && store[a];
      if (S.lang === 'ar') {
        if (saved && v !== saved.ar) el.setAttribute(a, saved.ar);
        continue;
      }
      if (saved) {
        if (v === saved.en) continue;
        if (saved.ar !== v) { saved.ar = v; saved.en = tr(v); }
        if (saved.en !== v) el.setAttribute(a, saved.en);
        continue;
      }
      var en = tr(v);
      if (en === v) continue;
      if (!store) { store = {}; if (attrMem) attrMem.set(el, store); }
      store[a] = { ar: v, en: en };
      el.setAttribute(a, en);
    }
  }

  function walk(root) {
    if (!root) return;
    var node = root.nodeType === 1 ? root : (root.parentNode || document.body);
    if (!node) return;
    if (node.nodeType === 1) doAttrs(node);
    if (node.nodeType === 3) { if (!skipped(node.parentNode)) doTextNode(node); return; }
    if (!node.querySelectorAll) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null, false);
    var cur = walker.nextNode();
    while (cur) {
      if (cur.nodeType === 3) { if (!skipped(cur.parentNode)) doTextNode(cur); }
      else doAttrs(cur);
      cur = walker.nextNode();
    }
  }

  /* اتجاه الصفحة */
  function applyDir() {
    var html = document.documentElement;
    html.setAttribute('lang', S.lang === 'en' ? 'en' : 'ar');
    html.setAttribute('dir', S.lang === 'en' ? 'ltr' : 'rtl');
    html.classList.toggle('lang-en', S.lang === 'en');
    html.classList.toggle('lang-ar', S.lang === 'ar');
  }

  /* ================= زرار التحويل ================= */
  function btnLabel() { return S.lang === 'en' ? 'عربي' : 'EN'; }
  function btnAria() { return S.lang === 'en' ? 'التحويل للعربية' : 'Switch to English'; }

  function makeButton() {
    var bar = document.querySelector('.topbar-in');
    if (!bar || document.getElementById('langBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'langBtn';
    b.className = 'icon-btn lang-btn';
    b.textContent = btnLabel();
    b.setAttribute('aria-label', btnAria());
    b.setAttribute('title', btnAria());
    b.addEventListener('click', function () { setLang(S.lang === 'en' ? 'ar' : 'en'); });
    var theme = document.getElementById('themeBtn');
    if (theme && theme.parentNode === bar) bar.insertBefore(b, theme);
    else bar.appendChild(b);
  }

  function refreshButton() {
    var b = document.getElementById('langBtn');
    if (!b) return;
    if (b.hasAttribute('data-i18n')) b.removeAttribute('data-i18n');
    b.textContent = btnLabel();
    b.setAttribute('aria-label', btnAria());
    b.setAttribute('title', btnAria());
  }

  function assistantNote() {
    var head = document.querySelector('.assist-head');
    if (!head) return;
    var n = head.querySelector('.asst-lang-note');
    if (S.lang !== 'en') { if (n) n.remove(); return; }
    if (n) return;
    n = document.createElement('span');
    n.className = 'asst-lang-note';
    n.textContent = 'Assistant answers in Arabic';
    var close = document.getElementById('assistClose');
    if (close && close.parentNode === head) head.insertBefore(n, close);
    else head.appendChild(n);
  }

  function setLang(lang) {
    S.lang = lang === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LANG_KEY, S.lang); } catch (e) { }
    applyDir();
    /* صفحة المادة فيها عنوان إنجليزي بيتحسب وقت الرسم: نعيد رسمها لو مفتوحة */
    try {
      if (typeof window.rerenderItem === 'function' && document.querySelector('#view-item.active')) window.rerenderItem();
    } catch (e) { }
    walk(document.body);
    refreshButton();
    assistantNote();
    try { document.dispatchEvent(new CustomEvent('mt:lang', { detail: { lang: S.lang } })); } catch (e) { }
  }

  /* ================= ستايل صغير (من غير أي تغيير في التصميم) ================= */
  function injectCSS() {
    if (document.getElementById('i18nCSS')) return;
    var st = document.createElement('style');
    st.id = 'i18nCSS';
    st.textContent = [
      '.lang-btn{width:auto!important;min-width:40px;padding:0 11px;font-weight:700;font-size:12.5px;letter-spacing:.4px}',
      'html[dir="ltr"] body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,Arial,sans-serif}',
      'html[dir="ltr"] .brand-name,html[dir="ltr"] .brand-sub,html[dir="ltr"] .hero-initial{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,Arial,sans-serif}',
      'html[dir="ltr"] .chev{display:inline-block;transform:scaleX(-1)}',
      'html[dir="ltr"] .notif-banner .nb-x{left:auto;right:8px}',
      'html[dir="ltr"] .ytbar-track{animation-direction:normal}',
      '.item-en-title{margin:0 0 6px;font-size:13px;font-weight:700;color:var(--brand-3);letter-spacing:.2px;line-height:1.6}',
      'html[data-theme="dark"] .item-en-title{color:#8fd3b0}',
      '.item-ar-note{margin:10px 0 0;font-size:12px;color:var(--muted);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px 11px;line-height:1.7}',
      '.asst-lang-note{font-size:10px;font-weight:600;opacity:.85;margin-inline-start:auto;margin-inline-end:8px;text-align:end}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ================= تشغيل ================= */
  applyDir();

  function boot() {
    injectCSS();
    makeButton();
    walk(document.body);
    assistantNote();
    /* أي حاجة بتترسم بعد كده (كروت، أقسام، رسائل) بتتترجم أول ما تظهر */
    if (typeof MutationObserver === 'function' && document.body) {
      var queued = false;
      var mo = new MutationObserver(function (list) {
        if (queued) return;
        var has = false;
        for (var i = 0; i < list.length; i++) { if (list[i].type === 'childList' && list[i].addedNodes.length) { has = true; break; } }
        if (!has) return;
        queued = true;
        (window.requestAnimationFrame || window.setTimeout)(function () {
          queued = false;
          walk(document.body);
        }, 0);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MT_I18N = {
    get lang() { return S.lang; },
    setLang: setLang,
    tr: tr,
    titleEn: titleEn,
    dateEn: dateEn,
    q: expandQuery,
    refresh: function () { walk(document.body); assistantNote(); },
    noteEn: 'This lesson and its files are written in Arabic. The app interface, sections and buttons are in English.'
  };
})();

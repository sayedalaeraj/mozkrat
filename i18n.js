/* مذكرة التفوق — طبقة اللغة (عربي / إنجليزي / تركي / فرنسي)
   ملف مستقل بيتحمّل في الهيدر قبل app.js: بيحدد لغة الصفحة واتجاهها،
   وبيترجم واجهة التطبيق كلها من غير ما يلمس التصميم أو المحتوى العربي.
   اللغات: ar (الافتراضي، من اليمين للشمال)، en / tr / fr (من الشمال لليمين).
   الاختيار بيتحفظ في localStorage (mt_lang)، وينفع كمان من لينك ?lang=tr. */
(function () {
  'use strict';

  var LANG_KEY = 'mt_lang';
  var LANGS = ['ar', 'en', 'tr', 'fr', 'de'];
  var LANG_NAME = { ar: 'العربية', en: 'English', tr: 'Türkçe', fr: 'Français', de: 'Deutsch' };
  var LANG_CODE = { ar: 'AR', en: 'EN', tr: 'TR', fr: 'FR', de: 'DE' };
  var LANG_ARIA = {
    ar: 'اللغة: العربية',
    en: 'Language: English',
    tr: 'Dil: Türkçe',
    fr: 'Langue : français',
    de: 'Sprache: Deutsch'
  };
  var S = { lang: 'ar' };

  try {
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang && LANGS.indexOf(savedLang) !== -1) S.lang = savedLang;
  } catch (e) { }
  /* لينك بلغة محددة: ?lang=tr أو ?lang=fr (بيتخزن زيه زي القائمة) */
  try {
    var urlLang = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (LANGS.indexOf(urlLang) !== -1) {
      S.lang = urlLang;
      try { localStorage.setItem(LANG_KEY, urlLang); } catch (e2) { }
    }
  } catch (e) { }

  function isRTL() { return S.lang === 'ar'; }

  /* ================= أدوات نصية ================= */
  function latinDigits(s) {
    return String(s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
  }
  var MONTHS = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
  };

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
    'صفحة مذكرة التفوق': 'Mozkrat El Tafawok page',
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

  /* ================= تركي ================= */
  var EXACT_TR = {
    "مذكرة التفوق": "Mozkrat El Tafawok",
    "مذكرة التفوق — رياضيات": "Mozkrat El Tafawok — Matematik",
    "مذكرة التفوق — رياضيات السيد الأعرج": "Mozkrat El Tafawok — Elsayed Elaeraj Matematik",
    "مذكرة التفوق — جديد": "Mozkrat El Tafawok — yeni",
    "رياضيات · السيد الأعرج": "Matematik · Elsayed Elaeraj",
    "الأستاذ السيد الأعرج": "Öğretmen Elsayed Elaeraj",
    "السيد الأعرج": "Elsayed Elaeraj",
    "مدرس رياضيات": "Matematik öğretmeni",
    "مساعد مذكرة التفوق": "Mozkrat El Tafawok asistanı",
    "المساعد": "Asistan",
    "الرئيسية": "Ana sayfa",
    "المكتبة": "Kütüphane",
    "الفيديوهات": "Videolar",
    "تواصل": "İletişim",
    "الصفوف": "Sınıflar",
    "الأقسام": "Bölümler",
    "المذكرات والملازم": "Notlar ve kitapçıklar",
    "النماذج والحلول": "Sınavlar ve çözümler",
    "نماذج امتحانات": "Örnek sınavlar",
    "تقييمات وزارية": "Bakanlık değerlendirmeleri",
    "حل الكتب": "Kitap çözümleri",
    "كتب الوزارة": "Bakanlık kitapları",
    "ملازم": "Kitapçıklar",
    "مذكرات وملازم": "Notlar ve kitapçıklar",
    "مقالات تعليمية": "Eğitim yazıları",
    "مقالات": "Yazılar",
    "مراجعات": "Tekrar",
    "مراجعة": "Tekrar",
    "فيديوهات الشرح": "Ders videoları",
    "تيك توك": "TikTok",
    "تليجرام": "Telegram",
    "يوتيوب": "YouTube",
    "فيسبوك": "Facebook",
    "الكل": "Tümü",
    "كل الصفوف": "Tüm sınıflar",
    "الترم الأول": "1. dönem",
    "الترم الثاني": "2. dönem",
    "ترم أول": "1. dönem",
    "ترم تاني": "2. dönem",
    "أحدث الملفات": "Son dosyalar",
    "شوف الكل": "Tümünü gör",
    "جديد": "Yeni",
    "أولى ابتدائي": "İlkokul 1",
    "تانية ابتدائي": "İlkokul 2",
    "تالتة ابتدائي": "İlkokul 3",
    "رابعة ابتدائي": "İlkokul 4",
    "خامسة ابتدائي": "İlkokul 5",
    "سادسة ابتدائي": "İlkokul 6",
    "أولى إعدادي": "Ortaokul 1",
    "تانية إعدادي": "Ortaokul 2",
    "تالتة إعدادي": "Ortaokul 3",
    "أولى ثانوي": "Lise 1",
    "تانية ثانوي": "Lise 2",
    "تالتة ثانوي": "Lise 3",
    "يناير": "Ocak",
    "مايو": "Mayıs",
    "سبتمبر": "Eylül",
    "→ رجوع": "← Geri",
    "تفعيل": "Etkinleştir",
    "تثبيت": "Yükle",
    "تمام": "Tamam",
    "إغلاق": "Kapat",
    "إرسال": "Gönder",
    "يلا نبدأ": "Başlayalım",
    "ابحث عن مذكرة": "Not ara",
    "🔊 اسمع": "🔊 Dinle",
    "🔊 اسمع الترحيب": "🔊 Karşılama mesajını dinle",
    "اسمع الترحيب": "Karşılama mesajını dinle",
    "رسالة الترحيب بالصوت": "Sesli karşılama mesajı",
    "شوف رسالة الترحيب": "Karşılama mesajını göster",
    "تظهر رسالة الترحيب من الأول": "Karşılama mesajı baştan gösterilir",
    "بحث": "Ara",
    "بحث في المكتبة": "Kütüphanede ara",
    "أقسام التطبيق": "Uygulama bölümleri",
    "فهرس المكتبة": "Kütüphane dizini",
    "فهرس المكتبة كامل": "Tam kütüphane dizini",
    "فهرس المكتبة كامل (كل الملفات)": "Tam kütüphane dizini (tüm dosyalar)",
    "كل الفيديوهات": "Tüm videolar",
    "شروط الاستخدام": "Kullanım koşulları",
    "بيانات الموقع": "Site bilgileri",
    "حمّل نسخة الأندرويد": "Android sürümünü indir",
    "ابحث عن درس أو نموذج أو صف…": "Ders, sınav veya sınıf ara…",
    "ابحث بالاسم أو الدرس…": "Ada veya derse göre ara…",
    "اكتب أو اختار من فوق…": "Yazın veya yukarıdan seçin…",
    "اسأل عن مذكرة أو اكتب معادلة زي 2x+5=15": "Bir not sorun veya 2x+5=15 gibi bir denklem yazın",
    "سؤال للمساعد": "Asistana soru",
    "تثبيت التطبيق": "Uygulamayı yükle",
    "قناة الأستاذ السيد الأعرج على يوتيوب — افتح القناة": "Elsayed Elaeraj'ın YouTube kanalı — kanalı aç",
    "الوضع الليلي": "Koyu tema",
    "الوضع النهاري": "Açık tema",
    "جديد على قناة الأستاذ السيد الأعرج — شرح وحلول رياضيات لكل الصفوف · اضغط واشترك في القناة ·": "Elsayed Elaeraj kanalında yeni — tüm sınıflar için matematik anlatımı ve çözümleri · dokunun ve kanala abone olun ·",
    "فعّل إشعارات التطبيق": "Uygulama bildirimlerini aç",
    "يوصلك تنبيه بأي مذكرة أو نموذج أو فيديو جديد — حتى والتطبيق مقفول.": "Yeni bir not, sınav veya video geldiğinde bildirim alın — uygulama kapalıyken bile.",
    "أهلاً بك في مذكرة التفوق": "Mozkrat El Tafawok'a hoş geldiniz",
    "ملازم ونماذج وحلول وفيديوهات — اختار صفك وابدأ": "Kitapçıklar, sınavlar, çözümler ve videolar — sınıfınızı seçin ve başlayın",
    "ملازم ومذكرات الرياضيات، ونماذج الامتحانات وحلولها، وشرح بالفيديو — من أولى ابتدائي لتالتة ثانوي.": "Matematik notları ve kitapçıkları, çözümlü bakanlık sınavları ve video anlatımları — ilkokul 1'den lise sona kadar.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات.": "Mozkrat El Tafawok — matematik öğrencileri için ücretsiz uygulama.",
    "تطبيق مجاني لطلاب الرياضيات": "matematik öğrencileri için ücretsiz uygulama",
    "ثبّت التطبيق على شاشتك": "Uygulamayı ana ekranınıza ekleyin",
    "يفتح بضغطة، ويشتغل بدون إنترنت.": "Tek dokunuşla açılır ve çevrimdışı çalışır.",
    "من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية": "Safari'de: Paylaş düğmesi → Ana Ekrana Ekle",
    "أهلاً بيك في مذكرة التفوق": "Mozkrat El Tafawok'a hoş geldiniz",
    "مذكرات وملازم الرياضيات ونماذج الامتحانات وحلولها وفيديوهات الشرح — من أولى ابتدائي لتالتة ثانوي": "Matematik notları ve kitapçıkları, çözümlü bakanlık sınavları ve ders videoları — ilkokul 1'den lise sona kadar",
    "مفيش نتائج مطابقة.": "Eşleşen sonuç yok.",
    "امسح الفلاتر": "Filtreleri temizle",
    "مفيش مواد في الترم ده.": "Bu dönemde içerik yok.",
    "عنصر": "öğe",
    "مادة": "öğe",
    "شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.": "Elsayed Elaeraj'ın YouTube kanalında anlatım ve çözümler.",
    "آخر منشورات قناة أخبارنا على تليجرام.": "Akhbarona Telegram kanalının son gönderileri.",
    "مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.": "Elsayed Elaeraj'ın TikTok hesabından kısa videolar.",
    "افتح القناة على يوتيوب": "Kanalı YouTube'da aç",
    "افتح الحساب على تيك توك": "Hesabı TikTok'ta aç",
    "فيديو شرح": "Ders videosu",
    "منشور على تليجرام": "Telegram gönderisi",
    "فيديو من مذكرة التفوق": "Mozkrat El Tafawok videosu",
    "ملف PDF": "PDF dosyası",
    "ملفات PDF": "PDF dosyaları",
    "صفحة": "sayfa",
    "صفحات": "sayfa",
    "مقال على الموقع": "Sitedeki yazı",
    "نسخ اللينك": "Bağlantıyı kopyala",
    "نسخ لينك المنشور / مشاركة": "Bağlantıyı kopyala / paylaş",
    "اتنسخ اللينك ✓": "Bağlantı kopyalandı ✓",
    "افتح الملف": "Dosyayı aç",
    "افتح المقال": "Yazıyı aç",
    "افتح على تليجرام": "Telegram'da aç",
    "الصفحة على الموقع": "Sitedeki sayfa",
    "شارك": "Paylaş",
    "شارك التطبيق": "Uygulamayı paylaş",
    "ابعته لصاحبك أو لطلابك": "Bir arkadaşınıza veya öğrencilerinize gönderin",
    "استكمال القراءة والتحميل — اقرأ الباقي على الموقع": "Okumaya devam et ve indir — devamını sitede oku",
    "مفيش صفحة على الموقع للمذكرة دي.": "Bu notun sitede sayfası yok.",
    "تحميل من موقع الوزارة": "Bakanlık sitesinden indir",
    "فتح في جوجل درايف": "Google Drive'da aç",
    "انسخ اللينك من هنا وابعته:": "Bağlantıyı buradan kopyalayıp gönderin:",
    "تواصل واتساب": "WhatsApp",
    "لطلب المذكرات أو الاستفسار": "Not siparişi veya sorularınız için",
    "موقع أخبارنا": "Akhbarona sitesi",
    "كل المقالات والملازم على الموقع": "Sitedeki tüm yazılar ve notlar",
    "قناة يوتيوب": "YouTube kanalı",
    "صفحة الأستاذ السيد الأعرج": "Elsayed Elaeraj sayfası",
    "صفحة مذكرة التفوق": "Mozkrat El Tafawok sayfası",
    "عنوان الدروس": "Ders adresi",
    "افتح الموقع على الخريطة": "Konumu haritada aç",
    "حمّل التطبيق": "Uygulamayı indir",
    "نسخة أندرويد (APK) — تثبيت مباشر": "Android sürümü (APK) — doğrudan kurulum",
    "إشعارات المحتوى الجديد": "Yeni içerik bildirimleri",
    "اضغط للتفعيل — خبر أو فيديو أو منشور جديد": "Açmak için dokunun — yeni yazı, video veya gönderi",
    "مفعّلة — هيوصلك تنبيه بأي جديد": "Açık — her yenilik için bildirim alırsınız",
    "مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات": "Kapalı — «Etkinleştir»e dokunun ve bildirimler için izin verin",
    "الإشعارات مرفوضة من إعدادات المتصفح": "Bildirimler tarayıcı ayarlarında engellenmiş",
    "الإشعارات مرفوضة — فعّلها من إعدادات المتصفح": "Bildirimler engellenmiş — tarayıcı ayarlarından açın",
    "الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك": "İzin var ama abonelik tamamlanmamış — aboneliği yenilemek için dokunun",
    "التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات": "Uygulama başka bir uygulamanın tarayıcısında açık — bildirimler için Chrome'da açın",
    "المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم": "Bu tarayıcı bildirimleri desteklemiyor (kod A) — bağlantıyı Chrome'da açın",
    "المتصفح ده مش بيدعم الإشعارات — جرّب كروم": "Bu tarayıcı bildirimleri desteklemiyor — Chrome'u deneyin",
    "الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني": "Bildirimler burada açılmıyor — bağlantıyı Chrome'da açıp tekrar deneyin",
    "مش قدرنا نفعّل الإشعارات — جرّب من كروم": "Bildirimleri açamadık — Chrome'dan deneyin",
    "تم تفعيل الإشعارات": "Bildirimler açıldı",
    "الإشعارات اتقفلت": "Bildirimler kapatıldı",
    "الإشعارات شغالة — بعتنالك تجربة": "Bildirimler çalışıyor — size bir test gönderdik",
    "هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.": "Yeni bir yazı, video veya gönderi yayınlanır yayınlanmaz bildirim alırsınız.",
    "افتح التطبيق في كروم عشان تشغّل الإشعارات": "Bildirimleri açmak için uygulamayı Chrome'da açın",
    "كل الملفات PDF على جوجل درايف، والفيديوهات على يوتيوب. التطبيق بيشتغل من غير إنترنت للقوائم المحفوظة.": "Tüm dosyalar Google Drive'da PDF, videolar YouTube'da. Uygulama, kayıtlı listeler için çevrimdışı çalışır.",
    "الإصدار": "Sürüm",
    "فيديو": "video",
    "منشور": "gönderi",
    "ملف جديد": "yeni dosya",
    "فيديو جديد": "yeni video",
    "منشور جديد": "yeni gönderi",
    "آخر تحديث": "Güncelleme",
    "مصر": "Mısır",
    "اقرأ": "Oku",
    "إعادة المحاولة": "Tekrar dene",
    "تم": "Tamam",
    "بيفعّل…": "Etkinleştiriliyor…",
    "الإشعارات اتفعّلت ✓": "Bildirimler açıldı ✓",
    "الإشعارات لسه مش مفعّلة": "Bildirimler hâlâ kapalı",
    "الإشعارات مش متسجّلة": "Bildirimler kayıtlı değil",
    "الإشعارات مقفولة من إعدادات المتصفح": "Bildirimler tarayıcı ayarlarında kapalı",
    "افتح التطبيق في كروم واسمح بالإشعارات.": "Uygulamayı Chrome'da açın ve bildirimlere izin verin.",
    "افتح إعدادات الموقع في كروم واسمح بالإشعارات، وبعدها ارجع هنا.": "Chrome'da site ayarlarını açın, bildirimlere izin verin ve buraya dönün.",
    "دوس تفعيل عشان الاشتراك يتسجل ويوصلك كل جديد.": "Abonelik kaydolsun ve her yenilik size gelsin diye Etkinleştir'e dokunun.",
    "هيوصلك تنبيه بكل جديد على طول.": "Her yenilik için hemen bildirim alırsınız.",
    "المتصفح مش بيدعم الإشعارات هنا.": "Bu tarayıcı burada bildirimleri desteklemiyor.",
    "المتصفح رفض الصلاحية. من إعدادات الموقع في كروم اسمح بالإشعارات.": "Tarayıcı izni reddetti. Chrome'da site ayarlarından bildirimlere izin verin.",
    "الصلاحية اتقبلت بس الاشتراك ما اتسجلش. جرّب تاني.": "İzin verildi ama abonelik kaydolmadı. Tekrar deneyin.",
    "حصل خطأ أثناء التفعيل. جرّب تاني.": "Etkinleştirme sırasında bir hata oldu. Tekrar deneyin.",
    "كتب السيد الأعرج": "Elsayed Elaeraj yazdı",
    "قناة يوتيوب — شرح الرياضيات": "YouTube kanalı — matematik anlatımı",
    "واتساب للاستفسار وطلب المذكرات": "Sorular ve not siparişi için WhatsApp",
    "اللينك ده مش موجود — دي المكتبة": "Bu bağlantı yok — kütüphane burada",
    "فيه تحديث جديد للتطبيق — اضغط للتحديث": "Uygulamanın yeni sürümü hazır — güncellemek için dokunun",
    "بنحدّث…": "Güncelleniyor…",
    "وضع بدون إنترنت — بتحتاج نت لفتح الملفات والفيديوهات": "Çevrimdışı — dosya ve videoları açmak için internet gerekir",
    "تطبيق مذكرة التفوق — ملازم ونماذج رياضيات": "Mozkrat El Tafawok uygulaması — matematik notları ve sınavlar",
    "مذكرة التفوق — تطبيق مجاني": "Mozkrat El Tafawok — ücretsiz uygulama",
    "مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Henüz içerik yüklenmedi. Bir kez internete bağlanın.",
    "لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Henüz içerik yüklenmedi. Bir kez internete bağlanın.",
    "أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟": "M. Elsayed'in sitesine hoş geldiniz. Nasıl yardımcı olabilirim?",
    "لقيت ده:": "Bunu buldum:",
    "أقرب": "En yakın",
    "نتائج:": "sonuç:",
    "مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:": "Bu isimde bir şey yok — başka bir kelime deneyin veya sınıf seçin:",
    "مذكرة أولى إعدادي": "Ortaokul 1 notları",
    "نماذج تالتة إعدادي": "Ortaokul 3 örnek sınavları",
    "✍️ حل معادلة": "✍️ Denklem çöz",
    "📚 مذكرة تالتة إعدادي ترم أول": "📚 Ortaokul 3 · 1. dönem notları",
    "أهلاً بيك 🌿 اسألني عن درس أو اكتب مسألة وأنا أحلها لك.": "Merhaba 🌿 Bir ders sorun ya da bir problem yazın, çözeyim.",
    "أنا معاك — اكتب مسألتك أو اسم المذكرة اللي بتدور عليها.": "Buradayım — probleminizi veya aradığınız notun adını yazın.",
    "اتفضل، اكتب السؤال أو المسألة وأنا أحلها لك خطوة بخطوة.": "Buyurun, soruyu veya problemi yazın; adım adım çözeyim.",
    "مع السلامة 👋 أي وقت تحتاجني أنا هنا.": "Hoşça kalın 👋 İhtiyacınız olduğunda buradayım.",
    "الخطوات": "Adımlar",
    "النتيجة": "Sonuç",
    "الحل": "Çözüm",
  };;
  var PHRASES_TR = [
    ["ديسمبر", "Ara"], ["نوفمبر", "Kas"], ["أكتوبر", "Eki"], ["سبتمبر", "Eyl"],
    ["أغسطس", "Ağu"], ["يوليو", "Tem"], ["يونيو", "Haz"], ["مايو", "May"],
    ["أبريل", "Nis"], ["مارس", "Mar"], ["فبراير", "Şub"], ["يناير", "Oca"],
    [" ملفات PDF", " PDF dosyaları"], [" ملف PDF", " PDF dosyası"], [" ملف جديد", " yeni dosya"], [" ملفات جديدة", " yeni dosyalar"],
    [" فيديو جديد", " yeni video"], [" فيديوهات جديدة", " yeni videolar"], [" منشور جديد", " yeni gönderi"], [" منشورات جديدة", " yeni gönderiler"],
    [" فيديو", " video"], [" منشور", " gönderi"], [" عنصر", " öğe"], [" مادة", " öğe"],
    [" صفحة", " sayfa"], [" صفحات", " sayfa"], ["آخر تحديث ", "Güncelleme "], ["أحدث الملفات", "Son dosyalar"],
    ["شوف الكل", "Tümünü gör"], ["ملفات PDF", "PDF dosyaları"], ["ملف PDF", "PDF dosyası"], ["مذكرة التفوق", "Mozkrat El Tafawok"],
    ["الأستاذ السيد الأعرج", "Öğretmen Elsayed Elaeraj"], ["السيد الأعرج", "Elsayed Elaeraj"], ["الترم الأول", "1. dönem"], ["الترم الثاني", "2. dönem"],
    ["ترم أول", "1. dönem"], ["ترم تاني", "2. dönem"], ["مراجعة", "Tekrar"], ["مراجعات", "Tekrar"],
    ["المكتبة", "Kütüphane"], ["الفيديوهات", "Videolar"], ["الصفوف", "Sınıflar"], ["مذكرات وملازم", "Notlar ve kitapçıklar"],
    ["نماذج امتحانات", "Örnek sınavlar"], ["حل الكتب", "Kitap çözümleri"], ["كتب الوزارة", "Bakanlık kitapları"], ["تقييمات وزارية", "Bakanlık değerlendirmeleri"],
    ["ملازم", "Kitapçıklar"], ["مقالات تعليمية", "Eğitim yazıları"], ["تليجرام", "Telegram"], ["تيك توك", "TikTok"],
    ["أولى ابتدائي", "İlkokul 1"], ["تانية ابتدائي", "İlkokul 2"], ["تالتة ابتدائي", "İlkokul 3"], ["رابعة ابتدائي", "İlkokul 4"],
    ["خامسة ابتدائي", "İlkokul 5"], ["سادسة ابتدائي", "İlkokul 6"], ["أولى إعدادي", "Ortaokul 1"], ["تانية إعدادي", "Ortaokul 2"],
    ["تالتة إعدادي", "Ortaokul 3"], ["أولى ثانوي", "Lise 1"], ["تانية ثانوي", "Lise 2"], ["تالتة ثانوي", "Lise 3"],
  ];;

  /* ================= فرنسي ================= */
  var EXACT_FR = {
    "مذكرة التفوق": "Mozkrat El Tafawok",
    "مذكرة التفوق — رياضيات": "Mozkrat El Tafawok — Mathématiques",
    "مذكرة التفوق — رياضيات السيد الأعرج": "Mozkrat El Tafawok — Mathématiques d'Elsayed Elaeraj",
    "مذكرة التفوق — جديد": "Mozkrat El Tafawok — nouveauté",
    "رياضيات · السيد الأعرج": "Mathématiques · Elsayed Elaeraj",
    "الأستاذ السيد الأعرج": "M. Elsayed Elaeraj",
    "السيد الأعرج": "Elsayed Elaeraj",
    "مدرس رياضيات": "Professeur de mathématiques",
    "مساعد مذكرة التفوق": "Assistant de Mozkrat El Tafawok",
    "المساعد": "Assistant",
    "الرئيسية": "Accueil",
    "المكتبة": "Bibliothèque",
    "الفيديوهات": "Vidéos",
    "تواصل": "Contact",
    "الصفوف": "Niveaux",
    "الأقسام": "Sections",
    "المذكرات والملازم": "Fiches et livrets",
    "النماذج والحلول": "Sujets et corrigés",
    "نماذج امتحانات": "Sujets d'examen",
    "تقييمات وزارية": "Évaluations du ministère",
    "حل الكتب": "Corrigés des livres",
    "كتب الوزارة": "Livres du ministère",
    "ملازم": "Livrets",
    "مذكرات وملازم": "Fiches et livrets",
    "مقالات تعليمية": "Articles pédagogiques",
    "مقالات": "Articles",
    "مراجعات": "Révisions",
    "مراجعة": "Révision",
    "فيديوهات الشرح": "Vidéos de cours",
    "تيك توك": "TikTok",
    "تليجرام": "Telegram",
    "يوتيوب": "YouTube",
    "فيسبوك": "Facebook",
    "الكل": "Tout",
    "كل الصفوف": "Tous les niveaux",
    "الترم الأول": "Trimestre 1",
    "الترم الثاني": "Trimestre 2",
    "ترم أول": "Trimestre 1",
    "ترم تاني": "Trimestre 2",
    "أحدث الملفات": "Derniers fichiers",
    "شوف الكل": "Voir tout",
    "جديد": "Nouveau",
    "أولى ابتدائي": "Primaire 1",
    "تانية ابتدائي": "Primaire 2",
    "تالتة ابتدائي": "Primaire 3",
    "رابعة ابتدائي": "Primaire 4",
    "خامسة ابتدائي": "Primaire 5",
    "سادسة ابتدائي": "Primaire 6",
    "أولى إعدادي": "Préparatoire 1",
    "تانية إعدادي": "Préparatoire 2",
    "تالتة إعدادي": "Préparatoire 3",
    "أولى ثانوي": "Secondaire 1",
    "تانية ثانوي": "Secondaire 2",
    "تالتة ثانوي": "Secondaire 3",
    "يناير": "janvier",
    "مايو": "mai",
    "سبتمبر": "septembre",
    "→ رجوع": "← Retour",
    "تفعيل": "Activer",
    "تثبيت": "Installer",
    "تمام": "OK",
    "إغلاق": "Fermer",
    "إرسال": "Envoyer",
    "يلا نبدأ": "C'est parti",
    "ابحث عن مذكرة": "Rechercher une fiche",
    "🔊 اسمع": "🔊 Écouter",
    "🔊 اسمع الترحيب": "🔊 Écouter le message de bienvenue",
    "اسمع الترحيب": "Écouter le message de bienvenue",
    "رسالة الترحيب بالصوت": "Message de bienvenue audio",
    "شوف رسالة الترحيب": "Afficher le message de bienvenue",
    "تظهر رسالة الترحيب من الأول": "Affiche le message de bienvenue depuis le début",
    "بحث": "Rechercher",
    "بحث في المكتبة": "Rechercher dans la bibliothèque",
    "أقسام التطبيق": "Sections de l'application",
    "فهرس المكتبة": "Index de la bibliothèque",
    "فهرس المكتبة كامل": "Index complet de la bibliothèque",
    "فهرس المكتبة كامل (كل الملفات)": "Index complet de la bibliothèque (tous les fichiers)",
    "كل الفيديوهات": "Toutes les vidéos",
    "شروط الاستخدام": "Conditions d'utilisation",
    "بيانات الموقع": "Informations du site",
    "حمّل نسخة الأندرويد": "Télécharger la version Android",
    "ابحث عن درس أو نموذج أو صف…": "Rechercher une leçon, un sujet ou un niveau…",
    "ابحث بالاسم أو الدرس…": "Rechercher par nom ou par leçon…",
    "اكتب أو اختار من فوق…": "Écrivez ou choisissez ci-dessus…",
    "اسأل عن مذكرة أو اكتب معادلة زي 2x+5=15": "Demandez une fiche ou écrivez une équation comme 2x+5=15",
    "سؤال للمساعد": "Question à l'assistant",
    "تثبيت التطبيق": "Installer l'application",
    "قناة الأستاذ السيد الأعرج على يوتيوب — افتح القناة": "La chaîne YouTube de M. Elsayed Elaeraj — ouvrir la chaîne",
    "الوضع الليلي": "Mode sombre",
    "الوضع النهاري": "Mode clair",
    "جديد على قناة الأستاذ السيد الأعرج — شرح وحلول رياضيات لكل الصفوف · اضغط واشترك في القناة ·": "Nouveau sur la chaîne de M. Elsayed Elaeraj — explications et corrigés de maths pour tous les niveaux · appuyez et abonnez-vous ·",
    "فعّل إشعارات التطبيق": "Activer les notifications de l'application",
    "يوصلك تنبيه بأي مذكرة أو نموذج أو فيديو جديد — حتى والتطبيق مقفول.": "Recevez une alerte pour chaque nouvelle fiche, sujet ou vidéo — même quand l'application est fermée.",
    "أهلاً بك في مذكرة التفوق": "Bienvenue dans Mozkrat El Tafawok",
    "ملازم ونماذج وحلول وفيديوهات — اختار صفك وابدأ": "Fiches, sujets, corrigés et vidéos — choisissez votre niveau et commencez",
    "ملازم ومذكرات الرياضيات، ونماذج الامتحانات وحلولها، وشرح بالفيديو — من أولى ابتدائي لتالتة ثانوي.": "Fiches et livrets de maths, sujets d'examen du ministère avec corrigés et explications en vidéo — du primaire 1 à la terminale.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات.": "Mozkrat El Tafawok — une application gratuite pour les élèves en maths.",
    "تطبيق مجاني لطلاب الرياضيات": "une application gratuite pour les élèves en maths",
    "ثبّت التطبيق على شاشتك": "Installez l'application sur votre écran d'accueil",
    "يفتح بضغطة، ويشتغل بدون إنترنت.": "S'ouvre en un geste et fonctionne hors ligne.",
    "من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية": "Dans Safari : bouton Partager → Sur l'écran d'accueil",
    "أهلاً بيك في مذكرة التفوق": "Bienvenue dans Mozkrat El Tafawok",
    "مذكرات وملازم الرياضيات ونماذج الامتحانات وحلولها وفيديوهات الشرح — من أولى ابتدائي لتالتة ثانوي": "Fiches et livrets de maths, sujets d'examen du ministère avec corrigés et vidéos de cours — du primaire 1 à la terminale",
    "مفيش نتائج مطابقة.": "Aucun résultat.",
    "امسح الفلاتر": "Effacer les filtres",
    "مفيش مواد في الترم ده.": "Aucun élément dans ce trimestre.",
    "عنصر": "élément",
    "مادة": "élément",
    "شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.": "Explications et corrigés sur la chaîne YouTube de M. Elsayed Elaeraj.",
    "آخر منشورات قناة أخبارنا على تليجرام.": "Les dernières publications de la chaîne Telegram Akhbarona.",
    "مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.": "Des extraits courts du compte TikTok de M. Elsayed Elaeraj.",
    "افتح القناة على يوتيوب": "Ouvrir la chaîne sur YouTube",
    "افتح الحساب على تيك توك": "Ouvrir le compte sur TikTok",
    "فيديو شرح": "Vidéo de cours",
    "منشور على تليجرام": "Publication Telegram",
    "فيديو من مذكرة التفوق": "Une vidéo de Mozkrat El Tafawok",
    "ملف PDF": "Fichier PDF",
    "ملفات PDF": "Fichiers PDF",
    "صفحة": "page",
    "صفحات": "pages",
    "مقال على الموقع": "Article sur le site",
    "نسخ اللينك": "Copier le lien",
    "نسخ لينك المنشور / مشاركة": "Copier le lien / partager",
    "اتنسخ اللينك ✓": "Lien copié ✓",
    "افتح الملف": "Ouvrir le fichier",
    "افتح المقال": "Ouvrir l'article",
    "افتح على تليجرام": "Ouvrir sur Telegram",
    "الصفحة على الموقع": "Page sur le site",
    "شارك": "Partager",
    "شارك التطبيق": "Partager l'application",
    "ابعته لصاحبك أو لطلابك": "Envoyez-la à un ami ou à vos élèves",
    "استكمال القراءة والتحميل — اقرأ الباقي على الموقع": "Continuer la lecture et télécharger — lire la suite sur le site",
    "مفيش صفحة على الموقع للمذكرة دي.": "Cette fiche n'a pas de page sur le site.",
    "تحميل من موقع الوزارة": "Télécharger depuis le site du ministère",
    "فتح في جوجل درايف": "Ouvrir dans Google Drive",
    "انسخ اللينك من هنا وابعته:": "Copiez le lien ici et envoyez-le :",
    "تواصل واتساب": "WhatsApp",
    "لطلب المذكرات أو الاستفسار": "Pour commander des fiches ou poser une question",
    "موقع أخبارنا": "Site Akhbarona",
    "كل المقالات والملازم على الموقع": "Tous les articles et fiches sur le site",
    "قناة يوتيوب": "Chaîne YouTube",
    "صفحة الأستاذ السيد الأعرج": "Page de M. Elsayed Elaeraj",
    "صفحة مذكرة التفوق": "Page Mozkrat El Tafawok",
    "عنوان الدروس": "Adresse des cours",
    "افتح الموقع على الخريطة": "Ouvrir l'adresse sur la carte",
    "حمّل التطبيق": "Télécharger l'application",
    "نسخة أندرويد (APK) — تثبيت مباشر": "Version Android (APK) — installation directe",
    "إشعارات المحتوى الجديد": "Notifications de nouveau contenu",
    "اضغط للتفعيل — خبر أو فيديو أو منشور جديد": "Appuyez pour activer — nouvel article, vidéo ou publication",
    "مفعّلة — هيوصلك تنبيه بأي جديد": "Activées — vous recevez une alerte à chaque nouveauté",
    "مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات": "Désactivées — appuyez sur « Activer » et acceptez l'autorisation pour recevoir les alertes",
    "الإشعارات مرفوضة من إعدادات المتصفح": "Notifications bloquées dans les paramètres du navigateur",
    "الإشعارات مرفوضة — فعّلها من إعدادات المتصفح": "Notifications bloquées — activez-les dans les paramètres du navigateur",
    "الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك": "Autorisation accordée mais l'abonnement est incomplet — appuyez pour le renouveler",
    "التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات": "L'application est ouverte dans le navigateur d'une autre application — ouvrez-la dans Chrome pour activer les notifications",
    "المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم": "Ce navigateur ne prend pas en charge les notifications (code A) — ouvrez le lien dans Chrome",
    "المتصفح ده مش بيدعم الإشعارات — جرّب كروم": "Ce navigateur ne prend pas en charge les notifications — essayez Chrome",
    "الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني": "Impossible d'activer les notifications ici — ouvrez le lien dans Chrome et réessayez",
    "مش قدرنا نفعّل الإشعارات — جرّب من كروم": "Nous n'avons pas pu activer les notifications — essayez depuis Chrome",
    "تم تفعيل الإشعارات": "Notifications activées",
    "الإشعارات اتقفلت": "Notifications désactivées",
    "الإشعارات شغالة — بعتنالك تجربة": "Les notifications fonctionnent — nous vous avons envoyé un test",
    "هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.": "Vous recevez une alerte dès qu'un nouvel article, une vidéo ou une publication paraît.",
    "افتح التطبيق في كروم عشان تشغّل الإشعارات": "Ouvrez l'application dans Chrome pour activer les notifications",
    "كل الملفات PDF على جوجل درايف، والفيديوهات على يوتيوب. التطبيق بيشتغل من غير إنترنت للقوائم المحفوظة.": "Tous les fichiers sont des PDF sur Google Drive, et les vidéos sur YouTube. L'application fonctionne hors ligne pour les listes enregistrées.",
    "الإصدار": "Version",
    "فيديو": "vidéos",
    "منشور": "publications",
    "ملف جديد": "nouveaux fichiers",
    "فيديو جديد": "nouvelles vidéos",
    "منشور جديد": "nouvelles publications",
    "آخر تحديث": "Mise à jour",
    "مصر": "Égypte",
    "اقرأ": "Lire",
    "إعادة المحاولة": "Réessayer",
    "تم": "Fait",
    "بيفعّل…": "Activation…",
    "الإشعارات اتفعّلت ✓": "Notifications activées ✓",
    "الإشعارات لسه مش مفعّلة": "Les notifications ne sont toujours pas activées",
    "الإشعارات مش متسجّلة": "Notifications non enregistrées",
    "الإشعارات مقفولة من إعدادات المتصفح": "Notifications bloquées dans les paramètres du navigateur",
    "افتح التطبيق في كروم واسمح بالإشعارات.": "Ouvrez l'application dans Chrome et autorisez les notifications.",
    "افتح إعدادات الموقع في كروم واسمح بالإشعارات، وبعدها ارجع هنا.": "Ouvrez les paramètres du site dans Chrome, autorisez les notifications, puis revenez ici.",
    "دوس تفعيل عشان الاشتراك يتسجل ويوصلك كل جديد.": "Appuyez sur Activer pour enregistrer l'abonnement et recevoir toutes les nouveautés.",
    "هيوصلك تنبيه بكل جديد على طول.": "Vous recevez une alerte pour chaque nouveauté, tout de suite.",
    "المتصفح مش بيدعم الإشعارات هنا.": "Ce navigateur ne prend pas en charge les notifications ici.",
    "المتصفح رفض الصلاحية. من إعدادات الموقع في كروم اسمح بالإشعارات.": "Le navigateur a refusé l'autorisation. Autorisez les notifications dans les paramètres du site sur Chrome.",
    "الصلاحية اتقبلت بس الاشتراك ما اتسجلش. جرّب تاني.": "L'autorisation a été acceptée mais l'abonnement ne s'est pas enregistré. Réessayez.",
    "حصل خطأ أثناء التفعيل. جرّب تاني.": "Une erreur s'est produite pendant l'activation. Réessayez.",
    "كتب السيد الأعرج": "Par Elsayed Elaeraj",
    "قناة يوتيوب — شرح الرياضيات": "Chaîne YouTube — explications de maths",
    "واتساب للاستفسار وطلب المذكرات": "WhatsApp pour les questions et les commandes de fiches",
    "اللينك ده مش موجود — دي المكتبة": "Ce lien n'existe pas — voici la bibliothèque",
    "فيه تحديث جديد للتطبيق — اضغط للتحديث": "Une nouvelle version est prête — appuyez pour mettre à jour",
    "بنحدّث…": "Mise à jour…",
    "وضع بدون إنترنت — بتحتاج نت لفتح الملفات والفيديوهات": "Hors ligne — une connexion est nécessaire pour ouvrir les fichiers et les vidéos",
    "تطبيق مذكرة التفوق — ملازم ونماذج رياضيات": "Application Mozkrat El Tafawok — fiches et sujets de maths",
    "مذكرة التفوق — تطبيق مجاني": "Mozkrat El Tafawok — application gratuite",
    "مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Aucun contenu chargé. Connectez-vous une fois à internet.",
    "لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Aucun contenu chargé. Connectez-vous une fois à internet.",
    "أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟": "Bienvenue sur le site de M. Elsayed. Comment puis-je vous aider ?",
    "لقيت ده:": "J'ai trouvé ceci :",
    "أقرب": "Le plus proche",
    "نتائج:": "résultats :",
    "مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:": "Rien sous ce nom — essayez un autre mot ou choisissez un niveau :",
    "مذكرة أولى إعدادي": "Fiches de préparatoire 1",
    "نماذج تالتة إعدادي": "Sujets d'examen de préparatoire 3",
    "✍️ حل معادلة": "✍️ Résoudre une équation",
    "📚 مذكرة تالتة إعدادي ترم أول": "📚 Préparatoire 3 · fiches du trimestre 1",
    "أهلاً بيك 🌿 اسألني عن درس أو اكتب مسألة وأنا أحلها لك.": "Bonjour 🌿 Posez-moi une question sur une leçon ou écrivez un problème, je le résous.",
    "أنا معاك — اكتب مسألتك أو اسم المذكرة اللي بتدور عليها.": "Je suis là — écrivez votre problème ou le nom de la fiche que vous cherchez.",
    "اتفضل، اكتب السؤال أو المسألة وأنا أحلها لك خطوة بخطوة.": "Allez-y, écrivez la question ou le problème et je le résous étape par étape.",
    "مع السلامة 👋 أي وقت تحتاجني أنا هنا.": "Au revoir 👋 Je suis là quand vous avez besoin.",
    "الخطوات": "Étapes",
    "النتيجة": "Résultat",
    "الحل": "Solution",
  };;
  var PHRASES_FR = [
    ["ديسمبر", "déc."], ["نوفمبر", "nov."], ["أكتوبر", "oct."], ["سبتمبر", "sept."],
    ["أغسطس", "août"], ["يوليو", "juil."], ["يونيو", "juin"], ["مايو", "mai"],
    ["أبريل", "avr."], ["مارس", "mars"], ["فبراير", "févr."], ["يناير", "janv."],
    [" ملفات PDF", " fichiers PDF"], [" ملف PDF", " fichier PDF"], [" ملف جديد", " nouveau fichier"], [" ملفات جديدة", " nouveaux fichiers"],
    [" فيديو جديد", " nouvelle vidéo"], [" فيديوهات جديدة", " nouvelles vidéos"], [" منشور جديد", " nouvelle publication"], [" منشورات جديدة", " nouvelles publications"],
    [" فيديو", " vidéos"], [" منشور", " publications"], [" عنصر", " élément"], [" مادة", " élément"],
    [" صفحة", " page"], [" صفحات", " pages"], ["آخر تحديث ", "Mise à jour "], ["أحدث الملفات", "Derniers fichiers"],
    ["شوف الكل", "Voir tout"], ["ملفات PDF", "Fichiers PDF"], ["ملف PDF", "Fichier PDF"], ["مذكرة التفوق", "Mozkrat El Tafawok"],
    ["الأستاذ السيد الأعرج", "M. Elsayed Elaeraj"], ["السيد الأعرج", "Elsayed Elaeraj"], ["الترم الأول", "Trimestre 1"], ["الترم الثاني", "Trimestre 2"],
    ["ترم أول", "Trimestre 1"], ["ترم تاني", "Trimestre 2"], ["مراجعة", "Révision"], ["مراجعات", "Révisions"],
    ["المكتبة", "Bibliothèque"], ["الفيديوهات", "Vidéos"], ["الصفوف", "Niveaux"], ["مذكرات وملازم", "Fiches et livrets"],
    ["نماذج امتحانات", "Sujets d'examen"], ["حل الكتب", "Corrigés des livres"], ["كتب الوزارة", "Livres du ministère"], ["تقييمات وزارية", "Évaluations du ministère"],
    ["ملازم", "Livrets"], ["مقالات تعليمية", "Articles pédagogiques"], ["تليجرام", "Telegram"], ["تيك توك", "TikTok"],
    ["أولى ابتدائي", "Primaire 1"], ["تانية ابتدائي", "Primaire 2"], ["تالتة ابتدائي", "Primaire 3"], ["رابعة ابتدائي", "Primaire 4"],
    ["خامسة ابتدائي", "Primaire 5"], ["سادسة ابتدائي", "Primaire 6"], ["أولى إعدادي", "Préparatoire 1"], ["تانية إعدادي", "Préparatoire 2"],
    ["تالتة إعدادي", "Préparatoire 3"], ["أولى ثانوي", "Secondaire 1"], ["تانية ثانوي", "Secondaire 2"], ["تالتة ثانوي", "Secondaire 3"],
  ];;

  /* ================= ألماني ================= */
  var EXACT_DE = {
    "مذكرة التفوق": "Mozkrat El Tafawok",
    "مذكرة التفوق — رياضيات": "Mozkrat El Tafawok — Mathematik",
    "مذكرة التفوق — رياضيات السيد الأعرج": "Mozkrat El Tafawok — Mathematik von Elsayed Elaeraj",
    "مذكرة التفوق — جديد": "Mozkrat El Tafawok — neu",
    "رياضيات · السيد الأعرج": "Mathematik · Elsayed Elaeraj",
    "الأستاذ السيد الأعرج": "Herr Elsayed Elaeraj",
    "السيد الأعرج": "Elsayed Elaeraj",
    "مدرس رياضيات": "Mathematiklehrer",
    "مساعد مذكرة التفوق": "Mozkrat-El-Tafawok-Assistent",
    "المساعد": "Assistent",
    "الرئيسية": "Startseite",
    "المكتبة": "Bibliothek",
    "الفيديوهات": "Videos",
    "تواصل": "Kontakt",
    "الصفوف": "Klassen",
    "الأقسام": "Bereiche",
    "المذكرات والملازم": "Notizen und Hefte",
    "النماذج والحلول": "Prüfungen und Lösungen",
    "نماذج امتحانات": "Musterprüfungen",
    "تقييمات وزارية": "Bewertungen des Ministeriums",
    "حل الكتب": "Buchlösungen",
    "كتب الوزارة": "Ministeriumsbücher",
    "ملازم": "Hefte",
    "مذكرات وملازم": "Notizen und Hefte",
    "مقالات تعليمية": "Lernartikel",
    "مقالات": "Artikel",
    "مراجعات": "Wiederholungen",
    "مراجعة": "Wiederholung",
    "فيديوهات الشرح": "Erklärvideos",
    "تيك توك": "TikTok",
    "تليجرام": "Telegram",
    "يوتيوب": "YouTube",
    "فيسبوك": "Facebook",
    "الكل": "Alle",
    "كل الصفوف": "Alle Klassen",
    "الترم الأول": "1. Halbjahr",
    "الترم الثاني": "2. Halbjahr",
    "ترم أول": "1. Halbjahr",
    "ترم تاني": "2. Halbjahr",
    "أحدث الملفات": "Neueste Dateien",
    "شوف الكل": "Alle ansehen",
    "جديد": "Neu",
    "أولى ابتدائي": "Grundschule 1",
    "تانية ابتدائي": "Grundschule 2",
    "تالتة ابتدائي": "Grundschule 3",
    "رابعة ابتدائي": "Grundschule 4",
    "خامسة ابتدائي": "Grundschule 5",
    "سادسة ابتدائي": "Grundschule 6",
    "أولى إعدادي": "Mittelstufe 1",
    "تانية إعدادي": "Mittelstufe 2",
    "تالتة إعدادي": "Mittelstufe 3",
    "أولى ثانوي": "Sekundarstufe 1",
    "تانية ثانوي": "Sekundarstufe 2",
    "تالتة ثانوي": "Sekundarstufe 3",
    "يناير": "Januar",
    "مايو": "Mai",
    "سبتمبر": "September",
    "→ رجوع": "← Zurück",
    "تفعيل": "Aktivieren",
    "تثبيت": "Installieren",
    "تمام": "OK",
    "إغلاق": "Schließen",
    "إرسال": "Senden",
    "يلا نبدأ": "Los geht's",
    "ابحث عن مذكرة": "Notiz suchen",
    "🔊 اسمع": "🔊 Anhören",
    "🔊 اسمع الترحيب": "🔊 Begrüßung anhören",
    "اسمع الترحيب": "Begrüßung anhören",
    "رسالة الترحيب بالصوت": "Begrüßungsnachricht als Audio",
    "شوف رسالة الترحيب": "Begrüßungsnachricht anzeigen",
    "تظهر رسالة الترحيب من الأول": "Zeigt die Begrüßungsnachricht von Anfang an",
    "بحث": "Suchen",
    "بحث في المكتبة": "In der Bibliothek suchen",
    "أقسام التطبيق": "App-Bereiche",
    "فهرس المكتبة": "Bibliotheksverzeichnis",
    "فهرس المكتبة كامل": "Vollständiges Bibliotheksverzeichnis",
    "فهرس المكتبة كامل (كل الملفات)": "Vollständiges Bibliotheksverzeichnis (alle Dateien)",
    "كل الفيديوهات": "Alle Videos",
    "شروط الاستخدام": "Nutzungsbedingungen",
    "بيانات الموقع": "Website-Infos",
    "حمّل نسخة الأندرويد": "Android-Version herunterladen",
    "ابحث عن درس أو نموذج أو صف…": "Lektion, Prüfung oder Klasse suchen…",
    "ابحث بالاسم أو الدرس…": "Nach Name oder Lektion suchen…",
    "اكتب أو اختار من فوق…": "Eingeben oder oben auswählen…",
    "اسأل عن مذكرة أو اكتب معادلة زي 2x+5=15": "Frag nach einer Notiz oder gib eine Gleichung wie 2x+5=15 ein",
    "سؤال للمساعد": "Frage an den Assistenten",
    "تثبيت التطبيق": "App installieren",
    "قناة الأستاذ السيد الأعرج على يوتيوب — افتح القناة": "Der YouTube-Kanal von Herrn Elsayed Elaeraj — Kanal öffnen",
    "الوضع الليلي": "Dunkelmodus",
    "الوضع النهاري": "Hellmodus",
    "جديد على قناة الأستاذ السيد الأعرج — شرح وحلول رياضيات لكل الصفوف · اضغط واشترك في القناة ·": "Neu auf dem Kanal von Herrn Elsayed Elaeraj — Mathematik-Erklärungen und Lösungen für alle Klassen · tippen und den Kanal abonnieren ·",
    "فعّل إشعارات التطبيق": "App-Benachrichtigungen aktivieren",
    "يوصلك تنبيه بأي مذكرة أو نموذج أو فيديو جديد — حتى والتطبيق مقفول.": "Erhalte eine Meldung bei jeder neuen Notiz, Prüfung oder jedem neuen Video — auch wenn die App geschlossen ist.",
    "أهلاً بك في مذكرة التفوق": "Willkommen bei Mozkrat El Tafawok",
    "ملازم ونماذج وحلول وفيديوهات — اختار صفك وابدأ": "Hefte, Prüfungen, Lösungen und Videos — wähle deine Klasse und leg los",
    "ملازم ومذكرات الرياضيات، ونماذج الامتحانات وحلولها، وشرح بالفيديو — من أولى ابتدائي لتالتة ثانوي.": "Mathematik-Notizen und Hefte, Prüfungsaufgaben des Ministeriums mit Lösungen und Erklärvideos — von der 1. Grundschulklasse bis zur Abschlussklasse.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات.": "Mozkrat El Tafawok — eine kostenlose App für Mathematikschüler.",
    "تطبيق مجاني لطلاب الرياضيات": "eine kostenlose App für Mathematikschüler",
    "ثبّت التطبيق على شاشتك": "Installiere die App auf deinem Startbildschirm",
    "يفتح بضغطة، ويشتغل بدون إنترنت.": "Öffnet mit einem Tippen und funktioniert offline.",
    "من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية": "In Safari: Teilen-Schaltfläche → Zum Home-Bildschirm",
    "أهلاً بيك في مذكرة التفوق": "Willkommen bei Mozkrat El Tafawok",
    "مذكرات وملازم الرياضيات ونماذج الامتحانات وحلولها وفيديوهات الشرح — من أولى ابتدائي لتالتة ثانوي": "Mathematik-Notizen und Hefte, Prüfungsaufgaben des Ministeriums mit Lösungen und Erklärvideos — von der 1. Grundschulklasse bis zur Abschlussklasse",
    "مفيش نتائج مطابقة.": "Keine passenden Ergebnisse.",
    "امسح الفلاتر": "Filter löschen",
    "مفيش مواد في الترم ده.": "In diesem Halbjahr gibt es keine Inhalte.",
    "عنصر": "Element",
    "مادة": "Element",
    "شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.": "Erklärungen und Lösungen auf dem YouTube-Kanal von Herrn Elsayed Elaeraj.",
    "آخر منشورات قناة أخبارنا على تليجرام.": "Die neuesten Beiträge des Akhbarona-Telegram-Kanals.",
    "مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.": "Kurze Clips vom TikTok-Konto von Herrn Elsayed Elaeraj.",
    "افتح القناة على يوتيوب": "Kanal auf YouTube öffnen",
    "افتح الحساب على تيك توك": "Konto auf TikTok öffnen",
    "فيديو شرح": "Erklärvideo",
    "منشور على تليجرام": "Telegram-Beitrag",
    "فيديو من مذكرة التفوق": "Ein Video von Mozkrat El Tafawok",
    "ملف PDF": "PDF-Datei",
    "ملفات PDF": "PDF-Dateien",
    "صفحة": "Seite",
    "صفحات": "Seiten",
    "مقال على الموقع": "Artikel auf der Website",
    "نسخ اللينك": "Link kopieren",
    "نسخ لينك المنشور / مشاركة": "Link kopieren / teilen",
    "اتنسخ اللينك ✓": "Link kopiert ✓",
    "افتح الملف": "Datei öffnen",
    "افتح المقال": "Artikel öffnen",
    "افتح على تليجرام": "Auf Telegram öffnen",
    "الصفحة على الموقع": "Seite auf der Website",
    "شارك": "Teilen",
    "شارك التطبيق": "App teilen",
    "ابعته لصاحبك أو لطلابك": "Schick sie einem Freund oder deinen Schülern",
    "استكمال القراءة والتحميل — اقرأ الباقي على الموقع": "Weiterlesen und herunterladen — den Rest auf der Website lesen",
    "مفيش صفحة على الموقع للمذكرة دي.": "Für diese Notiz gibt es keine Seite auf der Website.",
    "تحميل من موقع الوزارة": "Vom Ministeriumsserver herunterladen",
    "فتح في جوجل درايف": "In Google Drive öffnen",
    "انسخ اللينك من هنا وابعته:": "Link hier kopieren und senden:",
    "تواصل واتساب": "WhatsApp",
    "لطلب المذكرات أو الاستفسار": "Für Notizbestellungen oder Fragen",
    "موقع أخبارنا": "Akhbarona-Website",
    "كل المقالات والملازم على الموقع": "Alle Artikel und Notizen auf der Website",
    "قناة يوتيوب": "YouTube-Kanal",
    "صفحة الأستاذ السيد الأعرج": "Seite von Herrn Elsayed Elaeraj",
    "صفحة مذكرة التفوق": "Mozkrat-El-Tafawok-Seite",
    "عنوان الدروس": "Adresse des Unterrichts",
    "افتح الموقع على الخريطة": "Adresse auf der Karte öffnen",
    "حمّل التطبيق": "App herunterladen",
    "نسخة أندرويد (APK) — تثبيت مباشر": "Android-Version (APK) — direkte Installation",
    "إشعارات المحتوى الجديد": "Benachrichtigungen für neue Inhalte",
    "اضغط للتفعيل — خبر أو فيديو أو منشور جديد": "Zum Aktivieren tippen — neuer Artikel, Video oder Beitrag",
    "مفعّلة — هيوصلك تنبيه بأي جديد": "Aktiv — du bekommst eine Meldung bei allem Neuen",
    "مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات": "Aus — tippe auf «Aktivieren» und erlaube die Benachrichtigungen",
    "الإشعارات مرفوضة من إعدادات المتصفح": "Benachrichtigungen sind in den Browsereinstellungen blockiert",
    "الإشعارات مرفوضة — فعّلها من إعدادات المتصفح": "Benachrichtigungen blockiert — in den Browsereinstellungen aktivieren",
    "الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك": "Erlaubnis erteilt, aber das Abo ist unvollständig — zum Erneuern tippen",
    "التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات": "Die App ist im Browser einer anderen App geöffnet — in Chrome öffnen, um Benachrichtigungen zu aktivieren",
    "المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم": "Dieser Browser unterstützt keine Benachrichtigungen (Code A) — den Link in Chrome öffnen",
    "المتصفح ده مش بيدعم الإشعارات — جرّب كروم": "Dieser Browser unterstützt keine Benachrichtigungen — Chrome ausprobieren",
    "الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني": "Benachrichtigungen lassen sich hier nicht aktivieren — den Link in Chrome öffnen und erneut versuchen",
    "مش قدرنا نفعّل الإشعارات — جرّب من كروم": "Wir konnten die Benachrichtigungen nicht aktivieren — über Chrome versuchen",
    "تم تفعيل الإشعارات": "Benachrichtigungen sind aktiviert",
    "الإشعارات اتقفلت": "Benachrichtigungen sind aus",
    "الإشعارات شغالة — بعتنالك تجربة": "Benachrichtigungen funktionieren — wir haben dir einen Test geschickt",
    "هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.": "Du bekommst eine Meldung, sobald ein neuer Artikel, ein Video oder ein Beitrag erscheint.",
    "افتح التطبيق في كروم عشان تشغّل الإشعارات": "Öffne die App in Chrome, um Benachrichtigungen zu aktivieren",
    "كل الملفات PDF على جوجل درايف، والفيديوهات على يوتيوب. التطبيق بيشتغل من غير إنترنت للقوائم المحفوظة.": "Alle Dateien sind PDFs in Google Drive, die Videos sind auf YouTube. Die App funktioniert für gespeicherte Listen offline.",
    "الإصدار": "Version",
    "فيديو": "Videos",
    "منشور": "Beiträge",
    "ملف جديد": "neue Dateien",
    "فيديو جديد": "neue Videos",
    "منشور جديد": "neue Beiträge",
    "آخر تحديث": "Aktualisiert",
    "مصر": "Ägypten",
    "اقرأ": "Lesen",
    "إعادة المحاولة": "Erneut versuchen",
    "تم": "Fertig",
    "بيفعّل…": "Wird aktiviert…",
    "الإشعارات اتفعّلت ✓": "Benachrichtigungen sind aktiviert ✓",
    "الإشعارات لسه مش مفعّلة": "Benachrichtigungen sind noch aus",
    "الإشعارات مش متسجّلة": "Benachrichtigungen sind nicht registriert",
    "الإشعارات مقفولة من إعدادات المتصفح": "Benachrichtigungen sind in den Browsereinstellungen aus",
    "افتح التطبيق في كروم واسمح بالإشعارات.": "Öffne die App in Chrome und erlaube Benachrichtigungen.",
    "افتح إعدادات الموقع في كروم واسمح بالإشعارات، وبعدها ارجع هنا.": "Öffne die Website-Einstellungen in Chrome, erlaube Benachrichtigungen und komm dann hierher zurück.",
    "دوس تفعيل عشان الاشتراك يتسجل ويوصلك كل جديد.": "Tippe auf Aktivieren, damit das Abo registriert wird und du alles Neue bekommst.",
    "هيوصلك تنبيه بكل جديد على طول.": "Du bekommst sofort eine Meldung bei allem Neuen.",
    "المتصفح مش بيدعم الإشعارات هنا.": "Dieser Browser unterstützt hier keine Benachrichtigungen.",
    "المتصفح رفض الصلاحية. من إعدادات الموقع في كروم اسمح بالإشعارات.": "Der Browser hat die Erlaubnis abgelehnt. Erlaube Benachrichtigungen in den Website-Einstellungen von Chrome.",
    "الصلاحية اتقبلت بس الاشتراك ما اتسجلش. جرّب تاني.": "Die Erlaubnis wurde erteilt, aber das Abo wurde nicht registriert. Versuch es erneut.",
    "حصل خطأ أثناء التفعيل. جرّب تاني.": "Beim Aktivieren ist ein Fehler aufgetreten. Versuch es erneut.",
    "كتب السيد الأعرج": "Von Elsayed Elaeraj",
    "قناة يوتيوب — شرح الرياضيات": "YouTube-Kanal — Mathematik-Erklärungen",
    "واتساب للاستفسار وطلب المذكرات": "WhatsApp für Fragen und Notizbestellungen",
    "اللينك ده مش موجود — دي المكتبة": "Dieser Link existiert nicht — hier ist die Bibliothek",
    "فيه تحديث جديد للتطبيق — اضغط للتحديث": "Eine neue Version ist bereit — zum Aktualisieren tippen",
    "بنحدّث…": "Wird aktualisiert…",
    "وضع بدون إنترنت — بتحتاج نت لفتح الملفات والفيديوهات": "Offline — für Dateien und Videos brauchst du Internet",
    "تطبيق مذكرة التفوق — ملازم ونماذج رياضيات": "Mozkrat-El-Tafawok-App — Mathematik-Notizen und Prüfungen",
    "مذكرة التفوق — تطبيق مجاني": "Mozkrat El Tafawok — kostenlose App",
    "مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Noch keine Inhalte geladen. Verbinde dich einmal mit dem Internet.",
    "لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.": "Noch keine Inhalte geladen. Verbinde dich einmal mit dem Internet.",
    "أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟": "Willkommen auf der Website von Herrn Elsayed. Wie kann ich helfen?",
    "لقيت ده:": "Das habe ich gefunden:",
    "أقرب": "Am nächsten",
    "نتائج:": "Ergebnisse:",
    "مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:": "Nichts unter diesem Namen — versuch ein anderes Wort oder wähle eine Klasse:",
    "مذكرة أولى إعدادي": "Notizen für Mittelstufe 1",
    "نماذج تالتة إعدادي": "Musterprüfungen Mittelstufe 3",
    "✍️ حل معادلة": "✍️ Gleichung lösen",
    "📚 مذكرة تالتة إعدادي ترم أول": "📚 Mittelstufe 3 · Notizen 1. Halbjahr",
    "أهلاً بيك 🌿 اسألني عن درس أو اكتب مسألة وأنا أحلها لك.": "Hallo 🌿 Frag mich nach einer Lektion oder schreib eine Aufgabe, ich löse sie.",
    "أنا معاك — اكتب مسألتك أو اسم المذكرة اللي بتدور عليها.": "Ich bin da — schreib deine Aufgabe oder den Namen der Notiz, die du suchst.",
    "اتفضل، اكتب السؤال أو المسألة وأنا أحلها لك خطوة بخطوة.": "Los, schreib die Frage oder die Aufgabe, ich löse sie Schritt für Schritt.",
    "مع السلامة 👋 أي وقت تحتاجني أنا هنا.": "Bis bald 👋 Ich bin da, wenn du mich brauchst.",
    "الخطوات": "Schritte",
    "النتيجة": "Ergebnis",
    "الحل": "Lösung",
  };;
  var PHRASES_DE = [
    ["ديسمبر", "Dez"], ["نوفمبر", "Nov"], ["أكتوبر", "Okt"], ["سبتمبر", "Sep"],
    ["أغسطس", "Aug"], ["يوليو", "Jul"], ["يونيو", "Jun"], ["مايو", "Mai"],
    ["أبريل", "Apr"], ["مارس", "Mär"], ["فبراير", "Feb"], ["يناير", "Jan"],
    [" ملفات PDF", " PDF-Dateien"], [" ملف PDF", " PDF-Datei"], [" ملف جديد", " neue Datei"], [" ملفات جديدة", " neue Dateien"],
    [" فيديو جديد", " neues Video"], [" فيديوهات جديدة", " neue Videos"], [" منشور جديد", " neuer Beitrag"], [" منشورات جديدة", " neue Beiträge"],
    [" فيديو", " Videos"], [" منشور", " Beiträge"], [" عنصر", " Element"], [" مادة", " Element"],
    [" صفحة", " Seite"], [" صفحات", " Seiten"], ["آخر تحديث ", "Aktualisiert "], ["أحدث الملفات", "Neueste Dateien"],
    ["شوف الكل", "Alle ansehen"], ["ملفات PDF", "PDF-Dateien"], ["ملف PDF", "PDF-Datei"], ["مذكرة التفوق", "Mozkrat El Tafawok"],
    ["الأستاذ السيد الأعرج", "Herrn Elsayed Elaeraj"], ["السيد الأعرج", "Elsayed Elaeraj"], ["الترم الأول", "1. Halbjahr"], ["الترم الثاني", "2. Halbjahr"],
    ["ترم أول", "1. Halbjahr"], ["ترم تاني", "2. Halbjahr"], ["مراجعة", "Wiederholung"], ["مراجعات", "Wiederholungen"],
    ["المكتبة", "Bibliothek"], ["الفيديوهات", "Videos"], ["الصفوف", "Klassen"], ["مذكرات وملازم", "Notizen und Hefte"],
    ["نماذج امتحانات", "Musterprüfungen"], ["حل الكتب", "Buchlösungen"], ["كتب الوزارة", "Ministeriumsbücher"], ["تقييمات وزارية", "Bewertungen des Ministeriums"],
    ["ملازم", "Hefte"], ["مقالات تعليمية", "Lernartikel"], ["تليجرام", "Telegram"], ["تيك توك", "TikTok"],
    ["أولى ابتدائي", "Grundschule 1"], ["تانية ابتدائي", "Grundschule 2"], ["تالتة ابتدائي", "Grundschule 3"], ["رابعة ابتدائي", "Grundschule 4"],
    ["خامسة ابتدائي", "Grundschule 5"], ["سادسة ابتدائي", "Grundschule 6"], ["أولى إعدادي", "Mittelstufe 1"], ["تانية إعدادي", "Mittelstufe 2"],
    ["تالتة إعدادي", "Mittelstufe 3"], ["أولى ثانوي", "Sekundarstufe 1"], ["تانية ثانوي", "Sekundarstufe 2"], ["تالتة ثانوي", "Sekundarstufe 3"],
  ];;

  var EXACT_EXTRA = {
    "التطبيق محتاج جافاسكريبت عشان يفتح المكتبة والفيديوهات. تقدر توصل للمحتوى من الروابط دي:": "The app needs JavaScript to open the library and videos. You can reach the content from these links:",
    "المكتبة والمذكرات": "Library and notes",
    "كل المقالات والملازم على موقع أخبارنا": "All articles and notes on the Akhbarona site",
    "مدرّس رياضيات. مذكرة التفوق بتجمع الملازم والمذكرات ونماذج الوزارة وحلولها وشرح الفيديو في مكان واحد.": "Maths teacher. Mozkrat El Tafawok brings booklets, notes, ministry exam models with their solutions and video explanations together in one place.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات. ·": "Mozkrat El Tafawok — a free app for maths students. ·",
    "فيديوهات شرح قريبة من سؤالك:": "Video lessons close to your question:",
    "مفيش حاجة بالاسم ده بالظبط، بس دي أقرب حاجات لسؤالك:": "Nothing exactly under that name, but these are the closest to your question:",
    "مفيش مواد لـ": "No items for ",
    "مذكرة تالتة إعدادي ترم أول": "Prep 3 · Term 1 notes",
  };;
  var EXACT_TR_EXTRA = {
    "التطبيق محتاج جافاسكريبت عشان يفتح المكتبة والفيديوهات. تقدر توصل للمحتوى من الروابط دي:": "Uygulamanın kütüphaneyi ve videoları açması için JavaScript gerekir. İçeriğe şu bağlantılardan ulaşabilirsiniz:",
    "المكتبة والمذكرات": "Kütüphane ve notlar",
    "كل المقالات والملازم على موقع أخبارنا": "Tüm yazılar ve notlar Akhbarona sitesinde",
    "مدرّس رياضيات. مذكرة التفوق بتجمع الملازم والمذكرات ونماذج الوزارة وحلولها وشرح الفيديو في مكان واحد.": "Matematik öğretmeni. Mozkrat El Tafawok kitapçıkları, notları, çözümlü bakanlık sınavlarını ve video anlatımlarını tek yerde toplar.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات. ·": "Mozkrat El Tafawok — matematik öğrencileri için ücretsiz uygulama. ·",
    "فيديوهات شرح قريبة من سؤالك:": "Sorunuza yakın ders videoları:",
    "مفيش حاجة بالاسم ده بالظبط، بس دي أقرب حاجات لسؤالك:": "Tam olarak bu isimde bir şey yok, ama sorunuza en yakın olanlar:",
    "مفيش مواد لـ": "Şunun için içerik yok: ",
    "مذكرة تالتة إعدادي ترم أول": "Ortaokul 3 · 1. dönem notları",
  };;
  var EXACT_FR_EXTRA = {
    "التطبيق محتاج جافاسكريبت عشان يفتح المكتبة والفيديوهات. تقدر توصل للمحتوى من الروابط دي:": "L'application a besoin de JavaScript pour ouvrir la bibliothèque et les vidéos. Vous pouvez accéder au contenu par ces liens :",
    "المكتبة والمذكرات": "Bibliothèque et fiches",
    "كل المقالات والملازم على موقع أخبارنا": "Tous les articles et fiches sur le site Akhbarona",
    "مدرّس رياضيات. مذكرة التفوق بتجمع الملازم والمذكرات ونماذج الوزارة وحلولها وشرح الفيديو في مكان واحد.": "Professeur de mathématiques. Mozkrat El Tafawok réunit livrets, fiches, sujets d'examen du ministère avec corrigés et explications en vidéo au même endroit.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات. ·": "Mozkrat El Tafawok — une application gratuite pour les élèves en maths. ·",
    "فيديوهات شرح قريبة من سؤالك:": "Vidéos de cours proches de votre question :",
    "مفيش حاجة بالاسم ده بالظبط، بس دي أقرب حاجات لسؤالك:": "Rien exactement sous ce nom, mais voici les plus proches de votre question :",
    "مفيش مواد لـ": "Aucun élément pour ",
    "مذكرة تالتة إعدادي ترم أول": "Préparatoire 3 · fiches du trimestre 1",
  };;
  var EXACT_DE_EXTRA = {
    "التطبيق محتاج جافاسكريبت عشان يفتح المكتبة والفيديوهات. تقدر توصل للمحتوى من الروابط دي:": "Die App braucht JavaScript, um Bibliothek und Videos zu öffnen. Du erreichst die Inhalte über diese Links:",
    "المكتبة والمذكرات": "Bibliothek und Notizen",
    "كل المقالات والملازم على موقع أخبارنا": "Alle Artikel und Notizen auf der Akhbarona-Website",
    "مدرّس رياضيات. مذكرة التفوق بتجمع الملازم والمذكرات ونماذج الوزارة وحلولها وشرح الفيديو في مكان واحد.": "Mathematiklehrer. Mozkrat El Tafawok bündelt Hefte, Notizen, Prüfungsaufgaben des Ministeriums mit Lösungen und Erklärvideos an einem Ort.",
    "مذكرة التفوق — تطبيق مجاني لطلاب الرياضيات. ·": "Mozkrat El Tafawok — eine kostenlose App für Mathematikschüler. ·",
    "فيديوهات شرح قريبة من سؤالك:": "Erklärvideos zu deiner Frage:",
    "مفيش حاجة بالاسم ده بالظبط، بس دي أقرب حاجات لسؤالك:": "Nichts genau unter diesem Namen, aber das kommt deiner Frage am nächsten:",
    "مفيش مواد لـ": "Keine Inhalte für ",
    "مذكرة تالتة إعدادي ترم أول": "Notizen für Mittelstufe 3 · 1. Halbjahr",
  };;

  /* إضافات على القواميس الأساسية (نصوص ظهرت بعد بناء القاموس الأول) */
  (function () {
    var pairs = [[EXACT, EXACT_EXTRA], [EXACT_TR, EXACT_TR_EXTRA], [EXACT_FR, EXACT_FR_EXTRA], [EXACT_DE, EXACT_DE_EXTRA]];
    for (var i = 0; i < pairs.length; i++) {
      for (var k in pairs[i][1]) {
        if (Object.prototype.hasOwnProperty.call(pairs[i][1], k)) pairs[i][0][k] = pairs[i][1][k];
      }
    }
  })();

  var DICT = {
    en: { exact: EXACT, phrases: PHRASES },
    tr: { exact: EXACT_TR, phrases: PHRASES_TR },
    fr: { exact: EXACT_FR, phrases: PHRASES_FR },
    de: { exact: EXACT_DE, phrases: PHRASES_DE }
  };

  function tidy(s, lang) {
    var t = String(s)
      .replace(/[،]/g, ',')
      .replace(/[؟]/g, '?')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (lang === 'fr') {
      t = t.replace(/\s+([,.;!?])/g, '$1').replace(/\s*:\s*/g, ' : ');
    } else {
      t = t.replace(/\s+([,.:;!?])/g, '$1');
    }
    return t;
  }

  /* ترجمة نص للغة معينة: القاموس الكامل أولاً، بعدها العبارات جوه النص، بعدها إنجليزي */
  function trIn(lang, text) {
    var core = String(text).trim();
    if (!core || lang === 'ar' || !DICT[lang]) return text;
    var d = DICT[lang];
    var out = d.exact[core];
    if (out !== undefined) return tidy(out, lang);
    var s = core;
    for (var i = 0; i < d.phrases.length; i++) {
      if (s.indexOf(d.phrases[i][0]) !== -1) s = s.split(d.phrases[i][0]).join(d.phrases[i][1]);
    }
    s = tidy(s, lang);
    if (s !== core) return s;
    /* مفيش ترجمة في اللغة دي: نرجع للإنجليزي قبل ما نسيب العربي */
    if (lang !== 'en') {
      var en = trIn('en', core);
      if (en !== core) return en;
    }
    return core;
  }

  function tr(text) {
    if (text == null) return text;
    var raw = String(text);
    var core = raw.trim();
    if (!core || S.lang === 'ar') return raw;
    var out = trIn(S.lang, core);
    if (out === core) {
      /* مفيش ترجمة: المحتوى العربي بيفضل زي ما هو، بس الأرقام العربية بتتحول */
      return /[\u0660-\u0669\u06F0-\u06F9]/.test(core) ? raw.replace(core, latinDigits(core)) : raw;
    }
    return raw.replace(core, latinDigits(out));
  }

  /* تاريخ قصير بلغة الواجهة: 18 Ara 2026 / 18 déc. 2026 */
  function dateFor(d) {
    if (!d) return '';
    var p = String(d).split('-');
    var m = parseInt(p[1], 10);
    if (!m || m < 1 || m > 12) return latinDigits(d);
    var lang = S.lang === 'ar' ? 'en' : S.lang;
    return parseInt(p[2], 10) + ' ' + MONTHS[lang][m - 1] + (p[0] ? ' ' + p[0] : '');
  }

  /* وصف مختصر للمادة (نوعها وصفها وترمها) — العنوان الأصلي بيفضل عربي */
  function titleFor(g) {
    if (!g) return '';
    var parts = [];
    if (g.k) parts.push(tr(g.k));
    if (g.g) parts.push(tr(g.g));
    if (g.term) parts.push(tr(g.term));
    if (g.d) parts.push(dateFor(g.d));
    return parts.join(' · ');
  }

  /* بحث بلغات الواجهة: بنحوّل كلمات البحث للعربي عشان الفلترة تشتغل */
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
    ['videos', 'فيديو'], ['video', 'فيديو'],
    /* تركي */
    ['ilkokul 1', 'أولى ابتدائي'], ['ilkokul 2', 'تانية ابتدائي'], ['ilkokul 3', 'تالتة ابتدائي'],
    ['ilkokul 4', 'رابعة ابتدائي'], ['ilkokul 5', 'خامسة ابتدائي'], ['ilkokul 6', 'سادسة ابتدائي'],
    ['ortaokul 1', 'أولى إعدادي'], ['ortaokul 2', 'تانية إعدادي'], ['ortaokul 3', 'تالتة إعدادي'],
    ['lise 1', 'أولى ثانوي'], ['lise 2', 'تانية ثانوي'], ['lise 3', 'تالتة ثانوي'],
    ['1 donem', 'الترم الأول'], ['2 donem', 'الترم الثاني'],
    ['cozumler', 'حل الكتب'], ['cozum', 'حل الكتب'], ['sinavlar', 'نماذج امتحانات'], ['sinav', 'نماذج امتحانات'],
    ['notlar', 'مذكرات وملازم'], ['not', 'مذكرات وملازم'], ['kitapciklar', 'ملازم'], ['kitapcik', 'ملازم'],
    ['tekrar', 'مراجعة'], ['makaleler', 'مقالات'], ['makale', 'مقالات'], ['videolar', 'فيديو'],
    /* فرنسي */
    ['primaire 1', 'أولى ابتدائي'], ['primaire 2', 'تانية ابتدائي'], ['primaire 3', 'تالتة ابتدائي'],
    ['primaire 4', 'رابعة ابتدائي'], ['primaire 5', 'خامسة ابتدائي'], ['primaire 6', 'سادسة ابتدائي'],
    ['preparatoire 1', 'أولى إعدادي'], ['preparatoire 2', 'تانية إعدادي'], ['preparatoire 3', 'تالتة إعدادي'],
    ['secondaire 1', 'أولى ثانوي'], ['secondaire 2', 'تانية ثانوي'], ['secondaire 3', 'تالتة ثانوي'],
    ['trimestre 1', 'الترم الأول'], ['trimestre 2', 'الترم الثاني'],
    ['corriges', 'حل الكتب'], ['sujets', 'نماذج امتحانات'], ['examen', 'نماذج امتحانات'], ['examens', 'نماذج امتحانات'],
    ['fiches', 'مذكرات وملازم'], ['fiche', 'مذكرات وملازم'], ['livrets', 'ملازم'], ['livret', 'ملازم'],
    ['revisions', 'مراجعة'], ['articles', 'مقالات'], ['videos', 'فيديو'],
    /* ألماني */
    ['grundschule 1', 'أولى ابتدائي'], ['grundschule 2', 'تانية ابتدائي'], ['grundschule 3', 'تالتة ابتدائي'],
    ['grundschule 4', 'رابعة ابتدائي'], ['grundschule 5', 'خامسة ابتدائي'], ['grundschule 6', 'سادسة ابتدائي'],
    ['mittelstufe 1', 'أولى إعدادي'], ['mittelstufe 2', 'تانية إعدادي'], ['mittelstufe 3', 'تالتة إعدادي'],
    ['sekundarstufe 1', 'أولى ثانوي'], ['sekundarstufe 2', 'تانية ثانوي'], ['sekundarstufe 3', 'تالتة ثانوي'],
    ['1 halbjahr', 'الترم الأول'], ['2 halbjahr', 'الترم الثاني'],
    ['losungen', 'حل الكتب'], ['prufungen', 'نماذج امتحانات'], ['prufung', 'نماذج امتحانات'],
    ['notizen', 'مذكرات وملازم'], ['hefte', 'ملازم'], ['wiederholung', 'مراجعة'],
    ['artikel', 'مقالات'], ['videos', 'فيديو']
  ];

  function foldQ(q) {
    return String(q || '').toLowerCase()
      .replace(/[ıİ]/g, 'i').replace(/[şŞ]/g, 's').replace(/[ğĞ]/g, 'g')
      .replace(/[çÇ]/g, 'c').replace(/[öÖ]/g, 'o').replace(/[üÜ]/g, 'u')
      .replace(/[âàáä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[îï]/g, 'i')
      .replace(/[ô]/g, 'o').replace(/[ûùú]/g, 'u')
      .replace(/ß/g, 'ss').replace(/[ä]/g, 'a').replace(/[ö]/g, 'o').replace(/[ü]/g, 'u')
      .replace(/[^a-z0-9\u0600-\u06FF ]+/g, ' ')
      .replace(/\s+/g, ' ');
  }

  function expandQuery(q) {
    var s = ' ' + foldQ(q) + ' ';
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

  /* كل عقدة بتتخزن: النص العربي الأصلي + اللغة اللي اترجمت ليها + الناتج */
  function setNode(n, rec) {
    rec.lang = S.lang;
    rec.out = trIn(S.lang, rec.ar);
    if (rec.out !== n.nodeValue) { try { n.nodeValue = rec.out; } catch (e) { } }
  }

  function doTextNode(n) {
    var data = n.nodeValue;
    if (data == null) return;
    var rec = mem ? mem.get(n) : null;
    if (isRTL()) {
      if (rec && rec.ar !== data) { try { n.nodeValue = rec.ar; } catch (e) { } }
      return;
    }
    if (rec) {
      if (data === rec.ar) {
        if (rec.lang !== S.lang) setNode(n, rec);
        return;
      }
      if (data === rec.out) {              /* ده ناتج ترجمتنا — بس اللغة اتغيرت */
        if (rec.lang !== S.lang) setNode(n, rec);
        return;
      }
      rec.ar = data;                        /* نص جديد فعلاً */
      setNode(n, rec);
      return;
    }
    if (!/[\u0600-\u06FF\u0660-\u0669]/.test(data)) return;
    var out = trIn(S.lang, data);
    if (out === data) return;
    rec = { ar: data, lang: S.lang, out: out };
    if (mem) mem.set(n, rec);
    try { n.nodeValue = out; } catch (e) { }
  }

  function doAttrs(el) {
    if (!el.getAttribute) return;
    var store = attrMem ? attrMem.get(el) : null;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute(a);
      if (!v) continue;
      var saved = store && store[a];
      if (isRTL()) {
        if (saved && v !== saved.ar) el.setAttribute(a, saved.ar);
        continue;
      }
      if (saved) {
        if (v === saved.ar) {
          if (saved.lang !== S.lang) {
            saved.lang = S.lang;
            saved.out = trIn(S.lang, saved.ar);
            if (saved.out !== v) el.setAttribute(a, saved.out);
          }
          continue;
        }
        if (v === saved.out) {
          if (saved.lang !== S.lang) {
            saved.lang = S.lang;
            saved.out = trIn(S.lang, saved.ar);
            if (saved.out !== v) el.setAttribute(a, saved.out);
          }
          continue;
        }
        saved.ar = v;
        saved.lang = S.lang;
        saved.out = trIn(S.lang, v);
        if (saved.out !== v) el.setAttribute(a, saved.out);
        continue;
      }
      var out = trIn(S.lang, v);
      if (out === v) continue;
      if (!store) { store = {}; if (attrMem) attrMem.set(el, store); }
      store[a] = { ar: v, lang: S.lang, out: out };
      el.setAttribute(a, out);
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
    html.setAttribute('lang', S.lang);
    html.setAttribute('dir', isRTL() ? 'rtl' : 'ltr');
    html.classList.toggle('lang-ar', S.lang === 'ar');
    html.classList.toggle('lang-en', S.lang === 'en');
    html.classList.toggle('lang-tr', S.lang === 'tr');
    html.classList.toggle('lang-fr', S.lang === 'fr');
    html.classList.toggle('lang-de', S.lang === 'de');
  }

  /* ================= زرار اللغات ================= */
  function btnLabel() { return LANG_CODE[S.lang] || 'AR'; }
  function btnAria() { return LANG_ARIA[S.lang] || LANG_ARIA.ar; }

  var menuEl = null;

  function closeMenu() {
    if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl);
    menuEl = null;
    document.removeEventListener('click', onDocClick, true);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', placeMenu);
    window.removeEventListener('scroll', placeMenu, true);
  }

  /* القائمة بتفضل ملزوقة في زرار اللغة حتى لو الصفحة اتحركت */
  function placeMenu() {
    var b = document.getElementById('langBtn');
    if (!menuEl || !b) return;
    var r = b.getBoundingClientRect();
    var w = menuEl.offsetWidth || 170;
    var h = menuEl.offsetHeight || 200;
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 600;
    var top = r.bottom + 6;
    var left = isRTL() ? r.left : (r.right - w);
    left = Math.max(8, Math.min(left, vw - w - 8));
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 6);
    menuEl.style.top = top + 'px';
    menuEl.style.left = left + 'px';
  }

  function onDocClick(ev) {
    if (menuEl && menuEl.contains(ev.target)) return;
    var b = document.getElementById('langBtn');
    if (b && b.contains(ev.target)) return;
    closeMenu();
  }

  function onKey(ev) { if (ev.key === 'Escape' || ev.keyCode === 27) closeMenu(); }

  function openMenu() {
    var b = document.getElementById('langBtn');
    if (!b || menuEl) return;
    var m = document.createElement('div');
    m.className = 'lang-menu';
    m.id = 'langMenu';
    m.setAttribute('data-noi18n', '');
    m.setAttribute('role', 'menu');
    for (var i = 0; i < LANGS.length; i++) {
      var code = LANGS[i];
      var it = document.createElement('button');
      it.type = 'button';
      it.setAttribute('role', 'menuitem');
      it.setAttribute('data-noi18n', '');
      it.setAttribute('lang', code);
      it.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
      if (code === S.lang) it.setAttribute('aria-current', 'true');
      var nm = document.createElement('span');
      nm.textContent = LANG_NAME[code];
      it.appendChild(nm);
      var tick = document.createElement('span');
      tick.className = 'lang-tick';
      tick.textContent = code === S.lang ? '✓' : '';
      it.appendChild(tick);
      it.addEventListener('click', (function (c) {
        return function () { closeMenu(); setLang(c); };
      })(code));
      m.appendChild(it);
    }
    document.body.appendChild(m);
    menuEl = m;
    placeMenu();
    document.addEventListener('click', onDocClick, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', placeMenu);
    window.addEventListener('scroll', placeMenu, true);
  }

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
    b.setAttribute('aria-haspopup', 'menu');
    b.addEventListener('click', function () {
      if (menuEl) { closeMenu(); return; }
      openMenu();
    });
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

  var ASSIST_NOTE = {
    en: 'Assistant answers in Arabic',
    tr: 'Asistan Arapça yanıt verir',
    fr: 'L’assistant répond en arabe',
    de: 'Der Assistent antwortet auf Arabisch'
  };

  function assistantNote() {
    var head = document.querySelector('.assist-head');
    if (!head) return;
    var n = head.querySelector('.asst-lang-note');
    var txt = isRTL() ? '' : ASSIST_NOTE[S.lang];
    if (!txt) { if (n) n.remove(); return; }
    if (!n) {
      n = document.createElement('span');
      n.className = 'asst-lang-note';
      n.setAttribute('data-noi18n', '');
      var close = document.getElementById('assistClose');
      if (close && close.parentNode === head) head.insertBefore(n, close);
      else head.appendChild(n);
    }
    n.textContent = txt;
  }

  function setLang(lang) {
    S.lang = LANGS.indexOf(lang) === -1 ? 'ar' : lang;
    try { localStorage.setItem(LANG_KEY, S.lang); } catch (e) { }
    closeMenu();
    applyDir();
    /* صفحة المادة فيها وصف بلغة الواجهة بيتحسب وقت الرسم: نعيد رسمها لو مفتوحة */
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
      '.asst-lang-note{font-size:10px;font-weight:600;opacity:.85;margin-inline-start:auto;margin-inline-end:8px;text-align:end}',
      '.lang-menu{position:fixed;z-index:2147483000;min-width:170px;background:#fff;color:#12231b;border:1px solid rgba(18,35,27,.12);border-radius:14px;box-shadow:0 16px 38px -14px rgba(8,30,20,.5);padding:6px;display:flex;flex-direction:column;gap:2px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,Arial,sans-serif}',
      'html[data-theme="dark"] .lang-menu{background:#12261e;color:#eaf3ee;border-color:rgba(255,255,255,.14)}',
      '.lang-menu button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;background:none;border:0;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;line-height:1.3;color:inherit;text-align:start;cursor:pointer}',
      '.lang-menu button:hover,.lang-menu button:focus-visible{background:rgba(31,138,91,.12)}',
      '.lang-menu button[aria-current="true"]{background:rgba(31,138,91,.15);font-weight:700}',
      '.lang-menu .lang-tick{font-size:12px;opacity:.9}'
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
    langs: LANGS,
    setLang: setLang,
    tr: tr,
    titleFor: titleFor,
    titleEn: titleFor,
    dateFor: dateFor,
    dateEn: dateFor,
    q: expandQuery,
    refresh: function () { walk(document.body); assistantNote(); },
    get note() {
      if (S.lang === 'ar') return '';
      if (S.lang === 'tr') return 'Bu ders ve dosyaları Arapça yazılmıştır. Uygulama arayüzü, bölümler ve düğmeler Türkçedir.';
      if (S.lang === 'fr') return 'Cette leçon et ses fichiers sont en arabe. L’interface, les sections et les boutons de l’application sont en français.';
      if (S.lang === 'de') return 'Diese Lektion und ihre Dateien sind auf Arabisch. Oberfläche, Bereiche und Schaltflächen der App sind auf Deutsch.';
      return 'This lesson and its files are written in Arabic. The app interface, sections and buttons are in English.';
    },
    get noteEn() { return this.note; }
  };
})();

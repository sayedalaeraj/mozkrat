/* مذكرة التفوق — مولّد الصفحات الساكنة + sitemap + تركيب كود التحليلات
   يقرأ data.json ويولّد صفحات HTML حقيقية (بدون جافاسكريبت) في مجلد library/ */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE = 'https://app.akhbarona.dpdns.org';
const BLOG = 'https://akhbaronasayed.blogspot.com';
const CHANNEL = 'https://www.youtube.com/@mathematicsexplanation';
const GA_ID = 'G-Q02GCBL9S9';
const BRAND = 'مذكرة التفوق';
const AUTHOR = 'السيد الأعرج';
const OUTDIR = 'library';
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- أدوات ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function fmtDate(d) {
  if (!d) return '';
  const p = String(d).split('-');
  const m = parseInt(p[1], 10);
  if (!m || m < 1 || m > 12) return d;
  return parseInt(p[2], 10) + ' ' + AR_MONTHS[m - 1] + ' ' + p[0];
}
const TR = { 'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'y', 'ة': 'a', 'ء': '', 'ئ': 'e', 'ؤ': 'o', 'ً': '', 'ٌ': '', 'ٍ': '', 'َ': 'a', 'ُ': 'o', 'ِ': 'e', 'ّ': '', 'ْ': '', '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
function translit(s) {
  let out = '';
  for (const ch of String(s || '')) {
    if (TR[ch] !== undefined) out += TR[ch];
    else if (/[A-Za-z0-9]/.test(ch)) out += ch.toLowerCase();
    else out += '-';
  }
  return out.replace(/-+/g, '-').replace(/^-|-$/g, '');
}
const shortHash = (s) => crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 6);
function slugFor(title, key) {
  const t = translit(title).slice(0, 48).replace(/-$/, '');
  return (t || 'page') + '-' + shortHash(key);
}

/* ---------- الصفوف والأقسام ---------- */
const GRADES = [
  ['أولى ابتدائي', 'ebtedayi-1'], ['تانية ابتدائي', 'ebtedayi-2'], ['تالتة ابتدائي', 'ebtedayi-3'],
  ['رابعة ابتدائي', 'ebtedayi-4'], ['خامسة ابتدائي', 'ebtedayi-5'], ['سادسة ابتدائي', 'ebtedayi-6'],
  ['أولى إعدادي', 'edadi-1'], ['تانية إعدادي', 'edadi-2'], ['تالتة إعدادي', 'edadi-3'],
  ['أولى ثانوي', 'thanawi-1'], ['تانية ثانوي', 'thanawi-2'], ['تالتة ثانوي', 'thanawi-3'],
  ['', 'other'],
];
const GRADE_SLUG = new Map(GRADES);

/* ---------- صفحات المدونة المقابلة لكل صف ---------- */
/* لينكات داخلية لصفحات المذكرات والمنهج وحل الكتاب على موقع أخبارنا — إشارات خارجية للدومين */
const BLOG_SITE = 'https://www.akhbarona.dpdns.org';
const NOTES_INDEX = ['مذكرات المراجعة — كل الصفوف', '/p/blog-page_546.html', 'سلسلة مذكرة التفوق للتحميل'];
const BLOG_PAGES = {
  'ebtedayi-1': [NOTES_INDEX],
  'ebtedayi-2': [NOTES_INDEX],
  'ebtedayi-3': [NOTES_INDEX],
  'ebtedayi-4': [
    ['المذكرات — مراجعة ليلة الامتحان', '/p/2027_01565256972.html', 'رياضيات رابعة ابتدائي — الترم الأول 2027'],
    ['المنهج — رياضيات رابعة ابتدائي', '/p/2027_0426403319.html', 'الوحدات والقواعد وطريقة المذاكرة'],
  ],
  'ebtedayi-5': [
    ['المنهج — رياضيات خامسة ابتدائي', '/p/2027_0759544567.html', 'الوحدات والقواعد وطريقة المذاكرة'],
    NOTES_INDEX,
  ],
  'ebtedayi-6': [
    ['المذكرات — مراجعة ليلة الامتحان', '/p/2027_0545074223.html', 'رياضيات سادسة ابتدائي — الترم الأول 2027'],
    ['المنهج — رياضيات سادس ابتدائي', '/p/2027.html', 'الوحدات والقواعد وطريقة المذاكرة'],
  ],
  'edadi-1': [
    ['المذكرات — مذكرة مراجعة ليلة الامتحان', '/p/2027_01515130947.html', 'مذكرة ١٤١ صفحة — شرح وأسئلة ونماذج بالحل'],
    ['المنهج — رياضيات أولى إعدادي', '/p/2027_0279944069.html', 'الوحدات والدروس وطريقة المذاكرة'],
    ['حل الكتاب — حل تدريبات الرياضيات', '/p/blog-page_07.html', 'حل تدريبات كتاب المدرسة درسًا بدرس'],
    ['حل كتاب الأداءات والتقييمات كامل', '/p/blog-page_154.html', 'صفحات الكتاب وحلّها بالخطوات'],
  ],
  'edadi-2': [
    ['المنهج — رياضيات تانية إعدادي', '/p/2027_01562987693.html', 'الوحدات والدروس وطريقة المذاكرة'],
    ['حل الكتاب — حل تدريبات الرياضيات', '/p/blog-page_479.html', 'حل تدريبات كتاب المدرسة درسًا بدرس'],
    ['الأداءات والتقييمات — تانية إعدادي', '/p/blog-page_20.html', 'الكتاب والتقييمات كاملة'],
    NOTES_INDEX,
  ],
  'edadi-3': [
    ['المنهج — رياضيات تالتة إعدادي', '/p/2027_01146400320.html', 'الوحدات والدروس وطريقة المذاكرة'],
    ['حل الكتاب — حل تدريبات الرياضيات', '/p/blog-page_147.html', 'حل تدريبات كتاب المدرسة درسًا بدرس'],
    ['الأداءات والتقييمات — تالتة إعدادي', '/p/blog-page_775.html', 'الكتاب والتقييمات كاملة'],
    NOTES_INDEX,
  ],
  'thanawi-1': [
    ['المنهج — رياضيات أولى ثانوي', '/p/2027_01473143743.html', 'الوحدات والقواعد وطريقة المذاكرة'],
    ['التقييمات الوزارية — أولى ثانوي', '/p/20262027.html', 'كل الأسابيع من الأول للثاني عشر'],
    NOTES_INDEX,
  ],
  'thanawi-2': [
    ['التقييمات الوزارية — تانية ثانوي', '/p/20262027_0889742266.html', 'بحتة وتطبيقات وعامة — كل الأسابيع'],
    NOTES_INDEX,
  ],
  'thanawi-3': [
    ['التقييمات الوزارية بالحل — المرحلة الثانوية', '/p/blog-page_462.html', 'الترم الأول — كل الأسابيع'],
    NOTES_INDEX,
  ],
  'other': [
    ['فهرس المذكرات — كل الصفوف في مكان واحد', '/2026/12/blog-post_26.html', 'كل مذكرة ومراجعة ونموذج على الموقع'],
    ['منصة مذكرة التفوق — الرياضيات', '/p/blog-page_761.html', 'حلول التدريبات والتقييمات ومذكرات المراجعة'],
  ],
};
const blogLinksHtml = (gs) => {
  const links = BLOG_PAGES[gs] || [];
  const posts = pickPosts({ gs, n: 2 });
  if (!links.length && !posts.length) return '';
  const postLi = postsListHtml(posts);
  const pageLi = links.map(([text, path, meta]) => `<li><a href="${BLOG_SITE}${path}" rel="noopener">${esc(text)}</a><span class="meta">${esc(meta)}</span></li>`).join('');
  return `<section class="card">
  <h2>صفحات كاملة على موقع أخبارنا</h2>
  <ul class="list">${postLi}${pageLi}</ul>
</section>`;
};

const GRADE_LABEL = new Map(GRADES.map(([g, s]) => [s, g || 'منشورات عامة']));
const KINDS = [
  ['كتب الوزارة', 'kotob-wazara'], ['مذكرات وملازم', 'mozakrat'], ['ملازم', 'malazem'],
  ['نماذج امتحانات', 'namazeg'], ['تقييمات وزارية', 'taqyimat'], ['حل الكتب', 'hal-kotob'],
  ['مقالات تعليمية', 'maqalat'],
];
const KIND_SLUG = new Map(KINDS);
const KIND_LABEL = new Map(KINDS.map(([k, s]) => [s, k]));

/* ---------- قراءة البيانات ---------- */
const data = JSON.parse(fs.readFileSync('data.json', 'utf8'));
const items = Array.isArray(data.items) ? data.items : [];

/* ---------- مقالات المدونة (لينكات عميقة حقيقية لكل صفحة) ---------- */
const POST_RE = /\/(\d{4})\/(\d{2})\//;
const postArticles = (Array.isArray(data.articles) ? data.articles : []).filter((a) => a && a.t && a.u && POST_RE.test(a.u));
const AR_NORM = (s) => String(s || '').toLowerCase()
  .replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ء')
  .replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const wordsOf = (s) => new Set(AR_NORM(s).split(' ').filter((w) => w.length > 2));
const simScore = (a, hint, term) => {
  const hw = wordsOf(hint);
  const aw = wordsOf(a.t);
  let sc = 0;
  for (const w of hw) if (aw.has(w)) sc += 2;
  if (term && a.term && a.term === term) sc += 1;
  return sc;
};
const slugOfGrade = (g) => GRADE_SLUG.get(g) || 'other';
const slugOfKind = (k) => KIND_SLUG.get(k) || 'maqalat';
function pickPosts({ gs, ks, hint, term, n = 2 } = {}) {
  const cmp = (a, b) => (b.sim - a.sim) || String(b.a.d || '').localeCompare(String(a.a.d || ''));
  let picked = postArticles
    .filter((a) => (!gs || slugOfGrade(a.g) === gs) && (!ks || slugOfKind(a.k) === ks))
    .map((a) => ({ a, sim: hint || term ? simScore(a, hint, term) : 0 }))
    .sort(cmp)
    .slice(0, n);
  if (picked.length < n) {
    const extra = postArticles
      .filter((a) => (!gs || slugOfGrade(a.g) === gs) && !picked.some((p) => p.a === a))
      .map((a) => ({ a, sim: hint || term ? simScore(a, hint, term) : 0 }))
      .sort(cmp);
    picked = picked.concat(extra.slice(0, n - picked.length));
  }
  if (picked.length < n) {
    const extra = postArticles
      .filter((a) => !picked.some((p) => p.a === a))
      .map((a) => ({ a, sim: hint || term ? simScore(a, hint, term) : 0 }))
      .sort(cmp);
    picked = picked.concat(extra.slice(0, n - picked.length));
  }
  return picked.map((p) => p.a);
}
const isPostUrl = (u) => POST_RE.test(String(u || ''));
const NOTES_HREF = `${BLOG_SITE}${NOTES_INDEX[1]}`;
const postsListHtml = (list) => list.map((a) => `<li><a href="${esc(a.u)}" rel="noopener">${esc(a.t)}</a><span class="meta">${a.d ? fmtDate(a.d) : ''} · مقال على موقع أخبارنا</span></li>`).join('');
const blogPostSection = (list, heading, lead) => (list.length ? `<section class="card">
  <h2>${esc(heading)}</h2>
  <p>${esc(lead)}</p>
  <ul class="list">${postsListHtml(list)}</ul>
  <p><a href="${NOTES_HREF}" rel="noopener">كل المذكرات — قسم المذكرات على موقع أخبارنا</a></p>
</section>` : '');
function itemBlogBlock(g, gs, ks) {
  const lead = 'الصفحة الكاملة للمذكرة — بالصور والشرح والملفات — على موقع أخبارنا:';
  if (isPostUrl(g.p)) {
    return `<section class="card"><h2>الشرح والصور</h2><p>${lead}</p><p><a class="dl" href="${esc(g.p)}" rel="noopener">${esc(g.t)} — الصفحة الكاملة</a></p></section>`;
  }
  const posts = pickPosts({ gs, ks, hint: g.t, term: g.term, n: 2 });
  const extra = g.p ? `<p><a href="${esc(g.p)}" rel="noopener">صفحة المذكرة الكاملة على الموقع</a></p>` : '';
  if (!posts.length) {
    return `<section class="card"><h2>الشرح والصور</h2><p>${lead}</p><p><a class="dl" href="${esc(g.p || NOTES_HREF)}" rel="noopener">${esc(g.t)} — الصفحة الكاملة</a></p><p><a href="${NOTES_HREF}" rel="noopener">قسم المذكرات على موقع أخبارنا</a></p></section>`;
  }
  return `<section class="card"><h2>الشرح والصور</h2><p>${lead}</p><ul class="list">${postsListHtml(posts)}</ul>${extra}</section>`;
}

const groups = new Map();
for (const it of items) {
  const key = it.p || ('t:' + it.t);
  let g = groups.get(key);
  if (!g) {
    g = { key, t: it.t || '', p: it.p || '', g: it.g || '', k: it.k || '', term: it.term || '', d: it.d || '', img: it.img || '', files: [], slug: '' };
    groups.set(key, g);
  }
  if (!g.g && it.g) g.g = it.g;
  if (!g.k && it.k) g.k = it.k;
  if (!g.term && it.term) g.term = it.term;
  if (!g.d && it.d) g.d = it.d;
  if (it.fid) g.files.push({ kind: 'drive', id: it.fid, lab: it.lab || 'ملف PDF', pages: it.pages || 0 });
  else if (it.url) g.files.push({ kind: 'url', url: it.url, lab: it.lab || 'ملف PDF', pages: it.pages || 0 });
}
const all = [...groups.values()].filter((g) => g.t);
for (const g of all) g.slug = slugFor(g.t, g.key);
all.sort((a, b) => (b.d || '').localeCompare(a.d || ''));
const byGrade = new Map();
const byKind = new Map();
for (const g of all) {
  const gs = GRADE_SLUG.get(g.g) || 'other';
  const ks = KIND_SLUG.get(g.k) || 'maqalat';
  if (!byGrade.has(gs)) byGrade.set(gs, []);
  byGrade.get(gs).push(g);
  if (!byKind.has(ks)) byKind.set(ks, []);
  byKind.get(ks).push(g);
}
const combos = new Map();
for (const g of all) {
  const gs = GRADE_SLUG.get(g.g) || 'other';
  const ks = KIND_SLUG.get(g.k) || 'maqalat';
  const k = gs + '__' + ks;
  if (!combos.has(k)) combos.set(k, { gs, ks, list: [] });
  combos.get(k).list.push(g);
}
const comboPages = [...combos.entries()].filter(([, c]) => c.list.length >= 4);

/* ---------- قوالب ---------- */
const GA = `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());gtag('config','${GA_ID}');
</script>`;

const CSS = `.ad-slot{display:flex;justify-content:center;margin:18px 0;min-height:50px;max-height:100px;overflow:hidden}
.ad-slot[hidden]{display:none!important}
.ad-slot iframe{max-width:100%;border:0}
:root{--g:#0b3d2e;--g2:#166b4a;--gold:#e0bb46;--ink:#12261e;--muted:#5d7168;--line:#e2eae3;--bg:#f5f8f4}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,"Segoe UI",Tahoma,Arial,sans-serif;line-height:1.85}
a{color:#0d6b46}
header.top{background:linear-gradient(140deg,var(--g),var(--g2));color:#fff;padding:16px}
header.top .wrap{max-width:860px;margin:0 auto;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
header.top a{color:#fff;text-decoration:none;font-weight:700}
header.top .brand{font-size:17px}
header.top .app{background:var(--gold);color:#33260a;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:800}
nav.crumbs{max-width:860px;margin:12px auto 0;padding:0 16px;font-size:12px;color:var(--muted)}
nav.crumbs a{color:var(--muted)}
main{max-width:860px;margin:0 auto;padding:10px 16px 40px}
h1{font-size:22px;line-height:1.5;margin:14px 0 8px;color:var(--g)}
h2{font-size:16px;margin:22px 0 8px;color:var(--g)}
p,li{font-size:13.8px}
.lead{color:#2c4438}
section.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 14px}
ul.list{list-style:none;padding:0;margin:0}
ul.list li{border-top:1px solid var(--line);padding:9px 0}
ul.list li:first-child{border-top:0}
ul.list .meta{display:block;color:var(--muted);font-size:11.5px;margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 0;padding:0;list-style:none}
.chips a{display:inline-block;background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:12.5px;text-decoration:none}
.files{list-style:none;padding:0;margin:6px 0 0}
.files li{margin:0 0 6px}
.dl{display:inline-block;background:var(--g);color:#fff;text-decoration:none;border-radius:10px;padding:8px 14px;font-size:12.5px;font-weight:700}
.foot{max-width:860px;margin:0 auto;padding:18px 16px 40px;color:var(--muted);font-size:12px;text-align:center;border-top:1px solid var(--line)}`;



function shell({ title, desc, canonical, ld, crumbs, body, extraHead = '' }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="${AUTHOR}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}/og-image.jpg">
<meta name="theme-color" content="#0B3D2E">
<link rel="icon" href="${SITE}/icon-192.png" sizes="192x192">
${GA}
<script type="application/ld+json">${JSON.stringify(ld)}</script>${extraHead}
<style>${CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="${SITE}/">${BRAND} — رياضيات ${AUTHOR}</a>
  <a class="app" href="${SITE}/">افتح التطبيق</a>
</div></header>
<nav class="crumbs">${crumbs}</nav>
<main>
${body}
<div class="ad-slot" data-ad="page-bottom" data-size="small"></div>
</main>
<footer class="foot">
  <p><a href="${SITE}/library/">المكتبة الكاملة</a> · <a href="${SITE}/">التطبيق</a> · <a href="${BLOG}/">موقع أخبارنا</a> · <a href="${CHANNEL}">يوتيوب</a> · <a href="${SITE}/privacy.html">سياسة الخصوصية</a></p>
  <p>${BRAND} — ملازم ومذكرات الرياضيات ونماذج الامتحانات وحلولها مع ${AUTHOR}.</p>
</footer>
<script src="${SITE}/ads.js" defer></script>
</body>
</html>`;
}

const crumbLd = (pairs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: pairs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })),
});
const crumbHtml = (pairs) => pairs.map(([name, url], i) => (i === pairs.length - 1 ? esc(name) : `<a href="${url}">${esc(name)}</a>`)).join(' › ');

function fileList(g) {
  if (!g.files.length) return '';
  const li = g.files.map((f) => {
    const href = f.kind === 'drive' ? `https://drive.google.com/file/d/${f.id}/view` : f.url;
    const pgs = f.pages ? ` — ${f.pages} صفحة` : '';
    return `<li><a class="dl" href="${esc(href)}" rel="noopener">تحميل ${esc(f.lab)}${pgs}</a></li>`;
  }).join('\n');
  return `<h2>الملفات (PDF)</h2>\n<ul class="files">\n${li}\n</ul>`;
}

const itemUrl = (g) => `${SITE}/library/i/${g.slug}.html`;
const gradeUrl = (gs) => `${SITE}/library/g/${gs}.html`;
const kindUrl = (ks) => `${SITE}/library/k/${ks}.html`;
const comboUrl = (gs, ks) => `${SITE}/library/s/${gs}-${ks}.html`;

const written = new Set();
function write(rel, html) {
  const p = path.join(OUTDIR, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html, 'utf8');
  written.add(p);
  return p;
}

/* ---------- صفحات العناصر ---------- */
for (const g of all) {
  const gs = GRADE_SLUG.get(g.g) || 'other';
  const ks = KIND_SLUG.get(g.k) || 'maqalat';
  const gLabel = GRADE_LABEL.get(gs);
  const kLabel = KIND_LABEL.get(ks);
  const desc = `${g.t} — ${kLabel} رياضيات ${gLabel}${g.term ? ' ' + g.term : ''}${g.files.length ? '، ملف PDF للتحميل' : ''} من ${BRAND} مع ${AUTHOR}.`;
  const related = all.filter((x) => x !== g && (GRADE_SLUG.get(x.g) || 'other') === gs && (KIND_SLUG.get(x.k) || 'maqalat') === ks).slice(0, 8);
  const relatedOther = all.filter((x) => x !== g && (GRADE_SLUG.get(x.g) || 'other') === gs && !related.includes(x)).slice(0, 6);
  const body = `
<h1>${esc(g.t)}</h1>
<p class="lead">${esc(g.t)} ضمن قسم <strong>${esc(kLabel)}</strong> لمادة الرياضيات — <strong>${esc(gLabel)}</strong>${g.term ? ' — ' + esc(g.term) : ''}.${g.d ? ' نُشر في ' + fmtDate(g.d) + '.' : ''}${g.files.length ? ` الصفحة دي فيها ${g.files.length} ملف PDF للتحميل مباشرة.` : ''}</p>
<section class="card">
  <h2>بيانات المادة</h2>
  <ul class="list">
    <li>الصف: <a href="${gradeUrl(gs)}">${esc(gLabel)}</a><span class="meta">كل مواد ${esc(gLabel)}</span></li>
    <li>القسم: <a href="${kindUrl(ks)}">${esc(kLabel)}</a><span class="meta">كل ${esc(kLabel)}</span></li>
    ${g.term ? `<li>الترم: ${esc(g.term)}</li>` : ''}
    ${g.d ? `<li>تاريخ النشر: ${fmtDate(g.d)}</li>` : ''}
  </ul>
</section>
${fileList(g)}
${itemBlogBlock(g, gs, ks)}
${related.length ? `<section class="card"><h2>مواد تانية في نفس القسم</h2><ul class="list">${related.map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${esc(KIND_LABEL.get(KIND_SLUG.get(x.k) || 'maqalat'))}${x.d ? ' · ' + fmtDate(x.d) : ''}</span></li>`).join('')}</ul></section>` : ''}
${relatedOther.length ? `<section class="card"><h2>مواد تانية لنفس الصف</h2><ul class="list">${relatedOther.map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${esc(KIND_LABEL.get(KIND_SLUG.get(x.k) || 'maqalat'))}</span></li>`).join('')}</ul></section>` : ''}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        name: g.t,
        description: desc,
        url: itemUrl(g),
        inLanguage: 'ar',
        learningResourceType: kLabel,
        educationalLevel: gLabel,
        educationalUse: 'study',
        about: { '@type': 'Thing', name: 'رياضيات' },
        ...(g.d ? { datePublished: g.d } : {}),
        isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' },
        author: { '@type': 'Person', name: AUTHOR, url: BLOG + '/' },
        publisher: { '@type': 'EducationalOrganization', name: BRAND, url: SITE + '/' },
        ...(g.files.length ? { associatedMedia: g.files.filter((f) => f.kind === 'drive').map((f) => ({ '@type': 'DigitalDocument', name: f.lab, encodingFormat: 'application/pdf', url: `https://drive.google.com/file/d/${f.id}/view` })) } : {}),
      },
      crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [gLabel, gradeUrl(gs)], [kLabel, kindUrl(ks)], [g.t, itemUrl(g)]]),
    ],
  };
  write(`i/${g.slug}.html`, shell({
    title: `${g.t} | ${BRAND}`,
    desc: desc.slice(0, 300),
    canonical: itemUrl(g),
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [gLabel, gradeUrl(gs)], [kLabel, kindUrl(ks)], [g.t, itemUrl(g)]]),
    body,
  }));
}

/* ---------- صفحات الصفوف ---------- */
for (const [gs, label] of GRADE_LABEL) {
  const list = byGrade.get(gs) || [];
  if (!list.length) continue;
  const title = `رياضيات ${label} — ملازم ونماذج امتحانات وتقييمات وحلول`;
  const desc = `كل مذكرات وملازم الرياضيات لـ${label}: ${[...new Set(list.map((x) => KIND_LABEL.get(KIND_SLUG.get(x.k) || 'maqalat')))].join('، ')} — ${list.length} مادة مجانية من ${BRAND} مع ${AUTHOR}.`;
  const kindsHere = KINDS.filter(([, ks]) => (byGrade.get(gs) || []).some((x) => (KIND_SLUG.get(x.k) || 'maqalat') === ks));
  const body = `
<h1>${esc(title)}</h1>
<p class="lead">كل مواد الرياضيات لـ<strong>${esc(label)}</strong> في مكان واحد: ${esc(desc.replace(/^.*?:\s*/, ''))}</p>
<section class="card">
  <h2>الأقسام</h2>
  <ul class="chips">${kindsHere.map(([k, ks]) => `<li><a href="${comboUrl(gs, ks)}">${esc(k)} (${(byGrade.get(gs) || []).filter((x) => (KIND_SLUG.get(x.k) || 'maqalat') === ks).length})</a></li>`).join('')}</ul>
</section>
${blogLinksHtml(gs)}
${kindsHere.map(([k, ks]) => {
    const sub = (byGrade.get(gs) || []).filter((x) => (KIND_SLUG.get(x.k) || 'maqalat') === ks);
    return `<section class="card"><h2>${esc(k)} — ${esc(label)} (${sub.length})</h2><ul class="list">${sub.slice(0, 40).map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${x.term ? esc(x.term) + ' · ' : ''}${x.d ? fmtDate(x.d) : ''}${x.files.length ? ' · PDF' : ''}</span></li>`).join('')}</ul></section>`;
  }).join('\n')}
<section class="card">
  <h2>صفوف تانية</h2>
  <ul class="chips">${GRADES.filter(([g, s]) => g && s !== gs && (byGrade.get(s) || []).length).map(([g, s]) => `<li><a href="${gradeUrl(s)}">${esc(g)}</a></li>`).join('')}</ul>
</section>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title,
        description: desc,
        url: gradeUrl(gs),
        inLanguage: 'ar',
        isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: list.length,
          itemListElement: list.slice(0, 50).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.t, url: itemUrl(x) })),
        },
      },
      crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [label, gradeUrl(gs)]]),
    ],
  };
  write(`g/${gs}.html`, shell({
    title: `${title} | ${BRAND}`,
    desc: desc.slice(0, 300),
    canonical: gradeUrl(gs),
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [label, gradeUrl(gs)]]),
    body,
  }));
}

/* ---------- صفحات الأقسام ---------- */
for (const [ks, label] of KIND_LABEL) {
  const list = byKind.get(ks) || [];
  if (!list.length) continue;
  const title = `${label} رياضيات — كل الصفوف`;
  const gradesHere = GRADES.filter(([, s]) => (byKind.get(ks) || []).some((x) => (GRADE_SLUG.get(x.g) || 'other') === s));
  const desc = `كل ${label} لمادة الرياضيات لكل الصفوف: ${list.length} مادة مجانية — تحميل PDF وشرح — من ${BRAND} مع ${AUTHOR}.`;
  const body = `
<h1>${esc(title)}</h1>
<p class="lead">${esc(desc)}</p>
<section class="card">
  <h2>اختار الصف</h2>
  <ul class="chips">${gradesHere.map(([g, s]) => `<li><a href="${comboUrl(s, ks)}">${esc(g)} (${(byKind.get(ks) || []).filter((x) => (GRADE_SLUG.get(x.g) || 'other') === s).length})</a></li>`).join('')}</ul>
</section>
${blogPostSection(pickPosts({ ks, n: 2 }), 'مقالات المدونة — ' + label, 'الصفحة الكاملة لكل مذكرة — بالصور والشرح والملفات — على موقع أخبارنا:')}
${gradesHere.map(([g, s]) => {
    const sub = (byKind.get(ks) || []).filter((x) => (GRADE_SLUG.get(x.g) || 'other') === s);
    return `<section class="card"><h2>${esc(label)} — ${esc(g)} (${sub.length})</h2><ul class="list">${sub.slice(0, 40).map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${x.term ? esc(x.term) + ' · ' : ''}${x.d ? fmtDate(x.d) : ''}${x.files.length ? ' · PDF' : ''}</span></li>`).join('')}</ul></section>`;
  }).join('\n')}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title,
        description: desc,
        url: kindUrl(ks),
        inLanguage: 'ar',
        isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' },
        mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 50).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.t, url: itemUrl(x) })) },
      },
      crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [label, kindUrl(ks)]]),
    ],
  };
  write(`k/${ks}.html`, shell({
    title: `${title} | ${BRAND}`,
    desc: desc.slice(0, 300),
    canonical: kindUrl(ks),
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [label, kindUrl(ks)]]),
    body,
  }));
}

/* ---------- صفحات الصف + القسم ---------- */
for (const [, c] of comboPages) {
  const gLabel = GRADE_LABEL.get(c.gs);
  const kLabel = KIND_LABEL.get(c.ks);
  const title = `${kLabel} رياضيات ${gLabel}`;
  const desc = `${c.list.length} ${kLabel} لمادة الرياضيات — ${gLabel} — تحميل PDF وشرح كامل من ${BRAND} مع ${AUTHOR}.`;
  const body = `
<h1>${esc(title)}</h1>
<p class="lead">${esc(desc)}</p>
${blogPostSection(pickPosts({ gs: c.gs, ks: c.ks, n: 2 }), 'مقالات المدونة — ' + kLabel + ' ' + gLabel, 'الصفحة الكاملة لكل مذكرة — بالصور والشرح والملفات — على موقع أخبارنا:')}
<ul class="list">${c.list.map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${x.term ? esc(x.term) + ' · ' : ''}${x.d ? fmtDate(x.d) : ''}${x.files.length ? ' · PDF' : ''}</span></li>`).join('')}</ul>
<section class="card">
  <h2>روابط سريعة</h2>
  <ul class="chips"><li><a href="${gradeUrl(c.gs)}">كل مواد ${esc(gLabel)}</a></li><li><a href="${kindUrl(c.ks)}">كل ${esc(kLabel)}</a></li><li><a href="${SITE}/library/">المكتبة الكاملة</a></li></ul>
</section>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: title,
        description: desc,
        url: comboUrl(c.gs, c.ks),
        inLanguage: 'ar',
        isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' },
        mainEntity: { '@type': 'ItemList', numberOfItems: c.list.length, itemListElement: c.list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.t, url: itemUrl(x) })) },
      },
      crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [gLabel, gradeUrl(c.gs)], [kLabel, comboUrl(c.gs, c.ks)]]),
    ],
  };
  write(`s/${c.gs}-${c.ks}.html`, shell({
    title: `${title} | ${BRAND}`,
    desc: desc.slice(0, 300),
    canonical: comboUrl(c.gs, c.ks),
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], [gLabel, gradeUrl(c.gs)], [kLabel, comboUrl(c.gs, c.ks)]]),
    body,
  }));
}

/* ---------- فيديوهات ---------- */
const videos = Array.isArray(data.videos) ? data.videos : [];
if (videos.length) {
  const body = `
<h1>فيديوهات شرح الرياضيات — ${esc(AUTHOR)}</h1>
<p class="lead">${videos.length} فيديو شرح لمادة الرياضيات على قناة يوتيوب: ${videos.slice(0, 6).map((v) => esc(v.t || v.title || '')).filter(Boolean).join('، ')}.</p>
<ul class="list">${videos.map((v) => {
    const t = v.t || v.title || '';
    const u = v.id ? 'https://www.youtube.com/watch?v=' + v.id : (v.u || v.url || CHANNEL);
    return `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a><span class="meta">${v.d ? fmtDate(v.d) : ''} · يوتيوب</span></li>`;
  }).join('')}</ul>
<section class="card"><h2>تابع القناة</h2><p><a class="dl" href="${CHANNEL}">قناة يوتيوب — ${esc(AUTHOR)}</a></p></section>
${blogPostSection(pickPosts({ n: 2 }), 'مقالات المدونة', 'الصفحة الكاملة لكل مذكرة — بالصور والشرح والملفات — على موقع أخبارنا:')}`;
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: 'فيديوهات شرح الرياضيات', url: SITE + '/library/videos.html', inLanguage: 'ar', mainEntity: { '@type': 'ItemList', numberOfItems: videos.length, itemListElement: videos.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.t || v.title || '' })) } }, crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], ['فيديوهات', SITE + '/library/videos.html']])] };
  write('videos.html', shell({
    title: `فيديوهات شرح الرياضيات — ${AUTHOR} | ${BRAND}`,
    desc: `فيديوهات شرح مادة الرياضيات للأستاذ ${AUTHOR} — ${videos.length} فيديو على يوتيوب.`,
    canonical: SITE + '/library/videos.html',
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/'], ['فيديوهات', SITE + '/library/videos.html']]),
    body,
  }));
}

/* ---------- صفحة المكتبة ---------- */
{
  const title = `المكتبة — كل ملازم ومذكرات ونماذج الرياضيات | ${BRAND}`;
  const desc = `فهرس كامل لـ${all.length} مادة رياضيات: ملازم، مذكرات، نماذج امتحانات الوزارة وحلولها، تقييمات أسبوعية وحل الكتب — من أولى ابتدائي لتالتة ثانوي — مع ${AUTHOR}.`;
  const body = `
<h1>مكتبة ${esc(BRAND)} — كل مواد الرياضيات</h1>
<p class="lead">${esc(desc)} الصفحة دي فهرس ثابت يفتح من أي متصفح ومن جوجل مباشرة، وكل مادة ليها صفحة خاصة فيها الملفات وروابط التحميل.</p>
<section class="card">
  <h2>الصفوف (${[...byGrade.values()].filter((l) => l.length).length})</h2>
  <ul class="chips">${GRADES.filter(([, s]) => (byGrade.get(s) || []).length).map(([g, s]) => `<li><a href="${gradeUrl(s)}">${esc(g || 'منشورات عامة')} (${byGrade.get(s).length})</a></li>`).join('')}</ul>
</section>
<section class="card">
  <h2>الأقسام (${[...byKind.values()].filter((l) => l.length).length})</h2>
  <ul class="chips">${KINDS.filter(([, ks]) => (byKind.get(ks) || []).length).map(([k, ks]) => `<li><a href="${kindUrl(ks)}">${esc(k)} (${byKind.get(ks).length})</a></li>`).join('')}</ul>
</section>
<section class="card">
  <h2>أحدث المواد (${Math.min(40, all.length)})</h2>
  <ul class="list">${all.slice(0, 40).map((x) => `<li><a href="${itemUrl(x)}">${esc(x.t)}</a><span class="meta">${esc(GRADE_LABEL.get(GRADE_SLUG.get(x.g) || 'other'))} · ${esc(KIND_LABEL.get(KIND_SLUG.get(x.k) || 'maqalat'))}${x.d ? ' · ' + fmtDate(x.d) : ''}${x.files.length ? ' · PDF' : ''}</span></li>`).join('')}</ul>
</section>
${blogPostSection(pickPosts({ n: 3 }), 'أحدث المقالات على موقع أخبارنا', 'الصفحة الكاملة لكل مذكرة — بالصور والشرح والملفات — على موقع أخبارنا:')}
<section class="card">
  <h2>روابط</h2>
  <ul class="chips"><li><a href="${SITE}/">التطبيق</a></li>${videos.length ? `<li><a href="${SITE}/library/videos.html">فيديوهات الشرح</a></li>` : ''}<li><a href="${BLOG}/">موقع أخبارنا</a></li><li><a href="${CHANNEL}">يوتيوب</a></li></ul>
</section>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', name: title, description: desc, url: SITE + '/library/', inLanguage: 'ar', isPartOf: { '@type': 'WebSite', name: BRAND, url: SITE + '/' }, mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: all.slice(0, 50).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.t, url: itemUrl(x) })) } },
      crumbLd([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/']]),
    ],
  };
  write('index.html', shell({
    title,
    desc: desc.slice(0, 300),
    canonical: SITE + '/library/',
    ld,
    crumbs: crumbHtml([['الرئيسية', SITE + '/'], ['المكتبة', SITE + '/library/']]),
    body,
  }));
}

/* ---------- تنظيف الملفات القديمة ---------- */
let removed = 0;
(function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.html') && !written.has(p)) { fs.unlinkSync(p); removed++; }
  }
})(OUTDIR);

/* ---------- sitemap ---------- */
const urls = [];
const push = (loc, pri, freq, lastmod) => urls.push({ loc, pri, freq, lastmod: lastmod || TODAY });
push(SITE + '/', '1.0', 'daily');
push(SITE + '/library/', '0.9', 'daily');
if (videos.length) push(SITE + '/library/videos.html', '0.6', 'weekly');
for (const [gs] of GRADE_LABEL) if ((byGrade.get(gs) || []).length) push(gradeUrl(gs), '0.8', 'weekly');
for (const [ks] of KIND_LABEL) if ((byKind.get(ks) || []).length) push(kindUrl(ks), '0.7', 'weekly');
for (const [, c] of comboPages) push(comboUrl(c.gs, c.ks), '0.7', 'weekly');
for (const g of all) push(itemUrl(g), '0.6', 'monthly', g.d || TODAY);
push(SITE + '/en.html', '0.8', 'monthly');
push(SITE + '/tr.html', '0.8', 'monthly');
push(SITE + '/fr.html', '0.8', 'monthly');
push(SITE + '/de.html', '0.8', 'monthly');
push(SITE + '/privacy.html', '0.3', 'yearly');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync('sitemap.xml', sitemap, 'utf8');

/* ---------- تركيب كود التحليلات في صفحات التطبيق ---------- */
function patchAnalytics(file, { replace = [] } = {}) {
  if (!fs.existsSync(file)) return `${file}: مش موجود`;
  let html = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [from, to] of replace) {
    if (html.includes(to)) continue;
    if (html.includes(from)) { html = html.replace(from, to); changed = true; }
  }
  if (!html.includes('googletagmanager.com/gtag/js')) {
    if (html.includes('</head>')) { html = html.replace('</head>', GA + '\n</head>'); changed = true; }
    else return `${file}: مفيش </head>`;
  }
  if (changed) fs.writeFileSync(file, html, 'utf8');
  return `${file}: ${changed ? 'اتحدّث' : 'مافيش تغيير'}`;
}

function patchRootBlogLink(file) {
  if (!fs.existsSync(file)) return `${file}: مش موجود`;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('data-blog-link')) return `${file}: اللينك موجود`;
  const top = pickPosts({ n: 1 });
  const href = top.length ? top[0].u : NOTES_HREF;
  const block = `\n<p data-blog-link style="max-width:860px;margin:14px auto;padding:0 16px;font-size:13px;text-align:center"><a href="${esc(href)}" rel="noopener">الصفحة الكاملة للمذكرة — على موقع أخبارنا</a></p>\n`;
  if (!html.includes('</body>')) return `${file}: مفيش </body>`;
  fs.writeFileSync(file, html.replace('</body>', block + '</body>'), 'utf8');
  return `${file}: اتحدّث`;
}

const notes = [];
for (const f of ['index.html', 'fr.html', 'en.html', 'tr.html', 'de.html']) notes.push(patchRootBlogLink(f));
notes.push(patchAnalytics('index.html'));
notes.push(patchAnalytics('privacy.html', {
  replace: [
    [
      '<li><strong>مفيش تتبّع ولا إعلانات.</strong> مفيش أدوات تحليلات ولا شبكات إعلانات ولا بيع بيانات.</li>',
      '<li><strong>إحصاءات زوار مجهولة.</strong> بنستخدم Google Analytics 4 (إحصاءات Google) عشان نعرف كام واحد فتح التطبيق وأنهي صفحات أكتر استخدامًا. الأرقام دي مجمّعة ومش بتربط بيك شخصيًا، ومفيش فيها اسم ولا رقم ولا بريد. مفيش إعلانات ولا بيع بيانات.</li>\n    <li><strong>الكوكيز.</strong> جوجل بتحط كوكيز صغيرة (‎_ga) عشان تميّز الزيارة عن الزيارة، وتقدر تمنعها من إعدادات المتصفح أو بإضافة إيقاف التحليلات.</li>',
    ],
    [
      '<li><strong>No tracking, no ads.</strong> No analytics SDKs, no advertising networks, and no data selling.</li>',
      '<li><strong>Anonymous visitor statistics.</strong> We use Google Analytics 4 to count how many people open the app and which pages are used most. The figures are aggregated and not linked to you personally: no name, phone number or email. No advertising and no data selling.</li>\n    <li><strong>Cookies.</strong> Google sets small cookies (‎_ga) to tell one visit from another. You can block them in your browser settings.</li>',
    ],
  ],
}));

console.log(JSON.stringify({
  items: all.length,
  pages: written.size,
  removed,
  sitemapUrls: urls.length,
  notes,
}, null, 2));

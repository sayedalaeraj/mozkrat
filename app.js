/* مذكرة التفوق — app logic */
'use strict';

const SITE = 'https://www.akhbarona.dpdns.org/';
const CHANNEL = 'https://www.youtube.com/@mathematicsexplanation';
const TIKTOK = 'https://www.tiktok.com/@sayed11yasser';
const WA = 'https://wa.me/201140166196?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85+%D8%A3%D8%B3%D8%AA%D8%A7%D8%B0+%D8%A7%D9%84%D8%B3%D9%8A%D8%AF%D8%8C+%D8%AC%D8%A7%D9%8A+%D9%85%D9%86+%D8%AA%D8%B7%D8%A8%D9%8A%D9%82+%C2%AB%D9%85%D8%B0%D9%83%D8%B1%D8%A9+%D8%A7%D9%84%D8%AA%D9%81%D9%88%D9%82%C2%BB+%D9%88%D8%B9%D8%A7%D9%8A%D8%B2+%D8%A3%D8%B3%D8%AA%D9%81%D8%B3%D8%B1+%D8%B9%D9%86+%D8%A7%D9%84%D9%85%D8%B0%D9%83%D8%B1%D8%A7%D8%AA+%D9%88%D8%A7%D9%84%D9%86%D9%85%D8%A7%D8%B0%D8%AC.';
const VERSION = '1.7';
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const GRADE_ORDER = ['أولى ابتدائي','تانية ابتدائي','تالتة ابتدائي','رابعة ابتدائي','خامسة ابتدائي','سادسة ابتدائي',
  'أولى إعدادي','تانية إعدادي','تالتة إعدادي','أولى ثانوي','تانية ثانوي','تالتة ثانوي'];

/* بنية المكتبة: كل صف فيه 4 أقسام — الترم الأول، الترم الثاني، ومراجعة وامتحانات لكل ترم.
   النماذج والتقييمات الوزارية بتتحسب «مراجعة وامتحانات»، واللي ترمه مش واضح بيروح «مراجعة عامة». */
const EXAM_KINDS = ['نماذج امتحانات', 'تقييمات وزارية'];
const isRev = x => !!(x && (x.rev || EXAM_KINDS.indexOf(x.k) > -1));
const BUCKETS = [
  ['t1', 'الترم الأول', x => !isRev(x) && x.term === 'الترم الأول'],
  ['t2', 'الترم الثاني', x => !isRev(x) && x.term === 'الترم الثاني'],
  ['r1', 'مراجعة وامتحانات — الترم الأول', x => isRev(x) && x.term === 'الترم الأول'],
  ['r2', 'مراجعة وامتحانات — الترم الثاني', x => isRev(x) && x.term === 'الترم الثاني'],
  ['rx', 'مراجعة عامة (بدون ترم)', x => !x.term],
];
const KIND_ORDER = ['كتب الوزارة','مذكرات وملازم','نماذج امتحانات','تقييمات وزارية','حل الكتب'];

let DATA = { items: [], articles: [], videos: [], tiktok: [], tg: [], built: '' };
let GROUPS = [];
let state = { tab: 'home', q: '', grade: '', kind: '', vid: 'yt', rev: false, term: '', gterm: '' };
let deferredPrompt = null;
let SEEN_D = '';            /* آخر تاريخ محتوى رآه المستخدم — للشارة والإشعارات */
const NOTIF_KEY = 'mt_seen';
const NOTIF_ON = 'mt_notif';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* ---------- text helpers ---------- */
function norm(s) {
  return (s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
function fmtDate(d) {
  if (!d) return '';
  const p = d.split('-');
  const m = parseInt(p[1], 10);
  if (!m) return d;
  return parseInt(p[2], 10) + ' ' + MONTHS[m - 1];
}
function esc(s) {
  return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const AR_NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- icons ---------- */
const ICO = {
  pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  post: '<svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/></svg>',
  open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="m9 6 9 6-9 6Z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" stroke="none"><path d="M16.5 3h-2.4v10.9a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9a5.2 5.2 0 1 0 4.2 5.1V7.4a5 5 0 0 0 3 1V6a3 3 0 0 1-3-3Z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>',
};

/* ---------- data ---------- */
function toGroups(items) {
  const map = new Map();
  for (const it of items) {
    const key = it.p || it.t;
    let g = map.get(key);
    if (!g) {
      g = { key, t: it.t, p: it.p || '', g: it.g || '', term: it.term || '', k: it.k || '', d: it.d || '', img: it.img || '', ex: it.ex || '', rev: !!it.rev, files: [], post: true };
      map.set(key, g);
    }
    if (!g.g && it.g) g.g = it.g;
    if (!g.k && it.k) g.k = it.k;
    if (!g.term && it.term) g.term = it.term;
    if (!g.ex && it.ex) g.ex = it.ex;
    if (it.rev) g.rev = true;
    if (it.fid) { g.files.push({ fid: it.fid, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }); g.post = false; }
    if (it.url) { g.files.push({ url: it.url, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }); g.post = false; }
  }
  const arr = Array.from(map.values());
  arr.sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  return arr;
}

const REFRESH_MS = 60 * 1000;          /* الفيد المباشر كل دقيقة */
const VERSION_MS = 4000;               /* فحص البصمة كل ٤ ثواني (ملف صغير ~52 بايت) */
const YT_MS = 5 * 60 * 1000;           /* يوتيوب عبر proxy كل 5 دقايق */
const YT_BACKOFF = 30 * 60 * 1000;     /* لو الـproxy فشل منحاولش تاني بسرعة */
const CHANNEL_ID = 'UC1Zn4Q2_3b_af_LYBshjEQg';
let lastSig = '';
let currentVer = '';
let lastYt = 0, ytFailUntil = 0;

const byDate = (a, b) => (b.d || '').localeCompare(a.d || '');
const itemKey = i => (i.p || '') + '|' + (i.fid || '') + '|' + (i.t || '');
const artKey = a => a.u || a.t || '';

function sigOf(d) {
  try { return JSON.stringify([d.items || [], d.articles || [], d.videos || [], d.tiktok || [], d.tg || []]); }
  catch (e) { return ''; }
}

/* ---------- 1) data.json (الأكشن) ---------- */
async function fetchData() {
  try {
    const r = await fetch('data.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const d = await r.json();
    if (!d || !Array.isArray(d.items)) return false;
    const sig = sigOf(d);
    if (sig && sig === lastSig) return false;
    lastSig = sig;
    applyData(d);
    try { localStorage.setItem('mt_data', JSON.stringify(d)); } catch (e) { }
    return true;
  } catch (e) { return false; }
}

/* ---------- 2) فيد المدونة مباشرة من المتصفح (JSONP، آخر 8 بوستات) ---------- */
function pollBlog() {
  return new Promise(resolve => {
    const cb = 'mtPoll' + Date.now();
    const s = document.createElement('script');
    let done = false;
    const fin = ok => {
      if (done) return; done = true;
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      s.remove(); resolve(ok);
    };
    window[cb] = feed => {
      let changed = false;
      try {
        const entries = (feed && feed.feed && feed.feed.entry) || [];
        if (entries.length) {
          const parsed = parseEntries(entries);
          const seenI = new Set(DATA.items.map(itemKey));
          const seenA = new Set(DATA.articles.map(artKey));
          const newI = parsed.items.filter(i => !seenI.has(itemKey(i)));
          const newA = parsed.articles.filter(a => !seenA.has(artKey(a)));
          if (newI.length || newA.length) {
            DATA.items = newI.concat(DATA.items).sort(byDate);
            DATA.articles = newA.concat(DATA.articles).sort(byDate).slice(0, 60);
            DATA.built = new Date().toISOString().slice(0, 10);
            GROUPS = toGroups(DATA.items);
            try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
            changed = true;
          }
        }
      } catch (e) { }
      fin(changed);
    };
    s.src = SITE + 'feeds/posts/default?alt=json-in-script&max-results=8&callback=' + cb;
    s.onerror = () => fin(false);
    setTimeout(() => fin(false), 10000);
    document.head.appendChild(s);
  });
}

/* ---------- 3) يوتيوب: RSS عبر proxy عام، ولو فشل نعتمد على data.json ---------- */
function parseYT(xml) {
  try {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    return Array.from(doc.getElementsByTagName('entry')).map(e => {
      const id = (e.getElementsByTagName('yt:videoId')[0] || {}).textContent || '';
      const t = (e.getElementsByTagName('title')[0] || {}).textContent || '';
      const d = ((e.getElementsByTagName('published')[0] || {}).textContent || '').slice(0, 10);
      return id && t ? { id, t, d } : null;
    }).filter(Boolean);
  } catch (e) { return []; }
}

async function pollYouTube() {
  const now = Date.now();
  if (now - lastYt < YT_MS || now < ytFailUntil) return false;
  lastYt = now;
  const feed = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;
  const proxies = [
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(feed),
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(feed)
  ];
  for (const url of proxies) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 9000);
      const r = await fetch(url, { cache: 'no-store', signal: ctl.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const vids = parseYT(await r.text());
      if (vids.length) {
        const sig = JSON.stringify(vids.slice(0, 15));
        if (sig !== JSON.stringify(DATA.videos || [])) {
          DATA.videos = vids.slice(0, 15);
          try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
          return true;
        }
        return false;
      }
    } catch (e) { }
  }
  ytFailUntil = now + YT_BACKOFF;   /* الـproxy مش شغال: نرجع لـdata.json */
  return false;
}

/* ---------- فحص سريع: بصمة صغيرة كل ٥ ثواني ---------- */
async function checkVersion() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const j = await r.json();
    const v = j && j.v ? String(j.v) : '';
    if (!v) return false;
    if (!currentVer) { currentVer = v; return false; }
    if (v === currentVer) return false;
    currentVer = v;
    return await fetchData();     /* البصمة اتغيرت: هات البيانات */
  } catch (e) { return false; }
}

function startVersionWatch() {
  const tick = async () => {
    if (document.hidden) return;
    if (await checkVersion()) renderAll();
  };
  setInterval(tick, VERSION_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('online', () => { tick(); });
}

/* ---------- التحديث الدوري ---------- */
async function refreshAll() {
  if (document.hidden) return false;
  let changed = false;
  if (await fetchData()) changed = true;
  if (await pollBlog()) changed = true;
  if (await pollYouTube()) changed = true;
  if (changed) renderAll();   /* نحدّث القوائم بس، من غير reload */
  return changed;
}

async function loadData() {
  let cached = null;
  try {
    const c = localStorage.getItem('mt_data');
    if (c) cached = JSON.parse(c);
  } catch (e) { }
  if (cached) { lastSig = sigOf(cached); applyData(cached); }
  renderAll();
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح فورًا */
  await refreshAll();          /* فورًا عند الفتح */
}

function startAutoRefresh() {
  setInterval(() => { if (!document.hidden) refreshAll(); }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAll(); });
  window.addEventListener('online', () => refreshAll());
}

function applyData(d) {
  DATA = {
    items: Array.isArray(d.items) ? d.items : [],
    articles: Array.isArray(d.articles) ? d.articles : [],
    videos: Array.isArray(d.videos) ? d.videos : [],
    tiktok: Array.isArray(d.tiktok) ? d.tiktok : [],
    tg: Array.isArray(d.tg) ? d.tg : [],
    built: d.built || '',
  };
  DATA.items = DATA.items.slice().sort(byDate);
  DATA.articles = DATA.articles.slice().sort(byDate);
  GROUPS = toGroups(DATA.items);
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح أول ما البيانات توصل */
}

/* live refresh from the blog feed (JSONP — works without CORS) */
function refreshFromBlog() {
  return new Promise(resolve => {
    const cb = 'mtFeed' + Date.now();
    const s = document.createElement('script');
    let done = false;
    const finish = ok => {
      if (done) return; done = true;
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      s.remove();
      resolve(ok);
    };
    window[cb] = feed => {
      try {
        const entries = (feed && feed.feed && feed.feed.entry) || [];
        if (entries.length > 15) {
          const parsed = parseEntries(entries);
          const floor = Math.max(15, Math.floor((DATA.items.length || 0) * 0.6));
          if (parsed.items.length >= floor) {
            const keyOf = i => (i.p || i.t) + '|' + (i.fid || '');
            const seen = new Set(parsed.items.map(keyOf));
            DATA.items = parsed.items.concat(DATA.items.filter(i => !seen.has(keyOf(i))));
            const seenA = new Set(parsed.articles.map(a => a.u || a.t));
            DATA.articles = parsed.articles.concat(DATA.articles.filter(a => !seenA.has(a.u || a.t)))
              .sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 60);
            DATA.built = new Date().toISOString().slice(0, 10);
            GROUPS = toGroups(DATA.items);
            try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
            renderAll();
          }
        }
      } catch (e) { }
      finish(true);
    };
    s.src = SITE + 'feeds/posts/default?alt=json-in-script&max-results=150&callback=' + cb;
    s.onerror = () => finish(false);
    setTimeout(() => finish(false), 9000);
    document.head.appendChild(s);
  });
}

/* parse Blogger feed entries into items + articles (same rules as the build) */
function parseEntries(entries) {
  const items = [], articles = [];
  const G = [
    ['أولى ابتدائي', ['اول[يى]\\s*ابتدائي', 'الاول الابتدائي']],
    ['تانية ابتدائي', ['تاني[هة]\\s*ابتدائي', 'الثاني الابتدائي']],
    ['تالتة ابتدائي', ['تالت[هة]\\s*ابتدائي', 'ثالث[هة]\\s*ابتدائي']],
    ['رابعة ابتدائي', ['رابع[هة]\\s*ابتدائي']],
    ['خامسة ابتدائي', ['خامس[هة]\\s*ابتدائي']],
    ['سادسة ابتدائي', ['سادس[هة]\\s*ابتدائي', 'السادس الابتدائي']],
    ['أولى إعدادي', ['اول[يى]\\s*اعدادي', 'الاول الاعدادي']],
    ['تانية إعدادي', ['تاني[هة]\\s*اعدادي', 'الثاني الاعدادي']],
    ['تالتة إعدادي', ['تالت[هة]\\s*اعدادي', 'ثالث[هة]\\s*اعدادي', 'الثالث الاعدادي']],
    ['أولى ثانوي', ['اول[يى]\\s*ثانوي']],
    ['تانية ثانوي', ['تاني[هة]\\s*ثانوي']],
    ['تالتة ثانوي', ['تالت[هة]\\s*ثانوي', 'ثالث[هة]\\s*ثانوي']],
  ];
  const clean = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const kindOf = t => {
    const n = norm(t);
    if (n.indexOf('تقييم') > -1) return 'تقييمات وزارية';
    if (n.indexOf('نموذج') > -1 || n.indexOf('امتحان') > -1) return 'نماذج امتحانات';
    if (n.indexOf('حل كتاب') > -1) return 'حل الكتب';
    if (n.indexOf('مذكره') > -1 || n.indexOf('ملزمه') > -1 || n.indexOf('مراجعه') > -1 || n.indexOf('تدريبات') > -1) return 'مذكرات وملازم';
    return '';
  };
  for (const x of entries) {
    const title = clean(x.title && x.title.$t);
    const html = (x.content && x.content.$t) || (x.summary && x.summary.$t) || '';
    let url = '';
    (x.link || []).forEach(l => { if (l.rel === 'alternate') url = l.href; });
    const date = (x.published && x.published.$t || '').slice(0, 10);
    const cats = (x.category || []).map(c => c.term).join(' ');
    const body = clean(html);
    let grade = '', kind = kindOf(title), term = '';
    const blob = norm(title + ' ' + cats + ' ' + body.slice(0, 400));
    for (const [g, pats] of G) { if (pats.some(p => new RegExp(p).test(blob))) { grade = g; break; } }
    if (/الترم الثاني|الفصل الدراسي الثاني|ترم تاني/.test(blob)) term = 'الترم الثاني';
    else if (/الترم الاول|الفصل الدراسي الاول|ترم اول/.test(blob)) term = 'الترم الأول';
    let thumb = (x.media$thumbnail && x.media$thumbnail.url) || '';
    thumb = thumb.replace(/\/s\d+(-c)?\//, '/w480-h320-p-k-no-nu/');
    const seen = new Set();
    const files = [];
    const re = /<a[^>]+href="([^"]*drive\.google\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html))) {
      const fm = /(?:file\/d\/|id=)([A-Za-z0-9_-]{20,})/.exec(m[1]);
      if (!fm || seen.has(fm[1])) continue;
      seen.add(fm[1]);
      let lab = clean(m[2]).replace(/[٠-٩0-9]+\s*صفح[^\s)]*\s*\)?/g, '').replace(/\(/g, ' ').replace(/[—\-|]/g, ' ').replace(/\s+/g, ' ').trim();
      files.push({ fid: fm[1], lab: lab || 'ملف PDF', pages: 0 });
    }
    if (kind || grade) articles.push({ t: title, u: url, d: date, img: thumb, k: kind, g: grade, term });
    if (files.length) files.forEach(f => items.push({ t: title, p: url, g: grade, term, k: kind || 'ملازم', fid: f.fid, lab: f.lab, pages: 0, d: date, img: thumb }));
    else if (kind || grade) items.push({ t: title, p: url, g: grade, term, k: kind || 'مقالات تعليمية', fid: '', lab: '', pages: 0, d: date, img: thumb, type: 'post' });
  }
  return { items, articles };
}

/* ---------- rendering ---------- */
function renderAll() {
  const safe = fn => { try { fn(); } catch (e) { console.warn('render failed:', e && e.message); } };
  safe(renderGradesHome);
  safe(renderVideos);
  safe(renderTikTok);
  safe(renderHomeSections);
  safe(renderFilters);
  safe(renderLib);
  const ver = $('#verNum'); if (ver) ver.textContent = VERSION;
  const b = DATA.built ? fmtDate(DATA.built) + ' ' + (DATA.built.slice(0, 4)) : '';
  const bo = $('#builtOn'); if (bo) bo.textContent = b ? 'آخر تحديث ' + b : '';
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح أول ما البيانات توصل */
}

function renderGradesHome() {
  const counts = {};
  GROUPS.forEach(g => { if (g.g) counts[g.g] = (counts[g.g] || 0) + 1; });
  const el = $('#homeGrades');
  el.innerHTML = GRADE_ORDER.map(g =>
    `<button class="chip grade" data-grade="${esc(g)}"${counts[g] ? '' : ' style="opacity:.55"'}>${esc(g)} <span style="opacity:.6">${AR_NUM(counts[g] || 0)}</span></button>`
  ).join('');
  $$('.chip', el).forEach(b => b.addEventListener('click', () => openGrade(b.dataset.grade)));
}

function renderVideos() {
  const v = DATA.videos || [];
  const hv = $('#homeVideos');
  if (hv) hv.innerHTML = v.slice(0, 6).map(x => `
    <a class="vcard" data-ytembed="${esc(x.id)}" href="https://www.youtube.com/watch?v=${esc(x.id)}" rel="noopener">
      <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
        <span class="play">${ICO.play}</span></div>
      <h3>${esc(x.t)}</h3>
      <p class="vdate">${esc(fmtDate(x.d))}<span class="share-chip" data-share-vid="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></p>
    </a>`).join('');
  const vlist = $('#vidList');
  if (vlist) vlist.innerHTML = v.map(x => `
    <a class="card" data-ytembed="${esc(x.id)}" href="https://www.youtube.com/watch?v=${esc(x.id)}" rel="noopener">
      <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
        <span class="play">${ICO.play}</span></div>
      <div class="card-body">
        <p class="card-title">${esc(x.t)}</p>
        <div class="card-meta"><span class="tag">${esc(fmtDate(x.d))}</span><span class="share-chip" data-share-vid="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></div>
      </div>
    </a>`).join('');
  if (hv) bindShareChips(hv);
  if (vlist) bindShareChips(vlist);
  renderTg();
  setVidSource(state.vid);
}

function ttCard(x) {
  const url = TIKTOK + '/video/' + x.id;
  return `<a class="ttcard" href="${url}" data-ttembed="${esc(x.id)}" data-ttid="${esc(x.id)}" rel="noopener">
      <div class="ttthumb"><img loading="lazy" src="${esc(x.c)}" alt="">
        <span class="ttbadge">${ICO.tt || ''}تيك توك</span>
        <span class="ttplay"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></span></div>
      <h3>${esc(x.t)}</h3>
      <div class="tt-foot"><span class="share-chip" data-share-tt="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></div>
    </a>`;
}

function renderTikTok() {
  const t = DATA.tiktok || [];
  if (!t.length) return;
  const home = $('#homeTikTok'), all = $('#ttList');
  if (home) home.innerHTML = t.slice(0, 6).map(ttCard).join('');
  if (all) all.innerHTML = t.map(ttCard).join('');
  if (home) bindShareChips(home);
  if (all) bindShareChips(all);
}

function renderTg() {
  const list = DATA.tg || [];
  const gl = $('#tgList');
  if (!gl) return;
  gl.innerHTML = list.slice().reverse().map(p => {
    const line = (p.x || '').split('\n')[0].slice(0, 120);
    return `<button class="card" data-tgid="${esc(p.id)}">
      ${p.img ? `<span class="tgthumb"><img loading="lazy" src="${esc(p.img)}" alt=""></span>` : ''}
      <span class="card-body">
        <span class="card-title">${esc(line || 'منشور على تليجرام')}</span>
        <span class="card-meta"><span class="tag kind">تليجرام</span>${p.d ? `<span class="tag">${esc(fmtDate(p.d))}</span>` : ''}</span>
      </span>
    </button>`;
  }).join('');
  $$('[data-tgid]', gl).forEach(el => el.addEventListener('click', () => {
    const p = list.find(x => x.id === el.dataset.tgid);
    if (p) openTg(p);
  }));
}

function openTg(p) {
  state.prevTab = (state.tab === 'item' ? 'vid' : state.tab) || 'vid';
  const g = {
    key: 'tg' + p.id,
    t: (p.x || '').split('\n')[0].slice(0, 160) || 'منشور على تليجرام',
    p: 'https://t.me/akhbarona_sayed/' + p.id,
    ex: p.x || '',
    d: p.d || '',
    k: 'تليجرام', g: '', term: '',
    files: [], tg: true,
  };
  renderItem(g);
  go('item');
}

function setVidSource(src) {
  state.vid = src;
  $$('#srcChips .chip').forEach(b => b.classList.toggle('on', b.dataset.src === src));
  const isYt = src === 'yt', isTg = src === 'tg';
  const vl = $('#vidList'), tl = $('#ttList'), gl = $('#tgList'), cnt = $('#vidCount'), lead = $('#vidLead');
  if (vl) vl.hidden = !isYt;
  if (tl) tl.hidden = src !== 'tt';
  if (gl) gl.hidden = !isTg;
  const n = isYt ? (DATA.videos || []).length : (isTg ? (DATA.tg || []).length : (DATA.tiktok || []).length);
  if (cnt) cnt.textContent = n ? AR_NUM(n) + (isTg ? ' منشور' : ' فيديو') : '';
  if (lead) lead.textContent = isYt
    ? 'شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.'
    : (isTg ? 'آخر منشورات قناة أخبارنا على تليجرام.' : 'مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.');
  const a = $('#vidAll');
  if (a) {
    a.href = isYt ? CHANNEL : TIKTOK;
    a.textContent = isYt ? 'افتح القناة على يوتيوب' : 'افتح الحساب على تيك توك';
  }
}

function renderFeed() {
  const list = (DATA.articles || []).slice(0, 8);
  $('#homeFeed').innerHTML = list.length ? list.map(a => cardHTML({
    t: a.t, g: a.g, k: a.k, d: a.d, post: true, files: [], p: a.u, key: a.u
  }, true)).join('') : '<div class="empty">لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.</div>';
  bindCards($('#homeFeed'));
}

/* العرض في الرئيسية بالترتيب المطلوب، والقيمة هي تصنيف المادة الحقيقي */
const HOME_SECTIONS = [
  ['المذكرات والملازم', 'مذكرات وملازم'],
  ['نماذج امتحانات', 'نماذج امتحانات'],
  ['حل الكتب', 'حل الكتب'],
  ['تقييمات وزارية', 'تقييمات وزارية'],
  ['ملازم', 'ملازم'],
  ['كتب الوزارة', 'كتب الوزارة'],
  ['مقالات تعليمية', 'مقالات تعليمية'],
];

function renderHomeSections() {
  const box = $('#homeSections');
  if (!box) return;
  const blocks = [];

  const sectionHTML = (title, cards, allAttr, n) => `
    <div class="section-head">
      <h2>${esc(title)}</h2>
      <button class="link-btn" ${allAttr}>شوف الكل (${AR_NUM(n)})</button>
    </div>
    <div class="list">${cards}</div>`;

  const latest = GROUPS.slice(0, 5);
  if (latest.length) {
    blocks.push(`
      <div class="section-head"><h2>أحدث الملفات</h2><button class="link-btn" data-home-latest="1">شوف الكل</button></div>
      <div class="list">${latest.map(latestCard).join('')}</div>`);
  }

  for (const [label, kind] of HOME_SECTIONS) {
    const gs = GROUPS.filter(g => g.k === kind);
    if (!gs.length) continue;
    const cards = gs.slice(0, 4).map(g => cardHTML(g, false)).join('');
    blocks.push(sectionHTML(label, cards, `data-home-kind="${esc(kind)}"`, gs.length));
  }

  const rev = GROUPS.filter(g => g.rev);
  if (rev.length) {
    blocks.push(sectionHTML('مراجعات', rev.slice(0, 4).map(g => cardHTML(g, false)).join(''), 'data-home-rev="1"', rev.length));
  }

  const vids = DATA.videos || [];
  if (vids.length) {
    const cards = vids.slice(0, 4).map(x => `
      <a class="card" data-ytembed="${esc(x.id)}" href="https://www.youtube.com/watch?v=${esc(x.id)}" rel="noopener">
        <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
          <span class="play">${ICO.play}</span></div>
        <div class="card-body"><p class="card-title">${esc(x.t)}</p>
        <div class="card-meta"><span class="tag">${esc(fmtDate(x.d))}</span></div></div>
      </a>`).join('');
    blocks.push(sectionHTML('الفيديوهات', cards, 'data-home-vid="1"', vids.length));
  }

  const tts = DATA.tiktok || [];
  if (tts.length) {
    const cards = tts.slice(0, 4).map(x => `
      <a class="card" href="${TIKTOK}/video/${esc(x.id)}" target="_blank" rel="noopener">
        <span class="tgthumb"><img loading="lazy" src="${esc(x.c)}" alt=""></span>
        <span class="card-body"><span class="card-title">${esc(x.t)}</span>
        <span class="card-meta"><span class="tag kind">تيك توك</span></span></span>
      </a>`).join('');
    blocks.push(sectionHTML('تيك توك', cards, 'data-home-tt="1"', tts.length));
  }

  const tgs = DATA.tg || [];
  if (tgs.length) {
    const cards = tgs.slice().reverse().slice(0, 4).map(p => `
      <button class="card" data-tgid="${esc(p.id)}">
        ${p.img ? `<span class="tgthumb"><img loading="lazy" src="${esc(p.img)}" alt=""></span>` : ''}
        <span class="card-body"><span class="card-title">${esc((p.x || '').split('\n')[0].slice(0, 110) || 'منشور على تليجرام')}</span>
        <span class="card-meta"><span class="tag kind">تليجرام</span>${p.d ? `<span class="tag">${esc(fmtDate(p.d))}</span>` : ''}</span></span>
      </button>`).join('');
    blocks.push(sectionHTML('تليجرام', cards, 'data-home-tg="1"', tgs.length));
  }

  /* 3 بانرات في الرئيسية بس: تحت الهيرو، وسط الأقسام، وقبل الفوتر — كلها 320x50 */
  if (blocks.length) blocks.unshift('<div class="ad-slot" data-ad="home-top" data-size="small"></div>');
  if (blocks.length > 2) blocks.splice(2, 0,
    '<div class="ad-slot" data-ad="home-mid" data-size="small"></div>');
  if (blocks.length > 5) blocks.splice(5, 0,
    '<div class="ad-slot" data-ad="home-mid2" data-size="small"></div>');
  blocks.push('<div class="ad-slot" data-ad="home-bottom" data-size="small"></div>');
  box.innerHTML = blocks.join('');
  if (window.initAds) { try { window.initAds(); } catch (e) { } }
  bindCards(box);
  $$('[data-tgid]', box).forEach(el => el.addEventListener('click', () => {
    const p = (DATA.tg || []).find(x => x.id === el.dataset.tgid);
    if (p) openTg(p);
  }));
  $$('[data-home-kind]', box).forEach(b => b.addEventListener('click', () => {
    state.kind = b.dataset.homeKind; state.rev = false; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    renderFilters(); go('lib');
  }));
  const rv = $('[data-home-rev]', box);
  if (rv) rv.addEventListener('click', () => {
    state.rev = true; state.kind = ''; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    renderFilters(); go('lib');
  });
  const vd = $('[data-home-vid]', box);
  if (vd) vd.addEventListener('click', () => { setVidSource('yt'); go('vid'); });
  const lt = $('[data-home-latest]', box);
  if (lt) lt.addEventListener('click', () => {
    state.kind = ''; state.rev = false; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    const hs = $('#homeSearch'); if (hs) hs.value = '';
    renderFilters(); go('lib');
  });
  const tth = $('[data-home-tt]', box);
  if (tth) tth.addEventListener('click', () => { setVidSource('tt'); go('vid'); });
  const tg = $('[data-home-tg]', box);
  if (tg) tg.addEventListener('click', () => { setVidSource('tg'); go('vid'); });
}

function renderFilters() {
  const kinds = {};
  GROUPS.forEach(g => { if (g.k) kinds[g.k] = (kinds[g.k] || 0) + 1; });
  const order = KIND_ORDER.filter(k => kinds[k]).concat(Object.keys(kinds).filter(k => KIND_ORDER.indexOf(k) < 0));
  const revCount = GROUPS.filter(g => isRev(g)).length;
  $('#kindChips').innerHTML =
    `<button class="chip${state.kind ? '' : ' on'}" data-kind="">الكل</button>` +
    (revCount ? `<button class="chip rev${state.rev ? ' on' : ''}" data-rev="1">مراجعات ${AR_NUM(revCount)}</button>` : '') +
    order.map(k => `<button class="chip${state.kind === k ? ' on' : ''}" data-kind="${esc(k)}">${esc(k)}</button>`).join('');
  $$('.chip', $('#kindChips')).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.rev) { state.rev = !state.rev; }
    else { state.kind = b.dataset.kind; state.rev = false; }
    renderFilters(); renderLib();
  }));

  const grades = {};
  GROUPS.forEach(g => { if (g.g) grades[g.g] = (grades[g.g] || 0) + 1; });
  const gOrder = GRADE_ORDER.concat(Object.keys(grades).filter(g => GRADE_ORDER.indexOf(g) < 0));
  const noGrade = GROUPS.filter(g => !g.g).length;
  $('#gradeChips').innerHTML =
    `<button class="chip grade${state.grade ? '' : ' on'}" data-grade="">كل الصفوف</button>` +
    gOrder.map(g => `<button class="chip grade${state.grade === g ? ' on' : ''}" data-grade="${esc(g)}"${grades[g] ? '' : ' style="opacity:.55"'}>${esc(g)}</button>`).join('') +
    (noGrade ? `<button class="chip grade${state.grade === '__none' ? ' on' : ''}" data-grade="__none">من غير صف ${AR_NUM(noGrade)}</button>` : '');
  $$('.chip', $('#gradeChips')).forEach(b => b.addEventListener('click', () => {
    state.grade = b.dataset.grade; renderFilters(); renderLib();
  }));

  /* فلتر الترم — بيشتغل مع الصف والقسم */
  const terms = { first: 0, second: 0, rev: 0 };
  GROUPS.forEach(g => {
    if (isRev(g)) terms.rev++;
    else if (g.term === 'الترم الأول') terms.first++;
    else if (g.term === 'الترم الثاني') terms.second++;
  });
  const tc = $('#termChips');
  if (tc) {
    const tchips = [`<button class="chip term${state.term ? '' : ' on'}" data-term="">الكل</button>`];
    tchips.push(`<button class="chip term${state.term === 'الترم الأول' ? ' on' : ''}" data-term="الترم الأول">الترم الأول ${AR_NUM(terms.first)}</button>`);
    tchips.push(`<button class="chip term${state.term === 'الترم الثاني' ? ' on' : ''}" data-term="الترم الثاني">الترم الثاني ${AR_NUM(terms.second)}</button>`);
    if (terms.rev) tchips.push(`<button class="chip term${state.term === 'rev' ? ' on' : ''}" data-term="rev">مراجعة وامتحانات ${AR_NUM(terms.rev)}</button>`);
    tc.innerHTML = tchips.join('');
    $$('.chip', tc).forEach(b => b.addEventListener('click', () => {
      state.term = b.dataset.term; renderFilters(); renderLib();
    }));
  }
}

function filtered() {
  const q = norm(window.MT_I18N ? window.MT_I18N.q(state.q) : state.q);
  return GROUPS.filter(g => {
    if (state.grade === '__none') { if (g.g) return false; }
    else if (state.grade && g.g !== state.grade) return false;
    if (state.kind && g.k !== state.kind) return false;
    if (state.term === 'rev') { if (!isRev(g)) return false; }
    else if (state.term) { if (isRev(g) || g.term !== state.term) return false; }
    if (state.rev && !g.rev) return false;
    if (!q) return true;
    const hay = norm(g.t + ' ' + g.g + ' ' + g.k + ' ' + g.term + ' ' + g.files.map(f => f.lab).join(' '));
    return q.split(' ').every(w => hay.indexOf(w) > -1);
  });
}

/* كارت «أحدث الملفات»: صورة الملف لو موجودة، وإلا أيقونة الملف */
function latestCard(g) {
  const thumb = g.img
    ? `<span class="lf-thumb"><img loading="lazy" src="${esc(g.img)}" alt=""></span>`
    : `<span class="lf-thumb ph">${g.files.length ? ICO.pdf : ICO.post}</span>`;
  const meta = [];
  if (g.g) meta.push(`<span class="tag grade">${esc(g.g)}</span>`);
  if (g.k) meta.push(`<span class="tag kind">${esc(g.k)}</span>`);
  if (g.d) meta.push(`<span class="tag">${esc(fmtDate(g.d))}</span>`);
  if (SEEN_D && g.d && g.d > SEEN_D) meta.push('<span class="tag new">جديد</span>');
  return `<button class="card lf-card" data-key="${esc(g.key)}">
    ${thumb}
    <span class="card-body">
      <span class="card-title">${esc(g.t)}</span>
      <span class="card-meta">${meta.join('')}</span>
    </span>
  </button>`;
}

function cardHTML(g, feed) {
  const isPdf = !g.post && g.files.length;
  const n = g.files.length;
  const meta = [];
  if (g.g) meta.push(`<span class="tag grade">${esc(g.g)}</span>`);
  if (g.k) meta.push(`<span class="tag kind">${esc(g.k)}</span>`);
  if (isPdf) meta.push(`<span class="tag">${n > 1 ? AR_NUM(n) + ' ملفات PDF' : 'PDF'}</span>`);
  else meta.push(`<span class="tag">مقال على الموقع</span>`);
  if (SEEN_D && g.d && g.d > SEEN_D) meta.push('<span class="tag new">جديد</span>');
  return `<button class="card" data-key="${esc(g.key)}">
    <span class="card-ico ${isPdf ? '' : 'post'}">${isPdf ? ICO.pdf : ICO.post}</span>
    <span class="card-body">
      <span class="card-title">${esc(g.t)}</span>
      <span class="card-meta">${meta.join('')}</span>
      ${feed && g.d ? `<span class="card-ex">${esc(fmtDate(g.d))}</span>` : ''}
    </span>
  </button>`;
}

function fileUrl(f) {
  return f.url ? f.url : 'https://drive.google.com/file/d/' + f.fid + '/view';
}

/* الضغط على المادة بيفتح صفحة تفاصيل كاملة جوه التطبيق */
function openItem(g) {
  if (!g) return;
  state.prevTab = (state.tab === 'item' ? 'lib' : state.tab) || 'home';
  renderItem(g);
  go('item');
}

/* صور المقال: بنطلب مقاس مناسب للموبايل (أخف وأسرع، نفس الشكل) */
function mobileImg(u) {
  const s = String(u || '');
  if (/googleusercontent\.com/.test(s)) {
    if (/=w\d+(-h\d+)?(-[a-z-]+)*$/.test(s)) return s.replace(/=w\d+(-h\d+)?(-[a-z-]+)*$/, '=w800');
    if (/\/s\d+(-c)?\//.test(s)) return s.replace(/\/s\d+(-c)?\//, '/s800/');
    if (/\/w\d+-h\d+-[a-z-]+\//.test(s)) return s.replace(/\/w\d+-h\d+-[a-z-]+\//, '/s800/');
  }
  return s;
}

function renderItem(g) {
  const bits = [];

  const tags = [
    g.g ? `<span class="tag grade">${esc(g.g)}</span>` : '',
    g.k ? `<span class="tag kind">${esc(g.k)}</span>` : '',
    g.term ? `<span class="tag">${esc(g.term)}</span>` : '',
    g.d ? `<span class="tag">${esc(fmtDate(g.d))}</span>` : '',
  ].join('');

  /* نص المقال كامل + كل صوره من posts.json */
  const post = (POSTS && g.p && POSTS[g.p]) || null;
  const fullText = (post && post.f) ? post.f : (g.ex || '');
  const normImg = u => String(u || '').split('=')[0];
  const imgs = [], seenImg = new Set();
  if (post && post.i) post.i.forEach(u => {
    if (!u || seenImg.has(normImg(u))) return;
    if (g.img && normImg(u) === normImg(g.img)) return;
    seenImg.add(normImg(u));
    imgs.push(u);
  });
  if (g.img && !seenImg.has(normImg(g.img))) imgs.push(g.img);

  const lines = String(fullText || '').split('\n').map(x => x.trim()).filter(Boolean);
  const bodyParas = lines.map(x => `<p>${esc(x)}</p>`).join('');
  const imgsHTML = imgs.length
    ? `<div class="item-imgs">${imgs.map(u => `<img src="${esc(mobileImg(u))}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div>`
    : '';
  const cta = g.tg
    ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">افتح على تليجرام</a>`
    : (g.p
      ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">استكمال القراءة والتحميل — اقرأ الباقي على الموقع</a>`
      : `<p class="lead">مفيش صفحة على الموقع للمذكرة دي.</p>`);

  /* إنجليزي: سطر وصف بالإنجليزي فوق العنوان، والعنوان الأصلي بيفضل زي ما هو */
  const locUI = (window.MT_I18N && window.MT_I18N.lang !== 'ar') ? window.MT_I18N : null;
  const enHead = locUI ? `<p class="item-en-title">${esc(locUI.titleFor(g))}</p>` : '';
  const arNote = locUI ? `<p class="item-ar-note">${esc(locUI.note)}</p>` : '';

  $('#itemBody').innerHTML = `
    ${enHead}
    <h1 class="item-title">${esc(g.t)}</h1>
    <div class="tags">${tags}</div>
    ${arNote}
    <div class="item-share">
      <button class="share-pill" id="itemShare" type="button">${ICO.share}<span>نسخ لينك المنشور / مشاركة</span></button>
    </div>
    ${bits.length ? `<p class="lead">${esc(bits.join(' · '))}</p>` : ''}
    ${imgsHTML}
    <div class="ad-slot" data-ad="item-mid" data-size="small"></div>
    ${bodyParas ? `<div class="item-full">${bodyParas}</div>` : ''}
    <div class="item-cta">${cta}</div>
    <div class="ad-slot" data-ad="item-bottom" data-size="small"></div>`;
  if (window.initAds) { try { window.initAds(); } catch (e) { } }
  const back = $('#itemBack');
  if (back) back.onclick = () => go(state.prevTab || 'lib');
  const sh = $('#itemShare');
  if (sh) sh.addEventListener('click', () => shareLink(g.t, g.p || itemLink(g)));
  state.itemKey = g.key;
  if (!postsReady) loadPosts();
}

/* ---------- نص المقال كامل + صوره (posts.json، بيتحمّل مرة ويتخزن) ---------- */
let POSTS = {}, postsReady = false, postsPromise = null;
function rerenderItem() {
  if (state.tab !== 'item' || !state.itemKey) return;
  const g = GROUPS.find(x => x.key === state.itemKey);
  if (!g) return;
  const y = window.scrollY;
  renderItem(g);
  window.scrollTo(0, y);
}
function loadPosts() {
  if (postsPromise) return postsPromise;
  postsPromise = (async () => {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem('mt_posts') || 'null'); } catch (e) { }
    if (cached && cached.posts && Object.keys(cached.posts).length) {
      POSTS = cached.posts;
      postsReady = true;
      rerenderItem();
    }
    /* لو النسخة المخزنة لسه جديدة (أقل من ٣٠ دقيقة) مش بننزّل تاني */
    if (cached && cached.at && Date.now() - cached.at < 30 * 60 * 1000) return POSTS;
    try {
      const r = await fetch('posts.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return POSTS;
      const j = await r.json();
      if (!j || !j.posts || !Object.keys(j.posts).length) return POSTS;
      POSTS = j.posts;
      postsReady = true;
      if (!cached || cached.v !== j.v) {
        try { localStorage.setItem('mt_posts', JSON.stringify({ v: j.v || '', at: Date.now(), posts: POSTS })); } catch (e) { }
      }
      rerenderItem();
    } catch (e) { }
    return POSTS;
  })();
  return postsPromise;
}

function bindCards(root) {
  $$('.card', root).forEach(el => el.addEventListener('click', () => {
    const g = GROUPS.find(x => x.key === el.dataset.key);
    if (g) openItem(g);
  }));
}

function renderLib() {
  const res = filtered();
  $('#libCount').textContent = AR_NUM(res.length) + ' عنصر';
  const chunks = [];
  res.forEach((g, i) => {
    if (i && i % 8 === 0) chunks.push('<div class="ad-slot" data-ad="lib-inline-' + i + '" data-size="small"></div>');
    chunks.push(cardHTML(g, false));
  });
  $('#libList').innerHTML = chunks.join('');
  $('#libEmpty').hidden = res.length > 0;
  bindCards($('#libList'));
}


/* ---------- مشغّل مضمّن: يوتيوب وتيك توك جوّه التطبيق ---------- */
function embedYT(a){
  const id=a.getAttribute('data-ytembed');
  if(!id) return;
  const box=document.createElement('div');
  box.className='embed-box yt-embed';
  box.innerHTML='<iframe src="https://www.youtube.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0&playsinline=1" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen frameborder="0" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  a.replaceWith(box);
}
function embedTT(a){
  const id=a.getAttribute('data-ttembed');
  if(!id) return;
  const box=document.createElement('div');
  box.className='embed-box tt-embed';
  box.innerHTML='<iframe src="https://www.tiktok.com/embed/v2/'+encodeURIComponent(id)+'" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen frameborder="0"></iframe>';
  a.replaceWith(box);
}
document.addEventListener('click',function(e){
  const y=e.target.closest('[data-ytembed]');
  if(y){e.preventDefault();embedYT(y);return;}
  const t=e.target.closest('[data-ttembed]');
  if(t&&!e.target.closest('[data-share-tt]')){e.preventDefault();embedTT(t);return;}
},true);

/* ---------- عارض داخلي: أي لينك خارجي يفتح جوّه التطبيق ---------- */
const INAPP_SKIP = /^(mailto:|tel:|sms:|whatsapp:|intent:)|(^|\/\/)(wa\.me|api\.whatsapp\.com|t\.me)/i;
function isHttp(u){ return /^https?:\/\//i.test(String(u||'')); }
function openInApp(url, title){
  const box = document.getElementById('inApp');
  if(!box){ window.open(url,'_blank','noopener'); return; }
  const fr = document.getElementById('inAppFrame');
  const tt = document.getElementById('inAppTitle');
  const op = document.getElementById('inAppOpen');
  if(tt) tt.textContent = title || 'المحتوى';
  if(op) op.href = url;
  if(fr){
    fr.innerHTML = '<div class="inapp-load">جاري الفتح…</div>';
    const f = document.createElement('iframe');
    f.src = url;
    f.setAttribute('allowfullscreen','');
    f.setAttribute('referrerpolicy','no-referrer-when-downgrade');
    f.addEventListener('load', function(){ const l = fr.querySelector('.inapp-load'); if(l) l.remove(); });
    fr.appendChild(f);
  }
  const bk = document.getElementById('inAppBack');
  if(bk) bk.onclick = closeInApp;
  box.hidden = false;
  document.body.classList.add('inapp-open');
}
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeInApp(); });
function closeInApp(){
  const box = document.getElementById('inApp');
  if(!box) return;
  box.hidden = true;
  const fr = document.getElementById('inAppFrame');
  if(fr) fr.innerHTML = '';
  document.body.classList.remove('inapp-open');
}
window.openInApp = openInApp;
window.closeInApp = closeInApp;

document.addEventListener('click', function(e){
  if(e.defaultPrevented) return;
  if(e.target.closest && e.target.closest('#inApp, [data-ext]')) return;
  const a = e.target.closest && e.target.closest('a[href]');
  if(!a) return;
  const href = a.getAttribute('href') || '';
  if(!isHttp(href)) return;
  if(INAPP_SKIP.test(href)) return;
  e.preventDefault();
  openInApp(href, (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60));
}, false);

/* ---------- sheet ---------- */
let lastFocus = null;
function openSheet(g) {
  lastFocus = document.activeElement;
  const n = g.files ? g.files.length : 0;
  const first = n ? fileUrl(g.files[0]) : '';

  /* ملخص من بيانات المادة نفسها بس — مفيش كلام متولّد */
  const bits = [];
  if (n) bits.push(n === 1 ? 'ملف PDF' : AR_NUM(n) + ' ملفات PDF');
  const pages = n === 1 && g.files[0].pages ? g.files[0].pages : 0;
  if (pages) bits.push(AR_NUM(pages) + ' صفحة');
  if (g.term) bits.push(g.term);
  if (g.d) bits.push(fmtDate(g.d));
  const labs = Array.from(new Set((g.files || []).map(f => (f.lab || '').trim()).filter(Boolean))).slice(0, 3);

  const tags = [
    g.g ? `<span class="tag grade">${esc(g.g)}</span>` : '',
    g.k ? `<span class="tag kind">${esc(g.k)}</span>` : '',
    g.term ? `<span class="tag">${esc(g.term)}</span>` : '',
    g.d ? `<span class="tag">${esc(fmtDate(g.d))}</span>` : '',
  ].join('');

  const files = (g.files || []).map(f => `
    <a class="file-btn" href="${esc(fileUrl(f))}" target="_blank" rel="noopener">
      <span class="fi">${ICO.open}</span>
      <span><strong>${esc(f.lab || 'ملف PDF')}</strong>
      <small>${f.url ? 'تحميل من موقع الوزارة' : 'فتح في جوجل درايف'}${f.pages ? ' · ' + AR_NUM(f.pages) + ' صفحات' : ''}</small></span>
    </a>`).join('');

  const primary = n
    ? `<a class="btn btn-gold" href="${esc(first)}" target="_blank" rel="noopener">افتح الملف</a>`
    : (g.p ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">افتح المقال</a>` : '');

  $('#sheetBody').innerHTML = `
    <h2 id="sheetTitle">${esc(g.t)}</h2>
    <div class="tags">${tags}</div>
    ${bits.length ? `<p class="sheet-note">${esc(bits.join(' · '))}</p>` : ''}
    ${labs.length ? `<p class="sheet-note">${labs.map(esc).join('<br>')}</p>` : ''}
    ${n > 1 ? `<div class="file-list">${files}</div>` : ''}
    <div class="sheet-actions">
      ${primary}
      ${g.p ? `<a class="btn btn-line" href="${esc(g.p)}" target="_blank" rel="noopener">الصفحة على الموقع</a>` : ''}
      <button class="btn btn-line" id="sheetCopy">نسخ اللينك</button>
      <button class="btn btn-line" id="sheetShare">شارك</button>
    </div>`;
  const sh = $('#sheetShare');
  if (sh) sh.addEventListener('click', () => shareItem(g));
  const sc = $('#sheetCopy');
  if (sc) sc.addEventListener('click', () => copyLink(itemLink(g)));
  $('#sheet').hidden = false;
  $('#sheetBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheet').hidden = true;
  $('#sheetBackdrop').hidden = true;
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- نسخ اللينك والمشاركة ---------- */
const APP_BASE = location.origin + location.pathname.replace(/index\.html$/, '');
function slugOf(s) {
  let h = 5381; s = String(s || '');
  for (let i = 0; i < s.length; i++) h = (((h << 5) + h) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
/* لينك مباشر يفتح المادة نفسها جوه التطبيق */
function itemLink(g) {
  if (g && g.tg && g.p) return g.p;
  return APP_BASE + '?i=' + slugOf(g && g.key);
}
function copyTextSync(t) {
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { ta.setSelectionRange(0, t.length); } catch (e) { }
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch (e) { return false; }
}
async function copyText(t) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(t); return true; }
  } catch (e) { }
  return copyTextSync(t);
}
/* لو النسخ مش متاح (زي جوه نسخة الأندرويد) بنعرض اللينك في صندوق يتنسخ منه */
function linkBox(url) {
  let b = $('#linkBox');
  if (!b) {
    b = document.createElement('div');
    b.id = 'linkBox';
    b.className = 'link-box';
    b.innerHTML = '<p>انسخ اللينك من هنا وابعته:</p><input id="linkBoxInput" readonly dir="ltr"><button class="btn btn-line" id="linkBoxClose" type="button">تمام</button>';
    document.body.appendChild(b);
    b.querySelector('#linkBoxClose').addEventListener('click', () => { b.hidden = true; });
  }
  const inp = b.querySelector('#linkBoxInput');
  inp.value = url;
  b.hidden = false;
  try { inp.focus(); inp.select(); } catch (e) { }
}
async function copyLink(url) {
  if (await copyText(url)) { toast('اتنسخ اللينك ✓'); return true; }
  linkBox(url);
  return false;
}
async function shareLink(title, url) {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'مذكرة التفوق', text: title || 'مذكرة التفوق — رياضيات السيد الأعرج', url });
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  if (await copyText((title ? title + '\n' : '') + url)) { toast('اتنسخ اللينك ✓'); return; }
  linkBox(url);
}
function shareItem(g) { return shareLink(g && g.t, itemLink(g)); }
/* فتح لينك مادة اتبعت من بره: ?i=... */
let deepLinkDone = false;
function openFromUrl() {
  if (deepLinkDone) return false;
  let id = '';
  try { id = new URLSearchParams(location.search).get('i') || ''; } catch (e) { }
  if (!id) { deepLinkDone = true; return false; }
  if (!GROUPS.length) return false;   /* البيانات لسه ما وصلتش — نحاول تاني بعد التحميل */
  deepLinkDone = true;
  const g = GROUPS.find(x => slugOf(x.key) === id);
  if (g) { openItem(g); return true; }
  toast('اللينك ده مش موجود — دي المكتبة');
  go('lib');
  return true;
}
/* أزرار نسخ اللينك على كروت الفيديوهات */
function bindShareChips(root) {
  $$('[data-share-vid],[data-share-tt]', root).forEach(el => {
    const act = e => {
      e.preventDefault(); e.stopPropagation();
      const yid = el.dataset.shareVid;
      if (yid) {
        const v = (DATA.videos || []).find(x => x.id === yid);
        shareLink(v ? v.t : 'فيديو من مذكرة التفوق', 'https://www.youtube.com/watch?v=' + yid);
        return;
      }
      const tid = el.dataset.shareTt;
      if (tid) {
        const t = (DATA.tiktok || []).find(x => x.id === tid);
        shareLink(t ? t.t : 'فيديو من مذكرة التفوق', TIKTOK + '/video/' + tid);
      }
    };
    el.addEventListener('click', act);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') act(e); });
  });
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'offline-pill'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2200);
}

/* ---------- صفحة الصف: تابين للترم ---------- */
function openGrade(grade) {
  state.grade = grade;
  state.gterm = '';
  renderGrade();
  go('grade');
}

function renderGrade() {
  const g = state.grade;
  const list = GROUPS.filter(x => g === '__none' ? !x.g : x.g === g);
  const title = $('#gradeTitle'); if (title) title.textContent = g === '__none' ? 'من غير صف' : (g || 'الصفوف');
  const cnt = $('#gradeCount'); if (cnt) cnt.textContent = AR_NUM(list.length) + ' مادة';

  const tabs = g === '__none'
    ? [['all', 'كل العناصر', list.length]]
    : BUCKETS.map(([k, label, f]) => [k, label, list.filter(f).length]);
  if (!state.gterm || !tabs.some(t => t[0] === state.gterm)) state.gterm = tabs.length ? tabs[0][0] : 't1';

  const box = $('#gradeTerms');
  if (box) {
    box.innerHTML = tabs.map(([k, label, n]) =>
      `<button class="chip term${state.gterm === k ? ' on' : ''}" data-gterm="${k}">${esc(label)} ${AR_NUM(n)}</button>`
    ).join('');
    $$('.chip', box).forEach(b => b.addEventListener('click', () => {
      state.gterm = b.dataset.gterm; renderGrade();
    }));
  }

  let shown = list;
  if (g !== '__none') {
    const b = BUCKETS.find(x => x[0] === state.gterm);
    if (b) shown = list.filter(b[2]);
  }
  const gl = $('#gradeList');
  if (gl) {
    gl.innerHTML = shown.map(x => cardHTML(x, false)).join('');
    bindCards(gl);
  }
  const ge = $('#gradeEmpty'); if (ge) ge.hidden = shown.length > 0;
  const back = $('#gradeBack');
  if (back) back.onclick = () => go('home');
}

/* ---------- navigation ---------- */
function go(tab) {
  state.tab = tab;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'lib') renderLib();
  if (tab === 'grade') renderGrade();
}

/* ---------- init ---------- */
function initNav() {
  $$('.tab').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.kind) { state.kind = b.dataset.kind; state.grade = ''; state.term = ''; state.q = ''; $('#libSearch').value = ''; renderFilters(); }
    if (b.dataset.tt) setVidSource('tt');
    go(b.dataset.goto);
  }));
  const secbar = $('#secbar');
  if (secbar) secbar.addEventListener('click', e => {
    const b = e.target.closest('.secbar-item');
    if (!b) return;
    $$('.secbar-item').forEach(x => x.classList.toggle('on', x === b));
    const s = b.dataset.sec;
    if (s === 'grades') {
      const g = $('#homeGrades');
      if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (s === 'notes' || s === 'exams') {
      state.kind = s === 'notes' ? 'مذكرات وملازم' : 'نماذج امتحانات';
      state.grade = ''; state.term = ''; state.q = '';
      const ls = $('#libSearch'); if (ls) ls.value = '';
      renderFilters(); go('lib'); return;
    }
    if (s === 'rev') { state.rev = true; state.kind = ''; state.grade = ''; state.term = ''; state.q = ''; const ls = $('#libSearch'); if (ls) ls.value = ''; renderFilters(); go('lib'); return; }
    if (s === 'tt') { setVidSource('tt'); go('vid'); return; }
    go(s);
  });
  const homeGo = e => {
    state.q = e.target.value.trim();
    $('#libSearch').value = state.q;
    renderLib();
    if (state.q) go('lib');
  };
  $('#homeSearch').addEventListener('change', homeGo);
  $('#homeSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); homeGo(e); e.target.blur(); } });
  $('#homeSearch').addEventListener('search', e => { if (!e.target.value) { state.q = ''; $('#libSearch').value = ''; renderLib(); } });
  $('#libSearch').addEventListener('input', e => { state.q = e.target.value; renderLib(); });
  $('#clearFilters').addEventListener('click', () => {
    state.q = ''; state.grade = ''; state.kind = ''; state.rev = false; state.term = '';
    $('#libSearch').value = ''; $('#homeSearch').value = '';
    renderFilters(); renderLib();
  });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  $('#waBtn').href = WA;
  const allBtn = $('#vidAll'); if (allBtn) allBtn.href = CHANNEL;
  $('#shareBtn').addEventListener('click', () => shareLink('تطبيق مذكرة التفوق — ملازم ونماذج رياضيات', APP_BASE));
}


/* ---------- welcome message + voice ---------- */
const WELCOME_KEY = 'mt_welcome_seen';
const PLAYED_KEY = 'mt_welcome_played';
const WELCOME_TEXT = 'أهلاً بكم في تطبيق مذكرة التفوق، مع الأستاذ السيد الأعرج.';
const WELCOME_AUDIO = 'welcome.mp3';

function showWelcome() {
  const w = $('#welcome');
  if (!w) return;
  w.hidden = false;
  document.body.style.overflow = 'hidden';
}
function hideWelcome(mark) {
  const w = $('#welcome');
  if (!w) return;
  w.hidden = true;
  document.body.style.overflow = '';
  if (mark) { try { localStorage.setItem(WELCOME_KEY, '1'); } catch (e) { } }
}
function playedThisSession() {
  try { return sessionStorage.getItem(PLAYED_KEY) === '1'; } catch (e) { return false; }
}
function markPlayed() {
  try { sessionStorage.setItem(PLAYED_KEY, '1'); } catch (e) { }
}
function arabicVoice() {
  if (!('speechSynthesis' in window)) return null;
  let vs = [];
  try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { return null; }
  const ar = vs.filter(v => /^ar/i.test(v.lang || ''));
  return ar.find(v => /ar[-_]EG/i.test(v.lang)) || ar.find(v => /ar[-_]SA/i.test(v.lang)) || ar[0] || null;
}
let welcomeAudioFailed = false;
function welcomeAudioEl() {
  let au = $('#welcomeAudio');
  if (!au) {
    au = document.createElement('audio');
    au.id = 'welcomeAudio';
    au.preload = 'none';
    au.src = WELCOME_AUDIO;
    au.hidden = true;
    document.body.appendChild(au);
  }
  if (!au.dataset.bound) {
    au.dataset.bound = '1';
    au.addEventListener('error', () => { welcomeAudioFailed = true; });
  }
  return au;
}
function speakWithDevice() {
  if (!('speechSynthesis' in window)) return false;
  try {
    const u = new SpeechSynthesisUtterance(WELCOME_TEXT);
    u.lang = 'ar-EG';
    u.rate = 0.94;
    u.pitch = 1;
    const v = arabicVoice();
    if (v) { u.voice = v; u.lang = v.lang || 'ar-EG'; }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    markPlayed();
    return true;
  } catch (e) { return false; }
}
/* تشغيل فوري عند فتح التطبيق؛ لو المتصفح رفض، بنجرب تاني عند أول تفاعل */
function tryWelcomeAudio(force) {
  if (!force && playedThisSession()) return false;
  if (WELCOME_AUDIO && !welcomeAudioFailed) {
    try {
      const au = welcomeAudioEl();
      if (!au.paused && !au.ended) return true;
      if (au.ended || au.currentTime > 0) au.currentTime = 0;
      const p = au.play();
      if (p && p.then) {
        p.then(() => { markPlayed(); }).catch(err => {
          if (err && err.name === 'NotAllowedError') { armFirstGesture(); return; }
          welcomeAudioFailed = true;
          speakWithDevice();
        });
      }
      return true;
    } catch (e) { welcomeAudioFailed = true; }
  }
  return speakWithDevice();
}
let firstGestureArmed = false;
function armFirstGesture() {
  if (firstGestureArmed) return;
  firstGestureArmed = true;
  const evs = ['touchstart', 'pointerdown', 'click', 'scroll', 'keydown'];
  const fire = () => {
    evs.forEach(ev => document.removeEventListener(ev, fire));
    firstGestureArmed = false;
    tryWelcomeAudio(false);
  };
  evs.forEach(ev => document.addEventListener(ev, fire, { passive: true, once: true }));
}
function toggleWelcomeAudio() {
  const au = WELCOME_AUDIO ? welcomeAudioEl() : null;
  if (au && !au.paused) { try { au.pause(); au.currentTime = 0; } catch (e) { } return; }
  if ('speechSynthesis' in window && window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
  tryWelcomeAudio(true);
}
function initWelcome() {
  $('#welcomeStart').addEventListener('click', () => hideWelcome(true));
  $('#welcomeSearch').addEventListener('click', () => {
    hideWelcome(true);
    go('home');
    setTimeout(() => {
      const s = $('#homeSearch');
      if (s) { s.scrollIntoView({ block: 'center', behavior: 'smooth' }); s.focus(); }
    }, 80);
  });
  const listen = $('#welcomeListen');
  if (listen) listen.addEventListener('click', e => { e.preventDefault(); toggleWelcomeAudio(); });
  const barListen = $('#welcomeBarListen');
  if (barListen) barListen.addEventListener('click', () => toggleWelcomeAudio());
  const again = $('#welcomeAgain');
  if (again) again.addEventListener('click', () => showWelcome());
  const listenAgain = $('#listenAgain');
  if (listenAgain) listenAgain.addEventListener('click', () => toggleWelcomeAudio());
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (e) { }
    window.speechSynthesis.onvoiceschanged = () => { try { window.speechSynthesis.getVoices(); } catch (e) { } };
  }
  /* محاولة تشغيل فورية + محاولات تانية لما الصفحة ترجع تبان */
  tryWelcomeAudio(false);
  window.addEventListener('pageshow', () => tryWelcomeAudio(false));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tryWelcomeAudio(false);
  });
  let seen = false;
  try { seen = localStorage.getItem(WELCOME_KEY) === '1'; } catch (e) { }
  if (!seen) setTimeout(showWelcome, 700);
}


/* ---------- المساعد (بحث محلي) ---------- */
const ASSIST_GREETING = 'أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟';
const ASSIST_CHIPS = ['مذكرة أولى إعدادي', 'نماذج تالتة إعدادي', 'تقييمات وزارية', 'فيديوهات الشرح', 'حل الكتب'];
const ASSIST_KIND = [
  { re: /(مذكر|ملزم|ملازم|ملزمه|مذكره)/, kind: 'مذكرات وملازم' },
  { re: /(نموذج|نماذج|امتحان|امتحانات|استرشادي|استرشاديه)/, kind: 'نماذج امتحانات' },
  { re: /(تقييم|تقييمات)/, kind: 'تقييمات وزارية' },
  { re: /(حل|حلول|اجاب|اجابه|اجابات)/, kind: 'حل الكتب' },
  { re: /(فيديو|فيديوهات|شرح|يوتيوب)/, kind: '__video' },
  { re: /(كتاب|كتب|الوزاره|الوزارة)/, kind: 'كتب الوزارة' }
];

function assistIntent(q) {
  const n = norm(q);
  let kind = '';
  for (const k of ASSIST_KIND) { if (k.re.test(n)) { kind = k.kind; break; } }
  let grade = '';
  for (const g of GRADE_ORDER) {
    const gn = norm(g);
    const parts = gn.split(' ').filter(p => p.length > 2);
    if (n.includes(gn) || (parts.length && parts.every(p => n.includes(p)))) { grade = g; break; }
  }
  const words = n.split(' ').filter(w => w.length > 2 && !/^(في|من|على|عن|لو|مع|هو|هي|ايه|إيه|عايز|عاوز|محتاج)$/.test(w));
  return { kind, grade, words };
}

function assistSearch(q) {
  const { kind, grade, words } = assistIntent(q);
  const videoMode = kind === '__video';
  if (videoMode) {
    return DATA.videos.map(v => {
      let s = 1;
      const tn = norm(v.t);
      if (grade && tn.includes(norm(grade))) s += 6;
      for (const w of words) if (tn.includes(w)) s += 2;
      return { it: v, s, video: true };
    }).sort((x, y) => y.s - x.s || (y.it.d || '').localeCompare(x.it.d || '')).slice(0, 5);
  }
  const pool = GROUPS.map(g => ({ group: g }));
  const out = [];
  for (const entry of pool) {
    const it = entry.group || entry.video;
    const hay = norm([it.t, it.g, it.k, it.term].join(' '));
    let s = 0;
    const tn = norm(it.t);
    if (grade) {
      const gn = norm(grade);
      if (tn.includes(gn)) s += 7;
      else {
        const other = GRADE_ORDER.find(g => norm(g) !== gn && tn.includes(norm(g)));
        if (other) s -= 4;
        else if (it.g && norm(it.g) === gn) s += 3;
      }
    }
    if (kind && !videoMode && it.k === kind) s += 4;
    for (const w of words) {
      if (hay.includes(w)) s += 2;
      if (tn.startsWith(w)) s += 2;
    }
    if (s > 0) out.push({ it, s, video: videoMode });
  }
  out.sort((x, y) => y.s - x.s || (y.it.d || '').localeCompare(x.it.d || ''));
  return out.slice(0, 5);
}

function assistBot(text) {
  const log = $('#assistLog');
  const d = document.createElement('div');
  d.className = 'amsg bot';
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function assistUser(text) {
  const log = $('#assistLog');
  const d = document.createElement('div');
  d.className = 'amsg user';
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function assistResults(list) {
  const log = $('#assistLog');
  list.forEach(r => {
    const it = r.it;
    const b = document.createElement('button');
    b.className = 'acard';
    const meta = r.video ? 'فيديو شرح' : [it.k, it.g].filter(Boolean).join(' · ');
    b.innerHTML = '<img src="' + esc(it.img || 'icon-192.png') + '" alt="" loading="lazy"><div><strong>' +
      esc(it.t) + '</strong><small>' + esc(meta) + '</small></div>';
    b.addEventListener('click', () => {
      if (r.video) { window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(it.id), '_blank', 'noopener'); return; }
      closeAssist();
      openSheet(it);
    });
    log.appendChild(b);
  });
  log.scrollTop = log.scrollHeight;
}
function assistAsk(q) {
  const text = (q || '').trim();
  if (!text) return;
  assistUser(text);
  const res = assistSearch(text);
  if (res.length) {
    assistBot(res.length === 1 ? 'لقيت ده:' : 'أقرب ' + AR_NUM(res.length) + ' نتائج:');
    assistResults(res);
  } else {
    assistBot('مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:');
    const log = $('#assistLog');
    const wrap = document.createElement('div');
    wrap.className = 'assist-chips';
    wrap.style.padding = '0';
    GRADE_ORDER.forEach(g => {
      const b = document.createElement('button');
      b.textContent = g;
      b.addEventListener('click', () => assistAsk(g));
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }
}
function openAssist() {
  const p = $('#assist');
  if (!p) return;
  p.hidden = false;
  if (!p.dataset.greet) {
    p.dataset.greet = '1';
    assistBot(ASSIST_GREETING);
    const chips = $('#assistChips');
    chips.innerHTML = '';
    ASSIST_CHIPS.forEach(t => {
      const b = document.createElement('button');
      b.textContent = t;
      b.addEventListener('click', () => assistAsk(t));
      chips.appendChild(b);
    });
    tryWelcomeAudio(false);
  }
  setTimeout(() => { const i = $('#assistInput'); if (i) i.focus(); }, 120);
}
function closeAssist() {
  const p = $('#assist');
  if (p) p.hidden = true;
}
function initAssist() {
  const fab = $('#assistFab');
  if (!fab) return;
  fab.addEventListener('click', () => { $('#assist').hidden ? openAssist() : closeAssist(); });
  $('#assistClose').addEventListener('click', closeAssist);
  $('#assistForm').addEventListener('submit', e => {
    e.preventDefault();
    const i = $('#assistInput');
    assistAsk(i.value);
    i.value = '';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAssist(); });
}

function initInstall() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferredPrompt = e;
    $('#installCard').hidden = false; $('#installTop').hidden = false;
  });
  const doInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) { }
    deferredPrompt = null;
    $('#installCard').hidden = true; $('#installTop').hidden = true;
  };
  $('#installBtn').addEventListener('click', doInstall);
  $('#installTop').addEventListener('click', doInstall);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS && !standalone) {
    $('#installCard').hidden = false;
    $('#installCard').querySelector('strong').textContent = 'ثبّت التطبيق على شاشتك';
    $('#installCard').querySelector('span').textContent = 'من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية';
    $('#installBtn').textContent = 'تمام';
    $('#installBtn').onclick = () => { $('#installCard').hidden = true; };
  }
}

function initOnline() {
  const pill = $('#offlinePill');
  const upd = () => { pill.hidden = navigator.onLine; };
  window.addEventListener('online', upd);
  window.addEventListener('offline', upd);
  upd();
}

function initPhoto() {
  ['#heroPhoto', '#heroPhoto2'].forEach(sel => {
    const img = $(sel);
    if (!img) return;
    img.addEventListener('load', () => {
      img.hidden = false;
      const ini = img.parentElement.querySelector('.hero-initial');
      if (ini) ini.style.display = 'none';
    });
    img.addEventListener('error', () => { img.hidden = true; });
  });
}

function initTikTok() {
  const chips = $('#srcChips');
  if (chips) chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) setVidSource(b.dataset.src);
  });
}

/* ---------- إشعارات المحتوى الجديد (بدون سيرفر: فحص + إشعار محلي) ---------- */
function seenLoad() {
  try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null') || null; } catch (e) { return null; }
}
function seenSave(o) { try { localStorage.setItem(NOTIF_KEY, JSON.stringify(o)); } catch (e) { } }
function notifEnabled() { try { return localStorage.getItem(NOTIF_ON) === '1'; } catch (e) { return false; } }
function notifSet(on) { try { localStorage.setItem(NOTIF_ON, on ? '1' : '0'); } catch (e) { } }

function latestOf() {
  const items = DATA.items || [], vids = DATA.videos || [], tgs = DATA.tg || [];
  return {
    item: items.reduce((m, x) => (x.d && x.d > m ? x.d : m), ''),
    video: vids.reduce((m, x) => (x.id && Number(x.id) > Number(m || 0) ? String(x.id) : m), ''),
    tg: tgs.reduce((m, x) => (x.id && Number(x.id) > Number(m || 0) ? String(x.id) : m), ''),
    at: Date.now()
  };
}

async function showLocalNotif(title, body) {
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'ar', dir: 'rtl', data: { url: './' } });
    return true;
  } catch (e) {
    try { new Notification(title, { body, icon: 'icon-192.png' }); return true; } catch (e2) { return false; }
  }
}

function updateNotifUI() {
  const b = $('#notifBtn'), st = $('#notifState');
  if (!b) return;
  if (nativeApp()) {
    let nOn = false;
    try { nOn = !!window.MozkratNative.notifOn(); } catch (e) { }
    b.classList.toggle('on', nOn);
    const bn = $('#notifBanner');
    if (bn) {
      let hd = false;
      try { hd = localStorage.getItem('mt_notif_hide') === '1'; } catch (e) { }
      bn.hidden = nOn || hd;
    }
    const cb2 = $('#openChromeBtn'); if (cb2) cb2.hidden = true;
    if (st) st.textContent = nOn
      ? 'مفعّلة — هيوصلك تنبيه بأي جديد'
      : 'مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات';
    return;
  }
  const osOk = osReady();
  const osOn = osOk && !!(window.__OS.User.PushSubscription.optedIn && window.__OS.User.PushSubscription.id);
  const hasNotif = ('Notification' in window) || osOk;
  const permOk = (typeof Notification === 'undefined') || Notification.permission === 'granted';
  /* لو OneSignal شغال، الحالة الحقيقية هي وجود اشتراك فعلي — مش الإذن بس */
  const on = (osOk ? osOn : notifEnabled()) && hasNotif && permOk;
  b.classList.toggle('on', !!on);
  const banner = $('#notifBanner');
  if (banner) {
    let hide = false;
    try { hide = localStorage.getItem('mt_notif_hide') === '1'; } catch (e) { }
    banner.hidden = !!on || hide;
  }
  const chromeBtn = $('#openChromeBtn');
  if (chromeBtn) chromeBtn.hidden = true;
  if (st) {
    if (inAppBrowser() && !on) {
      st.textContent = 'التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات';
      if (chromeBtn) chromeBtn.hidden = false;
      return;
    }
    if (!hasNotif) {
      st.textContent = inAppBrowser()
        ? 'التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات'
        : 'المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم';
      if (chromeBtn) chromeBtn.hidden = false;
    }
    else if (typeof Notification !== 'undefined' && Notification.permission === 'denied') st.textContent = 'الإشعارات مرفوضة من إعدادات المتصفح';
    else if (permOk && osOk && !osOn) st.textContent = 'الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك';
    else st.textContent = on ? 'مفعّلة — هيوصلك تنبيه بأي جديد' : 'اضغط للتفعيل — خبر أو فيديو أو منشور جديد';
  }
}

/* بيقارن اللي وصل جديد بآخر مرة فتح، وبيبعت إشعار لو فيه جديد */
function checkNewContent() {
  const cur = latestOf();
  const prev = seenLoad();
  if (!prev) { seenSave(cur); SEEN_D = ''; return; }
  SEEN_D = prev.item || '';
  const items = (DATA.items || []).filter(x => x.d && prev.item && x.d > prev.item).length;
  const vids = (DATA.videos || []).filter(x => x.id && Number(x.id) > Number(prev.video || 0)).length;
  const tgs = (DATA.tg || []).filter(x => x.id && Number(x.id) > Number(prev.tg || 0)).length;
  const bits = [];
  if (items) bits.push(AR_NUM(items) + ' ملف جديد');
  if (vids) bits.push(AR_NUM(vids) + ' فيديو جديد');
  if (tgs) bits.push(AR_NUM(tgs) + ' منشور جديد');
  if (bits.length && notifEnabled() && Notification.permission === 'granted') {
    showLocalNotif('مذكرة التفوق — جديد', bits.join(' · '));
  }
  seenSave(cur);
}

function gaEvent(name, params) {
  try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) { }
}

function inAppBrowser() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|TikTok|Twitter|Snapchat|; wv\)/i.test(ua);
}

/* التطبيق الأندرويد (مذكرة التفوق) بيحط MozkratNative جوه الصفحة */
function nativeApp() {
  return !!(window.MozkratNative && typeof window.MozkratNative.notifOn === 'function');
}

function waitForOS(ms) {
  return new Promise(resolve => {
    const t0 = Date.now();
    (function tick() {
      if (window.__OS) return resolve(window.__OS);
      if (Date.now() - t0 > (ms || 6000)) return resolve(null);
      setTimeout(tick, 250);
    })();
  });
}

function osReady() {
  const o = window.__OS;
  return !!(o && o.User && o.User.PushSubscription);
}

function initNotif() {
  const b = $('#notifBtn');
  if (b) b.addEventListener('click', async () => {
    if (nativeApp()) {
      let nOn = false;
      try { nOn = !!window.MozkratNative.notifOn(); } catch (e) { }
      if (nOn) { try { window.MozkratNative.testNotif(); } catch (e) { } toast('الإشعارات شغالة — بعتنالك تجربة'); }
      else { try { window.MozkratNative.requestNotif(); } catch (e) { } setTimeout(updateNotifUI, 1200); }
      return;
    }
    /* لو OneSignal جاهز: اشتراك push حقيقي بيوصل والتطبيق مقفول */
    const os = await waitForOS(8000);
    if (!('Notification' in window) && !os) {
      const inApp = inAppBrowser();
      gaEvent('notif_unsupported', { reason: inApp ? 'inapp' : 'unsupported', ua: navigator.userAgent.slice(0, 90) });
      updateNotifUI();
      if (!inApp) toast('المتصفح ده مش بيدعم الإشعارات — جرّب كروم');
      return;
    }
    if (os) {
      try {
        await os.Notifications.requestPermission();
        await os.User.PushSubscription.optIn();
        let subId = '';
        for (let i = 0; i < 12; i++) {
          subId = (os.User && os.User.PushSubscription && os.User.PushSubscription.id) || '';
          if (subId) break;
          await new Promise(r => setTimeout(r, 700));
        }
        if (!subId) throw new Error('no subscription id');
        notifSet(true);
        updateNotifUI();
        gaEvent('notif_subscribe', { method: 'onesignal' });
        toast('تم تفعيل الإشعارات');
        return;
      } catch (e) {
        console.warn('onesignal subscribe failed', e);
        gaEvent('notif_error', { reason: String((e && e.message) || e).slice(0, 90), perm: (typeof Notification !== 'undefined' ? Notification.permission : 'n/a') });
        const st = $('#notifState');
        if (st) st.textContent = 'الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني';
        const cb = $('#openChromeBtn'); if (cb) cb.hidden = false;
        toast('مش قدرنا نفعّل الإشعارات — جرّب من كروم');
        return;
      }
    }
    if (Notification.permission === 'denied') { toast('الإشعارات مرفوضة — فعّلها من إعدادات المتصفح'); return; }
    if (notifEnabled()) { notifSet(false); updateNotifUI(); toast('الإشعارات اتقفلت'); return; }
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      notifSet(true);
      updateNotifUI();
      showLocalNotif('تم تفعيل الإشعارات', 'هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.');
    } else { updateNotifUI(); }
  });
  const bb = $('#notifBannerBtn');
  if (bb) bb.addEventListener('click', () => { const btn = $('#notifBtn'); if (btn) btn.click(); });
  const bx = $('#notifBannerClose');
  if (bx) bx.addEventListener('click', () => {
    try { localStorage.setItem('mt_notif_hide', '1'); } catch (e) { }
    const banner = $('#notifBanner'); if (banner) banner.hidden = true;
    gaEvent('notif_banner_dismiss');
  });
  gaEvent('app_open');
  waitForOS(8000).then(os => { if (os) updateNotifUI(); });
  updateNotifUI();
}

function initTheme() {
  const KEY = 'mt_theme';
  const apply = t => {
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
  };
  let saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (e) { }
  if (!saved) { try { saved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { saved = 'light'; } }
  const meta = document.querySelector('meta[name="theme-color"]');
  const paint = t => {
    apply(t);
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1a14' : '#0B3D2E');
    const b = $('#themeBtn');
    if (b) {
      const dark = t === 'dark';
      b.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
      b.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
      b.classList.toggle('on', dark);
    }
  };
  paint(saved);
  /* لو المستخدم مختارش بنفسه، بنتبع إعداد النظام لحظة بلحظة */
  try {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSys = e => { let s2 = ''; try { s2 = localStorage.getItem(KEY) || ''; } catch (er) { } if (!s2) paint(e.matches ? 'dark' : 'light'); };
    if (mq.addEventListener) mq.addEventListener('change', onSys);
    else if (mq.addListener) mq.addListener(onSys);
  } catch (e) { }
  const btn = $('#themeBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = dark ? 'light' : 'dark';
    paint(next);
    try { localStorage.setItem(KEY, next); } catch (e) { }
  });
}

/* ---------- شريط «فيه تحديث» ---------- */
function showUpdateBar() {
  let bar = document.getElementById('updateBar');
  if (bar) return bar;
  let seen = '';
  try { seen = localStorage.getItem('updBarFor') || ''; } catch (e) { }
  if (seen && seen === VERSION) return null;   /* اتحدّث خلاص: مايتكررش */
  bar = document.createElement('button');
  bar.id = 'updateBar';
  bar.type = 'button';
  bar.textContent = 'فيه تحديث جديد للتطبيق — اضغط للتحديث';
  bar.setAttribute('style', [
    'position:sticky', 'top:calc(var(--safe-t, 0px) + 55px)', 'z-index:39',
    'display:block', 'width:100%', 'margin:0',
    'padding:12px 16px', 'border:0', 'border-bottom:2px solid #c8a34a',
    'border-radius:0', 'cursor:pointer',
    'background:#1b7f4b', 'color:#fff',
    'font:600 14px/1.5 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif',
    'direction:rtl', 'text-align:center', 'box-shadow:none'
  ].join(';'));
  bar.addEventListener('click', () => {
    try { localStorage.setItem('updBarFor', VERSION); } catch (e) { }
    bar.textContent = 'بنحدّث…';
    try { location.reload(); } catch (e) { location.href = './'; }
  });
  /* شريط داخل الصفحة تحت الهيدر — بياخد مكانه في التدفّق فمستحيل يغطّي أي محتوى */
  const hdr = document.querySelector('header.topbar');
  if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
  else { const b = document.body || document.documentElement; b.insertBefore(bar, b.firstChild); }
  return bar;
}

/* ---------- Service Worker + التحديث التلقائي ---------- */
const SW_CHECK_MS = 5 * 60 * 1000;   /* فحص إصدار جديد كل ٥ دقايق + كل مرة التطبيق يتفتح */

function initSW() {
  if (!('serviceWorker' in navigator)) return;

  let reloading = false;
  let swVerSeen = '';
  const hadController = !!navigator.serviceWorker.controller;

  /* نسأل الـSW الشغال عن إصداره (مضمون أكتر من الرسالة اللي ممكن تتوه) */
  const askSwVersion = () => new Promise(resolve => {
    const sw = navigator.serviceWorker.controller;
    if (!sw) return resolve('');
    try {
      const ch = new MessageChannel();
      const t = setTimeout(() => resolve(''), 1500);
      ch.port1.onmessage = ev => {
        clearTimeout(t);
        const d = ev.data;
        resolve(d && d.version ? String(d.version) : '');
      };
      sw.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
    } catch (e) { resolve(''); }
  });

  /* الـSW بيقول إصداره لما يتفعّل */
  navigator.serviceWorker.addEventListener('message', ev => {
    const d = ev.data;
    if (d && d.type === 'SW_UPDATED' && d.version) swVerSeen = String(d.version);
  });

  /* إصدار جديد خد السيطرة: لو الشاشة مش ظاهرة نعمل تحديث فورًا، غير كده نعرض شريط */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    setTimeout(async () => {
      /* الصفحة اللي مفتوحة أصلاً على آخر إصدار: مفيش داعي لأي تحديث */
      const swv = (await askSwVersion()) || swVerSeen;
      if (swv && swv === VERSION) { reloading = false; return; }
      try { location.reload(); } catch (e) { } return;
      showUpdateBar();
    }, 800);
  });

  /* لو المستخدم ساب التطبيق والشريط ظاهر: نحدّث واحنا بعيد */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && document.getElementById('updateBar')) { try { location.reload(); } catch (e) { } }
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar();
      const check = () => {
        if (document.hidden) return;
        reg.update().catch(() => { });
        if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar();
      };
      check();                                   /* أول ما التطبيق يفتح */
      setInterval(check, SW_CHECK_MS);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      window.addEventListener('online', check);
    } catch (e) { }
  });
}



/* ---------- صف «تحديث التطبيق» في صفحة تواصل ---------- */
function initAppUpdate() {
  const row = document.getElementById('updRow');
  const st = document.getElementById('updState');
  const ti = document.getElementById('updTitle');
  const ch = document.getElementById('updChev');
  if (!row || !st) return;
  const L = {
    ar: { need: 'حمّل التحديث', cur: 'الإصدار الحالي', latest: 'أحدث إصدار متاح', ok: 'التطبيق محدّث', err: 'تعذّر قراءة بيانات الإصدار', title: 'تحديث التطبيق' },
    en: { need: 'Download update', cur: 'Current version', latest: 'Latest version', ok: 'App is up to date', err: 'Could not read version data', title: 'App update' },
    tr: { need: 'Güncellemeyi indir', cur: 'Geçerli sürüm', latest: 'En son sürüm', ok: 'Uygulama güncel', err: 'Sürüm bilgisi okunamadı', title: 'Uygulama güncellemesi' },
    fr: { need: 'Télécharger la mise à jour', cur: 'Version actuelle', latest: 'Dernière version', ok: 'Application à jour', err: 'Données de version illisibles', title: 'Mise à jour de l’application' },
    de: { need: 'Update herunterladen', cur: 'Aktuelle Version', latest: 'Neueste Version', ok: 'App ist aktuell', err: 'Versionsdaten nicht lesbar', title: 'App-Update' }
  };
  const lang = (window.MT_I18N && window.MT_I18N.lang) || document.documentElement.lang || 'ar';
  const T = L[String(lang).slice(0, 2)] || L.ar;
  const cmp = (a, b) => {
    const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(A.length, B.length); i++) { const x = A[i] || 0, y = B[i] || 0; if (x !== y) return x - y; }
    return 0;
  };
  const m = (navigator.userAgent || '').match(/MozkratApp\/([0-9.]+)/);
  const inApp = !!m;
  const cur = m ? m[1] : '';
  ti.textContent = T.title;
  fetch('appversion.json?t=' + Date.now(), { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(j => {
      const latest = j && j.app ? String(j.app) : '';
      if (!latest) { st.textContent = T.err; return; }
      const needs = inApp && cur && cmp(cur, latest) < 0;
      row.href = 'mozkrat.apk';
      if (needs) {
        row.classList.add('upd-available');
        ti.textContent = T.need;
        st.textContent = T.cur + ': ' + cur + ' — ' + T.latest + ': ' + latest;
        if (ch) ch.textContent = '⬇';
      } else {
        row.classList.add('upd-ok');
        st.textContent = (inApp ? T.ok : T.cur + ': ' + latest) + (inApp ? ' — ' + T.cur + ': ' + (cur || latest) : '');
        if (ch) ch.textContent = '✓';
      }
    })
    .catch(() => { st.textContent = T.err; });
}
window.initAppUpdate = initAppUpdate;

/* ---------- إعلانات Adsterra: بانرات فقط (بدون popup ولا interstitial) ---------- */
const AD_ZONES = {
  small: { key: 'fc1887855fbd6b013a2567d2b6290d4e', width: 320, height: 50 },
  square: { key: 'e532d3e1088ea5091941e89f74a1329a', width: 300, height: 250 }
};
/* البانر دايمًا من الرابط المباشر، حتى لو التطبيق شغّال من ملفات محلية،
   عشان شبكة الإعلانات تاخد referrer https حقيقي */

function mountAdSlot(slot) {
  if (!slot || slot.dataset.loaded) return;
  if (slot.closest('#welcome, .welcome, #splash, .splash, #loading, .loading')) { slot.hidden = true; return; }
  const z = AD_ZONES[slot.dataset.size || 'small'];
  if (!z || !z.key) { slot.hidden = true; return; }
  slot.dataset.loaded = '1';

  /* Adsterra tag runs directly in this page, not in a wrapper iframe. */
  window.atOptions = {
    key: z.key,
    format: 'iframe',
    height: z.height,
    width: z.width,
    params: {}
  };
  const tag = document.createElement('script');
  tag.type = 'text/javascript';
  tag.setAttribute('data-cfasync', 'false');
  tag.src = `https://bauval.org/22/${z.key}`;
  slot.appendChild(tag);

  let tries = 0;
  const check = () => {
    tries++;
    const filled = !!slot.querySelector('iframe[src], img, ins');
    if (filled) { slot.hidden = false; slot.dataset.empty = ''; return; }
    if (tries >= 10) { slot.hidden = true; slot.dataset.empty = '1'; return; }
    setTimeout(check, 3000);
  };
  setTimeout(check, 3000);
}
/* بانر واحد في آخر محتوى كل صفحة (المكتبة/الفيديوهات/الصف/تواصل) قبل الفوتر */
function ensureViewAds() {
  ['lib', 'vid', 'grade', 'me'].forEach((id) => {
    const v = document.getElementById('view-' + id);
    if (!v) return;
    if (!v.querySelector('.ad-slot[data-ad="view-' + id + '"]')) {
      const d = document.createElement('div');
      d.className = 'ad-slot';
      d.setAttribute('data-ad', 'view-' + id);
      d.setAttribute('data-size', 'small');
      v.appendChild(d);
    }
    if (!v.querySelector('.ad-slot[data-ad="view-top-' + id + '"]')) {
      const t = document.createElement('div');
      t.className = 'ad-slot';
      t.setAttribute('data-ad', 'view-top-' + id);
      t.setAttribute('data-size', 'small');
      v.insertBefore(t, v.firstChild);
    }
  });
}
function initAds() {
  try { ensureViewAds(); } catch (e) { }
  const slots = Array.from(document.querySelectorAll('.ad-slot'));
  if (!slots.length) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { mountAdSlot(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '250px 0px' });
    slots.forEach((s) => io.observe(s));
  } else {
    slots.forEach(mountAdSlot);
  }
}
window.initAds = initAds;

/* ================= أدوات: آلة حاسبة + متوسط/وسيط/منوال/انحراف معياري =================
   كل الحساب بيتم محلي جوه التطبيق — مفيش أي طلب على الإنترنت. */
const CALC = { e: '', last: '', done: false, bad: false };

/* ---------- حفظ ذاكرة الخانات على الجهاز ---------- */
const STORE = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};
const CALC_KEY = 'mt_calc_v1';
const STATS_KEY = 'mt_stats_v1';

function calcSave() { STORE.set(CALC_KEY, { e: CALC.e, last: CALC.last, done: CALC.done }); }
function calcRestore() {
  const d = STORE.get(CALC_KEY, null);
  if (d && typeof d.e === 'string') {
    CALC.e = d.e;
    CALC.last = typeof d.last === 'string' ? d.last : '';
    CALC.done = !!d.done;
    CALC.bad = false;
  }
}

function calcClean(s) {
  return String(s == null ? '' : s)
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/٫/g, '.')
    .replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/π/g, 'pi')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

const CALC_FUNCS = { sqrt: 1, cbrt: 1, sin: 1, cos: 1, tan: 1, log: 1, ln: 1 };

function calcAutoClose(e) {
  const open = (e.match(/\(/g) || []).length;
  const close = (e.match(/\)/g) || []).length;
  return e + ')'.repeat(Math.max(0, open - close));
}

function calcEval(expr) {
  /* الفاصلة العربية أو الإنجليزية في الآلة الحاسبة = فاصلة عشرية (2,5 = 2.5) */
  const t = calcClean(expr).replace(/[،,]/g, '.');
  const toks = [];
  let i = 0;
  const isNum = ch => (ch >= '0' && ch <= '9') || ch === '.';
  const pushNum = num => {
    const prev = toks[toks.length - 1];
    if (prev && (prev.n !== undefined || prev.o === ')' || prev.o === '!')) toks.push({ o: '*' });
    toks.push({ n: num });
  };
  while (i < t.length) {
    const ch = t[i];
    if (ch === ' ') { i++; continue; }
    if (isNum(ch)) {
      let j = i;
      while (j < t.length && isNum(t[j])) j++;
      const num = parseFloat(t.slice(i, j));
      if (!isFinite(num)) throw new Error('رقم غير صحيح');
      pushNum(num);
      i = j; continue;
    }
    if (/[a-z]/i.test(ch)) {
      let j = i;
      while (j < t.length && /[a-z]/i.test(t[j])) j++;
      const name = t.slice(i, j).toLowerCase();
      if (name === 'pi') { pushNum(Math.PI); i = j; continue; }
      if (CALC_FUNCS[name]) {
        const prev = toks[toks.length - 1];
        if (prev && (prev.n !== undefined || prev.o === ')' || prev.o === '!')) toks.push({ o: '*' });
        toks.push({ f: name });
        i = j; continue;
      }
      throw new Error('دالة غير معروفة');
    }
    if (ch === '!') { toks.push({ o: '!' }); i++; continue; }
    if ('+-*/^()'.indexOf(ch) > -1) {
      const prev = toks[toks.length - 1];
      const atStart = !prev || prev.o === '(' || (prev.o && prev.o !== ')');
      if (atStart && (ch === '-' || ch === '+')) {
        if (ch === '-') toks.push({ o: 'u' });
        i++; continue;
      }
      if (ch === '(' && prev && (prev.n !== undefined || prev.o === ')')) toks.push({ o: '*' });
      toks.push({ o: ch });
      i++; continue;
    }
    throw new Error('رمز غير مفهوم');
  }
  if (!toks.length) throw new Error('التعبير فاضي');

  const prec = { u: 4, '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 };
  const right = { '^': 1, u: 1 };
  const precOf = tk => (tk && tk.f ? 5 : (prec[typeof tk === 'string' ? tk : (tk && tk.o)] || 0));
  const asOut = tk => (tk && tk.f ? { f: tk.f } : { o: tk });
  const out = [], ops = [];
  for (const tk of toks) {
    if (tk.n !== undefined) { out.push(tk); continue; }
    if (tk.f) { ops.push(tk); continue; }
    const o = tk.o;
    if (o === '!') { out.push({ o: '!' }); continue; }
    if (o === '(') { ops.push(o); continue; }
    if (o === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') out.push(asOut(ops.pop()));
      if (!ops.length) throw new Error('قوس مش مغلق');
      ops.pop();
      if (ops.length && ops[ops.length - 1].f) out.push(asOut(ops.pop()));
      continue;
    }
    while (ops.length) {
      const top = ops[ops.length - 1];
      if (top === '(') break;
      const p1 = precOf(tk), p2 = precOf(top);
      if (p2 > p1 || (p2 === p1 && !right[o])) out.push(asOut(ops.pop()));
      else break;
    }
    ops.push(o);
  }
  while (ops.length) {
    const top = ops.pop();
    if (top === '(') throw new Error('قوس مش مغلق');
    out.push(asOut(top));
  }

  const st = [];
  const pop = () => { if (!st.length) throw new Error('التعبير ناقص'); return st.pop(); };
  for (const tk of out) {
    if (tk.n !== undefined) { st.push(tk.n); continue; }
    if (tk.f) {
      const v = pop();
      let r;
      if (tk.f === 'sqrt') { if (v < 0) throw new Error('جذر لعدد سالب'); r = Math.sqrt(v); }
      else if (tk.f === 'cbrt') r = Math.cbrt(v);
      else if (tk.f === 'sin') r = Math.sin(v * Math.PI / 180);
      else if (tk.f === 'cos') r = Math.cos(v * Math.PI / 180);
      else if (tk.f === 'tan') {
        const d = ((v % 180) + 180) % 180;
        if (Math.abs(d - 90) < 1e-9) throw new Error('tan مش معرّف');
        r = Math.tan(v * Math.PI / 180);
      }
      else if (tk.f === 'log') { if (v <= 0) throw new Error('اللوغاريتم للأعداد الموجبة بس'); r = Math.log10(v); }
      else if (tk.f === 'ln') { if (v <= 0) throw new Error('اللوغاريتم للأعداد الموجبة بس'); r = Math.log(v); }
      else throw new Error('دالة غير معروفة');
      st.push(r);
      continue;
    }
    if (tk.o === '!') {
      const v = pop();
      if (v < 0 || Math.abs(v - Math.round(v)) > 1e-9) throw new Error('المضروب للأعداد الصحيحة الموجبة بس');
      if (v > 170) throw new Error('الرقم كبير على المضروب');
      let r = 1;
      for (let k = 2; k <= Math.round(v); k++) r *= k;
      st.push(r);
      continue;
    }
    if (tk.o === 'u') { st.push(-pop()); continue; }
    const b = pop(), a = pop();
    let v;
    if (tk.o === '+') v = a + b;
    else if (tk.o === '-') v = a - b;
    else if (tk.o === '*') v = a * b;
    else if (tk.o === '/') { if (b === 0) throw new Error('القسمة على صفر'); v = a / b; }
    else if (tk.o === '^') v = Math.pow(a, b);
    else throw new Error('رمز غير مفهوم');
    st.push(v);
  }
  if (st.length !== 1) throw new Error('التعبير ناقص');
  const r0 = st[0];
  if (!isFinite(r0)) throw new Error('الناتج مش معرّف');
  return r0;
}

function calcFmt(v) {
  if (!isFinite(v)) return 'خطأ';
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e12 || a < 1e-6)) return v.toExponential(6).replace(/\.?0+e/, 'e');
  return String(Math.round(v * 1e10) / 1e10);
}

function calcRender() {
  const ex = $('#calcExpr'), rs = $('#calcRes');
  if (!ex || !rs) return;
  if (CALC.done) {
    ex.textContent = (CALC.last ? CALC.last + ' =' : ' ');
    rs.textContent = CALC.e || '0';
    return;
  }
  ex.textContent = CALC.e || '\u00a0';
  if (CALC.bad) { rs.textContent = 'خطأ'; return; }
  if (!CALC.e) { rs.textContent = '0'; return; }
  try { rs.textContent = calcFmt(calcEval(calcAutoClose(CALC.e))); } catch (err) { rs.textContent = '…'; }
}

const CALC_DEL = ['√(', '∛(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '/100', '^2', '1/('];

function calcPress(k) {
  if (!k) return;
  if (k === 'C') { CALC.e = ''; CALC.last = ''; CALC.done = false; CALC.bad = false; calcSave(); calcSave(); calcRender(); return; }
  if (k === 'DEL') {
    CALC.bad = false;
    if (CALC.done) { CALC.e = ''; CALC.last = ''; CALC.done = false; calcSave(); calcSave(); calcRender(); return; }
    let cut = 1;
    for (const tok of CALC_DEL) { if (CALC.e.slice(-tok.length) === tok) { cut = tok.length; break; } }
    CALC.e = CALC.e.slice(0, -cut);
    calcSave(); calcSave(); calcRender(); return;
  }
  if (k === '=') {
    if (!CALC.e) return;
    try {
      const v = calcEval(calcAutoClose(CALC.e));
      CALC.last = CALC.e;
      CALC.e = calcFmt(v);
      CALC.done = true;
      CALC.bad = false;
    } catch (err) { CALC.bad = true; }
    calcSave(); calcSave(); calcRender(); return;
  }

  CALC.bad = false;
  if (CALC.done) {
    if (/[0-9.]/.test(k) || k === 'π' || /[a-z√∛]/i.test(k)) { CALC.e = ''; CALC.last = ''; }
    CALC.done = false;
  }
  const s = CALC.e;

  /* دوال علمية: بتتكتب زي ما هي والتعبير بيفهمها */
  if (/^(√\(|∛\(|sin\(|cos\(|tan\(|log\(|ln\()$/.test(k)) { CALC.e = s + k; calcSave(); calcRender(); return; }
  if (k === '²') { CALC.e = s + '^2'; calcSave(); calcRender(); return; }
  if (k === 'π') { CALC.e = s + 'π'; calcSave(); calcRender(); return; }
  if (k === '!') {
    if (!/[0-9)π]$/.test(s)) return;
    CALC.e = s + '!'; calcSave(); calcRender(); return;
  }
  if (k === 'INV') {
    const m = s.match(/(\d*\.?\d+)$/);
    if (m) CALC.e = s.slice(0, s.length - m[1].length) + '1/(' + m[1] + ')';
    else if (!s) CALC.e = '1/(';
    calcSave(); calcRender(); return;
  }
  if (k === 'NEG') {
    const w = s.match(/\(-(\d*\.?\d+)\)$/);
    if (w) { CALC.e = s.slice(0, s.length - w[0].length) + w[1]; calcSave(); calcRender(); return; }
    const m = s.match(/(\d*\.?\d+)$/);
    if (!m) return;
    CALC.e = s.slice(0, s.length - m[1].length) + '(-' + m[1] + ')';
    calcSave(); calcRender(); return;
  }
  if (k === '%') {
    if (!/[0-9)]$/.test(s)) return;
    CALC.e = s + '/100';
    calcSave(); calcRender(); return;
  }
  if (k === '(' || k === ')') {
    if (k === ')') {
      const open = (s.match(/\(/g) || []).length;
      const close = (s.match(/\)/g) || []).length;
      if (close >= open) return;
      if (!s || /[+\-*/^(−×÷]$/.test(s)) return;
    }
    CALC.e = s + k; calcSave(); calcSave(); calcRender(); return;
  }
  if (/^[0-9]$/.test(k)) { CALC.e = s + k; calcSave(); calcSave(); calcRender(); return; }
  if (k === '.') {
    const m = s.match(/(\d*\.?\d*)$/);
    const seg = m ? m[1] : '';
    if (seg.indexOf('.') > -1) return;
    CALC.e = s + (seg === '' ? '0.' : '.');
    calcSave(); calcRender(); return;
  }
  if ('+−×÷^'.indexOf(k) > -1) {
    if (!s) { if (k === '−') CALC.e = '−'; calcSave(); calcRender(); return; }
    const lastCh = s.slice(-1);
    if (/[+\-*/^−×÷]$/.test(lastCh)) {
      if (k === '−') CALC.e = s + '−';
      else CALC.e = s.slice(0, -1) + k;
      calcSave(); calcRender(); return;
    }
    CALC.e = s + k; calcSave(); calcRender(); return;
  }
}

/* ---------- إحصاء: المتوسط والوسيط والمنوال والانحراف المعياري ---------- */
function statsNums(text) {
  /* الفواصل المقبولة: + ، ؛ , ; / - والمسافة والسطر الجديد */
  const t = calcClean(text).replace(/[،؛,;+/\-]/g, ' ').replace(/\s+/g, ' ').trim();
  const nums = [], bad = [];
  if (!t) return { nums, bad };
  for (const p of t.split(' ')) {
    if (!p) continue;
    if (/^(\d+(\.\d*)?|\.\d+)$/.test(p)) nums.push(parseFloat(p));
    else bad.push(p);
  }
  return { nums, bad };
}

const timesAr = k => (k === 1 ? 'مرة واحدة' : k === 2 ? 'مرتين' : k + ' مرات');

function statsFmt(v) {
  if (!isFinite(v)) return '—';
  return String(Math.round(v * 1000) / 1000);
}

function statsRun() {
  const box = $('#statsInput');
  if (!box) return;
  const out = $('#statsOut'), errEl = $('#statsErr');
  const res = statsNums(box.value);
  const nums = res.nums, bad = res.bad;
  if (errEl) {
    if (bad.length) {
      errEl.hidden = false;
      errEl.textContent = 'مش أرقام: ' + bad.slice(0, 6).join('، ') + (bad.length > 6 ? ' …' : '');
    } else { errEl.hidden = true; errEl.textContent = ''; }
  }
  if (!nums.length || bad.length) { if (out) out.hidden = true; return; }

  const n = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const sorted = nums.slice().sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;

  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
  let maxF = 0;
  freq.forEach(c => { if (c > maxF) maxF = c; });
  const modes = [];
  freq.forEach((c, v) => { if (c === maxF) modes.push(v); });
  modes.sort((a, b) => a - b);

  const dev = nums.reduce((a, x) => a + (x - mean) * (x - mean), 0);
  const sdPop = Math.sqrt(dev / n);
  const sdSample = n > 1 ? Math.sqrt(dev / (n - 1)) : NaN;

  let modeVal, modeNote;
  if (maxF < 2) {
    modeVal = 'لا يوجد';
    modeNote = 'كل القيم مختلفة — مفيش قيمة متكررة';
  } else {
    modeVal = modes.slice(0, 6).map(statsFmt).join(' و ') + (modes.length > 6 ? ' و…' : '');
    modeNote = modes.length === 1
      ? 'تكررت ' + timesAr(maxF)
      : (modes.length === 2 ? 'منوالان' : modes.length + ' منوال') + ' — كل واحد تكرر ' + timesAr(maxF);
  }

  const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
  set('stCount', String(n));
  set('stSum', statsFmt(sum));
  set('stTotal', statsFmt(sum));
  set('stMean', statsFmt(mean));
  set('stMedian', statsFmt(median));
  set('stMode', modeVal);
  set('stModeNote', modeNote);
  set('stSdSample', n > 1 ? statsFmt(sdSample) : '— (محتاج قيمتين على الأقل)');
  set('stSdPop', statsFmt(sdPop));
  if (out) out.hidden = false;
}

function statsInsert(txt) {
  const i = $('#statsInput');
  if (!i) return;
  const a = (typeof i.selectionStart === 'number') ? i.selectionStart : i.value.length;
  const b = (typeof i.selectionEnd === 'number') ? i.selectionEnd : a;
  i.value = i.value.slice(0, a) + txt + i.value.slice(b);
  const pos = a + txt.length;
  try { i.focus(); i.setSelectionRange(pos, pos); } catch (e) { }
  statsRun();
}

/* ---------- كشف الدرجات: جدول درجات بيتحفظ على الجهاز ---------- */
const SHEET_KEY = 'mt_sheet_v1';
let SHEET = { cols: [], rows: [] };

function sheetUid(p) { return p + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6); }

function sheetDefault() {
  return {
    cols: [{ id: 'c1', name: 'أعمال السنة' }, { id: 'c2', name: 'الامتحان' }, { id: 'c3', name: 'الواجب' }],
    rows: [{ id: 'r1', name: '', marks: {} }]
  };
}

function sheetLoad() {
  try {
    const raw = localStorage.getItem(SHEET_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.cols) && Array.isArray(d.rows)) {
        d.rows.forEach(r => { if (!r.marks || typeof r.marks !== 'object') r.marks = {}; });
        return d;
      }
    }
  } catch (e) { }
  return sheetDefault();
}

function sheetSave() {
  try { localStorage.setItem(SHEET_KEY, JSON.stringify(SHEET)); } catch (e) { }
}

function sheetNum(v) {
  if (v === null || v === undefined) return null;
  let s = String(v).trim();
  if (!s) return null;
  s = s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٫,]/g, '.');
  const n = Number(s);
  return isFinite(n) ? n : null;
}

function sheetFmt(v) { return (v === null || v === undefined || !isFinite(v)) ? '—' : String(Math.round(v * 100) / 100); }

function sheetTotals(r) {
  let sum = 0, cnt = 0;
  for (const c of SHEET.cols) {
    const v = sheetNum(r.marks[c.id]);
    if (v !== null) { sum += v; cnt++; }
  }
  return { sum: sum, cnt: cnt, avg: cnt ? sum / cnt : null };
}

function sheetClassAvg() {
  const sums = SHEET.rows.map(sheetTotals).filter(t => t.cnt > 0).map(t => t.sum);
  if (!sums.length) return null;
  return sums.reduce((a, b) => a + b, 0) / sums.length;
}

function sheetRowHTML(r, i) {
  const t = sheetTotals(r);
  return '<tr data-row="' + r.id + '">' +
    '<td class="name"><span class="rnum">' + (i + 1) + '</span>' +
    '<input class="rname" data-row="' + r.id + '" value="' + esc(r.name || '') + '" placeholder="اسم الطالب" aria-label="اسم الطالب">' +
    '<button class="rowx" type="button" data-row="' + r.id + '" aria-label="حذف الطالب">×</button></td>' +
    SHEET.cols.map(c => '<td class="mk" data-label="' + esc(c.name || 'تقييم') + '"><input inputmode="decimal" data-row="' + r.id + '" data-col="' + c.id + '" value="' + esc(r.marks[c.id] == null ? '' : r.marks[c.id]) + '" aria-label="' + esc(c.name || 'العلامة') + '"></td>').join('') +
    '<td class="tot">' + (t.cnt ? sheetFmt(t.sum) : '—') + '</td>' +
    '<td class="avg">' + (t.avg !== null ? sheetFmt(t.avg) : '—') + '</td>' +
    '</tr>';
}

function sheetClassSum() {
  const sums = SHEET.rows.map(sheetTotals).filter(t => t.cnt > 0).map(t => t.sum);
  if (!sums.length) return null;
  return sums.reduce((a, b) => a + b, 0);
}

function sheetSumLine() {
  const ca = sheetClassAvg(), cs = sheetClassSum();
  return 'عدد الطلاب: ' + SHEET.rows.length +
    (ca !== null ? ' · متوسط الفصل: ' + sheetFmt(ca) : '') +
    (cs !== null ? ' · <strong>المجموع الكلي: ' + sheetFmt(cs) + '</strong>' : '');
}

function sheetRender() {
  const head = $('#gsHead'), body = $('#gsBody'), foot = $('#gsFoot');
  if (!head || !body || !foot) return;
  head.innerHTML = '<tr><th class="name">اسم الطالب</th>' +
    SHEET.cols.map(c => '<th><input class="colname" data-col="' + c.id + '" value="' + esc(c.name || '') + '" aria-label="اسم التقييم"><button class="colx" type="button" data-col="' + c.id + '" aria-label="حذف العمود">×</button></th>').join('') +
    '<th class="sum">مجموع</th><th class="avg">متوسط</th></tr>';
  body.innerHTML = SHEET.rows.length
    ? SHEET.rows.map(sheetRowHTML).join('')
    : '<tr><td class="name" colspan="' + (SHEET.cols.length + 3) + '">مفيش طلاب — اضغط «+ طالب»</td></tr>';
  foot.innerHTML = '<tr><td class="name">متوسط الفصل</td>' +
    SHEET.cols.map(() => '<td></td>').join('') +
    '<td class="tot">' + sheetFmt(sheetClassAvg()) + '</td><td class="avg"></td></tr>';
  const sumEl = $('#sheetSum');
  if (sumEl) sumEl.innerHTML = sheetSumLine();
}

function sheetRefresh() {
  SHEET.rows.forEach(r => {
    const tr = document.querySelector('#gsBody tr[data-row="' + r.id + '"]');
    if (!tr) return;
    const t = sheetTotals(r);
    const tot = tr.querySelector('.tot'), avg = tr.querySelector('.avg');
    if (tot) tot.textContent = t.cnt ? sheetFmt(t.sum) : '—';
    if (avg) avg.textContent = t.avg !== null ? sheetFmt(t.avg) : '—';
  });
  const foot = $('#gsFoot .tot');
  if (foot) foot.textContent = sheetFmt(sheetClassAvg());
  const sumEl = $('#sheetSum');
  if (sumEl) sumEl.innerHTML = sheetSumLine();
}

function sheetCopy() {
  const lines = [];
  lines.push(['م', 'اسم الطالب'].concat(SHEET.cols.map(c => c.name || 'تقييم')).concat(['المجموع', 'المتوسط']).join('\t'));
  SHEET.rows.forEach((r, i) => {
    const t = sheetTotals(r);
    lines.push([String(i + 1), r.name || '']
      .concat(SHEET.cols.map(c => (r.marks[c.id] == null ? '' : String(r.marks[c.id]))))
      .concat([t.cnt ? sheetFmt(t.sum) : '', t.avg !== null ? sheetFmt(t.avg) : '']).join('\t'));
  });
  lines.push(['', 'متوسط الفصل'].concat(SHEET.cols.map(() => '')).concat([sheetFmt(sheetClassAvg()), '']).join('\t'));
  lines.push('عدد الطلاب: ' + SHEET.rows.length + ' · المجموع الكلي: ' + sheetFmt(sheetClassSum()));
  const txt = lines.join('\n');
  try {
    copyText(txt).then(ok => toast(ok ? 'اتنسخ الكشف' : 'مقدرتش أنسخ')).catch(() => toast('مقدرتش أنسخ'));
  } catch (e) { toast('مقدرتش أنسخ'); }
}

function initSheet() {
  SHEET = sheetLoad();
  sheetRender();
  const t = $('#gsheet');
  if (t) {
    t.addEventListener('input', e => {
      const el = e.target;
      if (el.classList.contains('rname')) {
        const r = SHEET.rows.find(x => x.id === el.dataset.row);
        if (!r) return;
        r.name = el.value; sheetSave(); return;
      }
      if (el.classList.contains('colname')) {
        const c = SHEET.cols.find(x => x.id === el.dataset.col);
        if (!c) return;
        c.name = el.value; sheetSave(); return;
      }
      if (el.dataset.row && el.dataset.col) {
        const r = SHEET.rows.find(x => x.id === el.dataset.row);
        if (!r) return;
        r.marks[el.dataset.col] = el.value;
        sheetSave();
        sheetRefresh();
      }
    });
    t.addEventListener('click', e => {
      const cx = e.target.closest('.colx');
      if (cx) {
        const id = cx.dataset.col;
        const hasData = SHEET.rows.some(r => r.marks[id] != null && String(r.marks[id]).trim() !== '');
        if (hasData && !window.confirm('تحذف العمود ده وكل علاماته؟')) return;
        SHEET.cols = SHEET.cols.filter(c => c.id !== id);
        SHEET.rows.forEach(r => { delete r.marks[id]; });
        sheetSave(); sheetRender(); return;
      }
      const rx = e.target.closest('.rowx');
      if (rx) {
        const row = SHEET.rows.find(r => r.id === rx.dataset.row);
        const hasData = row && (String(row.name || '').trim() !== '' || Object.keys(row.marks || {}).some(k => String(row.marks[k] == null ? '' : row.marks[k]).trim() !== ''));
        if (hasData && !window.confirm('تحذف الطالب ده من الكشف؟')) return;
        SHEET.rows = SHEET.rows.filter(r => r.id !== rx.dataset.row);
        sheetSave(); sheetRender();
      }
    });
  }
  const addRow = $('#sheetAddRow');
  if (addRow) addRow.addEventListener('click', () => {
    SHEET.rows.push({ id: sheetUid('r'), name: '', marks: {} });
    sheetSave(); sheetRender();
    const sc = document.querySelector('.sheet-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  });
  const addCol = $('#sheetAddCol');
  if (addCol) addCol.addEventListener('click', () => {
    SHEET.cols.push({ id: sheetUid('c'), name: 'تقييم ' + (SHEET.cols.length + 1) });
    sheetSave(); sheetRender();
    const sc = document.querySelector('.sheet-scroll');
    if (sc) sc.scrollLeft = sc.scrollWidth;
  });
  const sortBtn = $('#sheetSort');
  if (sortBtn) sortBtn.addEventListener('click', () => {
    SHEET.rows.sort((a, b) => {
      const ta = sheetTotals(a), tb = sheetTotals(b);
      const sa = ta.cnt ? ta.sum : -Infinity, sb = tb.cnt ? tb.sum : -Infinity;
      return sb - sa;
    });
    sheetSave(); sheetRender(); toast('اترتب حسب المجموع');
  });
  const copyBtn = $('#sheetCopy');
  if (copyBtn) copyBtn.addEventListener('click', sheetCopy);
  const clearBtn = $('#sheetClear');
  if (clearBtn) {
    let armed = false, tmr = 0;
    clearBtn.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        clearBtn.textContent = 'متأكد؟ اضغط تاني';
        clearTimeout(tmr);
        tmr = setTimeout(() => { armed = false; clearBtn.textContent = 'مسح الكل'; }, 4000);
        return;
      }
      clearTimeout(tmr);
      armed = false;
      clearBtn.textContent = 'مسح الكل';
      SHEET = sheetDefault();
      sheetSave(); sheetRender();
      toast('اتمسح الكشف');
    });
  }
}

function statsSave(v) { STORE.set(STATS_KEY, v); }
function statsRestore() {
  const v = STORE.get(STATS_KEY, '');
  const i = $('#statsInput');
  if (i && typeof v === 'string' && v) { i.value = v; statsRun(); }
}

function initTools() {
  const sw = $('#toolsSwitch');
  if (sw) {
    sw.addEventListener('click', e => {
      const b = e.target.closest('button[data-tool]');
      if (!b) return;
      $$('#toolsSwitch button[data-tool]').forEach(x => x.classList.toggle('on', x === b));
      const t = b.dataset.tool;
      const c = $('#tool-calc'), st = $('#tool-stats'), sh = $('#tool-sheet');
      if (c) c.hidden = t !== 'calc';
      if (st) st.hidden = t !== 'stats';
      if (sh) sh.hidden = t !== 'sheet';
      if (t === 'stats') statsRun();
      if (t === 'sheet') sheetRender();
    });
  }
  ['#calcSci', '#calcKeys'].forEach(sel => {
    const box = $(sel);
    if (!box) return;
    box.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]');
      if (b) calcPress(b.dataset.k);
    });
  });
  const si = $('#statsInput');
  if (si) {
    si.addEventListener('input', () => { statsRun(); statsSave(si.value); });
    statsRestore();
  }
  const sw2 = $('#statsWipe');
  if (sw2) sw2.addEventListener('click', () => {
    if (si) { si.value = ''; si.focus(); }
    STORE.del(STATS_KEY);
    statsRun();
  });
  const cw = $('#calcWipe');
  if (cw) cw.addEventListener('click', () => {
    CALC.e = ''; CALC.last = ''; CALC.done = false; CALC.bad = false;
    STORE.del(CALC_KEY);
    calcRender();
  });
  const quick = $('#statsQuick');
  if (quick) quick.addEventListener('click', e => {
    const b = e.target.closest('button[data-ins]');
    if (b) statsInsert(b.dataset.ins);
  });
  const sc = $('#statsCalc');
  if (sc) sc.addEventListener('click', () => { statsRun(); if (si) si.blur(); });
  const scl = $('#statsClear');
  if (scl) scl.addEventListener('click', () => { if (si) { si.value = ''; si.focus(); } statsRun(); });
  try { initSheet(); } catch (e) { console.warn('sheet failed:', e && e.message); }
  try { calcRestore(); } catch (e) { }
  calcRender();
}
window.initTools = initTools;

/* ---------- الموافقة على سياسة الخصوصية: مرة واحدة أول تشغيل ---------- */
const CONSENT_KEY = 'mt_consent_v1';

function initConsent() {
  const box = $('#consent');
  if (!box) return;
  let done = false;
  try { done = localStorage.getItem(CONSENT_KEY) === '1'; } catch (e) { }
  if (done) { try { box.remove(); } catch (e) { } return; }
  box.hidden = false;
  try { document.body.style.overflow = 'hidden'; } catch (e) { }
  const btn = $('#consentOk');
  if (btn) btn.addEventListener('click', () => {
    try { localStorage.setItem(CONSENT_KEY, '1'); } catch (e) { }
    try { document.body.style.overflow = ''; } catch (e) { }
    box.remove();
  });
}
window.initConsent = initConsent;

document.addEventListener('DOMContentLoaded', () => {
  ['initConsent', 'initNav', 'initWelcome', 'initAssist', 'initInstall', 'initOnline', 'initPhoto', 'initTikTok', 'initTools', 'initTheme', 'initSW', 'initNotif', 'initAds', 'initAppUpdate'].forEach(fn => {
    try { if (typeof window[fn] === 'function') window[fn](); } catch (e) { console.warn(fn + ' failed:', e && e.message); }
  });
  loadData().then(() => {
    try { checkNewContent(); renderAll(); } catch (e) { }
    const p = new URLSearchParams(location.search).get('tab');
    if (p && document.getElementById('view-' + p)) go(p);
    try { openFromUrl(); } catch (e) { }
    if (navigator.onLine) refreshFromBlog();
    startAutoRefresh();
    startVersionWatch();
  });
});

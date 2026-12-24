/* مذكرة التفوق — بناء data.json تلقائيًا
   المصادر: فيد مدونة أخبارنا (JSON) + RSS قناة يوتيوب
   يعمل من GitHub Actions كل 6 ساعات، ويمكن تشغيله يدويًا: node build-data.mjs */
import { readFile, writeFile, mkdir, stat, unlink } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const SITE = 'https://akhbaronasayed.blogspot.com/';
const CHANNEL_ID = 'UC1Zn4Q2_3b_af_LYBshjEQg';
const FEED_PAGE = n => SITE + 'feeds/posts/default?alt=json&max-results=150&start-index=' + n;
const PAGES_PAGE = n => SITE + 'feeds/pages/default?alt=json&max-results=150&start-index=' + n;
const RSS = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;
const TG = 'https://t.me/s/akhbarona_sayed';
const OUT = new URL('./data.json', import.meta.url);
const VOUT = new URL('./version.json', import.meta.url);
const APP_VERSION = '2.3.1';   /* رقم إصدار التطبيق — المصدر الوحيد للفوتر وكل الصفحات */

const norm = s => (s || '')
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .replace(/\s+/g, ' ')
  .trim();

const clean = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/\s+/g, ' ').trim();

const GRADES = [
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

const excerptOf = html => {
  const text = clean(html).replace(/\s+/g, ' ').trim();
  if (!text) return '';
  let out = text.slice(0, 460);
  const cut = out.lastIndexOf(' ');
  if (cut > 320) out = out.slice(0, cut);
  return out.replace(/[\s،,.:;-]+$/, '') + '…';
};

/* نص المقال كامل بفقرات + كل صور المقال — بيتكتب في posts.json لوحده */
const fullTextOf = html => {
  const raw = String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|blockquote|tr|figure|figcaption)>/gi, '\n');
  return raw.replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .split('\n')
    .map(l => decode(l).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
};
const imagesOf = html => {
  const out = [];
  const re = /<img[^>]+src="([^"]+)"/gi;
  let m;
  while ((m = re.exec(String(html || '')))) {
    let u = decode(m[1]).trim();
    if (!u || /^data:/i.test(u)) continue;
    if (u.startsWith('//')) u = 'https:' + u;
    if (!/^https?:\/\//i.test(u)) continue;
    if (out.indexOf(u) > -1) continue;
    out.push(u);
  }
  return out;
};

/* قسم «مراجعات»: تصنيف بلوجر فيه مراجع، أو العنوان فيه مراجعة/مراجعات/ليلة الامتحان */
const REV_RE = /مراجع|ليله\s*الامتحان/;
const isRevision = (title, cats) => REV_RE.test(norm(title)) || REV_RE.test(norm(cats));

const kindOf = t => {
  const n = norm(t);
  if (n.indexOf('تقييم') > -1) return 'تقييمات وزارية';
  if (n.indexOf('نموذج') > -1 || n.indexOf('امتحان') > -1) return 'نماذج امتحانات';
  if (n.indexOf('حل كتاب') > -1) return 'حل الكتب';
  if (n.indexOf('مذكره') > -1 || n.indexOf('ملزمه') > -1 || n.indexOf('مراجعه') > -1 || n.indexOf('تدريبات') > -1) return 'مذكرات وملازم';
  return '';
};

/* الترم: من العنوان والتصنيفات الأول، وبعدين من نص المقال لو العنوان ساكت */
const TERM_FIRST = [
  /الترم\s*(الاول|١|1)/, /الفصل\s*الدراسي\s*(الاول|١|1)/, /النصف\s*الاول/,
  /ترم\s*(اول|١|1)/, /(اول|١|1)\s*ترم/,
];
const TERM_SECOND = [
  /الترم\s*(الثاني|التاني|٢|2)/, /الفصل\s*الدراسي\s*(الثاني|التاني|٢|2)/, /النصف\s*الثاني/,
  /ترم\s*(تاني|ثاني|٢|2)/, /(تاني|ثاني|٢|2)\s*ترم/,
];
const termScore = (pats, txt) => pats.reduce((n, re) => n + (txt.match(new RegExp(re.source, 'g')) || []).length, 0);

function termOf(title, cats, body) {
  const head = norm(title + ' ' + (cats || ''));
  const hf = termScore(TERM_FIRST, head), hs = termScore(TERM_SECOND, head);
  if (hs > hf) return 'الترم الثاني';
  if (hf > hs) return 'الترم الأول';
  const b = norm(body || '');
  const bf = termScore(TERM_FIRST, b), bs = termScore(TERM_SECOND, b);
  if (bs > bf) return 'الترم الثاني';
  if (bf > bs) return 'الترم الأول';
  return '';
}

function parseEntries(entries) {
  const items = [], articles = [], posts = {};
  for (const x of entries) {
    const title = clean(x.title && x.title.$t);
    if (!title) continue;
    const html = (x.content && x.content.$t) || (x.summary && x.summary.$t) || '';
    let url = '';
    (x.link || []).forEach(l => { if (l.rel === 'alternate') url = l.href; });
    const date = ((x.published && x.published.$t) || '').slice(0, 10);
    const cats = (x.category || []).map(c => c.term).join(' ');
    const body = clean(html);
    let grade = '', kind = kindOf(title), term = '';
    const blob = norm(title + ' ' + cats + ' ' + body.slice(0, 400));
    for (const [g, pats] of GRADES) { if (pats.some(p => new RegExp(p).test(blob))) { grade = g; break; } }
    term = termOf(title, cats, body);
    let thumb = (x.media$thumbnail && x.media$thumbnail.url) || '';
    thumb = thumb.replace(/\/s\d+(-c)?\//, '/w480-h320-p-k-no-nu/');
     if (!thumb) { const m1 = /<img[^>]+src="([^"]+)"/i.exec(html); if (m1) thumb = m1[1].replace(/\/s\d+(-c)?\//, "/w480-h320-p-k-no-nu/"); }
    const seen = new Set(); const files = [];
    const re = /<a[^>]+href="([^"]*drive\.google\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html))) {
      const fm = /(?:file\/d\/|id=)([A-Za-z0-9_-]{20,})/.exec(m[1]);
      if (!fm || seen.has(fm[1])) continue;
      seen.add(fm[1]);
      const lab = clean(m[2]).replace(/[٠-٩0-9]+\s*صفح[^\s)]*\s*\)?/g, '').replace(/\(/g, ' ')
        .replace(/[—\-|]/g, ' ').replace(/\s+/g, ' ').trim();
      files.push({ fid: fm[1], lab: lab || 'ملف PDF', pages: 0 });
    }
    const ex = excerptOf(html);
    if (url) posts[url] = { f: fullTextOf(html), i: imagesOf(html) };
    const rev = isRevision(title, cats) ? 1 : 0;
    if (kind || grade) articles.push({ t: title, u: url, d: date, img: thumb, k: kind, g: grade, term, ex, rev });
    if (files.length) files.forEach(f => items.push({ t: title, p: url, g: grade, term, k: kind || 'ملازم', fid: f.fid, lab: f.lab, pages: 0, d: date, img: thumb, ex, rev }));
    else if (kind || grade) items.push({ t: title, p: url, g: grade, term, k: kind || 'مقالات تعليمية', fid: '', lab: '', pages: 0, d: date, img: thumb, type: 'post', ex, rev });
  }
  return { items, articles, posts };
}

async function getJSON(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'mozkrat-bot/1.0' } });
      if (r.ok) return await r.json();
      console.error('HTTP', r.status, url);
      if (r.status === 429) await new Promise(r => setTimeout(r, 15000 * (i + 1)));
    } catch (e) { console.error('fetch failed', url, e.message); }
    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
  }
  return null;
}

async function getText(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'mozkrat-bot/1.0' } });
      if (r.ok) return await r.text();
      console.error('HTTP', r.status, url);
      if (r.status === 429) await new Promise(r => setTimeout(r, 15000 * (i + 1)));
    } catch (e) { console.error('fetch failed', url, e.message); }
    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
  }
  return null;
}

function parseTelegram(htmlText) {
  if (!htmlText) return [];
  const out = [];
  const blocks = htmlText.split('<div class="tgme_widget_message_wrap').slice(1);
  for (const b of blocks) {
    const idm = /data-post="akhbarona_sayed\/(\d+)"/.exec(b);
    if (!idm) continue;
    const tm = /<time[^>]*datetime="([^"]+)"/.exec(b);
    const txt = /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(b);
    let text = txt ? txt[1].replace(/<br\s*\/?>/g, '\n') : '';
    text = decode(text.replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').trim();
    const ph = /class="tgme_widget_message_photo_wrap[\s\S]{0,400}?background-image:url\('([^']+)'\)/.exec(b);
    let img = ph ? ph[1] : '';
    if (img.startsWith('//')) img = 'https:' + img;
    if (img.indexOf('telegram.org/img/emoji') > -1) img = '';
    out.push({
      id: idm[1],
      d: ((tm && tm[1]) || '').slice(0, 10),
      t: ((tm && tm[1]) || ''),
      x: text.slice(0, 900),
      img
    });
  }
  return out;
}

const decode = s => (s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d));

function parseRSS(xml) {
  if (!xml) return [];
  const out = [];
  const re = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const e = m[1];
    const id = (/<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e) || [])[1] || '';
    const t = decode((/<title>([\s\S]*?)<\/title>/.exec(e) || [])[1] || '').trim();
    const pd = (/<published>([^<]+)<\/published>/.exec(e) || [])[1] || '';
    const d = pd.slice(0, 10);
    if (id && t) out.push({ id, t, d, pd });
  }
  return out;
}

let old = { items: [], articles: [], videos: [], tiktok: [] };
try { old = JSON.parse(await readFile(OUT, 'utf8')); } catch (e) { console.log('no existing data.json'); }

let entries = [];
for (let start = 1, page = 0; page < 4; page++, start += 150) {
  const feed = await getJSON(FEED_PAGE(start));
  const e = (feed && feed.feed && feed.feed.entry) || [];
  entries = entries.concat(e);
  if (e.length < 150) break;
  await new Promise(r => setTimeout(r, 800));
}

/* صفحات بلوجر الثابتة (Pages) مش بتيجي في feeds/posts — بنجيبها من feeds/pages */
let pageEntries = [];
for (let start = 1, page = 0; page < 2; page++, start += 150) {
  const feed = await getJSON(PAGES_PAGE(start));
  const e = (feed && feed.feed && feed.feed.entry) || [];
  pageEntries = pageEntries.concat(e);
  if (e.length < 150) break;
  await new Promise(r => setTimeout(r, 800));
}
console.log('entries: posts=' + entries.length + ' pages=' + pageEntries.length);

const parsedPosts = entries.length ? parseEntries(entries) : null;
const parsedPages = pageEntries.length ? parseEntries(pageEntries) : null;
const postsMap = {};
[parsedPosts, parsedPages].forEach(p => { if (p && p.posts) Object.assign(postsMap, p.posts); });
const parsed = (parsedPosts || parsedPages) ? {
  items: [].concat(parsedPosts ? parsedPosts.items : [], parsedPages ? parsedPages.items : []),
  articles: [].concat(parsedPosts ? parsedPosts.articles : [], parsedPages ? parsedPages.articles : []),
} : null;
if (!parsed || parsed.items.length < 5) {
  console.error('blog feed unusable — keeping previous items');
}

const rssVideos = parseRSS(await getText(RSS));
const tgPosts = parseTelegram(await getText(TG));

const keyOf = i => (i.p || '') + '|' + (i.fid || '') + '|' + (i.t || '');
const manual = (old.items || []).filter(i => !i.p);
const base = parsed ? parsed.items : (old.items || []);
const seen = new Set();
const items = [];
for (const it of base.concat(manual)) {
  const k = keyOf(it);
  if (seen.has(k)) continue;
  seen.add(k);
  items.push(it);
}
items.sort((a, b) => (b.d || '').localeCompare(a.d || ''));

const articles = (parsed ? parsed.articles : (old.articles || []))
  .slice().sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 60);

const videos = (rssVideos.length ? rssVideos : (old.videos || [])).slice(0, 15);
const tg = (tgPosts.length ? tgPosts : (old.tg || [])).slice(-40);

/* لو المحتوى نفسه ما اتغيرش، بنسيب تاريخ آخر تحديث زي ما هو
   عشان الملف ما يتغيرش ويتعمل كوميت كل 6 ساعات من غير داعي */
const sig = d => JSON.stringify([d.items, d.articles, d.videos, d.tiktok]);
const newBody = { items, articles, videos, tg, tiktok: old.tiktok || [] };
const unchanged = old.items && sig({ ...old, ...newBody }) === sig(old);

const data = {
  built: unchanged && old.built ? old.built : new Date().toISOString().slice(0, 10),
  builtAt: unchanged && old.builtAt ? old.builtAt : new Date().toISOString(),
  sources: { blog: !!parsed, youtube: rssVideos.length > 0 },
  site: SITE,
  channel: 'https://www.youtube.com/@mathematicsexplanation',
  items, articles, videos,
  tg,
  tiktok: old.tiktok || [],
};
/* ===== أغلفة تيك توك: بنولّد صورة tt-<id>.jpg لأي فيديو لسه مالهاش صورة ===== */
const TT_EXTRA = ['7719873465179770133','7719696406763687188'];

/* لقطة من الفيديو نفسه (أوضح من غلاف أول فريم اللي بيطلع أسود كتير) */
async function coverFromFrame(id, outPath) {
  const url = TT_MP4.get(String(id));
  if (!url) return false;
  const tmp = '/tmp/tt-frame-' + id + '.mp4';
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', referer: 'https://www.tiktok.com/' } });
    if (!r.ok) return false;
    await writeFile(tmp, Buffer.from(await r.arrayBuffer()));
  } catch (e) { return false; }
  try { execSync('ffmpeg -v error -ss 3 -i "' + tmp + '" -frames:v 1 -q:v 2 "' + outPath + '" -y', { stdio: 'ignore' }); }
  catch (e) { try { await unlink(tmp); } catch (e2) { } return false; }
  try { await unlink(tmp); } catch (e) { }
  try { const st = await stat(outPath); return st.size > 4000; } catch (e) { return false; }
}

async function ensureTTCover(id) {
  const file = 'tt-' + id + '.jpg';
  const p = new URL('./' + file, import.meta.url);
  try { await stat(p); return file; } catch (e) { }
  if (await coverFromFrame(id, p.pathname)) {
    const conv0 = `"${p.pathname}" -background white -alpha remove -alpha off -resize 486x648^ -gravity center -extent 486x648 -quality 86 "${p.pathname}"`;
    try { execSync('magick ' + conv0, { stdio: 'ignore' }); }
    catch (e) { try { execSync('convert ' + conv0, { stdio: 'ignore' }); } catch (e2) { } }
    return file;
  }
  const html = await getText('https://www.tiktok.com/@sayed11yasser/video/' + id, 1);
  if (!html) return null;
  const m = /"cover":"([^"]+)"/.exec(html);
  if (!m) return null;
  const url = m[1].replace(/\\u002F/g, '/');
  let buf = null;
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (r.ok) buf = Buffer.from(await r.arrayBuffer());
  } catch (e) { }
  if (!buf || buf.length < 4000) return null;
  await writeFile(p, buf);
  const conv = `"${p.pathname}" -background white -alpha remove -alpha off -resize 486x648^ -gravity center -extent 486x648 -quality 86 "${p.pathname}"`;
  try { execSync('magick ' + conv, { stdio: 'ignore' }); }
  catch (e) { try { execSync('convert ' + conv, { stdio: 'ignore' }); } catch (e2) { } }
  return file;
}

const TT_MP4 = new Map();
async function discoverTikTokIds(limit) {
  /* صفحة الـembed بترجّع قائمة الفيديوهات من غير جافاسكريبت — بنستخدمها لاكتشاف الجديد
     وكمان بنلمّ رابط الفيديو (mp4) بتاع كل واحد عشان ناخد منه لقطة غلاف واضحة */
  const html = await getText('https://www.tiktok.com/embed/@sayed11yasser', 1);
  if (!html) return [];
  const ids = [...new Set([...html.matchAll(/video\/(\d{15,20})/g)].map(m => m[1]))];
  ids.sort((a, b) => Number(b) - Number(a));
  const picked = ids.slice(0, limit || 12);
  for (const id of picked) {
    const at = html.indexOf('video/' + id);
    if (at < 0) continue;
    const seg = html.slice(at, at + 6000);
    const vm = /<video[^>]*src="([^"]+)"/.exec(seg);
    if (vm) TT_MP4.set(id, vm[1].replace(/&amp;/g, '&'));
  }
  return picked;
}

async function syncTikTokExtras() {
  const list = data.tiktok || (data.tiktok = []);
  const discovered = await discoverTikTokIds(12);
  if (discovered.length) console.log('tiktok discovered: ' + discovered.length);
  for (const id of [...new Set([...discovered, ...TT_EXTRA])]) {
    if (list.some(v => String(v.id) === id)) continue;
    const html = await getText('https://www.tiktok.com/@sayed11yasser/video/' + id, 1);
    if (!html) continue;
    const t = /"desc":"([^"]*)"/.exec(html);
    list.push({ id, t: t ? t[1].replace(/\\u002F/g, '/') : '', c: 'tt-' + id + '.jpg' });
  }
  list.sort((a, b) => Number(b.id) - Number(a.id));
  let made = 0;
  for (const v of list) {
    const f = await ensureTTCover(String(v.id));
    if (f && v.c !== f) { v.c = f; made++; }
  }
  if (made) console.log('tiktok covers ready: ' + made);
}

await syncTikTokExtras();


/* ===== خلاصات الفيديوهات للمدونة: feeds/tiktok.json و feeds/youtube.json ===== */
const FEED_DIR = new URL('./feeds/', import.meta.url);
const TT_FEED = new URL('./feeds/tiktok.json', import.meta.url);
const YT_FEED = new URL('./feeds/youtube.json', import.meta.url);
const TT_HANDLE = 'sayed11yasser';
const TT_URL = 'https://www.tiktok.com/@' + TT_HANDLE;
const TT_NAME = 'السيد الأعرج';
const YT_URL = 'https://www.youtube.com/@mathematicsexplanation';
const YT_HANDLE = '@MathematicsExplanation';
const SITE_BASE = 'https://app.akhbarona.dpdns.org/';
const CAIRO_MS = 2 * 3600 * 1000;

const isoCairo = d => new Date((d instanceof Date ? d : new Date(d)).getTime() + CAIRO_MS)
  .toISOString().replace(/\.\d{3}Z$/, '+02:00');
const mmss = s => {
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(sec).padStart(2, '0');
};
const isoFromTikTokId = id => {
  try { return isoCairo(new Date(Number(BigInt(id) >> 32n) * 1000)); } catch (e) { return null; }
};
const mmssFromLabel = label => {
  if (!label) return '';
  const h = /(\d+)\s*hour/.exec(label), m = /(\d+)\s*minute/.exec(label), sec = /(\d+)\s*second/.exec(label);
  if (!m && !h) return '';
  const hh = h ? +h[1] : 0, mm = m ? +m[1] : 0, ss = sec ? +sec[1] : 0;
  return (hh ? hh + ':' + String(mm).padStart(2, '0') : String(mm)) + ':' + String(ss).padStart(2, '0');
};

async function readJSONFile(u) {
  try { return JSON.parse(await readFile(u, 'utf8')); } catch (e) { return null; }
}

/* تيك توك: القائمة من data.json، والمدة وتاريخ النشر من صفحة الفيديو لو محتاجينها */
async function buildTikTokFeed(prev) {
  const list = (data.tiktok || []);
  if (!list.length) return null;
  const prevById = new Map(((prev && prev.videos) || []).map(v => [String(v.id), v]));
  const videos = [];
  let fetches = 0;
  for (const v of list) {
    const p = prevById.get(String(v.id)) || {};
    let created = p.created_at || isoFromTikTokId(v.id);
    let dur = typeof p.duration === 'number' ? p.duration : null;
    if ((dur === null || !created) && fetches < list.length) {
      const html = await getText(TT_URL + '/video/' + v.id, 1);
      fetches++;
      if (html) {
        const c = /"createTime":"(\d+)"/.exec(html);
        if (c) created = isoCairo(new Date(Number(c[1]) * 1000));
        const d = /"video":\{"id":"\d+".{0,400}?"duration":(\d+)/.exec(html) || /"duration":(\d+)/.exec(html);
        if (d) dur = Number(d[1]);
      }
    }
    videos.push({
      id: String(v.id),
      url: TT_URL + '/video/' + v.id,
      title: v.t || '',
      created_at: created || null,
      cover: /^https?:/i.test(v.c || '') ? v.c : SITE_BASE + (v.c || ''),
      duration: dur,
    });
  }
  if (videos.filter(x => x.id && x.title).length < 8) return null;
  videos.sort((a, b) => Number(b.id) - Number(a.id)); /* الأحدث الأول: أرقام تيك توك بتزيد مع الوقت */
  return { version: 1, generated_at: null, account: { handle: TT_HANDLE, url: TT_URL, name: TT_NAME }, videos };
}

/* يوتيوب: المدة من صفحة القناة (اختياري)، وأي مدة معروفة قبل كده بتتحفظ */
async function ytDurations(prev) {
  const map = new Map(((prev && prev.videos) || []).filter(v => v.duration).map(v => [v.id, v.duration]));
  const html = await getText(YT_URL + '/videos', 1);
  if (html) {
    /* الجدول الجديد في يوتيوب: كل فيديو في richItemRenderer وفيه شارة المدة */
    for (const chunk of html.split('richItemRenderer').slice(1)) {
      const idm = /"contentId":"([A-Za-z0-9_-]{11})"/.exec(chunk);
      const bm = /"thumbnailBadgeViewModel":\{"text":"([^"]+)"/.exec(chunk);
      if (idm && bm && /^\d{1,2}:\d{2}(:\d{2})?$/.test(bm[1])) map.set(idm[1], bm[1]);
    }
    let m;
    const re1 = /"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,4000}?"lengthText":\{"accessibility":\{"accessibilityData":\{"label":"([^"]+)"/g;
    while ((m = re1.exec(html))) { const t = mmssFromLabel(m[2]); if (t) map.set(m[1], t); }
    const re2 = /"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,2500}?"simpleText":"(\d{1,2}:\d{2}(?::\d{2})?)"/g;
    while ((m = re2.exec(html))) map.set(m[1], m[2]);
  }
  return map;
}

const YT_EXCLUDE = new Set(['urZbOSUtcuQ']); /* مش رياضيات — مش بيتحط في خلاصة المدونة */

async function buildYouTubeFeed(prev, list, channelName) {
  list = (list || []).filter(v => v && v.id && !YT_EXCLUDE.has(v.id));
  if (!list.length) return null;
  const dur = await ytDurations(prev);
  const videos = list.map(v => ({
    id: v.id,
    url: 'https://www.youtube.com/watch?v=' + v.id,
    title: v.t,
    published_at: v.pd ? isoCairo(new Date(v.pd)) : null,
    thumbnail: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg',
    duration: dur.get(v.id) || null,
  }));
  videos.sort((a, b) => String(b.published_at || '').localeCompare(String(a.published_at || '')));
  if (videos.filter(x => x.id && x.title).length < 9) return null;
  return {
    version: 1, generated_at: null,
    channel: { handle: YT_HANDLE, url: YT_URL, name: channelName || 'السيد الأعرج' },
    videos,
  };
}

/* ما نغيّرش generated_at لو المحتوى نفسه ما اتغيرش */
async function writeFeed(url, obj, prev) {
  if (prev && JSON.stringify(prev.videos) === JSON.stringify(obj.videos) && prev.generated_at) {
    obj.generated_at = prev.generated_at;
  } else {
    obj.generated_at = isoCairo(new Date());
  }
  await writeFile(url, JSON.stringify(obj, null, 1) + '\n', 'utf8');
  return obj;
}

await mkdir(FEED_DIR, { recursive: true });
const prevTT = await readJSONFile(TT_FEED);
const prevYT = await readJSONFile(YT_FEED);
const ttFeed = await buildTikTokFeed(prevTT);
const ytName = (/<title>([^<]*)<\/title>/.exec(await getText(RSS, 1) || '') || [])[1] || '';
const ytFeed = await buildYouTubeFeed(prevYT, rssVideos.length ? rssVideos : (old.videos || []), (ytName || '').trim());
if (ttFeed) { const w = await writeFeed(TT_FEED, ttFeed, prevTT); console.log('tiktok feed: ' + w.videos.length + ' videos'); }
else console.log('tiktok feed: keeping previous copy');
if (ytFeed) { const w = await writeFeed(YT_FEED, ytFeed, prevYT); console.log('youtube feed: ' + w.videos.length + ' videos'); }
else console.log('youtube feed: keeping previous copy');

await writeFile(OUT, JSON.stringify(data, null, 0) + '\n', 'utf8');

/* posts.json: نص كل مقال كامل + صوره — التطبيق بيحمّله عند فتح صفحة المذكرة */
const POUT = new URL('./posts.json', import.meta.url);
let prevPosts = null;
try { prevPosts = JSON.parse(await readFile(POUT, 'utf8')); } catch (e) { }
const postsOut = Object.keys(postsMap).length
  ? { v: createHash('sha1').update(JSON.stringify(postsMap)).digest('hex').slice(0, 12), built: data.built, posts: postsMap }
  : (prevPosts || null);
if (postsOut) {
  const samePosts = prevPosts && prevPosts.v === postsOut.v;
  if (!samePosts) await writeFile(POUT, JSON.stringify(postsOut) + '\n', 'utf8');
  console.log('posts.json: ' + Object.keys(postsOut.posts).length + ' مقال' + (samePosts ? ' (من غير تغيير)' : ''));
} else console.log('posts.json: مفيش بيانات — مفيش كتابة');

/* بصمة صغيرة جدًا: التطبيق بيسأل عليها كل ٥ ثواني ويعمل سحب للبيانات بس لو اتغيرت */
const fp = createHash('sha1').update(JSON.stringify([items, articles, videos, data.tiktok, tg])).digest('hex').slice(0, 12);
await writeFile(VOUT, JSON.stringify({ v: fp, t: data.builtAt, app: APP_VERSION }) + '\n', 'utf8');
console.log(JSON.stringify({ unchanged, 
  items: items.length, articles: articles.length, videos: videos.length,
  tiktok: data.tiktok.length, builtAt: data.builtAt, sources: data.sources,
}));

/* في GitHub Actions: نحفظ data.json والخلاصات في نفس الكوميت */
if (process.env.GITHUB_ACTIONS) {
  const cwd = new URL('.', import.meta.url).pathname;
  try {
    if (execSync('git status --porcelain', { cwd }).toString().trim()) {
      execSync('git add data.json version.json posts.json feeds', { cwd });
      try { execSync('git add tt-*.jpg', { cwd }); } catch (e) { }
      execSync('git -c user.name="mozkrat-bot" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -m "تحديث تلقائي للبيانات وخلاصات الفيديوهات"', { cwd });
      execSync('git push origin HEAD:main', { cwd });
      console.log('committed by build script');
    } else console.log('nothing to commit');
  } catch (e) { console.error('git skipped: ' + e.message); }
}

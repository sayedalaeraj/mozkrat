/* مذكرة التفوق — app v2 */
'use strict';

const SITE = 'https://akhbaronasayed.blogspot.com/';
const CHANNEL = 'https://www.youtube.com/@mathematicsexplanation';
const WA = 'https://wa.me/201140166196?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85+%D8%A3%D8%B3%D8%AA%D8%A7%D8%B0+%D8%A7%D9%84%D8%B3%D9%8A%D8%AF%D8%8C+%D8%AC%D8%A7%D9%8A+%D9%85%D9%86+%D8%AA%D8%B7%D8%A8%D9%8A%D9%82+%C2%AB%D9%85%D8%B0%D9%83%D8%B1%D8%A9+%D8%A7%D9%84%D8%AA%D9%81%D9%88%D9%82%C2%BB+%D9%88%D8%B9%D8%A7%D9%8A%D8%B2+%D8%A3%D8%B3%D8%AA%D9%81%D8%B3%D8%B1+%D8%B9%D9%86+%D8%A7%D9%84%D9%85%D8%B0%D9%83%D8%B1%D8%A7%D8%AA+%D9%88%D8%A7%D9%84%D9%86%D9%85%D8%A7%D8%B0%D8%AC.';
const VERSION = '2.0';
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const GRADE_ORDER = ['أولى ابتدائي','تانية ابتدائي','تالتة ابتدائي','رابعة ابتدائي','خامسة ابتدائي','سادسة ابتدائي',
  'أولى إعدادي','تانية إعدادي','تالتة إعدادي','أولى ثانوي','تانية ثانوي','تالتة ثانوي'];
const KIND_ORDER = ['مذكرات وملازم','نماذج امتحانات','تقييمات وزارية','حل الكتب'];
const KIND_CLASS = { 'مذكرات وملازم':'fb-k1', 'نماذج امتحانات':'fb-k2', 'تقييمات وزارية':'fb-k3', 'حل الكتب':'fb-k4' };

let DATA = { items: [], articles: [], videos: [], built: '' };
let GROUPS = [];
let IMGMAP = new Map();
let state = { tab: 'home', q: '', grade: '', kind: '' };
let deferredPrompt = null;

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* ---------- helpers ---------- */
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
  const p = d.split('-'); const m = parseInt(p[1], 10);
  if (!m) return d;
  return parseInt(p[2], 10) + ' ' + MONTHS[m - 1];
}
function esc(s) {
  return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const AR_NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const ICO = {
  pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  post: '<svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/></svg>',
  open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="m9 6 9 6-9 6Z"/></svg>',
};

/* ---------- theme ---------- */
function initTheme() {
  let t = null;
  try { t = localStorage.getItem('mt_theme'); } catch (e) { }
  if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setTheme(t);
  $('#themeBtn').addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('mt_theme', t); } catch (e) { }
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#0c1512' : '#0B3D2E');
  $('#themeBtn').setAttribute('aria-label', t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
}

/* ---------- data ---------- */
function toGroups(items) {
  const map = new Map();
  for (const it of items) {
    const key = it.p || it.t;
    let g = map.get(key);
    if (!g) {
      g = { key, t: it.t, p: it.p || '', g: it.g || '', term: it.term || '', k: it.k || '', d: it.d || '', img: it.img || '', files: [], post: true };
      map.set(key, g);
    }
    if (!g.g && it.g) g.g = it.g;
    if (!g.k && it.k) g.k = it.k;
    if (!g.term && it.term) g.term = it.term;
    if (!g.img && it.img) g.img = it.img;
    if (it.fid) { g.files.push({ fid: it.fid, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }); g.post = false; }
  }
  const arr = Array.from(map.values());
  for (const g of arr) {
    if (!g.img && g.p && IMGMAP.has(g.p)) g.img = IMGMAP.get(g.p);
  }
  arr.sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  return arr;
}

async function loadData() {
  try {
    const cached = localStorage.getItem('mt_data');
    if (cached) applyData(JSON.parse(cached));
  } catch (e) { }
  try {
    const r = await fetch('data.json', { cache: 'no-cache' });
    if (r.ok) {
      const d = await r.json();
      applyData(d);
      try { localStorage.setItem('mt_data', JSON.stringify(d)); } catch (e) { }
    }
  } catch (e) { }
  renderAll();
}

function applyData(d) {
  DATA = {
    items: Array.isArray(d.items) ? d.items : [],
    articles: Array.isArray(d.articles) ? d.articles : [],
    videos: Array.isArray(d.videos) ? d.videos : [],
    built: d.built || '',
  };
  IMGMAP = new Map();
  for (const a of DATA.articles) if (a.img) IMGMAP.set(a.u, a.img);
  GROUPS = toGroups(DATA.items);
}

function refreshFromBlog() {
  return new Promise(resolve => {
    const cb = 'mtFeed' + Date.now();
    const s = document.createElement('script');
    let done = false;
    const finish = ok => {
      if (done) return; done = true;
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      s.remove(); resolve(ok);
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
            IMGMAP = new Map();
            for (const a of DATA.articles) if (a.img) IMGMAP.set(a.u, a.img);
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
    const seen = new Set(); const files = [];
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
  renderCatbar();
  renderHome();
  renderGrades();
  renderLib();
  renderVideos();
  $('#verNum').textContent = VERSION;
  $('#builtOn').textContent = DATA.built ? 'آخر تحديث ' + fmtDate(DATA.built) + ' ' + DATA.built.slice(0, 4) : '';
}

function renderCatbar() {
  const kinds = {};
  GROUPS.forEach(g => { if (g.k) kinds[g.k] = (kinds[g.k] || 0) + 1; });
  const order = KIND_ORDER.filter(k => kinds[k]).concat(Object.keys(kinds).filter(k => KIND_ORDER.indexOf(k) < 0));
  const el = $('#catbar');
  el.innerHTML =
    `<button class="cat${state.kind ? '' : ' on'}" data-kind="">الكل</button>` +
    order.map(k => `<button class="cat${state.kind === k ? ' on' : ''}" data-kind="${esc(k)}">${esc(k)}</button>`).join('') +
    `<button class="cat" data-videos="1">فيديوهات</button>`;
  $$('.cat', el).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.videos) { go('vid'); return; }
    state.kind = b.dataset.kind;
    renderCatbar(); renderHome(); renderLib();
    if (state.tab === 'vid' || state.tab === 'me') go('lib');
  }));
}

function filtered(pool) {
  const q = norm(state.q);
  return (pool || GROUPS).filter(g => {
    if (state.grade && g.g !== state.grade) return false;
    if (state.kind && g.k !== state.kind) return false;
    if (!q) return true;
    const hay = norm(g.t + ' ' + g.g + ' ' + g.k + ' ' + g.term + ' ' + g.files.map(f => f.lab).join(' '));
    return q.split(' ').every(w => hay.indexOf(w) > -1);
  });
}

function coverHTML(g) {
  const cls = KIND_CLASS[g.k] || 'fb-k5';
  if (g.img) {
    return `<img loading="lazy" src="${esc(g.img)}" alt="" onerror="this.style.display='none';this.parentNode.classList.add('${cls}')">`;
  }
  return `<div class="tile-fallback ${cls}">${g.files && g.files.length ? ICO.pdf : ICO.post}${g.g ? `<span class="fb-grade">${esc(g.g)}</span>` : ''}</div>`;
}

function tileHTML(g) {
  const isPdf = g.files && g.files.length;
  const badge = isPdf
    ? `<span class="tile-badge">${g.files.length > 1 ? AR_NUM(g.files.length) + ' ملفات' : 'PDF'}</span>`
    : `<span class="tile-badge gold">مقال</span>`;
  const meta = [];
  if (g.g) meta.push(`<span class="tag grade">${esc(g.g)}</span>`);
  if (g.k) meta.push(`<span class="tag kind">${esc(g.k)}</span>`);
  if (!g.g && !g.k) meta.push(`<span class="tag">${esc(fmtDate(g.d))}</span>`);
  return `<button class="tile" data-key="${esc(g.key)}">
    <span class="tile-img">${coverHTML(g)}${badge}</span>
    <span class="tile-body">
      <span class="tile-title">${esc(g.t)}</span>
      <span class="tile-meta">${meta.join('')}</span>
    </span>
  </button>`;
}

function videoTile(v) {
  return `<a class="tile video" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">
    <span class="tile-img"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="">
      <span class="play-badge"><span>${ICO.play}</span></span></span>
    <span class="tile-body">
      <span class="tile-title">${esc(v.t)}</span>
      <span class="tile-meta"><span class="tag">${esc(fmtDate(v.d))}</span></span>
    </span>
  </a>`;
}

function bindTiles(root) {
  $$('.tile[data-key]', root).forEach(el => el.addEventListener('click', () => {
    const g = GROUPS.find(x => x.key === el.dataset.key);
    if (g) openSheet(g);
  }));
}

function renderHome() {
  const res = filtered();
  $('#homeGrid').innerHTML = res.slice(0, 12).map(tileHTML).join('');
  $('#homeCount').textContent = AR_NUM(res.length) + ' عنصر';
  bindTiles($('#homeGrid'));
  const v = (DATA.videos || []).slice(0, 3);
  $('#homeVideos').innerHTML = v.map(videoTile).join('');
}

function renderGrades() {
  const counts = {};
  GROUPS.forEach(g => { if (g.g) counts[g.g] = (counts[g.g] || 0) + 1; });
  const gOrder = GRADE_ORDER.filter(g => counts[g]).concat(Object.keys(counts).filter(g => GRADE_ORDER.indexOf(g) < 0));
  $('#gradeChips').innerHTML =
    `<button class="chip${state.grade ? '' : ' on'}" data-grade="">كل الصفوف</button>` +
    gOrder.map(g => `<button class="chip${state.grade === g ? ' on' : ''}" data-grade="${esc(g)}">${esc(g)}</button>`).join('');
  $$('.chip', $('#gradeChips')).forEach(b => b.addEventListener('click', () => {
    state.grade = b.dataset.grade; renderGrades(); renderLib();
  }));
}

function renderLib() {
  const res = filtered();
  $('#libCount').textContent = AR_NUM(res.length) + ' عنصر';
  $('#libGrid').innerHTML = res.map(tileHTML).join('');
  $('#libEmpty').hidden = res.length > 0;
  bindTiles($('#libGrid'));
}

function renderVideos() {
  const v = DATA.videos || [];
  $('#vidCount').textContent = v.length ? AR_NUM(v.length) + ' فيديو' : '';
  $('#vidGrid').innerHTML = v.map(videoTile).join('');
}

/* ---------- sheet ---------- */
let lastFocus = null;
function openSheet(g) {
  lastFocus = document.activeElement;
  const files = (g.files || []).map(f => `
    <a class="file-btn" href="https://drive.google.com/file/d/${esc(f.fid)}/view" target="_blank" rel="noopener">
      <span class="fi">${ICO.open}</span>
      <span><strong>${esc(f.lab || 'ملف PDF')}</strong>
      <small>فتح في جوجل درايف${f.pages ? ' · ' + AR_NUM(f.pages) + ' صفحات' : ''}</small></span>
    </a>`).join('');
  const tags = [
    g.g ? `<span class="tag grade">${esc(g.g)}</span>` : '',
    g.k ? `<span class="tag kind">${esc(g.k)}</span>` : '',
    g.term ? `<span class="tag">${esc(g.term)}</span>` : '',
    g.d ? `<span class="tag">${esc(fmtDate(g.d))}</span>` : '',
  ].join('');
  $('#sheetBody').innerHTML = `
    <h2 id="sheetTitle">${esc(g.t)}</h2>
    <div class="tags">${tags}</div>
    ${files ? `<div class="file-list">${files}</div>` : ''}
    <div class="sheet-actions">
      ${g.p ? `<a class="btn btn-line" href="${esc(g.p)}" target="_blank" rel="noopener">افتح المقال على الموقع</a>` : ''}
      <button class="btn btn-gold" id="sheetShare">شارك</button>
    </div>
    ${files ? '<p class="sheet-note">الملفات محفوظة على جوجل درايف وبتفتح بضغطة. لو الملف مش بيفتح، جرّب من المتصفح أو تواصل واتساب.</p>' : ''}`;
  const sh = $('#sheetShare');
  if (sh) sh.addEventListener('click', () => shareItem(g));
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

async function shareItem(g) {
  const url = g.p || location.href;
  try {
    if (navigator.share) { await navigator.share({ title: 'مذكرة التفوق', text: g.t, url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(g.t + '\n' + url); toast('اتنسخ اللينك'); }
  catch (e) { toast('مش قادر أنسخ، انسخ اللينك من المتصفح'); }
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'offline-pill'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2200);
}

/* ---------- navigation ---------- */
function go(tab) {
  state.tab = tab;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'lib') renderLib();
}

/* ---------- init ---------- */
function initNav() {
  $$('.tab').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => go(b.dataset.goto)));
  const homeSearch = $('#homeSearch');
  const homeGo = () => {
    state.q = homeSearch.value.trim();
    $('#libSearch').value = state.q;
    renderHome(); renderLib();
  };
  homeSearch.addEventListener('input', homeGo);
  homeSearch.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); homeSearch.blur(); } });
  $('#libSearch').addEventListener('input', e => {
    state.q = e.target.value; $('#homeSearch').value = state.q;
    renderLib(); renderHome();
  });
  $('#clearFilters').addEventListener('click', () => {
    state.q = ''; state.grade = ''; state.kind = '';
    $('#libSearch').value = ''; $('#homeSearch').value = '';
    renderCatbar(); renderGrades(); renderLib(); renderHome();
  });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  $('#waBtn').href = WA;
  $('#heroWa').href = WA;
  $('#heroWa').target = '_blank';
  $('#heroWa').rel = 'noopener';
  $('#ytAll').href = CHANNEL;
  $('#shareBtn').addEventListener('click', async () => {
    try {
      if (navigator.share) return void await navigator.share({ title: 'مذكرة التفوق', text: 'تطبيق مذكرة التفوق — ملازم ونماذج رياضيات', url: location.href });
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(location.href); toast('اتنسخ لينك التطبيق'); } catch (e) { toast(location.href); }
  });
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

function initSW() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme(); initNav(); initInstall(); initOnline(); initSW();
  loadData().then(() => {
    const p = new URLSearchParams(location.search).get('tab');
    if (p && document.getElementById('view-' + p)) go(p);
    if (navigator.onLine) refreshFromBlog();
  });
});

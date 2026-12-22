/* مذكرة التفوق — طبقة تحسينات (تحديث فوري + إشعارات + أغلفة للبطاقات)
   ملف مستقل بيتحمّل بعد app.js. أي تعديل فيه ياخد رقم إصدار جديد في index.html. */
(function () {
  'use strict';

  /* ============ 1) تحديث فوري: فحص ملف النسخة كل 5 ثواني ============ */
  var lastVer = null;
  var lastCheck = 0;

  function applyVersion(v) {
    if (!v || !v.v) return false;
    if (lastVer === null) { lastVer = v.v; return false; }
    if (v.v === lastVer) return false;
    lastVer = v.v;
    try {
      if (typeof window.refreshAll === 'function') window.refreshAll();
      else if (typeof window.loadData === 'function') window.loadData();
    } catch (e) { }
    return true;
  }

  function checkVersion() {
    if (document.hidden) return;
    if (Date.now() - lastCheck < 1800) return;
    lastCheck = Date.now();
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyVersion)
      .catch(function () { });
  }

  /* إعادة تحميل الصفحة لو الـ service worker نزّل إصدار جديد */
  var reloaded = false;
  function watchSW() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.addEventListener('message', function (ev) {
      var d = ev.data || {};
      if (d.type === 'SW_UPDATED' && !reloaded) {
        reloaded = true;
        setTimeout(function () { location.reload(); }, 800);
      }
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloaded) return;
      reloaded = true;
      setTimeout(function () { location.reload(); }, 800);
    });
  }

  /* ============ 2) الإشعارات: طلب الصلاحية وتسجيل الاشتراك ============ */
  var DISMISS_KEY = 'mt_notif_dismissed';

  function bannerEls() {
    return {
      box: document.getElementById('notifBanner'),
      btn: document.getElementById('notifBannerBtn'),
      x: document.getElementById('notifBannerClose')
    };
  }

  function hideBanner() {
    var b = bannerEls().box;
    if (b) b.hidden = true;
  }

  function showBanner() {
    var b = bannerEls().box;
    if (b) b.hidden = false;
  }

  function bannerText(title, sub) {
    var b = bannerEls().box;
    if (!b) return;
    var t = b.querySelector('.nb-txt');
    if (!t) return;
    t.innerHTML = '<strong></strong><span></span>';
    t.querySelector('strong').textContent = title;
    t.querySelector('span').textContent = sub;
  }

  function setBtn(label, disabled) {
    var btn = bannerEls().btn;
    if (!btn) return;
    btn.textContent = label;
    btn.disabled = !!disabled;
  }

  function pushOS(fn) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(fn);
  }

  function refreshNotifState() {
    var perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    if (perm === 'unsupported') { hideBanner(); return; }
    pushOS(function (OneSignal) {
      try {
        var sub = OneSignal.User && OneSignal.User.PushSubscription;
        var on = !!(sub && (sub.optedIn || sub.id));
        if (on) { hideBanner(); return; }
        var dismissed = false;
        try { dismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { }
        if (perm === 'granted') {
          bannerText('الإشعارات مش متسجّلة', 'دوس تفعيل عشان الاشتراك يتسجل ويوصلك كل جديد.');
          setBtn('تفعيل', false);
          showBanner();
          return;
        }
        if (perm === 'denied') {
          bannerText('الإشعارات مقفولة من إعدادات المتصفح', 'افتح إعدادات الموقع في كروم واسمح بالإشعارات، وبعدها ارجع هنا.');
          setBtn('إعادة المحاولة', false);
          showBanner();
          return;
        }
        if (!dismissed) {
          bannerText('فعّل إشعارات التطبيق', 'يوصلك تنبيه بأي مذكرة أو نموذج أو فيديو جديد — حتى والتطبيق مقفول.');
          setBtn('تفعيل', false);
          showBanner();
        }
      } catch (e) { }
    });
  }

  function initNotif() {
    var els = bannerEls();
    if (!els.box) return;

    if (els.x) {
      els.x.addEventListener('click', function () {
        hideBanner();
        try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) { }
      });
    }

    if (els.btn) {
      els.btn.addEventListener('click', function () {
        setBtn('بيفعّل…', true);
        pushOS(function (OneSignal) {
          var done = function (ok, msg) {
            if (ok) {
              bannerText('الإشعارات اتفعّلت ✓', 'هيوصلك تنبيه بكل جديد على طول.');
              setBtn('تم', true);
              setTimeout(hideBanner, 4000);
            } else {
              bannerText('الإشعارات لسه مش مفعّلة', msg || 'افتح التطبيق في كروم واسمح بالإشعارات.');
              setBtn('إعادة المحاولة', false);
            }
          };
          try {
            var p = OneSignal.Notifications.requestPermission();
            Promise.resolve(p).then(function () {
              if (OneSignal.Notifications.permission !== 'granted') {
                done(false, 'المتصفح رفض الصلاحية. من إعدادات الموقع في كروم اسمح بالإشعارات.');
                return;
              }
              var sub = OneSignal.User.PushSubscription;
              var finish = function () {
                var s = OneSignal.User.PushSubscription;
                if (s && (s.optedIn || s.id)) { done(true); return; }
                done(false, 'الصلاحية اتقبلت بس الاشتراك ما اتسجلش. جرّب تاني.');
              };
              try {
                Promise.resolve(sub.optIn()).then(finish).catch(finish);
              } catch (e) { finish(); }
            }).catch(function (e) {
              done(false, 'حصل خطأ أثناء التفعيل. جرّب تاني.');
            });
          } catch (e) {
            done(false, 'المتصفح مش بيدعم الإشعارات هنا.');
          }
        });
      });
    }

    refreshNotifState();
    setTimeout(refreshNotifState, 3000);
  }

  /* ============ 3) أغلفة بديلة للبطاقات اللي من غير صور ============ */
  var COVERS = [
    ['#0B3D2E', '#177A54', '#F5D67B'],
    ['#123A5A', '#1C6E8C', '#F2D48A'],
    ['#3B2A55', '#6A4B8A', '#F7DFA6'],
    ['#5A2A2A', '#8C3B3B', '#F6D9A0'],
    ['#2A4A1F', '#4F7A2E', '#F3E1A2']
  ];

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function pickPalette(kind) {
    var sum = 0;
    for (var i = 0; i < kind.length; i++) sum += kind.charCodeAt(i);
    return COVERS[sum % COVERS.length];
  }

  function coverFor(kind, grade) {
    var k = kind || 'مذكرة التفوق';
    var p = pickPalette(k);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs>' +
      '<rect width="480" height="320" fill="url(#g)"/>' +
      '<circle cx="424" cy="36" r="96" fill="' + p[2] + '" opacity="0.16"/>' +
      '<circle cx="36" cy="300" r="76" fill="' + p[2] + '" opacity="0.12"/>' +
      '<text x="240" y="146" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="36" font-weight="700" fill="' + p[2] + '">' + esc(k) + '</text>' +
      (grade ? '<text x="240" y="196" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="26" fill="#ffffff" opacity="0.94">' + esc(grade) + '</text>' : '') +
      '<text x="240" y="276" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="19" fill="#ffffff" opacity="0.72">مذكرة التفوق — رياضيات السيد الأعرج</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function textOf(card, sel) {
    var el = card.querySelector(sel);
    return el ? (el.textContent || '').trim() : '';
  }

  function applyCover(thumb, card) {
    var kind = textOf(card, '.tag.kind') || textOf(card, '.tag');
    var grade = textOf(card, '.tag.grade');
    var img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = coverFor(kind, grade);
    img.setAttribute('data-cover', '1');
    thumb.setAttribute('data-cover', '1');
    thumb.classList.remove('ph');
    thumb.innerHTML = '';
    thumb.appendChild(img);
  }


  function coverForCompact(kind, grade) {
    var label = String(kind || 'مذكرة').split(' ')[0];
    var p = pickPalette(kind || '');
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="16" fill="url(#g)"/>' +
      '<circle cx="104" cy="16" r="30" fill="' + p[2] + '" opacity="0.18"/>' +
      '<text x="60" y="74" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="46" font-weight="700" fill="' + p[2] + '">' + esc(label) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function decorateCompact(card) {
    var ico = card.querySelector('.card-ico');
    if (!ico) {
      ico = document.createElement('span');
      ico.className = 'card-ico';
      card.insertBefore(ico, card.firstChild);
    }
    if (ico.getAttribute('data-cover') === '1') return;
    var kind = textOf(card, '.tag.kind') || textOf(card, '.tag');
    var grade = textOf(card, '.tag.grade');
    var img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = coverForCompact(kind, grade);
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:10px;display:block';
    ico.innerHTML = '';
    ico.appendChild(img);
    ico.setAttribute('data-cover', '1');
  }

  function decorate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var cards = scope.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var thumb = card.querySelector('.lf-thumb') || card.querySelector('.thumb') || card.querySelector('.card-thumb');
      if (!thumb) { decorateCompact(card); continue; }
      if (thumb.getAttribute('data-cover') === '1') continue;
      if (card.getAttribute('data-cover') === '1') continue;
      var img = thumb.querySelector('img');
      if (img) {
        if (img.getAttribute('data-bound') === '1') continue;
        img.setAttribute('data-bound', '1');
        (function (t, c, im) {
          var fix = function () {
            if (t.getAttribute('data-cover') === '1') return;
            c.setAttribute('data-cover', '1');
            applyCover(t, c);
          };
          im.addEventListener('error', fix);
          if (im.complete && im.naturalWidth === 0) fix();
        })(thumb, card, img);
        continue;
      }
      applyCover(thumb, card);
    }
  }

  function watchCards() {
    decorate(document);
    var timer = null;
    try {
      var mo = new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () {
          timer = null;
          decorate(document);
          enhanceItem();
          fillItemBody();
          fixItemImages();
          stampVersion();
        }, 200);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
  }

  /* ============ 4) غلاف في صفحة تفاصيل العنصر اللي مالوش صورة أو صورته مكسورة ============ */
  function ensureItemCover() {
    var body = document.getElementById('itemBody');
    if (!body) return;
    if (body.querySelector('img.item-cover')) return;
    var imgs = [].slice.call(body.querySelectorAll('img'));
    var visible = imgs.filter(function (i) {
      return i.getAttribute('data-broken') !== '1' && i.style.display !== 'none';
    });
    if (visible.length) return;
    var titleEl = body.querySelector('.item-title');
    if (!titleEl) return;
    var item = findDataItem((titleEl.textContent || '').trim());
    var kind = item ? (item.k || '') : (textOf(body, '.tag.kind') || '');
    var grade = item ? (item.g || '') : (textOf(body, '.tag.grade') || '');
    var img = document.createElement('img');
    img.className = 'item-cover';
    img.loading = 'lazy';
    img.alt = '';
    img.src = coverFor(kind, grade);
    img.style.cssText = 'width:100%;max-width:560px;border-radius:16px;display:block;margin:14px auto 6px';
    var anchor = body.querySelector('.item-share');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(img, anchor.nextSibling);
    else body.insertBefore(img, body.firstChild);
  }

  function enhanceItem() { ensureItemCover(); }

  /* ============ 5) تعبئة نص المقال لو لسه مش موجود في posts.json ============ */
  var FEED_TTL = 60000, feedCache = null, feedAt = 0;

  function loadFeed(cb) {
    var now = Date.now();
    if (feedCache && now - feedAt < FEED_TTL) { cb(feedCache); return; }
    var name = 'mtFixFeed' + now;
    var s = document.createElement('script');
    var done = false;
    var finish = function (data) {
      if (done) return;
      done = true;
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      try { s.remove(); } catch (e) { }
      if (data) { feedCache = data; feedAt = Date.now(); }
      cb(data);
    };
    window[name] = function (feed) { finish((feed && feed.feed && feed.feed.entry) || []); };
    s.src = 'https://akhbaronasayed.blogspot.com/feeds/posts/default?alt=json-in-script&max-results=15&callback=' + name;
    s.onerror = function () { finish(null); };
    setTimeout(function () { finish(null); }, 9000);
    document.head.appendChild(s);
  }

  function htmlToText(html) {
    var t = String(html || '')
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ');
    var ta = document.createElement('textarea');
    ta.innerHTML = t;
    return ta.value.replace(/[ \t\u00a0]+/g, ' ').split('\n')
      .map(function (x) { return x.trim(); })
      .filter(function (x) { return x.length > 0; });
  }

  function escHtml(x) {
    return String(x).replace(/[&<>]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c];
    });
  }

  function findDataItem(title) {
    try {
      var list = (typeof DATA !== 'undefined' && DATA.items) ? DATA.items : [];
      for (var i = 0; i < list.length; i++) {
        if ((list[i].t || '').trim() === title) return list[i];
      }
    } catch (e) { }
    return null;
  }

  function fillItemBody() {
    var body = document.getElementById('itemBody');
    if (!body || body.getAttribute('data-fill') === 'done') return;
    var full = body.querySelector('.item-full');
    if (full && full.textContent.replace(/\s+/g, ' ').trim().length > 60) {
      body.setAttribute('data-fill', 'done');
      return;
    }
    var titleEl = body.querySelector('.item-title');
    if (!titleEl) return;
    var item = findDataItem((titleEl.textContent || '').trim());
    if (!item || !item.p) return;
    body.setAttribute('data-fill', 'done');
    loadFeed(function (entries) {
      if (!entries || !entries.length) return;
      var e = null;
      for (var i = 0; i < entries.length; i++) {
        var links = entries[i].link || [];
        for (var j = 0; j < links.length; j++) {
          if (links[j].rel === 'alternate' && links[j].href === item.p) { e = entries[i]; break; }
        }
        if (e) break;
      }
      if (!e) return;
      var html = (e.content && e.content.$t) || (e.summary && e.summary.$t) || '';
      var lines = htmlToText(html).filter(function (l) {
        return l.indexOf('كتب السيد الأعرج') < 0 && l.indexOf('اقرأ') !== 0;
      });
      if (!lines.length) return;
      var div = document.createElement('div');
      div.className = 'item-full';
      div.innerHTML = lines.map(function (l) { return '<p>' + escHtml(l) + '</p>'; }).join('');
      if (full && full.parentNode) full.parentNode.replaceChild(div, full);
      else {
        var anchor = body.querySelector('.item-share');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(div, anchor.nextSibling);
        else body.appendChild(div);
      }
      setTimeout(fixItemImages, 300);
    });
  }

  /* ============ 6) إخفاء الصور المكسورة عشان ما تسبش فراغ ============ */
  function fixItemImages() {
    var body = document.getElementById('itemBody');
    if (!body) return;
    var imgs = body.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        if (img.getAttribute('data-fxi') === '1') return;
        img.setAttribute('data-fxi', '1');
        var hide = function () {
          img.style.display = 'none';
          img.setAttribute('data-broken', '1');
          try { ensureItemCover(); } catch (e) { }
        };
        img.addEventListener('error', hide);
        if (img.complete && img.naturalWidth === 0) hide();
      })(imgs[i]);
    }
    try { ensureItemCover(); } catch (e) { }
  }


  /* ============ 7) رقم إصدار التطبيق ============ */
  var APP_VER = '2.0';
  function stampVersion() {
    try {
      var el = document.getElementById('verNum');
      if (el && el.textContent !== APP_VER) el.textContent = APP_VER;
    } catch (e) { }
    try {
      if (!document.body) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = walker.nextNode())) {
        var v = n.nodeValue || '';
        if (/الإصدار\s*[0-9]/.test(v)) {
          var nv = v.replace(/الإصدار\s*[0-9.]+/, 'الإصدار ' + APP_VER);
          if (nv !== v) n.nodeValue = nv;
        }
      }
    } catch (e) { }
  }

  /* ============ تشغيل ============ */
  function boot() {
    try { initNotif(); } catch (e) { }
    try { watchCards(); } catch (e) { }
    try { enhanceItem(); } catch (e) { }
    try { fillItemBody(); } catch (e) { }
    try { fixItemImages(); } catch (e) { }
    try { watchSW(); } catch (e) { }
    try { stampVersion(); } catch (e) { }
    setTimeout(stampVersion, 1500);
    setInterval(checkVersion, 2000);
    setTimeout(checkVersion, 1500);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) checkVersion();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

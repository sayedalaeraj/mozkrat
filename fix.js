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
    if (Date.now() - lastCheck < 4500) return;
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
    if (Date.now() - lastCheck < 4500) return;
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

  function decorate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var cards = scope.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var thumb = card.querySelector('.lf-thumb') || card.querySelector('.thumb') || card.querySelector('.card-thumb');
      if (!thumb) continue;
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
        }, 200);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
  }

  /* ============ 4) غلاف في صفحة تفاصيل العنصر اللي مالوش صورة ============ */
  function enhanceItem() {
    var body = document.getElementById('itemBody');
    if (!body) return;
    if (body.getAttribute('data-cover-done') === '1') return;
    var titleEl = body.querySelector('.item-title');
    if (!titleEl) return;
    var title = (titleEl.textContent || '').trim();
    var item = null;
    try {
      var list = (typeof DATA !== 'undefined' && DATA.items) ? DATA.items : [];
      for (var i = 0; i < list.length; i++) {
        if ((list[i].t || '').trim() === title) { item = list[i]; break; }
      }
    } catch (e) { return; }
    if (!item) return;
    if (item.img) return;
    if (body.querySelector('.item-full img')) return;
    body.setAttribute('data-cover-done', '1');
    var img = document.createElement('img');
    img.className = 'item-cover';
    img.loading = 'lazy';
    img.alt = '';
    img.src = coverFor(item.k || '', item.g || '');
    img.style.cssText = 'width:100%;max-width:560px;border-radius:16px;display:block;margin:14px auto 6px';
    var anchor = body.querySelector('.item-share');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(img, anchor.nextSibling);
    else body.insertBefore(img, body.firstChild);
  }

  /* ============ تشغيل ============ */
  function boot() {
    try { initNotif(); } catch (e) { }
    try { watchCards(); } catch (e) { }
    try { enhanceItem(); } catch (e) { }
    try { watchSW(); } catch (e) { }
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

/* حارس التنقّل — ممنوع أي تغيير لعنوان الصفحة الرئيسية مش جاي من ضغطة مستخدم جوه التطبيق.
   بيشتغل قبل أي سكريبت تاني، ويمنع: نوافذ منبثقة، تحويل الصفحة لموقع خارجي،
   وأي لينك خارجي يطلع المتصفح. اللينك الخارجي يفتح جوّه التطبيق أو يتلغى. */
(function () {
  'use strict';
  var ORIGIN = location.origin;
  var KEY = 'navguard_v1';
  var HOST = location.hostname;

  function log(o) {
    try {
      o.t = new Date().toISOString().slice(11, 19);
      o.h = HOST;
      o.p = location.pathname;
      var L = JSON.parse(sessionStorage.getItem(KEY) || '[]');
      L.push(o);
      sessionStorage.setItem(KEY, JSON.stringify(L.slice(-80)));
    } catch (e) { }
  }

  function external(u) {
    return /^https?:\/\//i.test(u) && u.indexOf(ORIGIN) !== 0;
  }

  /* يوتيوب: يفتح مدمج جوّه التطبيق بدل ما يطلع المتصفح */
  function embedYT(u) {
    var m = /(?:youtube\.com\/watch\?[^#]*[?&]v=|youtu\.be\/)([\w-]{6,})/i.exec(u);
    if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&playsinline=1';
    return u;
  }

  /* 1) ممنوع أي نافذة جديدة: أي window.open يتحوّل لعارض جوّه التطبيق */
  var wrapped = false;
  window.open = function (url) {
    var u = String(url || '');
    if (wrapped) return null;
    if (!/^https?:\/\//i.test(u)) { log({ blocked: 'open', u: u.slice(0, 120) }); return null; }
    if (typeof window.openInApp === 'function') {
      wrapped = true;
      try { window.openInApp(embedYT(u)); log({ moved: 'open-inapp', u: u.slice(0, 200) }); }
      catch (e) { log({ blocked: 'open', u: u.slice(0, 200) }); }
      finally { wrapped = false; }
      return null;
    }
    log({ blocked: 'open', u: u.slice(0, 200) });
    return null;
  };

  /* 2) ممنوع أي تنقّل خارجي غير ناتج عن ضغطة */
  try {
    if (window.navigation && window.navigation.addEventListener) {
      navigation.addEventListener('navigate', function (e) {
        var dest = '';
        try { dest = e.destination.url; } catch (x) { }
        if (!dest || dest.indexOf(ORIGIN) === 0) return;
        if (e.userInitiated) { log({ allowed: 'nav', to: dest.slice(0, 200) }); return; }
        e.preventDefault();
        log({ blocked: 'nav', to: dest.slice(0, 200) });
      });
    }
  } catch (e) { }

  /* 3) اللينكات الخارجية: جوّه التطبيق أو تتلغى */
  var SKIP = /^(mailto:|tel:|sms:|whatsapp:|intent:)|(^|\/\/)(wa\.me|api\.whatsapp\.com|t\.me)/i;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (a.closest('#inApp')) return;
    var href = a.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href) && href.indexOf('//') !== 0) return;
    var abs;
    try { abs = new URL(href, location.href).href; } catch (x) { return; }
    if (abs.indexOf(ORIGIN) === 0) return;
    if (SKIP.test(href) || SKIP.test(abs)) return;
    e.preventDefault();
    e.stopPropagation();
    log({ ext: 'tap', to: abs.slice(0, 200) });
    if (typeof window.openInApp === 'function') {
      try { window.openInApp(embedYT(abs)); return; } catch (x) { }
    }
    log({ ext: 'cancelled', to: abs.slice(0, 200) });
  }, true);

  /* سجل للفحص: window.__navguard.read() */
  window.__navguard = {
    read: function () { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { return []; } },
    clear: function () { try { sessionStorage.removeItem(KEY); } catch (e) { } }
  };
})();

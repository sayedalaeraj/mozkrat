/* بانر واحد في آخر المحتوى للصفحات الساكنة (اللغات وصفحات المكتبة) — بانر بس، بدون بوب أب */
(function () {
  'use strict';
  var ZONES = { small: { key: 'fc1887855fbd6b013a2567d2b6290d4e', width: 320, height: 50 } };
  function mount(slot) {
    if (!slot || slot.dataset.loaded) return;
    if (/\bpages\.dev$/i.test(location.hostname)) { slot.hidden = true; return; }
    var z = ZONES[slot.dataset.size || 'small'];
    if (!z || !z.key) { slot.hidden = true; return; }
    slot.dataset.loaded = '1';
    /* الإعلان في إطار من صفحة حقيقية على نفس الدومين + sandbox بيمنع التحويل التلقائي */
    var f = document.createElement('iframe');
    f.title = 'إعلان';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation-by-user-activation');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'width:' + z.width + 'px;max-width:100%;height:' + z.height + 'px;border:0;display:block;background:transparent';
    f.src = 'ad/frame.html?k=' + encodeURIComponent(z.key) + '&w=' + z.width + '&h=' + z.height;
    slot.appendChild(f);
    var tries = 0;
    var check = function () {
      tries++;
      var filled = false;
      try { var d = f.contentDocument; filled = !!(d && d.querySelector('iframe[src], img, ins')); } catch (e) { }
      if (filled) { slot.hidden = false; slot.dataset.empty = ''; return; }
      if (tries >= 10) { slot.hidden = true; slot.dataset.empty = '1'; return; }
      setTimeout(check, 3000);
    };
    setTimeout(check, 3000);
  }

  /* نفس رقم الإصدار من المصدر الواحد (version.json → app) للصفحات اللي مش بتحمّل ver.js */
  function stampVer() {
    try {
      fetch('appversion.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
        .then(function (j) {
          if (j && j.app) return j;
          return fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .catch(function () { return null; });
        })
        .then(function (j) {
          if (!j || !j.app) return;
          var v = String(j.app), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
          while ((n = w.nextNode())) {
            var t = n.nodeValue || '';
            if (!/الإصدار|Version|Sürüm|\(v[0-9]/.test(t)) continue;
            var nt = t.replace(/(الإصدار)\s*[0-9]+(?:\.[0-9]+)*/g, '$1 ' + v)
                      .replace(/(Version|Sürüm)\s+[0-9]+(?:\.[0-9]+)*/g, '$1 ' + v)
                      .replace(/\(v[0-9]+(?:\.[0-9]+)*\)/g, '(v' + v + ')');
            if (nt !== t) n.nodeValue = nt;
          }
        })
        .catch(function () { });
    } catch (e) { }
  }
  function boot() {
    try { stampVer(); } catch (e) { }
    var slots = document.querySelectorAll('.ad-slot');
    for (var i = 0; i < slots.length; i++) mount(slots[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* بانر واحد في آخر المحتوى للصفحات الساكنة (اللغات وصفحات المكتبة) — بانر بس، بدون بوب أب */
(function () {
  'use strict';
  var ZONES = { small: { key: 'fc1887855fbd6b013a2567d2b6290d4e', width: 320, height: 50 } };
  function mount(slot) {
    if (!slot || slot.dataset.loaded) return;
    var z = ZONES[slot.dataset.size || 'small'];
    if (!z || !z.key) { slot.hidden = true; return; }
    slot.dataset.loaded = '1';
    /* التاج جوه إطار معزول (sandbox) عشان أي إعلان ما يقدرش يودّي الصفحة كلها لمكان تاني */
    var doc = '<!doctype html><meta charset="utf-8">' +
      '<style>html,body{margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden}</style>' +
      '<scr' + 'ipt>atOptions={key:"' + z.key + '",format:"iframe",height:' + z.height + ',width:' + z.width + ',params:{}};</scr' + 'ipt>' +
      '<scr' + 'ipt data-cfasync="false" src="https://bauval.org/22/' + z.key + '"></scr' + 'ipt>';
    var f = document.createElement('iframe');
    f.title = 'إعلان';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'width:' + z.width + 'px;max-width:100%;height:' + z.height + 'px;border:0;display:block;background:transparent';
    f.srcdoc = doc;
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

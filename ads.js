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
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'width:' + z.width + 'px;max-width:100%;height:' + z.height + 'px;border:0;display:block;background:transparent';
    f.src = 'ad/frame.html?k=' + encodeURIComponent(z.key) + '&w=' + z.width + '&h=' + z.height;
    slot.appendChild(f);
    /* الإطار معزول تمامًا: بنعرف فيه إعلان ولا لأ من رسالة الإطار نفسه */
    var done = false;
    var onMsg = function (ev) {
      if (ev.source !== f.contentWindow) return;
      var d = ev.data || {};
      if (d.mkad !== 1) return;
      done = true;
      /* المساحة بتفضل ظاهرة حتى لو الإعلان اتأخر */
      slot.hidden = false;
      slot.dataset.empty = d.filled ? '' : '1';
      window.removeEventListener('message', onMsg);
    };
    window.addEventListener('message', onMsg);
    setTimeout(function () {
      if (done) return;
      done = true;
      /* مهلة 25 ثانية من غير إخفاء: الموضع بيفضل محجوز */
      slot.hidden = false;
      slot.dataset.empty = '1';
      window.removeEventListener('message', onMsg);
    }, 25000);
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

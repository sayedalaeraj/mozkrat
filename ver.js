/* رقم إصدار التطبيق — مصدر واحد: version.json (الحقل app).
   بيشتغل في أي صفحة فيها عنصر #verNum أو نص فيه «الإصدار 2.x» / «Version 2.x». */
(function () {
  'use strict';
  var VER = null;
  function fixText(s) {
    if (!VER) return s;
    return s
      .replace(/(الإصدار)\s*[0-9]+(?:\.[0-9]+)*/g, '$1 ' + VER)
      .replace(/(Version|Sürüm)\s+[0-9]+(?:\.[0-9]+)*/g, '$1 ' + VER)
      .replace(/\(v[0-9]+(?:\.[0-9]+)*\)/g, '(v' + VER + ')');
  }
  function stamp() {
    if (!VER) return;
    try {
      var el = document.getElementById('verNum');
      if (el) { el.textContent = VER; el.setAttribute('data-appver', VER); }
    } catch (e) { }
    try {
      if (!document.body) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue || '';
        if (!/الإصدار|Version|Sürüm|\(v[0-9]/.test(v)) continue;
        var nv = fixText(v);
        if (nv !== v) n.nodeValue = nv;
      }
    } catch (e) { }
  }
  function load() {
    fetch('appversion.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (j) {
        if (j && j.app) { VER = String(j.app); stamp(); return null; }
        return fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (k) { if (k && k.app) { VER = String(k.app); stamp(); } })
          .catch(function () { });
      });
  }
  window.stampAppVer = stamp;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
  window.addEventListener('load', function () {
    load();
    [600, 2000, 5000].forEach(function (t) { setTimeout(stamp, t); });
  });
})();

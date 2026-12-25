/* بانرات التطبيق: 4 مواضع في الرئيسية بين الكروت — كل بانر داخل إطار مستقل،
   بدون بوب أب وبدون أي طبقة تغطي المحتوى. */
(function () {
  'use strict';
  var ZONES = {
    small: { key: 'eab6fde4609275c36a4b3ace22c813e8', width: 320, height: 50 },
    square: { key: '919c8019ff098965e7d872af101fac5d', width: 300, height: 250 }
  };
  var HOME = ['home-top', 'home-mid', 'home-mid2', 'home-bottom'];
  function frame(z) {
    var doc = '<!doctype html><meta charset="utf-8">' +
      '<style>html,body{margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden}</style>' +
      '<scr' + 'ipt>atOptions={key:"' + z.key + '",format:"iframe",height:' + z.height + ',width:' + z.width + ',params:{}};</scr' + 'ipt>' +
      '<scr' + 'ipt data-cfasync="false" src="https://bauval.org/22/' + z.key + '"></scr' + 'ipt>';
    var f = document.createElement('iframe');
    f.title = 'إعلان';
    f.setAttribute('scrolling', 'no');
    f.setAttribute('loading', 'lazy');
    f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms');
    f.style.cssText = 'width:' + z.width + 'px;max-width:100%;height:' + z.height + 'px;border:0;display:block;background:transparent';
    f.srcdoc = doc;
    return f;
  }
  function mount(slot) {
    if (!slot || slot.dataset.mkAd) return;
    var name = slot.dataset.ad || '';
    if (HOME.indexOf(name) < 0) return;
    slot.dataset.mkAd = '1';
    var z = ZONES[slot.dataset.size || 'small'] || ZONES.small;
    slot.style.cssText = 'display:flex;justify-content:center;align-items:center;margin:14px 0;min-height:' + z.height + 'px;overflow:hidden';
    var f = frame(z);
    slot.appendChild(f);
    /* لو الشبكة مرجّعتش إعلان، نخفي المكان بدل ما يبان فراغ (بنسيب وقت للتحميل) */
    var tries = 0;
    var watch = function () {
      tries++;
      try {
        var d = f.contentDocument;
        if (d && d.body && d.body.children.length > 0) { return; }
        if (tries >= 4) { slot.style.display = 'none'; return; }
      } catch (e) { if (tries >= 4) { slot.style.display = 'none'; return; } }
      setTimeout(watch, 6000);
    };
    setTimeout(watch, 6000);
  }
  var pending = null;
  function scan() {
    pending = null;
    var done = 0;
    for (var i = 0; i < HOME.length; i++) {
      var s = document.querySelector('.ad-slot[data-ad="' + HOME[i] + '"]');
      if (s) { mount(s); if (s.dataset.mkAd) done++; }
    }
    if (done === HOME.length && scan.io) { scan.io.disconnect(); scan.io = null; }
  }
  function later() { if (!pending) pending = setTimeout(scan, 400); }
  /* نستبدل دالة التحميل الأصلية: الكروت بتترسم بعد تحميل البيانات،
     فالمراقبة بتركّب البانرات أول ما المواضع تظهر. */
  window.initAds = function () {
    scan();
    try {
      if (!scan.io) { scan.io = new MutationObserver(later); scan.io.observe(document.body, { childList: true, subtree: true }); }
    } catch (e) { }
    setTimeout(scan, 1500);
    setTimeout(scan, 4000);
  };
  document.addEventListener('DOMContentLoaded', function () { setTimeout(scan, 800); });
  if (document.readyState !== 'loading') { setTimeout(scan, 800); }
})();

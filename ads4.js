/* بانرات التطبيق: 4 مواضع في الرئيسية بين الكروت — كل بانر داخل إطار مستقل،
   بدون بوب أب وبدون أي طبقة تغطي المحتوى. */
(function () {
  'use strict';
  var ZONES = {
    small: { key: 'fc1887855fbd6b013a2567d2b6290d4e', width: 320, height: 50 },
    square: { key: 'e532d3e1088ea5091941e89f74a1329a', width: 300, height: 250 }
  };
  var HOME = ['home-top', 'home-mid', 'home-mid2', 'home-bottom'];
  function mount(slot) {
    if (!slot || slot.dataset.mkAd) return;
    var name = slot.dataset.ad || '';
    if (HOME.indexOf(name) < 0) return;
    slot.dataset.mkAd = '1';
    if (/\bpages\.dev$/i.test(location.hostname)) { slot.style.display = 'none'; return; }
    var z = ZONES[slot.dataset.size || 'small'] || ZONES.small;
    slot.style.cssText = 'display:flex;justify-content:center;align-items:center;margin:14px 0;min-height:0;overflow:hidden';
    /* الإعلان في إطار من صفحة حقيقية على نفس الدومين + sandbox بيمنع التحويل التلقائي */
    var f = document.createElement('iframe');
    f.title = 'إعلان';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation-by-user-activation');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'width:' + z.width + 'px;max-width:100%;height:' + z.height + 'px;border:0;display:block;background:transparent';
    f.src = 'ad/frame.html?k=' + encodeURIComponent(z.key) + '&w=' + z.width + '&h=' + z.height;
    slot.appendChild(f);
    var tries = 0;
    var watch = function () {
      tries++;
      var ad = false;
      try { var d = f.contentDocument; ad = !!(d && d.querySelector('iframe[src], img, ins')); } catch (e) { }
      if (ad) { slot.style.minHeight = z.height + 'px'; return; }
      if (tries >= 5) { slot.style.display = 'none'; return; }
      setTimeout(watch, 3000);
    };
    setTimeout(watch, 3000);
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

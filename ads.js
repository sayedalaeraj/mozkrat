/* بانر واحد في آخر المحتوى للصفحات الساكنة (اللغات وصفحات المكتبة) — بانر بس، بدون بوب أب */
(function () {
  'use strict';
  var ZONES = { small: { key: 'eab6fde4609275c36a4b3ace22c813e8', width: 320, height: 50 } };
  function mount(slot) {
    if (!slot || slot.dataset.loaded) return;
    var z = ZONES[slot.dataset.size || 'small'];
    if (!z || !z.key) { slot.hidden = true; return; }
    slot.dataset.loaded = '1';
    window.atOptions = { key: z.key, format: 'iframe', height: z.height, width: z.width, params: {} };
    var tag = document.createElement('script');
    tag.type = 'text/javascript';
    tag.setAttribute('data-cfasync', 'false');
    tag.src = 'https://bauval.org/22/' + z.key;
    slot.appendChild(tag);
    var tries = 0;
    var check = function () {
      tries++;
      var filled = !!slot.querySelector('iframe, img, ins');
      if (filled) { slot.hidden = false; slot.dataset.empty = ''; return; }
      if (tries >= 10) { slot.hidden = true; slot.dataset.empty = '1'; return; }
      setTimeout(check, 3000);
    };
    setTimeout(check, 3000);
  }
  function boot() {
    var slots = document.querySelectorAll('.ad-slot');
    for (var i = 0; i < slots.length; i++) mount(slots[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

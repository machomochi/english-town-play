/* EnglishTown: tell her when the game can't save (break test 2, B2). Plain script: window.SaveWarn.
   Every save is wrapped so a failure never stops the game; with the phone's storage full that meant a whole day played
   and never kept, with no sign. Now a failed save shows a red strip at the top until a save works again.
   It takes no taps, so it never blocks a button under it.
   SaveWarn.fail()   a save just failed     SaveWarn.ok()   a save just worked     SaveWarn.shown() -> boolean */
(function () {
  'use strict';
  var el = null, fails = 0;
  function show() {
    if (el || !document.body) { return; }
    el = document.createElement('div'); el.id = 'save-warn'; el.setAttribute('role', 'alert');
    el.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 6px);transform:translateX(-50%);z-index:9999;' +
      'max-width:92vw;box-sizing:border-box;padding:6px 14px;background:#b3261e;color:#fff;border:2px solid #2a1a12;border-radius:6px;' +
      'font-family:var(--et-f-read,sans-serif);font-size:clamp(13px,2.6vmin,20px);line-height:1.3;text-align:center;pointer-events:none';
    var a = document.createElement('div'); a.textContent = 'The phone is full. The game can\u2019t save!'; a.style.fontWeight = '700';
    var b = document.createElement('div'); b.textContent = 'Delete some photos or apps, then play on.'; b.style.fontSize = '.85em';
    el.appendChild(a); el.appendChild(b); document.body.appendChild(el);
  }
  window.SaveWarn = {
    // one failure can be a moment's hiccup: show it from the second in a row
    fail: function () { fails++; if (fails >= 2) { show(); } },
    ok: function () { fails = 0; if (el) { el.remove(); el = null; } },
    shown: function () { return !!el; }
  };
})();

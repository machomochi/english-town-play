/* EnglishTown: one window at a time (break test, 18 Dec: two windows wiped each other's progress).
   Opening the game (a second tab, Play.bat twice, the phone app and a browser tab) makes the newest window the one
   that saves. Each window writes its own id to localStorage['englishtown.window'] when it opens and again when she
   comes back to it ("Play here"). Every write to her save first checks that id: a window that is no longer the one
   that saves stops writing it and shows "The game is open in another window." with a "Play here" button, which reloads
   it so it reads the newer save and takes over. So an older window can never write an older save over a newer one.
   Only her save key is guarded (Settings like the AI keys or the voice pack still save anywhere).
   In practice mode (practice/practice.js, loaded first) both keys are moved into the practice slot, so the practice page
   and the real game don't stop each other. Off in ?test=1 runs, where checks open many pages at once.
   window.OneWin = { mine() -> bool, claim() } */
(function () {
  'use strict';
  if (/[?&]test=1(&|$)/.test(location.search)) { return; }
  var SAVE = 'englishtown.save.v1', KEY = 'englishtown.window';
  var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  var SP, set, rem, get, lost = false, shown = null;
  try { SP = Storage.prototype; set = SP.setItem; rem = SP.removeItem; get = SP.getItem; } catch (e) { return; }
  function ls() { try { return window.localStorage; } catch (e) { return null; } }
  function owner() { var s = ls(); try { return s ? get.call(s, KEY) : null; } catch (e) { return null; } }
  function claim() { var s = ls(); try { if (s) { set.call(s, KEY, id); } } catch (e) {} lost = false; }
  // true while this window is the one that saves (a window whose browser can't keep the id still saves, as before)
  function mine() {
    if (lost) { return false; }
    var o = owner();
    if (o && o !== id) { lose(); return false; }
    return true;
  }
  function lose() {
    lost = true;
    if (shown || !document.body) { return; }
    var d = document.createElement('div');
    d.className = 'onewin';
    d.setAttribute('role', 'alertdialog');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(20,16,28,.82);font-size:20px;line-height:1.35;color:#fff;text-align:center;padding:16px';
    var p = document.createElement('div'); p.className = 'et-panel';
    p.style.cssText = 'max-width:440px;padding:18px 20px;display:flex;flex-direction:column;gap:14px;align-items:center';
    var t = document.createElement('p'); t.style.margin = '0'; t.textContent = 'The game is open in another window.';
    var b = document.createElement('button'); b.className = 'et-btn'; b.textContent = 'Play here';
    b.style.cssText = 'min-height:48px;min-width:160px;font-size:20px;background:#2f8f83;color:#fff;border:3px solid #1d5c55;border-radius:6px;cursor:pointer';
    b.onclick = function () { claim(); location.reload(); };
    p.appendChild(t); p.appendChild(b); d.appendChild(p); document.body.appendChild(d);
    shown = d;
  }
  try {
    SP.setItem = function (k, v) {
      if (this === ls() && String(k) === SAVE && !mine()) { return; }
      return set.call(this, k, v);
    };
    SP.removeItem = function (k) {
      if (this === ls() && String(k) === SAVE && !mine()) { return; }
      return rem.call(this, k);
    };
  } catch (e) { return; }
  claim();
  // another window opened, or she pressed "Play here" there: say so at once, not only at the next save
  window.addEventListener('storage', function (e) { if (e.key === KEY && e.newValue && e.newValue !== id) { lose(); } });
  // coming back to this window: check, in case the event was missed (some file:// browsers don't send it)
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { mine(); } });
  window.addEventListener('focus', function () { mine(); });
  window.OneWin = { mine: mine, claim: claim };
})();

/* EnglishTown: move her game to another browser (break test 2, A3 and C7). Plain script: window.MoveSave.
   On an iPhone, WeChat, Safari and the Home Screen app each keep their own save, so a game started in one starts again
   at day 1 in the next. In the settings (for the helper): "Copy my save" gives a code; "Load a save" in the other
   browser takes it, and the game reloads there with her days, words, coins and things.
   The code holds her save and the game's own small records (the January shops she has seen, his best scores), never
   the AI settings (they may hold an API key) and never the mic log. Diary recordings stay on the first device.
   MoveSave.code() -> 'ETSAVE1:...'     MoveSave.load(text) -> true when it was a good code and was written
   MoveSave.panel(box, mode)             the two buttons' work, in a block at the end of the settings card */
(function () {
  'use strict';
  var SAVE = 'englishtown.save.v1', KEYS = [SAVE, 'englishtown.stores.v1', 'et.hisbest', 'et.barista.level'], HEAD = 'ETSAVE1:';
  function b64(s) { var u = new TextEncoder().encode(s), t = ''; for (var i = 0; i < u.length; i += 8192) { t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); } return btoa(t); }
  function unb64(s) { var t = atob(s), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) { u[i] = t.charCodeAt(i); } return new TextDecoder().decode(u); }
  function code() {
    var o = {}; KEYS.forEach(function (k) { try { var v = localStorage.getItem(k); if (v != null) { o[k] = v; } } catch (e) {} });
    return HEAD + b64(JSON.stringify(o));
  }
  function read(text) {
    try {
      var t = String(text || '').replace(/\s+/g, ''), at = t.indexOf(HEAD); if (at < 0) { return null; }
      var o = JSON.parse(unb64(t.slice(at + HEAD.length)));
      var j = o && typeof o[SAVE] === 'string' ? JSON.parse(o[SAVE]) : null;
      return j && typeof j === 'object' && j.v === 1 ? o : null;   // main.js repairs the rest when it loads
    } catch (e) { return null; }
  }
  function load(text) {
    var o = read(text); if (!o) { return false; }
    try { KEYS.forEach(function (k) { if (typeof o[k] === 'string') { localStorage.setItem(k, o[k]); } else { localStorage.removeItem(k); } }); } catch (e) { return false; }
    if (window.ET) { ET.loaded = false; }   // the page reloads in a moment: until then this game's old save must not be written over the new one
    if (window.SaveCopy && !window.TEST) { SaveCopy.put(SAVE); }
    return true;
  }
  function panel(box, mode) {
    var out = document.getElementById('move-save');
    if (!out) { out = document.createElement('div'); out.id = 'move-save'; out.style.cssText = 'display:block;width:100%;margin:10px 0;text-align:center'; box.appendChild(out); }
    out.textContent = '';
    setTimeout(function () { try { out.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 0);
    var a = document.createElement('textarea'); a.rows = 3; a.style.cssText = 'width:100%;box-sizing:border-box;font-size:12px'; a.onkeydown = function (e) { e.stopPropagation(); };
    var msg = document.createElement('div'); msg.className = 'small';
    if (mode === 'copy') {
      a.value = code(); a.readOnly = true; out.appendChild(a); out.appendChild(msg);
      // the line under the code is filled in later: bring it into view then too (QA 19 Dec: cut off under the settings card on an iPhone SE)
      var seen = function () { try { msg.scrollIntoView({ block: 'nearest' }); } catch (e) {} };
      var done = function () { msg.textContent = 'Copied. In the other browser: Settings, Load a save, paste.'; seen(); };
      var hand = function () { a.focus(); a.select(); msg.textContent = 'Select all of this and copy it. In the other browser: Settings, Load a save, paste.'; seen(); };
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(a.value) : Promise.reject()).then(done, hand);
      return;
    }
    a.placeholder = 'Paste the save code here'; out.appendChild(a);
    var go = document.createElement('button'); go.textContent = 'Load it (this game is replaced)'; out.appendChild(go); out.appendChild(msg);
    go.onclick = function () {
      if (!load(a.value)) { msg.textContent = 'That is not a save code. Copy the whole code and try again.'; try { msg.scrollIntoView({ block: 'nearest' }); } catch (e) {} return; }
      msg.textContent = 'Loaded. Starting...'; setTimeout(function () { location.reload(); }, 600);
    };
  }
  window.MoveSave = { code: code, load: load, read: read, panel: panel };
})();

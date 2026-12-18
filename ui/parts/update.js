/* EnglishTown phone link: "Update the game" (Daniel, 18 Dec; plans/download-plan.md).
   "For people who have already saved it and the game's still running: you need to update the game, I'm going to
   download a little bit, and you have to refresh."
   Only on the hosted copy (needs window.Offline from ui/parts/offline.js). The laptop, file:// and localhost: nothing.

   - Asks version.txt (never cached) 20 s after the game opens, whenever she comes back to it (the Home Screen app
     left in the background for days), and every 30 minutes while it is open. At most once every 10 minutes.
   - A newer version: at the next calm moment (walking about: no talk, lesson, mini-game or menu open) a card says
     "Update the game" with a big green Update and a small Later. Later asks again next time she comes back.
   - Update: downloads only the files that changed (Offline.download, the same downloader as the start screen), with
     a bar. Then "Done! Close the game and open it again." and a Restart button that saves and reloads the page.
     The saved game is never touched: it lives in localStorage, which a reload keeps; ET.save() runs first.
   - No internet: "No internet right now. We'll try again later." and OK.
   window.Update = { check(force) } */
(function () {
  'use strict';
  var O = window.Offline; if (!O || !O.download) { return; }
  var B = window.BUILD, last = 0, found = '', open = false, waitT = 0;
  var GAP = 10 * 60e3, EVERY = 30 * 60e3;

  function check(force) {
    if (open || document.hidden || !navigator.onLine) { return; }
    var now = Date.now(); if (!force && now - last < GAP) { return; } last = now;
    fetch('version.txt?t=' + now, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (v) {
      v = (v || '').trim();
      if (!/^[0-9a-f]{4,40}$/.test(v) || v === B) { return; }   // a trial copy ("w") never asks
      found = v; whenCalm();
    }).catch(function () {});
  }
  // a calm moment: the start screen is gone, she is walking about, nothing is open
  function calm() {
    if (document.hidden || document.querySelector('.ph-start') || !window.UI || UI.isOpen) { return false; }
    var E = window.ET; if (!E || !E.G || E.G.busy || E.G.mini) { return false; }
    if (window.MiniGames && MiniGames.active && MiniGames.active()) { return false; }
    return true;
  }
  function whenCalm() {
    clearTimeout(waitT);
    if (open || !found) { return; }
    if (calm()) { ask(found); } else { waitT = setTimeout(whenCalm, 3000); }
  }

  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  function btn(row, cls, text, go) { var b = el('button', 'et-btn ' + cls, text, row); b.type = 'button'; b.onclick = go; return b; }
  function card() {
    UI.open(false); open = true;
    if (window.ET && ET.G) { ET.G.busy = true; }   // nothing else starts while the card is up
    var box = document.getElementById('box'); box.classList.add('fr', 'up');
    var w = el('div', 'fr-wrap', null, box);
    UI.onKey = function () { return true; };
    return { box: box, w: w, clear: function () { w.textContent = ''; } };
  }
  function shut(c) { c.box.classList.remove('fr', 'up'); open = false; UI.close(); if (window.ET && ET.G) { ET.G.busy = false; } }
  function pic(c, name) { var p = el('div', 'fr-pic', null, c.w); if (window.Icons) { try { p.appendChild(Icons.el(name, 4)); } catch (e) {} } }

  function ask(v) {
    var c = card();
    pic(c, 'down');
    el('div', 'fr-q', 'Update the game', c.w);
    el('div', 'fr-note', 'A new version is ready to download.', c.w);
    var row = el('div', 'fr-row', null, c.w);
    var yes = btn(row, 'fr-big fr-yes', 'Update', function () { get(c, v); }); yes.dataset.go = '1';
    btn(row, 'fr-no', 'Later', function () { found = ''; shut(c); });
  }
  function get(c, v) {
    c.clear(); pic(c, 'down');
    var q = el('div', 'fr-q', 'Downloading the new version', c.w);
    var bar = el('div', 'up-bar', null, c.w), fill = el('i', null, null, bar), n = el('div', 'fr-note', 'Getting ready...', c.w);
    O.fetchList(v).then(function (L) {
      return O.download(L, function (p) {
        var pc = p.totalBytes ? Math.min(100, Math.floor(100 * p.bytes / p.totalBytes)) : 100;
        fill.style.width = pc + '%';
        n.textContent = p.totalFiles ? (Math.max(0.1, Math.round(p.bytes / 1e5) / 10) + ' of ' + Math.max(0.1, Math.round(p.totalBytes / 1e5) / 10) + ' MB') : 'Almost done...';
      }, { listText: L.text });
    }).then(function (r) {
      if (!r || !r.ok) { throw new Error('failed'); }
      done(c, v);
    }).catch(function () {
      c.clear(); pic(c, 'cross');
      el('div', 'fr-q', 'No internet right now', c.w);
      el('div', 'fr-note', "We'll try again later. You can keep playing.", c.w);
      var row = el('div', 'fr-row', null, c.w);
      btn(row, 'fr-big fr-yes', 'OK', function () { found = ''; last = Date.now(); shut(c); }).dataset.go = '1';
    });
    q.setAttribute('aria-live', 'polite');
  }
  function done(c, v) {
    c.clear(); pic(c, 'tick');
    el('div', 'fr-q', 'Done!', c.w);
    el('div', 'fr-note', 'Tap Restart, or close the game and open it again.', c.w);
    var row = el('div', 'fr-row', null, c.w);
    btn(row, 'fr-big fr-yes', 'Restart', function () { restart(v); }).dataset.go = '1';
  }
  function restart(v) {
    try { if (window.ET && ET.save) { ET.save(); } } catch (e) {}
    // a moment for the second copy of the save (IndexedDB, js/core/savecopy.js) to be written
    setTimeout(function () {
      var u = new URL(location.href); u.searchParams.set('v', v);
      location.replace(u.href);
    }, 400);
  }

  setTimeout(function () { check(true); }, 20000);
  setInterval(function () { check(false); }, EVERY);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { check(false); if (found) { whenCalm(); } } });
  window.addEventListener('online', function () { check(false); });
  window.Update = { check: check };
})();

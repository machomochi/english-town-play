/* EnglishTown: word tags in the town and the word bar (plans/dialogue-plan.md, "Town labels"; plans/ui-spec.md).
   Things in the street that are words she has already learned carry a small white tag with the word (door, bus,
   street, shop, clinic, home). At most four show at once, the ones nearest to her, so the town never fills with
   text. Walking up to a tag puts a gold outline on it; tapping or clicking it opens the word bar along the bottom:
   the word's picture card, the word in big letters, speaker and turtle. The word is said once. Walking away, or
   going indoors, closes it. English only: the meaning is the picture.
   No E key: E already opens doors and talks, and a tag is often next to a door. Plain script, registers
   window.WordBar. Needs View, Town, ET (main.js), UI, UIKit, Snd. Does nothing until they exist. */
(function () {
  'use strict';
  var T = 16, NEAR = 44, AWAY = 72, MAX = 4;
  var layer = null, bar = null, barWord = '', barAt = null, tags = {}, things = null;

  function $(id) { return document.getElementById(id); }
  function ready() { return window.ET && ET.G && ET.P && window.View && View.toScreen && window.Town && Town.B && window.DATA; }

  // Where each word lives in the street, in map units (16 a tile), read from the place that is loaded (Town.use):
  // buildings with a word (over the door), her home's door, spots with a word, things whose kind is a word (the
  // minibus), and the main road ("street") every 10 tiles. Worked out again when the place changes.
  var thingsKey = '';
  function list() {
    var key = (Town.place || 'base') + '|' + Town.B.length + '|' + ((Town.things || []).length);
    if (things && key === thingsKey) { return things; }
    var W = DATA.WORDS, out = [];
    Town.B.forEach(function (b) {
      if (b.word && W[b.word]) { out.push({ w: b.word, x: (b.dx + 0.5) * T, y: (b.y + 1) * T }); }
      if (b.id === 'home' && W.door) { out.push({ w: 'door', x: (b.dx + 0.5) * T, y: b.dy * T - 24 }); }
    });
    (Town.spots || []).forEach(function (sp) {
      if (sp.word && W[sp.word]) { out.push({ w: sp.word, x: (sp.x + sp.w / 2) * T, y: (sp.y + sp.h / 2) * T }); }
    });
    (Town.things || []).forEach(function (th) {
      if (th.p && W[th.p] && !W[th.p].col) { out.push({ w: th.p, x: (th.x + 1) * T, y: th.y * T - 6 }); }
    });
    if (W.street && Town.tile) {
      for (var tx = 4; tx < (Town.OW || 40); tx += 10) {
        for (var ty = 1; ty < (Town.OH || 22) - 1; ty++) {
          if (Town.tile(tx, ty) === '=' && Town.tile(tx, ty + 1) === '=' && Town.tile(tx + 1, ty) === '=') { out.push({ w: 'street', x: tx * T, y: (ty + 1.6) * T }); break; }
        }
      }
    }
    things = out; thingsKey = key;
    return out;
  }

  function getLayer() {
    if (layer && layer.isConnected) { return layer; }
    var st = $('stage'); if (!st) { return null; }
    layer = document.createElement('div'); layer.className = 'wb-layer';
    st.appendChild(layer);
    return layer;
  }
  // Screen position of a map point, inside the stage (the canvas may be cropped and moved on a phone).
  function place(e, wx, wy) {
    var s = View.toScreen(wx, wy), cv = $('cv');
    if (cv && cv.offsetWidth) { e.style.left = (cv.offsetLeft + s[0] / View.W * cv.offsetWidth) + 'px'; e.style.top = (cv.offsetTop + s[1] / View.H * cv.offsetHeight) + 'px'; }
    else { e.style.left = (s[0] / View.W * 100) + '%'; e.style.top = (s[1] / View.H * 100) + '%'; }
    return s;
  }
  // whole tag inside the stage (on the wide phone street the canvas reaches past it, under the notch: touch.js),
  // and never over the hearts, the buttons at the top or the name of the door she stands at (they are always on top of the world)
  function onScreen(s, e) {
    var cv = $('cv'), st = $('stage');
    if (!cv || !cv.offsetWidth || !st) { return s[0] > 30 && s[1] > 24 && s[0] < View.W - 30 && s[1] < View.H - 8; }
    var k = cv.offsetWidth / View.W, x = cv.offsetLeft + s[0] * k, y = cv.offsetTop + s[1] * k;
    if (x < 30 * k || y < 24 * k || x > st.clientWidth - 30 * k || y > st.clientHeight - 8 * k) { return false; }
    if (!e) { return true; }
    e.style.display = ''; var r = e.getBoundingClientRect();
    return ![].some.call(st.querySelectorAll(':scope > .hud, :scope > .tools, :scope > .mission-note, .prompt'), function (b) {
      var q = b.getBoundingClientRect(); return q.width && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; });
  }

  function tagFor(w) {
    if (tags[w] && tags[w].isConnected) { return tags[w]; }
    var L = getLayer(); if (!L) { return null; }
    var e = document.createElement('button'); e.type = 'button'; e.className = 'wb-tag'; e.dataset.word = w;
    e.textContent = DATA.WORDS[w].t;
    e.setAttribute('aria-label', DATA.WORDS[w].t);
    e.addEventListener('click', function (ev) { ev.stopPropagation(); open(w); });
    e.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    L.appendChild(e); tags[w] = e;
    return e;
  }
  function hideAll() { for (var w in tags) { tags[w].style.display = 'none'; } }

  function say(slow) { if (window.Snd && barWord) { Snd.say(DATA.WORDS[barWord].t, 'nar', slow); } }
  function open(w) {
    var st = $('stage'); if (!st) { return; }
    close();
    var P = ET.P, th = list().filter(function (t) { return t.w === w; }).sort(function (a, b) { return Math.hypot(P.x - a.x, P.y - a.y) - Math.hypot(P.x - b.x, P.y - b.y); })[0];
    barWord = w; barAt = th ? { x: th.x, y: th.y } : { x: P.x, y: P.y };
    bar = document.createElement('div'); bar.className = 'wb-bar et-panel';
    var pb = document.createElement('span'); pb.className = 'wb-pic'; bar.appendChild(pb);
    if (window.UI && UI.pic) { UI.pic(w, false, pb); }
    var tx = document.createElement('span'); tx.className = 'wb-word'; tx.textContent = DATA.WORDS[w].t; bar.appendChild(tx);
    if (window.UIKit && UIKit.soundButtons) { bar.appendChild(UIKit.soundButtons(function () { say(false); }, function () { say(true); })); }
    var x = document.createElement('button'); x.type = 'button'; x.className = 'wb-x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    x.addEventListener('click', function (ev) { ev.stopPropagation(); close(); });
    bar.appendChild(x);
    bar.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    st.appendChild(bar); st.classList.add('wb-open');
    say(false);
  }
  function close() {
    if (bar) { bar.remove(); bar = null; }
    barWord = ''; barAt = null;
    var st = $('stage'); if (st) { st.classList.remove('wb-open'); }
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!ready()) { return; }
    var G = ET.G, P = ET.P, S = ET.S ? ET.S() : null;
    var busy = (window.UI && UI.isOpen) || G.busy || G.scene !== 'out' || !S || !S.known;
    if (busy) { hideAll(); if (bar) { close(); } return; }
    if (bar && barAt && Math.hypot(P.x - barAt.x, P.y - barAt.y) > AWAY) { close(); }
    var shown = list().filter(function (t) { return S.known[t.w]; })
      .map(function (t) { return { t: t, d: Math.hypot(P.x - t.x, P.y - t.y) }; })
      .sort(function (a, b) { return a.d - b.d; });
    var n = 0, on = {};
    shown.forEach(function (o) {
      if (n >= MAX || on[o.t.w]) { return; }  // one tag a word: the nearest spot
      var e = tagFor(o.t.w); if (!e) { return; }
      var s = place(e, o.t.x, o.t.y);
      if (!onScreen(s, e)) { e.style.display = 'none'; return; }
      n++; on[o.t.w] = 1;
      e.style.display = '';
      e.classList.toggle('near', o.d < NEAR);
      e.classList.toggle('open', barWord === o.t.w);
    });
    for (var w in tags) { if (!on[w]) { tags[w].style.display = 'none'; } }
  }

  window.WordBar = { open: open, close: close, things: list };
  if (!/[?&]test=1/.test(location.search)) { requestAnimationFrame(frame); }
})();

/* EnglishTown: what comes and goes on Kite Hill (September): kites in the wind, leaves, the film on day 12, the moon on day 16,
   and the helper that puts a pop-up on the map. Which day is which: KH.on in places/kite-hill.js.
   Kites are drawn over the month's warm tint (KH.above, kite-hill-art.js), so the red one stays clear (look.md, section 3).
   Nothing moves under reduced motion. Offline, plain script. Loaded only with September's files, after places/kite-hill.js.

   A POP-UP: one call, from a file loaded after this one.
     KH.popup({ id: 'cabbage', days: [3, 9], who: 'khtao', at: [6, 34], dir: 'down',
                talk: [['khtao', 'Take this cabbage. It is for your young man.'], ['nar', 'Thank you!']], again: 'You ate it already?' })
       days   the days it is there (none named: every day)      when   'day' (the default: while she has jobs), 'visit1' (after
              the day's first visit), 'evening', or a function that answers true or false
       who    a cast id (kite-hill-cast.js); art, voice and name may replace the sheet, the voice and the name tag
       at     the tile [x, y], or a function that returns one      out    people of the map, by id, who step out meanwhile
       talk   lines [voice, text] played once a day, from the first to the last; again: what is said when she taps once more
       done   a function called after the talk (a coin, a gift)
     The person is in the place's own list, so the arrow, the E button and the thumb button work as for anybody. */
(function () {
  'use strict';
  var KH = window.KH, View = window.View, Town = window.Town; if (!KH || !View || !Town || !KH.place) { return; }
  var T = 16, ON = KH.on;
  function still() { return View.still && View.still(); }
  function out() { return Town.place === 'kite-hill' && (!window.ET || !ET.G || ET.G.scene === 'out'); }
  function near(x, y, m) { var c = View.cam; m = m || 40; return x > c[0] - m && x < c[0] + View.UW + m && y > c[1] - m && y < c[1] + View.UH + m; }

  /* ---------- kites ---------- */
  function person(id) { var l = KH.place.people, i; for (i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i].when() ? l[i] : null; } } return null; }
  function diamond(c, col, dark, light) {// a small paper kite, 18 by 24, its tail below
    for (var y = 0; y < 24; y++) { var w = y < 9 ? y : Math.round((24 - y) * 0.6); c.fillStyle = '#302321'; c.fillRect(-w - 1, y - 9, w * 2 + 3, 1); c.fillStyle = col; c.fillRect(-w, y - 9, w, 1); c.fillStyle = y < 9 ? light : dark; c.fillRect(0, y - 9, w + 1, 1); }
    c.fillStyle = '#82592d'; c.fillRect(0, -9, 1, 23);
  }
  // [where the string is held (map units), how far the kite is from there, picture or colours]
  function kite(c, x0, y0, dx, dy, t, seed, look) {
    var s = still() ? 0 : t, k = s * 0.7 + seed * 2.1, x = x0 + dx + Math.sin(k) * 9 + Math.sin(k * 2.3) * 3, y = y0 + dy + Math.sin(k * 1.4 + 1) * 6, i, n = 46, u, im, lean = Math.sin(k * 1.4) * 0.16;
    if (!near(x, y, 60) && !near(x0, y0, 60)) { return; }
    View.world(c); c.fillStyle = 'rgba(247,240,226,.85)'; for (i = 0; i <= n; i++) { u = i / n; c.fillRect(Math.round((x0 + (x - x0) * u) * 2) / 2, Math.round((y0 + (y - y0) * u + Math.sin(u * Math.PI) * 9) * 2) / 2, 0.5, 0.5); }
    View.at(c, x, y); c.save(); c.rotate(lean + 0.2); if (typeof look === 'string') { im = View.img('assets/world/' + look + '.png'); if (im) { c.drawImage(im, -Math.round(im.naturalWidth / 2), -11); } } else {
      diamond(c, look[0], look[1], look[2]); for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? look[2] : look[1]; c.fillRect(Math.round(Math.sin(k * 3 + i) * 2) - 2, 17 + i * 5, 4, 3); } } c.restore(); View.world(c);
  }
  KH.above(function (c, t) {
    if (!out() || KH.evening()) { return; } var d = person('khdad'), g = person('khgirl'), k = person('khkid2');
    if (d && d.y < 9) { kite(c, d.x * T + 3, d.y * T + 2, d.x > 46 ? 22 : -34, -46, t, 1, KH.day() >= 25 ? 'prop-kh-kite-orange' : 'prop-kh-kite'); }
    else if (KH.day() === 1 && g && g.y > 12 && KH.visit() < 2) { kite(c, 46 * T, 5 * T, -26, -40, t, 1, 'prop-kh-kite'); }
    if (ON.windy()) { if (k && k.y < 9) { kite(c, k.x * T + 14, k.y * T, -22, -34, t, 2, ['#5c7fa6', '#49678a', '#8fb0cf']); } kite(c, 31 * T, 5 * T + 4, -30, -36, t, 3, ['#e6c25c', '#c99b3c', '#f6e2a0']); }
  });

  /* ---------- wind: a few leaves across the screen ---------- */
  KH.above(function (c, t) {
    if (!out() || !ON.windy() || still() || KH.evening()) { return; } View.screen(c);
    for (var i = 0; i < 9; i++) { var p = (t * (0.07 + i % 3 * 0.02) + i * 0.23) % 1, x = -20 + p * (View.W + 40), y = (i * 83 % View.H) + Math.sin(t * 2 + i * 1.7) * 16 + p * 30, f = Math.floor(t * 5 + i) % 2; c.fillStyle = i % 3 ? '#7fae58' : '#d3a355'; c.fillRect(Math.round(x), Math.round(y), f ? 5 : 3, f ? 2 : 4); c.fillStyle = 'rgba(48,35,33,.35)'; c.fillRect(Math.round(x), Math.round(y) + (f ? 2 : 4), f ? 5 : 3, 1); }
    View.world(c);
  });

  /* ---------- day 12: the film; day 16: a big low moon over the hill ---------- */
  KH.above(function (c, t) {
    if (!out() || !KH.evening()) { return; } var s = still() ? 2 : t, x, y, i;
    if (ON.film() && near(54.5 * T, 24 * T, 160)) {
      View.at(c, 0, 0); x = 52 * 32 - 6 + 15; y = 24 * 32 - 132 + 14; var fl = 0.9 + Math.sin(s * 23) * 0.04 + Math.sin(s * 7) * 0.04;
      c.globalAlpha = fl; c.fillStyle = '#dfe3dc'; c.fillRect(x, y, 142, 86); c.fillStyle = '#a9b8b4'; c.fillRect(x, y + 50, 142, 36); c.fillStyle = '#7f918d'; for (i = 0; i < 142; i += 2) { c.fillRect(x + i, y + 44 - Math.round(Math.sin(i / 23) * 9 + Math.sin(i / 9) * 3), 2, 20); }
      var a = (s * 7) % 170 - 20, st = Math.floor(s * 4) % 2; c.fillStyle = '#3c4444'; [[a, 34], [a + 22, 30]].forEach(function (q) { if (q[0] < 2 || q[0] > 126) { return; } c.fillRect(x + q[0] + 2, y + 78 - q[1], 7, 7); c.fillRect(x + q[0], y + 85 - q[1], 11, 15); c.fillRect(x + q[0] + (st ? 1 : 3), y + 98 - q[1], 3, 8); c.fillRect(x + q[0] + (st ? 7 : 5), y + 98 - q[1], 3, 8); });
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + (s * 31 % 140), y, 1, 86); c.globalAlpha = 1;
      c.fillStyle = 'rgba(232,238,250,' + (0.1 + Math.sin(s * 19) * 0.012).toFixed(3) + ')'; c.beginPath(); c.moveTo(54 * 32 + 22, 31 * 32 - 38); c.lineTo(x, y + 86); c.lineTo(x, y); c.lineTo(x + 142, y); c.lineTo(x + 142, y + 86); c.lineTo(54 * 32 + 26, 31 * 32 - 38); c.fill(); View.world(c);
    }
    if (ON.moon() && near(34 * T, 1.6 * T, 60)) {
      View.at(c, 34 * T, 1.7 * T); View.glow(c, 0, 0, 74, '255,236,190', 0.2); for (i = -24; i <= 24; i += 2) { var w = Math.round(Math.sqrt(24 * 24 - i * i) / 2) * 2; c.fillStyle = '#f7e6b8'; c.fillRect(-w, i, w * 2, 2); c.fillStyle = '#fdf6dc'; c.fillRect(-w, i, Math.round(w * 1.5), 2); }
      c.fillStyle = '#ecd59a'; [[4, -10, 10, 6], [-10, 2, 8, 4], [6, 8, 6, 4], [-4, -16, 6, 2]].forEach(function (q) { c.fillRect(q[0], q[1], q[2], q[3]); }); View.world(c);
    }
  });

  /* ---------- pop-ups ---------- */
  var POPS = KH.pops = KH.pops || [], heard = {};
  KH.popup = function (o) {
    var C = (KH.cast || {})[o.who] || {}, q = { id: 'pop-' + o.id, pop: o, voice: o.voice || o.who, name: o.name || C.name || 'Hello', dir: o.dir || 'down', say: [o.again || 'Hello again!'] };
    q.when = function () {
      if (o.days && o.days.indexOf(KH.day()) < 0) { return false; } if (typeof o.when === 'function') { return !!o.when(); }
      var v = KH.visit(); return o.when === 'evening' ? KH.evening() : o.when === 'visit1' ? v >= 1 && v < 9 : v < 9;
    };
    function at() { return q.when() ? (typeof o.at === 'function' ? o.at() : o.at) || [-99, -99] : [-99, -99]; }
    Object.defineProperty(q, 'who', { enumerable: true, get: function () { return o.art || (KH.sheet ? KH.sheet(o.who) : C.base); } });
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return at()[0]; } }); Object.defineProperty(q, 'y', { enumerable: true, get: function () { return at()[1]; } });
    (o.out || []).forEach(function (id) { KH.place.people.forEach(function (p) { if (p.id !== id) { return; } var w = p.when; p.when = function () { return !q.when() && w(); }; ['x', 'y'].forEach(function (k) { var d = Object.getOwnPropertyDescriptor(p, k); Object.defineProperty(p, k, { configurable: true, enumerable: true, get: function () { return q.when() ? -99 : d.get ? d.get.call(p) : d.value; } }); }); }); });
    KH.place.people.push(q); POPS.push(q); return q;
  };
  if (window.Visits && Visits.person) {
    var person0 = Visits.person;
    Visits.person = async function (q) {
      var o = q && q.pop, key = o && o.id + '/' + KH.day(), i, l, C; if (!o || !o.talk || heard[key]) { return person0.apply(this, arguments); } heard[key] = 1;
      for (i = 0; i < o.talk.length; i++) { l = o.talk[i]; C = (KH.cast || {})[l[0]]; await UI.say(l[0] === 'nar' ? '' : l[0] === o.who ? q.name : C ? C.name : l[0] === 'bf' ? CONFIG.boyfriendName : '', l[1], l[0]); }
      if (o.done) { o.done(); }
    };
  }
})();

/* EnglishTown: November's insides (The Crossing; plans/11-november/look.md, "How an interior is drawn"). Nearly everything in the
   hotel is one open map; only three insides are separate, each one painting, 640x360, made free by tools/draft/november/rooms.py:
     home        her room on the Guest Floors: the single room, and from day 14, once Ms Carter has changed the booking, the
                 double room next door. Nobody but her is ever in it (Daniel sleeps in the luggage room).
     clockroom   the secret (plans/11-november/map.md): behind the small door of the clock tower on Station Square

   ===== WHAT THE MAP (the-crossing.js) MUST HAVE FOR THE THREE DOORS =====
   Two entries in B. The pictures of the doors are props (cx-door, cx-clock), so both use the kind 'cx-in', which draws nothing
   (made here) and blocks nothing by itself; what blocks her is the wall tile or the tower's own footprint.
     1. { id: 'home', kind: 'cx-in', name: 'My room', word: 'home', x: X, y: Y, w: 1, h: 1, dx: X, dy: Y + 1, open: 1 }
        X, Y = the lowest wall tile that holds cx-door 2026 on the Guest Floors; dy = the free carpet tile in front of it.
        One door is enough. Better, two doors side by side: the single one on the left, the double one on the right, both
        cx-door, and the year 2026 on the one that is hers: CX.double() is true from the moment the double room is hers, so
        dx can be a getter:  get dx() { return CX.double && CX.double() ? X2 : X; }
     2. { id: 'clockroom', kind: 'cx-in', name: 'Clock room', word: 'clock room', x: X, y: Y, w: 1, h: 1, dx: X, dy: Y, open: 1 }
        cx-clock is 4 by 3 with its small door in the middle of the front, so for a tower at tile (tx, ty) use
        dx: tx + 1.5, dy: ty + 3 (the half tile is right: the door is between two tiles), x: tx + 1, y: ty + 2.
     If the map has only the spot `clockdoor`, this file makes entry 2 from it, one step in front of the spot, and takes the spot out.
   Who speaks and what she says in the clock room is here, not in the map.

   floor, solid, talk, uses are map units (painting pixels / 2); fronts, pillows, blanket, panes are painting pixels.
   Plain script. Loaded only with November's files (levels/later.js), after the kit; before or after the-crossing.js both work. */
(function () {
  'use strict';
  var CX = window.CX = window.CX || {}, Rooms = window.Rooms, View = window.View, Props = window.Props;
  if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, MINE = CX.rooms = CX.rooms || {};
  function live() { return CX.live ? !!CX.live() : !!(window.Levels && Levels.live && Levels.live() === 11); }
  function st() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +st().day || 1; }
  function late() { var p = st().phase; return p === 'nap' || p === 'asleep'; }
  // something that happens at that day's first job is true from then on
  function since(d) { var s = st(); return day() > d || (day() === d && (late() || (s.phase === 'tasks' && +s.visit >= 1))); }
  function still() { return !!(View.still && View.still()); }
  function secs() { return still() ? 0 : performance.now() / 1000; }
  function pic(n) { return 'assets/world/room-cx-' + n + '.png'; }
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  CX.double = function () { return since(14); };

  /* ---------- the window ----------
     The view over the square is painted three times, one above the other (room-cx-view.png, 184x84 each: day, dusk, night). The day one is in
     the paintings already; the others are laid into the panes. The snow falls in the panes, the big clock's hands turn. */
  var VW = 184, VH = 84, FACE = [151, 45, 9];   // the clock's face in the view: middle and radius
  var HOUR = { morning: 8.1, day: 11.4, afternoon: 15.2, evening: 19.3, night: 22.6 };
  function phase() { return window.Light && Light.phase ? Light.phase() : 'day'; }
  function hand(c, x, y, a, n, w, col) { for (var i = 0; i <= n; i++) { box(c, Math.round(x + Math.sin(a) * i), Math.round(y - Math.cos(a) * i), w, w, col); } }
  function windowView(c, R) {
    var ph = phase(), im = View.img(pic('view')), row = ph === 'night' ? 2 : ph === 'evening' ? 1 : 0, t = secs(), W = R.win, ox = W[0] + ((W[2] - VW) >> 1), oy = W[1], i, n, h = HOUR[ph] || 11;
    c.save(); c.beginPath(); R.panes.forEach(function (p) { c.rect(p[0], p[1], p[2], p[3]); }); c.clip();
    if (im && row) { c.drawImage(im, 0, row * VH, VW, VH, ox, oy, VW, VH); }
    hand(c, ox + FACE[0], oy + FACE[1], h / 12 * 2 * Math.PI, 4, 1, '#3a2418'); hand(c, ox + FACE[0], oy + FACE[1], h * 2 * Math.PI, 6, 1, '#3a2418');
    for (i = 0, n = day() === 28 ? 120 : 46; i < n; i++) {   // near flakes are bigger and faster
      var big = i % 4 === 0, v = (big ? 16 : 9) + hash(i, 3) * 6, y = (hash(i, 1) * (VH + 8) + t * v) % (VH + 8) - 4, x = (hash(i, 2) * VW + Math.sin(t * 0.7 + i) * 4 + t * 2) % VW;
      box(c, Math.round(ox + x), Math.round(oy + y), big ? 2 : 1, big ? 2 : 1, i % 3 ? '#ffffff' : '#dfeaf2');
    }
    // the glass itself: a pale streak on each pane
    c.fillStyle = 'rgba(255,255,255,' + (row ? 0.07 : 0.16) + ')'; R.panes.forEach(function (p) { c.beginPath(); c.moveTo(p[0] + 12, p[1]); c.lineTo(p[0] + 19, p[1]); c.lineTo(p[0] + 5, p[1] + 24); c.lineTo(p[0] - 2, p[1] + 24); c.fill(); });
    c.restore();
  }
  // in the dark the window keeps its own light (the room's tint is taken off it a little) and lays blue snow light under it
  if (Props && Props.defs && !Props.defs['cx-winlight']) {
    Props.defs['cx-winlight'] = { fw: 1, fh: 1, draw: function () {}, light: function (c, w, h, o, t, dark) {
      if (!View._lm || !dark || !o.r) { return; } View.screen(c); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(120,130,150,.55)'; c.fillRect(o.r[0], o.r[1], o.r[2], o.r[3]);
      c.fillStyle = 'rgba(70,96,140,.2)'; c.beginPath(); c.moveTo(o.r[0], 132); c.lineTo(o.r[0] + o.r[2], 132); c.lineTo(o.r[0] + o.r[2] - 30, 252); c.lineTo(o.r[0] - 60, 252); c.fill(); c.restore();
    } };
  }

  /* ---------- small things of hers ---------- */
  // her and her dad: the same photo as at home, on the bedside table; x = its left side, y = the table's top
  function photo(c, x, y) {
    var im = View.img('assets/world/home-photo.png'), h; box(c, x + 1, y - 1, 24, 2, 'rgba(30,14,16,.45)'); if (!im) { return; }
    h = Math.round(24 * im.naturalHeight / im.naturalWidth); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y - h, 24, h); c.restore();
  }
  // What she keeps, one world a day at Pat's counter (life/bag-things.js, `kept`): her diary was never Pat's to keep, and it comes out last.
  var KEPT = [[21, 'hairpin'], [22, 'sketch'], [23, 'marble'], [23, 'shell'], [24, 'cog'], [24, 'bell'], [25, 'diary']];
  function kept() { return KEPT.filter(function (k) { return since(k[0]); }).map(function (k) { return k[1]; }); }
  function shelf(c, S) {   // S: [left, first board's top, second board's top, step]
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    kept().forEach(function (id, i) { var im = View.img('assets/bag/' + id + '.png'), x = S[0] + (i % 4) * S[3], y = i < 4 ? S[1] : S[2]; if (im) { box(c, x + 3, y - 1, 20, 2, 'rgba(30,14,16,.4)'); c.drawImage(im, x, y - 24, 25, 25); } });
    c.restore();
  }
  // the chocolate the housekeepers leave on his pillow every night; nobody eats it
  function chocolate(c, x, y) { box(c, x - 1, y, 11, 8, 'rgba(120,96,80,.45)'); box(c, x - 1, y - 2, 11, 9, '#4c0e13'); box(c, x, y - 1, 9, 7, '#c99130'); box(c, x, y - 1, 9, 2, '#f6cf4e'); box(c, x, y + 2, 9, 2, '#781b29'); box(c, x + 1, y - 1, 2, 1, '#fff6d2'); }

  /* ---------- her two rooms ---------- */
  var SINGLE = {
    pic: pic('single'), frontsPic: pic('single-fronts'), scale: 1.75, _photo: 1, _cal: 1, floor: [40, 66, 280, 179],
    solid: [[41, 40, 80, 127], [82, 60, 103, 86], [209, 60, 248, 86], [250, 60, 281, 86], [40, 158, 86, 177], [238, 142, 280, 171]],
    fronts: [[80, 296, 96, 60, 173], [470, 250, 94, 96, 169]],
    pillows: [[121, 113]], blanket: [82, 134, 78, 118], marks: { bed: [60, 84] },
    win: [238, 16, 164, 80], panes: [[238, 16, 52, 28], [294, 16, 52, 28], [350, 16, 52, 28], [238, 48, 52, 48], [294, 48, 52, 48], [350, 48, 52, 48]],
    things: [{ p: 'lamp', x: 13.4, y: 2.8, w: 0.6, h: 0.6 }, { p: 'cx-winlight', x: 8, y: 1, r: [238, 16, 164, 80] }],
    uses: [{ use: 'bed', x: 60, y: 142, r: 24 }, { use: 'bed', x: 88, y: 118, r: 15 }, { use: 'photo', x: 93, y: 93, r: 12 }, { use: 'makeup-desk', x: 230, y: 93, r: 14 }, { use: 'wardrobe', x: 265, y: 93, r: 14 }, { use: 'shoe-rack', x: 96, y: 166, r: 13 }],
    draw: function (c) { windowView(c, SINGLE); photo(c, 172, 122); }
  };
  var DOUBLE = {
    pic: pic('double'), frontsPic: pic('double-fronts'), scale: 1.75, _photo: 1, _cal: 1, floor: [6, 66, 314, 179],
    solid: [[13, 40, 76, 129], [78, 60, 100, 86], [220, 60, 270, 86], [282, 60, 316, 86], [8, 148, 58, 174], [232, 122, 262, 146], [264, 126, 284, 144], [286, 122, 316, 146]],
    fronts: [[14, 262, 104, 92, 172], [460, 200, 174, 96, 144]],
    pillows: [[57, 113], [119, 113]], blanket: [26, 134, 124, 118], marks: { bed: [44, 84] },
    win: [232, 16, 184, 80], panes: [[232, 16, 43, 28], [279, 16, 43, 28], [326, 16, 43, 28], [373, 16, 43, 28], [232, 48, 43, 48], [279, 48, 43, 48], [326, 48, 43, 48], [373, 48, 43, 48]],
    things: [{ p: 'lamp', x: 13.9, y: 2.8, w: 0.6, h: 0.6 }, { p: 'cx-winlight', x: 8, y: 1, r: [232, 16, 184, 80] }],
    uses: [{ use: 'bed', x: 44, y: 143, r: 28 }, { use: 'bed', x: 84, y: 120, r: 13 }, { use: 'photo', x: 89, y: 93, r: 12 }, { use: 'wardrobe', x: 299, y: 93, r: 15 }],
    shelf: [440, 44, 76, 29], look: [246, 93, 18],
    draw: function (c) { windowView(c, DOUBLE); photo(c, 164, 122); shelf(c, DOUBLE.shelf); if (!(phase() === 'morning')) { chocolate(c, 115, 108); } }
  };
  // he sleeps in the luggage room, so in here the other pillow stays empty, whatever the night's snippet says
  [SINGLE, DOUBLE].forEach(function (R) { var d = R.draw; R.draw = function (c) { if (Props && Props.sleepers) { Props.sleepers = Props.sleepers.filter(function (w) { return w !== 'him'; }); } d(c); }; });
  function mine() { return CX.double() ? DOUBLE : SINGLE; }
  // January's home (and any other month's) answers as before whenever November is not being played
  (function () {
    var was = Object.getOwnPropertyDescriptor(ROOM, 'home'), own = was && was.value;
    Object.defineProperty(ROOM, 'home', { configurable: true, enumerable: true, get: function () { return live() ? mine() : was && was.get ? was.get.call(ROOM) : own; }, set: function (v) { if (was && was.set) { was.set.call(ROOM, v); } else { own = v; } } });
  })();

  /* ---------- what she says when she looks ---------- */
  var SAY = CX.roomLines = {
    wall: 'Look, two tiny bowls, just like the ones in our ring! Who was up here?',
    wallAfter: 'So you waited here too, Old Bian. I hope somebody brought you noodles.',
    shelf: "A shelf with nothing on it. I'd like to keep something here.",
    shelfSome: 'One small thing from every world. They look good together.',
    shelfAll: "That's everything I'm taking home. Only the ring has to walk."
  };
  function speak(line) { var s = st(); return window.UI && UI.say ? UI.say(s.name || 'Chloe', line, 'nar', '') : Promise.resolve(); }
  // January's Decorate spot has nothing to change in a hotel; in the double room the shelf is there to look at instead
  // (js/alive.js loads after this file, so once more when the page is ready)
  function noDecor() {
    if (!window.Alive || !Alive.target || Alive._cx) { return; }
    var target0 = Alive.target; Alive._cx = 1;
    Alive.target = function (scene) {
      if (scene !== 'home' || !live()) { return target0.apply(this, arguments); }
      var R = mine(), L = R.look, P = window.ET && ET.P; if (!L || !P || Math.hypot(P.x - L[0], P.y - L[1]) > L[2]) { return null; }
      return { label: 'Look', act: function () { P.dir = 'up'; ET.run(function () { var n = kept().length; return speak(n >= KEPT.length ? SAY.shelfAll : n ? SAY.shelfSome : SAY.shelf); }); } };
    };
  }
  // the clock room is open in the evening too: she can find it any time (js/main.js shuts everything but home then, and sets isOpen after this file)
  function neverShut() {
    if (!window.Town || !Town.isOpen || Town.isOpen.cx) { return; }
    var open0 = Town.isOpen; Town.isOpen = function (b) { return !!(b && b.id === 'clockroom' && b.kind === 'cx-in') || open0.apply(this, arguments); }; Town.isOpen.cx = 1;
  }
  noDecor(); window.addEventListener('load', function () { noDecor(); neverShut(); });

  /* ---------- the clock room ----------
     Brass wheels (room-cx-gears.png, one row a wheel, 15 steps that make a sixth of a turn), a ladder, and the wall where travellers scratched
     their years. When she looks at it, the corner with the two bowls comes close (room-cx-scratches.png). */
  var GEARS = [{ s: 116, y: 0 }, { s: 84, y: 116 }, { s: 52, y: 200 }], STEPS = 15;
  // [which, x, y, sixths of a turn a second, dark behind it]
  var WHEELS = [[2, 420, 27, -0.075], [1, 372, 60, 0.05], [0, 442, 96, -0.0375], [2, 362, 119, 0.075]], close = 0;
  function gears(c) {
    var im = View.img(pic('gears')), t = secs(); if (!im) { return; }
    WHEELS.forEach(function (w) { var g = GEARS[w[0]], f = Math.floor((((t * w[3]) % 1) + 1) % 1 * STEPS); c.drawImage(im, f * g.s, g.y, g.s, g.s, w[1] - g.s / 2, w[2] - g.s / 2, g.s, g.s); });
  }
  // the great hands outside, through the milk glass: from in here the clock goes backwards
  function shadows(c) {
    var h = HOUR[phase()] || 11;
    c.save(); c.beginPath(); c.rect(345, 0, 144, 157); c.clip(); c.globalAlpha = 0.6;
    [[h / 12, 32, 5], [h % 1, 52, 3]].forEach(function (q) { var a = -q[0] * 2 * Math.PI; hand(c, 418 - (q[2] >> 1), 74 - (q[2] >> 1), a, q[1], q[2], '#22303f'); }); c.restore();
  }
  var CLOCK = {
    pic: pic('clock'), frontsPic: pic('clock-fronts'), scale: 1.6, npc: 'clock-wall', floor: [70, 72, 250, 179],
    solid: [[176, 60, 250, 86], [70, 60, 80, 90], [70, 140, 98, 174], [214, 146, 250, 174]],
    fronts: [[138, 262, 62, 92, 172], [424, 280, 76, 72, 172]], talk: [84, 74, 172, 98], arrow: [126, 40],
    draw: function (c) {
      shadows(c); gears(c); look();
      if (!still()) { var f = Math.floor(secs() * 6) % 4; box(c, 161 + (f % 2), 86 - (f > 1 ? 1 : 0), 2, 4, '#fffbe8'); }   // the winder's lantern
    }
  };
  // the button says Talk at every counter; here it is a wall, so it says Look
  function look() {
    var e = window.ET, t = e && e.target && e.target(), p; if (!t || t.label !== 'Talk' || e.G.scene !== 'clockroom') { return; }
    t.label = 'Look'; p = document.getElementById('prompt'); if (p) { [].forEach.call(p.querySelectorAll('span'), function (s) { if (s.textContent === 'Talk') { s.textContent = 'Look'; } }); }
  }
  (function () {
    var was = ROOM.clockroom; Object.defineProperty(ROOM, 'clockroom', { configurable: true, enumerable: true, get: function () { return live() ? CLOCK : was; }, set: function (v) { was = v; } });
  })();
  if (window.Visits && Visits.counter && !Visits._cx) {
    var counter0 = Visits.counter; Visits._cx = 1;
    Visits.counter = function (id) {
      if (id !== 'clockroom' || !live()) { return counter0.apply(this, arguments); }
      close = performance.now(); return Promise.resolve(speak(since(25) ? SAY.wallAfter : SAY.wall)).then(function (r) { close = 0; return r; }, function () { close = 0; });
    };
  }
  // the close look, over everybody (after the light, so the faint copy of her that js/core/world.js lays over things in front stays under it):
  // a piece of the wall in a plain dark edge
  if (window.Light && Light.apply && !Light.apply.cx) {
    var apply0 = Light.apply;
    Light.apply = function (c, scene) {
      var r = apply0.apply(this, arguments); if (scene !== 'clockroom' || !close || !live()) { return r; }
      var im = View.img(pic('scratches')), y = still() ? 0 : Math.round(12 * Math.max(0, 1 - (performance.now() - close) / 180)); if (!im) { return r; }
      View.screen(c); box(c, 0, 0, 640, 360, 'rgba(16,8,14,.55)'); c.drawImage(im, 320 - (im.naturalWidth >> 1), 36 + y); View.world(c); return r;
    };
    Light.apply.cx = 1;
  }

  /* ---------- the two doors on the map ---------- */
  if (window.Town) {
    Town.drawers = Town.drawers || {};
    // the doors are props; here only the yellow line over her own door when she stands at it (the clock room keeps quiet)
    Town.drawers['cx-in'] = function (c, b, glow) { if (glow && b.id === 'home') { box(c, (b.dx - b.x) * 32 - 2, -86, 36, 3, '#f1d413'); } };
    // January's own house goes by the id `home` too: its picture stays out of the hotel
    var art0 = Town.art; if (art0 && !art0.cx) { Town.art = function (b) { return b && b.kind === 'cx-in' ? null : art0.apply(this, arguments); }; Town.art.cx = 1; }
  }
  function doors(p) {
    p.B = p.B || []; p.spots = p.spots || []; var s = p.spots.filter(function (q) { return q.id === 'clockdoor'; })[0];
    if (!p.B.some(function (b) { return b.id === 'clockroom'; }) && s) { var x = s.x + ((s.w || 1) - 1) / 2; p.B.push({ id: 'clockroom', kind: 'cx-in', name: 'Clock room', word: 'clock room', x: Math.floor(x), y: s.y - 1, w: 1, h: 1, dx: x, dy: s.y, open: 1, place: p.id }); }
    if (p.B.some(function (b) { return b.id === 'clockroom'; })) { p.spots = p.spots.filter(function (q) { return q.id !== 'clockdoor'; }); }
  }
  if (window.Places && Places.add && !Places.add.cx) {
    var add0 = Places.add; Places.add = function (p) { if (p && p.id === 'the-crossing') { doors(p); } return add0.apply(this, arguments); }; Places.add.cx = 1;
    if (Places.get && Places.get('the-crossing')) { doors(Places.get('the-crossing')); }
  }

  MINE.single = SINGLE; MINE.double = DOUBLE; MINE.clockroom = CLOCK;
  setTimeout(function () { if (!live()) { return; } ['single', 'single-fronts', 'double', 'double-fronts', 'view', 'clock', 'clock-fronts', 'gears', 'scratches'].forEach(function (n) { View.img(pic(n)); }); KEPT.forEach(function (k) { View.img('assets/bag/' + k[1] + '.png'); }); }, 0);
})();

/* EnglishTown: the insides of May's houses (Bianjing, 1102; plans/05-may/build.md). The room over the kitchen where they live,
   and the shops of Sun's Lane she can walk into.
   A room is one painting, game/assets/may/room-<name>.png (640 by 360), made by tools/draft/bianjing/rooms.py together with
   room-<name>-fronts.png: the tables, counters and jars that are drawn once more over whoever stands behind them. That script
   also writes the numbers in GEO below (solid: what blocks her, in map units; fronts: which part of the picture, in picture
   pixels, and the map row of its feet), so picture and floor always agree. Everything else about a room is in ROOMS: who stands
   where, where she talks to the keeper, and what changes with the day. The shape is the one js/core/rooms.js reads.
   BJ.rooms[id] = 1 is what makes a door open (places/bianjing.js). All of it answers only while she is in Bianjing, so no other
   month's room of the same name changes. Plain script, offline. Loads after bianjing.js (levels/later.js, list 5). */
(function () {
  'use strict';
  if (!window.BJ || !window.Rooms || !Rooms.ROOM || !window.View) { return; }
  var BJ = window.BJ, ROOM = Rooms.ROOM, MINE = {}, DIR = 'assets/may/room-';
  var GEO = /*GEO*/{
    "home": {"solid": [[3, 44, 68, 134], [67, 44, 92, 66], [254, 44, 292, 68], [300, 46, 321, 70], [220, 95, 300, 122], [0, 158, 44, 173], [273, 159, 320, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[7, 231, 133, 42, 135], [431, 165, 174, 78, 121.5], [1, 295, 86, 52, 171], [529, 289, 109, 54, 171], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "suns": {"solid": [[252, 60, 322, 76], [275, 76, 322, 91], [3, 60, 92, 74], [99, 60, 220, 112], [0, 60, 76, 133], [252, 60, 322, 139], [15, 127, 67, 142], [255, 140, 307, 148], [0, 159, 63, 173], [284, 159, 318, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[205, 120, 230, 105, 112], [17, 193, 134, 72, 134], [494, 202, 138, 75, 140], [29, 264, 106, 21, 142], [509, 276, 106, 21, 148], [5, 288, 124, 59, 172], [575, 287, 58, 60, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "bjkitchen": {"solid": [[0, 47, 100, 91], [223, 60, 288, 82], [284, 62, 322, 90], [99, 60, 220, 113], [0, 111, 52, 132], [253, 95, 322, 134], [0, 159, 62, 173], [268, 159, 322, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[205, 129, 230, 98, 113], [10, 203, 95, 62, 131], [507, 186, 118, 83, 135], [2, 285, 121, 62, 172], [535, 302, 105, 47, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "teahouse": {"solid": [[99, 60, 220, 113], [223, 76, 269, 99], [0, 60, 76, 134], [259, 95, 322, 139], [0, 159, 33, 173], [259, 159, 322, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[205, 113, 230, 114, 113], [11, 198, 138, 67, 134], [523, 187, 114, 90, 140], [7, 224, 60, 122, 172], [524, 283, 114, 64, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "incense": {"solid": [[99, 60, 220, 113], [0, 95, 76, 134], [258, 111, 302, 134], [0, 159, 68, 173], [284, 159, 322, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[205, 123, 230, 104, 113], [15, 166, 132, 101, 134], [521, 205, 79, 65, 134], [9, 292, 132, 55, 172], [571, 279, 67, 68, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "robes": {"solid": [[0, 92, 84, 134], [240, 111, 300, 131], [0, 159, 76, 173], [268, 159, 322, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[9, 180, 162, 85, 134], [478, 116, 125, 148, 131], [17, 284, 127, 65, 172], [539, 299, 94, 50, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "drhu": {"solid": [[99, 60, 220, 113], [0, 79, 68, 134], [287, 111, 322, 127], [237, 95, 322, 131], [0, 159, 79, 172], [252, 159, 322, 173], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[205, 130, 230, 97, 113], [3, 175, 135, 100, 136], [581, 192, 56, 62, 126], [477, 205, 86, 58, 131], [3, 321, 154, 27, 172], [501, 283, 127, 65, 172], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]},
    "shadow": {"solid": [[0, 63, 33, 85], [45, 76, 62, 90], [76, 63, 244, 86], [258, 63, 323, 80], [-2, 95, 124, 174], [195, 95, 322, 174], [-2, 172, 141, 182], [176, 172, 323, 182]], "fronts": [[27, 187, 222, 48, 117], [391, 187, 222, 48, 117], [27, 237, 222, 48, 142], [391, 237, 222, 48, 142], [27, 289, 222, 48, 168], [391, 289, 222, 48, 168], [0, 346, 278, 14, 176], [362, 346, 278, 14, 176], [275, 329, 13, 31, 176], [352, 329, 13, 31, 176]]}
  }/*END*/;

  function st() { return window.ET && ET.S && ET.S() || {}; }
  function g() { return window.ET && ET.G || {}; }
  // true once the day's first job is done, as in the clothes of 05-may.js: from then on the present of that day is hers
  function after(day) { var s = st(); return s.day > day || (s.day === day && (s.phase === 'nap' || s.phase === 'asleep' || (s.phase === 'tasks' && s.visit >= 1))); }
  function inBed() { return st().phase === 'asleep' || !!g().inBed; }
  function dayHas(id) { var s = st(), L = window.DATA && DATA.DAYS && DATA.DAYS[(s.day || 1) - 1] || []; return s.phase === 'tasks' && L.indexOf(id, s.visit || 0) >= 0; }

  /* one room: the painting and the floor from the script, the rest from here */
  function add(id, name, o) {
    var G = GEO[name]; if (!G) { return; }
    var R = { pic: DIR + name + '.png', frontsPic: DIR + name + '-fronts.png', scale: 1.6, may: 1, floor: [4, 70, 316, 175], solid: G.solid, fronts: G.fronts }, k, d;
    for (k in o) { d = Object.getOwnPropertyDescriptor(o, k); Object.defineProperty(R, k, d); }
    MINE[id] = R; BJ.rooms[id] = 1;
    // only while she is in Bianjing; any other month keeps its own room of this name (April does it the same way)
    var was = Object.getOwnPropertyDescriptor(ROOM, id), own = was && was.value;
    Object.defineProperty(ROOM, id, { configurable: true, enumerable: !!was, get: function () { return BJ.here() ? R : was && was.get ? was.get.call(ROOM) : own; }, set: function (v) { if (was && was.set) { was.set.call(ROOM, v); } else { own = v; } } });
  }

  /* ---------- their room over the kitchen ----------
     The bed stands where January's does, so the two of them asleep fit it. Two paintings: by day, and with the lamps lit.
     Her father's photo is on the small table by the bed. What comes with the story is on the wall: the cage by the window from
     the evening of day 5 until she carries it next door on day 9, the green robe on its peg when she isn't wearing it (days 8 to
     18, then it goes to the bottom of the bundle), the blue one from day 19, his straw hat on the clothes chest
     from day 24 when he isn't in the room (low enough that a phone's buttons don't cover it). */
  var THINGS = DIR + 'home-things.png';
  function caged() { var s = st(); return (s.day === 5 && (s.phase === 'nap' || s.phase === 'asleep')) || (s.day > 5 && s.day < 9) || (s.day === 9 && !after(9)); }
  function hung(c) {
    var im = View.img(THINGS), her = window.DATA && DATA.LEVEL && DATA.LEVEL.costume && DATA.LEVEL.costume.her, s = st(), him;
    var ph = View.img('assets/world/home-photo.png'); c.fillStyle = 'rgba(42,26,18,.4)'; c.fillRect(160, 107, 17, 2);
    if (ph) { c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; var h = Math.round(17 * ph.naturalHeight / ph.naturalWidth); c.drawImage(ph, 158, 108 - h, 17, h); c.restore(); }
    if (!im) { return; }
    if (caged()) { c.fillStyle = '#2a1a12'; c.fillRect(345, 14, 1, 14); c.drawImage(im, 11, 9, 38, 61, 326, 27, 38, 61); }
    if (after(8) && !after(19) && (her !== 'song-her-green' || inBed())) { c.drawImage(im, 60, 0, 60, 100, 429, 38, 60, 100); }
    if (after(19) && (her !== 'song-her-blue' || inBed())) { c.drawImage(im, 120, 0, 60, 100, 429, 38, 60, 100); }
    him = (g().bf && g().bf.scene === 'home') || dayHas('home') || (s.carry && !inBed());
    if ((s.day > 24 || (s.day === 24 && s.phase === 'asleep')) && !him) { c.fillStyle = 'rgba(42,26,18,.4)'; c.fillRect(524, 88, 50, 2); c.drawImage(im, 180, 0, 60, 60, 513, 41, 60, 60); }
  }
  // life/calendar.js and ui/parts/photo.js hang things in "home" when they load: this room has no wall calendar, and its own photo
  var USES = [{ use: 'bed', x: 38, y: 143, r: 26 }, { use: 'bed', x: 74, y: 122, r: 13 }, { use: 'photo', x: 80, y: 76, r: 11 }, { use: 'photo', x: 83, y: 50, r: 9 }];
  add('home', 'home', {
    get pic() { return DIR + (BJ.dark() ? 'home-night' : 'home') + '.png'; }, scale: 1.75, _photo: 1, _cal: 1, floor: [4, 66, 316, 175],
    pillows: [[52, 116], [100, 116]], blanket: [16, 126, 115, 130], marks: { bed: [38, 84] },
    things: [{ p: 'lamp', x: 4.42, y: 2.76, w: 0.6, h: 0.6 }],
    get uses() { return USES; }, set uses(v) {}, get draw() { return hung; }, set draw(v) {}
  });

  /* ---------- the shops of Sun's Lane ----------
     keeper(who, x, y): stands there (behind a counter when the picture has one); she talks from the box `talk`.
     Guests behind a table look seated, because the table is drawn again over them. Someone who stands on open floor gets an x of
     4 to 11 and a y of 2 to 4 past a tile's edge (16 units), so she never jumps when she brushes past (World.unstick). */
  function lamps(q) { return q.map(function (p) { return { p: 'lamp', x: p[0] / 32 - 0.3, y: p[1] / 32 + 0.65, w: 0.6, h: 0.6 }; }); }   // lanterns in the painting that glow in the evening
  function keeper(who, x, y, o) { o.npc = 'song-' + who; o.host = { x: x, y: y }; o.people = [{ who: 'song-' + who, x: x, y: y, dir: 'down', seed: 3 }].concat(o.people || []); o.arrow = o.arrow || [x, y - 58]; o.talk = o.talk || [x - 44, 112, x + 44, 142]; return o; }
  function one(who, x, y, dir, turn, seed) { return { who: 'song-' + who, x: x, y: y, dir: dir, turn: turn, seed: seed }; }
  // Sun's: the great hall. Wine and silver on the counter, the kitchen door, stairs to the gallery, guests at two long tables
  add('suns', 'suns', keeper('sun', 160, 91, { things: lamps([[196, 82], [442, 80]]),
    people: [one('w3', 18, 117, 'down', 'right', 2), one('m1', 50, 117, 'left', 'down', 6), one('m3', 261, 123, 'right', 'down', 4), one('w1', 291, 123, 'down', 'left', 8), one('m2', 235, 84, 'left', 'down', 5)] }));

  // the kitchen: the stove and its two fires on the left, Old Bo at the worktop under his sauce jars, someone at the bowls
  add('bjkitchen', 'bjkitchen', keeper('oldbo', 160, 91, { things: lamps([[62, 160], [150, 160]]), people: [one('w2', 281, 100, 'down', 'left', 6)] }));

  // the tea house: forty teas, the kettle on its little stove, a water clock, two men at a board game
  add('teahouse', 'teahouse', keeper('ben', 160, 91, { things: lamps([[204, 38], [446, 38], [240, 160]]),
    people: [one('m3', 20, 118, 'right', 'down', 2), one('m1', 59, 118, 'left', 'down', 7), one('w1', 292, 124, 'down', 'left', 4)] }));
  // the incense shop next door: smells in drawers, and from day 9 the parrot in the window (she carried it here herself)
  add('incense', 'incense', keeper('mei', 160, 91, { things: lamps([[204, 38]]), people: [one('w3', 40, 98, 'down', 'right', 5)],
    draw: function (c) { var im = View.img(THINGS); if (im && after(9)) { c.fillStyle = '#2a1a12'; c.fillRect(538, 14, 1, 36); c.drawImage(im, 11, 9, 38, 61, 519, 48, 38, 61); } } }));
  // the tailor's has no counter: she stands on the mat and Mistress Ye looks at her
  add('robes', 'robes', keeper('ye', 132, 98, { talk: [100, 70, 204, 146], things: lamps([[210, 38]]), people: [one('w1', 265, 146, 'up', 'left', 4)] }));
  // Dr Hu's: the wall of medicine drawers, herbs on the line, a man who holds out his wrist
  add('drhu', 'drhu', keeper('hu', 160, 91, { things: lamps([[446, 38], [604, 230]]), people: [one('m2', 260, 118, 'down', 'left', 3), one('kid2', 84, 98, 'right', 'down', 6)] }));
  // the shadow theatre: a rider crosses the lit screen again and again, and people on the benches watch
  var SHADE = DIR + 'shadow-things.png';
  add('shadow', 'shadow', keeper('liu', 132, 98, { talk: [112, 86, 196, 130], arrow: [132, 42], things: lamps([[106, 134], [320, 84], [320, 200]]),
    people: [one('w1', 36, 115, 'up', 'right', 2), one('m1', 68, 115, 'up', 'left', 5), one('w3', 100, 140, 'up', 'up', 7), one('ming', 212, 115, 'up', 'right', 3), one('kid', 244, 115, 'up', 'left', 6), one('m3', 284, 140, 'up', 'left', 8), one('w2', 236, 140, 'up', 'right', 4), one('m2', 52, 166, 'up', 'right', 3), one('monk', 262, 166, 'up', 'left', 5)],
    draw: function (c) {
      var im = View.img(SHADE), still = View.still && View.still(), t = still ? 4 : performance.now() / 1000 % 9, x = Math.round(118 + t * 48), y = 66; if (!im) { return; }
      if (!still && t > 7.4) { return; }
      c.save(); c.beginPath(); c.rect(186, 30, 268, 98); c.clip(); c.globalAlpha = 0.86; c.drawImage(im, (still ? 0 : Math.floor(t * 6) % 2) * 76, 0, 70, 60, x, y - (still ? 0 : Math.floor(t * 6) % 2 * 2), 70, 60); c.restore();
    } }));

  // every picture is asked for at the start, so a door never opens on a dark room
  window.addEventListener('load', function () { setTimeout(function () { if (!BJ.here()) { return; } var k, R; for (k in MINE) { R = MINE[k]; View.img(R.pic); if (R.frontsPic) { View.img(R.frontsPic); } } View.img(THINGS); View.img(DIR + 'home-night.png'); View.img(SHADE); }, 300); });
  BJ.insides = MINE;
  // January's Decorate spot (its bed cover and rug) has nothing to change here; the parrot has something to say
  window.addEventListener('load', function () {
    if (!window.Alive || !Alive.target) { return; }
    var target = Alive.target;
    Alive.target = function (scene) {
      if (scene !== 'home' || !BJ.here()) { return target.apply(this, arguments); }
      return null;
    };
  });
})();

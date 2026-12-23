/* EnglishTown: July's insides (Sunny Island; plans/07-july/map.md). Their room at the One Night Inn, Mimi's café, Dev's phone
   shop, the ticket hut, and the small places round the island. Each room is one painting, 640x360,
   assets/world/july-room-<name>.png, with july-room-<name>-fronts.png for what stands in front of people, both made by
   tools/draft/july/rooms.py; the numbers here and there belong together. The shape is the one js/core/rooms.js reads: floor,
   solid, talk, people, arrow and host x,y are map units (painting pixels / 2); front, fronts, host.base are painting pixels.
   host.si: the keeper has a painted face (characters/face-si-<id>.png), so this file draws them behind the counter.
   Ids that other months use too (home, cafe, phone...) answer with July's room only while July is played.
   Plain script. Loaded only with July's files (levels/later.js), after sunny-island-cast.js. */
(function () {
  'use strict';
  var SI = window.SI = window.SI || {}, Rooms = window.Rooms, View = window.View;
  if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, MINE = SI.rooms = SI.rooms || {};
  function live() { return !!(SI.live && SI.live()); }
  function st() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +st().day || 1; }
  function target() { try { var q = window.ET && ET.S && ET.S() && ET.quest && ET.quest(); return q && q.target; } catch (e) { return null; } }
  function pic(n) { return 'assets/world/july-room-' + n + '.png'; }

  /* Rain at three, seen from inside: grey light and straight lines in the openings of each painting [x, y, w, h]. */
  var WET = { home: [[186, 18, 126, 64], [358, 20, 74, 92]], cafe: [[19, 24, 195, 88], [225, 37, 191, 75], [427, 24, 195, 88]], phone: [[24, 18, 112, 64]], ferry: [[24, 18, 94, 70], [520, 18, 94, 70]],
    noodlehut: [[256, 22, 128, 58]], lighthouse: [[0, 16, 272, 76], [368, 16, 272, 76]], shellstall: [[0, 0, 91, 138], [540, 42, 100, 96]], kenhut: [[556, 24, 70, 60]] };
  function rain(c, id) {
    if (!(window.SIProps && SIProps.rain)) { return; }
    var t = View.still && View.still() ? 0 : performance.now() / 1000;
    (WET[id] || []).forEach(function (w, k) {
      c.save(); c.beginPath(); c.rect(w[0], w[1], w[2], w[3]); c.clip(); c.fillStyle = 'rgba(92,90,128,.42)'; c.fillRect(w[0], w[1], w[2], w[3]); c.fillStyle = 'rgba(222,236,248,.62)';
      for (var i = 0, n = Math.round(w[2] * w[3] / 210); i < n; i++) { var h = w[3] + 16, x = w[0] + (i * 61 + k * 17) % w[2], y = w[1] - 14 + ((i * 37 % h) + t * (170 + i % 5 * 24)) % h; c.fillRect(x, Math.round(y), 1, 7 + i % 4); }
      c.restore();
    });
  }
  function add(id, R) {
    var own0 = Object.getOwnPropertyDescriptor(R, 'draw'), more = own0 && own0.value;
    Object.defineProperty(R, 'draw', { configurable: true, enumerable: true, get: function () { return function (c) { rain(c, id); if (more) { more(c); } }; }, set: function () {} });
    R.pic = pic(R.name || id); R.scale = R.scale || 1.6; R.july = 1; MINE[id] = R;
    var was = Object.getOwnPropertyDescriptor(ROOM, id), own = was && was.value;
    Object.defineProperty(ROOM, id, { configurable: true, enumerable: true, get: function () { return live() ? R : was && was.get ? was.get.call(ROOM) : own; }, set: function (v) { if (was && was.set) { was.set.call(ROOM, v); } else { own = v; } } });
  }
  // The shared layout: a counter across the middle (its front at y 113), the keeper behind it, the way out at the bottom.
  function shop(id, who, o) {
    var R = { npc: 'si-' + who, host: { x: 160, y: 100, si: who, size: 44, base: 147 }, roam: [138, 186], floor: [8, 114, 312, 179], solid: [], talk: [116, 114, 204, 142], arrow: [160, 38],
      front: [104, 146, 432, 84, 113], frontsPic: pic(id + '-fronts') }, k;
    for (k in o) { R[k] = o[k]; }
    add(id, R);
  }
  // A place without a counter: the one she talks to stands on the floor, the first of its people.
  function open(id, who, o) {
    var h = o.people[0], R = { npc: 'si-' + who, host: { x: h.x, y: h.y }, talk: [h.x - 32, h.y + 2, h.x + 32, h.y + 30], arrow: [h.x, h.y - 56], frontsPic: pic(id + '-fronts') }, k;
    for (k in o) { R[k] = o[k]; }
    add(id, R);
  }

  /* ---------- their room ----------
     The beds stand where January's bed does, so the two of them asleep fit. Her father's photo, just as it is at home, stands on
     the box by the bed. From the evening of day 6 the wall over the bed fills with yellow order slips, one more each day. */
  function wrote() { var s = st(), late = s.phase === 'nap' || s.phase === 'asleep'; return Math.max(0, Math.min(24, day() - 6 + (late ? 1 : 0))); }
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function slips(c) {
    for (var i = 0, n = wrote(); i < n; i++) {
      var x = 9 + (i % 8) * 17 + (i * 5 % 3), y = 44 + (i / 8 | 0) * 13 + (i * 7 % 3), old = n - i > 6, k;   // under the hearts and coins of a phone's screen
      box(c, x + 1, y + 2, 14, 11, 'rgba(74,44,34,.28)'); box(c, x - 1, y - 1, 16, 13, '#a8803a'); box(c, x, y, 14, 11, '#fae49a'); box(c, x, y, 14, 2, '#fff6cf');
      for (k = 0; k < 3; k++) { box(c, x + 2, y + 3 + k * 3, 6 + (i * 3 + k * 5) % 6, 1, '#3d4f86'); }
      if (old && i % 3 !== 1) { box(c, x + 4 + i % 5, y + 5, 5, 4, '#a9b4cf'); box(c, x + 5 + i % 5, y + 4, 3, 6, '#bcc4d6'); }   // the damp got at the ink
      box(c, x + 6, y - 2, 3, 3, i % 2 ? '#2bbcbf' : '#f36c68'); box(c, x + 6, y - 2, 1, 1, '#ffffff');
    }
  }
  function photo(c) {
    var im = View.img('assets/world/home-photo.png'), h; box(c, 159, 133, 21, 2, 'rgba(42,26,18,.4)'); if (!im) { return; }
    h = Math.round(20 * im.naturalHeight / im.naturalWidth); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 158, 134 - h, 20, h); c.restore();
  }
  add('home', { scale: 1.75, frontsPic: pic('home-fronts'), _photo: 1, _cal: 1, floor: [6, 64, 314, 179],
    solid: [[8, 40, 66, 128], [66, 56, 94, 84], [230, 40, 271, 83], [290, 50, 320, 83], [230, 98, 250, 107], [0, 162, 43, 178], [78, 166, 129, 177], [254, 152, 320, 180]],
    fronts: [[4, 270, 84, 84, 172], [154, 270, 108, 86, 175], [506, 278, 134, 82, 172]],
    pillows: [[46, 114], [101, 114]], blanket: [16, 134, 116, 118], marks: { bed: [38, 84] }, things: [{ p: 'lamp', x: 4, y: 2.96, w: 0.6, h: 0.6 }],
    uses: [{ use: 'bed', x: 38, y: 142, r: 26 }, { use: 'bed', x: 74, y: 124, r: 13 }, { use: 'photo', x: 80, y: 92, r: 12 }, { use: 'wardrobe', x: 250, y: 90, r: 16 }, { use: 'makeup-desk', x: 306, y: 92, r: 13 },
      { use: 'hat-stand', x: 284, y: 76, r: 12 }, { use: 'shoe-rack', x: 104, y: 160, r: 14 }],
    // Auntie Pearl comes up when the day's talk is here
    get people() { return target() === 'home' && st().phase === 'tasks' ? [{ who: 'si-pearl', x: 222, y: 134, dir: 'left', turn: 'down', seed: 3 }] : []; },
    draw: function (c) { slips(c); photo(c); } });

  /* ---------- the counters ---------- */
  function one(who, x, y, dir, turn, seed) { return { who: 'si-' + who, x: x, y: y, dir: dir, turn: turn, seed: seed }; }
  shop('cafe', 'mimi', { solid: [[0, 108, 46, 136], [38, 126, 58, 136], [274, 112, 320, 137], [0, 164, 38, 180], [276, 162, 320, 180]],
    fronts: [[0, 170, 116, 118, 134], [0, 240, 90, 112, 172], [544, 170, 96, 106, 136], [548, 274, 92, 86, 174]],
    people: [one('guest1', 60, 122, 'left', 'down', 2), one('guest3', 262, 128, 'up', 'left', 6)] });
  shop('phone', 'dev', { solid: [[0, 122, 46, 136], [276, 108, 320, 132], [0, 162, 38, 180], [290, 160, 320, 180]],
    fronts: [[0, 226, 90, 50, 134], [544, 150, 96, 116, 132], [0, 240, 90, 112, 172], [578, 290, 62, 64, 172]],
    people: [one('guest5', 62, 132, 'right', 'down', 4)] });
  // the card says SOON; from day 28 somebody hangs TODAY over it
  var G = { T: ['111', '010', '010', '010', '010', '010', '010'], O: ['111', '101', '101', '101', '101', '101', '111'], D: ['110', '101', '101', '101', '101', '101', '110'], A: ['010', '101', '101', '111', '101', '101', '101'], Y: ['101', '101', '101', '010', '010', '010', '010'] };
  function today(c) {
    if (day() < 28) { return; }
    box(c, 247, 40, 150, 29, 'rgba(60,40,40,.3)'); box(c, 244, 38, 151, 29, '#17727c'); box(c, 245, 39, 149, 27, '#e0fffa'); box(c, 252, 41, 3, 3, '#f36c68'); box(c, 384, 41, 3, 3, '#f36c68');
    'TODAY'.split('').forEach(function (l, i) { G[l].forEach(function (row, j) { for (var k = 0; k < 3; k++) { if (row[k] === '1') { box(c, 270 + i * 20 + k * 5, 42 + j * 3, 5, 3, '#17727c'); } } }); });
  }
  shop('ferry', 'joe', { solid: [[0, 112, 48, 130], [274, 114, 312, 127], [0, 158, 58, 178], [272, 158, 320, 180]],
    fronts: [[0, 184, 100, 80, 130], [540, 206, 100, 52, 126], [0, 274, 120, 84, 172], [544, 270, 96, 86, 172]],
    people: [one('guest6', 62, 130, 'up', 'right', 3)], draw: today });

  /* ---------- the small places ----------
     Mr Bao and Old Li have no room: they teach out of doors, where they stand on the map (below, `outside`). */
  shop('noodlehut', 'su', { solid: [[0, 104, 52, 133], [6, 136, 20, 146], [35, 133, 49, 143], [282, 118, 312, 133], [274, 160, 320, 180]],
    fronts: [[0, 180, 110, 86, 133], [8, 260, 96, 36, 146], [556, 206, 70, 62, 133], [544, 300, 96, 60, 174]],
    people: [one('guest2', 68, 134, 'left', 'up', 3), one('guest4', 262, 128, 'up', 'right', 7)] });
  open('lighthouse', 'keeper', { floor: [8, 96, 312, 179], solid: [[0, 60, 30, 118], [290, 60, 320, 118], [130, 60, 190, 101], [32, 92, 100, 118], [226, 98, 268, 108], [0, 156, 58, 176], [252, 162, 320, 178]],
    fronts: [[0, 270, 126, 82, 172], [504, 288, 136, 70, 174]], people: [one('keeper', 116, 112, 'down', 'left', 2)] });
  shop('shellstall', 'conch', { solid: [[0, 110, 46, 130], [270, 106, 320, 128], [0, 156, 46, 180], [276, 156, 320, 180]], roam: null,
    fronts: [[0, 190, 92, 72, 128], [548, 184, 92, 72, 126], [0, 302, 92, 54, 174], [552, 302, 88, 54, 174]],
    people: [one('kid2', 74, 146, 'left', 'down', 5)] });
  shop('kenhut', 'ken', { solid: [[0, 112, 46, 134], [282, 116, 312, 133], [0, 162, 38, 180], [278, 158, 320, 178]],
    fronts: [[0, 166, 92, 74, 133], [570, 228, 46, 38, 132], [0, 240, 90, 112, 172], [556, 288, 84, 66, 172]], people: [] });

  /* The map (sunny-island.js) has these four doors shut, with a line to read: a door that has a room opens instead. And
     Mr Bao and Old Li keep their lesson places in person (main.js, lessonOf). While she is on her way to somebody inside, they
     are inside, not in front of the door too. */
  var outside = { bao: 'bandstand', li: 'moonrock' }, inside = { su: 'noodlehut', conch: 'shellstall', ken: 'kenhut', keeper: 'lighthouse', joe: 'ferry' }, WHO = { noodlehut: 'Cook Su', lighthouse: 'The lighthouse keeper', shellstall: 'Auntie Conch', kenhut: 'Ken' };
  var add0 = window.Places && Places.add;
  if (add0 && !add0.july) {
    Places.add = function (p) {
      if (p && p.id === 'sunny-island') {
        (p.B || []).forEach(function (b) { if (WHO[b.id] && !b.open) { b.open = 1; b.dy = b.y + b.h; b.who = WHO[b.id]; } });
        p.spots = (p.spots || []).filter(function (s) { return !WHO[String(s.id).slice(5)] || String(s.id).slice(0, 5) !== 'door-'; });
        (p.people || []).forEach(function (q) {
          if (outside[q.id]) { q.shop = outside[q.id]; return; }
          if (inside[q.id]) { var when = q.when; q.when = function () { return (!when || when.apply(q, arguments)) && target() !== inside[q.id]; }; }
        });
      }
      return add0.apply(this, arguments);
    };
    Places.add.july = 1;
  }

  Object.keys(MINE).forEach(function (id) { var R = MINE[id]; setTimeout(function () { View.img(R.pic); if (R.frontsPic) { View.img(R.frontsPic); } if (R.host && R.host.si) { View.img('assets/characters/face-si-' + R.host.si + '.png'); } }, 0); });

  // The keeper behind the counter: a slow breath, a small bob while walking or talking.
  function keeper(c, R, q, t) {
    var H = R.host, im = View.img('assets/characters/face-si-' + H.si + '.png'); if (!im) { return; }
    var talk = window.Actors && Actors.isTalking(R.npc), s = H.size,
      bob = View.still() ? 0 : q.moving ? Math.round(Math.abs(Math.sin(t * 8)) * 2) : talk ? Math.round(Math.abs(Math.sin(t * 9))) : ((t % 3.4) < 1.5 ? 1 : 0);
    View.screen(c); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, 256, 256, Math.round(q.x * 2 - s / 2), H.base - s + bob, s, s); c.restore();
  }
  if (!SI.keeper) {
    SI.keeper = keeper; var queue0 = Rooms.queue;
    Rooms.queue = function (c, kind, t, P) {
      var r = queue0.apply(this, arguments), R = ROOM[kind];
      if (R && R.july && R.host && R.host.si) { var q = Rooms.npcAt(kind, t, P); View.queue(q.y, function (cc) { keeper(cc, R, q, t); }); }
      return r;
    };
  }
})();

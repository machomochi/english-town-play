/* EnglishTown: June's small and private insides (Shanghai, June 1937; plans/06-june/map.md). Their room upstairs, and
   the small shops and homes round the lanes. The big public rooms are in shanghai-rooms.js.
   Each room is one painting (game/assets/world/june-room-<name>.png, made by tools/draft/june/rooms-b.py) in the shape
   js/core/rooms.js reads: numbers are map units, painting pixels / 2; front and fronts are painting pixels.
   Her own room keeps January's: Rooms.ROOM.home answers with June's room only while June is being played.
   Loaded only with June's files (levels/later.js), after shanghai-cast.js. Plain script, offline. */
(function () {
  'use strict';
  if (!window.Rooms || !Rooms.ROOM) { return; }
  var SH = window.SH = window.SH || {}, ROOM = Rooms.ROOM;
  function live() { return !!(SH.live && SH.live()); }
  function pic(n) { return 'assets/world/june-room-' + n + '.png'; }

  /* ---------- her room ---------- */
  // What she has found, drawn on the seven sheets of the case board: a small sketch once that day's question is answered
  // (plans/06-june/story.md, days 8 to 14). WHY stays empty: she never writes it down.
  var CLUE = [
    { day: 8, x: 318, y: 38, c: '#8a4b2a', p: ['...###...', '..#...#..', '#########', '#.......#', '#..##...#', '#.......#', '#########'] },          // what: the bag
    { day: 9, x: 352, y: 40, c: '#5a6b4a', p: ['#########', '.........', '#########', '.#.....#.', '.#.....#.', '.#.....#.'] },                       // where: the bench
    { day: 10, x: 382, y: 37, c: '#4a4d57', p: ['..####..', '.######.', '########', '..#..#..', '..####..', '.######.', '.######.'] },              // who: a boy in a cap
    { day: 11, x: 322, y: 72, c: '#2c4768', p: ['..###..', '.#.#.#.', '#..#..#', '#..#..#', '#.....#', '.#...#.', '..###..'] },                   // when: twelve o'clock
    { day: 13, x: 355, y: 74, c: '#6f7374', p: ['#...........', '#..#........', '#..#..#..#..', '#..#..#..#.#', '#..#..#..#.#'], hot: 11 },       // which: the small one
    { day: 14, x: 391, y: 74, c: '#24493b', p: ['....#.....', '##########', '#.##.##.##', '#.##.##.##', '##########', '.##....##.'] }             // how: the back of the tram
  ];
  function done(day) { var s = window.ET && ET.S && ET.S(); return !!s && (s.day > day || (s.day === day && s.phase !== 'tasks')); }
  function sketch(c, k) {
    k.p.forEach(function (row, j) {
      for (var i = 0; i < row.length; i++) { if (row[i] === '#') { c.fillStyle = k.hot === i ? '#ce2e32' : k.c; c.fillRect(k.x + i, k.y + j, 1, 1); } }
    });
  }
  // From day 20 the photo of her and her dad hangs on the nail by the bed, without its paper frame.
  function photo(c) {
    var im = window.View && View.img('assets/world/home-photo.png'), x = 137, y = 51; if (!im) { return; }
    var w = im.naturalWidth, h = im.naturalHeight, m = 0.14;
    c.fillStyle = 'rgba(42,26,18,.35)'; c.fillRect(x + 2, y + 2, 17, 14); c.fillStyle = '#fbf5e6'; c.fillRect(x, y, 17, 14);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, w * m, h * m, w * (1 - 2 * m), h * (1 - 2 * m), x + 1, y + 1, 15, 12); c.restore();
    c.fillStyle = '#2a191c'; c.fillRect(x + 8, y - 3, 1, 3);
  }
  var HOME = {
    pic: pic('home'), frontsPic: pic('home-fronts'), scale: 1.75, june: 1,
    floor: [6, 62, 314, 179],
    // bed, bedside table, table and its two stools, wardrobe, wash stand; along the front: trunk, shoe shelf, stairs
    solid: [[8, 38, 64, 129], [60, 56, 82, 84], [161, 52, 213, 82], [170, 74, 183, 88], [194, 74, 207, 88], [219, 20, 259, 80], [296, 50, 320, 82],
      [0, 162, 43, 180], [80, 164, 131, 180], [254, 150, 320, 180]],
    fronts: [[4, 264, 84, 90, 172], [156, 270, 110, 86, 172], [506, 260, 134, 100, 172]],
    // the bed stands where January's does, so the two of them asleep fit it (rooms.js sleepers)
    pillows: [[54, 112], [92, 112]], blanket: [18, 128, 108, 122], marks: { bed: [38, 84] },
    things: [{ p: 'lamp', x: 4, y: 2.96, w: 0.6, h: 0.6 }],
    uses: [{ use: 'bed', x: 38, y: 140, r: 28 }, { use: 'bed', x: 74, y: 122, r: 12 }, { use: 'wardrobe', x: 239, y: 90, r: 18 },
      { use: 'makeup-desk', x: 306, y: 90, r: 14 }, { use: 'hat-stand', x: 281, y: 72, r: 14 }, { use: 'shoe-rack', x: 106, y: 158, r: 16 }],
    draw: function (c) { CLUE.forEach(function (k) { if (done(k.day)) { sketch(c, k); } }); if (done(20)) { photo(c); } }
  };
  var before = ROOM.home;
  Object.defineProperty(ROOM, 'home', { configurable: true, enumerable: true, get: function () { return live() ? HOME : before; }, set: function (v) { before = v; } });
  // January's Decorate spot (its bed cover and rug) has nothing to change in this room
  if (window.Alive && Alive.target && !Alive._sh) {
    var target = Alive.target; Alive._sh = 1;
    Alive.target = function (scene) { return scene === 'home' && live() ? null : target.apply(this, arguments); };
  }

  /* ---------- the others ---------- */
  // June's keepers behind a counter: rooms.js asks for a strip of six talk faces (soft-<id>.png). They have one painted
  // face each (face-<id>.png), so the strip is made here from it: the same face, a little higher while they talk.
  var FACE = {}, img = View.img;
  function strip(id) {
    var f = SH.cast && SH.cast[id], im = f && f.face && img.call(View, 'assets/characters/face-' + f.face + '.png');
    if (!im) { return f && !f.face ? img.call(View, 'assets/characters/soft-' + f.art + '.png') : null; }
    var c = document.createElement('canvas'), x = c.getContext('2d'), i; c.width = 1536; c.height = 256; x.imageSmoothingQuality = 'high';
    for (i = 0; i < 6; i++) { x.save(); x.beginPath(); x.rect(i * 256, 0, 256, 256); x.clip(); x.drawImage(im, i * 256, i === 2 || i === 3 ? -7 : 0, 256, 256 + (i === 2 || i === 3 ? 7 : 0)); x.restore(); }
    return c;
  }
  View.img = function (src) {
    var m = /^assets\/characters\/soft-(sh[a-z]+)\.png$/.exec(src); if (!m || !SH.cast || !SH.cast[m[1]]) { return img.apply(this, arguments); }
    return FACE[m[1]] || (FACE[m[1]] = strip(m[1])) || null;
  };
  // the layout January's shops have: the counter across the middle, the keeper behind it (js/core/rooms.js shop())
  function shop(n, npc, o) {
    return Object.assign({ pic: pic(n), scale: 1.6, npc: npc, host: { x: 160, y: 100, bust: npc, size: 44, base: 147 }, roam: [146, 196],
      floor: [8, 112, 312, 179], talk: [116, 112, 204, 140], arrow: [160, 36], front: [104, 146, 432, 82, 111] }, o);
  }
  // a room with no counter: the one she talks to is the first of its people, standing on the floor
  function open(n, npc, o) { var h = o.people[0]; return Object.assign({ pic: pic(n), scale: 1.6, npc: npc, host: { x: h.x, y: h.y }, talk: [h.x - 30, h.y + 4, h.x + 30, h.y + 28], arrow: [h.x, h.y - 58] }, o); }
  function after(day, c, f) { if (done(day)) { f(c); } }

  // The attic: five children in a row, the biggest in the middle. After day 20 the frame holds a picture they drew.
  ROOM.attic = open('attic', 'shsix', { frontsPic: pic('attic-fronts'), floor: [6, 66, 314, 179],
    solid: [[8, 60, 30, 106], [31, 60, 53, 101], [53, 60, 75, 98], [76, 60, 98, 93], [98, 60, 120, 87], [183, 56, 215, 80], [258, 56, 283, 83], [286, 56, 320, 84],
      [216, 100, 263, 130], [199, 104, 215, 121], [267, 105, 284, 122], [210, 131, 225, 144], [233, 133, 248, 146], [254, 131, 269, 144], [0, 150, 33, 173], [75, 170, 131, 176], [278, 161, 320, 176]],
    fronts: [[416, 256, 130, 48, 141], [0, 262, 110, 92, 168], [150, 334, 114, 18, 173], [556, 268, 84, 84, 170]],
    people: [{ who: 'shsix', x: 160, y: 100, dir: 'down', turn: 'down', seed: 2 }, { who: 'shyi', x: 137, y: 97, dir: 'down', turn: 'right', seed: 5 }, { who: 'sher', x: 184, y: 98, dir: 'down', turn: 'left', seed: 3 },
      { who: 'shsan', x: 206, y: 97, dir: 'down', turn: 'up', seed: 4 }, { who: 'shsi', x: 118, y: 100, dir: 'down', turn: 'left', seed: 7 }],
    draw: function (c) {
      after(20, c, function () {
        c.fillStyle = '#f8f2e0'; c.fillRect(389, 88, 17, 14);
        ['#302321', '#ea5c5b', '#3d6895', '#e8bc42', '#cf5f84'].forEach(function (k, i) { var h = i ? 6 - i : 8; c.fillStyle = '#302321'; c.fillRect(391 + i * 3, 99 - h - 2, 2, 2); c.fillStyle = k; c.fillRect(391 + i * 3, 99 - h, 2, h); });
        c.fillStyle = '#539675'; c.fillRect(389, 100, 17, 2);
      });
    } });

  // The Paramount: Miss Bai at the microphone, Mr Bao by his band, two couples turning slowly on the sprung floor.
  function pair(x, y, a, b, k) {
    function t() { return View.still && View.still() ? 0 : performance.now() / 1000 * 0.9 + k; }
    function one(who, side) {
      var o = { who: who, dir: side < 0 ? 'right' : 'left', seed: k + side };
      Object.defineProperty(o, 'x', { enumerable: true, get: function () { return Math.round((x + Math.sin(t()) * 7) * 2) / 2 + side * 7; } });
      Object.defineProperty(o, 'y', { enumerable: true, get: function () { return Math.round((y + Math.cos(t()) * 3) * 2) / 2; } });
      Object.defineProperty(o, 'moving', { enumerable: true, get: function () { return !(View.still && View.still()); } });
      Object.defineProperty(o, 'step', { enumerable: true, get: function () { return t() * 2.4; } });
      return o;
    }
    return [one(a, -1), one(b, 1)];
  }
  ROOM.paramount = open('paramount', 'shbai', { frontsPic: pic('paramount-fronts'), floor: [6, 84, 314, 179], talk: [132, 88, 192, 114],
    solid: [[12, 86, 50, 118], [38, 98, 54, 114], [270, 86, 308, 118], [266, 98, 282, 114], [6, 140, 50, 166], [46, 150, 60, 166], [270, 140, 314, 166], [260, 150, 274, 166]],
    fronts: [[10, 250, 112, 92, 165], [518, 250, 112, 92, 165]],
    people: [{ who: 'shbai', x: 150, y: 72, dir: 'down', turn: 'down', seed: 2 }, { who: 'shbao', x: 210, y: 71, dir: 'down', turn: 'left', seed: 4 }]
      .concat(pair(94, 134, 'shman2', 'shlady2', 1), pair(228, 136, 'shman1', 'shlady1', 4)) });

  // Mrs Zhou's kitchen, on the ground floor under their room. Her small table is laid for two.
  ROOM.lane = shop('lane', 'shzhou', { frontsPic: pic('lane-fronts'),
    solid: [[0, 148, 54, 174], [54, 162, 75, 174], [275, 160, 320, 175]],
    fronts: [[0, 254, 152, 104, 169], [546, 278, 94, 80, 169]],
    people: [{ who: 'shlady3', x: 246, y: 128, dir: 'up', turn: 'left', seed: 3 }] });

  // Mrs Tang's hot-water shop: she stands behind the stove. The stairs behind her go up to the attic.
  ROOM.water = shop('water', 'shtang', { frontsPic: pic('water-fronts'),
    solid: [[0, 147, 51, 171], [51, 161, 85, 174], [272, 156, 320, 174]],
    fronts: [[0, 254, 172, 100, 169], [542, 264, 98, 90, 169]],
    people: [{ who: 'shlady1', x: 72, y: 128, dir: 'up', turn: 'right', seed: 6 }, { who: 'shboy2', x: 246, y: 126, dir: 'up', turn: 'left', seed: 3 }] });

  // Uncle Wen's stall, under its awning. The four stools along the counter leave the middle free for her.
  ROOM.wonton = shop('wonton', 'shwen', { frontsPic: pic('wonton-fronts'),
    solid: [[61, 108, 83, 131], [89, 108, 111, 131], [211, 108, 233, 131], [239, 108, 261, 131], [0, 150, 50, 172], [51, 163, 82, 175], [274, 157, 320, 175]],
    fronts: [[118, 216, 102, 56, 133], [418, 216, 102, 56, 133], [0, 262, 168, 94, 169], [546, 282, 94, 74, 169]],
    people: [{ who: 'shman3', x: 72, y: 144, dir: 'up', turn: 'right', seed: 2 }, { who: 'shboy1', x: 250, y: 144, dir: 'up', turn: 'left', seed: 5 }] });

  // The steamer office at the wharf: Mr Ho, the sailing board, the river at both windows.
  ROOM.wharf = shop('wharf', 'shho', { frontsPic: pic('wharf-fronts'),
    solid: [[0, 152, 56, 172], [268, 157, 320, 175]],
    fronts: [[0, 250, 124, 98, 168], [534, 266, 106, 88, 169]],
    people: [{ who: 'shman2', x: 74, y: 130, dir: 'up', turn: 'right', seed: 4 }, { who: 'shlady2', x: 250, y: 130, dir: 'up', turn: 'down', seed: 2 }] });

  // The pawnshop: Mr Qian looks down through the one opening in his grille; the counter is taller than she is.
  ROOM.pawn = shop('pawn', 'shqian', { host: { x: 160, y: 100, bust: 'shqian', size: 48, base: 95 }, roam: null, arrow: [160, 14],
    floor: [8, 120, 312, 179], talk: [116, 120, 204, 148], front: [52, 94, 536, 146, 119],
    solid: [[0, 156, 52, 174], [260, 148, 320, 174], [292, 110, 320, 124]],
    fronts: [[0, 256, 112, 96, 169], [512, 254, 128, 98, 169]],
    people: [{ who: 'shman3', x: 84, y: 138, dir: 'up', turn: 'right', seed: 3 }] });
  // Miss Bai's jade ring lies in his window case from day 26.
  Object.defineProperty(ROOM.pawn, 'frontsPic', { configurable: true, enumerable: true, get: function () { var s = window.ET && ET.S && ET.S(); return pic(s && s.day >= 26 ? 'pawn-fronts-ring' : 'pawn-fronts'); } });
})();

/* EnglishTown: September's insides (Kite Hill): the room upstairs at Granny Tao's inn (home), the noodle shop, the clinic and
   the school room. Paintings: assets/world/room-kh-<name>.png and -fronts.png (tools/draft/september/rooms.py); the numbers here
   and there belong together. The clinic is January's painting (room-clinic.png) with Nurse Fang behind the counter. The shape
   is the one js/core/rooms.js reads: floor, solid, talk, people, arrow and host x,y are map units (painting pixels / 2); front
   and fronts are painting pixels. The ids answer with September's room only while September is played.
   Plain script. Loaded only with September's files (levels/later.js), after kite-hill-cast.js. */
(function () {
  'use strict';
  var KH = window.KH = window.KH || {}, Rooms = window.Rooms, View = window.View; if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, MINE = KH.rooms = KH.rooms || {};
  function live() { return !!(KH.live && KH.live()); }
  function st() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +st().day || 1; }
  function late() { var p = st().phase; return p === 'nap' || p === 'asleep'; }
  function secs() { return View.still && View.still() ? 0 : performance.now() / 1000; }
  function pic(n) { return 'assets/world/room-kh-' + n + '.png'; }
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function one(id, x, y, dir, turn, seed) { var q = { x: x, y: y, dir: dir, turn: turn, seed: seed }; Object.defineProperty(q, 'who', { enumerable: true, get: function () { return KH.sheet ? KH.sheet(id) : id; } }); return q; }
  function add(id, R) {
    R.scale = R.scale || 1.6; R.september = id; MINE[id] = R; if (R.npcId) { Object.defineProperty(R, 'npc', { enumerable: true, get: function () { return KH.sheet(R.npcId); } }); }
    var was = Object.getOwnPropertyDescriptor(ROOM, id), own = was && was.value;
    Object.defineProperty(ROOM, id, { configurable: true, enumerable: true, get: function () { return live() ? R : was && was.get ? was.get.call(ROOM) : own; }, set: function (v) { if (was && was.set) { was.set.call(ROOM, v); } else { own = v; } } });
    setTimeout(function () { if (live()) { View.img(R.pic); if (R.frontsPic) { View.img(R.frontsPic); } } }, 0);
  }

  /* ---------- their room ----------
     Two narrow beds pushed together, the washstand, the table with the diary under the window that looks up to the hill. Her
     father's photo stands on the stool by the bed, as in every room. On the evening of day 26 a new print of it, still damp,
     lies beside it for one night. */
  function photo(c) {
    var im = View.img('assets/world/home-photo.png'), h; box(c, 219, 139, 22, 2, 'rgba(42,26,18,.4)'); if (!im) { return; }
    h = Math.round(20 * im.naturalHeight / im.naturalWidth); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 220, 140 - h, 20, h);
    if (day() === 26 && late()) { c.save(); c.translate(236, 146); c.rotate(-0.16); box(c, -1, -1, 14, 10, 'rgba(42,26,18,.4)'); box(c, 0, 0, 13, 9, '#fbf4e4'); c.drawImage(im, im.naturalWidth * 0.14, im.naturalHeight * 0.14, im.naturalWidth * 0.72, im.naturalHeight * 0.72, 1, 1, 11, 7); c.restore(); }
    c.restore();
  }
  add('home', {
    pic: pic('inn'), frontsPic: pic('inn-fronts'), scale: 1.75, _photo: 1, _cal: 1, floor: [6, 64, 314, 179],
    solid: [[8, 40, 102, 128], [103, 60, 129, 87], [184, 50, 228, 82], [196, 78, 216, 92], [248, 50, 294, 84], [0, 160, 44, 176], [260, 156, 320, 180]],
    fronts: [[4, 286, 92, 68, 173], [154, 330, 44, 24, 173], [516, 270, 124, 90, 172]],
    pillows: [[65, 113], [153, 113]], blanket: [20, 134, 180, 118], marks: { bed: [54, 84] }, things: [{ p: 'lamp', x: 12.7, y: 2.96, w: 0.6, h: 0.6 }],
    uses: [{ use: 'bed', x: 54, y: 138, r: 40 }, { use: 'bed', x: 108, y: 118, r: 14 }, { use: 'photo', x: 120, y: 92, r: 12 }, { use: 'wardrobe', x: 300, y: 90, r: 13 }, { use: 'makeup-desk', x: 270, y: 92, r: 13 }, { use: 'shoe-rack', x: 88, y: 164, r: 13 }],
    draw: photo
  });

  /* ---------- the noodle shop ----------
     July's noodle hut painted again, with the hill in the window and the old television on its shelf: a costume drama, all day. */
  function tv(c) {
    var im = View.img('assets/world/prop-kh-tubetv.png'), t = Math.floor(secs() * 3), k = t % 11;
    box(c, 560, 98, 66, 5, '#4a3020'); box(c, 560, 98, 66, 1, '#b88f60'); box(c, 566, 103, 4, 8, '#4a3020'); box(c, 616, 103, 4, 8, '#4a3020'); if (!im) { return; }
    c.drawImage(im, 568, 46, 48, 50); box(c, 574, 64, 24, 20, ['#b9d3d6', '#c8dcc8', '#d8cfae'][(t / 9 | 0) % 3]); box(c, 574, 77, 24, 7, '#7d9a7a');
    box(c, 579 + (k > 5 ? 2 : 0), 69, 5, 9, '#c8584a'); box(c, 580 + (k > 5 ? 2 : 0), 66, 3, 3, '#e8c49a'); box(c, 590 - (k % 4 === 1 ? 2 : 0), 69, 4, 9, '#3f5f8a'); box(c, 590 - (k % 4 === 1 ? 2 : 0), 66, 3, 3, '#e8c49a'); box(c, 574, 64 + (t * 3) % 20, 24, 1, 'rgba(255,255,255,.35)');
  }
  add('khnoodle', {
    pic: pic('noodle'), frontsPic: pic('noodle-fronts'), npcId: 'khnoodle', host: { x: 160, y: 104 }, roam: [138, 186], floor: [8, 114, 312, 179],
    solid: [[0, 104, 52, 133], [6, 136, 20, 146], [35, 133, 49, 143], [282, 118, 312, 133], [274, 160, 320, 180]], talk: [116, 114, 204, 142], arrow: [160, 34], front: [104, 146, 432, 84, 113],
    fronts: [[0, 180, 110, 86, 133], [8, 260, 96, 36, 146], [556, 206, 70, 62, 133], [544, 300, 96, 60, 174]],
    people: [one('khnoodle', 160, 94, 'down', 'left', 1), one('khricer', 68, 134, 'left', 'up', 3), one('khposter', 262, 128, 'up', 'right', 7)], draw: tv
  });

  /* ---------- the clinic: January's room, two people waiting ---------- */
  add('clinic', {
    pic: 'assets/world/room-clinic.png', npcId: 'khfang', host: { x: 160, y: 102 }, roam: [150, 200], floor: [8, 112, 312, 179],
    solid: [[0, 96, 40, 152], [262, 96, 320, 118], [280, 110, 320, 166]], talk: [116, 112, 204, 140], arrow: [160, 34], front: [104, 146, 432, 82, 111],
    people: [one('khfang', 160, 95, 'down', 'right', 1), one('khkid2', 60, 134, 'right', 'down', 4), one('khchess', 250, 134, 'left', 'down', 2)]
  });

  /* ---------- the school room: August's class room with the hill in its windows ---------- */
  add('khschool', {
    pic: pic('school'), frontsPic: pic('school-fronts'), npcId: 'khchen', host: { x: 112, y: 88 }, floor: [6, 68, 314, 179], talk: [84, 92, 146, 118], arrow: [112, 34],
    solid: [[129, 60, 188, 91], [198, 60, 291, 88], [2, 60, 68, 88], [13, 105, 54, 133], [63, 105, 104, 133], [213, 105, 254, 133], [263, 105, 304, 133], [13, 139, 54, 168], [63, 139, 104, 168], [213, 139, 254, 168], [263, 139, 304, 168]],
    fronts: [[24, 200, 190, 74, 124], [424, 200, 190, 74, 124], [24, 268, 190, 74, 160], [424, 268, 190, 74, 160]],
    people: [one('khchen', 112, 88, 'down', 'right', 1), one('khkid1', 84, 137, 'up', 'right', 5), one('khkid2', 233, 137, 'up', 'left', 8), one('khkid3', 34, 171, 'up', 'right', 3)],
    draw: function (c) { View.pixText(c, 'YESTERDAY WAS', 312, 44, 2, '#e9ead8'); View.pixText(c, ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'][(day() + 5) % 7], 312, 66, 2, '#e9ead8'); }   // day 1 is a Monday
  });
})();

/* EnglishTown: October's insides (Ying, 599 BC): the Great Hall, her house on the pond, the cook's kitchen, the minister's
   office, Lady Fan's pavilion, the lacquer workshop, the foundry and Old Bian's workshop. Painted rooms (js/core/rooms.js, "painted
   rooms"): assets/october/room-<id>.png, 640x360, made by tools/draft/ying/rooms.py. Nobody in Ying stands behind a counter, so
   whoever keeps a place stands in the room as one of its `people`, and she walks up to them.
   floor, solid, talk, people, arrow and uses are in map units (half a picture pixel); fronts and draw() are in picture pixels.
   Her own room keeps January's: Rooms.ROOM.home answers with Ying's only while October is being played.
   A building with a room here is one she walks into; the others are talked to at the door (places/ying.js, Visits.outside).
   Plain script. Loaded only in October, before ying.js. Registers YING.rooms and adds to Rooms.ROOM. */
(function () {
  'use strict';
  var YING = window.YING, Rooms = window.Rooms, View = window.View; if (!YING || !Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, live = YING.live || function () { return !!(window.Levels && Levels.live && Levels.live() === 10); };
  function day() { return YING.day ? YING.day() : 1; }
  function who(id) { return YING.sheet ? YING.sheet(id) : 'clerk'; }
  function p(id, x, y, dir, turn, seed, when) { var q = { who: who(id), x: x, y: y, dir: dir, turn: turn, seed: seed }; if (when) { q.when = when; } return q; }
  // host: [id, x, y]; she talks to them from the floor in front
  function room(id, host, o) {
    var h = host && { who: who(host[0]), x: host[1], y: host[2], dir: 'down', seed: 3 }, folk = o.people || [];
    var R = { pic: 'assets/october/room-' + id + '.png', scale: 1.6, ying: 1, floor: [6, 104, 314, 179], solid: [] };
    if (h) { R.npc = h.who; R.talk = [host[1] - 34, host[2] + 1, host[1] + 34, host[2] + 27]; R.arrow = [host[1], host[2] - 62]; }
    for (var k in o) { R[k] = o[k]; }
    if (h) { R.solid = R.solid.concat([[host[1] - 11, host[2] - 8, host[1] + 11, host[2] + 1]]); }
    Object.defineProperty(R, 'people', { enumerable: true, configurable: true, get: function () { return (h ? [h] : []).concat(folk.filter(function (q) { return !q.when || q.when(day()); })); } });
    return R;
  }
  var court = function (d) { return d > 1; }, seat = function () { return day() > 2 && day() < 21; };
  var rooms = {
    // the king on his low step; the cushion on his left is hers from day 3 to day 20
    hall: room('hall', ['king', 145, 104], { floor: [10, 111, 310, 179], talk: [112, 111, 180, 136], arrow: [145, 40],
      solid: [[0, 90, 40, 128], [40, 90, 46, 120], [0, 150, 62, 180], [266, 90, 320, 128], [0, 128, 26, 180], [290, 128, 320, 180], [252, 150, 320, 180]],
      people: [p('courta', 74, 134, 'right', 'down', 2, court), p('courtb', 90, 122, 'right', 'down', 5, court), p('courtd', 236, 134, 'left', 'down', 7, court), p('sunshu', 218, 121, 'left', 'down', 9)],
      draw: function (c) { var im = View.img('assets/october/item-cushion.png'); if (seat() && im) { c.fillStyle = 'rgba(20,8,10,.35)'; c.fillRect(352, 246, 66, 4); c.drawImage(im, 0, 0, 93, 28, 350, 228, 70, 21); } } }),
    kitchen: room('kitchen', ['cook', 214, 121], { floor: [6, 104, 314, 179], talk: [184, 122, 250, 150], arrow: [214, 60],
      solid: [[118, 90, 198, 129], [0, 90, 54, 134], [288, 90, 320, 134], [270, 152, 320, 180], [0, 150, 38, 180], [228, 133, 262, 142]],
      people: [p('servant', 74, 143, 'right', 'down', 4), p('guard', 268, 128, 'left', 'down', 8)] }),
    minister: room('minister', ['sunshu', 160, 124], { solid: [[0, 90, 58, 136], [28, 142, 92, 162], [0, 154, 26, 180], [228, 112, 294, 137], [262, 140, 320, 162]],
      people: [p('folk7', 84, 116, 'up', 'right', 6)] }),
    pavilion: room('pavilion', ['fan', 160, 126], { solid: [[16, 116, 96, 147], [228, 116, 272, 139], [278, 138, 320, 172]], people: [p('courtc', 196, 116, 'left', 'down', 5)] }),
    lacquer: room('lacquer', ['qi', 160, 128], { solid: [[6, 104, 96, 143], [242, 104, 316, 145], [0, 146, 28, 174], [284, 150, 320, 176]], people: [p('folk4', 218, 116, 'up', 'left', 7)] }),
    foundry: room('foundry', ['tong', 172, 128], { floor: [6, 106, 314, 179], solid: [[6, 90, 72, 134], [62, 110, 108, 139], [90, 90, 130, 114], [218, 90, 270, 127], [268, 90, 320, 132], [284, 128, 320, 153], [270, 154, 300, 173], [0, 140, 36, 180]],
      people: [p('folk2', 118, 130, 'left', 'down', 5), p('servant', 206, 118, 'right', 'down', 8)] }),
    // he sits behind his low frame: the frame is drawn again over him
    jade: room('jade', ['bian', 163, 128], { talk: [130, 143, 196, 168], arrow: [163, 68], solid: [[126, 104, 200, 143], [100, 130, 130, 147], [196, 130, 226, 147], [0, 90, 54, 140], [238, 112, 260, 136], [280, 112, 320, 141], [0, 158, 40, 180]],
      fronts: [[262, 196, 124, 89, 141]], frontsPic: 'assets/october/room-jade-fronts.png' })
  };

  /* ---------- her house on the pond: she sleeps here alone ---------- */
  var HOME = {
    pic: 'assets/october/room-home.png', scale: 1.75, ying: 1, floor: [6, 102, 314, 179],
    solid: [[0, 38, 69, 131], [69, 60, 106, 105], [250, 60, 320, 108], [234, 100, 250, 116], [192, 104, 228, 122], [272, 148, 320, 180], [0, 156, 56, 180]],
    pillows: [[54, 114], [92, 114]], blanket: [12, 128, 122, 122], marks: { bed: [38, 84] }, things: [],
    uses: [{ use: 'bed', x: 38, y: 142, r: 28 }, { use: 'bed', x: 78, y: 122, r: 12 }, { use: 'photo', x: 98, y: 111, r: 10 }, { use: 'photo', x: 88, y: 72, r: 10 }, { use: 'wardrobe', x: 284, y: 116, r: 22 }, { use: 'makeup-desk', x: 210, y: 130, r: 14 }],
    draw: function (c) {// her and her dad, on the lacquer box
      var im = View.img('assets/world/home-photo.png'); if (!im) { return; }
      c.fillStyle = 'rgba(20,8,10,.4)'; c.fillRect(160, 153, 36, 3); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 159, 126, 35, 28); c.restore();
    }
  };
  var before = ROOM.home; HOME._photo = 1;
  Object.defineProperty(ROOM, 'home', { configurable: true, enumerable: true, get: function () { return live() ? HOME : before; }, set: function (v) { before = v; } });
  // January's Decorate spot (its bed cover and rug) has nothing to change in this room
  if (window.Alive && Alive.target && !Alive._ying) { var target = Alive.target; Alive._ying = 1; Alive.target = function (scene) { return scene === 'home' && live() ? null : target.apply(this, arguments); }; }

  YING.rooms = { home: HOME };
  Object.keys(rooms).forEach(function (id) {
    YING.rooms[id] = rooms[id]; var was = ROOM[id];   // other months have a kitchen of their own
    Object.defineProperty(ROOM, id, { configurable: true, enumerable: true, get: function () { return live() ? rooms[id] : was; }, set: function (v) { was = v; } });
  });
  setTimeout(function () { if (!live()) { return; } Object.keys(YING.rooms).forEach(function (id) { View.img(YING.rooms[id].pic); if (YING.rooms[id].frontsPic) { View.img(YING.rooms[id].frontsPic); } }); View.img('assets/october/item-cushion.png'); }, 0);
})();

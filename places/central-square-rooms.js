/* EnglishTown: the insides of Central Square's seven places she goes into (March): the Terrace Café, the Grand Hotel's lobby,
   the bank, the post office, English Corner at the library, the staff room, and the film's costume tent. Painted rooms (js/core/rooms.js, "painted
   rooms"), drawn free by code: assets/world/march-room-<id>.png, made by tools/draft/march/rooms-*.py; the numbers here and
   there belong together. A painting is 640x360; floor, solid, talk, people, arrow and host x,y are in map units (half of
   that); front, fronts and host.base are in painting pixels.
   host.bust: the keeper has a soft talk portrait (characters/soft-<bust>.png). host.pic: the keeper has only the pixel
   portrait, so this file draws it behind the counter, the same size and place.
   Plain script. Loaded only with March's files (levels/later.js). Adds to Rooms.ROOM. */
(function () {
  'use strict';
  var Rooms = window.Rooms, View = window.View; if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, IDS = [];
  // The shared layout, January's: the counter across the middle (its front at y 114), the keeper behind it, the mat at the bottom.
  function room(id, npc, o) {
    var R = { pic: 'assets/world/march-room-' + id + '.png', scale: 1.6, npc: npc, host: { x: 160, y: 100, bust: npc, size: 42, base: 147 }, roam: [146, 206],
      floor: [8, 114, 312, 179], solid: [], talk: [116, 114, 204, 142], arrow: [160, 38], front: [104, 146, 432, 84, 113] };
    for (var k in o) { R[k] = o[k]; }
    ROOM[id] = R; IDS.push(id);
  }
  function portrait(art) { return { x: 160, y: 100, pic: 'assets/characters/portrait-' + art + '.png', size: 42, base: 147 }; }

  // The Terrace Café (Ms Grace)
  // solid: the left table, the fern, the right table, then an old man at his table, Mrs Lee choosing a cake, Lily by her table.
  room('terrace', 'boutique-owner', { roam: [146, 188], solid: [[0, 90, 48, 128], [0, 165, 34, 180], [269, 138, 320, 160], [48, 118, 76, 132], [215, 114, 233, 128], [248, 144, 264, 155]],
    fronts: [[0, 250, 84, 110, 176], [534, 236, 106, 90, 158]], frontsPic: 'assets/world/march-room-terrace-fronts.png',
    people: [{ who: 'waiter', x: 67, y: 131, dir: 'left', turn: 'down', seed: 4 }, { who: 'grandma', x: 224, y: 127, dir: 'up', turn: 'left', seed: 7 }, { who: 'passer-lily', x: 256, y: 155, dir: 'right', turn: 'down', seed: 5 }] });

  // The Grand Hotel's lobby (Mr Hugo)
  // solid: the armchair and its table, the luggage trolley, then an old guest at the desk, a girl waiting for the lift, a boy looking at the film cases.
  // roam: he stops short of the bell, which stands taller than the counter's top (Ms Grace too).
  room('lobby', 'office-man', { host: portrait('office-man'), roam: [146, 188], solid: [[0, 156, 53, 173], [266, 134, 318, 151], [68, 114, 86, 128], [26, 112, 44, 126], [246, 142, 262, 153]],
    fronts: [[0, 268, 110, 82, 171], [530, 170, 110, 140, 149]], frontsPic: 'assets/world/march-room-lobby-fronts.png',
    people: [{ who: 'passer-lee', x: 77, y: 127, dir: 'up', turn: 'right', seed: 6 }, { who: 'student', x: 35, y: 125, dir: 'up', turn: 'right', seed: 2 }, { who: 'passer-bo', x: 254, y: 152, dir: 'right', turn: 'down', seed: 4 }] });

  // The bank (Victor)
  // The big round safe and the opening hours behind the counter, windows 1 and 3 with their glass up and 2 open for her, a sofa
  // under the window on the left, the cash machine in the wall on the right, a rope for the queue. Fronts: rope, two plants.
  room('bank', 'passer-lee', { host: portrait('passer-lee'),
    solid: [[0, 90, 51, 117], [214, 146, 286, 152], [291, 167, 320, 180], [0, 167, 30, 180], [279, 106, 296, 118], [232, 120, 248, 131], [62, 118, 78, 129]],
    fronts: [[426, 240, 144, 66, 151], [566, 250, 74, 110, 177], [0, 284, 68, 76, 176]], frontsPic: 'assets/world/march-room-bank-fronts.png',
    people: [{ who: 'passer-lily', x: 287, y: 114, dir: 'up', turn: 'left', seed: 5 }, { who: 'waiter', x: 240, y: 128, dir: 'left', turn: 'up', seed: 3 },
      { who: 'student', x: 70, y: 126, dir: 'right', turn: 'down', seed: 8 }] });

  // The post office (Rose)
  // Parcels on the shelves and four big stamps on the wall behind the counter; post boxes and a desk to write at on the left;
  // postcards, the red post box and a sack of letters for the film's star on the right. Fronts: the sack, a plant.
  room('post', 'grandma', {
    solid: [[0, 90, 51, 120], [270, 90, 292, 125], [294, 90, 320, 127], [276, 168, 320, 180], [0, 167, 32, 180], [51, 117, 67, 128], [246, 116, 262, 127], [258, 151, 273, 162]],
    fronts: [[548, 246, 92, 114, 177], [0, 276, 72, 84, 176]], frontsPic: 'assets/world/march-room-post-fronts.png',
    people: [{ who: 'office-man', x: 59, y: 125, dir: 'left', turn: 'down', seed: 3 }, { who: 'passer-lily', x: 254, y: 124, dir: 'right', turn: 'down', seed: 6 },
      { who: 'passer-bo', x: 265, y: 159, dir: 'right', turn: 'down', seed: 9 }] });

  // English Corner at the library (Miss Bell)
  // Solid: the big chair, the plant (she can stand behind its leaves), the round table with its stools. A classmate by the
  // shelves, one reading the board, one at the table (not passer-lily: she is Miss Bell's own drawing in yellow).
  room('library', 'may', { solid: [[0, 96, 40, 132], [0, 166, 32, 180], [278, 118, 320, 162], [262, 138, 284, 161], [302, 158, 320, 170]],
    fronts: [[0, 254, 72, 106, 172]], frontsPic: 'assets/world/march-room-library-fronts.png',
    people: [{ who: 'student', x: 53, y: 119, dir: 'left', turn: 'down', seed: 5 }, { who: 'passer-lee', x: 245, y: 128, dir: 'up', turn: 'left', seed: 3 },
      { who: 'passer-bo', x: 254, y: 156, dir: 'right', turn: 'down', seed: 4 }] });

  // The staff room (Nora)
  // Solid: the bench with the shoes, the plant (she can stand behind it), the sofa, the basket of towels. A waiter at the
  // kettle, a waitress reading the roster, a driver on his break by the sofa.
  room('staff', 'student', { host: portrait('student'), solid: [[0, 96, 48, 125], [0, 166, 34, 180], [272, 88, 320, 128], [284, 143, 318, 171]],
    fronts: [[0, 254, 76, 106, 172]], frontsPic: 'assets/world/march-room-staff-fronts.png',
    people: [{ who: 'waiter', x: 80, y: 128, dir: 'up', turn: 'right', seed: 2 }, { who: 'passer-lily', x: 238, y: 128, dir: 'up', turn: 'left', seed: 6 },
      { who: 'driver', x: 264, y: 141, dir: 'left', turn: 'down', seed: 3 }] });

  // The costume tent on the film set (Mrs Poon; film-set.js draws it from outside)
  // The cloth is tied back and the film's gate stands outside; robes on a rail, helmets and wigs on the shelf, silk rolled up
  // under the cutting table, a dressing mirror with bulbs. Fronts: a trunk of silks, Daniel's armour (number 3). Two extras:
  // one is choosing a robe, one is a soldier already and looks at himself in the mirror.
  room('tent', 'poon', { host: { x: 160, y: 100, pic: 'assets/characters/face-poon.png', size: 46, base: 147 }, roam: [146, 188],
    solid: [[0, 162, 46, 180], [281, 104, 320, 118], [284, 166, 320, 180], [58, 118, 74, 130], [252, 116, 268, 128]],
    fronts: [[0, 240, 106, 114, 173], [564, 208, 76, 146, 174]], frontsPic: 'assets/world/march-room-tent-fronts.png',
    people: [{ who: 'passer-lee', x: 66, y: 129, dir: 'left', turn: 'down', seed: 5 }, { who: 'soldier-2', x: 260, y: 127, dir: 'right', turn: 'down', seed: 3 }] });

  setTimeout(function () { IDS.forEach(function (id) { var R = ROOM[id]; View.img(R.pic); if (R.frontsPic) { View.img(R.frontsPic); } View.img(R.host.pic || 'assets/characters/soft-' + R.host.bust + '.png'); }); }, 0);

  // The keeper with only a pixel portrait: a slow breath, a small bob while walking or talking, like the others.
  function keeper(c, R, q, t) {
    var H = R.host, im = View.img(H.pic); if (!im) { return; }
    var still = View.still(), talk = window.Actors && Actors.isTalking(R.npc), s = H.size,
      bob = still ? 0 : q.moving ? Math.round(Math.abs(Math.sin(t * 8)) * 2) : talk ? Math.round(Math.abs(Math.sin(t * 9))) : ((t % 3.4) < 1.5 ? 1 : 0);
    View.screen(c); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, Math.round(q.x * 2 - s / 2), H.base - s + bob, s, s); c.restore();
  }
  var queue0 = Rooms.queue;
  Rooms.queue = function (c, kind, t, P) {
    var r = queue0.apply(this, arguments), R = ROOM[kind];
    if (R && R.host && R.host.pic) { var q = Rooms.npcAt(kind, t, P); View.queue(q.y, function (cc) { keeper(cc, R, q, t); }); }
    return r;
  };
})();

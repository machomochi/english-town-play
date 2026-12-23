/* EnglishTown: June's big public insides (Shanghai, 1937): the North Station hall, the Sun (ground floor, lift hall, fifth
   floor), the General Post Office, Mr Ding's newsstand and the rickshaw rank. Painted rooms (js/core/rooms.js, "painted
   rooms"): assets/world/june-room-<name>.png, made by tools/draft/june/rooms-a.py; the numbers here and there belong together.
   A painting is 640x360; floor, solid, talk, people, arrow and host x,y are in map units (half of that); front, fronts and
   host.base are in painting pixels.
   host.face: the keeper is one of the town people with a painted face (characters/face-<face>.png, one still picture), so
   this file draws them itself behind the counter, the same size and place as January's keepers.
   Plain script. Loaded only with June's files (levels/later.js). Adds to window.SH and Rooms.ROOM. */
(function () {
  'use strict';
  var SH = window.SH = window.SH || {}, Rooms = window.Rooms, View = window.View;
  if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM;
  // The shared layout: the counter across the middle (its front at y 114), the keeper behind it, the way out at the bottom.
  function hall(name, npc, face, o) {
    var R = { pic: 'assets/world/june-room-' + name + '.png', scale: 1.6, npc: npc, host: { x: 160, y: 100, face: face, size: 42, base: 147 }, roam: [146, 206],
      floor: [8, 114, 312, 179], solid: [], talk: [116, 114, 204, 142], arrow: [160, 38], front: [104, 146, 432, 84, 113], june: 1 };
    for (var k in o) { R[k] = o[k]; }
    return R;
  }
  SH.rooms = SH.rooms || {};
  // North Station: Mr Gu's lost property counter in the great hall. The bench is at the left, the porter's trolley at the right.
  SH.rooms.station = hall('station', 'shgu', 'lau', {
    solid: [[0, 90, 53, 130], [264, 90, 320, 136], [0, 165, 34, 180], [286, 165, 320, 180]],
    fronts: [[0, 250, 84, 110, 176], [556, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-station-fronts.png',
    people: [{ who: 'shman1', x: 84, y: 128, dir: 'up', turn: 'left', seed: 3 }, { who: 'shman3', x: 250, y: 138, dir: 'right', turn: 'down', seed: 6 }] });

  // The Sun, ground floor: Mr Ma's information desk in the middle, glass counters on the left, the moving staircase on the
  // right. She can walk in beside the desk on both sides (floor from y 92).
  SH.rooms.sun = hall('sun', 'shma', 'kwok', {
    floor: [6, 92, 314, 179], solid: [[0, 80, 71, 123], [94, 60, 226, 114], [234, 60, 320, 128], [0, 165, 34, 180], [286, 165, 320, 180]], roam: [128, 192], front: [188, 144, 264, 86, 113],
    fronts: [[0, 250, 84, 110, 176], [556, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-sun-fronts.png',
    people: [{ who: 'shman1', x: 82, y: 140, dir: 'left', turn: 'down', seed: 4 }] });
  // The Sun, the lift hall round the side: Pearl behind the half gate of the open lift.
  SH.rooms.sunlift = hall('sunlift', 'shpearl', 'lily', {
    host: { x: 160, y: 100, face: 'lily', size: 44, base: 164 }, roam: null, front: [258, 158, 124, 65, 111], arrow: [160, 52], talk: [126, 113, 194, 142],
    solid: [[192, 100, 216, 122], [0, 165, 34, 180], [286, 165, 320, 180]],
    fronts: [[0, 250, 84, 110, 176], [556, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-sunlift-fronts.png',
    people: [{ who: 'shman2', x: 84, y: 126, dir: 'up', turn: 'right', seed: 2 }] });

  // The General Post Office: a clerk at the open window of the long counter, a writing desk on the left, the letter box on the right.
  SH.rooms.gpo = hall('gpo', 'shclerk', 'may', {
    solid: [[0, 90, 48, 132], [276, 80, 320, 130], [0, 165, 34, 180], [286, 165, 320, 180]], roam: [152, 170], front: [84, 146, 472, 84, 113],
    fronts: [[0, 250, 84, 110, 176], [556, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-gpo-fronts.png',
    people: [{ who: 'shman3', x: 84, y: 126, dir: 'up', turn: 'right', seed: 5 }, { who: 'shman1', x: 246, y: 128, dir: 'up', turn: 'left', seed: 8 }] });
  // Mr Ding's newsstand: papers on strings, magazines on both sides, the North Station across the road behind him.
  SH.rooms.news = hall('news', 'shding', null, {
    host: { x: 160, y: 100, bust: 'clerk', size: 42, base: 147 },
    solid: [[0, 90, 48, 126], [268, 90, 320, 127], [0, 165, 34, 180]],
    fronts: [[0, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-news-fronts.png',
    people: [{ who: 'shman2', x: 80, y: 128, dir: 'up', turn: 'left', seed: 2 }] });
  // The rickshaw rank on Nanjing Road: Ah Fu at his workbench, the wall map behind him, a rickshaw on the left, the bench on the right.
  SH.rooms.taxi = hall('taxi', 'shahfu', 'jo', {
    host: { x: 160, y: 100, face: 'jo', size: 44, base: 148 },
    floor: [6, 92, 314, 179], solid: [[0, 90, 54, 134], [54, 120, 72, 134], [72, 60, 248, 114], [259, 90, 320, 125], [286, 165, 320, 180]], front: [146, 144, 350, 86, 113],
    fronts: [[556, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-taxi-fronts.png', people: [] });

  // The Sun, fifth floor: the ice rink behind its rail (nobody keeps it: talk is by the rail). The skaters stand on the ice,
  // behind the rail (front). Not a building: a job or a story step opens it with ET.enter('sun5').
  SH.rooms.sun5 = { pic: 'assets/world/june-room-sun5.png', scale: 1.6, june: 1, floor: [6, 118, 314, 179], talk: [100, 118, 220, 140], arrow: [160, 80],
    solid: [[43, 118, 97, 152], [254, 134, 320, 157], [0, 165, 34, 180]], front: [0, 164, 640, 66, 100],
    fronts: [[0, 250, 84, 110, 176]], frontsPic: 'assets/world/june-room-sun5-fronts.png',
    people: [{ who: 'shman2', x: 84, y: 79, dir: 'right', turn: 'down', seed: 2 }, { who: 'shlady1', x: 206, y: 77, dir: 'left', turn: 'down', seed: 5 }, { who: 'shboy2', x: 250, y: 81, dir: 'down', turn: 'left', seed: 7 }] };

  // behind a counter everyone has the face of their talk screen (shanghai-cast.js)
  Object.keys(SH.rooms).forEach(function (id) { var R = SH.rooms[id], f = R.host && SH.cast && SH.cast[R.npc] && SH.cast[R.npc].face; if (f) { R.host.face = f; delete R.host.bust; } ROOM[id] = R; });
  setTimeout(function () { for (var id in SH.rooms) { var R = SH.rooms[id]; View.img(R.pic); if (R.frontsPic) { View.img(R.frontsPic); } if (R.host && R.host.bust) { View.img('assets/characters/soft-' + R.host.bust + '.png'); } if (R.host && R.host.face) { View.img('assets/characters/face-' + R.host.face + '.png'); } } }, 0);

  // The keeper with a painted face: a slow breath, a small bob while walking or talking.
  function keeper(c, R, q, t) {
    var H = R.host, im = View.img('assets/characters/face-' + H.face + '.png'); if (!im) { return; }
    var still = View.still(), talk = window.Actors && Actors.isTalking(R.npc), s = H.size,
      bob = still ? 0 : q.moving ? Math.round(Math.abs(Math.sin(t * 8)) * 2) : talk ? Math.round(Math.abs(Math.sin(t * 9))) : ((t % 3.4) < 1.5 ? 1 : 0);
    View.screen(c); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im, 0, 0, 256, 256, Math.round(q.x * 2 - s / 2), H.base - s + bob, s, s); c.restore();
  }
  if (!SH.keeper) {
    SH.keeper = keeper; var queue0 = Rooms.queue;
    Rooms.queue = function (c, kind, t, P) {
      var r = queue0.apply(this, arguments), R = ROOM[kind];
      if (R && R.pic && R.host && R.host.face && !R.host.bust) { var q = Rooms.npcAt(kind, t, P); View.queue(q.y, function (cc) { keeper(cc, R, q, t); }); }
      return r;
    };
  }
})();

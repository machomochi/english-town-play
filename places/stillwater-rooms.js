/* EnglishTown: August's insides (Stillwater; plans/08-august/look.md). Mr Song's clock shop, the ticket hall, the room under the
   dial, the classroom, the telephone exchange, the boat shed, the tea house and her room over it. Each room is one painting,
   640x360, assets/world/sw-room-<name>.png, with sw-room-<name>-fronts.png for what stands in front of people, both made by
   tools/draft/stillwater/rooms.py; the numbers here and there belong together. The shape is the one js/core/rooms.js reads:
   floor, solid, talk, people and arrow are map units (painting pixels / 2); fronts are painting pixels, then the map y they sort at.
   Painted in plain daylight. The town's three lights are laid over them here: gold until the clock strikes, then night with warm
   lamps, then the first morning. Clock hands, wheels, chalk, calendars and lamps are drawn by code, from the day.
   The ids answer with August's room only while August is played, so January's home is never touched.
   Plain script. Loaded only with August's files (levels/later.js), after stillwater-art.js. */
(function () {
  'use strict';
  var SW = window.SW = window.SW || {}, Rooms = window.Rooms, View = window.View, Light = window.Light, Places = window.Places;
  if (!Rooms || !Rooms.ROOM || !View) { return; }
  var ROOM = Rooms.ROOM, MINE = SW.rooms = SW.rooms || {};
  function live() { return !!(SW.live && SW.live()); }
  function st() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +st().day || 1; }
  function late() { var p = st().phase; return p === 'nap' || p === 'asleep'; }
  function light() { return Places && Places.stillwaterLight ? Places.stillwaterLight() : 'gold'; }
  function runs() { return light() !== 'gold'; }                 // the tower clock has struck eight: time goes on
  function secs() { return View.still && View.still() ? 0 : performance.now() / 1000; }
  // something she does on day d is there from that evening on
  function since(d) { return day() > d || (day() === d && late()); }
  function pic(n) { return 'assets/world/sw-room-' + n + '.png'; }
  function box(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function who(id, x, y, dir, turn, seed) { return { who: SW.sheet ? SW.sheet(id) : 'sw-' + id, x: x, y: y, dir: dir, turn: turn, seed: seed }; }
  function add(id, R) {
    R.pic = pic(id); R.frontsPic = pic(id + '-fronts'); R.scale = R.scale || 1.6; R.august = id; MINE[id] = R;
    var was = Object.getOwnPropertyDescriptor(ROOM, id), own = was && was.value;
    Object.defineProperty(ROOM, id, { configurable: true, enumerable: true, get: function () { return live() ? R : was && was.get ? was.get.call(ROOM) : own; }, set: function (v) { if (was && was.set) { was.set.call(ROOM, v); } else { own = v; } } });
    setTimeout(function () { if (live()) { View.img(R.pic); View.img(R.frontsPic); } }, 0);
  }

  /* ---------- small pixel letters, for chalk and paper ---------- */
  var FONT = {};
  'A:010101111101101,B:110101110101110,C:011100100100011,D:110101101101110,E:111100110100111,F:111100110100100,G:011100101101011,H:101101111101101,I:111010010010111,J:001001001101010,K:101101110101101,L:100100100100111,M:101111111101101,N:110101101101101,O:010101101101010,P:110101110100100,Q:010101101110011,R:110101110101101,S:011100010001110,T:111010010010010,U:101101101101111,V:101101101101010,W:101101111111101,X:101101010101101,Y:101101010010010,Z:111001010100111,0:010101101101010,1:010110010010111,2:110001010100111,3:110001010001110,4:101101111001001,5:111100110001110,6:011100110101010,7:111001010010010,8:010101010101010,9:010101011001110,.:000000000000010,-:000000111000000'
    .split(',').forEach(function (s) { var g = s.slice(2), r = [], i; for (i = 0; i < 15; i += 3) { r.push(g.slice(i, i + 3)); } FONT[s[0]] = r; });
  function word(c, s, x, y, k, col, mid) {
    var X = mid ? Math.round(x - (s.length * 4 - 1) * k / 2) : x; c.fillStyle = col;
    s.split('').forEach(function (ch) { var g = FONT[ch]; if (g) { g.forEach(function (row, j) { for (var i = 0; i < 3; i++) { if (row[i] === '1') { c.fillRect(X + i * k, y + j * k, k, k); } } }); } X += 4 * k; });
  }

  /* ---------- the clocks ----------
     Every face [x, y, the length of its hands, 1 = one of the six that run (2 = with pale hands)], from the painting. */
  var FACES = {
    clocks: /*faces:clocks*/[[133,32,4,0],[157,41,5,0],[127,93,5,0],[149,86,4,0],[175,81,3,0],[197,93,5,0],[240,44,16,1],[302,43,13,2],[364,44,16,1],[240,110,16,2],[302,112,16,1],[364,120,16,1],[212,33,4,0],[271,27,4,0],[333,27,4,0],[398,67,4,0],[420,85,4,0],[10,83,4,0],[104,29,4,0],[440,47,4,0],[576,57,4,0],[512,53,4,0],[271,78,6,0],[333,80,5,0],[399,100,8,0],[212,74,4,0],[426,112,4,0],[271,116,4,0],[333,119,4,0],[10,112,5,0],[402,126,3,0],[440,88,5,0],[478,84,11,0],[541,74,11,0],[604,84,11,0],[158,154,2,0],[24,257,5,0],[52,268,5,0],[76,262,3,0]]/*end*/,
    station: /*faces:station*/[[432,62,9,0]]/*end*/,
    phone: /*faces:phone*/[[150,60,9,0]]/*end*/,
    classroom: /*faces:classroom*/[]/*end*/,
    teahouse: /*faces:teahouse*/[]/*end*/
  };
  function hand(c, x, y, a, len, w, col) {
    var i, n = Math.max(1, Math.round(len)), s = Math.sin(a), k = -Math.cos(a), o = w > 1 ? 1 : 0; c.fillStyle = col;
    for (i = 0; i <= n; i++) { c.fillRect(Math.round(x + s * i) - o, Math.round(y + k * i) - o, w, w); }
  }
  // m: minutes since twelve
  function hands(c, x, y, r, m, pale) {
    var col = pale ? '#f4dca0' : '#231a2e', big = r > 11 ? 2 : 1;
    hand(c, x, y, m / 720 * 2 * Math.PI, r * 0.5, big, col); hand(c, x, y, m / 60 * 2 * Math.PI, r * 0.8, r > 14 ? 2 : 1, col);
    if (r > 8) { box(c, x - 1, y - 1, 2, 2, '#c99130'); }
  }
  // the six on Mr Song's wall run, and none of them agrees with another; when the tower strikes, all of them do
  var SIX = [47, 215, 333, 392, 550, 621], NOW = { night: 487, morning: 565 };
  function drawClocks(c, id) {
    var L = light(), t = secs(), n = 0;
    (FACES[id] || []).forEach(function (f) {
      var m = L !== 'gold' ? NOW[L] + Math.floor(t / 60) : f[3] ? SIX[n % 6] + Math.floor(t * (1 + n % 3 * 0.5) / 4) : 420; if (f[3]) { n++; }
      hands(c, f[0], f[1], f[2], m, f[3] === 2);
    });
  }

  /* ---------- Mr Song's shop ---------- */
  add('clocks', {
    npc: 'sw-song', floor: [6, 78, 314, 179], talk: [46, 110, 124, 136], arrow: [90, 36],
    solid: [[0, 60, 122, 109], [226, 60, 320, 102], [246, 140, 311, 162], [0, 140, 50, 176], [282, 160, 320, 177]],
    fronts: [[0, 114, 246, 112, 108], [488, 182, 74, 144, 161], [562, 182, 64, 82, 161], [562, 264, 78, 90, 175], [0, 236, 100, 118, 174]],
    people: [who('song', 88, 91, 'down', 'left', 3)],
    glass: [[24, 34, 72, 62]], beam: [30, 98, 66, 150, 150], lamps: [[204, 96, 120], [420, 60, 150], [560, 120, 120], [330, 250, 150]],
    draw: function (c) { drawClocks(c, 'clocks'); }
  });

  /* ---------- the ticket hall ----------
     The board is blank until she chalks the days on it (day 4). On day 13 the morning trains go up. On the first morning a line
     appears that Mr Tan did not write. */
  function board(c) {
    var d = day(), pale = '#f3ecd6', dim = '#cfd6be', x = 176;
    if (light() === 'morning') { word(c, 'PLATFORM 2', 284, 26, 3, '#fae488', true); word(c, 'YESTERDAY', 284, 48, 4, pale, true); word(c, '3.15', 284, 71, 1, dim, true); return; }
    if (since(13)) {
      word(c, 'MORNING TRAINS', 284, 26, 2, '#fae488', true);
      [['6.30', 'THE CITY'], ['7.45', 'THE SEA'], ['9.15', 'THE HILLS']].forEach(function (r, i) { word(c, r[0], x + 8, 42 + i * 13, 2, pale); word(c, r[1], x + 78, 42 + i * 13, 2, dim); word(c, String(i % 2 + 1), 384, 42 + i * 13, 2, pale); }); return;
    }
    if (since(4)) { word(c, 'TODAY IS', 284, 26, 2, '#fae488', true); ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].forEach(function (w, i) { var X = x + 4 + i * 31; word(c, w, X, 48, 2, i === (d - 4) % 7 ? '#fae488' : pale); if (i < (d - 4) % 7) { box(c, X - 1, 52, 24, 1, dim); } if (i === (d - 4) % 7) { box(c, X, 61, 22, 2, '#fae488'); } }); }
  }
  add('station', {
    npc: 'sw-tan', floor: [6, 70, 314, 179], talk: [232, 109, 304, 134], arrow: [268, 32],
    solid: [[222, 60, 320, 108], [84, 66, 200, 84], [198, 70, 216, 88], [0, 60, 6, 74], [66, 60, 74, 74], [0, 156, 62, 177], [270, 162, 320, 177]],
    fronts: [[436, 8, 204, 208, 107], [0, 236, 124, 118, 174], [540, 234, 96, 120, 174]],
    people: [who('tan', 271, 90, 'down', 'left', 4), who('picker', 122, 98, 'down', 'left', 6)],
    glass: [[22, 34, 104, 54]], beam: [30, 124, 90, 130, 130], lamps: [[542, 96, 110], [284, 60, 140], [74, 200, 110], [330, 260, 150]],
    draw: function (c) { board(c); drawClocks(c, 'station'); }
  });

  /* ---------- her room over the tea house ----------
     Nobody there but her. The bed stands where January's does, with one pillow. Her father's photo, without a frame, is on the
     stool. The wall has one chalk line for each day; the lamp stands in the window from the evening of day 25. */
  function chalk(c) {
    var n = Math.min(31, day()), i, x, y, r;
    for (i = 0; i < n; i++) {
      r = Math.floor(i / 10); x = 350 + (i % 10) * 12 + (i % 10 > 4 ? 6 : 0); y = 53 + r * 17 + (i * 7 % 3);
      box(c, x + 1, y + 1, 2, 14, 'rgba(120,92,70,.35)'); box(c, x, y, 2, 14 - (i * 5 % 3), '#7d5a44'); box(c, x, y + (i * 3 % 9), 1, 3, '#a98a6c');
    }
  }
  function windowLamp(c) {
    if (!since(25)) { return; } var x = 254, y = 92, on = light() !== 'morning';
    box(c, x - 8, y - 4, 17, 5, '#24140e'); box(c, x - 7, y - 3, 15, 3, '#c99130'); box(c, x - 6, y - 21, 13, 18, '#24140e'); box(c, x - 5, y - 20, 11, 16, on ? '#fae488' : '#cfd6d0'); box(c, x - 2, y - 15, 5, 9, on ? '#fff6d2' : '#e6ece6'); box(c, x - 5, y - 20, 1, 16, '#7c4714'); box(c, x + 5, y - 20, 1, 16, '#7c4714');
    box(c, x - 7, y - 25, 15, 5, '#24140e'); box(c, x - 6, y - 24, 13, 3, '#d0962f'); box(c, x - 6, y - 24, 5, 1, '#fbdf80'); box(c, x - 3, y - 30, 7, 5, '#24140e'); box(c, x - 1, y - 28, 3, 3, '#d0962f');
  }
  function photo(c) {
    var im = View.img('assets/world/home-photo.png'), h; box(c, 133, 139, 22, 2, 'rgba(42,26,18,.4)'); if (!im) { return; }
    h = Math.round(20 * im.naturalHeight / im.naturalWidth); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 134, 140 - h, 20, h); c.restore();
  }
  function socks(c) {
    if (day() < 30) { return; }
    [[397, '#9a2a26', '#d9653e'], [410, '#465850', '#8ea493']].forEach(function (s) { var x = s[0]; box(c, x - 1, 137, 9, 18, '#2a191c'); box(c, x - 4, 150, 12, 8, '#2a191c'); box(c, x, 138, 7, 16, s[1]); box(c, x - 3, 151, 10, 6, s[1]); box(c, x, 140, 7, 2, s[2]); box(c, x, 145, 7, 2, s[2]); box(c, x - 3, 152, 3, 4, s[2]); });
  }
  add('home', {
    scale: 1.75, _photo: 1, _cal: 1, floor: [6, 64, 314, 179],
    solid: [[8, 40, 58, 128], [60, 60, 86, 87], [184, 50, 228, 82], [196, 78, 216, 92], [248, 50, 294, 84], [0, 160, 44, 176], [260, 156, 320, 180]],
    fronts: [[4, 286, 92, 68, 173], [154, 330, 44, 24, 173], [516, 270, 124, 90, 172]],
    pillows: [[65, 113]], blanket: [20, 134, 90, 118], marks: { bed: [32, 84] }, things: [{ p: 'lamp', x: 7.6, y: 2.96, w: 0.6, h: 0.6 }],
    uses: [{ use: 'bed', x: 34, y: 138, r: 26 }, { use: 'bed', x: 66, y: 116, r: 15 }, { use: 'photo', x: 78, y: 92, r: 12 }, { use: 'wardrobe', x: 300, y: 90, r: 13 }, { use: 'makeup-desk', x: 270, y: 92, r: 13 }, { use: 'shoe-rack', x: 88, y: 164, r: 13 }],
    glass: [[190, 22, 128, 62]], beam: [204, 98, 110, 160, 120], lamps: [[254, 74, 170], [150, 120, 120]],
    draw: function (c) { chalk(c); windowLamp(c); photo(c); socks(c); }
  });

  /* ---------- the room under the dial ----------
     The brass wheels are the ones of Wind the Clock (sw-windclock-wheels.png, 24 steps each). They stand until the tower
     clock has struck eight; then they turn. The hands are seen from behind, through the glass. */
  var WHEELS = [[104, 124, 0.03, 8, 316, 132], [197, 101, -0.05, 6, 0, 84], [207, 163, 0.067, 6, 84, 64], [168, 164, -0.12, 5, 276, 40]];   // x, y, turns a second, spokes, row in the sheet, cell
  function works(c) {
    var im = View.img('assets/world/sw-windclock-wheels.png'), t = runs() ? secs() : 0, m = light() === 'gold' ? 420 : NOW[light()] + Math.floor(t / 60);
    if (im) { WHEELS.forEach(function (w) { var f = Math.floor((((t * w[2] * w[3]) % 1) + 1) % 1 * 24), s = w[5]; c.fillStyle = 'rgba(20,10,8,.35)'; c.beginPath(); c.arc(w[0] + 4, w[1] + 5, s / 2 - 5, 0, 7); c.fill(); c.drawImage(im, f * s, w[4], s, s, Math.round(w[0] - s / 2), Math.round(w[1] - s / 2), s, s); }); }
    c.save(); c.translate(640, 0); c.scale(-1, 1); c.globalAlpha = 0.82; hand(c, 320, 78, m / 720 * 2 * Math.PI, 32, 5, '#2b2c33'); hand(c, 320, 78, m / 60 * 2 * Math.PI, 52, 3, '#2b2c33'); c.restore();
    box(c, 315, 73, 10, 10, '#4a240c'); box(c, 316, 74, 8, 8, '#d0962f'); box(c, 317, 75, 3, 3, '#fbdf80');
  }
  add('tower', {
    npc: 'sw-song', floor: [6, 72, 314, 179], talk: [178, 98, 232, 122], arrow: [202, 38],
    solid: [[8, 60, 126, 105], [148, 70, 172, 92], [229, 60, 286, 98], [290, 60, 320, 104], [0, 142, 57, 176], [266, 142, 320, 177]],
    fronts: [[0, 254, 116, 100, 174], [536, 268, 104, 86, 175]],
    people: [who('song', 203, 91, 'down', 'left', 3)],
    lamps: [[320, 78, 190], [474, 131, 130], [120, 120, 130], [330, 250, 130]], shine: [[320, 78, 84], [474, 130, 26]], beam: [272, 110, 100, 150, 30],
    draw: works
  });

  /* ---------- the classroom ----------
     On the blackboard: the only greeting this town has, then the months she teaches on day 5, then a new greeting on day 30.
     From day 9 the children's paper calendars are on the wall, one for each month. */
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], PAPER = ['#fbf3dc', '#f6e3c8', '#eef0dc', '#fbeadf'], INK = ['#9a2a26', '#465850', '#7d5a44', '#3d6470'];
  function school(c) {
    if (light() === 'morning') { word(c, 'GOOD', 286, 32, 5, '#f3ecd6', true); word(c, 'MORNING', 286, 62, 4, '#fae488', true); }
    else if (since(5)) { MONTHS.forEach(function (m, i) { word(c, m, 200 + (i % 4) * 46, 32 + Math.floor(i / 4) * 19, 2, m === 'AUG' ? '#fae488' : '#f3ecd6'); }); }
    else { word(c, 'GOOD', 286, 32, 5, '#f3ecd6', true); word(c, 'EVENING', 286, 62, 4, '#f3ecd6', true); }
    if (!since(9)) { return; }
    MONTHS.forEach(function (m, i) {
      var x = 436 + (i % 6) * 25 + (i * 5 % 3), y = (i < 6 ? 18 : 53) + (i * 7 % 3), k, d = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i];
      box(c, x + 2, y + 2, 21, 29, 'rgba(90,66,48,.4)'); box(c, x - 1, y - 1, 22, 30, '#6b4c38'); box(c, x, y, 20, 28, PAPER[i % 4]); box(c, x, y, 20, 8, INK[i % 4]); word(c, m, x + 10, y + 2, 1, '#fffaf0', true);
      for (k = 0; k < d; k++) { box(c, x + 3 + (k % 7) * 2 + (k % 7 > 3 ? 1 : 0), y + 11 + Math.floor(k / 7) * 3, 1, 2, m === 'AUG' && k < day() ? '#b9322a' : '#8a735c'); }
      box(c, x + 9, y - 2, 3, 3, '#c99130');
    });
  }
  add('classroom', {
    npc: 'sw-ho', floor: [6, 68, 314, 179], talk: [88, 94, 146, 118], arrow: [112, 36],
    solid: [[129, 60, 188, 91], [198, 60, 291, 88], [2, 60, 68, 88], [13, 105, 54, 133], [63, 105, 104, 133], [213, 105, 254, 133], [263, 105, 304, 133], [13, 139, 54, 168], [63, 139, 104, 168], [213, 139, 254, 168], [263, 139, 304, 168]],
    fronts: [[24, 200, 190, 74, 124], [424, 200, 190, 74, 124], [24, 268, 190, 74, 160], [424, 268, 190, 74, 160]],
    people: [who('missho', 112, 88, 'down', 'right', 2), who('kidboy', 84, 137, 'up', 'right', 5), who('kidgirl', 233, 137, 'up', 'left', 8)],
    glass: [[22, 26, 52, 56], [98, 26, 52, 56]], beam: [30, 92, 116, 150, 130], lamps: [[300, 120, 150], [110, 220, 130], [520, 220, 140], [500, 90, 100]],
    draw: school
  });

  /* ---------- the telephone exchange ----------
     A small lamp over every socket. Four calls stay on; one lamp blinks: somebody is waiting. */
  var CALLS = [[0, 1, 2], [0, 3, 6], [1, 0, 1], [2, 3, 5]];
  function lampAt(c, k, j, i, on) { var x = 189 + k * 97 + i * 10, y = 35 + j * 16; box(c, x - 1, y - 1, 5, 4, on ? '#c0502c' : '#4a240c'); box(c, x, y, 3, 2, on ? '#fff0b0' : '#7c4714'); }
  function exchange(c) {
    var t = secs(), who2 = Math.floor(t / 11) % 3; CALLS.forEach(function (q) { lampAt(c, q[0], q[1], q[2], true); });
    lampAt(c, 1, 2, 4, t % 1.2 < 0.7); if (t % 11 > 5) { lampAt(c, who2, 4, 3 + who2, t % 0.8 < 0.45); }
    drawClocks(c, 'phone'); steam(c, 456, 126, 18);
  }
  add('phone', {
    npc: 'sw-dot', floor: [6, 68, 314, 179], talk: [122, 110, 186, 134], arrow: [150, 46],
    solid: [[80, 60, 244, 92], [0, 60, 72, 113], [250, 60, 308, 103], [109, 98, 127, 114], [0, 148, 42, 176], [290, 148, 316, 176]],
    fronts: [[0, 114, 142, 110, 111], [0, 276, 90, 78, 174], [580, 248, 48, 106, 175]],
    people: [who('dot', 152, 103, 'up', 'down', 3), who('picker', 84, 124, 'left', 'down', 6)],
    lamps: [[320, 90, 190], [80, 120, 130], [558, 110, 110], [330, 260, 140]], shine: [[230, 52, 14], [270, 84, 14], [297, 36, 14], [434, 84, 14]], beam: null,
    draw: exchange
  });

  /* ---------- the dock ----------
     Not indoors: the shelter on the jetty, as it stands in town, with the lake behind it. The lake lies like glass until day 30. */
  function lake(c) {
    if (light() === 'gold') { return; } var t = secs(), i, x, y;
    if (light() === 'night') { for (i = 0; i < 40; i++) { x = 184 + (i * 137 % 344); y = 78 + (i * 53 % 50); box(c, x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2, '#fae488'); } return; }
    for (i = 0; i < 26; i++) { x = 184 + ((i * 97 + t * (3 + i % 3)) % 330); y = 82 + (i * 31 % 46); box(c, Math.round(x), y, 10 + i % 4 * 4, 1, i % 2 ? 'rgba(255,250,236,.7)' : 'rgba(110,134,128,.45)'); }
  }
  add('dock', {
    npc: 'sw-iris', floor: [6, 76, 314, 179], talk: [72, 108, 128, 132], arrow: [102, 48],
    solid: [[4, 60, 82, 97], [195, 112, 314, 141], [0, 60, 96, 78], [264, 60, 320, 80], [0, 158, 56, 176], [272, 158, 320, 177]],
    fronts: [[380, 146, 260, 138, 140], [0, 288, 112, 66, 174], [548, 312, 92, 42, 175]],
    people: [who('iris', 103, 104, 'down', 'right', 4), who('paul', 184, 130, 'right', 'down', 7)],
    glass: [], beam: [200, 138, 90, 160, 90], lamps: [[250, 60, 170], [586, 70, 130], [100, 150, 130], [440, 240, 140]],
    draw: lake
  });

  /* ---------- the Evening Tea House ----------
     Master Lin behind his counter, Auntie Fan by the table where one more cup is always poured. Its steam stands quite straight. */
  function steam(c, x, y, h) {
    var i, t = secs(), w = light() === 'morning'; for (i = 0; i < h; i += 2) { box(c, x + (w ? Math.round(Math.sin(i * 0.4 - t * 3) * 2) : 0), y - i, 2, 2, 'rgba(255,252,240,' + (0.62 - i / h * 0.5).toFixed(2) + ')'); }
  }
  add('teahouse', {
    npc: 'sw-lin', floor: [6, 68, 314, 179], talk: [28, 112, 108, 138], arrow: [60, 38],
    solid: [[0, 60, 115, 113], [220, 60, 320, 102], [113, 124, 160, 139], [209, 126, 257, 141], [0, 152, 30, 176], [266, 152, 320, 177]],
    fronts: [[0, 124, 232, 102, 112], [200, 236, 142, 74, 139], [388, 236, 154, 78, 141], [0, 266, 62, 88, 174], [534, 290, 106, 64, 175]],
    people: [who('lin', 62, 93, 'down', 'right', 5), who('fan', 274, 134, 'left', 'down', 3)],
    glass: [[244, 22, 170, 78]], beam: [250, 108, 130, 150, 100], lamps: [[110, 90, 160], [330, 70, 150], [466, 250, 150], [270, 260, 130]],
    draw: function (c) { steam(c, 52, 130, 26); }, over: function (c) { steam(c, 492, 244, 30); steam(c, 71, 146, 14); }
  });

  // over: small things that belong on top of what stands in front (steam from a cup)
  var queue0 = Rooms.queue;
  Rooms.queue = function (c, kind) {
    var r = queue0.apply(this, arguments), R = live() ? MINE[kind] : null;
    if (R && R.over) { View.queue(R.overY || 141.5, function (k) { View.screen(k); R.over(k); }); }
    return r;
  };

  /* ---------- the light ----------
     A room takes the town's light: the tint is multiplied over the picture and everybody in it; what gives light itself (the
     window glass, lamps) is added after it. glass: [x, y, w, h] and lamps: [x, y, size] in painting pixels. */
  var TINT = { gold: [255, 222, 166], night: [92, 100, 166], morning: [255, 232, 226], dim: [176, 146, 132] }, dark = {};
  function nightMap(id, R) {
    if (dark[id]) { return dark[id]; } var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = 640; v.height = 360;
    c.fillStyle = 'rgb(' + TINT.night + ')'; c.fillRect(0, 0, 640, 360); c.globalCompositeOperation = 'lighter';
    (R.lamps || []).forEach(function (l) { var g = c.createRadialGradient(l[0], l[1], 4, l[0], l[1], l[2]); g.addColorStop(0, 'rgba(255,190,104,.62)'); g.addColorStop(0.45, 'rgba(255,170,84,.3)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 640, 360); });
    return (dark[id] = v);
  }
  function glass(c, R, L) {
    if (L === 'morning') { return; } c.save();
    if (L === 'gold') { c.globalCompositeOperation = 'lighter'; (R.glass || []).forEach(function (g) { box(c, g[0], g[1], g[2], g[3], 'rgba(255,176,84,.2)'); }); }
    else { c.globalCompositeOperation = 'multiply'; (R.glass || []).forEach(function (g) { box(c, g[0], g[1], g[2], g[3], 'rgb(120,120,170)'); }); }
    c.restore();
  }
  function beam(c, R, L) {
    var b = R.beam, t = secs(), i, u, v, y; if (!b || L === 'night') { return; }
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = L === 'gold' ? 'rgba(255,190,92,.11)' : 'rgba(255,226,214,.1)'; c.beginPath();
    c.moveTo(b[0], b[1]); c.lineTo(b[0] + b[2], b[1]); c.lineTo(b[0] + b[2] + b[4], b[1] + b[3]); c.lineTo(b[0] + b[4], b[1] + b[3]); c.closePath(); c.fill();
    for (i = 0; i < 16; i++) {                                   // its dust hangs still; on day 30 it falls
      u = (i * 0.618) % 1; v = (i * 0.377 + 0.05 + (L === 'morning' ? t * 0.02 * (1 + i % 3 * 0.4) : 0)) % 1; y = b[1] + v * b[3];
      box(c, Math.round(b[0] + b[4] * v + u * b[2]), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2, 'rgba(255,238,190,' + (0.6 - v * 0.3).toFixed(2) + ')');
    }
    c.restore();
  }
  if (Light && Light.apply) {
    var apply0 = Light.apply;
    Light.apply = function (c, sc) {
      var R = sc !== 'out' && live() ? MINE[sc] : null; if (!R) { return apply0.apply(this, arguments); }
      var L = light(), asleep = sc === 'home' && L === 'gold' && (st().phase === 'asleep' || (window.Alive || {}).night), g;
      View.screen(c); c.save(); c.globalCompositeOperation = 'multiply';
      if (L === 'night') { c.drawImage(nightMap(sc, R), 0, 0); }
      else if (L === 'morning') { g = c.createLinearGradient(0, 0, 640, 0); g.addColorStop(0, 'rgb(226,220,236)'); g.addColorStop(1, 'rgb(' + TINT.morning + ')'); c.fillStyle = g; c.fillRect(0, 0, 640, 360); }
      else { c.fillStyle = 'rgb(' + (asleep ? TINT.dim : TINT.gold) + ')'; c.fillRect(0, 0, 640, 360); }
      c.restore(); glass(c, R, L); if (!asleep) { beam(c, R, L); }
      if (L !== 'morning') { (R.shine || []).concat(sc === 'home' && since(25) ? [[254, 80, 46]] : []).forEach(function (l) { c.save(); c.globalCompositeOperation = 'lighter'; var q = c.createRadialGradient(l[0], l[1], 1, l[0], l[1], l[2]); q.addColorStop(0, 'rgba(255,214,130,.55)'); q.addColorStop(1, 'rgba(255,190,96,0)'); c.fillStyle = q; c.fillRect(l[0] - l[2], l[1] - l[2], l[2] * 2, l[2] * 2); c.restore(); }); }
      View.world(c);
    };
  }
  // January's Decorate spot (its bed cover and rug) has nothing to change in this room
  if (window.Alive && Alive.target && !Alive._sw) {
    var target = Alive.target; Alive._sw = 1;
    Alive.target = function (scene) { return scene === 'home' && live() ? null : target.apply(this, arguments); };
  }
})();

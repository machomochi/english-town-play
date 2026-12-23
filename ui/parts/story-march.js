/* The pictures of March's two story screens (plans/03-march/story.md, section 8), code-drawn, 320 x 180, whole pixels.
     '3'      the opening, "One phone call": Central Square in the morning, the Grand Hotel, eleven film trucks driving on
              while she ties her apron on the terrace.
     '3-end'  the ending, "The first showing": night, lanterns, the army small on the big screen, and in row twelve two
              heads leaning together under one coat.
   They join the other months' pictures through window.STORY_SCENES (read by scene() in ui/parts/story.js).
   The parts that matter stay between y 17 and y 98: a phone crops 16 off the top, and the words cover everything from about y 98 down.
   Plain script, no network; ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function bands(c, list) { var y = 0; list.forEach(function (b) { R(c, b[0], 0, y, 320, b[1]); y += b[1]; }); }
  function disc(c, cx, cy, r, col) { for (var dy = -r; dy <= r; dy++) { var dx = Math.round(Math.sqrt(r * r - dy * dy)); R(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  var INK = '#2a1a12';

  // the game's own people, from their walking sheets (48 x 64 a frame; row 3 is the view from behind)
  var SHEET = {};
  function sheet(id) { if (!SHEET[id]) { try { SHEET[id] = new Image(); SHEET[id].src = 'assets/characters/char-' + id + '-walk.png'; } catch (e) { return null; } } var im = SHEET[id]; return im && im.complete && im.naturalWidth ? im : null; }
  sheet('her'); sheet('him');

  /* ---------- small letters for the hotel's sign (3 x 5) ---------- */
  var ABC = { G: ['111', '100', '101', '101', '111'], R: ['110', '101', '110', '101', '101'], A: ['010', '101', '111', '101', '101'], N: ['110', '101', '101', '101', '101'],
    D: ['110', '101', '101', '101', '110'], H: ['101', '101', '111', '101', '101'], O: ['111', '101', '101', '101', '111'], T: ['111', '010', '010', '010', '010'],
    E: ['111', '100', '110', '100', '111'], L: ['100', '100', '100', '100', '111'] };
  function letters(c, s, x, y, col) { s.split('').forEach(function (ch) { var g = ABC[ch]; if (g) { g.forEach(function (row, j) { for (var i = 0; i < 3; i++) { if (row[i] === '1') { R(c, col, x + i, y + j, 1, 1); } } }); } x += 4; }); }

  /* ---------- the Grand Hotel: P is its day or night colours ---------- */
  var DAY = { wall: '#f1e2c4', shade: '#dcc8a2', line: '#c4ab82', roof: '#4f7f74', roof2: '#6b9a8c', roof3: '#3a6259', pane: '#7fb0c8', pane2: '#b5d6e2', frame: '#fffaf0', sign: '#7a2b2a', gold: '#f2c84e' };
  var NIGHT = { wall: '#4a4560', shade: '#3e3953', line: '#353048', roof: '#262a44', roof2: '#30365a', roof3: '#1e2138', pane: '#2a2840', pane2: '#ffd678', frame: '#5c5674', sign: '#3a1c30', gold: '#ffd678' };
  function windowAt(c, x, y, P, lit) {
    R(c, P.line, x - 1, y - 1, 9, 12); R(c, P.frame, x, y, 7, 10); R(c, lit ? P.pane2 : P.pane, x + 1, y + 1, 5, 8);
    if (P === DAY) { R(c, P.pane2, x + 1, y + 1, 2, 3); }
    R(c, P.frame, x + 3, y + 1, 1, 8); R(c, P.frame, x + 1, y + 4, 5, 1); R(c, P.shade, x - 1, y + 10, 9, 2);
  }
  function hotel(c, x, w, top, base, P) {
    // the roof, with a tower in the middle and small round windows
    R(c, P.roof3, x - 3, top + 13, w + 6, 2); R(c, P.roof, x, top + 3, w, 10); R(c, P.roof2, x, top + 3, w, 2);
    for (var i = 0; i < w; i += 6) { R(c, P.roof3, x + i, top + 6 + (i % 4), 3, 1); }
    for (var d = 14; d < w - 10; d += 28) { disc(c, x + d + 3, top + 8, 3, P.frame); disc(c, x + d + 3, top + 8, 2, P.pane); }
    R(c, P.wall, x, top + 15, w, base - top - 15); R(c, P.shade, x, top + 15, w, 2); R(c, P.shade, x + w - 4, top + 15, 4, base - top - 15);
    R(c, P.line, x, top + 15 + 32, w, 1); R(c, P.frame, x, top + 14, w, 1);
    for (var r = 0; r < 2; r++) { for (var k = 0, wx = x + 8; wx < x + w - 10; wx += 15, k++) { windowAt(c, wx, top + 19 + r * 15, P, (k * 5 + r * 3) % 4 === 0); } }
  }

  /* ---------- the opening ---------- */
  function morning(c, t) {
    bands(c, [['#8fc4e4', 12], ['#a4d0e8', 11], ['#bcdcea', 11], ['#d8e6e2', 10], ['#f3e4c8', 10], ['#f8d9b0', 126]]);
    c.save(); c.translate(0, -20);   // the drawing's own heights are 20 lower (the ground at 86)
    // sun coming up behind the city, soft clouds
    disc(c, 268, 60, 15, '#fbe6bf'); disc(c, 268, 60, 10, '#fff1cf'); disc(c, 268, 60, 7, '#fffbe8');
    [[196, 40, 26], [214, 36, 20], [292, 28, 24], [280, 32, 34]].forEach(function (q) { R(c, '#eef6f6', q[0], q[1], q[2], 4); R(c, '#ffffff', q[0] + 3, q[1] - 2, q[2] - 8, 3); });
    // the far city, then the bank, the town hall with its clock and the garden's trees
    [[178, 16, 34], [196, 12, 26], [210, 18, 40], [230, 12, 24], [244, 15, 33], [261, 20, 22], [283, 14, 38], [299, 22, 29]].forEach(function (b, i) {
      R(c, i % 2 ? '#a9c0cc' : '#b8ccd4', b[0], 86 - b[2], b[1], b[2]);
      for (var y = 86 - b[2] + 3; y < 80; y += 4) { for (var x = b[0] + 2; x < b[0] + b[1] - 2; x += 4) { R(c, (x + y) % 3 ? '#c9dade' : '#f6e8c4', x, y, 2, 2); } }
    });
    townhall(c, 226, 86);
    [[186, 80, 9], [201, 82, 7], [292, 80, 9], [309, 79, 11], [277, 83, 6]].forEach(function (b) { tree(c, b[0], b[1], b[2]); });
    hotel(c, -8, 182, 20, 86, DAY);
    R(c, DAY.sign, 90, 52, 50, 9); R(c, DAY.gold, 90, 52, 50, 1); R(c, DAY.gold, 90, 60, 50, 1); letters(c, 'GRAND', 94, 54, DAY.gold); letters(c, 'HOTEL', 118, 54, DAY.gold);
    arcade(c, 86);
    square(c, t);
    fountain(c, 206, 90, t);
    trucks(c, t);
    terrace(c);
    apron(c, 50, 121, t);
    c.restore();
  }
  function tree(c, x, y, r) { R(c, '#5a3a20', x - 1, y, 3, 8); disc(c, x, y - 2, r, '#3f6f45'); disc(c, x - 1, y - 4, r - 2, '#5b9254'); disc(c, x - 2, y - 6, Math.max(1, r - 5), '#84b768'); }
  function townhall(c, x, base) {
    R(c, '#c9c2b4', x, base - 24, 44, 24); R(c, '#e6dfd0', x, base - 24, 44, 3); R(c, '#e6dfd0', x - 2, base - 27, 48, 3); R(c, '#a59c8b', x - 2, base - 24, 48, 1);
    for (var i = 0; i < 6; i++) { R(c, '#efe9dc', x + 3 + i * 7, base - 20, 4, 18); R(c, '#a59c8b', x + 6 + i * 7, base - 20, 1, 18); }
    R(c, '#d8d0c0', x + 14, base - 46, 16, 20); R(c, '#a59c8b', x + 28, base - 46, 2, 20); R(c, '#4f7f74', x + 13, base - 50, 18, 4); R(c, '#4f7f74', x + 17, base - 54, 10, 4); R(c, '#4f7f74', x + 21, base - 58, 2, 4);
    disc(c, x + 21, base - 38, 5, '#8a7f6c'); disc(c, x + 21, base - 38, 4, '#fffaf0'); R(c, INK, x + 21, base - 41, 1, 4); R(c, INK, x + 21, base - 38, 3, 1);
    R(c, '#b8b0a0', x - 2, base - 2, 48, 2);
  }
  // the hotel's ground floor: the glass front of the Terrace Café under a striped awning, and the front door
  function arcade(c, base) {
    R(c, '#b9a27c', -8, base - 21, 182, 21); R(c, '#8d6f4c', -8, base - 1, 182, 1);
    for (var x = 2; x < 98; x += 24) { R(c, '#5a3f2c', x, base - 17, 21, 16); R(c, '#ffe2a0', x + 1, base - 16, 19, 14); R(c, '#fff2cc', x + 2, base - 15, 6, 12); R(c, '#5a3f2c', x + 10, base - 16, 1, 14); R(c, '#c08a4e', x + 13, base - 6, 5, 1); R(c, '#c08a4e', x + 15, base - 5, 1, 3); }
    for (var a = 0; a < 17; a++) { R(c, a % 2 ? '#fffaf0' : '#c8453c', a * 6 - 2, base - 24, 6, 6); R(c, a % 2 ? '#e0d6c2' : '#9c302c', a * 6 - 2, base - 19, 6, 1); R(c, a % 2 ? '#fffaf0' : '#c8453c', a * 6 - 1, base - 18, 4, 1); }
    // the door: a dark red canopy on two gold posts, steps and a carpet
    R(c, '#4a2a22', 108, base - 18, 22, 18); R(c, '#ffe2a0', 110, base - 16, 8, 15); R(c, '#ffe2a0', 120, base - 16, 8, 15); R(c, '#f2c84e', 117, base - 9, 1, 3); R(c, '#f2c84e', 120, base - 9, 1, 3);
    R(c, '#7a2b2a', 102, base - 24, 34, 6); R(c, '#f2c84e', 102, base - 19, 34, 1); R(c, '#f2c84e', 103, base - 18, 1, 18); R(c, '#f2c84e', 134, base - 18, 1, 18);
    [142, 158].forEach(function (x) { R(c, '#5a3f2c', x, base - 17, 12, 13); R(c, '#7fb0c8', x + 1, base - 16, 10, 11); R(c, '#b5d6e2', x + 1, base - 16, 4, 4); });
    R(c, '#3f6f45', 100, base - 7, 5, 5); R(c, '#5b9254', 101, base - 9, 3, 4); R(c, '#8a4a32', 101, base - 2, 3, 3);
    R(c, '#3f6f45', 133, base - 7, 5, 5); R(c, '#5b9254', 134, base - 9, 3, 4); R(c, '#8a4a32', 134, base - 2, 3, 3);
  }
  function square(c) {
    R(c, '#d6cbb8', 0, 86, 320, 114); R(c, '#bfb29c', 0, 86, 320, 1); R(c, '#e6dccb', 0, 87, 320, 1);
    [93, 101, 110, 121, 134, 150, 168, 188].forEach(function (y, r) {
      R(c, '#c6baa4', 0, y, 320, 1);
      var w = 18 + r * 5; for (var x = (r % 2) * (w >> 1); x < 320; x += w) { R(c, '#c6baa4', x, y, 1, (r < 6 ? [8, 9, 11, 13, 16, 18][r] : 12)); }
    });
    R(c, '#7a2b2a', 109, 86, 20, 5); R(c, '#9c3c38', 111, 86, 16, 5);
  }
  function fountain(c, x, base, t) {
    R(c, '#8f8a82', x - 17, base - 5, 34, 7); R(c, '#c9c4ba', x - 17, base - 5, 34, 2); R(c, '#6fb3cf', x - 14, base - 4, 28, 1);
    R(c, '#a8a298', x - 2, base - 15, 4, 11); R(c, '#c9c4ba', x - 7, base - 16, 14, 2); R(c, '#e6e2d8', x - 3, base - 20, 6, 4); R(c, '#e6e2d8', x - 1, base - 22, 2, 2);
    var k = still() ? 0 : Math.floor(t / 180) % 3;
    [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) { R(c, '#e6f6fb', x + s * (7 + i * 2) - (s < 0 ? 1 : 0), base - 15 + i * i * 0.7 + (k + i) % 2, 1, 2); } });
    R(c, '#e6f6fb', x, base - 25 + k % 2, 1, 3);
  }

  /* ---------- eleven film trucks, two lines of them (six in front, five behind) ---------- */
  var CAB = ['#f4f1ea', '#c8453c', '#3c5687', '#f4f1ea', '#d9a23a', '#4f7f74'];
  function truck(c, x, base, kind, n, t) {
    var bob = still() ? 0 : (Math.floor(t / 130) + n) % 6 === 0 ? 1 : 0, y = base - bob, col = CAB[n % CAB.length];
    R(c, 'rgba(60,40,30,0.25)', x + 1, base, 33, 2);
    // the cab, on the left: they drive onto the square from the right
    R(c, INK, x, y - 12, 10, 10); R(c, col, x + 1, y - 11, 9, 8); R(c, 'rgba(0,0,0,0.18)', x + 1, y - 5, 9, 2); R(c, INK, x + 2, y - 13, 8, 1);
    R(c, '#bfe2ee', x + 2, y - 11, 4, 4); R(c, '#eefafd', x + 2, y - 11, 1, 3); R(c, INK, x + 6, y - 11, 1, 8); R(c, '#ffe9a0', x, y - 5, 1, 2); R(c, '#8f8a82', x, y - 3, 10, 1);
    if (kind === 0) {   // a closed truck with the film company's stripe: a clapperboard on its side
      R(c, INK, x + 10, y - 18, 25, 16); R(c, '#f4f1ea', x + 11, y - 17, 23, 13); R(c, '#ffffff', x + 11, y - 17, 23, 2); R(c, '#cfc8ba', x + 11, y - 6, 23, 2);
      R(c, INK, x + 17, y - 11, 11, 6); for (var i = 0; i < 2; i++) { R(c, '#fffaf0', x + 19, y - 10 + i * 2, i ? 5 : 7, 1); }
      for (i = 0; i < 11; i++) { R(c, i % 4 < 2 ? INK : '#c8453c', x + 17 + i, y - 13 - (i >> 2), 1, 2); }
    } else if (kind === 1) {   // a flat truck with a piece of the Tang gate: red pillars and a dark tiled roof
      R(c, INK, x + 10, y - 5, 25, 3); R(c, '#8a5a32', x + 10, y - 5, 25, 1);
      R(c, INK, x + 11, y - 17, 24, 1); R(c, '#4a5560', x + 10, y - 16, 26, 3); R(c, '#66737e', x + 13, y - 18, 20, 2); R(c, '#f2b632', x + 10, y - 13, 26, 1);
      [13, 21, 30].forEach(function (d) { R(c, '#c8332a', x + d, y - 12, 3, 7); R(c, '#e8695d', x + d, y - 12, 1, 7); }); R(c, '#2f6a5a', x + 16, y - 12, 5, 2); R(c, '#2f6a5a', x + 24, y - 12, 6, 2);
    } else if (kind === 2) {   // the lights: three big film lamps standing on a flat truck
      R(c, INK, x + 10, y - 5, 25, 3); R(c, '#8f8a82', x + 10, y - 5, 25, 1);
      [12, 20, 28].forEach(function (d, i) { R(c, INK, x + d + 2, y - 11, 1, 6); R(c, INK, x + d, y - 17 + (i % 2), 7, 7); R(c, '#3a3a48', x + d + 1, y - 16 + (i % 2), 4, 5); R(c, '#ffe9a0', x + d, y - 16 + (i % 2), 1, 5); });
    } else {   // a make-up trailer: round-ended, silver, with a window and a door
      R(c, INK, x + 11, y - 16, 23, 14); R(c, INK, x + 10, y - 14, 25, 10); R(c, '#c9ccd2', x + 12, y - 15, 21, 12); R(c, '#e8eaee', x + 12, y - 15, 21, 3); R(c, '#e8a8a8', x + 11, y - 7, 23, 2);
      R(c, INK, x + 15, y - 12, 8, 4); R(c, '#ffe2a0', x + 16, y - 11, 6, 2); R(c, '#8f8a82', x + 26, y - 12, 5, 9);
    }
    [3, 15, 28].forEach(function (d) { disc(c, x + d + 2, base - 1, 2, INK); R(c, '#9a948a', x + d + 2, base - 1, 1, 1); });
  }
  function trucks(c, t) {
    var far = [0, 2, 3, 0, 1], near = [0, 1, 0, 3, 2, 0], k, out = still() ? 0 : Math.max(0, 200 - t * 0.012);   // about 17 seconds to drive on
    for (k = 0; k < 5; k++) { truck(c, Math.round(112 + k * 39 + out * 0.9), 102, far[k], k + 1, t); }
    for (k = 0; k < 6; k++) { truck(c, Math.round(88 + k * 39 + out), 117, near[k], k + 3, t + 60); }
  }

  /* ---------- the terrace, and her, tying her apron ---------- */
  function terrace(c) {
    // the terrace floor in warm wood, one table with a parasol, the flower box along the edge
    R(c, '#a8743c', 0, 112, 82, 88); R(c, '#c08a4e', 0, 112, 82, 2); for (var y = 119; y < 200; y += 7) { R(c, '#8a5a32', 0, y, 82, 1); } R(c, '#5a3a20', 82, 112, 2, 88);
    R(c, INK, 14, 74, 2, 42); R(c, INK, 7, 101, 17, 1); R(c, '#fffaf0', 6, 98, 19, 3); R(c, '#dccfb8', 6, 101, 19, 1); R(c, INK, 10, 116, 10, 2);
    R(c, '#fffaf0', 18, 94, 4, 4); R(c, '#8a5a32', 18, 94, 4, 1); R(c, '#fffaf0', 22, 95, 1, 2);
    for (var i = 0; i < 9; i++) { var w = 6 + i * 4; R(c, '#c8453c', 15 - (w >> 1), 65 + i, w, 1); R(c, '#fffaf0', 15 - (w >> 3), 65 + i, w >> 2, 1); }
    R(c, '#9c302c', -4, 74, 38, 1); for (var s = -4; s < 34; s += 6) { R(c, '#c8453c', s, 75, 4, 2); }
  }
  function apron(c, x, base, t) {
    var im = sheet('her'); if (!im) { return; }
    c.fillStyle = 'rgba(60,30,10,0.25)'; c.fillRect(x - 11, base - 3, 22, 3);
    // her sheet from behind, without the hanging arms: her elbows are out and her hands are at the bow
    c.drawImage(im, 0, 192, 48, 33, x - 24, base - 62, 48, 33); c.drawImage(im, 16, 225, 14, 19, x - 8, base - 29, 14, 19); c.drawImage(im, 0, 244, 48, 12, x - 24, base - 10, 48, 12);
    var y = base - 25, k = still() ? 0 : Math.floor(t / 900) % 2, m = x - 1;   // m: the middle of her back
    function both(f) { f(-1); f(1); }
    function at(d, off, w) { return d < 0 ? m - off - w : m + off; }   // the same spot left and right of the middle
    // the band round her waist
    R(c, '#fffdf6', m - 7, y, 14, 2); R(c, '#b0a490', m - 7, y + 2, 14, 1);
    // slim arms: down from the sleeve to the elbow, then in to the bow
    both(function (d) {
      var P = [[8, -5], [9, -4], [9, -3], [10, -2], [10, -1], [9, 0], [8, 0], [7, 1], [6, 1]];
      P.forEach(function (a) { R(c, INK, at(d, a[0] - 1, 4), y + a[1] - 1, 4, 4); });
      P.forEach(function (a) { R(c, '#e0a67c', at(d, a[0], 2), y + a[1], 2, 2); });
      R(c, '#c08058', at(d, 8, 3), y + 1, 3, 1);
    });
    // the bow: two loops, wide outside and small at the knot, and its two tails
    var LOOP = [[1, 0, 2], [2, -1, 4], [3, -2, 5], [4, -2, 6], [5, -2, 5]];
    both(function (d) {
      var o = 2 + (d > 0 ? k : 0);
      R(c, INK, at(d, o - 1, 4), y + 3, 4, 9); R(c, '#fffdf6', at(d, o, 2), y + 3, 2, 8); R(c, '#cfc6b6', at(d, o, 1), y + 5, 1, 6);
      LOOP.forEach(function (l) { R(c, INK, at(d, l[0], 1), y + l[1] - 1, 1, l[2] + 2); }); R(c, INK, at(d, 6, 1), y - 2, 1, 5);
      LOOP.forEach(function (l) { R(c, l[0] === 3 ? '#cfc6b6' : '#fffdf6', at(d, l[0], 1), y + l[1], 1, l[2]); });
    });
    R(c, INK, m - 1, y - 1, 2, 4); R(c, '#fffdf6', m - 1, y, 2, 2);
  }

  /* ---------- the ending ---------- */
  function showing(c, t) {
    bands(c, [['#10122a', 24], ['#161936', 20], ['#1d2042', 20], ['#272850', 116]]);
    for (var i = 0; i < 34; i++) { if (still() || (Math.floor(t / 600) + i) % 6) { R(c, i % 3 ? '#fff3c4' : '#ffffff', (i * 71 + 19) % 320, (i * 29 + 7) % 60, 1, 1); } }
    hotel(c, 60, 200, 2, 76, NIGHT);
    [[-6, 30, 28], [26, 32, 22], [262, 30, 24], [294, 30, 32]].forEach(function (b) {
      R(c, '#1e2140', b[0], 76 - b[2] - 12, b[1], b[2] + 12); for (var y = 76 - b[2] - 7; y < 70; y += 7) { for (var x = b[0] + 4; x < b[0] + b[1] - 4; x += 7) { if ((x * 3 + y * 5) % 4 === 0) { R(c, '#e8b95a', x, y, 3, 4); } } }
    });
    R(c, '#2c2a48', 0, 76, 320, 104);
    // the light of the screen on the ground and on the people
    [[150, 0.07], [112, 0.08], [80, 0.09]].forEach(function (g) { c.fillStyle = 'rgba(255,196,120,' + g[1] + ')'; for (var y = 72; y < 180; y++) { var w = g[0] * (0.7 + (y - 72) / 150); c.fillRect(Math.round(160 - w), y, Math.round(w * 2), 1); } });
    screen(c, 96, 20, 128, 48, t);
    lanterns(c, t);
    crowd(c);
    two(c, 160, t);
  }
  function screen(c, x, y, w, h, t) {
    R(c, '#0c0c18', x - 4, y - 4, w + 8, h + 8); R(c, '#6a5a48', x - 3, y - 3, w + 6, 1); R(c, '#0c0c18', x + 14, y + h + 4, 3, 10); R(c, '#0c0c18', x + w - 17, y + h + 4, 3, 10);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    // dawn over the city wall
    var yy = y; [['#5a3a66', 4], ['#8a4a64', 5], ['#c8664f', 7], ['#e89a5a', 7], ['#f6c67a', 10], ['#fbdc9c', 30]].forEach(function (b) { R(c, b[0], x, yy, w, b[1]); yy += b[1]; });
    y -= 8;   // the film's own heights are measured from a little above the screen's edge
    disc(c, x + 34, y + 38, 9, '#fff0c0'); disc(c, x + 34, y + 38, 7, '#fffbe4');
    for (var i = 0; i < w; i++) { var m = 34 + Math.round(Math.sin(i / 11) * 3 + Math.sin(i / 5) * 1.5); R(c, '#b8685a', x + i, y + m, 1, h); }
    // the east gate: a dark wall with teeth, a tower with two curved roofs, the arch the army comes out of
    var gx = x + 82; R(c, '#4a2a38', gx - 8, y + 32, 60, 30); for (i = 0; i < 60; i += 5) { R(c, '#4a2a38', gx - 8 + i, y + 29, 3, 3); }
    R(c, '#6a2a30', gx + 5, y + 19, 26, 10); [7, 13, 19, 26].forEach(function (d) { R(c, '#c8453c', gx + d, y + 21, 2, 8); }); R(c, '#ffd678', gx + 10, y + 23, 2, 3); R(c, '#ffd678', gx + 22, y + 23, 2, 3);
    R(c, '#2e1c2c', gx - 1, y + 17, 38, 2); R(c, '#2e1c2c', gx + 2, y + 15, 32, 2); R(c, '#2e1c2c', gx - 3, y + 16, 3, 1); R(c, '#2e1c2c', gx + 36, y + 16, 3, 1); R(c, '#2e1c2c', gx + 9, y + 11, 18, 4); R(c, '#2e1c2c', gx + 6, y + 10, 24, 1);
    disc(c, gx + 18, y + 46, 8, '#1a1020'); R(c, '#1a1020', gx + 10, y + 46, 17, 10);
    R(c, '#7a4438', x, y + 53, w, 9); R(c, '#a8604a', x, y + 53, w, 1);
    // the army, small and dark, marching out of the gate to the left; the General in front on his horse
    var step = still() ? 0 : Math.floor(t / 260), off = still() ? 0 : Math.floor(t / 130) % 7;
    for (i = 0; i < 12; i++) {
      var sx = gx + 16 - i * 7 - off, a = (step + i) % 2; if (sx > gx + 14) { continue; }
      R(c, '#241624', sx, y + 47, 3, 2); R(c, '#c9ccd2', sx, y + 47, 2, 1); R(c, '#3a2030', sx - 1, y + 49, 4, 4); R(c, '#241624', sx - 1 + a, y + 53, 1, 3); R(c, '#241624', sx + 2 - a, y + 53, 1, 3);
      R(c, '#241624', sx + 3, y + 40, 1, 13); R(c, '#fff0c0', sx + 3, y + 39, 1, 1);
      if (i % 4 === 1) { R(c, '#241624', sx - 2, y + 33, 1, 18); R(c, '#c8332a', sx - 1, y + 33 + a, 6, 5); R(c, '#e8695d', sx - 1, y + 33 + a, 6, 1); }
    }
    var hx = x + 7, hb = still() ? 0 : step % 2;
    R(c, '#241624', hx + 3, y + 47 - hb, 13, 5); R(c, '#241624', hx, y + 42 - hb, 4, 4); R(c, '#241624', hx + 2, y + 44 - hb, 4, 5); R(c, '#241624', hx + 16, y + 48 - hb, 2, 5);
    [4, 7, 12, 14].forEach(function (d, j) { R(c, '#241624', hx + d + (j + step) % 2, y + 52 - hb, 1, 5 + hb); });
    R(c, '#c9912a', hx + 8, y + 40 - hb, 5, 7); R(c, '#f2c84e', hx + 8, y + 36 - hb, 5, 4); R(c, '#c8332a', hx + 10, y + 33 - hb, 2, 3); R(c, '#c8332a', hx + 13, y + 41 - hb, 3, 7);
    c.restore();
    R(c, 'rgba(255,255,255,0.10)', x, y + 8, w, 1);
  }
  function lanterns(c, t) {   // strings of paper lanterns from the hotel's corners out over the square
    [[0, 40, 92, 15], [228, 15, 320, 40]].forEach(function (s, n) {
      var px = null; for (var x = s[0]; x <= s[2]; x++) { var u = (x - s[0]) / (s[2] - s[0]), y = Math.round(s[1] + (s[3] - s[1]) * u + Math.sin(u * Math.PI) * 9); R(c, '#0c0c18', x, px == null ? y : Math.min(px, y), 1, 1 + (px == null ? 0 : Math.abs(px - y))); px = y; }
      for (var i = 0; i < 4; i++) {
        var u2 = (i + 0.5) / 4, lx = Math.round(s[0] + (s[2] - s[0]) * u2), ly = Math.round(s[1] + (s[3] - s[1]) * u2 + Math.sin(u2 * Math.PI) * 9), sw = still() ? 0 : Math.floor(t / 600 + i + n) % 2;
        disc(c, lx, ly + 8, 11, 'rgba(255,170,90,0.10)'); disc(c, lx, ly + 8, 8, 'rgba(255,170,90,0.12)');
        R(c, '#0c0c18', lx, ly, 1, 3); R(c, '#7a2b2a', lx - 3 + sw, ly + 3, 7, 1); R(c, '#e0463a', lx - 4 + sw, ly + 4, 9, 7); R(c, '#ff8a5a', lx - 2 + sw, ly + 4, 3, 7); R(c, '#ffd678', lx - 1 + sw, ly + 6, 2, 3); R(c, '#7a2b2a', lx - 3 + sw, ly + 11, 7, 1); R(c, '#f2b632', lx + sw, ly + 12, 1, 3);
      }
    });
  }
  // the rows in front of them: heads and chair backs from behind, bigger the nearer they are, their edges lit by the film
  function crowd(c) {
    var HAIR = ['#1a1420', '#2a1c1e', '#3a2a26', '#1a1420', '#5a5458', '#241a26'], TOP = ['#3a4468', '#5a3448', '#38505a', '#4a3a5e', '#5e4a3c', '#343a5c'];
    [[73, 3, 9], [78, 4, 11], [84, 5, 15], [92, 7, 20]].forEach(function (r, n) {
      var y = r[0], s = r[1], gap = r[2], k = 0;
      for (var x = (n % 2) * (gap >> 1) - 2; x < 324; x += gap, k++) {
        if (x > 158 - gap * 0.4 && x < 162 + gap * 0.4 && n > 1) { continue; }   // the way between the chairs
        var q = (k * 7 + n * 3) % 11, h = HAIR[(k * 5 + n) % 6], b = TOP[(k * 3 + n * 2) % 6], d = q % 3 ? 0 : 1;
        R(c, b, x - s, y + s - 1 + d, s * 2, s + 3); R(c, h, x - (s >> 1) - 1, y - s + 1 + d, s + 1, s + 1); R(c, h, x - (s >> 1), y - s + d, s - 1, 1);
        R(c, '#c98a5e', x - (s >> 1), y - s + d, s - 1, 1); R(c, '#a06a58', x - s, y + s - 1 + d, s * 2, 1);
        if (q === 4 && n > 0) { R(c, h, x + (s >> 1), y - s + 2 + d, 2, s + 1); }   // somebody's ponytail
        R(c, '#15152a', x - s + 1, y + s + 3, s * 2 - 2, s);
      }
    });
  }
  // Row twelve from behind, on the game's own people. In the middle: she sleeps on his shoulder, his head has come down
  // on hers, one coat over both. Every head has a thin warm edge from the film.
  var ROW = [['waiter', -152], ['student', -125], ['grandma', -98], ['office-man', -71], ['passer-lily', -44], ['may', 46], ['driver', 73], ['jo', 100], ['passer-bo', 127], ['boutique-owner', 154]];
  ROW.forEach(function (q) { sheet(q[0]); });
  var PAD = null;
  // one person, back view, head and shoulders (rows of the sheet), leaned over in whole pixels by k a row, darker by dim
  function back(c, id, x, base, k, rows, dim) {
    var im = sheet(id); if (!im) { return; }
    if (!PAD) { PAD = document.createElement('canvas'); PAD.width = 80; PAD.height = 64; }
    var p = PAD.getContext('2d'); p.imageSmoothingEnabled = false;
    [1, 0].forEach(function (edge) {
      p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, 80, 64);
      for (var y = 0; y < rows; y++) { p.drawImage(im, 0, 192 + y, 48, 1, 16 + Math.round(Math.max(0, 44 - y) * k), y, 48, 1); }
      if (edge || dim) { p.globalCompositeOperation = 'source-atop'; p.fillStyle = edge ? '#d98f5c' : 'rgba(24,22,48,' + dim + ')'; p.fillRect(0, 0, 80, 64); }
      c.drawImage(PAD, 0, 0, 80, rows, x - 40, base - rows - edge, 80, rows);
    });
  }
  function two(c, x, t) {
    var br = still() ? 0 : Math.floor(t / 1100) % 2, i, y = 91 + br;   // they breathe
    ROW.forEach(function (q, n) { back(c, q[0], x + q[1], 118 + (n * 5) % 3, 0, 60, 0.38); });
    back(c, 'him', x + 10, 114 + br, -0.16, 60, 0);
    back(c, 'her', x - 9, 122 + br, 0.18, 60, 0);
    for (i = 0; i < 48; i++) {   // the coat round their shoulders: his side sits higher than hers
      var e = i < 6 ? 6 - i : i > 41 ? i - 41 : 0, top = y + e + (i < 21 ? 4 : i < 25 ? 24 - i : 0);
      R(c, INK, x - 24 + i, top - 1, 1, 119 - top); R(c, '#93452c', x - 24 + i, top, 1, 118 - top); R(c, '#e8a06a', x - 24 + i, top, 1, 1);
    }
    [[-15, 9], [-2, 5], [14, 6]].forEach(function (f) { R(c, '#6e3220', x + f[0], y + f[1], 1, 24); });
    for (i = -7; i < 7; i++) { chair(c, x + 13 + i * 27, 104); }
  }
  function chair(c, x, y) {   // a folding chair's back, and its legs under it
    R(c, '#0e0e1c', x - 11, y, 3, 74); R(c, '#0e0e1c', x + 8, y, 3, 74); R(c, '#0e0e1c', x - 11, y, 22, 14); R(c, '#4a4668', x - 10, y + 1, 20, 12); R(c, '#8a7a88', x - 10, y + 1, 20, 1);
    R(c, '#5a5678', x - 8, y + 4, 16, 1); R(c, '#0e0e1c', x - 12, y + 14, 24, 9); R(c, '#4a4668', x - 11, y + 15, 22, 7); R(c, '#6a6488', x - 11, y + 15, 22, 1); R(c, '#0e0e1c', x - 9, y + 38, 18, 2);
  }

  // story.js asks this list before its own SCENES (its function scene), so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['3'] = morning; ALL['3-end'] = showing;
})();

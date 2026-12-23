/* The pictures of June's two story screens (plans/06-june/story.md, "Story screens"). Drawn at 640 x 360 (draw.big), whole pixels.
     '6'      the opening, "The end of the river": early morning, the wide brown river, the Bund with its lamps still on,
              ships, and Old Qiao's boat coming in with the two of them standing in it.
     '6-end'  the ending, "The Morning Star": five children, Chloe and Daniel at the ship's rail, the whole city lit in front of
              them. When the words name the ship, we see her sail; in the last sentence the city shrinks to a line of light.
   The waterfront and the ships are June's own buildings and boats made small: tools/draft/june/storyart.py.
   They join the other months' pictures through window.STORY_SCENES (read by scene() in ui/parts/story.js).
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Plain script, no network; ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  var W = 640, WORLD = 'assets/world/june-';
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function world(n) { return img(WORLD + n + '.png'); }
  function sheet(id) { return img('assets/characters/char-' + id + '-walk.png'); }
  // asked for only when June's files load, so the first look already has them
  ['story-bund', 'story-bundnight', 'story-ship', 'story-star', 'story-junk', 'story-junknight', 'prop-sampan'].forEach(world);
  ['shher', 'shhim', 'shqiao', 'shsix', 'shyi', 'sher', 'shsan', 'shsi'].forEach(sheet);

  // a sky of flat bands that melt into each other with rows of dots, the way the game's pictures do it
  function sky(c, list, to) {
    var y = 0, n = list.length, h = Math.ceil(to / n);
    list.forEach(function (col, i) {
      R(c, col, 0, y, W, h + 1);
      if (i) { for (var x = 0; x < W; x += 4) { R(c, col, x + 2, y - 2, 2, 1); R(c, col, x, y - 4, 1, 1); R(c, list[i - 1], x, y, 2, 1); R(c, list[i - 1], x + 2, y + 2, 1, 1); } }
      y += h;
    });
  }
  // the strip upside down in the water, broken into rows that slide a little
  function mirror(c, im, base, rows, k, t, dx) {
    var s = still() ? 0 : t / 900, H = im.naturalHeight - 13;
    for (var y = 0; y < rows; y++) {
      if ((y * 7) % 11 > 8) { continue; }
      c.globalAlpha = k * (1 - y / rows * 0.75);
      c.drawImage(im, 0, Math.max(0, Math.round(H - 1 - y * (H / rows))), W, 1, (dx || 0) + Math.round(Math.sin(y * 0.9 + s) * (1 + y * 0.09)), base + y, W, 1);
    }
    c.globalAlpha = 1;
  }
  function ripples(c, from, to, cols, t, n) {
    var s = still() ? 0 : t / 1000;
    for (var i = 0; i < n; i++) {
      var d = hash(i, 3), y = from + Math.pow(d, 1.4) * (to - from), w = 3 + d * 16, x = (hash(i, 9) * (W + 60) + s * (2 + d * 7)) % (W + 60) - 30;
      R(c, cols[i % cols.length], x, y, w, 1); if (d > 0.5) { R(c, cols[(i + 1) % cols.length], x + 3, y + 1, w * 0.5, 1); }
    }
  }
  function wake(c, x, y, w, col, t) {
    var k = still() ? 0 : Math.floor(t / 260) % 3;
    for (var i = 0; i < 5; i++) { R(c, col, x - 3 - i * 3 + ((i + k) % 3), y + i * 2, w * (0.34 - i * 0.05) + 6, 1); R(c, col, x + w * 0.66 + i * 4 - ((i + k) % 3), y + i * 2, w * (0.34 - i * 0.05) + 6, 1); }
  }
  function smoke(c, x, y, cols, t, dir) {
    var s = still() ? 1.4 : t / 1000;
    for (var i = 0; i < 9; i++) { var a = (s * 0.35 + i) % 9, r = 2 + a * 1.1; c.globalAlpha = Math.max(0, 0.75 - a * 0.08); R(c, cols[i % 2], x + dir * a * 9 - r, y - a * 3 - r * 0.6 - (i % 3), r * 2, r * 1.2); R(c, cols[(i + 1) % 2], x + dir * a * 9 - r + 1, y - a * 3 - r * 0.6 - (i % 3) - 1, r * 1.4, 1); }
    c.globalAlpha = 1;
  }
  function person(c, id, row, x, feet) { var im = sheet(id); if (im) { c.drawImage(im, 0, row * 64, 48, 64, Math.round(x) - 24, Math.round(feet) - 62, 48, 64); } }

  /* ---------- the opening ---------- */
  function opening(c, t) {
    var T = still() ? 5200 : t, bob = still() ? 0 : Math.round(Math.sin(t / 900)), im;
    sky(c, ['#a4d0e8', '#bcdcea', '#cfe2e4', '#e4e6d8', '#f3e4c8', '#f8dcb4', '#f8d9b0'], 160);
    [[40, 52, 70], [66, 48, 44], [196, 40, 58], [286, 60, 60], [440, 38, 46], [560, 30, 74], [586, 26, 40]].forEach(function (q) { var d = still() ? 0 : t / 1000 * 1.2; R(c, '#e8eee6', q[0] + d, q[1], q[2], 4); R(c, '#fffaf0', q[0] + 6 + d, q[1] - 3, q[2] - 18, 3); R(c, '#fffaf0', q[0] + 14 + d, q[1] - 5, q[2] - 42, 2); });
    // the brown river, wide, lighter far away
    [['#c4a47c', 158, 8], ['#b4946c', 166, 12], ['#a4845e', 178, 18], ['#907861', 196, 40], ['#7c6248', 236, 124]].forEach(function (b, i, L) { R(c, b[0], 0, b[1], W, b[2]); if (i) { for (var x = 0; x < W; x += 6) { R(c, b[0], x + (i % 2) * 3, b[1] - 2, 3, 1); R(c, L[i - 1][0], x + (i % 2) * 3, b[1] + 1, 3, 1); } } });
    if ((im = world('story-bund'))) { c.drawImage(im, 0, 8); mirror(c, im, 158, 34, 0.34, T); }
    ripples(c, 162, 330, ['#d6b88e', '#7c6248', '#e4cda4', '#a4845e'], T, 130);
    // a steamer lying off the wall, and a junk with her brown sails coming up the river
    if ((im = world('story-ship'))) { smoke(c, 92, 100, ['#d8d0c4', '#bcb4aa'], T, 1); c.globalAlpha = 0.28; R(c, '#4a3a30', 32, 175, 136, 4); c.globalAlpha = 1; c.drawImage(im, 26, 103); wake(c, 30, 176, 140, '#e4cda4', T); }
    if ((im = world('story-junk'))) { var jx = 532 - (still() ? 0 : Math.min(40, t / 900)); c.globalAlpha = 0.28; R(c, '#4a3a30', jx + 8, 189, 78, 4); c.globalAlpha = 1; c.save(); c.translate(jx + im.naturalWidth, 0); c.scale(-1, 1); c.drawImage(im, 0, 88 + (bob > 0 ? 1 : 0)); c.restore(); wake(c, jx + 4, 191, 84, '#e4cda4', T); }
    boat(c, Math.round(still() ? 268 : 236 + Math.min(32, t / 260)), 187 + bob, T);
    gulls(c, t);
  }
  // Old Qiao's boat: he stands at the back with the long oar, and they stand at the front and look at the city
  function boat(c, x, base, t) {
    var im = world('prop-sampan'), pull = still() ? 0 : Math.sin(t / 700); if (!im) { return; }
    c.globalAlpha = 0.35; R(c, '#3a2a20', x + 6, base - 2, 104, 5); R(c, '#3a2a20', x + 20, base + 3, 76, 3); c.globalAlpha = 1;
    person(c, 'shqiao', 2, x + 14, base - 12); person(c, 'shhim', 2, x + 101, base - 13); person(c, 'shher', 2, x + 80, base - 11);
    c.drawImage(im, x, base - 56);
    for (var i = 0; i < 46; i++) { var ox = x + 20 - i * (0.72 + pull * 0.05), oy = base - 34 + i; R(c, '#2a1a12', ox - 1, oy, 4, 1); R(c, '#a8743c', ox, oy, 2, 1); }
    wake(c, x + 2, base + 1, 110, '#e4cda4', t);
  }
  function gulls(c, t) {
    [[214, 66, 0], [236, 58, 400], [400, 72, 900], [500, 52, 300], [180, 96, 700]].forEach(function (g) {
      var s = still() ? 0 : t, x = g[0] + Math.sin(s / 3000 + g[2]) * 14, y = g[1] + Math.sin(s / 1700 + g[2]) * 4, up = Math.floor((s + g[2]) / 240) % 2;
      R(c, '#fffaf0', x - 1, y, 3, 2); R(c, '#fffaf0', x - 5, y - (up ? 2 : 0), 4, 1); R(c, '#fffaf0', x + 2, y - (up ? 2 : 0), 4, 1); R(c, '#6a6478', x - 6, y - (up ? 2 : -1), 1, 1); R(c, '#6a6478', x + 6, y - (up ? 2 : -1), 1, 1);
    });
  }

  /* ---------- the ending ---------- */
  function nightsky(c, t) {
    sky(c, ['#141a36', '#1a2044', '#222650', '#2e2c5c', '#3f3468', '#57406f', '#74507a'], 151);
    for (var i = 0; i < 70; i++) { var x = hash(i, 1) * W, y = hash(i, 2) * 78, on = still() || Math.floor(t / 600 + i) % 9; R(c, on && i % 3 ? '#cfd6f0' : '#7a82b0', x, y, 1, 1); if (i % 17 === 0) { R(c, '#fffaf0', x - 1, y, 3, 1); R(c, '#fffaf0', x, y - 1, 1, 3); } }
  }
  // the city: k 1 is right behind us, smaller is farther away. base: where the wall meets the water
  function city(c, base, k, t) {
    var im = world('story-bundnight'); if (!im) { return; }
    var w = Math.round(W * k), h = Math.round(150 * k), x = Math.round((W - w) / 2);
    // its light on the haze above the roofs: pink over the dance hall, a little green over the hotels
    for (var i = 0; i < 520; i++) { var a = hash(i, 5), b = hash(i, 6), gx = x + a * w, gy = base - h * (0.45 + b * 0.62); c.globalAlpha = 0.5 * (1 - b); R(c, a < 0.5 ? '#c86a94' : a < 0.74 ? '#6aa89a' : '#d98f6c', gx, gy, 2, 1); }
    c.globalAlpha = 1;
    c.drawImage(im, 0, 0, W, 150, x, base - h, w, h);
    if (k > 0.98) { mirror(c, im, base, 50, 0.62, t); }
    // long lines of light on the water
    for (i = 0; i < 64; i++) { var lx = x + hash(i, 11) * w, n = 6 + hash(i, 12) * 34 * (0.4 + k * 0.6), col = ['#ffd678', '#f58ab0', '#ffe9a0', '#7fd0b0', '#ff9a78', '#ffd678'][i % 6]; for (var y = 0; y < n; y += 2) { c.globalAlpha = 0.75 * (1 - y / n); R(c, col, lx + (still() ? (y >> 1) % 3 - 1 : Math.round(Math.sin(y * 0.8 + t / 500 + i) * 1.6)), base + y, 2 + (y >> 3), 1); } }
    c.globalAlpha = 1;
  }
  function nightwater(c, base) { [['#3f3468', 0, 6], ['#322c58', 6, 12], ['#28264c', 18, 24], ['#1e2040', 42, 200]].forEach(function (b) { R(c, b[0], 0, base + b[1], W, b[2]); }); }

  // the low banks of the river either side, when the city is far behind
  function shore(c, base) { R(c, '#2a2448', 0, base - 5, W, 5); for (var x = 0; x < W; x += 5) { R(c, '#2a2448', x, base - 6 - Math.round(hash(x, 4) * 3), 5, 4); if (hash(x, 8) > 0.62) { R(c, hash(x, 9) > 0.5 ? '#ffd678' : '#ffe9a0', x + 1, base - 3 - Math.round(hash(x, 7) * 2), 1, 1); } } }
  var far = { on: false, t: 0 };
  function ending(c, t, at, line) {
    line = String(line || '');
    if (/Morning Star/.test(line)) { far.on = false; sailing(c, t); return; }
    var last = /line of light/.test(line), k = 1;
    if (last) { if (!far.on) { far.on = true; far.t = t; } k = still() ? 0.26 : Math.max(0.22, 1 - (t - far.t) / 8000); } else { far.on = false; }
    nightsky(c, t); nightwater(c, 147); if (last) { shore(c, 147); } city(c, 147, k, t);
    ripples(c, 153, 200, ['#5a4a80', '#2a284e', '#7a5a8a'], t, 60);
    deck(c, t);
  }
  // from behind, on the ship: seven of them at the rail
  var LINE = [['shsix', 220, 0], ['shyi', 250, 1], ['sher', 278, 2], ['shher', 312, 3], ['shsi', 338, 4], ['shhim', 364, 5], ['shsan', 394, 6]];
  function deck(c, t) {
    var x, y, i;
    // the deck: planks, a dark edge
    R(c, '#1a1626', 0, 186, W, 174); R(c, '#6a4a3e', 0, 188, W, 172); R(c, '#8a6450', 0, 188, W, 1);
    for (y = 194, i = 0; y < 360; y += 8 + i, i++) { R(c, '#4a3230', 0, y, W, 1); R(c, '#7a5646', 0, y + 1, W, 1); for (x = (i % 2) * 50; x < W; x += 104) { R(c, '#4a3230', x, y - 7 - i, 1, 7 + i); } }
    // the rail: white posts, three bars and a wooden top
    for (x = 6; x < W; x += 42) { R(c, '#1a1626', x - 1, 158, 5, 31); R(c, '#b8b4cc', x, 158, 3, 30); R(c, '#f0ecf4', x, 158, 1, 30); }
    [166, 173, 180].forEach(function (q) { R(c, '#1a1626', 0, q + 1, W, 1); R(c, '#c8c4d8', 0, q, W, 1); });
    R(c, '#1a1626', 0, 154, W, 6); R(c, '#a8743c', 0, 155, W, 4); R(c, '#e0a868', 0, 155, W, 1); R(c, '#7a4c2c', 0, 158, W, 1);
    belt(c, 132, 172); belt(c, 500, 172); lamp(c, 74); lamp(c, 566);
    LINE.forEach(function (q) {
      var hop = !still() && q[0] === 'shsi' && Math.floor(t / 420) % 7 === 0 ? 2 : 0, br = still() ? 0 : Math.floor(t / 1000 + q[2] * 0.4) % 4 === 0 ? 1 : 0;
      c.globalAlpha = 0.4; R(c, '#1a1626', q[1] - 11, 202, 22, 3); c.globalAlpha = 1;
      back(c, q[0], q[1], 204 - hop + (br && !hop ? 1 : 0));
    });
  }
  var PAD = null;
  function back(c, id, x, feet) {   // a person from behind with the city's light round the edge
    var im = sheet(id); if (!im) { return; }
    if (!PAD) { PAD = document.createElement('canvas'); PAD.width = 48; PAD.height = 64; }
    var p = PAD.getContext('2d'); p.imageSmoothingEnabled = false;
    ['#ffb48c', ''].forEach(function (edge) {
      p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, 48, 64); p.drawImage(im, 0, 192, 48, 64, 0, 0, 48, 64);
      p.globalCompositeOperation = 'source-atop'; p.fillStyle = edge || 'rgba(36,30,72,0.30)'; p.fillRect(0, 0, 48, 64);
      if (edge) { c.drawImage(PAD, x - 25, feet - 62); c.drawImage(PAD, x - 23, feet - 62); c.drawImage(PAD, x - 24, feet - 63); } else { c.drawImage(PAD, x - 24, feet - 62); }
    });
  }
  function belt(c, x, y) {
    for (var dy = -10; dy <= 10; dy++) { for (var dx = -10; dx <= 10; dx++) { var r = Math.sqrt(dx * dx + dy * dy); if (r > 10.4 || r < 4.2) { continue; } var red = (Math.abs(dx) < 3 || Math.abs(dy) < 3); R(c, r > 9.4 || r < 5 ? '#1a1626' : red ? '#c8453c' : dx + dy < 0 ? '#fffaf0' : '#d0c8d8', x + dx, y + dy, 1, 1); } }
  }
  function lamp(c, x) {   // a deck lamp on a pole, and its light on the planks
    c.globalAlpha = 0.16; R(c, '#ffd678', x - 46, 192, 92, 5); R(c, '#ffd678', x - 34, 189, 68, 12); c.globalAlpha = 1;
    R(c, '#1a1626', x - 2, 104, 5, 86); R(c, '#8a86a0', x - 1, 104, 3, 85); R(c, '#e0dcec', x - 1, 104, 1, 85);
    c.globalAlpha = 0.22; R(c, '#ffe9a0', x - 11, 90, 23, 17); R(c, '#ffe9a0', x - 8, 87, 17, 23); c.globalAlpha = 1;
    R(c, '#1a1626', x - 6, 90, 13, 14); R(c, '#ffe9a0', x - 5, 92, 11, 11); R(c, '#fffaf0', x - 3, 94, 4, 6); R(c, '#c08a4e', x - 6, 90, 13, 2); R(c, '#c08a4e', x - 3, 88, 7, 2);
  }
  // the Morning Star herself, from the side, on her way down the river
  function sailing(c, t) {
    var im = world('story-star'), x = still() ? 176 : 150 + Math.min(120, (t % 100000) / 160), base = 194, j = world('story-junknight');
    nightsky(c, t); nightwater(c, 147); city(c, 147, 1, t);
    ripples(c, 146, 330, ['#5a4a80', '#2a284e', '#7a5a8a', '#1a1c3a'], t, 120);
    if (j) { c.drawImage(j, 14, 84); wake(c, 18, 187, 84, '#6a5a90', t); }
    if (!im) { return; }
    x = Math.round(x); smoke(c, x + 140, base - 152, ['#8a86a8', '#6a6690'], t, -1);
    c.globalAlpha = 0.5; R(c, '#141430', x + 8, base - 3, 276, 7); c.globalAlpha = 1;
    c.drawImage(im, x, base - im.naturalHeight);
    wake(c, x + 4, base + 1, 280, '#a89ac4', t);
    for (var i = 0; i < 26; i++) { c.globalAlpha = 0.6; R(c, '#ffd678', x + 60 + i * 7 + (still() ? 0 : Math.round(Math.sin(t / 400 + i) * 1.5)), base + 6 + (i * 5) % 14, 4, 1); } c.globalAlpha = 1;
  }

  opening.big = ending.big = true;
  // story.js asks this list before its own SCENES (its function scene), so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['6'] = opening; ALL['6-end'] = ending;
})();

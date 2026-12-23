/* The pictures of July's two story screens (plans/07-july/story.md, "Story screens"). Drawn at 640 x 360 (draw.big), whole pixels.
     '7'      the opening, "One night": the Morning Star leaves the lit city, five children wave from the quay, the storm, the
              steamer on the sandbar in the morning, tea with Captain Joe under the arch, and the first rain at three.
     '7-end'  the ending, "One seat": the pier in the rain, the bandstand where he forgets, her slips on the wall, two of the
              month's painted snippets (the noodles, the pier with everybody), the white ferry on the first dry day, and Daniel
              small at the end of the pier, seen from the ferry's rail, under a sky without one cloud.
   The picture follows the words: each sentence is matched by what it says, so a sentence may be added without counting again.
   The pictures are made by tools/draft/july/storyart.py from July's own houses and props. They join the other months' through
   window.STORY_SCENES (read by scene() in ui/parts/story.js).
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Plain script, no network; ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  var W = 640, H = 360;
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function world(n) { return img('assets/world/' + n + '.png'); }
  function art(n) { return world('july-story-' + n); }
  function snip(n) { return img('assets/snippets/snip-m7-' + n + '.jpg'); }
  function sheet(id) { return img('assets/characters/char-' + id + '-walk.png'); }
  // asked for when July's files load, so the first look already has them
  ['bay', 'bar', 'deck', 'storm', 'quay', 'rail', 'slips', 'band', 'steamer', 'ferry'].forEach(art);
  ['june-story-bundnight', 'june-story-star'].forEach(world); ['eve-22', 'eve-26'].forEach(snip);
  ['shher', 'shhim', 'si-her', 'si-him', 'him', 'si-joe', 'si-bao', 'si-band1', 'si-band2', 'si-guest1', 'si-guest3', 'si-guest6', 'si-tang', 'si-pearl', 'si-mimi', 'shsix', 'shyi', 'sher', 'shsan', 'shsi'].forEach(sheet);

  // a sky of flat bands that melt into each other with rows of dots
  function sky(c, list, to) {
    var y = 0, h = Math.ceil(to / list.length);
    list.forEach(function (col, i) {
      R(c, col, 0, y, W, h + 1);
      if (i) { for (var x = 0; x < W; x += 4) { R(c, col, x + 2, y - 2, 2, 1); R(c, col, x, y - 4, 1, 1); R(c, list[i - 1], x, y, 2, 1); R(c, list[i - 1], x + 2, y + 2, 1, 1); } }
      y += h;
    });
  }
  // heaped clouds of flat pieces: light on top, shade underneath
  function cloud(c, x, y, s, cols) {
    [[-34, 4, 70, 8], [-24, -3, 46, 10], [-14, -9, 26, 10], [6, -6, 20, 9]].forEach(function (q) {
      R(c, cols[1], x + q[0] * s, y + q[1] * s, q[2] * s, q[3] * s); R(c, cols[2], x + q[0] * s + 2, y + q[1] * s - 2, q[2] * s - 6, 3); });
    R(c, cols[0], x - 32 * s, y + 9 * s, 64 * s, 3 * s);
  }
  function ripples(c, from, to, cols, t, n) {
    var s = still() ? 0 : t / 1000;
    for (var i = 0; i < n; i++) { var d = hash(i, 3), y = from + Math.pow(d, 1.4) * (to - from), w = 3 + d * 14, x = (hash(i, 9) * (W + 60) + s * (2 + d * 7)) % (W + 60) - 30; R(c, cols[i % cols.length], x, y, w, 1); }
  }
  // sunlight on the water: small crosses that come and go
  function glints(c, from, to, t, n, x0, x1) {
    for (var i = 0; i < n; i++) { if (!still() && Math.floor(t / 420 + i * 1.7) % 4) { continue; } if (still() && i % 3) { continue; }
      var x = x0 + hash(i, 21) * (x1 - x0), y = from + hash(i, 22) * (to - from); R(c, '#f8fffb', x - 1, y, 3, 1); R(c, '#f8fffb', x, y - 1, 1, 3); }
  }
  function gulls(c, t, n) {
    [[214, 66, 0], [250, 50, 400], [420, 58, 900], [116, 60, 300]].slice(0, n).forEach(function (g) {
      var s = still() ? 0 : t, x = g[0] + Math.sin(s / 3000 + g[2]) * 14, y = g[1] + Math.sin(s / 1700 + g[2]) * 4, up = Math.floor((s + g[2]) / 240) % 2;
      R(c, '#fffaf0', x - 1, y, 3, 2); R(c, '#fffaf0', x - 5, y - (up ? 2 : 0), 4, 1); R(c, '#fffaf0', x + 2, y - (up ? 2 : 0), 4, 1); R(c, '#6a6478', x - 6, y - (up ? 2 : -1), 1, 1); R(c, '#6a6478', x + 6, y - (up ? 2 : -1), 1, 1);
    });
  }
  // rain: a grey-blue wash first, then slanting lines, and rings where it lands
  function rain(c, t, wash, floor, n) {
    c.globalCompositeOperation = 'multiply'; R(c, wash, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
    var s = still() ? 0 : t / 1000;
    for (var i = 0; i < n; i++) {
      var v = 300 + hash(i, 2) * 160, y = (hash(i, 1) * 420 + s * v) % 420 - 30, x = hash(i, 4) * (W + 120) - y * 0.22, l = 7 + hash(i, 5) * 7;
      c.globalAlpha = 0.35 + hash(i, 6) * 0.35; for (var k = 0; k < l; k += 2) { R(c, '#dcecff', x - k * 0.22, y + k, 1, 2); }
    }
    for (i = 0; i < 70; i++) { var p = (s * 1.6 + hash(i, 7)) % 1, rx = (hash(i, 8) * 997 + Math.floor(s * 1.6 + hash(i, 7)) * 131) % W, ry = floor + hash(i, 9) * (H - floor), w = 2 + p * 7; c.globalAlpha = 0.6 * (1 - p); R(c, '#eaf4ff', rx - w / 2, ry, w, 1); if (p < 0.3) { R(c, '#ffffff', rx, ry - 3, 1, 2); } }
    c.globalAlpha = 1;
  }
  // a person from the walking sheets; row 0 is from the front, 1 to the left, 2 to the right, 3 from behind
  function person(c, id, row, x, feet, dark) {
    var im = sheet(id); if (!im) { return; }
    c.globalAlpha = 0.3; R(c, dark || '#3a2418', x - 11, feet - 3, 24, 3); R(c, dark || '#3a2418', x - 7, feet - 1, 18, 2); c.globalAlpha = 1;
    c.drawImage(im, 0, row * 64, 48, 64, Math.round(x) - 24, Math.round(feet) - 62, 48, 64);
  }
  function breathe(t, i) { return !still() && Math.floor(t / 900 + i * 0.7) % 4 === 0 ? 1 : 0; }
  function steam(c, x, y, t) { var s = still() ? 1 : t / 1000; for (var i = 0; i < 5; i++) { var a = (s * 0.5 + i * 0.2) % 1; c.globalAlpha = 0.55 * (1 - a); R(c, '#fffaf0', x + Math.sin(a * 6 + i) * 3, y - a * 22, 2 + a * 2, 2); } c.globalAlpha = 1; }
  // the letters on the arch, a little crooked like the board
  function sign(c, lines, x, y, h, k, ink) {
    if (!window.View || !View.pixText || !View.pixW) { return; }
    lines.forEach(function (s, i) {
      var full = View.pixW(s, k), at = x - (full >> 1);
      for (var j = 0; j < s.length; j++) { var lw = View.pixW(s[j], k), q = View.pixW(s.slice(0, j + 1), k) - lw; if (s[j] !== ' ') { View.pixText(c, s[j], at + q + lw / 2, y + h * (i + 0.5) / lines.length + (ink ? 0 : Math.round((at + q - x) * -0.026)), k, ink || '#2f5d73'); } }
    });
  }
  // a painted snippet, whole width; its middle stays above the words
  function paint(c, im, t, up) {
    var k = W / im.naturalWidth, h = im.naturalHeight * k, d = still() ? 0 : Math.min(6, t / 1500);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, Math.round(-up - d), W, Math.ceil(h) + 8); c.imageSmoothingEnabled = false;
    if (h - up < H) { R(c, '#1c1a2c', 0, h - up - d + 7, W, H); }
  }

  /* ---------- the opening ---------- */
  var NIGHT = ['#141a36', '#1a2044', '#222650', '#2e2c5c', '#3f3468', '#57406f', '#74507a'];
  function stars(c, t) { for (var i = 0; i < 70; i++) { R(c, still() || Math.floor(t / 600 + i) % 9 ? (i % 3 ? '#cfd6f0' : '#7a82b0') : '#7a82b0', hash(i, 1) * W, hash(i, 2) * 80, 1, 1); } }
  function nightsea(c, base) { [['#3f3468', 0, 6], ['#322c58', 6, 12], ['#28264c', 18, 24], ['#1e2040', 42, 200]].forEach(function (b) { R(c, b[0], 0, base + b[1], W, b[2]); }); }
  function smoke(c, x, y, t, cols) { var s = still() ? 1.4 : t / 1000; for (var i = 0; i < 9; i++) { var a = (s * 0.35 + i) % 9, r = 2 + a * 1.1; c.globalAlpha = Math.max(0, 0.7 - a * 0.08); R(c, cols[i % 2], x - a * 9 - r, y - a * 3 - r * 0.6, r * 2, r * 1.2); } c.globalAlpha = 1; }
  function wake(c, x, y, w, col, t) { var k = still() ? 0 : Math.floor(t / 260) % 3; for (var i = 0; i < 5; i++) { R(c, col, x - 3 - i * 3 + ((i + k) % 3), y + i * 2, w * (0.34 - i * 0.05) + 6, 1); R(c, col, x + w * 0.66 + i * 4 - ((i + k) % 3), y + i * 2, w * (0.34 - i * 0.05) + 6, 1); } }

  function leaving(c, t) {
    var im = world('june-story-bundnight'), T = t, i;
    sky(c, NIGHT, 151); stars(c, T); nightsea(c, 147);
    if (im) {
      c.drawImage(im, 0, 0, W, 150, 0, -3, W, 150);
      for (i = 0; i < 64; i++) { var lx = hash(i, 11) * W, n = 8 + hash(i, 12) * 34; for (var y = 0; y < n; y += 2) { c.globalAlpha = 0.7 * (1 - y / n); R(c, ['#ffd678', '#f58ab0', '#ffe9a0', '#7fd0b0', '#ff9a78', '#ffd678'][i % 6], lx + (still() ? (y >> 1) % 3 - 1 : Math.sin(y * 0.8 + T / 500 + i) * 1.6), 147 + y, 2, 1); } }
      c.globalAlpha = 1;
    }
    ripples(c, 152, 330, ['#5a4a80', '#2a284e', '#7a5a8a', '#1a1c3a'], T, 110);
    ship(c, Math.round(still() ? 210 : 150 + Math.min(150, T / 110)), 194, T, 0);
  }
  function ship(c, x, base, t, tilt) {
    var im = world('june-story-star'); if (!im) { return; }
    c.save(); c.translate(x + 150, base); if (tilt) { c.rotate(tilt); } c.translate(-x - 150, -base);
    smoke(c, x + 140, base - 152, t, ['#8a86a8', '#6a6690']);
    c.drawImage(im, x, base - im.naturalHeight); c.restore();
    if (!tilt) { c.globalAlpha = 0.5; R(c, '#141430', x + 8, base - 3, 276, 7); c.globalAlpha = 1; wake(c, x + 4, base + 1, 280, '#a89ac4', t); }
  }
  // Hong Kong: five children on the quay, and the ship going out behind them
  function quay(c, t) {
    var im = art('quay'), st = world('june-story-star'), i, x;
    sky(c, NIGHT, 151); stars(c, t); nightsea(c, 128);
    for (i = 0; i < W; i += 6) { var h = 8 + hash(Math.floor(i / 60), 4) * 22 + hash(i, 5) * 4; R(c, '#231f42', i, 130 - h, 6, h); if (hash(i, 6) > 0.45) { R(c, hash(i, 7) > 0.5 ? '#ffd678' : '#ffe9a0', i + 2, 126 - hash(i, 8) * (h - 6), 1, 1); } }
    ripples(c, 134, 172, ['#5a4a80', '#2a284e', '#7a5a8a'], t, 60);
    if (st) { x = still() ? 250 : 230 + Math.min(80, t / 160); c.globalAlpha = 0.96; c.imageSmoothingEnabled = false; c.drawImage(st, x, 156 - 106, 201, 106); c.globalAlpha = 1; wake(c, x + 4, 157, 190, '#a89ac4', t); }
    if (im) { c.drawImage(im, 0, 0); }
    [['shsix', 226], ['shyi', 262], ['sher', 296], ['shsan', 332], ['shsi', 366]].forEach(function (q, k) { person(c, q[0], 3, q[1], 203 - (!still() && Math.floor(t / 260 + k * 1.3) % 5 === 0 ? 3 : 0), '#15122a'); hand(c, q[1], 203, k, t, ['#c9ae88', '#a9bcd8', '#e6dcc0', '#d9705c', '#d98a3c'][k]); });
  }
  // a small hand in the air, waving
  function hand(c, x, feet, k, t, sleeve) {
    var a = still() ? (k % 3) - 1 : Math.round(Math.sin(t / 190 + k * 1.4) * 2), top = feet - (k > 2 ? 38 : 44), i, hx;
    for (i = 0; i < 11; i++) { hx = x + 8 + Math.round(i * 0.55 + a * i / 11); R(c, '#2a1c20', hx - 1, top + 12 - i, 5, 2); }
    for (i = 0; i < 11; i++) { hx = x + 8 + Math.round(i * 0.55 + a * i / 11); R(c, i < 8 ? sleeve || '#d8cdbc' : '#f0c9a0', hx, top + 12 - i, 3, 1); }
    hx = x + 14 + a; R(c, '#2a1c20', hx - 1, top - 1, 5, 5); R(c, '#f0c9a0', hx, top, 3, 3);
  }
  function storm(c, t) {
    var im = art('storm'), s = still() ? 0 : t / 1000, flash = !still() && (Math.floor(t / 90) % 53 === 4 || Math.floor(t / 90) % 53 === 6), i;
    sky(c, flash ? ['#7a90b8', '#8aa0c4', '#9ab0cc', '#a8bcd2'] : ['#0e1424', '#131b30', '#1a263e', '#22324c'], 170);
    for (i = 0; i < 16; i++) { var x = (hash(i, 31) * 760 + s * 9) % 760 - 60, y = 14 + hash(i, 32) * 62; cloud(c, x, y, 1.3 + hash(i, 33), flash ? ['#4a5a7c', '#66789c', '#8294b4'] : ['#0a0f1c', '#141d30', '#24324c']); }
    if (flash || still()) { var px = 470, py = 60; for (i = 0; i < 9; i++) { var nx = px + (hash(i, 40) - 0.5) * 22; for (var k = 0; k < 9; k++) { R(c, '#fffbe0', px + (nx - px) * k / 9, py + k, 2, 1); } px = nx; py += 9; } }
    ship(c, 176, 178 + (still() ? 0 : Math.sin(s * 1.3) * 7), t, still() ? -0.07 : Math.sin(s * 1.3 + 0.8) * 0.085);
    if (im) {   // the hills of water move past her in two layers
      var d = Math.round(Math.sin(s * 0.7) * 12), up = Math.round(Math.sin(s * 1.1) * 4);
      c.drawImage(im, 0, 126, W, 234, d - 12, 150 + up, W + 24, 234);
      for (i = 0; i < 26; i++) { var a = (s * 1.4 + hash(i, 50)) % 1; c.globalAlpha = 0.8 * (1 - a); R(c, '#cfe2ea', 190 + hash(i, 51) * 270 - a * 30, 176 - a * 30 * hash(i, 52), 2, 2); } c.globalAlpha = 1;
    }
    rain(c, t * 1.5, '#b0bcd8', 230, 220);
  }
  var MORNING = ['#7cc0ee', '#97d0f3', '#b3e0f6', '#cdedf8', '#e9f3e4', '#fbe9c8', '#fbdcae'];
  function morning(c, t) {
    var im, T = still() ? 0 : t;
    sky(c, MORNING, 96); [[120, 62, 1.1], [330, 48, 0.8], [30, 44, 0.7]].forEach(function (q) { cloud(c, q[0] + T / 1400, q[1], q[2], ['#a8cbe2', '#ecf5f8', '#ffffff']); });
    if ((im = art('bay'))) { c.drawImage(im, 0, 0); }
    glints(c, 108, 330, t, 26, 0, W);
    if ((im = art('bar'))) { c.drawImage(im, 0, 0); }
    if ((im = art('steamer'))) { c.globalAlpha = 0.32; R(c, '#5a4030', 62, 180, 262, 6); R(c, '#5a4030', 90, 186, 220, 3); c.globalAlpha = 1; for (var j = 0; j < im.naturalWidth; j += 8) { c.drawImage(im, j, 0, 8, im.naturalHeight, 39 + j, 180 - im.naturalHeight + Math.round(j / 38), 8, im.naturalHeight); }   /* she leans a little */ R(c, '#e0c096', 60, 180, 268, 3); R(c, '#ecd3aa', 74, 183, 240, 2); for (var i = 0; i < 26; i++) { R(c, i % 2 ? '#cfa678' : '#fbf1d6', 66 + hash(i, 61) * 256, 179 + hash(i, 62) * 5, 3, 1); } }
    person(c, 'shhim', 2, 372, 192); person(c, 'shher', 2, 398, 195);
    gulls(c, t, 4);
  }
  // the pier under its arch. who: [sheet, row, x]; blue: the first sky without a cloud
  function pier(c, t, who, o) {
    var im, T = still() ? 0 : t, i; o = o || {};
    if (o.blue) { sky(c, ['#3f93d8', '#4b9fdc', '#62b0e6', '#7cc0ee', '#97d0f3', '#b3e0f6', '#cdedf8'], 96); }
    else { sky(c, o.wet ? ['#6f8296', '#7f92a4', '#90a2b2', '#a2b3c0', '#b4c3cc'] : MORNING, 96); for (i = 0; i < (o.wet ? 13 : 4); i++) { cloud(c, (hash(i, 71) * 760 + T / 900) % 760 - 60, 24 + hash(i, 72) * (o.wet ? 44 : 32), (o.wet ? 1.4 : 0.8) + hash(i, 73) * 0.7, o.wet ? ['#5a6a7c', '#76889a', '#93a4b2'] : ['#a8cbe2', '#ecf5f8', '#ffffff']); } }
    if ((im = art('bay'))) { c.drawImage(im, 0, 0); }
    if (!o.wet) { glints(c, 104, 158, t, 22, 0, W); }
    if (o.ferry && (im = art('ferry'))) { var fx = Math.round(o.ferry === 2 || still() ? 14 : Math.min(14, -230 + t / 14)); c.globalAlpha = 0.35; R(c, '#1f5f96', fx + 8, 157, 204, 5); c.globalAlpha = 1; c.drawImage(im, fx, 160 - im.naturalHeight); wake(c, fx + 4, 158, 210, '#f8fffb', t); }
    if ((im = art('deck'))) { if (o.ferry) { c.drawImage(im, 0, 130, W, H - 130, 0, 130, W, H - 130); c.drawImage(im, 236, 60, 170, 70, 236, 60, 170, 70); } else { c.drawImage(im, 0, 0); } sign(c, ['WELCOME TO', 'SUNNY ISLAND'], 320, 98, 24, 1); sign(c, o.blue ? ['FERRY', 'NOW'] : ['FERRY', 'SOON'], 118, 143, 22, 1, '#dfe9e0'); }
    who.forEach(function (q, k) { person(c, q[0], q[1], q[2], (q[3] || 196) + breathe(t, k)); });
    if (o.tea) { steam(c, 492, 160, t); }
    if (o.wet) { rain(c, t, '#a4b4cc', 168, 190); }
    if (o.blue) { gulls(c, t, 3); }
  }
  var TEA = [['si-guest1', 0, 82, 196], ['si-tang', 2, 190, 200], ['si-guest6', 0, 230, 193], ['shhim', 2, 410, 198], ['shher', 2, 442, 199], ['si-joe', 1, 536, 200]];
  function opening(c, t, at, line) {
    line = String(line || '');
    if (/three o'clock|starts to rain/i.test(line)) { pier(c, t, TEA, { wet: true, tea: true }); }
    else if (/sign on the pier|captain|ferry is|Stay one|Everyone|Chloe doesn/i.test(line)) { pier(c, t, TEA, { tea: true }); }
    else if (/In the morning|green island/i.test(line)) { morning(c, t); }
    else if (/storm/i.test(line)) { storm(c, t); }
    else if (/Hong Kong|They are safe/i.test(line)) { quay(c, t); }
    else { leaving(c, t); }
  }

  /* ---------- the ending ---------- */
  function forgetting(c, t) {   // the band plays on, and Daniel stands beside it with his back to home
    var im = art('band'); if (im) { c.drawImage(im, 0, 96, W, 264, 0, 0, W, 264); for (var y = 264; y < H; y += 16) { c.drawImage(im, 0, 344, W, 16, y % 32 ? 0 : -40, y, W + 40, 16); } }
    [['si-band1', 0, 262], ['si-bao', 0, 320], ['si-band2', 0, 374]].forEach(function (q, k) { person(c, q[0], q[1], q[2], (k === 1 ? 199 : 190) - (!still() && Math.floor(t / 300 + k) % 3 === 0 ? 2 : 0), '#2a1c30'); });
    person(c, 'si-him', 0, 430, 198 + breathe(t, 2), '#2a1c30'); person(c, 'si-her', 2, 176, 200, '#2a1c30');
  }
  function wall(c, t) {
    var im = art('slips'), f = still() ? 0 : Math.floor(t / 170) % 4; if (!im) { return; } c.drawImage(im, 0, 0);
    if (f) { R(c, '#ffd664', 585 + (f % 2), 134 - f, 2, 4); }
    c.globalAlpha = 0.05 + (f % 2) * 0.03; for (var r = 90; r > 20; r -= 22) { R(c, '#ffd678', 586 - r, 130 - r * 0.8, r * 2, r * 1.6); } c.globalAlpha = 1;
  }
  // from the ferry: the pier gets small, and he stands at the end of it
  var out = { on: false, t: 0 };
  function goodbye(c, t, far) {
    var im = art('rail'), i, x; if (!out.on) { out.on = true; out.t = t; }
    if (im) { c.drawImage(im, 0, 0); }
    glints(c, 112, 200, t, 30, 0, W);
    person(c, 'him', 0, 320, 172 + breathe(t, 1), '#5a4032'); if (far) { hand(c, 320, 170, 0, t, '#2c3550'); }
    gulls(c, t, 3);
    for (i = 0; i < 6; i++) { R(c, i % 2 ? '#c8fbf0' : '#f8fffb', 250 + i * 6 - (still() ? 0 : Math.sin(t / 500 + i) * 3), 186 + i * 3, 150 - i * 8, 1); }
    // the ferry's white rail, and Chloe at it from behind
    for (x = 6; x < W; x += 42) { R(c, '#3a5068', x - 1, 172, 5, 44); R(c, '#dfe8ec', x, 172, 3, 44); R(c, '#ffffff', x, 172, 1, 44); }
    [182, 192, 202].forEach(function (y) { R(c, '#3a5068', 0, y + 2, W, 1); R(c, '#e8f0f2', 0, y, W, 2); });
    R(c, '#3a5068', 0, 168, W, 7); R(c, '#c98a52', 0, 169, W, 5); R(c, '#eab87e', 0, 169, W, 1); R(c, '#8a5a38', 0, 173, W, 1);
    R(c, '#3a5068', 0, 214, W, 2); R(c, '#8a5a38', 0, 216, W, 144); for (i = 0; i < 12; i++) { R(c, i % 2 ? '#c98a52' : '#bd7f49', 0, 217 + i * 12, W, 11); R(c, '#e0a468', 0, 217 + i * 12, W, 1); }
    person(c, 'si-her', 3, 208, 222 + breathe(t, 3), '#5a3a28');
  }
  function ending(c, t, at, line) {
    line = String(line || ''); var im;
    if (/"Go|find a boat|Call me|at seven/i.test(line)) { goodbye(c, t, /Call me|at seven/i.test(line)); return; }
    out.on = false;
    if (/ferry came|one seat/i.test(line)) { pier(c, t, [['si-joe', 3, 176, 192], ['si-mimi', 3, 214, 198], ['him', 3, 296, 197], ['si-her', 3, 344, 198], ['si-pearl', 3, 440, 200]], { blue: true, ferry: /one seat/i.test(line) ? 2 : 1 }); }
    else if (/packed|stood in the rain|sky gave/i.test(line) && (im = snip('eve-26'))) { paint(c, im, t, 16); }
    else if (/phone|messages|played them|noodles|remembered everything/i.test(line) && (im = snip('eve-22'))) { paint(c, im, t, 0); }
    else if (/Chloe wrote|never forgot/i.test(line)) { wall(c, t); }
    else if (/forgot/i.test(line)) { forgetting(c, t); }
    else { pier(c, t, [['si-guest1', 0, 82, 196], ['si-guest6', 0, 230, 193], ['si-him', 0, 388, 197], ['si-her', 0, 420, 198], ['si-joe', 1, 536, 200]], { wet: true, tea: true }); }
  }

  opening.big = ending.big = true;
  // story.js asks this list before its own SCENES, so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['7'] = opening; ALL['7-end'] = ending;
})();

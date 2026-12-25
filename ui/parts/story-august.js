/* The pictures of August's two story screens (plans/08-august/story.md, "Story screens"). Drawn at 640 x 360 (draw.big), whole pixels.
     '8'      the opening, "Seven o'clock": the ferry's one seat, Daniel small on the pier, the mist and the golden town, the ferry
              gone, the clock at seven, the same clock an hour later, the telephone booth, and Chloe in it with the receiver.
     '8-end'  the ending: eight strokes and the first night, the first morning, Two Bowls out of the mist, his beard and his two
              boots, Mrs Song with her suitcase, "You're late", the wedding, the train, one ticket, and the label on his wrist.
   The picture follows the words: each sentence is matched by what it says, so a sentence may be added without counting again.
   Most of it is the month's own art: the lake, the booth, the dock and the shore of the evening call (ui/parts/calldaniel.js draws
   them, CallDaniel.scene), the big clock of Wind the Clock, the platform of The Timetable, July's pier and ferry. The new pictures
   come from tools/draft/stillwater/storyart.py. They join the other months' through window.STORY_SCENES (scene() in ui/parts/story.js).
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Plain script, no network; ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  var W = 640, H = 360;
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = clamp(k, 0, 1); return 1 - (1 - k) * (1 - k); }
  function him() { var n = (window.CONFIG && CONFIG.boyfriendName) || 'Daniel'; return window.UI && UI.nice ? UI.nice(n) : n; }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function world(n) { return img('assets/world/' + n + '.png'); }
  function sheet(id) { return /^call-/.test(id) ? world('sw-' + id) : img('assets/characters/char-' + id + '-walk.png'); }
  // asked for when August's files load, so the first look already has them
  ['july-story-rail', 'july-story-ferry', 'prop-ferry', 'sw-call-lake', 'sw-call-night', 'sw-call-dock', 'sw-call-booth', 'sw-call-her', 'sw-call-him', 'sw-story-morning', 'sw-story-jettygold', 'sw-story-boots', 'sw-story-label', 'sw-story-hands', 'sw-story-island', 'sw-story-sea', 'july-prop-driftwood-chair', 'july-prop-luggage',
    'sw-windclock-square', 'sw-windclock-square-night', 'sw-timetable-back', 'sw-timetable-kit', 'sw-map-prop-board', 'sw-map-prop-pavilion', 'sw-map-prop-flags', 'sw-map-prop-planter', 'sw-map-prop-suitcase', 'sw-map-prop-twobowls', 'sw-map-tex-stone'].forEach(world);
  ['call-herwalk', 'call-himwalk', 'si-her', 'si-him', 'sw-her-scarf', 'sw-song', 'sw-ling', 'sw-iris', 'sw-paul', 'sw-conductor', 'sw-tan', 'sw-lin', 'sw-fan', 'sw-dot', 'sw-ho', 'sw-boy', 'sw-girl'].forEach(sheet);

  /* ---------- small things ---------- */
  // how long this picture has been up; a still shows the end of every movement
  var NOW = { key: '', t: 0 };
  function since(key, t) { if (NOW.key !== key) { NOW.key = key; NOW.t = t; } return still() ? 60000 : t - NOW.t; }
  function put(c, n, x, y, k) { var im = world(n); if (im) { c.drawImage(im, Math.round(x), Math.round(y), im.naturalWidth * (k || 1), im.naturalHeight * (k || 1)); } }
  // row: 0 to us, 1 left, 2 right, 3 away
  function person(c, id, row, x, feet, k, step, noShade) {
    var im = sheet(id); k = k || 2; if (!im) { return; }
    if (!noShade) { c.globalAlpha = 0.26; R(c, '#2a1c2a', x - 11 * k, feet - 2, 22 * k, 2 * k); R(c, '#2a1c2a', x - 7 * k, feet - 2 + 2 * k, 14 * k, k); c.globalAlpha = 1; }
    c.drawImage(im, (step || 0) * 48, row * 64, 48, 64, Math.round(x - 24 * k), Math.round(feet - 62 * k), 48 * k, 64 * k);
  }
  function breathe(t, n) { return still() ? 0 : Math.floor(t / 1000 + n * 0.37) % 4 === 0 ? 1 : 0; }
  // a hand up in the air, waving
  function wave(c, x, y, k, t, sleeve, side) { var w = still() ? 0 : Math.round(Math.sin(t / 170) * 2) * k; R(c, '#20142a', x - k, y - 9 * k, 5 * k, 14 * k); R(c, sleeve, x, y - 2 * k, 3 * k, 6 * k); R(c, '#e8a070', x, y - 5 * k, 3 * k, 3 * k); R(c, '#20142a', x - k + w, y - 13 * k, 5 * k, 6 * k); R(c, '#f4b888', x + w, y - 12 * k, 3 * k, 5 * k); }
  // bands of mist: k 1 thick, 0 gone; open 0..1 draws the two halves apart
  function mist(c, y0, y1, k, open, t, cols, until) {
    if (k <= 0) { return; }
    var n = 0; for (var y = y0; y < y1; y += 9, n++) {
      var drift = still() ? 0 : Math.sin(t / 3600 + n * 1.3) * 16; var al = clamp(k * (n % 2 ? 0.72 : 0.52), 0, 1); c.globalAlpha = al; c.fillStyle = cols[n % cols.length];
      for (var x = -40; x < W + 40; x += 20) { if (until) { c.globalAlpha = al * clamp((until - x) / 140, 0, 1); } var hh = 13 + Math.round((Math.sin(x / 61 + n * 2) + Math.sin(x / 27 + n)) * 4), s = x < W / 2 ? -1 : 1; c.fillRect(Math.round(x + drift + s * open * 420), y - (hh >> 1), 20, hh); }
    }
    c.globalAlpha = 1;
  }
  function glints(c, y0, y1, t, n, x0, x1, col) { for (var i = 0; i < n; i++) { if (!still() && Math.floor(t / 420 + i * 1.7) % 4) { continue; } if (still() && i % 3) { continue; } var x = x0 + hash(i, 21) * (x1 - x0), y = y0 + hash(i, 22) * (y1 - y0); R(c, col || '#fff6dc', x - 2, y, 5, 1); } }
  // clock hands: h in hours. Thick, dark, square-ended, like the town's own
  function hands(c, x, y, r, hour, k) {
    [[hour / 12, 0.54, 3], [hour % 1, 0.82, 2]].forEach(function (q) { var a = q[0] * Math.PI * 2 - Math.PI / 2, n = Math.ceil(r * q[1]); [['#fff0b0', 1], ['#2a1826', 0]].forEach(function (p) { for (var i = -Math.round(r * 0.12); i <= n; i++) { var w = Math.max(1, q[2] * k); R(c, p[0], x + Math.cos(a) * i - w / 2 + p[1] * k, y + Math.sin(a) * i - w / 2 + p[1] * k, w, w); } }); });
    var d = Math.max(2, 5 * k); R(c, '#2a1826', x - d / 2, y - d / 2, d, d); R(c, '#c99130', x - d / 4, y - d / 4, d / 2, d / 2);
  }
  function scene(c, name, st, t, dy) { if (!window.CallDaniel || !CallDaniel.scene) { put(c, 'sw-call-lake', 0, 0); return; } if (dy) { CallDaniel.scene(c, name, st, t); } c.save(); c.translate(0, dy || 0); CallDaniel.scene(c, name, st, t); c.restore(); }
  // a round picture with a brass edge
  function ring(c, x, y, r, inside) {
    [['#1c1218', 6], ['#c99130', 4], ['#f6cf4e', 2], ['#1c1218', 1]].forEach(function (q, i) { c.fillStyle = q[0]; c.beginPath(); c.arc(x - (i === 2 ? 1 : 0), y - (i === 2 ? 1 : 0), r + q[1], 0, 7); c.fill(); });
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); inside(); c.restore();
  }

  /* ---------- the opening ---------- */
  // sitting: her upper half comes down, her feet stay where they are
  function sitting(c, id, x, feet, k) { var im = sheet(id); if (!im) { return; } c.drawImage(im, 0, 50, 48, 14, Math.round(x - 24 * k), feet - 12 * k, 48 * k, 14 * k); c.drawImage(im, 0, 0, 48, 44, Math.round(x - 24 * k), feet - 54 * k, 48 * k, 44 * k); }
  function seat(c, t) {
    var a = since('seat', t), bob = still() ? 0 : Math.round(Math.sin(t / 900) * 1.4), go = Math.round(ease(a / 5200) * 26); put(c, 'july-story-rail', -106 - go, -6); R(c, '#4ab8c8', 520, -6, 120, 0); var im = world('july-story-rail'); if (im) { c.drawImage(im, 590, 0, 50, 360, 534 - go, -6, 140, 360); }
    glints(c, 120, 200, t, 22, 0, 330, '#f8fffb');
    person(c, 'si-him', 0, 214 - go, 172, 1, 0); wave(c, 222 - go, 134, 1, t, '#e0605c');
    // the ferry, close: her back deck, and on it one seat
    var f = world('prop-ferry'), fx = 296, fy = -74 + bob; if (f) { c.drawImage(f, fx, fy, 890, 432); }
    c.globalAlpha = 0.2; R(c, '#5a3420', fx + 62, fy + 246, 112, 8); c.globalAlpha = 1; put(c, 'july-prop-driftwood-chair', fx + 70, fy + 140, 2); sitting(c, 'si-her', fx + 114, fy + 250, 2); put(c, 'sw-map-prop-suitcase', fx + 168, fy + 204, 2);
    for (var i = 0; i < 5; i++) { R(c, i % 2 ? '#c8fbf0' : '#f8fffb', fx - 30 - i * 9 - (still() ? 0 : Math.sin(t / 420 + i) * 4), 186 + i * 5, 60 + i * 4, 2); }
  }
  // the pier gets small. The picture steps back in whole steps, the way the game's pictures do
  function away(c, t) {
    var a = since('away', t), k = [1.5, 1.25, 1, 0.8, 0.64, 0.5, 0.4, 0.32][Math.min(7, Math.floor(a / 720))], im = world('sw-story-island'), hy = 108, i;
    put(c, 'sw-story-sea', 0, 0); if (im) { c.drawImage(im, Math.round(320 - 320 * k), Math.round(hy - 108 * k), Math.round(640 * k), Math.round(210 * k)); }
    var fy = hy + 66 * k; if (k > 0.45) { person(c, 'si-him', 0, 320, fy, k, 0, true); wave(c, 320 + 8 * k, fy - 36 * k, k, t, '#e0605c'); } else { R(c, '#20142a', 318, fy - 9, 5, 10); R(c, '#e0605c', 319, fy - 6, 3, 4); R(c, '#e8a070', 319, fy - 8, 3, 2); }
    glints(c, 124, 190, t, 30, 0, W, '#f8fffb'); mist(c, 96, 150, clamp((a - 3400) / 5200, 0, 0.62), 0, t, ['#f4fbfa', '#dcecf0']);
    // the rail of the ferry, and Chloe with her hand up
    for (i = 6; i < W; i += 42) { R(c, '#3a5068', i - 1, 172, 5, 50); R(c, '#dfe8ec', i, 172, 3, 50); R(c, '#ffffff', i, 172, 1, 50); }
    [184, 196, 208].forEach(function (y) { R(c, '#3a5068', 0, y + 2, W, 1); R(c, '#e8f0f2', 0, y, W, 2); });
    R(c, '#3a5068', 0, 166, W, 9); R(c, '#c98a52', 0, 167, W, 7); R(c, '#eab87e', 0, 167, W, 2); R(c, '#8a5a38', 0, 172, W, 2); R(c, '#8a5a38', 0, 220, W, 140); for (i = 0; i < 12; i++) { R(c, i % 2 ? '#c98a52' : '#bd7f49', 0, 222 + i * 12, W, 11); R(c, '#e0a468', 0, 222 + i * 12, W, 1); }
    person(c, 'si-her', 3, 196, 228 + breathe(t, 3), 2); wave(c, 214, 156, 2, t, '#2cb4b4');
  }
  function town(c, t) {
    var a = since('town', t); put(c, 'sw-call-lake', 0, 0); glints(c, 176, 200, t, 16, 80, 160);
    mist(c, 20, 210, 1.15 - ease(a / 5200) * 1.05, ease((a - 900) / 5600), t, ['#fdeccc', '#f4dcb4', '#fff6dc']);
  }
  function gone(c, t) {
    var a = since('gone', t), k = ease(a / 9000), im = world('july-story-ferry'), z = k < 0.3 ? 0.8 : k < 0.6 ? 0.6 : k < 0.85 ? 0.45 : 0.32; put(c, 'sw-call-lake', 0, 0);
    if (im) { var w = Math.round(222 * z), h = Math.round(108 * z), x = 150 - k * 96, y = 196 - k * 18; c.save(); c.globalAlpha = 1 - k * 0.45; c.translate(Math.round(x + w / 2), 0); c.scale(-1, 1); c.drawImage(im, -Math.round(w / 2), Math.round(y - h), w, h); c.restore(); c.globalAlpha = 0.5; R(c, '#fff6dc', x + w * 0.2, y - 1, w * 1.1, 1); R(c, '#fff6dc', x + w * 0.5, y + 2, w, 1); c.globalAlpha = 1; }
    mist(c, 130, 190, 0.2 + k * 0.5, 0, t, ['#fdeccc', '#f4dcb4', '#fff6dc'], 300);
    put(c, 'sw-story-jettygold', 0, -16); c.globalAlpha = 0.24; R(c, '#5a3420', 312, 190, 60, 4); c.globalAlpha = 1; put(c, 'sw-map-prop-suitcase', 216, 146, 2); person(c, 'sw-her-scarf', 1, 308, 196, 2);
  }
  // the big clock. night 0..1; strokes: how many it has struck
  var FACE = [321, 339, 74];
  function clock(c, t, hour, night, strokes) {
    R(c, night > 0.5 ? '#2c2a4c' : '#c89a6c', 0, 200, W, 160); var up = -226, im = world('sw-windclock-square'), nt = world('sw-windclock-square-night'); if (im) { c.drawImage(im, 0, up); } if (night && nt) { c.globalAlpha = night; c.drawImage(nt, 0, up); c.globalAlpha = 1; }
    if (night > 0.3) { for (var i = 0; i < 60; i++) { var x = hash(i, 1) * W, y = 20 + hash(i, 2) * 130; if (x > 176 && x < 462) { continue; } if (!still() && Math.floor(t / 600 + i) % 7 === 0) { continue; } if (x > 460 && y > -20) { continue; } c.globalAlpha = night; R(c, i % 4 ? '#c8d4f4' : '#fae488', x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2); } c.globalAlpha = 1; }
    if (strokes) { var p = (strokes % 1), rr = FACE[2] + 8 + p * 60; c.strokeStyle = '#fff0b0'; c.globalAlpha = (1 - p) * 0.5; c.lineWidth = 3; c.beginPath(); c.arc(FACE[0], FACE[1] + up, rr, 0, 7); c.stroke(); c.globalAlpha = 1; }
    hands(c, FACE[0], FACE[1] + up, FACE[2], hour, 2);
  }
  function hour(c, t) { since('hour', t); scene(c, 'walk', { night: 0, at: t - 20000, px: 412, row: 2 }, t, -42); put(c, 'sw-map-prop-suitcase', 344, 150, 2); }
  function booth(c, t) { since('booth', t); scene(c, 'walk', { night: 0, at: t - 20000, px: 262, row: 1 }, t, -42); }
  function inside(c, t) {
    var a = since('inside', t), st = { night: 0, mood: a > 3200 ? 4 : 0, coins: 5 }; scene(c, 'booth', st, t, -14);
    if (a < 4200 && !still()) { var n = Math.floor(a / 260) % 4; for (var i = 0; i < n; i++) { for (var b = -0.75; b <= 0.75; b += 0.09) { R(c, '#f6cf4e', 264 - Math.cos(b) * (10 + i * 7), 136 + Math.sin(b) * (10 + i * 7), 2, 2); } } }
  }
  function opening(c, t, at, line) {
    line = String(line || '');
    if (/one seat/i.test(line)) { seat(c, t); } else if (/dot|waves/i.test(line)) { away(c, t); } else if (/mist/i.test(line)) { town(c, t); } else if (/Joe|gone/i.test(line)) { gone(c, t); }
    else if (/clock on the tower/i.test(line)) { since('seven', t); clock(c, t, 7, 0, 0); } else if (/hour later|still says/i.test(line)) { hour(c, t); } else if (/Call me/i.test(line)) { booth(c, t); } else if (/easy/i.test(line)) { inside(c, t); } else { town(c, t); }
  }

  /* ---------- the ending ---------- */
  function night(c, t) { var a = since('night', t), k = Math.min(8, a / 950); clock(c, t, 7 + Math.min(1, 0.94 + a / 12000), [0, 0, 0.25, 0.5, 0.75, 1, 1, 1, 1][Math.floor(k)], k < 8 ? k + 0.001 : 0); }
  function morning(c, t) {
    var a = since('morning', t), k = clamp((a - 600) / 5200, 0, 1); put(c, 'sw-call-night', 0, 0); c.globalAlpha = Math.round(k * 16) / 16; put(c, 'sw-story-morning', 0, 0); c.globalAlpha = 1; hands(c, 424, 89, 13, 6 + k * 0.4, 0.7);
    if (k > 0.4) { glints(c, 176, 206, t, 26, 60, 260, '#fffdf4'); birds(c, t, 3); } mist(c, 150, 200, 0.24 * k, 0, t, ['#fbeee6', '#f0e6ea']);
  }
  function birds(c, t, n) { [[196, 66, 0], [226, 54, 500], [512, 60, 900]].slice(0, n).forEach(function (g) { var s = still() ? 0 : t, x = g[0] + Math.sin(s / 3000 + g[2]) * 14, y = g[1] + Math.sin(s / 1700 + g[2]) * 4, up = Math.floor((s + g[2]) / 240) % 2; R(c, '#5a5470', x - 1, y, 3, 2); R(c, '#5a5470', x - 5, y - (up ? 2 : 0), 4, 1); R(c, '#5a5470', x + 2, y - (up ? 2 : 0), 4, 1); }); }
  function arrival(c, t) { var a = since('arrival', t); scene(c, 'dock', { at: 0, mood: a > 3000 ? 4 : 0 }, Math.min(a, 60000), -44); }
  // the dock with the boat tied up; who: [id, row, x]
  function dock(c, t, who) { scene(c, 'dock', { at: 0, off: 3, bare: 1 }, still() ? 9000 : 9000 + t, -36); who.forEach(function (q, i) { person(c, q[0], q[1], q[2], 178 + breathe(t, i) * 1, 2); }); }
  function beard(c, t) {
    since('beard', t); put(c, 'sw-story-morning', 0, 0); var im = world('sw-call-him'), n = still() ? 0 : t % 3900 < 130 ? 1 : 0;
    if (im) { c.drawImage(im, n * 215, 0, 215, im.naturalHeight, 352, 2, 215, im.naturalHeight); c.drawImage(im, n * 215, im.naturalHeight - 8, 215, 8, 352, 2 + im.naturalHeight, 215, 150); }
    ring(c, 190, 116, 76, function () { put(c, 'sw-story-boots', 90, 44); });
  }
  function behind(c, t) { var a = since('behind', t); dock(c, t, [['call-herwalk', 6, 150], ['call-himwalk', 1, 214]]); var x = 330 - Math.round(ease(a / 3000) * 44), step = !still() && a < 3000 ? Math.floor(a / 190) % 4 : 0; put(c, 'sw-map-prop-suitcase', x + 20, 124, 2); person(c, 'sw-ling', 1, x, 178, 2, step); }
  function late(c, t) {
    since('late', t); dock(c, t, [['sw-song', 2, 196], ['sw-ling', 1, 236]]); put(c, 'sw-map-prop-suitcase', 270, 124, 2);
    ring(c, 470, 98, 64, function () { put(c, 'sw-story-hands', 370, 14); }); if (window.CallDaniel && CallDaniel.heart) { CallDaniel.heart(c, 205, 38 - (still() ? 0 : Math.sin(t / 300) * 3)); }
  }
  function wedding(c, t) {
    since('wedding', t); var x, im; put(c, 'sw-story-morning', 90, -20); if ((im = world('sw-story-morning'))) { c.drawImage(im, 0, 0, 160, 360, -70, -20, 160, 360); } hands(c, 514, 69, 13, 10, 0.7);
    if ((im = world('sw-map-tex-stone'))) { for (x = 0; x < W; x += 256) { c.drawImage(im, 0, 0, 128, 90, x, 166, 256, 196); } } R(c, '#4c4448', 0, 158, W, 10); R(c, '#e8dec8', 0, 159, W, 4); R(c, '#a89a88', 0, 163, W, 3);
    put(c, 'sw-map-prop-pavilion', 122, -56, 2); put(c, 'sw-map-prop-flags', -20, 30, 2); put(c, 'sw-map-prop-flags', 340, 30, 2); put(c, 'sw-map-prop-planter', 96, 134, 2); put(c, 'sw-map-prop-planter', 398, 134, 2);
    person(c, 'sw-iris', 2, 246, 192, 2); person(c, 'sw-paul', 1, 298, 192, 2);
    [['sw-lin', 2, 40], ['sw-fan', 2, 88], ['sw-boy', 2, 144], ['sw-dot', 1, 404], ['call-herwalk', 5, 460], ['call-himwalk', 1, 512], ['sw-ling', 1, 566], ['sw-song', 1, 612]].forEach(function (q, i) { person(c, q[0], q[1], q[2], 198 + (i % 2) * 6 + breathe(t, i), 2); });
    for (var i = 0; i < 34; i++) { var s = still() ? i * 400 : t, y = (hash(i, 3) * 190 + s / (34 + i % 5 * 8)) % 196; R(c, ['#fbe0d2', '#f0b8ac', '#fffdf4'][i % 3], 60 + hash(i, 4) * 420 + Math.sin(s / 700 + i) * 10, y, 4, 3); }   // petals
    if (window.CallDaniel && CallDaniel.heart) { CallDaniel.heart(c, 262, 36 + (still() ? 0 : Math.sin(t / 320) * 3)); }
  }
  // the platform; near 0..1: how close the train is
  function platform(c, t, near, who) {
    put(c, 'sw-timetable-back', 0, -128); var kit = world('sw-timetable-kit'), k = 0.35 + near * 1.55, w = Math.round(60 * k), h = Math.round(72 * k), bx = 566 - near * 16, by = 96 + near * 112;
    if (kit) { for (var i = 0; i < 9; i++) { var s = still() ? i * 300 : t, a = (s / 900 + i / 9 * 3) % 3, q = 5 + a * 9 * (0.5 + near); c.globalAlpha = Math.max(0, 0.6 - a * 0.2); R(c, i % 2 ? '#fffaf0' : '#e4dcd4', bx - q + Math.sin(i * 2) * 8 + a * 8, by - h - a * 20 - q * 0.6, q * 2, q * 1.2); } c.globalAlpha = 1; c.drawImage(kit, 440, 300, 60, 72, Math.round(bx - w / 2), Math.round(by - h), w, h); }
    who.forEach(function (q, i) { person(c, q[0], q[1], q[2], 194 + breathe(t, i), 2); });
  }
  function chalk(c, s, x, y, px) { c.save(); c.font = px + 'px "Press Start 2P", "Jersey 15", monospace'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#1c2c28'; c.fillText(s, x + 2, y + 2); c.fillStyle = '#f8f4e4'; c.fillText(s, x, y); c.restore(); }
  function train(c, t) {
    var a = since('train', t); platform(c, t, ease(a / 5200), []); put(c, 'sw-map-prop-board', 60, 6, 2);
    if (still() || a > 700) { chalk(c, '3:15', 184, 80, 30); } if (still() || a > 2100) { chalk(c, 'YESTERDAY', 184, 116, 20); }
    person(c, 'sw-tan', 1, 424, 194, 2); person(c, 'call-herwalk', 7, 348, 196, 2);
  }
  function ticket(c, t) {
    since('ticket', t); platform(c, t, 1, [['call-herwalk', 4, 330], ['call-himwalk', 0, 398], ['sw-conductor', 1, 478]]);
    var x = 40, y = 58; c.save(); c.translate(0, still() ? 0 : Math.round(Math.sin(t / 700) * 2)); c.globalAlpha = 0.3; R(c, '#1c1218', x + 6, y + 8, 220, 104); c.globalAlpha = 1; R(c, '#20142a', x - 2, y - 2, 224, 104); R(c, '#f4e0a4', x, y, 220, 100); R(c, '#fdf5e2', x, y, 220, 3); R(c, '#fdf5e2', x, y, 3, 100); R(c, '#dfbe74', x, y + 96, 220, 4); R(c, '#dfbe74', x + 216, y, 4, 100);
    R(c, '#a04a38', x + 8, y + 8, 204, 3); R(c, '#a04a38', x + 8, y + 89, 204, 3); for (var i = 0; i < 9; i++) { R(c, '#20142a', x - 2, y + 4 + i * 11, 5, 5); R(c, '#20142a', x + 217, y + 4 + i * 11, 5, 5); }
    c.fillStyle = '#5a2a20'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '30px "Jersey 15", monospace'; c.fillText('STILLWATER', x + 110, y + 40); c.font = '34px "Jersey 15", monospace'; c.fillText('ONE SEAT', x + 110, y + 76); c.restore();
  }
  function luggage(c, t) { since('luggage', t); platform(c, t, 1, [['call-himwalk', 0, 190], ['call-herwalk', 6, 268], ['sw-conductor', 1, 392]]); put(c, 'sw-map-prop-suitcase', 96, 140, 2); put(c, 'july-prop-luggage', 26, 116, 2); }
  function label(c, t) {
    var a = since('label', t), im = world('sw-story-label'), y = still() ? 0 : Math.round((1 - ease(a / 700)) * -40); platform(c, t, 1, []); R(c, 'rgba(40,24,36,0.45)', 0, 0, W, H); if (im) { c.drawImage(im, 0, y - 2); }
    c.fillStyle = '#4a2418'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 32px "Andika", sans-serif'; var one = him() + '.', two = 'Belongs to Chloe.', n = still() ? 99 : Math.floor((a - 900) / 70); if (n > 0) { c.fillText(one.slice(0, n), 126, y + 94); } if (n > one.length + 4) { c.fillText(two.slice(0, n - one.length - 4), 126, y + 142); }
  }
  function ending(c, t, at, line) {
    line = String(line || '');
    if (/strikes eight/i.test(line)) { night(c, t); } else if (/morning comes/i.test(line)) { morning(c, t); } else if (/Two Bowls/i.test(line)) { arrival(c, t); } else if (/beard/i.test(line)) { beard(c, t); }
    else if (/suitcase/i.test(line)) { behind(c, t); } else if (/late/i.test(line)) { late(c, t); } else if (/marries|Iris/i.test(line)) { wedding(c, t); } else if (/train|board says/i.test(line)) { train(c, t); }
    else if (/ticket/i.test(line)) { ticket(c, t); } else if (/Luggage/i.test(line)) { luggage(c, t); } else if (/label|Belongs/i.test(line)) { label(c, t); } else { morning(c, t); }
  }

  opening.big = ending.big = true;
  // story.js asks this list before its own SCENES (its function scene), so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['8'] = opening; ALL['8-end'] = ending;
})();

/* The pictures of November's two story screens (plans/11-november/story.md, "Story screens"). Drawn at 640 x 360 (draw.big), whole pixels.
     '11'      the opening, "A room for two": the train stops in the snow, the hotel with its queue of travellers, the desk (one bed,
               one suitcase), the label on Daniel's wrist, the brass cart, the plain door of Lost Property at night, and one form with
               four empty squares.
     '11-end'  the ending, "He is my home": four stamps and the one she never saw, her month in four cards, the ring on the green
               felt, the cart that did not leave (her painted snippet), the last box, her own handwriting, the board with one line,
               and Old Street under the same snow.
   The picture follows the words: each sentence is matched by what it says, so a sentence may be added without counting again.
   The hotel's things are its own props (window.CX, places/the-crossing-kit.js); the rest is made by tools/draft/november/storyart.py.
   They join the other months' through window.STORY_SCENES (read by scene() in ui/parts/story.js).
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Plain script, no network, loaded only with November's files (levels/later.js); ?test=1 or reduced motion holds a still with
   everything already in it. */
(function () {
  'use strict';
  var W = 640, H = 360;
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function world(n) { return img('assets/world/' + n + '.png'); }
  function art(n) { return world('nov-story-' + n); }
  function bag(n) { return img('assets/bag/' + n + '.png'); }
  // somebody's sheet, and who stands in for them if it isn't there
  var OR = { 'cx-her': 'her', 'cx-him-label': 'him', 'cx-him': 'him', cxcarter: 'boutique-owner', cxhal: 'jo', cxpat: 'may', cxteller: 'clerk', cxsec: 'maid', cxmanager: 'general', 'sw-conductor': 'driver' };
  function sheet(id) { return img('assets/characters/char-' + id + '-walk.png') || (OR[id] ? img('assets/characters/char-' + OR[id] + '-walk.png') : null); }
  function prop(c, id, x, y, o, t) { if (window.CX && CX.draw) { CX.draw(c, id, x, y, o || {}, (still() ? 0 : t || 0) / 1000); } }
  function text(c, s, x, y, k, col) { if (window.View && View.pixText) { View.pixText(c, s, x, y, k, col); } }
  // asked for when November's files load, so the first look already has them
  ['hotel', 'form', 'last', 'stamps', 'label', 'street', 'pen'].forEach(art); ['room-cx-single', 'room-cx-double'].forEach(world); ['ring', 'label'].forEach(bag);
  ['cx-her', 'cx-him-label', 'cx-him', 'cxcarter', 'cxhal', 'cxpat', 'cxteller', 'cxsec', 'sw-conductor', 'cxpirate', 'cxhugh', 'cxli'].forEach(sheet); img('assets/snippets/snip-m11-eve-28.jpg');

  /* ---------- small helpers ---------- */
  // a sky of flat bands that melt into each other with rows of dots
  var NIGHT = ['#141c40', '#1a254e', '#22305c', '#2c3c6c', '#384a7c', '#46598a', '#566a98'];
  function sky(c, list, to) {
    var y = 0, h = Math.ceil(to / list.length);
    list.forEach(function (col, i) { R(c, col, 0, y, W, h + 1); if (i) { for (var x = 0; x < W; x += 4) { R(c, col, x + 2, y - 2, 2, 1); R(c, col, x, y - 4, 1, 1); R(c, list[i - 1], x, y, 2, 1); R(c, list[i - 1], x + 2, y + 2, 1, 1); } } y += h; });
  }
  function snow(c, t, n, to) {
    var s = still() ? 3 : t / 1000;
    for (var i = 0; i < n; i++) { var big = i % 5 === 0, v = (big ? 34 : 18) + hash(i, 3) * 14, y = (hash(i, 1) * (to + 10) + s * v) % (to + 10) - 5, x = ((hash(i, 2) * (W + 40) + Math.sin(s * 0.8 + i) * 8 + s * 5) % (W + 40)) - 20; R(c, i % 3 ? '#ffffff' : '#cfe0ea', x, y, big ? 3 : 2, big ? 3 : 2); }
  }
  // the dark of an evening laid over a picture, and warm light put back into it in steps
  function dusk(c, col) { c.globalCompositeOperation = 'multiply'; R(c, col, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  function glow(c, x, y, rx, ry, col, a) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = col; for (var i = 1; i <= 5; i++) { c.globalAlpha = a / 5; c.beginPath(); c.ellipse(x, y, rx * i / 5, ry * i / 5, 0, 0, 7); c.fill(); } c.restore(); }
  function person(c, id, row, x, feet, k, cut) {   // k: 1 or 2, how large; cut: how many of the 64 rows to show (somebody who sits)
    var im = sheet(id), h = cut || 64; if (!im) { return; } k = k || 1;
    if (!cut) { c.globalAlpha = 0.3; R(c, '#1c1024', x - 11 * k, feet - 3 * k, 24 * k, 3 * k); R(c, '#1c1024', x - 7 * k, feet - k, 18 * k, 2 * k); c.globalAlpha = 1; }
    c.imageSmoothingEnabled = false; c.drawImage(im, 0, row * 64, 48, h, Math.round(x) - 24 * k, Math.round(feet) - 62 * k, 48 * k, h * k);
  }
  function breathe(t, i) { return !still() && Math.floor(t / 900 + i * 0.7) % 4 === 0 ? 1 : 0; }
  function steam(c, x, y, t, k) { var s = still() ? 1 : t / 1000; for (var i = 0; i < 7; i++) { var a = (s * 0.35 + i / 7) % 1, r = (4 + a * 13) * (k || 1); c.globalAlpha = 0.5 * (1 - a); c.fillStyle = '#e4ecf4'; c.beginPath(); c.arc(Math.round(x + Math.sin(a * 5 + i) * 7 + a * 14), Math.round(y - a * 46 * (k || 1)), r, 0, 7); c.fill(); } c.globalAlpha = 1; }
  function twice(c, f) { c.save(); c.scale(2, 2); c.imageSmoothingEnabled = false; f(); c.restore(); }
  // a wall or a floor never moves: it is drawn once on its own canvas and kept, so a phone only copies it
  var KEPT = {};
  function kept(c, key, y, w, h, f) {
    var k = KEPT[key]; if (!k) { k = KEPT[key] = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); } c.drawImage(k, 0, y);
  }
  function rows(c, name, y, bottom) {
    if (!window.CX || !CX.floor) { return; }
    kept(c, name + y, y, W, bottom - y, function (k) { for (var j = 0; j * 32 < bottom - y; j++) { for (var x = 0; x < W; x += 32) { CX.floor(k, name, x, j * 32, x / 32, j + 3); } } });
  }
  function backdrop(c, wall, wh, floor, w, h, x0) {
    if (!window.CX || !CX.room) { R(c, '#23584b', 0, 0, w, h); return; }
    kept(c, [wall, wh, floor, w, h, x0].join(), 0, w, h, function (k) { CX.room(k, { W: w, H: h, wall: wall, wallH: wh, floor: floor, x0: x0 || 0, things: [], t: 0 }); });
  }
  function ease(a) { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); }
  // the painted snippet, filling the width, its lower part under the words
  function paint(c, im, t, up) {
    var k = W / im.naturalWidth, h = im.naturalHeight * k, d = still() ? 0 : Math.min(6, t / 1500);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, Math.round(-up - d), W, Math.ceil(h) + 8); c.imageSmoothingEnabled = false;
    if (h - up < H) { R(c, '#1c1a2c', 0, h - up - d + 7, W, H); }
  }
  // each sentence has its own clock, so a stamp falls or a pen writes when its sentence comes
  var CUT = { line: '', t: 0 };
  function since(t, line) { if (CUT.line !== line || t < CUT.t) { CUT.line = line; CUT.t = t; } return still() ? 1e6 : t - CUT.t; }

  /* ---------- the platform ---------- */
  function platform(c, t, x, o) {
    var h = art('hotel'); sky(c, NIGHT, 150); snow(c, t, 40, 120);
    if (h) { c.save(); c.globalAlpha = 0.75; c.imageSmoothingEnabled = true; c.drawImage(h, 0, 8, W, 164, 300, 62, 320, 82); c.drawImage(h, 0, 8, 440, 164, 620, 62, 220, 82); c.drawImage(h, 200, 8, 440, 164, 80, 62, 220, 82); c.restore(); c.imageSmoothingEnabled = false; }
    R(c, '#5f73a0', 0, 142, W, 10); R(c, '#8094c6', 0, 141, W, 2);
    rows(c, 'rail', 132, 164);
    prop(c, 'cx-buffer', 590, 162, {}, t);
    prop(c, 'cx-train', x, 163, { from: 0, w: 16 }, t);
    rows(c, 'stone', 164, H);
    R(c, '#f1d15a', 0, 170, W, 3); R(c, '#eef3f7', 0, 164, W, 3);
    dusk(c, '#98a0cc');
    [[96, 188], [560, 190]].forEach(function (q) { prop(c, 'cx-lamp', q[0], q[1], {}, t); glow(c, q[0] + 16, q[1] - 94, 74, 60, '#ffb860', 0.6); glow(c, q[0] + 16, q[1], 60, 12, '#ffb860', 0.5); });
    if (o && o.board) { prop(c, 'cx-board', 372, 186, { lines: o.board }, t); }
    steam(c, x + 60, 150, t, 1); steam(c, x + 380, 156, t + 700, 0.8);
  }
  function arrive(c, t, a) {
    var x = Math.round(24 + 620 * Math.pow(Math.max(0, 1 - a / 2600), 2)); platform(c, t, x);
    if (a > 2700) { person(c, 'sw-conductor', 0, 208, 188 + breathe(t, 2)); person(c, 'cx-her', 0, 304, 194 + breathe(t, 0)); person(c, 'cx-him-label', 0, 340, 194 + breathe(t, 1)); prop(c, 'cx-case', 356, 196, { v: 2 }, t); }
    snow(c, t + 5000, 70, H);
  }
  function hotel(c, t) {
    var im = art('hotel'); sky(c, NIGHT, 180); snow(c, t, 40, 110); if (im) { c.drawImage(im, 0, 0); }
    if (!still()) { for (var i = 0; i < 9; i++) { if (Math.floor(t / 700 + i * 2.3) % 7 === 0) { R(c, '#2a3560', [18, 138, 214, 244, 394, 484, 529, 574, 604][i], [98, 118, 97, 78, 98, 118, 98, 138, 118][i], 6, 10); } } }
    [[244, 36], [394, 36], [164, 56]].forEach(function (q, k) { steam(c, q[0], q[1], t + k * 900, 0.5); });
    person(c, 'cx-her', 3, 442, 196 + breathe(t, 0)); person(c, 'cx-him-label', 3, 474, 196 + breathe(t, 1)); prop(c, 'cx-case', 490, 198, { v: 2 }, t);
    snow(c, t + 5000, 80, H);
  }

  /* ---------- the desk ---------- */
  function desk(c, t, say) {
    twice(c, function () {
      backdrop(c, 'green', 72, 'marble', 320, 180); prop(c, 'cx-keys', 176, 70, {}, t); prop(c, 'cx-sconce', 146, 72, {}, t); prop(c, 'cx-sconce', 306, 72, {}, t); prop(c, 'cx-painting', 8, 74, { v: 3 }, t); prop(c, 'cx-palm', 88, 86, {}, t);
      person(c, 'cxcarter', 0, 214, 88 + (say && !still() && Math.floor(t / 260) % 3 === 0 ? -1 : 0)); prop(c, 'cx-reception', 112, 106, {}, t);
      person(c, 'cx-her', 3, 170, 126 + breathe(t, 0)); person(c, 'cx-him-label', 3, 138, 127 + breathe(t, 1));
      glow(c, 155, 34, 50, 40, '#ffb860', 0.3); glow(c, 315, 34, 50, 40, '#ffb860', 0.3);
    });
    if (!say) { return; }
    // what she says, in pictures: one narrow bed, one suitcase
    var bed = world('room-cx-single'), two = still() || say > 1500, w = two ? 176 : 92, x = 208, y = 40;
    R(c, '#2a1a12', x - 2, y + 2, w + 4, 74); R(c, '#2a1a12', x + 2, y - 2, w - 4, 82); R(c, '#fff8e6', x, y + 2, w, 74); R(c, '#fff8e6', x + 2, y, w - 4, 78);
    [[0, 14], [3, 11], [6, 8], [9, 5], [12, 2]].forEach(function (q) { R(c, '#2a1a12', x + w + q[0], y + 44 - (q[1] >> 1), 3, q[1] + 4); R(c, '#fff8e6', x + w - 2 + q[0], y + 46 - (q[1] >> 1), 3, q[1]); });
    text(c, '1', x + 16, y + 39, 3, '#781b29'); if (bed) { c.drawImage(bed, 80, 72, 84, 116, x + 32, y + 6, 48, 66); R(c, '#c99130', x + 32, y + 6, 48, 1); R(c, '#c99130', x + 32, y + 71, 48, 1); R(c, '#c99130', x + 32, y + 6, 1, 66); R(c, '#c99130', x + 79, y + 6, 1, 66); }
    if (two) { text(c, '1', x + 102, y + 39, 3, '#781b29'); c.save(); c.translate(x + 116, y + 68); c.scale(1.5, 1.5); prop(c, 'cx-case', 1, 2, { v: 2 }, 0); c.restore(); }
  }
  function wrist(c, t, a) {
    var im = sheet('cx-him-label'), lb = art('label'), y = still() ? 0 : Math.round(Math.sin(t / 900) * 2), k = ease(a / 700), x = 268 - Math.round((1 - k) * 90), i, q;
    twice(c, function () { backdrop(c, 'green', 112, 'marble', 320, 180); prop(c, 'cx-sconce', 2, 82, {}, t); prop(c, 'cx-sconce', 292, 82, {}, t); }); dusk(c, '#b0a2a0');
    glow(c, 20, 74, 90, 80, '#ffb860', 0.4); glow(c, 600, 74, 90, 80, '#ffb860', 0.4);
    if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, 48, 64, 24, -2, 192, 256); }
    if (!lb) { return; }
    c.globalAlpha = 0.35 * k; R(c, '#1c1024', x + 8, 62 + y, 292, 108); c.globalAlpha = k; c.drawImage(lb, x, 52 + y); c.globalAlpha = 1;
    // the red string, from the label's hole down to his wrist
    for (q = 0; q < 2; q++) { for (i = 0; i <= 90; i++) { var u = i / 90, sx = x + 27 + (164 - x - 27) * u, sy = 109 + y + (174 - 109 - y) * u + Math.sin(u * Math.PI) * (q ? 26 : 34); R(c, '#2a1a12', sx - 2, sy - 2, 5, 5); } }
    for (q = 0; q < 2; q++) { for (i = 0; i <= 90; i++) { u = i / 90; sx = x + 27 + (164 - x - 27) * u; sy = 109 + y + (174 - 109 - y) * u + Math.sin(u * Math.PI) * (q ? 26 : 34); R(c, i % 6 < 3 ? '#c23a3a' : '#a02a30', sx - 1, sy - 1, 3, 3); } }
  }
  function cart(c, t, a) {
    var x = Math.round(still() ? 150 : 104 + Math.min(100, a / 55)), roll = !still() && a < 5500, b = roll ? Math.floor(t / 150) % 2 : 0, hal = sheet('cxhal'), f = roll ? Math.floor(t / 170) % 4 : 0;
    twice(c, function () {
      backdrop(c, 'green', 82, 'marble', 320, 180); prop(c, 'cx-homewindow', 104, 80, {}, t); prop(c, 'cx-sconce', 74, 82, {}, t); prop(c, 'cx-sconce', 244, 82, {}, t); prop(c, 'cx-luglift', 280, 84, {}, t); prop(c, 'cx-palm', 246, 96, {}, t);
      person(c, 'cxcarter', 0, 26, 86); prop(c, 'cx-reception', -190, 100, {}, t); glow(c, 84, 44, 46, 40, '#ffb860', 0.3); glow(c, 254, 44, 46, 40, '#ffb860', 0.3);
      person(c, 'cx-her', 2, 72, 104 + breathe(t, 0));
      // he sits on the cart, very upright, among the suitcases
      prop(c, 'cx-cart', x, 108 - b, { load: 2 }, t); person(c, 'cx-him', 0, x + 48, 108 - b - 35 + 17, 1, 46);
      if (hal) { c.globalAlpha = 0.3; R(c, '#1c1024', x - 30, 107, 24, 3); c.globalAlpha = 1; c.drawImage(hal, (hal.naturalWidth >= (f + 1) * 48 ? f : 0) * 48, 128, 48, 64, x - 42, 48, 48, 64); }
    });
  }
  // a round clock on the wall
  function wallclock(c, x, y, r, h, m) {
    var i, a; c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); c.fillStyle = '#c99130'; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.fill(); c.fillStyle = '#fff2cc'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; R(c, '#3a2418', x + Math.sin(a) * (r - 2) - (i % 3 ? 0 : 1), y - Math.cos(a) * (r - 2) - (i % 3 ? 0 : 1), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    [[(h % 12 + m / 60) / 12, r * 0.5, 2], [m / 60, r * 0.78, 1]].forEach(function (q) { a = q[0] * 2 * Math.PI; for (i = 0; i < q[1]; i++) { R(c, '#3a2418', x + Math.sin(a) * i - (q[2] >> 1), y - Math.cos(a) * i - (q[2] >> 1), q[2], q[2]); } }); R(c, '#9c3340', x - 1, y - 1, 2, 2);
  }
  function lost(c, t, a) {
    twice(c, function () {
      backdrop(c, 'wood', 86, 'wood', 320, 180); prop(c, 'cx-pipes', 8, 84, {}, t); prop(c, 'cx-lostdoor', 148, 86, {}, t); wallclock(c, 203, 32, 11, 11, still() ? 57 : Math.min(59, 52 + a / 700)); prop(c, 'cx-smallwindow', 222, 84, {}, t);
      [['trunk', 14, 92, { v: 1 }], ['harp', 58, 93, {}], ['cases', 84, 95, {}], ['umbrellas', 188, 92, {}], ['armour', 214, 94, {}], ['trunk', 250, 93, { v: 4 }], ['case', 188, 98, { v: 2 }], ['helmet', 288, 97, {}], ['hatbox', 116, 97, {}]].forEach(function (q) { prop(c, 'cx-' + q[0], q[1], q[2], q[3], t); });
    });
    dusk(c, '#6a6ea6'); var k = still() ? 1 : 0.85 + Math.sin(t / 600) * 0.15;
    glow(c, 328, 176, 120 * k, 16, '#ffb050', 0.8); glow(c, 406, 64, 60, 50, '#ffd890', 0.35); glow(c, 508, 90, 80, 70, '#8fb0ff', 0.4);
  }

  /* ---------- the form ---------- */
  var SQ = [158, 242, 326, 410], INK = ['ROOM', 'BANK', 'RETURNS', 'MANAGER'];
  function form(c, t, a, stamped) {
    var im = art('form'), st = art('stamps'), i, k; if (!im) { R(c, '#23584b', 0, 0, W, H); return; } c.drawImage(im, 0, 0); if (bag('label')) { c.imageSmoothingEnabled = false; c.drawImage(bag('label'), 0, 0, 48, 48, 512, 122, 48, 48); }
    if (!stamped) { k = still() ? -1 : Math.floor(a / 900) - 1; if (k >= 0 && k < 4 && a % 900 < 640) { [[0, 0, 72, 2], [0, 64, 72, 2], [0, 0, 2, 66], [70, 0, 2, 66]].forEach(function (q) { R(c, '#f1c232', SQ[k] + q[0], 74 + q[1], q[2], q[3]); }); } return; }
    if (!st) { return; }
    for (i = 0; i < 4; i++) { stamp(c, st, i * 100, 100, SQ[i] - 14, 72, a - 500 - i * 650); }
    stamp(c, st, 400, 200, 266, 145, a - 3700);
  }
  function stamp(c, st, sx, w, x, y, a) { if (a < 0) { return; } var up = a < 110 ? Math.round((1 - a / 110) * 26) : 0; c.globalAlpha = up ? 0.6 : 1; c.drawImage(st, sx, 0, w, 70, x, y - up, w, 70); c.globalAlpha = 1; }
  function pen(c, x, y) { var im = art('pen'); if (im) { c.drawImage(im, Math.round(x) - 2, Math.round(y) - 98); } }
  var BOX = [[122, 71], [312, 71], [122, 101], [312, 101]], NAMEW = [[148, 238], [338, 392], [148, 228], [338, 426]];
  function choices(c, t, a) {
    var im = art('last'); if (im) { c.drawImage(im, 0, 0); }
    // the pen goes to husband, thinks, goes to luggage, and shakes its head
    var p = still() ? 0 : (a / 1000) % 7, s = p < 2.4 ? 0 : p < 3.2 ? ease((p - 2.4) / 0.8) : p < 6.2 ? 1 : 1 - ease((p - 6.2) / 0.8), wob = p > 1 && p < 2.2 || p > 4.2 && p < 5.8 ? Math.round(Math.sin(p * 16) * 3) : 0;
    pen(c, 136 + (326 - 136) * s + wob, 82 + 30 * s - Math.sin(s * Math.PI) * 26);
  }
  // her own hand: every letter as she would write it. Units: capitals are 10 high
  var LET = { H: [8.4, [[0, 0], [0.2, 10]], [[6.2, 0], [6, 10]], [[0, 5.2], [6, 4.8]]], e: [6.8, [[0.2, 7.2], [4.8, 6.6], [4.4, 4.9], [2.6, 4.1], [0.7, 5], [0, 7.2], [0.9, 9.3], [2.9, 10], [5.2, 9]]], i: [3.2, [[0.8, 4.4], [0.9, 10]], [[1, 1.6], [1.1, 2]]],
    s: [6, [[4.2, 5], [2.4, 4.1], [0.6, 5.2], [1.8, 6.8], [4, 8], [3.2, 9.8], [0.2, 9.5]]], m: [9.4, [[0, 4.2], [0.2, 10]], [[0.2, 6.2], [1.9, 4.3], [3.4, 5.2], [3.5, 10]], [[3.5, 6.2], [5.2, 4.3], [6.9, 5.2], [7.1, 10]]],
    y: [6.6, [[0, 4.2], [2.6, 9.4]], [[5.2, 4.2], [2.6, 9.8], [0.8, 13], [-1, 13]]], h: [6.6, [[0, 0], [0.1, 10]], [[0.1, 6.4], [2, 4.4], [4, 5.2], [4.3, 10]]], o: [6.8, [[2.6, 4.1], [0.6, 5.2], [0, 7.3], [1, 9.4], [2.8, 10], [4.8, 8.9], [5.1, 6.7], [4.1, 4.7], [2.6, 4.1]]], '.': [2, [[0.4, 9.6], [0.8, 10]]], ' ': [4.6] };
  function writing(s, x, y, k) { var out = []; s.split('').forEach(function (ch) { var L = LET[ch]; for (var i = 1; i < L.length; i++) { out.push(L[i].map(function (p) { return [x + (p[0] + (10 - p[1]) * 0.12) * k, y + (p[1] - 10) * k]; })); } x += L[0] * k; }); return out; }
  // draws the strokes one after the other, as far as `left` px of ink; answers where the pen is
  function ink(c, strokes, left, w, col) {
    var at = null; strokes.some(function (S) {
      for (var i = 1; i < S.length; i++) { var a = S[i - 1], b = S[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(d, left), j; for (j = 0; j <= n; j += 1) { R(c, col, a[0] + (b[0] - a[0]) * j / d - w / 2, a[1] + (b[1] - a[1]) * j / d - w / 2, w, w); } at = [a[0] + (b[0] - a[0]) * n / d, a[1] + (b[1] - a[1]) * n / d]; left -= d; if (left <= 0) { return true; } }
      left -= 9; return left <= 0; });
    return at;
  }
  var CROSS = NAMEW.map(function (q, i) { var y = BOX[i][1] + 10; return [[q[0] - 4, y + 2], [q[0] + (q[1] - q[0]) * 0.4, y - 1], [q[1] + 6, y + 1]]; }), HOME = writing('He is my home.', 146, 182, 4.1);
  function own(c, t, a) {
    var im = art('last'), p, q; if (im) { c.drawImage(im, 0, 0); }
    p = ink(c, CROSS, a * 0.42 + 1, 3, '#9c3340'); q = a > 1500 ? ink(c, HOME, (a - 1500) * 0.36, 4, '#22366e') : null; p = q || p;
    if (p) { if (a > 9000) { p = [548, 176]; } pen(c, p[0], p[1]); }
  }

  /* ---------- the ending ---------- */
  function card(c, x, y, k, f) {   // one card of her month: 140 x 122 inside a cream edge
    if (k <= 0) { return; } var d = Math.round((1 - ease(k)) * 24); y += d;
    c.save(); c.globalAlpha = Math.min(1, k * 1.5) * 0.4; R(c, '#1c0a10', x + 4, y + 5, 148, 134); c.globalAlpha = Math.min(1, k * 1.5); R(c, '#2a1a12', x - 1, y - 1, 150, 136); R(c, '#fbf1dc', x, y, 148, 134);
    c.beginPath(); c.rect(x + 5, y + 5, 138, 124); c.clip(); c.translate(x + 5, y + 5); f(); c.restore();
  }
  function month(c, t, a) {
    rows(c, 'carpet', 0, H); dusk(c, '#c4a4a8'); var n = function (i) { return still() ? 1 : (a - 200 - i * 700) / 450; };
    card(c, 14, 50, n(0), function () { var im = world('room-cx-double'); if (im) { c.drawImage(im, 18, 60, 138, 124, 0, 0, 138, 124); } });
    card(c, 170, 42, n(1), function () { backdrop(c, 'marble', 74, 'marble', 160, 140, 6); person(c, 'cxteller', 0, 70, 92); prop(c, 'cx-bankdesk', 6, 112, {}, t); person(c, 'cx-her', 3, 70, 134); });
    card(c, 326, 50, n(2), function () { backdrop(c, 'green', 66, 'carpet', 160, 140); prop(c, 'cx-years', 22, 66, { year: 1937 }, t); person(c, 'cxpat', 0, 40, 86); prop(c, 'cx-returns', -60, 106, {}, t); person(c, 'cxhugh', 3, 100, 132); person(c, 'cxpirate', 3, 30, 134); });
    card(c, 482, 42, n(3), function () {   // four Fridays, all crossed out, and the Manager's stamp in the end
      R(c, '#e3d3ae', 0, 0, 140, 126); for (var i = 0; i < 4; i++) { var x = 7 + (i % 2) * 64, y = 5 + (i >> 1) * 59, on = still() || a > 2600 + i * 420;
        R(c, '#8a6a48', x + 2, y + 3, 60, 54); R(c, '#2a1a12', x - 1, y - 1, 62, 56); R(c, '#fffaf0', x, y, 60, 54); R(c, '#9c3340', x, y, 60, 14); text(c, 'FRIDAY', x + 30, y + 7, 1, '#fff6e0'); text(c, String([5, 12, 19, 26][i]), x + 30, y + 34, 3, '#4a3226');
        if (on) { ink(c, [[[x + 14, y + 20], [x + 46, y + 48]], [[x + 46, y + 20], [x + 14, y + 48]]], 999, 2, '#b8323c'); } }
      if (art('stamps') && (still() || a > 4700)) { c.fillStyle = 'rgba(255,250,240,.86)'; c.beginPath(); c.arc(70, 64, 33, 0, 7); c.fill(); stamp(c, art('stamps'), 300, 100, 20, 29, still() ? 999 : a - 4700); }
    });
  }
  function ring(c, t, a) {
    twice(c, function () {
      backdrop(c, 'green', 66, 'carpet', 320, 180); prop(c, 'cx-years', 20, 66, { year: 751 }, t); prop(c, 'cx-years', 116, 66, { year: 1102 }, t); prop(c, 'cx-years', 212, 66, { year: -599 }, t);
      person(c, 'cxpat', 0, 92, 86 + breathe(t, 1)); prop(c, 'cx-returns', 24, 106, { ring: true }, t); person(c, 'cx-her', 3, 98, 128 + breathe(t, 0)); person(c, 'cx-him', 3, 62, 129 + breathe(t, 2));
    });
    // close: the ring on the green felt
    var im = bag('ring'), x = 428, y = 44, k = ease((a - 500) / 500), g; if (k <= 0) { return; } c.save(); c.globalAlpha = k;
    R(c, '#1c0a10', x + 5, y + 6, 160, 136); R(c, '#2a1a12', x - 6, y - 6, 164, 140); R(c, '#c99130', x - 5, y - 5, 162, 138); R(c, '#f6cf4e', x - 5, y - 5, 162, 1); R(c, '#2a1a12', x - 1, y - 1, 154, 130);
    R(c, '#1d5a45', x, y, 152, 128); for (g = 0; g < 260; g++) { R(c, g % 2 ? '#23684f' : '#184c3a', x + hash(g, 7) * 150, y + hash(g, 8) * 126, 2, 1); }
    c.globalAlpha = 0.35 * k; R(c, '#0c231d', x + 38, y + 94, 88, 10); c.globalAlpha = k; if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, 48, 48, x + 28, y + 14, 96, 96); }
    g = still() ? 2 : Math.floor(t / 160) % 14; if (g < 5) { var s = [1, 3, 5, 3, 1][g]; R(c, '#ffffff', x + 96 - s, y + 36, s * 2 + 1, 1); R(c, '#ffffff', x + 96, y + 36 - s, 1, s * 2 + 1); } c.restore();
  }
  function board(c, t) {
    sky(c, NIGHT, 184); R(c, '#6a7cb0', 0, 184, W, 180); R(c, '#dbe5f6', 0, 182, W, 3); snow(c, t, 40, 184);
    twice(c, function () { prop(c, 'cx-clock', 212, 172, { h: 0, m: 0 }, t); });
    // everything goes dark but the clock's own face
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.moveTo(609, 122); c.arc(552, 122, 57, 0, 7, true); c.clip('evenodd'); dusk(c, '#a4a8d4'); c.restore(); glow(c, 552, 122, 110, 100, '#ffd890', 0.4);
    twice(c, function () { prop(c, 'cx-board', 12, 172, { lines: [['2026', 'Old Street', '2']], h: 0, m: 0 }, t); });
    [106, 320].forEach(function (x) { glow(c, x, 74, 70, 34, '#ffb860', 0.35); }); snow(c, t + 5000, 80, H);
  }
  function home(c, t, a) {
    if (a < 3400) { platform(c, t, 24, null); person(c, 'sw-conductor', 0, 262, 188); person(c, 'cx-her', 3, 206, 188 + breathe(t, 0)); person(c, 'cx-him-label', 3, 174, 188 + breathe(t, 1)); prop(c, 'cx-case', 126, 190, { v: 2 }, t); snow(c, t + 5000, 70, H); if (a > 3000) { c.globalAlpha = (a - 3000) / 400; R(c, '#141c40', 0, 0, W, H); c.globalAlpha = 1; } return; }
    var im = art('street'); sky(c, NIGHT, 190); snow(c, t, 40, 110); if (im) { c.drawImage(im, 0, 0); }
    person(c, 'cx-her', 3, 336, 197 + breathe(t, 0)); person(c, 'cx-him-label', 3, 304, 197 + breathe(t, 1)); prop(c, 'cx-case', 352, 198, { v: 2 }, t); steam(c, 254, 14, t, 0.6); snow(c, t + 5000, 90, H);
    if (a < 3900) { c.globalAlpha = 1 - (a - 3400) / 500; R(c, '#141c40', 0, 0, W, H); c.globalAlpha = 1; }
  }

  function opening(c, t, at, line) {
    line = String(line || ''); var a = since(t, line); c.imageSmoothingEnabled = false;
    if (/four stamps|one form/i.test(line)) { form(c, t, a, false); }
    else if (/midnight|Lost Property/i.test(line)) { lost(c, t, a); }
    else if (/porter|brass cart/i.test(line)) { cart(c, t, a); }
    else if (/label|wrist/i.test(line)) { wrist(c, t, a); }
    else if (/single room|piece of luggage/i.test(line)) { desk(c, t, Math.max(1, a)); }
    else if (/desk|name at once/i.test(line)) { desk(c, t, 0); }
    else if (/hotel|travellers/i.test(line)) { hotel(c, t); }
    else { arrive(c, t, a); }
  }
  // the ending's longest sentence takes three lines, so its papers lie a little higher
  function up(c, f, t, a, x) { var im = art('form'); if (im) { c.drawImage(im, 0, 0); } c.save(); c.translate(0, -9); f(c, t, a, x); c.restore(); }
  function ending(c, t, at, line) {
    line = String(line || ''); var a = since(t, line), im; c.imageSmoothingEnabled = false;
    if (/^(Nobody|I am)$/.test(line)) { platform(c, t, 24, null); snow(c, t + 5000, 70, H); return; }   // day 30's talk on the platform (pickup.js, boat: true)
    if (/my home|own hand/i.test(line)) { up(c, own, t, a); }
    else if (/tick/i.test(line)) { up(c, choices, t, a); }
    else if (/got on the train|snowing there/i.test(line)) { home(c, t, a); }
    else if (/midnight|board showed/i.test(line)) { board(c, t); }
    else if (/porter|longest sentence/i.test(line) && (im = img('assets/snippets/snip-m11-eve-28.jpg'))) { paint(c, im, t, 20); }
    else if (/\bring\b|long way to go/i.test(line)) { ring(c, t, a); }
    else if (/changed the room|account|Fridays/i.test(line)) { month(c, t, a); }
    else { up(c, form, t, a, true); }
  }

  opening.big = ending.big = true;
  // story.js asks this list before its own SCENES, so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['11'] = opening; ALL['11-end'] = ending;
})();

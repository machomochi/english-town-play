/* The pictures of April's story screens and of three of its nights (plans/04-april/story.md), drawn by code, 640 x 360
   (fn.big: ui/parts/story.js gives them a canvas twice as fine, so Chang'an's own drawings and people fit pixel for pixel).
     '4'        the opening, by sentence: she wakes on a straw mat · the gate in the morning · forty soldiers · the script
     '4-end'    the ending: the ride over the canal bridge · the splash · the old boat · Lady Wei on the wall · away at dawn
     '4-garden' day 29, late: Lady Wei under the willow (ui/parts/pickup.js, the rows played in bed)
     '4-boat'   day 30: no mat tonight, the boat on the canal
     '4-frame'  the photo of her and her dad, here on the maids' wooden chest beside an oil lamp
   Each is fn(c, t, k, sentence): the sentence being read picks the picture.
   What matters stays between y 36 and y 194 and x 80 and 560: a phone crops the top, a tablet the sides, and the words
   cover the rest. Uses the kit in places/changan-kinds.js and changan-props.js; without it a picture keeps its sky and ground.
   Plain script, loaded only with April's files (levels/later.js). ?test=1 or reduced motion holds a still. */
(function () {
  'use strict';
  var W = 640, H = 360, K = '#2a1a12';
  var S = window.STORY_SCENES = window.STORY_SCENES || {};
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function bands(c, list) { var y = 0; list.forEach(function (b) { R(c, b[0], 0, y, W, b[1]); y += b[1]; }); }
  function disc(c, cx, cy, r, col) { for (var dy = -r; dy <= r; dy++) { var dx = Math.round(Math.sqrt(r * r - dy * dy)); R(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  function oval(c, cx, cy, rx, ry, col) { for (var dy = -ry; dy <= ry; dy++) { var dx = Math.round(rx * Math.sqrt(1 - dy * dy / (ry * ry + .01))); R(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  function glow(c, x, y, r) { [r, Math.round(r * .72), Math.round(r * .46)].forEach(function (q) { disc(c, x, y, q, 'rgba(255,196,100,.10)'); }); }
  function rnd(i, s) { var v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
  function kit() { return window.CAK; }

  /* ---------- the people: their walking sheets, 48 x 64 a frame, rows down, left, right, up ---------- */
  var SHEET = {}, ROW = { down: 0, left: 1, right: 2, up: 3 };
  function sheet(id) { if (!SHEET[id]) { try { SHEET[id] = new Image(); SHEET[id].src = 'assets/characters/char-tang-' + id + '-walk.png'; } catch (e) { return null; } } var im = SHEET[id]; return im && im.complete && im.naturalWidth ? im : null; }
  ['her', 'her-bed', 'him', 'him-bare', 'soldier', 'feng', 'ladywei', 'qiao'].forEach(sheet);
  // Chloe in the clothes she picked in her wardrobe (js/core/actors.js has those pictures already)
  function picked() { var id = window.Actors && Actors.costume && Actors.costume('her'); return id && window.View && View.img ? View.img('assets/characters/char-' + id + '-walk.png') : null; }
  // who stands with their feet at (x, y); o: {f: frame, s: whole-number size, rows: how many rows of the sprite from the top, shadow}
  function who(c, id, dir, x, y, o) {
    o = o || {}; var im = (id === 'her' && picked()) || sheet(id), s = o.s || 1, n = o.rows || 64; if (!im) { return; }
    if (o.shadow !== false && n === 64) { oval(c, x, y - 1, 13 * s, 4 * s, 'rgba(42,26,18,.32)'); }
    c.imageSmoothingEnabled = false;
    c.drawImage(im, (o.f || 0) * 48, ROW[dir] * 64, 48, n, x - 24 * s, y - 63 * s, 48 * s, n * s);
  }
  // a drawing made once: the still part of a picture
  var KEPT = {};
  function kept(c, key, fn) { var cv = KEPT[key]; if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; var k = cv.getContext('2d'); k.imageSmoothingEnabled = false; try { fn(k); } catch (e) { if (window.console) { console.warn('story-april', key, e); } } if (!kit() || !CAK.treesReady || CAK.treesReady()) { KEPT[key] = cv; } } c.drawImage(cv, 0, 0); }   // drawn again until the painted trees are here
  function build(c, ca, x, foot, o, lit) { var A = kit(); if (!A) { return; } c.save(); c.translate(x, foot); A.building(c, Object.assign({ id: 'story', ca: ca, x: 0, y: 0, w: 6, h: 4, dx: 3 }, o), !!lit); c.restore(); }
  function prop(c, id, x, foot, w, h, o, t) { var P = window.Props && Props.defs && Props.defs[id]; if (!P || !P.draw) { return; } c.save(); c.translate(Math.round(x), Math.round(foot)); try { P.draw(c, w || 32, h || 32, Object.assign({ x: 0, y: 0, w: (w || 32) / 32, h: (h || 32) / 32 }, o), t || 0); } catch (e) {} c.restore(); }

  /* ---------- skies and grounds ---------- */
  var MORNING = [['#8fb8d0', 40], ['#a8c8d4', 26], ['#c8d8d0', 24], ['#e8dcc0', 24], ['#f4dcb0', 246]];
  var DAWN = [['#5a5a88', 36], ['#806a92', 22], ['#b07a90', 20], ['#d89484', 18], ['#f0b480', 18], ['#f8d29a', 246]];
  var NIGHT = [['#12162e', 60], ['#181e3c', 40], ['#20284a', 36], ['#2a3458', 224]];
  function stars(c, t, n) { for (var i = 0; i < n; i++) { var on = still() || (Math.floor(t / 700) + i) % 6; if (on) { R(c, i % 4 ? '#e8e0c0' : '#ffffff', rnd(i, 1) * W, rnd(i, 2) * 110, i % 5 ? 1 : 2, i % 5 ? 1 : 2); } } }
  function moon(c, x, y) { disc(c, x, y, 15, 'rgba(240,230,190,.10)'); disc(c, x, y, 10, '#f4ecc8'); disc(c, x + 3, y - 1, 2, '#dccf9e'); disc(c, x - 3, y + 4, 1, '#dccf9e'); }
  function earth(c, y, night) {
    var a = night ? ['#4a4250', '#564c58', '#3c3646', '#332e3e'] : ['#d9b987', '#e6cb9c', '#c2a06c', '#ad8a58'], i;
    R(c, a[0], 0, y, W, H - y); R(c, a[2], 0, y, W, 2);
    for (i = 0; i < 260; i++) { var yy = y + 4 + rnd(i, 3) * (H - y - 6); R(c, i % 3 ? a[1] : a[2], rnd(i, 4) * W, yy, 3 + rnd(i, 5) * 7, 1); }
    for (i = 0; i < 26; i++) { R(c, a[3], rnd(i, 6) * W, y + 6 + rnd(i, 7) * (H - y - 10), 2, 2); }
  }
  function far(c, y, night) {   // the roofs of the other wards, small and pale, and the pagoda over them
    var a = night ? ['#1c2440', '#222c4a'] : ['#a89a94', '#b8a89a'], i, x = -10;
    for (i = 0; x < W; i++) { var w = 40 + rnd(i, 8) * 46, h = 10 + rnd(i, 9) * 12; R(c, a[1], x + 6, y - h, w - 12, h); R(c, a[0], x, y - h - 5, w, 6); R(c, a[0], x + 6, y - h - 9, w - 12, 5); x += w + 4; }
  }
  function water(c, y, t, night) {
    var a = night ? ['#1c3048', '#26405c', '#3a5a78', '#142438'] : ['#4f8fae', '#5c9cb8', '#9ccad6', '#3a708e'], i;
    R(c, a[0], 0, y, W, H - y); R(c, a[3], 0, y, W, 3);
    for (i = 0; i < 90; i++) { var yy = y + 5 + rnd(i, 11) * (H - y - 6), dx = still() ? 0 : Math.round(t / 260 + i * 7) % 24; R(c, i % 4 ? a[1] : a[2], (rnd(i, 12) * W + dx) % W, yy, 8 + rnd(i, 13) * 18, 1); }
  }

  /* ---------- a horse from the side, trotting to the right; the rider is a soldier's own sprite from the hips up ---------- */
  function horse(c, x, y, n, step) {   // y: the hooves; about 60 wide, its back 34 up
    var A = [['#8a5230', '#a86a40', '#64381f', '#2a1a14'], ['#5e3a26', '#7a5036', '#432818', '#1e1210'], ['#b89a78', '#d4b896', '#8e7252', '#5e4632']][n % 3], a = A[0], L = A[1], D = A[2], M = A[3];
    R(c, 'rgba(42,26,18,.3)', x - 26, y - 1, 56, 3);
    var g = step ? [[-20, 2], [-13, -2], [12, 3], [19, -1]] : [[-19, 0], [-14, 1], [13, 0], [18, 1]];
    g.forEach(function (q, i) { var lx = x + q[0] + q[1], up = step && i % 2 ? 2 : 0; R(c, K, lx - 1, y - 18, 7, 18 - up); R(c, i % 2 ? D : a, lx, y - 18, 5, 15 - up); R(c, M, lx, y - 3 - up, 5, 3); });
    // tail, body, neck, head
    R(c, K, x - 31, y - 34, 8, 20); R(c, M, x - 30, y - 33, 6, 18); R(c, M, x - 32, y - 20, 4, 8);
    R(c, K, x - 26, y - 36, 50, 21); R(c, K, x - 24, y - 37, 46, 23); R(c, a, x - 25, y - 35, 48, 19); R(c, L, x - 23, y - 36, 44, 4); R(c, D, x - 23, y - 19, 44, 4);
    for (var j = 0; j < 17; j++) { var nx = x + 32 - j, ny = y - 50 + j, nw = 11 + (j >> 1); R(c, K, nx - 2, ny - 1, nw + 3, 3); }   // the neck leans forward, wide at the shoulder
    for (j = 0; j < 17; j++) { nx = x + 32 - j; ny = y - 50 + j; nw = 11 + (j >> 1); R(c, a, nx - 1, ny, nw, 2); R(c, L, nx + 4, ny, 3, 2); R(c, M, nx - 3, ny - 2, 5, 3); }
    R(c, K, x + 28, y - 55, 17, 13); R(c, K, x + 40, y - 50, 14, 11); R(c, a, x + 29, y - 54, 15, 11); R(c, a, x + 40, y - 49, 13, 9); R(c, L, x + 30, y - 54, 12, 2); R(c, L, x + 41, y - 49, 9, 2); R(c, D, x + 48, y - 46, 5, 6); R(c, K, x + 29, y - 60, 5, 7); R(c, a, x + 30, y - 59, 3, 6); R(c, M, x + 33, y - 56, 6, 3); R(c, K, x + 38, y - 51, 2, 3); R(c, K, x + 50, y - 45, 2, 1);
    // the bridle, the red saddle cloth
    R(c, '#c4262e', x + 44, y - 49, 2, 9); R(c, '#c4262e', x + 34, y - 45, 10, 2); R(c, '#c4262e', x + 8, y - 39, 22, 1); R(c, K, x - 12, y - 38, 22, 15); R(c, '#c4262e', x - 11, y - 37, 20, 13); R(c, '#e2564a', x - 11, y - 37, 20, 2); R(c, '#d9a441', x - 11, y - 26, 20, 2);
  }
  function rider(c, x, y, n, t, o) { var s = still() ? n % 2 : Math.floor(t / 170 + n) % 2; o = o || {}; if (!o.empty) { who(c, o.id || 'soldier', 'right', x - 2, y - 24 - s + 26, { rows: 44, shadow: false }); } horse(c, x, y - s, n, s); if (!o.empty) { R(c, K, x - 3, y - 36 - s, 8, 17); R(c, '#4a5560', x - 2, y - 36 - s, 6, 13); R(c, '#2a1a14', x - 2, y - 23 - s, 8, 4); } if (o.flag) { R(c, K, x - 14, y - 78, 3, 48); R(c, '#a06a40', x - 13, y - 77, 1, 46); R(c, K, x - 38, y - 78, 25, 17); R(c, '#c4262e', x - 37, y - 77, 23, 15); R(c, '#e2564a', x - 37, y - 77, 23, 3); R(c, '#d9a441', x - 30, y - 72, 7, 6); } }

  /* ---------- the canal: a stone bridge with one wide arch, the old boat ---------- */
  function bridge(c) {
    var y = 116, i, x;
    // the deck and the parapet
    R(c, K, 0, y - 13, W, 3);
    for (x = -10; x < W; x += 46) { R(c, K, x, y - 20, 9, 20); R(c, '#d8d0c0', x + 1, y - 19, 7, 19); R(c, '#968c7c', x + 6, y - 19, 2, 19); R(c, K, x - 1, y - 23, 11, 5); R(c, '#e8e2d4', x, y - 22, 9, 3); R(c, '#bdb4a4', x + 9, y - 10, 37, 9); R(c, '#d8d0c0', x + 9, y - 10, 37, 2); R(c, '#726a5e', x + 9, y - 2, 37, 2); }
    // the face, with the arch cut out of it
    for (x = 0; x < W; x++) { var d = Math.abs(x - 320) / 132, top = d < 1 ? 196 - Math.round(Math.sqrt(1 - d * d) * 66) : 212; R(c, '#b0a692', x, y, 1, top - y); if (d < 1) { R(c, K, x, top - 1, 1, 2); R(c, '#d8d0c0', x, top - 9, 1, 7); R(c, '#847a6a', x, top - 10, 1, 1); if (x % 13 === 0) { R(c, '#847a6a', x, top - 9, 1, 7); } } }
    for (i = 0; i < 12; i++) { var yy = y + 6 + i * 9; for (x = (i % 2) * 14; x < W; x += 28) { var dd = Math.abs(x + 12 - 320) / 146, tt = dd < 1 ? 188 - Math.sqrt(1 - dd * dd) * 72 : 212; if (yy + 2 < tt) { R(c, '#968c7c', x, yy, 24, 1); R(c, '#c8bfae', x + 2, yy + 2, 14, 1); R(c, '#968c7c', x + 24, yy - 8, 1, 8); } } }
    R(c, K, 0, y - 1, W, 2); R(c, '#e8e2d4', 0, y + 1, W, 2);
    for (i = 0; i < 40; i++) { x = rnd(i, 21) * W; if (Math.abs(x - 320) > 150) { R(c, '#7a8a58', x, 200 + rnd(i, 22) * 8, 5, 2); } }
  }
  function boat(c, x, y, t, o) {   // Old Qiao's flour boat (128 wide), with the people the moment needs in it
    o = o || {}; var b = still() ? 0 : Math.round(Math.sin(t / 700) * 1.4); y += b;
    if (o.qiao !== false) { who(c, 'qiao', 'right', x + 8, y - 12, { shadow: false, rows: 52 }); R(c, K, x - 8, y - 56, 3, 66); R(c, '#a06a40', x - 7, y - 55, 1, 64); }
    prop(c, 'ca-flourboat', x, y, 128, 32, {}, 0);
    // the two of them sit in the bow, in front of the little sign
    if (o.her) { who(c, 'her', o.her, x + 88, y + 1, { shadow: false, rows: 40 }); }
    if (o.him) { who(c, 'him-bare', o.him, x + 113, y - 1, { shadow: false, rows: 39 }); }
    if (o.lamp) { glow(c, x + 60, y - 34, 44); if (kit()) { c.save(); c.translate(x + 55, y - 40); kit().lantern(c, 0, 0, true); c.restore(); } }
  }
  function splash(c, x, y, t) { var k = still() ? 1 : Math.floor(t / 160) % 3; [[-26, 12], [-17, 24], [-8, 36], [2, 42], [11, 34], [20, 22], [29, 11]].forEach(function (q, i) { var h = q[1] - (i + k) % 3 * 3; R(c, '#5c9cb8', x + q[0] - 1, y - h, 6, h); R(c, '#cfe8ee', x + q[0], y - h, 3, h); R(c, '#ffffff', x + q[0], y - h - 4 - k, 3, 3); }); oval(c, x + 2, y, 38, 5, '#cfe8ee'); oval(c, x + 2, y + 1, 30, 3, '#79b4c8'); }

  /* ---------- the opening ---------- */
  // the maids' room, close up (whole pixels doubled): she sits up on the straw mat; Auntie Feng is at the end of the bed
  function wake(c, t, k) {
    kept(c, 'room', function (q) { bands(q, [['#efe4cc', 90], ['#7a4a2c', 14], ['#a87446', 256]]); var im = kit() && kit().room && kit().room('home'); if (im) { q.drawImage(im, 60, 62, 320, 180, 0, 0, W, H); } });
    // morning light from the paper window, in slanted steps
    for (var i = 0; i < 60; i++) { R(c, 'rgba(255,236,170,.13)', 292 + i * 2 - 60, 60 + i * 5, 116, 5); }
    who(c, 'her-bed', 'down', 346, 262, { s: 3, rows: 42, shadow: false });
    // the blanket over her lap
    var y = 196; R(c, K, 270, y - 4, 152, 170); R(c, '#b0705a', 272, y - 2, 148, 168); R(c, '#d0988a', 272, y - 2, 148, 10); R(c, '#8a5040', 272, y + 8, 148, 2); for (i = 0; i < 15; i++) { var a = 288 + (i % 5) * 28 + (i / 5 | 0) % 2 * 12, b = y + 26 + (i / 5 | 0) * 26; R(c, '#d8a898', a, b, 4, 4); }
    if (k >= 2) { who(c, 'feng', 'right', 172, 300, { s: 3, f: still() ? 0 : Math.floor(t / 260) % 2, shadow: false }); [[222, 128, 10], [226, 142, 14], [222, 156, 10]].forEach(function (q) { R(c, K, q[0] - 1, q[1] - 1, q[2] + 2, 5); R(c, '#c4262e', q[0], q[1], q[2], 3); }); }
  }
  // the palace gate at the end of the avenue in the morning; people small in front of it
  function gate(c, t) {
    kept(c, 'gate', function (q) {
      bands(q, MORNING); disc(q, 520, 84, 30, 'rgba(255,240,190,.25)'); disc(q, 520, 84, 18, '#fff0c0'); far(q, 150); earth(q, 150);
      if (kit()) { [-20, 108, 408, 536].forEach(function (x) { prop(q, 'ca-wall', x, 160, 128, 32, { x: x }); }); build(q, 'citygate', 112, 196, { w: 13, h: 5, dx: 6 }); prop(q, 'ca-willow', 60, 190, 32, 32, { x: 1 }); prop(q, 'ca-willow', 556, 190, 32, 32, { x: 2 }); prop(q, 'ca-lion', 196, 204, 32, 32, {}); prop(q, 'ca-lion', 412, 204, 32, 32, { flip: 1 }); }
      [[262, 14], [366, 14]].forEach(function (r) { for (var y = 196; y < H; y++) { var e = (y - 196) * .7; R(q, '#ad8a58', r[0] + (r[0] < 320 ? -e : e), y, 5, 1); R(q, '#e6cb9c', r[0] + (r[0] < 320 ? -e : e) + 5, y, 2, 1); } });
    });
    who(c, 'her', 'up', 320, 214, { s: 1 }); who(c, 'soldier', 'down', 262, 206); who(c, 'soldier', 'down', 376, 206);
    birds(c, t);
  }
  function birds(c, t) { for (var i = 0; i < 6; i++) { var x = 170 + i * 26 + (still() ? 0 : (t / 60) % 60), y = 52 + (i * 13) % 17, f = still() ? i % 2 : Math.floor(t / 180 + i) % 2; R(c, K, x, y + f, 3, 1); R(c, K, x + 3, y + 1 - f, 1, 1); R(c, K, x + 4, y + f, 3, 1); } }
  // forty soldiers in the barracks yard; one of them is looking the other way
  function forty(c, t, end) {
    kept(c, 'yard', function (q) {
      bands(q, MORNING); far(q, 104); earth(q, 104);
      if (kit()) { for (var x = -20; x < W; x += 128) { prop(q, 'ca-wall', x, 118, 128, 32, { x: x }); } build(q, 'barracks', 192, 122, { w: 8, h: 4, dx: 4 }); [84, 520].forEach(function (x) { prop(q, 'ca-banner', x, 132, 32, 32, {}); }); prop(q, 'ca-spears', 460, 126, 32, 32, {}); }
    });
    for (var j = 0; j < 4; j++) { for (var i = 0; i < 10; i++) { var x = 116 + i * 44 + (j % 2) * 10, y = 132 + j * 19, him = j === 3 && i === 5; who(c, him ? 'him' : 'soldier', him ? 'down' : 'right', x, y + (him ? 3 : 0)); if (him && !end) { var h = still() ? 0 : Math.floor(t / 400) % 2; R(c, K, x - 6, y - 78 - h, 13, 13); R(c, '#ffd43b', x - 5, y - 77 - h, 11, 11); R(c, K, x - 2, y - 75 - h, 5, 1); R(c, K, x + 2, y - 75 - h, 1, 7); R(c, K, x - 1, y - 72 - h, 4, 1); R(c, K, x - 2, y - 69 - h, 5, 1); } } }
    if (end) {   // she knows the last page: the yard goes dim around the one she looks at
      c.save(); c.globalAlpha = .5; c.fillStyle = '#241a30'; for (var yy = 0; yy < H; yy += 2) { var d = Math.abs(yy - 158) / 46, half = d < 1 ? Math.round(Math.sqrt(1 - d * d) * 34) : 0; if (half) { c.fillRect(0, yy, 346 - half, 2); c.fillRect(346 + half, yy, W, 2); } else { c.fillRect(0, yy, W, 2); } } c.restore();
      who(c, 'her', 'right', 186, 236, { s: 2, shadow: false });
      R(c, K, 206, 150, 40, 48); R(c, '#f8f2e0', 208, 152, 36, 44); R(c, '#fffdf4', 208, 152, 36, 3); [160, 166, 172, 178].forEach(function (y, n) { R(c, '#a89a88', 213, y, n % 2 ? 20 : 26, 2); }); R(c, '#c4262e', 213, 185, 18, 3); R(c, K, 202, 186, 9, 8); R(c, '#f0cdb0', 203, 187, 7, 6);
    }
  }
  S['4'] = function (c, t, k, s) {
    k = k || 0; s = s || '';
    if (/script/.test(s)) { return forty(c, t, true); }
    if (/armour|Soldier/.test(s)) { return forty(c, t, false); }
    if (/Chang'an|Everyone|ten lines/.test(s)) { return gate(c, t); }
    return wake(c, t, /drum|shout|late/.test(s) ? 2 : k);
  };

  /* ---------- the ending ---------- */
  function canal(c, t, mode) {
    kept(c, 'canal', function (q) { bands(q, DAWN); disc(q, 470, 92, 30, 'rgba(255,230,170,.25)'); disc(q, 470, 92, 17, '#fff0c0'); far(q, 116); });
    water(c, 176, t); R(c, 'rgba(24,40,60,.35)', 188, 176, 264, 34);
    kept(c, 'bridge', bridge);
    var go = still() ? 0 : Math.round(t / 40) % 124, i;
    if (mode === 'ride') { for (i = 0; i < 7; i++) { rider(c, -90 + i * 124 + go, 114, i, t, { flag: i % 3 === 1 }); } }
    if (mode === 'fall') { [452, 566].forEach(function (x, n) { rider(c, x + (still() ? 0 : Math.min(60, t / 60)), 114, n + 1, t, { flag: n === 1 }); }); rider(c, 330, 114, 0, 0, { empty: true });
      rider(c, 78, 114, 2, t, {}); rider(c, 192, 114, 1, t, {});
      var im = sheet('him'), y = still() ? 160 : 146 + Math.min(34, Math.floor(t / 45)); if (im) { c.save(); c.translate(280, y); c.rotate(Math.PI / 2); c.drawImage(im, 0, 128, 48, 64, -24, -32, 48, 64); c.restore(); }
      splash(c, 284, 200, t); }
    if (mode === 'gone') { [520, 610].forEach(function (x, n) { rider(c, x, 114, n + 1, t, {}); }); [30, 20, 11].forEach(function (r, n) { oval(c, 284, 192, r + 8, 3 + (r >> 3), n % 2 ? '#4f8fae' : '#9ccad6'); }); for (i = 0; i < 9; i++) { var hw = Math.round(Math.sqrt(81 - (9 - i) * (9 - i))) + 1; R(c, K, 284 - hw - 1, 181 + i, hw * 2 + 2, 1); R(c, i < 3 ? '#a8b0bc' : '#6a7280', 284 - hw, 181 + i, hw * 2, 1); } R(c, '#c4262e', 283, 177, 3, 4); }
    if (mode === 'boat') { boat(c, 246, 198, t, { her: 'down' }); }
    if (mode === 'saved') { boat(c, 246, 198, t, { her: 'right', him: 'left' }); for (i = 0; i < 5; i++) { R(c, '#9ccad6', 372 + i * 5, 156 + (still() ? i * 5 : (t / 60 + i * 9) % 26), 1, 3); } }
  }
  // the east wall from the water: Lady Wei on top of it, her hand up, and the boat going away
  function wall(c, t, close) {
    kept(c, 'wall', function (q) {
      bands(q, DAWN); disc(q, 508, 100, 34, 'rgba(255,230,170,.25)'); disc(q, 508, 100, 19, '#fff0c0'); far(q, 156);
      var i, x; R(q, K, 0, 98, 452, 78); R(q, '#c09468', 0, 100, 450, 74); for (i = 0; i < 8; i++) { R(q, '#a47a48', 0, 108 + i * 9, 450, 1); R(q, '#dcb47c', 0, 109 + i * 9, 450, 1); } for (i = 0; i < 90; i++) { R(q, i % 2 ? '#a47a48' : '#dcb47c', rnd(i, 31) * 440, 104 + rnd(i, 32) * 66, 6, 1); }
      for (x = 0; x < 448; x += 26) { R(q, K, x, 84, 18, 17); R(q, '#d0a878', x + 1, 85, 16, 16); R(q, '#ecc896', x + 1, 85, 16, 3); R(q, '#a47a48', x + 13, 88, 4, 12); } R(q, 'rgba(42,26,18,.3)', 0, 101, 450, 4);
      // the water gate the boat came out of
      for (i = 0; i < 74; i++) { var h = Math.round(Math.sqrt(1 - Math.pow((i - 37) / 37.5, 2)) * 44); R(q, K, 90 + i, 176 - h - 2, 1, h + 2); R(q, '#3a2a22', 90 + i, 176 - h + 2, 1, h - 2); }
      R(q, '#7a9a58', 0, 173, W, 4); R(q, '#5a7a42', 0, 176, W, 2); prop(q, 'ca-willow', 500, 176, 32, 32, { x: 1 }); prop(q, 'ca-willow', 586, 178, 32, 32, { x: 2 });
    });
    water(c, 178, t);
    // she stands behind the battlements
    var w = close ? 2 : 1, x = 272, im = sheet('ladywei'); if (im) { c.save(); c.beginPath(); c.rect(0, 0, W, close ? 101 : 88); c.clip(); who(c, 'ladywei', 'down', x, close ? 146 : 122, { s: w, shadow: false }); c.restore(); }
    if (close) {   // her sleeve goes up from the shoulder, the ring on the hand she lifts
      for (var q = 0; q < 14; q++) { R(c, K, x + 15 + q, 84 - q * 2, 15, 4); } for (q = 0; q < 14; q++) { R(c, '#f0e4ca', x + 16 + q, 84 - q * 2, 13, 3); R(c, '#cdb896', x + 25 + q, 84 - q * 2, 4, 3); }
      R(c, K, x + 30, 42, 12, 18); R(c, '#f0cdb0', x + 31, 47, 10, 12); [31, 34, 37].forEach(function (d) { R(c, '#f0cdb0', x + d, 43, 2, 5); }); R(c, '#f0cdb0', x + 40, 49, 2, 5); R(c, '#4e9a6e', x + 34, 47, 3, 2); R(c, '#c8ecd0', x + 34, 47, 1, 1); }
    var go = still() ? 30 : Math.min(130, t / 70); boat(c, 210 + go, 208, t, { her: 'left', him: 'right' });
  }
  function away(c, t, night) {   // open water, willows on both banks, the city low behind
    kept(c, night ? 'away*' : 'away', function (q) {
      bands(q, night ? NIGHT : DAWN); if (night) { moon(q, 452, 62); } else { disc(q, 452, 96, 34, 'rgba(255,230,170,.25)'); disc(q, 452, 96, 20, '#fff0c0'); } far(q, 132, night);
      R(q, night ? '#26324a' : '#a47a48', 0, 128, W, 8); R(q, night ? '#30405a' : '#c09468', 0, 128, W, 2); for (var x = 0; x < W; x += 14) { R(q, night ? '#26324a' : '#a47a48', x, 124, 8, 5); }
      R(q, night ? '#22382c' : '#7a9a58', 0, 134, W, 14); R(q, night ? '#1a2c24' : '#5a7a42', 0, 145, W, 3);
      [30, 96, 540, 598].forEach(function (x, i) { prop(q, 'ca-willow', x, 146 + (i % 2) * 3, 32, 32, { x: i }); }); if (night) { R(q, 'rgba(18,22,52,.45)', 0, 40, W, 108); }
    });
    if (night) { stars(c, t, 60); }
    water(c, 148, t, night); for (var i = 0; i < 9; i++) { R(c, night ? 'rgba(244,236,200,.35)' : 'rgba(255,240,192,.6)', 452 - 12 + (i * 7) % 11 - i, 152 + i * 6, 24 - i, 2); }
    boat(c, 250 + (still() ? 0 : Math.round(Math.sin(t / 2600) * 5)), 196, t, { her: night ? 'right' : 'right', him: 'left', lamp: night });
  }
  S['4-end'] = function (c, t, k, s) {
    s = s || '';
    if (/army|rode/.test(s) || (!s && !k)) { return canal(c, t, 'ride'); }
    if (/fell/.test(s)) { return canal(c, t, 'fall'); }
    if (/Nobody/.test(s)) { return canal(c, t, 'gone'); }
    if (/waiting|ten lines/.test(s)) { return canal(c, t, 'boat'); }
    if (/own words|I am|He is/.test(s)) { return canal(c, t, 'saved'); }
    if (/wall|ring/.test(s)) { return wall(c, t, true); }
    return away(c, t, false);
  };

  /* ---------- the nights ---------- */
  S['4-garden'] = function (c, t) {
    kept(c, 'garden', function (q) {
      bands(q, NIGHT); moon(q, 150, 66); far(q, 118, true); earth(q, 128, true); R(q, '#2c4234', 0, 128, W, 60); for (var i = 0; i < 160; i++) { R(q, i % 2 ? '#3a5442' : '#22362a', rnd(i, 41) * W, 130 + rnd(i, 42) * 56, 4, 1); }
      if (kit()) { for (var x = -20; x < W; x += 128) { prop(q, 'ca-white', x, 134, 132, 32, { x: x }); } R(q, 'rgba(18,22,52,.45)', 0, 60, W, 128); build(q, 'pavilion', 90, 172, { w: 4, h: 3, dx: 2 }, true); }
      glow(q, 154, 142, 70);
    });
    stars(c, t, 40);
    prop(c, 'ca-willow', 400, 176, 32, 32, { x: 1 }); prop(c, 'ca-willow', 452, 182, 32, 32, { x: 2 }); R(c, 'rgba(18,22,52,.30)', 356, 60, 190, 128);
    who(c, 'ladywei', 'left', 402, 188); if (kit()) { kit().lantern(c, 366, 158, true); R(c, K, 370, 146, 22, 2); } glow(c, 371, 166, 40); who(c, 'her', 'right', 318, 190);
  };
  S['4-boat'] = function (c, t) { away(c, t, true); };

  /* ---------- the photo on the chest ---------- */
  var PHOTO = new Image(); PHOTO.src = 'assets/story/photo.jpg';
  S['4-frame'] = function (c, t) {
    kept(c, 'chest', function (q) {
      var i, x; R(q, '#d8c4a0', 0, 0, W, 196); for (i = 0; i < 120; i++) { R(q, i % 2 ? '#cdb78f' : '#e2d0ae', rnd(i, 51) * W, rnd(i, 52) * 190, 10, 2); }
      [40, 580].forEach(function (x) { R(q, K, x, 0, 26, 200); R(q, '#82592d', x + 2, 0, 22, 200); R(q, '#a36c38', x + 4, 0, 4, 200); R(q, '#564023', x + 18, 0, 6, 200); });
      // the paper window at the left, dark outside
      R(q, K, 90, 26, 92, 84); R(q, '#7a4a2c', 92, 28, 88, 80); R(q, '#f0dca8', 98, 34, 76, 68); for (x = 108; x < 172; x += 12) { R(q, '#7a4a2c', x, 34, 3, 68); }
      // the chest: its lid, brass corners, its lock
      R(q, '#6a4630', 0, 196, W, 164); for (i = 206; i < H; i += 18) { R(q, '#54361f', 0, i, W, 2); } R(q, K, 0, 194, W, 3); R(q, K, 66, 192, 508, 168); R(q, '#a06a40', 68, 194, 504, 26); R(q, '#cc9460', 68, 194, 504, 4); R(q, '#7a4a2c', 68, 220, 504, 140); R(q, '#4e2e1c', 68, 220, 504, 3); for (i = 0; i < 40; i++) { R(q, i % 2 ? '#8e5a38' : '#6a3e24', 72 + rnd(i, 53) * 470, 226 + rnd(i, 54) * 126, 26, 1); } [68, 552].forEach(function (x) { R(q, K, x, 196, 20, 24); R(q, '#d9a441', x + 1, 197, 18, 22); R(q, '#f4d27c', x + 1, 197, 18, 3); }); R(q, K, 300, 232, 40, 34); R(q, '#d9a441', 302, 234, 36, 30); R(q, '#f4d27c', 302, 234, 36, 4); R(q, K, 316, 246, 8, 10);
      // an oil lamp in a clay dish, a folded page
      R(q, K, 494, 180, 54, 16); R(q, '#8a5a3a', 496, 182, 50, 12); R(q, '#b07a50', 496, 182, 50, 3); R(q, K, 488, 172, 66, 11); R(q, '#a8704a', 490, 174, 62, 7); R(q, '#3a2418', 496, 175, 48, 3); R(q, K, 96, 184, 68, 12); R(q, '#f0e4c8', 98, 186, 64, 8); R(q, '#d0c09c', 98, 191, 64, 2); R(q, '#c4262e', 142, 187, 8, 6);
    });
    if (PHOTO.complete && PHOTO.naturalWidth) { R(c, 'rgba(42,26,18,.35)', 208, 190, 238, 8); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(PHOTO, 390, 12, 560, 454, 200, 6, 236, 191); c.restore(); R(c, K, 436, 10, 1, 186); }
    var f = still() ? 0 : Math.floor(t / 200) % 3; [58, 40, 24].forEach(function (r) { disc(c, 520, 154, r, 'rgba(255,210,120,.09)'); }); R(c, K, 519, 162, 3, 12); oval(c, 520, 154, 5, 9 + f % 2, '#f8a83a'); oval(c, 520, 156, 3, 5, '#ffeaa0');
  };
  Object.keys(S).forEach(function (k) { if (/^4(-|$)/.test(k)) { S[k].big = 1; } });
})();

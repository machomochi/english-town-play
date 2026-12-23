/* EnglishTown: what Chang'an is made of (April, plans/04-april/map.md): packed earth and wheel ruts, long low dark grey
   tile roofs with straight eaves, white walls, timber columns (dull red on the great ones), windows of upright bars, plain
   rammed-earth walls; owl-tail ridge ends only on the great hall, the gates and the drum tower (plans/04-april/look.md). Everything by code at the
   world's own size (32 px a tile), light from the upper left, one dark warm outline. Each building is drawn once into a
   picture and reused, so a phone draws it as fast as a painted one.
   Plain script, registers window.CAK. Loads first in April's list (levels/later.js). Needs view.js, props.js, town.js, kinds.js.

   Ground letters, only while she is in Chang'an (every other place keeps its own drawing of the same letter):
     d packed earth   a a road of earth with wheel ruts   r stone court   u spring grass   s the polo field   t steps
     k wharf planks   b bridge planks    blocked: x under a wall, w water
   Buildings: kind 'stall' (she talks at the door, no room inside) or 'ca' (it has a room), and ca:'<drawing>':
     hall house shop cloth pavilion drumtower citygate southgate pagoda barracks stable school oven
   CAK.C the colours · CAK.pic(key,w,h,fn) a drawing kept as a picture · CAK.roof, .front, .lattice, .door, .column, .lantern
   CAK.building(c,b,lit) draws any building with its bottom left corner at 0,0 (mini-games may use it for a backdrop). */
(function () {
  'use strict';
  if (!window.Town || !window.Pix || !window.View) { return; }
  var Pix = window.Pix, View = window.View, Props = window.Props, r = Pix.r, sh = Pix.shade, h3 = Pix.hash, TS = 32;
  var CAK = {}; window.CAK = CAK;
  // the sixteen colours of look.md and their nearest neighbours; red is weathered vermilion, pom the one loud colour (cloth only)
  var C = CAK.C = { K: '#2a1a12', earth: '#d0a97f', earthL: '#e4c09c', earthD: '#bd9470', rut: '#966c48', rutD: '#7c5442', wall: '#b49883', wallL: '#c1a186', wallD: '#9c897a', wallDD: '#7d6a63', wallT: '#e5cea8', wallTL: '#eeddc4', wallTD: '#cebe8e',
    tile: '#44525f', tileL: '#62758a', tileLL: '#78929d', tileD: '#304b57', tileDD: '#2a3346', white: '#f7e9ce', whiteD: '#e4d4b4', whiteDD: '#c1a186', red: '#bd5240', redL: '#cc6a41', redD: '#913f3a',
    pom: '#ce2e32', pomL: '#ea5c5b', pomD: '#96292e', leaf: '#9e4836', wood: '#82592d', woodL: '#a36c38', woodD: '#564023', paper: '#f4dfac', paperD: '#e0bd75', lit: '#f8c06c', litL: '#fae488', stone: '#bdb4a4', stoneL: '#d8d0c0', stoneD: '#968c7c', stoneDD: '#726a5e',
    gold: '#d9a441', goldL: '#f4d27c', green: '#5d9146', greenL: '#81ae58', greenD: '#457642', jade: '#85ac85', glaze: '#44815c', water: '#4d7599', waterL: '#6e96ac', waterD: '#3a5a80', hay: '#d8b34e', hayD: '#a8822e' };
  var K = C.K;
  var here = function () { return Town.place === 'changan'; };
  CAK.here = here;
  CAK.dark = function () { try { var p = window.Light && Light.phase && Light.phase(); return p === 'night' || p === 'evening'; } catch (e) { return false; } };
  var pics = {};
  // A drawing kept as a picture: fn(c) draws with 0,0 at (ox, oy) of a w by h canvas. Returns {cv, ox, oy}.
  CAK.pic = function (key, w, h, ox, oy, fn) { var p = pics[key]; if (p) { return p; } var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var c = cv.getContext('2d'); c.translate(ox, oy); fn(c); p = pics[key] = { cv: cv, ox: ox, oy: oy }; return p; };
  CAK.put = function (c, p, x, y) { c.drawImage(p.cv, (x || 0) - p.ox, (y || 0) - p.oy); };

  /* ---------- the roof ----------
     x0..x1 the eaves, yr the ridge, ye the eaves' edge. o: inset (a hipped roof: how far the ridge stops short of each end),
     owl (a great building: owl-tail ends on the ridge and one long gentle curve in the eaves), tails:false (a bare ridge), ridge
     (the colour of the ridge tiles). Eaves are straight and corners never turn up: that is later than the Tang. */
  CAK.roof = function (c, x0, x1, yr, ye, o) {
    o = o || {}; var ins = o.inset || 0, w = x1 - x0, lift = o.owl ? 4 : 0, half = w * .42, H = ye - yr, base = o.col || C.tile, x, m, d, e, t, k;
    var L = sh(base, .24), LL = sh(base, .42), D = sh(base, -.26), DD = sh(base, -.46), M2 = sh(base, -.1);
    var eave = function (d) { var f = Math.max(0, 1 - d / half); return ye - Math.round(lift * f * f); };
    var top = function (d, e) { if (!ins || d >= ins) { return yr; } var q = d / ins; return Math.round(yr + (e - 5 - yr) * (1 - Math.pow(q, 1.6))); };
    for (x = 0; x < w; x++) {
      d = Math.min(x, w - 1 - x); e = eave(d); t = top(d, e); m = x % 8;
      r(c, x0 + x, t - 1, 1, e - t + 3, K);
      if (d < 1) { continue; }
      var col = m === 0 ? DD : m === 1 ? L : m === 2 ? LL : m === 3 ? L : m === 4 ? base : m === 5 ? M2 : m === 6 ? D : D;
      var hh = e - t; r(c, x0 + x, t, 1, hh, col);
      if (hh > 18) { r(c, x0 + x, t, 1, Math.min(hh, Math.round(H * .3)), m === 0 ? D : sh(col, .1)); r(c, x0 + x, e - Math.round(H * .16), 1, Math.round(H * .16), sh(col, -.1)); }
      for (k = 0; k < Math.ceil(H / 9); k++) { var yy = yr + 6 + k * 9; if (yy > t + 1 && yy < e - 4 && m > 0 && m < 6) { r(c, x0 + x, yy, 1, 1, m < 4 ? M2 : DD); } }
      // the eaves: round tile ends, then the dark under them
      r(c, x0 + x, e - 4, 1, 4, m === 0 || m === 7 ? DD : m < 5 ? (m === 2 || m === 3 ? LL : L) : M2); r(c, x0 + x, e, 1, 1, K);
      r(c, x0 + x, e + 1, 1, 2, x % 6 < 3 ? (o.owl ? C.redD : C.wood) : C.woodD);
    }
    for (x = 0; x < w; x += 1) { if (h3(x, w, 3) > .93) { d = Math.min(x, w - 1 - x); var y1 = yr + 6 + (h3(x, 7, w) * (H - 16) | 0); if (y1 > top(d, eave(d)) + 3) { r(c, x0 + x, y1, 3, 2, h3(x, 1, 5) > .5 ? D : L); } } }
    // hips
    if (ins) { for (d = 0; d < ins; d++) { t = top(d, eave(d)); [x0 + d, x1 - 1 - d].forEach(function (xx, i) { r(c, xx - 1, t - 4, 3, 5, K); r(c, xx - 1, t - 3, 2, 3, i ? base : LL); }); }
      for (d = 1; d < ins; d++) { t = top(d, eave(d)); [x0 + d, x1 - 1 - d].forEach(function (xx, i) { r(c, xx, t - 3, 1, 2, i ? base : LL); r(c, xx, t - 1, 1, 2, D); }); } }
    else { r(c, x0, yr, 3, eave(0) - yr, K); r(c, x0 + 1, yr, 3, eave(2) - yr - 2, LL); r(c, x0 + 4, yr, 1, eave(4) - yr - 2, DD); r(c, x1 - 4, yr, 3, eave(2) - yr - 2, base); r(c, x1 - 5, yr, 1, eave(4) - yr - 2, DD); r(c, x1 - 1, yr, 1, eave(0) - yr, K); }
    // the ridge
    var a = x0 + (ins ? ins - 3 : -1), b = x1 - (ins ? ins - 3 : -1), rc = o.ridge || base, rL = sh(rc, .42);
    r(c, a, yr - 7, b - a, 9, K); r(c, a + 1, yr - 6, b - a - 2, 7, rc); r(c, a + 1, yr - 6, b - a - 2, 2, rL); r(c, a + 1, yr - 1, b - a - 2, 2, sh(rc, -.46));
    for (x = a + 5; x < b - 4; x += o.ridge ? 6 : 10) { r(c, x, yr - 4, o.ridge ? 1 : 5, 2, sh(rc, -.26)); }
    if (o.tails === false) { return; }
    // an ordinary house: the ridge ends in a plain block of tile. A great one: an owl tail, a tall fin that bends in at its tip
    [[a, 1], [b, -1]].forEach(function (q) { var X = q[0], s = q[1], px = function (dx, y, w, h, col) { r(c, s > 0 ? X + dx : X - dx - w, y, w, h, col); }, j, u, n;
      if (!o.owl) { px(-2, yr - 9, 7, 11, K); px(-1, yr - 8, 5, 9, L); px(-1, yr - 8, 5, 2, LL); px(-1, yr - 3, 5, 1, D); return; }
      for (j = 0; j < 23; j++) { u = Math.round(j * j / 62) - 3; n = Math.round(13 - j * .34); px(u - 1, yr + 1 - j, n + 2, 2, K); } px(4, yr - 23, 8, 2, K);
      for (j = 1; j < 22; j++) { u = Math.round(j * j / 62) - 3; n = Math.round(13 - j * .34); px(u, yr + 1 - j, n, 1, L); px(u, yr + 1 - j, 3, 1, LL); px(u + 4, yr + 1 - j, 1, 1, D); px(u + n - 2, yr + 1 - j, 2, 1, base); } for (j = 4; j < 19; j += 4) { u = Math.round(j * j / 62) - 3; px(u, yr + 1 - j, 3, 1, D); } });
  };

  /* ---------- parts of a front ---------- */
  CAK.column = function (c, x, y, h, col) { col = col || C.red; r(c, x - 1, y, 8, h, K); r(c, x, y, 6, h - 1, col); r(c, x + 1, y, 1, h - 1, sh(col, .3)); r(c, x + 4, y, 2, h - 1, sh(col, -.28)); r(c, x - 2, y + h - 5, 10, 5, K); r(c, x - 1, y + h - 4, 8, 3, C.stoneL); r(c, x - 1, y + h - 2, 8, 1, C.stoneD); };
  // a paper window behind upright wooden bars; lit at night
  CAK.lattice = function (c, x, y, w, h, lit, frame) { frame = frame || C.wood; r(c, x, y, w, h, K); r(c, x + 1, y + 1, w - 2, h - 2, frame); r(c, x + 1, y + 1, w - 2, 1, sh(frame, .3)); r(c, x + 3, y + 3, w - 6, h - 6, lit ? C.lit : C.paper); r(c, x + 3, y + 3, w - 6, 2, lit ? '#e8a94e' : C.paperD);
    if (lit) { r(c, x + 5, y + h - 11, w - 10, 6, C.litL); } var i, n = Math.floor((w - 8) / 5), g = x + 3 + (w - 6 - (n * 5 - 3) >> 1); for (i = 0; i < n; i++) { r(c, g + i * 5, y + 3, 2, h - 6, frame); r(c, g + i * 5, y + 3, 1, h - 6, sh(frame, .3)); } };
  // two wooden door leaves, `h` high, its foot at y; col the leaves; ajar: a dark gap and a warm inside
  CAK.door = function (c, x, y, w, h, col, o) { o = o || {}; var i; r(c, x - 3, y - h - 4, w + 6, h + 4, K); r(c, x - 2, y - h - 3, w + 4, h + 3, C.woodL); r(c, x - 2, y - h - 3, w + 4, 1, '#c48c58'); r(c, x, y - h, w, h, K);
    if (o.open) { r(c, x + 1, y - h + 1, w - 2, h - 1, o.lit ? '#a8642c' : '#3c241a'); r(c, x + 1, y - h + 1, w - 2, 5, o.lit ? '#70401e' : '#2a1812'); r(c, x + 5, y - 10, w - 10, 10, o.lit ? '#d89448' : '#5c3a26'); var lw = Math.max(5, w * .22 | 0); r(c, x + 1, y - h + 1, lw, h - 1, col); r(c, x + 1, y - h + 1, 1, h - 1, sh(col, .3)); r(c, x + lw, y - h + 1, 1, h - 1, K); r(c, x + w - 1 - lw, y - h + 1, lw, h - 1, sh(col, -.2)); r(c, x + w - 1 - lw, y - h + 1, 1, h - 1, K);
      if (o.curtain) { r(c, x + 1, y - h + 1, w - 2, 13, o.curtain); r(c, x + 1, y - h + 13, w - 2, 1, sh(o.curtain, -.35)); r(c, x + (w >> 1), y - h + 3, 1, 11, sh(o.curtain, -.35)); r(c, x + 1, y - h + 1, w - 2, 2, sh(o.curtain, .25)); } }
    else { var half = w >> 1; r(c, x + 1, y - h + 1, half - 1, h - 1, col); r(c, x + half + 1, y - h + 1, w - half - 2, h - 1, sh(col, -.12)); r(c, x + 1, y - h + 1, w - 2, 1, sh(col, .3)); if (o.studs) { for (var j = 0; j < Math.floor(h / 9); j++) { for (i = 0; i < Math.floor((w - 4) / 7); i++) { var xx = x + 4 + i * 7; if (Math.abs(xx - x - half) > 2) { r(c, xx, y - h + 5 + j * 9, 2, 2, C.goldL); r(c, xx + 1, y - h + 6 + j * 9, 1, 1, '#8a6420'); } } } } else { for (i = x + 4; i < x + w - 2; i += 4) { if (Math.abs(i - x - half) > 1) { r(c, i, y - h + 2, 1, h - 2, sh(col, -.24)); } } [y - h + 7, y - 9].forEach(function (q) { r(c, x + 1, q, half - 1, 3, sh(col, -.3)); r(c, x + half + 1, q, w - half - 2, 3, sh(col, -.36)); r(c, x + 1, q, half - 1, 1, sh(col, .14)); r(c, x + half + 1, q, w - half - 2, 1, sh(col, .06)); }); if (o.lit) { r(c, x + half - 1, y - h + 3, 2, h - 3, C.lit); } } r(c, x + half - 3, y - (h >> 1), 2, 3, C.goldL); r(c, x + half + 2, y - (h >> 1), 2, 3, C.goldL); } };
  // a small plain hand lamp: a wooden frame with undyed paper round one flame (never a red one)
  CAK.lantern = function (c, x, y, lit) { r(c, x + 4, y - 4, 2, 4, K); r(c, x, y, 10, 15, K); r(c, x + 1, y + 1, 8, 2, C.woodL); r(c, x + 1, y + 12, 8, 2, C.wood); r(c, x + 1, y + 3, 8, 9, lit ? C.lit : '#eeddc4'); r(c, x + 7, y + 3, 2, 9, lit ? '#e49c4e' : '#d1bca9'); if (lit) { r(c, x + 3, y + 5, 4, 6, C.litL); r(c, x + 4, y + 7, 2, 3, '#fbfcfe'); } r(c, x + 1, y + 3, 1, 9, C.wood); r(c, x + 8, y + 3, 1, 9, C.woodD); };
  // big simple bracket blocks, one on every column of a great building
  function brackets(c, x, y, w) { var n = Math.max(2, Math.round(w / 40)); for (var i = 0; i <= n; i++) { var X = x + 4 + Math.round((w - 9) * i / n); r(c, X - 11, y, 22, 5, K); r(c, X - 10, y, 20, 3, C.redL); r(c, X - 10, y + 3, 20, 1, C.redD); r(c, X - 6, y + 5, 12, 5, K); r(c, X - 5, y + 4, 10, 4, C.red); r(c, X - 5, y + 4, 2, 4, C.redL); } }
  /* A front wall from x to x+w, `h` high with its foot at 0: stone step, white plaster, columns, barred windows, and a door
     whose middle is at dx. o: rich (brackets, studs), wall, col, open, lit, curtain, noWin, door (colour) */
  CAK.front = function (c, x, w, h, dx, o) {
    o = o || {}; var wall = o.wall || C.white, n = Math.max(2, Math.round(w / 40)), i, gap = (w - 8) / n;
    r(c, x, -h, w, h, K); r(c, x + 1, -h, w - 2, h - 1, wall); r(c, x + 1, -h, w - 2, 9, sh(wall, -.32)); r(c, x + 1, -h + 9, w - 2, 3, sh(wall, -.16)); r(c, x + w - 9, -h, 8, h - 6, sh(wall, -.12));
    for (i = 0; i < w / 9; i++) { var sx = x + 3 + (h3(i, w, 2) * (w - 8) | 0), sy = -h + 14 + (h3(i, w, 4) * (h - 24) | 0); r(c, sx, sy, 3, 1, sh(wall, -.08)); }
    r(c, x + 1, -15, w - 2, 7, sh(wall, -.1)); r(c, x + 1, -7, w - 2, 6, C.stone); r(c, x + 1, -7, w - 2, 1, C.stoneL); r(c, x + 1, -2, w - 2, 1, C.stoneDD); for (i = x + 9; i < x + w - 2; i += 17) { r(c, i, -6, 1, 5, C.stoneD); }
    // windows between the columns, not where the door is
    for (i = 0; i < n; i++) { var a = x + 4 + Math.round(gap * i) + 5, b = x + 4 + Math.round(gap * (i + 1)) - 3; if (o.noWin || (dx > a - 22 && dx < b + 22)) { continue; } var ww = Math.min(30, b - a - 4); if (ww > 14) { CAK.lattice(c, (a + b - ww >> 1), -h + 15, ww, h - 30, o.lit, o.frame); } }
    r(c, x + 1, -h, w - 2, 5, K); r(c, x + 1, -h, w - 2, 4, o.col || C.red); r(c, x + 1, -h, w - 2, 1, sh(o.col || C.red, .25));
    for (i = 0; i <= n; i++) { var cx = x + 1 + Math.round((w - 9) * i / n); if (Math.abs(cx + 3 - dx) < 21) { continue; } CAK.column(c, cx, -h + 4, h - 4, o.col); }
    if (dx != null && !o.noDoor) { var dw = o.dw || 28; CAK.door(c, dx - (dw >> 1), 0, dw, o.dh || 40, o.door || C.redD, { open: o.open, lit: o.lit, curtain: o.curtain, studs: o.rich }); r(c, dx - 24, -3, 48, 5, K); r(c, dx - 23, -2, 46, 2, C.stoneL); r(c, dx - 23, 0, 46, 1, C.stoneD); }
  };

  /* ---------- buildings (origin: bottom left of the footprint) ---------- */
  var D = {};
  var dxOf = function (b) { return ((b.dx != null ? b.dx : b.x + (b.w >> 1)) - b.x) * TS + 16; };
  D.house = function (c, b, lit) { var W = b.w * TS, H = b.h * TS; CAK.front(c, 2, W - 4, 58, dxOf(b), { lit: lit, open: b.open, curtain: b.curtain, wall: b.wall, col: b.col || C.wood, door: b.door || C.wood, frame: b.frame }); CAK.roof(c, -7, W + 7, -H + 2, -52, { col: b.tone });
    if (b.chimney) { r(c, W - 44, -H - 16, 18, 30, K); r(c, W - 43, -H - 15, 16, 28, C.wall); r(c, W - 43, -H - 15, 4, 28, C.wallL); r(c, W - 46, -H - 18, 22, 5, K); r(c, W - 45, -H - 17, 20, 3, C.wallD); r(c, W - 40, -H - 17, 10, 2, K); } };
  D.school = D.house;
  D.hall = function (c, b, lit) { var W = b.w * TS, H = b.h * TS; r(c, -6, -9, W + 12, 11, K); r(c, -5, -8, W + 10, 9, C.stone); r(c, -5, -8, W + 10, 2, C.stoneL); r(c, -5, -1, W + 10, 2, C.stoneDD); for (var i = 6; i < W; i += 22) { r(c, i, -6, 1, 6, C.stoneD); }
    c.save(); c.translate(0, -8); CAK.front(c, 4, W - 8, 64, dxOf(b), { lit: lit, open: b.open, rich: true, col: C.red, door: C.leaf, dw: 40, dh: 46 }); brackets(c, 4, -64, W - 8); c.restore();
    var d = dxOf(b); for (i = 0; i < 3; i++) { r(c, d - 30, -8 + i * 4, 60, 4, K); r(c, d - 29, -8 + i * 4, 58, 3, i === 0 ? C.stoneL : C.stone); }
    CAK.roof(c, -12, W + 12, -H - 6, -66, { inset: 34, owl: true }); };
  // a shop: a wide open counter beside the door with its goods, a cloth over it. goods: silk paint jade tea brush wine herbs
  var GOODS = {
    silk: function (c, x, y, w) { var cl = ['#c4262e', '#e0a43c', '#4e8a84', '#efe0c0', '#b0527a', '#5a7ab0', '#7fae8e']; for (var i = 0; i < Math.floor(w / 9); i++) { var q = cl[i % 7]; r(c, x + i * 9, y - 12, 8, 13, K); r(c, x + 1 + i * 9, y - 11, 6, 11, q); r(c, x + 1 + i * 9, y - 11, 2, 11, sh(q, .3)); r(c, x + 5 + i * 9, y - 11, 1, 11, sh(q, -.25)); r(c, x + 2 + i * 9, y - 7, 4, 1, sh(q, .5)); } },
    paint: function (c, x, y, w) { for (var i = 0; i < Math.floor(w / 17); i++) { var X = x + i * 17; r(c, X, y - 25, 14, 25, K); r(c, X + 1, y - 24, 12, 23, '#f4e8c8'); r(c, X, y - 26, 14, 3, C.wood); r(c, X, y - 2, 14, 3, C.wood); if (i % 3 === 0) { Pix.disc(c, X + 6, y - 16, 3, '#e8c0a0'); r(c, X + 3, y - 20, 7, 3, K); r(c, X + 3, y - 12, 8, 7, C.pom); } else if (i % 3 === 1) { r(c, X + 3, y - 10, 8, 4, '#7fae8e'); r(c, X + 5, y - 15, 5, 6, '#5c8a74'); r(c, X + 9, y - 21, 2, 2, C.pom); } else { r(c, X + 4, y - 20, 1, 13, C.woodD); r(c, X + 5, y - 18, 4, 2, '#e8a0b4'); r(c, X + 3, y - 13, 3, 2, '#e8a0b4'); r(c, X + 6, y - 11, 4, 2, '#e8a0b4'); } } },
    tea: function (c, x, y, w) { for (var i = 0; i < Math.floor(w / 13); i++) { var X = x + i * 13; if (i % 2) { r(c, X + 1, y - 7, 9, 7, K); r(c, X + 2, y - 6, 7, 5, '#7fae8e'); r(c, X + 2, y - 6, 2, 5, '#a8d0b0'); } else { r(c, X, y - 13, 11, 13, K); r(c, X + 1, y - 10, 9, 9, '#8a5a32'); r(c, X + 1, y - 10, 2, 9, '#b07a48'); r(c, X + 2, y - 12, 7, 2, '#c4965e'); } } },
    brush: function (c, x, y, w) { for (var i = 0; i < Math.floor(w / 15); i++) { var X = x + i * 15; if (i % 2 === 0) { r(c, X + 1, y - 9, 10, 9, K); r(c, X + 2, y - 8, 8, 7, '#e8dcc0'); for (var j = 0; j < 4; j++) { r(c, X + 2 + j * 2, y - 17 + (j % 2) * 2, 1, 9, C.wood); r(c, X + 2 + j * 2, y - 19 + (j % 2) * 2, 1, 3, K); } } else { for (j = 0; j < 3; j++) { r(c, X, y - 4 - j * 4, 13, 4, K); r(c, X + 1, y - 3 - j * 4, 11, 2, j % 2 ? '#f6e7bf' : '#efe0d0'); } } } },
    wine: function (c, x, y, w) { for (var i = 0; i < Math.floor(w / 14); i++) { var X = x + i * 14; r(c, X + 3, y - 16, 6, 4, K); r(c, X + 4, y - 15, 4, 3, C.pom); r(c, X, y - 13, 12, 13, K); r(c, X + 1, y - 12, 10, 11, i % 2 ? '#6a4a34' : '#4c6a58'); r(c, X + 2, y - 12, 2, 10, i % 2 ? '#9a7450' : '#7a9c86'); } },
    herbs: function (c, x, y, w) { for (var j = 0; j < 3; j++) { for (var i = 0; i < Math.floor(w / 9); i++) { r(c, x + i * 9, y - 9 - j * 9, 9, 9, K); r(c, x + 1 + i * 9, y - 8 - j * 9, 7, 7, '#a06a40'); r(c, x + 1 + i * 9, y - 8 - j * 9, 7, 1, '#c48c58'); r(c, x + 4 + i * 9, y - 5 - j * 9, 1, 2, C.goldL); } } }
  };
  CAK.GOODS = GOODS;
  D.shop = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, d = dxOf(b), i; CAK.front(c, 2, W - 4, 60, d, { lit: lit, open: b.open, noWin: true, curtain: b.cloth || C.wood, door: C.wood, col: C.wood });
    [[9, d - 23], [d + 23, W - 9]].forEach(function (q) { var x = q[0], w = q[1] - q[0]; if (w < 28) { return; }
      if (b.shutters) { r(c, x, -47, w, 40, K); for (i = x + 1; i < x + w - 1; i += 7) { r(c, i, -46, 6, 38, C.wood); r(c, i, -46, 1, 38, C.woodL); r(c, i + 5, -46, 1, 38, C.woodD); } r(c, x, -30, w, 4, K); r(c, x + 1, -29, w - 2, 2, C.woodL); return; }
      r(c, x, -47, w, 40, K); r(c, x + 1, -46, w - 2, 26, lit ? '#a8642c' : '#5a3a28'); r(c, x + 1, -46, w - 2, 6, lit ? '#7a4520' : '#38221a'); r(c, x + 1, -34, w - 2, 1, C.woodD); if (lit) { r(c, x + 4, -30, w - 8, 8, '#e0a050'); }
      c.save(); c.beginPath(); c.rect(x + 1, -46, w - 2, 28); c.clip(); if (GOODS[b.goods]) { GOODS[b.goods](c, x + 3, -20, w - 5); } c.restore();
      r(c, x - 2, -21, w + 4, 7, K); r(c, x - 1, -20, w + 2, 3, C.woodL); r(c, x - 1, -17, w + 2, 2, C.wood); r(c, x, -14, w, 8, C.wood); for (i = x + 6; i < x + w - 2; i += 9) { r(c, i, -14, 1, 8, C.woodD); } r(c, x, -7, w, 1, K); });
    CAK.roof(c, -8, W + 8, -H + 2, -55);
    if (!b.shutters) { board(c, W - 30, -55, b.goods); } };
  // the picture board that says what a shop sells: a silk bolt, a face, a bowl, a brush, a wine jar, a bundle of herbs
  function board(c, x, y, g) { r(c, x + 4, y, 1, 5, K); r(c, x + 17, y, 1, 5, K); r(c, x, y + 4, 22, 23, K); r(c, x + 1, y + 5, 20, 21, C.woodL); r(c, x + 3, y + 7, 16, 17, C.paper); r(c, x + 1, y + 5, 20, 1, '#cd8c55'); var X = x + 3, Y = y + 7;
    if (g === 'silk') { r(c, X, Y + 2, 16, 6, K); r(c, X + 1, Y + 3, 14, 4, C.woodL); r(c, X + 3, Y + 2, 10, 14, K); r(c, X + 4, Y + 3, 8, 12, C.pom); r(c, X + 4, Y + 3, 8, 1, C.pomL); r(c, X + 4, Y + 6, 8, 1, C.pomD); r(c, X + 6, Y + 7, 1, 8, C.pomD); r(c, X + 9, Y + 7, 1, 8, C.pomL); r(c, X + 4, Y + 12, 8, 1, C.goldL); }
    else if (g === 'paint') { Pix.disc(c, X + 8, Y + 9, 5, K); Pix.disc(c, X + 8, Y + 10, 4, '#e8c0a0'); r(c, X + 5, Y + 2, 6, 4, K); r(c, X + 6, Y + 9, 1, 2, K); r(c, X + 10, Y + 9, 1, 2, K); r(c, X + 8, Y + 12, 1, 1, C.pom); }
    else if (g === 'tea') { r(c, X + 2, Y + 7, 12, 3, K); r(c, X + 3, Y + 9, 10, 3, K); r(c, X + 5, Y + 12, 6, 2, K); r(c, X + 3, Y + 8, 10, 2, C.jade); r(c, X + 5, Y + 10, 6, 2, C.jade); r(c, X + 5, Y + 3, 1, 3, C.stoneD); r(c, X + 9, Y + 2, 1, 4, C.stoneD); }
    else if (g === 'brush') { r(c, X + 7, Y + 1, 3, 9, K); r(c, X + 8, Y + 1, 1, 8, C.woodL); r(c, X + 6, Y + 9, 5, 4, K); r(c, X + 7, Y + 9, 3, 3, '#e8dcc0'); r(c, X + 7, Y + 12, 3, 3, K); }
    else if (g === 'wine') { r(c, X + 6, Y + 1, 5, 4, K); r(c, X + 7, Y + 2, 3, 2, C.paperD); r(c, X + 3, Y + 5, 11, 10, K); r(c, X + 4, Y + 6, 9, 8, '#7a4a34'); r(c, X + 5, Y + 6, 2, 7, '#a07556'); }
    else { r(c, X + 7, Y + 8, 3, 7, K); r(c, X + 8, Y + 8, 1, 6, C.wood); [[3, 3], [9, 2], [6, 5], [2, 7], [11, 6]].forEach(function (q) { r(c, X + q[0], Y + q[1], 4, 4, K); r(c, X + q[0] + 1, Y + q[1] + 1, 2, 2, C.greenL); }); r(c, X + 5, Y + 10, 7, 1, C.pom); } }
  // a market stall with a cloth roof on poles. goods: fruit bread noodles spice rugs tea
  D.cloth = function (c, b, lit) { var W = b.w * TS, a = b.cloth || C.whiteD, e = b.cloth2 || sh(a, .13), i, x, g = b.goods, top = -100;
    [4, W - 9].forEach(function (x) { r(c, x, -90, 5, 90, K); r(c, x + 1, -90, 3, 89, C.woodL); r(c, x + 3, -90, 1, 89, C.woodD); });
    r(c, 8, -70, W - 16, 38, 'rgba(42,26,18,.20)');
    // the counter
    r(c, 6, -34, W - 12, 34, K); r(c, 7, -33, W - 14, 10, C.woodL); r(c, 7, -33, W - 14, 1, '#c48c58'); r(c, 7, -23, W - 14, 22, C.wood); for (i = 16; i < W - 10; i += 11) { r(c, i, -23, 1, 22, C.woodD); r(c, i + 1, -23, 1, 22, C.woodL); } r(c, 7, -4, W - 14, 3, C.woodD);
    var bask = function (x, y, w, cols) { r(c, x, y - 7, w, 8, K); r(c, x + 1, y - 6, w - 2, 6, '#c08a4e'); for (var q = x + 2; q < x + w - 1; q += 3) { r(c, q, y - 5, 1, 5, '#8a5a32'); } for (var j = 0; j < 2; j++) { for (var k = 0; k < Math.floor((w - 2 - j * 5) / 5); k++) { var X = x + 2 + j * 2 + k * 5, Y = y - 11 - j * 3, cc = cols[(k + j) % cols.length]; r(c, X - 1, Y - 1, 6, 6, K); r(c, X, Y, 4, 4, cc); r(c, X, Y, 2, 2, sh(cc, .4)); } } };
    if (g === 'fruit') { bask(12, -24, 24, ['#e8a0a0', '#f0b8a8']); bask(40, -24, 24, ['#e87820', '#f09a3a']); bask(68, -24, 24, ['#c4262e', '#d84a3a']); if (W > 120) { bask(96, -24, W - 108, ['#d8c84a', '#b8b83e']); } }
    if (g === 'bread') { for (i = 0; i < Math.floor((W - 26) / 17); i++) { x = 13 + i * 17; for (var j = 0; j < 3 - i % 2; j++) { Pix.ellipse(c, x + 7, -28 - j * 4, 8, 4, K); Pix.ellipse(c, x + 7, -28 - j * 4, 7, 3, '#e0a858'); r(c, x + 3, -30 - j * 4, 5, 1, '#f4cc84'); r(c, x + 5, -28 - j * 4, 1, 1, '#8a5a22'); r(c, x + 9, -29 - j * 4, 1, 1, '#8a5a22'); } } }
    if (g === 'noodles') { r(c, 14, -46, 30, 20, K); r(c, 15, -45, 28, 18, '#4e4a4a'); r(c, 15, -45, 28, 4, '#8a8682'); r(c, 17, -48, 24, 4, K); r(c, 18, -47, 22, 2, '#f0e0b0'); r(c, 24, -30, 10, 4, '#f0642e'); for (i = 0; i < 4; i++) { x = 54 + i * 15; if (x > W - 22) { break; } r(c, x, -33, 13, 7, K); r(c, x + 1, -32, 11, 5, '#e8e0d0'); r(c, x + 2, -33, 9, 2, '#f0d890'); } }
    if (g === 'spice') { var cs = ['#c8502a', '#d8a030', '#8a5a32', '#7a8a3a', '#b03a3a', '#e0c070']; for (i = 0; i < Math.floor((W - 24) / 17); i++) { x = 12 + i * 17; r(c, x, -30, 15, 8, K); r(c, x + 1, -29, 13, 6, '#d8c8a0'); for (j = 0; j < 6; j++) { r(c, x + 2 + j, -31 - j, 12 - j * 2, 2, j === 5 ? sh(cs[i % 6], .3) : cs[i % 6]); } r(c, x + 3, -33, 2, 3, sh(cs[i % 6], .35)); } }
    if (g === 'rugs') { var rc = [['#b23a2c', '#e8c878'], ['#3f6a7a', '#e8dcc0'], ['#8e4a2a', '#d8a441'], ['#7a2a3a', '#e8c0a0']]; for (i = 0; i < Math.floor((W - 16) / 34); i++) { x = 12 + i * 34; r(c, x, -66, 30, 46, K); r(c, x + 1, -65, 28, 44, rc[i % 4][0]); r(c, x + 3, -63, 24, 40, rc[i % 4][1]); r(c, x + 5, -61, 20, 36, rc[i % 4][0]); for (j = 0; j < 5; j++) { r(c, x + 15 - j, -43 - 5 + j, j * 2 + 1, 1, rc[i % 4][1]); r(c, x + 15 - j, -43 + 5 - j, j * 2 + 1, 1, rc[i % 4][1]); } for (j = 1; j < 29; j += 3) { r(c, x + j, -20, 1, 3, rc[i % 4][1]); } } }
    if (g === 'tea') { r(c, 13, -42, 26, 15, K); r(c, 14, -41, 24, 12, '#4a4a48'); r(c, 15, -41, 4, 11, '#7a7e82'); r(c, 11, -45, 30, 5, K); r(c, 12, -44, 28, 2, '#8c8f92'); r(c, 15, -43, 22, 1, '#a07556'); r(c, 32, -56, 2, 13, K); r(c, 33, -56, 1, 12, C.woodL); for (i = 0; i < 5; i++) { x = 48 + i * 13; if (x > W - 20) { break; } r(c, x, -32, 10, 6, K); r(c, x + 1, -31, 8, 4, '#7fae8e'); r(c, x + 1, -31, 8, 1, '#c8d8a0'); } }
    if (lit) { r(c, 8, -60, W - 16, 26, 'rgba(255,190,90,.22)'); }
    // the cloth: stripes that sag, a straight hem
    for (x = -5; x < W + 5; x++) { var q = Math.floor((x + 5) / 12) % 2, f = (x + 5) / (W + 10), sag = Math.round(Math.sin(f * Math.PI) * 4), col = q ? e : a, edge = (x + 5) % 12, sc = 5; r(c, x, top - 8 + sag, 1, 36 + sc, K); r(c, x, top - 7 + sag, 1, 34 + sc, x === -5 || x === W + 4 ? K : col); r(c, x, top - 7 + sag, 1, 5, x === -5 || x === W + 4 ? K : sh(col, .22)); r(c, x, top + 26 + sag, 1, 1 + sc - 1, x === -5 || x === W + 4 ? K : sh(col, -.2)); if (edge === 11) { r(c, x, top - 7 + sag, 1, 34, sh(col, -.18)); } }
    // a string of bronze coins on the counter
    if (W > 100 && CAK.coins) { CAK.coins(c, W - 36, -31, 4); } };
  D.pavilion = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, i; r(c, -2, -16, W + 4, 17, K); r(c, -1, -15, W + 2, 15, C.stone); r(c, -1, -15, W + 2, 3, C.stoneL); r(c, -1, -3, W + 2, 3, C.stoneDD); for (i = 10; i < W; i += 20) { r(c, i, -12, 1, 9, C.stoneD); }
    r(c, 6, -74, W - 12, 60, lit ? 'rgba(255,190,90,.30)' : 'rgba(42,26,18,.20)');
    // the far rail, a low table with two bowls
    r(c, 8, -44, W - 16, 3, C.redD); r(c, 8, -34, W - 16, 2, C.redD); for (i = 12; i < W - 10; i += 9) { r(c, i, -43, 2, 14, C.redD); }
    r(c, W / 2 - 24, -29, 48, 13, K); r(c, W / 2 - 23, -28, 46, 6, C.woodL); r(c, W / 2 - 23, -22, 46, 5, C.wood); r(c, W / 2 - 12, -31, 7, 4, K); r(c, W / 2 - 11, -30, 5, 2, C.jade); r(c, W / 2 + 6, -31, 6, 4, K); r(c, W / 2 + 7, -30, 4, 2, C.white);
    [6, W - 13].forEach(function (x) { CAK.column(c, x, -80, 66); }); r(c, 4, -84, W - 8, 8, K); r(c, 5, -83, W - 10, 5, C.red); r(c, 5, -83, W - 10, 1, C.redL);
    // bamboo blinds, half rolled up, a silk cord on each
    [[14, 40], [W - 54, 40]].forEach(function (q) { r(c, q[0], -76, q[1], 20, K); r(c, q[0] + 1, -76, q[1] - 2, 15, '#d3c090'); for (i = -75; i < -62; i += 3) { r(c, q[0] + 1, i, q[1] - 2, 1, '#a98b5c'); } r(c, q[0] + 1, -61, q[1] - 2, 4, '#be9a60'); r(c, q[0] + 1, -61, q[1] - 2, 1, '#e9d5a4'); [8, q[1] - 10].forEach(function (z) { r(c, q[0] + z, -76, 1, 22, C.pomD); }); });
    r(c, W / 2 - 20, -6, 40, 7, K); r(c, W / 2 - 19, -5, 38, 3, C.stoneL); r(c, W / 2 - 19, -2, 38, 2, C.stone);
    // the one row of green glazed tile in the house
    CAK.roof(c, -14, W + 14, -H - 42, -80, { inset: 34, ridge: C.glaze }); };
  // rammed earth with faint level lines, a little wider at the foot. Never brick
  function masonry(c, x, y, w, h, col) { var i, j; r(c, x, y, w, h, K); r(c, x + 1, y + 1, w - 2, h - 2, col); for (j = 7; j < h - 4; j += 9) { r(c, x + 1, y + j, w - 2, 1, sh(col, -.09)); r(c, x + 1, y + j + 1, w - 2, 1, sh(col, .07)); }
    for (i = 0; i < w * h / 420; i++) { var a = x + 4 + (h3(i, w, 5) * (w - 16) | 0), b = y + 4 + (h3(i, w, 6) * (h - 10) | 0); r(c, a, b, 4 + (h3(i, w, 7) * 6 | 0), 1, sh(col, i % 2 ? -.12 : .12)); }
    r(c, x + 1, y + 1, 5, h - 2, sh(col, .14)); r(c, x + w - 9, y + 1, 8, h - 2, sh(col, -.14)); r(c, x + 1, y + h - 8, w - 2, 7, sh(col, -.13)); r(c, x + 1, y + h - 8, w - 2, 1, sh(col, -.2)); }
  // a passage through the earth: a flat timber lintel and slanting timbers, as in the Tang gates; col the shut leaves
  function arch(c, x, y, w, h, col, lit) { var i, q; for (i = 0; i < 12; i++) { q = Math.round(w / 2 - 11 + i); r(c, x + w / 2 - q - 4, y - h + i, q * 2 + 8, 1, K); r(c, x + w / 2 - q - 3, y - h + i, q * 2 + 6, 1, i === 0 ? K : i < 4 ? C.woodL : C.wood); r(c, x + w / 2 - q, y - h + i, q * 2, 1, i < 5 ? (i === 4 ? K : C.wood) : col ? sh(col, -.3) : '#241610'); }
    r(c, x - 4, y - h + 12, w + 8, h - 12, K); r(c, x - 3, y - h + 12, 3, h - 12, C.woodL); r(c, x + w, y - h + 12, 3, h - 12, C.woodD); r(c, x, y - h + 10, w, h - 10, col || '#2c1a12');
    if (col) { r(c, x, y - h + 10, w / 2 - 1, h - 10, col); r(c, x + w / 2 + 1, y - h + 10, w / 2 - 1, h - 10, sh(col, -.12)); r(c, x + w / 2 - 1, y - h + 5, 2, h - 5, K); for (var j = 0; j < Math.floor((h - 14) / 9); j++) { for (i = 0; i < Math.floor(w / 9); i++) { var X = x + 4 + i * 9; if (Math.abs(X - x - w / 2) > 3) { r(c, X, y - h + 14 + j * 9, 3, 3, C.goldL); r(c, X + 1, y - h + 16 + j * 9, 2, 1, '#8a6420'); } } } r(c, x + w / 2 - 6, y - 24, 4, 5, C.goldL); r(c, x + w / 2 + 3, y - 24, 4, 5, C.goldL); } }
  function tower(c, x, w, foot, wh, rh, lit, o) { o = o || {}; c.save(); c.translate(0, foot); CAK.front(c, x, w, wh, null, { lit: lit, rich: true, noDoor: true, col: C.red }); c.restore(); r(c, x - 8, foot - 9, w + 16, 9, K); r(c, x - 7, foot - 8, w + 14, 2, C.redL); r(c, x - 7, foot - 6, w + 14, 1, C.redD); for (var i = x - 4; i < x + w + 6; i += 8) { r(c, i, foot - 6, 2, 5, C.red); } r(c, x - 7, foot - 2, w + 14, 1, C.redD); brackets(c, x, foot - wh, w); CAK.roof(c, x - 16, x + w + 16, foot - wh - rh, foot - wh + 1, { inset: o.inset || 26, owl: true }); }
  D.citygate = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, base = 92, i, d = dxOf(b); masonry(c, 0, -base, W, base, C.wall); r(c, -4, -base - 6, W + 8, 9, K); r(c, -3, -base - 5, W + 6, 4, C.stoneL); r(c, -3, -base - 1, W + 6, 2, C.stoneD);
    [d - 26, d - 122, d + 70].forEach(function (x) { if (x > 14 && x + 52 < W - 10) { arch(c, x, 0, 52, 72, C.leaf, lit); } }); r(c, 0, -3, W, 3, 'rgba(42,26,18,.35)');
    tower(c, 44, W - 88, -base - 4, 46, 54, lit, { inset: 36 }); };
  D.southgate = function (c, b, lit) { var W = b.w * TS, H = b.h * TS; masonry(c, 0, -76, W, 78, C.wall); r(c, -4, -82, W + 8, 9, K); r(c, -3, -81, W + 6, 4, C.stoneL); r(c, -3, -77, W + 6, 2, C.stoneD); arch(c, W / 2 - 30, 2, 60, 62, C.leaf, lit); arch(c, W / 2 - 122, 2, 44, 54, C.leaf, lit); arch(c, W / 2 + 78, 2, 44, 54, C.leaf, lit); tower(c, 48, W - 96, -80, 40, 48, lit, { inset: 34 }); };
  D.drumtower = function (c, b, lit) { var W = b.w * TS, base = 64, d = dxOf(b); masonry(c, 2, -base, W - 4, base, C.wall); r(c, -3, -base - 6, W + 6, 9, K); r(c, -2, -base - 5, W + 4, 4, C.stoneL); r(c, -2, -base - 1, W + 4, 2, C.stoneD); arch(c, d - 20, 0, 40, 50, C.wood, lit);
    // open drum room: columns, the great red drum
    var f = -base - 4, w = W - 32, x = 16; r(c, x, f - 48, w, 48, K); r(c, x + 1, f - 47, w - 2, 46, lit ? '#a8642c' : '#5a3a28'); r(c, x + 1, f - 47, w - 2, 8, lit ? '#7a4520' : '#38221a'); Pix.disc(c, d, f - 23, 19, K); Pix.disc(c, d, f - 23, 18, C.pom); Pix.disc(c, d, f - 23, 14, K); Pix.disc(c, d, f - 23, 13, '#ecd9b0'); Pix.disc(c, d - 2, f - 25, 9, '#f8ecd0'); r(c, d - 3, f - 26, 6, 6, '#d8bc88'); for (var i = 0; i < 8; i++) { r(c, Math.round(d + Math.cos(i * .785 + .4) * 16) - 1, Math.round(f - 23 + Math.sin(i * .785 + .4) * 16) - 1, 2, 2, C.goldL); }
    [x, x + w - 7].forEach(function (q) { CAK.column(c, q, f - 47, 46); }); r(c, x - 8, f - 10, w + 16, 10, K); r(c, x - 7, f - 9, w + 14, 2, C.redL); for (i = x - 4; i < x + w + 6; i += 8) { r(c, i, f - 7, 2, 6, C.red); } r(c, x - 7, f - 2, w + 14, 1, C.redD); brackets(c, x, f - 50, w); CAK.roof(c, x - 18, x + w + 18, f - 98, f - 49, { inset: 30, owl: true }); };
  D.pagoda = function (c, b, lit) { var W = b.w * TS, d = W >> 1, y = -12, w = W - 14, i, fl; r(c, -8, -13, W + 16, 14, K); r(c, -7, -12, W + 14, 12, C.stone); r(c, -7, -12, W + 14, 3, C.stoneL); r(c, -7, -3, W + 14, 3, C.stoneDD); for (i = 8; i < W; i += 21) { r(c, i, -9, 1, 6, C.stoneD); }
    for (fl = 0; fl < 7; fl++) { var h = fl === 0 ? 46 : 34 - fl * 2, x = d - (w >> 1), col = '#d2ac78'; r(c, x, y - h, w, h, K); r(c, x + 1, y - h, w - 2, h - 1, col); r(c, x + 1, y - h, 4, h - 1, sh(col, .22)); r(c, x + w - 1 - (w * .2 | 0), y - h, w * .2 | 0, h - 1, sh(col, -.16)); for (i = 4; i < h; i += 4) { r(c, x + 1, y - i, w - 2, 1, sh(col, -.1)); }
      var n = Math.max(3, 7 - fl); for (i = 0; i <= n; i++) { r(c, x + 1 + Math.round((w - 5) * i / n), y - h, 2, h - 1, sh(col, -.22)); }
      var aw = fl === 0 ? 24 : Math.max(8, 15 - fl), ah = fl === 0 ? 34 : Math.max(11, 19 - fl); r(c, d - aw / 2 - 1, y - ah, aw + 2, ah, K); r(c, d - aw / 2 + 1, y - ah - 2, aw - 2, 2, K); r(c, d - aw / 2, y - ah + 1, aw, ah - 1, lit ? C.lit : '#4a2e1e'); if (fl === 0) { r(c, d - aw / 2, y - ah + 1, 5, ah - 1, C.redD); r(c, d + aw / 2 - 5, y - ah + 1, 5, ah - 1, C.redD); } if (lit) { r(c, d - aw / 2 + 2, y - ah + 5, aw - 4, ah - 6, C.litL); }
      if (fl > 0 && w > 60) { [-1, 1].forEach(function (s) { var q = d + s * (w * .3 | 0); r(c, q - 5, y - ah + 2, 10, ah - 4, K); r(c, q - 4, y - ah + 3, 8, ah - 6, lit ? C.lit : '#5a3a28'); }); }
      y -= h; // the stepped brick eaves
      for (i = 0; i < 4; i++) { r(c, x - 3 - i * 2, y - 2 - i * 2, w + 6 + i * 4, 3, K); r(c, x - 2 - i * 2, y - 1 - i * 2, w + 4 + i * 4, 2, i % 2 ? '#e4c490' : '#c09a66'); } r(c, x - 10, y - 11, w + 20, 5, K); r(c, x - 9, y - 10, w + 18, 3, C.tile); r(c, x - 9, y - 10, w + 18, 1, C.tileLL); y -= 9; w -= 15; }
    var tw = w + 34; for (i = 0; i < 16; i++) { var q = Math.round((tw / 2) * Math.pow(1 - i / 16, 1.4)) + 3; r(c, d - q - 1, y - 1 - i, q * 2 + 2, 2, K); r(c, d - q, y - i, q * 2, 1, i % 4 === 0 ? C.tileD : C.tile); r(c, d - q, y - i, Math.max(2, q * .6 | 0), 1, i % 4 === 0 ? C.tile : C.tileL); }
    r(c, d - 2, y - 38, 5, 24, K); r(c, d - 1, y - 37, 3, 22, C.gold); Pix.disc(c, d, y - 22, 5, K); Pix.disc(c, d, y - 22, 4, C.gold); Pix.disc(c, d, y - 31, 4, K); Pix.disc(c, d, y - 31, 3, C.goldL); };
  D.barracks = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, d = dxOf(b); CAK.front(c, 2, W - 4, 58, d, { lit: lit, open: b.open, wall: '#e8d8b8', col: C.woodD, door: C.wood, dw: 36, dh: 42 }); [[30, 1], [W - 42, 1]].forEach(function (q) { CAK.shield(c, q[0], -42); }); CAK.roof(c, -8, W + 8, -H + 2, -52); };
  CAK.shield = function (c, x, y) { Pix.disc(c, x + 6, y + 6, 8, K); Pix.disc(c, x + 6, y + 6, 7, C.pom); Pix.disc(c, x + 6, y + 6, 3, C.gold); r(c, x + 2, y + 2, 3, 2, '#e8786a'); };
  D.none = function () { };
  // the small house at the barracks gate: open front, a rack of shields, a table
  D.guardhouse = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, d = dxOf(b); CAK.front(c, 2, W - 4, 56, d, { lit: lit, open: true, wall: '#e8d8b8', col: C.woodD, door: C.wood, dw: 34, dh: 40, noWin: true }); [16, 32, W - 46, W - 30].forEach(function (x) { CAK.shield(c, x, -38); }); CAK.lantern(c, d + 24, -48, lit); CAK.roof(c, -8, W + 8, -H - 4, -50); };
  D.stable = function (c, b, lit) { var W = b.w * TS, H = b.h * TS, i; r(c, 2, -58, W - 4, 58, K); r(c, 3, -58, W - 6, 57, lit ? '#8a5228' : '#4a3022'); r(c, 3, -58, W - 6, 12, '#2e1c14'); for (i = 0; i < W / 5; i++) { r(c, 5 + (h3(i, 3, 3) * (W - 14) | 0), -9 + (h3(i, 4, 3) * 7 | 0), 5, 1, i % 2 ? C.hay : C.hayD); }
    var n = Math.floor(W / 64), g = (W - 8) / n; for (i = 0; i < n; i++) { var x = Math.round(4 + g * i + g / 2); if (Math.abs(x - dxOf(b)) > 26) { CAK.horse(c, x, -14, i); } } for (i = 0; i <= n; i++) { x = Math.round(2 + (W - 11) * i / n); r(c, x, -56, 8, 56, K); r(c, x + 1, -56, 6, 55, C.woodL); r(c, x + 5, -56, 2, 55, C.woodD); }
    for (i = 0; i < n; i++) { x = Math.round(4 + g * i + g / 2); if (Math.abs(x - dxOf(b)) <= 26) { continue; } var a = Math.round(4 + g * i + 4); r(c, a, -20, g - 5, 6, K); r(c, a, -19, g - 5, 4, C.woodL); r(c, a, -9, g - 5, 6, K); r(c, a, -8, g - 5, 4, C.wood); } CAK.roof(c, -8, W + 8, -H + 2, -52, { tails: false, col: '#7c6a56' }); };
  // a horse's head and neck looking out over the rail
  CAK.horse = function (c, x, y, i) { var col = ['#8a5230', '#5e3a26', '#c8b094'][i % 3], L = sh(col, .2), M = i % 3 === 2 ? '#7a5a44' : '#2a1a14'; r(c, x - 9, y - 22, 17, 24, K); r(c, x - 8, y - 21, 15, 22, col); r(c, x - 14, y - 32, 18, 14, K); r(c, x - 13, y - 31, 16, 12, col); r(c, x - 13, y - 31, 16, 3, L); r(c, x - 19, y - 27, 8, 10, K); r(c, x - 18, y - 26, 8, 8, sh(col, -.12)); r(c, x - 17, y - 21, 2, 2, K); r(c, x - 7, y - 28, 2, 3, K); r(c, x - 3, y - 36, 4, 6, K); r(c, x - 2, y - 35, 2, 4, L); r(c, x + 2, y - 32, 5, 28, K); r(c, x + 3, y - 31, 3, 26, M); r(c, x - 14, y - 24, 14, 1, C.pom); r(c, x - 11, y - 31, 1, 12, C.pom); };

  CAK.building = function (c, b, lit) { (D[b.ca] || D.house)(c, b, lit); };
  CAK.draws = D;
  function draw(c, b, glow) { var lit = CAK.dark(), W = b.w * TS, up = 330, p = CAK.pic('b:' + b.id + (lit ? '*' : ''), W + 80, up + b.h * TS + 30, 40, up + b.h * TS, function (k) { CAK.building(k, b, lit); }); if (b.ca === 'cloth' && b.npc && !(Town.isOpen && !Town.isOpen(b)) && window.Actors && Actors.draw) { c.save(); Actors.draw(c, b.npc, (b.x + b.w / 2) * 16 + (b.sx || 0), (b.y + b.h) * 16 + 1, { dir: 'down', seed: b.x, noShadow: true }); c.restore(); View.at(c, b.x * 16, (b.y + b.h) * 16); } CAK.put(c, p);
    if (glow) { var d = dxOf(b), y = b.mark || -62; r(c, d - 20, y, 40, 5, K); r(c, d - 19, y + 1, 38, 3, '#f6cf4a'); r(c, d - 19, y + 1, 38, 1, '#fff0a8'); } }
  var DR = Town.drawers = Town.drawers || {};
  DR.ca = draw;
  var st = DR.stall; DR.stall = function (c, b, g, t) { if (b.ca) { return draw(c, b, g, t); } if (st) { return st(c, b, g, t); } Town.drawBuilding(c, b, g, t); };

  /* The light of the evening: the engine makes one light map for the whole place with its camera at the top left corner, and
     then only the things near that corner give light. In Chang'an every lamp counts, wherever it stands. After the drum the avenues are dark: light
     comes from the barred windows and doors, the fires, the lamps inside the wards; round her there is a little pale moonlight. */
  var lights = Town.lights; Town.lights = function (c, t, dark) { if (!here()) { return lights.apply(this, arguments); }
    // the light map is made once for the whole city, so what moves with her is drawn on every frame instead
    if (!View._lm) { lights.apply(this, arguments); var P = window.ET && ET.P; if (dark && P) { View.at(c, P.x, P.y); [170, 120, 74].forEach(function (R) { View.glow(c, 0, -14, R, '150,172,220', .08); }); } return; }
    Town.things.forEach(function (o) { Props.light(c, o, t, dark); }); if (dark) { Town.B.forEach(function (b) { if (b.ca === 'none' || /gate$|tower|pagoda/.test(b.ca)) { return; } View.at(c, b.x * 16, (b.y + b.h) * 16); var W = b.w * TS; if (b.ca !== 'cloth' && b.ca !== 'stable' && !b.shutters) { View.glow(c, W * .22, -26, 46, '255,200,120', .3); View.glow(c, W * .78, -26, 46, '255,200,120', .3); } if (Town.isOpen ? Town.isOpen(b) : b.open) { View.glow(c, dxOf(b), -34, 64, '255,205,130', .36); View.glow(c, dxOf(b), 10, 44, '255,205,130', .2); } }); } };

  /* ---------- the ground ---------- */
  var G = Town.groundExtra = Town.groundExtra || {};
  function speck(c, x, y, X, Y, n, cols, s) { for (var i = 0; i < n; i++) { var k = h3(x * 5 + i, y * 3 + s, 11); r(c, X + (h3(x * 7 + i, y, s) * 30 | 0), Y + (h3(x, y * 7 + i, s + 1) * 30 | 0), k > .6 ? 3 : k > .3 ? 2 : 1, 1, cols[i % cols.length]); } }
  function earth(c, x, y, X, Y) { r(c, X, Y, TS, TS, C.earth); for (var q = 0; q < 3; q++) { if (h3(x * 3 + q, y, 21) > .45) { var bx = X + (h3(x * 3 + q, y, 22) * 14 | 0), by = Y + (h3(x, y * 3 + q, 23) * 24 | 0), bw = 10 + (h3(x + q, y, 24) * 8 | 0); r(c, bx + 2, by, bw - 4, 6, q % 2 ? '#d8b48c' : '#c99f76'); r(c, bx, by + 2, bw, 3, q % 2 ? '#d8b48c' : '#c99f76'); } } speck(c, x, y, X, Y, 9, [C.earthL, C.earthD, C.earthL, C.earthD], 31); if (h3(x, y, 40) > .84) { var a = X + (h3(x, y, 41) * 22 | 0) + 3, b = Y + (h3(x, y, 42) * 22 | 0) + 4; r(c, a, b, 5, 3, '#a89272'); r(c, a + 1, b, 3, 1, '#d6c6a6'); r(c, a, b + 3, 6, 1, C.earthD); } if (h3(x, y, 43) > .93) { a = X + 6 + (h3(x, y, 44) * 14 | 0); r(c, a, Y + 18, 1, 4, C.greenD); r(c, a + 2, Y + 16, 1, 6, C.green); r(c, a + 4, Y + 19, 1, 3, C.greenD); } }
  function grass(c, x, y, X, Y) { r(c, X, Y, TS, TS, '#7da24c'); for (var q = 0; q < 3; q++) { var bx = X + (h3(x * 3 + q, y, 51) * 14 | 0), by = Y + (h3(x, y * 3 + q, 57) * 24 | 0); r(c, bx + 2, by, 12, 7, q % 2 ? '#84a950' : '#769b47'); r(c, bx, by + 2, 16, 3, q % 2 ? '#84a950' : '#769b47'); } for (var i = 0; i < 14; i++) { var a = X + (h3(x * 9 + i, y, 52) * 30 | 0), b = Y + (h3(x, y * 9 + i, 53) * 27 | 0), q = i % 3; r(c, a, b + 1, 1, 3, q ? '#648a3c' : '#94b860'); r(c, a + 1, b, 1, 3, q ? '#6d9342' : '#a4c66e'); } if (h3(x, y, 54) > .8) { a = X + 4 + (h3(x, y, 55) * 22 | 0); b = Y + 5 + (h3(x, y, 56) * 20 | 0); var f = ['#f6f0e0', '#f2cf5a', '#e89aa8'][x * 3 + y & 1 ? 0 : (x + y) % 3]; r(c, a, b, 3, 3, f); r(c, a + 1, b + 1, 1, 1, '#d8a030'); r(c, a + 1, b + 3, 1, 3, '#648a3c'); } }
  function soft(c, x, y, X, Y, tile, is, col, D2) { var T0 = is(x, y - 1), T1 = is(x, y + 1), L0 = is(x - 1, y), L1 = is(x + 1, y), i, n; for (i = 0; i < TS; i += 2) { if (T0) { n = 1 + Math.floor(h3(X + i, Y, 61) * 5); r(c, X + i, Y, 2, n, col); r(c, X + i, Y + n, 2, 1, D2); } if (T1) { n = 1 + Math.floor(h3(X + i, Y, 62) * 4); r(c, X + i, Y + TS - n, 2, n, col); } if (L0) { n = 1 + Math.floor(h3(X, Y + i, 63) * 5); r(c, X, Y + i, n, 2, col); } if (L1) { n = 1 + Math.floor(h3(X, Y + i, 64) * 5); r(c, X + TS - n, Y + i, n, 2, col); } } }
  function isEarth(tile) { return function (x, y) { var t = tile(x, y); return t === 'd' || t === 'a'; }; }
  function rut(c, X, Y, v, at, x, y) { for (var i = 0; i < TS; i += 2) { var w = Math.round(Math.sin(((v ? Y : X) + i) / 41 + at) * 2), g = h3((v ? Y : X) + i, at, 71); if (g > .9) { continue; } if (v) { r(c, X + at + w, Y + i, 4, 2, C.rut); r(c, X + at + w, Y + i, 1, 2, C.rutD); r(c, X + at + w + 4, Y + i, 1, 2, C.earthL); } else { r(c, X + i, Y + at + w, 2, 4, C.rut); r(c, X + i, Y + at + w, 2, 1, C.rutD); r(c, X + i, Y + at + w + 4, 2, 1, C.earthL); } } }
  function flags(c, x, y, X, Y) { r(c, X, Y, TS, TS, '#a89e8c'); for (var j = 0; j < 2; j++) { for (var i = 0; i < 2; i++) { var o = (y * 2 + j) % 2 * 8, a = X + i * 16 + o, k = h3(x * 2 + i, y * 2 + j, 81), q = k > .7 ? '#cec5b3' : k > .35 ? '#c4baa7' : '#bab09c', w = Math.min(15, X + TS - a); r(c, a, Y + j * 16, w, 15, q); r(c, a, Y + j * 16, w, 1, '#ded6c6'); r(c, a, Y + j * 16, 1, 15, '#d6cdbb'); if (o && i === 0) { r(c, X, Y + j * 16, 7, 15, q); r(c, X, Y + j * 16, 7, 1, '#ded6c6'); } if (k > .82) { r(c, a + 4, Y + j * 16 + 6, 4, 1, '#a39985'); r(c, a + 7, Y + j * 16 + 7, 3, 1, '#a39985'); } } } }
  function water(c, x, y, X, Y) { r(c, X, Y, TS, TS, C.water); var k = h3(x, y, 91); if (k > .35) { r(c, X + (k * 18 | 0), Y + 6 + (h3(x, y, 92) * 20 | 0), 11, 1, C.waterL); } if (k < .55) { r(c, X + (k * 34 | 0), Y + 3 + (h3(x, y, 93) * 24 | 0), 9, 1, C.waterD); } if (k > .7) { r(c, X + 4, Y + 24, 6, 1, '#a8d4dc'); } }
  var MY = {
    d: earth,
    a: function (c, x, y, X, Y, tile) { earth(c, x, y, X, Y); var v = x >= 32 && x <= 42; if (v) { if (x === 34 || x === 40 || x === 37) { rut(c, X, Y, true, 6, x, y); rut(c, X, Y, true, 21, x, y); } } else if (y === 15 || y === 30) { rut(c, X, Y, false, 5, x, y); rut(c, X, Y, false, 20, x, y); } },
    r: function (c, x, y, X, Y, tile) { flags(c, x, y, X, Y); soft(c, x, y, X, Y, tile, isEarth(tile), C.earth, '#9a907e'); },
    u: function (c, x, y, X, Y, tile) { grass(c, x, y, X, Y); soft(c, x, y, X, Y, tile, isEarth(tile), C.earth, '#648a3c'); },
    s: function (c, x, y, X, Y, tile) { r(c, X, Y, TS, TS, '#c5ad6a'); r(c, X + (h3(x, y, 95) * 14 | 0), Y + (h3(x, y, 94) * 22 | 0), 16, 8, '#c9b270'); r(c, X + (h3(x, y, 93) * 12 | 0), Y + (h3(x, y, 92) * 26 | 0), 18, 5, '#bfa662'); speck(c, x, y, X, Y, 8, ['#a89450', '#dcc88a', '#9aa456'], 96); if (h3(x, y, 97) > .72) { r(c, X + 8, Y + 14, 1, 4, '#8a9a46'); r(c, X + 10, Y + 12, 1, 6, '#a4b45a'); r(c, X + 20, Y + 22, 1, 4, '#8a9a46'); } if (h3(x, y, 98) > .8) { r(c, X + 14, Y + 6, 5, 3, '#a08a4c'); r(c, X + 14, Y + 6, 4, 1, '#7e6c3a'); } var out = function (i, j) { return tile(i, j) !== 's'; }; if (out(x, y - 1)) { r(c, X, Y + 2, TS, 3, '#f0e6cc'); } if (out(x, y + 1)) { r(c, X, Y + TS - 5, TS, 3, '#f0e6cc'); } if (out(x - 1, y)) { r(c, X + 2, Y + 2, 3, TS - 2, '#f0e6cc'); } if (out(x + 1, y)) { r(c, X + TS - 5, Y + 2, 3, TS - 2, '#f0e6cc'); } if (x === 56) { r(c, X + 14, Y, 3, TS, '#f0e6cc'); } },
    t: function (c, x, y, X, Y) { for (var j = 0; j < 4; j++) { r(c, X, Y + j * 8, TS, 8, C.stone); r(c, X, Y + j * 8, TS, 2, C.stoneL); r(c, X, Y + j * 8 + 6, TS, 2, C.stoneDD); } },
    x: function (c, x, y, X, Y) { (x > 78 ? grass : earth)(c, x, y, X, Y); },
    w: function (c, x, y, X, Y, tile) { water(c, x, y, X, Y); var land = function (i, j) { var t = tile(i, j); return t !== 'w' && t !== 'b' && t !== 'k' && t !== 'h'; }, st = x >= 74, i, n;
      if (land(x, y - 1)) { if (st) { r(c, X, Y, TS, 9, C.stoneD); r(c, X, Y, TS, 2, C.stoneL); r(c, X, Y + 9, TS, 4, C.waterD); } else { for (i = 0; i < TS; i += 2) { n = 5 + (h3(X + i, Y, 99) * 4 | 0); r(c, X + i, Y, 2, n, '#a07c4c'); r(c, X + i, Y, 2, 2, C.greenD); r(c, X + i, Y + n, 2, 3, C.waterD); } } }
      if (land(x, y + 1)) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 98) * 4 | 0); r(c, X + i, Y + TS - n, 2, n, st ? C.stoneD : C.greenD); r(c, X + i, Y + TS - n - 1, 2, 1, '#a8d4dc'); } }
      if (land(x - 1, y)) { if (st) { r(c, X, Y, 5, TS, C.stoneD); r(c, X, Y, 2, TS, C.stoneL); r(c, X + 5, Y, 2, TS, C.waterD); } else { for (i = 0; i < TS; i += 2) { n = 3 + (h3(X, Y + i, 97) * 4 | 0); r(c, X, Y + i, n, 2, C.greenD); r(c, X + n, Y + i, 2, 2, C.waterD); } } }
      if (land(x + 1, y)) { if (st) { r(c, X + TS - 5, Y, 5, TS, C.stoneD); r(c, X + TS - 5, Y, 1, TS, C.stoneDD); } else { for (i = 0; i < TS; i += 2) { n = 3 + (h3(X, Y + i, 96) * 4 | 0); r(c, X + TS - n, Y + i, n, 2, C.greenD); } } } },
    k: function (c, x, y, X, Y, tile) { r(c, X, Y, TS, TS, C.wood); for (var i = 0; i < 4; i++) { var q = h3(x * 4 + i, y, 94); r(c, X + i * 8, Y, 7, TS, q > .5 ? '#a87448' : '#9a683e'); r(c, X + i * 8, Y, 1, TS, '#c48c58'); r(c, X + i * 8 + 7, Y, 1, TS, C.woodD); r(c, X + i * 8 + 3, Y + (q * 26 | 0), 1, 3, C.woodD); } if (tile(x, y + 1) === 'w') { r(c, X, Y + TS - 6, TS, 6, C.woodD); r(c, X, Y + TS - 6, TS, 1, K); } if (tile(x, y - 1) === 'w') { r(c, X, Y, TS, 2, K); } if (tile(x - 1, y) === 'w') { r(c, X, Y, 2, TS, K); } if (tile(x + 1, y) === 'w') { r(c, X + TS - 2, Y, 2, TS, K); } },
    b: function (c, x, y, X, Y, tile) { water(c, x, y, X, Y); r(c, X, Y, TS, TS, C.stone); for (var i = 0; i < 4; i++) { r(c, X + i * 8, Y, 1, TS, C.stoneD); r(c, X + i * 8 + 1, Y, 1, TS, C.stoneL); } speck(c, x, y, X, Y, 4, [C.stoneL, C.stoneD], 90); if (tile(x, y - 1) !== 'b') { r(c, X, Y, TS, 7, K); r(c, X, Y + 1, TS, 3, C.stoneL); r(c, X, Y + 4, TS, 2, C.stoneD); } if (tile(x, y + 1) !== 'b') { r(c, X, Y + TS - 9, TS, 9, K); r(c, X, Y + TS - 8, TS, 3, C.stoneL); r(c, X, Y + TS - 5, TS, 4, C.stoneD); } }
  };
  CAK.ground = MY;
  // the letters are shared with every other place, so mine only answer while she is in Chang'an
  Object.keys(MY).forEach(function (l) { var old = G[l]; if (old) { G[l] = function (c, x, y, X, Y, tile) { return (here() ? MY[l] : old)(c, x, y, X, Y, tile); }; } else { Object.defineProperty(G, l, { configurable: true, enumerable: true, get: function () { return here() ? MY[l] : undefined; } }); } });
})();

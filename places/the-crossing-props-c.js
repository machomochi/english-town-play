/* EnglishTown: the furniture of The Crossing, set C (November, plans/11-november/november-build.md section 4):
   the dining room and kitchen, the guest floors, the offices and the kitchen yard. All drawn by code, 32 px a tile,
   from the footprint's bottom left corner upward, light from the upper left, one dark outline, the kit's own colours.
   The still part of each thing is drawn once on a small canvas and kept (bake); flames, steam, lamps, snow and clock
   hands are drawn every frame on top. Plain script. Needs js/core/view.js, props.js and places/the-crossing-kit.js.

   Options: cx-round {v:1 no plates}, cx-chair {face:'down'|'up'|'left'|'right'}, cx-door {n:year, dark:true no light under it},
   cx-painting {v:0 to 5}, cx-clocks {years:[4]}, cx-plant {v:0 or 1}. */
(function () {
  'use strict';
  var Pix = window.Pix, View = window.View, Props = window.Props, CX = window.CX; if (!Pix || !View || !Props || !CX) { return; }
  var r = Pix.r, bx = Pix.o, sh = Pix.shade, h3 = Pix.hash, K = Pix.K, C = CX.C;
  var TOP = '#b57b4b', TOPL = '#d39a63', FR = C.woodL, MAH = '#74382a', MAHL = '#98503a', WHITE = '#fffaf0', LINEN = '#ece5d8', FOLD = '#cfc6b8', STEEL = '#b9c0c8', STEELL = '#e6ebef', STEELD = '#828b96', IRON = '#3c3b42', IRONL = '#5d5c66';

  /* ---------- small tools ---------- */
  var baked = {}, M = 24;
  function bake(c, key, w, tall, fn) {
    if (c.isCrisp) { fn(c); return; }
    var k = baked[key]; if (!k) { k = document.createElement('canvas'); k.width = w + M * 2; k.height = tall + 12; var x = k.getContext('2d'); x.translate(M, tall); fn(x); baked[key] = k; }
    var s = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(k, -M, -tall); c.imageSmoothingEnabled = s;
  }
  // d: art(c,w,h,o) the still part, live(c,w,h,o,t) the moving part, key(o) what the still part depends on
  function def(id, fw, fh, tall, d) {
    d.fw = fw; d.fh = fh; d.tall = Math.max(6, tall - fh * 32 + 6);
    d.draw = function (c, w, h, o, t) { o = o || {}; bake(c, id + '|' + w + '|' + (d.key ? d.key(o) : ''), w, tall + 8, function (x) { d.art(x, w, h, o); }); if (d.live) { d.live(c, w, h, o, t || 0); } };
    Props.def(id, d);
  }
  function wall(id, fw, tall, d) { d.shadow = false; def(id, fw, 1, tall, d); }
  function el(c, x, y, rx, ry, col, edge) { Pix.ellipse(c, x, y, rx, ry, edge || K); if (rx > 1 && ry > 1) { Pix.ellipse(c, x, y, rx - 1, ry - 1, col); } }
  function line(c, x0, y0, x1, y1, n, col) { var s = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), i, k = Math.floor(n / 2); for (i = 0; i <= s; i++) { r(c, Math.round(x0 + (x1 - x0) * i / s) - k, Math.round(y0 + (y1 - y0) * i / s) - k, n, n, col); } }
  function path(c, pts, n, col) { for (var i = 0; i < pts.length - 1; i++) { line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], n, col); } }
  function rod(c, pts, n, col, lit) { path(c, pts, n + 2, K); path(c, pts, n, col); if (lit) { path(c, pts.map(function (p) { return [p[0] - Math.floor(n / 2), p[1]]; }), 1, lit); } }
  // a hanging line between two points
  function cable(c, x0, y0, x1, y1, sag, n, col) { var i, p = [], s = 12; for (i = 0; i <= s; i++) { var k = i / s; p.push([Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k))]); } path(c, p, n, col); }
  function panels(c, x, y, w, h, n, col) { var g = 4, pw = Math.floor((w - g * (n + 1)) / n), x0 = x + Math.floor((w - pw * n - g * (n - 1)) / 2), i; for (i = 0; i < n; i++) { var q = x0 + i * (pw + g); r(c, q, y, pw, h, sh(col, -0.34)); r(c, q + 1, y + 1, pw - 1, h - 1, sh(col, 0.26)); r(c, q + 1, y + 1, pw - 2, h - 2, sh(col, 0.08)); r(c, q + 2, y + 2, pw - 4, 1, sh(col, 0.2)); } }
  // a desk or counter: x, w wide, the top d deep, the front hh tall, its foot on the floor line
  function counter(c, x, w, d, hh, n, top, front) { var y = -(d + hh), i; top = top || TOP; front = front || FR;
    Pix.box(c, x, y, w, d, hh, top, front); r(c, x + 1, y + 1, w - 2, 1, sh(top, 0.35)); for (i = 0; i < w / 14; i++) { r(c, x + 5 + (h3(i, w, 3) * (w - 22) | 0), y + 3 + (h3(i, w, 4) * (d - 5) | 0), 9, 1, sh(top, -0.1)); }
    r(c, x + 1, y + d - 1, w - 2, 2, C.gold); r(c, x + 1, y + d - 1, w - 2, 1, C.goldL); r(c, x + 1, y + d + 1, w - 2, 2, sh(front, -0.35)); if (n) { panels(c, x + 1, y + d + 5, w - 2, hh - 11, n, front); } r(c, x + 1, -5, w - 2, 4, sh(front, -0.35)); }
  function glass(c, x, y, h, fill) { r(c, x, y - h, 5, h, K); r(c, x + 1, y - h + 1, 3, h - 2, '#dff0f4'); if (fill) { r(c, x + 1, y - h + 3, 3, h - 4, fill); } r(c, x + 1, y - h + 1, 1, h - 2, '#ffffff'); }
  function paper(c, x, y, w, h, red) { r(c, x, y, w, h, WHITE); r(c, x, y + h - 1, w, 1, FOLD); for (var j = 1; j < h - 1; j += 2) { r(c, x + 2, y + j, w - 4 - (j % 4), 1, '#a3a0a8'); } if (red) { r(c, x + w - 5, y + h - 4, 3, 2, C.redL); } }
  // a pile of forms, its foot at y, n sheets tall
  function pile(c, x, y, w, n, seed, lean) { var i, dx = 0, top; for (i = 0; i < n; i++) { dx = lean ? Math.round(Math.sin(i * 0.5 + seed) * lean) : 0; if (lean && h3(i, seed, 7) > 0.8) { dx += 1; } top = y - (i + 1) * 2; r(c, x + dx - 1, top - 1, w + 2, 4, K); r(c, x + dx, top, w, 2, i % 5 === 3 ? '#e9cfa0' : i % 7 === 5 ? '#d8b6b0' : LINEN); r(c, x + dx, top + 1, w, 1, '#b8ae9f'); r(c, x + dx, top, 1, 1, '#ffffff'); }
    top = y - n * 2 - 7; r(c, x + dx - 1, top - 1, w + 2, 9, K); r(c, x + dx, top, w, 7, WHITE); r(c, x + dx + 2, top + 1, w - 7, 1, '#8f8c96'); r(c, x + dx + 2, top + 3, w - 5, 1, '#b3b0b8'); r(c, x + dx + 2, top + 5, w - 9, 1, '#b3b0b8'); r(c, x + dx + w - 5, top + 4, 4, 2, C.redL); return top; }
  function steam(c, x, y, t, seed, n, up) { for (var i = 0; i < (n || 3); i++) { var ph = ((t * 0.42) + i / (n || 3) + seed) % 1, sy = Math.round(y - ph * (up || 20)), sx = x + Math.round(Math.sin(ph * 6 + i * 2 + seed * 5) * 3), a = c.globalAlpha; c.globalAlpha = a * (1 - ph) * 0.75; r(c, sx, sy, ph < 0.5 ? 3 : 4, 3, '#ffffff'); r(c, sx + 1, sy - 1, 2, 1, '#ffffff'); c.globalAlpha = a; } }
  function flame(c, x, y, t, seed) { var k = Math.sin(t * 7 + seed) > 0 ? 1 : 0; r(c, x - 1, y - 4, 3, 4, '#f0922e'); r(c, x, y - 6 - k, 1, 3, '#f0922e'); r(c, x, y - 4 - k, 1, 4, '#ffe9a8'); r(c, x, y - 1, 1, 1, '#fffbe6'); }
  function wood(c, x, y, w, h, col) { r(c, x, y, w, h, K); r(c, x + 1, y + 1, w - 2, h - 2, col); r(c, x + 1, y + 1, w - 2, 1, sh(col, 0.3)); r(c, x + 1, y + 1, 1, h - 2, sh(col, 0.16)); r(c, x + w - 2, y + 2, 1, h - 3, sh(col, -0.22)); }

  /* Strong capitals and digits, 7 px tall with thick uprights, for signs she must read on a phone. */
  var B = { A: '.###.|##.##|##.##|#####|##.##|##.##|##.##', B: '####.|##.##|##.##|####.|##.##|##.##|####.', C: '.####|##...|##...|##...|##...|##...|.####', D: '####.|##.##|##.##|##.##|##.##|##.##|####.', E: '#####|##...|##...|####.|##...|##...|#####',
    G: '.####|##...|##...|##.##|##.##|##.##|.####', H: '##.##|##.##|##.##|#####|##.##|##.##|##.##', I: '##|##|##|##|##|##|##', K: '##.##|##.##|####.|###..|####.|##.##|##.##', L: '##...|##...|##...|##...|##...|##...|#####',
    M: '##...##|###.###|#######|##.#.##|##...##|##...##|##...##', N: '##..##|###.##|######|##.###|##..##|##..##|##..##', O: '.###.|##.##|##.##|##.##|##.##|##.##|.###.', P: '####.|##.##|##.##|####.|##...|##...|##...', R: '####.|##.##|##.##|####.|##.##|##.##|##.##',
    S: '.####|##...|##...|.###.|...##|...##|####.', T: '######|..##..|..##..|..##..|..##..|..##..|..##..', V: '##.##|##.##|##.##|##.##|##.##|.###.|..#..', Y: '##.##|##.##|##.##|.###.|..#..|..#..|..#..', ' ': '..|..|..|..|..|..|..',
    0: '.###.|##.##|##.##|##.##|##.##|##.##|.###.', 1: '.##|###|.##|.##|.##|.##|.##', 2: '####.|...##|...##|.###.|##...|##...|#####', 3: '####.|...##|...##|.###.|...##|...##|####.', 4: '##.##|##.##|##.##|#####|...##|...##|...##',
    5: '#####|##...|##...|####.|...##|...##|####.', 6: '.###.|##...|##...|####.|##.##|##.##|.###.', 7: '#####|...##|...##|..##.|..##.|.##..|.##..', 8: '.###.|##.##|##.##|.###.|##.##|##.##|.###.', 9: '.###.|##.##|##.##|.####|...##|...##|.###.' };
  function glyph(ch) { return (B[ch] || B[' ']).split('|'); }
  function boldW(s) { s = String(s); var n = -1, i; for (i = 0; i < s.length; i++) { n += glyph(s[i])[0].length + 1; } return n; }
  function bold(c, s, cx, y, col) { s = String(s); var x = Math.round(cx - boldW(s) / 2), i, j, k; for (i = 0; i < s.length; i++) { var g = glyph(s[i]); for (j = 0; j < 7; j++) { for (k = 0; k < g[j].length; k++) { if (g[j][k] === '#') { r(c, x + k, y + j, 1, 1, col); } } } x += g[0].length + 1; } }

  /* ================= the dining room ================= */
  // a round cloth falling from an oval top
  function roundCloth(c, cx, cy, rx, ry, drop) { var dx, f, y0, s, hem, col; for (dx = -rx; dx <= rx; dx++) { f = Math.sqrt(Math.max(0, 1 - dx * dx / (rx * rx + 6))); y0 = Math.round(cy + ry * f); s = Math.sin(dx * 0.62 + 0.4); hem = drop + (s > 0.35 ? 1 : s < -0.55 ? -1 : 0); r(c, cx + dx, cy, 1, y0 - cy + hem + 1, K); if (dx === -rx || dx === rx) { continue; } col = s > 0.45 ? WHITE : s < -0.35 ? FOLD : LINEN; if (dx > rx * 0.62) { col = s > 0.45 ? LINEN : FOLD; } r(c, cx + dx, cy, 1, y0 - cy + hem, col); r(c, cx + dx, y0 + hem - 3, 1, 1, dx > rx * 0.62 ? C.redD : C.red); }
    Pix.ellipse(c, cx, cy, rx, ry, K); Pix.ellipse(c, cx, cy, rx - 1, ry - 1, LINEN); Pix.ellipse(c, cx - 1, cy - 1, rx - 3, ry - 3, WHITE); }
  function plate(c, x, y, napkin) { el(c, x, y, 8, 5, '#ffffff', '#8b95a0'); Pix.ellipse(c, x, y, 5, 3, C.goldL); Pix.ellipse(c, x, y, 4, 2, '#f4f1ea'); if (napkin) { r(c, x - 3, y - 5, 7, 6, C.redD); r(c, x - 2, y - 6, 5, 6, C.red); r(c, x - 1, y - 7, 3, 4, C.redL); r(c, x, y - 8, 1, 2, C.redL); } }
  def('cx-round', 2, 2, 72, { key: function (o) { return o.v ? 1 : 0; }, art: function (c, w, h, o) {
    el(c, 32, -5, 14, 4, C.wood); r(c, 21, -7, 14, 1, C.woodL); r(c, 28, -20, 9, 15, K); r(c, 29, -20, 7, 14, C.wood); r(c, 29, -20, 2, 14, C.woodL);
    roundCloth(c, 32, -42, 30, 16, 14);
    if (!o.v) { plate(c, 16, -41, true); plate(c, 48, -41, true); r(c, 5, -44, 1, 6, STEELD); r(c, 27, -44, 1, 6, STEELD); r(c, 26, -45, 1, 2, STEELD); r(c, 37, -44, 1, 6, STEELD); r(c, 59, -44, 1, 6, STEELD); r(c, 38, -45, 1, 2, STEELD);
      glass(c, 20, -49, 8, '#b5394a'); glass(c, 40, -49, 8, '#b5394a'); }
    el(c, 32, -39, 6, 3, C.brass); Pix.ellipse(c, 32, -40, 4, 1, C.goldL); r(c, 30, -54, 5, 14, K); r(c, 31, -53, 3, 13, WHITE); r(c, 33, -53, 1, 13, FOLD); r(c, 31, -51, 1, 3, '#ffffff'); r(c, 32, -55, 1, 2, K); },
    live: function (c, w, h, o, t) { flame(c, 32, -55, t, 1); },
    shadow: function (c) { View.oval(c, 37, -8, 31, 13, 0.34); },
    light: function (c, w, h, o, t, dark) { var k = Math.sin(t * 7) > 0 ? 1 : 0; View.glow(c, 32, -57, (dark ? 58 : 34) + k, '255,206,130', dark ? 0.36 : 0.16); } });

  function face(o) { var f = String(o.face == null ? 'down' : o.face).toLowerCase(); f = { front: 'down', back: 'up', s: 'down', n: 'up', w: 'left', e: 'right', 0: 'down', 1: 'left', 2: 'right', 3: 'up' }[f] || f; return f[0] === 'u' ? 'up' : f[0] === 'l' ? 'left' : f[0] === 'r' ? 'right' : 'down'; }
  def('cx-chair', 1, 1, 46, { key: face, art: function (c, w, h, o) { var f = face(o), i, wd = '#8a5233', wl = '#b37346';
    if (f === 'down') { r(c, 7, -12, 3, 12, K); r(c, 22, -12, 3, 12, K); wood(c, 7, -43, 18, 26, wd); r(c, 10, -46, 12, 4, K); r(c, 11, -45, 10, 3, wl); r(c, 10, -39, 12, 18, C.redD); r(c, 11, -38, 10, 17, C.red); r(c, 11, -38, 10, 2, C.redL); r(c, 15, -31, 2, 2, C.gold);
      Pix.box(c, 5, -22, 22, 9, 6, C.red, wd); r(c, 6, -21, 20, 2, C.redL); r(c, 6, -13, 20, 1, C.gold); r(c, 7, -7, 2, 6, wd); r(c, 23, -7, 1, 6, wd); }
    else if (f === 'up') { Pix.box(c, 5, -25, 22, 8, 8, C.red, wd); r(c, 7, -9, 3, 9, K); r(c, 22, -9, 3, 9, K); r(c, 8, -9, 1, 8, wl); r(c, 23, -9, 1, 8, wd); wood(c, 6, -40, 20, 32, wd); r(c, 9, -43, 14, 4, K); r(c, 10, -42, 12, 3, wl); r(c, 10, -35, 12, 20, sh(wd, -0.35)); for (i = 0; i < 3; i++) { r(c, 11 + i * 4, -35, 2, 20, wl); } r(c, 7, -13, 18, 1, sh(wd, -0.3)); }
    else { var L = f === 'left', X = function (x, ww) { return L ? 32 - x - ww : x; }, q = function (x, y, ww, hh, col) { r(c, X(x, ww), y, ww, hh, col); };// drawn facing right, turned over for left
      q(7, -12, 3, 12, K); q(22, -12, 3, 12, K); q(8, -12, 1, 11, wl); q(23, -12, 1, 11, wd); q(5, -24, 22, 17, K); q(6, -23, 20, 9, C.red); q(6, -23, 20, 2, C.redL); q(6, -14, 20, 1, C.gold); q(6, -13, 20, 5, wd); q(4, -45, 7, 34, K); q(5, -44, 5, 32, wd); q(5, -44, 5, 2, wl); q(8, -40, 2, 20, C.redL); q(5, -42, 1, 29, wl); } },
    shadow: function (c) { View.oval(c, 20, -3, 13, 5, 0.3); } });

  // the Manager's small table by the window: coffee, toast and a neat pile of forms at six in the morning
  def('cx-breakfast', 2, 1, 62, { art: function (c) { var i, x; r(c, 5, -14, 5, 14, K); r(c, 54, -14, 5, 14, K); r(c, 6, -14, 3, 13, C.woodL); r(c, 55, -14, 3, 13, C.wood);
    r(c, 1, -40, 62, 31, K); r(c, 2, -39, 60, 17, WHITE); r(c, 2, -23, 60, 1, FOLD); for (x = 2; x < 62; x++) { var s = Math.sin(x * 0.55); r(c, x, -22, 1, 12, s > 0.4 ? WHITE : s < -0.4 ? FOLD : LINEN); } r(c, 2, -13, 60, 1, C.red); r(c, 2, -15, 60, 1, C.redL);
    // silver coffee pot
    el(c, 13, -31, 9, 3, STEELL, STEELD); r(c, 7, -51, 12, 20, K); r(c, 8, -50, 10, 18, STEEL); r(c, 8, -50, 3, 18, STEELL); r(c, 16, -50, 2, 18, STEELD); r(c, 9, -53, 8, 3, K); r(c, 10, -52, 6, 1, STEELL); r(c, 12, -56, 3, 3, K); r(c, 13, -55, 1, 1, C.gold); r(c, 3, -48, 5, 3, K); r(c, 2, -50, 3, 3, K); r(c, 4, -47, 4, 1, STEELL); r(c, 3, -49, 1, 1, STEELL); r(c, 19, -48, 4, 2, K); r(c, 21, -48, 2, 11, K); r(c, 19, -39, 4, 2, K); r(c, 8, -41, 10, 1, C.gold);
    // cup on a saucer
    el(c, 29, -28, 6, 3, '#ffffff', '#8b95a0'); r(c, 25, -36, 8, 7, K); r(c, 26, -35, 6, 5, '#ffffff'); r(c, 26, -35, 6, 2, '#6a3e24'); r(c, 33, -34, 2, 4, K); r(c, 26, -31, 6, 1, C.red);
    // toast in its rack
    el(c, 40, -26, 6, 3, STEELL, STEELD); for (i = 2; i >= 0; i--) { var a = 34 + i * 4 - 1, b = -40 + (2 - i); r(c, a, b, 9, 12, K); r(c, a + 1, b + 1, 7, 10, '#b06a30'); r(c, a + 2, b + 2, 5, 8, '#eec07a'); r(c, a + 2, b + 2, 5, 1, '#f9dfa6'); } r(c, 32, -29, 16, 1, STEELD);
    // the forms, squared to the edge
    pile(c, 48, -26, 12, 7, 3, 0); r(c, 49, -50, 9, 2, K); r(c, 50, -50, 7, 1, C.gold); },
    live: function (c, w, h, o, t) { steam(c, 28, -38, t, 0.2, 3, 16); } });

  def('cx-bar', 5, 1, 78, { art: function (c, w) { var i, x;
    Pix.box(c, 0, -46, w, 14, 32, '#8c4a34', MAH); r(c, 1, -45, w - 2, 1, '#c98263'); r(c, 1, -44, w - 2, 1, '#a65f45'); for (i = 0; i < 9; i++) { r(c, 6 + (h3(i, 4, 8) * 140 | 0), -42 + (h3(i, 5, 8) * 8 | 0), 12, 1, '#7a3e2b'); } r(c, 0, -34, w, 4, K); r(c, 1, -33, w - 2, 2, C.gold); r(c, 1, -33, w - 2, 1, C.goldL);
    for (i = 0; i < 5; i++) { x = 3 + i * 31; r(c, x, -28, 30, 18, K); r(c, x + 1, -27, 28, 16, C.red); r(c, x + 1, -27, 28, 1, C.redL); r(c, x + 1, -12, 28, 1, C.redD);// buttoned leather
      for (var j = 0; j < 3; j++) { var bxx = x + 5 + j * 9; r(c, bxx - 1, -25, 3, 12, sh(C.red, -0.1)); r(c, bxx + 2, -25, 1, 12, C.redL); r(c, bxx, -24, 1, 1, C.gold); r(c, bxx, -15, 1, 1, C.gold); r(c, bxx, -20, 1, 1, C.gold); } }
    r(c, 1, -9, w - 2, 8, sh(MAH, -0.3)); r(c, 0, -8, w, 4, K); r(c, 1, -7, w - 2, 2, C.brass); r(c, 1, -7, w - 2, 1, C.goldL); for (i = 0; i < 4; i++) { r(c, 14 + i * 43, -10, 4, 8, K); r(c, 15 + i * 43, -9, 2, 6, C.gold); }
    // on top: a tray of glasses, a shaker, a brass tap, peanuts, a little lamp
    r(c, 10, -42, 32, 7, K); r(c, 11, -41, 30, 5, STEEL); r(c, 11, -41, 30, 1, STEELL); glass(c, 13, -38, 10, '#d98f2c'); glass(c, 20, -37, 10, '#b5394a'); glass(c, 27, -38, 10, '#d98f2c'); glass(c, 34, -37, 10, 0);
    r(c, 49, -57, 9, 19, K); r(c, 50, -53, 7, 14, STEEL); r(c, 50, -53, 2, 14, STEELL); r(c, 51, -56, 5, 3, STEELL); r(c, 50, -52, 7, 1, STEELD); r(c, 52, -59, 3, 3, K);
    r(c, 72, -58, 8, 21, K); r(c, 73, -57, 6, 19, C.gold); r(c, 73, -57, 2, 19, C.goldL); r(c, 64, -60, 24, 5, K); r(c, 65, -59, 22, 3, C.brass); r(c, 65, -59, 22, 1, C.goldL); for (i = 0; i < 2; i++) { x = 65 + i * 17; r(c, x, -56, 5, 6, K); r(c, x + 1, -56, 3, 5, C.goldD); r(c, x, -70, 5, 11, K); r(c, x + 1, -69, 3, 9, i ? C.red : WHITE); r(c, x + 1, -69, 1, 9, i ? C.redL : '#ffffff'); }
    el(c, 105, -39, 9, 4, C.woodL); Pix.ellipse(c, 105, -41, 7, 2, '#d9a860'); for (i = 0; i < 6; i++) { r(c, 99 + i * 2, -43 + (i % 2), 2, 1, '#f0cc8c'); }
    r(c, 138, -46, 4, 7, K); el(c, 140, -38, 7, 3, C.brass); r(c, 139, -56, 3, 16, C.gold); r(c, 131, -70, 19, 14, K); r(c, 134, -72, 13, 3, K); r(c, 132, -69, 17, 12, C.red); r(c, 135, -71, 11, 3, C.redL); r(c, 132, -69, 4, 12, C.redL); r(c, 132, -59, 17, 2, C.goldL); r(c, 137, -56, 7, 2, C.lamp); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 140, -56, dark ? 50 : 26, '255,206,130', dark ? 0.3 : 0.12); } });

  function bottle(c, x, y, k, col) { // y = the shelf it stands on
    var hh = [15, 12, 14, 11, 13, 10][k % 6], ww = [6, 8, 5, 8, 7, 9][k % 6], lit = sh(col, 0.4), cx = x + Math.floor(ww / 2);
    if (k % 6 === 5) { el(c, cx, y - 5, 5, 5, col); r(c, cx - 2, y - 12, 5, 4, K); r(c, cx - 1, y - 11, 3, 3, C.redL); r(c, cx - 2, y - 6, 5, 4, C.red); r(c, cx - 3, y - 8, 1, 4, lit); return; }// a clay wine jar with a red paper on it
    r(c, x, y - hh + 5, ww, hh - 5, K); r(c, cx - 1, y - hh, 3, 6, K); r(c, x + 1, y - hh + 6, ww - 2, hh - 7, col); r(c, cx, y - hh + 1, 1, 5, col); r(c, cx - 1, y - hh, 3, 1, C.gold); r(c, x + 1, y - hh + 6, 1, hh - 7, lit); if (ww > 5) { r(c, x + 2, y - 6, ww - 3, 3, '#f3e6c4'); } }
  wall('cx-bottles', 4, 66, { art: function (c, w) { var i, j, x, cols = ['#3f7a55', '#b5532c', '#d9a441', '#7d2f45', '#4f7f9c', '#a06a40', '#c9c2a8', '#2f5f4a']; r(c, 0, -64, w, 64, K); r(c, 1, -63, w - 2, 62, MAH); r(c, 1, -63, w - 2, 5, MAHL); r(c, 1, -63, w - 2, 1, sh(MAHL, 0.3)); r(c, 1, -58, w - 2, 1, C.gold);
    for (i = 0; i < 3; i++) { x = 4 + i * 41; r(c, x, -56, 38, 37, K); r(c, x + 1, -55, 36, 35, '#47646a'); r(c, x + 1, -55, 36, 6, '#6f9396'); for (j = 0; j < 9; j++) { r(c, x + 5 + j, -26 - j * 2, 3, 2, '#597a7f'); r(c, x + 21 + j, -26 - j * 2, 2, 2, '#597a7f'); }
      for (j = 0; j < 4; j++) { bottle(c, x + 2 + j * 9, -39, (i * 5 + j * 3 + 1) % 6, cols[(i * 3 + j) % 8]); } r(c, x + 1, -39, 36, 3, K); r(c, x + 1, -39, 36, 1, C.goldL); r(c, x + 1, -38, 36, 1, C.gold);
      for (j = 0; j < 4; j++) { if (i === 1) { glass(c, x + 3 + j * 9, -20, 9, 0); } else { bottle(c, x + 2 + j * 9, -20, (i * 2 + j * 5) % 6, cols[(i * 5 + j * 3 + 2) % 8]); } } }
    r(c, 0, -20, w, 5, K); r(c, 1, -19, w - 2, 3, TOP); r(c, 1, -19, w - 2, 1, TOPL); panels(c, 1, -13, w - 2, 10, 6, MAH); for (i = 0; i < 6; i++) { r(c, 11 + i * 21, -8, 2, 2, C.goldL); } },
    light: function (c, w, h, o, t, dark) { View.glow(c, 64, -44, dark ? 64 : 40, '255,206,130', dark ? 0.22 : 0.07, 24); } });

  def('cx-stool', 1, 1, 34, { art: function (c) { el(c, 16, -3, 9, 3, C.brass); r(c, 9, -5, 8, 1, C.goldL); r(c, 14, -24, 5, 21, K); r(c, 15, -24, 3, 20, C.gold); r(c, 15, -24, 1, 20, C.goldL); el(c, 16, -11, 7, 3, C.brass); Pix.ellipse(c, 16, -11, 5, 1, K); r(c, 15, -14, 3, 5, C.gold);
    r(c, 6, -28, 21, 6, K); el(c, 16, -23, 10, 3, C.redD); r(c, 7, -27, 19, 4, C.red); r(c, 7, -24, 19, 1, C.gold); el(c, 16, -28, 10, 4, C.redL); Pix.ellipse(c, 16, -28, 7, 2, sh(C.redL, 0.12)); r(c, 11, -30, 6, 1, '#d98088'); r(c, 16, -28, 1, 1, C.gold); }, shadow: function (c) { View.oval(c, 20, -2, 12, 4, 0.3); } });

  /* The band's corner: a lute, the harp from the luggage room, a saxophone from 1937. */
  function lute(c, x, y) { // x = middle, y = the foot of its stand
    line(c, x - 7, y, x, y - 12, 3, K); line(c, x + 7, y, x, y - 12, 3, K); line(c, x - 7, y, x, y - 12, 1, C.gold); line(c, x + 7, y, x, y - 12, 1, C.gold);
    r(c, x - 3, y - 52, 7, 26, K); r(c, x - 2, y - 51, 5, 25, C.woodD); r(c, x - 2, y - 51, 1, 25, C.woodL); for (var j = 0; j < 5; j++) { r(c, x - 2, y - 46 + j * 4, 5, 1, C.goldL); }
    r(c, x - 3, y - 60, 7, 9, K); r(c, x - 2, y - 59, 5, 8, C.wood); r(c, x - 6, y - 58, 4, 2, K); r(c, x + 4, y - 58, 4, 2, K); r(c, x - 6, y - 54, 4, 2, K); r(c, x + 4, y - 54, 4, 2, K); r(c, x - 1, y - 62, 3, 3, K); r(c, x, y - 61, 1, 1, C.goldL);
    el(c, x, y - 15, 11, 10, '#cf8f4c'); r(c, x - 6, y - 29, 13, 8, K); Pix.ellipse(c, x, y - 15, 10, 9, '#cf8f4c'); r(c, x - 5, y - 28, 11, 9, '#cf8f4c'); r(c, x - 7, y - 24, 15, 6, '#cf8f4c'); r(c, x - 7, y - 23, 2, 13, '#e8b878'); r(c, x - 5, y - 27, 2, 6, '#e8b878'); r(c, x + 7, y - 20, 2, 9, '#a66a32'); el(c, x, y - 19, 3, 3, '#4a2a18', C.goldD); r(c, x - 4, y - 10, 9, 2, C.woodD); r(c, x - 1, y - 48, 1, 38, '#fff3d6'); r(c, x + 1, y - 48, 1, 38, '#fff3d6'); }
  function harp(c, x, y) { // x = its left pillar
    var i, neck = [[x, y - 66], [x + 5, y - 70], [x + 11, y - 68], [x + 17, y - 62], [x + 24, y - 60], [x + 31, y - 63], [x + 35, y - 60]], body = [[x + 35, y - 58], [x + 30, y - 38], [x + 21, y - 20], [x + 8, y - 5]];
    for (i = 0; i < 7; i++) { var hx = x + 6 + i * 4, ty = i < 2 ? y - 66 : i < 3 ? y - 62 : y - 58, by = y - 8 - i * i * 0.55 - i * 3.6; r(c, hx, ty, 1, Math.round(by - ty), i === 2 || i === 5 ? C.redL : '#fff3d6'); }
    rod(c, body, 5, C.goldD, C.gold); rod(c, neck, 4, C.gold, C.goldL); rod(c, [[x, y - 64], [x, y - 6]], 4, C.gold, C.goldL); r(c, x - 4, y - 70, 9, 6, K); r(c, x - 3, y - 69, 7, 4, C.goldL); r(c, x - 3, y - 14, 7, 3, C.goldL); r(c, x - 5, y - 6, 21, 7, K); r(c, x - 4, y - 5, 19, 5, C.gold); r(c, x - 4, y - 5, 19, 1, C.goldL); }
  function sax(c, x, y) { // x = the straight tube
    line(c, x - 6, y, x + 4, y - 10, 3, K); line(c, x + 14, y, x + 4, y - 10, 3, K); line(c, x - 6, y, x + 4, y - 10, 1, STEEL); line(c, x + 14, y, x + 4, y - 10, 1, STEEL);
    var tube = [[x - 9, y - 47], [x - 7, y - 51], [x - 2, y - 51], [x, y - 46], [x + 1, y - 16], [x + 4, y - 10], [x + 9, y - 10], [x + 12, y - 16], [x + 14, y - 26]];
    path(c, tube, 5, K); path(c, tube.slice(4), 8, K); path(c, tube, 3, C.gold); path(c, tube.slice(4), 6, C.gold); path(c, [[x - 1, y - 46], [x, y - 16], [x + 3, y - 10]], 1, C.goldL); r(c, x - 13, y - 48, 6, 4, K); r(c, x - 12, y - 47, 4, 2, '#26262c');
    el(c, x + 14, y - 28, 8, 4, C.gold); Pix.ellipse(c, x + 14, y - 28, 5, 2, '#7a4f1a'); r(c, x + 9, y - 31, 6, 1, C.goldL); for (var i = 0; i < 5; i++) { r(c, x + 2, y - 42 + i * 5, 4, 3, K); r(c, x + 3, y - 41 + i * 5, 2, 1, WHITE); } }
  def('cx-stage', 5, 2, 128, { art: function (c, w) { var i, j; r(c, 0, -62, w, 62, K); for (j = 0; j < 6; j++) { var b = ['#b98050', '#ad7446', '#b57b4b'][j % 3]; r(c, 1, -61 + j * 8, w - 2, 8, b); r(c, 1, -61 + j * 8, w - 2, 1, sh(b, 0.22)); r(c, 1, -54 + j * 8, w - 2, 1, sh(b, -0.28)); for (i = 0; i < 4; i++) { r(c, 14 + i * 40 + (j % 2) * 20, -61 + j * 8, 1, 8, sh(b, -0.28)); } }
    el(c, 80, -32, 52, 13, C.red, C.redD); Pix.ellipse(c, 80, -32, 48, 10, C.gold); Pix.ellipse(c, 80, -32, 46, 9, C.red);// a round rug
    r(c, 0, -14, w, 14, K); r(c, 1, -13, w - 2, 12, C.redD); r(c, 1, -13, w - 2, 2, C.gold); r(c, 1, -13, w - 2, 1, C.goldL); for (i = 2; i < w - 2; i += 6) { r(c, i, -11, 3, 9, C.red); r(c, i, -11, 1, 9, C.redL); } r(c, 1, -3, w - 2, 1, C.gold);
    lute(c, 30, -26); harp(c, 64, -26); sax(c, 122, -26);
    for (i = 0; i < 5; i++) { j = 12 + i * 34; r(c, j - 5, -19, 11, 7, K); r(c, j - 4, -18, 9, 5, C.brass); r(c, j - 3, -18, 7, 2, '#fff2c0'); r(c, j - 4, -14, 9, 1, C.goldD); } },
    light: function (c, w, h, o, t, dark) { for (var i = 0; i < 5; i++) { View.glow(c, 12 + i * 34, -22, dark ? 30 : 16, '255,214,140', dark ? 0.26 : 0.12); } } });

  // Inlaid dance floor: woven squares of two woods, a gold line, a compass star in the middle where all lines end.
  def('cx-dance', 6, 4, 134, { flat: true, solid: false, shadow: false, art: function (c, w, h) { var i, j, k, x, y; r(c, 0, -h, w, h, '#3a2015'); r(c, 1, -h + 1, w - 2, h - 2, '#5a3120'); r(c, 4, -h + 4, w - 8, h - 8, C.gold); r(c, 6, -h + 6, w - 12, h - 12, '#4a2818');
    for (j = 0; j < 7; j++) { for (i = 0; i < 11; i++) { x = 8 + i * 16; y = -h + 8 + j * 16; for (k = 0; k < 4; k++) { var a = (i + j) % 2, b = [a ? '#c08a56' : '#a9713f', a ? '#b88150' : '#b17a47'][(k + (h3(i * 4 + k, j, 70) > 0.5 ? 1 : 0)) % 2]; if (a) { r(c, x, y + k * 4, 16, 4, b); r(c, x, y + k * 4, 16, 1, sh(b, 0.16)); r(c, x, y + k * 4 + 3, 16, 1, sh(b, -0.2)); } else { r(c, x + k * 4, y, 4, 16, b); r(c, x + k * 4, y, 1, 16, sh(b, 0.14)); r(c, x + k * 4 + 3, y, 1, 16, sh(b, -0.2)); } } } }
    var cx = w / 2, cy = -h / 2; Pix.ellipse(c, cx, cy, 44, 38, '#4a2818'); Pix.ellipse(c, cx, cy, 42, 36, C.gold); Pix.ellipse(c, cx, cy, 40, 34, '#7d3f2a'); Pix.ellipse(c, cx, cy, 32, 27, C.goldD); Pix.ellipse(c, cx, cy, 31, 26, '#8f5236');
    for (y = -34; y <= 34; y++) { for (x = -40; x <= 40; x++) { var px = x, py = y / 0.86, d = Math.sqrt(px * px + py * py), an = Math.atan2(py, px) / (Math.PI / 4), n = Math.round(an), off = (an - n) * Math.PI / 4, R = n % 2 ? 25 : 38, u = d * Math.cos(off), v = Math.abs(d * Math.sin(off)); if (u > 0 && v <= (n % 2 ? 0.34 : 0.3) * Math.min(u, (R - u) * 0.62)) { r(c, cx + x, cy + y, 1, 1, n % 2 ? (off > 0 ? C.redD : C.redL) : (off > 0 ? '#c99a5a' : '#f3dcae')); } } }
    el(c, cx, cy, 4, 3, C.goldL, C.goldD);
    for (i = 0; i < 3; i++) { for (k = 0; k < 14; k++) { c.fillStyle = 'rgba(255,244,214,.13)'; c.fillRect(22 + i * 58 + k * 2, -26 - k * 2 - (i % 2) * 58, 7 - i, 2); } } } });

  /* ================= the kitchen ================= */
  function noodles(c, x, y) { // a big bowl, x = middle, y = its foot
    var i; el(c, x, y - 2, 6, 2, '#e4ded2'); for (i = 0; i < 9; i++) { var hw = [11, 11, 11, 10, 10, 9, 8, 7, 6][i]; r(c, x - hw - 1, y - 11 + i, hw * 2 + 3, 1, K); r(c, x - hw, y - 11 + i, hw * 2 + 1, 1, i === 3 || i === 4 ? C.red : WHITE); r(c, x + hw - 3, y - 11 + i, 4, 1, i === 3 || i === 4 ? C.redD : FOLD); } r(c, x - 9, y - 10, 2, 5, '#ffffff'); for (i = -8; i < 9; i += 4) { r(c, x + i, y - 8, 2, 1, C.goldL); }
    el(c, x, y - 12, 12, 5, WHITE); Pix.ellipse(c, x, y - 12, 10, 3, '#b5672a'); for (i = 0; i < 6; i++) { r(c, x - 8 + i * 2, y - 13 + (i % 3), 6, 1, i % 2 ? '#ffe9a0' : '#f2cc68'); } r(c, x - 7, y - 14, 5, 1, '#ffe9a0'); r(c, x + 1, y - 16, 6, 5, K); r(c, x + 2, y - 15, 5, 3, '#ffffff'); r(c, x + 3, y - 14, 2, 2, '#f0922e'); r(c, x - 5, y - 15, 3, 2, '#5da050'); r(c, x - 2, y - 11, 3, 1, '#5da050'); r(c, x - 8, y - 12, 2, 1, '#7dbb62');
    line(c, x - 4, y - 14, x - 15, y - 20, 1, C.redD); line(c, x - 3, y - 15, x - 13, y - 22, 1, C.red); }
  def('cx-stove', 4, 1, 84, { art: function (c, w) { var i; r(c, 0, -62, w, 16, K); r(c, 1, -61, w - 2, 14, IRONL); r(c, 1, -61, w - 2, 2, C.gold); r(c, 1, -61, w - 2, 1, C.goldL); for (i = 0; i < 7; i++) { r(c, 8 + i * 17, -56, 11, 5, '#4b4a54'); r(c, 8 + i * 17, -56, 11, 1, '#77767f'); }
    Pix.box(c, 0, -51, w, 17, 34, '#6b6a75', IRON); r(c, 1, -50, w - 2, 1, '#93929d'); r(c, 1, -34, w - 2, 1, '#93929d');
    r(c, 6, -48, 30, 11, '#45444d'); r(c, 42, -48, 26, 11, '#45444d'); // hobs
    r(c, 4, -31, 47, 26, K); r(c, 5, -30, 45, 24, '#55545e'); r(c, 5, -30, 45, 1, '#7a7984'); r(c, 10, -23, 35, 13, K); r(c, 11, -22, 33, 11, '#c2551e'); r(c, 8, -28, 39, 3, K); r(c, 9, -27, 37, 1, C.goldL);
    r(c, 56, -31, 31, 26, K); r(c, 57, -30, 29, 24, '#55545e'); r(c, 57, -30, 29, 1, '#7a7984'); r(c, 60, -28, 23, 3, K); r(c, 61, -27, 21, 1, C.goldL); r(c, 64, -27, 13, 17, K); r(c, 65, -26, 11, 15, WHITE); r(c, 73, -26, 3, 15, LINEN); r(c, 65, -15, 11, 1, C.red); r(c, 65, -13, 11, 1, C.red);// a towel on the rail
    for (i = 0; i < 4; i++) { r(c, 93 + i * 8, -29, 6, 6, K); r(c, 94 + i * 8, -28, 4, 4, C.gold); r(c, 94 + i * 8, -28, 2, 2, C.goldL); } r(c, 92, -19, 31, 14, K); r(c, 93, -18, 29, 12, '#55545e'); r(c, 93, -18, 29, 1, '#7a7984'); r(c, 103, -14, 9, 2, C.gold); r(c, 1, -4, w - 2, 3, '#26252b');
    // a wok and a stock pot, then the two bowls on a board
    r(c, 1, -48, 10, 4, K); r(c, 2, -47, 9, 2, C.wood); for (i = 0; i < 8; i++) { r(c, 9 + Math.floor(i * i / 7), -46 + i, 27 - 2 * Math.floor(i * i / 7), 1, i > 5 ? '#2b2a30' : '#3a3941'); } el(c, 22, -47, 15, 5, '#77767f'); Pix.ellipse(c, 22, -46, 12, 3, '#4b4a54'); for (i = 0; i < 9; i++) { r(c, 13 + (h3(i, 1, 9) * 16 | 0), -49 + (h3(i, 2, 9) * 5 | 0), 4, 2, ['#5da050', '#7dbb62', '#e08a3a', '#b5532c'][i % 4]); }
    r(c, 44, -63, 22, 21, K); r(c, 45, -62, 20, 19, STEEL); r(c, 45, -62, 5, 19, STEELL); r(c, 61, -62, 4, 19, STEELD); r(c, 41, -58, 4, 4, K); r(c, 65, -58, 4, 4, K); el(c, 55, -63, 12, 4, STEELL); Pix.ellipse(c, 55, -64, 8, 2, '#ffffff'); r(c, 53, -69, 5, 4, K); r(c, 54, -68, 3, 2, C.red);
    r(c, 73, -46, 54, 10, K); r(c, 74, -45, 52, 7, TOP); r(c, 74, -45, 52, 1, TOPL); r(c, 74, -38, 52, 1, C.wood); noodles(c, 87, -38); noodles(c, 113, -38); },
    live: function (c, w, h, o, t) { var i, k; for (i = 0; i < 6; i++) { k = Math.sin(t * 9 + i * 2) > 0 ? 1 : 0; r(c, 13 + i * 4, -39 - k, 2, 3 + k, '#4f8fd8'); r(c, 13 + i * 4, -38, 1, 1, '#bfe2ff'); if (i < 5) { r(c, 46 + i * 4, -42 - k, 2, 3 + k, '#4f8fd8'); } }
      for (i = 0; i < 8; i++) { k = 3 + Math.round(2 * Math.sin(t * 5 + i * 1.7) + 2); r(c, 11 + i * 4, -11 - k, 4, k, '#f0922e'); r(c, 12 + i * 4, -11 - Math.max(1, k - 3), 2, Math.max(1, k - 3), '#ffd98a'); }
      steam(c, 54, -70, t, 0.1, 3, 14); steam(c, 84, -57, t, 0.35, 4, 24); steam(c, 110, -57, t, 0.8, 4, 24); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 28, -16, dark ? 48 : 26, '255,160,80', dark ? 0.3 : 0.14); } });

  function cabbage(c, x, y, k) { el(c, x, y, k || 7, (k || 7) - 1, '#8cc26a'); Pix.ellipse(c, x - 1, y - 1, (k || 7) - 3, (k || 7) - 3, '#b9dd92'); r(c, x, y - 4, 1, 8, '#e6f3c8'); r(c, x - 4, y - 2, 4, 1, '#e6f3c8'); r(c, x + 1, y, 4, 1, '#e6f3c8'); r(c, x + 3, y + 2, 2, 2, '#5da050'); r(c, x - 5, y + 2, 2, 1, '#5da050'); }
  function carrot(c, x, y, left) { var s = left ? -1 : 1; line(c, x, y, x + s * 10, y + 1, 5, K); line(c, x, y, x + s * 7, y + 1, 3, '#e8792c'); line(c, x, y - 1, x + s * 6, y, 1, '#ffab5e'); r(c, x + s * 9, y + 1, 1, 1, '#e8792c'); r(c, x - s * 5 - (left ? 0 : 0), y - 3, 5, 6, K); r(c, x - s * 5 + (left ? 0 : 0), y - 2, 4, 1, '#5da050'); r(c, x - s * 5, y, 4, 1, '#7dbb62'); r(c, x - s * 5, y + 1, 4, 1, '#3f7a3c'); }
  def('cx-prep', 3, 1, 62, { art: function (c, w) { var i; r(c, 1, -30, w - 2, 30, K); r(c, 7, -22, w - 14, 21, '#2c1a14'); r(c, 2, -26, 6, 25, FR); r(c, 2, -26, 2, 25, TOP); r(c, w - 8, -26, 6, 25, FR); r(c, w - 4, -26, 2, 25, C.wood); r(c, 8, -9, w - 16, 5, K); r(c, 8, -8, w - 16, 3, FR); r(c, 8, -8, w - 16, 1, TOP);
    for (i = 0; i < 2; i++) { var q = 11 + i * 23; r(c, q, -21, 19, 13, K); r(c, q + 1, -20, 17, 11, i ? '#c2a878' : '#d6be90'); r(c, q + 1, -20, 5, 11, '#e9d7ae'); r(c, q + 5, -23, 9, 4, K); r(c, q + 6, -22, 7, 2, '#d6be90'); r(c, q + 6, -16, 8, 4, i ? C.green : C.red); }
    r(c, 60, -20, 24, 12, K); r(c, 61, -19, 22, 10, C.brass); r(c, 61, -19, 6, 10, C.goldL); r(c, 58, -22, 28, 4, K); r(c, 59, -21, 26, 2, C.gold);// sacks and a copper pot below
    Pix.box(c, 0, -42, w, 15, 8, '#dfb27a', '#b98050'); r(c, 1, -41, w - 2, 1, '#f3d3a2'); for (i = 0; i < 6; i++) { r(c, 1 + i * 16, -41, 1, 13, '#c99a62'); }
    r(c, 30, -42, 36, 12, K); r(c, 31, -41, 34, 9, WHITE); r(c, 31, -33, 34, 2, FOLD); // chopping board
    for (i = 0; i < 5; i++) { r(c, 33 + i * 4, -36, 4, 4, K); r(c, 34 + i * 4, -36, 2, 3, i % 2 ? '#ffab5e' : '#e8792c'); } r(c, 45, -47, 17, 10, K); r(c, 46, -46, 15, 8, STEEL); r(c, 46, -46, 15, 2, STEELL); r(c, 46, -39, 15, 1, '#ffffff'); r(c, 61, -46, 9, 4, K); r(c, 62, -45, 7, 2, C.wood);// a cleaver
    cabbage(c, 11, -41, 9); cabbage(c, 23, -36, 6);
    el(c, 82, -34, 11, 4, WHITE); r(c, 71, -42, 23, 8, K); r(c, 72, -41, 21, 8, '#c9d7dc'); r(c, 72, -41, 6, 8, '#ffffff'); Pix.ellipse(c, 82, -34, 9, 2, '#a9bcc4'); el(c, 82, -42, 11, 4, '#ffffff'); Pix.ellipse(c, 82, -43, 8, 3, '#f6efe0'); r(c, 80, -46, 4, 2, '#ffffff'); r(c, 85, -53, 3, 11, K); r(c, 86, -52, 1, 9, TOP); r(c, 72, -38, 21, 1, '#4f7f9c'); } });

  function pan(c, x, y, k, col) { r(c, x - 1, y, 3, 14, K); r(c, x, y + 1, 1, 13, IRONL); el(c, x, y + 13 + k, k, k, col); Pix.ellipse(c, x, y + 13 + k, k - 3, k - 3, sh(col, -0.18)); r(c, x - k + 3, y + 10 + k, 2, 5, sh(col, 0.45)); r(c, x - k + 4, y + 8 + k, 2, 2, sh(col, 0.45)); }
  wall('cx-pots', 3, 64, { art: function (c, w) { var i, jars = ['#c2551e', '#e6d6a8', '#5da050', '#8f2531', '#d9a441', '#f3efe2', '#7a4a2e']; for (i = 0; i < 7; i++) { var x = 6 + i * 12; r(c, x, -60, 10, 13, K); r(c, x + 1, -57, 8, 9, '#cfe0dd'); r(c, x + 1, -54, 8, 6, jars[i]); r(c, x + 1, -57, 2, 9, '#ffffff'); r(c, x + 1, -60, 8, 2, TOP); }
    r(c, 1, -48, w - 2, 5, K); r(c, 2, -47, w - 4, 3, TOP); r(c, 2, -47, w - 4, 1, TOPL); r(c, 8, -43, 3, 5, K); r(c, w - 11, -43, 3, 5, K); r(c, 4, -40, w - 8, 3, K); r(c, 5, -39, w - 10, 1, C.goldL);
    pan(c, 15, -39, 7, '#c8703a'); pan(c, 34, -39, 8, IRONL); pan(c, 52, -39, 6, '#c8703a');
    r(c, 65, -39, 3, 19, K); r(c, 66, -38, 1, 17, STEELL); el(c, 66, -18, 5, 4, STEEL); r(c, 75, -39, 3, 12, K); r(c, 76, -38, 1, 10, STEELL); r(c, 72, -28, 9, 12, K); r(c, 73, -27, 7, 10, STEEL); r(c, 74, -26, 1, 8, K); r(c, 76, -26, 1, 8, K); r(c, 78, -26, 1, 8, K);
    r(c, 86, -39, 2, 5, K); for (i = 0; i < 4; i++) { r(c, 84 + (i % 2), -35 + i * 4, 6, 5, K); r(c, 85 + (i % 2), -34 + i * 4, 4, 3, i % 2 ? '#e0b8c0' : WHITE); } } });

  // the kitchen pass: a hatch with heat lamps, order slips on a rail, two covered plates and a bell
  wall('cx-pass', 3, 66, { art: function (c, w) { var i; r(c, 0, -64, w, 47, K); r(c, 1, -63, w - 2, 45, MAH); r(c, 1, -63, w - 2, 1, MAHL); r(c, 16, -62, 64, 11, K); r(c, 17, -61, 62, 9, C.gold); r(c, 17, -61, 62, 1, C.goldL); bold(c, 'KITCHEN', 48, -60, C.ink);
    r(c, 4, -50, w - 8, 30, K); r(c, 5, -49, w - 10, 28, '#6a3a22'); r(c, 5, -49, w - 10, 10, '#4a2818'); for (i = 0; i < 4; i++) { r(c, 9 + i * 22, -33, 15, 1, '#8a5030'); } r(c, 62, -40, 22, 2, '#8a5030'); r(c, 65, -45, 5, 5, '#a86a3a'); r(c, 73, -46, 6, 6, '#7a8a86');
    r(c, 5, -48, w - 10, 2, STEELD); for (i = 0; i < 4; i++) { var x = 30 + i * 11; r(c, x, -48, 8, 9 + (i % 2) * 2, K); r(c, x + 1, -47, 6, 7 + (i % 2) * 2, i === 2 ? '#f3d3a2' : WHITE); r(c, x + 2, -45, 4, 1, '#8f8c96'); r(c, x + 2, -43, 3, 1, '#8f8c96'); }
    for (i = 0; i < 2; i++) { var q = 18 + i * 60; r(c, q, -50, 1, 5, K); r(c, q - 6, -45, 13, 6, K); r(c, q - 3, -47, 7, 3, K); r(c, q - 5, -44, 11, 4, C.gold); r(c, q - 5, -44, 4, 4, C.goldL); r(c, q - 3, -40, 7, 2, '#fff2c0'); }
    r(c, -1, -23, w + 2, 9, K); r(c, 0, -22, w, 4, '#dfb27a'); r(c, 0, -22, w, 1, '#f3d3a2'); r(c, 0, -18, w, 3, '#9a6238');
    for (i = 0; i < 2; i++) { q = 18 + i * 60; el(c, q, -20, 12, 2, WHITE, STEELD); for (var j = 0; j < 10; j++) { var hw = [3, 6, 7, 8, 9, 9, 10, 10, 10, 10][j]; r(c, q - hw, -31 + j, hw * 2 + 1, 1, K); r(c, q - hw + 1, -31 + j, hw * 2 - 1, 1, j ? STEEL : STEELL); r(c, q - hw + 2, -31 + j, Math.max(1, Math.floor(hw / 2)), 1, STEELL); } r(c, q - 1, -34, 3, 3, K); r(c, q, -33, 1, 1, C.goldL); }
    r(c, 42, -20, 13, 3, K); r(c, 43, -19, 11, 1, C.woodD); for (i = 0; i < 5; i++) { hw = [2, 4, 5, 5, 5][i]; r(c, 48 - hw, -25 + i, hw * 2 + 1, 1, K); r(c, 48 - hw + 1, -25 + i, hw * 2 - 1, 1, C.gold); } r(c, 45, -23, 2, 2, C.goldL); r(c, 47, -27, 3, 2, K); },
    live: function (c, w, h, o, t) { steam(c, 40, -22, t, 0.4, 2, 10); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 18, -36, dark ? 38 : 22, '255,196,110', dark ? 0.3 : 0.14); View.glow(c, 78, -36, dark ? 38 : 22, '255,196,110', dark ? 0.3 : 0.14); } });

  // Guest Night: a line of paper lanterns
  function lampPos(i) { var k = (i * 24 + 12) % 64 / 64; return [24 + i * 24, -58 + Math.round(4 * k * (1 - k) * 9)]; }
  function lantern(c, x, y, big, col) { var hh = big ? 17 : 13, hw = big ? 9 : 7, i; r(c, x, y, 1, 4, K); r(c, x - 3, y + 3, 7, 3, K); r(c, x - 2, y + 4, 5, 1, C.goldL); for (i = 0; i < hh; i++) { var k = Math.abs(i - (hh - 1) / 2) / ((hh - 1) / 2), a = Math.round(hw * (1 - k * k * 0.45)); r(c, x - a, y + 6 + i, a * 2 + 1, 1, K); r(c, x - a + 1, y + 6 + i, a * 2 - 1, 1, col); r(c, x - Math.round(a * 0.45), y + 6 + i, Math.round(a * 0.9) + 1, 1, sh(col, 0.3)); r(c, x - 1, y + 6 + i, 3, 1, '#ffd98a'); }
    r(c, x - 3, y + 6 + hh, 7, 3, K); r(c, x - 2, y + 6 + hh, 5, 1, C.goldL); r(c, x, y + 8 + hh, 1, 5, C.gold); r(c, x - 1, y + 10 + hh, 3, 3, C.gold); }
  wall('cx-lanterns', 6, 66, { art: function (c, w) { var i; for (i = 0; i < 3; i++) { cable(c, i * 64, -60, i * 64 + 64, -60, 9, 2, K); cable(c, i * 64, -60, i * 64 + 64, -60, 9, 1, C.gold); }
    for (i = 0; i < 12; i++) { var x = 8 + i * 16, k = (x % 64) / 64, y = -59 + Math.round(36 * k * (1 - k)), a; if (i % 2 === 0) { for (a = 0; a < 7; a++) { r(c, x - 4 + Math.floor(a / 1.75), y + a, 9 - 2 * Math.floor(a / 1.75), 1, [C.goldL, C.greenL, '#f3efe2'][(i / 2) % 3]); } } }
    for (i = 0; i < 4; i++) { r(c, Math.min(w - 5, Math.max(1, i * 64 - 2)), -64, 5, 6, K); r(c, Math.min(w - 4, Math.max(2, i * 64 - 1)), -63, 3, 4, C.goldL); }
    lantern(c, 32, -51, true, C.redL); lantern(c, 96, -51, true, C.redL); lantern(c, 160, -51, true, C.redL); lantern(c, 64, -59, false, '#d9762c'); lantern(c, 128, -59, false, '#d9762c'); },
    light: function (c, w, h, o, t, dark) { [[32, -37], [96, -37], [160, -37], [64, -46], [128, -46]].forEach(function (p, i) { View.glow(c, p[0], p[1], (i < 3 ? 1 : 0.75) * (dark ? 44 : 26) + (Math.sin(t * 2 + i * 2) > 0 ? 1 : 0), '255,170,90', dark ? 0.34 : 0.18); }); } });

  /* ================= the guest floors ================= */
  wall('cx-door', 1, 64, { key: function (o) { return o.n == null ? '' : o.n; }, art: function (c, w, h, o) { var D = '#7d3b2b'; r(c, 0, -62, 32, 62, K); r(c, 1, -61, 30, 61, C.woodL); r(c, 1, -61, 30, 1, TOPL); r(c, 1, -61, 1, 61, TOP); r(c, 2, -59, 28, 1, C.gold); r(c, 2, -58, 28, 58, K); r(c, 3, -57, 26, 55, D); r(c, 3, -57, 26, 1, sh(D, 0.35)); r(c, 3, -57, 1, 55, sh(D, 0.22)); r(c, 28, -56, 1, 54, sh(D, -0.25));
    var pn = function (x, y, pw, ph) { r(c, x, y, pw, ph, sh(D, -0.38)); r(c, x + 1, y + 1, pw - 1, ph - 1, sh(D, 0.24)); r(c, x + 1, y + 1, pw - 2, ph - 2, sh(D, 0.06)); };
    pn(6, -54, 20, 8); pn(6, -30, 9, 24); pn(17, -30, 9, 24);
    if (o.n != null) { r(c, 3, -45, 26, 13, K); r(c, 4, -44, 24, 11, C.gold); r(c, 4, -44, 24, 1, C.goldL); r(c, 4, -34, 24, 1, C.goldD); bold(c, o.n, 16, -42, '#2c1408'); }
    el(c, 25, -20, 2, 2, C.goldL); r(c, 24, -17, 2, 3, K); r(c, 3, -2, 26, 2, '#1d1216'); },
    live: function (c, w, h, o) { if (!o.dark) { r(c, 3, -2, 26, 2, '#ffd98a'); r(c, 5, -2, 22, 1, '#fff4c8'); r(c, 1, 0, 30, 2, 'rgba(255,217,138,.45)'); r(c, 4, 2, 24, 2, 'rgba(255,217,138,.2)'); } },
    light: function (c, w, h, o, t, dark) { if (!o.dark) { View.glow(c, 16, 1, dark ? 26 : 16, '255,214,140', dark ? 0.32 : 0.14, dark ? 9 : 6); } } });

  function folded(c, x, y, w, n, col) { for (var i = 0; i < n; i++) { var b = y - (i + 1) * 5; r(c, x, b - 1, w, 7, K); r(c, x + 1, b, w - 2, 5, col); r(c, x + 1, b, w - 2, 1, sh(col, 0.35)); r(c, x + 1, b + 3, w - 2, 1, sh(col, -0.16)); r(c, x + 1, b + 1, 1, 3, sh(col, -0.22)); r(c, x + w - 4, b + 1, 2, 3, sh(col, -0.12)); } return y - n * 5 - 1; }
  def('cx-linen', 3, 1, 98, { art: function (c, w) { var i, j; r(c, 0, -94, w, 94, K); r(c, 1, -93, w - 2, 92, C.woodL); r(c, 1, -93, w - 2, 5, TOP); r(c, 1, -93, w - 2, 1, TOPL); r(c, 1, -88, w - 2, 1, C.gold); r(c, 1, -87, 3, 86, TOP); r(c, w - 4, -87, 3, 86, C.wood);
    [[-86, 25], [-58, 25], [-30, 25]].forEach(function (s, k) { r(c, 4, s[0], w - 8, s[1], '#331d15'); r(c, 4, s[0], w - 8, 2, '#1f110d'); r(c, 3, s[0] + s[1], w - 6, 3, TOP); r(c, 3, s[0] + s[1], w - 6, 1, TOPL); r(c, 3, s[0] + s[1] + 2, w - 6, 1, C.wood); if (k < 2) { r(c, 40, s[0] + s[1] - 1, 16, 5, K); r(c, 41, s[0] + s[1], 14, 3, C.gold); } });
    folded(c, 7, -61, 25, 4, WHITE); folded(c, 35, -61, 26, 4, C.red); folded(c, 64, -61, 25, 3, WHITE); folded(c, 7, -33, 25, 3, C.red); folded(c, 35, -33, 26, 4, WHITE); folded(c, 64, -33, 25, 4, C.red);
    // rolled towels and a wicker basket of the week's wash
    for (j = 0; j < 2; j++) { for (i = 0; i < 4 - j; i++) { el(c, 13 + i * 11 + j * 5, -11 - j * 9, 5, 5, j ? '#f7d9d2' : WHITE); r(c, 11 + i * 11 + j * 5, -12 - j * 9, 4, 1, FOLD); r(c, 14 + i * 11 + j * 5, -12 - j * 9, 1, 3, FOLD); r(c, 12 + i * 11 + j * 5, -10 - j * 9, 3, 1, FOLD); } }
    el(c, 73, -20, 14, 5, WHITE); r(c, 64, -26, 10, 7, WHITE); r(c, 75, -25, 7, 5, C.redL); r(c, 58, -19, 30, 14, K); r(c, 59, -18, 28, 12, '#c99a5a'); for (j = 0; j < 4; j++) { for (i = 0; i < 7; i++) { r(c, 59 + i * 4 + (j % 2) * 2, -17 + j * 3, 2, 2, '#96682a'); } } r(c, 58, -20, 30, 3, K); r(c, 59, -19, 28, 1, '#e8c080'); r(c, 4, -5, w - 8, 4, C.wood); } });

  function wheel(c, x, y, k) { Pix.disc(c, x, y, k, K); Pix.disc(c, x, y, k - 2, C.brass); r(c, x, y, 1, 1, K); r(c, x - 1, y - k + 2, 2, 1, C.goldL); }
  function pillow(c, x, y, w, h) { r(c, x + 1, y, w - 2, h, K); r(c, x, y + 1, w, h - 2, K); r(c, x + 1, y + 1, w - 2, h - 2, WHITE); r(c, x + 2, y + h - 3, w - 4, 2, FOLD); r(c, x + w - 3, y + 2, 2, h - 4, LINEN); r(c, x + 3, y + 2, w - 9, 1, '#ffffff'); r(c, x + 3, y + Math.floor(h / 2), 3, 1, FOLD); r(c, x + w - 6, y + Math.floor(h / 2) - 1, 3, 1, FOLD); }
  def('cx-trolley', 2, 1, 72, { art: function (c) { wheel(c, 11, -4, 4); wheel(c, 46, -4, 4); // brass frame, two shelves, a laundry bag on the back
    r(c, 6, -13, 46, 6, K); r(c, 7, -12, 44, 4, C.gold); r(c, 7, -12, 44, 1, C.goldL); r(c, 6, -46, 4, 36, K); r(c, 7, -45, 2, 34, C.gold); r(c, 48, -62, 4, 52, K); r(c, 49, -61, 2, 50, C.gold); r(c, 10, -34, 38, 22, '#2c1a14');
    folded(c, 11, -13, 18, 3, C.red); folded(c, 30, -13, 17, 3, C.greenL);
    r(c, 5, -44, 48, 14, K); r(c, 6, -43, 46, 8, TOP); r(c, 6, -43, 46, 1, TOPL); r(c, 6, -34, 46, 3, C.gold); r(c, 6, -34, 46, 1, C.goldL);
    pillow(c, 7, -52, 22, 12); pillow(c, 27, -51, 21, 12); pillow(c, 16, -61, 23, 12); r(c, 8, -40, 8, 4, K); r(c, 9, -40, 6, 3, '#f7d9d2');
    r(c, 48, -64, 14, 4, K); r(c, 49, -63, 12, 2, C.goldL); r(c, 52, -61, 11, 40, K); r(c, 53, -59, 9, 37, WHITE); r(c, 59, -59, 3, 37, FOLD); r(c, 53, -61, 9, 3, C.red); r(c, 54, -50, 1, 24, LINEN); r(c, 57, -52, 1, 26, FOLD); r(c, 53, -24, 9, 2, FOLD); } });

  // Mrs Fong's housekeeping cupboard: one door open on soap and bottles, a broom and a feather duster
  def('cx-cupboard', 2, 1, 98, { art: function (c, w) { var i; r(c, 1, -94, 50, 94, K); r(c, 2, -93, 48, 92, C.woodL); r(c, 2, -93, 48, 5, TOP); r(c, 2, -93, 48, 1, TOPL); r(c, 2, -88, 48, 1, C.gold); r(c, 5, -85, 21, 77, '#2c1a14'); for (i = 0; i < 3; i++) { r(c, 5, -64 + i * 20, 21, 3, K); r(c, 5, -64 + i * 20, 21, 2, TOP); }
    var b = function (x, y, ww, hh, col) { r(c, x, y - hh, ww, hh, K); r(c, x + 1, y - hh + 1, ww - 2, hh - 1, col); r(c, x + 1, y - hh + 1, 1, hh - 1, sh(col, 0.4)); };
    b(6, -64, 6, 14, '#5c8a74'); r(c, 8, -81, 2, 4, K); b(13, -64, 6, 11, '#d9a441'); b(20, -64, 5, 15, '#b9675f'); b(6, -44, 9, 5, '#f7d9d2'); b(7, -49, 7, 4, '#cfe3dc'); b(17, -44, 8, 12, WHITE); r(c, 18, -52, 6, 3, C.red); b(6, -24, 18, 10, C.redL); b(8, -34, 14, 6, WHITE); b(8, -9, 14, 9, STEEL); r(c, 7, -19, 16, 2, K); r(c, 8, -18, 14, 1, STEELL);
    wood(c, 27, -86, 22, 79, '#a2683f'); panels(c, 28, -82, 20, 32, 1, '#a2683f'); panels(c, 28, -46, 20, 35, 1, '#a2683f'); r(c, 29, -50, 3, 6, K); r(c, 30, -49, 1, 4, C.goldL); r(c, 2, -6, 48, 5, C.wood);
    // feather duster on the door, the broom beside it
    r(c, 37, -78, 2, 12, K); r(c, 33, -67, 10, 14, K); r(c, 34, -66, 8, 12, '#8f7b9c'); r(c, 34, -66, 3, 12, '#b9a6c4'); r(c, 36, -56, 5, 5, K); r(c, 37, -57, 3, 5, '#8f7b9c');
    r(c, 55, -86, 4, 66, K); r(c, 56, -85, 2, 64, TOPL); r(c, 51, -22, 12, 5, K); r(c, 52, -21, 10, 3, C.red); r(c, 50, -18, 14, 17, K); for (i = 0; i < 6; i++) { r(c, 51 + i * 2, -17, 2, 15, i % 2 ? '#d9b25a' : '#f0d488'); } } });

  // the corridor window over the square: grey sky, the big clock lit, snow
  wall('cx-cwindow', 2, 64, { art: function (c) { r(c, 8, -61, 48, 46, K); r(c, 9, -60, 46, 44, C.wood); r(c, 9, -60, 46, 1, TOPL); r(c, 11, -58, 42, 39, '#6f8aa6'); r(c, 11, -58, 42, 12, '#5a7593'); r(c, 11, -34, 42, 15, '#94abc2');
    r(c, 11, -31, 9, 12, '#4d6078'); r(c, 11, -32, 9, 2, C.snow); r(c, 44, -34, 9, 15, '#4d6078'); r(c, 44, -35, 9, 2, C.snow); r(c, 14, -28, 2, 3, C.lamp); r(c, 47, -30, 2, 3, C.lamp); r(c, 50, -25, 2, 3, C.lamp); // roofs with lit windows
    r(c, 25, -49, 13, 30, '#3f4f66'); r(c, 25, -49, 2, 30, '#56687f'); r(c, 24, -51, 15, 3, '#2f3c50'); r(c, 26, -53, 11, 2, C.snow); r(c, 29, -56, 5, 3, C.snow); Pix.disc(c, 31, -42, 5, '#2f3c50'); Pix.disc(c, 31, -42, 4, '#ffe9a8'); r(c, 31, -45, 1, 4, C.ink); r(c, 31, -42, 3, 1, C.ink); r(c, 11, -21, 42, 2, C.snow); },
    live: function (c, w, h, o, t) { var i; for (i = 0; i < 16; i++) { var sp = 5 + h3(i, 3, 80) * 6, y = (h3(i, 1, 80) * 37 + t * sp) % 37, x = (h3(i, 2, 80) * 40 + Math.sin(t * 0.7 + i) * 2 + 40) % 40; r(c, 11 + Math.floor(x), -58 + Math.floor(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff'); }
      bake(c, 'cx-cwindow-front', w, 72, function (c) { r(c, 31, -58, 2, 39, C.woodD); r(c, 11, -39, 42, 2, C.woodD); r(c, 11, -39, 42, 1, C.woodL); r(c, 13, -56, 1, 9, '#c9dbe8'); r(c, 15, -56, 1, 5, '#c9dbe8'); r(c, 11, -22, 6, 3, '#ffffff'); r(c, 47, -21, 6, 2, '#ffffff');
        r(c, 6, -19, 52, 6, K); r(c, 7, -18, 50, 4, TOP); r(c, 7, -18, 50, 1, TOPL); // sill
        for (var s = 0; s < 2; s++) { var X = function (x, ww) { return s ? 64 - x - ww : x; }, q = function (x, y, ww, hh, col) { r(c, X(x, ww), y, ww, hh, col); }; q(2, -60, 14, 25, K); q(2, -36, 9, 8, K); q(3, -59, 12, 23, C.red); q(3, -36, 7, 4, C.red); q(3, -32, 7, 18, K); q(3, -31, 6, 16, C.red); q(5, -59, 2, 24, C.redL); q(9, -59, 2, 22, C.redD); q(13, -59, 1, 20, C.redL); q(5, -30, 1, 14, C.redL); q(7, -30, 1, 14, C.redD); q(2, -34, 9, 3, C.gold); q(2, -34, 9, 1, C.goldL); }
        r(c, 0, -63, 64, 5, K); r(c, 1, -62, 62, 3, C.gold); r(c, 1, -62, 62, 1, C.goldL); }); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 32, -38, dark ? 44 : 30, '170,200,235', dark ? 0.2 : 0.1); } });

  wall('cx-sconce', 1, 64, { art: function (c) { r(c, 13, -40, 7, 12, K); r(c, 14, -39, 5, 10, C.gold); r(c, 14, -39, 2, 10, C.goldL); r(c, 15, -30, 3, 4, K); r(c, 16, -29, 1, 2, C.goldL); r(c, 15, -45, 3, 7, K); r(c, 16, -45, 1, 7, C.goldL); el(c, 16, -44, 5, 2, C.brass);
    for (var i = 0; i < 13; i++) { var a = 4 + Math.floor(i * 0.4); r(c, 16 - a - 1, -58 + i, a * 2 + 3, 1, K); r(c, 16 - a, -58 + i, a * 2 + 1, 1, i > 10 ? C.gold : '#ffe6ac'); if (i < 11) { r(c, 16 - a, -58 + i, 2, 1, '#fff7dc'); r(c, 16 + a - 1, -58 + i, 2, 1, '#f0bf72'); } } r(c, 11, -59, 11, 1, K); r(c, 13, -57, 6, 8, '#fff7dc'); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 16, -52, dark ? 56 : 32, '255,206,130', dark ? 0.4 : 0.18); if (dark) { View.glow(c, 16, 6, 30, '255,206,130', 0.16, 10); } } });

  var ART = [
    function (c, x, y) { r(c, x, y, 46, 22, '#9fc0dc'); r(c, x, y, 46, 7, '#7fa6c8'); for (var i = 0; i < 12; i++) { r(c, x + 14 - i, y + 4 + i, i * 2 + 1, 1, i < 4 ? C.snow : '#6d84a0'); r(c, x + 33 - i, y + 7 + i, i * 2 + 1, 1, i < 4 ? C.snow : '#7f97b2'); } r(c, x, y + 16, 46, 6, C.snow); r(c, x, y + 19, 46, 1, '#5a4a44'); r(c, x + 9, y + 14, 24, 5, C.redD); r(c, x + 9, y + 14, 24, 1, C.gold); r(c, x + 33, y + 13, 7, 6, '#2c2c34'); r(c, x + 37, y + 10, 2, 3, '#2c2c34'); for (i = 0; i < 5; i++) { r(c, x + 11 + i * 4, y + 16, 2, 1, C.lamp); } r(c, x + 33, y + 8, 5, 2, '#ffffff'); r(c, x + 27, y + 6, 6, 2, '#e6eef5'); },// the night train
    function (c, x, y) { r(c, x, y, 46, 22, '#e8b878'); r(c, x, y, 46, 6, '#d98f5a'); Pix.disc(c, x + 34, y + 9, 4, '#fff0b8'); r(c, x, y + 13, 46, 9, '#3f6f8c'); r(c, x + 28, y + 14, 12, 1, '#f3dcae'); r(c, x + 30, y + 17, 9, 1, '#f3dcae'); r(c, x + 7, y + 13, 18, 4, C.woodD); r(c, x + 9, y + 17, 14, 1, C.woodD); r(c, x + 16, y + 1, 1, 12, C.woodD); r(c, x + 8, y + 3, 8, 9, WHITE); r(c, x + 18, y + 4, 6, 8, '#f3dcae'); r(c, x + 17, y + 1, 4, 2, C.red); r(c, x + 2, y + 18, 7, 1, '#7fa9bf'); },// a ship going home
    function (c, x, y) { r(c, x, y, 46, 22, '#2f3c58'); for (var i = 0; i < 9; i++) { r(c, x + (h3(i, 5, 81) * 45 | 0), y + (h3(i, 6, 81) * 12 | 0), 1, 1, '#ffffff'); } r(c, x + 5, y + 7, 36, 12, '#c9a271'); r(c, x + 5, y + 5, 36, 2, C.snow); r(c, x + 18, y + 2, 10, 17, '#d9b483'); r(c, x + 17, y + 1, 12, 2, C.snow); for (i = 0; i < 6; i++) { if (i === 2 || i === 3) { continue; } r(c, x + 7 + i * 6, y + 9, 3, 3, C.lamp); r(c, x + 7 + i * 6, y + 14, 3, 3, C.lamp); } r(c, x + 21, y + 4, 4, 4, '#fff4c8'); r(c, x + 20, y + 12, 6, 7, C.redD); r(c, x, y + 19, 46, 3, C.snow); },// the hotel at night
    function (c, x, y) { r(c, x, y, 46, 22, '#7a4a3a'); r(c, x, y, 46, 13, '#8f5a46'); r(c, x, y + 15, 46, 7, '#5d3a24'); for (var i = 0; i < 2; i++) { var q = x + 13 + i * 20; for (var j = 0; j < 7; j++) { var a = [8, 8, 7, 7, 6, 5, 3][j]; r(c, q - a, y + 11 + j, a * 2 + 1, 1, j === 2 ? C.red : WHITE); r(c, q + a - 3, y + 11 + j, 4, 1, j === 2 ? C.redD : FOLD); } r(c, q - 7, y + 10, 15, 2, '#f2cc68'); r(c, q - 3, y + 9, 5, 1, '#ffe9a0'); r(c, q - 1, y + 3, 1, 4, '#c9b0a0'); r(c, q + 1, y + 1, 1, 4, '#c9b0a0'); } },// two bowls
    function (c, x, y) { r(c, x, y, 46, 22, '#f0e4c6'); line(c, x + 2, y + 4, x + 22, y + 9, 2, '#4a3a34'); line(c, x + 22, y + 9, x + 38, y + 5, 1, '#4a3a34'); line(c, x + 13, y + 7, x + 20, y + 1, 1, '#4a3a34'); for (var i = 0; i < 9; i++) { var a = x + [7, 11, 16, 19, 24, 28, 33, 37, 21][i], b = y + [3, 8, 5, 2, 11, 7, 9, 3, 6][i]; r(c, a - 1, b, 3, 1, C.redL); r(c, a, b - 1, 1, 3, C.redL); r(c, a, b, 1, 1, C.goldL); } r(c, x + 28, y + 17, 9, 1, '#a9a08c'); r(c, x + 8, y + 18, 14, 1, '#c9bd9f'); r(c, x + 40, y + 14, 4, 4, C.red); },// plum blossom
    function (c, x, y) { r(c, x, y, 46, 22, '#1f2b3c'); r(c, x, y, 46, 8, '#28384e'); el(c, x + 23, y + 11, 9, 9, '#f3e6c4', C.gold); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; r(c, Math.round(x + 23 + Math.sin(a) * 6.4), Math.round(y + 11 - Math.cos(a) * 6.4), 1, 1, K); } line(c, x + 23, y + 11, x + 23, y + 6, 1, K); line(c, x + 23, y + 11, x + 26, y + 13, 1, K); for (i = 0; i < 6; i++) { r(c, x + 2 + (i % 3) * 4, y + 3 + i * 3, 2, 1, C.gold); r(c, x + 36 + (i % 3) * 3, y + 4 + i * 3, 2, 1, C.gold); } } ];// the big clock
  wall('cx-painting', 2, 64, { key: function (o) { return ((o.v | 0) % 6 + 6) % 6; }, art: function (c, w, h, o) { var v = ((o.v | 0) % 6 + 6) % 6; line(c, 32, -61, 22, -56, 1, C.goldD); line(c, 32, -61, 42, -56, 1, C.goldD); r(c, 31, -62, 3, 3, C.goldL); r(c, 4, -57, 56, 31, K); r(c, 5, -56, 54, 29, C.gold); r(c, 5, -56, 54, 1, C.goldL); r(c, 5, -56, 1, 29, C.goldL); r(c, 58, -55, 1, 28, C.goldD); r(c, 5, -28, 54, 1, C.goldD); [[6, -55], [55, -55], [6, -31], [55, -31]].forEach(function (p) { r(c, p[0], p[1], 3, 3, C.goldL); r(c, p[0] + 1, p[1] + 1, 1, 1, C.goldD); }); r(c, 8, -53, 48, 24, K); ART[v](c, 9, -52); r(c, 4, -26, 56, 2, 'rgba(24,10,20,.3)'); } });

  // a broad-leaved parlour plant in a brass pot; v 1 has a stand
  def('cx-plant', 1, 1, 66, { key: function (o) { return o.v ? 1 : 0; }, art: function (c, w, h, o) { var up = o.v ? 12 : 0, pal = ['#2f6b45', '#3f8a52', '#57a35a'], fan = [[-1.15, 21, 3.6], [1.15, 20, 3.6], [-0.8, 27, 4], [0.85, 26, 4], [-0.45, 32, 4.2], [0.5, 31, 4.2], [-0.12, 36, 4.4], [0.18, 30, 4], [-0.62, 20, 3.6], [0.66, 19, 3.6]];
    if (up) { r(c, 8, -12, 3, 12, K); r(c, 22, -12, 3, 12, K); r(c, 9, -12, 1, 11, TOP); r(c, 23, -12, 1, 11, C.wood); r(c, 6, -15, 21, 5, K); r(c, 7, -14, 19, 3, FR); r(c, 7, -14, 19, 1, TOPL); r(c, 9, -5, 14, 2, K); }
    fan.forEach(function (f, i) { Props.leaf(c, 16, -17 - up, f[0], f[1] + 1, f[2] + 1.2, K, K); Props.leaf(c, 16, -17 - up, f[0], f[1], f[2], pal[i % 3], '#8ccf74'); });
    r(c, 7, -19 - up, 19, 5, K); r(c, 8, -18 - up, 17, 3, C.gold); r(c, 8, -18 - up, 17, 1, C.goldL); for (var i = 0; i < 13; i++) { var a = i < 9 ? 8 : 7; r(c, 16 - a, -14 - up + i, a * 2 + 1, 1, K); r(c, 17 - a, -14 - up + i, a * 2 - 1, 1, C.brass); r(c, 18 - a, -14 - up + i, 3, 1, C.goldL); r(c, 13 + a, -14 - up + i, 3, 1, C.goldD); } r(c, 9, -1 - up, 15, 1, K); r(c, 9, -9 - up, 15, 1, C.goldD); }, shadow: function (c) { View.oval(c, 21, -2, 12, 4, 0.3); } });

  /* ================= the offices ================= */
  function bell(c, x, y) { r(c, x - 7, y - 3, 15, 4, K); r(c, x - 6, y - 2, 13, 2, C.woodD); for (var i = 0; i < 6; i++) { var a = [2, 4, 5, 5, 6, 6][i]; r(c, x - a, y - 9 + i, a * 2 + 1, 1, K); r(c, x - a + 1, y - 9 + i, a * 2 - 1, 1, C.gold); } r(c, x - 3, y - 7, 2, 3, C.goldL); r(c, x - 1, y - 12, 3, 3, K); r(c, x, y - 11, 1, 1, C.goldL); }
  function phone(c, x, y) { // black and brass, x = its left, y = its foot
    r(c, x + 2, y - 11, 19, 12, K); r(c, x + 3, y - 10, 17, 10, '#34333c'); r(c, x + 3, y - 10, 17, 1, '#6a6976'); r(c, x + 1, y - 3, 21, 4, K); r(c, x + 2, y - 2, 19, 2, C.gold); el(c, x + 11, y - 6, 5, 4, C.goldL, C.goldD); el(c, x + 11, y - 6, 2, 2, WHITE, C.ink); r(c, x + 5, y - 14, 2, 4, K); r(c, x + 16, y - 14, 2, 4, K);
    r(c, x, y - 18, 23, 5, K); r(c, x + 1, y - 17, 21, 2, '#4b4a55'); r(c, x + 2, y - 17, 18, 1, '#8a8996'); r(c, x - 1, y - 18, 7, 8, K); r(c, x + 17, y - 18, 7, 8, K); r(c, x, y - 16, 5, 5, '#4b4a55'); r(c, x + 18, y - 16, 5, 5, '#4b4a55'); r(c, x, y - 12, 5, 1, C.gold); r(c, x + 18, y - 12, 5, 1, C.gold); }
  def('cx-apptdesk', 3, 1, 68, { art: function (c, w) { var i; counter(c, 0, w, 13, 29, 0); r(c, 5, -25, w - 10, 17, K); r(c, 6, -24, w - 12, 15, C.gold); r(c, 7, -23, w - 14, 13, '#f7edd4'); r(c, 7, -23, w - 14, 1, WHITE); bold(c, 'APPOINTMENTS', 48, -20, '#4a1a20');
    // the number machine with its paper tongue, a bell, a box of cards
    r(c, 8, -59, 17, 24, K); r(c, 9, -58, 15, 22, C.red); r(c, 9, -58, 15, 2, C.redL); r(c, 9, -58, 3, 22, C.redL); r(c, 12, -55, 10, 9, K); r(c, 13, -54, 8, 7, '#1f2b26'); View.pixText(c, '88', 17, -50, 1, '#ffd98a'); r(c, 12, -42, 10, 3, K); r(c, 13, -41, 8, 12, WHITE); r(c, 13, -30, 8, 1, FOLD); View.pixText(c, '91', 17, -36, 1, C.red);
    bell(c, 40, -34);
    r(c, 54, -47, 21, 13, K); r(c, 55, -46, 19, 11, TOP); r(c, 55, -46, 19, 1, TOPL); r(c, 55, -36, 19, 1, C.wood); for (i = 0; i < 5; i++) { r(c, 56 + i * 3, -51 + (i % 2), 5, 6, K); r(c, 57 + i * 3, -50 + (i % 2), 3, 5, [WHITE, '#f3d3a2', WHITE, '#f0b8b0', WHITE][i]); } r(c, 60, -42, 9, 4, C.goldL);
    r(c, 82, -52, 9, 4, K); r(c, 81, -42, 11, 8, K); r(c, 82, -41, 9, 6, '#34506a'); r(c, 82, -41, 3, 6, '#5d7f9c'); line(c, 86, -42, 91, -57, 3, K); line(c, 86, -43, 91, -56, 1, WHITE); r(c, 83, -51, 7, 2, '#ffffff00'); } });

  def('cx-sickbed', 2, 2, 90, { art: function (c, w, h) { var i, W2 = STEELL; // head at the back, foot rail in front
    r(c, 4, -84, 56, 32, K); r(c, 7, -81, 50, 28, '#5f7f74'); for (i = 0; i < 6; i++) { r(c, 11 + i * 8, -81, 3, 24, K); r(c, 12 + i * 8, -81, 1, 24, W2); } r(c, 5, -83, 54, 3, W2); r(c, 5, -83, 3, 30, W2); r(c, 56, -83, 3, 30, STEEL); r(c, 3, -87, 7, 6, K); r(c, 54, -87, 7, 6, K); r(c, 4, -86, 5, 4, C.goldL); r(c, 55, -86, 5, 4, C.gold);
    r(c, 7, -81, 1, 1, K); r(c, 5, -62, 54, 52, K); r(c, 6, -61, 52, 50, WHITE); r(c, 54, -61, 4, 50, LINEN); pillow(c, 11, -66, 42, 17); r(c, 6, -46, 52, 35, C.greenL); r(c, 6, -46, 52, 8, WHITE); r(c, 6, -39, 52, 1, FOLD); r(c, 6, -38, 52, 1, C.greenD); r(c, 52, -38, 6, 27, C.green); r(c, 14, -34, 1, 20, C.green); r(c, 32, -36, 1, 22, C.green); r(c, 6, -30, 52, 2, WHITE); r(c, 6, -26, 52, 1, WHITE);
    r(c, 3, -26, 58, 4, K); r(c, 4, -25, 56, 2, W2); for (i = 0; i < 6; i++) { r(c, 11 + i * 8, -22, 3, 14, K); r(c, 12 + i * 8, -22, 1, 13, W2); } r(c, 3, -10, 58, 5, K); r(c, 4, -9, 56, 3, W2); r(c, 4, -7, 56, 1, STEELD); r(c, 3, -26, 5, 26, K); r(c, 4, -25, 3, 24, W2); r(c, 56, -26, 5, 26, K); r(c, 57, -25, 3, 24, STEEL); r(c, 3, -29, 5, 4, K); r(c, 4, -28, 3, 2, C.goldL); r(c, 56, -29, 5, 4, K); r(c, 57, -28, 3, 2, C.goldL);
    r(c, 24, -24, 17, 17, K); r(c, 25, -23, 15, 15, TOP); r(c, 26, -21, 13, 12, WHITE); r(c, 30, -25, 5, 4, C.gold); path(c, [[27, -13], [29, -15], [31, -12], [33, -18], [35, -14], [37, -15]], 1, C.redL); r(c, 28, -19, 9, 1, '#a3a0a8'); } });

  // the waiting room: three joined chairs, a newspaper and a hat somebody left a long time ago
  def('cx-chairs', 3, 1, 46, { art: function (c, w) { var i, x; r(c, 3, -9, w - 6, 4, K); r(c, 4, -8, w - 8, 2, C.gold); for (i = 0; i < 4; i++) { x = 4 + i * 28 + (i === 3 ? 1 : 0); r(c, x, -13, 4, 13, K); r(c, x + 1, -13, 2, 12, FR); }
    for (i = 0; i < 3; i++) { x = 3 + i * 30; wood(c, x, -43, 30, 26, '#8a5233'); r(c, x + 4, -39, 22, 17, C.greenD); r(c, x + 5, -38, 20, 16, C.green); r(c, x + 5, -38, 20, 2, C.greenL); r(c, x + 9, -34, 1, 1, C.gold); r(c, x + 15, -34, 1, 1, C.gold); r(c, x + 21, -34, 1, 1, C.gold); Pix.box(c, x, -23, 30, 9, 6, C.green, '#8a5233'); r(c, x + 1, -22, 28, 2, C.greenL); r(c, x + 1, -14, 28, 1, C.gold); }
    r(c, 37, -24, 23, 8, K); r(c, 38, -23, 21, 6, WHITE); r(c, 48, -23, 1, 6, FOLD); r(c, 40, -22, 7, 1, K); for (i = 0; i < 2; i++) { r(c, 40, -20 + i * 2, 7, 1, '#a3a0a8'); r(c, 50, -20 + i * 2, 7, 1, '#a3a0a8'); } r(c, 50, -22, 7, 1, '#a3a0a8');
    el(c, 78, -19, 12, 4, '#2f2d36'); r(c, 70, -35, 17, 16, K); r(c, 71, -34, 15, 15, '#3d3b46'); r(c, 71, -34, 3, 15, '#5f5d6b'); r(c, 71, -23, 15, 3, C.red); el(c, 78, -34, 8, 2, '#5f5d6b'); } });

  def('cx-medcab', 2, 1, 98, { art: function (c, w) { var i, j, cols = ['#5c8a74', '#a9694a', '#4f7f9c', '#d9a441', '#b9675f', '#e9e2d2']; r(c, 1, -92, w - 2, 92, K); r(c, 2, -91, w - 4, 90, '#efe8d8'); r(c, 2, -91, w - 4, 5, WHITE); r(c, w - 5, -86, 3, 85, '#d3cab6'); r(c, 2, -86, w - 4, 1, C.gold);
    for (i = 0; i < 2; i++) { var x = 5 + i * 28; r(c, x, -83, 26, 52, K); r(c, x + 1, -82, 24, 50, WHITE); r(c, x + 3, -80, 20, 46, K); r(c, x + 4, -79, 18, 44, '#9dc0c4'); for (j = 0; j < 3; j++) { var y = -66 + j * 15; for (var k = 0; k < 3; k++) { var q = (i * 2 + j + k * 2) % 6, hh = [9, 7, 10, 8, 6, 9][q]; r(c, x + 5 + k * 6, y - hh, 5, hh, K); r(c, x + 6 + k * 6, y - hh + 2, 3, hh - 2, cols[q]); r(c, x + 6 + k * 6, y - hh, 3, 2, q % 2 ? WHITE : C.woodD); r(c, x + 6 + k * 6, y - 4, 3, 2, WHITE); } if (j < 2) { r(c, x + 4, y, 18, 2, WHITE); r(c, x + 4, y + 2, 18, 1, '#6f9396'); } } for (j = 0; j < 7; j++) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 6 + j, -58 - j * 2, 2, 2); } r(c, i ? x + 1 : x + 24, -58, 2, 6, C.gold); }
    for (i = 0; i < 2; i++) { r(c, 5, -28 + i * 12, w - 10, 11, K); r(c, 6, -27 + i * 12, w - 12, 9, '#f7f1e4'); r(c, 6, -27 + i * 12, w - 12, 1, '#ffffff'); r(c, 6, -19 + i * 12, w - 12, 1, '#d3cab6'); r(c, 27, -24 + i * 12, 10, 3, C.gold); r(c, 27, -24 + i * 12, 10, 1, C.goldL); } r(c, 2, -4, w - 4, 3, '#b8ae98');
    r(c, 24, -99, 16, 13, K); r(c, 25, -98, 14, 11, WHITE); r(c, 30, -97, 4, 9, '#3a8a5f'); r(c, 27, -95, 10, 4, '#3a8a5f'); } });

  /* The switchboard: three bays of sockets, each socket with its lamp; cords, keys and Lily's headset. */
  var SW = { x0: 9, y0: -87, dx: 7, dy: 12 };
  function sock(b, i, j) { return [SW.x0 + b * 49 + i * SW.dx, SW.y0 + j * SW.dy]; }
  var CORDS = [[0, 1, 2, 22, 0], [0, 4, 1, 34, 1], [1, 0, 3, 62, 2], [1, 3, 0, 74, 0], [1, 5, 2, 98, 1], [2, 2, 1, 112, 0], [2, 4, 3, 126, 2]];
  def('cx-switch', 5, 1, 112, { art: function (c, w) { var b, i, j, cc = [C.red, C.gold, C.green];
    r(c, 2, -106, w - 4, 74, K); r(c, 3, -105, w - 6, 72, MAH); r(c, 3, -105, w - 6, 1, MAHL); r(c, 3, -105, 1, 72, MAHL); r(c, 0, -110, w, 7, K); r(c, 1, -109, w - 2, 5, MAHL); r(c, 1, -109, w - 2, 1, '#c98263'); r(c, 1, -105, w - 2, 1, C.gold);
    for (b = 0; b < 3; b++) { var x = 6 + b * 49; r(c, x, -101, 48, 64, K); r(c, x + 1, -100, 46, 62, '#2f2a33'); r(c, x + 1, -100, 46, 1, '#4c4553'); r(c, x + 12, -100, 24, 9, C.gold); r(c, x + 12, -100, 24, 1, C.goldL); View.pixText(c, ['1102', '1937', '2026'][b], x + 24, -95.5, 1, C.ink);
      for (j = 0; j < 4; j++) { for (i = 0; i < 6; i++) { var p = sock(b, i, j); r(c, p[0], p[1], 3, 2, '#5b2a22'); r(c, p[0] - 1, p[1] + 3, 5, 5, C.brass); r(c, p[0] - 1, p[1] + 3, 4, 1, C.goldL); r(c, p[0], p[1] + 4, 3, 3, '#120c12'); } } }
    Pix.box(c, 0, -37, w, 16, 21, TOP, FR); r(c, 1, -36, w - 2, 1, TOPL); r(c, 1, -22, w - 2, 2, C.gold); r(c, 1, -22, w - 2, 1, C.goldL); panels(c, 1, -17, w - 2, 11, 6, FR); r(c, 1, -4, w - 2, 3, C.wood);
    r(c, 6, -35, 128, 12, '#5a3524'); r(c, 6, -35, 128, 1, '#3a2015'); for (i = 0; i < 10; i++) { r(c, 11 + i * 12, -27, 5, 3, K); r(c, 12 + i * 12, -27, 3, 2, i % 3 ? WHITE : C.redL); }// keys
    for (i = 0; i < 10; i++) { r(c, 11 + i * 12, -34, 5, 5, K); r(c, 12 + i * 12, -33, 3, 3, C.goldD); }
    [1, 3, 5, 7].forEach(function (k) { r(c, 11 + k * 12, -43, 5, 12, K); r(c, 12 + k * 12, -42, 3, 4, C.goldL); r(c, 12 + k * 12, -38, 3, 6, cc[k % 3]); });// plugs at rest
    CORDS.forEach(function (q) { var p = sock(q[0], q[1], q[2]), x1 = q[3], sag = 7; cable(c, p[0] + 1, p[1] + 8, x1, -32, sag, 3, K); cable(c, p[0] + 1, p[1] + 8, x1, -32, sag, 1, sh(cc[q[4]], 0.25)); r(c, p[0] - 1, p[1] + 3, 5, 8, K); r(c, p[0], p[1] + 4, 3, 6, cc[q[4]]); r(c, p[0], p[1] + 4, 1, 6, sh(cc[q[4]], 0.4)); });
    // a notebook, and the headset on its hook
    r(c, 137, -35, 18, 11, K); r(c, 138, -34, 16, 8, WHITE); r(c, 138, -26, 16, 1, FOLD); r(c, 140, -32, 11, 1, '#a3a0a8'); r(c, 140, -30, 8, 1, '#a3a0a8'); r(c, 140, -28, 10, 1, '#a3a0a8');
    for (i = -9; i <= 9; i++) { var yy = Math.round(-14 * Math.sqrt(1 - i * i / 90)); r(c, 147 + i, -59 + yy, 1, 4, K); } for (i = -8; i <= 8; i++) { yy = Math.round(-14 * Math.sqrt(1 - i * i / 90)); r(c, 147 + i, -58 + yy, 1, 2, STEELL); } r(c, 145, -76, 5, 5, K); r(c, 146, -75, 3, 3, C.goldL); [[136, 0], [153, 1]].forEach(function (p) { r(c, p[0], -63, 6, 13, K); r(c, p[0] + 1, -62, 4, 11, '#4b4a55'); r(c, p[0] + 1, -62, 1, 11, '#8a8996'); }); path(c, [[139, -50], [142, -46], [147, -45]], 2, K); r(c, 146, -47, 5, 4, K); r(c, 147, -46, 3, 2, C.gold); },
    live: function (c, w, h, o, t) { var b, i, j; for (b = 0; b < 3; b++) { for (j = 0; j < 4; j++) { for (i = 0; i < 6; i++) { var s = b * 24 + j * 6 + i, on = h3(s, Math.floor(t * 0.9 + h3(s, 2, 90) * 3), 91) > 0.8; if (b === 2 && i > 3 && j > 1) { continue; } if (on) { var p = sock(b, i, j), g = s % 4 === 0; r(c, p[0] - 1, p[1] - 1, 5, 4, g ? '#7dbb62' : '#e8792c'); r(c, p[0], p[1], 3, 2, g ? '#e6ffd0' : '#fff2c0'); } } } }
      CORDS.forEach(function (q) { var p = sock(q[0], q[1], q[2]); r(c, p[0] - 1, p[1] - 1, 5, 4, '#e8a33c'); r(c, p[0], p[1], 3, 2, '#fff7d6'); }); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 50, -70, dark ? 62 : 34, '255,206,130', dark ? 0.24 : 0.09, dark ? 34 : 24); View.glow(c, 104, -70, dark ? 56 : 34, '255,206,130', dark ? 0.24 : 0.09, dark ? 34 : 24); } });

  // the secretary's desk: an appointment book so big that it hangs over the edge
  def('cx-secdesk', 3, 1, 62, { art: function (c, w) { var i, s; counter(c, 0, w, 16, 24, 4); r(c, 26, -21, 45, 4, 'rgba(24,10,20,.3)');
    r(c, 25, -48, 47, 27, K); r(c, 26, -47, 45, 25, C.redD); r(c, 26, -23, 45, 1, C.goldD); r(c, 27, -46, 43, 21, '#cfc3a4'); for (i = 0; i < 3; i++) { r(c, 28, -27 + i, 41, 1, i % 2 ? '#e9dfc4' : '#b8ab88'); }
    for (s = 0; s < 2; s++) { var x = 28 + s * 21; r(c, x, -47, 20, 20, WHITE); r(c, x, -47, 20, 1, '#ffffff'); r(c, s ? x : x + 17, -47, 3, 20, LINEN); r(c, x + 2, -45, 11, 1, C.red); for (i = 0; i < 7; i++) { r(c, x + 2, -42 + i * 2, 16, 1, '#c5d3de'); if ((i + s) % 3 !== 1) { r(c, x + 5, -42 + i * 2, 5 + (i * 5 + s * 3) % 8, 1, i === 3 ? C.redL : '#5d6a86'); } r(c, x + 2, -42 + i * 2, 2, 1, C.goldD); } } r(c, 48, -47, 1, 21, '#a99c7c'); r(c, 45, -29, 3, 16, K); r(c, 46, -29, 1, 14, C.redL); r(c, 45, -16, 3, 2, C.red);
    phone(c, 1, -27);
    r(c, 77, -36, 9, 9, K); r(c, 78, -35, 7, 7, '#34506a'); r(c, 78, -35, 2, 7, '#5d7f9c'); line(c, 82, -36, 90, -55, 4, K); line(c, 82, -37, 90, -54, 2, WHITE); line(c, 84, -41, 90, -53, 1, FOLD); r(c, 87, -34, 7, 6, K); r(c, 88, -33, 5, 4, WHITE); r(c, 88, -31, 3, 1, C.red); } });

  // frosted double doors; the pane above says whose they are
  wall('cx-frost', 2, 64, { art: function (c, w) { var i, s, x, y; r(c, 0, -63, w, 63, K); r(c, 1, -62, w - 2, 62, C.wood); r(c, 1, -62, w - 2, 1, TOP); r(c, 1, -62, 1, 62, C.woodL); r(c, 4, -60, w - 8, 13, K); r(c, 5, -59, w - 10, 11, '#f7ecc8'); r(c, 5, -59, w - 10, 2, '#fff9e2'); r(c, 5, -49, w - 10, 1, '#dcc99a'); bold(c, 'MANAGER', 32, -57, '#4a1a20'); r(c, 3, -46, w - 6, 1, C.gold);
    for (s = 0; s < 2; s++) { x = 3 + s * 29; r(c, x, -45, 29, 45, K); r(c, x + 1, -44, 27, 43, MAH); r(c, x + 1, -44, 27, 1, MAHL); r(c, x + 1, -44, 1, 43, MAHL); r(c, x + 5, -41, 19, 26, K); r(c, x + 6, -40, 17, 24, '#d5e4e0'); for (i = 0; i < 40; i++) { r(c, x + 6 + (h3(i, s, 95) * 16 | 0), -40 + (h3(i, s, 96) * 23 | 0), 2, 1, i % 2 ? '#eef6f3' : '#bdd2ce'); } r(c, x + 7, -39, 1, 22, '#ffffff'); for (i = 0; i < 7; i++) { r(c, x + 10 + i, -25 - i * 2, 3, 2, '#f1f9f6'); } r(c, x + 6, -40, 17, 1, '#9fb8b4'); panels(c, x + 2, -13, 25, 10, 1, MAH); }
    Pix.ellipse(c, 45, -31, 5, 5, '#f6e3ac'); Pix.ellipse(c, 45, -31, 3, 3, '#fff4cc'); // a lamp behind the glass
    [27, 34].forEach(function (q) { r(c, q, -28, 4, 12, K); r(c, q + 1, -27, 2, 10, C.goldL); }); },
    light: function (c, w, h, o, t, dark) { View.glow(c, 32, -46, dark ? 40 : 24, '255,226,160', dark ? 0.26 : 0.1); } });

  // four clocks for four times. The hands of the last one hurry.
  var CLK = [{ y: 762, h: 5, m: 10, rim: '#8a5233', f: '#f3e3bb' }, { y: 1102, h: 9, m: 40, rim: C.greenL, f: '#eaf3ea' }, { y: 1937, h: 11, m: 55, rim: C.gold, f: '#fff6e0' }, { y: 2126, h: 2, m: 25, rim: '#a9b8c8', f: '#22303f' }];
  wall('cx-clocks', 4, 64, { key: function (o) { return o.years ? o.years.join() : ''; }, art: function (c, w, h, o) { var i, k; r(c, 1, -62, w - 2, 45, K); r(c, 2, -61, w - 4, 43, C.wood); r(c, 2, -61, w - 4, 1, TOP); r(c, 2, -61, 1, 43, C.woodL); r(c, 3, -59, w - 6, 1, C.goldD); r(c, 3, -20, w - 6, 1, C.goldD);
    CLK.forEach(function (q, n) { var x = 17 + n * 31 + (n > 1 ? 1 : 0), y = -45, hands = q.f === '#22303f' ? '#d6f2ff' : K; Pix.disc(c, x + 1, y + 1, 13, 'rgba(24,10,20,.35)'); Pix.disc(c, x, y, 12, K); Pix.disc(c, x, y, 11, q.rim); Pix.disc(c, x - 1, y - 1, 9, sh(q.rim, 0.3)); Pix.disc(c, x, y, 9, K); Pix.disc(c, x, y, 8, q.f);
      for (i = 0; i < 12; i++) { k = i * Math.PI / 6; r(c, Math.round(x + Math.sin(k) * 7.2), Math.round(y - Math.cos(k) * 7.2), 1, 1, i % 3 ? sh(q.rim, -0.2) : hands); }
      var ha = (q.h + q.m / 60) * Math.PI / 6, ma = q.m * Math.PI / 30; line(c, x, y, Math.round(x + Math.sin(ma) * 6), Math.round(y - Math.cos(ma) * 6), 1, hands); line(c, x, y, Math.round(x + Math.sin(ha) * 4), Math.round(y - Math.cos(ha) * 4), 2, hands);
      r(c, x - 14, -32, 28, 11, K); r(c, x - 13, -31, 26, 9, C.gold); r(c, x - 13, -31, 26, 1, C.goldL); bold(c, o.years && o.years[n] != null ? o.years[n] : q.y, x, -30, '#2c1408'); }); },
    live: function (c, w, h, o, t) { CLK.forEach(function (q, n) { var x = 17 + n * 31 + (n > 1 ? 1 : 0), a = Math.floor(t * (n === 3 ? 4 : 1) + n * 17) * Math.PI / 30; line(c, x, -45, Math.round(x + Math.sin(a) * 7), Math.round(-45 - Math.cos(a) * 7), 1, C.redL); r(c, x, -45, 1, 1, C.goldL); }); } });

  // the Manager's desk: four stamps in their rack and more forms than anybody can read
  function stamp(c, x, y, col) { r(c, x - 1, y - 15, 5, 6, K); r(c, x, y - 14, 3, 4, col); r(c, x, y - 14, 1, 2, sh(col, 0.5)); r(c, x, y - 10, 3, 5, K); r(c, x + 1, y - 10, 1, 5, TOPL); r(c, x - 3, y - 6, 9, 7, K); r(c, x - 2, y - 5, 7, 3, TOP); r(c, x - 2, y - 5, 7, 1, TOPL); r(c, x - 2, y - 2, 7, 2, col); }
  def('cx-mandesk', 4, 1, 104, { art: function (c, w) { var i; Pix.box(c, 0, -46, w, 18, 28, '#8c4a34', MAH); r(c, 1, -45, w - 2, 1, '#c98263'); r(c, 26, -43, 76, 13, C.goldD); r(c, 27, -42, 74, 11, C.greenD); r(c, 27, -42, 74, 1, C.green); r(c, 1, -29, w - 2, 2, C.gold); r(c, 1, -29, w - 2, 1, C.goldL); r(c, 1, -27, w - 2, 1, sh(MAH, -0.4)); r(c, 1, -5, w - 2, 4, sh(MAH, -0.35));
    panels(c, 1, -24, 40, 17, 1, MAH); panels(c, w - 41, -24, 40, 17, 1, MAH); r(c, 21, -17, 3, 3, C.goldL); r(c, w - 22, -17, 3, 3, C.goldL); r(c, 44, -24, 40, 17, K); r(c, 45, -23, 38, 15, sh(MAH, 0.1)); r(c, 47, -21, 34, 11, C.gold); r(c, 47, -21, 34, 1, C.goldL); line(c, 51, -19, 77, -12, 2, MAH); line(c, 77, -19, 51, -12, 2, MAH); el(c, 64, -15, 4, 4, C.redL, C.ink); // the crossing lines
    pile(c, 4, -32, 19, 24, 2, 1); pile(c, 105, -30, 18, 30, 5, 2); pile(c, 86, -33, 15, 9, 1, 1);
    r(c, 33, -38, 48, 8, K); r(c, 34, -37, 46, 6, C.woodD); r(c, 34, -37, 46, 1, C.woodL); stamp(c, 39, -35, C.red); stamp(c, 50, -35, C.gold); stamp(c, 61, -35, C.greenL); stamp(c, 72, -35, '#5d7f9c');
    r(c, 45, -35, 23, 9, K); r(c, 46, -34, 21, 6, WHITE); r(c, 46, -28, 21, 1, FOLD); r(c, 48, -33, 12, 1, '#a3a0a8'); r(c, 48, -31, 9, 1, '#a3a0a8'); r(c, 60, -32, 5, 3, C.redL); }, live: null });

  def('cx-files', 2, 1, 102, { art: function (c, w) { var i, j; pile(c, 7, -84, 19, 5, 1, 1); pile(c, 36, -84, 20, 2, 4, 0); for (i = 0; i < 2; i++) { var x = i * 32; Pix.box(c, x, -88, 32, 8, 80, C.greenL, C.green); r(c, x + 1, -87, 30, 1, '#8ab49f'); for (j = 0; j < 4; j++) { var y = -78 + j * 19; r(c, x + 3, y, 26, 17, K); r(c, x + 4, y + 1, 24, 15, '#4a7a66'); r(c, x + 4, y + 1, 24, 1, '#7dac97'); r(c, x + 4, y + 14, 24, 2, C.greenD); r(c, x + 9, y + 3, 14, 5, K); r(c, x + 10, y + 4, 12, 3, WHITE); r(c, x + 11, y + 5, 7 + (i + j) % 3, 1, '#6a6774'); r(c, x + 11, y + 10, 10, 3, K); r(c, x + 12, y + 10, 8, 2, C.goldL); } }
    // one drawer that will not shut
    r(c, 33, -42, 30, 23, K); for (i = 0; i < 6; i++) { r(c, 35 + i * 4, -47 + [2, 0, 3, 1, 4, 0][i], 6, 10, K); r(c, 36 + i * 4, -46 + [2, 0, 3, 1, 4, 0][i], 4, 9, [WHITE, '#f3d3a2', WHITE, '#f0b8b0', LINEN, WHITE][i]); } r(c, 34, -38, 28, 18, '#558a73'); r(c, 34, -38, 28, 1, '#8ab49f'); r(c, 34, -22, 28, 2, C.greenD); r(c, 41, -34, 14, 5, K); r(c, 42, -33, 12, 3, WHITE); r(c, 43, -32, 8, 1, C.redL); r(c, 43, -27, 10, 3, K); r(c, 44, -27, 8, 2, C.goldL); r(c, 57, -41, 8, 9, K); r(c, 58, -40, 6, 7, WHITE); r(c, 59, -38, 4, 1, '#a3a0a8'); r(c, 59, -36, 3, 1, '#a3a0a8'); } });

  /* ================= the kitchen yard ================= */
  def('cx-sledge', 3, 1, 62, { art: function (c, w) { var i, run = [[88, -1], [14, -1], [7, -3], [3, -8], [3, -14], [7, -17]]; // runners curl up at the left
    path(c, run.map(function (p) { return [p[0] + 3, p[1] - 6]; }), 3, C.woodD); path(c, run, 5, K); path(c, run, 3, TOP); path(c, [[88, -2], [14, -2], [8, -4]], 1, TOPL); for (i = 0; i < 4; i++) { r(c, 16 + i * 22, -15, 5, 14, K); r(c, 17 + i * 22, -14, 3, 12, FR); }
    Pix.box(c, 9, -26, 84, 9, 6, TOP, FR); for (i = 0; i < 7; i++) { r(c, 20 + i * 11, -25, 1, 8, C.wood); }
    // the load: cabbages at the back, carrots in front, snow over all of it
    cabbage(c, 24, -34, 9); cabbage(c, 42, -36, 10); cabbage(c, 61, -35, 9); cabbage(c, 78, -33, 9); cabbage(c, 33, -46, 9); cabbage(c, 52, -48, 9); cabbage(c, 69, -45, 8);
    [[20, -26, 0], [34, -25, 1], [48, -27, 0], [66, -26, 1], [74, -25, 0]].forEach(function (p) { carrot(c, p[0], p[1], p[2]); });
    [[24, -43, 6], [33, -54, 6], [52, -56, 7], [69, -52, 5], [80, -41, 5], [44, -42, 3]].forEach(function (p) { Pix.ellipse(c, p[0], p[1] + 1, p[2], 2, C.snowD); Pix.ellipse(c, p[0], p[1], p[2], 2, '#ffffff'); r(c, p[0] - p[2] + 2, p[1] + 2, 2, 2, '#ffffff'); });
    r(c, 86, -25, 6, 2, '#ffffff'); r(c, 11, -25, 5, 2, '#ffffff'); path(c, [[4, -15], [1, -9], [-3, -4], [-8, -2], [-13, -2]], 3, K); path(c, [[4, -15], [1, -9], [-3, -4], [-8, -2], [-13, -2]], 1, '#e8c080'); r(c, 6, -1, 26, 2, '#ffffff'); r(c, 46, 0, 40, 1, '#ffffff'); } });

  def('cx-yardgate', 3, 1, 78, { art: function (c, w) { var i, s; for (s = 0; s < 2; s++) { for (i = 0; i < 6; i++) { var x = 10 + s * 38 + i * 6 + (s ? 0 : 1), hh = 50 + (s ? i : 5 - i) * -1; r(c, x, -hh - 4, 7, hh + 1, K); r(c, x + 1, -hh - 3, 5, hh, i % 2 ? '#8f5a36' : '#9c6640'); r(c, x + 1, -hh - 3, 1, hh, TOP); r(c, x, -hh - 6, 7, 3, K); r(c, x + 1, -hh - 6, 5, 2, '#ffffff'); } r(c, 10 + s * 38, -45, 38, 6, K); r(c, 11 + s * 38, -44, 36, 4, C.woodL); r(c, 11 + s * 38, -44, 36, 1, TOPL); r(c, 10 + s * 38, -16, 38, 6, K); r(c, 11 + s * 38, -15, 36, 4, C.woodL); r(c, 11 + s * 38, -15, 36, 1, TOPL); }
    for (s = 0; s < 2; s++) { x = s ? w - 12 : 0; wood(c, x, -66, 12, 66, C.stone); r(c, x + 1, -50, 10, 1, C.stoneD); r(c, x + 1, -34, 10, 1, C.stoneD); r(c, x + 1, -18, 10, 1, C.stoneD); r(c, x - 1, -70, 14, 6, K); r(c, x, -71, 12, 5, '#ffffff'); r(c, x + 1, -73, 10, 3, '#ffffff'); r(c, x, -67, 12, 1, C.snowD); }
    r(c, 14, -39, 68, 19, K); r(c, 15, -38, 66, 17, '#f7edd4'); r(c, 15, -38, 66, 1, WHITE); r(c, 16, -37, 64, 15, C.red); r(c, 17, -36, 62, 13, '#f7edd4'); bold(c, 'DELIVERIES', 48, -33, '#4a1a20'); r(c, 17, -42, 2, 4, C.gold); r(c, 77, -42, 2, 4, C.gold); r(c, 13, -42, 70, 3, '#ffffff'); r(c, 44, -14, 9, 5, K); r(c, 45, -13, 7, 3, C.gold);
    // snow blown against its foot
    for (i = 0; i < w; i++) { var n = Math.round(4 + 3 * Math.sin(i * 0.09 + 1) + 1.6 * Math.sin(i * 0.31)); r(c, i, -n - 1, 1, 1, C.snowD); r(c, i, -n, 1, n + 1, n > 5 && i % 9 < 4 ? '#ffffff' : C.snow); } } });
})();

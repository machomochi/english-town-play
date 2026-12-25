/* The pictures of December's opening story screen (plans/12-december/story.md), and the drawing tools the last evening shares.
     '12'            the opening: the night train at the old bus stop, the snowy street, Auntie Fong, the old house, the shelf with
                     one empty place, the signs she couldn't read and now can, and the first bus with somebody new on it.
     window.DecArt   the same tools for the closing (ui/parts/lastpage.js): street(), person(), snow(), night light, lettering.
   Drawn at 640 x 360 (draw.big), whole pixels, from the month's own backdrops and walking sheets; nothing is painted here.
   The picture follows the words: each sentence is matched by what it says. In the opening everything that matters stays between
   y 34 and y 196: a phone crops the top 32, and the words cover the rest. Loaded only with December's files (levels/later.js).
   ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  var W = 640, H = 360, A = window.DecArt = {};
  function still() { try { return !!window.TEST && !window.DEC_MOVE || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function ease(a) { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); }
  function part(t, from, len) { return Math.max(0, Math.min(1, (t - from) / len)); }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function world(n) { return img('assets/world/' + n + '.png'); }
  // a neighbour's December sheet (char-<name>-winter-walk.png)
  function sheet(id) { return img('assets/characters/char-' + id + '-walk.png'); }
  function text(c, s, x, y, k, col) { if (window.View && View.pixText) { View.pixText(c, s, x, y, k, col); } }

  /* ---------- light and weather ---------- */
  function tint(c, col, a) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
  function glow(c, x, y, rx, ry, col, a) {   // light, laid over what is there: an even one, brightest in the middle
    if (a <= 0 || rx <= 0 || ry <= 0) { return; } c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, a); c.translate(x, y); c.scale(1, ry / rx);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(0.35, col + 'b0'); g.addColorStop(0.7, col + '38'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
  }
  function snow(c, t, n, to, wind) {
    var s = still() ? 3 : t / 1000; to = to || H;
    for (var i = 0; i < n; i++) {
      var big = i % 5 === 0, v = (big ? 26 : 13) + hash(i, 3) * 12, y = (hash(i, 1) * (to + 10) + s * v) % (to + 10) - 5, x = ((hash(i, 2) * (W + 40) + Math.sin(s * 0.7 + i) * 9 + s * (wind == null ? 4 : wind)) % (W + 40) + W + 40) % (W + 40) - 20;
      c.globalAlpha = big ? 0.95 : 0.7; R(c, '#ffffff', x, y, big ? 3 : 2, big ? 3 : 2);
    }
    c.globalAlpha = 1;
  }
  function stars(c, t, n, to) { for (var i = 0; i < n; i++) { c.globalAlpha = still() || (Math.floor(t / 700) + i) % 6 ? 0.8 : 0.3; R(c, i % 4 ? '#dfe8ff' : '#fff3c4', hash(i, 8) * W, hash(i, 9) * to, i % 7 ? 1 : 2, i % 7 ? 1 : 2); } c.globalAlpha = 1; }

  /* ---------- people ---------- */
  // row 0 faces us, 1 left, 2 right, 3 away. o.k size, o.walk steps, o.cut rows of the 64 to show, o.dim no shadow
  function person(c, id, row, x, feet, o) {
    var im = sheet(id); o = o || {}; if (!im) { return; }
    var k = o.k || 2, cut = o.cut || 64, f = o.walk != null ? Math.floor(o.walk / 170) % 4 : 0, b = o.walk == null && !still() && o.t != null && Math.floor(o.t / 1100 + hash(x, 1) * 5) % 4 === 0 ? 1 : 0;
    if (!o.dim) { c.globalAlpha = 0.24; R(c, '#1c2448', x - 11 * k, feet - 2 * k, 22 * k, 2 * k); R(c, '#1c2448', x - 8 * k, feet - k, 16 * k, 2 * k); c.globalAlpha = 1; }
    c.imageSmoothingEnabled = false; c.drawImage(im, f * 48, row * 64, 48, cut - b, Math.round(x) - 24 * k, Math.round(feet) - 62 * k + b, 48 * k, (cut - b) * k);
  }
  function breath(c, x, y, t, dir) { if (still()) { return; } var a = (t % 2600) / 2600; if (a > 0.5) { return; } c.globalAlpha = 0.45 * (1 - a * 2); R(c, '#ffffff', x + dir * a * 26, y - a * 8, 5 + a * 8, 3 + a * 4); R(c, '#ffffff', x + dir * (4 + a * 30), y - 3 - a * 10, 3 + a * 6, 3); c.globalAlpha = 1; }

  /* ---------- Old Street under snow (bg-dec-street, 1600 wide) ---------- */
  var LIT = [[24, 52, 36, 44], [154, 52, 34, 44], [298, 42, 34, 52], [358, 42, 34, 52], [458, 50, 34, 46], [522, 50, 34, 46], [722, 42, 34, 52], [1086, 46, 34, 48], [1198, 46, 34, 48], [1358, 58, 34, 38], [1454, 42, 34, 50], [1534, 42, 34, 52],
    [154, 186, 36, 60], [242, 186, 36, 60], [582, 186, 32, 58], [670, 186, 32, 58], [1194, 186, 32, 58], [1282, 186, 32, 58], [1542, 186, 32, 58], [22, 174, 106, 70], [300, 176, 92, 66], [456, 176, 98, 68], [1078, 146, 90, 98], [1440, 178, 70, 66]], LAMPS = [424, 1058];
  // the shops of the painting, from left to right: the word on the board
  var BOARDS = [[107, 'BAKERY'], [314, 'FLOWERS'], [537, 'CORNER SHOP'], [738, 'BOOKSHOP'], [1158, 'LUMI'], [1336, 'BARBER'], [1510, 'CAFE']];
  function scribble(c, x, y, seed) {   // a board she can't read yet: two grey waves, never letters or anything like a character
    for (var i = -52; i < 52; i += 2) { if (i > -6 + seed % 3 * 6 && i < 8 + seed % 3 * 6) { continue; } var d = Math.round(Math.sin((i + seed * 5) / 4.2) * 2.4); R(c, '#a9a9bb', x + i, y - 1 + d, 2, 2); R(c, '#d3d3de', x + i, y + 1 + d, 2, 1); }
  }
  function boards(c, cam, off, w, read, order) {
    BOARDS.forEach(function (b, i) {
      var x = b[0] - cam, y = off + 126, on = order ? order.indexOf(i) : i; if (x < -120 || x > w + 120) { return; }
      var r = Math.max(0, Math.min(1, read * BOARDS.length - Math.max(0, on)));
      if (r < 1) { c.globalAlpha = (1 - r) * 0.9; scribble(c, x, y, i + 3); }
      if (r > 0) { c.globalAlpha = r; if (r < 1) { R(c, '#fff3c4', x - 66, y - 8, 132, 16); } text(c, b[1], x, y, 2, '#5a2c28'); }
      c.globalAlpha = 1;
    });
  }
  // the whole street at one hour of the night, painted once on its own canvas and kept, so a phone only copies it
  var NIGHTS = {};
  function nightStreet(im, n) {
    var k = NIGHTS[n], c; if (k) { return k; } if (!(window.View && View.pixText)) { return im; }
    k = NIGHTS[n] = document.createElement('canvas'); k.width = 1600; k.height = 360; c = k.getContext('2d'); c.imageSmoothingEnabled = false;
    c.drawImage(im, 0, 0); boards(c, 0, 0, 1600, 1); if (!n) { return k; }
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = n; c.fillStyle = '#3c4a8c'; c.fillRect(0, 0, 1600, 360); c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, n * 1.05);
    LIT.concat(LAMPS.map(function (x) { return [x - 14, 98, 28, 42]; })).forEach(function (r) { c.drawImage(im, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]); });
    c.globalAlpha = 1;
    LIT.forEach(function (r) { glow(c, r[0] + r[2] / 2, r[1] + r[3] / 2, r[2], r[3] * 0.9, '#ffb648', 0.22 * n); });
    LAMPS.forEach(function (x) { glow(c, x, 118, 90, 70, '#ffc45a', 0.55 * n); glow(c, x, 318, 100, 18, '#ffc45a', 0.4 * n); });
    return k;
  }
  // cam: the street's x at the left edge; off: how far the painting is pulled up or down; o.night 0..1, o.read 0..1 (how many boards she can read)
  function street(c, cam, off, o) {
    var im = world('bg-dec-street'), n = (o && o.night) || 0, read = o && o.read != null ? o.read : 1; cam = Math.round(cam); off = Math.round(off);
    R(c, '#c9d8ee', 0, 0, W, H); if (n) { tint(c, '#3c4a8c', n); } if (!im) { return; }
    c.imageSmoothingEnabled = false;
    if (read >= 1) { c.drawImage(nightStreet(im, n), -cam, off); return; }
    c.drawImage(im, -cam, off); boards(c, cam, off, W, read, o.order);
  }
  // the shelf by the bed, one small thing from every world
  function shelf(c, y, k, x) { var im = world('closeup-dec-shelf'); R(c, '#3a1c2c', 0, 0, W, H); if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, Math.round(x || 0), Math.round(y), W * (k || 1), H * (k || 1)); } }
  function photo(c, x, y, k) { var im = world('home-photo'); if (im) { c.imageSmoothingEnabled = false; c.globalAlpha = 0.3; R(c, '#1c1024', x + 3 * k, y + 63 * k, 78 * k, 3 * k); c.globalAlpha = 1; c.drawImage(im, Math.round(x), Math.round(y), 80 * k, 65 * k); } }
  function twinkle(c, x, y, a) { c.globalAlpha = Math.max(0, a); R(c, '#fff8dc', x - 1, y - 7, 2, 14); R(c, '#fff8dc', x - 7, y - 1, 14, 2); R(c, '#ffffff', x - 2, y - 2, 4, 4); c.globalAlpha = 1; }

  A.W = W; A.H = H; A.still = still; A.R = R; A.hash = hash; A.ease = ease; A.part = part; A.img = img; A.world = world; A.sheet = sheet; A.text = text; A.tint = tint; A.glow = glow; A.snow = snow; A.stars = stars;
  A.person = person; A.breath = breath; A.street = street; A.photo = photo; A.twinkle = twinkle;

  // asked for when December's files load, so the first look already has them
  ['bg-dec-busstop', 'bg-dec-street', 'prop-dec-train', 'closeup-dec-shelf', 'home-photo', 'dec-look-home', 'prop-bus', 'prop-bus-snow', 'prop-dec-suitcase', 'prop-tree', 'prop-tree-snow', 'prop-street-lamp', 'prop-street-lamp-snow'].forEach(world);
  ['her', 'cx-her', 'him-winter', 'him-winter-buttoned', 'fong-winter', 'mei-thin', 'driver'].forEach(sheet);

  /* ---------- the opening ---------- */
  var HIM = 'him-winter-buttoned', HER = 'cx-her';
  function train(c, t) {
    var im = world('bg-dec-busstop'), tr = world('prop-dec-train'), x = still() ? 236 : 236 + 420 * (1 - ease(part(t, 0, 3600))), in_ = still() ? 1 : part(t, 3400, 900);
    R(c, '#c9d8ee', 0, 0, W, H); c.imageSmoothingEnabled = false; if (im) { c.drawImage(im, 0, -92); }
    tint(c, '#2c3a78');
    if (im) { c.drawImage(im, 526, 104, 34, 92, 526, 12, 34, 92); }   // one window is already awake
    glow(c, 545, 58, 60, 60, '#ffb648', 0.5);
    glow(c, 112, 110, 120, 60, '#9cc4ff', 0.25);
    c.globalAlpha = 0.3; R(c, '#0c1230', x + 6, 192, 508, 6); c.globalAlpha = 1;
    if (tr) { c.save(); c.filter = 'none'; c.drawImage(tr, Math.round(x), 76); c.restore(); }
    // the light from its own windows on the snow, and the lamp in front
    for (var i = 0; i < 8; i++) { glow(c, x + 276 + i * 27, 126, 22, 20, '#ffcf7a', 0.35); }
    glow(c, x + 8, 104, 74, 40, '#ffe09a', 0.6); glow(c, x + 380, 200, 190, 18, '#ffcf7a', 0.35);
    for (i = 0; i < 9; i++) { var s = still() ? i / 9 : (t / 2600 + i / 9) % 1; c.globalAlpha = 0.4 * (1 - s); c.fillStyle = '#dfe6f4'; c.beginPath(); c.arc(Math.round(x + 30 + s * (still() ? 60 : 40 + 70 * (1 - in_))), Math.round(72 - s * 62), 5 + s * 16, 0, 7); c.fill(); } c.globalAlpha = 1;
    snow(c, t, 90, 230);
  }
  function walkers(c, t) {
    var go = still() ? 0.5 : part(t, 0, 9000), cam = 40 + go * 230, x = 250 + go * 60;
    street(c, cam, -132, { night: 0.62 });
    person(c, HER, 2, x - 4, 194, { walk: still() ? null : t }); person(c, HIM, 2, x + 62, 196, { walk: still() ? null : t + 90 });
    snow(c, t, 80, 230);
  }
  function fong(c, t, says) {
    street(c, 300, -122, { night: 0.45 });
    person(c, 'fong-winter', 2, 214, 236, { k: 3, t: t }); person(c, HER, 1, 372, 238, { k: 3, t: t }); person(c, HIM, 1, 476, 240, { k: 3, t: t });
    if (says) { breath(c, 250, 116, t, 1); } else { breath(c, 336, 118, t + 700, -1); breath(c, 442, 112, t, -1); }
    snow(c, t, 70, 230);
  }
  // a thing from January's street with its cap of snow on
  function capped(c, n, x, y) { [n, n + '-snow'].forEach(function (k) { var i = world(k); if (i) { c.drawImage(i, x, y); } }); }
  function house(c, t) {
    var im = world('dec-look-home'), on = still() ? 1 : part(t, 1800, 900), i;
    ['#6d86bd', '#7f97c9', '#94a9d4', '#abbcdc', '#c6cde0', '#e6d6d2', '#f4dcc0'].forEach(function (col, j) { R(c, col, 0, j * 24, W, 25); });
    for (i = 0; i < 5; i++) { R(c, '#8fa5cc', i * 150 - 40, 128 + (i % 2) * 8, 170, 60); R(c, '#e6eef8', i * 150 - 40, 126 + (i % 2) * 8, 170, 4); }
    R(c, '#dce7f5', 0, 168, W, 200); for (i = 0; i < 40; i++) { R(c, '#c7d6ec', hash(i, 5) * W, 174 + hash(i, 6) * 60, 12 + hash(i, 7) * 20, 2); }
    c.imageSmoothingEnabled = false;
    capped(c, 'prop-tree', 78, 74); capped(c, 'prop-tree', 462, 68); capped(c, 'prop-tree', 552, 84);
    if (im) { c.globalAlpha = 0.25; R(c, '#3a4a78', 214, 192, 214, 6); c.globalAlpha = 1; c.drawImage(im, 212, 20); }
    tint(c, '#8c98cc', 0.55);
    capped(c, 'prop-street-lamp', 178, 128); glow(c, 187, 138, 50, 40, '#ffc45a', 0.55);
    [[242, 126], [360, 126]].forEach(function (w, j) { var a = on * (j ? 1 : part(on, 0.4, 0.6)); if (a) { c.globalAlpha = a * 0.6; R(c, '#ffc45a', w[0] + 3, w[1] + 2, 34, 26); c.globalAlpha = 1; glow(c, w[0] + 20, w[1] + 16, 54, 40, '#ffb648', 0.6 * a); } });
    if (on < 0.2 && !still()) { person(c, HER, 3, 306, 206, { k: 1, walk: t }); person(c, HIM, 3, 330, 207, { k: 1, walk: t + 90 }); }
    else { glow(c, 319, 170, 40, 44, '#ffb648', 0.4 * on); }
    snow(c, t, 70, 230);
  }
  function keep(c, t) {
    var d = still() ? 0 : ease(part(t, 2600, 4200)); shelf(c, 58 - d * 146);
    var a = still() ? 1 : ease(part(t, 300, 1100)); c.globalAlpha = 1; if (a > 0) { photo(c, 280, 36 - (1 - a) * 26 - d * 146, 1); }
    glow(c, 320, 70 - d * 146, 120, 70, '#ffce80', 0.35);
  }
  function empty(c, t) { shelf(c, -372, 2, -640); var a = still() ? 0.8 : 0.35 + 0.35 * Math.sin(t / 600); glow(c, 456, 106, 90, 80, '#ffe2a0', 0.25 + a * 0.2); twinkle(c, 488, 74, a); twinkle(c, 422, 128, 0.8 - a); }
  // the two streets: January's, when every board was scribble, and today's
  function signs(c, t, now) {
    var cam = 336 + (still() ? 20 : part(t, 0, 9000) * 40), r = now ? (still() ? 1 : 0.02 + part(t, 500, 2600)) : 0;
    street(c, cam, -66, { read: r, order: [2, 3, 1, 0, 4, 5, 6] });
    if (now) { person(c, HER, 3, 306, 268, { k: 3, t: t }); snow(c, t, 70, 230); }
    else { person(c, 'her', 3, 306, 268, { k: 3, t: t }); c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.72; R(c, '#c79a62', 0, 0, W, H); c.restore(); glow(c, 320, 110, 420, 260, '#ffe0a8', 0.35); tint(c, '#f2d9b4', 0.7); }
  }
  function bus(c, t) {
    var im = world('prop-bus'), s = world('prop-bus-snow'), x = still() ? 150 : 150 + 560 * (1 - ease(part(t, 0, 3000))), out = still() ? 1 : part(t, 3600, 2200), b = !still() && t < 3000 ? Math.floor(t / 130) % 2 : 0;
    street(c, 640, -122, { night: 0.12 }); c.imageSmoothingEnabled = false;
    c.globalAlpha = 0.28; R(c, '#1c2448', x + 10, 206, 480, 8); c.globalAlpha = 1;
    [im, s].forEach(function (i) { if (i) { c.drawImage(i, Math.round(x), -46 + b, 510, 264); } });
    if (out > 0) { R(c, '#2c2030', x + 170, 68, 50, 112); glow(c, x + 195, 120, 40, 60, '#ffd98a', 0.5); person(c, 'mei-thin', 0, x + 195 - out * 20, 176 + out * 22, { walk: out < 1 && !still() ? t : null, t: t }); var k = world('prop-dec-suitcase'); if (k) { c.drawImage(k, Math.round(x + 195 - out * 20 + 22), Math.round(146 + out * 22), 40, 52); } }
    snow(c, t, 70, 230);
  }
  function newcomer(c, t) {
    street(c, 330, -66, { read: 0 });
    person(c, 'mei-thin', 3, 300, 268, { k: 3, t: t }); var k = world('prop-dec-suitcase'); if (k) { c.imageSmoothingEnabled = false; c.drawImage(k, 352, 192, 60, 78); }
    var a = still() ? 1 : ease(part(t, 1200, 2600)); if (a > 0) { person(c, HER, 1, 560 + (1 - a) * 110, 262, { k: 3, walk: a < 1 && !still() ? t : null, t: t }); }
    snow(c, t, 70, 230);
  }
  // a new picture comes up out of the last one's dark, softly
  var LAST = { line: null, t: 0 };
  function since(t, line) { if (LAST.line !== line || t < LAST.t) { LAST.line = line; LAST.t = t; } return still() ? 1e6 : t - LAST.t; }
  function opening(c, ms, step, line) {
    line = String(line || ''); var t = since(ms, line), go = [[/train stops/, train], [/Eight months/, walkers], [/Fong looks/, fong], [/too thin/, function (k, a) { fong(k, a, true); }], [/old house/, house], [/photo back/, keep], [/still empty/, empty], [/couldn't read/, signs],
      [/can read all/, function (k, a) { signs(k, a, true); }], [/first bus/, bus], [/doesn't move/, newcomer]].filter(function (p) { return p[0].test(line); })[0], f = go ? go[1] : walkers;
    f(c, still() ? 6000 : t); c.globalAlpha = 1;
    if (!still() && t < 600 && !/too thin/.test(line)) { c.globalAlpha = 1 - t / 600; R(c, '#10142c', 0, 0, W, H); c.globalAlpha = 1; }
  }
  opening.big = true;
  // story.js asks this list before its own SCENES, so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['12'] = opening;
})();

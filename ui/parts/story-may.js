/* The pictures of May's story screens (plans/05-may/story.md, "Story screens"), 640 x 360, put together by code from May's own
   finished art (game/assets/may/, the big people figure-bj-*.png and their walking sheets char-song-*.png).
     '5'        the opening, by sentence: the night boat · the last light of Chang'an · waking on the water · the red bridge in the
                mist · the city at night · Old Qiao · the wharf · Madam Sun and the hair pin · pay day on the bridge · "Anything."
     '5-end'    the ending: three presents · a small lie · the wall · tasting the city · four things she likes · and him · the
                window · the ring · walking on · the long picture · two people in it · away · one light · the ring in the water
     '5-frame'  the photo of her and her dad, here on the chest in the room over the restaurant
   Each is fn(c, t, k, sentence): the sentence being read picks the picture.
   What matters stays between y 36 and y 194 and x 80 and 560: a phone crops the top, a tablet the sides, and the words cover the
   rest. Plain script, loaded only with May's files (levels/later.js). ?test=1 or reduced motion holds a still. */
(function () {
  'use strict';
  var W = 640, H = 360, K = '#2a1a12';
  var S = window.STORY_SCENES = window.STORY_SCENES || {};
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function bands(c, list) { var y = 0; list.forEach(function (b) { R(c, b[0], 0, y, W, b[1]); y += b[1]; }); }
  function disc(c, cx, cy, r, col) { for (var dy = -r; dy <= r; dy++) { var dx = Math.round(Math.sqrt(r * r - dy * dy)); R(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  function oval(c, cx, cy, rx, ry, col) { for (var dy = -ry; dy <= ry; dy++) { var dx = Math.round(rx * Math.sqrt(1 - dy * dy / (ry * ry + .01))); R(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  function rnd(i, s) { var v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
  function wave(t, ms, a) { return still() ? 0 : Math.round(Math.sin(t / ms) * a); }
  // light: a soft round glow that only adds light; wash: one colour laid over everything (multiply keeps the drawing)
  function light(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a == null ? 1 : a; var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function wash(c, col, how, a) { c.save(); c.globalCompositeOperation = how || 'multiply'; c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
  function fall(c, y0, y1, col0, col1) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, col0); g.addColorStop(1, col1); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); }

  /* ---------- the pictures ---------- */
  var IM = {}, SHORT = false;   // SHORT: a picture was not here yet, so what was drawn is not kept
  function im(id) { if (!IM[id]) { try { IM[id] = new Image(); IM[id].src = 'assets/' + id + '.png'; } catch (e) { SHORT = true; return null; } } var q = IM[id]; if (q && q.complete && q.naturalWidth) { return q; } SHORT = true; return null; }
  function smooth(c, on) { c.imageSmoothingEnabled = !!on; if (on) { c.imageSmoothingQuality = 'high'; } }
  // a picture of the city with its foot at (x, foot), x its middle
  function pic(c, id, x, foot, s, o) {
    var q = im('may/' + id), w, h; if (!q) { return; } s = s || 1; o = o || {}; w = q.naturalWidth * s; h = q.naturalHeight * s;
    c.save(); smooth(c, s !== Math.round(s)); if (o.a != null) { c.globalAlpha = o.a; } if (o.flip) { c.translate(Math.round(x), 0); c.scale(-1, 1); c.translate(-Math.round(x), 0); }
    c.drawImage(q, Math.round(x - w / 2), Math.round(foot - h), Math.round(w), Math.round(h)); c.restore();
  }
  // one of the big people, 400 high at s = 1; the middle of each head is not the middle of the picture (tools/draft/bianjing/figures.py)
  var MID = { sun: 77, qiao: 117, guo: 84, her: 82, him: 89, 'her-green': 83, 'her-blue': 83, 'him-hat': 115, zhang: 85 };
  function big(c, id, x, foot, s, o) {
    var q = im('characters/figure-bj-' + id), m = MID[id] || 80, n; if (!q) { return; } o = o || {}; n = o.rows || q.naturalHeight;
    c.save(); smooth(c, true); if (o.a != null) { c.globalAlpha = o.a; } c.translate(Math.round(x), Math.round(foot - 400 * s)); if (o.flip) { c.scale(-1, 1); }
    c.drawImage(q, 0, 0, q.naturalWidth, n, -m * s, 0, q.naturalWidth * s, n * s); c.restore();
  }
  // a walking person, 48 x 64 a frame, rows down, left, right, up; feet at (x, y)
  var ROW = { down: 0, left: 1, right: 2, up: 3 };
  function who(c, id, dir, x, y, o) {
    o = o || {}; var q = im('characters/char-song-' + id + '-walk'), s = o.s || 1, n = o.rows || 64; if (!q) { return; }
    if (o.shadow !== false && n === 64) { oval(c, x, y - 1, 13 * s, 4 * s, 'rgba(42,26,18,.32)'); }
    c.save(); smooth(c, false); if (o.a != null) { c.globalAlpha = o.a; } c.drawImage(q, (o.f || 0) * 48, ROW[dir] * 64, 48, n, Math.round(x - 24 * s), Math.round(y - 63 * s), 48 * s, n * s); c.restore();
  }
  // her face, one of twelve: 0 a small smile, 1 eyes shut, 2 "oh!", 4 very happy, 5 sour, 6 tongue out
  function face(c, n, x, y, s, a) { var q = im('may/item-tongue-her'); if (!q) { return; } c.save(); smooth(c, s !== 1); if (a != null) { c.globalAlpha = a; } c.drawImage(q, (n % 4) * 256, (n / 4 | 0) * 256, 256, 250, Math.round(x - 136 * s), Math.round(y), 256 * s, 250 * s); c.restore(); }
  // the still part of a picture, made once
  var KEPT = {};
  function kept(c, key, fn) {
    var cv = KEPT[key]; if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; SHORT = false; try { fn(cv.getContext('2d')); } catch (e) { if (window.console) { console.warn('story-may', key, e); } } if (!SHORT) { KEPT[key] = cv; } }
    c.drawImage(cv, 0, 0);
  }

  /* ---------- skies, water, the city far away ---------- */
  function stars(c, t, n, h) { for (var i = 0; i < n; i++) { if (still() || (Math.floor(t / 800) + i) % 7) { R(c, i % 4 ? '#cfd6f0' : '#ffffff', rnd(i, 1) * W, rnd(i, 2) * (h || 120), i % 6 ? 1 : 2, i % 6 ? 1 : 2); } } }
  function moon(c, x, y, r) { light(c, x, y, r * 6, 'rgba(120,140,190,.5)'); disc(c, x, y, r, '#f6eecb'); disc(c, x + Math.round(r * .3), y - 2, Math.max(1, r >> 2), '#e2d6a6'); disc(c, x - Math.round(r * .35), y + Math.round(r * .35), Math.max(1, r >> 3), '#e2d6a6'); }
  var WET = { mist: ['#9fb4ba', '#b0c2c4', '#d2dcd8', '#8aa2ac'], day: ['#5b8f8a', '#6ba29a', '#a6d0c4', '#44736f'], dusk: ['#5a4a72', '#6d5880', '#e8a678', '#463a5e'], night: ['#16243c', '#1f3250', '#3d5c80', '#0e182a'] };
  function water(c, y, t, kind) {
    var a = WET[kind] || WET.day, i; R(c, a[0], 0, y, W, H - y); R(c, a[3], 0, y, W, 2);
    for (i = 0; i < 110; i++) { var yy = y + 4 + Math.pow(rnd(i, 11), 1.3) * (H - y - 6), dx = still() ? 0 : Math.round(t / 220 + i * 7) % 32, w = 5 + (yy - y) / (H - y) * 26 * rnd(i, 13); R(c, i % 4 ? a[1] : a[2], (rnd(i, 12) * W + dx) % W, yy, w, 1); }
  }
  // a broken column of light on the water under a lamp
  function gleam(c, x, y, h, col, t, w) { for (var i = 0; i < h; i += 3) { var ww = (w || 8) * (1 - i / h * .5), dx = Math.round(Math.sin(i * 1.7 + (still() ? 0 : t / 420)) * (1 + i / 14)); R(c, col, x - ww / 2 + dx, y + i, ww, 1); } }
  // rows of roofs: every building of May, small, in one colour of air; lit: its windows
  var TOWN = ['bld-bj-rice1', 'bld-teahouse', 'bld-bj-house1', 'bld-bj-tea', 'bld-bj-rice2', 'bld-bj-wine', 'bld-bj-house2', 'bld-bj-books', 'bld-incense', 'bld-bj-lamb', 'bld-robes', 'bld-bj-hats'];
  function town(c, foot, s, air, a, seed, lit) {
    var x = -20 - seed * 13, i = seed;
    while (x < W + 30) {
      var id = TOWN[i % TOWN.length], q = im('may/' + id); if (!q) { return; }
      var w = Math.round(q.naturalWidth * s), h = Math.round(q.naturalHeight * s), cv = document.createElement('canvas'), k; cv.width = w; cv.height = h; k = cv.getContext('2d'); smooth(k, true); k.drawImage(q, 0, 0, w, h);
      k.globalCompositeOperation = 'source-atop'; k.globalAlpha = a; k.fillStyle = air; k.fillRect(0, 0, w, h);
      var up = Math.round(rnd(i, 71) * 14 * s); c.drawImage(cv, x, foot - h - up); if (up) { R(c, air, x + 4, foot - up, w - 8, up); }
      if (lit) { for (var j = 0; j < 4; j++) { var lx = x + w * (.18 + .22 * j), ly = foot - up - h * (.2 + .22 * rnd(i * 4 + j, 72)); R(c, j % 2 ? '#ffcf6a' : '#ffe6a4', lx, ly, Math.max(2, 5 * s), Math.max(2, 7 * s)); light(c, lx + 2, ly + 3, 26 * s, 'rgba(255,170,70,.55)'); } }
      x += w - Math.round(6 * s); i++;
    }
  }
  // the bridge from the river: its front, one great red bow, 591 wide at s = 1; top: its highest rail
  function bow(c, x, top, s, o) {
    var q = im('may/bridge-front'), w, h; if (!q) { return; } o = o || {}; s = s || 1; w = Math.round(591 * s); h = Math.round(200 * s); c.save(); smooth(c, s !== 1);
    if (o.mirror) { c.globalAlpha = o.mirror; c.translate(0, top + h * 2 - Math.round(26 * s)); c.scale(1, -1); c.drawImage(q, Math.round(x - w / 2), 0, w, h); }
    else { if (o.a != null) { c.globalAlpha = o.a; } c.drawImage(q, Math.round(x - w / 2), top, w, h); }
    c.restore();
  }
  // how high the deck is at dx from the middle, at s = 1 (rail top is about 40 higher)
  function deck(dx) { return 40 + 118 * Math.pow(Math.min(1, Math.abs(dx) / 270), 1.9); }
  function crowd(c, x, top, s, list, t) { list.forEach(function (p, i) { var hop = p[3] && !still() ? Math.floor(t / 160 + i) % 2 * 2 : 0; c.save(); smooth(c, s !== 1); var q = im('characters/char-song-' + p[1] + '-walk'); if (q) { c.drawImage(q, 0, ROW[p[2] || 'down'] * 64, 48, 44, Math.round(x + p[0] * s - 24 * s), Math.round(top + (deck(p[0]) - 50) * s - hop), Math.round(48 * s), Math.round(44 * s)); } c.restore(); }); }
  function lamps(c, x, top, s, a) { [-270, 270].forEach(function (d) { [-12, 12].forEach(function (e) { light(c, x + (d + e) * s, top + 86 * s, 34 * s, 'rgba(255,170,80,.9)', a); }); }); }
  // Old Qiao's boat, bow to the right; the two of them in the bow and the old man at the stern
  function boat(c, x, y, t, o) {
    o = o || {}; if (o.night && !o.inner) { var cv = boat.cv || (boat.cv = document.createElement('canvas')), z; cv.width = W; cv.height = H; z = cv.getContext('2d'); boat(z, x, y, t, Object.assign({}, o, { inner: 1, lamp: 0 })); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(26,28,84,.42)'; z.fillRect(0, 0, W, H); c.drawImage(cv, 0, 0); return boat(c, x, y, t, Object.assign({}, o, { inner: 1, only: 1 })); } var b = wave(t, 720, 1.5), s = o.s || 1; y += b;
    if (!o.only) {
    if (o.qiao !== false) { who(c, 'qiao', o.look || 'right', x - 84 * s, y - 24 * s, { s: s, shadow: false, rows: 50 }); }
    pic(c, o.mast ? 'prop-bj-boat' : 'prop-bj-boat-mastdown', x, y, s);
    if (o.her) { who(c, o.herId || 'her', o.her, x + 62 * s, y - 20 * s, { s: s, shadow: false, rows: 45 }); }
    if (o.him) { who(c, o.himId || 'him', o.him, x + 88 * s, y - 22 * s, { s: s, shadow: false, rows: 44 }); }
    }
    if (o.lamp) { var lx = x + 106 * s, ly = y - 74 * s; R(c, K, lx - 1, ly + 6 * s, 2, 34 * s); light(c, lx, ly, 46 * s, 'rgba(255,150,64,.8)'); R(c, K, lx - 4 * s, ly - 6 * s, 8 * s, 12 * s); R(c, '#ffd88a', lx - 3 * s, ly - 5 * s, 6 * s, 10 * s); R(c, '#e0602e', lx - 4 * s, ly - 7 * s, 8 * s, 2 * s); }
  }
  function ripples(c, x, y, t, col) { for (var i = 0; i < 5; i++) { var g = (still() ? i * 9 : (t / 60 + i * 11) % 55); R(c, col, x - 110 - g, y - 2 + i * 2, 24 - g / 3, 1); R(c, col, x + 100 + g * .4, y + i * 2, 16, 1); } }

  /* ================= the opening ================= */
  function nightBoat(c, t, k) {
    kept(c, k ? 'far*' : 'far', function (q) {
      fall(q, 0, 130, '#0c1230', '#2a3560'); R(q, '#2a3560', 0, 130, W, 230); moon(q, 474, 70, 13);
      // the hills, and Chang'an behind: a wall of dark, and one light
      for (var x = 0; x < W; x++) { var h = 12 + 9 * Math.sin(x / 61) + 7 * Math.sin(x / 23 + 2); R(q, '#182246', x, 130 - h, 1, h + 2); }
      if (k) { [[96, 30, 8], [112, 58, 12], [160, 36, 9], [188, 22, 22]].forEach(function (b) { R(q, '#101838', b[0], 130 - b[2], b[1], b[2] + 1); R(q, '#101838', b[0] - 3, 127 - b[2], b[1] + 6, 3); }); R(q, '#101838', 78, 122, 170, 9); }
    });
    stars(c, t, 70, 104);
    water(c, 130, t, 'night'); gleam(c, 474, 134, 60, 'rgba(240,232,196,.55)', t, 26);
    if (k) { var f = still() ? 1 : .8 + .2 * Math.sin(t / 330); light(c, 141, 119, 46, 'rgba(255,160,70,.9)', f); R(c, '#ffe9a8', 140, 117, 3, 4); gleam(c, 141, 133, 40, 'rgba(255,190,100,.7)', t, 5); }
    var go = still() ? 0 : Math.min(60, t / 90); boat(c, 318 + go + (k ? 60 : 0), 196, t, { her: k ? 'left' : 'down', him: k ? 'left' : 'down', mast: 1, lamp: 1, night: 1 }); ripples(c, 318 + go + (k ? 60 : 0), 192, t, '#3d5c80');
    gleam(c, 424 + go + (k ? 60 : 0), 198, 34, 'rgba(255,180,90,.6)', t, 12);
  }
  // dawn on the water: she wakes in the bow, and there is nothing yet but white
  function wake(c, t) {
    kept(c, 'wake', function (q) { fall(q, 0, 150, '#e9d8cc', '#f6e7cf'); R(q, '#f6e7cf', 0, 150, W, 210); light(q, 474, 84, 220, 'rgba(255,214,150,.5)'); disc(q, 474, 84, 24, '#fff6dc'); });
    c.save(); c.globalAlpha = .8; water(c, 160, t, 'mist'); c.restore(); gleam(c, 474, 164, 60, 'rgba(255,246,220,.8)', t, 40);
    var y = wave(t, 900, 2);
    // the straw roof of the boat behind her, very close
    mist(c, t, .6, 70); pic(c, 'prop-bj-boat-mastdown', 156, 330 + y, 3); big(c, 'him', 410, 318 + y, .69, { rows: 300 }); face(c, still() || t > 1500 ? 2 : 1, 284, 28 + y, .76);
    var q = im('may/prop-bj-boat-mastdown'); if (q) { smooth(c, false); c.drawImage(q, 0, 66, 223, 35, 156 - 334, 330 + y - 105, 669, 105); }   // the side of the boat again, in front of them
    mist(c, t + 3000, .5, 176);
  }
  // long flat clouds that slide past each other
  function mist(c, t, a, y0) { var i, d = still() ? 0 : t / 55; c.save(); for (i = 0; i < 9; i++) { var y = (y0 || 60) + i * 17 + rnd(i, 81) * 14, w = 300 + rnd(i, 82) * 280, x = ((rnd(i, 83) * 900 + d * (i % 2 ? 1 : -.7)) % 1100 + 1100) % 1100 - 330, g = c.createLinearGradient(x, 0, x + w, 0); c.globalAlpha = a; g.addColorStop(0, 'rgba(246,238,224,0)'); g.addColorStop(.5, 'rgba(246,238,224,.75)'); g.addColorStop(1, 'rgba(246,238,224,0)'); c.fillStyle = g; c.fillRect(x, y, w, 12 + rnd(i, 84) * 16); } c.restore(); }
  function rainbow(c, t) {
    kept(c, 'rainbow', function (q) { fall(q, 0, 190, '#c9c4d6', '#fbe3c0'); R(q, '#fbe3c0', 0, 190, W, 170); light(q, 320, 128, 230, 'rgba(255,206,130,.55)'); disc(q, 320, 132, 26, '#fff4d6'); town(q, 190, .42, '#d9bfb4', .72, 3); });
    water(c, 190, t, 'mist'); gleam(c, 320, 194, 70, 'rgba(255,240,205,.8)', t, 46);
    var s = .92, top = 40, open = still() ? 1 : Math.max(0, Math.min(1, (t - 500) / 3800));
    bow(c, 320, top, s, { mirror: .22 });
    crowd(c, 320, top, s, [[-150, 'm2', 'down', 1], [-112, 'w1', 'down'], [-70, 'm1', 'down', 1], [-34, 'kid', 'down', 1], [4, 'w2', 'down'], [40, 'm4', 'down', 1], [78, 'm3', 'down'], [120, 'w3', 'down', 1], [160, 'monk', 'down']], t); bow(c, 320, top, s);
    boat(c, 196 + (still() ? 60 : Math.min(120, t / 45)), 222, t, { her: 'up', him: 'up', s: .92 });
    // the mist: first the bridge is only a shape in it, and then it is red
    c.save(); c.globalAlpha = .84 * (1 - open) + .1; c.fillStyle = '#efdccb'; c.fillRect(0, 0, W, H); c.restore(); mist(c, t, .9 - open * .35, 150); if (open < 1) { mist(c, t + 5000, 1 - open, 40); }
  }
  function million(c, t) {
    kept(c, 'million', function (q) {
      fall(q, 0, 120, '#141438', '#4a2f5e'); R(q, '#4a2f5e', 0, 120, W, 240); light(q, 330, 128, 330, 'rgba(255,130,70,.34)');
      town(q, 112, .26, '#3a2a56', .72, 0, 1); town(q, 134, .36, '#33244c', .6, 4, 1); town(q, 168, .5, '#2c2044', .44, 8, 1);
      pic(q, 'bld-suns', 320, 214, .5); light(q, 320, 84, 70, 'rgba(255,140,80,.4)'); [[-54, 118], [54, 118], [-28, 166], [28, 166]].forEach(function (d) { light(q, 320 + d[0], d[1], 24, 'rgba(255,170,80,.7)'); });
      town(q, 268, .62, '#241a3a', .34, 2, 1);
    });
    stars(c, t, 34, 60);
    for (var i = 0; i < 26; i++) { var x = rnd(i, 91) * W, y = 116 + rnd(i, 92) * 78, on = still() ? .7 : .45 + .45 * Math.sin(t / 400 + i * 2); light(c, x, y, 13, 'rgba(255,176,86,.9)', on); R(c, '#ffe9ae', x - 1, y - 1, 2, 3); }
    // sky lanterns going up over the roofs
    for (i = 0; i < 7; i++) { var z = still() ? i * 14 : (t / 70 + i * 23) % 110, lx = 110 + i * 68 + Math.sin(i + z / 18) * 8; light(c, lx, 128 - z, 18, 'rgba(255,150,70,.9)', 1 - z / 120); R(c, '#ffd58a', lx - 2, 125 - z, 5, 6); R(c, '#f29a4a', lx - 2, 130 - z, 5, 1); }
  }
  function qiaoSays(c, t) {
    kept(c, 'street', function (q) {
      fall(q, 0, 120, '#a9c7d2', '#f4e2bd'); R(q, '#e2c593', 0, 120, W, 240); town(q, 126, .4, '#d5c0ae', .5, 5); pic(q, 'bld-suns', 452, 196, .62); pic(q, 'bld-bj-rice2', 306, 172, .56); pic(q, 'bld-bj-lanterns', 598, 188, .8);
      R(q, '#d3b27e', 0, 172, W, 188); for (var i = 0; i < 160; i++) { R(q, i % 2 ? '#c6a470' : '#e0c290', rnd(i, 3) * W, 174 + rnd(i, 4) * 180, 4 + rnd(i, 5) * 8, 1); }
    });
    var go = still() ? 0 : t / 40; who(c, 'm2', 'left', 590 - go % 260, 204); pic(c, 'prop-bj-camel', 560 - (go * .8) % 330, 212, 1); who(c, 'w2', 'right', 330 + (go * .6) % 220, 208); who(c, 'kid', 'right', 372 + (go * .6) % 220, 212);
    big(c, 'qiao', 184, 306, .66);
  }
  function richest(c, t) {
    kept(c, 'rich', function (q) {
      fall(q, 0, 120, '#8fbcd0', '#f6e6c2'); R(q, '#e2c593', 0, 120, W, 240); town(q, 104, .3, '#c9c6c0', .62, 5); town(q, 132, .42, '#d8c4ac', .34, 1); pic(q, 'bld-bj-rice2', 150, 184, .66); pic(q, 'bld-teahouse', 494, 184, .72); pic(q, 'bld-bj-wine', 40, 188, .74); pic(q, 'bld-bj-lanterns', 606, 188, .78); pic(q, 'bld-suns', 320, 192, .46);
      R(q, '#d3b27e', 0, 184, W, 176); R(q, '#b8935c', 0, 184, W, 1); for (var i = 0; i < 160; i++) { R(q, i % 2 ? '#c6a470' : '#e0c290', rnd(i, 3) * W, 186 + rnd(i, 4) * 170, 4 + rnd(i, 5) * 8, 1); }
    });
    var P = ['m1', 'w1', 'm2', 'w2', 'kid', 'm3', 'w3', 'monk', 'm4', 'kid2', 'guard'], go = still() ? 0 : t / 48;
    for (var i = 0; i < 26; i++) { var left = i % 2, x = ((rnd(i, 95) * 700 + (left ? -go : go) * (.6 + rnd(i, 96) * .6)) % 700 + 700) % 700 - 30; if (i === 13) { pic(c, 'prop-bj-camel', 640 - (go * .7 + 250) % 720, 200, .8); pic(c, 'prop-bj-camel', 700 - (go * .7 + 250) % 720, 201, .8); pic(c, 'prop-bj-sedan', (go * .8 + 420) % 740 - 40, 204, .72); } var q = im('characters/char-song-' + P[i % 11] + '-walk'); if (q) { smooth(c, true); c.drawImage(q, (still() ? i % 4 : Math.floor(t / 180 + i) % 4) * 48, ROW[left ? 'left' : 'right'] * 64, 48, 64, x - 18, 146 + i * .5, 36, 48); } }
  }
  function wharf(c, t, k) {
    kept(c, 'wharf', function (q) { fall(q, 0, 128, '#9cc3d4', '#f2e6c4'); R(q, '#f2e6c4', 0, 128, W, 232); town(q, 134, .36, '#cdbfb2', .58, 7); });
    water(c, 134, t, 'day'); boat(c, 430, 184, t, { mast: 1, qiao: false });
    kept(c, 'quay', function (q) { R(q, '#8a6a48', 0, 178, W, 182); for (var x = 0; x < W; x += 22) { R(q, '#a07c54', x, 180, 20, 180); R(q, '#b88f62', x, 180, 20, 2); R(q, '#6e5236', x + 20, 178, 2, 182); } R(q, K, 0, 177, W, 2); pic(q, 'bld-wharf', 148, 186, 1); pic(q, 'prop-bj-fareboard', 268, 192, 1); });
    if (k) { // "They had nine.": two people, one flat purse, nine coins in a row, and a moth
      wash(c, 'rgba(60,44,70,.35)', 'source-over'); big(c, 'her', 250, 300, .62); big(c, 'him', 382, 302, .62);
      var y = 96 + wave(t, 600, 1); for (var n = 0; n < 40; n++) { var pw = n < 30 ? Math.round(5 + 15 * Math.sin(Math.min(1, (n + 3) / 24) * Math.PI / 2)) : Math.round(20 - (n - 30) * .9); R(c, K, 316 - pw - 1, y + n, pw * 2 + 3, 1); R(c, '#b0763e', 316 - pw, y + n, pw * 2 + 1, 1); R(c, '#d8a468', 316 - pw + 2, y + n, 5, 1); R(c, '#8a5830', 316 + pw - 5, y + n, 5, 1); }
      R(c, '#c23a2e', 302, y + 31, 29, 3); R(c, '#c23a2e', 330, y + 33, 2, 14); R(c, '#c23a2e', 300, y + 33, 2, 10); oval(c, 316, y + 40, 12, 3, K); oval(c, 316, y + 40, 10, 2, '#4a2c1a'); R(c, '#e8c890', 312, y + 14, 9, 1); R(c, '#e8c890', 312, y + 14, 1, 9);
      for (n = 0; n < 9; n++) { var nx = 264 + n * 13, ny = 158; oval(c, nx, ny + 1, 6, 6, K); oval(c, nx, ny, 6, 6, K); oval(c, nx, ny, 5, 5, '#c89a4a'); oval(c, nx - 1, ny - 1, 4, 4, '#e0b860'); R(c, K, nx - 1, ny - 1, 3, 3); }
      var f = still() ? 0 : Math.floor(t / 130) % 2, mx = 318 + (still() ? 8 : Math.round(Math.sin(t / 420) * 14)), my = 156 + (still() ? 0 : Math.round(Math.cos(t / 310) * 5)); R(c, '#f4ecd8', mx - 6, my - (f ? 4 : 1), 5, f ? 6 : 3); R(c, '#f4ecd8', mx + 2, my - (f ? 4 : 1), 5, f ? 6 : 3); R(c, K, mx - 1, my - 2, 3, 6);
    } else {
      who(c, 'qiao', 'left', 372, 208); who(c, 'her', 'right', 310, 210); who(c, 'him', 'right', 338, 214);
      // six strings of a hundred coins, over the boat
      for (var i = 0; i < 6; i++) { var sx = 346 + i * 26, sy = 44 + (i % 2) * 3 + wave(t + i * 300, 500, 1.5); R(c, '#a83a2c', sx + 4, sy, 2, 46); for (var j = 0; j < 9; j++) { oval(c, sx + 5, sy + 5 + j * 4, 7, 2, K); oval(c, sx + 5, sy + 4 + j * 4, 6, 2, j % 2 ? '#c89a4a' : '#e0b860'); } }
    }
  }
  // Madam Sun on a stool, the pin in her hand; Chloe with the blue cloth; Daniel with two buckets
  function pinned(c, t) {
    kept(c, 'dining', function (q) { var p = im('may/scene-dining'); if (p) { smooth(q, true); q.drawImage(p, 0, 0, 640, 400, 0, 12, 640, 400); } light(q, 320, 110, 230, 'rgba(255,220,150,.28)'); });
    var s = .43, foot = 212, up = wave(t, 420, 2);
    // the stool
    R(c, K, 172, 190, 64, 7); R(c, '#a8703e', 174, 191, 60, 4); R(c, K, 178, 196, 7, 60); R(c, '#7c4e2a', 179, 196, 5, 60); R(c, K, 222, 196, 7, 60); R(c, '#7c4e2a', 223, 196, 5, 60);
    big(c, 'sun', 206, foot - 20, s); big(c, 'her', 268, foot, s);
    // her arm goes up to the bun: the same sleeve and hand, turned at the shoulder
    arm(c, 'sun', 206, foot - 20, s, 124, 196, 150 + up, [[-8, -8], [12, -4], [24, 60], [30, 104], [30, 128], [8, 130], [2, 100], [-4, 50]], 154);
    // the pin, with one red bead
    R(c, K, 236, 50 + up, 26, 3); R(c, '#f0c860', 237, 51 + up, 24, 1); disc(c, 236, 51 + up, 3, K); disc(c, 236, 51 + up, 2, '#d8443a'); if (still() || Math.floor(t / 500) % 2) { R(c, '#fff4c0', 231, 43, 1, 5); R(c, '#fff4c0', 229, 45, 5, 1); }
    // Daniel, the pole on his shoulders
    var x = 432, sh = foot - (400 - 182) * s + wave(t, 600, 1.4); R(c, 'rgba(42,26,18,.3)', x - 98, 210, 196, 4);
    [-76, 76].forEach(function (d) { R(c, K, x + d - 1, sh + 4, 3, 40); R(c, K, x + d - 17, sh + 42, 35, 30); R(c, '#8a5a34', x + d - 15, sh + 44, 31, 26); R(c, '#a87246', x + d - 15, sh + 44, 6, 26); R(c, '#6a4226', x + d + 10, sh + 44, 6, 26); R(c, '#c8a060', x + d - 16, sh + 50, 33, 3); R(c, '#c8a060', x + d - 16, sh + 62, 33, 3); oval(c, x + d, sh + 43, 16, 3, K); oval(c, x + d, sh + 43, 14, 2, '#8fc4c8'); R(c, '#d8f0ee', x + d - 8, sh + 42, 7, 1); });
    R(c, K, x - 88, sh, 176, 7); R(c, '#d2a55e', x - 87, sh + 1, 174, 5); R(c, '#ecc986', x - 87, sh + 1, 174, 1); big(c, 'him', x, foot, s);
    R(c, K, x - 38, sh + 1, 24, 7); R(c, '#d2a55e', x - 38, sh + 2, 24, 5); R(c, K, x + 14, sh + 1, 24, 7); R(c, '#d2a55e', x + 14, sh + 2, 24, 5);
  }
  // the bridge in the evening: small people, big sky
  var EVE = [['#3a3468', 26], ['#5a427a', 22], ['#8a5684', 20], ['#c07280', 20], ['#e8987a', 20], ['#f6bd84', 18], ['#fad8a0', 234]];
  function evening(c, t, o) {
    o = o || {}; var night = o.night;
    kept(c, night ? 'eve*' : 'eve', function (q) { if (night) { fall(q, 0, 140, '#0f1434', '#3a2f5e'); R(q, '#3a2f5e', 0, 140, W, 220); moon(q, 150, 66, 12); } else { bands(q, EVE); light(q, 470, 150, 200, 'rgba(255,190,110,.6)'); disc(q, 470, 146, 22, '#ffeec0'); } town(q, 190, .4, night ? '#221c44' : '#8a5a74', night ? .62 : .5, 6, 1); });
    if (night) { stars(c, t, 60, 110); }
    water(c, 190, t, night ? 'night' : 'dusk'); if (!night) { gleam(c, 470, 194, 60, 'rgba(255,224,160,.8)', t, 34); }
    var s = .92, top = 72; bow(c, 320, top, s, { mirror: .2 }); (o.on || []).forEach(function (p) { crowd(c, 320, top, s, [p], t); });
    bow(c, 320, top, s); if (night) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .38; bowShade(c, top, s); c.restore(); } lamps(c, 320, top, s, night ? 1 : .7);
  }
  function bowShade(c, top) { c.fillStyle = '#5a5a96'; c.fillRect(0, top + 40, W, H - top - 40); }
  function rail(c, t, night) {   // on the bridge, close: the rail in front, the night market under it
    kept(c, night ? 'rail*' : 'rail', function (q) { if (night) { fall(q, 0, 130, '#141438', '#4a2f5e'); R(q, '#4a2f5e', 0, 130, W, 230); } else { bands(q, EVE); light(q, 480, 120, 220, 'rgba(255,200,120,.5)'); } town(q, 168, .5, night ? '#2c2044' : '#94627a', night ? .5 : .46, 1, 1); town(q, 206, .74, night ? '#241a3a' : '#7c506c', night ? .34 : .32, 9, 1); });
    if (night) { stars(c, t, 40, 70); }
    for (var i = 0; i < 12; i++) { light(c, 40 + i * 52, 150 + (i % 3) * 12, 20, 'rgba(255,170,80,.8)', still() ? .7 : .5 + .3 * Math.sin(t / 500 + i)); }
  }
  function railFront(c, y) { R(c, K, 0, y - 2, W, 12); R(c, '#c23a2e', 0, y, W, 8); R(c, '#e8685a', 0, y, W, 2); for (var x = 16; x < W; x += 56) { R(c, K, x - 2, y - 16, 14, 140); R(c, '#b03228', x, y - 14, 10, 138); R(c, '#e0584a', x, y - 14, 3, 138); disc(c, x + 5, y - 19, 7, K); disc(c, x + 5, y - 19, 5, '#e8b84a'); R(c, '#fff0b4', x + 3, y - 22, 3, 2); for (var j = 1; j < 4; j++) { R(c, K, x + 12 + j * 11, y + 10, 5, 60); R(c, '#a02c24', x + 13 + j * 11, y + 10, 3, 60); } } R(c, K, 0, y + 58, W, 9); R(c, '#a83228', 0, y + 60, W, 5); }
  function coins(c, x, y, t) { R(c, '#a83a2c', x, y - 6, 2, 44); for (var j = 0; j < 8; j++) { oval(c, x + 1, y + j * 4 + 1, 7, 2, K); oval(c, x + 1, y + j * 4, 6, 2, j % 2 ? '#c89a4a' : '#e8c068'); } if (still() || Math.floor(t / 420) % 3 === 0) { R(c, '#fff8d0', x + 8, y - 3, 1, 5); R(c, '#fff8d0', x + 6, y - 1, 5, 1); } }
  // an arm that goes up: the same sleeve and hand, cut from the big picture along poly and turned at the shoulder (sx, sy)
  function arm(c, id, x, foot, s, sx, sy, deg, poly, w) { var q = im('characters/figure-bj-' + id); if (!q) { return; } c.save(); smooth(c, true); c.translate(x + (sx - MID[id]) * s, foot - (400 - sy) * s); c.rotate(-deg * Math.PI / 180); c.beginPath(); poly.forEach(function (p, i) { if (i) { c.lineTo(p[0] * s, p[1] * s); } else { c.moveTo(p[0] * s, p[1] * s); } }); c.closePath(); c.clip(); c.drawImage(q, -sx * s, -sy * s, w * s, 400 * s); c.restore(); }
  function present(c, t, k) { rail(c, t); big(c, 'him', k ? 250 : 236, 306, .66); if (k) { big(c, 'her', 406, 304, .66, {}); } else { arm(c, 'him', 236, 306, .66, 138, 198, 138 + wave(t, 500, 2), [[-10, -10], [20, -4], [36, 60], [42, 92], [44, 118], [6, 120], [0, 92], [-6, 50]], 179); coins(c, 302, 124, t); } railFront(c, 204); }
  function lie(c, t) {
    rail(c, t, 1); light(c, 320, 116, 170, 'rgba(255,190,120,.3)'); face(c, still() || t > 1300 ? 0 : 1, 330, 36, .8); railFront(c, 224);
  }
  S['5'] = function (c, t, k, s) {
    k = k || 0; s = s || '';
    if (/ran all night/.test(s)) { return nightBoat(c, t, 0); }
    if (/Chang'an/.test(s)) { return nightBoat(c, t, 1); }
    if (/woke up/.test(s)) { return wake(c, t); }
    if (/rainbow/.test(s)) { return rainbow(c, t); }
    if (/million/.test(s)) { return million(c, t); }
    if (/Bianjing/.test(s)) { return qiaoSays(c, t); }
    if (/richest/.test(s)) { return richest(c, t); }
    if (/six hundred/.test(s)) { return wharf(c, t, 0); }
    if (/had nine/.test(s)) { return wharf(c, t, 1); }
    if (/Madam Sun/.test(s)) { return pinned(c, t); }
    if (/pay day/.test(s)) { return evening(c, t, { on: [[6, 'him', 'down']] }); }
    if (/buy you/.test(s)) { return present(c, t, 0); }
    if (/do you like/.test(s)) { return present(c, t, 1); }
    if (/smallest lie/.test(s)) { return lie(c, t); }
    if (/Anything/.test(s)) { return evening(c, t, { night: 1, on: [[-22, 'him', 'right'], [24, 'her', 'left']] }); }
    return rainbow(c, t);
  };

  /* ================= the ending ================= */
  function cloth(c, y) { R(c, K, 0, y - 2, W, 3); R(c, '#a8302a', 0, y, W, H - y); R(c, '#c8483c', 0, y, W, 5); for (var x = 10; x < W; x += 46) { R(c, '#8c2622', x, y + 6, 3, H); R(c, '#bc3c32', x + 20, y + 6, 8, H); } }
  function presents(c, t) {
    kept(c, 'presents', function (q) {
      fall(q, 0, 200, '#3a2436', '#6a3a3c'); light(q, 320, 110, 260, 'rgba(255,190,110,.42)'); cloth(q, 178);
      // the green robe on its stand
      var x = 320; R(q, K, x - 3, 150, 7, 40); R(q, '#8a5a34', x - 1, 150, 3, 40); R(q, K, x - 56, 52, 113, 7); R(q, '#a8703e', x - 55, 53, 111, 4);
      [-1, 1].forEach(function (e) { for (var i = 0; i < 52; i++) { var w = 30 + Math.round(i * .12), a = e < 0 ? x - 26 - w : x + 26; R(q, K, a - 1, 58 + i, w + 2, 1); R(q, i < 3 ? '#7fdcab' : i > 46 ? '#f4ecd2' : '#3fae78', a, 58 + i, w, 1); if (i > 5 && i < 46) { R(q, '#2f8f60', a + 8, 58 + i, 2, 1); R(q, '#2f8f60', a + 19, 58 + i, 2, 1); R(q, '#66cf98', a + 11, 58 + i, 2, 1); } } R(q, K, e < 0 ? x - 63 : x + 26, 110, 38, 1); });
      for (var i = 0; i < 118; i++) { var h = 28 + Math.round(Math.max(0, i - 44) * .16); R(q, K, x - h - 1, 58 + i, h * 2 + 3, 1); R(q, '#3fae78', x - h, 58 + i, h * 2 + 1, 1); R(q, '#66cf98', x - h + 3, 58 + i, 4, 1); R(q, '#2f8f60', x + h - 8, 58 + i, 6, 1); if (i > 52) { R(q, '#2f8f60', x - 14, 58 + i, 2, 1); R(q, '#2f8f60', x + 9, 58 + i, 2, 1); R(q, '#66cf98', x - 11, 58 + i, 1, 1); } if (i < 46) { R(q, '#2a7a52', x - 15 + Math.round(i * .5), 58 + i, 9, 1); R(q, '#f4ecd2', x - 13 + Math.round(i * .5), 58 + i, 5, 1); if (i < 24) { R(q, '#2a7a52', x + 7 - Math.round(i * .5), 58 + i, 9, 1); R(q, '#f4ecd2', x + 9 - Math.round(i * .5), 58 + i, 5, 1); R(q, '#fffaf0', x - 7 + Math.round(i * .5), 58 + i, Math.max(0, 15 - i), 1); } } } R(q, K, x - 42, 176, 85, 1);
      R(q, K, x - 30, 103, 61, 10); R(q, '#e0b850', x - 29, 104, 59, 8); R(q, '#f8dc88', x - 29, 104, 59, 2); R(q, K, x + 6, 110, 9, 30); R(q, '#e0b850', x + 7, 110, 7, 29); R(q, '#f8dc88', x + 7, 110, 2, 29);
    });
    pic(c, 'prop-bj-parrot-cage', 178 + wave(t, 700, 1), 190, 2); pic(c, 'item-dish-plum', 468, 190, 2);
    if (still() || t > 700) { [[140, 40], [300, 40], [452, 66]].forEach(function (p, i) { if (still() || t > 700 + i * 500) { R(c, '#fff2b8', p[0], p[1] - 4, 1, 9); R(c, '#fff2b8', p[0] - 4, p[1], 9, 1); } }); }
  }
  function smile3(c, t) { rail(c, t, 0); big(c, 'him', 236, 302, .66); big(c, 'her-green', 400, 304, .66); railFront(c, 208); }
  function wall(c, t) {
    kept(c, 'wall', function (q) {
      fall(q, 0, 200, '#1c1c34', '#2c2640'); R(q, '#2a2030', 0, 196, W, 164); for (var x = 0; x < W; x += 40) { R(q, '#201826', x, 196, 2, 164); } light(q, 204, 120, 150, 'rgba(255,170,90,.42)'); light(q, 436, 120, 150, 'rgba(110,140,210,.38)');
      big(q, 'him', 196, 306, .62, { flip: 1 }); big(q, 'her-green', 444, 306, .62);
      wash(q, '#8a86b8', 'multiply', .55);
      // the wall: dark stones, one on another, up out of the picture
      R(q, '#0c0a16', 292, 0, 56, H); for (var y = 0; y < H; y += 18) { [294, 321].forEach(function (a, i) { var w = 25, o = (y / 18) % 2 ? 0 : (i ? -6 : 6); R(q, i % 2 ? '#3a3448' : '#443c54', a + (o > 0 ? 0 : 0), y + 1, w, 16); R(q, '#58506c', a, y + 1, w, 2); R(q, '#282236', a, y + 14, w, 3); }); }
    });
    var f = still() ? 1 : .85 + .15 * Math.sin(t / 260); light(c, 204, 96, 90, 'rgba(255,170,90,.22)', f);
  }
  function tasting(c, t) {
    kept(c, 'market', function (q) { fall(q, 0, 120, '#1a1640', '#5a3050'); R(q, '#5a3050', 0, 120, W, 240); town(q, 160, .56, '#2c1e3e', .42, 3, 1); pic(q, 'bld-nightmkt', 130, 196, .9); pic(q, 'bld-bj-plums', 516, 196, .9); R(q, '#4a3040', 0, 190, W, 170); wash(q, '#b8a0c8', 'multiply', .35); });
    [120, 284, 448].forEach(function (x, i) { pic(c, 'prop-bj-lantern-string', x + 36, 122 + wave(t + i * 400, 900, 1.5), 1); for (var j = 0; j < 5; j++) { light(c, x - 24 + j * 26, 72, 30, 'rgba(255,160,70,.75)'); } });
    var D = ['lamb', 'fish', 'noodles', 'ginger', 'dumpling', 'tea'], F = [4, 6, 4, 2, 4, 1], n = still() ? 0 : Math.floor(t / 900) % D.length;
    light(c, 320, 110, 130, 'rgba(255,180,100,.3)'); face(c, F[n], 330, 38, .76); R(c, K, 0, 192, W, 4); R(c, '#9a6238', 0, 195, W, 165); R(c, '#c08650', 0, 195, W, 5);
    D.forEach(function (d, i) { var x = 92 + i * 80 + (i > 2 ? 56 : 0), y = 218 - (i === n ? 12 : 0); if (i === n) { light(c, x, y - 28, 50, 'rgba(255,200,110,.6)'); } pic(c, 'item-dish-' + d, x, y, 1); });
    // the notes of the song, coming from the left
    for (var i = 0; i < 4; i++) { var z = still() ? i * 22 : (t / 40 + i * 30) % 120, nx = 196 - i * 12 + z * .5, ny = 130 - z * .5 + Math.sin(z / 9) * 5; R(c, '#ffe6a0', nx, ny, 2, 12); R(c, '#ffe6a0', nx - 5, ny + 9, 6, 5); R(c, '#ffe6a0', nx, ny, 7, 3); }
  }
  function four(c, t) {
    kept(c, 'four', function (q) {
      R(q, '#2a1c2c', 0, 0, W, H); light(q, 320, 116, 340, 'rgba(255,190,120,.18)');
      [0, 1, 2, 3].forEach(function (i) {
        var x = 84 + i * 120, y = 46, w = 112, h = 142; R(q, '#f2e4c4', x - 3, y - 3, w + 6, h + 6); q.save(); q.beginPath(); q.rect(x, y, w, h); q.clip();
        if (i === 0) { R(q, '#7a3a2a', x, y, w, h); light(q, x + 56, y + 70, 80, 'rgba(255,190,90,.6)'); pic(q, 'item-dish-ginger', x + 56, y + 112, 2); }
        if (i === 1) { R(q, '#5a2434', x, y, w, h); light(q, x + 56, y + 50, 90, 'rgba(255,150,90,.55)'); pic(q, 'prop-bj-drum-stand', x + 52, y + 138, 2); }
        if (i === 2) { R(q, '#e4d2ac', x, y, w, h); light(q, x + 56, y + 40, 80, 'rgba(255,255,220,.4)'); big(q, 'her-blue', x + 58, y + 258, .62); }
        if (i === 3) { fall(q, y, y + 100, '#121838', '#463462'); R(q, '#1a2a46', x, y + 92, w, 60); moon(q, x + 84, y + 26, 8); bow(q, x + 56, y + 52, .3); light(q, x + 16, y + 78, 18, 'rgba(255,170,80,.9)'); light(q, x + 96, y + 78, 18, 'rgba(255,170,80,.9)'); gleam(q, x + 84, y + 98, 40, 'rgba(240,232,196,.6)', 0, 12); }
        q.restore();
      });
    });
    var n = still() ? 4 : Math.min(4, Math.floor(t / 520)); for (var i = n; i < 4; i++) { c.save(); c.globalAlpha = .82; R(c, '#2a1c2c', 80 + i * 120, 42, 120, 150); c.restore(); }
  }
  function him(c, t) { rail(c, t, 1); light(c, 320, 110, 190, 'rgba(255,190,110,.34)'); big(c, 'him-hat', 320, 330, .78); railFront(c, 218); }
  // Mr Guo's window at dusk, from the lane
  function shop(c, t) {
    kept(c, 'shop', function (q) { bands(q, EVE); town(q, 170, .6, '#7c506c', .4, 2, 1); R(q, '#8a6a5c', 0, 166, W, 194); for (var i = 0; i < 120; i++) { R(q, i % 2 ? '#7a5c50' : '#9a7a6a', rnd(i, 21) * W, 170 + rnd(i, 22) * 180, 6 + rnd(i, 23) * 10, 1); } wash(q, '#c8a0b8', 'multiply', .45); pic(q, 'bld-jeweller', 410, 212, 2); light(q, 410, 104, 120, 'rgba(255,180,90,.26)'); });
    who(c, 'her-blue', 'right', 236, 214, { s: 2 }); who(c, 'him-hat', 'right', 150, 216, { s: 2, f: still() ? 1 : Math.floor(t / 260) % 4 });
    var g = still() ? 1 : .6 + .4 * Math.sin(t / 380); jade(c, 416, 128, 5); light(c, 416, 128, 26, 'rgba(180,255,200,.7)', g);
  }
  // the ring: pale green jade on red cloth, and two faces in the glass
  function jade(c, x, y, r, a) {
    var i, ang; c.save(); if (a != null) { c.globalAlpha = a; }
    c.lineWidth = r * .46; c.strokeStyle = K; c.beginPath(); c.ellipse(x, y, r, r * .94, 0, 0, 7); c.stroke(); c.lineWidth = r * .38; c.strokeStyle = '#7fc09a'; c.beginPath(); c.ellipse(x, y, r, r * .94, 0, 0, 7); c.stroke();
    c.lineWidth = r * .2; c.strokeStyle = '#a9dcb8'; c.beginPath(); c.ellipse(x, y, r * 1.03, r * .97, 0, 0, 7); c.stroke(); c.lineWidth = r * .1; c.strokeStyle = '#dcf6e0'; c.beginPath(); c.ellipse(x, y, r * 1.06, r, 0, 3.5, 5.1); c.stroke(); c.strokeStyle = '#4f9670'; c.beginPath(); c.ellipse(x, y, r * .9, r * .84, 0, .3, 2.6); c.stroke();
    for (i = 0; i < 7; i++) { ang = i * 1.9; R(c, i % 2 ? '#cdeed4' : '#6cb088', x + Math.cos(ang) * r, y + Math.sin(ang) * r * .94, Math.max(1, r * .07), Math.max(1, r * .05)); }
    c.restore();
  }
  function ring(c, t) {
    kept(c, 'ring', function (q) {
      fall(q, 0, 150, '#2a1a28', '#4a2a30'); q.save(); q.globalAlpha = .34; big(q, 'her-blue', 208, 318, .74); big(q, 'him-hat', 436, 318, .74); q.restore(); wash(q, '#8a6a88', 'multiply', .5);
      // a square of red cloth on a dark shelf, folded
      R(q, '#3a2218', 0, 158, W, 202); R(q, '#5a3826', 0, 158, W, 4); q.fillStyle = K; q.beginPath(); q.moveTo(150, 214); q.lineTo(320, 154); q.lineTo(490, 214); q.lineTo(320, 296); q.fill(); q.fillStyle = '#b4302a'; q.beginPath(); q.moveTo(156, 214); q.lineTo(320, 157); q.lineTo(484, 214); q.lineTo(320, 292); q.fill(); q.fillStyle = '#cf4a3c'; q.beginPath(); q.moveTo(156, 214); q.lineTo(320, 157); q.lineTo(332, 161); q.lineTo(178, 221); q.fill(); q.fillStyle = '#962622'; q.beginPath(); q.moveTo(484, 214); q.lineTo(320, 292); q.lineTo(304, 281); q.lineTo(458, 207); q.fill();
      oval(q, 324, 188, 56, 10, 'rgba(60,10,12,.5)'); light(q, 320, 132, 120, 'rgba(190,255,210,.30)'); jade(q, 320, 130, 46); oval(q, 320, 189, 50, 9, '#8c221e'); oval(q, 320, 187, 50, 8, '#c43c30'); oval(q, 312, 185, 34, 3, '#dc5a4a');
    });
    var g = still() ? .5 : (t % 2600) / 2600; if (g < .6) { var x = 288 + g * 106; c.save(); c.globalAlpha = Math.sin(g / .6 * Math.PI); R(c, '#ffffff', x, 82, 2, 14); R(c, '#ffffff', x - 6, 88, 14, 2); c.restore(); }
    c.save(); c.globalAlpha = .1; c.fillStyle = '#dfe8ff'; for (var i = 0; i < 160; i++) { c.fillRect(130 + i, 30 + i, 26, 1); c.fillRect(178 + i, 30 + i, 8, 1); } c.restore();   // the glass
  }
  function onBridge(c, t) {
    rail(c, t, 0); R(c, '#a07850', 0, 188, W, 172); for (var x = 0; x < W; x += 30) { R(c, '#8a6440', x, 188, 2, 172); R(c, '#b48c60', x + 2, 188, 26, 2); } var f = still() ? 1 : Math.floor(t / 190) % 4, d = still() ? 0 : t / 34 % 420; if (!still() && d > 380) { d = 380; }
    c.save(); c.translate(0, 0); railBack(c, 150); c.restore(); who(c, 'her-blue', 'right', 220 + d * .5, 206, { s: 2, f: f }); who(c, 'him-hat', 'right', 146 + d * .5, 208, { s: 2, f: (f + 2) % 4 });
    if (still() || t > 500) { [[0, 0], [10, -7], [20, -2]].forEach(function (p, i) { R(c, '#fff4d0', 262 + d * .5 + p[0], 86 + p[1] + wave(t + i * 200, 200, 1), 6, 3); }); }
  }
  function railBack(c, y) { R(c, K, 0, y - 1, W, 7); R(c, '#c23a2e', 0, y, W, 5); R(c, '#e8685a', 0, y, W, 1); for (var x = 6; x < W; x += 44) { R(c, K, x - 1, y - 9, 9, 48); R(c, '#b03228', x, y - 8, 7, 46); disc(c, x + 3, y - 12, 4, K); disc(c, x + 3, y - 12, 3, '#e8b84a'); [14, 22, 30].forEach(function (j) { R(c, '#8c2822', x + j, y + 6, 3, 32); }); } }

  /* ---------- the long picture: the same bridge in ink on old silk ---------- */
  function silk(q) { R(q, '#e6d2a4', 0, 0, W, H); for (var i = 0; i < 900; i++) { R(q, i % 2 ? 'rgba(190,150,90,.16)' : 'rgba(255,246,214,.3)', rnd(i, 41) * W, rnd(i, 42) * H, 3 + rnd(i, 43) * 12, 1); } for (i = 0; i < W; i += 4) { R(q, 'rgba(150,110,60,.05)', i, 0, 1, H); } }
  // whatever fn draws, as brown ink and a little faded red
  function ink(q, fn, left) { var cv = document.createElement('canvas'), k; cv.width = W; cv.height = H; k = cv.getContext('2d'); fn(k); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 1 - (left || .25); k.fillStyle = '#7a5a3a'; k.globalCompositeOperation = 'color'; var m = document.createElement('canvas'), n; m.width = W; m.height = H; n = m.getContext('2d'); n.drawImage(cv, 0, 0); k.fillRect(0, 0, W, H); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(m, 0, 0); q.save(); q.globalCompositeOperation = 'multiply'; q.globalAlpha = .92; q.drawImage(cv, 0, 0); q.restore(); }
  function scroll(c, t, k) {
    kept(c, k ? 'scroll*' : 'scroll', function (q) {
      silk(q); if (!k) {
        ink(q, function (z) { town(z, 118, .34, '#c8ae80', .35, 2); town(z, 136, .42, '#c8ae80', .2, 6); bow(z, 320, 74, .7); crowd(z, 320, 74, .7, [[-190, 'm2'], [-150, 'w1'], [-116, 'm1'], [-80, 'kid2'], [66, 'monk'], [104, 'm3'], [146, 'w2'], [186, 'guard']], 0); bow(z, 320, 74, .7); pic(z, 'prop-bj-boat-mastdown', 330, 216, .62); pic(z, 'prop-bj-willow', 78, 206, .8); pic(z, 'prop-bj-willow2', 566, 206, .8); pic(z, 'prop-bj-camel', 132, 150, .5); });
        for (var i = 0; i < 26; i++) { R(q, 'rgba(110,80,50,.35)', 180 + rnd(i, 51) * 290, 190 + rnd(i, 52) * 30, 14 + rnd(i, 53) * 30, 1); }
      }
    });
    var a = still() ? 1 : Math.max(0, Math.min(1, (t - 700) / 1800));
    if (!k) { // two more people: his brush is still wet
      kept(c, 'two', function (q) { ink(q, function (z) { crowd(z, 320, 74, .7, [[-20, 'her-blue'], [18, 'him-hat']], 0); }, .55); }); // drawn once, then the ink dries
      c.save(); c.globalAlpha = 1 - a; c.restore();
      brush(c, 346 + wave(t, 260, 3) + (1 - a) * 6, 96 + wave(t, 190, 2));
      R(c, K, 0, 0, W, 34); R(c, '#8a5a34', 0, 0, W, 30); R(c, '#b07c4c', 0, 22, W, 4);
    } else {
      kept(c, 'pair', function (q) { ink(q, function (z) { who(z, 'her-blue', 'down', 262, 232, { s: 3, shadow: false }); who(z, 'him-hat', 'down', 378, 232, { s: 3, shadow: false }); [[21, 5], [27, 5]].forEach(function (g) { var x = 190 + g[0] * 3, y = 43 + 17 * 3; R(z, 'rgba(226,240,255,.45)', x, y, g[1] * 3, 12); R(z, K, x, y, g[1] * 3, 3); R(z, K, x, y + 10, g[1] * 3, 2); R(z, K, x, y, 2, 12); R(z, K, x + g[1] * 3 - 2, y, 2, 12); }); }, .5); });   // her glasses
      kept(c, 'rail3', function (q) { ink(q, function (z) { smooth(z, false); var p = im('may/bridge-front'); if (p) { z.drawImage(p, 180, 0, 230, 90, -40, 96, 720, 282); } }); }); cracks(c);
    }
  }
  function cracks(c) { for (var i = 0; i < 26; i++) { var x = rnd(i, 61) * W, y = rnd(i, 62) * H; for (var j = 0; j < 5; j++) { R(c, 'rgba(110,80,44,.28)', x + j * 3, y + Math.round(rnd(i * 5 + j, 63) * 3), 4, 1); } } fall(c, 0, 60, 'rgba(90,58,28,.35)', 'rgba(90,58,28,0)'); }
  function brush(c, x, y) { for (var i = 0; i < 120; i++) { var bx = x + i * .55, by = y - i; if (i < 5) { R(c, '#1c1410', bx - 1, by, 2 + i * .5, 1); } else if (i < 17) { R(c, '#3a2a20', bx - 3, by, 7, 1); R(c, '#6a5040', bx - 1, by, 2, 1); } else if (i < 21) { R(c, '#d8b060', bx - 3, by, 8, 1); } else { R(c, K, bx - 3, by, 8, 1); R(c, '#c89a58', bx - 2, by, 6, 1); R(c, '#ecc988', bx - 1, by, 2, 1); } } }

  /* ---------- away ---------- */
  function under(c, t) { evening(c, t, { on: [[-120, 'm2', 'down', 1], [-20, 'zhang', 'down'], [34, 'lily', 'down', 1], [74, 'sun', 'down', 1], [112, 'ben', 'down', 1]] }); boat(c, 250 + (still() ? 80 : Math.min(100, t / 50)), 232, t, { her: 'up', him: 'up', herId: 'her-blue', himId: 'him-hat', lamp: 1 }); }
  function wide(c, t, k) {
    kept(c, 'wide', function (q) { fall(q, 0, 126, '#20204c', '#c0708a'); fall(q, 104, 132, '#c0708a', '#f0a884'); R(q, '#f0a884', 0, 132, W, 228); for (var x = 0; x < W; x++) { var h = 8 + 7 * Math.sin(x / 71 + 1) + 4 * Math.sin(x / 19); R(q, '#5a3e68', x, 134 - h, 1, h); } });
    stars(c, t, 26, 60); water(c, 134, t, 'dusk'); boat(c, 306, 196, t, { mast: 1, her: 'right', him: 'left', herId: 'her-blue', himId: 'him-hat', lamp: 1, look: 'right' }); ripples(c, 306, 192, t, '#e8a678'); gleam(c, 396, 198, 40, 'rgba(255,190,110,.7)', t, 12);
    for (var i = 0; i < 5; i++) { var gx = 470 + i * 16 + (still() ? 0 : t / 90 % 60), gy = 66 + Math.abs(i - 2) * 6, f = still() ? i % 2 : Math.floor(t / 240 + i) % 2; R(c, '#2a2040', gx, gy + f, 4, 1); R(c, '#2a2040', gx + 4, gy + 1 - f, 1, 1); R(c, '#2a2040', gx + 5, gy + f, 4, 1); }
  }
  // the last night of the month (ui/parts/pickup.js, away): two bags, one lamp, and the city small behind them
  function awayBoat(c, t) {
    kept(c, 'away', function (q) {
      fall(q, 0, 100, '#14163a', '#8a5478'); fall(q, 98, 134, '#8a5478', '#e8987c'); R(q, '#e8987c', 0, 132, W, 228); light(q, 150, 118, 170, 'rgba(255,190,120,.42)');
      for (var x = 0; x < W; x++) { var h = 7 + 6 * Math.sin(x / 71 + 1) + 4 * Math.sin(x / 19); R(q, '#4a3462', x, 134 - h, 1, h); }
      q.save(); q.beginPath(); q.rect(0, 0, 330, 136); q.clip(); town(q, 134, .2, '#3a2a54', .72, 3, 1); q.restore();
      var cv = document.createElement('canvas'), z; cv.width = W; cv.height = H; z = cv.getContext('2d'); bow(z, 150, 100, .26); z.globalCompositeOperation = 'source-atop'; R(z, 'rgba(52,34,78,.55)', 0, 0, W, H); q.drawImage(cv, 0, 0);
    });
    stars(c, t, 34, 70); water(c, 134, t, 'dusk'); for (var i = 0; i < 7; i++) { var lx = 24 + i * 44; light(c, lx, 126, 12, 'rgba(255,180,90,.7)', still() ? .8 : .6 + .3 * Math.sin(t / 420 + i * 2)); gleam(c, lx, 137, 22, 'rgba(255,190,110,.6)', t, 4); }
    boat(c, 372, 206, t, { mast: 1, her: 'left', him: 'left', herId: 'her-blue', himId: 'him-hat', lamp: 1, look: 'right' }); ripples(c, 372, 202, t, '#e8a678');
  }
  function lookBack(c, t) {
    kept(c, 'back', function (q) { fall(q, 0, 120, '#0e1230', '#33305c'); R(q, '#33305c', 0, 120, W, 240); town(q, 132, .3, '#1c1c40', .88, 3); var cv = document.createElement('canvas'), z; cv.width = W; cv.height = H; z = cv.getContext('2d'); bow(z, 386, 74, .36); z.globalCompositeOperation = 'source-atop'; R(z, 'rgba(22,20,54,.66)', 0, 0, W, H); q.drawImage(cv, 0, 0); });
    stars(c, t, 60, 100); water(c, 132, t, 'night');
    var f = still() ? 1 : .82 + .18 * Math.sin(t / 360); light(c, 436, 114, 52, 'rgba(255,166,74,.95)', f); R(c, '#ffeab0', 434, 112, 4, 5); gleam(c, 436, 135, 50, 'rgba(255,190,100,.75)', t, 6);
    // the stern of the boat, and him, from behind
    var b = wave(t, 760, 1.6); R(c, K, 0, 190 + b, W, 4); R(c, '#4a3020', 0, 193 + b, W, 170); R(c, '#6a4630', 0, 193 + b, W, 5); for (var x = 0; x < W; x += 64) { R(c, '#38241a', x, 198 + b, 3, 160); }
    who(c, 'him-hat', 'up', 236, 216 + b, { s: 3, shadow: false, rows: 58 }); light(c, 210, 150, 60, 'rgba(255,170,90,.12)');
  }
  function comeBack(c, t) {
    kept(c, 'come', function (q) { fall(q, 0, 150, '#0b1230', '#24345c'); R(q, '#24345c', 0, 150, W, 210); light(q, 320, 100, 210, 'rgba(120,200,160,.26)'); for (var x = 0; x < W; x++) { var h = 8 + 6 * Math.sin(x / 71 + 1) + 4 * Math.sin(x / 19); R(q, '#131c3c', x, 152 - h, 1, h + 1); } });
    stars(c, t, 80, 130); water(c, 152, t, 'night');
    var g = still() ? 1 : .86 + .14 * Math.sin(t / 700); light(c, 320, 84, 120, 'rgba(150,230,180,.34)', g); jade(c, 320, 84, 37);
    gleam(c, 320, 156, 62, 'rgba(170,232,196,.6)', t, 70); boat(c, 320, 198, t, { s: .5, mast: 1, qiao: false, lamp: 1, night: 1 });
  }
  S['5-end'] = function (c, t, k, s) {
    k = k || 0; s = s || '';
    if (/parrot/.test(s) || (!s && !k)) { return presents(c, t); }
    if (/Three times/.test(s)) { return smile3(c, t); }
    if (/wall/.test(s)) { return wall(c, t); }
    if (/tasted/.test(s)) { return tasting(c, t); }
    if (/Ginger/.test(s)) { return four(c, t); }
    if (/^And him/.test(s)) { return him(c, t); }
    if (/small window/.test(s)) { return shop(c, t); }
    if (/this ring/.test(s)) { return ring(c, t); }
    if (/walked on/.test(s)) { return onBridge(c, t); }
    if (/painter/.test(s)) { return scroll(c, t, 0); }
    if (/nobody knows/.test(s)) { return scroll(c, t, 1); }
    if (/slipped/.test(s)) { return under(c, t); }
    if (/One more month/.test(s)) { return wide(c, t); }
    if (/looked back/.test(s)) { return lookBack(c, t); }
    return comeBack(c, t);
  };

  S['5-boat'] = function (c, t) { awayBoat(c, t); };

  /* ---------- the photo on the chest, in the room over the restaurant ---------- */
  var PHOTO = new Image(); PHOTO.src = 'assets/story/photo.jpg';
  S['5-frame'] = function (c, t) {
    kept(c, 'chest', function (q) {
      var i, x; R(q, '#e4d4b2', 0, 0, W, 196); for (i = 0; i < 140; i++) { R(q, i % 2 ? '#d8c6a0' : '#eee0c2', rnd(i, 51) * W, rnd(i, 52) * 190, 10, 2); }
      [36, 582].forEach(function (x) { R(q, K, x, 0, 24, 200); R(q, '#7a4a2c', x + 2, 0, 20, 200); R(q, '#9c6440', x + 4, 0, 4, 200); R(q, '#54321e', x + 17, 0, 5, 200); });
      // the window over the lane: the night market, small and warm
      R(q, K, 74, 22, 116, 104); R(q, '#7a4a2c', 76, 24, 112, 100); q.save(); q.beginPath(); q.rect(82, 30, 100, 88); q.clip(); R(q, '#231c44', 82, 30, 100, 88); q.translate(40, 0); town(q, 100, .3, '#2c2044', .4, 2, 1); town(q, 122, .4, '#241a3a', .3, 5, 1); q.restore(); [115, 148].forEach(function (x) { R(q, '#7a4a2c', x, 30, 3, 88); }); R(q, '#7a4a2c', 82, 72, 100, 3); light(q, 132, 90, 90, 'rgba(255,160,80,.25)');
      // the chest and what is on it: a jar for the boat, a lamp
      R(q, '#5a3826', 0, 196, W, 164); for (i = 206; i < H; i += 18) { R(q, '#46291a', 0, i, W, 2); } R(q, K, 0, 194, W, 3); R(q, K, 66, 192, 508, 168); R(q, '#a86c40', 68, 194, 504, 26); R(q, '#d09a62', 68, 194, 504, 4); R(q, '#7e4a2c', 68, 220, 504, 140); R(q, '#4e2e1c', 68, 220, 504, 3); for (i = 0; i < 40; i++) { R(q, i % 2 ? '#8e5a38' : '#6a3e24', 72 + rnd(i, 53) * 470, 226 + rnd(i, 54) * 126, 26, 1); }
      oval(q, 130, 192, 34, 5, 'rgba(42,26,18,.35)'); for (i = 0; i < 46; i++) { var w = i < 8 ? 15 : Math.round(16 + 15 * Math.sin((i - 8) / 38 * Math.PI)); R(q, K, 130 - w - 1, 146 + i, w * 2 + 3, 1); R(q, '#6f8f8a', 130 - w, 146 + i, w * 2 + 1, 1); R(q, '#93b4ac', 130 - w + 3, 146 + i, 6, 1); R(q, '#4e6c6a', 130 + w - 7, 146 + i, 7, 1); } oval(q, 130, 146, 15, 3, K); oval(q, 130, 145, 12, 2, '#e0b860'); R(q, '#f6e8c4', 118, 166, 25, 14); R(q, '#7a5a3a', 121, 170, 19, 1); R(q, '#7a5a3a', 121, 174, 13, 1);
      R(q, K, 494, 180, 54, 16); R(q, '#8a5a3a', 496, 182, 50, 12); R(q, '#b07a50', 496, 182, 50, 3); R(q, K, 488, 172, 66, 11); R(q, '#a8704a', 490, 174, 62, 7); R(q, '#3a2418', 496, 175, 48, 3);
    });
    if (PHOTO.complete && PHOTO.naturalWidth) { R(c, 'rgba(42,26,18,.35)', 208, 190, 238, 8); c.save(); smooth(c, true); c.drawImage(PHOTO, 390, 12, 560, 454, 200, 6, 236, 191); c.restore(); R(c, K, 436, 10, 1, 186); }
    var f = still() ? 0 : Math.floor(t / 200) % 3; light(c, 520, 154, 90, 'rgba(255,190,100,.34)'); R(c, K, 519, 162, 3, 12); oval(c, 520, 154, 5, 9 + f % 2, '#f8a83a'); oval(c, 520, 156, 3, 5, '#ffeaa0');
  };
  Object.keys(S).forEach(function (k) { if (/^5(-|$)/.test(k)) { S[k].big = 1; } });
  // ask for every picture now, so the first screen has them
  TOWN.concat(['bridge-front', 'bld-suns', 'bld-wharf', 'bld-jeweller', 'bld-nightmkt', 'bld-bj-plums', 'bld-bj-lanterns', 'prop-bj-boat', 'prop-bj-boat-mastdown', 'prop-bj-camel', 'prop-bj-fareboard', 'prop-bj-parrot-cage', 'prop-bj-lantern-string', 'prop-bj-drum-stand', 'prop-bj-willow', 'prop-bj-willow2', 'scene-dining', 'item-tongue-her', 'item-dish-ginger', 'item-dish-plum', 'item-dish-lamb', 'item-dish-fish', 'item-dish-noodles', 'item-dish-dumpling', 'item-dish-tea']).forEach(function (id) { im('may/' + id); });
  Object.keys(MID).forEach(function (id) { im('characters/figure-bj-' + id); });
  ['her', 'him', 'her-blue', 'him-hat', 'qiao', 'sun', 'ben', 'lily', 'zhang', 'm1', 'm2', 'm3', 'm4', 'w1', 'w2', 'w3', 'kid', 'kid2', 'monk', 'guard'].forEach(function (id) { im('characters/char-song-' + id + '-walk'); });
})();

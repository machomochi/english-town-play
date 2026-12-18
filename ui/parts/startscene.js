/* EnglishTown start screen: a moving town behind Tap to play and the download bar (Daniel, 18 Dec: "it will be nice
   if there's a moving background or a video here"). plans/download-plan.md.
   No video and no new art: a small pixel scene drawn on a canvas from pictures already in the game (about 150 KB, the
   first files the page asks for, so it shows within a second or two even before the big download). Chloe walks along
   Old Street carrying Daniel on her back (char-her-carry-walk.png), the cat trots behind, the shops slide past,
   clouds drift over the hills in a warm evening sky. Each picture appears as soon as it has loaded.
   - Whole-number scaling, nearest neighbour, so every pixel stays crisp at any phone or tablet size.
   - Behind everything (pointer-events: none); stops drawing once the start screen is gone.
   - Still (one frame) when the phone asks for reduced motion; not drawn at all with ?test=1.
   Attaches to the start screen of ui/parts/touch.js (phones and tablets) or ui/parts/offline.js (the laptop's https
   copy). Loaded after both. Nothing is saved. */
(function () {
  'use strict';
  if (/[?&]test=1/.test(location.search)) { return; }
  var start = document.querySelector('.ph-start'); if (!start) { return; }
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var A = 'assets/', SHOPS = ['home', 'cafe', 'bakery', 'flowers', 'boutique', 'tea', 'noodles', 'bookshop'];
  var pics = {};
  function load(key, src) { var im = new Image(); im.src = src; pics[key] = im; }
  // her first, then the street: what is drawn biggest arrives first
  load('her', A + 'characters/char-her-carry-walk.png'); load('cat', A + 'characters/char-companion-walk.png');
  load('pave', A + 'world/tex-pavement.png');
  SHOPS.forEach(function (s) { load(s, A + 'world/building-' + s + '.png'); });
  load('lamp', A + 'world/prop-street-lamp.png'); load('tree', A + 'world/prop-tree.png');
  function ok(k) { var im = pics[k]; return im && im.complete && im.naturalWidth > 0; }

  var cv = document.createElement('canvas'); cv.className = 'ph-scene'; cv.setAttribute('aria-hidden', 'true');
  start.insertBefore(cv, start.firstChild); start.classList.add('has-scene');
  var c = cv.getContext('2d'), W = 0, H = 0, S = 1;
  function size() {
    var w = window.innerWidth || 640, h = window.innerHeight || 360;
    S = Math.max(1, Math.min(Math.floor(h / 250), Math.floor(w / 420)));   // at least 250 tall and 420 wide: the street, hills and sky show
    W = Math.ceil(w / S); H = Math.ceil(h / S);
    cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
    c.imageSmoothingEnabled = false;
  }
  size(); window.addEventListener('resize', size);

  // the street, laid out once: shops with a lamp or a tree in each gap; it repeats
  var row = [], rowW = 0;
  (function () {
    var x = 0, extras = ['lamp', 'tree', 'lamp', 'lamp', 'tree', 'lamp', 'tree', 'lamp'];
    SHOPS.forEach(function (s, i) { row.push({ k: s, x: x, w: 0 }); x += 1; row.push({ k: extras[i], x: x, w: 0, gap: true }); x += 1; });
  })();
  function layout() {   // widths come from the pictures, once loaded
    var x = 0;
    row.forEach(function (r) {
      r.x = x;
      if (r.gap) { r.w = r.k === 'tree' ? 70 : 26; } else { r.w = ok(r.k) ? pics[r.k].naturalWidth : 150; }
      x += r.w + (r.gap ? 0 : 4);
    });
    rowW = x;
  }

  function rect(col, x, y, w, h) { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function sky(ground) {   // a warm evening, in bands like the rest of the pixel art
    var bands = ['#4f5f9a', '#61679f', '#7a6ea0', '#9a76a0', '#bd829a', '#dc9690', '#eeae86', '#f6c486'];
    var bh = Math.ceil(ground / bands.length);
    bands.forEach(function (b, i) { rect(b, 0, i * bh, W, bh + 1); });
  }
  function hills(ground, off) {   // two rows of soft hills, slow
    [[0.12, '#8a6f8f', 46, 0.011], [0.3, '#6f6a86', 30, 0.017]].forEach(function (h) {
      c.fillStyle = h[1];
      for (var x = 0; x < W; x++) {
        var wx = x + off * h[0];
        var y = ground - 14 - h[2] * (0.5 + 0.5 * Math.sin(wx * h[3]) * Math.cos(wx * h[3] * 0.37));
        c.fillRect(x, y | 0, 1, ground - (y | 0));
      }
    });
  }
  var CLOUDS = [[20, 18, 1], [140, 34, 0], [250, 12, 1], [380, 28, 0], [470, 46, 1]];
  function clouds(t) {
    var span = Math.max(W + 120, 560);
    CLOUDS.forEach(function (cl, i) {
      var x = ((cl[0] - t * (3 + i % 2)) % span + span) % span - 60, y = cl[1], big = cl[2];
      var w = big ? 46 : 32;
      rect('rgba(255,236,220,0.75)', x + 6, y, w - 12, 4); rect('rgba(255,236,220,0.75)', x, y + 4, w, 6);
      rect('rgba(255,214,196,0.6)', x + 2, y + 10, w - 4, 2);
    });
  }
  function street(ground, off) {
    if (!rowW) { return; }
    var start0 = -(((off % rowW) + rowW) % rowW);
    for (var base = start0; base < W; base += rowW) {
      row.forEach(function (r) {
        var x = Math.round(base + r.x); if (x > W || x + r.w < 0) { return; }
        var im = pics[r.k]; if (!ok(r.k)) { return; }
        var iw = im.naturalWidth, ih = im.naturalHeight;
        c.drawImage(im, x + ((r.w - iw) >> 1), ground - ih + 2);
      });
    }
  }
  function pavement(ground, off) {
    if (ok('pave')) {
      var p = pics.pave, ox = -(((off % 128) + 128) % 128);
      for (var x = ox; x < W; x += 128) { for (var y = ground; y < H; y += 128) { c.drawImage(p, x, y); } }
    } else { rect('#67635f', 0, ground, W, H - ground); }
    rect('#4a4440', 0, ground, W, 2); rect('rgba(255,214,150,0.10)', 0, ground + 2, W, H - ground - 2);
  }
  function walker(k, fh, x, foot, t, fps) {
    if (!ok(k)) { return; }
    var f = still ? 0 : Math.floor(t * fps) % 4;
    c.fillStyle = 'rgba(30,20,20,0.28)'; c.fillRect(x - 11, foot - 1, 22, 3); c.fillRect(x - 8, foot - 2, 16, 5);   // a small shadow
    c.drawImage(pics[k], f * 48, 2 * fh, 48, fh, x - 24, foot - fh + 1, 48, fh);   // row 2: walking right
  }

  var t0 = performance.now(), lastLayout = 0, SPEED = 22;   // picture pixels a second, in step with her feet
  function frame(now) {
    if (!cv.isConnected) { return; }   // the start screen is gone: stop
    var t = still ? 0 : (now - t0) / 1000;
    if (now - lastLayout > 500) { lastLayout = now; layout(); }
    var ground = H - Math.max(26, Math.round(H * 0.17)), off = t * SPEED;
    sky(ground); clouds(t); hills(ground, off); street(ground, off); pavement(ground, off);
    var hx = Math.round(W * 0.3), foot = Math.min(H - 6, ground + 18);
    walker('cat', 64, hx - 34, foot + 2, t, 9);
    walker('her', 72, hx, foot, t, 7);
    rect('rgba(28,25,23,0.18)', 0, 0, W, H);   // a little darker, so the words on top read easily
    if (!still) { requestAnimationFrame(frame); }
  }
  requestAnimationFrame(frame);
  if (still) { Object.keys(pics).forEach(function (k) { pics[k].addEventListener('load', function () { layout(); requestAnimationFrame(frame); }); }); }
})();

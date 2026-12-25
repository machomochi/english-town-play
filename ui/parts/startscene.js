/* EnglishTown start screen: the loading film behind Tap to play and the download bar (plans/loading-screen-plan.md,
   "How it runs in the game"; Daniel, 18 Dec: "a moving background or a video here").
   - index.html holds #lf: the first still of the film (assets/loading/shot1.jpg) and the film itself
     (assets/loading/film.mp4, about 20 s, no sound, looping). The still shows before any script loads; this file moves
     #lf into the start screen and the film fades in over the still as soon as it plays. The bar underneath follows the
     real download (ui/parts/offline.js); the film just loops.
   - A phone that won't play video by itself (iPhone Low Power Mode, WeChat's browser): the same film, drawn picture by
     picture (ui/parts/filmdraw.js). Until the film has arrived the first still waits; it is never given up on
     (Daniel, 25 Dec: "it looks like its on powerpoint slides": it used to fall back to stills after 6 s, for good).
   - Only a phone that can do neither gets the six stills (assets/loading/shot1.jpg to shot6.jpg), about 3 s each, with a
     slow push-in, and her first touch starts the film. checks/loadingfilm.js tries every one of these.
   - Reduced motion and ?test=1: the first still and the bar only.
   - Until the art is made (index.html #lf data-film="off", nothing asked for): a stand-in, the moving pixel town below, drawn from pictures already
     in the game (Chloe carries Daniel along Old Street, the cat behind, shops sliding past).
   - Never takes a tap; the film stops and lets go of its memory once the start screen is gone.
   Loaded after ui/parts/touch.js and offline.js (their start screens). On the laptop's own window (no start screen)
   it makes one (laptopStart below), so the film plays there too on every open (Daniel, 19 Dec); with ?test=1 it removes #lf. Nothing is saved. */
(function () {
  'use strict';
  var test = /[?&]test=1/.test(location.search);
  var still = test || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lf = document.getElementById('lf'), start = document.querySelector('.ph-start');
  if (lf && lf.getAttribute('data-film') !== 'on') { lf.remove(); lf = null; }   // the clips aren't in the game yet
  if (!start) {
    if (!lf || test) { if (lf) { lf.remove(); } return; }
    start = laptopStart();   // the laptop has no Tap to play screen: it gets the same film screen, every open
  }

  var img = lf && lf.querySelector('.lf-still'), vid = lf && lf.querySelector('.lf-film'), sliding = false, filmOn = false;
  if (lf) { start.insertBefore(lf, start.firstChild); lf.style.display = 'block'; }
  if (vid && still) { vid.remove(); vid = null; }
  if (!test) { town(start, still); }   // the stand-in runs until the film's still or film shows

  // The first launch (Daniel, 19 Dec): the film plays once with only the download bar at the bottom. When it loops back
  // to the start, "English Town" pops in at the top left, then Play (Play itself waits for the download, offline.js).
  // Later launches show them at once.
  // Kept in localStorage 'et-film-seen' only once she has watched it; at most 30 s, so a stuck film never traps her.
  var SEEN = 'et-film-seen', first = false;
  try { first = !!lf && !still && !localStorage.getItem(SEEN); } catch (e) { first = false; }
  if (first) { start.classList.add('intro'); setTimeout(reveal, 30000); }
  function reveal() {
    if (!start.classList.contains('intro')) { return; }
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    start.classList.remove('intro'); start.classList.add('reveal');
  }

  function shown() {   // the film's art is on screen: the stand-in goes, the words move to the edges
    if (start.classList.contains('has-film')) { return; }
    start.classList.add('has-film'); if (town.stop) { town.stop(); }
  }
  if (img) { if (img.complete && img.naturalWidth) { shown(); } else { img.addEventListener('load', shown); } }
  // The film: the video when the phone allows it, else drawn (filmdraw.js), else the stills until her first touch.
  var drawn = null, cantDraw = false, asked = false, settled = false, film = null, bytes = null, waiting = 0, movedAt = 0, lastT = 0, blobUrl = '';
  function begun(el) {   // the film is moving, in the video or on the canvas
    filmOn = true; film = el; clearTimeout(waiting); lf.classList.remove('sliding'); lf.classList.add('film-on');
    [].forEach.call(lf.querySelectorAll('.lf-still'), function (p) { if (p !== img) { p.remove(); } });   // the stand-in stills lie over the film
    shown(); if (el !== vid || bytes) { filmSettled(); }   // a film still coming in settles once it is all here (watch, below)
  }
  function filmSettled() { if (settled) { return; } settled = true; window.LoadingFilmOn = true; try { document.dispatchEvent(new Event('loadingfilm')); } catch (e) {} }   // offline.js starts the big download now
  function draw() {   // no video: draw it
    if (drawn || !lf) { return; }
    clearTimeout(waiting);
    if (cantDraw || !window.FilmDraw || !FilmDraw.can() || !/^https?:$/.test(location.protocol)) { slides(); return; }
    if (!bytes) {   // the video was reading the film itself: ask for it whole
      if (asked) { return; } asked = true;
      fetch('assets/loading/film.mp4', { priority: 'high' }).then(function (r) { if (!r.ok) { throw new Error('film'); } return r.arrayBuffer(); })
        .then(function (b) { bytes = b; if (start.isConnected) { draw(); } }, function () { slides(); });
      return;
    }
    var cv = document.createElement('canvas'); cv.className = 'lf-film lf-drawn';
    if (vid) { vid.style.display = 'none'; try { vid.pause(); } catch (e) {} lf.insertBefore(cv, vid); } else { lf.appendChild(cv); }
    drawn = FilmDraw.play(bytes, cv, {
      start: function () { stopFilm(); begun(cv); },
      loop: function () { if (first) { reveal(); } },
      fail: function () { drawn = null; cantDraw = true; cv.remove(); filmOn = false; lf.classList.remove('film-on'); if (vid) { vid.style.display = ''; } slides(); }
    });
  }
  function tryVideo() {
    if (!vid || drawn) { return; }
    try { var pr = vid.play(); if (pr && pr.catch) { pr.catch(function (e) { if (!vid || filmOn || (e && e.name === 'AbortError')) { return; } draw(); }); } } catch (e) { draw(); }
    // some phones never say no, the video just doesn't start; one that only waits for a slow line gets up to 20 s
    var t0 = performance.now(); clearTimeout(waiting);
    (function look() {
      waiting = setTimeout(function () {
        if (filmOn || !vid || drawn) { return; }
        if (vid.readyState < 3 && !vid.error && !vid.paused && performance.now() - t0 < 20000) { look(); return; }
        draw();
      }, 2500);
    })();
  }
  if (vid) {
    vid.addEventListener('playing', function () { if (!drawn) { movedAt = performance.now(); begun(vid); } });
    vid.addEventListener('error', function () { if (vid && vid.getAttribute('src') && !drawn) { draw(); } });
    vid.addEventListener('timeupdate', function () {   // the film has no end event while it loops: a jump back to the start means it went round once
      if (!vid || drawn) { return; }   // a last event after Play let the film go
      var t = vid.currentTime, d = vid.duration;
      if (first && (t < lastT - 1 || (d && t >= d - 0.15))) { reveal(); }
      if (t !== lastT) { movedAt = performance.now(); } lastT = t;
    });
    vid.removeAttribute('onerror');   // index.html's own, for before this file runs
    if (window.LoadingFilm) {
      window.LoadingFilm.then(function (b) {
        if (!vid) { return; }
        bytes = b; blobUrl = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); vid.src = blobUrl; tryVideo();
      }, function () { slides(); });   // the film itself didn't come
    } else { tryVideo(); }
    // back from another app the phone has paused it; and her first touch may start a video that was refused
    document.addEventListener('visibilitychange', function () { movedAt = performance.now(); if (!document.hidden && vid && filmOn && !drawn && vid.paused) { try { vid.play().catch(function () {}); } catch (e) {} } });
    ['touchend', 'pointerup', 'keydown'].forEach(function (n) { document.addEventListener(n, function () {
      if (!vid || filmOn || !start.isConnected || !(vid.currentSrc || vid.src)) { return; }
      try { var p = vid.play(); if (p && p.catch) { p.catch(function () {}); } } catch (e) {}
    }, true); });
  } else { filmSettled(); }

  // the six stills, one after another, each with a slow push-in
  function slides() {
    if (sliding || filmOn || still || !lf) { return; }
    sliding = true; lf.classList.add('sliding'); filmSettled();
    var pics = [];
    for (var i = 1; i <= 6; i++) {
      var im = i === 1 && img && img.isConnected ? img : document.createElement('img');
      if (im !== img) { im.className = 'lf-still'; im.alt = ''; im.src = 'assets/loading/shot' + i + '.jpg'; im.onerror = function () { this.remove(); }; lf.appendChild(im); }
      pics.push(im);
    }
    var k = 0;
    (function next() {
      if (!lf.isConnected || filmOn) { return; }   // gone, or the film has started after all
      var live = pics.filter(function (p) { return p.isConnected && p.complete && p.naturalWidth; });
      if (live.length) { shown(); }
      live.forEach(function (p, j) { p.classList.toggle('show', j === k % live.length); });
      var cur = live[k % live.length]; if (cur) { cur.classList.remove('push'); void cur.offsetWidth; cur.classList.add('push'); }
      k++; if (first && live.length && k > live.length) { reveal(); }   // the stills went round once
      setTimeout(next, 3300);
    })();
  }
  // The strips where the screen isn't 16:9 (the whole picture always shows, phone.css): a soft blurred, darkened copy of
  // what is on screen, so the screen still feels full (Daniel, 19 Dec). A 32x18 canvas redrawn 8 times a second,
  // stretched and blurred by CSS: cheap. Stops with the start screen.
  if (lf) {
    var bg = document.createElement('canvas'); bg.className = 'lf-bg'; bg.width = 32; bg.height = 18;
    lf.insertBefore(bg, lf.firstChild);
    var bx = bg.getContext('2d'), bgT = setInterval(function () {
      if (!start.isConnected || !lf.isConnected) { clearInterval(bgT); return; }
      var src = filmOn && film ? film : (lf.querySelector('.lf-still.show') || lf.querySelector('.lf-still'));
      try { if (src && (src.videoWidth || src.naturalWidth || src.width)) { bx.drawImage(src, 0, 0, 32, 18); } } catch (e) {}
    }, 125);
  }
  function stopFilm() { if (!vid) { return; } try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (e) {} vid.remove(); vid = null; if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = ''; } }
  // after Play the start screen is gone: let the film go
  // ... and a video that stopped by itself is drawn instead
  var watch = setInterval(function () {
    if (!start.isConnected) { clearInterval(watch); clearTimeout(waiting); stopFilm(); if (drawn) { drawn.stop(); drawn = null; } bytes = null; window.LoadingFilm = null; return; }
    if (vid && filmOn && !settled) { try { if (vid.buffered.length && vid.buffered.end(vid.buffered.length - 1) >= vid.duration - 0.5) { filmSettled(); } } catch (e) {} }
    if (vid && filmOn && !drawn && !cantDraw && vid.readyState >= 3 && !document.hidden && performance.now() - movedAt > 2500) { draw(); }
  }, 1000);

  // ---------- the laptop's start screen (Daniel, 19 Dec: "everytime you open the game, i should see the opening scene") ----------
  // The same film, title and Play as the phone's Tap to play; Play (or Enter or Space once it shows) starts the day.
  // main.js waits for window.PhoneGate. Not with ?test=1 (the checks), not on the https copy's own download screen.
  function laptopStart() {
    var s = document.createElement('div'); s.className = 'ph-start laptop-start';
    var t = document.createElement('div'); t.className = 'ph-title'; t.textContent = 'English Town'; s.appendChild(t);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ph-play'; b.id = 'ph-play'; b.textContent = 'Play'; s.appendChild(b);
    var u = document.createElement('div'); u.className = 'ph-sub'; u.textContent = 'Sound on, please'; s.appendChild(u);
    document.body.appendChild(s);
    var done; window.PhoneGate = new Promise(function (r) { done = r; });
    function go() {
      if (!s.isConnected || s.classList.contains('intro')) { return; }
      document.removeEventListener('keydown', key, true);
      try { if (window.Snd && Snd.unlock) { Snd.unlock(); } } catch (e) {}
      s.remove(); done();
      try { var st = document.getElementById('stage') || document.querySelector('canvas'); if (st && st.focus) { st.focus(); } } catch (e) {}
    }
    function key(e) { if ((e.key === 'Enter' || e.key === ' ') && !s.classList.contains('intro')) { e.preventDefault(); e.stopPropagation(); go(); } }
    b.addEventListener('click', go);
    document.addEventListener('keydown', key, true);
    return s;
  }

  // ---------- the stand-in: a moving pixel town, until the film's art exists ----------
  function town(start, still) {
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
  var gone = false; town.stop = function () { gone = true; cv.remove(); start.classList.remove('has-scene'); };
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
    if (gone || !cv.isConnected) { return; }   // the start screen is gone, or the film took over: stop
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
  }
})();

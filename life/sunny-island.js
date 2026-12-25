/* EnglishTown: what happens by itself on Sunny Island in July (plans/07-july/pop-ups.md is the design).
   Three parts: the washing out (a flat pale layer over the outdoor world that steps up after each day's rain and leaves on day
   28), three o'clock (the cloud, the rain, everybody running, and everybody coming back), and the pop-ups.
   Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them. The first time she finds
   one she gets one coin; after that it is only for fun. Rules kept in one place: may() below.
   Only while July is the month being played (SI.live()) and she is on the island.
   Every word is a row of curriculum/lines/07-popups.csv (pop-m7-<key>, built by curriculum/build-lines.js): L('gull-1') gives
   {v: voice, t: text, me: her own words}. No Chinese here.
   How: World.draw is wrapped (like life/shanghai.js): people who walk go into the frame's list, things are drawn with View.queue.
   The wash is drawn last in that queue: over the world, under the hour's light and under the interface.
   Pictures: assets/world/july-popup-*.png (tools/draft/july/popups.py), the July props and the people's own sheets.
   Save: S.pop7 = {n, day, coin, rain, ...}, added when missing.
   Under ?test=1 nothing starts by itself and it simply rains for the whole third visit (SunnyPops.auto = true turns the rest on).
   window.SunnyPops: {auto, hold, start(id), rain(stage), wash(), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var SI = window.SI, pl = window.Places && Places.get && Places.get('sunny-island'), Pix = window.Pix;
  if (!SI || !SI.live || !pl || !Pix || !window.World || !World.draw || !window.View || !window.Actors) { return; }
  var T = 16, r = Pix.r, API, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers (the same names as in life/shanghai.js) ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop7)) { s.pop7 = {}; } ['n', 'day', 'coin', 'rain'].forEach(function (k) { if (!obj(s.pop7[k])) { s.pop7[k] = {}; } }); return s.pop7; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function times(id) { return mem().n[id] | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function live() { return SI.live() && window.Town && Town.place === 'sunny-island'; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function evening(s) { return (s || S()).phase === 'nap'; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(ET.P.x - x) < (w || 250) && Math.abs(ET.P.y - y) < (h || 180); }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function pic(n) { return View.img('assets/world/july-popup-' + n + '.png'); }
  function prop(n) { return View.img('assets/world/july-prop-' + n + '.png'); }
  function h3(a, b) { return Pix.hash(a, b, 71); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m7-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); return l.t && window.Snd && Snd.say ? Promise.resolve(Snd.say(l.t, l.v)) : Promise.resolve(); }
  function said(k) { return Promise.race([Promise.all([say(k), wait(L(k).t.split(' ').length * 260 + 500)]), wait(9000)]); }
  var ac = null;
  function note(f, at, v, d, type) {
    try {
      if (window.TEST || (window.Snd && Snd.muted)) { return; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .03 + at; o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function thunder(v) { [38, 31, 34].forEach(function (m, i) { note(hz(m), i * .35, v * (1 - i * .2), 1.5, 'triangle'); }); }

  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.p7-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p7-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center;text-wrap:balance}' +
    '.p7-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.p7-bub.me{background:#fff}' +
    '.p7-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p7-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:3px solid #2b161b;outline:2px solid #2bbcbf;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p7-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}' +
    '.p7-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p7-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,22px)}.p7-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25;text-wrap:balance}.p7-tx.me{color:#2c4768}' +
    '.p7-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.p7-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;min-width:44px;cursor:pointer;text-align:left}.p7-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.p7-b.q{background:#23584b;color:#fff8e4}.p7-b.no{opacity:.4;text-decoration:line-through}' +
    '.p7-note{flex:none;position:relative;box-sizing:border-box;width:clamp(200px,38cqw,440px);min-height:clamp(150px,50cqh,330px);display:flex;flex-direction:column;justify-content:center;gap:.7em;padding:1.1em 1.1em 1em;font-weight:700;font-size:clamp(17px,5.4cqh,32px);line-height:1.35;color:#2c4768;border:2px solid #2b161b;background:#fbf4e2;' +
    'background-image:radial-gradient(ellipse at 12% 90%,rgba(124,191,231,.42) 0 14%,transparent 15%),radial-gradient(ellipse at 88% 8%,rgba(193,161,134,.45) 0 11%,transparent 12%),repeating-linear-gradient(#0000 0 1.27em,rgba(74,101,123,.28) 1.27em 1.35em)}' +
    '.p7-note small{font-size:.68em;color:#8d5261;line-height:1.3}.p7-gap{display:inline-block;min-width:3.4em;border-bottom:3px solid #2c4768;background:rgba(124,191,231,.35);text-align:center;color:#b52e2b;line-height:1.15}' +
    '.p7-slip{background-image:repeating-linear-gradient(#0000 0 1.27em,rgba(210,79,73,.25) 1.27em 1.35em);border-top:10px solid #f36c68}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [], scene = null, cardOn = null, cardEnd = null, lastSelf = -99, T0 = 0, tKey = '', acts = [], POPS = [], MINE = {};
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p7-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, secs) {
    var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'p7-bub' + (l.me ? ' me' : ''), l.t, y), b = { e: e, at: at, end: now() + (secs || Math.max(2.4, l.t.split(' ').length * .42 + 1.1)) }; bubs.push(b); seat(b); say(k); return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -30 || x > W + 30 || t < -60 || t > y.clientHeight + 90) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(left, w), Math.min(y.clientHeight - 14, t))) + 'px';
    b.e.style.setProperty('--tip', Math.round(Math.max(12, Math.min(w - 12, x - left + w / 2))) + 'px');
  }
  // the hearts, coins and buttons along the top edge: a bubble stays under them
  function roof(x, w) { var st = stage().getBoundingClientRect(), low = 0; document.querySelectorAll('#stage > .hud, #stage .tools, #stage .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width && b.top < st.top + 60 && b.right - st.left > x - w / 2 && b.left - st.left < x + w / 2) { low = Math.max(low, b.bottom - st.top); } }); return low; }
  // a little scene in bubbles, one after another: [key, at, seconds?], a number (a pause) or a function; it stops when a card or a lesson opens
  function tell(list, end) { clearBubs(); scene = { l: list.slice(), end: end }; }
  function bubbles() {
    var t = now(); if (panel()) { if (bubs.length || scene) { var f0 = scene && scene.end; clearBubs(); if (f0) { f0(true); } } return; }
    bubs.slice().forEach(function (b) { if (t > b.end) { drop(b); } else { seat(b); } });
    if (scene && !bubs.length && t > (scene.hold || 0)) { var n = scene.l.shift(), f; if (!n) { f = scene.end; scene = null; if (f) { f(); } } else if (typeof n === 'number') { scene.hold = t + n; } else if (typeof n === 'function') { n(); } else { bubble(n[0], n[1], n[2]); } }
  }
  function clearBubs() { bubs.slice().forEach(drop); scene = null; }

  /* card({name, text: key(s), pic: fn(c, t), w, h, vw, vh, el: fn(card) instead of a picture, buttons: [{k: key | t: text, v,
     stay: fn(button), q: the closing one}], body(ui)}) -> the value of the button she taps. Fits a 568 by 320 phone. */
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, tx, nm, row, all = [], done = false, raf = 0, t0 = performance.now(); if (!st) { res(null); return; }
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p7-shade', null, st); ca = el('div', 'p7-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1; cv.width = o.w; cv.height = o.h;
        var k = Math.max(dpr, Math.floor(Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px';
        (function paint() { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('July card', e); } } raf = requestAnimationFrame(paint); })();
      }
      side = el('div', 'p7-side', null, ca); nm = el('div', 'p7-nm', '', side); tx = el('div', '', null, side); row = el('div', 'p7-bs', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'p7-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      function buttons(list) {
        row.textContent = ''; all = []; list.forEach(function (b) {
          var e = el('button', 'p7-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
          e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - t0 < 350 && !window.TEST) { return; } if (b.stay) { b.stay(e); return; } if (b.k) { say(b.k); } end(b.v === undefined ? b.k || b.t : b.v); };
        });
      }
      function key(ev) { var n = +ev.key; ev.stopPropagation(); if (n >= 1 && n <= all.length) { ev.preventDefault(); all[n - 1].click(); } else if ((all.length === 1 && /^(Enter| |e|E)$/.test(ev.key)) || ev.key === 'Escape') { ev.preventDefault(); if (all.length === 1) { all[0].click(); } else if (ev.key === 'Escape') { end(null); } } }
      cardEnd = function () { end(null); }; set(o.text); buttons(o.buttons || [{ t: 'OK', v: 'ok', q: 1 }]);
      if (o.body) { o.body({ side: side, end: end, set: set, buttons: buttons, row: row, card: ca, over: function () { return done; } }); }
      window.addEventListener('keydown', key, true); sh.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); }); sh.addEventListener('click', function (ev) { ev.stopPropagation(); });
      if (o.text && !o.quiet) { [].concat(o.text).reduce(function (p, k) { return p.then(function () { return done ? null : said(k); }); }, Promise.resolve()); }
      if (window.TEST && !API.hold) { setTimeout(function () { end('ok'); }, 20); }
    });
  }

  /* ---------- people of my own, spots, and who may start ---------- */
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy || ET.G.mini)) || !!cardOn; }
  function actor(id, who, voice, name, tap) { var q = { id: 'pop7-' + id, who: who, name: name, voice: voice, x: -99, y: -99, dir: 'down', say: ['Hello!'], _p7: tap || null, step: 0, moving: false, when: function () { return !!tap; } }; acts.push(q); pl.people.push(q); return q; }
  function away(q) { q.x = q.y = -99; q.moving = false; }
  function at(q, x, y, dir) { q.x = x; q.y = y; if (dir) { q.dir = dir; } }
  function person(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  function head(id, up) { return function () { var q = typeof id === 'string' ? RUN[id] || person(id) : id; return !q || q.x < -50 ? null : [q.x * T + 8, q.y * T + 14 - (up || 33)]; }; }
  function herHead() { return [ET.P.x, ET.P.y - (S().carry ? 38 : 32)]; }
  function over(x, y) { return function () { return [x, y]; }; }
  function atDoor() { return pl.B.some(function (b) { return b.dy > 0 && Math.abs(b.dx * T + 8 - ET.P.x) < 22 && Math.abs(b.dy * T + 10 - ET.P.y) < 18; }); }
  function may() { var t = now(); return (API.auto || !window.TEST) && !panel() && !bubs.length && !scene && t - lastSelf > 10 && t - T0 > 6 && !atDoor() && !ET.G.bf; }
  function began() { lastSelf = now(); }
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  function follow(q, path, sp, dt) { if (!path || !path.length) { q.moving = false; return true; } if (step(q, path[0][0], path[0][1], sp, dt)) { path.shift(); if (path.length) { q.moving = true; } } return !path.length; }
  function faceHer(q) { var dx = ET.P.x - (q.x * T + 8), dy = ET.P.y - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // a spot that follows something; where(s) gives [x, y] in tiles, or null when there is nothing to tap. Mine come before the map's.
  function spot(id, label, w, h, where, act) {
    var p = { id: 'pop7-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  function stand(im, x, y, dy, q) { if (!im) { return; } View.queue(y + (q || 0), function (c) { View.at(c, x, y); c.drawImage(im, -(im.naturalWidth >> 1), -im.naturalHeight - (dy || 0)); View.world(c); }); }
  // frame f of a strip, its bottom middle at (x, y); flip turns it round
  function frame(im, f, w, h, x, y, flip, q, lift) { if (!im) { return; } View.queue(q == null ? y : q, function (c) { View.at(c, x, y); c.save(); if (flip) { c.scale(-1, 1); } c.drawImage(im, f * w, 0, w, h, -(w >> 1), -h - (lift || 0), w, h); c.restore(); View.world(c); }); }
  function shade(x, y, rx) { View.queue(y - 1, function (c) { View.at(c, x, y); View.oval(c, 0, -1, rx, Math.max(2, rx >> 2), .25); View.world(c); }); }
  // one small star of light now and then, so a small thing on the ground can be found
  function glint(x, y, t) { var k = (t * .8 + x * .13) % 1.9; if (k > .5 || STILL) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); var n = k < .12 || k > .38 ? 1 : k < .2 || k > .3 ? 3 : 4; r(c, -n, 0, n * 2 + 1, 1, '#fffbe8'); r(c, 0, -n, 1, n * 2 + 1, '#fffbe8'); View.world(c); }); }
  // one pop-up: {tick(dt, s, t), draw(t, s) into the frame, self(s, t) true when it started by itself}
  function pop(o) { POPS.push(o); }

  /* ====================================================== the washing out (plans/07-july/look.md, section 3)
     One flat fill of c9c5d3 over the outdoor world. PALE[d] is its strength after the rain of day d; until that day's rain is
     over she sees PALE[d - 1]. Drawn last in the frame's queue, so the hour's light still falls on it. One fillRect a frame. */
  var PALE = [0, 1, 2, 3, 3, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 18, 20, 22, 24, 26, 28, 28, 28, 28, 28, 28, 28, 28, 0, 0, 0];
  function washNow() {
    var s = S(), d = Math.max(1, Math.min(30, s.day | 0)), a = PALE[d - 1], b = PALE[d], k = 0, w = sky();
    if (s.phase === 'nap' || s.phase === 'asleep') { k = 1; } else if (w && w.s === 2) { k = d === 28 ? (STILL ? 1 : Math.min(1, w.t / 2)) : ease(w.t / 4); }
    return (a + (b - a) * k) / 100;
  }

  /* ====================================================== three o'clock
     After her second visit, when she steps out: the cloud slides in from the lighthouse side (stage 0), it rains for a while
     and everybody runs for a door (1), then it stops, they come back and the ground shines (2). Every day the same words by the
     same people. Stage and seconds are kept for the day in S.pop7.rain. On day 26 it does not stop before the evening. On day 28
     the cloud comes, waits, and goes away again. The rain itself, the light and the shut umbrellas are the island's own
     (SIProps.rain); this only says when. */
  var CLOUD = 5, RAIN = 70, RUN = {}, LOOK = {}, SHUT = { on: 0 }, mist = 0;
  function sky() {   // {d, s, t}, or null when there is nothing in the sky today (yet)
    var s = S(), w = mem().rain; if (!s || !dayTime(s) || (s.visit | 0) < 2 || s.day > 28 || (window.TEST && !API.auto)) { return null; }
    if (w.d !== s.day) { w.d = s.day; w.s = 0; w.t = 0; } return w;
  }
  function wet() { return !!(window.SIProps && SIProps.rain); }
  function setRain(v) { if (window.SIProps && SHUT.v !== v) { SHUT.v = v; SIProps.rain = v; } }   // null: the island's own rule
  // the people the map has: each is swapped for a copy that knows when he is running or inside
  pl.people.slice().forEach(function (old, i) {
    var d = Object.getOwnPropertyDescriptors(old), id = old.id;
    ['x', 'y'].forEach(function (k) { d[k] = { enumerable: true, configurable: true, get: function () { return RUN[id] ? -99 : old[k]; } }; });
    d.dir = { enumerable: true, configurable: true, get: function () { return LOOK[id] || old.dir; }, set: function () {} };
    d.when = { enumerable: true, configurable: true, writable: true, value: function () { return !RUN[id] && (!old.when || old.when()); } };
    pl.people[i] = Object.defineProperties({}, d);
  });
  // the way to the nearest door from everywhere, in one go (breadth first from all the doors), made once a day
  var ways = { d: -1 };
  function doors() {
    var o = []; pl.B.forEach(function (b) { if (b.dy > 0) { o.push([b.dx, b.dy]); } }); pl.spots.forEach(function (q) { if (q.id && q.id.indexOf('door-') === 0) { o.push([q.x, q.y]); } }); return o;
  }
  function field() {
    if (ways.d === day()) { return ways.f; } var f = {}, q = doors(), i, c, n, k, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; q.forEach(function (p) { f[p[0] + ',' + p[1]] = 0; });
    for (i = 0; i < q.length && i < 5000; i++) { c = q[i]; for (n = 0; n < 4; n++) { var x = c[0] + D4[n][0], y = c[1] + D4[n][1]; k = x + ',' + y; if (k in f || !World.free('out', x * T + 8, y * T + 12)) { continue; } f[k] = c; q.push([x, y]); } }
    ways = { d: day(), f: f }; return f;
  }
  function toDoor(x, y) {
    var f = field(), X = Math.round(x), Y = Math.round(y), best = null, bd = 9, i, j, p, c;
    for (j = -2; j <= 2; j++) { for (i = -2; i <= 2; i++) { if ((X + i) + ',' + (Y + j) in f && Math.hypot(i, j) < bd) { bd = Math.hypot(i, j); best = [X + i, Y + j]; } } }
    if (!best) { return null; } p = [best]; c = best; while ((c = f[c[0] + ',' + c[1]])) { p.push(c); } return p;
  }
  var WOMEN = { tang: 1, song: 1, lane: 1, mod: 1 }, STAY = { li: 1, joe: 1 }, WORDS = { mod: 'five', lane: 'lane', guest6: 'g6', guest1: 'g1', guest2: 'g2', guest3: 'g3', kid1: 'kid1', kid2: 'kid2', bao: 'bao', ken: 'ken', conch: 'conch', su: 'su', fishwife: 'fishwife', joe: 'joe' };
  function mine(q) { return q._p7 !== undefined; }
  function runIn(q, delay) {
    if (RUN[q.id] || q.x < -50) { return; } var x = q.x, y = q.y, o = { id: q.id, who: q.who, x: x, y: y, hx: x, hy: y, hd: q.dir, dir: q.dir, step: 0, moving: false, mode: 'gone', t: -(delay || 0) };
    if (near(x * T, y * T, 330, 220)) { o.path = toDoor(x, y); if (o.path) { o.mode = 'in'; o.back = o.path.slice(0, -1).reverse(); } } o.carry = WOMEN[q.id]; o.um = q.id === 'guest1' ? 0 : -1; RUN[q.id] = o;
  }
  function allIn(only) { pl.people.forEach(function (q) { if (!mine(q) && !(STAY[q.id] && !(q.id === 'li' && day() === 26)) && (!only || only[q.id])) { runIn(q, h3(q.x, q.y) * (only ? .8 : 1.6)); } }); }
  function allOut(quick) {
    Object.keys(RUN).forEach(function (id, i) {
      var o = RUN[id]; if (quick || !near(o.hx * T, o.hy * T, 420, 300)) { delete RUN[id]; return; }
      if (!o.back) { var p = toDoor(o.hx, o.hy); if (!p) { delete RUN[id]; return; } o.back = p.slice(0, -1).reverse(); o.x = p[p.length - 1][0]; o.y = p[p.length - 1][1]; }
      if (o.mode === 'gone' || o.mode === 'in') { if (o.mode === 'in') { delete RUN[id]; return; } o.mode = 'out'; o.t = -(1.5 + i * .35); o.path = o.back.concat([[o.hx, o.hy]]); }
    });
  }
  function runners(dt) {
    Object.keys(RUN).forEach(function (id) {
      var o = RUN[id]; if (o.mode === 'gone') { return; } o.t += dt; if (o.t < 0) { o.moving = false; return; }
      if (o.mode === 'in' && follow(o, o.path, 82, dt)) { o.mode = 'gone'; } else if (o.mode === 'out' && follow(o, o.path, 36, dt)) { delete RUN[id]; }
    });
  }
  // Mimi and her chair
  var mimi = actor('mimi', 'si-mimi', 'mimi', 'Mimi'), chair = pl.things.filter(function (q) { return q.p === 'si-beach-chair' && q.x === 52 && q.y === 28; })[0], CH = { on: 0 };
  mimi.own = 1; Object.defineProperty(mimi, 'who', { enumerable: true, get: function () { return SI.sheet('mimi'); } });
  var OUT = [[55, 21.4], [55, 22.4], [53.6, 23.2], [53.6, 26], [53.3, 28.4]], HOME = [[53.6, 26], [53.6, 23.2], [55, 22.4], [55, 21.2]];
  function mimiGo(dt, w) {
    if (!w || w.s !== 1) { if (CH.on) { CH = { on: 0 }; away(mimi); if (chair) { chair.hidden = false; } } return; }
    if (!CH.on && w.t < 1 && near(54 * T, 25 * T, 260, 190)) { CH = { on: 1, p: OUT.slice() }; at(mimi, 55, 21.2, 'down'); }
    if (CH.on === 1 && follow(mimi, CH.p, 78, dt)) { CH = { on: 2, p: HOME.slice() }; if (chair) { chair.hidden = true; } }
    else if (CH.on === 2 && follow(mimi, CH.p, 46, dt)) { CH.on = 3; away(mimi); }
  }
  // the washing line is empty while it rains: only its wire and posts are drawn
  var LINES = pl.things.filter(function (q) { return q.p === 'si-washing'; }), wd = window.Props && Props.defs && Props.defs['si-washing'], bare = false;
  if (wd && LINES.length) { var wdraw = wd.draw; wd.draw = function (c, w) { if (!bare || !live()) { return wdraw.apply(this, arguments); } var im = prop('washing'); if (im) { c.drawImage(im, Math.round(w / 2) - (im.naturalWidth >> 1), -im.naturalHeight); } }; }
  // her own words about it: at first a surprise, later she knows every word that is coming
  function hers(d) { return d < 4 ? 'rain-me-1' : d < 12 ? 'rain-me-2' : d < 22 ? 'rain-me-3' : 0; }
  function nearest(ids) { var b = null, bd = 200; ids.forEach(function (id) { var q = person(id), o = RUN[id], x = o ? o.x : q && q.x, y = o ? o.y : q && q.y, e; if (x == null || x < -50) { return; } e = dist(x * T + 8, y * T); if (e < bd) { bd = e; b = id; } }); return b; }
  function first(k, id) { return [k, function () { var o = RUN[id], q = person(id), z = o && o.mode !== 'gone' ? o : !o && q; return !z ? (o ? [o.x * T + 8, o.y * T - 20] : null) : [z.x * T + 8, z.y * T + 14 - (WOMEN[id] ? 35 : 33)]; }]; }
  var wx = { k: '', said: 0 };
  function weather(dt, s, t) {
    var w = sky(), k, d = s.day, on; if (!w) { setRain(null); if (Object.keys(RUN).length || bare) { allOut(true); LOOK = {}; } bare = window.TEST && !API.auto && wet(); mimiGo(dt, null); wx.k = ''; return; }
    k = d + '|' + w.s; on = !panel(); if (k !== wx.k) { wx = { k: k, said: 0, women: 0 }; if (w.s === 1 && w.t > 3) { allIn(); Object.keys(RUN).forEach(function (id) { RUN[id].mode = 'gone'; }); } }
    if (on) { w.t += dt; }
    if (d === 28) { return dryDay(w, t); }
    if (w.s === 0) {
      setRain(false);
      if (w.t > 1.2 && !wx.women) { wx.women = 1; thunder(.05); sfx('leaves'); }
      if (w.t > 2.4 && !bare) { bare = true; allIn(WOMEN); var q0 = nearest(['mod', 'tang', 'song', 'lane']); if (q0 && near(33 * T, 15 * T, 240, 150)) { bubble('rain-five', head('mod')); } }
      if (w.t > .4 && !wx.said && d >= 12 && d < 22) { wx.said = 1; bubble('rain-me-3', herHead, CLOUD - .6); }
      if (w.t >= CLOUD) { w.s = 1; w.t = 0; save(); }
      return;
    }
    if (w.s === 1) {
      setRain(null); bare = true; mimiGo(dt, w);
      if (w.t < 1 && !wx.in) { wx.in = 1; thunder(.09); allIn(); var id = nearest(Object.keys(WORDS)), l = []; if (id && !(id === 'mod')) { if (d >= 15 && d < 26 && id === 'guest6') { l.push(['rain-me-4', herHead, 1.8]); } l.push(first('rain-' + WORDS[id], id)); } if (hers(d) && d < 12) { l.push(['' + hers(d), herHead]); } else if (d >= 16 && d < 22 && d % 2 === 0) { l.push(['rain-me-5', herHead]); } if (CH.on) { l.push(['rain-mimi-1', function () { return mimi.x < 0 ? over(55 * T + 8, 21 * T - 14)() : head(mimi)(); }]); if (d % 3 === 0) { l.push(['rain-mimi-2', over(55 * T + 8, 21 * T - 14)]); } } if (l.length && d !== 26) { tell(l); } }
      if (w.t > RAIN && d !== 26) { w.s = 2; w.t = 0; save(); }
      return;
    }
    setRain(false); if (!wx.out) { wx.out = 1; allOut(false); } if (w.t > 9 && bare) { bare = false; }
    if (w.t > 3 && !wx.said) { wx.said = 1; if (!bubs.length && !scene) { if (near(55 * T, 21 * T, 170, 110)) { bubble('rain-over', over(55 * T + 8, 21 * T - 14)); } else if (d % 5 === 1) { bubble('rain-over-me', herHead); } } }
  }
  function dryDay(w, t) {   // day 28: 0 to 3 the cloud comes, 3 to 5.5 it stands still, then it goes
    setRain(false); bare = false;
    if (w.s === 0) {
      if (w.t > 1 && !wx.women) { wx.women = 1; thunder(.05); pl.people.forEach(function (q) { if (!mine(q)) { LOOK[q.id] = 'up'; } }); }
      if (w.t > 1.4 && !wx.said) { wx.said = 1; tell([[near(64 * T, 26 * T, 200, 130) ? 'dry-1' : 'rain-me-3', near(64 * T, 26 * T, 200, 130) ? head('mod') : herHead, 3]]); }
      if (w.t >= 5.5) { w.s = 2; w.t = 0; save(); } return;
    }
    if (!wx.out) { wx.out = 1; [60, 64, 67, 72, 76].forEach(function (m, i) { note(hz(m), i * .14, .05, 1.6); }); }
    if (w.t > 1.6 && !wx.said) { wx.said = 1; mark('dry'); coin('dry'); tell([['dry-2', herHead]].concat(near(65 * T, 28 * T, 200, 130) ? [['dry-3', head('kid1', 27)], ['dry-4', head('mod')]] : [])); }
    if (w.t > 6 && LOOK.joe) { LOOK = {}; }
  }
  // the ground after the rain: puddles on the stone, the boards and the sand, and light that runs over them
  var PUD = null;
  function puddleList() {
    if (PUD) { return PUD; } PUD = []; for (var y = 4; y < 44; y++) { for (var x = 3; x < 77; x++) { var k = pl.tile(x, y), n = h3(x, y); if ('kqn'.indexOf(k) >= 0 ? n > .945 : (k === 'y' || k === 'j') && n > .975) { if (!Town.blocked(x, y) && !Town.blocked(x + 1, y)) { PUD.push([x * T + 12, y * T + 13, Math.floor(h3(y, x) * 3)]); } } } } return PUD;
  }
  function shine(t, s) {
    var w = sky(), a = 0, im = pic('puddles'), i, eve = evening(s); if (s.day > 27) { return; }
    if (eve) { a = .75; } else if (w && w.s === 1) { a = Math.min(.85, w.t / 14); } else if (w && w.s === 2) { a = .85; } else if (!w && wet()) { a = .85; } if (!a || !im) { return; }
    puddleList().forEach(function (q) {
      if (!near(q[0], q[1], 200, 130)) { return; }
      View.queue(-900, function (c) { View.at(c, q[0], q[1]); c.globalAlpha = a; c.drawImage(im, q[2] * 52, 0, 52, 18, -26, -9, 52, 18); if (!eve && w && w.s === 1 || wet()) { var n = (t * 1.3 + q[0] * .37) % 1; c.globalAlpha = a * (1 - n); r(c, -3 - Math.round(n * 7), -1, 6 + Math.round(n * 14), 1, '#f3f5f6'); } c.globalAlpha = 1; View.world(c); });
    });
    // small lights on the wet ground while the sun is back
    if (w && w.s === 2 && w.t < 80 && !STILL) {
      var x0 = Math.floor(View.cam[0] / 24), y0 = Math.floor(View.cam[1] / 20), f = Math.min(1, (80 - w.t) / 20);
      View.queue(-899, function (c) { View.world(c); View.at(c, 0, 0); for (i = 0; i < 150; i++) { var gx = x0 + i % 15, gy = y0 + Math.floor(i / 15), n = h3(gx, gy), p = (t * .45 + n * 7) % 1; if (n < .35 || p > .45) { continue; } var X = gx * 24 + n * 20, Y = gy * 20 + h3(gy, gx) * 16, tl = pl.tile(Math.floor(X / T), Math.floor(Y / T)); if ('kqnyjv'.indexOf(tl) < 0) { continue; } c.globalAlpha = f * Math.sin(p / .45 * 3.14); r(c, Math.round(X * 2), Math.round(Y * 2), 3 + Math.round(n * 6), 1, '#fffbe8'); r(c, Math.round(X * 2) + 2, Math.round(Y * 2) + 2, 2 + Math.round(n * 3), 1, '#cefbfb'); } c.globalAlpha = 1; View.world(c); });
    }
  }
  // the cloud's shadow on the ground: it comes from the left, where the lighthouse is. k: how far its edge is, 0 to 1
  function shadow(t) {
    var w = sky(), k = 0, d = day(); if (!w) { return; }
    if (d === 28) { k = w.s === 0 ? ease(w.t / 3) * .62 : w.s === 2 ? .62 * (1 - ease((w.t + .4) / 2.4)) : 0; if (STILL && w.s === 2) { k = 0; } } else if (w.s === 0) { k = ease(w.t / CLOUD) * 1.12; } else if (w.s === 2 && w.t < 4) { k = -1 - ease(w.t / 4); } if (!k) { return; }
    View.queue(1e8, function (c) {
      View.screen(c); var W = View.W, H = View.H, y, e, back = k < 0, p = back ? -k - 1 : k; if (d !== 28 && !back) { sideCloud = p; }
      for (var i = 0; i < 2; i++) { c.fillStyle = i ? 'rgba(52,44,84,.17)' : 'rgba(52,44,84,.13)'; for (y = 0; y < H; y += 12) { e = Math.round((p * (W + 160) - 90 + Math.sin(y * .021 + 1) * 46 + Math.sin(y * .057 + t * .2) * 20 - i * 34) / 6) * 6; if (back) { if (e < W) { c.fillRect(Math.max(0, e), y, W, 12); } } else if (e > 0) { c.fillRect(0, y, e, 12); } } }
      View.world(c);
    });
  }
  var sideCloud = 0;
  function washLayer() { var a = washNow(); mist = a; if (a < .004) { return; } View.queue(1e9, function (c) { View.screen(c); c.fillStyle = 'rgba(201,197,211,' + a.toFixed(3) + ')'; c.fillRect(0, 0, View.W, View.H); View.world(c); }); }
  function umbrella(i, x, y, left) { frame(pic('umbrellas'), i, 52, 60, x + (left ? -4 : 4), y, false, y + .3, 26); }

  /* ====================================================== 1. a bottle on South Sands: one letter, one word the sea has washed out */
  var BOT = [{ d: 4, w: 'soon', o: ['soon', 'also', 'only'], p: ['bot-1p'] }, { d: 8, w: 'coming', o: ['come', 'coming', 'comes'], p: ['bot-2p'] }, { d: 13, w: 'still', o: ['later', 'still', 'soon'], p: ['bot-3p'] },
    { d: 18, w: 'remember', o: ['remember', 'remembers', 'forget'], p: ['bot-4p'] }, { d: 23, w: 'anybody', o: ['everything', 'nobody', 'anybody'], p: ['bot-5p'] }, { d: 28, w: 'coming', o: ['coming', 'come', 'came'], p: ['bot-6p', 'bot-6q'] }], BX = 60.6, BY = 39.35;
  function bottleHere(s) { var n = times('bottle'); return dayTime(s) && !wet() && n < 6 && s.day >= BOT[n].d && !today('bottle') ? BOT[n] : null; }
  async function bottle() {
    var n = times('bottle'), b = BOT[n], k = 'bot-' + (n + 1), full, i, gap, tx; if (!b) { return; } full = L(k).t; i = full.toLowerCase().lastIndexOf(b.w === 'coming' && n === 5 ? 'coming' : b.w); sfx('splash');
    await card({ quiet: 1, text: 'bot-find', el: function (ca) { var p = el('div', 'p7-note', null, ca); tx = el('div', '', null, p); tx.appendChild(document.createTextNode(full.slice(0, i))); gap = el('span', 'p7-gap', '\u00a0', tx); tx.appendChild(document.createTextNode(full.slice(i + b.w.length))); }, buttons: b.o.map(function (w) { return { t: w }; }),
      body: function (ui) {
        say('bot-find'); ui.buttons(b.o.map(function (w) { return { t: w, stay: async function (e) {
          if (w !== b.w) { e.classList.add('no'); ui.set('bot-no'); say('bot-no'); return; }
          gap.textContent = full.substr(i, b.w.length); gap.style.background = 'none'; sfx('ok'); ui.buttons([{ t: 'OK', q: 1 }]); ui.set([]); await said(k); for (var j = 0; j < b.p.length && !ui.over(); j++) { ui.set(b.p.slice(0, j + 1)); await said(b.p[j]); }
        } }; }));
      } });
    mark('bottle'); coin('bottle');
  }
  spot('bottle', 'A bottle', 1.6, 1.2, function (s) { return bottleHere(s) ? [BX - .8, BY - .6] : null; }, bottle);
  pop({ draw: function (t, s) { if (!bottleHere(s) || !near(BX * T, BY * T, 230, 160)) { return; } var im = prop('bottle'), y = BY * T + (STILL ? 0 : Math.round(Math.sin(t * 1.3)) * .5); stand(im, BX * T, y); glint(BX * T + 2, y - 5, t); } });

  /* ====================================================== 2. the cat with Cook Su's fish: she stops, looks, and runs again; three times */
  var WAY = [[[34, 24.6], [38.4, 25]], [[43.6, 24.8]], [[44.4, 22], [44.6, 18.6]], [[46.3, 18.5]]], KX = 47.6, KY = 19.1, cat = { on: 0, x: 0, y: 0, f: 0, dir: 1 };
  function catDay(s) { return dayTime(s) && s.day >= 5 && s.day < 28 && !wet(); }
  pop({
    self: function (s) { if (!catDay(s) || times('cat') || cat.on || dist(32.5 * T, 25 * T) > 96 || !person('su') || person('su').x < 0) { return false; } catGo(); return true; },
    tick: function (dt, s) {
      if (!cat.on) { return; } if (!catDay(s)) { cat.on = 0; return; } if (panel() || cat.on === 9) { return; }
      if (cat.run) { var q = { x: cat.x, y: cat.y, step: 0 }; if (follow(q, cat.run, cat.i === 3 ? 60 : 104, dt)) { cat.run = null; cat.sit = now(); if (cat.i === 3) { cat.on = 3; } } cat.dir = q.x < cat.x - .001 ? -1 : q.x > cat.x + .001 ? 1 : cat.dir; cat.x = q.x; cat.y = q.y; cat.f += dt * 9; return; }
      var d = dist(cat.x * T, cat.y * T); cat.dir = ET.P.x > cat.x * T ? 1 : -1;
      if (cat.on === 3) { cat.dir = 1; if (d < 44) { cat.on = 9; mark('cat'); tell([['cat-me-3', herHead], .5, ['cat-me-4', herHead]], function () { cat.on = 0; coin('cat'); sfx('meow'); }); } return; }
      if (d < 40 && now() - cat.sit > .5) { cat.i++; cat.run = WAY[cat.i].slice().map(function (p) { return p.slice(); }); sfx('meow'); if (cat.i === 2) { bubble('cat-me-2', herHead); } }
    },
    draw: function (t, s) {
      var im = pic('cat'); if (!im) { return; }
      if (times('cat') || cat.on >= 3 || cat.on && cat.i === 3) { if (near(KX * T, KY * T, 230, 160) && !wet()) { stand(pic('kittens'), KX * T, KY * T + 8); } }
      if (cat.on) { var f = cat.run ? Math.floor(cat.f) % 2 : cat.on === 9 ? 4 : 2; shade(cat.x * T, cat.y * T + 9, 12); frame(im, f, 38, 28, cat.x * T, cat.y * T + 8, cat.dir < 0); return; }
      if (times('cat') && dayTime(s) && !wet() && near(KX * T, KY * T, 230, 160)) { frame(im, STILL || t % 5 > 1.2 ? 3 : 4, 38, 28, KX * T - 23, KY * T + 9); }
    }
  });
  function catGo() { cat = { on: 1, i: 0, x: 33.6, y: 24.4, dir: 1, f: 0, run: WAY[0].map(function (p) { return p.slice(); }) }; sfx('meow'); tell([['cat-su-1', head('su'), 2.2], ['cat-me-1', herHead]]); }
  MINE.su = function () { if (!times('cat') || times('catsu')) { return false; } mark('catsu'); tell([['cat-me-5', herHead], ['cat-su-2', head('su')]], function () { coin('catsu'); }); return true; };

  /* ====================================================== 3. the gull and the ice cream; a few days later he comes back to pay */
  var gull = { on: 0 }, GX = 56 * T + 8, GY = 31 * T + 14;
  function gullStage(s) { return !dayTime(s) || wet() || s.day > 27 || !person('guest6') || person('guest6').x < 0 ? 0 : !times('gull') ? (s.day >= 7 ? 1 : 0) : !times('gullpay') && s.day >= (mem().day.gull | 0) + 3 ? 2 : 0; }
  function gullGo(n) {
    gull = { on: n, m: 'fly', x: GX - 210, y: GY - 120, t: 0 };
    if (n === 1) { tell([['gull-1', head('guest6')]]); }
  }
  pop({
    self: function (s) { var n = gullStage(s); if (!n || dist(GX, GY) > 104) { return false; } gullGo(n); return true; },
    tick: function (dt, s) {
      if (!gull.on) { return; } if (panel()) { return; } if (!dayTime(s)) { gull.on = 0; return; } gull.t += dt; var X = GX - 15, Y = GY - 13, sp = 150 * dt, dx, dy, d;
      if (gull.m === 'fly' && (gull.on === 2 || gull.t > 1.6)) {
        dx = X - gull.x; dy = Y - gull.y; d = Math.hypot(dx, dy); if (d < sp) { gull.x = X; gull.y = Y; gull.m = 'here'; gull.t = 0; sfx('chirp'); if (gull.on === 1) { tell([['gull-2', head('guest6'), 1.6]]); } else { gull.y = GY - 1; tell([['gull-5', herHead], function () { gull.coin = 1; sfx('coin'); }, ['gull-6', head('guest6')], ['gull-7', head('guest6')]], function () { gull.m = 'off'; gull.t = 0; mark('gullpay'); coin('gullpay'); }); } } else { gull.x += dx / d * sp; gull.y += dy / d * sp; }
      } else if (gull.m === 'here' && gull.on === 1 && gull.t > .45) { gull.m = 'off'; gull.t = 0; gull.cone = 1; mark('gull'); sfx('chirp'); setTimeout(function () { if (!panel() && live()) { tell([['gull-3', herHead], ['gull-4', head('guest6')]], function () { coin('gull'); }); } }, 1300); }
      else if (gull.m === 'off') { gull.x -= 118 * dt; gull.y -= 62 * dt; if (gull.t > 3.4) { gull.on = 0; } }
    },
    draw: function (t, s) {
      if ((gullStage(s) === 1 || gull.on === 1 && !gull.cone) && near(GX, GY, 220, 150)) { stand(pic('cone'), GX - 7, GY + .3, 24); }
      if (gull.coin && (gull.on === 2) && window.Pix) { View.queue(GY + 1, function (c) { View.at(c, GX - 24, GY + 2); r(c, -3, -4, 6, 5, '#a95a25'); r(c, -2, -4, 4, 4, '#e0bd75'); r(c, -2, -4, 2, 2, '#fafdde'); View.world(c); }); }
      if (!gull.on) { return; } var fly = gull.m !== 'here', left = gull.m === 'off', f = fly ? 1 + Math.floor(t * 7) % 2 : gull.on === 2 && Math.floor(t * 2) % 3 === 0 ? 3 : 0;
      if (gull.on === 1 && gull.m === 'here') { f = 1 + Math.floor(t * 9) % 2; } frame(pic('gull'), f, 40, 32, gull.x, gull.y, !left, 1e6); if (gull.cone && left) { var im = pic('cone'); if (im) { View.queue(1e6 + 1, function (c) { View.at(c, gull.x - 9, gull.y - 6); c.drawImage(im, -7, -8); View.world(c); }); } }
      if (fly) { shade(gull.x, GY + 10, 9); }
    }
  });

  /* ====================================================== 4. Dev's old phone: it only has one song */
  var TUNE = [60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 0, 64, 65, 67, 0], tune = { on: 0 }, PX = 32 * T, PY = 33.7 * T;
  function tuneDay(s) { return dayTime(s) && !wet() && s.day >= 10 && s.day <= 25; }
  function ringing(t) { return tune.on || (t + 3) % 14 < 4.6; }
  function tuneGo() {
    tune.on = 1; TUNE.forEach(function (m, i) { if (m) { note(hz(m + 24), i * .28, .035, .22, 'square'); } });
    tell(times('tune') ? [['tune-4', herHead], ['tune-5', over(PX + 28, PY - 40)]] : [['tune-1', over(PX + 28, PY - 40)], ['tune-2', herHead], ['tune-3', over(PX + 28, PY - 40)], ['tune-4', herHead], ['tune-5', over(PX + 28, PY - 40)]], function () { tune.on = 0; mark('tune'); coin('tune'); });
  }
  spot('phone', 'An old phone', 1.8, 1.3, function (s) { return tuneDay(s) && !tune.on ? [PX / T - .9, PY / T - .5] : null; }, tuneGo);
  pop({
    self: function (s) { if (!tuneDay(s) || times('tune') || dist(PX, PY) > 70) { return false; } tuneGo(); return true; },
    draw: function (t, s) {
      if (!tuneDay(s) || !near(PX, PY, 220, 150)) { return; } var im = pic('oldphone'), on = ringing(t), j = on && !STILL ? Math.round(Math.sin(t * 38)) : 0; if (!im) { return; }
      View.queue(PY, function (c) { View.at(c, PX, PY); View.oval(c, 0, -1, 15, 3, .28); c.drawImage(im, 4, 4, 52, 26, -15 + j, -17 - (on && !STILL ? Math.abs(Math.round(Math.sin(t * 9) * 2)) : 0), 32, 16);
        if (on && !STILL) { [0, 1, 2].forEach(function (i) { var k = (t * .55 + i / 3) % 1, x = -8 + i * 9 + Math.round(Math.sin(k * 7 + i) * 3), y = -20 - Math.round(k * 30); c.globalAlpha = 1 - k; r(c, x, y, 4, 3, '#1f2755'); r(c, x + 3, y - 7, 1, 8, '#1f2755'); r(c, x + 4, y - 7, 3, 2, '#1f2755'); }); c.globalAlpha = 1; } View.world(c); });
    }
  });

  /* ====================================================== 5. the card in the ticket hut's window, and the cards behind it */
  var CARDS = [['NEXT FERRY', 'SOON'], ['NEXT FERRY', 'VERY SOON'], ['NEXT FERRY', 'TODAY? (MAYBE)'], ['NEXT FERRY', 'SOON. SORRY.'], ['TEA', 'AT FOUR']];
  function cardsDay(s) { return dayTime(s) && !wet() && s.day >= 3 && s.day < 28; }
  async function cards() {
    var i = 0, flip = -9; sfx('page');
    await card({ quiet: 1, text: 'card-1', w: 132, h: 96, pic: function (c, t) {
      r(c, 0, 0, 132, 96, '#2c4768'); r(c, 0, 0, 132, 5, '#4b8ad1'); for (var y = 14; y < 96; y += 12) { r(c, 0, y, 132, 1, '#1f2755'); } var im = pic('signs'), n, q; if (!im) { return; }
      for (n = 4; n > i; n--) { c.drawImage(im, n * 120, 0, 120, 76, 6 + (n - i > 2 ? 2 : n - i), 10 + (n - i > 2 ? 2 : n - i) * 2, 120, 76); } c.drawImage(im, i * 120, 0, 120, 76, 6, 10, 120, 76);
      if (t - flip < .3) { r(c, 6, 10, 120, Math.round(76 * (1 - (t - flip) / .3)), '#fbf9eb'); } q = CARDS[i]; View.pixText(c, q[0], 66, 32, 1, '#2f5d73'); View.pixText(c, q[1], 66, 56, q[1].length > 9 ? 1 : 2, i === 4 ? '#23584b' : '#b52e2b'); clock = t;
    }, buttons: [{ t: 'OK', q: 1 }], body: function (ui) {
      say('card-1'); function row() { ui.buttons((i < 4 ? [{ t: 'Look under it', stay: function () { i++; flip = clock; sfx('page'); ui.set('card-' + (i + 1)); say('card-' + (i + 1)); row(); } }] : []).concat([{ t: 'OK', q: 1 }])); } row();
    } });
    mark('cards'); coin('cards');
  }
  var clock = 0; spot('cards', 'The ferry card', 1.7, 1, function (s) { return cardsDay(s) ? [45.7, 33] : null; }, cards);
  pop({ draw: function (t, s) { if (cardsDay(s) && !times('cards') && near(46.6 * T, 32.6 * T, 220, 150)) { glint(46.9 * T, 32.2 * T, t); } } });

  /* ====================================================== 6. the children ask her name. Every day. */
  function kidsOut(s) { var a = person('kid1'); return dayTime(s) && !wet() && s.day < 28 && a && a.x > 0 && (!SI.cast.kid1 || s.day > 2); }
  function kidsGo() {
    var d = day(), n = times('kids'), k = d >= 22 ? 'f' : d === 20 || d === 21 ? 'e' : ['a', 'b', 'c', 'd'][n < 4 ? n : 1 + n % 3], who = { a: ['kid1', 'kid1'], b: ['kid1', 'kid2'], c: ['kid2', 'kid2'], d: ['kid1', 'kid1'], e: ['kid1', ''], f: ['kid2', 'kid1'] }[k], l = [['kid-' + k + '1', head(who[0], 27)], ['kid-' + k + '2', herHead]];
    if (k === 'e') { l.push(1.6); } l.push(['kid-' + k + '3', who[1] ? head(who[1], 27) : herHead]);
    tell(l, function (cut) { if (cut) { return; } mark('kids'); coin('kids'); if (k === 'f') { mem().sand = 1; coin('sand'); } });
  }
  pop({ self: function (s) { if (!kidsOut(s) || today('kids') || (s.day >= 22 && mem().sand) || Math.min(dist(63.5 * T, 37.6 * T), dist(60.5 * T, 37.6 * T)) > 66) { return false; } kidsGo(); return true; },
    draw: function (t, s) { var im = pic('sandname'); if (im && s.day >= 22 && near(62 * T, 39 * T, 230, 150)) { View.queue(-890, function (c) { View.at(c, 63.6 * T, 36.2 * T); c.drawImage(im, -52, -34); View.world(c); }); } } });

  /* ====================================================== 7. Ken's photos on their string */
  async function photos() {
    var i = 0;
    await card({ quiet: 1, name: 'Ken', text: 'ken-1', w: 124, h: 92, vw: 46, vh: 80, pic: function (c) { var im = pic('photos'); if (im) { c.drawImage(im, i * 124, 0, 124, 92, 0, 0, 124, 92); } }, body: function (ui) {
      async function show() {
        ui.set('ken-' + (i + 1)); ui.buttons((i < 3 ? [{ t: 'Next photo', stay: function () { i++; sfx('page'); show(); } }] : [{ k: 'ken-q', stay: async function () { ui.buttons([]); ui.set('ken-a'); await said('ken-q'); await said('ken-a'); if (ui.over()) { return; } ui.buttons([{ k: 'ken-r', stay: async function () { ui.buttons([]); await said('ken-r'); if (ui.over()) { return; } ui.set('ken-s'); ui.buttons([{ t: 'Smile!', q: 1, v: 'smile' }]); say('ken-s'); } }]); } }])); say('ken-' + (i + 1));
      } show();
    } }).then(function (v) { if (v === 'smile') { flash = now(); note(2400, 0, .05, .05, 'square'); note(1200, .09, .05, .06, 'square'); } });
    mark('photos'); coin('photos');
  }
  var flash = -9; (function () {
    var p = pl.spots.filter(function (q) { return q.id === 'photostring'; })[0], was; if (!p) { return; } was = p.act; Object.defineProperty(p, 'act', { configurable: true, enumerable: true, get: function () { var s = S(); return s && s.day >= 12 && s.day < 30 ? photos : was; }, set: function (v) { was = v; } });
  })();
  pop({ draw: function (t, s) { if (s.day >= 12 && s.day < 28 && !times('photos') && dayTime(s) && near(71 * T, 16 * T, 220, 150)) { glint(71.6 * T, 15.6 * T, t); } var k = t - flash; if (k < .5) { View.queue(2e9, function (c) { View.screen(c); c.fillStyle = 'rgba(255,253,240,' + (1 - k / .5).toFixed(2) + ')'; c.fillRect(0, 0, View.W, View.H); View.world(c); }); } } });

  /* ====================================================== 8. a slip in the wind: out of the inn's window, down into the lane */
  var SLIPS = [{ d: 11, to: [42.6, 25.6], month: 'March' }, { d: 16, to: [36.6, 26], month: 'April' }, { d: 21, to: [44.4, 23.4], month: '' }], leaf = { on: 0 };
  function slipDue(s) { var n = times('slip'); return dayTime(s) && !wet() && n < 3 && s.day >= SLIPS[n].d && s.day < 28 && !today('slip') ? SLIPS[n] : null; }
  async function slipRead() {
    var n = times('slip'), b = SLIPS[n], k = 'slip-' + (n + 1), more = n === 2 ? ['slip-3b', 'slip-3c'] : [k + 'b']; if (!b) { return; } leaf.on = 0; sfx('page');
    await card({ quiet: 1, el: function (ca) { var p = el('div', 'p7-note p7-slip', null, ca); if (b.month) { el('small', '', b.month, p); } el('div', '', L(k).t, p); }, body: async function (ui) { if (n === 2) { ui.set(more[0]); await said(more[0]); if (ui.over()) { return; } } await said(k); if (ui.over()) { return; } ui.set(more[more.length - 1]); say(more[more.length - 1]); } });
    mark('slip'); coin('slip');
  }
  spot('slip', 'A piece of paper', 1.6, 1.3, function () { return leaf.on === 2 ? [leaf.b.to[0] - .8, leaf.b.to[1] - .8] : null; }, slipRead);
  pop({
    self: function (s) { var b = slipDue(s); if (!b || leaf.on || dist(40.5 * T, 25 * T) > 100) { return false; } leaf = { on: 1, t: 0, b: b }; bubble('slip-find', herHead); sfx('leaves'); return true; },
    tick: function (dt, s) { if (!leaf.on) { return; } if (!slipDue(s)) { leaf.on = 0; return; } if (leaf.on === 1 && !panel()) { leaf.t += dt / 3.4; if (leaf.t >= 1) { leaf.on = 2; } } },
    draw: function (t) {
      if (!leaf.on) { return; } var im = pic('slip'), e = leaf.b.to, x = e[0] * T, y = e[1] * T; if (leaf.on === 1) { var k = ease(leaf.t), a = 40.8 * T, b = 20.4 * T; x = a + (x - a) * k + Math.sin(leaf.t * 11) * 16 * (1 - k); y = b + (y - b) * k + Math.sin(leaf.t * 15) * 5 * (1 - k); }
      frame(im, leaf.on === 1 ? Math.floor(leaf.t * 13) % 3 : 1, 20, 18, x, y + 4, false, leaf.on === 1 ? 1e6 : null); if (leaf.on === 2) { glint(x, y - 2, t); }
    }
  });

  /* ====================================================== 9. in the evening, from the end of the pier: a small light on the sea. Every week a little nearer */
  function lightStage(s) { return !evening(s) || s.day < 5 || s.day > 29 ? 0 : s.day < 13 ? 1 : s.day < 22 ? 2 : s.day < 28 ? 3 : 4; }
  async function light() {
    var n = lightStage(S()), blink = -9, clk = 0; if (!n) { return; }
    await card({ quiet: 1, text: 'light-' + (n === 3 ? '3a' : n), w: 176, h: 104, vw: 52, vh: 80, pic: function (c, t) {
      clk = t; var im = pic('nightsea'), x = 104, y = 57, R = n, k = t - blink, off = k > 0 && k < 2 && Math.floor(k * 3) % 2 === 0, tw = STILL ? 1 : .8 + Math.sin(t * 2.3) * .2; if (!im) { return; } c.drawImage(im, 0, 0);
      if (!off) { c.globalAlpha = .22 * tw; r(c, x - R * 4, y - R, R * 8 + 1, R * 2 + 1, '#fae488'); r(c, x - R * 2, y - R * 2, R * 4 + 1, R * 4 + 1, '#fae488'); c.globalAlpha = .55 * tw; r(c, x - R, y - R, R * 2 + 1, R * 2 + 1, '#fae488'); c.globalAlpha = 1; r(c, x - (R >> 1), y - (R >> 1), R + (R > 1 ? 1 : 0), R + (R > 1 ? 1 : 0), '#fffbe8');
        for (var i = 0; i < 6 + n * 2; i++) { var w = Math.max(1, Math.round((n + 1) * (1 - i / 16) * (1 + Math.sin(t * 3 + i * 1.7) * .5))); c.globalAlpha = Math.max(.1, .8 - i * .06); r(c, x - w + Math.round(Math.sin(t * 2 + i) * 1.4), 61 + i * 2, w * 2, 1, '#fae488'); } c.globalAlpha = 1; }
      c.drawImage(im, 0, 74, 176, 30, 0, 74, 176, 30);
    }, buttons: [{ t: 'OK', q: 1 }], body: async function (ui) {
      var last = [{ k: 'light-go', q: 1 }]; if (n === 3) { say('light-3a'); ui.buttons([{ k: 'light-3', stay: async function () { ui.buttons([]); await said('light-3'); blink = clk; await wait(2200); if (ui.over()) { return; } ui.set('light-3b'); say('light-3b'); ui.buttons([{ t: 'OK', q: 1 }]); } }]); return; }
      ui.buttons(last); await said('light-' + n); if (ui.over()) { return; } await wait(500); ui.set(['light-' + n, 'light-' + n + 'b']); await said('light-' + n + 'b');
    } });
    mark('light'); coin('light' + n);
  }
  spot('light', 'A small light', 3, 1.4, function (s) { return lightStage(s) && !ET.G.mini ? [38.2, 42.4] : null; }, light);
  pop({ draw: function (t, s) { var n = lightStage(s); if (!n || !near(41 * T, 43 * T, 260, 170)) { return; } View.queue(2e8, function (c) { View.at(c, 48.5 * T, 44.1 * T); View.glow(c, 0, 0, 16 + n * 5, '255,220,130', .5 + Math.sin(t * 2.3) * .12); r(c, -1, -1, 2 + (n > 2 ? 1 : 0), 2 + (n > 2 ? 1 : 0), '#fffbe8'); View.world(c); }); } });

  /* ====================================================== 10. Old Li's cup goes for a walk */
  var cup = { x: 65.6, d: 1, go: 0 }, CY = 9.6;
  function cupDay(s) { return dayTime(s) && !wet() && s.day >= 9 && s.day < 28 && s.day !== 24; }
  function cupGo() { cup = { x: 66.4, d: 1, go: 1 }; tell([['cup-1', head('li')], ['cup-2', herHead], ['cup-3', head('li')], 1.2, ['cup-4', head('li')]], function (cut) { if (!cut) { mark('cup'); coin('cup'); } }); }
  pop({
    self: function (s) { if (!cupDay(s) || times('cup') || dist(66.5 * T, 9.5 * T) > 84) { return false; } cupGo(); return true; },
    tick: function (dt, s) { if (!cupDay(s) || !(cup.go || times('cup')) || panel()) { return; } var k = (now() * .5) % 1; if (k < .6) { cup.x += cup.d * dt * .55; } if (cup.x > 69.6) { cup.d = -1; } if (cup.x < 65.2) { cup.d = 1; } },
    draw: function (t, s) { if (!cupDay(s) || !(cup.go || times('cup')) || !near(cup.x * T, CY * T, 220, 150)) { return; } var mv = (now() * .5) % 1 < .6; shade(cup.x * T, CY * T + 1, 9); frame(pic('cupcrab'), mv && !STILL ? Math.floor(t * 7) % 2 : 0, 26, 22, cup.x * T, CY * T + 1, cup.d < 0); }
  });

  /* ====================================================== 11. Daniel is making something out of the sea's wood (the chair of day 9) */
  function chairDay(s) { return dayTime(s) && !wet() && s.day >= 6 && s.day <= 8; }
  function chairTalk() { bubble('chair-6', head(him)); }
  var him = actor('him', 'si-him', 'bf', 'Daniel', chairTalk);
  pop({
    self: function (s) { if (!chairDay(s) || times('chair') || dist(63 * T, 31 * T) > 84) { return false; } mark('chair'); faceHer(him); tell([['chair-1', head(him)], ['chair-2', herHead], ['chair-3', head(him)], ['chair-4', herHead], ['chair-5', head(him)]], function () { coin('chair'); }); return true; },
    tick: function (dt, s) { if (!chairDay(s)) { away(him); return; } at(him, 61.2, 30.2); if (scene || bubs.length || dist(him.x * T + 8, him.y * T + 14) < 36) { faceHer(him); } else { him.dir = 'right'; } },
    draw: function (t, s) { if (chairDay(s) && near(63 * T, 31 * T, 230, 160)) { stand(pic('halfchair'), 63.3 * T, 31 * T + 2); if (him.dir === 'right' && !STILL && t % 2 < .3) { View.queue(31 * T + 4, function (c) { View.at(c, 62.6 * T, 30 * T); r(c, -3, -4, 1, 3, '#fffbe8'); r(c, 1, -6, 1, 3, '#fffbe8'); r(c, 5, -3, 2, 1, '#fffbe8'); View.world(c); }); } } }
  });

  /* ====================================================== 12. day 26: they stay on the pier in the rain, and the island comes out with umbrellas */
  var CROWD = [['pearl', 37.4, 38.2, 'right', 1], ['su', 37.6, 40.2, 'right', 0], ['bao', 38.4, 41.8, 'up', 2], ['li', 40.9, 41.7, 'up', 0], ['ken', 41, 39.8, 'left', 3], ['dev', 40.9, 37.9, 'left', 3], ['conch', 39.6, 42.3, 'up', 1]], group = CROWD.map(function (q) { var a = actor('u-' + q[0], '', q[0], SI.cast[q[0]].name); Object.defineProperty(a, 'who', { enumerable: true, get: function () { return SI.sheet(q[0]); } }); return a; });
  function crowdOn(s) { var w = sky(); return s.day === 26 && w && w.s === 1 && w.t > 1.5; }
  pop({
    self: function (s) { if (!crowdOn(s) || times('umb') || dist(39.5 * T, 39.5 * T) > 70) { return false; } mark('umb'); tell([['umb-pearl', head(group[0])], ['umb-su', head(group[1])], ['umb-li', head(group[3])], ['umb-joe', head('joe')], ['umb-me', herHead]], function () { coin('umb'); }); return true; },
    tick: function (dt, s) { var on = crowdOn(s); CROWD.forEach(function (q, i) { if (on) { at(group[i], q[1], q[2], q[3]); } else if (group[i].x > 0) { away(group[i]); } }); },
    draw: function (t, s) { if (!crowdOn(s)) { return; } CROWD.forEach(function (q, i) { umbrella(q[4], q[1] * T + 8, q[2] * T + 14, q[3] === 'right'); }); var j = person('joe'); if (j && j.x > 0) { umbrella(2, j.x * T + 8, j.y * T + 14); } if (dist(39.5 * T, 40 * T) < 60) { umbrella(1, ET.P.x, ET.P.y); } }
  });

  // starts one now, for the checks and the pictures
  var START = { bottle: bottle, cat: catGo, gull: function () { gullGo(1); }, gullpay: function () { gullGo(2); }, tune: tuneGo, cards: cards, kids: kidsGo, photos: photos, slip: function () { leaf = { on: 1, t: 0, b: SLIPS[Math.min(2, times('slip'))] }; }, read: slipRead, light: light, cup: cupGo };

  /* ---------- the people the map already has ---------- */
  var hooked = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === hooked) { return; } var orig = Visits.person;
    hooked = Visits.person = async function (q) { if (q && S() && live()) { if (q._p7 !== undefined) { return q._p7 ? q._p7(q) : null; } if (MINE[q.id] && await MINE[q.id](q)) { return; } } return orig.apply(this, arguments); };
  }
  function director(dt, s, t) {
    var k = s.day + '|' + s.phase; if (k !== tKey) { tKey = k; T0 = now(); PUD = null; } if (!may()) { return; }
    for (var i = 0; i < POPS.length; i++) { if (POPS[i].self && POPS[i].self(s, t)) { began(); return; } }
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0, clean = true;
  function tidy() { if (clean) { return; } clean = true; if (bubs.length || scene) { clearBubs(); } if (window.SIProps && SHUT.v != null) { SHUT.v = null; SIProps.rain = null; } }
  function gone(p) { return p.x < -200; }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    try {
      clean = false; hook(); var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))); lastT = t;
      if (o.scene !== 'out') { bubbles(); return base.call(this, c, o); }
      weather(dt, s, t); if (!panel()) { runners(dt); } POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); director(dt, s, t); bubbles();
      var ppl = (o.people || []).filter(function (p) { return !gone(p); });
      Object.keys(RUN).forEach(function (id, i) { var q = RUN[id]; if (q.mode !== 'gone') { ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 51 + i }); } });
      acts.forEach(function (q, i) { if (q.x > -50 && (q.own || !ppl.some(function (p) { return p.who === q.who && Math.abs(p.x - q.x * T - 8) < 5 && Math.abs(p.y - q.y * T - 14) < 5; }))) { ppl = ppl.filter(function (p) { return !(q.own && p.who === q.who && Math.abs(p.x - q.x * T - 8) < 5 && Math.abs(p.y - q.y * T - 14) < 5); }); ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 31 + i }); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) {
        if (o.under) { o.under(cc); } shine(t, s); POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } });
        Object.keys(RUN).forEach(function (id) { var q = RUN[id], X = q.x * T + 8, Y = q.y * T + 14; if (q.mode === 'gone') { return; } if (q.um >= 0 && wet()) { umbrella(q.um, X, Y); } if (q.carry && q.mode === 'in') { frame(pic('bundle'), 0, 30, 20, X + (q.dir === 'left' ? -4 : 4), Y, q.dir === 'left', Y + (q.dir === 'up' ? -.2 : .2), 18); } });
        if (CH.on === 2) { var im = prop('chairs-stacked'), X = mimi.x * T + 8, Y = mimi.y * T + 14; if (im) { View.queue(Y + (mimi.dir === 'up' ? -.2 : .2), function (c2) { View.at(c2, X + (mimi.dir === 'left' ? -7 : 7), Y); c2.drawImage(im, 0, 0, 44, 46, -17, -46, 34, 36); View.world(c2); }); } }
        if (wet() && dayTime(s) && RUN.joe === undefined && person('joe') && person('joe').x > 0 && s.day !== 26) { var j = person('joe'); umbrella(2, j.x * T + 8, j.y * T + 14); }
        shadow(t); washLayer(); View.world(cc);
      } });
    } catch (e) { if (!API.err) { API.err = e; console.error("July's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  function act(id) { var p = pl.spots.filter(function (q) { return q.id === 'pop7-' + id; })[0]; return p && p.act(); }
  API = window.SunnyPops = {
    auto: false, hold: false, err: null, wash: function () { return mist; }, may: may,
    rain: function (stage, t) { var w = mem().rain; w.d = day(); w.s = stage | 0; w.t = t || 0; wx.k = ''; if (!stage) { allOut(true); } }, sky: sky,
    start: function (id) { return START[id] ? START[id]() : act(id); }, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); },
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; }, spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    state: function () { return { wash: +mist.toFixed(3), rain: mem().rain, bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, bare: bare, cat: cat.on ? [cat.on, cat.i, +cat.x.toFixed(1), +cat.y.toFixed(1)] : 0, running: Object.keys(RUN).filter(function (k) { return RUN[k].mode !== 'gone'; }), inside: Object.keys(RUN).filter(function (k) { return RUN[k].mode === 'gone'; }).length, n: mem().n, people: acts.filter(function (q) { return q.x > -50; }).map(function (q) { return [q.id, +q.x.toFixed(1), +q.y.toFixed(1)]; }) }; }
  };
})();

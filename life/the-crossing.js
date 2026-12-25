/* EnglishTown: what happens by itself in The Crossing in November (plans/11-november/pop-ups.md is the design).
   Fourteen small scenes (a cart with nobody pushing it, a parrot who repeats the last guest, a tea break of three seconds ...)
   and the family's telephone calls on the three Sundays.
   Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them. The first time she sees one to
   the end she gets one coin. Rules kept in one place: may() and director() below.
   Only while November is the month being played (CX_PEOPLE.live()), she is in the hotel, and her work of the day is not done.
   Every word is a row of curriculum/lines/11-popups.csv (pop-m11-<key>) or, for the calls, of 11-evening.csv (msg-m11-d14-1 ...),
   built by curriculum/build-lines.js. A scene whose words are missing never starts. No Chinese here.
   How: World.draw is wrapped (like life/sunny-island.js): my own people go into the frame's list, things are drawn with View.queue.
   One scene at a time (`run`). Whatever opens (a room, a lesson, a mini-game, a menu, the evening) ends it at once: cut() puts
   everything back, and she may meet it once more later.
   Pictures: assets/world/nov-popup-*.png (tools/draft/november/popups.py), the map's own things and the people's own sheets.
   Save: S.pop11 = {n, day, coin, cut}, added when missing.
   Under ?test=1 nothing starts by itself (CrossPops.auto = true turns that on).
   window.CrossPops: {auto, hold, start(id), close(), lines(), spots(), state(), err}. Plain script, offline. */
(function () {
  'use strict';
  var pl = window.Places && Places.get && Places.get('the-crossing'), Pix = window.Pix, CX = window.CX;
  if (!pl || !CX || !Pix || !window.World || !World.draw || !window.View || !window.Actors || !window.CX_PEOPLE || !CX_PEOPLE.live) { return; }
  var T = 16, r = Pix.r, API, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // sheets from other months that visit for a moment
  if (Actors.world && Actors.WHO) { Actors.world(11, ['chu-guard'].filter(function (s) { return !Actors.WHO[s]; })); }

  /* ---------- small helpers (the same names as in life/sunny-island.js) ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop11)) { s.pop11 = {}; } ['n', 'day', 'coin', 'cut'].forEach(function (k) { if (!obj(s.pop11[k])) { s.pop11[k] = {}; } }); return s.pop11; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function times(id) { return mem().n[id] | 0; }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function count() { var m = mem().day, n = 0; Object.keys(m).forEach(function (k) { if (m[k] === day() && k !== 'call' && k.indexOf('ring') !== 0) { n++; } }); return n; }   // how many she has met today
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function live() { return CX_PEOPLE.live() && !!window.Town && Town.place === 'the-crossing' && !!window.ET && !!ET.P; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(ET.P.x - x) < (w || 250) && Math.abs(ET.P.y - y) < (h || 170); }
  function inBox(x0, y0, x1, y1) { var x = ET.P.x / T, y = ET.P.y / T; return x >= x0 && x <= x1 && y >= y0 && y <= y1; }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function pic(n) { return View.img('assets/world/nov-popup-' + n + '.png'); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var TX = null, NAMES = { laowu: 'Lao Wu', cxmum: 'Mum', bf: 'Daniel', khdad: '' };
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { var id = q.id || '', o = { v: q.who, t: q.line || q.answer || '', me: !q.line }; if (id.indexOf('pop-m11-') === 0) { TX[id.slice(8)] = o; } else if (id.indexOf('msg-m11-') === 0) { TX[id] = o; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function has(keys) { return keys.every(function (k) { return !!L(k).t; }); }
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
  function ding() { note(hz(88), 0, .05, 1.1); note(hz(100), 0, .02, .6); }
  function dong() { note(hz(48), 0, .1, 2.2, 'triangle'); note(hz(60), 0, .05, 1.4); note(hz(67), .02, .02, 1); }
  function ring() { for (var i = 0; i < 14; i++) { note(hz(i % 2 ? 86 : 90), i * .05, .03, .09, 'triangle'); } for (i = 0; i < 14; i++) { note(hz(i % 2 ? 86 : 90), .95 + i * .05, .03, .09, 'triangle'); } }
  function tick(i) { note(1500 + (i % 3) * 180, 0, .02, .04, 'square'); }

  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.p11-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p11-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center;text-wrap:balance}' +
    '.p11-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.p11-bub.me{background:#fff}' +
    '.p11-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p11-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:3px solid #2b161b;outline:2px solid #2bbcbf;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p11-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}' +
    '.p11-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p11-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,22px)}.p11-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25;text-wrap:balance}.p11-tx.me{color:#2c4768}' +
    '.p11-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.p11-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;min-width:44px;cursor:pointer;text-align:left}.p11-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.p11-b.q{background:#23584b;color:#fff8e4}.p11-b.no{opacity:.4;text-decoration:line-through}' +
    '.p11-note{flex:none;position:relative;box-sizing:border-box;width:clamp(190px,37cqw,420px);min-height:clamp(140px,48cqh,310px);display:flex;align-items:center;padding:1.1em 1.2em;font-weight:700;font-size:clamp(16px,5.2cqh,30px);line-height:1.35;color:#2c4768;border:2px solid #2b161b;background:#fffaf0;' +
    'background-image:linear-gradient(115deg,#0000 49.6%,rgba(74,101,123,.32) 49.6% 50.4%,#0000 50.4%),linear-gradient(65deg,rgba(124,191,231,.22) 0 32%,#0000 32%),linear-gradient(295deg,rgba(124,191,231,.22) 0 32%,#0000 32%)}'; // a page that was a plane: the folds still show
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [], scene = null, cardOn = null, cardEnd = null, lastSelf = -99, T0 = 0, lastPanel = -9, tKey = '', acts = [], POPS = [], run = null;
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p11-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, secs) {
    var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'p11-bub' + (l.me ? ' me' : ''), l.t, y), b = { k: k, e: e, at: at, end: now() + (secs || Math.max(2.4, l.t.split(' ').length * .42 + 1.1)) }; fit(e); bubs.push(b); seat(b); say(k); return b;
  }
  // two lines: the paper is only as wide as the words on it
  function fit(e) { var g = document.createRange(), w = 0, b; g.selectNodeContents(e); b = g.getClientRects(); if (b.length < 2) { return; } Array.prototype.forEach.call(b, function (q) { w = Math.max(w, q.width); }); if (w) { e.style.boxSizing = 'content-box'; e.style.width = Math.ceil(w) + 1 + 'px'; } }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function saying(k) { return bubs.some(function (b) { return b.k === k; }); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!cv || !y) { drop(b); return; } if (!p) { b.e.style.visibility = 'hidden'; return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -40 || x > W + 40 || t < -90 || t > y.clientHeight + 90) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(left, w), Math.min(y.clientHeight - 14, t))) + 'px';
    b.e.style.setProperty('--tip', Math.round(Math.max(12, Math.min(w - 12, x - left + w / 2))) + 'px');
  }
  // the hearts, coins and buttons along the top edge: a bubble stays under them
  function roof(x, w) { var st = stage().getBoundingClientRect(), low = 0; document.querySelectorAll('#stage > .hud, #stage .tools, #stage .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width && b.top < st.top + 60 && b.right - st.left > x - w / 2 && b.left - st.left < x + w / 2) { low = Math.max(low, b.bottom - st.top); } }); return low; }
  // a little scene, one thing after another: [key, at, seconds?] a bubble, a number (a pause), a function, or {w: who, to: [[x, y] ...], sp} a walk
  function tell(list, end) { bubs.slice().forEach(drop); scene = { l: list.slice(), end: end }; }
  function bubbles() {
    var t = now(); bubs.slice().forEach(function (b) { if (t > b.end) { drop(b); } else { seat(b); } });
    if (scene && !scene.walk && !bubs.length && t > (scene.hold || 0)) { var n = scene.l.shift(), f; if (n === undefined) { f = scene.end; scene = null; if (f) { f(); } } else if (typeof n === 'number') { scene.hold = t + n; } else if (typeof n === 'function') { n(); } else if (n.w) { scene.walk = { w: n.w, sp: n.sp, to: n.to.slice() }; } else { bubble(n[0], n[1], n[2]); } }
  }

  /* card({name, text: key(s), pic: fn(c, t), w, h, vw, vh, el: fn(card) instead of a picture, buttons: [{k: key | t: text, v,
     stay: fn(button), q: the closing one}], body(ui)}) -> the value of the button she taps. Fits a 568 by 320 phone. */
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, tx, nm, row, all = [], done = false, raf = 0, t0 = performance.now(), b0 = t0; if (!st) { res(null); return; }
      bubs.slice().forEach(drop); scene = null; var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p11-shade', null, st); ca = el('div', 'p11-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1; cv.width = o.w; cv.height = o.h;
        var k = Math.max(dpr, Math.floor(Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px';
        (function paint() { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('November card', e); } } raf = requestAnimationFrame(paint); })();
      }
      side = el('div', 'p11-side', null, ca); nm = el('div', 'p11-nm', '', side); tx = el('div', '', null, side); row = el('div', 'p11-bs', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || (ks.length && NAMES[L(ks[0]).v]) || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'p11-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      function buttons(list) {
        row.textContent = ''; all = []; b0 = performance.now(); list.forEach(function (b) {
          var e = el('button', 'p11-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
          e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - b0 < 350 && !window.TEST) { return; } if (b.k) { say(b.k); } if (b.stay) { b.stay(e); return; } end(b.v === undefined ? b.k || b.t : b.v); };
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
  function actor(id, who) { var q = { id: 'pop11-' + id, who: who, x: -99, y: -99, dir: 'down', step: 0, moving: false }; acts.push(q); return q; }
  function away(q) { q.x = q.y = -99; q.moving = false; }
  function at(q, x, y, dir) { q.x = x; q.y = y; q.moving = false; if (dir) { q.dir = dir; } }
  var KNOWN = {};
  function person(id) { var q = KNOWN[id] || (KNOWN[id] = pl.people.filter(function (p) { return p.id === id; })[0]); return q && q.x > -50 ? q : null; }
  function head(id, up) { return function () { var q = typeof id === 'string' ? person(id) : id; return !q || q.x < -50 ? null : [q.x * T + 8, q.y * T + 14 - (up || 33)]; }; }
  function herHead() { return [ET.P.x, ET.P.y - (S().carry ? 38 : 32)]; }
  function over(x, y) { return function () { return [x, y]; }; }
  function atDoor() { return (pl.B || []).some(function (b) { return b.dy > 0 && Math.abs(b.dx * T + 8 - ET.P.x) < 22 && Math.abs(b.dy * T + 10 - ET.P.y) < 18; }); }
  function may() { var t = now(); return (API.auto || !window.TEST) && !panel() && !run && !bubs.length && t - lastSelf > API.gap && t - T0 > 6 && t - lastPanel > 4 && count() < 2 && !atDoor() && !ET.G.bf; }
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  function follow(q, path, sp, dt) { if (!path || !path.length) { q.moving = false; return true; } if (step(q, path[0][0], path[0][1], sp, dt)) { path.shift(); if (path.length) { q.moving = true; } } return !path.length; }
  function faceHer(q) { var dx = ET.P.x - (q.x * T + 8), dy = ET.P.y - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // a spot that is only there while where(s) gives [x, y] in tiles. Mine come before the map's.
  function spot(id, label, w, h, where, act) {
    var p = { id: 'pop11-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() && dayTime(s) ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  // frame f of a strip, its bottom middle at (x, y) in map units; lift in picture pixels
  function frame(im, f, w, h, x, y, flip, q, lift) { if (!im) { return; } View.queue(q == null ? y : q, function (c) { View.at(c, x, y); c.save(); if (flip) { c.scale(-1, 1); } c.drawImage(im, f * w, 0, w, h, -(w >> 1), -h - (lift || 0), w, h); c.restore(); View.world(c); }); }
  function paint(y, fn) { View.queue(y, function (c) { c.save(); fn(c); c.restore(); View.world(c); }); }
  function shade(x, y, rx) { View.queue(y - 1, function (c) { View.at(c, x, y); View.oval(c, 0, -1, rx, Math.max(2, rx >> 2), .25); View.world(c); }); }
  // one small star of light now and then, so a small thing can be found
  function glint(x, y, t) { var k = (t * .8 + x * .13) % 1.9; if (k > .5 || STILL) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); var n = k < .12 || k > .38 ? 1 : k < .2 || k > .3 ? 3 : 4; r(c, -n, 0, n * 2 + 1, 1, '#fffbe8'); r(c, 0, -n, 1, n * 2 + 1, '#fffbe8'); View.world(c); }); }

  /* ---------- one pop-up ----------
     pop({id, days: [first, last] or a list, keys: the words it needs, self(s, t): true when she is in the right place,
          go(): it starts, tick(dt, s, t), draw(t, s): only while it runs, idle(t, s): while it still waits for her,
          stop(): puts everything back; called at its end and when it is cut short}) */
  function pop(o) { POPS.push(o); return o; }
  function open(p, s) { var d = s.day | 0; return dayTime(s) && !times(p.id) && (p.days.length === 2 ? d >= p.days[0] && d <= p.days[1] : p.days.indexOf(d) >= 0) && has(p.keys) && !(p.not && p.not(s)); }
  function begin(p) { if (run) { cut(); } run = p; p.t0 = now(); p.from = [ET.P.x, ET.P.y]; mark(p.id); p.go(); }
  function done(id) { var p = run; if (!p || (id && p.id !== id)) { return; } run = null; lastSelf = now(); if (p.stop) { p.stop(); } if (p.coin !== 0) { coin(p.id.indexOf('parrot') === 0 ? 'parrot' : p.id); } }
  // something opened, or the day moved on: everything goes back, and an unfinished scene may come once more
  function cut() {
    var p = run, m; bubs.slice().forEach(drop); scene = null; if (!p) { return; } run = null; lastSelf = now(); if (p.stop) { p.stop(true); }
    m = mem(); if (!p.kept && !(m.cut[p.id] | 0)) { m.cut[p.id] = 1; delete m.n[p.id]; delete m.day[p.id]; }
  }
  // she has walked away: the rest of it would only be voices from another room
  function left() { return !!run && !!run.from && dist(run.from[0], run.from[1]) > 270; }
  function since() { return run ? now() - run.t0 : 0; }

  /* ---------- what the map already has, asked to do something else for a moment ---------- */
  var HIDE = {}, SPIN = { on: 0, a: 0 }, FLIP = null, TEA = 0, WAITER = { t: -9 }, staff = null, hooked = false;
  // one of the map's people steps out for a moment, because he is in my scene
  function hide(id, on) { var q = KNOWN[id] || person(id), w; if (!q) { return; } if (!q._p11) { q._p11 = 1; w = q.when; q.when = function () { return !HIDE[id] && (!w || w()); }; } HIDE[id] = on ? 1 : 0; }
  function isStaff(who) {
    if (!staff) { staff = { cxporter: 1, cxmaid: 1, cxwaiter: 1 }; ['cxcarter', 'cxpat', 'cxpenny', 'cxsec', 'cxhal', 'cxfong', 'cxclerk', 'cxteller', 'cxlily', 'cxcook'].forEach(function (id) { var q = CX_PEOPLE[id]; staff[q && q.sheet || id] = 1; }); }
    return !!staff[who];
  }
  function hook() {
    if (hooked) { return; } hooked = true;
    var D = (window.Props && Props.defs) || {}, door = D['cx-frontdoor'], board = D['cx-board'], a0 = Actors.draw, w0 = window.Alive && Alive.drawWorld;
    if (door && door.draw) { var d0 = door.draw; door.draw = function (c, w, h, o, t) { return d0.call(this, c, w, h, o, (t || 0) + SPIN.a); }; }
    if (board && board.draw) { var b0 = board.draw; board.draw = function (c, w, h, o, t) { return b0.call(this, c, w, h, FLIP ? Object.create(o || {}, { lines: { value: FLIP } }) : o, t); }; }
    // the tea break: whoever works here stands still with a cup, the ones who only pass by too
    Actors.draw = function (c, who, ux, uy, o) {
      if (who === 'cxwaiter') { WAITER.x = ux; WAITER.y = uy; WAITER.t = now(); }
      if (!TEA || !isStaff(who)) { return a0.apply(this, arguments); }
      var f = a0.call(this, c, who, ux, uy, Object.assign({}, o, { moving: false, still: true })), d = (o || {}).dir, im = pic('cup'); if (im && d !== 'up') { View.at(c, ux, uy); c.save(); if (d === 'left') { c.scale(-1, 1); } c.drawImage(im, d === 'left' || d === 'right' ? 5 : 4, TEA === 2 ? -44 : -34); c.restore(); View.world(c); } return f;
    };
    if (w0) { Alive.drawWorld = function () { if (!TEA || !window.UI || UI.isOpen) { return w0.apply(this, arguments); } UI.isOpen = true; try { return w0.apply(this, arguments); } finally { UI.isOpen = false; } }; }
  }
  // a thing of the hotel, its left foot at (x, y) in map units
  function thing(id, x, y, o, q, t, more) { paint(q == null ? y : q, function (c) { View.at(c, x, y); CX.draw(c, id, 0, 0, o, t); if (more) { more(c); } }); }
  function offView(x, y) { return !near(x, y, 215, 150); }

  /* ====================================================== the cart with nobody pushing it (Lobby) */
  var CART = { on: 0 }, cartMan = actor('cartman', 'cxporter');
  // the carts roll along the red carpet and go round her: they never stop her
  function lane(y, dt) { var h = ET.P.y, to = 350; if (Math.abs(ET.P.x - CART.x) < 84 && h > 318 && h < 374) { to = h < 353 ? Math.max(350, h + 21) : h - 22; } return y + Math.max(-60 * dt, Math.min(60 * dt, to - y)); }
  function roll(dt, sp) { CART.x -= sp * dt; CART.y = lane(CART.y, dt); CART.b += sp * dt; }
  function cartDraw(t, on) { if (!CART.on) { return; } var hop = Math.floor(CART.b / 9) % 5 === 0 ? 1 : 0; shade(CART.x, CART.y, 40); thing('cx-cart', CART.x - 24, CART.y - hop * .5, { load: 0 }, null, t, on); }
  pop({
    id: 'cart', days: [2, 5], keys: ['cart-1', 'cart-me', 'cart-2'], self: function () { return inBox(31, 19, 50, 25); },
    go: function () {
      CART = { on: 1, x: Math.min(ET.P.x + 205, 57 * T), y: 350, b: 0, man: 0 }; at(cartMan, (CART.x + 84) / T, 21, 'left');
      var cats = pl.alive && pl.alive.cats, i = day() - 1; if (cats && cats[i]) { CART.cat = cats[i]; CART.ci = i; cats[i] = [-99, -99, 'sleep']; }
      tell([.9, ['cart-1', head(cartMan)], ['cart-me', herHead], ['cart-2', head(cartMan)]], function () { CART.man = 2; });
    },
    tick: function (dt) {
      roll(dt, 46); if (saying('cart-2')) { faceHer(cartMan); } else if (CART.man !== 2 && cartMan.x * T + 8 < ET.P.x + 34) { cartMan.moving = false; } else { step(cartMan, -9, 21, CART.man === 2 ? 60 : 39, dt); cartMan.dir = 'left'; }
      if (CART.man === 2 && (offView(cartMan.x * T, 350) || cartMan.x < 25) && (offView(CART.x, 350) || CART.x < 25 * T)) { done(); }
    },
    draw: function (t) { if (CART.x < 24.5 * T) { return; } cartDraw(t, function (c) { var im = pic('cat'); if (im) { c.scale(-1, 1); c.drawImage(im, t % 3 < .2 ? 38 : 0, 0, 38, 40, -67, -64, 38, 40); } }); },
    stop: function () { away(cartMan); if (CART.cat) { pl.alive.cats[CART.ci] = CART.cat; } CART = { on: 0 }; }
  });

  /* ====================================================== the pirate's parrot, who says what the last guest said
     He sits somewhere else every few days. Each place once; then he flies off. */
  var BIRD = { fly: 0 };
  function bird(f, x, y, flip, q) { var im = pic('parrot'); if (!im) { return; } paint(q, function (c) { View.at(c, x, y); if (flip) { c.scale(-1, 1); } c.drawImage(im, f * 46, 0, 46, 44, f > 2 ? -22 : -18, f > 2 ? -30 : -30, 46, 44); }); }
  function parrot(id, days, perch, self, keys, list) {
    var me = function () { return bubs.some(function (b) { return L(b.k).v === 'bjparrot'; }); };
    function sit(t) { bird(me() && t % .36 < .2 ? 2 : (t + perch[0]) % 3.4 < .14 ? 1 : 0, perch[0], perch[1], perch[2], perch[3]); }
    pop({
      id: 'parrot-' + id, days: days, keys: keys, self: self, go: function () { BIRD.fly = 0; tell(list(over(perch[0], perch[1] - 17)), function () { BIRD.fly = .01; note(1500, 0, .02, .1, 'triangle'); note(1900, .12, .02, .1, 'triangle'); }); },
      tick: function (dt) { if (BIRD.fly) { BIRD.fly += dt; if (BIRD.fly > 3.2) { done(); } } },
      idle: function (t) { if (near(perch[0], perch[1], 230, 170)) { sit(t); } },
      draw: function (t) { if (!BIRD.fly) { sit(t); return; } var k = BIRD.fly, d = perch[2] ? 1 : -1; bird(3 + Math.floor(k * 7) % 2, perch[0] + d * k * k * 32, perch[1] - k * 34, !!perch[2], 1e7); },
      stop: function () { BIRD.fly = 0; }
    });
  }
  parrot('lobby', [3, 7], [612, 293, 1, 320.5], function () { return inBox(36, 19.5, 44.5, 23); }, ['parrot-lobby-1', 'parrot-lobby-2', 'parrot-lobby-3', 'parrot-lobby-me'], function (P) { return [['parrot-lobby-1', P], ['parrot-lobby-2', head('cxcarter')], ['parrot-lobby-3', P], ['parrot-lobby-me', herHead]]; });
  parrot('food', [4, 11], [192, 92, 1, 112.5], function () { return inBox(10, 3, 25, 12) && now() - WAITER.t < .4 && near(WAITER.x, WAITER.y, 130, 90); }, ['parrot-food-1', 'parrot-food-2', 'parrot-food-me'], function (P) { return [['parrot-food-1', P], ['parrot-food-2', function () { return [WAITER.x, WAITER.y - 33]; }], ['parrot-food-me', herHead]]; });
  parrot('bank', [8, 14], [1059, 572, 0, 592.5], function () { return !!person('g-song-m1') && dist(1032, 592) < 84; }, ['parrot-bank-1', 'parrot-bank-2', 'parrot-bank-3', 'parrot-bank-me'], function (P) { return [['parrot-bank-1', head('g-song-m1')], ['parrot-bank-2', P], .4, ['parrot-bank-3', head('g-song-m1')], ['parrot-bank-me', herHead]]; });
  parrot('office', [12, 19], [1014, 144, 1, 176.5], function () { return !!person('cxsec') && dist(1032, 186) < 84; }, ['parrot-office-1', 'parrot-office-2', 'parrot-office-me', 'parrot-office-3'], function (P) { return [['parrot-office-1', P], ['parrot-office-2', head('cxsec')], ['parrot-office-me', herHead], ['parrot-office-3', P]]; });
  parrot('home', [23, 24], [800, 265, 1, 272.5], function () { return !!person('cxclerk') && dist(806, 300) < 84; }, ['parrot-home-1', 'parrot-home-2', 'parrot-home-me'], function (P) { return [['parrot-home-1', head('cxclerk')], ['parrot-home-2', P], ['parrot-home-me', herHead]]; });

  /* ====================================================== the tea break (Lobby), and once more on the last day, for her */
  var crew = [actor('crew1', 'cxporter'), actor('crew2', 'cxmaid'), actor('crew3', 'cxwaiter'), actor('crew4', 'cxporter')], CREW = { go: null, t: 0 };
  function crewStep(dt, sp) { CREW.t += dt; if (TEA) { crew.forEach(function (q) { q.moving = false; }); return; } crew.forEach(function (q, i) { var p = CREW.go && CREW.go[i]; if (p && q.x > -50 && follow(q, p, sp, dt)) { CREW.go[i] = null; } }); }
  function crewOut() { return crew.every(function (q) { return q.x < -50 || offView(q.x * T, q.y * T) || q.x < 25 || q.x > 57; }) || CREW.t > 14; }
  // the bell on the reception desk
  function bell() { ding(); CREW.bell = now(); }
  function bellDraw() { var k = now() - (CREW.bell || -9); if (k > .9) { return; } paint(1e7, function (c) { View.at(c, 649, 299); for (var i = 0; i < 2; i++) { var d = 10 + i * 6 + Math.floor(k * 10) % 2 * 2, h = 4 + i * 4; [-1, 1].forEach(function (m) { var x = m < 0 ? -d - 2 : d; r(c, x - 1, -9 - h, 4, h * 2 + 2, '#1a1420'); r(c, x, -8 - h, 2, h * 2, '#faeb66'); }); } }); }
  function crewStop() { TEA = 0; CREW = { go: null, t: 0 }; crew.forEach(away); }
  pop({
    id: 'tea', days: [6, 13], keys: ['tea-me', 'tea-1'], self: function () { return inBox(34, 19.5, 46.5, 25); },
    go: function () {
      var x = ET.P.x / T; at(crew[0], x + 9, 20.6, 'left'); at(crew[1], x - 9, 21.4, 'right'); at(crew[2], 39.4, 27.6, 'up'); CREW = { t: 0, go: [[[x - 16, 20.6]], [[x + 16, 21.4]], [[39.4, 22.4], [x + 17, 22]]] };
      tell([2.6, function () { bell(); TEA = 1; }, 3, function () { bell(); TEA = 0; }, .5, ['tea-me', herHead], ['tea-1', head('cxcarter')]], function () { CREW.end = 1; CREW.t = 0; });
    },
    tick: function (dt) { crewStep(dt, 44); if (CREW.end && crewOut()) { done(); } }, draw: bellDraw, stop: crewStop
  });
  pop({
    id: 'tea-last', days: [30, 30], keys: ['tea-last-me', 'tea-last'], self: function () { return inBox(34, 19.5, 46.5, 25); },
    go: function () {
      var x = Math.max(36, Math.min(45, (ET.P.x - 8) / T)), y = Math.max(20.4, Math.min(23, (ET.P.y - 14) / T)), at4 = [[x + 4.2, y + .1], [x - 1.9, y + 1.5], [x + 1.9, y + 1.6], [x - 4.4, y]];
      at(crew[0], x + 13, 21, 'left'); at(crew[1], x - 12, 21, 'right'); at(crew[2], x + 11, 21.6, 'left'); at(crew[3], x - 13.5, 20.6, 'right'); CREW = { t: 0, go: at4.map(function (p) { return [p]; }) };
      tell([3.4, function () { crew.forEach(faceHer); CREW.look = 1; bell(); TEA = 2; }, .8, ['tea-last-me', herHead], ['tea-last', head('cxcarter'), 4], 1.4, function () { bell(); TEA = 0; }, .6], function () { CREW.look = 0; CREW.end = 1; CREW.t = 0; CREW.go = [[[x + 18, 21]], [[x - 18, 21.4]], [[x + 18, 22]], [[x - 18, 20.8]]]; });
    },
    tick: function (dt) { crewStep(dt, 52); if (CREW.look) { crew.forEach(faceHer); } if (CREW.end && crewOut()) { done(); } }, draw: bellDraw, stop: crewStop
  });

  /* ====================================================== Mr Li is a pillow (Guest Floors, by the linen trolley) */
  var PILE = { on: 0 }, PX = 634, PY = 222;
  function pile(f) { shade(PX, PY, 22); frame(pic('pillows'), f, 52, 50, PX, PY); }
  pop({
    id: 'pillow', days: [10, 16], keys: ['pillow-1', 'pillow-2', 'pillow-me', 'pillow-3'], self: function () { return !!person('cxfong') && dist(655, 205) < 80; },
    go: function () { var P = over(PX, PY - 27); PILE = { on: 1, f: 0 }; tell([['pillow-1', head('cxfong')], function () { PILE.shake = now(); }, 1, ['pillow-2', P], ['pillow-me', herHead], function () { PILE.f = 2; }, .4, ['pillow-3', P], function () { PILE.f = 0; }], done); },
    idle: function (t) { if (near(PX, PY)) { pile(STILL || t % 5 > .7 ? 0 : Math.floor(t * 9) % 2); } },
    draw: function (t) { pile(PILE.f || (PILE.shake && now() - PILE.shake < 1 ? Math.floor(t * 12) % 2 : 0)); }, stop: function () { PILE = { on: 2, d: day() }; }
  });
  // the heap stays until she looks away
  function pileAfter() { if (PILE.on !== 2 || run) { return; } if (offView(PX, PY) || PILE.d !== day()) { PILE.on = 0; return; } pile(0); }

  /* ====================================================== the turning door (Station Square) */
  var guard = actor('guard', 'chu-guard'), IN = [39.5, 30.8], OUT = [39.5, 33];
  function spin(on) { return function () { SPIN.on = on; if (on) { note(hz(50), 0, .03, .5, 'triangle'); note(hz(52), .3, .03, .5, 'triangle'); } }; }
  pop({
    id: 'door', days: [6, 13], keys: ['door-1', 'door-me-1', 'door-2', 'door-me-2', 'door-3'], self: function () { return inBox(33.5, 32.6, 47, 38.5) && dist(640, 536) > 30; },
    go: function () {
      var G = head(guard, 37), come = [function () { at(guard, IN[0], IN[1], 'down'); }, { w: guard, to: [OUT], sp: 30 }, spin(0), function () { guard.look = 1; }], back = [function () { guard.look = 0; }, spin(1), { w: guard, to: [IN], sp: 34 }, function () { away(guard); }];
      tell([spin(1), .7].concat(come, [['door-1', G], ['door-me-1', herHead]], back, [1.3], come, [['door-2', G], ['door-me-2', herHead], ['door-3', G]], back, [1.2, spin(0)]), done);
    },
    tick: function () { if (guard.look && guard.x > 0) { faceHer(guard); } }, stop: function () { away(guard); guard.look = 0; SPIN.on = 0; }
  });

  /* ====================================================== one red glove in the little lift (Lobby, behind reception) */
  var LIFT = { d: 0 };
  function liftOn(s) { return open(liftPop, s); }
  function liftPic(f) { return function (c) { var im = pic('lift'); if (im) { c.drawImage(im, f * 96, 0, 96, 92, 0, 0, 96, 92); } }; }
  var liftPop = pop({ id: 'lift', days: [7, 21], keys: ['lift-me-1', 'lift-send', 'lift-note', 'lift-me-2'], go: function () {},
    idle: function (t, s) { if (!near(696, 260, 170, 130)) { return; } if (LIFT.d !== s.day && !panel()) { LIFT.d = s.day; ding(); } glint(696, 246, t); } });
  spot('lift', 'Something in the little lift', 1, 1, function (s) { return liftOn(s) ? [43, 17] : null; }, async function () {
    var s = S(); if (!liftOn(s) || cardOn) { return; } if (run) { cut(); } mark('lift'); ding();
    var a = await card({ text: 'lift-me-1', pic: liftPic(0), w: 96, h: 92, buttons: [{ k: 'lift-send', q: 1 }] }); if (!a) { return; }
    var up = function (c, t) { liftPic(2)(c); var im = pic('lift'); if (!im) { return; } var k = API.hold && window.TEST ? 1 : ease((t - .9) / .9), y = Math.round((1 - k) * 50); c.save(); c.beginPath(); c.rect(17, 29, 62, 50); c.clip(); c.drawImage(im, 96 + 17, 29, 62, 50, 17, 29 + y, 62, 50); c.restore(); }; note(hz(45), 0, .05, 1.2, 'triangle'); note(hz(47), .5, .05, 1.2, 'triangle');
    await card({ text: 'lift-note', pic: up, w: 96, h: 92, buttons: [{ k: 'lift-me-2', q: 1 }] }); coin('lift');
  });

  /* ====================================================== not one snowflake (Station Square, under the clock) */
  var sweep = actor('sweep', 'cxporter'), SNOW = { on: 0 }, SX = 45.6, SY = 36.4, HX = SX * T + 8, HY = SY * T + 15;
  function broom(t, still) { var a = still || STILL ? 0 : Math.round(Math.sin(t * 5) * 3), q = sweep; if (q.x < -50) { return; } paint(q.y * T + 14.3, function (c) { var im = pic('broom'); if (im) { View.at(c, q.x * T + 8, q.y * T + 14); c.drawImage(im, 8 + a, -42); } }); }
  pop({
    id: 'snow', days: [9, 27], keys: ['snow-1', 'snow-me', 'snow-2'], cast: [sweep], self: function () { return dist(HX, HY) < 96 && ET.P.y > 34 * T; },
    idle: function (t) { if (near(HX, HY)) { at(sweep, SX, SY, 'down'); broom(t); } else { away(sweep); } },
    go: function () {
      SNOW = { on: 1 }; at(sweep, SX, SY, 'down');
      tell([['snow-1', head(sweep)], .3, function () { dong(); SNOW.shake = now(); }, 1.1, function () { SNOW.fall = now(); }, .5, function () { away(sweep); SNOW.on = 2; note(hz(33), 0, .08, .5, 'triangle'); }, 1.3, ['snow-me', herHead], ['snow-2', over(HX, HY - 26)],
        function () { SNOW.on = 3; at(sweep, SX - .1, SY + .5, 'down'); }, .5, { w: sweep, to: [[SX - .1, 37.3], [40, 36.2], [39.5, 33.2]], sp: 40 }, function () { SPIN.on = 1; }, { w: sweep, to: [IN], sp: 30 }], done);
    },
    draw: function (t) {
      if (SNOW.on === 1) { broom(t, true); } if (SNOW.on === 2) { shade(HX, HY, 20); frame(pic('heap'), 0, 48, 40, HX, HY); } if (SNOW.on === 3) { frame(pic('heap'), 1, 48, 40, HX, HY, false, HY - 6); }
      if (SNOW.fall && SNOW.on === 1) { var k = Math.min(1, (now() - SNOW.fall) / .5), y = HY - 96 + 78 * k * k; frame(pic('heap'), 1, 48, 40, HX, y, false, 1e7); paint(1e7, function (c) { View.at(c, HX, y - 14); for (var i = 0; i < 9; i++) { r(c, -22 + i * 5 + (i % 3), -((i * 7) % 26) - 4, 2 + i % 2, 5 + i % 4, i % 2 ? '#ffffff' : '#dbe6f2'); } }); }
      if (SNOW.shake && SNOW.on === 1 && !STILL) { paint(1e7, function (c) { View.at(c, HX, HY - 96); for (var i = 0; i < 7; i++) { var z = ((now() - SNOW.shake) * 1.6 + i * .17) % 1; r(c, -18 + i * 6, Math.round(z * 60), 2, 2, '#ffffff'); } }); }
    },
    stop: function (short) { away(sweep); SPIN.on = 0; SNOW = { on: short ? 0 : 4, d: day() }; }
  });
  function snowAfter() { if (SNOW.on !== 4) { return; } if (offView(HX, HY) || SNOW.d !== day()) { SNOW = { on: 0 }; return; } frame(pic('heap'), 1, 48, 40, HX, HY, false, HY - 6); }

  /* ====================================================== the harp says bless you (Luggage Hall) */
  var HARP = { t: -9 };
  function his(up) { return function () { var b = pl.BF; return b && b.tx > 0 ? [b.tx * T + 8, b.ty * T + 14 - (up || 33)] : null; }; }
  pop({
    id: 'harp', days: [10, 14], keys: ['harp-1', 'harp-2', 'harp-me', 'harp-3'], self: function () { var p = his()(); return !!p && dist(p[0], p[1] + 33) < 78; },
    go: function () { HARP.t = -9; tell([['harp-1', his()], function () { HARP.t = now(); [72, 76, 79, 84, 88].forEach(function (m, i) { note(hz(m), i * .13, .05, 1.8, 'triangle'); }); }, 1.7, ['harp-2', his()], ['harp-me', herHead], ['harp-3', his()]], done); },
    draw: function () { var k = now() - HARP.t; if (k > 2.6) { return; } paint(1e7, function (c) { View.at(c, 13.6 * T, 18 * T + 10); for (var i = 0; i < 5; i++) { var z = k - i * .16; if (z < 0 || z > 2) { continue; } var x = -34 + i * 13 + Math.round(Math.sin(z * 4 + i) * 3), y = -22 - Math.round(z * 22) - i % 2 * 8; c.globalAlpha = z > 1.5 ? (2 - z) * 2 : 1;
        r(c, x - 5, y - 1, 9, 8, '#1a1420'); r(c, x + 1, y - 14, 4, 18, '#1a1420'); r(c, x + 4, y - 14, 7, 8, '#1a1420'); r(c, x - 4, y, 7, 6, '#fffbe8'); r(c, x + 2, y - 13, 2, 16, '#fffbe8'); r(c, x + 4, y - 13, 4, 3, '#fffbe8'); r(c, x + 7, y - 11, 3, 4, '#fffbe8'); r(c, x - 4, y + 4, 7, 2, '#faeb66'); } c.globalAlpha = 1; }); },
    stop: function () { HARP.t = -9; }
  });

  /* ====================================================== every train goes to Old Street (Platforms) */
  function boardRow(j) { var q = pl.things.filter(function (p) { return p.p === 'cx-board'; })[0], L0 = q && q.lines; return L0 && L0[j] !== undefined ? L0[j] : ''; }
  var HOME = ['2026', 'Old Street', '2'];
  pop({
    id: 'board', days: [11, 26], keys: ['board-me', 'board-1'], self: function () { return !!person('cxwong') && inBox(8, 34, 20.5, 37) && !!boardRow(0); },
    go: function () {
      var on = [], off = []; [0, 1, 2, 3, 4].forEach(function (j) { [0, 1].forEach(function (b) {
        on.push(function () { FLIP = [0, 1, 2, 3, 4].map(function (i) { return i < j || (i === j && b) ? HOME : i === j ? '' : boardRow(i); }); tick(j + b); }, .1);
        off.push(function () { FLIP = [0, 1, 2, 3, 4].map(function (i) { return i < j || (i === j && b) ? boardRow(i) : i === j ? '' : HOME; }); tick(j + b); }, .1); }); });
      tell(on.concat([1, ['board-me', herHead], ['board-1', head('cxwong')], .8], off), done);
    },
    stop: function () { FLIP = null; }
  });

  /* ====================================================== the lights go out (Lobby): everybody holds one from their own century */
  var DARK = { on: 0 }, dcv = null, stamps = {}, NIGHT = [38, 32, 70], OWN = { cxcarter: 0, cxclerk: 0, 'g-tang-2': 1, 'g-tang-monk': 2, 'g-shman2': 4, 'g-song-m4': 2, cxhugh: 3 };
  var gl = [actor('light1', 'chu-guard'), actor('light2', ''), actor('light3', 'cxmaid'), actor('light4', 'cxporter')], GL = [[37.2, 23.2, 'right', 3], [43.2, 23.1, 'left', 5], [34.6, 21, 'right', 1], [46.4, 21.2, 'left', 4]];
  Object.defineProperty(gl[1], 'who', { enumerable: true, get: function () { var q = KNOWN.cxvega || person('cxvega'); return q ? q.who : 'cxvega'; } });
  function glow(f) { // a round pool of light in flat steps, made once for warm and once for cool
    if (stamps[f]) { return stamps[f]; } var R = f > 4 ? 40 : f === 3 ? 58 : 46, to = f > 4 ? [196, 226, 255] : [255, 222, 160], n = 10, cv = document.createElement('canvas'), c, i, y; cv.width = cv.height = R * 2; c = cv.getContext('2d');
    for (i = 0; i < n; i++) { var k = (i + 1) / n, rr = R * (1 - i / n); k = k * (2 - k); c.fillStyle = 'rgb(' + NIGHT.map(function (v, m) { return Math.round(v + (to[m] - v) * k); }) + ')'; for (y = -rr; y < rr; y++) { var w = Math.round(Math.sqrt(Math.max(0, rr * rr - y * y))); c.fillRect(R - w, Math.round(R + y), w * 2, 1); } } stamps[f] = cv; return cv;
  }
  function handOf(q) { return [q.x * T + 8 + (q.dir === 'left' ? -8 : 8), q.y * T + 2]; }
  function gather() { var l = []; Object.keys(OWN).forEach(function (id) { var q = person(id); if (q && (!q.when || q.when()) && near(q.x * T, q.y * T, 230, 150)) { l.push({ q: q, f: OWN[id] }); } }); gl.forEach(function (q, i) { l.push({ q: q, f: GL[i][3] }); }); l.push({ me: 1, f: 6 }); return l; }
  pop({
    id: 'lights', days: [15, 19], keys: ['lights-1', 'lights-me', 'lights-2'], cast: gl, self: function () { return inBox(35, 19.5, 45.5, 24.5); },
    go: function () {
      note(hz(40), 0, .08, .5, 'triangle'); DARK = { on: 1, t: now(), k: 0, l: [], n: 0 }; hide('cxvega', 1);
      tell([1, ['lights-1', head('cxcarter')], function () { GL.forEach(function (p, i) { at(gl[i], p[0], p[1], p[2]); }); DARK.l = gather(); DARK.up = now(); }, 3.4, ['lights-me', herHead], ['lights-2', head('cxcarter')], function () { DARK.out = now(); }, 2.2, function () { DARK.on = 2; DARK.t = now(); ding(); }, .8],
        function () { DARK.end = 1; DARK.t = now(); });
    },
    tick: function (dt) {
      if (DARK.up && !DARK.out) { var n = Math.min(DARK.l.length, Math.floor((now() - DARK.up) / .3)); if (n !== DARK.n) { DARK.n = n; note(hz(76 + n * 2), 0, .03, .5, 'triangle'); } }
      if (DARK.end) { var far = true; gl.forEach(function (q, i) { step(q, i % 2 ? 57 : 26, 21, 50, dt); if (!offView(q.x * T, q.y * T) && q.x > 26.5 && q.x < 56.5) { far = false; } }); if (far || now() - DARK.t > 9) { done(); } }
    },
    draw: function (t) {
      if (!DARK.on || DARK.end) { return; } var a = DARK.on === 2 ? 1 - Math.min(1, (now() - DARK.t) / .4) : Math.min(1, (now() - DARK.t) / .18), W = Math.ceil(View.UW) + 2, H = Math.ceil(View.UH) + 2, cx = Math.floor(View.cam[0]), cy = Math.floor(View.cam[1]); if (a <= 0) { return; }
      var lit = []; DARK.l.forEach(function (q, i) { if (i >= DARK.n || (DARK.out && now() - DARK.out > (i + 1) * 1.7 / DARK.l.length)) { return; } var p = q.me ? [ET.P.x + (ET.P.dir === 'left' ? -8 : 8), ET.P.y - 12] : handOf(q.q); lit.push([p[0], p[1], q.f, i]); });
      paint(1e8, function (c) {
        if (!dcv) { dcv = document.createElement('canvas'); } if (dcv.width !== W || dcv.height !== H) { dcv.width = W; dcv.height = H; }
        var d = dcv.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.fillStyle = 'rgb(' + NIGHT + ')'; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'lighten';
        var g = glow(0); d.drawImage(g, Math.round(29.5 * T - cx - g.width / 2), Math.round(24.4 * T - cy - g.height / 2));   // the fire is still burning
        lit.forEach(function (q) { var s = glow(q[2]), f = STILL ? 0 : Math.round(Math.sin(t * 9 + q[3] * 2) * .6); d.drawImage(s, Math.round(q[0] - cx - s.width / 2) + f, Math.round(q[1] - 6 - cy - s.height / 2)); });
        View.world(c); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.imageSmoothingEnabled = false; c.drawImage(dcv, 0, 0, W, H, cx, cy, W, H);
      });
      paint(1e8 + 1, function (c) { var im = pic('lights'); if (!im) { return; } lit.forEach(function (q) { View.at(c, q[0], q[1]); c.globalAlpha = a; c.drawImage(im, q[2] * 17, 0, 17, 26, -8, -20, 17, 26); }); });
    },
    stop: function () { DARK = { on: 0 }; gl.forEach(away); hide('cxvega', 0); }
  });

  /* ====================================================== after you, sir (Luggage Hall): Sir Hugh and the empty armour */
  var knight = actor('knight', ''), KX = 14, KY = 19.35;
  Object.defineProperty(knight, 'who', { enumerable: true, get: function () { var q = KNOWN.cxhugh || person('cxhugh'); return q ? q.who : 'cxhugh'; } });
  function kneel(t) { at(knight, KX, KY + (!STILL && t % 2.8 < .5 ? .12 : 0), 'up'); }
  var hughPop = pop({
    id: 'hugh', days: [17, 27], not: function (s) { return s.day === 20; }, keys: ['hugh-1', 'hugh-me', 'hugh-2'], cast: [knight], self: function () { return dist(KX * T + 8, KY * T + 14) < 82; },
    idle: function (t) { if (near(KX * T, KY * T)) { hide('cxhugh', 1); kneel(t); } else { hide('cxhugh', 0); away(knight); } },   // the Lobby is too far to see both
    go: function () { hide('cxhugh', 1); kneel(9); tell([['hugh-1', head(knight)], ['hugh-me', herHead], .3, function () { knight.dir = 'right'; }, .5, ['hugh-2', head(knight)], { w: knight, to: [[15.6, 19.5], [15.6, 21.2], [24, 21.2], [27, 20.8], [30, 20.8]], sp: 42 }], done); },
    tick: function (dt, s, t) { if (saying('hugh-1')) { kneel(t); } }, stop: function () { away(knight); hide('cxhugh', 0); }
  });

  /* ====================================================== a call from 2126 (Returns): the helmet */
  var MX = 73.5 * T, MY = 19 * T;
  function crackle() { for (var i = 0; i < 7; i++) { note(300 + Pix.hash(i, 3, 71) * 1900, i * .06, .015, .05, 'square'); } }
  pop({
    id: 'helmet', days: [18, 25], keys: ['helmet-1', 'helmet-me-1', 'helmet-2', 'helmet-me-2', 'helmet-3'], self: function () { return dist(MX, MY) < 78; },
    go: function () { var P = over(MX, MY - 33); tell([crackle, .5, ['helmet-1', P], ['helmet-me-1', herHead], crackle, .3, ['helmet-2', P], ['helmet-me-2', herHead], 1.3, crackle, .3, ['helmet-3', P]], done); },
    draw: function (t) { paint(MY + 1, function (c) { View.at(c, MX, MY); var on = bubs.some(function (b) { return b.k.indexOf('helmet-') === 0 && !L(b.k).me; }), k; if (t % .8 < .4) { r(c, -2, -64, 4, 4, '#1a1420'); r(c, -1, -63, 2, 2, '#ff6a5a'); } if (on && !STILL) { for (k = 0; k < 2; k++) { var d = 19 + k * 6 + Math.floor(t * 6) % 2 * 2, h = 6 + k * 4; r(c, -d - 2, -46 - h, 2, h * 2, '#cefbfb'); r(c, d, -46 - h, 2, h * 2, '#cefbfb'); } } }); }
  });

  /* ====================================================== a paper plane from 2003 (Guest Floors, the window over the square) */
  var PLANE = { on: 0 }, WX = 688, WY = 14;
  function planeAt(k) { var e = PLANE.back ? 1 - k : k, x = WX + (PLANE.x - WX) * e, y = WY + (PLANE.y - WY) * e; return [x + Math.sin(e * 6.2) * 34 * (1 - e), y - Math.sin(e * Math.PI) * 16 + Math.sin(e * 12) * 4 * (1 - e)]; }
  var planePop = pop({
    id: 'plane', days: [21, 27], keys: ['plane-note', 'plane-me-1', 'plane-fly', 'plane-me-2'], self: function () { return inBox(35, 2.5, 50, 6); }, coin: 0,
    go: function () { var x = ET.P.x + (ET.P.x > WX ? -38 : 38); planePop.kept = 0; PLANE = { on: 1, t: now(), x: x, y: Math.max(66, Math.min(92, ET.P.y + 3)), d: day() }; note(1200, 0, .015, .8); note(900, .5, .015, .8); },
    tick: function () { if (PLANE.on === 1 && now() - PLANE.t > 3) { PLANE.on = 2; run = null; lastSelf = now(); } else if (PLANE.on === 3 && !scene && !bubs.length && now() - PLANE.t > 2.6) { PLANE = { on: 0 }; done(); coin('plane'); } },
    stop: function (short) { if (short || PLANE.on !== 2) { PLANE = { on: 0 }; } }
  });
  function planeDraw(t) {
    if (!PLANE.on || !near(PLANE.x || WX, 60, 260, 200)) { return; } var k = Math.min(1, (now() - PLANE.t) / (PLANE.on === 3 ? 2.4 : 3)), p = planeAt(ease(k)), im = pic('plane');
    if (PLANE.on === 2 || PLANE.on === 4) { shade(PLANE.x, PLANE.y, 11); frame(im, 2, 26, 18, PLANE.x, PLANE.y, PLANE.x < WX); glint(PLANE.x + 6, PLANE.y - 8, t); return; }
    if (k < 1) { frame(im, STILL ? 0 : Math.floor(t * 6) % 2, 26, 18, p[0], p[1], (PLANE.on === 3) === (PLANE.x < WX), 1e7); shade(p[0], Math.max(66, p[1] + 26), 7); }
    if (!STILL) { paint(1e7, function (c) { View.at(c, WX, WY); for (var i = 0; i < 12; i++) { var z = (t * .55 + Pix.hash(i, 5, 71)) % 1; c.globalAlpha = 1 - z; r(c, Math.round((Pix.hash(i, 6, 71) - .5) * 40 + Math.sin(z * 6 + i) * 10), Math.round(z * 90), 2, 2, '#ffffff'); } c.globalAlpha = 1; }); }
  }
  function planeOn(s) { return PLANE.on === 2 && PLANE.d === s.day; }
  function planeBack() { if (PLANE.on !== 4 || panel()) { return; } if (run) { cut(); } run = planePop; planePop.t0 = now(); planePop.from = [ET.P.x, ET.P.y]; planePop.kept = 1; PLANE.on = 3; PLANE.t = now(); PLANE.back = 1; note(900, 0, .015, .8); note(1300, .5, .015, .8); tell([1.2, ['plane-me-2', herHead]]); }
  spot('plane', 'A paper plane', 2, 2, function (s) { return planeOn(s) ? [Math.floor(PLANE.x / T - .5), Math.floor(PLANE.y / T - 1)] : null; }, async function () {
    if (cardOn || !planeOn(S())) { return; } if (run) { cut(); }
    var a = await card({ text: 'plane-me-1', quiet: 1, el: function (ca) { el('div', 'p11-note', L('plane-note').t, ca); }, buttons: [{ k: 'plane-fly', q: 1 }], body: function (ui) { said('plane-note').then(function () { if (!ui.over()) { say('plane-me-1'); } }); } });
    if (a && planeOn(S())) { PLANE.on = 4; }   // it leaves as soon as the card is shut and she can move again: planeBack()
  });

  /* ====================================================== one small box for 599 BC (Lobby), the day the Returns are done */
  var boxMan = actor('boxman', 'cxporter');
  pop({
    id: 'box', days: [25, 26], not: function (s) { return s.day === 25 && (s.visit | 0) < 1; }, keys: ['box-1', 'box-me'], self: function () { return inBox(31, 19, 50, 25); },
    go: function () { CART = { on: 1, x: Math.min(ET.P.x + 178, 56 * T), y: 350, b: 0 }; tell([1.4, ['box-1', head(boxMan)], ['box-me', herHead]], function () { CART.end = 1; }); },
    tick: function (dt) { roll(dt, 27); at(boxMan, (CART.x + 27) / T, (CART.y - 14) / T + .02, 'left'); boxMan.moving = true; boxMan.step += 27 * dt / 6; if (CART.end && (offView(CART.x + 30, 350) || CART.x < 25 * T)) { done(); } },
    draw: function (t) { cartDraw(t, function (c) { var im = pic('box'); if (im) { c.drawImage(im, 25, -52); } if (!STILL && t % 2.2 < .3) { r(c, 60, -50, 1, 5, '#fffbe8'); r(c, 58, -48, 5, 1, '#fffbe8'); } }); }, stop: function () { away(boxMan); CART = { on: 0 }; }
  });

  /* ====================================================== Sunday: the telephone in the Lobby
     Lao Wu and Mum, on days 14, 21 and 28 (msg-m11-d14-1 ... in curriculum/lines/11-evening.csv). It rings while she is near, all
     day, until she answers; nobody is cross if she doesn't. Her own lines are the buttons. */
  var CALLS = [14, 21, 28], RING = { t: 0 }, BX = 51.5 * T, BY = 28 * T;
  function rows(d) { var o = [], i = 1, k; while (L(k = 'msg-m11-d' + d + '-' + i).t) { o.push(k); i++; } return o; }
  function calling(s) { return dayTime(s) && CALLS.indexOf(s.day) >= 0 && mem().day.call !== s.day && rows(s.day).length > 0 && has(['call-bye']); }
  CALLS.forEach(function (d) { pop({ id: 'ring' + d, days: [d, d], coin: 0, not: function (s) { return !calling(s); }, keys: ['call-ring-' + d], self: function () { return inBox(34, 19, 51, 27.5) && near(648, 300, 190, 150); }, go: function () { ring(); tell([.6, ['call-ring-' + d, head('cxcarter')]], done); } }); });
  function phone(t, s) {
    if (!calling(s) || !near(BX, BY, 300, 260)) { return; } if (!panel() && now() - RING.t > 4.2) { RING.t = now(); if (!bubs.length) { ring(); } }
    var k = now() - RING.t, on = k < .7 || (k > .95 && k < 1.65); glint(BX - 10, BY - 34, t); paint(1e7, function (c) { View.at(c, BX, BY); if (!on) { return; } for (var i = 0; i < 2; i++) { var d = 22 + i * 7 + (Math.floor(t * 14) % 2), h = 7 + i * 5; [-1, 1].forEach(function (m) { var x = m < 0 ? -d - 3 : d; r(c, x - 1, -74 - h, 5, h * 2, '#1a1420'); r(c, x, -73 - h, 3, h * 2 - 2, '#faeb66'); }); } });
  }
  function callPic(ui) {
    return function (c, t) { // home, and whoever is speaking in front; a brass telephone below
      var W = 150, H = 108, i, K1 = '#61372c', w = ui.who === 'cxmum', two = ui.two, face = function (id, x, y, n) { var im = View.img('assets/characters/' + id + '.png'); if (im) { c.drawImage(im, 0, 0, 288, 288, x, y, n, n); } };
      r(c, 0, 0, W, H, '#dab39d'); for (i = 0; i < W; i += 12) { r(c, i, 0, 6, H, '#e5c9ac'); } r(c, 0, 0, W, 3, '#926e5b'); r(c, 104, 10, 34, 40, '#61372c'); r(c, 106, 12, 30, 36, '#7cbfe7'); r(c, 120, 12, 2, 36, '#61372c'); r(c, 106, 29, 30, 2, '#61372c'); r(c, 106, 40, 30, 8, '#b3c6e0');
      var hop = ui.talk && !STILL && t % .5 < .25 ? 1 : 0; if (two) { face(w ? 'face-lao-wu' : 'face-mum', 74, 30, 70); } face(w ? 'face-mum' : 'face-lao-wu', 4, 12 - hop, 96);
      r(c, 0, 100, W, 8, '#61372c'); r(c, 0, 100, W, 1, '#a98b72');
      // the telephone on the shelf
      var P = function (x, y, ww, h, col) { r(c, 110 + x, 76 + y, ww, h, col); };
      P(3, 9, 30, 17, '#1a1420'); P(5, 10, 26, 15, '#c0861a'); P(4, 16, 28, 9, '#c0861a'); P(5, 10, 26, 2, '#faeb66'); P(4, 23, 28, 2, '#835217'); P(12, 11, 12, 12, '#1a1420'); P(13, 12, 10, 10, '#f3e6d0'); P(16, 15, 4, 4, '#835217'); P(14, 13, 1, 1, K1); P(21, 13, 1, 1, K1); P(14, 20, 1, 1, K1); P(21, 20, 1, 1, K1);
      P(-2, 1, 40, 7, '#1a1420'); P(-3, 2, 10, 9, '#1a1420'); P(29, 2, 10, 9, '#1a1420'); P(-1, 2, 38, 4, '#3a4557'); P(-2, 3, 8, 7, '#3a4557'); P(30, 3, 8, 7, '#3a4557'); P(-1, 2, 38, 1, '#8c8f92');
      if (ui.talk && !STILL) { for (i = 0; i < 3; i++) { if (t * 5 % 3 > i) { r(c, 103 - i * 4, 78 - i * 2, 2, 5 + i * 4, '#fffbe8'); } } }
    };
  }
  spot('call', 'Answer the phone', 1, 1, function (s) { return calling(s) ? [50, 27] : null; }, async function () {
    var s = S(), d = s.day, list = rows(d), ui = { who: L(list[0]).v, talk: 1, two: list.some(function (k) { return L(k).v === 'cxmum'; }) && list.some(function (k) { return L(k).v === 'laowu'; }) }; if (cardOn || !calling(s)) { return; } if (run) { cut(); }
    var end = await card({ text: list[0], quiet: 1, pic: callPic(ui), w: 150, h: 108, vw: 46, vh: 70, body: function (u) {
      function go(i) {
        var k = list[i], l = L(k), nx = list[i + 1]; if (u.over()) { return; }
        if (!k) { u.set(list[i - 1]); u.buttons([{ k: 'call-bye', v: 'bye', q: 1 }]); return; }
        if (l.me) { u.buttons([{ k: k, q: 1, stay: function () { ui.talk = 0; u.set(k); u.buttons(nx ? [{ t: 'Next', stay: function () { go(i + 1); } }] : [{ k: 'call-bye', v: 'bye', q: 1 }]); } }]); return; }
        ui.who = l.v; ui.talk = 1; u.set(k); said(k).then(function () { if (ui.k === k) { ui.talk = 0; } }); ui.k = k;
        if (!nx) { u.buttons([{ k: 'call-bye', v: 'bye', q: 1 }]); } else if (L(nx).me) { go(i + 1); } else { u.buttons([{ t: 'Next', stay: function () { go(i + 1); } }]); }
      } go(0);
    } });
    if (end === 'bye' || (window.TEST && end === 'ok')) { mem().day.call = d; save(); coin('call'); note(hz(60), 0, .04, .2); }
  });

  /* ---------- into the frame ---------- */
  function director(s, t) {
    var k = s.day + '|' + s.phase, i, p; if (k !== tKey) { tKey = k; T0 = now(); cut(); } if (!dayTime(s) || !may()) { return; }
    for (i = 0; i < POPS.length; i++) { p = POPS[i]; if (p.self && open(p, s) && p.self(s, t)) { begin(p); return; } }
  }
  /* ---------- Daniel walks beside her ----------
     In November nobody is carried: he has two legs ("Walk."), a label, and he can't go into a room. So in the evening he follows her
     to her door and says good night there; by day he is only with her on the visits in WITH: the platform and the walk to the hotel on
     day 1, the walk to Dr Hale on day 16, and the walk to the train on day 30, where he runs ahead for the soup (the Conductor says so). */
  var WITH = { 1: [0, 1, 'cx-him-label'], 16: [0, 0, 'him'], 30: [2, 2, 'cx-him-label'] }, LAG = 24;
  var HE = { q: { id: 'pop11-daniel', who: 'him', x: -99, y: -99, dir: 'down', step: 0, moving: false }, way: [], still: 0, side: 0, bf: null, soup: null };
  function withHer(s) {
    if (s.phase === 'nap') { return s.carry && !ET.G.bf ? 'him' : ''; } var w = WITH[s.day | 0], v = s.visit | 0; if (!w || (s.phase !== 'tasks' && s.phase !== 'new') || v < w[0] || v > w[1]) { return ''; }
    return w[2];
  }
  function tileX(x) { return (x - 8) / T; }
  function tileY(y) { return (y - 14) / T; }
  // the free side of her, away from whoever she is talking to
  function sideOf(P, ppl) {
    var best = 0, most = -1; [1, -1].forEach(function (d) {
      var x = P.x + d * 19, near = 99; if (!World.free('out', x, P.y)) { return; } ppl.forEach(function (p) { if (p.who !== 'him' || p.seed !== 77) { near = Math.min(near, Math.hypot(p.x - x, p.y - P.y)); } }); if (near > most + (d < 0 ? 1 : 0)) { most = near; best = d; }
    }); return most > 9 ? best : 0;
  }
  function beside(s, dt, ppl) {
    var P = ET.P, q = HE.q, who = withHer(s), w = HE.way, b = ET.G.bf, len = 0, i, last, d;
    if (!who) { q.x = -99; w.length = 0; HE.bf = s.phase === 'nap' && b && b.scene === 'out' ? [b.x, b.y] : null; return; }
    q.who = who; last = w[w.length - 1];
    if (s.day === 30 && s.phase === 'tasks' && inBox(0, 30, 25.5, 60)) { HE.soup = HE.soup || (q.x < -50 ? [] : [[24, 35], [13, 35]]); if (q.x < -50) { q.x = 13; q.y = 35; } if (follow(q, HE.soup, 125, dt)) { faceHer(q); } return; }
    HE.soup = null;
    if (q.x < -50 || Math.hypot(q.x * T + 8 - P.x, q.y * T + 14 - P.y) > 110) {   // he starts where he was waiting, else at her side
      w.length = 0; HE.side = sideOf(P, ppl); if (HE.bf && Math.hypot(HE.bf[0] - P.x, HE.bf[1] - P.y) < 110) { q.x = tileX(HE.bf[0]); q.y = tileY(HE.bf[1]); } else { q.x = tileX(P.x + HE.side * 19); q.y = tileY(P.y - (HE.side ? 0 : 4)); } HE.bf = null; last = null;
    }
    if (!last || Math.hypot(last[0] - P.x, last[1] - P.y) > 3) { w.push([P.x, P.y]); HE.still = 0; if (w.length > 60) { w.shift(); } } else if (!P.moving) { HE.still += dt; }
    if (HE.still > .3) {   // she stands: he comes to her side
      if (!HE.at || HE.at[0] !== P.x || HE.at[1] !== P.y) { HE.at = [P.x, P.y]; HE.side = sideOf(P, ppl); }
      if (!HE.side) { q.moving = false; } else if (step(q, tileX(P.x + HE.side * 19), tileY(P.y), 80, dt)) { faceHer(q); if (P.dir === 'up' || P.dir === 'down') { q.dir = P.dir; } w.length = 0; w.push([P.x, P.y]); } return;
    }
    for (i = w.length - 1; i > 0; i--) { len += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if (len > LAG) { break; } }
    if (len > LAG && i > 0) { w.splice(0, i - 1); d = w[0]; step(q, tileX(d[0]), tileY(d[1]), Math.max(70, Math.hypot(q.x * T + 8 - P.x, q.y * T + 14 - P.y) * 3.4), dt); } else { q.moving = false; }
  }
  // her own door: luggage can't go in
  function goodNight(s) {
    if (s.phase !== 'nap' || !s.carry || ET.G.busy || ET.G.scene !== 'home' || !ET.run || (window.UI && UI.isOpen)) { return; }
    ET.run(async function () { s.carry = false; s.pickDone = s.day; save(); await UI.say(CONFIG.boyfriendName, 'Good night!', 'bf', '\uD83C\uDF19'); UI.close(); });
  }
  var base = World.draw, lastT = 0, clean = true;
  function rest(p) { if (p.cast) { p.cast.forEach(away); } if (p.id === 'hugh' && HIDE.cxhugh) { hide('cxhugh', 0); } }
  function tidy() { if (clean) { return; } clean = true; cut(); POPS.forEach(rest); PILE.on = 0; if (SNOW.on) { SNOW = { on: 0 }; } }
  function planeOver(s) { if (PLANE.on && (!dayTime(s) || PLANE.d !== s.day)) { if (PLANE.on === 2) { delete mem().n.plane; delete mem().day.plane; } PLANE = { on: 0 }; } }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    if (o.meWho === 'her-carry') { o = o2 = Object.assign({}, o, { meWho: null, worn: s.worn }); }
    try {
      if (o.scene !== 'out') { HE.q.x = -99; goodNight(s); tidy(); return base.call(this, c, o); }
      clean = false; hook(); var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))); lastT = t;
      planeOver(s); if (panel()) { lastPanel = t; } if ((panel() || !dayTime(s) || left()) && (run || scene || bubs.length)) { cut(); }
      planeBack(); director(s, t); if (SPIN.on) { SPIN.a += dt * 9; }
      if (scene && scene.walk) { if (follow(scene.walk.w, scene.walk.to, scene.walk.sp, dt)) { scene.walk = null; } } bubbles(); if (run && run.tick) { run.tick(dt, s, t); }
      POPS.forEach(function (p) { p.on = p !== run && !!p.idle && open(p, s); if (p !== run && !p.on) { rest(p); } });
      var ppl = (o.people || []).slice(); beside(s, dt, ppl); if (HE.q.x > -50) { ppl.push({ who: HE.q.who, x: HE.q.x * T + 8, y: HE.q.y * T + 14, dir: HE.q.dir, moving: HE.q.moving, step: HE.q.step, seed: 77 }); }
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) {
        if (o.under) { o.under(cc); } if (run && run.draw) { run.draw(t, s); } if (dayTime(s)) { pileAfter(); snowAfter(); planeDraw(t); phone(t, s); } View.world(cc);
      } });
      POPS.forEach(function (p) { if (p.on) { p.idle(t, s); } });
      acts.forEach(function (q, i) { if (q.x > -50 && !offView(q.x * T, q.y * T - 20)) { ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 31 + i }); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("November's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  function act(id) { var p = pl.spots.filter(function (q) { return q.id === 'pop11-' + id; })[0]; return p && p.act(); }
  API = window.CrossPops = {
    auto: false, hold: false, gap: 40, err: null, may: may,
    // starts one now, for the checks and the pictures; 'lift', 'plane!' and 'call' are the ones she taps
    start: function (id) { if (!live()) { return false; } if (id === 'lift' || id === 'call' || id === 'plane!') { return act(id.replace('!', '')); } var p = POPS.filter(function (q) { return q.id === id; })[0]; if (!p || !has(p.keys)) { return false; } lastSelf = now(); begin(p); return true; },
    close: function () { if (cardOn && cardEnd) { cardEnd(); } cut(); },
    list: function () { return POPS.map(function (p) { return [p.id, p.days, has(p.keys)]; }); },
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; },
    spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    state: function () { return { run: run ? run.id : '', t: +since().toFixed(1), bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, n: mem().n, cut: mem().cut, hidden: Object.keys(HIDE).filter(function (k) { return HIDE[k]; }), tea: TEA, dark: DARK.on, flip: !!FLIP, cart: CART.on, plane: PLANE.on, snow: SNOW.on, pile: PILE.on, spin: SPIN.on, idle: POPS.filter(function (p) { return p.on; }).map(function (p) { return p.id; }), people: acts.filter(function (q) { return q.x > -50; }).map(function (q) { return [q.id, +q.x.toFixed(1), +q.y.toFixed(1)]; }) }; }
  };
})();

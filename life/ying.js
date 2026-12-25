/* EnglishTown: October's pop-ups, what happens in Ying while she walks around (plans/10-october/pop-ups.md is the design; the
   numbers below are its numbers). Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them.
   The first time she finds one she gets one coin; after that it is only for fun (the grey horse gives two each time).
   Rules kept in one place: may() below. One starts by itself at a time, ten seconds apart, never in the first seconds of a day,
   never while a card, talk, lesson, job or his evening's talk is open, never when she stands at a door.
   Only while October is the month being played (YING.live()) and she is in Ying.
   Every word is a row of curriculum/lines/10-popups.csv (pop-m10-<key>, built by curriculum/build-lines.js): L('look-1') gives
   {v: voice, t: text, me: her own words}. English only: October has no Chinese under talk by day.
   A question with a wrong answer costs nothing: the person asks her to say it again, and that answer goes grey (quiz() below).
   How: World.draw is wrapped (like life/shanghai.js): people who walk go into the frame's list, things are drawn with
   View.queue; World.camera is wrapped for the one look up at the palace roof (cine). A thing of the map that is somewhere else
   for a while is veiled (veil(), its own `hidden`), one that looks different is drawn by paint() instead.
   Pictures: assets/october/pop-*.png (tools/draft/ying/popups.py), October's props and items, the people's own sheets.
   Save: S.pop10 = {n, day, coin, ...}, added when missing.
   Under ?test=1 nothing starts by itself (YingPops.auto = true turns it on) and a card answers itself (YingPops.hold).
   window.YingPops: {auto, hold, start(id), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var YING = window.YING, pl = window.Places && Places.get && Places.get('ying'), Pix = window.Pix;
  if (!YING || !YING.live || !pl || !Pix || !window.World || !World.draw || !window.View || !window.Actors || !window.Props) { return; }
  var cine = null, T = 16, K = '#17080e', r = Pix.r, D = window.DATA, API;
  var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop10)) { s.pop10 = {}; } ['n', 'day', 'coin'].forEach(function (k) { if (!obj(s.pop10[k])) { s.pop10[k] = {}; } }); return s.pop10; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function live() { return YING.live() && window.Town && Town.place === 'ying'; }
  function out() { return ET.G.scene === 'out'; }
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy && !cine || ET.G.mini)) || !!cardOn; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function evening(s) { return (s || S()).phase === 'nap'; }
  function visit(s) { return (s || S()).visit | 0; }
  // a lesson still to come today at this place: its keeper and its door are left alone
  function lessonAt(id) { var s = S(), l = D && D.DAYS && D.DAYS[s.day - 1] || []; return dayTime(s) && l.indexOf(id, visit(s)) >= visit(s); }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(ET.P.x - x) < (w || 250) && Math.abs(ET.P.y - y) < (h || 180); }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function pic(n) { return View.img('assets/october/pop-' + n + '.png'); }
  function item(n) { return View.img('assets/october/' + n + '.png'); }
  function bit(c, n, x, y, s) { var im = pic('bits'); if (im) { c.drawImage(im, n * 16, 0, 16, 16, Math.round(x), Math.round(y), 16 * (s || 1), 16 * (s || 1)); } }
  // one cell of a strip, its bottom middle at (x, y) in picture pixels; flip looks the other way
  function cell(c, n, w, h, i, x, y, flip) { var im = pic(n); if (!im) { return; } if (flip) { c.save(); c.translate(x * 2, 0); c.scale(-1, 1); } c.drawImage(im, i * w, 0, w, h, Math.round(x - w / 2), Math.round(y - h), w, h); if (flip) { c.restore(); } }
  var ICONS = ['bird', 'date', 'melon', 'heron', 'talk', 'mirror', 'straw', 'bell', 'box', 'tall', 'shell', 'duck', 'leaf', 'ring', 'string', 'goose', 'list', 'stick', 'horse'];
  function icon(c, id, x, y, s) { var im = pic('icons'), i = ICONS.indexOf(id); if (im && i >= 0) { c.drawImage(im, i * 24, 0, 24, 24, Math.round(x), Math.round(y), 24 * (s || 1), 24 * (s || 1)); } }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m10-') === 0) { TX[q.id.slice(8)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); return l.t && window.Snd && Snd.say ? Promise.resolve(Snd.say(l.t, l.v)) : Promise.resolve(); }
  // says it and waits until it is over (or about as long as it takes to read)
  function said(k) { return Promise.race([Promise.all([say(k), wait(L(k).t.split(' ').length * 260 + 500)]), wait(7000)]); }

  /* ---------- sounds of my own: a bell with a long tail, softer the further away ---------- */
  var ac = null;
  function note(f, at, v, d, type) {
    try {
      if (window.TEST || (window.Snd && (typeof Snd.muted === 'function' ? Snd.muted() : Snd.muted))) { return; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      [[1, 1, 1], [2.01, .3, .5], [2.76, .12, .3]].slice(0, type ? 1 : 3).forEach(function (q) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .03 + at; o.type = type || 'sine'; o.frequency.value = f * q[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * q[1], t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d * q[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d * q[2] + .05); });
    } catch (e) {}
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.yp-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.yp-bub{position:absolute;pointer-events:auto;cursor:pointer;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center}' +
    '.yp-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.yp-bub.me{background:#fff}.yp-bub.below{transform:translate(-50%,8px)}.yp-bub.below:after{bottom:auto;top:-8px;border:6px solid transparent;border-bottom-color:#2b161b;border-top:0}.yp-bub>div,.yp-tx{text-wrap:balance}' +
    '.yp-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.yp-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:5px solid #2b161b;outline:2px solid #b2191b;outline-offset:-4px;border-radius:4px;box-shadow:0 4px 0 #0e1213;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.yp-card.col{flex-direction:column;gap:clamp(4px,1.4cqh,12px)}.yp-card.col .yp-side{max-width:100%;width:100%;flex-direction:row;align-items:center;justify-content:space-between}.yp-card.col{min-width:min(76cqw,44em)}.yp-card.col .yp-side>div:nth-child(2){flex:1 1 auto;min-height:2.6em;display:flex;flex-direction:column;justify-content:center}.yp-card.col .yp-nm{display:none!important}.yp-b.hit{transform:translateY(3px);box-shadow:none;background:#e8bc42}.yp-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}.yp-tap{cursor:pointer;touch-action:none}' +
    '.yp-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:min(37cqw,24em);max-width:44cqw}.yp-nm{font-weight:700;color:#861f21;font-size:clamp(13px,3.6cqh,22px)}.yp-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25}.yp-tx.me{color:#3a4557}' +
    '.yp-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.yp-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;cursor:pointer;text-align:left}.yp-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.yp-b.q{background:#861f21;color:#fff8e4}' +
    '.yp-b[disabled]{opacity:.45;box-shadow:none;transform:translateY(2px);text-decoration:line-through}';
  css.textContent += '#stage.yp-cine #prompt{display:none!important}';   // no "E: open" while we look at something else
  document.head.appendChild(css);
  function NIL() {}   // nothing to draw, only something flat on the ground (the third argument of View.queue)
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [];
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'yp-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, o) {
    o = o || {}; var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'yp-bub' + (l.me ? ' me' : '') + (o.below ? ' below' : ''), null, y); var tx = el('div', '', l.t, e), rg = document.createRange(); rg.selectNodeContents(tx); tx.style.width = Math.ceil(rg.getBoundingClientRect().width / (y.getBoundingClientRect().width / y.clientWidth || 1)) + 2 + 'px';
    var b = { e: e, at: at, below: o.below, end: now() + (o.secs || Math.max(2.4, l.t.split(' ').length * .42 + 1.1)) }; bubs.push(b); seat(b);
    e.onpointerdown = function (ev) { ev.stopPropagation(); ev.preventDefault(); drop(b); }; if (!o.mute) { say(k); } return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -30 || x > W + 30 || t < -60 || t > y.clientHeight + 90) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(b.below ? t : Math.max(h + 6 + roof(left, w), Math.min(y.clientHeight - 14, t))) + 'px';
    b.e.style.setProperty('--tip', Math.round(Math.max(12, Math.min(w - 12, x - left + w / 2))) + 'px');
  }
  // the hearts, coins and buttons along the top edge: a bubble stays under them
  function roof(x, w) { var st = stage().getBoundingClientRect(), low = 0; document.querySelectorAll('#stage > .hud, #stage .tools, #stage .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width && b.top < st.top + 60 && b.right - st.left > x - w / 2 && b.left - st.left < x + w / 2) { low = Math.max(low, b.bottom - st.top); } }); return low; }
  // a little scene in bubbles, one after another: [[key, at, seconds?] or a function, ...]; it stops when a card or a lesson opens
  var scene = null;
  function tell(list, end) { clearBubs(); scene = { l: list.slice(), end: end }; }
  function bubbles() {
    var t = now(); if (panel()) { clearBubs(); return; } bubs.slice().forEach(function (b) { if (t > b.end) { drop(b); } else { seat(b); } });
    if (scene && !bubs.length && t > (scene.hold || 0)) { var n = scene.l.shift(), f; if (!n) { f = scene.end; scene = null; if (f) { f(); } } else if (typeof n === 'number') { scene.hold = t + n; } else if (typeof n === 'function') { n(); } else { bubble(n[0], n[1], n[2] ? { secs: n[2] } : null); } }
  }
  function clearBubs() { bubs.slice().forEach(drop); scene = null; }

  /* card({name, text: key(s), pic: fn(c, t), w, h, vw, vh, live, el: fn(card) instead of a picture, tap: fn(x, y) on the picture,
     buttons: [{k: key | t: text, v, stay: fn(button), q: the closing one}], picks: {n, at(i), hit(x, y), act(i)} things in the picture
     to tap (the arrow keys and Enter do the same; picks.off = true stops it), body(side, end, set)}) -> the value of the button she taps.
     No button given: one "OK". It stays inside a 568 by 320 phone. */
  var cardOn = null, cardEnd = null;
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, tx, done = false, raf = 0, t0 = performance.now(), bs = o.buttons || [{ t: 'OK', v: 'ok', q: 1 }]; if (!st) { res(null); return; }
      var P = o.picks; if (P) { P.sel = P.sel || 0; }
      // a small red arrow bobbing over the thing she can tap now; the arrow keys move it
      function mark1(c) { var a = P.at(P.sel), b = STILL ? 0 : Math.round(Math.sin(performance.now() / 160) * 1.6), i; if (!a) { return; } for (i = 0; i < 7; i++) { r(c, Math.round(a[0]) - 7 + i, Math.round(a[1]) - 10 + i + b, 15 - i * 2, 1, K); } for (i = 0; i < 5; i++) { r(c, Math.round(a[0]) - 5 + i, Math.round(a[1]) - 9 + i + b, 11 - i * 2, 1, '#df4e37'); } }
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'yp-shade', null, st); ca = el('div', 'yp-card' + (o.col ? ' col' : ''), null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', o.tap ? 'yp-tap' : '', null, ca); cv.width = o.w; cv.height = o.h; var dpr = window.devicePixelRatio || 1, k = Math.max(dpr, Math.floor(Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px';
        var paint = function () { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('October card', e); } } if (P && !P.off) { mark1(c); } raf = requestAnimationFrame(paint); }; paint();
        if (P) { cv.classList.add('yp-tap'); o.tap = function (x, y) { var i = P.off ? -1 : P.hit(x, y); if (i >= 0 && i < P.n) { P.sel = i; P.act(i); } }; }
        if (o.tap) { cv.addEventListener('pointerdown', function (ev) { ev.preventDefault(); var b = cv.getBoundingClientRect(); o.tap((ev.clientX - b.left) / b.width * o.w, (ev.clientY - b.top) / b.height * o.h); }); }
      }
      side = el('div', 'yp-side', null, ca); var nm = el('div', 'yp-nm', o.name || '', side);
      tx = el('div', '', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'yp-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      cardEnd = function () { end(null); }; set(o.text);
      var row = el('div', 'yp-bs', null, side), all = [];
      function buttons(list) {
        row.textContent = ''; all = []; list.forEach(function (b) {
          var e = el('button', 'yp-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e); b.e = e;
          e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - t0 < 350 && !window.TEST) { return; } if (b.stay) { b.stay(e); return; } if (b.k) { say(b.k); } end(b.v === undefined ? b.k || b.t : b.v); };
        });
      }
      buttons(bs); if (o.body) { o.body({ side: side, end: end, set: set, buttons: buttons, row: row, card: ca, picks: P, over: function () { return done; } }); }
      function key(ev) {
        var n = +ev.key; ev.stopPropagation();
        if (P && !P.off) { if (/^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); P.sel = (P.sel + (ev.key === 'ArrowLeft' ? P.n - 1 : 1)) % P.n; return; } if (/^(Enter| |e|E)$/.test(ev.key)) { ev.preventDefault(); if (!ev.repeat) { P.act(P.sel); } return; } if (n >= 1 && n <= P.n) { ev.preventDefault(); P.sel = n - 1; P.act(P.sel); return; } }
        if (n >= 1 && n <= all.length) { ev.preventDefault(); all[n - 1].click(); } else if ((all.length === 1 && /^(Enter| |e|E)$/.test(ev.key)) || ev.key === 'Escape') { ev.preventDefault(); if (all.length) { all[all.length - 1].click(); } }
      }
      window.addEventListener('keydown', key, true); sh.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); }); sh.addEventListener('click', function (ev) { ev.stopPropagation(); if (ev.target === sh && !o.hold && performance.now() - t0 > 900) { end(null); } });
      if (o.text && !o.quiet) { [].concat(o.text).reduce(function (p, k) { return p.then(function () { return done ? null : said(k); }); }, Promise.resolve()); }
      if (window.TEST && !API.hold) { setTimeout(function () { end(bs[0] && (bs[0].v === undefined ? bs[0].k || bs[0].t : bs[0].v)); }, 20); }
    });
  }
  // a painted face (characters/face-<id>.png) with its shoulders on the picture's bottom edge
  function face(c, id, x, y, size) { var im = View.img('assets/characters/face-' + id + '.png'); if (im) { c.drawImage(im, x, y, size, size); } }

  /* ---------- people of my own, spots, and who may start ---------- */
  var acts = [], T0 = 0, tKey = '', lastSelf = -99, idle = 0;
  function actor(id, who, voice, name, tap) { var q = { id: 'yp-' + id, who: who, name: name, voice: voice, x: -99, y: -99, dir: 'down', say: ['Hello!'], _p6: tap, step: 0, moving: false }; acts.push(q); pl.people.push(q); return q; }
  function away(q) { q.x = q.y = -99; q.moving = false; }
  function at(q, x, y, dir) { q.x = x; q.y = y; if (dir) { q.dir = dir; } }
  function head(q, up) { return function () { return q.x < -50 ? null : [q.x * T + 8, q.y * T + 14 - (up || 33)]; }; }
  function herHead() { return [ET.P.x, ET.P.y - (S().carry ? 38 : 32)]; }
  function over(x, y) { return function () { return [x, y]; }; }
  function atDoor() { return pl.B.some(function (b) { return Math.abs(b.dx * T + 8 - ET.P.x) < 22 && Math.abs(b.dy * T + 10 - ET.P.y) < 18; }); }
  function may() { var t = now(); return (API.auto || !window.TEST) && !panel() && !bubs.length && !scene && t - lastSelf > 10 && t - T0 > 8 && !atDoor() && !ET.G.bf; }
  function began() { lastSelf = now(); }
  function person(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  // a townsperson who is somewhere else for a while
  // (the map's own entry is swapped for a copy that knows when he is away, so nobody bumps into an empty place either)
  function hide(id, when) {
    var i = pl.people.indexOf(person(id)), old = pl.people[i], q = {}, gone = function () { return YING.live() && !!S() && when(); }; if (!old) { return; }
    Object.keys(old).forEach(function (k) { if (!/^(x|y|when)$/.test(k)) { q[k] = old[k]; } }); ['x', 'y'].forEach(function (k) { Object.defineProperty(q, k, { enumerable: true, configurable: true, get: function () { return gone() ? -99 : old[k]; } }); });
    q.when = function () { return (!old.when || old.when()) && !gone(); }; pl.people[i] = q;
  }
  // a step towards (x, y) in tiles; true when there
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  // the way on foot between two tiles (breadth first over what is free), or null
  function route(ax, ay, bx, by, max) {
    var from = {}, q = [[ax, ay]], k, c, i, p, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; from[ax + ',' + ay] = 0;
    while (q.length && q.length < 4000) {
      c = q.shift(); if (c[0] === bx && c[1] === by) { p = [c]; while ((c = from[c[0] + ',' + c[1]])) { p.unshift(c); } return p; }
      for (i = 0; i < 4; i++) { var x = c[0] + D4[i][0], y = c[1] + D4[i][1]; k = x + ',' + y; if (k in from || (max && Math.abs(x - ax) + Math.abs(y - ay) > max) || !World.free('out', x * T + 8, y * T + 12)) { continue; } from[k] = c; q.push([x, y]); }
    }
    return null;
  }
  // walks a list of tiles; true at the end
  function follow(q, path, sp, dt) { if (!path || !path.length) { q.moving = false; return true; } if (step(q, path[0][0], path[0][1], sp, dt)) { path.shift(); if (path.length) { q.moving = true; } } return !path.length; }
  function faceHer(q) { var dx = ET.P.x - (q.x * T + 8), dy = ET.P.y - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // a spot that follows something; at(s) gives [x, y] in tiles, or null when there is nothing to tap. Mine come before the map's.
  function spot(id, label, w, h, where, act) {
    var p = { id: 'yp-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  // a small paper sign with a picture over somebody or something that has something to show
  function sign(x, y, id, t) { var b = STILL ? 0 : Math.round(Math.sin(t * 2.4 + x) * 1.4); View.queue(y + 60, function (c) { View.at(c, x, y); r(c, -15, -30 + b, 30, 28, K); r(c, -14, -31 + b, 28, 30, K); r(c, -13, -30 + b, 26, 28, '#fbf4e2'); r(c, -14, -29 + b, 28, 26, '#fbf4e2'); r(c, -3, -2 + b, 6, 3, K); r(c, -2, -2 + b, 4, 2, '#fbf4e2'); icon(c, id, -12, -28 + b); View.world(c); }); }
  // a picture standing at (x, y) in map units, bottom middle; dy lifts it (picture pixels)
  function stand(im, x, y, dy, q) { if (!im) { return; } View.queue(y + (q || 0), function (c) { View.at(c, x, y); c.drawImage(im, -(im.naturalWidth >> 1), -im.naturalHeight - (dy || 0)); View.world(c); }); }
  // one small star of light now and then, so a small thing on the ground can be found
  function glint(x, y, t) { var k = (t * .8 + x * .13) % 1.9; if (k > .5 || STILL) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); var n = k < .12 || k > .38 ? 1 : k < .2 || k > .3 ? 3 : 4; r(c, -n, 0, n * 2 + 1, 1, '#fffbe8'); r(c, 0, -n, 1, n * 2 + 1, '#fffbe8'); View.world(c); }); }
  /* one pop-up: {tick(dt, s, t) on the street, draw(t, s) into the frame, self(s, t) true when it started by itself, room(s, t) inside} */
  var POPS = [];
  function pop(o) { POPS.push(o); }
  var MINE = {};   // people the map already has: my words first (true = done)


  /* ---------- October's own helpers ---------- */
  function is(a, b) { var d = day(); return d >= a && d <= b; }
  function mine(id) { return YING.sheet ? YING.sheet(id) : id; }
  function thing(p, x) { return pl.things.filter(function (q) { return q.p === 'yg-' + p && (x === undefined || Math.abs(q.x - x) < .3); })[0]; }
  // a thing of the map that is somewhere else while when() says so
  function veil(q, when) {
    if (!q) { return; } var d = Object.getOwnPropertyDescriptor(q, 'hidden'), get = d && d.get, val = d && d.value;
    Object.defineProperty(q, 'hidden', { enumerable: true, configurable: true, get: function () { return !!(get ? get.call(q) : val) || (YING.live() && !!S() && when()); }, set: function () {} });
  }
  // a thing of the map that looks different for a while: f(c, w, o, t) draws it and says true, or says nothing and the map's own is drawn
  function paint(name, f) {
    var d = Props.defs['yg-' + name], old = d && d.draw; if (!old) { return; }
    d.draw = function (c, w, h, o, t) { if (live() && !o.hidden && S()) { try { if (f(c, w, o, t || 0)) { return; } } catch (e) { if (!API.err) { API.err = e; console.error("October's pop-ups", e); } } } return old.apply(this, arguments); };
  }
  // the camera looks somewhere else for a moment: [seconds, map units up] steps, then back to her. She stands still meanwhile.
  function look(steps, o) { cine = Object.assign({ t: 0, steps: steps, up: 0, free: false }, o || {}); stage().classList.add('yp-cine'); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var cineOn = false;
  function cineTick(dt) {
    if (!cine) { if (cineOn) { cineOn = false; stage().classList.remove('yp-cine'); } return; } cineOn = true; var G = ET.G, q = cine, i, a = 0, from = 0; if (G.scene !== 'out' || (window.UI && UI.isOpen) || cardOn) { G.busy = false; cine = null; return; }
    G.busy = true; q.t += dt; if (q.tick) { q.tick(q.t, dt); }
    for (i = 0; i < q.steps.length; i++) { var s = q.steps[i]; if (q.t < a + s[0]) { q.up = from + (s[1] - from) * ease((q.t - a) / s[0]); return; } a += s[0]; from = s[1]; }
    q.up = 0; cine = null; G.busy = false; if (q.end) { q.end(); }
  }
  var shake = 0, cam0 = World.camera;
  World.camera = function (sc) {
    var p = cam0.apply(this, arguments); if (sc !== 'out' || !(cine || shake > 0) || !live()) { return p; }
    var y = cine ? Math.max(0, Math.round(p[1] - cine.up)) : p[1]; return [p[0] + (shake > 0 && !STILL ? (Math.floor(shake * 30) % 2 ? 1 : -1) : 0), y + (shake > 0 && !STILL ? (Math.floor(shake * 22) % 2 ? 1 : 0) : 0)];
  };
  // a question in a card: opts[0] is right; a wrong one goes grey and the person asks again. done(first) after the right one.
  function quiz(o, q, opts, again, done) {
    var n = (day() * 7 + opts[0].length) % opts.length, l = opts.slice(n).concat(opts.slice(0, n)), first = true;
    o.set(q); said(q);
    o.buttons(l.map(function (k) { return { k: k, stay: async function (e) { if (e.dataset.off) { return; } o.set(k); if (k !== opts[0]) { first = false; e.disabled = true; e.dataset.off = 1; await said(k); if (!o.over()) { sfx('no'); o.set([again, q]); say(again); } return; } o.row.querySelectorAll('button').forEach(function (b) { b.disabled = true; b.dataset.off = 1; b.style.textDecoration = 'none'; }); sfx('ok'); await said(k); if (!o.over()) { done(first); } } }; }));
  }
  var OK = function () { return { t: 'OK', q: 1, v: 'ok' }; };
  // three children on one sheet: 0 the big girl, 1 the boy, 2 the small one
  var ROW = { down: 0, left: 1, right: 2, up: 3 };
  function kid(q, n, lift) { var x = q.x * T + 8, y = q.y * T + 14; View.queue(y, function (c) { var im = pic('kids'), f = q.moving ? Math.floor(q.step) % 4 : 0, up = lift || 0; if (!im) { return; } View.at(c, x, y); View.oval(c, 0, -1, 10, 3, .34); c.drawImage(im, n * 192 + f * 48, ROW[q.dir] * 64, 48, 64, -24, -63 - Math.round(up), 48, 64); View.world(c); }); }
  function own(q) { q.own = 1; return q; }

  /* ====================================================== 1. the bird on the palace roof */
  var ROOF = { x: 624, y: 27 }, STEPS = [39, 17], G1 = person('ying-guard1'), G2 = person('ying-guard2'), fly = null, plume = null;
  // the map's own bird stands behind the roof where nobody sees it, so it is drawn here: on the tiles, just under the top
  function birdSits() { var d = day(); return d < 4 || (d < 7 && !mem().n.bird); }
  veil(thing('bird'), function () { return true; });
  function headBird(s) { return s.day < 4 && dayTime(s); }
  function lookUp() {// days 1 to 3: the guard talks, then we see what he sees
    var d = Math.min(3, day()); began(); tell([['look-' + d, head(G1)], function () { look([[.9, 190], [2.2, 190], [.8, 0]]); }, 3.8].concat(d === 3 ? [['look-me', herHead]] : [])); mark('look'); coin('bird');
  }
  // the way it flies: a little up, a wide turn over the yard, and away over the city (map units)
  function birdAt(t) {
    if (t < 1.7) { return [ROOF.x, ROOF.y - 9 - Math.max(0, t - 1) * 6, 0]; } var k = (t - 1.7) / 3.1, a = [624, 12], b = [440, 30], c = [560, 330], e = [960, 170], m = 1 - k;
    return [m * m * m * a[0] + 3 * m * m * k * b[0] + 3 * m * k * k * c[0] + k * k * k * e[0], m * m * m * a[1] + 3 * m * m * k * b[1] + 3 * m * k * k * c[1] + k * k * k * e[1], k];
  }
  function cry() { [0, .16, .34].forEach(function (a, i) { note(hz(74 - i * 5), a, .05, .5, 'sawtooth'); note(hz(81 - i * 5), a, .025, .4, 'triangle'); }); sfx('bell'); }
  function flight() {
    began(); var y0 = cam0('out', ET.P)[1], up = Math.min(y0, 200); fly = { t: 0, up: up, cried: 0 };
    look([[1, up], [1.2, up], [1.5, 0], [2.2, 0]], {
      tick: function (t) { fly.t = t; if (t > 1 && !fly.cried) { fly.cried = 1; cry(); } if (t > 1.7 && Math.floor(t * 2.2) !== fly.b) { fly.b = Math.floor(t * 2.2); sfx('leaves'); } if (t > 3.1 && !plume) { plume = { t: 0, x: ET.P.x + 15, y: ET.P.y + 5 }; } },
      end: function () { fly = null; mark('bird'); mem().feather = day(); save(); tell([['cry', head(G1)], ['fly-me', herHead], function () { plume = null; sfx('ok'); coin('bird'); }, ['feather', herHead]]); }
    });
  }
  pop({
    tick: function (dt) { if (plume) { plume.t += dt; } },
    draw: function (t, s) {
      if (birdSits() && !(fly && fly.t > .1) && near(ROOF.x, ROOF.y, 420, 400)) { View.queue(178, function (c) { var im = item('prop-bird'); if (!im) { return; } View.at(c, ROOF.x, ROOF.y); r(c, -9, -3, 22, 3, 'rgba(20,14,30,.45)'); c.drawImage(im, -26, -47); View.world(c); }); }
      if (headBird(s) && !today('look') && !bubs.length && near(STEPS[0] * T, STEPS[1] * T, 220, 150)) { sign(G1.x * T + 8, G1.y * T + 14 - 33, 'bird', t); }
      if (fly && fly.t > .1) {
        var b = birdAt(fly.t), was = birdAt(Math.max(0, fly.t - .05)), left = b[0] < was[0] - .4, f = fly.t < 1 ? 0 : [0, 1, 2, 1][Math.floor(fly.t * 7) % 4], gone = b[2];
        if (gone > .25) { View.queue(0, NIL, function (c) { View.at(c, b[0], Math.max(250, b[1] + 90)); View.oval(c, 0, 0, 40, 8, .22); View.world(c); }); }
        View.queue(9999, function (c) { var im = pic('bird-fly'); if (!im) { return; } View.at(c, b[0], b[1]); if (left) { c.scale(-1, 1); } if (gone > .15) { c.scale(1 + Math.min(1, gone), 1 + Math.min(1, gone)); } c.drawImage(im, f * 150, 0, 150, 132, -76, -66, 150, 132); View.world(c); });
      }
      if (plume) { var k = Math.min(1, plume.t / 2.6), im = pic('feather'); View.queue(k < 1 ? 9998 : plume.y, function (c) { if (!im) { return; } View.at(c, plume.x + (STILL ? 0 : Math.sin(k * 11) * 16 * (1 - k)), plume.y - (1 - k) * 130); c.drawImage(im, -14, -9); View.world(c); }); if (k >= 1) { glint(plume.x, plume.y - 3, t); } }
    },
    self: function (s) {
      if (!dayTime(s)) { return false; } var x = ET.P.x / T, y = ET.P.y / T, foot = x > 34 && x < 45 && y > 14 && y < 19;
      if (s.day > 3 && s.day < 7 && !mem().n.bird && (foot || (visit(s) >= 1 && x > 26 && x < 53 && y > 11 && y < 26))) { flight(); return true; }
      if (s.day > 4 && s.day < 21 && mem().n.bird && foot && !today('roof') && s.day % 2) { mark('roof'); bubble('roof', head(G1)); return true; }
      return false;
    }
  });
  spot('roof', 'The roof', 5, 1, function (s) { return headBird(s) ? [37, 16] : null; }, lookUp);
  ['ying-guard1', 'ying-guard2'].forEach(function (id) { MINE[id] = function () { if (headBird(S()) && !today('look')) { lookUp(); return true; } return false; }; });
  // while it flies everybody stops and looks up, and the two guards hold on to each other
  var LOOK = [];   // others who change how the people of the frame stand (the geese)
  function lookers(ppl) {
    LOOK.forEach(function (f) { ppl = f(ppl) || ppl; });
    if (!fly || fly.t < 1) { return ppl; } var k = Math.min(1, (fly.t - 1.3) / .9);
    return ppl.map(function (p) { var g = p.who === 'chu-guard' && Math.abs(p.y - (16 * T + 14)) < 3, o = { dir: 'up', moving: false }; if (g && k > 0 && Math.abs(p.x - (42 * T + 8)) < 3) { o.x = p.x - k * 72; o.moving = k < 1; o.step = fly.t * 12; o.dir = k < 1 ? 'left' : 'left'; } else if (g && k > .6) { o.dir = 'right'; } return Object.assign({}, p, o); });
  }

  /* ====================================================== 2. the fat horse in silk */
  var FAT = { x: 1008, y: 240 }, groom = actor('groom', mine('servant'), 'yingman', 'A groom', feed), MENG = person('ying-meng'), date = null, fatJoy = 0;
  function fatIn(s) { return s.day < 8 && dayTime(s); }
  function dates() { var m = mem(); if (!obj(m.dates) || m.dates.d !== day()) { m.dates = { d: day(), n: 0 }; } return m.dates; }
  function fatLine() { return 'fat-' + (day() < 3 ? 1 : day() < 5 ? 3 : 5); }
  function feed() {
    var s = S(), q = dates(); if (!fatIn(s)) { return; } began(); if (q.n >= 5) { bubble(fatLine(), head(groom)); return; } if (date) { return; }
    q.n++; date = { t: 0, x: ET.P.x, y: ET.P.y - 18 }; if (q.n === 1) { mark('fat'); tell([['fat-give', herHead], [fatLine(), head(groom)]], function () { coin('fat'); }); } else if (q.n === 3) { bubble('fat-more', herHead); } else { save(); }
  }
  pop({
    tick: function (dt, s) {
      if (shake > 0) { shake -= dt; } if (!fatIn(s)) { away(groom); return; } if (groom.x < 0) { at(groom, 65.1, 14.5, 'left'); } if (dist(groom.x * T + 8, groom.y * T + 14) < 40) { faceHer(groom); } else { groom.dir = 'left'; }
      if (date) { date.t += dt; if (date.t > .55) { date = null; fatJoy = now(); sfx('pop'); if (dates().n === 5) { setTimeout(function () { shake = .7; note(hz(29), 0, .16, .7); sfx('sit'); if (!panel()) { bubble('fat-sit', head(groom)); } }, 500); } } }
    },
    draw: function (t, s) {
      if (!fatIn(s) || !near(FAT.x, FAT.y, 260, 180)) { return; } var im = pic('things');
      View.queue(FAT.y + 5, function (c) { if (!im) { return; } View.at(c, FAT.x + 26, FAT.y + 11); c.drawImage(im, 52, 0, 52, 34, -26, -34, 52, 34); View.world(c); });
      if (date) { var k = date.t / .55, x = date.x + (FAT.x + 24 - date.x) * k, y = date.y + (FAT.y - 21 - date.y) * k - Math.sin(k * 3.14) * 16; View.queue(9990, function (c) { View.at(c, x, y); bit(c, 0, -8, -8); View.world(c); }); }
      if (now() - fatJoy < .9 && !STILL) { var j = now() - fatJoy; View.queue(9990, function (c) { View.at(c, FAT.x + 24, FAT.y - 34 - j * 12); r(c, -4, -2, 3, 3, '#df4e37'); r(c, 1, -2, 3, 3, '#df4e37'); r(c, -4, 0, 8, 2, '#b2191b'); r(c, -2, 2, 4, 2, '#b2191b'); View.world(c); }); }
      if (!today('fat') && !bubs.length) { sign(FAT.x + 4, FAT.y - 27, 'date', t); }
      if (shake > 0) { for (var i = 0; i < 7; i++) { (function (i) { var a = 1 - shake / .7; View.queue(FAT.y + 6, function (c) { View.at(c, FAT.x - 34 + i * 11, FAT.y + 1 - a * 6); r(c, -3 - a * 3, -2, 7 + a * 5, 3, i % 2 ? '#e4c09c' : '#d0a97f'); View.world(c); }); })(i); } }
    }
  });
  paint('horse-fat', function (c, w, o, t) { var im = pic('horse-sit'); if (dates().n < 5 || date || now() - fatJoy < .5) { return false; } if (!im) { return false; } c.drawImage(im, Math.round((w - 64) / 2), -38 + (STILL ? 0 : (t % 3.4 < 1.5 ? 1 : 0))); return true; });
  spot('dates', 'Give him a date', 3, 1, function (s) { return fatIn(s) ? [61.6, 15] : null; }, feed);
  MINE['ying-meng'] = function () { var s = S(), k = s.day < 13 ? 'fat-meng' : 'fat-meng2'; if (s.day < 8 || s.day > 28 || today('meng')) { return false; } mark('meng'); coin('fat'); bubble(k, head(MENG)); return true; };

  /* ====================================================== 3. the grey horse opens the gate */
  var GREY = [5, 10, 17, 24], STALL = { x: 938, y: 240 }, MARKET = { x: 742, y: 531 }, gh = { d: 0, st: '' }, trail = [], SHEN = person('ying-shen'), MELON = person('ying-melonman');
  var gaze1 = actor('gaze1', mine('folk1'), 'yingman', 'A tall man', function () { bubble('grey-' + day(), head(MELON)); }), gaze2 = actor('gaze2', mine('folk8'), 'yingwoman', 'A woman', function () { bubble('grey-' + day(), head(MELON)); });
  function greyDue(s) { return dayTime(s) && GREY.indexOf(s.day) >= 0 && !today('grey') && (visit(s) < 2 || gh.st === 'lead'); }
  function greyAway() { return greyDue(S()) || gh.st === 'walk'; }
  veil(thing('horse-grey', 57.6), greyAway);
  function lead() { began(); gh.st = 'lead'; trail = [[ET.P.x, ET.P.y], [gh.x, gh.y]]; tell([['grey-take', herHead], ['grey-way', herHead]]); sfx('step'); }
  function walkTo(x, y, sp, dt) { var dx = x - gh.x, dy = y - gh.y, d = Math.hypot(dx, dy), n = sp * dt; gh.go = d > .6; if (Math.abs(dx) > 1.5) { gh.left = dx < 0; } if (d <= n) { gh.x = x; gh.y = y; return true; } gh.x += dx / d * n; gh.y += dy / d * n; gh.step += n / 7; return false; }
  function behind(back) {// the point `back` units behind her on the way she walked
    var i, d, a = [ET.P.x, ET.P.y], left = back; for (i = 0; i < trail.length; i++) { d = Math.hypot(trail[i][0] - a[0], trail[i][1] - a[1]); if (d >= left && d > 0) { return [a[0] + (trail[i][0] - a[0]) * left / d, a[1] + (trail[i][1] - a[1]) * left / d, i]; } left -= d; a = trail[i]; } return null;
  }
  pop({
    tick: function (dt, s) {
      if (gh.d !== s.day) { gh = { d: s.day, st: 'eat', x: MARKET.x, y: MARKET.y, step: 0, left: false }; }
      if (gh.st === 'walk') { if (walkTo(STALL.x, STALL.y, 40, dt)) { gh.st = 'home'; } return; }
      if (!greyDue(s)) { away(gaze1); away(gaze2); if (gh.st === 'lead') { gh.st = 'home'; } return; }
      if (gh.st === 'eat' && gaze1.x < 0) { at(gaze1, 42.6, 33.1, 'right'); at(gaze2, 48.3, 32.2, 'left'); } gh.go = false;
      if (gh.st === 'lead') {
        away(gaze1); away(gaze2); var h = trail[0]; if (!h || Math.hypot(h[0] - ET.P.x, h[1] - ET.P.y) > 2.5) { trail.unshift([ET.P.x, ET.P.y]); } var q = behind(34);
        if (q) { trail.length = Math.min(trail.length, q[2] + 2); if (Math.hypot(q[0] - gh.x, q[1] - gh.y) > 1.2) { walkTo(q[0], q[1], Math.max(70, Math.hypot(q[0] - gh.x, q[1] - gh.y) * 4), dt); } }
        if (dist(60 * T, 15 * T) < 62 && !panel()) { gh.st = 'walk'; mark('grey'); began(); tell([[s.day === 17 ? 'shen-17' : 'shen-1', head(SHEN)], ['shen-pay', head(SHEN)]]); setTimeout(function () { var S1 = S(); S1.coins = (S1.coins | 0) + 2; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+2', ET.P.x, ET.P.y - 30); } }, 5000); }
      }
    },
    draw: function (t, s) {
      if (gh.st !== 'lead' && gh.st !== 'walk' && !(gh.st === 'eat' && greyDue(s))) { return; }
      if (gh.st === 'eat' && near(MARKET.x, MARKET.y, 260, 190)) {
        [[704, 541, 1], [721, 548, 1], [778, 541, 1], [789, 530, 7], [694, 530, 7]].forEach(function (q) { View.queue(q[1], function (c) { View.at(c, q[0], q[1]); bit(c, q[2], -8, -14); View.world(c); }); });
        if (!bubs.length) { sign(gh.x + 8, gh.y - 28, 'horse', t); }
      }
      if (gh.st === 'lead' && !bubs.length && near(STALL.x, STALL.y, 200, 150)) { sign(STALL.x, STALL.y - 12, 'horse', t); }
      if (near(gh.x, gh.y, 250, 170)) {
        var im = pic('horse'), f = gh.go ? 1 + Math.floor(gh.step) % 4 : 0, nod = gh.st === 'eat' && !STILL && t % 1.4 < .5 ? 1 : 0, L0 = gh.left;
        View.queue(gh.y, function (c) { if (!im) { return; } View.at(c, gh.x, gh.y); if (L0) { c.scale(-1, 1); } c.drawImage(im, (f % 4) * 66, 0, 66, 54, -33, -54 + nod, 66, 54); if (gh.st === 'eat') { bit(c, 1, 18, -42 + nod); } View.world(c); }, function (c) { View.at(c, gh.x, gh.y); View.oval(c, 0, -1, 26, 5, .3); View.world(c); });
        if (gh.st === 'lead') { var hx = gh.x + (L0 ? -13 : 13), hy = gh.y - 20, px = ET.P.x + (ET.P.dir === 'left' ? 4 : ET.P.dir === 'right' ? -4 : 5), py = ET.P.y - 11; View.queue(Math.max(gh.y, ET.P.y) + .1, function (c) { View.world(c); for (var i = 0; i <= 26; i++) { var k = i / 26, x = hx + (px - hx) * k, y = hy + (py - hy) * k + Math.sin(k * 3.14) * 5; c.fillStyle = i % 3 ? '#ac8c64' : '#7c5442'; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, 1, 1); } }); }
      }
    },
    self: function (s) { if (gh.st === 'eat' && greyDue(s) && !today('crash') && dist(MARKET.x, MARKET.y) < 120) { mark('crash'); sfx('door'); tell([['grey-' + s.day, head(MELON)]]); coin('grey'); return true; } return false; }
  });
  spot('rope', 'Take his rope', 5.4, 2.2, function (s) { return greyDue(s) && gh.st === 'eat' ? [43.4, 32.6] : null; }, lead);
  spot('norope', 'Look', 3, 1, function (s) { return greyDue(s) ? [57, 15] : null; }, function () { bubble('grey-gone', herHead); });
  MINE['ying-melonman'] = function () { if (greyDue(S()) && gh.st === 'eat') { bubble('grey-' + day(), head(MELON)); return true; } return MELONS ? MELONS() : false; };
  var MELONS = null;

  /* ====================================================== 4. the heron on the platform (he is drawn there by places/ying.js) */
  var LOOKS = { 13: [1052, 668, 0], 15: [1084, 646, 4], 21: [1182, 651, 0], 24: [1146, 653, 0], 28: [1121, 641, 3] }, hb = { st: '', t: 0, x: 0, y: 0 }, cake = 0;
  function bench(s) { return evening(s) && s.day === 30; }
  function heronOn(s) { return evening(s) && !!LOOKS[s.day]; }
  veil(thing('heron', 58), function () { var s = S(); return heronOn(s) || bench(s); });
  function onWall() { return ET.P.y > 35 * T && ET.P.y < 38 * T && ET.P.x > 66 * T && ET.P.x < 76 * T; }
  function seeHeron() { var d = day(); began(); if (!today('heron')) { mark('heron'); setTimeout(function () { coin('heron'); }, 2500); } bubble('heron-' + d, herHead); }
  pop({
    tick: function (dt, s) {
      if (heronOn(s) && onWall() && !panel() && !today('heron')) { hb.wait = (hb.wait || 0) + dt; if (hb.wait > 1.2) { hb.wait = 0; seeHeron(); } }
      if (!bench(s)) { hb.st = ''; return; } if (today('seat')) { hb.st = 'gone'; }
      if (hb.st === '') { hb = { st: 'sit', t: 0, x: 1128, y: 644, step: 0, left: true }; }
      if (hb.st === 'gone' || panel()) { return; } hb.t += dt;
      if (hb.st === 'sit' && dist(hb.x, hb.y) < 74) { hb.st = 'stare'; hb.t = 0; bubble('heron-30', herHead); }
      if (hb.st === 'stare' && hb.t > 3.4) { hb.st = 'down'; hb.t = 0; }
      if (hb.st === 'down') { hb.x = 1128 - Math.min(1, hb.t / .5) * 14; if (hb.t > .7) { hb.st = 'walk'; hb.t = 0; } }
      if (hb.st === 'walk') { hb.x -= 15 * dt; hb.step += dt * 3; if (hb.x < 1086 && !hb.back) { hb.back = 1; hb.st = 'back'; hb.t = 0; bubble('heron-bye', herHead); } if (hb.x < 1010) { hb.st = 'gone'; mark('seat'); coin('heron'); } }
      if (hb.st === 'back' && hb.t > 2.6) { hb.st = 'walk'; }
    },
    draw: function (t, s) {
      var q = LOOKS[s.day];
      if (heronOn(s) && near(q[0], q[1], 260, 190)) {
        var f = s.day === 15 && t % 5 < 1.6 ? 4 : q[2] === 4 ? 0 : q[2]; View.queue(s.day === 13 ? 672 : q[1], function (c) { View.at(c, q[0], q[1]); View.oval(c, 0, -1, 8, 3, .3); cell(c, 'heron-all', 44, 50, f, 0, 1 + (STILL ? 0 : t % 4 < 2 ? 0 : 0), s.day === 21 || s.day === 24); View.world(c); });
        if (s.day === 15) { View.queue(q[1] + 1, function (c) { View.at(c, q[0] + 12, q[1]); bit(c, 2, -8, -11); if (!STILL && t % 5 > 4.3) { var k = (t % 5 - 4.3) / .7; bit(c, 2, 66 - k * 70, -34 - Math.sin(k * 3.14) * 22 + k * 20); } View.world(c); }); }
      }
      if (bench(s) && hb.st && hb.st !== 'gone' && near(hb.x, hb.y, 260, 190)) {
        var high = hb.st === 'sit' || hb.st === 'stare' ? 21 : hb.st === 'down' ? Math.max(0, 21 - hb.t * 42) : 0, fr = hb.st === 'walk' ? 1 + Math.floor(hb.step) % 2 : 0, flip = hb.st === 'walk' || hb.st === 'down' ? true : ET.P.x < hb.x;
        View.queue(high ? 657 : 659, function (c) { View.at(c, hb.x, high > 0 ? 654 : 655); cell(c, 'heron-all', 44, 50, fr, 0, -high, flip); View.world(c); });
      }
    }
  });
  spot('heron', 'The heron', 1.6, 3, function (s) { return heronOn(s) ? [66.2, 35.2] : null; }, seeHeron);

  /* ====================================================== 5. Sunshu Ao's snake */
  var DUST = { x: 932, y: 398 }, girl = own(actor('snakegirl', mine('folk6'), 'yingboy', 'A small girl', function () { if (sk.st === 'stick') { snakeCard(); } else { bubble('snake-1', head(girl, 24)); } })), ao = actor('ao', mine('sunshu'), 'sunshu', 'Sunshu Ao', function () {}), sk = { d: 0, st: '', fade: 0 };
  function snakeDue(s) { return dayTime(s) && s.day > 5 && s.day < 13 && !mem().n.snake && !lessonAt('minister'); }
  // a line in the dust: a dark groove with a light edge. grow 0 to 1; heads 1 or 2; smile, hat; it lies round (0, 0), 120 wide at scale 1
  function snake(c, o) {
    var i, n = Math.round(60 * o.grow), k = o.k || 1, P = []; for (i = 0; i <= n; i++) { var u = i / 60; P.push([(-56 + u * 92) * k, (Math.sin(u * 9.4) * 13 * (1 - u * .3) + 6 - u * 12) * k]); }
    function dots(l, w) { l.forEach(function (p) { r(c, Math.round(p[0]), Math.round(p[1]) + w, w, 1, '#f7e9ce'); r(c, Math.round(p[0]), Math.round(p[1]), w, w, '#8e6651'); }); }
    function line(a, b, w) { var m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))), l = []; for (var j = 0; j <= m; j++) { l.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); } dots(l, w); }
    function ringed(x, y, rx, ry) { var l = [], j; for (j = 0; j < 26; j++) { l.push([x + Math.cos(j / 26 * 6.283) * rx, y + Math.sin(j / 26 * 6.283) * ry]); } dots(l, k > .8 ? 2 : 1); }
    var w = k > .8 ? 3 : 2; for (i = 1; i < P.length; i++) { line(P[i - 1], P[i], w); } if (o.grow < 1) { return P[P.length - 1]; } var e = P[60];
    (o.heads === 2 ? [-1, 1] : [0]).forEach(function (q) {
      var z = q ? 1 : 1.5, x = e[0] + (q ? 13 : 16) * k, y = e[1] + q * 12 * k, w1 = k > .7 ? 2 : 1, R = 8 * k * z, V = 6.4 * k * z; function px(a, b2, n) { r(c, Math.round(x + a * k * z), Math.round(y + b2 * k * z), n || w1, n || w1, '#4f3231'); }
      if (q) { line(e, [x - 7 * k, y], w); } ringed(x, y, R, V); if (!q) { r(c, Math.round(x - R + 1), Math.round(y - 2), 2, 4, '#dda76e'); }
      px(-2.6, -2.4); px(3, -2.4);
      if (o.smile) { for (var j = -3; j <= 3; j++) { px(j + .4, 3.4 - Math.abs(j) * Math.abs(j) * .22, w1); } } else { line([x + R, y], [x + R + 6 * k, y - 2 * k], 1); line([x + R, y], [x + R + 6 * k, y + 2 * k], 1); px(-1.5, 2.4); px(.4, 2.4); px(1.8, 2.4); }
      if (o.hat) { var h = y - V - 1; line([x - 12 * k, h], [x + 12 * k, h], 2); line([x - 8 * k, h - 1], [x, h - 13 * k], 2); line([x, h - 13 * k], [x + 8 * k, h - 1], 2); }
    });
    return e;
  }
  function dust(c) { var im = pic('dust'); if (im) { c.drawImage(im, 0, 0); } else { r(c, 0, 0, 168, 112, '#dda76e'); } }
  function man(c, x, y, h, o) { o = o || {}; function l(x0, y0, x1, y1) { var m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var j = 0; j <= m; j++) { var a = Math.round(x0 + (x1 - x0) * j / m), b = Math.round(y0 + (y1 - y0) * j / m); r(c, a, b + 2, 2, 1, '#f7e9ce'); r(c, a, b, 2, 2, '#8e6651'); } } var k = h / 40, i; for (i = 0; i < 20; i++) { var a = i / 20 * 6.283; r(c, Math.round(x + Math.cos(a) * 7 * k), Math.round(y - 33 * k + Math.sin(a) * 7 * k), 2, 2, '#8e6651'); } if (o.bun) { l(x - 2, y - 43 * k, x + 3, y - 43 * k); l(x - 2, y - 43 * k, x, y - 40 * k); }
    l(x, y - 25 * k, x - 9 * k, y - 6 * k); l(x, y - 25 * k, x + 9 * k, y - 6 * k); l(x - 9 * k, y - 6 * k, x + 9 * k, y - 6 * k); l(x - 4 * k, y - 6 * k, x - 4 * k, y); l(x + 4 * k, y - 6 * k, x + 4 * k, y); l(x + 2 * k, y - 20 * k, x + (o.arm || 13) * k, y - (o.up || 14) * k); l(x - 2 * k, y - 20 * k, x - (o.back || 12) * k, y - 12 * k);
    r(c, Math.round(x - 3 * k), Math.round(y - 34 * k), 1, 2, '#4f3231'); r(c, Math.round(x + 3 * k), Math.round(y - 34 * k), 1, 2, '#4f3231'); if (o.tear) { r(c, Math.round(x - 4 * k), Math.round(y - 30 * k), 2, 3, '#668486'); r(c, Math.round(x + 4 * k), Math.round(y - 28 * k), 2, 3, '#668486'); } l(x - 2 * k, y - (o.tear ? 28 : 29) * k, x + 2 * k, y - (o.tear ? 28 : 29) * k); }
  async function snakeCard() {
    if (!snakeDue(S()) || sk.st !== 'stick') { return; } var n = 0, show = 0, face1 = false, hat = false, ui;
    await card({ name: 'A small girl', col: 0, w: 168, h: 112, vw: 50, vh: 82, quiet: 1, hold: 1,
      pic: function (c, t) { dust(c); show += (n / 5 - show) * .12; if (n && Math.abs(n / 5 - show) < .01) { show = n / 5; } c.save(); c.translate(78, 60); if (n < 5) { c.globalAlpha = .28; snake(c, { grow: 1, heads: 1, smile: 1 }); c.globalAlpha = 1; } var e = snake(c, { grow: Math.min(1, show), heads: 1, smile: face1, hat: hat }); c.restore(); if (n < 5) { var im = pic('bits'), b = STILL ? 0 : Math.round(Math.sin(t * 5) * 2); if (im) { c.drawImage(im, 96, 0, 16, 16, Math.round(78 + e[0]) - 3, Math.round(60 + e[1]) - 27 + b, 32, 32); } } },
      tap: function () { draw(); }, buttons: [{ t: 'Draw', q: 1, stay: function () { draw(); } }], body: function (o) { ui = o; o.set('snake-draw'); say('snake-draw'); } });
    async function draw() {
      if (n >= 5) { return; } n++; sfx('page'); if (n < 5) { return; } ui.buttons([]); await wait(500); face1 = true; sfx('ok'); await wait(400); if (ui.over()) { return; } hat = true; ui.set('snake-hat'); await said('snake-hat'); if (ui.over()) { return; }
      quiz(ui, 'snake-q', ['snake-q-ok', 'snake-q-b', 'snake-q-c'], 'snake-again', async function () { ui.set('snake-end'); ui.buttons([{ t: 'OK', q: 1, v: 'ok' }]); say('snake-end'); });
    }
    if (n < 5 && !window.TEST) { return; } mark('snake'); coin('snake'); sk.st = 'done'; sk.hat = 1; await storyCard();
  }
  async function storyCard() {
    var p = 1, T1 = [['story-1', 'story-1b'], ['story-2'], ['story-3', 'story-3b']];
    await card({ name: 'Sunshu Ao', w: 168, h: 112, vw: 50, vh: 82, quiet: 1, hold: 1, pic: function (c, t) {
      dust(c); if (p === 1) { man(c, 34, 88, 44, { arm: 15, up: 24 }); c.save(); c.translate(108, 70); snake(c, { grow: 1, heads: 2, k: .8 }); c.restore(); }
      if (p === 2) { man(c, 46, 84, 44, { arm: 20, up: 12 }); for (var i = 0; i < 40; i++) { var a = i / 39 * 3.14; r(c, Math.round(112 - Math.cos(a) * 34), Math.round(86 - Math.sin(a) * 26), 3, 2, '#8e6651'); r(c, Math.round(112 - Math.cos(a) * 34), Math.round(88 - Math.sin(a) * 26), 3, 1, '#f7e9ce'); } r(c, 78, 86, 70, 2, '#8e6651'); [[100, 74], [112, 68], [124, 76], [110, 80]].forEach(function (q) { r(c, q[0], q[1], 4, 2, '#a07556'); }); r(c, 72, 58, 2, 28, '#8e6651'); r(c, 69, 82, 8, 6, '#8e6651'); }
      if (p === 3) { man(c, 108, 90, 60, { bun: 1, arm: 14, up: 10, back: 26 }); man(c, 66, 90, 40, { tear: 1, arm: 10, up: 12 }); }
    }, buttons: [], body: function (o) {
      async function page() { var me = p, ks = T1[p - 1]; o.set(ks); o.buttons([{ t: p < 3 ? 'Next' : 'OK', q: 1, v: 'ok', stay: p < 3 ? function () { p++; page(); } : undefined }]); if (window.TEST && !API.hold) { o.end('ok'); return; } for (var i = 0; i < ks.length; i++) { if (o.over() || p !== me) { return; } await said(ks[i]); } } page(); } });
  }
  pop({
    tick: function (dt, s) {
      if (sk.d !== s.day) { sk = { d: s.day, st: '', fade: 0, hat: today('snake') }; away(girl); away(ao); if (today('snake')) { sk.st = 'done'; } }
      if (!snakeDue(s) && sk.st !== 'done') { away(girl); away(ao); return; } if (!dayTime(s)) { away(girl); away(ao); return; }
      if (/^(wait|out|rub2?)$/.test(sk.st) && !scene && !bubs.length) { sk.st = ''; sk.fade = 0; away(ao); }   // she opened something in the middle: it can start again
      if (girl.x < 0) { at(girl, 60.2, 24.1, 'left'); } if (sk.st === 'out' && step(ao, 57.4, 23.9, 26, dt)) { sk.st = 'rub'; ao.dir = 'down'; }
      if (sk.st === 'rub2') { sk.fade = Math.min(1, sk.fade + dt * .8); ao.moving = sk.fade < 1; ao.step += dt * 5; }
      if (sk.st === 'in' && step(ao, 58, 22.9, 26, dt)) { away(ao); sk.st = 'stick'; }
    },
    draw: function (t, s) {
      if (girl.x < 0 || !near(DUST.x, DUST.y, 260, 190)) { return; } kid(girl, 2);
      View.queue(1, NIL, function (c) { View.at(c, DUST.x, DUST.y); if (sk.st === 'done') { snake(c, { grow: 1, heads: 1, smile: 1, hat: 1, k: .75 }); } else if (sk.st === 'stick') { if (window.Pix) { r(c, -26, -2, 44, 3, '#c18f60'); r(c, -14, 4, 30, 2, '#c18f60'); } } else { c.save(); c.globalAlpha = 1 - sk.fade; snake(c, { grow: 1, heads: 2, k: .75 }); c.restore(); } View.world(c); });
      if (sk.st === 'stick') { View.queue(DUST.y, function (c) { View.at(c, DUST.x, DUST.y); bit(c, 6, -8, -12); View.world(c); }); if (!bubs.length) { sign(girl.x * T + 8, girl.y * T + 14 - 24, 'stick', t); } }
      else if (sk.st === '' && !bubs.length) { sign(girl.x * T + 8, girl.y * T + 14 - 24, 'talk', t); }
    },
    self: function (s) { if (sk.st === '' && snakeDue(s) && dist(DUST.x, DUST.y) < 84) { snakeScene(); return true; } return false; }
  });
  function snakeScene() {
    sk.st = 'wait'; tell([['snake-1', head(girl, 24)], function () { at(ao, 58, 22.9, 'down'); sk.st = 'out'; sfx('door'); }, 1.6, ['snake-2', head(ao)], function () { sk.st = 'rub2'; sfx('leaves'); }, 1.5, function () { faceHer(ao); }, ['snake-3', head(ao)], function () { sk.st = 'in'; }, 1, ['snake-stick', head(girl, 24)]]);
  }
  spot('stick', 'Draw', 3, 1.4, function (s) { return snakeDue(s) && sk.st === 'stick' ? [56.4, 24] : null; }, snakeCard);

  /* ====================================================== 6. a phone in the bronze mirror */
  var MIRROR = person('ying-mirror'), ASK = ['mir-2', 'mir-3', 'mir-4', 'mir-5', 'mir-6', 'mir-7'], goldFace = {};
  function herFace() { return (YING.heads && YING.heads(day()).her) || 'ying-her'; }
  function golden(id) {// her painted face as bronze shows it: gold, a little soft
    if (goldFace[id]) { return goldFace[id]; } var im = View.img('assets/characters/face-' + id + '.png'); if (!im) { return null; } var q = document.createElement('canvas'), c; q.width = q.height = 84; c = q.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, 84, 84);
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .62; c.fillStyle = '#c0861a'; c.fillRect(0, 0, 84, 84); c.globalAlpha = .2; c.fillStyle = '#fae488'; c.fillRect(0, 0, 84, 84); return (goldFace[id] = q);
  }
  function mirrorPic(c, t) {
    var bg = pic('mirror'), id = herFace(), g = golden(id), im, ph = item('item-phone'), off = day() > 20, x = 116, y = 16 + (STILL ? 0 : Math.round(Math.sin(t * 1.6))); if (bg) { c.drawImage(bg, 0, 0); }
    if (g) { c.save(); c.beginPath(); c.arc(52, 48, 40, 0, 7); c.clip(); c.drawImage(g, 10, 12); c.restore(); } [[24, 26, 10], [22, 30, 7], [78, 70, 6]].forEach(function (q) { for (var i = 0; i < q[2]; i++) { r(c, q[0] + i, q[1] - i, 2, 1, '#faeb66'); } });
    if (ph) { r(c, x + 3, y + 7, 40, 62, off ? '#0e1213' : '#e7edf2'); if (!off) { im = View.img('assets/characters/face-' + id + '.png'); if (im) { c.save(); c.beginPath(); c.rect(x + 3, y + 7, 40, 62); c.clip(); r(c, x + 3, y + 7, 40, 62, '#a9c9d9'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, x - 7, y + 14, 58, 58); c.restore(); } } else { for (var i = 0; i < 22; i++) { r(c, x + 10 + i, y + 48 - i, 2, 1, '#2c2630'); } } c.imageSmoothingEnabled = false; c.drawImage(ph, x, y, 45, 75); }
  }
  async function mirror() {
    var m = mem(), n = m.n.mirror | 0, dead = day() > 20, k = ASK[(n - 1 + ASK.length) % ASK.length];
    await card({ name: 'The mirror maker', w: 176, h: 116, vw: 52, vh: 84, quiet: 1, pic: mirrorPic, body: function (o) {
      if (dead) { o.set('mir-21'); said('mir-21').then(function () { if (!o.over()) { o.set(['mir-21', 'mir-21m']); say('mir-21m'); } }); return; }
      if (today('mirror')) { o.set('mir-1c'); say('mir-1c'); return; }
      if (!n) { o.set('mir-1'); say('mir-1'); o.buttons(['mir-1a', 'mir-1b'].map(function (a) { return { k: a, stay: async function () { o.set(a); o.buttons([OK()]); await said(a); if (!o.over()) { o.set('mir-1c'); say('mir-1c'); } } }; })); return; }
      quiz(o, k, [k + 'a', k + 'b', k + 'c'], 'mir-again', async function () { o.set(k + 'z'); o.buttons([OK()]); await said(k + 'z'); if (!o.over() && k === 'mir-7') { o.set([k + 'z', 'mir-7m']); say('mir-7m'); } });
    } });
    mark('mirror'); coin('mirror');
  }
  MINE['ying-mirror'] = async function () { if (today('mirror') || !dayTime(S())) { return false; } await mirror(); return true; };
  spot('mirror', 'The mirror', 2, 1, function (s) { return dayTime(s) ? [15.5, 10] : null; }, mirror);
  pop({ draw: function (t, s) { if (dayTime(s) && !today('mirror') && !bubs.length && near(MIRROR.x * T, MIRROR.y * T, 200, 140)) { sign(MIRROR.x * T + 8, MIRROR.y * T + 14 - 33, 'mirror', t); } } });
  var START = { flight: flight, look: lookUp, snake: snakeScene, snakecard: snakeCard, story: storyCard, mirror: mirror, lead: lead, feed: feed };

  /* ---------- the people the map already has ---------- */
  var mineP = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === mineP) { return; } var orig = Visits.person;
    mineP = Visits.person = async function (q) { if (q && S() && live()) { if (q._p6 !== undefined) { return q._p6 ? q._p6(q) : null; } if (MINE[q.id] && await MINE[q.id](q)) { return; } } return orig.apply(this, arguments); };
  }

  /* ---------- who starts by itself ---------- */
  function director(dt, s, t) {
    var k = s.day + '|' + s.phase; if (k !== tKey) { tKey = k; T0 = now(); } idle = ET.P.moving ? 0 : idle + dt; if (!may()) { return; }
    for (var i = 0; i < POPS.length; i++) { if (POPS[i].self && POPS[i].self(s, t)) { began(); return; } }
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0;
  function tidy() { if (bubs.length || scene) { clearBubs(); } if (cine) { cine = null; fly = null; plume = null; stage().classList.remove('yp-cine'); if (window.ET && ET.G) { ET.G.busy = false; } } }
  function same(q, p) { return q.who === p.who && Math.abs(q.x * T + 8 - p.x) < 5 && Math.abs(q.y * T + 14 - p.y) < 5; }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    try {
      hook(); var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))); lastT = t;
      if (o.scene !== 'out') { cineTick(dt); bubbles(); return base.call(this, c, o); }
      POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); cineTick(dt); director(dt, s, t); bubbles();
      var night = !dayTime(s), ppl = (o.people || []).filter(function (p) { return p.x > -200 && !acts.some(function (q) { return same(q, p); }); });
      acts.forEach(function (q, i) { if (q.x > -50 && !q.own && (!night || q.night)) { ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 31 + i }); } });
      o2 = Object.assign({}, o, { people: lookers(ppl), under: function (cc) { if (o.under) { o.under(cc); } POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } }); View.world(cc); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("October's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  // what the second file, life/ying-more.js (pop-ups 7 to 18), uses of this one
  var KIT = { S: S, L: L, T: T, r: r, INK: K, pl: pl, STILL: STILL, MINE: MINE, START: START, mem: mem, save: save, day: day, is: is, today: today, mark: mark, coin: coin, live: live, panel: panel, dayTime: dayTime, evening: evening, visit: visit, lessonAt: lessonAt, dist: dist, near: near, now: now, wait: wait, sfx: sfx, pic: pic, item: item, bit: bit, cell: cell, icon: icon,
    say: say, said: said, note: note, hz: hz, bubble: bubble, drop: drop, tell: tell, quiet: function () { return !bubs.length && !scene; }, card: card, quiz: quiz, OK: OK, face: face, el: el, css: css, actor: actor, own: own, away: away, at: at, head: head, herHead: herHead, over: over, began: began, person: person, hide: hide, step: step, route: route, follow: follow, faceHer: faceHer, spot: spot, sign: sign, stand: stand, glint: glint, pop: pop, thing: thing, veil: veil, paint: paint, look: look, kid: kid, mine: mine, NIL: NIL,
    lookers: function (f) { LOOK.push(f); }, melons: function (f) { MELONS = f; }, greyDue: greyDue, dayStart: function () { return T0; } };

  // starts one now, for the checks and the pictures
  function act(id) { var p = pl.spots.filter(function (q) { return q.id === 'yp-' + id; })[0]; return p && p.act(); }
  API = window.YingPops = {
    kit: KIT, auto: false, hold: false, err: null, may: function () { return { ok: may(), panel: panel(), t: now() - T0, self: now() - lastSelf, door: atDoor() }; },
    start: function (id) { return START[id] ? START[id]() : act(id); }, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); },
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; }, keys: function () { L('x'); return Object.keys(TX); },
    spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    state: function () { return { bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, cine: !!cine, grey: gh.st, snake: sk.st, people: acts.filter(function (q) { return q.x > -50; }).map(function (q) { return [q.id, +q.x.toFixed(1), +q.y.toFixed(1)]; }) }; }
  };
})();

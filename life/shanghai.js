/* EnglishTown: June's pop-ups, what happens in Shanghai while she walks around (plans/06-june/pop-ups.md is the design; the
   numbers below are its numbers). Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them.
   The first time she finds one she gets one coin; after that it is only for fun.
   Rules kept in one place: may() below. One starts by itself at a time, ten seconds apart, never in the first seconds of a day,
   never while a card, talk, lesson, job or his evening's talk is open, never when she stands at a door.
   Only while June is the month being played (SH.live()) and she is in Shanghai.
   Every word is a row of curriculum/lines/06-popups.csv (pop-m6-<key>, built by curriculum/build-lines.js): L('ding-1') gives
   {v: voice, t: text, me: her own words}. June has no Chinese help lines by day, and these have none either.
   How: World.draw is wrapped (like life/changan.js): people who walk go into the frame's list, things are drawn with View.queue.
   What she can tap are people (Visits.person) and spots of the place (their x and y move with the thing).
   Pictures: assets/world/june-popup-*.png (tools/draft/june/popups.py), the June props and the people's own sheets.
   Save: S.pop6 = {n, day, coin, ...}, added when missing.
   Under ?test=1 nothing starts by itself (ShanghaiPops.auto = true turns it on) and a card answers itself (ShanghaiPops.hold).
   window.ShanghaiPops: {auto, hold, start(id), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var SH = window.SH, pl = window.Places && Places.get && Places.get('shanghai'), Pix = window.Pix;
  if (!SH || !pl || !Pix || !window.World || !World.draw || !window.View || !window.Actors) { return; }
  var T = 16, K = '#17080e', r = Pix.r, D = window.DATA, API;
  var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop6)) { s.pop6 = {}; } ['n', 'day', 'coin'].forEach(function (k) { if (!obj(s.pop6[k])) { s.pop6[k] = {}; } }); return s.pop6; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function live() { return SH.live() && window.Town && Town.place === 'shanghai'; }
  function out() { return ET.G.scene === 'out'; }
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy && !(stair && stair.her) || ET.G.mini)) || !!cardOn; }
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
  function pic(n) { return View.img('assets/world/june-popup-' + n + '.png'); }
  function prop(n) { return View.img('assets/world/june-prop-' + n + '.png'); }
  var ICONS = ['cap', 'watch', 'sandwich', 'buns', 'heart', 'train', 'note', 'camera', 'zzz', 'what', 'talk', 'hat', 'bird1', 'bird2', 'umbrella', 'drum', 'notesheet', 'dumpling'];
  function icon(c, id, x, y, s) { var im = pic('icons'), i = ICONS.indexOf(id); if (im && i >= 0) { c.drawImage(im, i * 24, 0, 24, 24, Math.round(x), Math.round(y), 24 * (s || 1), 24 * (s || 1)); } }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m6-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); return l.t && window.Snd && Snd.say ? Promise.resolve(Snd.say(l.t, l.v)) : Promise.resolve(); }
  // says it and waits until it is over (or about as long as it takes to read)
  function said(k) { return Promise.race([Promise.all([say(k), wait(L(k).t.split(' ').length * 260 + 500)]), wait(7000)]); }

  /* ---------- sounds of June: a bell with a long tail, softer the further away ---------- */
  var ac = null;
  function note(f, at, v, d, type) {
    try {
      if (window.TEST || (window.Snd && Snd.muted)) { return; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      [[1, 1, 1], [2.01, .3, .5], [2.76, .12, .3]].slice(0, type ? 1 : 3).forEach(function (q) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .03 + at; o.type = type || 'sine'; o.frequency.value = f * q[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * q[1], t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d * q[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d * q[2] + .05); });
    } catch (e) {}
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.p6-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p6-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center}' +
    '.p6-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.p6-bub.me{background:#fff}.p6-bub.below{transform:translate(-50%,8px)}.p6-bub.below:after{bottom:auto;top:-8px;border:6px solid transparent;border-bottom-color:#2b161b;border-top:0}.p6-bub>div,.p6-tx{text-wrap:balance}' +
    '.p6-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p6-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f3e9d2;color:#2b161b;border:3px solid #2b161b;outline:2px solid #c99130;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p6-card.col{flex-direction:column;gap:clamp(4px,1.4cqh,12px)}.p6-card.col .p6-side{max-width:100%;width:100%;flex-direction:row;align-items:center;justify-content:space-between}.p6-card.col .p6-nm{display:none!important}.p6-b.hit{transform:translateY(3px);box-shadow:none;background:#e8bc42}.p6-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}.p6-tap{cursor:pointer;touch-action:none}' +
    '.p6-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p6-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,22px)}.p6-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25}.p6-tx.me{color:#3a4557}' +
    '.p6-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.p6-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;cursor:pointer;text-align:left}.p6-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.p6-b.q{background:#23584b;color:#fff8e4}' +
    '.p6-news{position:relative;flex:none;width:clamp(200px,38cqw,440px);height:clamp(200px,80cqh,520px);overflow:hidden;background:#efe4c8;border:2px solid #2b161b;box-shadow:3px 3px 0 #c9b992,4px 4px 0 #2b161b;color:#241a18}.p6-page{position:absolute;inset:0;padding:3% 5%;display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;transition:transform 1.1s ease-in-out}.p6-page.near{transform:scale(1.9)}' +
    '.p6-page canvas{border:0;border-radius:0;width:88%;margin-top:2%}.p6-date{font:700 clamp(9px,2.6cqh,15px)/1.4 Georgia,"Times New Roman",serif;letter-spacing:.02em}.p6-mast{font:700 clamp(13px,4.2cqh,26px)/1.1 Georgia,"Times New Roman",serif;width:100%;text-align:center;border-top:2px solid #241a18;border-bottom:2px solid #241a18;padding:1% 0;letter-spacing:.06em;white-space:nowrap}' +
    '.p6-hl{font:900 clamp(19px,7cqh,42px)/1.02 Georgia,"Times New Roman",serif;text-align:center;margin-top:3%;text-wrap:balance}.p6-cols{flex:1;width:92%;margin-top:3%;overflow:hidden;background:repeating-linear-gradient(#8a7f70 0 1px,transparent 1px 6px) 0 0/46% 100% no-repeat,repeating-linear-gradient(#8a7f70 0 1px,transparent 1px 6px) 100% 0/46% 100% no-repeat}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [];
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p6-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, o) {
    o = o || {}; var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'p6-bub' + (l.me ? ' me' : '') + (o.below ? ' below' : ''), null, y); el('div', '', l.t, e);
    var b = { e: e, at: at, below: o.below, end: now() + (o.secs || Math.max(2.4, l.t.split(' ').length * .42 + 1.1)) }; bubs.push(b); seat(b);
    if (!o.mute) { say(k); } return b;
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
     buttons: [{k: key | t: text, v, stay: fn(button), q: the closing one}], body(side, end, set)}) -> the value of the button she taps.
     No button given: one "OK". It stays inside a 568 by 320 phone. */
  var cardOn = null, cardEnd = null;
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, tx, done = false, raf = 0, t0 = performance.now(), bs = o.buttons || [{ t: 'OK', v: 'ok', q: 1 }]; if (!st) { res(null); return; }
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p6-shade', null, st); ca = el('div', 'p6-card' + (o.col ? ' col' : ''), null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', o.tap ? 'p6-tap' : '', null, ca); cv.width = o.w; cv.height = o.h; var dpr = window.devicePixelRatio || 1, k = Math.max(dpr, Math.floor(Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px';
        var paint = function () { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('June card', e); } } raf = requestAnimationFrame(paint); }; paint();
        if (o.tap) { cv.addEventListener('pointerdown', function (ev) { ev.preventDefault(); var b = cv.getBoundingClientRect(); o.tap((ev.clientX - b.left) / b.width * o.w, (ev.clientY - b.top) / b.height * o.h); }); }
      }
      side = el('div', 'p6-side', null, ca); var nm = el('div', 'p6-nm', o.name || '', side);
      tx = el('div', '', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'p6-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      cardEnd = function () { end(null); }; set(o.text);
      var row = el('div', 'p6-bs', null, side), all = [];
      function buttons(list) {
        row.textContent = ''; all = []; list.forEach(function (b) {
          var e = el('button', 'p6-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e); b.e = e;
          e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - t0 < 350 && !window.TEST) { return; } if (b.stay) { b.stay(e); return; } if (b.k) { say(b.k); } end(b.v === undefined ? b.k || b.t : b.v); };
        });
      }
      buttons(bs); if (o.body) { o.body({ side: side, end: end, set: set, buttons: buttons, row: row, card: ca, over: function () { return done; } }); }
      function key(ev) { var n = +ev.key; ev.stopPropagation(); if (n >= 1 && n <= all.length) { ev.preventDefault(); all[n - 1].click(); } else if ((all.length === 1 && /^(Enter| |e|E)$/.test(ev.key)) || ev.key === 'Escape') { ev.preventDefault(); if (all.length) { all[all.length - 1].click(); } } }
      window.addEventListener('keydown', key, true); sh.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); }); sh.addEventListener('click', function (ev) { ev.stopPropagation(); });
      if (o.text && !o.quiet) { [].concat(o.text).reduce(function (p, k) { return p.then(function () { return done ? null : said(k); }); }, Promise.resolve()); }
      if (window.TEST && !API.hold) { setTimeout(function () { end(bs[0] && (bs[0].v === undefined ? bs[0].k || bs[0].t : bs[0].v)); }, 20); }
    });
  }
  // a painted face (characters/face-<id>.png) with its shoulders on the picture's bottom edge
  function face(c, id, x, y, size) { var im = View.img('assets/characters/face-' + id + '.png'); if (im) { c.drawImage(im, x, y, size, size); } }

  /* ---------- people of my own, spots, and who may start ---------- */
  var acts = [], T0 = 0, tKey = '', lastSelf = -99, idle = 0;
  function actor(id, who, voice, name, tap) { var q = { id: 'pop6-' + id, who: who, name: name, voice: voice, x: -99, y: -99, dir: 'down', say: ['Hello!'], _p6: tap, step: 0, moving: false }; acts.push(q); pl.people.push(q); return q; }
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
    var i = pl.people.indexOf(person(id)), old = pl.people[i], q = {}, gone = function () { return SH.live() && !!S() && when(); }; if (!old) { return; }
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
    var p = { id: 'pop6-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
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

  /* ====================================================== 1. the headline board */
  var HL = ['RICE COSTS MORE THIS WEEK', 'RICE COSTS LESS THIS WEEK', 'DRAGON BOATS TODAY!', 'IT IS HOT', 'IT IS STILL HOT', 'FILM STAR SAYS YES!', 'THE BIG WEDDING IS TODAY', 'THE GROOM CRIED'];
  var WEEK = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Monday'];   // 1 June 1937 was a Tuesday
  function newsOf(d) { return d < 6 ? 1 : d < 13 ? 2 : d === 13 ? 3 : d < 19 ? 4 : d < 22 ? 5 : d < 26 ? 6 : d === 26 ? 7 : 8; }
  async function board() {
    var d = day(), n = newsOf(d), page, m = mem();
    function paper(ca) {
      var p = el('div', 'p6-news', null, ca), cv, im; page = el('div', 'p6-page', null, p); el('div', 'p6-date', WEEK[(d - 1) % 7] + ', ' + d + ' June 1937', page); el('div', 'p6-mast', 'THE MORNING PAPER', page); el('div', 'p6-hl', HL[n - 1], page);
      cv = el('canvas', '', null, page); cv.width = 96; cv.height = 60; (function put(k) { im = pic('news'); if (im) { cv.getContext('2d').drawImage(im, (n - 1) * 96, 0, 96, 60, 0, 0, 96, 60); } else if (k < 40) { setTimeout(function () { put(k + 1); }, 100); } })(0); el('div', 'p6-cols', null, page);
    }
    await card({ name: 'Mr Ding', el: paper, body: async function (o) {
      var busy = 0;
      async function read(first) {
        var me = ++busy; o.set('head-' + n); await said('head-' + n); if (o.over() || me !== busy) { return; } o.set('ding-' + n); await said('ding-' + n); if (o.over() || me !== busy || !first) { return; }
        page.classList.add('near'); await wait(1100); var k = d === 1 ? 'date-1' : d > 21 && d % 2 ? 'date-2' : '';   // what she looks at is the date
        if (k && !o.over() && me === busy) { o.set(k); say(k); } await wait(2000); page.classList.remove('near'); await wait(700);
        if (d > 21 && !(d % 2) && !o.over() && me === busy) { o.set('ding-line'); say('ding-line'); }
      }
      o.buttons([{ k: 'board-say', stay: async function () { page.classList.remove('near'); busy++; o.set('board-say'); await said('board-say'); if (!o.over()) { read(false); } } }, { k: 'board-page', stay: async function () { page.classList.remove('near'); var me = ++busy; o.set('board-page'); await said('board-page'); if (!o.over() && me === busy) { o.set('ding-page'); say('ding-page'); } } }, { t: 'OK', q: 1 }]);
      read(true);
    } });
    mark('board'); coin('board');
  }
  (function () { var p = pl.spots.filter(function (q) { return q.id === 'headlines'; })[0]; if (p) { p.act = board; p.label = 'Newspaper'; } })();
  pop({ draw: function (t) { if (!today('board') && dayTime() && near(22 * T, 9 * T, 230, 160) && dist(22 * T, 10 * T) > 26) { sign(22 * T, 10 * T - 42, 'what', t); } } });

  /* ====================================================== 2. the grey cap. x, y: the ground under it (map units); spot in tiles; from: where the boy comes from */
  var CAPS = { 14: { x: 736, y: 126, q: 6, spot: [45, 7.6, 2, .9], from: [31, 10], to: [45, 8] }, 16: { x: 474, y: 416.5, q: 34, spot: [28.6, 27.8, 2, 1], from: [44, 28], to: [30, 28] },
    17: { x: 197, y: 400, q: 1, spot: [11.4, 24.3, 1.6, .8], from: [11, 15], to: [12, 25] }, 18: { x: 960, y: 526.5, q: 3, spot: [59.3, 32.3, 1.4, .9], from: [59, 43], to: [60, 34] }, 19: { x: 84, y: 673, q: 0, spot: [4.4, 41.5, 1.4, 1], from: [21, 43], to: [5, 42] } };
  Actors.WHO.shsixbare = Actors.WHO.shsixbare || { walk: 1, world: 6 };
  var six = actor('six', 'shsixbare', 'shsix', 'The boy', null), cap = { d: 0, mode: 'lie' };
  function capHere(s) { return dayTime(s) && CAPS[s.day] && !today('cap') ? CAPS[s.day] : null; }
  function capFound(d) { var m = mem(); if (!obj(m.caps)) { m.caps = {}; } m.caps[d] = 1; mark('cap'); coin('cap'); }
  function capAll() { var m = mem(); if (m.capsAll || !m.caps || Object.keys(m.caps).length < 6) { return; } m.capsAll = 1; card({ name: 'Mr Gu', text: 'cap-all', w: 96, h: 84, pic: function (c) { r(c, 0, 0, 96, 84, '#6f8a7c'); r(c, 0, 0, 96, 40, '#7e9a8a'); face(c, 'shgu', 0, -8, 92); icon(c, 'cap', 66, 4, 1); } }); save(); }
  pop({
    tick: function (dt, s) {
      if (cap.d !== s.day) { cap = { d: s.day, mode: 'lie' }; away(six); } var C = CAPS[s.day]; if (!C || !dayTime(s)) { away(six); return; }
      if (cap.mode === 'lie') { if (today('cap')) { return; } if (dist(C.x, C.y) < 52 && !panel()) { cap.path = route(C.from[0], C.from[1], C.to[0], C.to[1]); cap.mode = 'come'; cap.t = 0; six.who = 'shsixbare'; if (cap.path) { at(six, C.from[0], C.from[1]); } } return; }
      cap.t += dt; if (panel()) { six.moving = false; return; }
      if (cap.mode === 'come') { if (cap.t > .5 && follow(six, cap.path, 128, dt)) { capAway(C); } }
      else if (cap.mode === 'held') {   // she has it: he stops a few steps away and looks at her
        if (dist(six.x * T + 8, six.y * T + 14) > 62 && cap.path && cap.path.length > 1) { follow(six, cap.path, 118, dt); } else { faceHer(six); }
        if (!bubs.length && !scene) { cap.mode = 'give'; cap.t = 0; }
      } else if (cap.mode === 'give') { if (follow(six, cap.path, 118, dt) || cap.t > 4) { capAway(C); } }
      else if (cap.mode === 'off') { if (follow(six, cap.path, 128, dt)) { away(six); cap.mode = 'none'; if (today('cap')) { setTimeout(capAll, 600); } } }
      else if (cap.mode === 'none' && !today('cap') && dist(C.x, C.y) > 230) { cap.mode = 'lie'; }   // he was quicker: she can try again
    },
    draw: function (t, s) {
      var C = CAPS[s.day]; if (!C || !dayTime(s) || !near(C.x, C.y, 260, 190)) { return; } var im = pic('cap'); if (!im) { return; }
      if (s.day === 17) { stand(prop('flowerpot'), C.x - 14, C.y - 2, 0); stand(prop('flowerpot-1'), C.x + 14, C.y - 2, 0); }
      if (s.day === 18) { stand(pic('crate'), C.x, C.y + 1.5, 0); }
      if (cap.mode === 'held' && im) { var x = ET.P.x + (ET.P.dir === 'left' ? -9 : 9), y = ET.P.y; View.queue(y + (ET.P.dir === 'up' ? -.2 : .2), function (c) { View.at(c, x, y - 12); c.drawImage(im, -12, -10); View.world(c); }); return; }
      if (today('cap') && cap.mode !== 'give' || cap.mode === 'off' || cap.mode === 'none') { return; }
      if (cap.mode === 'give') { stand(im, cap.x, cap.y, 0, 1); return; }
      if (s.day === 16) { View.queue(449, function (c) { View.at(c, C.x, C.y); c.save(); c.beginPath(); c.rect(-7, -20, 14, 19); c.clip(); c.drawImage(im, -13, -16); c.restore(); View.world(c); }); glint(C.x, C.y - 3, t); return; }
      if (s.day === 18) { View.queue(C.y + 2, function (c) { View.at(c, C.x, C.y); c.drawImage(im, 0, 0, 24, 11, -12, -35, 24, 11); View.world(c); }); glint(C.x + 4, C.y - 15, t); return; }
      stand(im, C.x, C.y, 0, C.q); glint(C.x + 3, C.y - 5, t);
    }
  });
  function capAway(C) { six.who = 'shsix'; cap.mode = 'off'; sfx('step'); var a = Math.round(six.x), b = Math.round(six.y); cap.path = route(a, b, C.from[0], C.from[1]) || [[six.x + 14, six.y]]; }
  spot('cap', 'A cap', 1, 1, function (s) { var C = capHere(s); return C && (cap.mode === 'lie' || cap.mode === 'come') ? C.spot : null; }, function () {
    var C = capHere(S()), m = mem(), d = day(); if (!C) { return; } if (cap.mode === 'lie') { cap.path = route(C.from[0], C.from[1], C.to[0], C.to[1]); at(six, C.from[0], C.from[1]); six.who = 'shsixbare'; }
    cap.mode = 'held'; cap.t = 0; cap.x = ET.P.x + 12; cap.y = ET.P.y + 2; began(); capFound(d); tell([['cap-' + d, herHead], .5, ['cap-give', herHead]]);
  });
  // the spot's own width and height follow the day
  (function () { var p = pl.spots.filter(function (q) { return q.id === 'pop6-cap'; })[0]; ['w', 'h'].forEach(function (k, i) { Object.defineProperty(p, k, { get: function () { var C = S() && CAPS[S().day]; return C ? C.spot[2 + i] : 1; } }); }); })();

  /* ====================================================== 3. the Custom House chime */
  var HOURS = [9, 12, 3, 7], gent = actor('gent', 'shman1', 'shman1', 'A gentleman', clock), lady = actor('bundlady', 'shlady2', 'shlady2', 'A lady', null), man = actor('bundman', 'shboy3', 'shboy3', 'A young man', null);
  var chime = { on: 0, t: 0, look: 0 }, STROLL = [[lady, 57, 63, 28.2, 15], [man, 64.5, 68.5, 21.5, 20]];
  function hour(s) { return evening(s) ? 3 : Math.min(2, visit(s)); }
  function holdBund(on) { ((pl.alive || {}).strangers || []).forEach(function (q) { if (!/^s[24]$/.test(q.id)) { return; } if (on && q.p6sp === undefined) { q.p6sp = q.speed; q.speed = .0001; } else if (!on && q.p6sp !== undefined) { q.speed = q.p6sp; delete q.p6sp; } }); }
  function ring(s, whole) {
    var far = Math.hypot(ET.P.x - 59 * T, ET.P.y - 22 * T), v = Math.max(.012, .09 * Math.pow(Math.max(0, 1 - far / 760), 1.6)), h = HOURS[hour(s)], A = [76, 72, 74, 67], B = [67, 74, 76, 72], tune = whole ? A.concat(B, [76, 74, 72, 67], B) : A.concat(B), at = 0;
    tune.forEach(function (m, i) { note(hz(m - 5), at, v * .7, 2.2); at += i % 4 === 3 ? 1.1 : .55; }); at += .5; for (var i = 0; i < h; i++) { note(hz(48), at + i * 1.15, v, 3.2); }
    chime = { on: 1, t: 0, look: 3.2, end: at + h * 1.15 };
  }
  pop({
    tick: function (dt, s, t) {
      var k = s.day + '|' + s.phase + '|' + visit(s), m = mem();
      if (m.chime !== k && t - T0 > 2.5 && !panel() && (API.auto || !window.TEST) && (dayTime(s) || evening(s))) { m.chime = k; ring(s, s.day === 24 && evening(s)); }
      if (chime.on) { chime.t += dt; if (chime.t > chime.look) { holdBund(false); } else { holdBund(true); } if (chime.t > chime.end) { chime.on = 0; } }
      var up = chime.on && chime.t < chime.look, d = dayTime(s); if (!d) { [gent, lady, man].forEach(away); return; }
      at(gent, 57.3, 25.1); if (up) { gent.dir = chime.t < 1.8 ? 'up' : 'down'; } else if (dist(gent.x * T + 8, gent.y * T + 14) < 60) { faceHer(gent); } else { gent.dir = 'right'; }
      STROLL.forEach(function (q, i) { var p = q[0]; if (p.x < 0) { at(p, q[1] + 1 + i, q[3]); p.go = 1; p.rest = 0; } if (up) { p.moving = false; p.dir = 'up'; return; } if (p.rest > 0) { p.rest -= dt; p.moving = false; return; } if (dist(p.x * T + 8, p.y * T + 14) < 15) { p.moving = false; return; } if (step(p, p.go ? q[2] : q[1], q[3], q[4], dt)) { p.go = p.go ? 0 : 1; p.rest = 3; p.dir = i ? 'right' : 'up'; } });
    },
    draw: function (t, s) {
      if (!near(61 * T, 24 * T, 330, 220)) { return; }
      if (chime.on && chime.t > .5 && chime.t < chime.look) { [gent, lady, man].forEach(function (q) { if (q.x > 0) { sign(q.x * T + 8, q.y * T + 14 - 33, 'watch', t); } }); }
      else if (!mem().n.clock && gent.x > 0) { sign(gent.x * T + 8, gent.y * T + 14 - 33, 'watch', t); }
    }
  });
  async function clock() {
    var s = S(), h = hour(s), ours = h === 3 && s.day >= 25, n = (mem().n.clock | 0) % 2 + 1, tx = ours ? ['clock-7', 'clock-ours'] : h === 3 ? ['clock-7'] : ['clock-' + HOURS[h], 'watch-' + n];
    await card({ name: h === 3 ? 'The Custom House' : 'A gentleman', text: tx, w: 104, h: 104, live: 1, pic: function (c, t) {
      var im = View.img('assets/world/june-bld-custom.png'), a, i; r(c, 0, 0, 104, 104, h === 3 ? '#2a3346' : '#b3d2cf'); if (im) { c.drawImage(im, 60, 62, 104, 104, 0, 0, 104, 104); if (h === 3) { c.save(); c.globalAlpha = .45; r(c, 0, 0, 104, 104, '#181e2e'); c.restore(); Pix.disc(c, 52, 50, 28, '#ffe9a8'); for (i = 0; i < 12; i++) { a = i / 12 * 6.2832; r(c, Math.round(52 + Math.sin(a) * 24) - 1, Math.round(50 - Math.cos(a) * 24) - 1, 2, 2, '#2b161b'); } } }
      function hand(a, len, w) { for (var i = -3; i <= len; i++) { r(c, Math.round(52 + Math.sin(a) * i - w / 2), Math.round(50 - Math.cos(a) * i - w / 2), w, w, '#2b161b'); } } hand(HOURS[h] / 12 * 6.2832, 13, 4); hand(Math.min(1, t / 1.2) * 6.2832, 21, 2); r(c, 50, 48, 4, 4, '#a52f2d');
    } });
    mark('clock'); coin('clock');
  }
  spot('clock', 'The clock', 2.6, .8, function (s) { return dayTime(s) || evening(s) ? [60.2, 24] : null; }, clock);

  /* ====================================================== 11. Mrs Zhou's gossip, from the window over her own door */
  var TALES = [3, 5, 8, 9, 11, 14, 17, 19, 22, 23, 26, 29], WIN = { x: 119, y: 523 };   // the middle of the window sill, map units
  function tale(s) { for (var i = TALES.length - 1; i >= 0; i--) { if (TALES[i] <= s.day) { return TALES[i]; } } return 0; }
  function heardTale(k) { var g = mem().gossip; return obj(g) && !!g[k]; }
  function atWindow(s) { var k = tale(s); return !!k && dayTime(s) && visit(s) >= 1 && s.day !== 13 && s.day !== 30 && !lessonAt('lane') && (!heardTale(k) || today('gossip')); }
  hide('shzhou', function () { return atWindow(S()); });
  pop({
    draw: function (t, s) {
      if (!atWindow(s) || !near(WIN.x, WIN.y + 50, 260, 200)) { return; }
      View.queue(561, function (c) {
        var fr = Actors.frame('shzhou', { dir: 'down', seed: 3 }), im = View.img('assets/characters/char-shzhou-' + fr.kind + '.png'); if (!im) { return; } View.at(c, WIN.x, WIN.y);
        r(c, -21, -33, 42, 33, '#3b2a2c'); r(c, -21, -33, 42, 5, '#2a1c20'); r(c, -21, -33, 6, 33, '#c0426a'); r(c, 15, -33, 6, 33, '#c0426a'); r(c, -19, -33, 1, 33, '#e58aa4'); r(c, 17, -33, 1, 33, '#e58aa4');
        c.drawImage(im, (fr.i % 4) * 48, Math.floor(fr.i / 4) * 64, 48, 36, -24, -44, 48, 36); r(c, -22, -9, 44, 9, K); r(c, -21, -8, 42, 7, '#3d6895'); r(c, -21, -8, 42, 2, '#638ab1'); r(c, -14, -5, 2, 2, '#e8bc42'); r(c, 2, -4, 2, 2, '#e8bc42'); r(c, 13, -5, 2, 2, '#e8bc42'); View.world(c);
      });
      if (mem().bun === s.day) { View.queue(562, function (c) { View.at(c, WIN.x + 26, WIN.y); r(c, 0, -2, 1, 34, '#dfd8c6'); icon(c, 'buns', -12, 26); View.world(c); }); }
      if (!today('gossip') && !bubs.length) { sign(WIN.x + 34, WIN.y + 6, 'talk', t); }
    },
    self: function (s) { if (atWindow(s) && !today('gossip') && !today('psst') && ET.P.x > 60 && ET.P.x < 172 && ET.P.y > 560 && ET.P.y < 620) { mem().day.psst = s.day; bubble('psst', over(WIN.x, WIN.y), { below: 1 }); return true; } return false; }
  });
  spot('gossip', 'Mrs Zhou', 3.4, 1.2, function (s) { return atWindow(s) ? [5, 35] : null; }, async function () {
    var s = S(), k = tale(s), m = mem(), last = k === 29, old = today('gossip');
    function view(c, t) {
      var im = View.img('assets/world/june-bld-lane.png'), i; r(c, 0, 0, 112, 92, '#7a7e82'); if (im) { c.drawImage(im, 50, 168 + 54, 56, 46, 0, 0, 112, 92); } r(c, 12, 14, 88, 66, '#3b2a2c'); r(c, 12, 14, 88, 8, '#2a1c20'); face(c, 'shzhou', 22, 12 + (STILL ? 0 : Math.round(Math.sin(t * 2))), 68);
      [[12, 1], [86, -1]].forEach(function (q) { r(c, q[0], 14, 14, 66, '#c0426a'); for (i = 0; i < 14; i += 5) { r(c, q[0] + i, 14, 2, 66, '#e58aa4'); r(c, q[0] + i + 3, 14, 1, 66, '#8a2a4a'); } }); r(c, 10, 74, 92, 14, K); r(c, 11, 75, 90, 12, '#3d6895'); r(c, 11, 75, 90, 3, '#638ab1'); for (i = 0; i < 6; i++) { r(c, 18 + i * 15, 80 + (i % 2) * 3, 3, 3, '#e8bc42'); }
    }
    await card({ name: 'Mrs Zhou', text: 'gossip-' + k, w: 112, h: 92, live: 1, pic: view, body: function (o) {
      var go = { k: 'gotogo', q: 1, v: 'go' };
      if (last) { o.buttons([{ t: 'Smile', q: 1, v: 'smile' }]); return; }
      o.buttons([{ k: 'really', v: 'ok', stay: async function () { o.set('really'); o.buttons([go]); await said('really'); if (!o.over()) { o.set('more-' + k); say('more-' + k); } } }, go]);
    } }).then(function (v) { if (v === 'go') { bubble('gogo', over(WIN.x, WIN.y), { below: 1 }); } });
    if (!obj(m.gossip)) { m.gossip = {}; } var fresh = !m.gossip[k]; m.gossip[k] = 1; if (!old) { mark('gossip'); } coin('gossip');
    if (fresh && last) { heart = now(); }
    if (fresh && !m.bun && Object.keys(m.gossip).length >= 10) { m.bun = s.day; save(); await wait(2600); await card({ name: 'Mrs Zhou', text: 'basket', w: 112, h: 92, live: 1, pic: function (c, t) { view(c, t); var y = Math.min(30, t * 26); r(c, 56, 40, 1, Math.round(y) + 6, '#dfd8c6'); icon(c, 'buns', 32, 34 + Math.round(y), 2); } }); }
  });
  var heart = -9;
  pop({ draw: function (t) { var a = t - heart; if (a < 2.2) { View.queue(ET.P.y + 30, function (c) { View.at(c, ET.P.x, ET.P.y - 34 - a * 6); icon(c, 'heart', -12, -24); View.world(c); }); } } });

  /* ====================================================== 12. Ah Fu asleep in his rickshaw, around noon */
  var RIK = { x: 544, y: 544 }, nap = { n: 0, hat: 0, day: 0, last: -9 };
  function asleep(s) { return dayTime(s) && visit(s) === 1 && !lessonAt('taxi'); }
  hide('shahfu', function () { return asleep(S()); });
  pop({
    draw: function (t, s) {
      if (!asleep(s) || !near(RIK.x, RIK.y, 260, 190)) { return; } if (nap.day !== s.day) { nap = { n: 0, hat: 0, day: s.day, last: -9 }; }
      View.queue(RIK.y + 1, function (c) {
        var im = View.img('assets/characters/char-shahfu-walk.png'), rk = prop('rickshaw'), b = STILL ? 0 : Math.sin(t * 1.9) > 0 ? 1 : 0; if (!im || !rk) { return; } View.at(c, RIK.x, RIK.y);
        // from the chest up, in the seat; his own straw hat has slipped down over his face, and every breath lifts it
        c.save(); c.beginPath(); c.rect(-24, -90, 48, 58); c.clip(); if (nap.hat) { c.drawImage(im, 0, 0, 48, 46, -8, -72, 48, 46); } else { c.drawImage(im, 0, 14, 48, 32, -8, -58, 48, 32); c.drawImage(im, 0, 0, 48, 14, -8, -62 - b, 48, 14); } c.restore();
        c.drawImage(rk, 0, 36, 84, 30, -42, -30, 84, 30); View.world(c);
      });
      if (!STILL) { [0, 1, 2].forEach(function (i) { var k = (t * .4 + i / 3) % 1; View.queue(RIK.y + 60, function (c) { View.at(c, RIK.x + 14 + k * 12, RIK.y - 34 - k * 22); c.save(); c.globalAlpha = k < .15 ? k / .15 : 1 - k * .8; var z = 4 + Math.round(k * 4); r(c, 0, 0, z + 2, 3, '#fbf4e2'); for (var j = 0; j <= z; j++) { r(c, z - j, j, 2, 2, '#fbf4e2'); } r(c, 0, z, z + 2, 2, '#fbf4e2'); c.restore(); View.world(c); }); }); }
    }
  });
  spot('ahfu', 'Ah Fu', 2.6, 1.5, function (s) { return asleep(s) ? [32.7, 33.4] : null; }, function () {
    var s = S(), k, mouth = over(RIK.x + 7, RIK.y - 42); if (!nap.n) { mark('ahfu'); coin('ahfu'); }
    if (nap.n && nap.n % 3 === 2) { nap.hat = 1; nap.n++; bubble('sleep-hat', mouth); return; } nap.hat = 0;
    if (!nap.n) { k = 1; } else if (s.day === 18 && nap.n === 1) { k = 18; } else { nap.k = (nap.k || 1) % 3 + 1; k = nap.k + 1; } nap.n++; bubble('sleep-' + k, mouth);
  });
  /* ====================================================== 4. Pearl's lift handle: she drives */
  var GOODS = ['SOAP', 'SHOES', 'SILK', 'TOYS', 'ICE RINK'], WALLS = ['#e5d3b7', '#dca079', '#b3d2cf', '#e8bc42', '#a9c6e0'];
  function liftDue(s) { return dayTime(s) && s.day >= 8 && s.day <= 27 && !today('lift') && !lessonAt('sunlift'); }
  function liftLine(d) { return d === 14 ? 14 : d === 27 ? 27 : (d - 8) % 5 + 1; }
  function sprite(c, who, dir, x, y, k, blink) { var fr = blink ? { kind: 'talk', i: 1 } : { kind: 'walk', i: { down: 0, left: 1, right: 2, up: 3 }[dir] * 4 }, im = View.img('assets/characters/char-' + who + '-' + fr.kind + '.png'); if (im) { c.drawImage(im, (fr.i % 4) * 48, Math.floor(fr.i / 4) * 64, 48, 64, Math.round(x - 24 * k), Math.round(y - 63 * k), 48 * k, 64 * k); } }
  async function lift() {
    var s = S(), pos = 1, v = 0, hold = 0, off = null, gone = 0, last = 0;
    if (await card({ name: 'Pearl', text: 'lift-q', w: 96, h: 92, pic: function (c) { r(c, 0, 0, 96, 92, '#61372c'); r(c, 6, 0, 84, 92, '#835217'); r(c, 10, 0, 76, 92, '#a9c6e0'); r(c, 18, 0, 6, 92, '#c8dcea'); face(c, 'shpearl', 2, 2, 90); icon(c, 'sandwich', 66, 62, 1); }, buttons: [{ k: 'lift-yes', v: 1 }, { k: 'lift-no', v: 0, q: 1 }] }) !== 1) { mark('lift'); return; }
    mark('lift'); coin('lift');
    function view(c, t) {
      var dt = Math.min(.05, t - last), f, i, y; last = t; if (hold) { v = Math.min(1.05, v + dt * 1.6); } else { v = Math.max(0, v - dt * 9); } pos = Math.min(5, pos + v * dt); if (pos >= 5 && hold) { stop(); }
      r(c, 0, 0, 168, 158, '#e5d3b7'); r(c, 0, 0, 168, 4, '#c99130');
      for (f = Math.floor(pos); f <= Math.ceil(pos) + 1; f++) {   // the floors slide past the open door
        if (f < 1 || f > 5) { continue; } y = 146 + Math.round((pos - f) * 100); c.save(); c.beginPath(); c.rect(28, 46, 112, 100); c.clip(); r(c, 28, y - 92, 112, 92, WALLS[f - 1]); r(c, 28, y - 92, 112, 3, '#f3f5f6'); r(c, 28, y - 22, 112, 22, '#a98b72'); r(c, 28, y - 22, 112, 2, '#5f5146'); r(c, 28, y, 112, 8, '#5f5146'); r(c, 28, y, 112, 2, '#dfd8c6');
        for (i = 0; i < 3; i++) { r(c, 30 + i * 40, y - 66, 30, 34, 'rgba(255,255,255,.25)'); } r(c, 52, y - 90, 64, 16, K); r(c, 53, y - 89, 62, 14, '#5a191c'); View.pixText(c, f + ' ' + GOODS[f - 1], 84, y - 82, f === 5 ? 1 : 2, '#faeb66'); c.restore();
      }
      if (off !== null && gone < 1) { gone = Math.min(1, gone + dt * .8); }
      sprite(c, 'shman1', off === null ? 'up' : 'down', 112, 146 + (off === null ? 0 : Math.round(off * 100 * Math.min(1, gone * 2))) - 4, 1); if (off !== null && gone > .5 && Math.abs(off) > .12) { icon(c, 'what', 114, 50 + Math.round(off * 100)); }
      r(c, 20, 40, 8, 118, K); r(c, 21, 40, 6, 118, '#c0861a'); r(c, 21, 40, 2, 118, '#faeb66'); r(c, 140, 40, 8, 118, K); r(c, 141, 40, 6, 118, '#c0861a'); r(c, 141, 40, 2, 118, '#faeb66'); r(c, 20, 40, 128, 7, K); r(c, 21, 41, 126, 5, '#c0861a'); r(c, 21, 41, 126, 2, '#faeb66');
      r(c, 20, 146, 128, 12, K); r(c, 21, 147, 126, 11, '#61372c'); r(c, 21, 147, 126, 2, '#a98b72');
      for (i = 0; i < 6; i++) { r(c, 30 + i * 3, 47, 1, 99, i % 2 ? '#835217' : '#c0861a'); } sprite(c, 'shpearl', 'right', 48, 150, 1);
      c.save(); c.beginPath(); c.rect(40, 0, 90, 37); c.clip(); Pix.disc(c, 84, 36, 33, K); Pix.disc(c, 84, 36, 32, '#c0861a'); Pix.disc(c, 84, 36, 29, '#f3f5f6'); c.restore(); r(c, 50, 36, 69, 2, K);   // the arrow over the door
      for (i = 0; i < 5; i++) { var a = Math.PI * (1 - i / 4) * .84 + .25; View.pixText(c, String(i + 1), 84 + Math.cos(a) * 23, 36 - Math.sin(a) * 23, 1, '#2b161b'); }
      var b = Math.PI * (1 - (pos - 1) / 4) * .84 + .25; for (i = 0; i < 18; i++) { r(c, Math.round(84 + Math.cos(b) * i), Math.round(35 - Math.sin(b) * i), 2, 2, '#b2191b'); } r(c, 81, 32, 6, 5, '#c0861a');
    }
    var ui, stopped = 0;
    function stop() { if (stopped || pos < 1.15) { hold = 0; return; } hold = 0; stopped = 1; setTimeout(function () { if (ui.over()) { return; } var f = Math.max(1, Math.min(5, Math.round(pos))); off = pos - f; if (Math.abs(off) <= .12) { ui.set('lift-' + Math.max(2, f)); say('lift-' + Math.max(2, f)); if (f === 5) { sfx('star'); } } else { ui.set('lift-step'); say('lift-step'); } after(); }, 420); }
    function after() { ui.buttons([{ k: 'lift-again', stay: function () { pos = 1; v = 0; off = null; gone = 0; stopped = 0; start(); } }, { k: 'lift-bye', v: 'bye', q: 1 }]); }
    function start() {
      ui.set('lift-d' + liftLine(s.day)); ui.buttons([{ t: 'Hold the handle', stay: function () {} }, { k: 'lift-bye', v: 'bye', q: 1 }]); var b = ui.row.firstChild, by = 0;
      b.style.touchAction = 'none'; b.addEventListener('pointerdown', function (e) { e.preventDefault(); by = 1; hold = 1; try { b.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { if (hold) { stop(); } }); });
      b.addEventListener('click', function () { if (by) { by = 0; return; } if (hold) { stop(); } else { hold = 1; } });   // keyboard: 1 starts it, 1 again stops it
    }
    await card({ name: 'Pearl', w: 168, h: 158, vh: 84, live: 1, pic: view, body: function (o) { ui = o; start(); say('lift-d' + liftLine(s.day)); } });
    if (s.day === 15 && pos > 4.85 && !(obj(mem().caps) && mem().caps[15])) {   // the fifth floor on day 15: his cap, behind the flower pot
      await card({ text: ['cap-15', 'cap-15b'], w: 150, h: 112, pic: function (c) { var im = View.img('assets/world/june-room-sun5.png'), q = pic('cap'); if (im) { c.drawImage(im, 0, 240, 150, 112, 0, 0, 150, 112); } if (q) { c.save(); c.beginPath(); c.rect(66, 70, 40, 40); c.clip(); c.drawImage(q, 60, 82); c.restore(); r(c, 70, 98, 16, 2, 'rgba(28,18,40,.3)'); } } });
      capFound(15); capAll();
    }
  }
  MINE.shpearl = async function () { if (!liftDue(S())) { return false; } await lift(); return true; };
  pop({ draw: function (t, s) { var q = person('shpearl'); if (q && q.x > 0 && liftDue(s) && near(q.x * T, q.y * T, 230, 170) && !bubs.length) { sign(q.x * T + 8, q.y * T + 14 - 33, 'sandwich', t); } } });

  /* ====================================================== 5. the tram bell, and somebody small on the back step */
  var tram = { x: 1224, st: 'rest', t: -8, v: 0, go: -1, ring: 0 }, STOP = 312, TY = 224;
  (function () { var p = pl.things.filter(function (q) { return q.p === 'sh-tram' && q.x === 73; })[0]; if (!p) { return; } delete p.p; Object.defineProperty(p, 'p', { enumerable: true, configurable: true, get: function () { return live() && tram.st !== 'rest' ? 'sh-away' : 'sh-tram'; } }); })();
  function ding() { if (near(tram.x, TY, 330, 190)) { sfx('bell'); setTimeout(function () { sfx('bell'); }, 220); } }
  function backX() { return tram.x - tram.go * 51; }   // the step at the end that is behind just now
  pop({
    tick: function (dt, s, t) {
      if (panel()) { return; } var q = tram, stop = false; q.t += dt; q.ring -= dt;
      if (q.st === 'rest') { if (q.t > 22) { q.st = 'run'; q.go = -1; q.t = 0; q.met = 0; ding(); } return; }
      if (q.st === 'gone') { if (q.t > 12) { q.st = 'run'; q.go = 1; q.t = 0; q.x = -130; q.met = 0; } return; }
      if (q.st === 'wait') { if (q.t > 6) { q.st = 'run'; q.t = 0; ding(); } return; }
      var ahead = (ET.P.x - q.x) * q.go; if (ET.P.y > 194 && ET.P.y < 236 && ahead > 0 && ahead < 118) { stop = true; if (q.ring <= 0) { q.ring = 2.2; ding(); } }   // she is on the rails: it waits for her
      var way = (STOP - q.x) * q.go, want = stop ? 0 : !q.met && way > 0 && way < 90 ? Math.max(14, way * .95) : 92; q.v += Math.max(-150 * dt, Math.min(60 * dt, want - q.v)); if (stop && ahead < 74) { q.v = 0; } q.x += q.go * Math.max(0, q.v) * dt;
      if (!q.met && (STOP - q.x) * q.go <= 1) { q.met = 1; q.v = 0; q.st = 'wait'; q.t = 0; }
      if (q.go < 0 && q.x < -135) { q.st = 'gone'; q.t = 0; } if (q.go > 0 && q.x >= 1224) { q.x = 1224; q.st = 'rest'; q.t = 0; q.v = 0; }
      if (dayTime(s) && near(backX(), TY, 150, 110) && may()) {
        if (s.day >= 14 && s.day <= 19 && !today('tramhim')) { mem().day.tramhim = s.day; began(); tell(mem().tramEarly && !mem().tramKnow ? [['tram-2', herHead], ['tram-know', herHead]] : [['tram-2', herHead]]); if (mem().tramEarly) { mem().tramKnow = 1; } tramFound(); }
        else if (s.day === 20 && !today('tramhim')) { mem().day.tramhim = s.day; began(); bubble('tram-3', herHead); }
      }
    },
    draw: function (t, s) {
      var q = tram, im = prop('tram'), d = s.day; if (q.st === 'rest' || q.st === 'gone' || !im || !near(q.x, TY, 340, 210)) { return; }
      View.queue(TY, function (c) {
        View.at(c, q.x, TY); View.oval(c, 0, -2, 108, 7, .3); c.drawImage(im, -118, -156 + (q.v > 30 && !STILL && Math.floor(t * 9) % 5 === 0 ? -1 : 0));
        if (!dayTime(s) || d >= 21 && d <= 29) { c.save(); c.globalAlpha = dayTime(s) ? 0 : .55; for (var i = 0; i < 8; i++) { r(c, -118 + 43 + i * 19, -156 + 69, 14, 22, '#ffcb68'); } c.restore(); }
        if (dayTime(s) && d >= 21 && d <= 29) { [['shsix', 81, 15], ['shsi', 100, 18]].forEach(function (w) { var sh = View.img('assets/characters/char-' + w[0] + '-walk.png'); if (sh) { c.drawImage(sh, 17, w[2], 14, 20, -118 + w[1], -156 + 71, 14, 20); } }); if (q.ticket > t) { r(c, -118 + 96, -156 + 78, 7, 5, K); r(c, -118 + 97, -156 + 79, 5, 3, '#faeb66'); } }
        View.world(c);
      });
      if (dayTime(s) && d >= 2 && d <= 19) { var x = backX() + q.go * -2, wave = d >= 14 && q.v < 2 && !STILL ? Math.round(Math.abs(Math.sin(t * 6)) * 2) / 2 : 0; View.queue(TY + 1, function (c) { Actors.draw(c, 'shsix', x, TY - 7 - wave, { dir: 'down', noShadow: true, moving: false }); View.world(c); }); }
    }
  });
  function tramFound() { coin('tram'); }
  spot('tram', 'The tram', 3.4, 3.9, function (s) { return dayTime(s) && (tram.st === 'wait' || tram.st === 'run') ? [(s.day > 20 ? tram.x - 24 : backX()) / T - 1.7, 11] : null; }, function () {
    var d = day(), up = function () { return [tram.x - tram.go * -30, TY - 60]; }, back = function () { return [tram.x - 24, TY - 46]; }; began(); ding(); mark('tram');
    if (d < 2) { bubble('tram-1', up); } else if (d < 14) { mem().tramEarly = 1; tramFound(); bubble('tram-1', up); } else if (d < 20) { tramFound(); tell([['tram-2', herHead]]); } else if (d === 20) { bubble('tram-3', herHead); } else if (d < 30) { tramFound(); tram.ticket = now() + 4; bubble('tram-4', back); } else { bubble('tram-1', up); }
  });
  // she can't walk through a tram; and one that stops where she stands lets her out
  var free0 = World.free;
  function inTram(x, y) { return tram.st !== 'rest' && tram.st !== 'gone' && Math.abs(x - tram.x) < 60 && y > 203 && y < 228; }
  World.free = function (scene, x, y) { if (scene === 'out' && live() && inTram(x, y) && !inTram(ET.P.x, ET.P.y)) { return false; } return free0.apply(this, arguments); };

  /* ====================================================== 9. the washing that drips on Daniel, when they walk home together */
  var DRIP = [2, 5, 8, 17, 19, 27], WASH = { x0: 144, x1: 200, y: 566 }, drops = [];
  function dripDue(s) { if (!evening(s) || !s.carry) { return 0; } var k = 0, m = mem(); DRIP.forEach(function (d) { if (d <= s.day) { k = d; } }); return k && !(obj(m.drips) && m.drips[k]) ? k : 0; }
  function underWash() { return ET.P.x > WASH.x0 - 4 && ET.P.x < WASH.x1 + 4 && ET.P.y > 566 && ET.P.y < 616; }
  function drip(dx) { drops.push({ x: ET.P.x + (dx || 0), t: now() }); sfx('drip'); }
  function dripScene(k) {
    var m = mem(), him = function () { return [ET.P.x, ET.P.y - 40]; }, i = DRIP.indexOf(k) + 1; if (!obj(m.drips)) { m.drips = {}; } m.drips[k] = 1; mark('drip');
    tell({ 1: [function () { drip(); }, .7, ['drip-1a', him], ['drip-1b', herHead]], 2: [['drip-2a', him], function () { drip(); }, .7, ['drip-2b', herHead]], 3: [['drip-3a', him], .5, function () { drip(); }, .5, function () { drip(3); }], 4: [function () { drip(-4); }, .5, function () { drip(4); }, .6, ['drip-4a', herHead]], 5: [function () { drip(); }, .7, ['drip-5a', him], ['drip-5b', over(WIN.x + 26, WIN.y), 2.2]], 6: [function () { drip(); }, .7, ['drip-6a', him]] }[i], function () { coin('drip'); });
  }
  pop({
    tick: function (dt, s) { var k = dripDue(s); if (k && underWash() && !panel() && !scene && (API.auto || !window.TEST)) { began(); dripScene(k); } },
    draw: function (t, s) {
      drops = drops.filter(function (d) { return t - d.t < 1; }); drops.forEach(function (d) { var a = t - d.t, y = ET.P.y - 66 + Math.min(1, a / .42) * Math.min(1, a / .42) * (s.carry ? 30 : 34); View.queue(640, function (c) { View.at(c, d.x, y); if (a < .42) { r(c, -2, -5, 4, 7, K); r(c, -1, -6, 2, 2, K); r(c, -1, -4, 2, 5, '#a9c6e0'); r(c, -1, -4, 1, 2, '#f3f5f6'); } else { var k = Math.round((a - .42) * 26); [[-3 - k, -k], [3 + k, -k], [-1 - (k >> 1), -3 - k], [1 + (k >> 1), -3 - k]].forEach(function (q) { r(c, q[0], q[1], 3, 3, K); r(c, q[0], q[1], 2, 2, '#a9c6e0'); }); } View.world(c); }); });
      if (evening(s) && s.carry && dripDue(s) && near(172, 590, 200, 150)) { glint(168 + Math.round(t % 2) * 16, WASH.y - 2, t); }
    }
  });
  spot('shirt', 'The wet shirt', 3.4, 1.5, function (s) { return evening(s) && s.carry && !dripDue(s) || dayTime(s) ? [9, 35.6] : null; }, function () { drip(); if (dayTime()) { mark('shirt'); } });

  /* ====================================================== 10. the pawnshop cat, and the ring */
  async function pawn() {
    var d = day(), ringOn = d === 26 || d === 27, hid = d >= 28, ui, busy = 0, first = !today('pawn');
    function ask(q, a) { return async function () { var me = ++busy; ui.set(q); await said(q); if (ui.over() || me !== busy) { return; } for (var i = 0; i < a.length; i++) { ui.set(a[i]); await said(a[i]); if (ui.over() || me !== busy) { return; } } }; }
    var cat = hid ? ask('pawn-q1', ['pawn-hide']) : ask('pawn-q1', ['pawn-a1']), violin = ask('pawn-q2', ['pawn-a2']), shoe = ask('pawn-q3', ['pawn-a3']);
    var ring = async function () { coin('ring'); await ask(d === 27 ? 'pawn-ring2' : 'pawn-q4', d === 27 ? [] : ['pawn-a4', 'pawn-ring'])(); };
    function view(c, t) {
      var b = pic('pawn'), k = pic('pawncat'), g = pic('ring'), br = pic('pawnbars'), f = STILL ? 0 : Math.floor(t * .8) % 2; if (b) { c.drawImage(b, 0, 0); } else { r(c, 0, 0, 176, 116, '#61372c'); }
      if (ringOn && g) { c.drawImage(g, 133, 80); } if (k) { if (hid) { c.save(); c.translate(164, 62); c.scale(-1, 1); c.drawImage(k, f * 74, 0, 74, 40, 0, 0, 74, 40); c.restore(); } else { c.drawImage(k, f * 74, 0, 74, 40, 60, 62, 74, 40); } }
      if (ringOn && !STILL && t % 2.4 < .3) { r(c, 146, 90, 7, 1, '#fffbe8'); r(c, 149, 87, 1, 7, '#fffbe8'); } if (br) { c.drawImage(br, 0, 0); }
    }
    var bs = [{ t: 'The cat', stay: cat }, { t: 'The violin', stay: violin }, { t: 'The shoe', stay: shoe }]; if (ringOn) { bs.push({ t: 'The ring', stay: ring }); } bs.push({ t: 'OK', q: 1 });
    await card({ name: 'Mr Qian', w: 176, h: 116, vw: 50, live: 1, pic: view, buttons: bs, tap: function (x, y) { if (ringOn && x > 133 && y > 78) { ring(); } else if (y > 60 && x > (hid ? 90 : 58)) { cat(); } else if (y > 66 && x < 58) { shoe(); } else if (x > 92 && x < 146 && y < 62) { violin(); } }, body: function (o) { ui = o; if (first || ringOn) { (ringOn ? ring : cat)(); } } });
    mark('pawn'); coin('pawn');
  }
  spot('pawn', 'The window', 1.5, 1.5, function (s) { return dayTime(s) || evening(s) ? [43, 35] : null; }, pawn);
  pop({ draw: function (t, s) { if (!mem().n.pawn || (s.day === 26 && !mem().coin.ring)) { if (near(43.8 * T, 35 * T, 240, 170) && !bubs.length) { sign(43.6 * T, 35 * T - 30, 'what', t); } } } });

  /* ====================================================== 15. the neon signs come on, one after another, and last of all THE SUN */
  var SIGNS = ['paramount', 'flowerstall', 'silk', 'sunlift', 'camera', 'cathay', 'shbank', 'sun'], neon = { day: 0, off: {}, flick: {}, run: 0, i: 0, t: 0 }, relN = 0, night = [];
  function mended() { var j = (S() || {}).jobs; return !!(j && j['sh-neonsign'] && (j['sh-neonsign'].n | 0) > 0); }
  function relight() { if (window.Light && Light.setWindows) { var id = 'sh-neon' + (++relN); Light.setWindows(id, []); Light.building(id, { naturalWidth: 1, naturalHeight: 1 }, 0, 0); } }
  function darkSign(id, t) { if (neon.off[id]) { return true; } var f = neon.flick[id]; return f && t - f < .55 && Math.floor((t - f) * 16) % 3 === 1; }
  function neonOff() { neon.off = {}; SIGNS.forEach(function (id) { neon.off[id] = 1; }); neon.run = 0; neon.i = 0; neon.t = 0; relight(); }
  (function () {
    var A = SH.art && SH.art.sizes; if (!A || !Town.drawers) { return; }
    ['paramount', 'stall', 'shop', 'sunside', 'cathay', 'bank', 'sun'].forEach(function (k) {
      var old = Town.drawers['sh-' + k]; if (!old) { return; }
      Town.drawers['sh-' + k] = function (c, b, glow, t) {
        var ev = S() && evening(), im = ev && View.img('assets/world/june-bld-' + k + '.png'), w = A[k].w, h = A[k].h, y; if (!im) { return old(c, b, glow, t); } y = SH.art.row(k, b) * h;
        if (darkSign(b.id, now())) { c.drawImage(im, 0, y, w, h, 0, -h, w, h); return; } old(c, b, glow, t);
        if (k === 'sun' && !mended()) { c.drawImage(im, 318, y + 44, 38, 54, 318, -h + 44, 38, 54); }   // the U of the big sign is broken until she mends it
      };
    });
    var lights = Town.lights; Town.lights = function () { var B = Town.B, any = Object.keys(neon.off).length; if (any && live()) { Town.B = B.filter(function (b) { return !neon.off[b.id]; }); } try { return lights.apply(this, arguments); } finally { Town.B = B; } };
  })();
  night = [['neon1', 'shclerk', 21.6, 24.7], ['neon2', 'shlady1', 24.6, 25.2], ['neon3', 'shboy3', 35.2, 25.3]].map(function (q) { var a = actor(q[0], q[1], q[1], '', null); a.night = 1; a.home = [q[2], q[3]]; return a; });
  function neonStart() { neon.run = 1; neon.i = 0; neon.t = 0; }
  pop({
    tick: function (dt, s, t) {
      night.forEach(function (q) { if (evening(s) && s.day !== 4) { at(q, q.home[0], q.home[1], neon.run ? 'up' : 'down'); } else { away(q); } });
      if (!evening(s)) { if (neon.day) { neon.day = 0; neon.off = {}; } return; }
      if (neon.day !== s.day) { neon.day = s.day; if (!today('neon') && (API.auto || !window.TEST)) { neonOff(); } }
      if (!neon.run) { if (Object.keys(neon.off).length > 1 && ET.P.x < 64 * T && ET.P.y > 21 * T && ET.P.y < 31 * T && !panel()) { neonStart(); } return; }
      neon.t += dt; if (neon.t > (neon.i === SIGNS.length - 1 ? 1.5 : .75)) {
        neon.t = 0; var id = SIGNS[neon.i++]; delete neon.off[id]; neon.flick[id] = t; relight(); sfx('tap'); note(id === 'sun' ? 98 : 118, .05, .02, 1.1, 'triangle');
        if (neon.i >= SIGNS.length) { neon.run = 0; mark('neon'); coin('neon'); sfx('sparkle'); if (night[0].x > 0 && !panel() && near(26 * T, 24 * T, 250, 170)) { began(); var m = mem(), whole = mended() && !m.whole; if (whole) { m.whole = 1; } tell([['neon-ah', head(night[1]), 1.6]].concat(whole ? [['neon-whole', head(night[0])]] : [])); } }
      }
    }
  });
  function signTap(id) { return function () { if (neon.run || neon.off[id]) { return; } neon.off[id] = 1; relight(); sfx('tap'); began(); setTimeout(function () { delete neon.off[id]; neon.flick[id] = now(); relight(); }, 1300); var q = night[0]; if (q.x > 0) { bubble(id === 'sun' ? 'neon-not' : 'neon-who', id === 'camera' ? over(41.5 * T, 21.6 * T) : head(q)); } }; }
  [['silk', 15.5, 24, 2.6], ['camera', 40.5, 24, 2.6], ['sun', 28, 24, 3]].forEach(function (q) { spot('sign-' + q[0], 'The sign', q[3], .9, function (s) { return evening(s) && !neon.run && !neon.off[q[0]] ? [q[1], q[2]] : null; }, signTap(q[0])); });

  /* ====================================================== 16. the dragon boats: day 13, from the rail of the creek bank */
  var CROWD = [['shlady1', 41.9, 6], ['shman2', 43, 6.1], ['shboy1', 44, 6], ['shlady3', 48.2, 6.1], ['shman3', 40.8, 6.1]].map(function (q, i) { var a = actor('crowd' + i, q[0], q[0], '', null); a.home = [q[1], q[2]]; return a; }), wen = actor('wen13', 'shwen', 'shwen', 'Uncle Wen', race);
  function boatsOn(s) { return s.day === 13 && dayTime(s); }
  hide('shwen', function () { return boatsOn(S()) && visit() !== 1; });
  pop({
    tick: function (dt, s, t) {
      var on = boatsOn(s); CROWD.forEach(function (q, i) { if (on) { at(q, q.home[0], q.home[1] - (STILL ? 0 : Math.max(0, Math.sin(t * 5 + i * 2) - .7) * .3), 'up'); } else { away(q); } }); if (on && visit(s) !== 1) { at(wen, 47, 6); wen.dir = 'up'; if (dist(47 * T + 8, 6 * T + 14) < 46) { faceHer(wen); } } else { away(wen); }
      if (on && near(45 * T, 4 * T, 330, 210) && t - (race.d || 0) > .62 && !panel()) { race.d = t; race.n = (race.n | 0) + 1; note(race.n % 4 === 3 ? 92 : 74, 0, .05 * Math.max(.2, 1 - dist(45 * T, 4 * T) / 330), .22, 'sine'); }
    },
    draw: function (t, s) { if (boatsOn(s) && !today('race') && near(46 * T, 6 * T, 250, 170) && !bubs.length) { sign(46 * T + 6, 6 * T - 12, 'drum', t); } }
  });
  spot('race', 'Dragon boats', 3.6, 1.4, function (s) { return boatsOn(s) ? [44.6, 5.8] : null; }, race);
  async function race() {
    var LANES = [['red', 0], ['green', 1], ['yellow', 2]], mine = await card({ name: 'Uncle Wen', text: 'boat-q', w: 96, h: 92, pic: function (c) { r(c, 0, 0, 96, 50, '#b3d2cf'); r(c, 0, 50, 96, 42, '#907861'); r(c, 0, 50, 96, 2, '#74604c'); face(c, 'shwen', 2, 0, 92); icon(c, 'drum', 70, 66); }, buttons: LANES.map(function (l) { return { k: 'boat-' + l[0], v: l[0] }; }) });
    if (!mine) { return; }
    var len = 9, t0 = now(), ui, beat = 0, tap = 0, good = 0, over1 = 0, cheer = 0, crew = ['shman1', 'shman2', 'shman3', 'shboy1', 'shman1', 'shboy3'];
    // the red boat of the post office wins, every time, and it is always close; her drum brings her own boat nearer
    function place(l, k) { var red = l === 'red', slow = red ? 0 : l === mine ? .055 - Math.min(.035, good * .004) : l === 'green' ? .075 : .1; return Math.max(0, k * (1 - slow) + Math.sin(k * 9 + LANES.map(function (q) { return q[0]; }).indexOf(l) * 2) * .02 * (1 - k)); }
    function view(c) {
      var t = now() - t0, k = Math.min(.97, t / len), run = 1500, cam = Math.min(run - 250, place('red', k) * run - 90), i, x, still2 = STILL;
      r(c, 0, 0, 320, 150, '#907861'); r(c, 0, 0, 320, 18, '#cfe0dc'); for (i = -1; i < 9; i++) { x = i * 44 - Math.round(cam * .35) % 44; r(c, x, 4 + i % 2 * 3, 40, 14, '#8c8f92'); r(c, x, 2 + i % 2 * 3, 40, 3, '#3a4557'); r(c, x + 7, 9 + i % 2 * 3, 6, 5, '#4c4b50'); r(c, x + 24, 9 + i % 2 * 3, 6, 5, '#4c4b50'); }
      r(c, 0, 18, 320, 10, '#dfd8c6'); r(c, 0, 18, 320, 1, '#f3f5f6'); r(c, 0, 26, 320, 3, '#8a8073'); for (i = -1; i < 12; i++) { r(c, i * 30 - Math.round(cam * .8) % 30, 19, 1, 7, '#c4bba6'); }
      sprite(c, 'shhim', 'down', 900 - cam * .8, 27, 1); icon(c, 'dumpling', 906 - cam * .8, 0);   // on the other bank, alone, with a rice dumpling he is not eating
      for (i = 0; i < 40; i++) { x = (i * 83 - Math.round(cam) % 340 + 680) % 340 - 10; r(c, x, 32 + (i * 29) % 116, 8 + i % 3 * 4, 1, i % 3 ? '#b89a72' : '#74604c'); }
      x = run - cam; if (x < 330) { for (i = 0; i < 12; i++) { r(c, x + (i % 2) * 4, 30 + i * 10, 4, 5, '#f3f5f6'); r(c, x + ((i + 1) % 2) * 4, 30 + i * 10, 4, 5, '#b2191b'); } }
      LANES.forEach(function (l, n) {
        var bx = Math.round(place(l[0], k) * run - cam), by = 76 + n * 34 + (still2 ? 0 : Math.round(Math.sin(t * 5 + n) * 1)), a = prop('dragonboat'), b = pic('boat-' + l[0]), st = Math.floor(t * 3.2 + n) % 2; if (!a || !b) { return; }
        c.drawImage(a, bx, by - 74); crew.forEach(function (w, j) { var im = View.img('assets/characters/char-' + w + '-walk.png'); if (im) { c.drawImage(im, 0, 128, 48, 44, bx + 24 + j * 18 + st * 2, by - 58 + st, 48, 44); } }); c.drawImage(b, bx, by - 74);
        for (var j = 0; j < 8; j++) { r(c, bx + 18 + j * 24 - (st ? 6 : 0), by - 2 + j % 2, 9, 1, '#e5d3b7'); } r(c, bx - 6 - st * 4, by - 3, 12, 1, '#e5d3b7');
        if (l[0] === mine) { r(c, bx + 92, by - 72, 12, 9, K); r(c, bx + 93, by - 71, 10, 7, '#fffbe8'); r(c, bx + 96, by - 63, 4, 3, K); r(c, bx + 97, by - 69, 2, 3, '#b2191b'); }
      });
      if (k >= .95 && !over1) { over1 = 1; done(); } if (t - beat * .62 > 0 && !over1) { beat++; note(beat % 4 === 0 ? 92 : 74, 0, .08, .22); tap = t; }
    }
    async function done() {
      if (ui.over()) { return; } ui.buttons([{ t: 'OK', q: 1 }]); if (mine === 'red') { sfx('star'); ui.set('boat-win'); await said('boat-win'); return; }
      ui.set('boat-lose'); await said('boat-lose'); if (ui.over()) { return; } ui.set('boat-post'); await said('boat-post'); if (ui.over()) { return; } ui.set('boat-course'); say('boat-course');
    }
    await card({ name: 'Uncle Wen', col: 1, w: 320, h: 150, vw: 90, vh: 66, live: 1, pic: view, body: function (o) {
      ui = o; o.buttons([{ t: 'Drum!', stay: function (b) { var t = now() - t0; if (Math.abs(t - tap) < .2 || Math.abs(t - tap - .62) < .2) { good++; } note(74, 0, .12, .2); if (t - cheer > 2.4 && !over1) { cheer = t; ui.set('come-' + mine); say('come-' + mine); } b.classList.add('hit'); setTimeout(function () { b.classList.remove('hit'); }, 90); } }]);
    } });
    if (!today('race')) { mark('race'); } coin('race');
  }

  /* ====================================================== 17. the marble: day 30, once */
  var MW = [[13, 36], [24, 41], [31, 36], [44, 36], [58, 36]], mar = { on: 0, x: 0, y: 0, f: 0, path: null, leg: 0 }, kid = actor('marblekid', 'shsix', 'shsix', 'Little Six', null);
  hide('shsix', function () { return kid.x > 0; });
  function marStart() { var a = route(10, 43, Math.floor(ET.P.x / T), Math.floor((ET.P.y - 2) / T), 60); if (!a) { return false; } mar = { on: 1, x: 10 * T + 8, y: 43 * T + 10, f: 0, path: a, leg: -1 }; mem().marble = 1; save(); sfx('clink'); return true; }
  pop({
    self: function (s) { return s.day === 30 && dayTime(s) && !mem().marble && !mar.on && ET.P.x < 28 * T && ET.P.y > 33 * T && ET.P.y < 44 * T && marStart(); },
    tick: function (dt, s) {
      if (s.day !== 30 || !dayTime(s)) { mar.on = 0; if (kid.x > 0) { away(kid); } return; }
      if (mar.on === 3) { mar.t -= dt; if (mar.t < 0 && !bubs.length && !scene) { if (follow(kid, mar.path, 60, dt) || dist(kid.x * T, kid.y * T) > 260) { away(kid); mar.on = 0; } } return; } if (!mar.on || panel()) { return; }
      var d = dist(mar.x, mar.y), n = mar.path && mar.path[0];
      if (!n) { if (d < 40) { mar.leg++; var w = MW[mar.leg]; if (!w) { mar.on = 2; } else { mar.path = route(Math.floor(mar.x / T), Math.floor((mar.y - 2) / T), w[0], w[1], 70) || [w]; sfx('clink'); } } }
      else if (mar.leg < 0 || d < 78) { var tx = n[0] * T + 8, ty = n[1] * T + 11, dx = tx - mar.x, dy = ty - mar.y, L2 = Math.hypot(dx, dy), v = (mar.leg < 0 ? 105 : 84) * dt; if (L2 <= v) { mar.x = tx; mar.y = ty; mar.path.shift(); } else { mar.x += dx / L2 * v; mar.y += dy / L2 * v; } mar.f += v / 5; if (mar.leg < 0 && d < 15) { mar.path = []; } }
      if (mar.leg >= MW.length - 1 && kid.x < 0 && d < 200) { at(kid, 59, 36.1, 'left'); }
      if (mar.on === 2) { mar.on = 3; mar.t = .5; faceHer(kid); mar.path = route(59, 36, 60, 42) || [[60, 42]]; began(); mark('marbleend'); tell([['marble-1', head(kid, 30)], ['marble-2', herHead], ['marble-3', head(kid, 30)]]); }
    },
    draw: function (t) { if ((mar.on === 1 || mar.on === 2) && pic('marble')) { var im = pic('marble'), f = Math.floor(mar.f) % 4; View.queue(mar.y, function (c) { View.at(c, mar.x, mar.y); View.oval(c, 0, 0, 5, 2, .35); c.drawImage(im, f * 12, 0, 12, 12, -6, -11, 12, 12); View.world(c); }); glint(mar.x + 2, mar.y - 4, t); } }
  });
  /* ====================================================== 6. the bird cage men, on the bench in the Public Garden, in the morning */
  var BIRD = [['1a', '1b', '1c'], ['2a', '2b', '2c', '2d'], ['3a', '3b', '3c'], ['4a', '4b', '4c', .8, '4d'], ['5a', '5b']];
  var bm = [actor('bird1', 'shman2', 'shman2', 'A gentleman', birds), actor('bird2', 'shman3', 'shman3', 'An old gentleman', birds)], sing = -9, chirpAt = 0; bm.forEach(function (q) { q.own = 1; });
  function birdsOn(s) { return dayTime(s) && visit(s) === 0 && s.day >= 2 && s.day <= 29; }
  // a standing sheet, sitting: the thighs are shorter from the front
  function seated(c, who, dir, dy, blink) { var im = View.img('assets/characters/char-' + who + '-walk.png'), bl = View.img('assets/characters/char-' + who + '-talk.png'), row = { down: 0, left: 1, right: 2, up: 3 }[dir] * 64; if (!im) { return; } if (blink && bl && dir === 'down') { c.drawImage(bl, 48, 0, 48, 45, -24, -54 + dy, 48, 45); } else { c.drawImage(im, 0, row, 48, 45, -24, -54 + dy, 48, 45); } c.drawImage(im, 0, 53, 48, 11, -24, -9, 48, 11); }
  function birds() {
    var m = mem(), s = S(), n = (m.birdN | 0) % 5; m.birdN = n + 1; began(); mark('birds');
    tell(BIRD[n].map(function (k) { return typeof k === 'number' ? k : ['bird-' + k, head(bm[L('bird-' + k).v === 'shman2' ? 0 : 1], 27)]; }).concat(n === 0 ? [function () { sing = now(); sfx('chirp'); }] : []), function () { coin('birds'); }); if (!s) { return; }
  }
  pop({
    self: function (s) { return birdsOn(s) && !today('birds') && near(60 * T, 9 * T, 120, 70) && (birds(), true); },
    tick: function (dt, s, t) {
      if (!birdsOn(s)) { bm.forEach(away); return; } at(bm[0], 58.95, 8.05); at(bm[1], 60.05, 8.05);
      if (near(60 * T, 9 * T, 170, 110) && t > chirpAt && !panel()) { chirpAt = t + 5 + Math.random() * 6; sing = t; sfx('chirp', { v: .8 }); }
    },
    draw: function (t, s) {
      if (!birdsOn(s) || !near(60 * T, 8 * T, 260, 180)) { return; }
      bm.forEach(function (q, i) { View.queue(9 * T + 1, function (c) {
        var up = t - sing < 1.6, bow = s.day >= 11 && s.day <= 15 && dist(60 * T, 10 * T) < 40 ? 2 : 0; View.at(c, q.x * T + 8, q.y * T + 14); seated(c, q.who, up ? 'up' : bubs.length ? (i ? 'left' : 'right') : 'down', bow, (t + i * 1.7) % 4.2 < .14); View.world(c);
      }); });
      var hop = t - sing < 1.2; View.queue(12 * T + 30, function (c) { View.at(c, 63.5 * T + 2, 12 * T - 50); icon(c, hop && Math.floor(t * 8) % 2 ? 'bird2' : 'bird1', -12, -20); if (hop) { icon(c, 'note', 8, -34 - (t - sing) * 8); } View.world(c); });   // it is a sparrow on the lamp
    }
  });
  spot('birdmen', 'The bird men', 2.4, 1.6, function (s) { return birdsOn(s) ? [58.8, 9] : null; }, birds);

  /* ====================================================== 7. Mr Bao's band on Sundays, in the bandstand. Their own small tune */
  var SUN7 = { 6: 1, 13: 2, 20: 3, 27: 4 }, bandS = { beat: 0, next: 0, fast: 1, solo: -1, until: 0 }, BX = 880, BY = 144;
  var TUNE = [72, 0, 76, 79, 77, 0, 76, 74, 72, 0, 74, 76, 74, 0, 67, 0, 69, 0, 72, 76, 74, 0, 72, 69, 67, 69, 71, 74, 72, 0, 0, 0], BASS = [48, 55, 53, 55, 48, 55, 50, 55, 53, 57, 50, 57, 55, 50, 48, 43];
  function bandOn(s) { return dayTime(s) && !!SUN7[s.day]; }
  var couple = actor('couple', 'shman3', 'shman3', 'An old couple', null), LISTEN = [['shlady2', 49.4, 10.4], ['shboy1', 52.5, 10.7], ['shman1', 59.4, 10.4]].map(function (q, i) { var a = actor('listen' + i, q[0], q[0], '', null); a.home = [q[1], q[2]]; return a; }); couple.own = 1;
  pop({
    tick: function (dt, s, t) {
      if (!bandOn(s)) { away(couple); LISTEN.forEach(away); return; } at(couple, 57.4, 10.3); LISTEN.forEach(function (q) { at(q, q.home[0], q.home[1], 'up'); });
      var far = dist(BX, BY); if (far > 340 || panel() || t < bandS.next) { return; } var st = bandS.fast ? .2 : .29, i = bandS.beat++ % 32, v = .055 * Math.pow(1 - far / 345, 1.3), solo = t < bandS.until ? bandS.solo : -1; bandS.next = t + st;
      if (TUNE[i] && (solo < 0 || solo === 2)) { note(hz(TUNE[i]), 0, v * .8, st * 1.9, 'triangle'); } if (TUNE[i] && i % 4 === 0 && (solo < 0 || solo === 1)) { note(hz(TUNE[i] - 12), 0, v * .7, st * 3, 'sawtooth'); }
      if (i % 2 === 0 && (solo < 0 || solo === 0)) { note(hz(BASS[i >> 1]), 0, v * 1.5, st * 1.7, 'sine'); } if (i % 4 === 2 && (solo < 0 || solo === 3)) { note(190, 0, v * .8, .07, 'square'); } if (solo < 0 && i % 4 === 0) { note(hz(TUNE[i] ? TUNE[i] - 8 : 64), 0, v * .4, st * 2, 'sine'); }
    },
    draw: function (t, s) {
      var im = pic('band'); if (!near(BX, BY, 330, 230)) { return; }
      if (!bandOn(s)) { if (dayTime(s) && !today('band')) { View.queue(BY + 1, function (c) { View.at(c, BX - 21, BY); icon(c, 'notesheet', -12, -24); View.world(c); }); } return; } if (!im) { return; }
      var b = STILL ? 0 : bandS.beat >> 1, on = function (i) { return t >= bandS.until || bandS.solo === i; };
      // four players on the stand, behind its rail and its music stands; Mr Bao on the top step with his back to everyone
      View.queue(BY - 1, function (c) { c.imageSmoothingEnabled = false; });
      View.queue(BY + .5, function (c) {
        View.at(c, BX, BY); c.save(); c.beginPath(); c.rect(-96, -118, 192, 80); c.clip(); [[0, -46, 2], [2, -20, 2], [4, 22, 2], [6, 54, 3]].forEach(function (q, i) { var f = on(i) ? (i === 3 ? [0, 1, 0, 2][b % 4] : (b + i) % 2) : 0; c.drawImage(im, (q[0] + f) * 96, 0, 96, 96, q[1] - 48, -138, 96, 96); }); c.restore();
        var bs = prop('bandstand'); if (bs) { [[20, 166, 52, 20], [140, 166, 52, 20], [42, 100, 8, 88], [78, 100, 8, 88], [128, 100, 8, 88], [164, 100, 8, 88]].forEach(function (q) { c.drawImage(bs, q[0], q[1], q[2], q[3], q[0] - 106, q[1] - 210, q[2], q[3]); }); } View.world(c);
      });
      View.queue(10.3 * T + 14, function (c) { View.at(c, couple.x * T + 8, couple.y * T + 14); View.oval(c, 0, -1, 20, 4, .3); var f = STILL ? 0 : bandS.fast ? b % 6 : (b >> 1) % 6; c.drawImage(im, (12 + f) * 96, 0, 96, 96, -48, -80, 96, 80 + 16); View.world(c); });
      [0, 1, 2].forEach(function (i) { var k = (t * .35 + i / 3) % 1; View.queue(BY + 80, function (c) { View.at(c, BX - 40 + i * 40 + Math.sin(k * 6 + i) * 6, BY - 62 - k * 26); c.save(); c.globalAlpha = k < .1 ? k * 10 : 1 - k; icon(c, 'note', -12, -12); c.restore(); View.world(c); }); });
    },
    self: function (s) { return bandOn(s) && !today('band') && near(BX, BY + 30, 110, 60) && (bandTalk(), true); }
  });
  function baoHead() { var q = person('shbao'); return q && q.x > 0 ? head(q) : over(BX, BY - 30); }
  async function bandTalk() {
    var n = SUN7[day()]; if (n === 3 && !panel()) {
      var v = await card({ name: 'Mr Bao', text: 'band-3', w: 96, h: 92, pic: function (c) { r(c, 0, 0, 96, 92, '#6ba58e'); r(c, 0, 0, 96, 30, '#cfe0dc'); face(c, 'shbao', 2, 2, 90); icon(c, 'note', 70, 4); }, buttons: [{ k: 'band-fast', v: 1 }, { k: 'band-slow', v: 0 }] }); bandS.fast = v === 0 ? 0 : 1;
    } else { began(); tell(n === 4 ? [['band-4', baoHead()], ['band-4b', head(couple)], ['band-4c', baoHead()]] : [['band-' + n, baoHead()]]); }
    if (!today('band')) { mark('band'); } coin('band');
  }
  MINE.shbao = async function () { if (!bandOn(S())) { return false; } await bandTalk(); return true; };
  (function () { var p = pl.spots.filter(function (q) { return q.id === 'bandstand'; })[0]; if (!p) { return; } p.act = function () { if (!bandOn(S())) { bubble('band-none', herHead); mark('band'); return; } bandS.solo = (bandS.solo + 1) % 4; bandS.until = now() + 4.5; if (!today('band')) { return bandTalk(); } }; p.label = 'The band'; })();

  /* ====================================================== 8. the moving staircase boy, inside the Sun. Room units: half the painting's pixels */
  var FOOT = { x: 247, y: 119 }, TOP = { x: 322, y: 30 }, stair = { t: 0, k: 0, up: 1, rides: 0, day: '', her: 0 };
  function stairOn(s) { return dayTime(s) && (s.day >= 5 && s.day <= 19 || s.day >= 22 && s.day <= 27); }
  function slope(k) { return [FOOT.x + (TOP.x - FOOT.x) * k, FOOT.y + (TOP.y - FOOT.y) * k]; }
  function atStairs() { return ET.G.scene === 'sun' && !lessonAt('sun') && ET.P.x > 214 && ET.P.x < 268 && ET.P.y > 112 && ET.P.y < 146; }
  pop({ room: function (sc, s, t, dt) {
    if (sc === 'attic' && mem().photo3) { View.queue(2, function (c) { atticFrame(c); }); return []; } if (sc !== 'sun') { if (stair.her) { ET.G.busy = false; } stair.day = ''; stair.her = 0; return []; } var out1 = [], n = s.day < 9 ? 1 : s.day < 14 ? 2 : s.day < 20 ? 3 : 4, k = s.day + '|' + visit(s), sis = n === 4, p;
    if (stair.day !== k && !stair.her) { stair = { t: 0, k: 0, up: 1, rides: 0, day: k, her: 0, wait: 1.2, said: 0 }; }
    if (stair.her) {   // she rides it herself
      stair.her += dt; var a = stair.her, h = a < 4 ? a / 4 : a < 6.4 ? 1 : Math.max(0, 1 - (a - 6.4) / 2.6), q = slope(Math.min(.86, h * .48)); ET.P.x = q[0]; ET.P.y = q[1]; ET.P.dir = a < 6.4 ? 'right' : 'left'; ET.P.moving = false;
      if (a > 3.6 && !stair.line) { stair.line = 1; bubble('moving-ride', function () { return [ET.P.x - 66, ET.P.y - 10]; }); } if (a > 9) { stair.her = 0; stair.line = 0; ET.G.busy = false; ET.P.x = 238; ET.P.y = 132; ET.P.dir = 'down'; if (!mem().coin.stairs) { mark('stairs'); coin('stairs'); } }
      return [];
    }
    if (!stairOn(s) || lessonAt('sun')) { return []; }
    out1.push({ who: 'shdoor', x: 214, y: 134, dir: stair.rides >= 2 && !sis ? 'right' : 'down', seed: 12 });
    if (stair.gone) { return out1; } if (!panel()) { if (stair.wait > 0) { stair.wait -= dt; } else { stair.k += (stair.up ? dt / 3.6 : -dt / 1.5); if (stair.k > .86) { stair.k = .86; stair.up = 0; stair.wait = .6; } if (stair.k < 0) { stair.k = 0; stair.up = 1; stair.rides++; stair.wait = stair.rides === 2 ? 9 : 1.1; if (stair.rides === 2 && !stair.said) { stair.said = 1; stairTalk(n); } } } }
    p = slope(stair.k); var walk = !stair.up && stair.wait <= 0; if (!stair.gone) { out1.push({ who: 'shsix', x: p[0] - (stair.k ? 0 : 6), y: p[1] + (stair.k ? 0 : 8), dir: stair.k ? (stair.up ? 'right' : 'left') : 'left', moving: walk, step: stair.k * 40, seed: 5 }); if (sis) { out1.push({ who: 'shsi', x: p[0] - (stair.k ? 13 : 20), y: p[1] + (stair.k ? 13 : 12), dir: stair.k ? (stair.up ? 'right' : 'left') : 'down', moving: walk, step: stair.k * 40 + 2, seed: 7 }); } }
    return out1;
  } });
  function kidHead() { return function () { var p = slope(stair.k); return [p[0], p[1] - 40]; }; }
  function doorHead() { return [214, 134 - 58]; }
  function stairTalk(n) {
    var d = function () { return doorHead(); }, b = kidHead(), end = function () { stair.wait = .3; if (n === 3) { stair.gone = 1; } if (!today('stairboy')) { mark('stairboy'); } };
    if (n === 3) { stair.gone = 1; }   // he is already out: he took the lift
    tell(n === 1 ? [['moving-1a', d], ['moving-1b', b], ['moving-1c', d], ['moving-1d', b]] : n === 2 ? [['moving-2a', d], ['moving-2b', b]] : n === 3 ? [['moving-3a', d]] : [['moving-4a', d], ['moving-4b', b]], end); }
  function ride() {
    if (stairOn(S()) && S().day >= 22 && !stair.asked && !stair.gone && stair.k < .3) { stair.asked = 1; tell([['moving-why', kidHead()], ['moving-ma', function () { return [160, 52]; }]]); return; }
    ET.G.busy = true; stair.her = .001; stair.line = 0; clearBubs(); sfx('step');
  }
  (function () {
    var near0 = window.Rooms && Rooms.atCounter; if (!near0) { return; } Rooms.atCounter = function (kind) { if (kind === 'sun' && live() && atStairs()) { return true; } return near0.apply(this, arguments); };
    var c0 = null, c1; function hookCounter() { if (!window.Visits || !Visits.counter || Visits.counter === c1) { return; } c0 = Visits.counter; c1 = Visits.counter = async function (id) { if (id === 'sun' && live() && atStairs()) { setTimeout(ride, 60); return; } return c0.apply(this, arguments); }; } hookCounter(); window.addEventListener('load', hookCounter);
  })();

  /* ====================================================== 13. the photo man on the Bund */
  var pman = actor('photoman', 'shboy3', 'shshum', 'The photo man', photo), CAM = { x: 1074, y: 430 }, flash = -9;
  function pmanOn(s) { return dayTime(s) && s.day >= 7 && s.day <= 29; }
  function photoNext(d) { var m = mem(), g = m.photos = Array.isArray(m.photos) ? m.photos : []; return g.indexOf(1) < 0 ? 1 : d >= 24 && g.indexOf(2) < 0 ? 2 : d >= 25 && g.indexOf(3) < 0 ? 3 : 0; }
  pop({
    tick: function (dt, s) { if (pmanOn(s)) { at(pman, 67.9, 26.2); pman.dir = dist(pman.x * T + 8, pman.y * T + 14) < 40 ? pman.dir : 'left'; if (dist(pman.x * T + 8, pman.y * T + 14) < 40) { faceHer(pman); } } else { away(pman); } },
    draw: function (t, s) { if (!pmanOn(s) || !near(CAM.x, CAM.y, 270, 190)) { return; } var im = pic('camera'); View.queue(CAM.y, function (c) { View.at(c, CAM.x, CAM.y); View.oval(c, 0, -1, 18, 4, .28); if (im) { c.drawImage(im, -22, -74); } if (t - flash < .35) { c.globalAlpha = 1 - (t - flash) / .35; Pix.disc(c, -20, -56, 14, '#fffbe8'); c.globalAlpha = 1; } View.world(c); }); if (photoNext(s.day) && !bubs.length) { sign(CAM.x + 1, CAM.y - 38, 'camera', t); } }
  });
  function printCard(n, tx, bs) { return card({ name: 'The photo man', text: tx, w: 168, h: 130, live: 1, buttons: bs, pic: function (c, t) { r(c, 0, 0, 168, 130, '#f3e9d2'); r(c, 0, 0, 168, 130, '#e9dcbf'); r(c, 3, 3, 162, 124, '#f6eedb'); r(c, 7, 7, 154, 110, '#302321'); c.save(); c.globalAlpha = STILL ? 1 : Math.min(1, t / 1.4); var im = pic('photos'); if (im) { c.drawImage(im, n * 152 - 152, 0, 152, 108, 8, 8, 152, 108); } c.restore(); } }); }
  async function photo() {
    var s = S(), n = photoNext(s.day), m = mem(), h = head(pman); began(); pic('photos');
    function snap() { flash = now(); sfx('tap'); note(1800, 0, .02, .12); }
    function take(tx) { return function () { setTimeout(async function () { if (panel()) { return; } await printCard(n, tx); m.photos.push(n); if (n === 3) { m.photo3 = 1; } mark('photo'); coin('photo'); }, 480); }; }
    if (!n) { await printCard(Math.max.apply(null, m.photos), 'photo-free'); return; }
    if (n === 1) { tell([['photo-1', h], ['photo-1b', h], ['photo-1c', h], snap], take('photo-free')); } else if (n === 2) { tell([['photo-1c', h], snap], take(['photo-2', 'photo-2b'])); } else { tell([snap], take('photo-3')); }
  }
  // photo 3 stands in her father's old frame in the attic (painting pixels of june-room-attic.png)
  function atticFrame(c) { var p = pic('photos'); if (!p) { return; } View.screen(c); r(c, 387, 87, 22, 16, '#c9b292'); c.drawImage(p, 304, 34, 152, 74, 388, 88, 20, 14); View.world(c); }

  /* ====================================================== 14. a lost toy train */
  var toyBoy = actor('toyboy', 'shboy2', 'shboy2', 'A small boy', toyTalk), BEDS = [[51.2, 9.4], [53.4, 10.6, 1], [56.6, 10.6, 1], [57.9, 9.3], [60, 12.2], [56, 10.6], [53.4, 10.6, 1]], toy = { i: 0, wait: 0, a: 0, run: 0 }, RAIL = { x: 880, y: 124, rx: 116, ry: 44 };
  function toyLost(s) { return dayTime(s) && s.day >= 3 && s.day <= 11 && !mem().toyDone; }
  pop({
    tick: function (dt, s, t) {
      if (mem().toyDone && dayTime(s)) { toy.a += dt * .62; } if (!toyLost(s)) { if (toy.stay && dayTime(s) && mem().toyDone && now() - toy.stay < 40) { faceHer(toyBoy); return; } away(toyBoy); return; }
      if (toyBoy.x < 0) { at(toyBoy, BEDS[0][0], BEDS[0][1], 'up'); } if (panel()) { toyBoy.moving = false; return; } if (dist(toyBoy.x * T + 8, toyBoy.y * T + 14) < 34 || bubs.length && near(toyBoy.x * T, toyBoy.y * T, 60, 60)) { faceHer(toyBoy); return; }
      if (toy.wait > 0) { toy.wait -= dt; toyBoy.dir = 'up'; toyBoy.moving = false; return; } if (bandOn(s)) { at(toyBoy, BEDS[0][0], BEDS[0][1], 'up'); toy.i = 0; return; } var b = BEDS[(toy.i + 1) % 7]; if (step(toyBoy, b[0], b[1], 34, dt)) { toy.i++; if (!b[2]) { toy.wait = 2.4; toyBoy.dir = 'up'; } }
    },
    draw: function (t, s) {
      var im = pic('train'), f = STILL ? 0 : Math.floor(t * 7) % 2, m = mem(); if (!im) { return; }
      if (toyLost(s) && !m.toyHave) { stand0(im, 1062, 482, f * 0, 500); glint(1070, 478, t); }
      if (toyLost(s) && !bubs.length && toyBoy.x > 0) { sign(toyBoy.x * T + 8, toyBoy.y * T + 14 - 27, m.toyHave ? 'train' : 'what', t); }
      if (toyLost(s) && m.toyHave) { View.queue(ET.P.y + .2, function (c) { View.at(c, ET.P.x + (ET.P.dir === 'left' ? -8 : 8), ET.P.y - 12); c.drawImage(im, 0, 0, 34, 20, -17, -14, 34, 20); View.world(c); }); }
      if (m.toyDone && dayTime(s) && near(RAIL.x, RAIL.y, 330, 230)) { var a = toy.a, x = RAIL.x + Math.cos(a) * RAIL.rx, y = RAIL.y + 28 + Math.sin(a) * RAIL.ry, left = Math.sin(a) > 0; View.queue(y, function (c) { View.at(c, x, y); View.oval(c, 0, 0, 15, 3, .3); if (left) { c.scale(-1, 1); } c.drawImage(im, f * 34, 0, 34, 20, -17, -19, 34, 20); View.world(c); }); }
    }
  });
  function stand0(im, x, y, f, q) { View.queue(q, function (c) { View.at(c, x, y); View.oval(c, 0, 0, 14, 3, .3); c.drawImage(im, f * 34, 0, 34, 20, -17, -19, 34, 20); View.world(c); }); }
  spot('toy', 'A toy train', 2.2, 1.2, function (s) { return toyLost(s) && !mem().toyHave ? [65.4, 28] : null; }, function () { var m = mem(); m.toyHave = 1; save(); began(); bubble('toy-find', herHead); sfx('ok'); });
  async function toyTalk() {
    var m = mem(), ui, busy = 0; if (!toyLost(S())) { bubble('toy-yes', head(toyBoy, 27)); return; }
    if (m.toyHave) { toy.stay = now(); tell([['toy-give', herHead], ['toy-yes', head(toyBoy, 27)], function () { m.toyDone = 1; toy.a = 1.2; mark('toy'); coin('toy'); sfx('honk'); }]); return; }
    function ask(i) { return async function () { var me = ++busy; ui.set('toy-q' + i); await said('toy-q' + i); if (ui.over() || me !== busy) { return; } ui.set('toy-a' + i); await said('toy-a' + i); }; }
    await card({ name: 'A small boy', w: 96, h: 92, live: 1, quiet: 1, pic: function (c, t) { r(c, 0, 0, 96, 92, '#7da45c'); r(c, 0, 0, 96, 34, '#cfe0dc'); r(c, 0, 34, 96, 3, '#457642'); for (var i = 0; i < 9; i++) { r(c, 4 + i * 11, 40 + i * 17 % 44, 4, 2, '#457642'); } var f = prop('flowerpot'); if (f) { c.drawImage(f, 0, 50, 32, 40); } sprite(c, 'shboy2', 'down', 50, 92, 1.5, t % 3.4 < .14); }, buttons: [{ k: 'toy-q1', stay: ask(1) }, { k: 'toy-q2', stay: ask(2) }, { k: 'toy-q3', stay: ask(3) }, { k: 'toy-q4', stay: ask(4) }, { t: 'OK', q: 1 }], body: function (o) { ui = o; } });
  }
  /* ---------- the people the map already has ---------- */
  var mine = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === mine) { return; } var orig = Visits.person;
    mine = Visits.person = async function (q) { if (q && S() && live()) { if (q._p6 !== undefined) { return q._p6 ? q._p6(q) : null; } if (MINE[q.id] && await MINE[q.id](q)) { return; } } return orig.apply(this, arguments); };
  }

  /* ---------- who starts by itself ---------- */
  function director(dt, s, t) {
    var k = s.day + '|' + s.phase; if (k !== tKey) { tKey = k; T0 = now(); } idle = ET.P.moving ? 0 : idle + dt; if (!may()) { return; }
    for (var i = 0; i < POPS.length; i++) { if (POPS[i].self && POPS[i].self(s, t)) { began(); return; } }
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0;
  function tidy() { if (bubs.length || scene) { clearBubs(); } if (chime.on) { chime.on = 0; } holdBund(false); }
  function same(q, p) { return q.who === p.who && Math.abs(q.x * T + 8 - p.x) < 5 && Math.abs(q.y * T + 14 - p.y) < 5; }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    try {
      hook(); var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))); lastT = t;
      if (o.scene !== 'out') {
        var more = []; POPS.forEach(function (p) { if (p.room) { more = more.concat(p.room(o.scene, s, t, dt) || []); } }); bubbles();
        if (more.length) { o2 = Object.assign({}, o, { people: (o.people || []).concat(more) }); } return base.call(this, c, o2);
      }
      POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); director(dt, s, t); bubbles();
      var night = !dayTime(s), ppl = (o.people || []).filter(function (p) { return p.x > -200 && !acts.some(function (q) { return same(q, p); }); });
      acts.forEach(function (q, i) { if (q.x > -50 && !q.own && (!night || q.night)) { ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 31 + i }); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) { if (o.under) { o.under(cc); } POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } }); View.world(cc); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("June's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  // starts one now, for the checks and the pictures
  var START = { board: board, lift: lift, pawn: pawn, birds: birds, band: bandTalk, photo: photo, ride: ride, toy: toyTalk, race: race, neon: function () { neonOff(); neonStart(); }, drip: function () { dripScene(dripDue(S()) || 2); }, marble: marStart, tram: function () { tram.st = 'run'; tram.go = -1; tram.x = STOP + 200; tram.met = 0; tram.v = 80; }, clock: clock, chime: function () { ring(S(), day() === 24 && evening()); } };
  function act(id) { var p = pl.spots.filter(function (q) { return q.id === 'pop6-' + id; })[0]; return p && p.act(); }
  API = window.ShanghaiPops = {
    auto: false, hold: false, err: null, may: function () { return { ok: may(), panel: panel(), t: now() - T0, self: now() - lastSelf, door: atDoor() }; },
    start: function (id) { return START[id] ? START[id]() : act(id); }, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); }, bubble: bubble, herHead: herHead,
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; }, spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    tram: function () { return tram; }, marble: function () { return mar; }, neon: function () { return neon; },
    state: function () { return { cap: cap.mode, bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, chime: chime.on, people: acts.filter(function (q) { return q.x > -50; }).map(function (q) { return [q.id, +q.x.toFixed(1), +q.y.toFixed(1)]; }) }; }
  };
})();

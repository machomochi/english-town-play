/* EnglishTown: the small things that happen while she walks on snowy Old Street (plans/12-december/pop-ups.md is the list).
   Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them. Sixteen little scenes, each of
   them once in the month: one a day at most, only in the daytime (never in the evening, a lesson, a job or a story screen). The
   nine keepsakes and her shelf are in life/keepsakes.js, which uses the helpers of this file (DecPops.kit).
     kettle lost hat ice train push ball scarf hush tea   days 3 to 19 (and tea again from 24), the year coming back, mostly funny
     steps warm                                           days 21 to 23: quiet, no jokes
     night orange film glass                              days 25 to 30: the family, and herself on her first day
   A scene waits from its own day (DAYS) until its last one, so a street she didn't walk today is there tomorrow.
   Three of them end in a question she answers in her own words (minigames/freetalk.js): any answer is a good answer.
   Every word is a row of curriculum/lines/12-popups.csv (pop-m12-<key>): L('hat-1') gives {v: voice, t: text, me: her own words}.
   No Chinese here. Nobody in this file says what Daniel's secret is.
   How: World.draw is wrapped (like life/stillwater.js): people go into the frame's list, things are drawn with View.queue, and
   only what is near the camera is drawn. Nobody here is solid: they never stand in her way. Everything rests outside December.
   Save: S.pop12 = {n, day, coin, got}, added when missing; nothing else in the save is touched.
   Under ?test=1 nothing starts by itself (DecPops.auto = true turns it on; DecPops.hold = true keeps cards open).
   window.DecPops: {auto, hold, start(id), only(id), state(), lines(), kit}. Plain script, offline. */
(function () {
  'use strict';
  var PLACE = 'old-street-snow', pl = window.Places && Places.get && Places.get(PLACE), Pix = window.Pix;
  if (!pl || !Pix || !window.World || !World.draw || !window.View || !window.Actors) { return; }
  var T = 16, r = Pix.r, API, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers (the same names as in life/stillwater.js) ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop12)) { s.pop12 = {}; } ['n', 'day', 'coin', 'got'].forEach(function (k) { if (!obj(s.pop12[k])) { s.pop12[k] = {}; } }); return s.pop12; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function month() { return !!(window.Levels && Levels.live && Levels.live() === 12); }
  function live() { return month() && window.Town && Town.place === PLACE; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(View.cam[0] + View.UW / 2 - x) < View.UW / 2 + (w || 70) && Math.abs(View.cam[1] + View.UH / 2 - y) < View.UH / 2 + (h || 80); }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function pic(n) { return View.img('assets/world/' + n + '.png'); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var TX = null;
  function L(k) {
    if (obj(k)) { return k; }
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m12-') === 0) { TX[q.id.slice(8)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); return l.t && window.Snd && Snd.say ? Promise.resolve(Snd.say(l.t, l.v)) : Promise.resolve(); }
  function secs(k) { return Math.max(2.3, L(k).t.split(' ').length * .33 + 1.1); }
  var ac = null;
  function note(f, at, v, d, type, to) {
    try {
      if (window.TEST || (window.Snd && Snd.muted)) { return; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .03 + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) { o.frequency.linearRampToValueAtTime(to, t + d); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  function thump() { note(90, 0, .16, .22, 'sine', 45); note(300, 0, .03, .1, 'triangle', 90); }

  /* ---------- paper bubbles over a head, and one card for a question ---------- */
  var css = document.createElement('style');
  css.textContent = '.pd-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.pd-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(14px,4cqh,24px);line-height:1.22;max-width:min(46cqw,23em);width:max-content;text-align:center;text-wrap:balance}' +
    '.pd-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.pd-bub.me{background:#fff}.pd-bub.pic{display:flex;align-items:center;gap:.5em;text-align:left;max-width:min(52cqw,26em)}.pd-bub.pic img{width:clamp(48px,15cqh,84px);height:auto;image-rendering:pixelated;flex:none}' +
    '.pd-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:flex-start;justify-content:center;background:rgba(26,20,40,.5);padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 74px max(10px,env(safe-area-inset-left));box-sizing:border-box}' +
    '.pd-shade.mid{align-items:center;padding-bottom:8px}' +
    '.pd-card{position:relative;display:flex;gap:clamp(10px,2.4cqw,26px);align-items:center;margin:auto 0;max-width:min(96cqw,900px);max-height:100%;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:3px solid #2b161b;outline:2px solid #c99130;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(11px,3.2cqh,24px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.pd-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;height:auto;background:#a9c9d9}' +
    '.pd-side{min-width:0;display:flex;flex-direction:column;gap:clamp(4px,1.5cqh,12px)}.pd-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,21px)}.pd-tx{font-weight:700;font-size:clamp(16px,4.9cqh,29px);line-height:1.25;text-wrap:balance}.pd-tx.me{color:#2c4768}' +
    '.pd-b{align-self:flex-start;appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,25px);line-height:1.15;color:#fff8e4;background:#23584b;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .9em;min-height:44px;min-width:64px;cursor:pointer}.pd-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [], scene = null, cardOn = null, T0 = 0, tKey = '', POPS = [], ACTORS = [];
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'pd-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. One spoken bubble at a time; it follows the person.
  function bubble(k, at, s, im) {
    var l = L(k), y = layer(); if (!y || !l.t) { return null; } bubs.slice().forEach(drop);
    var e = el('div', 'pd-bub' + (l.me ? ' me' : ''), l.t, y), b = { e: e, at: at, end: now() + (s || secs(l)) }; if (im) { var i = el('img'); i.src = 'assets/world/' + im + '.png'; i.alt = ''; e.insertBefore(i, e.firstChild); e.className += ' pic'; } bubs.push(b); seat(b); say(l); return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(left, w), Math.min(y.clientHeight - 14, t))) + 'px';
    b.e.style.setProperty('--tip', Math.round(Math.max(12, Math.min(w - 12, x - left + w / 2))) + 'px');
  }
  // the hearts, coins and buttons along the top edge: a bubble stays under them
  function roof(x, w) { var st = stage().getBoundingClientRect(), low = 0; document.querySelectorAll('#stage > .hud, #stage .tools, #stage .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width && b.top < st.top + 60 && b.right - st.left > x - w / 2 && b.left - st.left < x + w / 2) { low = Math.max(low, b.bottom - st.top); } }); return low; }
  // a little scene, one thing after another: [key, at, seconds?], a number (a pause) or a function. end(true) when it is cut short
  function tell(list, end) { clearBubs(); scene = { l: list.slice(), end: end, x: ET.P.x, y: ET.P.y }; }
  function bubbles() {
    var t = now(); if (panel()) { if (bubs.length || scene) { clearBubs(); } return; }
    bubs.slice().forEach(function (b) { if (t > b.end) { drop(b); } else { seat(b); } });
    if (scene && dist(scene.x, scene.y) > 260) { clearBubs(); return; }                   // she walked off in the middle: that is fine
    if (scene && !bubs.length && t > (scene.hold || 0)) { var n = scene.l.shift(), f; if (n === undefined) { f = scene.end; scene = null; if (f) { f(); } } else if (typeof n === 'number') { scene.hold = t + n; } else if (typeof n === 'function') { n(); } else { bubble(n[0], n[1], n[2], n[3]); } }
  }
  function clearBubs() { var f = scene && scene.end; bubs.slice().forEach(drop); scene = null; if (f) { f(true); } }

  /* a question she answers in her own words. o: {k: the row of the question, name, who: the sheet on the picture (or pic: fn(c)),
     words, sample: [keys], help: key, say: {words: key}, idk: key, other: key} -> the line the person answers with, or null */
  function open(o, mid) {
    var st = stage(), G = ET.G, was = G.busy, sh, ca, side, u; if (!st) { return null; } clearBubs(); G.busy = true;
    sh = el('div', 'pd-shade' + (mid ? ' mid' : ''), null, st); ca = el('div', 'pd-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog'); if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
    ['pointerdown', 'click'].forEach(function (n) { sh.addEventListener(n, function (ev) { ev.stopPropagation(); }); });
    if (o.pic) { var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1, k; cv.width = o.w; cv.height = o.h; k = Math.max(1, Math.floor(Math.min(st.clientHeight * (o.vh || 40) / 100 / o.h, st.clientWidth * (o.vw || 34) / 100 / o.w, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px'; (function go(n) { var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; if (o.pic(c) === false && n < 40) { setTimeout(function () { go(n + 1); }, 90); } })(0); }
    side = el('div', 'pd-side', null, ca); if (o.name) { el('div', 'pd-nm', o.name, side); }
    u = { sh: sh, card: ca, side: side, tx: el('div', 'pd-tx' + (o.me ? ' me' : ''), '', side), shut: function () { if (u.off) { return; } u.off = true; sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } } };
    return u;
  }
  function face(who) { return function (c) { var im = View.img('assets/characters/char-' + who + '-talk.png'); if (!im || !im.naturalWidth) { return false; } c.clearRect(0, 0, 32, 32); c.drawImage(im, 8, (o_up[who] || 2), 32, 32, 0, 0, 32, 32); }; }
  var o_up = { 'lao-san-winter': 6, 'lau-winter': 6 };
  async function ask(o) {
    var F = window.FreeTalk, u, a, j, tries = 0, k = o.k, line = null, spec = { verb: 'any', words: o.words, need: 1, min: 1, sample: o.sample.map(function (q) { return L(q).t; }) };
    if (!F || !F.ask) { return L(o.other); }
    u = open({ name: o.name, pic: o.pic || face(o.who), w: o.w || 32, h: o.h || 32 }); if (!u) { return null; }
    try {
      for (;;) {
        u.tx.textContent = L(k).t; say(k);
        a = await F.ask({ parent: u.sh, question: L(k).t, spec: spec, samples: spec.sample, auto: window.TEST && !API.hold, speed: 9, onHear: (function (q) { return function () { say(q); }; })(k) });
        if (!a || a.how === 'closed' || !a.text) { break; }
        j = F.judge(a.text, spec);
        if (j.ok || j.hits && j.hits.length || tries++) { line = answer(F, a.text, o, spec, j); break; }
        k = o.help;                                                                       // once, a friendly push; the next answer is always taken
      }
      return line && await line;
    } finally { u.shut(); }
  }
  function answer(F, text, o, spec, j) {
    var says = {}; Object.keys(o.say).forEach(function (q) { says[q] = L(o.say[q]).t; }); if (j.dodge) { return L(o.idk); }
    return Promise.resolve(F.reply(text, { who: L(o.k).v, name: o.name, ask: L(o.k).t, spec: spec, r: j, say: says, other: [L(o.other).t], recast: false })).then(function (t) { return t ? { v: L(o.k).v, t: t } : L(o.other); });
  }

  /* ---------- people, things, places ---------- */
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy || ET.G.mini || ET.G.inBed)) || !!cardOn; }
  function herHead() { return [ET.P.x, ET.P.y - (S().carry ? 38 : 32)]; }
  function pop(o) { POPS.push(o); }
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step = (q.step || 0) + n / 6; return false;
  }
  function follow(q, sp, dt) { var p = q.path; if (!p || !p.length) { q.moving = false; return true; } if (step(q, p[0][0], p[0][1], sp, dt)) { p.shift(); if (p.length) { q.moving = true; } } return !p.length; }
  function faceHer(q) { var dx = ET.P.x - q.x, dy = ET.P.y - q.y; q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // somebody of a scene, in map units (feet). They are there only while their scene is (show/hide below)
  function actor(sc, who, x, y, dir) { var q = { sc: sc, who: who, x0: x, y0: y, d0: dir || 'down', seed: 40 + ACTORS.length }; ACTORS.push(q); home(q); return q; }
  function home(q) { q.x = q.x0; q.y = q.y0; q.dir = q.d0; q.moving = false; q.step = 0; q.path = null; q.gone = !!q.hid; }
  function head(q, up) { return function () { return [q.x, q.y - (up || 33)]; }; }
  function man(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  function manHead(id, up) { return function () { var p = man(id); return !p || p.x < 0 ? null : [p.x * T + 8, p.y * T + 14 - (up || 33)]; }; }
  function spot(id, label, w, h, where, act) {
    var p = { id: 'pop12-' + id, name: '', pop: 1, w: w, h: h, act: act }; Object.defineProperty(p, 'label', { enumerable: true, get: function () { return typeof label === 'function' ? label() : label; } });
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  function draw(im, x, y, q, o) { if (!im) { return; } o = o || {}; View.queue(q == null ? y : q, function (c) { View.at(c, x, y); c.save(); if (o.flip) { c.scale(-1, 1); } if (o.a != null) { c.globalAlpha = o.a; } if (o.rot) { c.rotate(o.rot); } c.drawImage(im, -(im.naturalWidth >> 1), -im.naturalHeight - (o.lift || 0) + (o.rot ? im.naturalHeight >> 1 : 0)); c.restore(); View.world(c); }); }
  function shade(x, y, rx) { View.queue(y - 1, function (c) { View.at(c, x, y); View.oval(c, 0, -1, rx, Math.max(2, rx >> 2), .22); View.world(c); }); }
  // one small star of light now and then, so a small thing in the snow can be found
  function glint(x, y, t, always) { var k = (t * .8 + x * .13) % 1.9; if (STILL) { k = always ? .25 : 9; } if (k > .5) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); var n = k < .12 || k > .38 ? 2 : k < .2 || k > .3 ? 4 : 6; r(c, -n, 0, n * 2 + 1, 1, '#c99130'); r(c, 0, -n, 1, n * 2 + 1, '#c99130'); r(c, -n + 1, 0, n * 2 - 1, 1, '#fffbe8'); r(c, 0, -n + 1, 1, n * 2 - 1, '#fffbe8'); View.world(c); }); }
  // prints in the snow, drawn on the ground: list of [x, y, across?]; paw: small round ones
  function prints(c, list, paw) { list.forEach(function (q) { if (!near(q[0], q[1], 10, 10)) { return; } View.at(c, q[0], q[1]); if (paw) { r(c, -1, -1, 3, 3, '#7ea3b8'); r(c, -2, -3, 1, 1, '#7ea3b8'); r(c, 0, -3, 1, 1, '#7ea3b8'); r(c, 2, -3, 1, 1, '#7ea3b8'); } else { r(c, -3, -4, 6, 7, '#8fb4c9'); r(c, -3, -4, 6, 1, '#55809a'); r(c, -3, -1, 6, 1, '#6e96ac'); r(c, -3, 3, 6, 1, '#fbfcfe'); } }); View.world(c); }

  /* ---------- the days: [first day, last day]. One scene a day; a scene she missed waits for another day ---------- */
  var DAYS = { kettle: [3, 17], lost: [4, 19], hat: [5, 19], ice: [6, 19], train: [7, 19], push: [8, 12], ball: [9, 19], scarf: [11, 19], hush: [13, 19], tea: [18, 27], steps: [21, 21], warm: [22, 23], night: [25, 29], orange: [26, 29], film: [27, 29], glass: [28, 30] };
  var AT = {}, ON = {}, busy = '';
  function sceneToday() { var m = mem(), k; for (k in DAYS) { if (m.n[k] && m.day[k] === day()) { return k; } } return ''; }
  function sad(d) { return d >= 20 && d <= 23; }
  function due(id) { var s = S(), q = DAYS[id], d = s.day | 0; if (API.one) { return API.one === id; } return dayTime(s) && !mem().n[id] && d >= q[0] && d <= q[1] && !(sad(d) && !sad(q[0])) && !sceneToday() && first(d).indexOf(id) >= 0; }
  // never a crowd of waiting people: today's own scene, and two that would soon be too late
  function first(d) { var n = mem().n; return Object.keys(DAYS).filter(function (k) { var q = DAYS[k]; return !n[k] && d >= q[0] && d <= q[1] && (!sad(d) || sad(q[0])); }).sort(function (a, b) { return (DAYS[b][0] === d) - (DAYS[a][0] === d) || DAYS[a][1] - DAYS[b][1] || DAYS[a][0] - DAYS[b][0]; }).slice(0, 3); }
  function on(id) { return !!ON[id]; }
  function fresh(id) { return on(id) && due(id) && !busy; }                               // it is there and hasn't started yet
  function began(id) { busy = id; mark(id); }
  function ended(id) { return function (cut) { if (busy === id) { busy = ''; } if (!cut) { coin(id); } }; }
  function castOf(id) { return ACTORS.filter(function (q) { return q.sc === id; }); }
  // people come and go only where she can't see it
  function stagehands(force) {
    Object.keys(DAYS).forEach(function (id) {
      var want = busy === id || due(id), a = AT[id], seen = !force && (a && near(a[0], a[1], 60, 60) || ON[id] && castOf(id).some(function (q) { return !q.gone && near(q.x, q.y, 40, 50); }));
      if (!!ON[id] === want || seen) { return; } ON[id] = want; if (want) { castOf(id).forEach(home); }
    });
  }
  function may() { return (API.auto || !window.TEST) && !panel() && !bubs.length && !scene && !busy && !ET.G.bf && now() - T0 > 1.5; }
  // a scene that starts by itself when she comes near: self() says if she is, go() starts it
  function self(id, at, close, go) { AT[id] = at; pop({ tick: function () { if (on(id) && fresh(id) && may() && close()) { go(); } } }); GO[id] = go; }
  function tap(id, at, label, box, go) { AT[id] = at; GO[id] = go; spot(id, label, box[2], box[3], function () { return fresh(id) ? [box[0], box[1]] : null; }, function () { if (fresh(id)) { return go(); } }); }
  var GO = {};
  function px(tx) { return tx * T + 8; } function py(ty) { return ty * T + 14; }

  /* ====================================================== day 3: Grandpa Lau's kettle in the snow */
  var KX = 598, KY = 316, boil = -9;
  tap('kettle', [KX, KY], 'A kettle', [36.7, 18.5, 1.8, 1.7], function () {
    began('kettle'); var lau = manHead('lau');
    tell([['kettle-1', lau], ['kettle-1-me', herHead], ['kettle-2', lau], function () { boil = now(); [0, .5, 1].forEach(function (a) { note(1450, a, .035, .55, 'sine', 1900); note(1460, a, .02, .55, 'triangle', 1920); }); }, 1.6, function () {
      ET.run(async function () {
        var a = await ask({ k: 'kettle-ask', name: 'Grandpa Lau', who: 'lau-winter', help: 'kettle-help', sample: ['kettle-ans'], idk: 'kettle-idk', other: 'kettle-other',
          words: ['tea', 'water', 'snow', 'nothing', 'air', 'ice', 'winter', 'tree', 'sky', 'mountain', 'cold', 'quiet', 'hot', 'warm', 'good', 'nice', 'great', 'sweet', 'like', 'love', 'delicious', 'clean', 'fresh', 'old', 'smoke', 'fire', 'flower', 'strange', 'home', 'morning'],
          say: { 'winter|tree|sky|mountain|cold|quiet|snow': 'kettle-winter', 'nothing|water|air|clean|fresh|ice': 'kettle-nothing', 'hot|warm|good|nice|great|sweet|like|love|delicious': 'kettle-good' } });
        tell(a ? [[a, lau]] : [], ended('kettle')); });
    }], function (cut) { if (cut && !cardOn) { ended('kettle')(cut); } });
  });
  pop({ draw: function (t) {
    if (!on('kettle') || !near(KX, KY)) { return; } var hot = t - boil, j = hot < 2.2 && !STILL ? Math.floor(t * 18) % 2 : 0; shade(KX, KY, 12);
    View.queue(KY, function (c) {
      View.at(c, KX, KY); r(c, -13, -4, 27, 4, '#8fb0c4'); r(c, -9, -13, 19, 12, '#17080e'); r(c, -8, -12, 17, 10, '#54444c'); r(c, -8, -12, 17, 2, '#8b7780'); r(c, -5, -8, 11, 5, '#17080e'); r(c, -4, -7 + (Math.floor(t * 5) % 2), 9, 4, '#e69b24'); r(c, -2, -6, 5, 3, '#fae488');
      c.save(); c.translate(j, 0); r(c, -8, -26, 16, 13, '#17080e'); r(c, -7, -25, 14, 11, '#4a657b'); r(c, -7, -25, 14, 2, '#8fb0c4'); r(c, -5, -22, 3, 6, '#a9c9d9'); r(c, 7, -23, 5, 3, '#17080e'); r(c, 11, -26, 3, 4, '#17080e'); r(c, -5, -28, 10, 2, '#17080e'); r(c, -1, -31, 3, 3, '#17080e'); r(c, -9, -33, 2, 9, '#17080e'); r(c, -9, -34, 18, 2, '#17080e'); r(c, 8, -33, 2, 6, '#17080e'); c.restore(); View.world(c);
    });
    steam(KX + 6, KY - 13, t, hot < 9 ? 9 : 5, hot < 2.2 ? 1 : .7);
  } });
  function steam(x, y, t, n, a) { View.queue(y + 40, function (c) { for (var i = 0; i < n; i++) { var p = STILL ? i : (i + t * 2) % n, u = p / n, z = 3 + Math.round(u * 5); View.at(c, x + Math.sin(p * .9 + t) * 1.5, y - p * 3.2); r(c, -(z >> 1), 0, z, z - 1, 'rgba(251,252,254,' + (a * (1 - u)).toFixed(2) + ')'); } View.world(c); }); }

  /* ====================================================== day 4: a stranger as lost as she was in January */
  var LOST = actor('lost', 'look-11-winter', px(14.7), py(20) + 6, 'down'), going = false;
  tap('lost', [LOST.x0, LOST.y0], 'He looks lost', [14, 20, 2, 1.7], function () {
    began('lost'); faceHer(LOST); going = false;
    tell([['lost-1', head(LOST)], ['lost-1-me', herHead], function () { ET.run(async function () {
      var a = await ask({ k: 'lost-ask', name: 'The man with the map', w: 92, h: 62, vh: 46, vw: 30, pic: map, help: 'lost-help', sample: ['lost-ans'], idk: 'lost-idk', other: 'lost-other',
        words: ['street', 'straight', 'left', 'right', 'end', 'bus', 'stop', 'next', 'near', 'by', 'beside', 'opposite', 'walk', 'go', 'past', 'after', 'come', 'show', 'take', 'together', 'follow', 'with', 'turn', 'minute', 'far', 'here', 'there', 'noodle', 'shop', 'market', 'square', 'corner', 'ask', 'down', 'along', 'building', 'door', 'red', 'white'],
        say: { 'come|show|take|together|follow': 'lost-come', 'bus|stop': 'lost-bus', 'left|right|turn': 'lost-left', 'straight|down|along|end': 'lost-straight' } });
      tell(a ? [[a, head(LOST)], ['lost-2', head(LOST)], ['lost-2-me', herHead], .4] : [], function (cut) { ended('lost')(cut); going = true; LOST.path = [[LOST.x, py(21)], [px(60), py(21)]]; }); }); }], function (cut) { if (cut && !cardOn) { ended('lost')(cut); } });
  });
  pop({ tick: function (dt) { if (on('lost') && going && !panel()) { if (follow(LOST, 40, dt)) { LOST.gone = true; } } },
    draw: function (t) { if (!on('lost') || LOST.gone || !near(LOST.x, LOST.y)) { return; } var s = LOST.moving ? 9 : 11; draw(pic('prop-dec-suitcase'), LOST.x + s, LOST.y + 1, LOST.y + (LOST.moving ? -.1 : .3)); if (!going) { paper(LOST.x, LOST.y); } } });
  function paper(x, y) { View.queue(y + .4, function (c) { View.at(c, x, y); r(c, -9, -33, 19, 14, '#2b161b'); r(c, -8, -32, 17, 12, '#fbf4e2'); r(c, -8, -27, 17, 2, '#c9b48a'); r(c, 1, -32, 2, 12, '#c9b48a'); r(c, -5, -30, 3, 2, '#ce2e32'); r(c, 5, -24, 3, 3, '#638ab1'); View.world(c); }); }
  // his map, now the right way up: one long street, the café, the big tree, the bus stop and a red cross
  function map(c) {
    r(c, 0, 0, 92, 62, '#2b161b'); r(c, 1, 1, 90, 60, '#fbf4e2'); r(c, 1, 30, 90, 9, '#d8c49a'); r(c, 1, 34, 90, 1, '#fbf4e2'); r(c, 30, 1, 1, 60, '#e2d2ac'); r(c, 61, 1, 1, 60, '#e2d2ac');
    r(c, 6, 18, 13, 11, '#8a5a34'); r(c, 6, 18, 13, 3, '#5e3a24'); r(c, 10, 23, 5, 4, '#fbf4e2'); r(c, 34, 14, 15, 11, '#4b8a4f'); r(c, 37, 11, 9, 4, '#6aa84f'); r(c, 40, 25, 3, 5, '#7a4e24');
    r(c, 60, 43, 14, 8, '#ce2e32'); r(c, 62, 45, 3, 3, '#cfe6f2'); r(c, 66, 45, 3, 3, '#cfe6f2'); r(c, 62, 51, 3, 2, '#2b161b'); r(c, 69, 51, 3, 2, '#2b161b');
    r(c, 74, 15, 14, 14, '#fff'); r(c, 74, 15, 14, 1, '#a9c9d9'); r(c, 79, 18, 4, 9, '#ce2e32'); r(c, 77, 20, 8, 4, '#ce2e32'); r(c, 12, 32, 5, 5, '#2f8f73'); r(c, 13, 41, 3, 5, '#2f8f73'); r(c, 11, 43, 7, 1, '#2f8f73');
  }

  /* ====================================================== day 5: Uncle Bo's snow hat */
  var BO = actor('hat', 'unclebo-winter', px(56.2), py(20) + 3, 'down'), fell = 0;
  self('hat', [BO.x0, BO.y0], function () { return dist(BO.x, BO.y) < 92; }, function () {
    began('hat'); fell = 0; faceHer(BO); if (BO.dir === 'up') { BO.dir = 'down'; }
    tell([['hat-1', head(BO)], function () { BO.dir = 'down'; fell = now(); thump(); }, 1.9, ['hat-2', head(BO, 41)], ['hat-2-me', herHead], ['hat-3', head(BO, 41)]], ended('hat'));
  });
  pop({ draw: function (t) {
    if (!on('hat') || !fell || !near(BO.x, BO.y)) { return; } var a = t - fell, k = STILL ? 1 : Math.min(1, a / .32), y = -60 - Math.round((1 - k * k) * 74);
    View.queue(BO.y + .3, function (c) {
      View.at(c, BO.x, BO.y); r(c, -15, y - 1, 30, 5, '#8fb0c4'); r(c, -16, y - 4, 32, 5, '#fbfcfe'); r(c, -13, y - 9, 26, 6, '#fbfcfe'); r(c, -9, y - 13, 19, 5, '#fbfcfe'); r(c, -4, y - 15, 9, 3, '#fbfcfe'); r(c, -13, y, 26, 1, '#c8e0f2'); r(c, 5, y - 11, 5, 8, '#dcebf5'); r(c, 10, y - 7, 4, 6, '#dcebf5');
      if (a > .3 && a < 1.3 && !STILL) { for (var i = 0; i < 14; i++) { var u = (a - .3) * (1 + i % 3 * .4), X = (i - 6.5) * 4 * (1 + u * 2), Y = -48 - Math.sin(Math.min(3.1, u * 3)) * (10 + i * 7 % 16) + u * u * 40; r(c, Math.round(X), Math.round(Y), 3, 3, i % 2 ? '#fbfcfe' : '#c8e0f2'); } }
      if (k >= 1) { r(c, -22, -3, 12, 4, '#fbfcfe'); r(c, 10, -2, 14, 4, '#fbfcfe'); r(c, -20, 0, 9, 2, '#c8e0f2'); } View.world(c);
    });
  } });

  /* ====================================================== day 6: Eric and the ice */
  var ERIC = actor('ice', 'eric-winter', -99, -99, 'left'), slide = null; ERIC.hid = true; home(ERIC);
  self('ice', null, function () { return ET.P.y > 316 && ET.P.y < 388 && ET.P.x > px(13) && ET.P.x < px(64) && ET.P.moving; }, function () {
    began('ice'); var side = ET.P.dir === 'left' ? -1 : 1, y = ET.P.y > 356 ? 336 : 366; ERIC.gone = false; ERIC.x = ET.P.x + side * (View.UW / 2 + 16); ERIC.y = y; ERIC.dir = side > 0 ? 'left' : 'right'; slide = { v: -side * 74, end: ET.P.x - side * 78, y: y, st: 'go', t: now(), papers: [] };
    slide.end = Math.max(px(9), Math.min(px(76), slide.end)); sfx('step');
    tell([['ice-1', head(ERIC), 2.5], ['ice-2', head(ERIC), 1.7]]);
  });
  pop({
    tick: function (dt, s, t) {
      if (!slide || panel()) { return; } var q = slide;
      if (q.st === 'go') {
        var left = Math.abs(q.end - ERIC.x), v = q.v * Math.max(.42, Math.min(1, left / 90)); ERIC.x += v * dt; ERIC.moving = false;
        if (!STILL && t - (q.p || 0) > .5) { q.p = t; q.papers.push([ERIC.x, ERIC.y - 26, t, q.papers.length]); }
        if ((q.end - ERIC.x) * q.v <= 0) { q.st = 'down'; q.t = t; thump(); sfx('leaves'); tell([1, ['ice-2-me', herHead], ['ice-3', head(ERIC, 25)]], function (cut) { ended('ice')(cut); q.st = 'up'; ERIC.dir = 'down'; }); }
      }
    },
    draw: function (t) {
      if (!slide || ERIC.gone || !on('ice')) { return; } var q = slide;
      q.papers.forEach(function (p) { var a = t - p[2], y = Math.min(p[1] + 26, p[1] - 10 * Math.min(1, a * 2) + a * 11), x = p[0] + Math.sin(a * 3 + p[3]) * 7; if (!near(x, y)) { return; } View.queue(y + 12, function (c) { View.at(c, x, y); r(c, -5, -4, 10, 8, '#7ea3b8'); r(c, -5, -5, 10, 8, '#fffaf0'); r(c, -3, -3, 6, 1, '#8b7780'); r(c, -3, -1, 5, 1, '#8b7780'); View.world(c); }); });
      if (q.st === 'go') { View.queue(ERIC.y - 2, function (c) { View.at(c, ERIC.x, ERIC.y); for (var i = 0; i < 6; i++) { r(c, (q.v > 0 ? -1 : 1) * (10 + i * 7) - 3, -2 + (i % 2) * 3, 8 - i, 1, 'rgba(120,160,190,.75)'); } View.world(c); }); }
      if (q.st === 'down') { View.queue(ERIC.y + 1, function (c) { View.at(c, ERIC.x, ERIC.y - 1); r(c, -25, -9, 51, 12, '#fbfcfe'); r(c, -21, -17, 42, 9, '#fbfcfe'); r(c, -16, -23, 30, 7, '#fbfcfe'); r(c, -9, -26, 14, 4, '#fbfcfe'); r(c, -22, 2, 45, 2, '#a9c9d9'); r(c, 6, -19, 13, 4, '#dcebf5'); r(c, 12, -10, 12, 9, '#dcebf5'); r(c, -14, -21, 8, 2, '#dcebf5'); View.world(c); }); }
    }
  });

  /* ====================================================== day 7: Uncle Wong, who has never driven a train */
  var puff = -9;
  self('train', [px(73), py(20)], function () { return dist(px(73), py(20)) < 88; }, function () {
    var w = function () { return [px(73), py(20) - 33]; }; began('train'); puff = now(); [0, .55].forEach(function (a) { [622, 740, 932].forEach(function (f) { note(f, a, .035, a ? .9 : .4, 'triangle'); }); });
    tell([1, ['train-1', w], ['train-1-me', herHead], ['train-2', w], ['train-2-me', herHead], ['train-3', w]], ended('train'));
  });
  pop({ draw: function (t) { if (t - puff < 5 && near(px(73), py(20))) { steam(px(73) + 12, py(20) - 28, t, 8, 1 - (t - puff) / 5); } } });

  /* ====================================================== day 8: Mei and the strong door */
  var PULL = actor('push', 'mei', px(50) + 9, py(20) - 3, 'up'), pulls = true;
  self('push', [PULL.x0, PULL.y0], function () { return dist(PULL.x, PULL.y) < 74; }, function () {
    began('push'); pulls = false; faceHer(PULL); var in_ = function () { return [px(50), py(20) - 40]; };
    tell([['push-1-me', herHead], ['push-1', head(PULL)], function () { PULL.dir = 'up'; pulls = true; }, 1.1, function () { pulls = false; }, ['push-2-me', herHead], ['push-2', head(PULL)], function () { PULL.path = [[px(50), py(20) - 6], [px(50), py(20) - 13]]; }, .5, function () { PULL.gone = true; sfx('door'); sfx('bell'); }, .7, ['push-3', in_], ['push-3-me', herHead]], function (cut) { pulls = true; ended('push')(cut); });
  });
  pop({ tick: function (dt, s, t) { if (!on('push') || PULL.gone) { return; } if (PULL.path) { follow(PULL, 26, dt); } else if (pulls) { PULL.x = PULL.x0 + (STILL ? 0 : t % 2.4 < 1.1 ? Math.floor(t * 9) % 2 : 0); PULL.dir = 'up'; } } });

  /* ====================================================== day 9: a snowball from nowhere */
  var KWOK = actor('ball', 'kwok-winter', px(27.4), py(20) + 1, 'down'), BOY = actor('ball', 'lao-wu-friend', px(25.7), py(20) + 7, 'right'), fly = null, hitMe = -9, hitHim = -9, mayThrow = 0;
  function throwAt(x0, y0, to, cb) { fly = { x0: x0, y0: y0, to: to, t: now(), cb: cb }; note(500, 0, .03, .25, 'sine', 900); }
  self('ball', [KWOK.x0, KWOK.y0], function () { return dist(KWOK.x, KWOK.y) < 96 && dist(KWOK.x, KWOK.y) > 30; }, function () {
    began('ball'); mayThrow = 0; var a = ET.P.x >= KWOK.x ? 1 : -1; KWOK.dir = 'down';
    throwAt(KWOK.x - a * 4, KWOK.y - 52, function () { return [ET.P.x, ET.P.y - 24]; }, function () { hitMe = now(); thump(); });
    tell([1.2, ['ball-1-me', herHead], ['ball-1', head(BOY, 25)], function () { BOY.dir = 'right'; faceHer(KWOK); }, ['ball-2', head(KWOK)], ['ball-2-me', herHead], ['ball-3', head(KWOK)], function () { mayThrow = now() + 14; }, 14], ended('ball'));
  });
  spot('ball-back', 'Throw one back', 5.4, 3.4, function () { return on('ball') && mayThrow > now() ? [ET.P.x / T - 2.7, ET.P.y / T - 1.7] : null; }, function () {
    mayThrow = 0; ET.P.dir = KWOK.x < ET.P.x ? 'left' : 'right'; throwAt(ET.P.x, ET.P.y - 30, function () { return [KWOK.x, KWOK.y - 50]; }, function () { hitHim = now(); thump(); sfx('ok'); });
    tell([1.1, ['ball-4-me', herHead], ['ball-4', head(KWOK, 38)]], ended('ball'));
  });
  function splat(c, a) { if (a > 1.6) { return; } for (var i = 0; i < 12; i++) { var g = i / 12 * 6.28, d = 5 + Math.min(1, a * 5) * (7 + i * 5 % 9); r(c, Math.round(Math.cos(g) * d) - 1, Math.round(Math.sin(g) * d * .8 + a * a * 26) - 1, 3, 3, i % 3 ? '#fbfcfe' : '#a9c9d9'); } }
  pop({ draw: function (t) {
    if (fly) { var f = fly, k = Math.min(1, (t - f.t) / .62), p = f.to(), x = f.x0 + (p[0] - f.x0) * k, y = f.y0 / 1 + (p[1] - f.y0) * k - Math.sin(k * Math.PI) * 26; if (k >= 1) { fly = null; f.cb(); } else { View.queue(1e6, function (c) { View.at(c, x, y); r(c, -5, -5, 11, 11, '#6e96ac'); r(c, -4, -6, 9, 12, '#fbfcfe'); r(c, -5, -4, 11, 8, '#fbfcfe'); r(c, 1, 1, 4, 4, '#c8e0f2'); View.world(c); }); } }
    if (t - hitMe < 1.6) { View.queue(1e6, function (c) { View.at(c, ET.P.x, ET.P.y - 24); splat(c, t - hitMe); View.world(c); }); }
    if (t - hitHim < 1.6) { View.queue(1e6, function (c) { View.at(c, KWOK.x, KWOK.y - 28); splat(c, t - hitHim); View.world(c); }); }
    if (on('ball') && hitHim > 0 && near(KWOK.x, KWOK.y)) { View.queue(KWOK.y + .3, function (c) { View.at(c, KWOK.x, KWOK.y); r(c, -8, -61, 17, 5, '#fbfcfe'); r(c, -5, -63, 10, 3, '#fbfcfe'); r(c, -8, -57, 17, 1, '#a9c9d9'); View.world(c); }); }
  } });

  /* ====================================================== day 11: the cat has a scarf. She keeps it on all winter, at home too */
  if (pl.alive && pl.alive.cats && pl.alive.cats[4]) { pl.alive.cats[4] = [26, 30]; }           // the ginger cat of the street sits a little farther off that day
  Actors.WHO['companion-scarf'] = { walk: 1, talk: 1, small: 1, world: 12 };
  var CAT = actor('scarf', 'companion-scarf', px(16) + 14, py(31) + 1, 'down');
  function scarfOn() { return month() && (mem().n.scarf || day() > DAYS.scarf[1]); }
  CAT.on = function () { return on('scarf') && (busy === 'scarf' || due('scarf')); };                                          // (until then she isn't at Chloe's heels: DecPops.catAway)
  self('scarf', [CAT.x0, CAT.y0], function () { return dist(CAT.x, CAT.y) < 92; }, function () {
    began('scarf'); var fong = manHead('fong'); sfx('meow'); tell([['scarf-1-me', herHead], ['scarf-1', fong], ['scarf-2-me', herHead], ['scarf-2', fong], function () { sfx('meow', { f: 600 }); }, .6], ended('scarf'));
  });

  /* ====================================================== day 13: two neighbours who stop talking */
  var LEE = actor('hush', 'mrslee-winter', px(24.7), py(20) + 4, 'right'), YIP = actor('hush', 'yip-winter', px(26), py(20) + 4, 'left');
  self('hush', [LEE.x0, LEE.y0], function () { return dist(LEE.x + 10, LEE.y) < 112; }, function () {
    began('hush'); LEE.dir = 'right'; YIP.dir = 'left';
    tell([['hush-1', head(LEE, 29)], ['hush-2', head(YIP), 1.7], function () { faceHer(LEE); faceHer(YIP); if (LEE.dir === 'up') { LEE.dir = YIP.dir = 'down'; } }, .5, ['hush-3', head(LEE, 29)], function () { [784, 880, 988, 880, 784, 659].forEach(function (f, i) { note(f, i * .2, .05, .19); }); }, 1.4, ['hush-3-me', herHead], ['hush-4', head(LEE, 29)]], ended('hush'));
  });

  /* ====================================================== day 18: Mei reads a sign to Chloe */
  var READ = actor('tea', 'mei', px(18.2), py(20) + 4, 'left'), BX = px(16.9), BY = py(20) + 5;
  self('tea', [READ.x0, READ.y0], function () { return dist(READ.x, READ.y) < 78; }, function () {
    began('tea'); faceHer(READ); tell([['tea-1', head(READ)], ['tea-1-me', herHead, 1.6], function () { READ.dir = 'left'; }, ['tea-2', head(READ)], ['tea-2-me', herHead], function () { faceHer(READ); }, ['tea-3', head(READ)]], ended('tea'));
  });
  pop({ draw: function () { if (!on('tea') || !near(BX, BY)) { return; } shade(BX, BY, 17); View.queue(BY, function (c) { View.at(c, BX, BY); r(c, -17, -40, 35, 36, '#2b161b'); r(c, -16, -39, 33, 34, '#8a5a34'); r(c, -14, -37, 29, 30, '#23584b'); r(c, -14, -6, 4, 6, '#5e3a24'); r(c, 11, -6, 4, 6, '#5e3a24'); r(c, -17, -43, 35, 4, '#fbfcfe'); View.pixText(c, 'FREE', 0, -32, 1, '#fff8e4'); View.pixText(c, 'TEA', 0, -23, 1, '#fae488'); View.pixText(c, 'FRIDAY', 0, -14, 1, '#fff8e4'); View.world(c); }); } });

  /* ====================================================== day 21, quiet: his footprints, from the house to Lumi and back */
  var ROAD = [[118, 512], [176, 508], [178, 380], [196, 358], [356, 356], [372, 338]], GOING = trail(ROAD, 0), BACK = trail(ROAD.slice().reverse().map(function (p) { return [p[0] + 13, p[1] + 9]; }), 1), LUMI = [372, 334], halfway = false;
  function trail(way) { var o = [], i, k, n = 0; for (i = 1; i < way.length; i++) { var a = way[i - 1], b = way[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(d / 11)); for (k = 0; k < m; k++) { var u = k / m, s = n++ % 2 ? 3 : -3, across = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); o.push([Math.round(a[0] + (b[0] - a[0]) * u + (across ? 0 : s)), Math.round(a[1] + (b[1] - a[1]) * u + (across ? s : 0))]); } } return o; }
  self('steps', [150, 508], function () { return dist(150, 510) < 60 || dist(190, 390) < 60; }, function () { began('steps'); halfway = true; tell([['steps-1-me', herHead]]); });
  pop({
    tick: function () { if (halfway && busy === 'steps' && !scene && !bubs.length && !panel() && dist(LUMI[0], LUMI[1]) < 62) { halfway = false; tell([['steps-2-me', herHead], .6, ['steps-3-me', herHead]], function () { busy = ''; }); } },
    under: function (c) { if (on('steps')) { prints(c, GOING); prints(c, BACK); if (near(LUMI[0], LUMI[1])) { View.at(c, LUMI[0] - 4, LUMI[1]); View.oval(c, 0, 0, 22, 7, .1); View.world(c); } } }
  });
  AT.steps = null;

  /* ====================================================== days 22 and 23, quiet: something hot on the step */
  var WX = px(8.1), WY = py(30) + 6;
  tap('warm', [WX, WY], 'A paper bag', [7.3, 30, 1.8, 1.5], function () { began('warm'); tell([['warm-1-me', herHead], ['warm-1', manHead('fong')], ['warm-2-me', herHead]], function () { busy = ''; }); });
  pop({ draw: function (t) { if (!on('warm') || !near(WX, WY)) { return; } shade(WX, WY, 9); View.queue(WY, function (c) { View.at(c, WX, WY); r(c, -8, -17, 17, 18, '#2b161b'); r(c, -7, -16, 15, 16, '#c99a66'); r(c, -7, -16, 4, 16, '#e0bb8c'); r(c, -7, -16, 15, 2, '#e0bb8c'); r(c, -5, -20, 6, 5, '#2b161b'); r(c, -4, -19, 4, 4, '#a8485c'); r(c, 1, -21, 7, 6, '#2b161b'); r(c, 2, -20, 5, 5, '#a8485c'); r(c, 3, -19, 2, 1, '#d98a7a'); View.world(c); }); steam(WX, WY - 11, t, 6, .75); } });

  /* ====================================================== day 25: Lao Wu's first words to a neighbour */
  var WU = actor('night', 'lao-wu-winter', px(16.6), py(31) + 3, 'left');
  self('night', [WU.x0, WU.y0], function () { return dist(WU.x, WU.y) < 84; }, function () {
    began('night'); var fong = manHead('fong'), wu = head(WU, 25); WU.dir = 'left';
    tell([['night-1', fong], .7, ['night-2', wu], ['night-2-me', herHead], function () { faceHer(WU); }, ['night-3', wu], function () { WU.dir = 'left'; }, ['night-4', fong], ['night-5', wu]], ended('night'));
  });

  /* ====================================================== day 26: Mr Ho's oranges */
  var SI = actor('orange', 'lao-si-winter', px(56.6), py(20) + 4, 'left'), OR = [], HO = manHead('ho'), HX = px(54), HY = py(20), lastPick = 0;
  self('orange', [HX, HY], function () { return dist(HX, HY) < 104; }, function () {
    began('orange'); sfx('leaves'); OR = [[50.6, 21.4], [52.3, 22.5], [54.6, 21.7], [56.4, 22.7], [58.3, 21.5], [59.6, 22.4]].map(function (p, i) { return { x: HX, y: HY - 10, tx: p[0] * T + 8, ty: p[1] * T + 8, t: now() + i * .13, on: true }; }); lastPick = now() + 5;
    tell([['orange-1', HO], ['orange-1-si', head(SI, 26)]], function (cut) { if (cut) { OR = []; ended('orange')(cut); } });
  });
  function orangesDone() { tell([.3, ['orange-2', HO], function () { faceHer(SI); }, ['orange-3', head(SI, 26)], ['orange-3-me', herHead], ['orange-4', head(SI, 26)]], ended('orange')); OR = []; }
  pop({
    tick: function (dt, s, t) {
      if (!OR.length || panel()) { return; } var left = OR.filter(function (o) { return o.on; }), i = OR.length - left.length;
      left.forEach(function (o) { if (t < o.t) { return; } var k = ease(Math.min(1, (t - o.t) / 1.5)); o.px = o.x + (o.tx - o.x) * k; o.py = o.y + (o.ty - o.y) * k; if (k >= 1 && dist(o.px, o.py) < 17) { o.on = false; lastPick = t; i++; sfx('coin'); if (window.Alive && Alive.pop) { Alive.pop(String(i), o.px, o.py - 12); } } });
      left = OR.filter(function (o) { return o.on; });
      if (left.length && t - lastPick > 2.6 && t > OR[0].t + 3) { var o = left[left.length - 1]; if (step(SI, o.tx + 6, o.ty + 4, 74, dt)) { o.on = false; lastPick = t - 1.4; sfx('coin'); if (window.Alive && Alive.pop) { Alive.pop(String(OR.length - left.length + 1), o.tx, o.ty - 12); } } }
      if (!OR.some(function (q) { return q.on; }) && !scene && !bubs.length) { orangesDone(); }
    },
    draw: function (t) { OR.forEach(function (o) { if (!o.on || t < o.t || o.px == null) { return; } var x = o.px, y = o.py; View.queue(y, function (c) { View.at(c, x, y); r(c, -7, 0, 16, 3, 'rgba(60,90,130,.35)'); r(c, -4, -13, 9, 15, '#84491c'); r(c, -6, -11, 13, 11, '#84491c'); r(c, -7, -9, 15, 7, '#84491c'); r(c, -4, -12, 9, 13, '#e69b24'); r(c, -6, -9, 13, 7, '#e69b24'); r(c, -5, -11, 11, 11, '#e69b24'); r(c, -3, -1, 8, 2, '#c2701c'); r(c, 4, -8, 2, 6, '#c2701c'); r(c, -4, -10, 4, 3, '#fae488'); r(c, 0, -15, 2, 3, '#5d3a1e'); r(c, 2, -15, 4, 2, '#3f7a3a'); View.world(c); }); }); }
  });

  /* ====================================================== day 27: Lao San's film */
  var SAN = actor('film', 'lao-san-winter', px(36.2), py(20) + 10, 'down');
  self('film', [SAN.x0, SAN.y0], function () { return dist(SAN.x, SAN.y) < 74; }, function () {
    began('film'); faceHer(SAN); var h = head(SAN);
    tell([['film-1', h], ['film-1-me', herHead], function () { ET.run(async function () {
      var a = await ask({ k: 'film-ask', name: 'Lao San', who: 'lao-san-winter', help: 'film-help', sample: ['film-ans'], idk: 'film-idk', other: 'film-other',
        words: ['day', 'today', 'yesterday', 'first', 'last', 'january', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december', 'christmas', 'dad', 'father', 'kite', 'mum', 'family', 'you', 'all', 'sister', 'brother', 'daniel', 'he', 'him', 'we', 'island', 'sea', 'boat', 'train', 'king', 'film', 'hotel', 'palace', 'city', 'bridge', 'lake', 'job', 'work', 'school', 'office', 'home', 'street', 'market', 'dumplings', 'snow', 'party', 'friend', 'mei', 'coco', 'ben', 'was', 'when', 'because', 'flew', 'met', 'saw', 'came'],
        say: { 'dad|father|kite': 'film-dad', 'you|family|mum|sister|brother|christmas|dumplings|today|yesterday': 'film-us', 'daniel|he|him': 'film-him', 'island|sea|boat|train|king|film|hotel|palace|city|bridge|lake': 'film-far', 'job|work|school|office|home|street|first|january': 'film-work' } });
      tell(a ? [[a, h], ['film-2', h]] : [], ended('film')); }); }], function (cut) { if (cut && !cardOn) { ended('film')(cut); } });
  });
  pop({ draw: function (t) { if (!on('film') || !near(SAN.x, SAN.y)) { return; } var d = SAN.dir === 'left' ? -11 : SAN.dir === 'right' ? 11 : 0; View.queue(SAN.y + (SAN.dir === 'up' ? -.2 : .4), function (c) { View.at(c, SAN.x + d / 2, SAN.y); r(c, -7, -38, 14, 9, '#17080e'); r(c, -6, -37, 12, 7, '#4a657b'); r(c, -4, -36, 4, 3, '#a9c9d9'); if (t % 1.2 < .7) { r(c, 3, -36, 2, 2, '#f36c68'); } View.world(c); }); } });

  /* ====================================================== days 28 to 30: herself, on her first day, in the café window */
  tap('glass', null, 'Look in the window', [9.4, 20, 2, 1.6], function () {
    began('glass'); return (async function () {                                               // the tap already runs inside ET.run
        var t0 = now(), st = 0, u = open({ me: 1 }, true), cv, done, raf; if (!u) { ended('glass')(true); return; }
        cv = document.createElement('canvas'); cv.width = 128; cv.height = 112; u.card.insertBefore(cv, u.side); u.side.style.maxWidth = '44cqw'; var k = Math.max(1, Math.min(stage().clientHeight * .78 / 112, stage().clientWidth * .42 / 128, 5)); cv.style.width = 128 * k + 'px';
        (function paint() { if (u.off) { return; } mirror(cv.getContext('2d'), now() - t0, st); raf = requestAnimationFrame(paint); })();
        var fin = new Promise(function (ok) { done = ok; }), b = el('button', 'pd-b', 'Go on', u.side), i = 0, KS = ['glass-1-me', 'glass-2-me', 'glass-3-me']; b.type = 'button';
        function next() { if (i >= KS.length) { done(); return; } u.tx.textContent = L(KS[i]).t; say(KS[i]); if (i === 1) { st = now() - t0; } if (i === 2) { b.textContent = 'Bye, Chloe!'; sfx('sparkle'); } i++; }
        function key(ev) { ev.stopPropagation(); if (/^(Enter| |e|E|Escape)$/.test(ev.key) && !ev.repeat) { ev.preventDefault(); next(); } }
        b.onclick = next; window.addEventListener('keydown', key, true); next(); if (window.TEST && !API.hold) { setTimeout(done, 20); }
        await fin; window.removeEventListener('keydown', key, true); cancelAnimationFrame(raf); u.shut(); ended('glass')();
    }());
  });
  // the café window: outside it is snowing, in the glass it is the first of January and she has no coat. st: when she turns round
  function mirror(c, t, st) {
    var im = View.img('assets/characters/char-her-walk.png'), a = st ? t - st : 0, y = 0, f = 0, row = 3, i; c.imageSmoothingEnabled = false; r(c, 0, 0, 128, 112, '#5e3a24'); r(c, 0, 0, 128, 3, '#8a5a34'); r(c, 6, 8, 116, 96, '#2b161b'); r(c, 8, 10, 112, 92, '#cfe3ea');
    var w = pic('building-cafe') || pic('dec-look-cafe'); c.save(); c.beginPath(); c.rect(8, 10, 112, 92); c.clip(); r(c, 8, 10, 112, 60, '#bfdcea'); r(c, 8, 70, 112, 34, '#cdbf9f'); r(c, 8, 70, 112, 2, '#a99b7e');
    if (w && w.naturalWidth) { c.globalAlpha = .55; c.drawImage(w, 64 - (w.naturalWidth >> 1), 74 - w.naturalHeight); c.globalAlpha = 1; }
    if (st) { row = a < .5 ? 2 : 0; if (a > 4.2 && (a - 4.2) % 1.1 < .4 && a < 6.6) { y = 2; } } else { row = 3; }
    if (im && im.naturalWidth) { c.globalAlpha = .9; c.drawImage(im, f, row * 64, 48, 64, 40, 34 + y, 48, 64); c.globalAlpha = 1; }
    var bag = pic('prop-dec-suitcase'); if (bag && bag.naturalWidth) { c.globalAlpha = .85; c.drawImage(bag, 82, 73); c.globalAlpha = 1; }
    c.globalAlpha = .28; c.fillStyle = '#ffffff'; [[14, 26], [34, 8], [96, 14]].forEach(function (q) { for (i = 0; i < 92; i++) { c.fillRect(q[0] + 46 - (i >> 1), 10 + i, q[1], 1); } }); c.globalAlpha = 1; c.restore();
    r(c, 63, 8, 2, 96, 'rgba(43,22,27,.35)'); r(c, 2, 102, 124, 5, '#fbfcfe'); r(c, 6, 99, 30, 4, '#fbfcfe'); r(c, 92, 98, 28, 5, '#fbfcfe'); r(c, 2, 107, 124, 2, '#a9c9d9');
    for (i = 0; i < 22; i++) { var X = (Pix.hash(i, 1, 9) * 150 + 128 - (STILL ? 0 : t * (5 + i % 4))) % 128, Y = (Pix.hash(i, 2, 9) * 112 + (STILL ? 0 : t * (12 + i % 5 * 3))) % 112; r(c, Math.round((X + 128) % 128), Math.round(Y), 2, 2, '#ffffff'); }
  }
  pop({ draw: function (t) { if (fresh('glass') && near(168, 300)) { glint(166, 292, t); } } });

  /* ---------- the cat's sheet everywhere, once she has it ---------- */
  function catCostume() { var c = window.DATA && DATA.LEVEL && DATA.LEVEL.costume; if (!month() || !c || c._cat) { return; } try { Object.defineProperty(c, '_cat', { value: 1 }); Object.defineProperty(c, 'companion', { configurable: true, enumerable: true, get: function () { return scarfOn() ? 'companion-scarf' : ''; } }); } catch (e) {} }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0, clean = true;
  function tidy() { if (clean) { return; } clean = true; clearBubs(); busy = ''; OR = []; Object.keys(ON).forEach(function (k) { ON[k] = false; }); }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    try {
      var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))), k = s.day + '|' + s.phase, turn = k !== tKey || clean; clean = false; lastT = t; catCostume();
      if (turn) { tKey = k; T0 = t; clearBubs(); if (busy) { busy = ''; } OR = []; slide = null; going = false; halfway = false; }
      if (o.scene !== 'out') { bubbles(); return base.call(this, c, o); }
      stagehands(turn);
      POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); bubbles();
      var ppl = (o.people || []).slice(); POPS.forEach(function (p) { if (p.people) { ppl = ppl.concat(p.people()); } });
      ACTORS.forEach(function (q) { if (!q.gone && (q.on ? q.on() : on(q.sc))) { ppl.push({ who: q.who, x: q.x, y: q.y, dir: q.dir, moving: q.moving, step: q.step, seed: q.seed }); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) { if (o.under) { o.under(cc); } POPS.forEach(function (p) { if (p.under) { p.under(cc, t, s); } }); POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } }); View.world(cc); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("December's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  // Her letters to Lao Wu are longer than any other month's: on a phone "Sleep" slid under the edge of the diary page.
  // In December "Hold and talk" stands next to the speaker and the turtle, so there is a row more.
  if (window.Diary && Diary.tonight) {
    var css = document.createElement('style');
    css.textContent = '.dec-row { display: flex; align-items: center; gap: calc(var(--u) * 6); } .dec-row .dy-rec { gap: calc(var(--u) * 5); } .dec-row .dy-bars { display: none; } .dy-page.dec-night { gap: calc(var(--u) * 6); }';
    document.head.appendChild(css);
    var tonight = Diary.tonight;
    Diary.tonight = function () {
      var out = tonight.apply(this, arguments), pg = live() && document.querySelector('.box.diary .dy-page.right'), snd = pg && pg.querySelector('.dy-snd'), rec = pg && pg.querySelector('.dy-rec');
      if (pg) { pg.classList.add('dec-night'); }
      if (snd && rec) { var row = document.createElement('div'); row.className = 'dec-row'; pg.insertBefore(row, snd); row.appendChild(snd); row.appendChild(rec); }
      return out;
    };
  }

  API = window.DecPops = {
    auto: false, hold: false, err: null, one: '', DAYS: DAYS, start: function (id) { return GO[id] && GO[id](); }, catAway: function () { return live() && CAT.on() && ET.G.scene === 'out'; },
    only: function (id) { API.one = id || ''; if (id) { delete mem().n[id]; busy = ''; stagehands(true); } },
    lines: function () { L('x'); return Object.keys(TX).map(function (k) { return [k, TX[k].v, TX[k].t]; }); },
    state: function () { return { bubbles: bubs.map(function (b) { return b.e.textContent; }), scene: !!scene, card: !!cardOn, busy: busy, on: Object.keys(ON).filter(on), due: Object.keys(DAYS).filter(due), today: sceneToday(), n: mem().n, err: API.err && String(API.err.stack || API.err) }; },
    kit: { T: T, r: r, S: S, mem: mem, save: save, day: day, mark: mark, coin: coin, live: live, month: month, dayTime: dayTime, dist: dist, near: near, now: now, sfx: sfx, note: note, pic: pic, L: L, say: say, el: el, stage: stage, tell: tell, pop: pop, spot: spot, actor: actor, home: home, head: head, herHead: herHead, faceHer: faceHer, follow: follow, open: open, panel: panel, may: may, shade: shade, glint: glint, prints: prints, draw: draw, sad: sad, scarfOn: scarfOn, quiet: function () { return !scene && !bubs.length && !busy; }, STILL: STILL }
  };
})();

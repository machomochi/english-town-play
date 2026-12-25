/* EnglishTown: what happens by itself in Stillwater in August (plans/08-august/pop-ups.md is the design).
   Presents, not lessons: no heart is lost, none is on Today's list, she can walk past all of them. The first time she finds one
   she gets one coin; after that it is only for fun. Once a day each. Only the bell child starts by itself.
   Six little scenes:
     bell     every night after the call a child runs home with the school bell and the shutters close behind; day 30: they open
     light    days 25 to 30, from the end of the pier: Daniel's lamp far out in the mist, a little nearer every evening
     paul     days 2 to 30: he rows away on the left and comes back on the right
     dial     days 1 to 30: the sundial, always seven, and the grey cat on its shadow
     cuckoo   days 3 to 30: the clock by Mr Song's window, always wrong (once it is right)
     painter  days 2 to 30: the same evening again, number 3,973 to 4,000; on day 30 the first sunrise, in the colour she told him
   Small ones: the second bowl, the washing, the lamplighter. Five quiet places and the wedding table (SEC): the signpost, the map
   shop, the pavilion, the old stone light (she can light it from day 27), the wall of mist. And the life of the town: look.md, section 3. No wind on days 1 to
   29, so smoke and steam go straight up and no bird flies; only people, a fish, a dragonfly. The first night (after the call of
   day 29) has fireflies, and its lamps come on one by one. On day 30 the wind is back: willows, washing, swallows, ducks.
   Light: Places.stillwaterLight() ('gold', 'night', 'morning'). On day 29 the gold is held here until the call is over (SW.light).
   Every word is a row of curriculum/lines/08-popups.csv (pop-m8-<key>, built by curriculum/build-lines.js): L('dial-1') gives
   {v: voice, t: text, me: her own words}. No Chinese here.
   How: World.draw is wrapped (like life/sunny-island.js): people who walk go into the frame's list, things are drawn with
   View.queue. People of the map who move are wrapped in M (mover). Only what is near the camera is drawn.
   Pictures: assets/world/sw-life-*.png (tools/draft/stillwater/life.py), the map's own props and the people's sheets.
   Save: S.pop8 = {n, day, coin, got, morning, pic}, added when missing.
   Under ?test=1 nothing moves or starts by itself (StillPops.auto = true turns it on).
   window.StillPops: {auto, hold, start(id), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var SW = window.SW, pl = window.Places && Places.get && Places.get('stillwater'), Pix = window.Pix;
  if (!SW || !SW.live || !SW.fronts || !pl || !Pix || !window.World || !World.draw || !window.View || !window.Actors) { return; }
  var T = 16, r = Pix.r, API, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers (the same names as in life/sunny-island.js) ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop8)) { s.pop8 = {}; } ['n', 'day', 'coin', 'got'].forEach(function (k) { if (!obj(s.pop8[k])) { s.pop8[k] = {}; } }); return s.pop8; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function times(id) { return mem().n[id] | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  function live() { return SW.live() && window.Town && Town.place === 'stillwater'; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function evening(s) { return (s || S()).phase === 'nap'; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(ET.P.x - x) < (w || 250) && Math.abs(ET.P.y - y) < (h || 180); }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function pic(n) { return View.img('assets/world/sw-life-' + n + '.png'); }
  function prop(n) { return View.img('assets/world/sw-map-prop-' + n + '.png'); }
  function h3(a, b) { return Pix.hash(a, b, 71); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m8-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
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
  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.p8-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p8-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center;text-wrap:balance}' +
    '.p8-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.p8-bub.me{background:#fff}.p8-bub.side{transform:translate(0,-100%)}.p8-bub.side:after{left:-8px;bottom:34%;margin:0;border:6px solid transparent;border-right-color:#2b161b;border-left:0}' +
    '.p8-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p8-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:3px solid #2b161b;outline:2px solid #c99130;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p8-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}' +
    '.p8-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p8-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,22px)}.p8-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25;text-wrap:balance}.p8-tx.me{color:#2c4768}' +
    '.p8-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.p8-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;min-width:44px;cursor:pointer;text-align:left}.p8-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.p8-b.q{background:#23584b;color:#fff8e4}.p8-b.no{opacity:.4;text-decoration:line-through}' +
    '.p8-note{flex:none;position:relative;box-sizing:border-box;width:clamp(200px,38cqw,440px);min-height:clamp(150px,50cqh,330px);display:flex;flex-direction:column;justify-content:center;gap:.7em;padding:1.1em 1.1em 1em;font-weight:700;font-size:clamp(17px,5.4cqh,32px);line-height:1.35;color:#2c4768;border:2px solid #2b161b;background:#fbf4e2;' +
    'background-image:radial-gradient(ellipse at 12% 90%,rgba(124,191,231,.42) 0 14%,transparent 15%),radial-gradient(ellipse at 88% 8%,rgba(193,161,134,.45) 0 11%,transparent 12%),repeating-linear-gradient(#0000 0 1.27em,rgba(74,101,123,.28) 1.27em 1.35em)}' +
    '.p8-note small{font-size:.68em;color:#8d5261;line-height:1.3}.p8-gap{display:inline-block;min-width:3.4em;border-bottom:3px solid #2c4768;background:rgba(124,191,231,.35);text-align:center;color:#b52e2b;line-height:1.15}' +
    '.p8-slip{background-image:repeating-linear-gradient(#0000 0 1.27em,rgba(210,79,73,.25) 1.27em 1.35em);border-top:10px solid #f36c68}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [], scene = null, cardOn = null, cardEnd = null, lastSelf = -99, T0 = 0, tKey = '', acts = [], POPS = [], MINE = {};
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p8-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, secs) {
    var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'p8-bub' + (l.me ? ' me' : ''), l.t, y), b = { e: e, at: at, end: now() + (secs || Math.max(2.4, l.t.split(' ').length * .42 + 1.1)) }; bubs.push(b); seat(b); say(k); return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -30 || x > W + 30 || t < -60 || t > y.clientHeight + 90) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    if (b.side) { b.e.style.left = Math.round(Math.max(6, Math.min(W - w - 6, x))) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(x + w / 2, w), t)) + 'px'; return; }
    left = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(left, w), Math.min(y.clientHeight - 14, t))) + 'px';
    b.e.style.setProperty('--tip', Math.round(Math.max(12, Math.min(w - 12, x - left + w / 2))) + 'px');
  }
  // the hearts, coins and buttons along the top edge: a bubble stays under them
  function roof(x, w) { var st = stage().getBoundingClientRect(), low = 0; document.querySelectorAll('#stage > .hud, #stage .tools, #stage .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.width && b.top < st.top + 60 && b.right - st.left > x - w / 2 && b.left - st.left < x + w / 2) { low = Math.max(low, b.bottom - st.top); } }); return low; }
  // a little scene in bubbles, one after another: [key, at, seconds?], a number (a pause) or a function; it stops when a card or a lesson opens
  function tell(list, end) { clearBubs(); scene = { l: list.slice(), end: end }; }
  function bubbles() {
    var t = now(); if (panel()) { if (bubs.length || scene) { clearBubs(); } return; }
    bubs.slice().forEach(function (b) { if (t > b.end) { drop(b); } else { seat(b); } });
    if (scene && !bubs.length && t > (scene.hold || 0)) { var n = scene.l.shift(), f; if (!n) { f = scene.end; scene = null; if (f) { f(); } } else if (typeof n === 'number') { scene.hold = t + n; } else if (typeof n === 'function') { n(); } else { bubble(n[0], n[1], n[2]); } }
  }
  function clearBubs() { var f = scene && scene.end; bubs.slice().forEach(drop); scene = null; if (f) { f(true); } }   // a scene that is cut short still tells its owner: end(true)

  /* card({name, text: key(s), pic: fn(c, t), w, h, vw, vh, el: fn(card) instead of a picture, buttons: [{k: key | t: text, v,
     stay: fn(button), q: the closing one}], body(ui)}) -> the value of the button she taps. Fits a 568 by 320 phone. */
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, tx, nm, row, all = [], done = false, raf = 0, t0 = performance.now(); if (!st) { res(null); return; }
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p8-shade', null, st); ca = el('div', 'p8-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1; cv.width = o.w; cv.height = o.h;
        var k = Math.max(dpr, Math.floor(Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6) * dpr)); cv.style.width = o.w * k / dpr + 'px';
        (function paint() { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('August card', e); } } raf = requestAnimationFrame(paint); })();
      }
      side = el('div', 'p8-side', null, ca); nm = el('div', 'p8-nm', '', side); tx = el('div', '', null, side); row = el('div', 'p8-bs', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'p8-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      function buttons(list) {
        row.textContent = ''; all = []; list.forEach(function (b) {
          var e = el('button', 'p8-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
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

  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy || ET.G.mini)) || !!cardOn; }
  function herHead() { return [ET.P.x, ET.P.y - (S().carry ? 38 : 32)]; }
  function over(x, y) { return function () { return [x, y]; }; }
  function pop(o) { POPS.push(o); }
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
    var p = { id: 'pop8-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  function stand(im, x, y, dy, q) { if (!im) { return; } View.queue(y + (q || 0), function (c) { View.at(c, x, y); c.drawImage(im, -(im.naturalWidth >> 1), -im.naturalHeight - (dy || 0)); View.world(c); }); }
  // frame f of a strip, its bottom middle at (x, y); flip turns it round
  function frame(im, f, w, h, x, y, flip, q, lift) { if (!im) { return; } View.queue(q == null ? y : q, function (c) { View.at(c, x, y); c.save(); if (flip) { c.scale(-1, 1); } c.drawImage(im, f * w, 0, w, h, -(w >> 1), -h - (lift || 0), w, h); c.restore(); View.world(c); }); }
  function shade(x, y, rx) { View.queue(y - 1, function (c) { View.at(c, x, y); View.oval(c, 0, -1, rx, Math.max(2, rx >> 2), .25); View.world(c); }); }
  // one small star of light now and then, so a small thing on the ground can be found
  function glint(x, y, t) { var k = (t * .8 + x * .13) % 1.9; if (k > .5 || STILL) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); var n = k < .12 || k > .38 ? 1 : k < .2 || k > .3 ? 3 : 4; r(c, -n, 0, n * 2 + 1, 1, '#fffbe8'); r(c, 0, -n, 1, n * 2 + 1, '#fffbe8'); View.world(c); }); }  // small things from one sheet: x, y, w, h (the same table is in tools/draft/stillwater/life.py)
  var KIT = { bell: [0, 0, 14, 16], fly: [0, 16, 18, 12], swallow: [0, 90, 34, 24], bowl: [0, 42, 22, 16], pipe: [44, 42, 16, 24], lantern: [60, 0, 14, 20], 'case': [0, 66, 22, 18], leaf: [66, 28, 10, 8], picture: [80, 0, 34, 28] };
  function bit(c, n, i, x, y, flip) { var im = pic('kit'), k = KIT[n]; if (!im) { return; } View.at(c, x, y); c.save(); if (flip) { c.scale(-1, 1); } c.drawImage(im, k[0] + i * k[2], k[1], k[2], k[3], -(k[2] >> 1), -k[3], k[2], k[3]); c.restore(); View.world(c); }
  function put(n, i, x, y, flip, q) { View.queue(q == null ? y : q, function (c) { bit(c, n, i, x, y, flip); }); }

  /* ---------- the days ---------- */
  function light() { return Places.stillwaterLight(); }
  function go() { return API.auto || !window.TEST; }                 // things that move by themselves stand still in the checks
  function called(s) { return evening(s) && !!(window.PickUp && PickUp.done && PickUp.done(s)); }
  function fun(d) { return (d >= 2 && d <= 15) || (d >= 19 && d <= 23); }   // the light days: on 16, 17, 18 and 24 nobody jokes
  function knows(d) { return d >= 25 && d <= 28; }                    // the town knows why it is always seven
  function sad(d) { return d >= 16 && d <= 18; }
  function found(id) { return function (cut) { if (!cut) { coin(id); } }; }

  /* ---------- people of the map who move, or are somewhere else for a moment ---------- */
  var M = {};
  function mover(id) {
    var i = pl.people.map(function (q) { return q.id; }).indexOf(id); if (i < 0) { return; }
    var o = pl.people[i], m = M[id] = { x: null, y: null, dir: '', own: '', hide: false, moving: false, step: 0, o: o }, w = Object.create(o);
    ['x', 'y'].forEach(function (k) { Object.defineProperty(w, k, { enumerable: true, configurable: true, get: function () { return m.hide ? -99 : m[k] == null ? o[k] : m[k]; } }); });
    Object.defineProperty(w, 'dir', { enumerable: true, configurable: true, get: function () { return m.dir || m.own || o.dir; }, set: function (v) { m.own = v; } });
    Object.defineProperty(w, 'when', { enumerable: true, configurable: true, writable: true, value: function () { return !m.hide && (!o.when || o.when()); } }); pl.people[i] = w;
  }
  ['kidboy', 'kidgirl', 'paul', 'lamplighter'].forEach(mover);
  function rest(m) { m.x = m.y = null; m.dir = ''; m.moving = false; m.i = 0; m.path = null; }
  function man(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  function head(q, up) { return function () { var p = typeof q === 'string' ? man(q) : q; return !p || p.x < -50 ? null : [p.x * T + 8, p.y * T + 14 - (up || 33)]; }; }
  if (pl.alive) { pl.alive.cats = [[20, 25, 'sleep']]; }              // the orange cat sleeps at her door: the sundial has a cat of its own

  /* ---------- sounds ---------- */
  function ding(v) { [[1318, .8, 1], [2643, .35, .6], [3560, .2, .4]].forEach(function (q) { note(q[0], 0, v * q[1], q[2]); }); }
  function bong(v) { [[196, 1, 3.4], [392, .4, 2.2], [466, .25, 1.6], [588, .15, 1.2]].forEach(function (q) { note(q[0], 0, v * q[1], q[2]); }); }
  function tock(v) { note(190, 0, v, .07, 'triangle'); note(120, .03, v, .08, 'triangle'); }
  function cuck() { note(659, 0, .09, .22); note(523, .3, .09, .34); }
  function far(x, y, v) { return v * Math.max(0, 1 - dist(x * T, y * T) / 260); }

  /* ====================================================== day 29: the gold is held until the call is over, then the lamps */
  var held = false, dusk0 = 0, LAMPS = 14;
  function nightfall(s, t) {
    if (/[?&]light=/.test(String(location.search || ''))) { return; }
    if (s.day === 29 && evening(s) && !called(s)) { if (SW.light == null) { SW.light = 'gold'; held = true; } return; }
    if (held) { held = false; SW.light = null; if (called(s) && !STILL && go()) { dusk0 = t; SW.lampsLit = 0; bong(.1); } }
    if (dusk0) { var k = Math.min(1, Math.floor((t - dusk0 - 2.4) / .85) / LAMPS); if (s.day !== 29 || t - dusk0 > 40) { k = 1; } k = Math.max(0, k); if (k !== SW.lampsLit) { SW.lampsLit = k; tock(.03); } if (k >= 1) { dusk0 = 0; } }
    look(!!dusk0 && t - dusk0 < 7);
  }
  // everybody turns round and looks at the tower
  var looking = false;
  function look(on) { if (on === looking) { return; } looking = on; pl.people.forEach(function (q) { if (on) { q._d = q.dir; q.dir = 'up'; } else if (q._d) { q.dir = q._d; q._d = ''; } }); }

  /* ====================================================== 1 the bell child, and the shutters */
  var WAY = [[43, 12.8], [39.3, 17], [39.2, 23], [36.6, 25.2], [27, 25.6], [20.5, 26.2], [12.2, 26.6], [11.6, 29.5], [11.6, 34]], kid = null, shut = {}, opened = 0;
  function sheetOf(k) { return k === 'kidboy' ? 'sw-boy' : 'sw-girl'; }
  function bellLine(d) {
    if (d === 1) { return ['kidboy', 'bell-1']; } if (d === 16 || d === 17) { return ['kidgirl', 'bell-sad']; } if (d === 18) { return ['kidgirl', 'bell-18']; } if (d === 24) { return ['kidgirl', 'bell-24']; }
    if (d === 25 || d === 27) { return ['kidgirl', 'bell-25']; } if (d === 26 || d === 28) { return ['kidboy', 'bell-26']; } if (d >= 29) { return ['kidboy', 'bell-' + d]; }
    var i = d % 4; return [i % 2 ? 'kidboy' : 'kidgirl', 'bell-' + 'abcd'.charAt(i)];
  }
  function kidGo(s) {
    var d = s.day, q = bellLine(d), up = ET.P.y < 18 * T; kid = { day: d, id: q[0], who: sheetOf(q[0]), key: q[1], x: 43, y: 12.8, dir: 'down', moving: false, step: 0, st: 'run', path: WAY.slice(1).map(function (p) { return p.slice(); }) };
    if (up && d < 29) { kid.st = 'pole'; } if (d === 24) { kid.st = 'stand'; kid.x = 27.5; kid.y = 25.4; kid.path = [[22, 26.2], [12.2, 26.6], [11.6, 29.5], [11.6, 34]]; }
    if (d === 29) { kid.st = 'stand'; kid.x = 37.4; kid.y = 24.6; kid.dir = 'up'; kid.path = null; }
    if (d === 30) { kid.st = 'stand'; kid.x = 24.6; kid.y = 25.6; kid.path = [[30, 25.6], [40.5, 24], [40.5, 17], [43, 12.8]]; }
    M[kid.id].hide = true;
  }
  function kidEnd() { if (kid) { M[kid.id].hide = false; kid = null; } }
  function kidSays() {
    var k = kid, l = [[k.key, head(k, 30)]]; k.said = true; k.st = 'talk'; if (S().day !== 29) { faceHer(k); } mark('bell');
    if (k.key === 'bell-25') { l.push(['bell-25-me', herHead]); } if (k.key === 'bell-d') { l.push(function () { ding(.07); }, .5, function () { ding(.07); }, .6); } if (k.key === 'bell-29') { l.push(function () { bong(.12); }, 1.2); }
    tell(l, function (cut) { if (kid === k) { k.st = k.path ? 'run' : 'stay'; } found('bell')(cut); });
  }
  function kidTap() {
    var k = kid, d = S().day; if (!k) { return; } if (!k.said) { kidSays(); return; }
    if (d >= 29 || sad(d) || d === 24 || k.rung) { return; }
    if (!k.asked) { k.asked = now(); k.st = 'ask'; faceHer(k); tell([['bell-ask-' + (k.id === 'kidboy' ? 'boy' : 'girl'), head(k, 30)]]); return; }
    k.rung = true; k.st = 'talk'; tell([['bell-yes', herHead], function () { ding(.12); k.ring = now(); }, 1.1], function () { if (kid === k) { k.st = 'run'; } });
  }
  function kidOn(s) { return s.day === 30 ? dayTime(s) && !visitOf(s) : called(s) && s.day < 30; }
  function visitOf(s) { return s.visit | 0; }
  pop({
    tick: function (dt, s, t) {
      if (!kidOn(s) || (kid && kid.day !== s.day)) { kidEnd(); return; } if (panel()) { return; }
      if (!kid) { if (!today('bell') && go() && t - T0 > 1.2) { kidGo(s); } return; }
      var k = kid, sp = sad(s.day) ? 38 : 92, d = dist(k.x * T + 8, k.y * T + 14);
      if (k.st === 'pole') { k.dir = 'down'; if (t > (k.next || 0)) { k.next = t + 1.1; k.ring = t; ding(far(k.x, k.y, .06)); } if (d < 130) { kidSays(); } return; }
      if (k.st === 'stand') { if (d < (s.day === 29 ? 74 : 92)) { kidSays(); } return; }
      if (k.st === 'ask') { faceHer(k); if (t - k.asked > 10) { k.st = 'run'; } return; }
      if (k.st !== 'run') { k.moving = false; return; }
      if (!k.said && d < 54) { kidSays(); return; }
      if (t > (k.next || 0)) { k.next = t + (sad(s.day) ? 1.1 : .46); ding(far(k.x, k.y, sad(s.day) ? .02 : .045)); }
      if (follow(k, k.path, sp, dt)) { if (!today('bell')) { mark('bell'); } kidEnd(); }
    },
    people: function () { return kid ? [{ who: kid.who, x: kid.x * T + 8, y: kid.y * T + 14, dir: kid.dir, moving: kid.moving, step: kid.step, seed: 71 }] : []; },
    draw: function (t, s) {
      if (kid) { var k = kid, X = k.x * T + 8 + (k.dir === 'left' ? -7 : 7), Y = k.y * T + 14, sw = (k.moving || t - (k.ring || -9) < .8) && !STILL; put('bell', sw ? Math.floor(t * 8) % 2 : 0, X, Y - 7, false, Y + (k.dir === 'up' ? -.2 : .3)); }
      shutters(t, s);
    }
  });
  // the houses with a window: closed one after another behind the child; her own room and the station keep their light
  var HOUSES = null;
  function houses() { return HOUSES || (HOUSES = pl.B.filter(function (b) { var f = SW.fronts[b.pic]; return f && f.glass && ['tower', 'station', 'home', 'dock'].indexOf(b.pic) < 0; }).map(function (b) { var f = SW.fronts[b.pic]; return { id: b.id, x: b.dx, y: b.y + b.h, L: (b.dx + .5) * 32 - f.door, Y: (b.y + b.h) * 32 - f.h, foot: (b.y + b.h) * T, glass: f.glass }; })); }
  function shutters(t, s) {
    var night = called(s) && s.day < 29 || s.phase === 'asleep' && s.day < 29, dawn = s.day === 30 && dayTime(s) && !visitOf(s), over_ = !kid && today('bell'); if (!night && !dawn) { shut = {}; opened = 0; return; }
    if (dawn && kid && kid.said && !opened) { opened = t; }
    houses().forEach(function (h, i) {
      var k; if (dawn) { k = today('bell') && !opened ? 0 : !opened ? 1 : 1 - Math.max(0, Math.min(1, (t - opened - .4 - Math.abs(h.x - 24) * .16) * 3)); if (k > 0 && k < 1 && !h.o) { h.o = 1; tock(far(h.x, h.y, .05)); } }
      else {
        if (shut[h.id] == null && kid && kid.st === 'run' && Math.abs(kid.x - h.x) < 2.4 && Math.abs(kid.y - h.y) < 11) { shut[h.id] = t; tock(far(h.x, h.y, .06)); }
        if (shut[h.id] == null && over_) { shut[h.id] = t - T0 < 3 ? t - 9 : t + .2 * i; }
        k = shut[h.id] == null ? 0 : STILL ? 1 : Math.max(0, Math.min(1, (t - shut[h.id]) * 3));
      }
      k = Math.ceil(k * 4) / 4; if (!k || !near(h.L / 2 + 40, h.foot - 30, 330, 230)) { return; }
      View.queue(h.foot + .03, function (c) { View.at(c, h.L / 2, h.Y / 2); h.glass.forEach(function (g) { leaf(c, g[0] - 1, g[1] - 1, g[2] + 2, g[3] + 2, k); }); View.world(c); });
    });
  }
  function leaf(c, x, y, w, h, k) {
    var n = Math.round(w / 2 * k); if (n < 2) { return; }
    [[x, 0], [x + w - n, 1]].forEach(function (q) { r(c, q[0], y, n, h, '#23291f'); r(c, q[0] + 1, y + 1, n - 2, h - 2, '#5c6a4c'); for (var j = 3; j < h - 3; j += 4) { r(c, q[0] + 2, y + j, n - 4, 1, '#8a9668'); r(c, q[0] + 2, y + j + 2, n - 4, 1, '#37453a'); } if (n > 7) { r(c, q[1] ? q[0] + 2 : q[0] + n - 4, y + (h >> 1) - 1, 2, 3, '#c99130'); } });
  }
  spot('bell', 'The bell', 1, 1, function (s) { return kid && kidOn(s) && kid.st !== 'stand' && kid.st !== 'stay' ? [kid.x, kid.y - .3] : null; }, kidTap);

  /* ====================================================== 2 Daniel's far light: a little nearer every evening */
  var FAR = { 25: [49.6, 38.9], 26: [49.3, 39.3], 27: [48.9, 39.7], 28: [48.4, 40.1], 29: [47.6, 40.5] }, blink = null, LAMP30 = [759, 604];
  function lampOut(s) { return s.day >= 25 && s.day <= 29; }
  function dockDone(s) { var D = window.DATA, l = D && D.DAYS && D.DAYS[29] || [], i = l.indexOf('dock'); return s.day === 30 && (i < 0 || visitOf(s) > i || !dayTime(s)); }
  function lightKey(s) { return s.day === 25 && !called(s) ? 'light-who' : s.day === 29 && light() !== 'night' ? '' : 'light-' + s.day; }
  function lightId(s) { return lightKey(s) === 'light-who' ? 'lightwho' : 'light'; }
  function shining(t) { if (!blink) { return 1; } var p = (t - blink.t) / .36; if (p > blink.n * 2) { blink = null; return 1; } return Math.floor(p) % 2 ? 1 : 0; }
  spot('light', 'The small light', 3, 2, function (s) { return (lampOut(s) && lightKey(s) || dockDone(s)) && !today(lightId(s)) ? [39, 39] : null; }, function () {
    var s = S(), k = lightKey(s), id = lightId(s), him = [LAMP30[0], LAMP30[1] - 22]; mark(id);
    if (s.day === 30) { tell([['light-30', herHead], ['light-30-him', over(him[0], him[1])]], found('light')); return; }
    if (k === 'light-who') { tell([[k, herHead]], found('light')); return; }
    blink = { t: now() + .5, n: s.day === 27 ? 5 : 3 }; for (var i = 0; i < blink.n; i++) { note(988, .5 + i * .72, .035, .4); } tell([blink.n * .72 + .7, [k, herHead]], found('light'));
  });
  pop({
    draw: function (t, s) {
      if (!lampOut(s)) { if (dockDone(s) && near(LAMP30[0], LAMP30[1])) { put('lantern', 0, LAMP30[0], LAMP30[1], false, 39 * T + 1); } return; }
      var p = FAR[s.day], im = pic('mist'); if (!im || !near(p[0] * T, p[1] * T, 330, 220)) { return; }
      View.queue(99991, function (c) { var x = p[0] * T, y = p[1] * T; View.at(c, x, y); c.drawImage(im, -88, -24); if (s.day > 27) { r(c, -13, 6, 26, 2, 'rgba(110,96,84,.5)'); r(c, -10, 8, 20, 2, 'rgba(110,96,84,.4)'); } c.globalAlpha = s.day > 27 ? .55 : .8; c.drawImage(im, 0, 24, 176, 24, -70, 6, 140, 24); c.globalAlpha = 1; View.world(c); });
    },
    over: function (c, t, s) {
      var d30 = dockDone(s); if (!lampOut(s) && !d30) { return; } var p = d30 ? [LAMP30[0] / T, (LAMP30[1] - 6) / T] : FAR[s.day], x = p[0] * T, y = p[1] * T, n = d30 ? 2 : s.day - 24, on = shining(t); if (!near(x, y, 330, 220)) { return; }
      View.at(c, x, y); if (on) {
        var dark = light() === 'night', g = 8 + n * (dark ? 2 : 3) + (STILL ? 0 : Math.round(Math.sin(t * 2.2))); View.glow(c, 0, 0, g * 1.6, '255,180,84', dark ? .2 : .3); View.glow(c, 0, 0, g * .8, '255,216,130', dark ? .3 : .5); var w = 1 + (n >> 1); for (var i = -w; i <= w; i++) { var z = w - Math.abs(i); r(c, -z, i * 2 - 1, z * 2 + 1, 2, z > w - 2 ? '#fffbe8' : '#fae488'); }
        if (!d30) { for (var j = 0; j < 4 + n; j++) { var q = 2 + n - (j >> 1); if (q > 0) { r(c, -q + (j % 2 ? 1 : -1), 9 + n + j * 4, q * 2, 2, 'rgba(255,214,130,' + (.7 - j * .07).toFixed(2) + ')'); } } }
      } View.world(c);
    }
  });

  /* ====================================================== 3 Paul comes back */
  var HOME = [38, 42.5], ROW = { st: '', x: HOME[0], y: HOME[1], f: 1 }, OUTW = [[28.5, 42.5], [24.6, 46]], INW = [[48.5, 42.6], HOME], TOHIM = [[45.6, 42.3]];
  function paulDay(s) { return (fun(s.day) || knows(s.day) || (s.day === 30 && dayTime(s))) && light() !== 'night'; }
  function paulNo(s) { var d = s.day; if (knows(d)) { return 6; } if (d === 30) { return 7; } var i = (d - 2) % 5 + 1; return i === 5 && d < 8 ? 2 : i; }
  function paulHead() { return [ROW.x * T + (ROW.left ? 3 : -3), ROW.y * T - 42]; }
  spot('paul', 'Paul', 3, 2, function (s) { return paulDay(s) && !today('paul') && ROW.st === 'wait' ? [36, 39] : null; }, paulGo);
  function paulGo() { var s = S(); ROW.st = 'bye'; ROW.no = paulNo(s); ROW.t = now(); bubble('paul-' + ROW.no + '-go', paulHead, 3); }
  pop({
    tick: function (dt, s, t) {
      var on = paulDay(s); M.paul.hide = on && !!ROW.st && ROW.st !== 'done'; if (!on) { ROW.st = ''; return; }
      if (!ROW.st) { ROW.st = today('paul') ? 'done' : 'wait'; ROW.x = HOME[0]; ROW.y = HOME[1]; ROW.left = true; return; } if (panel()) { return; }
      var q = { x: ROW.x, y: ROW.y, step: 0 }, back = ROW.no >= 6;
      if (ROW.st === 'bye' && t - ROW.t > 2.6) { ROW.st = 'out'; ROW.path = (ROW.no === 6 ? TOHIM : OUTW).map(function (p) { return p.slice(); }); }
      if (ROW.st === 'mist' && t - ROW.t > (STILL ? 1 : 2.6)) { ROW.st = 'in'; if (ROW.no === 6) { ROW.path = [HOME.slice()]; } else if (back) { ROW.x = 24.6; ROW.y = 46; ROW.path = [[28.5, 42.5], HOME.slice()]; } else { ROW.x = 52; ROW.y = 46; ROW.path = INW.map(function (p) { return p.slice(); }); } return; }
      if (ROW.st === 'out' || ROW.st === 'in') {
        var end = follow(q, ROW.path, ROW.no === 6 ? 62 : 92, dt); if (Math.abs(q.x - ROW.x) > .001) { ROW.left = q.x < ROW.x; } ROW.x = q.x; ROW.y = q.y; ROW.f = (ROW.f + dt * 6) % 4; if (Math.floor(ROW.f) === 0 && !ROW.sp) { ROW.sp = 1; note(240, 0, far(ROW.x, ROW.y, .02), .12, 'triangle'); } if (ROW.f > 1) { ROW.sp = 0; }
        if (end && ROW.st === 'out') { ROW.st = 'mist'; ROW.t = t; } else if (end && (scene || bubs.length)) { ROW.path = [HOME.slice()]; ROW.f = 1; } else if (end) { ROW.st = 'back'; ROW.t = t; ROW.f = 1; mark('paul'); tell([['paul-' + ROW.no + '-back', paulHead], .4], function (cut) { ROW.st = 'done'; found('paul')(cut); }); }
      }
    },
    draw: function (t, s) {
      var x = ROW.x * T, y = ROW.y * T; if (!near(x, y, 340, 240) || !paulDay(s) || !ROW.st || ROW.st === 'done' || (ROW.st === 'mist' && ROW.no !== 6)) { return; }
      var mv = ROW.st === 'out' || ROW.st === 'in', f = mv && !STILL ? Math.floor(ROW.f) : 1, bob = !mv && !STILL && t % 3 < .5 ? .5 : 0;
      frame(pic('boat'), f, 112, 100, x, y + 16 + bob, ROW.left, y); if (knows(s.day)) { put('lantern', 0, x + (ROW.left ? -19 : 19), y - 8, false, y + .1); }
      if (ROW.no === 7 && ROW.st === 'in') { stand(prop('ducks'), x - (ROW.left ? -44 : 44), y + 6, 0); }
    }
  });

  /* ====================================================== 4 the sundial and the cat */
  var CAT = { eye: -9, hit: -9 };
  spot('dial', 'Sundial', 3, 1, function (s) { return s.day !== 24 && !today('dial') ? [39, 15] : null; }, function () {
    var s = S(), d = s.day, k = sad(d) ? 'dial-sad' : knows(d) ? 'dial-up' : d === 29 ? (light() === 'night' ? 'dial-29' : 'dial-4') : d === 30 ? 'dial-30' : 'dial-' + ((d - 1) % 4 + 1); mark('dial'); CAT.eye = now() + 1.2; if (d === 30) { CAT.hit = now(); } if (d > 24) { sfx('meow'); } tell([[k, herHead]], found('dial'));
  });
  pop({
    draw: function (t, s) {
      if (!near(648 / 1, 240, 250, 180)) { return; } var im = pic('cat'), l = light(), d = s.day, awake = knows(d) || l !== 'gold', f, x = l === 'morning' ? 609 : 678, y = l === 'morning' ? 248 : 243;
      if (l === 'morning') {                                          // the shadow has a new side and creeps along; the paw comes down and it is somewhere else
        var a = STILL ? 0 : (t % 3.4), n = STILL ? 3 : Math.floor(t / 3.4) % 5, tip = 617 + n * 3 + (a > .5 ? 0 : -3); f = a < .5 ? 4 : 3;
        View.queue(230, function (c) { for (var i = 0; i < 14; i++) { View.at(c, 640 - i * (640 - tip) / 14, 243 + i * .35); r(c, 0, 0, 4, 3, 'rgba(52,34,66,.42)'); } View.world(c); }); shade(x + n * 3 - 2, y, 9); frame(im, f, 44, 34, x + n * 3, y, false, y); return;
      }
      if (awake) { f = 3; } else { var e = t - CAT.eye; f = e > 0 && e < 3.2 ? 2 : !STILL && t % 9 > 7.8 ? 1 : 0; } shade(x, y, awake ? 9 : 13); frame(im, f, 44, 34, x, y, awake && l === 'gold', y);
    }
  });

  /* ====================================================== 5 the cuckoo that is always wrong */
  var BIRD = { t: -9 }, TIMES = [[2, 30], [9, 15], [11, 45], [0, 30], [3, 50], [8, 0], [4, 30]], CX = 521, CY = 176;
  function cuckooDay(s) { var d = s.day; return d >= 3 && fun(d) || knows(d) || d === 29 && light() === 'night' || d === 30; }
  function cuckooNo(s) { var d = s.day; return knows(d) || d === 29 ? 6 : d === 30 ? 7 : (d - 3) % 5 + 1; }
  spot('cuckoo', 'The cuckoo clock', 1, 2, function (s) { return cuckooDay(s) && !today('cuckoo') ? [32, 11] : null; }, function () {
    var s = S(), n = cuckooNo(s); mark('cuckoo'); cuck(); BIRD = { t: now(), fall: s.day === 29 };
    tell([.75, function () { var b = bubble('cuckoo-' + n, over(CX + 34, 186)); if (b) { b.side = 1; b.e.className += ' side'; face(b, n); } }, .2, [s.day === 29 ? 'cuckoo-29-me' : 'cuckoo-' + n + '-me', herHead]], found('cuckoo'));
  });
  // the time he calls, on a clock beside his words, so she hears it and sees it together
  function face(b, n) {
    var TM = window.MiniGames && MiniGames.time, cv = document.createElement('canvas'), q = TIMES[n - 1]; if (!TM || !TM.face) { return; } cv.width = cv.height = 46; b.e.style.cssText = 'display:flex;align-items:center;gap:.5em;text-align:left'; cv.style.cssText = 'width:clamp(46px,17cqh,92px);height:auto;flex:none;image-rendering:pixelated'; b.e.insertBefore(cv, b.e.firstChild);
    var c = cv.getContext('2d'); try { TM.face(c, 23, 23, 21, q[0], q[1], { nums: 'four' }); } catch (e) { cv.remove(); } if (n === 4) { r(c, 19, 9, 8, 11, '#f7e9ce'); View.pixText(c, '?', 23, 14, 2, '#b5483f'); } seat(b);
  }
  pop({
    draw: function (t, s) {
      if (!near(CX, CY, 250, 180)) { return; } var a = t - BIRD.t, f = 0; if (a < 4.6) { f = a < .25 ? 1 : a < 4 ? (Math.floor(a * 4) % 2 ? 4 : 3) : BIRD.fall ? 5 : 0; } else if (BIRD.fall && a < 9) { f = 5; } else if (cuckooDay(s) && !today('cuckoo') && !STILL && t % 4 < .7) { f = 1 + Math.floor(t * 9) % 2; }
      frame(pic('cuckoo'), f, 44, 60, CX, CY - 2, false, CY + .05);
    }
  });

  /* ====================================================== 6 the painter's sunsets */
  function easelDay(s) { var d = s.day; return fun(d) || knows(d) || d >= 29 && light() !== 'night'; }
  function colour() { var m = mem().morning; return m === 1 || m === 2 ? m : 0; }
  var painterHead = head('painter');
  spot('painter', 'The painting', 2, 1, function (s) { return easelDay(s) && !today('painter') ? [30, 28] : null; }, painterGo);
  function painterGo() {
    var s = S(), d = s.day, m = mem(), i = (d - 2) % 4 + 1, l = [['sun-' + d, painterHead]]; if (today('painter')) { return; } mark('painter');
    if (d === 30) { tell([['art-30', painterHead], ['art-30-me', herHead], ['art-30-b', painterHead]], function (cut) { if (cut) { delete m.day.painter; return; } if (S().coins > 0 && !m.pic) { S().coins--; m.pic = 1; if (window.Alive && Alive.pop) { Alive.pop('-1', ET.P.x, ET.P.y - 30); } } coin('painter'); save(); }); return; }
    if (knows(d) && m.morning == null) {
      return card({ name: 'The painter', text: 'art-ask', w: 39, h: 29, vw: 40, vh: 66, pic: function (c) { var im = pic('canvas'); if (im) { c.drawImage(im, 0, 0, 39, 29, 0, 0, 39, 29); } }, buttons: [{ k: 'art-pink', v: 0 }, { k: 'art-blue', v: 1 }, { k: 'art-grey', v: 2 }] })
        .then(function (v) { if (v === null) { return; } mem().morning = v === 1 || v === 2 ? v : 0; save(); tell([['art-thanks', painterHead]], found('painter')); });
    }
    if (fun(d)) { if (i === 1) { l.push(['art-1', painterHead], ['art-1-me', herHead]); } if (i === 2) { l.push(['art-2', painterHead], ['art-2-me', herHead]); } if (i === 3) { l.push(['art-3-me', herHead], ['art-3', painterHead]); } if (i === 4) { l.push(['art-4', painterHead]); } }
    tell(l, found('painter'));
  }
  MINE.painter = function () { var s = S(); if (!easelDay(s) || today('painter')) { return false; } return Promise.resolve(painterGo()).then(function () { return true; }); };
  MINE.iris = function () { var m = mem(); if (m.pic !== 1 || S().day !== 30) { return false; } m.pic = 2; save(); tell([['art-give', herHead], ['art-iris', head('iris')]], function () { sfx('secret'); }); return true; };
  pop({
    draw: function (t, s) {
      if (mem().pic === 2 && s.day === 30 && near(744, 530)) { put('picture', colour(), 744, 527, false, 528.1); }   // it hangs in the shelter on the dock, for the wedding
      if (!near(496, 440, 270, 190)) { return; }
      var im = pic('canvas'), l = light(), p = STILL || !go() ? 5 : Math.min(5, Math.floor((t % 46) / 7)), f = l === 'morning' ? 6 + colour() : l === 'night' ? 0 : p; if (im && l === 'morning' && !STILL && go()) { p = 5; }
      View.queue(448.02, function (c) { if (!im) { return; } View.at(c, 486, 420.5); c.drawImage(im, f * 39, 0, 39, 26, 0, 0, 39, 26); View.world(c); });
    }
  });

  // the pile grows: three more of the same evening every week, in a row along the promenade
  [[8, 26], [15, 24], [22, 22]].forEach(function (q) { var o = { p: '', x: q[1], y: 27 }; Object.defineProperty(o, 'p', { enumerable: true, get: function () { return ((S() || {}).day | 0) >= q[0] ? 'sw-canvases' : 'sw-none'; } }); pl.things.push(o); });

  /* ====================================================== the small ones: the second bowl, the washing, the lamplighter */
  function phaseOf(d) { return fun(d) || d === 1 ? 1 : knows(d) || d === 29 ? 2 : d === 30 ? 3 : 0; }
  function small(id, key, list) { MINE[id] = function () { var n = phaseOf(S().day); if (!n || today(key)) { return false; } mark(key); tell(list(n), found(key)); return true; }; }
  small('noodlecook', 'bowl', function (n) { return n === 1 ? [['bowl-1', head('noodlecook')], ['bowl-1-me', herHead]] : [['bowl-' + n, head('noodlecook')]]; });
  small('neighbour', 'wash', function (n) { return [['wash-' + n, head('neighbour')]]; });
  small('lamplighter', 'lamp', function (n) { return [['lamp-' + n, head('lamplighter')]]; });
  /* ====================================================== five quiet places and the wedding table: things of the map that say
     something of their own once a day, by the time of the story (1 to 23, 25 to 29, 30). No arrow points to them. */
  var SEC = {};
  function secret(spotId, key, at, list) {
    SEC[spotId] = function () { var d = S().day, n = phaseOf(d); if (!n || today(key)) { return false; } mark(key); tell(list(n, over(at[0] * T, at[1] * T), d), found(key)); return true; };
  }
  function hers(k) { return [k, herHead]; }
  secret('hillsign', 'sign', [1, 3], function (n) { return [hers('sign-' + n)]; });
  secret('door-mapshop', 'map', [76.5, 21.6], function (n, door) { return n === 1 ? [hers('map-1-me'), ['map-1', door]] : n === 2 ? [['map-2', door], hers('map-2-me')] : [['map-3', door]]; });
  secret('pavilion', 'view', [4, 3], function (n) { return [hers('view-' + n)]; });
  secret('door-paul', 'table', [21.5, 32.6], function (n, door) { return [['table-' + n, door]]; });
  // from day 27 she can light the old stone light, and it stays on: his light answers from the end of the pier
  secret('stonelight', 'stone', [74, 35], function (n, at, d) {
    var m = mem(); if (d < 27 || d > 29) { return [hers('stone-' + n)]; } if (m.got.stone) { return [hers('stone-two')]; }
    m.got.stone = 1; save(); stone0 = now(); tock(.05); note(988, .3, .04, .5); return [.7, hers('stone-lit')];
  });
  var stone0 = -9, STONE_Y = 37 * T - 33;
  pop({ draw: function (t, s) {                                      // its glass is dark until then
    if (s.day > 29 || light() === 'night' || (mem().got.stone && s.day > 26) || !near(74 * T, 36 * T, 320, 230)) { return; }
    View.queue(37 * T + .1, function (c) { View.at(c, 74 * T, 37 * T); [[-6, -71], [1, -71], [-6, -64], [1, -64]].forEach(function (q, i) { r(c, q[0], q[1], 5, 5, '#54444c'); r(c, q[0], q[1], i ? 2 : 4, 1, '#8b7780'); }); View.world(c); });
  } });
  pop({ over: function (c, t, s) {
    if (!mem().got.stone || s.day < 27 || s.day > 29 || !near(74 * T, 35 * T, 320, 220)) { return; }
    var k = Math.min(1, Math.max(0, (t - stone0) / 1.2)), g = 20 + (STILL ? 0 : Math.round(Math.sin(t * 2.4) * 1.5)); View.at(c, 74 * T, STONE_Y); View.glow(c, 0, 0, g * 3 * k, '255,180,84', .26); View.glow(c, 0, 0, g * 1.3 * k, '255,216,130', .5); r(c, -2, -5, 4, 9, '#fae488'); r(c, -1, -3, 2, 6, '#fffbe8'); View.world(c);
  } });
  // the wall of mist (places/stillwater.js, mistTick): a word of its own the first time each day
  function mist() { var n = phaseOf(S().day); if (!n || n > 2 || today('wall')) { return ''; } mark('wall'); coin('wall'); return L('mist-' + n).t; }

  pop({ draw: function (t, s) { var n = phaseOf(s.day); if (!n || !near(752, 392)) { return; } put('bowl', 0, 760, 389, false, 401); if (n > 1) { put('bowl', 1, 770, 389, false, 401.1); if (go()) { steam(770, 381, t, 5, .7); } } } });
  // he goes from lamp to lamp and looks up: they are all on. On the first night he runs, and they come on in front of him
  var ROUND = [[42.4, 24.4], [42.4, 27.2], [48.2, 26.9], [54.8, 26.9], [48.2, 26.9], [38.3, 27.2], [37.6, 24.4]], RUSH = [[42.4, 18.4], [38.3, 24], [42.2, 24.2], [42.4, 27.2], [48.4, 26.9], [55, 26.9], [60.4, 26.9]];
  pop({
    tick: function (dt, s, t) {
      var m = M.lamplighter, rush = s.day === 29 && light() === 'night'; if (!go() || panel()) { m.moving = false; return; }
      if (rush && dusk0) { if (!m.rush) { m.rush = 1; m.x = 40; m.y = 17; m.path = RUSH.map(function (p) { return p.slice(); }); } follow(m, m.path, 96, dt); if (!m.told && dist(m.x * T, m.y * T) < 70 && !scene && !bubs.length) { m.told = 1; mark('lamp'); bubble('lamp-2', head('lamplighter')); } return; }
      if (!(dayTime(s) && light() === 'gold') || s.day === 24 || sad(s.day)) { rest(m); return; }
      if (m.x == null) { m.x = 40; m.y = 25; m.i = 0; m.stop = t; } if (dist(m.x * T + 8, m.y * T + 14) < 27) { m.moving = false; m.dir = ''; return; }
      if (t < m.stop) { m.moving = false; m.dir = t > m.stop - 1 ? 'down' : 'up'; return; } m.dir = ''; if (step(m, ROUND[m.i][0], ROUND[m.i][1], 27, dt)) { m.i = (m.i + 1) % ROUND.length; m.stop = t + 4.5; }
    }
  });
  // the children: she runs after him round the benches, they rest, they start again
  var LOOP = [[18, 33], [18.1, 35.5], [11.8, 35.5], [11.8, 33.1], [15, 33.1]];
  pop({
    tick: function (dt, s, t) {
      var on = go() && dayTime(s) && light() === 'gold' && !sad(s.day) && s.day !== 24 && near(15 * T, 33 * T, 330, 230);
      [['kidboy', 0], ['kidgirl', 1]].forEach(function (q) {
        var m = M[q[0]], o = m.o; if (m.hide) { return; } if (!on) { if (m.x != null) { rest(m); } return; } if (panel()) { m.moving = false; return; }
        if (m.x == null) { if ((t + 24 - q[1] * .55) % 24 < 14) { m.x = o.x; m.y = o.y; m.i = 0; } else { return; } }
        if (dist(m.x * T + 8, m.y * T + 14) < 26) { faceHer(m); return; } m.own = '';
        if (m.i < LOOP.length * 2) { var p = LOOP[m.i % LOOP.length]; if (step(m, p[0], p[1], 66 - q[1] * 3, dt)) { m.i++; } } else if (step(m, o.x, o.y, 50, dt)) { rest(m); }
      });
    }
  });

  /* ====================================================== smoke, steam, a fish, dragonflies, fireflies, and the wind of day 30 */
  function windy() { return light() === 'morning'; }
  function steam(x, y, t, n, a) {                                     // straight up for forty years; on day 30 it leans
    if (!near(x, y, 230, 170)) { return; } var w = windy(); View.queue(y + 60, function (c) { for (var i = 0; i < n; i++) { var p = STILL ? i : (i + t * 1.6) % n, u = p / n; View.at(c, x + (w ? p * p * .22 : 0), y - p * 3.4); r(c, i % 2 ? 0 : -2, 0, 2, 4, 'rgba(255,250,236,' + (a * (1 - u)).toFixed(2) + ')'); } View.world(c); });
  }
  function smoke(x, y, q, t, k) {
    if (!near(x, y - 30, 240, 190)) { return; } var w = windy(), n = 13; View.queue(q, function (c) { for (var i = n - 1; i >= 0; i--) { var p = STILL ? i : (i + t * .5 + k) % n, u = p / n, z = 6 + Math.round(u * 8), a = .8 * (1 - u) * Math.min(1, p * 2), e = i % 2 ? 1 : -1; View.at(c, x + (w ? p * p * .34 : 0), y - p * 5); r(c, (-z >> 1) + e, -9, z, 12, 'rgba(214,204,190,' + (a * .7).toFixed(2) + ')'); r(c, (-z >> 1) + e, -8, Math.max(3, z >> 1), 9, 'rgba(250,243,228,' + a.toFixed(2) + ')'); } View.world(c); });
  }
  function isLake(x, y) { return Town.tile(x, y) === 'W' && Town.tile(x, y - 1) === 'W' && Town.tile(x + 1, y) === 'W' && Town.tile(x, y + 1) === 'W'; }
  function view_() { var a = View.cam[0] / T | 0, b = View.cam[1] / T | 0; return [Math.max(1, a - 1), Math.max(1, b - 1), Math.min(pl.W - 2, a + Math.ceil(View.W / 32) + 1), Math.min(pl.H - 2, b + Math.ceil(View.H / 32) + 1)]; }
  function fish(t) {
    if (STILL || !go() && !API.show) { return; } var v = view_(), x, y, k; for (y = v[1]; y <= v[3]; y++) { for (x = v[0]; x <= v[2]; x++) { k = h3(x, y); if (k > .06 || !isLake(x, y)) { continue; } var a = (t * .4 + k * 160) % 4.2; if (a < 1.3) { ring(x * T + 8, y * T + 8, a / 1.3); } } }
  }
  function ring(x, y, u) {
    View.queue(2, function (c) { View.at(c, x, y); [[0, .75], [.28, .45]].forEach(function (q) { var p = u - q[0]; if (p <= 0) { return; } var R = 4 + Math.round(p * 20), a = q[1] * (1 - p), col = 'rgba(255,252,240,' + a.toFixed(2) + ')', w = Math.max(3, R >> 1), h = Math.max(2, Math.round(R * .38)); r(c, -w, -h, w * 2, 1, col); r(c, -w, h, w * 2, 1, 'rgba(84,94,82,' + (a * .8).toFixed(2) + ')'); r(c, -R, -h >> 1, 1, h, col); r(c, R, -h >> 1, 1, h, col); r(c, -R + 1, -h + 1, R - w, 1, col); r(c, w, -h + 1, R - w, 1, col); }); if (u < .16) { r(c, -3, -3, 6, 3, '#6d6468'); r(c, -2, -4, 3, 1, '#b2a9ac'); r(c, 1, -3, 1, 1, '#17080e'); } View.world(c); });
  }
  var LILY = pl.things.filter(function (q) { return q.p === 'sw-lily'; });
  function flies(t) {
    LILY.forEach(function (q, i) {
      var X = q.x * T + 8, Y = q.y * T + 2; if (i % 2 || !near(X, Y, 220, 160)) { return; } var n = t * .42 + i * 1.7, k = Math.floor(n), a = ease((n - k) * 5), p = function (j) { return [h3(j, i) * 44 - 22, h3(i + 9, j) * 22 - 14]; }, A = p(k - 1), B = p(k), x = A[0] + (B[0] - A[0]) * a, y = A[1] + (B[1] - A[1]) * a; if (STILL) { x = B[0]; y = B[1]; }
      put('fly', STILL ? 0 : Math.floor(t * 18) % 2, X + x, Y + y, B[0] < A[0], Y + 60);
    });
  }
  function fireflies(c, t) {                                          // only on the first night
    var v = view_(), x, y; for (y = v[1]; y <= v[3]; y++) { for (x = v[0]; x <= v[2]; x++) { var k = h3(x + 40, y); if (k > .11 || 'gW'.indexOf(Town.tile(x, y)) < 0) { continue; } var a = STILL ? .8 : Math.sin(t * (1 + k * 6) + k * 900); if (a < .1) { continue; } var u = STILL ? 0 : t * (.3 + k * 3); View.at(c, x * T + 8 + Math.sin(u + k * 60) * 10, y * T + Math.sin(u * 1.7 + k * 90) * 6); r(c, -4, -4, 9, 9, 'rgba(214,240,130,' + (a * .12).toFixed(2) + ')'); r(c, -2, -2, 5, 5, 'rgba(226,246,150,' + (a * .3).toFixed(2) + ')'); r(c, 0, -1, 1, 3, 'rgba(250,255,200,' + a.toFixed(2) + ')'); r(c, -1, 0, 3, 1, 'rgba(250,255,200,' + a.toFixed(2) + ')'); } } View.world(c);
  }
  function swallows(c, t) {
    for (var i = 0; i < 6; i++) { var w = View.W / 2 + 140, x = View.cam[0] - 60 + ((t * (58 + i * 7) + i * 97) % w), y = View.cam[1] + 26 + i * 15 + Math.sin(t * 1.3 + i * 2) * 14, f = Math.floor(t * 9 + i) % 8; if (i % 2) { x = View.cam[0] * 2 + View.W / 2 - x; } f = f < 4 ? [0, 1, 2, 1][f] : 1; View.at(c, x + 10, y + 46); r(c, -6, 0, 12, 2, 'rgba(52,34,66,.2)'); bit(c, 'swallow', f, x, y, i % 2 === 1); }
  }
  // the wind is back: hanging things move from their top down
  function sway(id, amp, up) {
    var d = window.Props && Props.defs && Props.defs['sw-' + id], d0 = d && d.draw; if (!d0) { return; }
    d.draw = function (c, w, h, q) {
      var im = prop(id); if (!im || STILL || !go() && !API.show || !live() || !windy()) { return d0.apply(this, arguments); }
      var x = Math.round(w / 2 - im.naturalWidth / 2) + (this.ox || 0), W = im.naturalWidth, H = im.naturalHeight, t = now(), P = ET.P, ux = (q.x + this.fw / 2) * T, uy = (q.y + 1) * T, j, n = 6;
      if (this.tall && P && P.y < uy - 2 && P.y > uy - H / 2 + 6 && Math.abs(P.x - ux) < W / 4 + 4) { c.globalAlpha = .45; }
      for (j = 0; j < H; j += n) { var k = up ? 1 - j / H : Math.min(1, j / H * 1.3), m = Math.min(n, H - j); if (!up && id !== 'washing' && j > H * .8) { k *= .35; } c.drawImage(im, 0, j, W, m, x + Math.round(Math.sin(t * 1.5 + q.x * .7 - j * .035) * amp * k), -H + j, W, m); } c.globalAlpha = 1;
    };
  }
  sway('willow', 5); sway('willow2', 5); sway('washing', 4); sway('reeds', 3, 1); sway('reeds2', 3, 1); sway('flags', 2);
  (function () { var d = window.Props && Props.defs && Props.defs['sw-ducks'], d0 = d && d.draw; if (!d0) { return; } d.draw = function (c, w, h, q) { if (STILL || !go() && !API.show || !live() || !windy()) { return d0.apply(this, arguments); } var u = now() * .22 + q.x, x = Math.sin(u) * 40, left = Math.cos(u) < 0; c.save(); c.translate(Math.round(x), 0); if (left) { c.translate(w, 0); c.scale(-1, 1); } d0.apply(this, arguments); c.restore(); }; })();
  pop({
    draw: function (t, s) {
      var l = light(); steam(240, 377, t, 9, .75); steam(747, 372, t, 9, .75); put('pipe', 0, 322, 284, false, 384.04); smoke(322, 268, 384.05, t, 0); smoke(1053, 288, 384.05, t, 4); smoke(712, 292, 352.05, t, 2); smoke(104, 500, 560.05, t, 6);
      fish(t); if (l !== 'night') { flies(t); }
    },
    over: function (c, t) { var l = light(); if (l === 'night') { fireflies(c, t); } else if (l === 'morning' && !STILL) { swallows(c, t); } }
  });

  /* ====================================================== day 30: the station is busy */
  var TRIP = [{ who: 'sw-fan', c: 2, w: [[64, 14.4], [58.4, 14.4], [58.4, 7], [66, 6.9], [76, 6.9]] }, { who: 'sw-neighbour', c: 0, w: [[76, 15], [68, 14.6], [59, 14.6], [58.6, 7.2], [72, 7.2]] }, { who: 'sw-walk5', c: 0, w: [[58.4, 9], [58.4, 14.8], [66, 15.2], [66.4, 14.4], [70, 15.4], [77, 15.6]] }, { who: 'sw-walk2', c: 2, w: [[72, 6.5], [58, 6.5], [57.8, 15.4], [48, 15.6]] }, { who: 'sw-picker', c: 1, w: [[41, 15], [57, 15], [58.8, 13], [58.4, 7], [60, 6.3], [78, 6.3]] }];
  pop({
    tick: function (dt, s) {
      var on = s.day === 30 && dayTime(s) && go(); TRIP.forEach(function (q, i) { if (!on) { q.on = 0; return; } if (panel()) { q.moving = false; return; } if (!q.on) { q.on = 1; q.x = q.w[i % 3][0]; q.y = q.w[i % 3][1]; q.step = 0; q.path = q.w.slice(i % 3 + 1).map(function (p) { return p.slice(); }); } if (q.wait > now()) { q.moving = false; q.dir = 'down'; return; } if (follow(q, q.path, 34 + i * 4, dt)) { q.path = (q.back ? q.w : q.w.slice().reverse()).map(function (p) { return p.slice(); }); q.back = !q.back; q.wait = now() + 5; } });
    },
    people: function () { return TRIP.filter(function (q) { return q.on; }).map(function (q, i) { return { who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving, step: q.step, seed: 81 + i }; }); },
    draw: function (t) { if (S().day === 30 && go() && near(62 * T, 7 * T, 200, 130) && !panel() && Math.floor(t / 13) !== TRIP.w) { TRIP.w = Math.floor(t / 13); [0, .16].forEach(function (a) { note(2100, a, .03, a ? .5 : .12); note(2230, a, .02, a ? .5 : .12); }); } TRIP.forEach(function (q) { if (q.on) { put('case', q.c, q.x * T + 8 + (q.dir === 'left' ? -8 : 8), q.y * T + 13, false, q.y * T + 14 + (q.dir === 'up' ? -.2 : .2)); } }); }
  });

  /* ---------- the people the map already has ---------- */
  var hooked = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === hooked) { return; } var orig = Visits.person;
    hooked = Visits.person = async function (q) { if (q && S() && live() && MINE[q.id] && await MINE[q.id](q)) { return; } return orig.apply(this, arguments); };
    var spot0 = Visits.spot; Visits.spot = async function (q) { if (q && S() && live() && SEC[q.id] && SEC[q.id]()) { return; } return spot0.apply(this, arguments); };
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0, clean = true;
  function tidy() { if (clean) { return; } clean = true; clearBubs(); kidEnd(); look(false); if (held) { held = false; SW.light = null; } SW.lampsLit = 1; dusk0 = 0; }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return base.call(this, c, o); }
    try {
      clean = false; hook(); var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))), k = s.day + s.phase + called(s); lastT = t; if (k !== tKey) { tKey = k; T0 = t; } nightfall(s, t);
      if (o.scene !== 'out') { bubbles(); return base.call(this, c, o); }
      POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); bubbles();
      var ppl = (o.people || []).filter(function (p) { return p.x > -200; });
      Object.keys(M).forEach(function (id) { var m = M[id]; if (m.x == null || !m.moving) { return; } ppl.forEach(function (p) { if (p.who === man(id).who && Math.abs(p.x - m.x * T - 8) < 2) { p.moving = true; p.step = m.step; p.dir = m.dir || p.dir; } }); });
      POPS.forEach(function (p) { if (p.people) { ppl = ppl.concat(p.people()); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) { if (o.under) { o.under(cc); } POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } }); View.world(cc); },
        over: function (cc) { POPS.forEach(function (p) { if (p.over) { p.over(cc, t, s); } }); View.world(cc); if (o.over) { o.over(cc); } } });
    } catch (e) { if (!API.err) { API.err = e; console.error("August's pop-ups", e); } }
    return base.call(this, c, o2);
  };

  function act(id) { var p = pl.spots.filter(function (q) { return q.id === 'pop8-' + id; })[0]; return p && p.act(); }
  API = window.StillPops = {
    auto: false, hold: false, show: false, err: null, act: act, mist: mist, may: may, light: light,
    start: function (id) { return id === 'bell' ? kidGo(S()) : act(id); }, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); },
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; },
    spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    state: function () { return { bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, kid: kid && [kid.id, kid.st, +kid.x.toFixed(1), +kid.y.toFixed(1)], paul: ROW.st, lamps: SW.lampsLit, light: light(), shut: Object.keys(shut).length, n: mem().n, morning: mem().morning }; }
  };
})();

/* EnglishTown: the small surprises of Kite Hill (September). The design, the days and every line: plans/09-september/pop-ups.md.
   Presents, not lessons: no heart is lost, no answer is wrong, none is on Today's list, and she can walk past all of them. The
   first time she finds one she gets one coin; after that it is only for fun. Fifteen of them: tv, hen, time, orange, kite,
   shirt, bite, ask, well, bike, hat, slip, dark, tray, can.
   Every word is a row of curriculum/lines/09-popups.csv (pop-m9-<key>, built by curriculum/build-lines.js): L('hen-1') gives
   {v: voice, t: text, me: her own words}. No Chinese here: September has no help language by day.
   Which version comes on which day: DAYS, and due() below. Quiet days (QUIET): nothing but what is listed for that very day.
   How: World.draw is wrapped (like life/stillwater.js, where the bubbles and the cards come from): things are drawn with
   View.queue, what flies with KH.above. People of the map who move for a moment: mover(). The bike and Lao Yi's teeth are strips.
   Pictures: assets/world/kh-pop-*.png (tools/draft/september/popups.py), the map's own props and the people's sheets.
   Save: S.pop9 = {n, day, coin, got}, added when missing.
   Under ?test=1 there is nothing of all this until KitePops.auto = true (KitePops.hold keeps the cards open).
   window.KitePops: {auto, hold, gap, start(id), act(id), lines(), spots(), state()}. Plain script, offline. Loaded only with
   September's files, after places/kite-hill.js and life/kite-hill.js. */
(function () {
  'use strict';
  var KH = window.KH, pl = KH && KH.place, Pix = window.Pix;
  if (!KH || !pl || !KH.live || !Pix || !window.World || !World.draw || !window.View || !window.Actors) { return; }
  var T = 16, r = Pix.r, ON = KH.on, API, STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- the days ---------- */
  var DAYS = { tv: [1, 15, 21, 29], hen: [2, 5, 8, 12, 15, 19, 23, 26, 30], time: [3, 11, 20, 27], orange: [4, 13, 19, 25], kite: [5, 10, 14, 28], shirt: [6, 15], bite: [6, 16, 21, 27], ask: [7, 9, 12, 16, 19, 21, 26, 29], well: [8, 20],
    bike: [9, 11, 13, 16, 20, 25, 28], hat: [10, 14], slip: [11, 20], tray: [13, 14], can: [17, 25] };
  // these come in order (a later one speaks of an earlier one); the others follow the day
  var INORDER = { kite: 1, well: 1, orange: 1, hat: 1, slip: 1, tray: 1, can: 1, shirt: 1 }, ONLYTHATDAY = { hen: { 4: 1, 5: 1, 8: 1, 9: 1, 7: 1 }, tray: { 1: 0 } }, QUIET = [18, 22, 23, 24, 30];
  // which version is waiting for her today: 1, 2 ..., or 0. One a day of each.
  function due(id) {
    var l = DAYS[id], d = day(), got = mem().got[id] | 0, k = 0, i; if (!on() || !dayTime() || today(id)) { return 0; }
    for (i = 0; i < l.length; i++) { if (l[i] <= d) { k = i + 1; } } if (!k || got >= k) { return 0; }
    if (QUIET.indexOf(d) >= 0 && l[k - 1] !== d) { return 0; } if (ONLYTHATDAY[id] && ONLYTHATDAY[id][k] && l[k - 1] !== d) { return 0; }
    return INORDER[id] ? got + 1 : k;
  }
  function on() { return API.auto || !window.TEST; }
  function seen(id, k) { mem().got[id] = k; mark(id); coin(id); }

  /* ---------- small helpers (the same names as in life/stillwater.js) ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop9)) { s.pop9 = {}; } ['n', 'day', 'coin', 'got'].forEach(function (k) { if (!obj(s.pop9[k])) { s.pop9[k] = {}; } }); return s.pop9; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } spark = { t: now(), x: ET.P.x, y: ET.P.y - 16 }; }
  function live() { return KH.live() && window.Town && Town.place === 'kite-hill'; }
  function dayTime(s) { return (s || S()).phase === 'tasks'; }
  function evening(s) { return (s || S()).phase === 'nap'; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function near(x, y, w, h) { return Math.abs(ET.P.x - x) < (w || 230) && Math.abs(ET.P.y - y) < (h || 170); }
  function now() { return performance.now() / 1000; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function pic(n) { return View.img('assets/world/kh-pop-' + n + '.png'); }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  var TX = null, spark = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m9-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); return l.t && window.Snd && Snd.say ? Promise.resolve(Snd.say(l.t, l.v)) : Promise.resolve(); }
  function said(k) { return Promise.race([Promise.all([say(k), wait(L(k).t.split(' ').length * 240 + 400)]), wait(8000)]); }
  var ac = null;
  function note(f, at, v, d, type) {
    try {
      if (window.TEST || (window.Snd && Snd.muted)) { return; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .03 + at; o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  /* ---------- paper bubbles over a head, and paper cards (from life/stillwater.js) ---------- */
  var css = document.createElement('style');
  css.textContent = '.p9-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p9-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf4e2;color:#2b161b;border:2px solid #2b161b;border-radius:6px;box-shadow:0 2px 0 rgba(43,22,27,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center;text-wrap:balance}' +
    '.p9-bub:after{content:"";position:absolute;left:var(--tip,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2b161b;border-bottom:0}.p9-bub.me{background:#fff}.p9-bub.side,.p9-bub.sidel{transform:translate(0,-100%)}.p9-bub.sidel:after{left:auto;right:-8px;bottom:34%;margin:0;border:6px solid transparent;border-left-color:#2b161b;border-right:0}.p9-bub.side:after{left:-8px;bottom:34%;margin:0;border:6px solid transparent;border-right-color:#2b161b;border-left:0}' +
    '.p9-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(26,20,30,.58);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p9-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,26px);align-items:center;max-width:min(94cqw,1240px);max-height:95cqh;box-sizing:border-box;background:#f7e9ce;color:#2b161b;border:3px solid #2b161b;outline:2px solid #c0503c;outline-offset:-7px;border-radius:5px;box-shadow:0 4px 0 #2b161b;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p9-card canvas{display:block;image-rendering:pixelated;border:2px solid #2b161b;border-radius:3px;flex:none;box-sizing:content-box;height:auto}' +
    '.p9-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p9-nm{font-weight:700;color:#23584b;font-size:clamp(13px,3.6cqh,22px)}.p9-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25;text-wrap:balance}.p9-tx.me{color:#2c4768}' +
    '.p9-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}.p9-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2b161b;background:#fffaf0;border:2px solid #2b161b;border-radius:5px;box-shadow:0 3px 0 #2b161b;padding:.35em .75em;min-height:44px;min-width:44px;cursor:pointer;text-align:left}.p9-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2b161b}.p9-b.q{background:#23584b;color:#fff8e4}.p9-b.no{opacity:.4;text-decoration:line-through}' +
    '.p9-note{flex:none;position:relative;box-sizing:border-box;width:clamp(200px,38cqw,440px);min-height:clamp(150px,50cqh,330px);display:flex;flex-direction:column;justify-content:center;gap:.7em;padding:1.1em 1.1em 1em;font-weight:700;font-size:clamp(17px,5.4cqh,32px);line-height:1.35;color:#2c4768;border:2px solid #2b161b;background:#fbf4e2;' +
    'background-image:radial-gradient(ellipse at 12% 90%,rgba(124,191,231,.42) 0 14%,transparent 15%),radial-gradient(ellipse at 88% 8%,rgba(193,161,134,.45) 0 11%,transparent 12%),repeating-linear-gradient(#0000 0 1.27em,rgba(74,101,123,.28) 1.27em 1.35em)}' +
    '.p9-child{background:#fbf4e2;background-image:linear-gradient(rgba(92,127,166,.28) 1px,#0000 1px),linear-gradient(90deg,rgba(92,127,166,.28) 1px,#0000 1px);background-size:1.1em 1.1em;color:#3f5f8a;letter-spacing:.06em;font-size:clamp(19px,6.6cqh,38px);transform:rotate(-1.5deg)}.p9-child canvas{border:0;align-self:center;image-rendering:pixelated;max-height:24cqh}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [], scene = null, cardOn = null, cardEnd = null, lastSelf = -99, T0 = 0, tKey = '', acts = [], POPS = [], MINE = {};
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p9-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, secs) {
    var l = L(k), y = layer(); if (!y || !l.t) { return; } bubs.slice().forEach(drop);
    var e = el('div', 'p9-bub' + (l.me ? ' me' : ''), l.t, y), b = { e: e, at: at, end: now() + (secs || Math.max(2, l.t.split(' ').length * .38 + 1)) }; bubs.push(b); snug(e); seat(b); say(k); return b;
  }
  // the paper is only as wide as its longest line
  function snug(e) { try { var g = document.createRange(), m = 0; g.selectNodeContents(e); [].forEach.call(g.getClientRects(), function (q) { m = Math.max(m, q.width); }); if (m) { var cs = getComputedStyle(e), k = e.getBoundingClientRect().width / e.offsetWidth || 1; e.style.width = Math.ceil(m / k + 1 + (cs.boxSizing === 'border-box' ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4 : 0)) + 'px'; } } catch (x) {} }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t, left, W = y ? y.clientWidth : 0; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -30 || x > W + 30 || t < -60 || t > y.clientHeight + 90) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    // under the buttons there is no room over his head: then it goes beside him, on the side away from her
    var low = h + 6 + roof(Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)), w), her = View.toScreen(ET.P.x, ET.P.y - 33), hx = cv.offsetLeft + her[0] / View.W * cv.offsetWidth, hy = cv.offsetTop + her[1] / View.H * cv.offsetHeight, z = cv.offsetHeight / View.H, gap = 13 * z, k = 0;
    if (low - t > 9 * z) { (b.at.side && b.at.side() ? [b.at.side()] : [x < hx - 4 ? -1 : 1, x < hx - 4 ? 1 : -1]).some(function (d) { var l = d > 0 ? x + gap : x - gap - w; if (l < 6 || l + w > W - 6 || (hx > l - 8 * z && hx < l + w + 8 * z && Math.max(low, t + h * .5 + 8 * z) > hy - 2)) { return false; } k = d; return true; }); }
    b.e.classList.toggle('side', k > 0); b.e.classList.toggle('sidel', k < 0);
    if (k) { left = k > 0 ? x + gap : x - gap - w; b.e.style.left = Math.round(left) + 'px'; b.e.style.top = Math.round(Math.max(h + 6 + roof(left + w / 2, w), t + h * .5 + 8 * z)) + 'px'; return; }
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
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p9-shade', null, st); ca = el('div', 'p9-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.el) { o.el(ca); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1; cv.width = o.w; cv.height = o.h;
        var raw = Math.min(st.clientWidth * (o.vw || 44) / 100 / o.w, st.clientHeight * (o.vh || 74) / 100 / o.h, 6), k = Math.floor(raw * dpr) / dpr; if (o.soft || k <= 0) { k = Math.min(raw, 1.6); cv.style.imageRendering = 'auto'; } cv.style.width = Math.round(o.w * k) + 'px';
        (function paint() { if (done) { return; } var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('September card', e); } } raf = requestAnimationFrame(paint); })();
      }
      side = el('div', 'p9-side', null, ca); nm = el('div', 'p9-nm', '', side); tx = el('div', '', null, side); row = el('div', 'p9-bs', null, side);
      function set(ks) { tx.textContent = ''; ks = [].concat(ks || []); nm.textContent = ks.length && ks.every(function (k) { return L(k).me; }) ? S().name || 'Chloe' : o.name || ''; nm.style.display = nm.textContent ? '' : 'none'; ks.forEach(function (k) { var l = L(k); if (l.t) { el('div', 'p9-tx' + (l.me ? ' me' : ''), l.t, tx); } }); }
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } lastSelf = now(); res(v); }
      function buttons(list) {
        row.textContent = ''; all = []; list.forEach(function (b) {
          var e = el('button', 'p9-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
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
  // may one start by itself now? Never two close together, never at a door, never when he is with her
  function may(door) { var t = now(); return on() && !panel() && !bubs.length && !scene && t - lastSelf > (API.gap == null ? 20 : API.gap) && t - T0 > (API.gap == null ? 5 : 0) && (door || !atDoor()) && !ET.G.bf; }
  function began() { lastSelf = now(); }
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  function follow(q, path, sp, dt) { if (!path || !path.length) { q.moving = false; return true; } if (step(q, path[0][0], path[0][1], sp, dt)) { path.shift(); if (path.length) { q.moving = true; } } return !path.length; }
  function faceHer(q) { var dx = ET.P.x - (q.x * T + 8), dy = ET.P.y - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // a spot of mine: where() gives [x, y] in tiles, or null when there is nothing to tap. Mine come before the map's
  function spot(id, label, w, h, where, act) {
    var p = { id: 'pop9-' + id, name: '', pop: 1, w: w, h: h, label: label, act: act };
    ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && live() && on() ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.unshift(p); return p;
  }
  // frame f of a strip, its bottom middle at (x, y); flip turns it round; q: how far in front; lift: above the ground
  function frame(im, f, w, h, x, y, flip, q, lift) { if (!im) { return; } View.queue(q == null ? y : q, function (c) { View.at(c, x, y); c.save(); if (flip) { c.scale(-1, 1); } c.drawImage(im, f * w, 0, w, h, -(w >> 1), -h - Math.round(lift || 0), w, h); c.restore(); View.world(c); }); }
  function shade(x, y, rx) { View.queue(y - 1, function (c) { View.at(c, x, y); View.oval(c, 0, -1, rx, Math.max(2, rx >> 2), .25); View.world(c); }); }
  // one small star of light now and then, so a small thing can be found
  function glint(x, y, t) { var k = (t * .8 + x * .13) % 1.9; if (k > .5 || STILL) { return; } View.queue(y + 40, function (c) { View.at(c, x, y); star(c, 0, 0, k < .12 || k > .38 ? 1 : k < .2 || k > .3 ? 3 : 4); View.world(c); }); }
  function star(c, x, y, n) { r(c, x - n, y, n * 2 + 1, 1, '#fffbe8'); r(c, x, y - n, 1, n * 2 + 1, '#fffbe8'); }
  var KIT = { can: [0, 0, 14, 16], slippers: [0, 18, 62, 14], egg: [16, 0, 24, 16], board: [64, 0, 36, 52], shirt: [0, 54, 84, 46], tiny: [86, 54, 84, 46], cloth: [42, 0, 10, 10], biscuit: [54, 0, 8, 8], me: [104, 0, 28, 50], slippers2: [134, 0, 66, 14] };
  function bit(c, n, x, y) { var im = pic('kit'), k = KIT[n]; if (!im) { return; } View.at(c, x, y); c.drawImage(im, k[0], k[1], k[2], k[3], -(k[2] >> 1), -k[3], k[2], k[3]); View.world(c); }
  function put(n, x, y, q) { View.queue(q == null ? y : q, function (c) { bit(c, n, x, y); }); }
  function free(x, y) { return World.free('out', x, y); }
  // she takes one step to the side when she stands in front of the thing she looks at; away: the side to leave free
  var aside = null;
  function stepAside(x, away) { var d = ET.P.x - x, s = Math.abs(d) > 5 ? (d < 0 ? -1 : 1) : away || 1; if (Math.abs(d) > 17) { return; } [s, -s].some(function (k) { var to = x + k * 19; if (!free(to, ET.P.y) || !free((to + ET.P.x) / 2, ET.P.y)) { return false; } aside = { x: to, t: now() }; return true; }); }
  pop({ tick: function (dt) { if (!aside) { return; } var d = aside.x - ET.P.x, m = 74 * dt; if (Math.abs(d) <= m || now() - aside.t > .6) { aside = null; return; } if (!free(ET.P.x + (d < 0 ? -m : m), ET.P.y)) { aside = null; return; } ET.P.x += d < 0 ? -m : m; ET.P.dir = 'up'; } });
  function clearLine(x0, y0, x1, y1) { var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (var i = 3; i <= n; i++) { if (!free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) { return false; } } return true; }

  /* ---------- people of the map who are somewhere else for a moment. POS[id]() is where a surprise wants somebody to stand ---------- */
  var M = {}, POS = {};
  function mover(id) {
    var i = pl.people.map(function (q) { return q.id; }).indexOf(id); if (i < 0) { return; }
    var o = pl.people[i], m = M[id] = { x: null, y: null, dir: '', own: '', hide: false, moving: false, step: 0, o: o }, w = Object.create(o);
    function at() { return m.x != null ? [m.x, m.y] : on() && POS[id] && S() && live() ? POS[id](o) : null; }
    ['x', 'y'].forEach(function (k, n) { Object.defineProperty(w, k, { enumerable: true, configurable: true, get: function () { var p; if (m.hide) { return -99; } p = at(); return p ? p[n] : o[k]; } }); });
    Object.defineProperty(w, 'dir', { enumerable: true, configurable: true, get: function () { var p = m.dir ? null : at(); return m.dir || (p && p[2]) || m.own || o.dir; }, set: function (v) { m.own = v; } });
    Object.defineProperty(w, 'when', { enumerable: true, configurable: true, writable: true, value: function () { return !m.hide && (!!at() || !o.when || o.when()); } }); pl.people[i] = w;
  }
  ['khgirl', 'khdad', 'khyi', 'khtao', 'khsis1', 'khsis2', 'khcond', 'khpedlar'].forEach(mover);
  function rest(m) { m.x = m.y = null; m.dir = ''; m.moving = false; m.path = null; }
  function man(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  function here(id) { var q = man(id); return q && q.x > -50 && near(q.x * T, q.y * T, 190, 130); }
  function head(id, up) { return function () { var p = typeof id === 'string' ? man(id) : id; return !p || p.x < -50 ? null : [p.x * T + 8, p.y * T + 14 - (up || ({ khgirl: 25, khyi: 23 })[id] || 33)]; }; }
  // the map's own place for him now (not one of mine)
  function base(id) { var o = M[id].o; return [o.x, o.y]; }
  // a lesson, or a special day, needs Dad where he is
  function dadFree() { var t = KH.target(); return t !== 'khhill' && t !== 'khstep' && t !== 'khsquare' && !ON.picnic() && !ON.photo() && base('khdad')[0] > 0; }
  function girlFree() { var b = base('khgirl')[0]; return b === 62 || b === 38 || b === 72; }
  function him9() { return KH.costume && Actors.WHO && Actors.WHO['kh-him'] ? 'kh-him' : 'him'; }

  /* ====================================================== 1. the bicycle: along whichever lane she is on, from edge to edge */
  // [tile row, from, to, where it rides, behind her, in front of her]: the strip of each lane that nothing stands on
  var LANES = [[13, 2, 71, 9, 4, 14], [20, 4, 68, 24, 19, 31], [26, 28, 57, 24, 19, 31], [33, 1, 72, 24, 19, 31]], bike = null, BW = 96, BH = 96;
  function laneNow() { for (var i = 0; i < LANES.length; i++) { var l = LANES[i]; if (Math.abs(ET.P.y - (l[0] * T + 16)) < 30 && ET.P.x > (l[1] + 11) * T && ET.P.x < (l[2] - 11) * T) { return l; } } return null; }
  function bikeGo() {
    var l = laneNow(), k = due('bike') || API.k || 0, d; if (!l || !k) { return false; } d = day() % 2 ? 1 : -1;
    bike = { k: k, l: l, d: d, x: ET.P.x - d * 196, y: l[0] * T + l[3], t: 0, a: 0, him: k === 7 }; M.khdad.hide = M.khgirl.hide = true; ring(0); ring(.45); seen0('bike', k); return true;
  }
  var pend = {};                                                     // found when it has played, or at the latest when she steps away
  function seen0(id, k) { pend[id] = k; mark(id); mem().got[id] = k; }
  function found(id) { return function () { if (pend[id]) { delete pend[id]; coin(id); } }; }
  function ring(at) { [0, .07, .14, .21].forEach(function (a, i) { note(i % 2 ? 2350 : 2093, at + a, .035, .16); note(i % 2 ? 4700 : 4186, at + a, .01, .1); }); }
  function bikeHead(back) { var f = function () { return bike ? [bike.x + bike.d * (back ? -13 : 0), bike.y - (back ? 41 : 43)] : null; }; f.side = function () { return bike && !bike.him ? (back ? -bike.d : bike.d) : 0; }; return f; }
  pop({
    self: function () { if (!due('bike') || !laneNow() || !dadFree() || here('khdad') || here('khgirl')) { return false; } return bikeGo(); },
    tick: function (dt) {
      var b = bike, dx, k; if (!b) { return; } if (panel()) { return; } b.t += dt; dx = Math.abs(b.x - ET.P.x); k = b.k;
      var sp = b.gone ? 104 : dx < 80 ? 46 : 62; if (b.slip) { sp = 78; } b.x += b.d * sp * dt; b.a += sp * dt / 9;
      var mid = b.l[0] * T + b.l[3], up = b.l[0] * T + b.l[4], low = b.l[0] * T + b.l[5], aim = Math.abs(ET.P.y - mid) > 11 ? mid : Math.abs(ET.P.y - up) > Math.abs(ET.P.y - low) ? up : low; if (dx < 72 && Math.abs(ET.P.y - mid) < 26) { b.y += Math.max(-26 * dt, Math.min(26 * dt, aim - b.y)); } else if (b.slip) { b.y = mid + Math.sin(b.t * 5) * 4; }
      if (!b.said && b.t > .9) {
        b.said = 1;
        if (b.him) { b.run = { who: 'khdad', x: b.x - b.d * 34, y: b.y }; tell([['bike-7a', bikeHead(), 3], ['bike-7b', function () { return b.run ? [b.run.x, b.run.y - 33] : null; }, 2.6], ['bike-7c', bikeHead(), 1.8]], found('bike')); }
        else { var o = { 1: ['a', 'b', 'c'], 2: ['A', 'b'], 3: ['A', 'b'], 4: ['A', 'b'], 5: ['a', 'B'], 6: ['a', 'B'] }[k]; tell(o.map(function (q, i) { var low = q.toLowerCase(), l = L('bike-' + k + low); return ['bike-' + k + low, bikeHead(l.v === 'khgirl'), Math.max(1.9, l.t.split(' ').length * .36 + .7)]; }), found('bike')); }
      }
      if (b.run) { if (scene && scene.l.length < 2 || b.slip) { b.slip = 1; if (b.run.stop || Math.abs(b.run.x - ET.P.x) > 40) { b.run.stop = 1; } else { b.run.x += b.d * 78 * dt; } } else { b.run.x = b.x - b.d * 34; b.run.y = b.y; } b.run.step = (b.run.step || 0) + dt * 9; }
      if (b.said && !scene && !bubs.length) { b.gone = 1; } if (dx > (b.gone ? 230 : 420)) { if (b.run && Math.abs(b.run.x - ET.P.x) < 220) { b.x = ET.P.x + b.d * 300; b.run.x += b.d * 90 * dt; b.run.stop = 0; return; } bikeEnd(); }
    },
    people: function () { var q = bike && bike.run; return q ? [{ who: KH.sheet('khdad'), x: q.x, y: q.y, dir: bike.d > 0 ? 'right' : 'left', moving: !q.stop, step: q.step || 0, seed: 91 }] : []; },
    draw: function () {
      if (!bike) { return; } var im = pic(bike.him ? 'bikehim' : 'bike'), f = STILL ? 0 : Math.floor(bike.a) % 4; if (!im) { return; } shade(bike.x + bike.d * 3, bike.y + 1, 30);
      frame(im, f, BW, BH, bike.x, bike.y + 3, bike.d < 0, bike.y);
    }
  });
  function bikeEnd() { bike = null; M.khdad.hide = M.khgirl.hide = false; found('bike')(); began(); }

  /* ====================================================== 2. Little Chloe's forty questions: she runs up, and both answers are right */
  var kid = null, FACE = function (c) { var im = View.img('assets/characters/face-kh-girl.png'); c.fillStyle = '#e9d9b4'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#d9c391'; c.fillRect(0, 196, 256, 60); if (im) { c.drawImage(im, 0, 0); } };
  async function pick2(o) {                                           // a question, two answers, her reply; {k, name, w, h, pic, soft, after(which)}
    await card({ quiet: 1, name: 'Little Chloe', text: o.k, w: o.w, h: o.h, vw: o.vw || 34, vh: o.vh || 70, pic: o.pic, soft: o.soft, buttons: [], body: function (ui) {
      say(o.k); ui.buttons(['a', 'b'].map(function (n) { return { k: o.k + '-' + n, stay: async function () { ui.buttons([]); if (o.after) { o.after(n); } ui.set(o.k + '-' + n); await said(o.k + '-' + n); if (ui.over()) { return; } ui.set(o.k + '-' + n + '2'); ui.buttons([{ t: 'OK', q: 1 }]); say(o.k + '-' + n + '2'); } }; }));
    } });
  }
  function askGo() {
    var g = man('khgirl'), k = due('ask'), m = M.khgirl, x = g.x * T + 8, y = g.y * T + 14, sx = x < ET.P.x ? -1 : 1, X = ET.P.x + sx * 21; if (!k) { return false; }
    if (!clearLine(x, y - 2, X, ET.P.y)) { return false; } kid = { k: k, home: [g.x, g.y], st: 'run' }; m.x = g.x; m.y = g.y; m.path = [[(X - 8) / T, (ET.P.y - 13) / T]]; sfx('step'); return true;
  }
  pop({
    self: function () { return !!due('ask') && !due('can') && girlFree() && !M.khgirl.hide && here('khgirl') && dist(man('khgirl').x * T + 8, man('khgirl').y * T + 14) < 104 && askGo(); },
    tick: function (dt) {
      var m = M.khgirl; if (!kid || kid.st === 'ask' || panel()) { return; }
      if (kid.st === 'run' && follow(m, m.path, 84, dt)) { kid.st = 'ask'; m.dir = m.x * T + 8 < ET.P.x ? 'right' : 'left'; ET.P.dir = m.dir === 'right' ? 'left' : 'right'; var k = kid.k;
        ET.run(async function () { await pick2({ k: 'ask-' + k, w: 256, h: 256, soft: 1, pic: FACE }); if (!kid) { return; } seen('ask', k); m.path = [kid.home.slice()]; kid.st = 'back'; began(); }); }
      else if (kid.st === 'back' && follow(m, m.path, 74, dt)) { rest(m); kid = null; }
    }
  });
  function kidEnd() { if (kid) { kid = null; } rest(M.khgirl); }

  /* ====================================================== 3. Lao Yi behind the baskets */
  var BKX = 44.1 * T, BKY = 25 * T - 2, yi = null;
  function yiDay() { return due('bite') && !ON.market() && !ON.picnic() && base('khyi')[0] === 36.6; }
  POS.khyi = function () { return !yi && yiDay() ? [-99, -99] : null; };
  function yiAt(up) { return function () { return yi ? [yi.x, yi.y - (up || 24)] : null; }; }
  function yiGo() { var k = due('bite'); if (!k) { return false; } yi = { k: k, st: 'grrr', t: 0, x: BKX, y: BKY, d0: dist(BKX, BKY + 14), px: ET.P.x, py: ET.P.y }; sfx('pop'); note(110, 0, .06, .35, 'sawtooth'); note(98, .2, .06, .5, 'sawtooth'); bubble('bite-' + k, yiAt(26), k === 4 ? 2.6 : 1.7); seen0('bite', k); return true; }
  pop({
    self: function () { return !!yiDay() && dist(BKX, BKY + 14) < 32 && ET.P.y > BKY - 4 && yiGo(); },
    tick: function (dt) {
      if (!yi || panel()) { return; } yi.t += dt; var k = 'bite-' + yi.k, d = dist(BKX, BKY + 14), m = M.khyi;
      if (yi.st === 'grrr') {
        if (yi.k === 4) { if (yi.t > 2.6) { yi.st = 'talk'; tell([[k + '-me', herHead], [k + '-ok', yiAt()]], yiHome); } return; }
        if (d > yi.d0 + 9 || d > 46) { yi.st = 'talk'; sfx('ok'); tell([[k + '-ok', yiAt()]], yiHome); }
        else if (yi.t > 1.8) { yi.st = 'jump'; yi.t = 0; }
      } else if (yi.st === 'jump') {
        var x = ET.P.x + (ET.P.x < BKX ? 9 : -9), y = ET.P.y + 1, n = 150 * dt, D = Math.hypot(x - yi.x, y - yi.y); if (D > n && yi.t < .6) { yi.x += (x - yi.x) / D * n; yi.y += (y - yi.y) / D * n; }
        else { yi.st = 'talk'; yi.bit = now(); mem().got.bitten = day(); save(); sfx('no'); tell([[k + '-me', herHead], [k + '-no', yiAt()]], yiHome); }
      } else if (yi.st === 'home' && follow(m, m.path, 66, dt)) { rest(m); yi = null; }
    },
    draw: function (t) {
      if (!yi) { if (yiDay() && near(BKX, BKY)) { var im = pic('yi'), u = STILL ? 0 : Math.max(0, Math.sin(t * 1.1)) * 9; if (im) { View.queue(BKY - 1, function (c) { View.at(c, BKX, BKY); c.drawImage(im, 0, 0, 48, 44, -24, -52 - Math.round(u) + 6, 48, 44); View.world(c); }); } } return; }
      if (yi.st === 'home') { return; } var f = yi.st === 'talk' && yi.t > .4 ? 0 : 1, q = yi.st === 'grrr' || !yi.bit && yi.st === 'talk'; frame(pic('yi'), f, 48, 64, yi.x, yi.y, false, q ? BKY - 1 : yi.y, q ? 8 : yi.st === 'jump' ? 8 : 0);
      if (yi.bit && now() - yi.bit < .8) { View.queue(1e6, function (c) { View.at(c, ET.P.x, ET.P.y - 18); [[-14, -6], [0, -14], [14, -6]].forEach(function (p) { r(c, p[0], p[1], 2, 5, '#fffbe8'); r(c, p[0] - 2, p[1] + 2, 6, 1, '#fffbe8'); }); View.world(c); }); }
    }
  });
  function yiHome() { found('bite')(); if (!yi) { return; } var m = M.khyi, b = base('khyi'); yi.st = 'home'; m.x = yi.x / T - .5; m.y = (yi.bit ? yi.y : BKY + 8) / T - .875; m.path = [[m.x < 42.4 ? m.x : 42.2, 25.6], [38.2, 25.8], b[0] > 0 ? b : [36.6, 26]]; began(); }

  /* ====================================================== 4. the kite with no owner, and what is under the flat stone */
  var fly = null, KX = 52.9 * T, KY = 8 * T;
  function windy() { return ON.windy() && dayTime() && !ON.picnic(); }
  function kiteGo() {
    var k = due('kite'), only = day() === 24, dx = KX - ET.P.x, far = dist(KX, KY) > 230, sx = dx < 0 ? -1 : 1; if (!k && !only) { return false; }
    fly = { k: only ? 0 : k, st: 'fly', t: 0, x0: ET.P.x - sx * 190, y0: ET.P.y - 26, x1: far ? ET.P.x + sx * 200 : KX, y1: far ? ET.P.y - 170 : KY - 4, far: far || only }; if (only) { fly.x1 = ET.P.x + sx * 200; fly.y1 = ET.P.y - 170; mark('kitepass'); } else { mem().got.kiteday = day(); }
    sfx('leaves'); tell([1.1, ['kite-' + (only ? 24 : k) + '-go', herHead]], only ? found('kitepass') : null); return true;
  }
  function landed() { return !!(due('kite') && windy() && mem().got.kiteday === day() && (!fly || fly.st === 'down')); }
  spot('kite', 'Under the stone', 3.2, 1.7, function () { return landed() ? [49, 6.8] : null; }, async function () {
    var k = due('kite'); if (!k) { return; } sfx('page');
    if (k === 1) { tell([['kite-1', herHead]]); seen('kite', 1); return; }
    await card({ quiet: 1, el: function (ca) {
      var p = el('div', 'p9-note p9-child', null, ca), cv; el('div', '', L('kite-' + k).t, p); if (k === 2) { return; } cv = el('canvas', '', null, p); cv.width = k === 3 ? 28 : 18; cv.height = k === 3 ? 50 : 18; cv.style.height = k === 3 ? '27cqh' : 'auto'; if (k === 3) { cv.style.cssText += ';width:auto;max-height:none;margin:-.5em 0 -.4em;aspect-ratio:28/50'; } (function paint(n) {              // the picture may still be on its way
        var im = k === 3 ? pic('kit') : View.img('assets/world/prop-kh-marble-blue.png'), c = cv.getContext('2d'); if (!im) { if (n < 60) { setTimeout(function () { paint(n + 1); }, 80); } return; }
        if (k === 3) { c.drawImage(im, 104, 0, 28, 50, 0, 0, 28, 50); return; } cv.width = im.naturalWidth; cv.height = im.naturalHeight; c.drawImage(im, 0, 0); cv.style.width = im.naturalWidth * 3 + 'px';
      })(0);
    }, body: async function (ui) { await said('kite-' + k); if (ui.over()) { return; } ui.set('kite-' + k + '-me'); say('kite-' + k + '-me'); } });
    seen('kite', k);
  });
  pop({
    self: function () { if (!windy() || fly && fly.st === 'fly') { return false; } return day() === 24 ? !today('kitepass') && kiteGo() : !!due('kite') && mem().got.kiteday !== day() && kiteGo(); },
    tick: function (dt) { if (fly && fly.st === 'fly' && !panel()) { fly.t += dt / (fly.far ? 6.5 : 4.5); if (fly.t >= 1) { fly = fly.k ? { st: 'down', k: fly.k } : null; } } if (fly && !dayTime()) { fly = null; } },
    draw: function (t) { if ((landed() || today('kite') && windy()) && near(KX, KY)) { var im = pic('kite'); shade(KX, KY, 10); View.queue(KY, function (c) { if (!im) { return; } View.at(c, KX, KY); c.save(); c.rotate(1.9); c.drawImage(im, 20, 0, 20, 40, -10, -12, 20, 40); c.restore(); View.world(c); }); if (landed()) { glint(50 * T, 7.4 * T, t); glint(51.2 * T, 7.6 * T, t + .8); } } }
  });
  KH.above(function (c, t) {
    if (!fly || fly.st !== 'fly' || !live() || ET.G.scene !== 'out') { return; } var im = pic('kite'), k = fly.t, x = fly.x0 + (fly.x1 - fly.x0) * k, y = fly.y0 + (fly.y1 - fly.y0) * (fly.far ? k : ease(k)) - Math.sin(k * Math.PI) * (fly.far ? 0 : 46) + (STILL ? 0 : Math.sin(k * 15) * 9 * (1 - k * .6)), lift = 62 * (fly.far ? 1 : 1 - ease(k * 1.6 - .6)), i; if (!im) { return; }
    View.at(c, x, y + lift); View.oval(c, 0, 0, 11, 3, .16); View.at(c, x, y); c.save(); c.rotate(STILL ? .3 : Math.sin(k * 23) * .34 + .25); c.drawImage(im, Math.floor(t * 5) % 2 * 20, 0, 20, 40, -10, -12, 20, 40); c.restore();
    c.fillStyle = 'rgba(247,240,226,.9)'; for (i = 0; i < 30; i++) { c.fillRect(Math.round(-i * 1.4 + Math.sin(i * .3 + t * 5) * 3), Math.round(10 + i * 1.7), 1, 1); } View.world(c);
  });

  /* ====================================================== 5. the well: two ponytails */
  function wellOn() { return due('well') && !(due('ask') && due('can')) && girlFree(); }
  POS.khgirl = function () { if (!girlFree()) { return null; } if (due('can')) { return [CX1 / T - .5, 20.5, 'left']; } return wellOn() ? [3.5, 20.3, 'left'] : null; };
  POS.khsis1 = function (o) { return wellOn() && o.x === 2 ? [71, 21] : null; }; POS.khsis2 = function (o) { return wellOn() && o.x === 4 ? [72, 22] : null; };
  async function wellLook() {
    var k = due('well'), drop = -9, clk = 0; if (!k) { return; } sfx('drip');
    await pick2({ k: 'well-' + k, w: 168, h: 124, vw: 46, vh: 78, after: function (n) { drop = clk; if (k === 2 || n === 'b') { sfx('splash'); } }, pic: function (c, t) {
      clk = t; var w = pic('water'), im = pic('well'), y, a = t - drop < 3 ? 1 - (t - drop) / 3 : 0, wave = k === 2 && a ? Math.round(Math.sin(t * 9) * 2 * a) : 0; c.fillStyle = '#243c54'; c.fillRect(0, 0, 168, 124); if (!w || !im) { return; }
      for (y = 0; y < 72; y++) { c.drawImage(w, 0, y, 80, 1, 44 + (STILL ? 0 : Math.round(Math.sin(y * .34 + t * 1.8) * (.55 + a * 2.6))) + wave, 27 + y, 80, 1); }
      if (a) { [0, .5, 1].forEach(function (d) { var u = (t - drop - d) * 17; if (u > 0 && u < 36) { c.strokeStyle = 'rgba(214,236,240,' + (.6 * a).toFixed(2) + ')'; c.beginPath(); c.ellipse(84, 72, u, u * .55, 0, 0, 7); c.stroke(); } }); }
      c.fillStyle = 'rgba(200,226,232,.35)'; for (y = 0; y < 5; y++) { c.fillRect(56 + (y * 31 + Math.floor(t * 4)) % 52, 36 + y * 12, 7, 1); } c.drawImage(im, 0, 0);
    } });
    seen('well', k);
  }
  spot('well', 'Look into the well', 2.8, 1.8, function () { return wellOn() ? [.6, 20.4] : null; }, wellLook);
  pop({ draw: function (t) { if (wellOn() && near(2 * T, 20 * T)) { glint(2 * T, 19.4 * T, t); } } });

  /* ====================================================== 6. the hat in the wind: along the upper lane to the stream, by the school */
  var hat = null, HY = 13 * T + 13, SEA = 73.7 * T;
  function hatGo() {
    var k = due('hat'); if (!k || !ON.windy()) { return false; } hat = { k: k, st: 'roll', t: 0, x: Math.max(44 * T, ET.P.x - 128), y: HY, lift: 0, gone: 0 }; var m = M.khdad; m.x = (hat.x - 66) / T - .5; m.y = HY / T - .875; m.dir = 'right'; m.moving = true; seen0('hat', k);
    tell([['hat-' + k, function () { var h = head('khdad')(), l = View.cam[0] + 24; return h && [Math.max(l, h[0]), h[1]]; }, 2.4]]); sfx('leaves'); return true;
  }
  function hatCaught() { if (!hat || hat.st !== 'roll') { return; } hat.st = 'mine'; hat.t = 0; sfx('ok'); }
  spot('hat', 'Catch it!', 2.6, 2.4, function () { return hat && hat.st === 'roll' ? [hat.x / T - 1.3, hat.y / T - 1.4] : null; }, hatCaught);
  pop({
    self: function () { return !!due('hat') && ON.windy() && dadFree() && !bike && ET.P.x > 53 * T && ET.P.x < 69 * T && Math.abs(ET.P.y - HY) < 30 && !here('khdad') && hatGo(); },
    tick: function (dt) {
      if (!hat || panel()) { return; } var m = M.khdad, h = hat, to; h.t += dt;
      if (h.st === 'roll') {
        h.x += (70 + Math.sin(h.t * 4) * 18) * dt; h.lift = Math.abs(Math.sin(h.t * 5.2)) * 9; h.y = HY + Math.sin(h.t * 1.7) * 5;
        if (Math.abs(h.x - ET.P.x) < 13 && Math.abs(h.y - ET.P.y) < 15) { hatCaught(); } else if (h.x > SEA) { h.st = 'duck'; h.t = 0; h.x = SEA; h.y = 14.6 * T; sfx('splash'); tell([.5, ['hat-me', herHead]]); }
      }
      if (h.st === 'off') { if (follow(m, m.path, 78, dt)) { rest(m); m.hide = false; if (h.duck) { h.st = 'swim'; } else { hat = null; } } return; } if (h.st === 'swim') { h.y += 7 * dt; if (h.t > 26) { hat = null; } return; }
      to = h.st === 'roll' ? h.x - 62 : h.st === 'duck' ? SEA - 30 : Math.min(ET.P.x - (ET.P.x < m.x * T ? -22 : 22), SEA - 26); var ty = (h.st === 'roll' ? HY : ET.P.y) / T - .875; if (h.st === 'duck') { ty = HY / T - .875; h.y += 6 * dt; }
      if (step(m, to / T - .5, ty, h.st === 'roll' ? 70 : 88, dt) && h.st !== 'roll' && !h.said && !bubs.length) { h.said = 1; m.dir = h.st === 'duck' ? 'right' : m.x * T + 8 < ET.P.x ? 'right' : 'left'; tell([['hat-' + h.k + (h.st === 'duck' ? '-no' : '-ok'), head('khdad')]], function () { found('hat')(); began(); if (!hat) { return; } h.duck = h.st === 'duck'; h.st = 'off'; h.t = 0; m.path = [[m.x, HY / T - .875], [(ET.P.x - 230) / T, HY / T - .875]]; }); }
    },
    draw: function () {
      if (!hat) { return; } var h = hat, im = pic('hat'), m = M.khdad; if (h.st === 'roll') { shade(h.x, h.y, 9); frame(im, STILL ? 0 : Math.floor(h.t * 9) % 4, 28, 28, h.x, h.y + 4, false, h.y + 1, h.lift * 2); }
      else if (h.st === 'mine') { frame(im, 0, 28, 28, ET.P.x + 1, ET.P.y - 14, false, ET.P.y + 1); } else if (h.st === 'off' && !h.duck) { frame(im, 0, 28, 28, m.x * T + 8, m.y * T - 10, false, m.y * T + 15); }
      if (h.st === 'duck' || h.st === 'swim' || h.duck) { frame(pic('duckhat'), 0, 36, 30, h.x, h.y + (STILL ? 0 : Math.round(Math.sin(now() * 2))), false, h.y); }
    }
  });
  function hatEnd() { hat = null; rest(M.khdad); M.khdad.hide = false; }

  /* ====================================================== 7. an orange runs away down Market Street */
  var ball = null, MX = 34.5 * T + 8, MY = 26.4 * T;
  function mum() { var q = man('khmum'); return q && q.x > 30 && q.x < 38 && q.y > 22 && q.y < 27; }
  pop({
    self: function () { if (!due('orange') || ball || !mum() || Math.abs(ET.P.x - 40 * T) > 56 || ET.P.y < 17 * T || ET.P.y > 30.5 * T) { return false; } return orangeGo(); },
    tick: function (dt) {
      if (!ball) { return; } if (!dayTime()) { ball = null; return; } if (panel()) { return; }
      if (ball.st === 'roll') { ball.v *= Math.pow(.62, dt); ball.y += ball.v * dt; ball.a += ball.v * dt / 5; ball.x += Math.sin(ball.a * .5) * 5 * dt; if (ball.y > ball.end || ball.v < 14) { ball.st = 'lie'; } }
      if (ball.st === 'carry' && mum() && !scene && !bubs.length && dist(MX, MY) < 44) { ball.st = 'give'; var k = ball.k; seen0('orange', k); tell([['orange-' + k + '-me', herHead], ['orange-' + k, head('khmum')]], function () { found('orange')(); began(); if (ball) { ball.st = 'eat'; ball.t = now(); } }); }
      if (ball.st === 'eat' && now() - ball.t > 2) { ball = null; }
    },
    draw: function (t) {
      if (!ball) { return; } var im = View.img('assets/world/prop-kh-orange.png'); if (!im) { return; } var P = ET.P;
      if (ball.st === 'roll' || ball.st === 'lie') { shade(ball.x, ball.y, 5); View.queue(ball.y, function (c) { View.at(c, ball.x, ball.y - 3); c.save(); if (ball.st === 'roll' && !STILL) { c.rotate(Math.round(ball.a * 2) / 2 % 6.28); } c.drawImage(im, -4, -6); c.restore(); View.world(c); }); if (ball.st === 'lie') { glint(ball.x + 2, ball.y - 6, t); } return; }
      var sx = P.dir === 'left' ? -7 : P.dir === 'right' ? 7 : 5; View.queue(P.y + (P.dir === 'up' ? -.5 : .5), function (c) { View.at(c, P.x + sx, P.y - 10); c.drawImage(im, -4, -6); View.world(c); });
    }
  });
  function orangeGo() { var k = due('orange'), y = Math.max(16.5 * T, ET.P.y - 84); if (!k) { return false; } ball = { k: k, st: 'roll', x: 40.9 * T, y: y, v: 74, a: 0, end: Math.min(31.5 * T, ET.P.y + 40) }; tell([.7, ['orange-go', herHead]]); return true; }
  spot('orange', 'An orange', 1.8, 1.6, function () { return ball && (ball.st === 'lie' || ball.st === 'roll') ? [ball.x / T - .9, ball.y / T - 1] : null; }, function () { if (ball) { ball.st = 'carry'; sfx('pop'); } });

  /* ====================================================== 8. the television in the noodle shop's window */
  var TVX = 50 * T + 72, TVY = 20 * T - 37.5, TVW = 15, TVH = 11;     // its screen in the picture of the shop
  function snow(c, x, y, w, h, t, n) { c.fillStyle = '#8d959c'; c.fillRect(x, y, w, h); for (var i = 0, f = STILL ? 1 : Math.floor(t * 14); i < n; i++) { var a = Pix.hash(i, f, 7), b = Pix.hash(i, f, 19), e = Pix.hash(i, f, 31); c.fillStyle = e < .45 ? '#e9eef0' : e < .8 ? '#4c545c' : '#c1c8cc'; c.fillRect(x + Math.floor(a * w), y + Math.floor(b * h), Math.min(2 + Math.floor(e * 5), w - Math.floor(a * w)), 1); } }
  var WINDOW = over(TVX - 8, TVY - 10);
  spot('tv', 'The television', 3, 1.5, function () { return due('tv') ? [53.8, 20] : null; }, async function () {
    var k = due('tv'), hit = -9, clk = 0; if (!k) { return; }
    await card({ quiet: 1, name: 'Noodle man', text: 'tv-' + k + 'b', w: 264, h: 204, vw: 47, vh: 84, pic: function (c, t) {
      clk = t; var a = t - hit, j = a < .5 && !STILL ? Math.round(Math.sin(a * 60) * 4 * (1 - a * 2)) : 0, im = pic('tvshow'); c.fillStyle = '#4a3328'; c.fillRect(0, 0, 264, 204); c.fillStyle = '#5e4234'; for (var i = 0; i < 7; i++) { c.fillRect(0, i * 30, 264, 2); } c.fillStyle = '#82592d'; c.fillRect(0, 197, 264, 7); c.save(); c.translate(j, 0);
      if (hit < 0 || a < .5 || !im) { snow(c, 24, 52, 176, 130, t, 700); } else { c.drawImage(im, (k - 1) * 176, 0, 176, 130, 24, 52, 176, 130); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(24, 52 + (t * 40) % 130, 176, 3); if (k === 3 && !STILL) { for (i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e9b9b4' : '#f0dca0'; c.fillRect(24 + (i * 47 + Math.sin(t * 2 + i) * 6 + 200) % 176, 52 + (i * 31 + t * 22) % 128, 2, 2); } } }
      im = pic('tvset'); if (im) { c.drawImage(im, 0, 0); } c.fillStyle = 'rgba(255,255,255,.09)'; for (i = 0; i < 34; i++) { c.fillRect(150 + (i >> 1) - (i >> 2), 54 + i, 22, 1); } c.restore();
    }, buttons: [{ k: 'tv-hit', stay: function () { } }], body: function (ui) {
      say('tv-' + k + 'b'); ui.buttons([{ k: 'tv-hit', stay: async function () { ui.buttons([]); hit = clk; note(120, 0, .2, .12, 'triangle'); note(70, .02, .2, .2, 'triangle'); await wait(700); if (ui.over()) { return; } ui.set('tv-' + k + 'c'); say('tv-' + k + 'c'); ui.buttons([{ t: 'OK', q: 1 }]); } }]);
    } });
    seen('tv', k);
  });
  pop({
    door: 1,
    self: function () { var k = due('tv'); if (!k || mem().got.tvday === day() || dist(TVX - 6, 21 * T) > 62) { return false; } mem().got.tvday = day(); sfx('no'); tell([['tv-' + k + 'a', WINDOW]]); return true; },
    draw: function (t) { if (!due('tv') || !near(TVX, TVY)) { return; } View.queue(20 * T + .4, function (c) { View.at(c, TVX, TVY); snow(c, 0, 0, TVW, TVH, t, 26); View.world(c); }); glint(TVX + 9, TVY - 5, t); }
  });

  /* ====================================================== 9. Auntie Egg's hen. [x, y, who speaks, sits, in front of, turned round] in map units */
  var HEN = [null, [10.4 * T, 34.5 * T, 'khtao'], [2 * T + 13, 20.55 * T, '', 1, 21 * T + 1, 1], [26.9 * T, 33.35 * T, 'khricer', 1, 34 * T + 1, 1], [52.5 * T, 26.45 * T, 'khfilm', 1, 27 * T + 1], [27.5 * T, 24.9 * T, 'khegg', 1, 26 * T + 1],
    [64 * T, 28.35 * T, 'khchess', 1, 29 * T + 1, 1], [10.4 * T, 34.5 * T, ''], [68 * T, 28.1 * T, 'khphoto', 0, 0, 1], [36.9 * T, 38.6 * T, 'khcond', 1, 39 * T + 1]];
  function henNow() { var k = due('hen'), g = mem().got.hen | 0; return k || (today('hen') ? g : 0); }
  function henGo() { var k = due('hen'), h = HEN[k]; if (!k) { return false; } henT = now(); seen0('hen', k); sfx('chirp'); stepAside(h[0], h[2] && head(h[2])() ? (head(h[2])()[0] > h[0] ? -1 : 1) : 1); tell([['hen-' + k + '-me', herHead]].concat(h[2] ? [['hen-' + k, head(h[2])]] : []), function () { found('hen')(); began(); }); return true; }
  var henT = -9;
  spot('hen', 'The hen', 2.4, 2.6, function () { var h = HEN[due('hen')]; return h ? [h[0] / T - 1.2, h[1] / T - .8] : null; }, henGo);
  pop({ draw: function (t) {
    var k = dayTime() && on() ? henNow() : 0, h = HEN[k]; if (!h || !near(h[0], h[1])) { return; } var u = (t * .55) % 5, f = h[3] ? (u > 4 ? 1 : 3) : u < 1.4 && Math.floor(t * 3.4) % 2 ? 2 : u > 4 ? 1 : 0, up = now() - henT; if (STILL) { f = h[3] ? 3 : 0; }
    if (!h[3]) { shade(h[0], h[1], 9); } frame(pic('hen'), f, 30, 28, h[0], h[1], !!h[5], h[4] || h[1], up < .5 && !STILL ? Math.sin(up * 6.28) * 9 : 0);
  } });

  /* ====================================================== 10. the timetable at the halt */
  var TX0 = 31 * T, TY0 = 39 * T;
  POS.khcond = function (o) { return due('time') && !ON.train() && KH.target() !== 'khhalt' && o.x === 34 ? [32.1, 38.35, 'left'] : null; };
  function timeGo() { var k = due('time'); if (!k) { return false; } seen0('time', k); stepAside(TX0, -1); tell([['time-' + k + '-me', herHead], ['time-' + k, head('khcond')]], function () { found('time')(); began(); }); return true; }
  spot('time', 'The timetable', 3, 1.8, function () { return due('time') ? [29.6, 38.6] : null; }, timeGo);
  pop({ draw: function (t) {
    if (!on() || !near(TX0, TY0)) { return; } shade(TX0, TY0, 9); put('board', TX0, TY0); if (!due('time') || ON.train()) { return; } var q = man('khcond'); if (q.x !== 32.1) { return; }
    View.queue(TY0 + 8, function (c) { bit(c, 'cloth', TX0 + 7 + (STILL ? 0 : Math.round(Math.sin(t * 5) * 3)), TY0 - 9 + (STILL ? 0 : Math.round(Math.cos(t * 5) * 2))); }); glint(TX0 - 5, TY0 - 19, t);
  } });

  /* ====================================================== 11. Granny Tao: the small shirt, the slippers, and biscuits after a bite */
  var WX = 4.5 * T, WY = 36 * T - 4, SX = 10 * T + 2, SY = 33 * T + 9, NX = 14.9 * T, NY = 27 * T - 2;
  POS.khtao = function (o) { return due('shirt') && o.y === 33 && !(due('slip')) ? [7.1, 33.7, 'down'] : null; };
  function shirtGo() { var k = due('shirt'); if (!k) { return false; } seen0('shirt', k); tell([['shirt-' + k + '-me', herHead], ['shirt-' + k, head('khtao')]], function () { found('shirt')(); began(); }); return true; }
  spot('shirt', 'The washing', 4.6, 1.8, function () { return due('shirt') ? [2.2, 34.2] : null; }, shirtGo);
  function slipOpen() { var g = mem().got; return (g.slip | 0) < 1 && g.slipAsk && !today('slip') && dayTime() && QUIET.indexOf(day()) < 0; }     // she is looking for it (it may take her some days)
  spot('slip', 'A slipper', 2, 1.8, function () { return slipOpen() && !mem().got.slipFound ? [NX / T - 1, NY / T - .9] : null; }, function () { mem().got.slipFound = day(); save(); sfx('pop'); tell([['slip-find', herHead]]); });
  function tao() {                                                    // true when she had something of her own to say
    var g = mem().got, k; if (!on() || !dayTime()) { return false; } if (g.bitten === day() && !g.biscuit) { g.biscuit = 1; save(); tell([['bite-tao', head('khtao')]], function () { snack = now(); }); return true; }
    if (due('hen') && HEN[due('hen')][2] === 'khtao') { return henGo(); } if (due('shirt')) { return shirtGo(); }
    if (slipOpen() && g.slipFound) { seen0('slip', 1); tell([['slip-back-me', herHead], ['slip-back', head('khtao')]], function () { found('slip')(); began(); }); return true; }
    k = due('slip'); if (k === 2) { seen0('slip', 2); tell([['slip-2', head('khtao')]], found('slip')); return true; }
    if (k === 1 && !g.slipAsk) { g.slipAsk = 1; save(); tell([['slip-1', head('khtao')], ['slip-1-me', herHead]]); return true; } return false;
  }
  var snack = -9;
  pop({
    self: function () { var g = mem().got; return (due('slip') === 2 || due('slip') === 1 && (!g.slipAsk || g.slipFound) || g.bitten === day() && !g.biscuit) && here('khtao') && dist(man('khtao').x * T + 8, man('khtao').y * T + 14) < 58 && tao(); },
    draw: function (t) {
      if (!on()) { return; } var d = day(), g = mem().got; if (d >= 6 && near(WX, WY)) { View.queue(WY - 1, function (c) { View.at(c, WX, WY); View.oval(c, 0, 0, 40, 3, .2); View.world(c); }); put(d >= 15 ? 'tiny' : 'shirt', WX, WY); if (due('shirt')) { glint(WX - 1, WY - 18, t); } }
      if (d >= 11 && near(SX, SY)) { View.queue(SY - 7, function (c) { bit(c, (g.slip | 0) ? 'slippers2' : 'slippers', SX, SY); if ((g.slip | 0) && d >= 20) { var im = pic('kit'); View.at(c, SX + 21, SY + 1); if (im) { c.drawImage(im, 16, 18, 9, 14, 0, -14, 9, 14); } View.world(c); } }); if (due('slip') && !g.slipAsk) { glint(SX, SY - 4, t); } }
      if (slipOpen() && !g.slipFound && near(NX, NY)) { shade(NX, NY, 9); put('egg', NX, NY); glint(NX + 2, NY - 6, t); frame(pic('hen'), STILL || t % 3 > .5 ? 0 : 1, 30, 28, NX + 21, NY + 3, true, NY + 3); }
      if (now() - snack < 2.6) { View.queue(ET.P.y + 1, function (c) { bit(c, 'biscuit', ET.P.x + 5, ET.P.y - 10); }); }
    }
  });

  /* ====================================================== 12. the evening of day 12: ten dark seconds before the film */
  var dark = null;
  function pair() { var b = ET.G.bf; return b && b.scene === 'out' ? [b, b.keeper].filter(Boolean) : []; }      // Daniel waits for her there, with the film man
  function filmHead() { var q = pair()[1]; return q ? [q.x, q.y - 33] : head('khfilm')(); }
  function darkGo() {
    if (dark || !ON.film() || !evening()) { return false; } dark = { t: 0 }; seen0('dark', 1); sfx('dim');
    function at(id, up) { return function () { var h = head(id, up)(); return h || [54 * T, 27 * T]; }; }
    tell([.8, ['dark-1', at('khkid2', 27), 1.6], ['dark-2', at('khgirl'), 2.2], ['dark-3', filmHead, 2.3], ['dark-4', at('khyi'), 1.9]], function () { found('dark')(); began(); if (dark) { dark.end = dark.t; note(120, 0, .05, .4, 'triangle'); } }); return true;
  }
  function called(s) { return !!(window.PickUp && PickUp.done && PickUp.done(s)) || !!s.carry; }
  pop({ tick: function (dt, s) {
    if (dark) { dark.t += dt; if (dark.end && dark.t > dark.end + .7 || dark.t > 13) { dark = null; } return; }
    if (on() && ON.film() && evening(s) && !today('dark') && !called(s) && !panel() && !bubs.length && !scene && t0 && now() - T0 > 3 && dist(54.5 * T, 28 * T) < 120) { darkGo(); }
  } });
  KH.above(function (c) {
    if (!dark || !live() || ET.G.scene !== 'out') { return; } var a = dark.end ? (Math.floor((dark.t - dark.end) * 14) % 2 && dark.t - dark.end < .4 ? .8 : Math.max(0, .5 - (dark.t - dark.end))) : Math.min(1, dark.t * 8), i = 0; if (a <= 0) { return; }
    View.world(c); c.fillStyle = 'rgba(14,16,30,' + a.toFixed(2) + ')'; if (!dark.end) { c.fillRect(52 * T - 8, 24 * T - 66, 92, 62); } View.screen(c); c.fillStyle = 'rgba(12,12,28,' + (a * .74).toFixed(2) + ')'; c.fillRect(0, 0, View.W, View.H);
    if (!dark.end && a > .9) { pl.people.filter(function (q) { return q.id !== 'khfilm' && q.x > 50 && q.x < 62 && q.y > 25 && q.y < 32; }).map(function (q) { return head(q.id, ({ khgirl: 17, khyi: 14, khkid2: 17 })[q.id] || 24)(); }).concat(pair().map(function (q) { return [q.x, q.y - 24]; })).concat(ET.P.dir === 'down' ? [[ET.P.x, ET.P.y - 23]] : []).forEach(function (h) { i++; if (!h || (dark.t * 1.3 + i * .37) % 2 < .14) { return; } View.at(c, h[0], h[1]); [-5, 2].forEach(function (e) { r(c, e, 0, 4, 4, '#f6f2e4'); r(c, e + 1, 1, 2, 2, '#17131a'); }); }); }
    View.world(c);
  });

  /* ====================================================== 13. the pedlar's tray, the two days before the market */
  function trayDay() { return on() && dayTime() && !!S() && DAYS.tray.indexOf(day()) >= 0; }
  POS.khpedlar = function () { return trayDay() ? [55.6, 33.3, 'down'] : null; };
  pl.things.push(Object.defineProperties({ x: 56.7, y: 33 }, { p: { enumerable: true, get: function () { return S() && trayDay() ? 'kh-basket-pole' : 'kh-away'; } }, noBlock: { enumerable: true, get: function () { return !S() || !trayDay(); } } }));
  async function trayGo() {
    var k = due('tray'); if (!k) { return false; }
    await card({ quiet: 1, name: 'The pedlar', text: 'tray-' + k, w: 200, h: 140, vw: 46, vh: 78, pic: function (c, t) { var im = pic('tray'), a = (t * .5) % 1.6; c.fillStyle = '#9a5f3c'; c.fillRect(0, 0, 200, 140); if (im) { c.drawImage(im, 0, 0); } if (!STILL && a < .5) { star(c, 166, 62, a < .12 || a > .38 ? 1 : a < .2 || a > .3 ? 3 : 4); } }, buttons: [], body: function (ui) {
      say('tray-' + k); ui.buttons([{ k: 'tray-' + k + '-me', stay: async function () { ui.buttons([]); ui.set('tray-' + k + '-me'); await said('tray-' + k + '-me'); if (ui.over()) { return; } ui.set('tray-' + k + 'b'); ui.buttons([{ t: 'OK', q: 1 }]); say('tray-' + k + 'b'); } }]);
    } });
    seen('tray', k); return true;
  }

  /* ====================================================== 14. two cans and a string, across the front of the family's house */
  var CX0 = 17.1 * T, CX1 = 23.1 * T, CY = 21 * T + 3, call = null;
  function canOn() { return !!due('can') && girlFree(); }
  function canGo() { var k = due('can'); if (!k || call) { return false; } call = { k: k, t: now() }; seen0('can', k); sfx('clink'); ET.P.dir = 'right'; tell([.4, ['can-' + k + 'a', head('khgirl')], ['can-' + k + 'b', herHead], ['can-' + k + 'c', head('khgirl')]], function () { found('can')(); began(); if (call) { call.end = now(); } }); return true; }
  spot('can', 'A can on a string', 2.4, 1.9, function () { return canOn() && !call ? [CX0 / T - 1.2, 20] : null; }, canGo);
  var girlPos = POS.khgirl; POS.khgirl = function (o) { return call ? [CX1 / T - .5, 20.5, 'left'] : girlPos(o); };
  pop({
    tick: function () { if (call && (call.end && now() - call.end > 2.5 || !dayTime())) { call = null; } },
    draw: function (t) {
      if (!call && !canOn() || !near((CX0 + CX1) / 2, CY, 260)) { return; } var g = man('khgirl'), gx = g.x * T + 8 - 7, gy = g.y * T + 14 - 13, talk = call && !call.end && dist(CX0, CY) < 90, x = talk ? ET.P.x + 6 : CX0, y = talk ? ET.P.y - 19 : CY - 4;
      View.queue(talk ? 21 * T + 12 : 20 * T + 4, function (c) { View.world(c); c.fillStyle = '#efe6d2'; for (var i = 0; i <= 90; i++) { var u = i / 90, s = talk ? Math.sin(u * Math.PI) * 2.5 + (STILL ? 0 : Math.sin(u * 20 - t * 30) * .5) : (1 - Math.pow(1 - u, 1)) * 0 + (u > .82 ? 0 : (CY - 1.5 - (y + (gy - y) * u)) * (1 - ease((u - .55) / .27))) + Math.sin(u * 19) * 1.6 * (u < .8 ? 1 : 0); c.fillRect(Math.round((x + (gx - x) * u) * 2) / 2, Math.round((y + (gy - y) * u + s) * 2) / 2, 1, .5); } });
      put('can', gx, gy + 4, 21 * T + 20); if (talk) { put('can', x, y + 4, ET.P.y + 1); } else { shade(CX0, CY + 2, 5); put('can', CX0, CY + 2); if (!call) { glint(CX0 + 1, CY - 8, t); } }
    }
  });

  /* ---------- the people the map already has: my words first, then theirs ---------- */
  MINE.khtao = tao; MINE.khpedlar = function () { return trayDay() ? trayGo() : false; };
  MINE.khcond = function () { return due('time') ? timeGo() : due('hen') && HEN[due('hen')][2] === 'khcond' ? henGo() : false; };
  MINE.khgirl = function () { if (due('can') && girlFree()) { return false; } if (wellOn()) { return wellLook().then(function () { return true; }); } return false; };
  ['khricer', 'khfilm', 'khegg', 'khchess', 'khphoto'].forEach(function (id) { MINE[id] = function () { var h = HEN[due('hen')]; return h && h[2] === id ? henGo() : false; }; });
  var hooked = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === hooked) { return; } var orig = Visits.person;
    hooked = Visits.person = async function (q) { if (q && S() && live() && MINE[q.id] && await MINE[q.id](q)) { return; } return orig.apply(this, arguments); };
  }

  /* ---------- into the frame ---------- */
  var draw0 = World.draw, lastT = 0, t0 = 0, clean = true;
  function tidy() { if (clean) { return; } clean = true; clearBubs(); if (bike) { bikeEnd(); } kidEnd(); hatEnd(); ball = fly = yi = call = dark = null; Object.keys(M).forEach(function (id) { rest(M[id]); M[id].hide = false; }); Object.keys(pend).forEach(function (id) { found(id)(); }); }
  World.draw = function (c, o) {
    var s = S(), o2 = o; if (!s || !o || !live()) { tidy(); return draw0.call(this, c, o); }
    try {
      var t = now(), dt = Math.min(.05, Math.max(0, t - (lastT || t))), k = s.day + s.phase; lastT = t; hook(); if (k !== tKey) { tidy(); tKey = k; T0 = t; t0 = 1; }
      if (o.scene !== 'out') { bubbles(); return draw0.call(this, c, o); } clean = false;
      if (dayTime(s) && may(1)) { for (var i = 0, dr = atDoor(); i < POPS.length; i++) { if (POPS[i].self && (!dr || POPS[i].door) && POPS[i].self(s, t)) { began(); break; } } }
      POPS.forEach(function (p) { if (p.tick) { p.tick(dt, s, t); } }); bubbles();
      var ppl = (o.people || []).filter(function (p) { return p.x > -200; });
      Object.keys(M).forEach(function (id) { var m = M[id]; if (m.x == null || !m.moving) { return; } ppl.forEach(function (p) { if (p.who === man(id).who && Math.abs(p.x - m.x * T - 8) < 2) { p.moving = true; p.step = m.step; p.dir = m.dir || p.dir; } }); });
      POPS.forEach(function (p) { if (p.people) { ppl = ppl.concat(p.people()); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) { if (o.under) { o.under(cc); } POPS.forEach(function (p) { if (p.draw) { p.draw(t, s); } }); if (spark && t - spark.t < 1.1) { sparkle(t); } View.world(cc); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("September's pop-ups", e); } }
    return draw0.call(this, c, o2);
  };
  // found: a ring of small stars round her
  function sparkle(t) { var u = (t - spark.t) / 1.1; View.queue(1e7, function (c) { View.at(c, spark.x, spark.y); for (var i = 0; i < 8; i++) { var a = i * .785 + u, d = 14 + (STILL ? 14 : ease(u) * 26); star(c, Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d * .8), Math.round(3 * (1 - u))); } View.world(c); }); }

  var START = { bike: bikeGo, ask: askGo, bite: yiGo, kite: kiteGo, hat: hatGo, orange: orangeGo, dark: darkGo };
  API = window.KitePops = {
    auto: false, hold: false, gap: null, err: null, may: may, due: due,
    start: function (id) { return START[id] ? START[id]() : false; }, act: function (id) { var p = pl.spots.filter(function (q) { return q.id === 'pop9-' + id; })[0]; return p && p.act(); }, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); },
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; },
    spots: function () { return pl.spots.filter(function (p) { return p.pop && p.x > -50; }).map(function (p) { return [p.id, p.x, p.y, p.w, p.h]; }); },
    state: function () { return { bubbles: bubs.map(function (b) { return b.e.textContent; }), scene: !!scene, card: !!cardOn, bike: bike && [bike.k, Math.round(bike.x)], kid: kid && kid.st, yi: yi && yi.st, kite: fly && fly.st, hat: hat && hat.st, orange: ball && ball.st, dark: !!dark, call: !!call, n: mem().n, got: mem().got }; }
  };
})();

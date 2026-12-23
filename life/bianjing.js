/* EnglishTown: May's pop-ups, what happens in Bianjing while she walks around (plans/05-may/pop-ups.md is the design).
   Eighteen small things: 1 the parrot, 2 today's piece of the scroll, 3 the fortune teller, 4 the drum that beats the hour, 5 the
   watchman and the lamps, 6 the dish of the night, 7 the camel train, 8 "Mast down!", 9 the cat, 10 the water carriers, 11 the waiters
   who sing, 12 the green leaves, 13 the coloured cord, 14 a young couple, 15 "Is that Daniel?", 16 the ox, 17 the crickets, 18 the tiger.
   Presents, not lessons: no heart is lost, none is on Today's list, she can walk past every one.
   Rules kept in one place: may() below. One starts by itself at a time, ten seconds apart, never while a card, a talk, a lesson,
   a game or an evening scene is open, never when she stands at a door.
   Every word is a row of curriculum/lines/05-popups.csv (pop-m5-<key>): L('cat-1') gives {v: voice, t: text, me: her own words}.
   How: World.draw is wrapped (like life/changan.js). The people who walk are corrected in the frame's own list, the rest is drawn
   with View.queue, and nothing is drawn or worked out for a thing that is off the screen. Things she can tap are people
   (Visits.person) or spots of the place. Pictures: assets/may/pop-*.png (tools/draft/bianjing/popups.py).
   Save: S.pop5 = {n, day, coin, ...}, added when missing. Under ?test=1 nothing starts by itself (BianjingPops.auto = true turns
   it on) and a card answers itself (BianjingPops.hold = true stops that).
   window.BianjingPops: {auto, hold, start(id), close(), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var BJ = window.BJ, pl = window.Places && Places.get && Places.get('bianjing'), Pix = window.Pix;
  if (!pl || !BJ || !Pix || !window.World || !World.draw || !window.View) { return; }
  var MONTH = 5, T = 16, MAY = 'assets/may/', K = '#2a1a12', r = Pix.r;
  var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  var memo = null;   // the save's own object once it is whole, so that asking every frame costs nothing
  function mem() { var s = S() || {}; if (memo && s.pop5 === memo) { return memo; } if (!obj(s.pop5)) { s.pop5 = {}; } ['n', 'day', 'coin', 'dish'].forEach(function (k) { if (!obj(s.pop5[k])) { s.pop5[k] = {}; } }); return (memo = s.pop5); }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id, n) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + (n || 1); save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+' + (n || 1), ET.P.x, ET.P.y - 30); } }
  function panel() { return !!cardOn || !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy || ET.G.mini)); }
  function dayTime(s) { return s.phase === 'tasks'; }
  function evening(s) { return s.phase === 'nap'; }
  function visit(s) { return s.visit | 0; }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k); } } catch (e) {} }
  // the drum and the wooden clappers of Three Songs: who is 'big' or 'tap', v how loud, after so many seconds
  function yard(who, v, after) { try { var M = window.MiniGames; if (M && M.yard && M.yard.now && !window.TEST) { M.lib.Sound.init(); M.yard.now(who, null, v, after || 0); } } catch (e) {} }
  function clapping() { for (var i = 0; i < 26; i++) { yard('tap', .1 + Math.random() * .22, .1 + i * .07 + Math.random() * .08); } }
  function now() { return performance.now() / 1000; }
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  // is a map point (with room round it) on the screen?
  function seen(x, y, m) { m = m || 60; return x > View.cam[0] - m && x < View.cam[0] + View.UW + m && y > View.cam[1] - m && y < View.cam[1] + View.UH + m; }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m5-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); if (l.t && window.Snd && Snd.say) { return Snd.say(l.t, l.v); } }
  function img(n) { return View.img(MAY + n + '.png'); }
  // one frame of a picture that is a sheet: PIC gives the size of a frame and how many stand in a row
  var PIC = { 'pop-parrot': [52, 94, 5], 'pop-scroll': [176, 104, 8], 'pop-dishes': [88, 64, 9], 'pop-camel': [104, 84, 4], 'pop-boat': [132, 116, 1],
    'pop-cat': [64, 44, 5], 'pop-cord': [132, 84, 1], 'pop-ox': [100, 76, 4], 'pop-crickets': [168, 88, 2], 'pop-tiger': [92, 60, 6] };
  function frame(c, n, i, x, y, k) { var im = img(n), p = PIC[n]; if (!im) { return; } k = k || 1; c.drawImage(im, i % p[2] * p[0], (i / p[2] | 0) * p[1], p[0], p[1], x, y, p[0] * k, p[1] * k); }

  /* ---------- paper bubbles, answers to tap, the clock and paper cards ---------- */
  var F = 'var(--et-f-read,Andika,sans-serif)', css = document.createElement('style');
  css.textContent = '.p5-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p5-bub{box-sizing:content-box;position:absolute;transform:translate(-50%,-100%);background:#fbf0d6;color:#2a1a12;border:2px solid #2a1a12;border-radius:7px;box-shadow:0 2px 0 rgba(42,26,18,.55);padding:.2em .6em .25em;font-family:' + F + ';font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,22em);width:max-content;text-align:center;text-wrap:balance;white-space:pre-line}' +
    '.p5-bub.loud{font-size:clamp(15px,4.7cqh,28px);background:#fff3b8}.p5-bub.low{font-size:clamp(12px,3.3cqh,20px);background:#e6dcc8;font-style:italic}.p5-bub.me{background:#fff}' +
    '.p5-bub:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2a1a12;border-bottom:0}' +
    '.p5-bub.un:after{bottom:auto;top:-8px;border:6px solid transparent;border-bottom-color:#2a1a12;border-top:0}' +
    '.p5-ask{position:absolute;left:63%;bottom:17cqh;transform:translateX(-50%);z-index:4;display:flex;gap:10px}' +
    '.p5-clock{position:absolute;left:44%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:3;pointer-events:none;display:flex;align-items:center;gap:8px;background:#f8ecd0;color:#2a1a12;border:2px solid #2a1a12;border-radius:6px;box-shadow:0 3px 0 #2a1a12;padding:3px 12px 3px 6px;font:700 clamp(15px,4.3cqh,26px) ' + F + ';white-space:nowrap}.p5-clock canvas{display:block;image-rendering:pixelated;width:40px;height:40px}' +
    '.p5-strip{position:absolute;left:44%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:3;pointer-events:none;display:flex;align-items:center;gap:10px;width:max-content;max-width:40cqw;background:#f8ecd0;color:#2a1a12;border:2px solid #2a1a12;border-radius:6px;box-shadow:0 3px 0 #2a1a12;padding:5px 12px 5px 5px;font:700 clamp(14px,4.2cqh,26px)/1.2 ' + F + '}.p5-strip canvas{display:block;image-rendering:pixelated;flex:none;height:clamp(60px,23cqh,150px);width:auto;border-radius:3px}.p5-strip div{text-wrap:balance}' +
    '.p5-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(28,20,28,.55);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p5-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,24px);align-items:center;max-width:min(94cqw,1240px);max-height:94cqh;box-sizing:border-box;background:#f8ecd0;color:#2a1a12;border:3px solid #2a1a12;outline:2px solid #b98a4c;outline-offset:-7px;border-radius:6px;box-shadow:0 4px 0 #2a1a12;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:' + F + '}' +
    '.p5-card canvas{display:block;image-rendering:pixelated;border:2px solid #2a1a12;border-radius:4px;flex:none;box-sizing:content-box;height:auto}' +
    '.p5-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:44cqw}.p5-nm{font-weight:700;color:#842620;font-size:clamp(13px,3.6cqh,22px)}.p5-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25;text-wrap:balance}.p5-nm.big{font-size:clamp(22px,7.4cqh,44px);line-height:1}.p5-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px);margin-top:.3em}' +
    '.p5-b{appearance:none;font:700 clamp(15px,4.3cqh,26px)/1.15 ' + F + ';color:#2a1a12;background:#fffaf0;border:2px solid #2a1a12;border-radius:6px;box-shadow:0 3px 0 #2a1a12;padding:.35em .8em;min-height:44px;cursor:pointer;text-align:left;pointer-events:auto}.p5-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2a1a12}.p5-b.q{background:#ecdcb8}' +
    '.p5-paper{position:relative;background:#efd58a;color:#2a1a12;padding:clamp(18px,6cqh,40px) clamp(30px,6cqw,70px);text-align:center;font-family:' + F + ';clip-path:polygon(0 3%,5% 0,12% 2%,20% 0,31% 2%,42% 0,55% 2%,66% 0,78% 2%,90% 0,100% 3%,99% 22%,100% 40%,98.6% 58%,100% 78%,99% 97%,91% 100%,80% 98%,68% 100%,57% 98%,44% 100%,30% 98%,19% 100%,8% 98%,0 100%,1.2% 80%,0 62%,1% 41%,0 20%)}.p5-paper .p5-bs{justify-content:center;margin-top:.8em}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  var lay = null, bubs = [];
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p5-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head, or null when that person has gone. o: {loud, low, many, mute, secs,
  // flip: how tall the speaker is, for a bubble that goes under him when the buttons at the top are in the way}.
  // Only one spoken bubble at a time (many: next to the others); it follows the person and goes away by itself.
  function bubble(k, at, o) {
    o = o || {}; var l = L(k), y = layer(); if (!y || !l.t) { return null; }
    if (!o.many) { bubs.slice().forEach(drop); }
    var e = el('div', 'p5-bub' + (o.loud ? ' loud' : o.low ? ' low' : '') + (l.me ? ' me' : ''), o.two ? l.t.replace(/([!?]) /, '$1\n') : l.t, y), b = { e: e, at: at, end: now() + (o.secs || Math.max(2.8, l.t.split(' ').length * .5 + 1)) }; bubs.push(b);
    if (e.offsetHeight > 0) { var g = document.createRange(); g.selectNodeContents(e); var tw = g.getBoundingClientRect().width, bw = e.getBoundingClientRect().width; if (bw && tw < bw * .8) { e.style.width = Math.ceil(tw * e.offsetWidth / bw) + 4 + 'px'; } }   // two short lines: no wider than they are
    b.flip = o.flip; seat(b);
    if (!o.mute) { say(k); } return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; if (!b.w) { b.w = b.e.offsetWidth; b.h = b.e.offsetHeight; } w = b.w; h = b.h;
    var off = x < -60 || x > y.clientWidth + 60 || t < -80 || t > y.clientHeight + 90; if (off !== b.off) { b.off = off; b.e.style.visibility = off ? 'hidden' : ''; } if (off) { return; }
    x = Math.round(cl(x, w / 2 + 6, y.clientWidth - w / 2 - 6)); var up = strip.el && x + w / 2 > strip.x && x - w / 2 < strip.r ? strip.b + h + 4 : h + (drum.el || x - w / 2 < y.clientWidth * .24 || x + w / 2 > y.clientWidth * .65 ? hudFoot() : 6), un = !!b.flip && t < up && t > 0; if (un !== b.un) { b.un = un; b.e.classList.toggle('un', un); } t = Math.round(un ? t + b.flip * cv.offsetHeight / View.UH + h + 8 : Math.max(up, t)); if (x !== b.x || t !== b.y) { b.x = x; b.y = t; b.e.style.left = x + 'px'; b.e.style.top = t + 'px'; }
  }
  // how far down the hearts and the buttons at the top reach
  var foot = 0, footT = -9; function hudFoot() { var t = now(), st, h = 0; if (t - footT > 2) { footT = t; st = stage().getBoundingClientRect(); document.querySelectorAll('#stage > .hud, #stage > .tools, #stage > .mission-note').forEach(function (e) { var b = e.getBoundingClientRect(); if (b.height && b.top - st.top < 30 && b.height < st.height * .3) { h = Math.max(h, b.bottom - st.top); } }); foot = Math.max(h, 58) + 10; } return foot; }
  function bubbles() { if (!bubs.length) { return; } var t = now(), p = panel(), i; for (i = bubs.length - 1; i >= 0; i--) { if (t > bubs[i].end || p) { drop(bubs[i]); } else { seat(bubs[i]); } } }
  // several lines, one after another: [[key, at, o], ...]; stops when a card or a lesson opens
  async function lines(a) { for (var i = 0; i < a.length; i++) { if (panel()) { return false; } var b = bubble(a[i][0], a[i][1], a[i][2]); if (b) { await wait((b.end - now()) * 1000 - 250); } } return true; }

  // an answer she may tap while the town goes on; it goes away by itself: ask(['no', 'yes'], seconds) -> the key, or null
  var askOn = null;
  function ask(keys, secs, label) {
    return new Promise(function (res) {
      if (askOn) { askOn(null); } var st = stage(), row = el('div', 'p5-ask', null, st), tm;
      function end(v) { if (askOn !== end) { return; } askOn = null; clearTimeout(tm); window.removeEventListener('keydown', key, true); row.remove(); res(v); }
      function key(ev) { var n = +ev.key; if (n >= 1 && n <= keys.length) { ev.preventDefault(); ev.stopPropagation(); row.children[n - 1].click(); } }
      askOn = end; window.addEventListener('keydown', key, true); tm = setTimeout(function () { end(null); }, secs * 1000);
      keys.forEach(function (k) { var b = el('button', 'p5-b', label || L(k).t, row); b.type = 'button'; b.onpointerdown = function (ev) { ev.stopPropagation(); }; b.onclick = function (ev) { ev.stopPropagation(); end(k); }; });
    });
  }

  /* card({name, text: key or keys, pic: fn(c, t), w, h, vw, vh, live, paper, quiet, fixed, buttons: [{k: key | t: text, v, ok, q}]})
     -> the value of the button she taps, null when it was closed. No button given: one "OK". */
  var cardOn = null, cardEnd = null;
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, done = false, raf = 0, t0 = performance.now(), bs = o.buttons || [{ t: 'OK', v: 'ok', ok: true }]; if (!st) { res(null); return; }
      clear(); var G = ET.G, was = G.busy; G.busy = true; sh = el('div', 'p5-shade', null, st); ca = el('div', o.paper ? 'p5-paper' : 'p5-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca), dpr = window.devicePixelRatio || 1, k = Math.floor(Math.min(st.clientWidth * (o.vw || 40) / 100 / o.w, st.clientHeight * (o.vh || 62) / 100 / o.h, 6) * dpr); cv.width = o.w; cv.height = o.h; cv.style.width = o.w * Math.max(1, k) / dpr + 'px';   // a whole number of screen pixels per pixel
        var c = cv.getContext('2d'), paint = function () { c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('pop5 picture', e); } } if (!done && (o.live && !STILL || !paint.n)) { paint.n = performance.now() - t0 > 900; raf = requestAnimationFrame(paint); } }; paint();
      }
      side = o.paper ? ca : el('div', 'p5-side', null, ca); if (o.name) { el('div', 'p5-nm' + (o.big ? ' big' : ''), o.name, side); }
      [].concat(o.text || []).forEach(function (k) { el('div', 'p5-tx', L(k).t, side); });
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } res(v); }
      cardEnd = function () { end(null); };
      var row = el('div', 'p5-bs', null, side), all = [];
      (o.fixed ? bs : shuffle(bs.filter(function (b) { return !b.q; })).concat(bs.filter(function (b) { return b.q; }))).forEach(function (b) {
        var e = el('button', 'p5-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
        e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - t0 < 350 && !window.TEST) { return; } if (b.k) { say(b.k); } end(b.v === undefined ? b.k || b.t : b.v); };
      });
      function key(ev) { var n = +ev.key; ev.stopPropagation(); if (n >= 1 && n <= all.length) { ev.preventDefault(); all[n - 1].click(); } else if (all.length === 1 && /^(Enter| |e|E|Escape)$/.test(ev.key)) { ev.preventDefault(); all[0].click(); } }
      window.addEventListener('keydown', key, true); sh.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      if (o.text && !o.quiet) { (async function () { var a = [].concat(o.text), i; for (i = 0; i < a.length && !done; i++) { await say(a[i]); } })(); }
      if (window.TEST && !API.hold) { var g = bs.filter(function (b) { return b.ok; })[0] || bs[0]; setTimeout(function () { end(g.v === undefined ? g.k || g.t : g.v); }, 20); }
    });
  }
  function clear() { bubs.slice().forEach(drop); if (askOn) { askOn(null); } }

  /* ---------- people of my own, and who may start ---------- */
  var acts = [], movers = [], lastSelf = -99, outT = 0;
  function sheet(id) { return BJ.sheet ? BJ.sheet(id) : 'song-' + id; }
  // somebody of mine: by day a person of the place (she can talk to them), in the evening drawn by frameIn() when night is true
  function actor(id, who, name, voice, tap) { var q = { id: 'pop5-' + id, who: sheet(who), name: name, voice: voice, x: -99, y: -99, dir: 'down', say: ['Hello!'], _p5: tap || null, step: 0, moving: false }; q.o = { who: q.who, x: 0, y: 0, dir: 'down', moving: false, step: 0, seed: 31 + acts.length }; acts.push(q); movers.push(q); pl.people.push(q); return q; }
  function away(q) { q.x = q.y = -99; q.moving = false; }
  function head(q, up) { return function () { return q.x < -50 ? null : [q.x * T + 8, q.y * T + 14 - (up || 33)]; }; }
  function at(x, y) { return function () { return [x, y]; }; }
  function herHead() { return [ET.P.x, ET.P.y - 32]; }
  function think(k) { return bubble(k, herHead, { secs: 3.4 }); }
  function atDoor() { for (var i = 0; i < pl.B.length; i++) { var b = pl.B[i]; if (Math.abs(b.dx * T + 8 - ET.P.x) < 24 && Math.abs(b.dy * T + 10 - ET.P.y) < 18) { return true; } } return false; }
  function may() { return (API.auto || !window.TEST) && !panel() && !bubs.length && !askOn && !run && !tale && !song.on && !flee && now() - lastSelf > 10 && now() - outT > 4 && !atDoor(); }
  function began() { lastSelf = now(); }
  function person(id) { for (var i = 0; i < pl.people.length; i++) { if (pl.people[i].id === id) { return pl.people[i]; } } return null; }
  function thing(p) { return pl.things.filter(function (t) { return t.p === 'bj-' + p || t.p === p; })[0]; }
  // a step towards (x, y) in tiles; true when there
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  function face(q, x, y) { var dx = (x == null ? ET.P.x : x) - (q.x * T + 8), dy = (y == null ? ET.P.y : y) - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // give a spot of the place something to do: it answers only while on(s) says so
  function wire(id, on, act, label) {
    var p = pl.spots.filter(function (q) { return q.id === id; })[0]; if (!p) { return; } var mine = function () { return act(p); }, other = p.act;
    Object.defineProperty(p, 'act', { configurable: true, enumerable: true, get: function () { var s = S(); return s && s.month === MONTH && on(s) ? mine : other; }, set: function (v) { other = v; } }); if (label) { p.label = label; }
  }
  // a spot of my own that follows something: where(s) gives [x, y] in tiles, or null when there is nothing to tap
  function spot(id, label, w, h, where, act) { var p = { id: 'pop5-' + id, w: w, h: h, act: act }; Object.defineProperty(p, 'label', { enumerable: true, get: function () { return typeof label === 'function' ? label() : label; } }); p.name = 'pop5'; ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && s.month === MONTH ? where(s) : null; return q ? q[i] : -99; } }); }); pl.spots.push(p); return p; }
  var run = null;   // the scene that is on now: 'camels', 'mast' or 'watch'

  /* ====================================================== 1. the parrot */
  var BIRD = { x: 27 * T + 8, y: 17 * T, until: 0, hop: 0, last: -99 }, MEI = [29 * T + 8, 15 * T + 4], cage = thing('parrot-cage');
  function parrotOn(s) { return s.day > 9 || (s.day === 9 && (visit(s) >= 1 || evening(s))); }
  function cloth(s) { return evening(s) && s.day <= 11; }
  function parrotLine(d) { return d <= 12 ? 1 : d <= 15 ? 2 : d <= 20 ? 3 : d <= 28 ? 4 : 5; }
  function birdHead() { return [BIRD.x + 7, BIRD.y - 43]; }
  function shout(n) { BIRD.until = now() + 1.9; BIRD.last = now(); sfx('chirp'); bubble('parrot-' + n, birdHead, { loud: 1, secs: 3, flip: 43, two: day() > 12 && day() < 16 }); }
  function parrotTap() {
    var s = S(), n = parrotLine(s.day), m = mem(), got; if (cloth(s)) { bubble('parrot-w', birdHead, { low: 1, secs: 3, flip: 43 }); coin('parrot-w'); return; }
    if (!Array.isArray(m.parrot)) { m.parrot = []; } got = m.parrot.indexOf(n) < 0; if (got) { m.parrot.push(n); } mark('parrot'); shout(n);
    if (got) { coin('parrot-' + n); if (window.Alive && Alive.pop) { setTimeout(function () { Alive.pop(m.parrot.length + ' / 5', BIRD.x, BIRD.y - 56); }, 700); } }
    wait(2700).then(function () { if (!panel()) { bubble('parrot-' + n + 'a', at(MEI[0], MEI[1])); } });   // not awaited: she can walk on while they talk
  }
  wire('parrot', parrotOn, parrotTap, 'Parrot');
  function cageTick(s) {   // before the day he moves in there is no cage; after that I draw it myself, with him in it
    if (!cage) { return; } var on = parrotOn(s), set = window.Town && Town.solid, x = on ? 27 : -99; cage.hidden = on;
    if (cage.x !== x) { cage.x = x; } if (set) { if (on) { set.add('27,16'); } else { set.delete('27,16'); } } ((window.Town && Town.things) || []).forEach(function (t) { if (t !== cage && t.p === cage.p) { t.x = x; t.hidden = on; } });
    // what the neighbour says about him follows the day in places/bianjing.js (parrotDays)
  }
  function parrotTick(s, t) { if (parrotOn(s) && !cloth(s) && t - BIRD.last > 30 && dist(BIRD.x, BIRD.y) < 96 && may()) { began(); shout(parrotLine(s.day)); } }
  function drawParrot(c) { var t = now(), f = 0; if (cloth(S())) { f = 4; } else if (t < BIRD.until) { f = Math.floor(t * 7) % 2 ? 3 : 2; } else if (!STILL && t % 4.3 < .22) { f = 1; } View.at(c, BIRD.x, BIRD.y); frame(c, 'pop-parrot', f, -26, -94); View.world(c); }

  /* ====================================================== 2. today's piece of the scroll */
  function piece(s) { return evening(s) && s.day >= 30 ? 16 : Math.min(15, (Math.max(1, s.day) + 1) >> 1); }
  function scrollPic(n) { return function (c, t) { r(c, 0, 0, 200, 124, '#7a4a2c'); for (var i = 0; i < 5; i++) { r(c, 0, 8 + i * 26, 200, 1, '#5e3620'); } var w = STILL ? 176 : Math.min(176, 20 + Math.round(t * 260)); c.save(); c.beginPath(); c.rect(12, 0, w, 124); c.clip(); frame(c, 'pop-scroll', n - 1, 12, 10); c.restore(); [8, 12 + w].forEach(function (x) { r(c, x - 4, 4, 9, 116, K); r(c, x - 3, 5, 7, 114, '#a8452e'); r(c, x - 3, 5, 2, 114, '#d2785a'); r(c, x - 3, 9, 7, 3, '#e6bd62'); r(c, x - 3, 112, 7, 3, '#e6bd62'); }); }; }
  async function scroll() {
    var s = S(), z = evening(s) ? painter : person('bjp-zhang'), n = piece(s), late = s.day >= 13, v, first = true, text;
    if (evening(s) && s.day < 30) { bubble('scroll-dark', head(z)); return; }
    text = n === 16 ? ['scroll-16'] : ['scroll-' + n, 'scroll-ask'];
    for (;;) {
      v = await card({ name: 'Master Zhang', text: text, w: 200, h: 124, vw: 46, live: first, pic: scrollPic(n), buttons: (n === 16 ? [{ k: 'like', v: 'like', ok: true }] : late ? [{ k: 'yes', v: 'yes', ok: true }, { k: 'no', v: 'no' }] : [{ k: 'like', v: 'like', ok: true }]).concat(first && n < 16 ? [{ k: 'scroll-q', v: 'q', q: 1 }] : []) });
      if (v !== 'q') { break; } first = false; await wait(900); text = ['scroll-name', 'scroll-ask'];
    }
    if (!v) { return; } mark('scroll'); await wait(900); if (z && n < 16) { bubble('scroll-' + v, head(z)); } coin('scroll'); if (n === 16) { coin('scroll-end', 3); }
  }
  var painter = actor('painter', 'zhang', 'Master Zhang', 'ho');
  wire('scroll', function () { return true; }, scroll, 'The long picture');

  /* ====================================================== 3. one sentence about a ring or a river */
  function weekOf(d) { return Math.min(4, (Math.max(1, d) - 1) / 7 | 0) + 1; }
  function coins(c, t) {   // three old coins hop on a red cloth and lie still
    r(c, 0, 0, 120, 78, '#8a5a34'); [14, 34, 56].forEach(function (y) { r(c, 0, y, 120, 1, '#6a4226'); }); r(c, 8, 8, 104, 62, K); r(c, 9, 9, 102, 60, '#b23a2c'); r(c, 12, 12, 96, 54, '#c84a38'); r(c, 14, 14, 92, 50, '#b23a2c'); [[20, 20], [98, 20], [20, 56], [98, 56]].forEach(function (p) { r(c, p[0] - 2, p[1], 6, 2, '#e6bd62'); r(c, p[0], p[1] - 2, 2, 6, '#e6bd62'); });
    [[38, 38, 0], [62, 30, .18], [80, 46, .36]].forEach(function (p, i) { var k = STILL ? 9 : t * 1.5 - p[2], h = k < 0 || k > 3 ? 0 : Math.abs(Math.sin(k * Math.PI)) * [22, 12, 5][Math.min(2, k | 0)], w = h > 2 && Math.floor(t * 14 + i) % 2 ? 4 : 10; Pix.ellipse(c, p[0], p[1] + 9, 9, 3, 'rgba(60,14,10,.45)'); Pix.ellipse(c, p[0], p[1] - h, w, 10, K); Pix.ellipse(c, p[0], p[1] - h, Math.max(2, w - 1), 9, '#c8963c'); Pix.ellipse(c, p[0], p[1] - h - 1, Math.max(1, w - 3), 6, '#e6bd62'); if (w > 5) { r(c, p[0] - 2, p[1] - h - 3, 5, 5, K); r(c, p[0] - 1, p[1] - h - 2, 3, 3, '#b23a2c'); } });
  }
  async function fortune() {
    var q = person('bjp-fortune'), m = mem(), n = weekOf(day()), v; if (m.n.week === n) { bubble('fortune-again', head(q)); return; }
    [0, .5, 1].forEach(function (d) { setTimeout(function () { sfx('coin'); }, 260 + d * 700); });
    v = await card({ name: q ? q.name : 'The fortune teller', text: 'fortune-0', w: 120, h: 78, live: 1, pic: coins }); if (v === null) { return; }
    sfx('page'); await card({ paper: 1, text: 'fortune-' + n, buttons: [{ t: 'Thank you', v: 1, ok: true }] }); m.n.week = n; mark('fortune'); coin('fortune');
  }
  wire('fortune', dayTime, fortune, 'The fortune teller');

  /* ====================================================== 4. the drum tower beats the hour */
  var HOURS = [[8, 9, 10], [11, 12, 1], [2, 3, 4], [6]], drum = { key: -1, hits: [], stick: 0, el: null, end: 0 }, DRUM = [35 * T + 1, 9 * T - 17];
  function part(s) { return evening(s) ? 3 : Math.min(2, visit(s)); }
  function hour(s) { var h = HOURS[part(s)]; return h[(s.day + part(s)) % h.length]; }
  var drummer = actor('drummer', 'm4', 'The drummer', 'bjm4', function () { return drumTap(); });
  function clock(h, secs) {
    var st = stage(), c, a, i; if (drum.el) { drum.el.remove(); } drum.el = el('div', 'p5-clock', null, st); drum.end = now() + secs; drum.part = day() * 10 + part(S()); c = el('canvas', '', null, drum.el); c.width = c.height = 40; c = c.getContext('2d'); el('span', '', L('clock-' + h).t, drum.el);
    Pix.disc(c, 20, 20, 19, K); Pix.disc(c, 20, 20, 18, '#b23a2c'); Pix.disc(c, 20, 20, 15, '#fffaf0'); for (i = 0; i < 12; i++) { a = i * Math.PI / 6; r(c, Math.round(19.5 + Math.sin(a) * 12.5), Math.round(19.5 - Math.cos(a) * 12.5), i % 3 ? 1 : 2, i % 3 ? 1 : 2, K); }
    var hand = function (a, n, w, col) { for (var j = 0; j <= n; j++) { r(c, Math.round(20 - w / 2 + Math.sin(a) * j), Math.round(20 - w / 2 - Math.cos(a) * j), w, w, col); } }; hand(0, 11, 2, K); hand(h * Math.PI / 6, 7, 3, '#b23a2c'); r(c, 19, 19, 3, 3, K);
  }
  function beat(s) { var n = part(s) + 1, i, t = now(); drum.hits.length = 0; for (i = 0; i < n; i++) { drum.hits.push(t + .35 + i * 1.05); yard('big', dist(DRUM[0], DRUM[1]) < 230 ? 1 : .55, .35 + i * 1.05); } clock(hour(s), 2.6 + n * 1.05); setTimeout(function () { if (!panel()) { say('clock-' + hour(s)); } }, 500 + n * 1050); }
  function drumTap() { bubble('clock-q', herHead, { secs: 1.8 }); wait(1500).then(function () { if (!panel()) { beat(S()); mark('drum'); coin('drum'); } }); }
  function drumTick(s) {
    var k = s.day * 10 + part(s), t = now(); if (drum.el && (t > drum.end || panel())) { drum.el.remove(); drum.el = null; }
    if (drum.el && drum.part !== k) { drum.el.remove(); drum.el = null; }
    if (drum.key !== k && t - outT > 2.5) { if (mem().day.drumKey === k) { drum.key = k; } else if (may()) { drum.key = mem().day.drumKey = k; save(); lastSelf = now() - 4; beat(s); } }
    drummer.x = 33; drummer.y = 8.45; drummer.dir = 'right';
  }
  function hit() { var t = now(), i, h; for (i = 0; i < drum.hits.length; i++) { h = t - drum.hits[i]; if (h > -.3 && h < .5) { return h; } } return null; }
  function drawDrum(c) {   // his two sticks, and rings in the air when he hits
    var h = hit(), up = h !== null && h < 0, k = h !== null && h >= 0 ? h / .5 : 0; View.at(c, 33 * T + 8, 8.45 * T + 14);
    [[0, 0], [4, 5]].forEach(function (p, i) { var hi = up || (h === null && i), x = 9 + p[0], y = -26 + p[1]; for (var j = 0; j < 9; j++) { r(c, x + j, y + (hi ? -j : j >> 2), 3, 3, K); r(c, x + j, y + (hi ? -j : j >> 2), 2, 2, '#e8c48a'); } r(c, x + 8, y + (hi ? -10 : 1), 5, 5, K); r(c, x + 9, y + (hi ? -9 : 2), 3, 3, '#d2452f'); });
    if (k > 0 && k < 1) { View.at(c, DRUM[0], DRUM[1]); c.globalAlpha = 1 - k; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, R = 30 + k * 24 + (i % 2) * 6; r(c, Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R * .9), 4, 4, '#ffe7a0'); } c.globalAlpha = 1; } View.world(c);
  }
  wire('big-drum', function () { return true; }, drumTap, 'The big drum');

  /* ====================================================== 5. the watchman and the lamps */
  // the stalls in the order he passes them, the string of lanterns in front of each, and the two that stay open
  var ROUND = [['bj-plums', 72], ['bj-jelly', 68], ['bj-lamb', 63], ['bj-sweets', 58], ['bj-pepper', 62], ['bj-lanterns', 67]].map(function (q) { var b = pl.B.filter(function (x) { return x.id === q[0]; })[0]; return { id: q[0], x: q[1], b: b, out: 0 }; });
  var night = { key: -1, t: 0, leg: 0, on: 0, done: 0, told: 0, fai: 0 }, watchman = actor('watchman', 'guard', 'The watchman', 'bjguard');
  function inMarket() { var x = ET.P.x / T, y = ET.P.y / T; return x > 55 && x < 78 && y > 17 && y < 30; }
  function guards(on) { (pl.crowd || []).forEach(function (p) { if (p[0] === 'guard' && p.x5 === undefined && p[2] === 20) { p.x5 = p[1]; } if (p.x5 !== undefined) { p[1] = on ? p.x5 : -99; } }); }
  function watchStart() { run = 'watch'; night.on = 1; night.leg = 0; night.told = 0; guards(false); watchman.x = Math.min(78, (View.cam[0] + View.UW) / T + 1); watchman.y = 19.15; watchman.dir = 'left'; if (watchman.x < 70) { watchman.x = 78; } mem().day.watch = day(); save(); setTimeout(function () { if (night.on) { yard('tap', .8); yard('tap', .8, .3); bubble('watch-1', head(watchman), { loud: 1, secs: 4 }); } }, 900); }
  function lampsOut(i) { var q = ROUND[i]; if (!q.out) { q.out = now(); sfx('dim'); } }
  function watchTick(dt, s) {
    var k = s.day * 10 + (evening(s) ? 1 : 0), i; if (night.key !== k) { night.key = k; night.t = 0; night.on = 0; night.done = 0; if (run === 'watch') { run = null; } away(watchman); guards(true); for (i = 0; i < 6; i++) { ROUND[i].out = evening(s) && today('watch') ? 1 : 0; } }
    if (!evening(s)) { return; }
    if (!night.on) { if (inMarket() && !today('watch') && !panel() && !S().carry) { night.t += dt; if (may() && (night.t > 75 || (night.t > 12 && today('jelly')))) { began(); watchStart(); } } return; }
    if (panel()) { watchman.moving = false; return; }
    if (night.stop > now()) { face(watchman); return; } if (dist(watchman.x * T + 8, watchman.y * T + 14) < 15 && now() > (night.pass || 0)) {   // she is in his way: he waits a moment, and then he goes round her
      watchman.moving = false; night.held = (night.held || 0) + dt; if (night.held > 1.8) { night.held = 0; night.pass = now() + 2.5; } return;
    }
    var q = watchman, sp = seen(q.x * T, q.y * T, 30) ? 30 : 60;
    var row = night.leg ? 27 : 19.15, by = now() < (night.pass || 0) ? (ET.P.y - 14) / T - .75 : row; if (night.leg !== 1) { q.y += cl(by - q.y, -2.4 * dt, 2.4 * dt); }
    if (night.leg === 0) { for (i = 0; i < 3; i++) { if (q.x < ROUND[i].x + 1.6) { lampsOut(i); } } if (!night.fai && q.x < 65) { night.fai = 1; bubble('watch-2', at(60.4 * T, 15.6 * T)); } if (step(q, 56.4, q.y, sp, dt)) { night.leg = 1; } }
    else if (night.leg === 1) { if (step(q, 56.4, 27, sp, dt)) { night.leg = 2; bubble('watch-1', head(q), { loud: 1, secs: 4 }); } }
    else { for (i = 3; i < 6; i++) { if (q.x > ROUND[i].x + 1.6) { lampsOut(i); } } if (step(q, 79.4, q.y, sp, dt)) { away(q); night.on = 0; night.done = 1; night.fai = 0; run = null; } }
  }
  spot('watchman', 'The watchman', 2.4, 2, function () { return night.on ? [watchman.x - .7, watchman.y - .6] : null; }, function () { night.stop = now() + 3.2; face(watchman); bubble(night.told++ % 2 ? 'watch-4' : 'watch-3', head(watchman)); coin('watch'); });
  function drawLantern(c) {   // the lantern in his hand, and its light
    var q = watchman, s = q.dir === 'left' ? -1 : 1, b = q.moving ? Math.floor(q.step) % 2 : 0; View.at(c, q.x * T + 8, q.y * T + 14); r(c, s * 13 - 1, -34 + b, 3, 14, K); r(c, s * 13 - 6, -22 + b, 13, 15, K); r(c, s * 13 - 5, -21 + b, 11, 13, '#ffcf6a'); r(c, s * 13 - 3, -20 + b, 7, 11, '#fff0b8'); r(c, s * 13 - 5, -21 + b, 11, 2, '#b23a2c'); r(c, s * 13 - 5, -10 + b, 11, 2, '#b23a2c'); View.glow(c, s * 13, -14, 46, '255,205,120', .34); View.world(c);
  }
  // a stall with its lamps out: the same picture again in the colour of the night, over the lit one
  var shades = {};
  function shadeOf(path) { var q = shades[path], im; if (q) { return q; } im = View.img(path); if (!im) { return null; } q = document.createElement('canvas'); q.width = im.naturalWidth; q.height = im.naturalHeight; var c = q.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(30,24,52,.72)'; c.fillRect(0, 0, q.width, q.height); return (shades[path] = q); }
  function drawOut(c, q) {
    var b = q.b, sz = BJ.BLD && BJ.BLD[b.id], sh = shadeOf(MAY + 'bld-' + b.id + '.png'), a = cl((now() - q.out) / .5, 0, 1), i, k; if (!sh || !sz) { return; }
    View.at(c, b.x * T, (b.y + b.h) * T); c.globalAlpha = a; c.drawImage(sh, (b.dx - b.x) * 32 + 16 - sz[2], -sh.height);
    if (q.out > 1 && now() - q.out < 2.6) { k = (now() - q.out) / 2.6; for (i = 0; i < 5; i++) { c.globalAlpha = (1 - k) * .8; Pix.disc(c, 26 + i * 19 + Math.round(Math.sin(k * 5 + i) * 4), -70 - Math.round(k * 34) - (i % 2) * 6, 3 + Math.round(k * 4), '#d8d2dc'); } } c.globalAlpha = 1; View.world(c);
  }

  function pool(c, q) { var a = cl((now() - q.out) / .6, 0, 1); View.at(c, (q.b.x + q.b.w / 2) * T, (q.b.y + q.b.h) * T); c.globalAlpha = a; Pix.ellipse(c, 0, 2, 74, 26, 'rgba(38,28,62,.2)'); Pix.ellipse(c, 0, 0, 62, 18, 'rgba(38,28,62,.22)'); c.globalAlpha = 1; View.world(c); }

  /* ====================================================== 6. the stall that changes its dish */
  var TASTE = ['Sweet', 'Sour', 'Salty', 'Spicy', 'Sweet', 'Cold', 'Hot', 'Bitter', 'Rice dumplings'], SELLER = [70 * T + 8, 16 * T - 2];
  function dishOf(d) { return d === 25 ? 8 : (Math.max(1, d) - 1) % 8; }
  function stallOut() { return !!ROUND[1].out; }
  function dishPic(i) { return function (c, t) { r(c, 0, 0, 112, 100, '#4a2c3c'); for (var y = 0; y < 5; y++) { r(c, 0, y * 14, 112, 1, '#3a2030'); } [16, 96].forEach(function (x) { r(c, x, 0, 1, 6, K); Pix.ellipse(c, x, 14, 8, 9, K); Pix.ellipse(c, x, 14, 7, 8, '#ffcf6a'); Pix.ellipse(c, x, 14, 4, 6, '#fff0b8'); }); Pix.ellipse(c, 56, 48, 48, 34, 'rgba(255,205,130,.16)'); Pix.ellipse(c, 56, 52, 36, 26, 'rgba(255,215,150,.18)'); r(c, 0, 72, 112, 28, K); r(c, 0, 73, 112, 27, '#a8663a'); r(c, 0, 73, 112, 2, '#d29a62'); r(c, 0, 86, 112, 1, '#7a4426'); Pix.ellipse(c, 56, 82, 36, 6, 'rgba(50,20,14,.4)'); frame(c, 'pop-dishes', i, 12, 22 + (STILL ? 0 : Math.round(Math.sin(t * 2.2) * 1))); }; }
  async function jelly() {
    var s = S(), d = s.day, i = dishOf(d), m = mem(), old = m.dish[i], late = d >= 13, v, re, text = 'dish-' + (i + 1), bs; if (!evening(s) || stallOut()) { bubble('dish-day', at(SELLER[0], SELLER[1])); return; }
    if (i === 8) { bs = [{ k: 'dish-sweet', v: 'y', ok: true }, { k: 'dish-salty', v: 'y' }]; }
    else if (!late) { bs = [{ k: 'like', v: 'y', ok: true }]; old = null; }
    else if (old === 'n') { text += 'n'; bs = [{ k: 'no', v: 'n', ok: true }, { k: 'dish-now', v: 'now' }]; }
    else { if (old === 'y') { text += 'y'; } bs = [{ k: 'yes', v: 'y', ok: true }, { k: 'no', v: 'n' }]; }
    v = await card({ name: TASTE[i], big: 1, text: text, w: 112, h: 100, vh: 66, live: 1, pic: dishPic(i), buttons: bs }); if (!v) { return; }
    re = i === 8 ? 'dish-fest' : !late ? ((m.n.jelly | 0) ? 'dish-same' : 'dish-yes') : v === 'now' ? 'dish-now2' : v === 'n' ? 'dish-no' : 'dish-yes';
    if (late && i < 8) { m.dish[i] = v === 'n' ? 'n' : 'y'; } mark('jelly'); await wait(900); bubble(re, at(SELLER[0], SELLER[1])); coin('jelly');
  }
  wire('jelly', function () { return true; }, jelly, 'The dish of the night');
  function drawBoard(c) {   // a small board on a post beside the counter, with tonight's dish on it
    View.at(c, 72 * T + 4, 18 * T + 7); r(c, -3, -20, 6, 21, K); r(c, -2, -19, 4, 19, '#8a5a34'); r(c, -27, -62, 54, 44, K); r(c, -26, -61, 52, 42, '#8a5a34'); r(c, -26, -61, 52, 2, '#b98a4c'); r(c, -23, -58, 46, 36, '#f8ecd0'); r(c, -23, -58, 46, 2, '#e0c896'); var im = img('pop-dishes'); if (im) { c.drawImage(im, dishOf(day()) * 88, 64, 44, 32, -22, -57 + (STILL ? 0 : Math.round(Math.sin(now() * 2.2))), 44, 32); } View.world(c);
  }

  /* ====================================================== 7. the camel train */
  var ROAD = [[4.6, 19], [6.5, 20.4], [26, 20.9], [28, 18.4], [31, 17.7], [53, 17.7], [56, 18.9], [77, 19], [84, 19]], RL = [0], GAP = [0, 44, 104, 164, 226], train = { on: 0, s: 0, look: 0, say: 0 };
  (function () { for (var i = 1; i < ROAD.length; i++) { RL[i] = RL[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]) * T; } })();
  var leader = actor('camelman', 'm2', 'The camel man', 'bjm2', function () { return camelTap(); }), beasts = [1, 2, 3, 4].map(function () { return { x: 0, y: 0, dx: 1, a: 0 }; }), lead = { x: 0, y: 0, dx: 1, a: 0 };
  function onRoad(d, p) { var i = 1; p.a = cl(d / 26, 0, 1); d = Math.max(0, d); while (i < ROAD.length - 1 && RL[i] < d) { i++; } var k = Math.min(1, (d - RL[i - 1]) / (RL[i] - RL[i - 1])), a = ROAD[i - 1], b = ROAD[i]; p.x = (a[0] + (b[0] - a[0]) * k) * T + 8; p.y = (a[1] + (b[1] - a[1]) * k) * T + 14; p.dx = b[0] < a[0] ? -1 : 1; }
  function trainStart() {   // the leader comes in from just outside the left edge of the screen, or out of the gate
    var x = (View.cam[0] - 24) / T, d = 0; while (d < RL[5]) { onRoad(d, lead); if (lead.x / T >= x) { break; } d += 16; } train = { on: 1, s: Math.max(0, d), look: 0, say: 0, step: 0, t: 0 }; run = 'camels'; mem().day.camels = day(); save(); for (var i = 0; i < 9; i++) { setTimeout(function () { if (train.on) { sfx('bell'); } }, i * 900); }
  }
  function trainEnd() { train.on = 0; away(leader); if (run === 'camels') { run = null; } }
  function inWay(p, a, b) { return ET.P.x > p.x - a && ET.P.x < p.x + b && Math.abs(ET.P.y - p.y) < 8; }
  function trainTick(dt) {
    if (!train.on) { return; } if (panel()) { leader.moving = false; return; } var i, stop = inWay(lead, 0, 22), last = beasts[3], go; train.t += dt;
    for (i = 0; i < 4; i++) { if (inWay(beasts[i], -20, 34)) { stop = true; } }
    if (!train.look && last.a === 1 && Math.abs(last.x - ET.P.x) < 26 && Math.abs(last.y - ET.P.y) < 70) { train.look = now() + 2.6; sfx('bell'); if (day() === 15 || day() === 16) { setTimeout(function () { bubble('scroll-8', at(ET.P.x + 60, ET.P.y - 50)); }, 700); } }
    go = !stop && now() > train.look && now() > (train.hold || 0); if (go) { train.s += 30 * dt; train.step += 30 * dt; }
    onRoad(train.s, lead); leader.x = (lead.x - 8) / T; leader.y = (lead.y - 14) / T; leader.dir = 'right'; leader.moving = go; leader.step = train.step / 6; for (i = 0; i < 4; i++) { onRoad(train.s - GAP[i + 1], beasts[i]); if (train.s < GAP[i + 1]) { beasts[i].a = 0; } }
    if (!train.say && seen(lead.x, lead.y, -30)) { train.say = 1; bubble('camel-1', head(leader), { loud: 1 }); }
    if (train.t > 8 && last.a === 1 && last.x > View.cam[0] + View.UW + 40 || train.t > 5 && !beasts.some(function (b) { return seen(b.x, b.y, 200); }) || train.s > RL[8] + 200) { trainEnd(); }
  }
  function camelTap() { train.hold = now() + 2.8; train.blink = now(); sfx('bell'); bubble((mem().n.camels | 0) % 2 ? 'camel-3' : 'camel-2', head(leader)); mark('camels'); coin('camels'); }
  spot('camel', 'Camel', 3, 2, function () { if (!train.on) { return null; } var b = null, bd = 60, i, d; for (i = 0; i < 4; i++) { d = beasts[i].a === 1 ? dist(beasts[i].x, beasts[i].y) : 999; if (d < bd) { bd = d; b = beasts[i]; } } return b ? [b.x / T - 1.5, b.y / T - 1.2] : null; }, camelTap);
  function drawCamel(c, i) {
    var b = beasts[i], t = now(), go = now() > train.look && leader.moving, f = go ? Math.floor(train.step / 9 + i) % 4 : 0, turn = i === 3 && t < train.look; View.at(c, b.x, b.y); c.globalAlpha = b.a; c.save(); c.scale(b.dx > 0 ? -1 : 1, 1); if (i === 0 || i) { r(c, -76, -46, 30, 1, '#5e3a24'); } frame(c, 'pop-camel', (i % 3) * 4 + f, -52, -82 + (go && f % 2 ? 1 : 0)); if (t - (train.blink || -9) < .5 || (turn && t % 1.2 < .15)) { r(c, -45, -72, 5, 3, '#d29a5e'); r(c, -45, -70, 5, 1, K); } c.restore(); c.globalAlpha = 1; View.world(c);
  }
  // she can't walk through a camel: the road is really full
  var free0 = World.free; World.free = function (sc, x, y) { if (train.on && sc === 'out') { for (var i = 0; i < 4; i++) { var b = beasts[i]; if (b.a > .5 && Math.abs(x - b.x) < 20 && Math.abs(y - b.y) < 5 && !(Math.abs(ET.P.x - b.x) < 20 && Math.abs(ET.P.y - b.y) < 5)) { return false; } } } return free0.apply(this, arguments); };

  /* ====================================================== 8. "Mast down!" */
  var boat = { on: 0, y: 0, t: 0, mast: 0, say: 0, help: 0 }, BX = 607, STOP = 711, lean = 0;
  function onBridge() { var x = ET.P.x / T, y = ET.P.y / T; return x > 31.5 && x < 45 && y > 30 && y < 40.6; }
  function crowdOnBridge() { return ['bjp-zhang', 'bjp-bridge', 'bjp-couple'].map(person).filter(Boolean); }
  function mastStart() { boat = { on: 1, y: 822, t: 0, mast: 0, say: 0, help: 0, a: 1, cheer: 0, sway: 0 }; run = 'mast'; mem().day.mast = day(); save(); mastPlay(boat); }
  function boatman() { return boat.on ? [BX + 14, boat.y - 34] : null; }
  async function mastPlay(b) {
    var who = crowdOnBridge(), z = who[0], a = who[1] || z, w = who[2] || z, live = function () { return b.on && b === boat; }; await wait(1500); if (!live()) { return; }
    bubble('mast-1', head(a), { loud: 1, secs: 2.6 }); ask(['mast-me'], 8).then(function (v) { if (v && live()) { b.help = 1; bubble('mast-me', herHead, { many: 1, secs: 2.2 }); coin('mast'); } });
    await wait(2300); if (live()) { bubble('mast-2', head(w), { loud: 1, many: 1, secs: 2.6 }); } await wait(1900); if (live()) { bubble('mast-3', head(a), { loud: 1, many: 1, secs: 2.2 }); } await wait(1700); if (!live()) { return; }
    bubble('mast-4', boatman, { many: 1, secs: 1.9 }); b.sway = now(); await wait(2200); if (!live()) { return; } bubble('mast-5', boatman, { secs: 2 }); await wait(1300); if (!live()) { return; }
    b.fall = now(); sfx('leaves'); await wait(1500); if (!live()) { return; } sfx('splash'); b.go = 1; await wait(500); if (!live()) { return; } b.cheer = now() + 3.2; clapping(); if (b.help) { bubble('mast-6', boatman, { secs: 2.6 }); }
  }
  function mastTick(dt) {
    var b = boat, want = 0; if (b.on) {
      if (!panel()) { b.t += dt; if (!b.go) { b.y += (STOP - b.y) * Math.min(1, dt * .75); } else { b.y -= 17 * dt * Math.min(1.6, .4 + (now() - b.fall) * .3); b.a = cl((b.y - 640) / 22, 0, 1); } }
      if (b.fall) { b.mast = cl((now() - b.fall) / 1.2, 0, 1); } want = b.a > .4 && onBridge() ? 1 : 0; if ((b.go && b.y < 640 && now() > b.cheer) || b.t > 40 || dist(BX, 600) > 260) { b.on = 0; if (run === 'mast') { run = null; } }
    }
    lean += (want - lean) * Math.min(1, dt * 1.6); if (lean < .004) { lean = 0; }
  }
  // while the boat is there the picture leans down a little, so she sees the water over the rail
  var cam0 = World.camera; World.camera = function (sc, P) { var q = cam0.apply(this, arguments); if (lean && sc === 'out' && window.Town && Town.place === 'bianjing') { var y = Math.min((Town.OH || 45) * T - View.UH, P.y - 52, q[1] + 64); if (y > q[1]) { q[1] = Math.round(q[1] + (y - q[1]) * lean); } } return q; };
  function drawBoat(c) {
    var b = boat, t = now(), bob = STILL ? 0 : Math.round(Math.sin(t * 2)), k = b.mast * b.mast, sw = b.sway && !b.fall && t - b.sway < 2 ? Math.round(Math.sin((t - b.sway) * 14) * 3) : 0, i, x, y, L0 = 104; View.at(c, BX, b.y); c.globalAlpha = b.a;
    // the mast stands in front of the cabin; going down it swings back over the roof toward the stern
    var up = function () { var h = Math.round(L0 * (1 - k * 1.62)); if (h >= 0) { for (i = 0; i < h; i++) { x = Math.round(sw * i / L0); y = -84 - i + bob; r(c, x - 3, y, 7, 1, K); r(c, x - 2, y, 5, 1, '#a8683c'); r(c, x - 2, y, 2, 1, '#cf9560'); } r(c, sw - 6, -84 - h + bob, 13, 4, K); r(c, sw - 5, -83 - h + bob, 11, 2, '#e6bd62'); if (k < .5) { r(c, sw + 4, -84 - h + 6 + bob, 20, 10, K); r(c, sw + 4, -84 - h + 7 + bob, 19, 8, '#c84a38'); [-1, 1].forEach(function (s) { for (i = 0; i < 26; i++) { r(c, Math.round(s * i * 1.7), Math.round(-84 - h + i * h / 26) + bob, 2, 3, '#7a5a3a'); } }); } } else { for (i = 0; i < -h; i++) { r(c, -3, -84 + i + bob, 7, 1, K); r(c, -2, -84 + i + bob, 5, 1, '#a8683c'); r(c, -2, -84 + i + bob, 2, 1, '#cf9560'); } r(c, -6, -84 - h + bob, 13, 5, K); r(c, -5, -83 - h + bob, 11, 3, '#e6bd62'); } };
    if (k < .62) { up(); } frame(c, 'pop-boat', 0, -66, -114 + bob); if (k >= .62) { up(); }
    c.globalAlpha = 1; View.world(c);
    Actors.draw(c, sheet('m4'), BX + 15, b.y - 11 + bob / 2, manO(b)); View.world(c);
  }
  var mo = { dir: 'up', moving: false, step: 0, seed: 77, noShadow: true };
  function manO(b) { mo.dir = b.fall && !b.go ? 'left' : b.sway && !b.fall ? 'down' : 'up'; mo.moving = !!b.fall && !b.go; mo.step = now() * 6; return mo; }
  /* ====================================================== 9. the cat on the rice sack */
  var sack = thing('cat-sack'), CAT = [31 * T, 43 * T];
  function fishNight(s) { return evening(s) && dishOf(s.day) === 5; }
  function catTap() { var s = S(); if (fishNight(s)) { think('cat-no'); coin('cat-no'); return; } sfx('meow'); think('cat-' + ((s.day - 1) % 5 + 1)); mark('cat'); coin('cat'); }
  wire('cat', function () { return true; }, catTap, 'The cat');
  spot('cat2', 'The cat', 1.2, 1.2, function (s) { return fishNight(s) && !stallOut() ? [66.8, 17.9] : null; }, function () { sfx('meow'); think('cat-stall'); coin('cat-stall'); });
  function drawCat(c) { var t = now(), f = fishNight(S()) ? 3 : STILL ? 0 : t % 13 > 12.2 ? 2 : t % 4.6 < .28 ? 1 : 0; View.at(c, CAT[0], CAT[1]); frame(c, 'pop-cat', f, -31, -42); View.world(c); }
  function drawCat2(c) { var up = !STILL && now() % 3.4 < .3 ? 1 : 0; View.at(c, 67.4 * T, 18 * T + 9); View.oval(c, -2, 0, 14, 3, .3); frame(c, 'pop-cat', 4, -30, -42 - up); View.world(c); }

  /* ====================================================== 10. the two water carriers */
  // both walk by one clock, each on his own street, and meet at the well with the same quarrel. The clock stops while she stands in the way
  var WAY = [[[28.6, 25.1], [28, 23.4], [27.6, 21.2], [15, 20.4]], [[29.9, 25.6], [30.6, 27.6], [33, 28.15], [44.6, 28.15]]], TURN = 62;
  var wang = person('bjp-wang'), carrier = actor('carrier', 'm2', 'A water carrier', 'bjm2', function () { bubble('well-4', head(carrier)); }), haul = { off: 0, t: 30, said: -99, quarrel: -99 }, tmp = [0, 0, 0];
  if (wang) { movers.push(wang); wang.step = 0; }
  WAY.forEach(function (p) { p.len = [0]; for (var i = 1; i < p.length; i++) { p.len[i] = p.len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); } });
  function along(p, u, out) { var d = cl(u, 0, 1) * p.len[p.len.length - 1], i = 1, k; while (i < p.length - 1 && p.len[i] < d) { i++; } k = (d - p.len[i - 1]) / (p.len[i] - p.len[i - 1]); out[0] = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k; out[1] = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k; return out; }
  // where in his walk: out, a rest at the far end, back, a rest at the well
  function pace(t) { return t < 26 ? t / 26 : t < 29 ? 1 : t < 55 ? 1 - (t - 29) / 26 : 0; }
  function wouldHit(q, p, t) { along(p, pace((t + .5) % TURN), tmp); var x = tmp[0] * T + 8, y = tmp[1] * T + 14, d = dist(x, y); return d < 17 && d < dist(q.x * T + 8, q.y * T + 14); }
  function carriersTick(dt, s) {
    if (!wang) { return; } if (!dayTime(s)) { away(carrier); wang.x = 28; wang.y = 25; return; }
    var t = haul.t, stop = panel() || wouldHit(wang, WAY[0], t) || wouldHit(carrier, WAY[1], t), tt = now(), i, q, x, y, dx, dy, well = pace(t) === 0;
    if (stop && !panel() && !bubs.length && tt - haul.said > 9) { haul.said = tt; bubble('well-3', head(wouldHit(carrier, WAY[1], t) ? carrier : wang)); }
    if (!stop) { haul.t = t = (t + dt) % TURN; }
    for (i = 0; i < 2; i++) { q = i ? carrier : wang; along(WAY[i], pace(t), tmp); x = tmp[0]; y = tmp[1]; if (!i) { haul.off += ((train.on && y < 22.4 && x < 27.4 ? -1.5 : 0) - haul.off) * Math.min(1, dt * 2); y += haul.off; }   /* he steps aside for the camels */ dx = x - q.x; dy = y - q.y; q.moving = !stop && Math.abs(dx) + Math.abs(dy) > .0005; if (q.moving && Math.abs(dx) < 2) { q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.step += Math.hypot(dx, dy) * T / 6; } q.x = x; q.y = y; if (well) { q.dir = i ? 'left' : 'right'; } }
    if (well && t < TURN - 5 && tt - haul.quarrel > 50 && dist(29 * T, 26 * T) < 120 && may()) { haul.quarrel = tt; began(); lines([['well-1', head(wang), { loud: 1, secs: 2.4 }], ['well-2', head(carrier), { loud: 1, secs: 2.6 }]]); }
  }
  function wangTap(q) { var m = mem(), n = m.n.wang | 0; face(q); bubble('wang-' + (n % 3 + 1), head(q)); m.n.wang = n + 1; coin('wang'); save(); }
  function drawPole(c) {   // his pole and two buckets, like Old Wang's
    var q = carrier, b = q.moving ? Math.floor(q.step) % 2 : 0, i, x; View.at(c, q.x * T + 8, q.y * T + 14); r(c, -26, -37 + b, 52, 4, K); r(c, -25, -36 + b, 50, 2, '#b57c46'); for (i = 0; i < 2; i++) { x = i ? 21 : -22; r(c, x - 3, -33 + b, 1, 14, '#e8d08a'); r(c, x + 3, -33 + b, 1, 14, '#e8d08a'); r(c, x - 6, -20 + (b ^ i), 13, 12, K); r(c, x - 5, -19 + (b ^ i), 11, 10, '#b05a3f'); r(c, x - 5, -19 + (b ^ i), 11, 2, '#a9bfa6'); r(c, x - 5, -14 + (b ^ i), 11, 1, '#612c22'); } View.world(c);
  }

  /* ====================================================== 11. the waiters sing the orders */
  var waiter = actor('waiter', 'clerk', 'A waiter', 'wong', function () { if (!song.on && now() - song.last > 6) { sing(S()); } else { bubble('order-' + song.n, head(waiter)); } }), song = { on: 0, last: -99, n: 1, clock: 0 }, BO = [44 * T + 8, 25 * T - 4], GATE = [37.4, 27.55], HATCH = [42.9, 27.55];
  function pay(id) { if (today(id)) { return; } mark(id); var s = S(); s.coins = (s.coins | 0) + 1; save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+1', ET.P.x, ET.P.y - 30); } }
  async function sing(s) {
    var m = mem(), k = m.n.orders = (m.n.orders | 0) + 1, n = s.day >= 26 && k % 2 ? 6 : (k + s.day) % 5 + 1, wrong = k % 3 === 2, v; song.on = 1; song.last = now(); song.n = n; face(waiter, BO[0], BO[1]);
    if (await lines([['order-' + n, head(waiter), { loud: 1, secs: 3.4 }], ['order-' + n + (wrong ? 'x' : 'b'), at(BO[0], BO[1]), { loud: 1, secs: 3.2 }]]) && wrong) {
      song.on = 2; v = await ask(['help'], 6, 'Help'); if (v && !panel()) { bubble('order-' + n + 'm', herHead, { secs: 3.2 }); await wait(3000); if (!panel()) { bubble('order-ok', at(BO[0], BO[1])); pay('orders'); } }
    }
    song.on = 0; song.last = now();
  }
  function waiterTick(dt, s) {
    var q = waiter; if (!dayTime(s)) { away(q); return; } if (q.x < 0) { q.x = GATE[0]; q.y = GATE[1]; }
    if (panel() || song.on) { q.moving = false; return; } if (dist(q.x * T + 8, q.y * T + 14) < 16 && Math.sign(ET.P.x - q.x * T - 8) === (song.back ? -1 : 1)) { q.moving = false; return; }
    if (song.clock > 0) { song.clock -= dt; q.moving = false; if (song.clock <= 0) { song.back = !song.back; } return; }
    var to = song.back ? GATE : HATCH; if (step(q, to[0], to[1], 26, dt)) { song.clock = 3; q.dir = song.back ? 'down' : 'up'; }
    if (now() - song.last > 40 && dist(40 * T, 27 * T) < 110 && may()) { began(); sing(s); }
  }
  function drawTray(c) {   // a tray held up high, and notes in the air while he sings
    var q = waiter, s = q.dir === 'left' ? -1 : 1, b = q.moving ? Math.floor(q.step) % 2 : 0, t = now(), i, k; View.at(c, q.x * T + 8, q.y * T + 14); r(c, s * 14 - 11, -41 + b, 23, 4, K); r(c, s * 14 - 10, -40 + b, 21, 2, '#b57c46'); r(c, s * 14 - 8, -47 + b, 8, 6, K); r(c, s * 14 - 7, -46 + b, 6, 4, '#a8c4a6'); r(c, s * 14 + 1, -47 + b, 8, 6, K); r(c, s * 14 + 2, -46 + b, 6, 4, '#c23a2e'); r(c, s * 14 - 2, -37 + b, 4, 10, K); r(c, s * 14 - 1, -37 + b, 2, 9, '#a87048');
    if (song.on === 1 && !STILL) { for (i = 0; i < 3; i++) { k = (t * .7 + i * .33) % 1; c.globalAlpha = 1 - k; var x = -18 + i * 16 + Math.round(Math.sin(k * 6 + i) * 4), y = -56 - Math.round(k * 30); r(c, x, y, 5, 4, K); r(c, x + 4, y - 9, 1, 10, K); r(c, x + 4, y - 9, 4, 2, K); } c.globalAlpha = 1; } View.world(c);
  }

  /* ====================================================== 12. green leaves on every door (the city itself hangs them up) */
  var leafAt = [0, 0, null], leafT = -9;
  var leafSeen = null, leafAsk = -9; function leafDoor() { var t = now(); if (t - leafAsk > .12) { leafAsk = t; leafSeen = leafFind(); } return leafSeen; }
  function leafFind() { for (var i = 0; i < pl.B.length; i++) { var b = pl.B[i], S0 = BJ.BLD && BJ.BLD[b.id]; if (!b.open || !S0) { continue; } var w = S0[0], h = S0[1], x = b.dx * T + 8 + (h < 140 ? -w * .18 : 13.5), y = b.dy * T + 9; if (Math.abs(ET.P.x - x) < 13 && Math.abs(ET.P.y - y) < 15) { leafAt[0] = ET.P.x / T - .5; leafAt[1] = ET.P.y / T - .5; leafAt[2] = b; leafAt.x = x; leafAt.y = y; return leafAt; } } return null; }
  spot('leaf', 'Green leaves', 1, 1, function (s) { return s.day >= 25 ? leafDoor() : null; }, function () { var b = leafAt[2], m = mem(); leafT = now(); leafAt.fx = leafAt.x; leafAt.fy = leafAt.y; sfx('leaves'); if (b && b.id === 'drhu') { bubble('leaf-1', at(b.dx * T + 8, b.dy * T - 6)); } else { think(day() >= 26 && !today('leaf') ? 'leaf-3' : 'leaf-2'); } m.day.leaf = day(); coin('leaf'); save(); });
  function drawLeaf(c) { var k = (now() - leafT) / 1.5; View.at(c, leafAt.fx, leafAt.fy); for (var i = 0; i < 6; i++) { c.globalAlpha = 1 - k; r(c, Math.round(-9 + i * 4 + Math.sin(k * 7 + i) * 6), Math.round(-44 + k * 40 + i % 3 * 5), 5, 3, i % 2 ? '#5b8a43' : '#7fae58'); } c.globalAlpha = 1; View.world(c); }

  /* ====================================================== 13. the coloured cord */
  var girl = actor('cordgirl', 'kid2', 'A little girl', 'bjkid2', function () { return cord(); });
  function cordTick(s) { var on = dayTime(s) && (s.day === 25 || s.day === 26); if (!on) { if (girl.x > 0) { away(girl); } return; } if (girl.x < 0) { girl.x = 30.3; girl.y = 26.6; } if (dist(girl.x * T + 8, girl.y * T + 14) < 60) { face(girl); if (!today('cordCall') && may()) { began(); mem().day.cordCall = day(); bubble(cordHas() ? 'cord-5' : 'cord-1', head(girl, 27)); } } }
  function cordHas() { return !!mem().n.cord; }
  async function cord() {
    if (cordHas()) { bubble(S().day === 26 && mem().day.cord !== 26 && !today('cord5') ? (mem().day.cord5 = 26, 'cord-5') : 'cord-4', head(girl, 27)); return; }
    var v = await card({ name: 'A little girl', text: ['cord-2', 'cord-3'], w: 132, h: 84, vw: 42, pic: function (c) { frame(c, 'pop-cord', 0, 0, 0); }, buttons: [{ t: 'Thank you!', v: 1, ok: true }] }); if (!v) { return; } mark('cord'); coin('cord'); bubble('cord-4', head(girl, 27));
  }

  /* ====================================================== 14. a young couple with a roll of paper */
  var QING = person('bjp-qing'), MING = person('bjp-ming'), COUPLE = { 5: ['a', 'b', 'c'], 10: ['a', 'b'], 15: ['a', 'b'], 24: ['a', 'b'] }, pair = { x: 19, to: 19.7, wait: 0 };
  if (QING && MING) { movers.push(QING, MING); QING.step = MING.step = 0; [[QING, 'A young woman', QING.name], [MING, 'A student', MING.name]].forEach(function (q) { Object.defineProperty(q[0], 'name', { enumerable: true, configurable: true, get: function () { return day() < 20 ? q[1] : q[2]; } }); }); }
  function pairTick(dt, s) {
    if (!QING || !MING) { return; } var L0 = COUPLE[s.day], on = dayTime(s) && !!L0, d; if (!on) { QING.x = MING.x = -99; QING.moving = MING.moving = false; return; } if (QING.x < 0) { QING.x = pair.x; QING.y = MING.y = 9.4; MING.x = pair.x - 1.3; }
    d = dist(QING.x * T, QING.y * T + 14);
    if (d < 74 && !today('couple') && may()) { mem().day.couple = s.day; began(); coin('couple' + s.day); pair.wait = 9; QING.dir = 'left'; MING.dir = 'right'; if (MING.x > QING.x) { QING.dir = 'right'; MING.dir = 'left'; } lines(L0.map(function (k, i) { return ['couple-' + s.day + k, head(k === 'b' ? MING : QING)]; })); }
    if (panel() || d < 30 || pair.wait > 0) { pair.wait -= dt; QING.moving = MING.moving = false; if (d < 30 && !bubs.length) { face(QING); face(MING); } return; }
    if (step(QING, pair.to, 9.4, 15, dt)) { pair.to = pair.to > 18 ? 17 : 19.7; pair.wait = 4; } d = QING.x > MING.x ? 1.2 : -1.2; if (Math.abs(QING.x - MING.x) > 1.25 || Math.sign(d) !== Math.sign(pair.to - QING.x)) { step(MING, QING.x - Math.sign(pair.to - QING.x || 1) * 1.2, 9.55, 21, dt); } else { MING.moving = false; }
  }
  function drawRoll(c) { var q = MING, s = q.dir === 'left' ? -1 : 1, b = q.moving ? Math.floor(q.step) % 2 : 0; View.at(c, q.x * T + 8, q.y * T + 14); for (var i = 0; i < 24; i++) { r(c, s * (i - 10) - 3, -21 - (i >> 2) + b, 6, 7, K); } for (i = 1; i < 23; i++) { r(c, s * (i - 10) - 2, -20 - (i >> 2) + b, 4, 5, i > 9 && i < 13 ? '#c23a2e' : '#f7ebcf'); } View.world(c); }

  /* ====================================================== 15. is that Daniel? */
  var CORNER = { 13: [52, 24, 'left'], 14: [62, 19, 'right'], 15: [72, 11, 'left'], 16: [48, 17, 'left'], 17: [66, 34, 'up'] }, him = actor('daniel', 'him', 'Daniel', 'bf', function () { return null; }), flee = null, gone = 0;
  // the way out of the picture that keeps clear of her: a small search over the free tiles, once
  function wayOut(x0, y0) {
    var from = {}, q = [[x0, y0]], h = 0, hx = ET.P.x / T, hy = ET.P.y / T, n, x, y, k, best = null, path; from[x0 + ',' + y0] = 0;
    while (h < q.length && h < 1400) { n = q[h++]; if (!seen(n[0] * T + 8, n[1] * T + 8, 30)) { best = n; break; } [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { x = n[0] + d[0]; y = n[1] + d[1]; k = x + ',' + y; if (from[k] !== undefined || x < 0 || y < 0 || x > 79 || y > 44 || Town.blocked(x, y) || Math.hypot(x + .5 - hx, y + .5 - hy) < 2.2) { return; } from[k] = n; q.push([x, y]); }); }
    if (!best) { return null; } path = []; for (n = best; n; n = from[n[0] + ',' + n[1]]) { path.unshift(n); } return path;
  }
  function danielTick(dt, s) {
    var p = CORNER[s.day], q = him, on = !!p && dayTime(s) && !today('daniel'), d;
    if (flee) { if (panel()) { q.moving = false; return; } flee.t += dt; if (flee.t < .7) { return; } if (!flee.p || flee.i >= flee.p.length || (flee.t > 1.5 && !seen(q.x * T + 8, q.y * T, 20))) { away(q); flee = null; gone = now(); return; } if (step(q, flee.p[flee.i][0], flee.p[flee.i][1], 74, dt)) { flee.i++; } return; }
    if (!on) { if (q.x > 0) { away(q); } if (gone && now() - gone > 9) { gone = 0; } if (gone && now() - gone > 2 && !panel() && !bubs.length) { gone = 0; if (s.day < 16 && ET.G.scene === 'out') { think('dan-3'); } } return; }
    if (q.x < 0) { q.x = p[0]; q.y = p[1]; q.dir = p[2]; } d = dist(q.x * T + 8, q.y * T + 14);
    if (d < 78 && seen(q.x * T + 8, q.y * T, -26) && !panel() && !run && !askOn) { flee = { t: 0, i: 1, p: wayOut(p[0], p[1]) }; mem().day.daniel = s.day; save(); coin('daniel'); began(); sfx('page'); face(q); think('dan-1'); }
  }
  function drawNote(c) { var q = him, s = q.dir === 'left' ? -1 : 1, w = flee ? 0 : STILL ? 0 : Math.floor(now() * 6) % 3; if (flee && flee.t > .55) { return; } var f = flee ? 1 : 0; View.at(c, q.x * T + 8, q.y * T + 14); r(c, s * 7 - 6, -28, 13 - f * 6, 11, K); r(c, s * 7 - 5, -27, 11 - f * 6, 9, '#fff9ea'); if (!f) { r(c, s * 7 - 3, -25, 6, 1, '#6a6470'); r(c, s * 7 - 3, -23, 4 + w, 1, '#6a6470'); r(c, s * 7 + w, -31, 2, 9, K); } View.world(c); }
  function scrapOn(s) { return dayTime(s) && (s.day === 16 || s.day === 17) && today('daniel') && !flee && !today('scrap') ? CORNER[s.day] : null; }
  spot('scrap', 'A piece of paper', 1.6, 1.4, function (s) { var p = scrapOn(s); return p ? [p[0] - .3, p[1] - .2] : null; }, async function () {
    sfx('page'); var v = await card({ w: 132, h: 84, vw: 44, text: 'dan-2', pic: function (c) { r(c, 0, 0, 132, 84, '#a98960'); for (var i = 0; i < 40; i++) { r(c, i * 37 % 132, i * 23 % 84, 3, 1, i % 2 ? '#c5a576' : '#856848'); } for (i = 0; i < 58; i++) { var w = 88 + [0, 4, 7, 5, 9, 12, 8, 3, 6, 10, 5, 1][i % 12] - (i >> 2); r(c, 15, 13 + i, w, 1, 'rgba(50,30,20,.35)'); r(c, 12, 10 + i, w, 1, i % 11 === 10 ? '#e3cfa6' : '#fff9ea'); } r(c, 12, 10, 88, 1, '#e3cfa6'); if (View.pixText) { View.pixText(c, 'SHE LIKES', 57, 32, 2, '#35313c'); } else { c.font = '700 16px Andika, sans-serif'; c.fillStyle = '#35313c'; c.fillText('She likes', 20, 42); } r(c, 22, 52, 40, 1, '#b4a88f'); r(c, 22, 60, 30, 1, '#b4a88f'); }, buttons: [{ t: 'Keep it', v: 1, ok: true }] });
    if (v) { mark('scrap'); coin('scrap'); }
  });
  function drawScrap(c) { var p = CORNER[day()]; View.at(c, p[0] * T + 8, p[1] * T + 10); r(c, -8, -5, 17, 11, K); r(c, -7, -4, 15, 9, '#fff9ea'); r(c, -5, -2, 9, 1, '#6a6470'); r(c, -5, 1, 6, 1, '#6a6470'); r(c, 6, 1, 3, 4, K); if (!STILL && now() % 2.4 < .3) { r(c, 5, -9, 1, 5, '#fff3b8'); r(c, 3, -7, 5, 1, '#fff3b8'); } View.world(c); }

  /* ====================================================== 16. the ox that remembers */
  var ox = thing('ox'), OX = [6 * T + 8, 25 * T], oxT = -9;
  function oxTap() { var d = day(), n = mem().n.ox | 0, q = person('bjp-carter'); if (d < 16) { return false; } oxT = now(); sfx('step'); bubble(d < 24 ? (n % 2 ? 'ox-2' : 'ox-1') : (n % 2 ? 'ox-4' : 'ox-3'), q && q.x > 0 ? head(q) : at(OX[0], OX[1] - 40)); mark('ox'); coin(d < 24 ? 'ox' : 'ox-hat'); }
  wire('ox-yard', function (s) { return dayTime(s) && s.day >= 16; }, oxTap, 'The ox');
  function drawOx(c) { var t = now(), d = day(), f = d >= 24 && t % 16 < 9 ? 3 : t - oxT < 2.6 ? 2 : !STILL && t % 5.2 < .22 ? 1 : 0; View.at(c, OX[0], OX[1]); frame(c, 'pop-ox', f, -48, -74); if (f === 3 && !STILL) { r(c, -42 + Math.floor(t * 3) % 2, -16, 4, 1, '#b4964e'); } View.world(c); }

  /* ====================================================== 17. the singing cricket */
  async function crickets() {
    var got = {}, text = 'cricket-0', v, sing = 0, pic = function (c, t) { frame(c, 'pop-crickets', sing && t % .3 < .15 ? 1 : 0, 0, 0); ['1', '2', '3'].forEach(function (n, i) { var x = 30 + i * 54; r(c, x - 6, 75, 13, 12, K); r(c, x - 5, 76, 11, 10, '#fff8e6'); if (View.pixText) { View.pixText(c, n, x + .5, 81, 1, K); } }); if (sing && !STILL) { for (var i = 0; i < 3; i++) { var k = (t * .8 + i * .33) % 1, x = 36 + i * 12 + Math.round(Math.sin(k * 6) * 3), y = 40 - Math.round(k * 32); c.globalAlpha = 1 - k; r(c, x, y, 4, 3, K); r(c, x + 3, y - 7, 1, 8, K); r(c, x + 3, y - 7, 3, 1, K); } c.globalAlpha = 1; } };
    for (;;) {
      v = await card({ name: 'Jay', text: text, w: 168, h: 88, vw: 44, live: 1, pic: pic, fixed: 1, buttons: [{ t: 'One', v: 1 }, { t: 'Two', v: 2 }, { t: 'Three', v: 3 }, { t: 'Goodbye', v: 9, q: 1, ok: true }] });
      if (!v || v === 9) { break; } got[v] = 1; text = 'cricket-' + v; sing = v === 1; if (sing) { [0, 260, 520, 1500, 1760].forEach(function (d) { setTimeout(function () { sfx('cricket'); }, d); }); }
    }
    mark('crickets'); if (got[1] && got[2] && got[3]) { coin('crickets'); }
  }
  wire('crickets', function (s) { return dayTime(s) && [5, 10, 15, 20, 24].indexOf(s.day) >= 0; }, crickets, 'The crickets');

  /* ====================================================== 18. the tiger who wants noodles */
  var strip = { el: null, end: 0 }, tale = 0, KID1 = person('bjp-kid1'), KID2 = person('bjp-kid2');
  function tigerNo() { var m = mem(); return today('tiger') ? Math.max(1, m.tiger | 0) : (m.tiger | 0) % 11 + 1; }
  function stripShow(n, k, secs) {   // Grandpa Liu's voice through the wall, with the picture the children see in their heads
    var c, e; if (strip.el) { strip.el.remove(); } if (drum.el) { drum.el.remove(); drum.el = null; } e = strip.el = el('div', 'p5-strip', null, stage()); c = el('canvas', '', null, e); c.width = 92; c.height = 60; frame(c.getContext('2d'), 'pop-tiger', n - 1, 0, 0); el('div', '', L(k).t, e); strip.end = now() + secs; var a = e.getBoundingClientRect(), b = stage().getBoundingClientRect(); strip.x = a.left - b.left; strip.r = a.right - b.left; strip.b = a.bottom - b.top; say(k);
  }
  function stripOff() { if (strip.el) { strip.el.remove(); strip.el = null; } }
  function tigerDay(s) { return dayTime(s); }
  async function tigerTell() {
    if (tale) { return; } var m = mem(), n = tigerNo(), me = ++tale, ok = function () { return tale === me && !panel() && Town.place === 'bianjing' && ET.G.scene === 'out' && dist(60 * T, 8 * T) < 170; }, v; if (!today('tiger')) { m.tiger = n; } mark('tiger'); img('pop-tiger'); await wait(60);
    try {
      stripShow(n, 'tiger-' + n, 5.2); await wait(3900); if (!ok()) { return; } strip.end = now() + 5; bubble('tiger-and', head(KID1, 27), { loud: 1, secs: 2.4, flip: 28 }); bubble('tiger-and2', head(KID2, 27), { loud: 1, many: 1, mute: 1, secs: 2.6, flip: 28 });
      v = await ask(['tiger-me'], 3.4); if (!ok()) { return; } if (v) { bubble('tiger-me', herHead, { secs: 1.8 }); await wait(1500); if (!ok()) { return; } } stripShow(n, n === 11 ? 'tiger-lunch' : 'tiger-come', 3.4); coin('tiger'); if (n === 11) { coin('tiger-end', 3); } await wait(1200);
    } finally { if (tale === me) { tale = 0; } }
  }
  wire('story-fence', tigerDay, function () { tigerTell(); }, 'The story');
  function tigerTick(s) { if (strip.el && (now() > strip.end || panel() || dist(60 * T, 8 * T) > 200)) { stripOff(); } if (dayTime(s) && !today('tiger') && dist(60 * T, 8 * T + 10) < 62 && may()) { began(); tigerTell(); } }

  /* ---------- the second ten, in the frame ---------- */
  function own(o) { if (o) { o.hidden = true; ((window.Town && Town.things) || []).forEach(function (t) { if (t.p === o.p && t.x === o.x) { t.hidden = true; } }); } }
  function tick2(dt, s) { carriersTick(dt, s); waiterTick(dt, s); cordTick(s); pairTick(dt, s); danielTick(dt, s); tigerTick(s); }
  function more(s, dark) {
    if (seen(CAT[0], CAT[1])) { View.queue(CAT[1], drawCat); } if (seen(OX[0], OX[1])) { View.queue(OX[1], drawOx); } if (now() - leafT < 1.5) { View.queue(leafAt.fy + 6, drawLeaf); }
    if (dark) { if (fishNight(s) && !stallOut() && seen(67.4 * T, 18 * T)) { View.queue(18 * T + 9, drawCat2); } return; }
    if (seen(carrier.x * T, carrier.y * T)) { View.queue(carrier.y * T + 15, drawPole); } if (seen(waiter.x * T, waiter.y * T)) { View.queue(waiter.y * T + 15, drawTray); }
    if (MING && MING.x > 0 && MING.dir !== 'up' && seen(MING.x * T, MING.y * T)) { View.queue(MING.y * T + 15, drawRoll); } if (him.x > 0) { View.queue(him.y * T + 14 + (him.dir === 'up' ? -1 : 1), drawNote); } if (scrapOn(s)) { View.queue(CORNER[s.day][1] * T + 4, drawScrap); }
  }

  /* ---------- the people the map already has: my words for them ---------- */
  var MINE = { 'bjp-zhang': scroll, 'bjp-fortune': fortune, 'bjp-wang': wangTap, 'bjp-carter': oxTap, 'bjp-camelman': function () { return dist(OX[0], OX[1] + 8) < 26 ? oxTap() : false; },
    'bjp-qing': function (q) { face(q); bubble(day() === 24 ? 'couple-q2' : 'couple-q', head(q)); coin('qing'); }, 'bjp-ming': function (q) { face(q); bubble('couple-him', head(q)); } }, mine = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === mine) { return; } var orig = Visits.person;
    mine = Visits.person = async function (q) { var s = S(), v; if (q && s && s.month === MONTH && Town.place === 'bianjing') { if (q._p5) { return q._p5(q); } if (MINE[q.id]) { v = MINE[q.id](q); if (v !== false) { return v; } } } return orig.apply(this, arguments); };
  }

  /* ---------- who starts by itself ---------- */
  function director(s) {
    if (!may()) { return; } var x = ET.P.x / T, y = ET.P.y / T;
    if (dayTime(s)) {
      if (!today('mast') && onBridge() && y > 34.2) { began(); mastStart(); return; }
      if (visit(s) >= 1 && !today('camels') && x < 52 && y > 12 && y < 29) { began(); trainStart(); return; }
    }
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0, live = false, slow = 0;
  function tidy() { live = false; clear(); if (drum.el) { drum.el.remove(); drum.el = null; } if (train.on) { trainEnd(); } if (boat.on) { boat.on = 0; } lean = 0; run = night.on ? 'watch' : null; stripOff(); tale = 0; song.on = 0; if (flee) { flee = null; away(him); } }
  // the people in the frame's list who are walking: main.js only knows where they stand
  function frameIn(o, s) {
    var A = o.people || (o.people = []), n = 0, i, j, p, q, dark = !dayTime(s), t = now(), hop = boat.on && boat.cheer > t;
    for (i = 0; i < A.length; i++) { p = A[i]; if (p.x < -200) { continue; } if (!dark) { for (j = 0; j < movers.length; j++) { q = movers[j]; if (q.who === p.who && Math.abs(q.x * T + 8 - p.x) < 1 && Math.abs(q.y * T + 14 - p.y) < 1) { p.dir = q.dir; p.moving = q.moving; p.step = q.step; break; } } if (hop && !STILL && p.y > 29 * T && p.x > 32 * T && p.x < 45 * T && p.y < 39 * T) { p.y -= Math.abs(Math.sin(t * 9 + i)) * 3; } } A[n++] = p; } A.length = n;
    if (dark) { for (j = 0; j < acts.length; j++) { q = acts[j]; if (q.night && q.x > -50 && seen(q.x * T, q.y * T, 40)) { p = q.o; p.x = q.x * T + 8; p.y = q.y * T + 14; p.dir = q.dir; p.moving = q.moving; p.step = q.step; A.push(p); } } }
  }
  painter.night = watchman.night = drummer.night = true;
  function under(s, c) {
    var i, q, dark = evening(s); if (parrotOn(s) && seen(BIRD.x, BIRD.y)) { View.queue(BIRD.y, drawParrot); } if (seen(DRUM[0], DRUM[1])) { View.queue(9 * T + 8, drawDrum); }
    if (dark) { if (!stallOut() && seen(72 * T, 18 * T)) { View.queue(18 * T + 7, drawBoard); } if (watchman.x > -50) { View.queue(watchman.y * T + 15, drawLantern); } for (i = 0; i < 6; i++) { q = ROUND[i]; if (q.out && seen(q.b.x * T + 32, (q.b.y + 2) * T, 90)) { pool(c, q); View.queue((q.b.y + q.b.h) * T + 1, outs[i]); } } }
    if (train.on) { for (i = 0; i < 4; i++) { if (beasts[i].a > 0 && seen(beasts[i].x, beasts[i].y)) { View.queue(beasts[i].y, camels[i], shadows[i]); } } }
    if (boat.on && boat.a > 0) { View.queue(boat.go && boat.y < 688 ? 41.9 * T : boat.y, drawBoat); }
    more(s, dark);
  }
  var outs = ROUND.map(function (q) { return function (c) { drawOut(c, q); }; }), camels = beasts.map(function (b, i) { return function (c) { drawCamel(c, i); }; }), shadows = beasts.map(function (b) { return function (c) { View.at(c, b.x, b.y); View.oval(c, 0, -1, 40, 6, .3); View.world(c); }; });
  function tick(dt, s) {
    var t = now(); if (run || askOn || tale || song.on || flee || bubs.length) { lastSelf = Math.max(lastSelf, t - 4); } if (t > slow) { slow = t + .5; hook(); cageTick(s); own(sack); own(ox); if (evening(s)) { painter.x = 41; painter.y = 33; painter.dir = 'right'; } else { away(painter); } }
    parrotTick(s, t); drumTick(s); watchTick(dt, s); trainTick(dt); mastTick(dt); tick2(dt, s); director(s);
  }
  World.draw = function (c, o) {
    var s = S(); if (!s || (s.month | 0) !== MONTH || !window.Town || Town.place !== 'bianjing' || !o || o.scene !== 'out') { if (live) { tidy(); } return base.call(this, c, o); }
    try {
      var t = now(), dt = cl(t - (lastT || t), 0, .05), und = o.under; lastT = t; if (!live) { live = true; outT = t; }
      tick(dt, s); bubbles(); frameIn(o, s); o.under = function (cc) { if (und) { und(cc); } under(s, cc); View.world(cc); };
    } catch (e) { if (!API.err) { API.err = e; console.error('Bianjing pop-ups', e); } }
    return base.call(this, c, o);
  };

  var STARTS = { parrot: parrotTap, scroll: scroll, fortune: fortune, drum: function () { beat(S()); }, watch: watchStart, jelly: jelly, camels: trainStart, mast: mastStart, cat: catTap, wang: function () { wangTap(wang); }, order: function () { sing(S()); }, cord: cord, ox: oxTap, crickets: crickets, tiger: tigerTell };
  var API = window.BianjingPops = {
    auto: false, hold: false, err: null,
    // starts one now, for the checks and pictures
    start: function (id) { return STARTS[id] ? STARTS[id]() : null; },
    close: function () { if (cardOn && cardEnd) { cardEnd(); } clear(); if (train.on) { trainEnd(); } boat.on = 0; run = null; },
    may: function () { return { ok: may(), panel: panel(), out: now() - outT, self: now() - lastSelf, door: atDoor(), run: run }; },
    train: function () { return train; }, boat: function () { return boat; }, night: function () { return night; }, round: ROUND,
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; },
    haul: haul, song: song, who: function () { return movers.map(function (q) { return [q.id, +q.x.toFixed(1), +q.y.toFixed(1), q.dir, q.moving]; }).filter(function (q) { return q[1] > -50; }); },
    state: function () { return { run: run, strip: strip.el ? strip.el.textContent : '', bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn, ask: !!askOn, clock: drum.el ? drum.el.textContent : '' }; }
  };
})();

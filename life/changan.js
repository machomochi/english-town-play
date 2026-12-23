/* EnglishTown: April's pop-ups, what happens in Chang'an while she walks around (plans/04-april/pop-ups.md is the design).
   Fifteen small things: Pearl and "Whose is it?", the evening drum and the gates, the camel train, the fish kite, the clapper
   board, the storyteller, the notice wall, two guards, eight people in the street (st1 to st8), Little Five's questions, the wall
   of names, Lady Wei's window, a line for her brother, Old Zhou's fruit, the monk. Presents, not lessons: no heart is lost, none
   is on Today's list, she can walk past every one.
   Rules kept in one place: may() below. One starts by itself at a time, ten seconds apart, never in the first half minute of a
   day, never while a card, talk, lesson, job or pick-up is open, never when she stands at a door.
   Every word is a row of curriculum/lines/04-popups.csv (pop-m4-<key>): L('monk-1') gives {v: voice, t: text, me: her own words}.
   Chinese: curriculum/goals-zh/04-popups.csv, shown by HelpLang under what people say, never under her own words.
   How: World.draw is wrapped (like life/march-popups.js): the people who walk go into the frame's list, the rest is drawn with
   View.queue. Things she can tap are people (Visits.person) or spots of the place (their x and y move with the thing).
   Pictures are drawn by code here; a missing one leaves the words. Save: S.pop4 = {n, day, coin}, added when missing.
   Under ?test=1 nothing starts by itself (ChanganPops.auto = true turns it on) and a card answers itself (ChanganPops.hold).
   window.ChanganPops: {auto, hold, start(id), lines(), state()}. Plain script, offline. */
(function () {
  'use strict';
  var pl = window.Places && Places.get && Places.get('changan'), CAK = window.CAK, Pix = window.Pix;
  if (!pl || !CAK || !Pix || !window.World || !World.draw || !window.View) { return; }
  var MONTH = 4, T = 16, K = '#2a1a12', r = Pix.r, C = CAK.C;
  var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- small helpers ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S() || {}; if (!obj(s.pop4)) { s.pop4 = {}; } ['n', 'day', 'coin'].forEach(function (k) { if (!obj(s.pop4[k])) { s.pop4[k] = {}; } }); return s.pop4; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } if (ET.hud) { ET.hud(); } } catch (e) {} }
  function day() { return (S() || {}).day | 0; }
  function today(id) { return mem().day[id] === day(); }
  function mark(id) { var m = mem(); m.day[id] = day(); m.n[id] = (m.n[id] | 0) + 1; save(); }
  function coin(id, n) { var m = mem(), s = S(); if (m.coin[id]) { return; } m.coin[id] = 1; s.coins = (s.coins | 0) + (n || 1); save(); if (window.Snd && Snd.beep) { Snd.beep('star'); } if (window.Alive && Alive.pop) { Alive.pop('+' + (n || 1), ET.P.x, ET.P.y - 30); } }
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && (ET.G.busy || ET.G.mini)) || !!cardOn; }
  function dayTime(s) { return s.phase === 'tasks'; }
  function evening(s) { return s.phase === 'nap'; }
  function pickedUp(s) { return !!(window.PickUp && PickUp.done && PickUp.done(s)); }
  function dist(x, y) { return Math.hypot(ET.P.x - x, ET.P.y - y); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, window.TEST && !API.hold ? 5 : ms); }); }
  function sfx(k) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k); } } catch (e) {} }
  var TX = null;
  function L(k) {
    if (!TX) { TX = {}; ((window.LINES || {}).lines || []).forEach(function (q) { if (q.shop === 'pop' && q.id.indexOf('pop-m4-') === 0) { TX[q.id.slice(7)] = { v: q.who, t: q.line || q.answer || '', me: !q.line }; } }); }
    return TX[k] || { v: 'nar', t: '', me: true };
  }
  function say(k) { var l = L(k); if (l.t && window.Snd && Snd.say) { return Snd.say(l.t, l.v); } }

  /* ---------- five more people of the street (tools/april_popup_people.py: the game's own sheets in other colours) ---------- */
  function sheet(id, base) { if (window.Actors && Actors.WHO && !Actors.WHO[id]) { Actors.WHO[id] = Object.assign({}, Actors.WHO[base] || { walk: 1, talk: 1 }); } return id; }
  var MONK = sheet('tang-monk', 'tang-6'), BOY = sheet('tang-kidb', 'tang-five'), GIRL = sheet('tang-kidg', 'tang-five'), WET = sheet('tang-wet', 'tang-five'), TWIN = sheet('tang-twin', 'tang-9');

  /* ---------- small things, 24 by 24, outlined by themselves: 'x,y,w,h,colour' ---------- */
  var PAL = { h: '#e2ead0', H: '#b7c79c', r: '#c4262e', R: '#e8604e', w: '#f8f2e4', W: '#d8ccb4', b: '#3f6fa8', B: '#86b4d8', g: '#5f8a40', G: '#93bb5e', y: '#d9a441', Y: '#f4d27c', n: '#7a4a2c', N: '#b07a48', s: '#8e8a84', S: '#c8c4ba', p: '#d8788e', P: '#f8c4cc', k: '#2e2a34', o: '#d8743a', O: '#f0a860', v: '#6a3a6a', V: '#9a5e94', t: '#eec09a', d: '#4e2e1c', c: '#cfe8ee' };
  var THINGS = {
    fan: '7,1,10,14,P 5,3,14,10,P 4,5,16,6,P 8,2,7,2,w 6,4,3,4,w 11,4,2,2,r 9,6,2,2,r 13,6,2,2,r 10,8,4,2,r 11,6,2,2,Y 14,9,3,1,g 11,1,2,1,n 11,13,2,8,n 10,14,4,2,y 11,20,2,3,r 10,21,1,2,r 13,21,1,2,r', sock: '8,2,7,12,W 8,2,7,3,b 8,12,12,6,W 9,6,3,3,s 14,14,3,2,n 8,16,11,2,s 17,12,3,3,s',
    brush: '4,18,4,4,b 6,15,4,4,N 9,12,4,4,N 12,9,4,4,N 15,6,3,4,Y 17,3,4,5,k 19,2,2,3,k', bread: '4,6,16,12,O 6,4,12,16,O 7,6,9,6,Y 11,10,3,3,N 6,16,12,2,o 9,7,1,1,w 14,8,1,1,w 8,13,1,1,w',
    keys: '7,2,10,2,y 6,3,2,8,y 16,3,2,8,y 7,10,10,2,y 8,12,2,9,Y 10,18,2,2,Y 13,12,2,8,y 15,17,2,2,y', schoolbag: '4,8,16,12,N 4,8,16,4,n 10,11,4,4,Y 6,3,2,6,n 14,2,3,7,Y 13,6,5,1,n',
    ribbons: '4,3,6,5,r 4,3,3,2,R 6,7,2,12,r 5,17,3,4,r 14,4,6,5,r 14,4,3,2,R 16,8,2,12,r 17,18,3,3,r', page: '5,2,14,19,w 5,2,14,2,Y 7,6,10,1,k 7,9,8,1,k 7,12,10,1,k 7,15,6,1,k 17,18,2,3,W', strap: '5,4,3,13,n 16,4,3,13,n 5,15,14,4,n 10,14,5,6,y 11,16,3,2,Y 5,4,3,2,s 16,4,3,2,s',
    phone: '7,2,10,20,k 8,4,8,14,b 8,4,8,5,B 11,19,2,1,S 8,14,8,4,g', keysNow: '6,3,8,8,S 9,6,2,2,k 12,9,3,3,S 14,11,3,3,S 16,13,3,3,S 14,14,2,3,s 5,12,5,8,r 6,13,2,3,R', pen: '4,17,4,4,k 6,14,5,5,b 9,11,5,5,b 12,8,5,5,b 15,5,5,5,b 14,8,2,2,B 18,3,3,4,s',
    glasses: '2,9,9,7,k 13,9,9,7,k 10,10,4,2,k 1,7,3,3,k 20,7,3,3,k 4,10,4,2,s 15,10,4,2,s', lipstick: '9,11,7,11,k 9,13,7,2,y 10,6,5,6,Y 10,2,5,5,r 10,2,3,3,R', toothbrush: '2,15,14,3,B 2,15,5,2,w 15,14,6,4,B 15,9,6,5,w 16,9,1,5,W 18,9,1,5,W',
    earphones: '4,3,4,5,w 5,8,2,7,w 16,3,4,5,w 17,8,2,7,w 6,15,12,2,w 11,16,2,7,w 5,4,2,2,s 17,4,2,2,s', photo: '3,3,18,18,w 5,5,14,12,B 9,6,6,6,t 9,5,6,2,k 7,12,10,5,g 10,9,1,1,k 13,9,1,1,k 11,11,3,1,r', buscard: '2,6,20,13,g 2,6,20,3,G 5,11,9,5,w 6,12,3,2,b 10,12,3,2,b 5,16,2,2,k 11,16,2,2,k 17,11,3,3,Y', boyphoto: '6,1,12,22,k 7,3,10,16,Y 9,6,6,7,t 9,5,6,2,k 8,13,8,6,r 10,9,1,1,k 13,9,1,1,k 10,11,4,2,r 14,12,2,2,P',
    pom: '5,7,14,13,r 7,5,10,16,r 7,7,5,4,R 9,2,2,4,y 13,2,2,4,y 11,3,2,3,y 11,12,5,5,P 12,13,1,1,r 14,14,1,1,r', gourd: '5,7,15,15,h 4,10,17,9,h 8,5,9,3,h 6,9,4,8,w 11,2,3,4,g 9,4,7,2,g 16,11,4,8,H 8,20,9,2,H 13,8,1,12,H 10,8,1,12,H', cup: '4,8,14,11,B 6,18,10,3,b 4,8,14,3,c 9,6,4,4,V 10,6,2,1,P 6,12,2,5,w', stone: '3,10,18,10,g 6,7,12,14,g 6,9,7,4,G 14,14,5,4,b 3,19,18,2,s', jar: '7,7,11,14,n 5,10,15,8,n 8,4,9,3,N 7,9,4,8,N 9,2,7,2,d', plums: '3,11,8,8,v 12,12,8,8,v 8,5,8,8,V 4,12,3,3,V 13,13,3,3,V 9,6,3,2,P 11,1,2,5,g', redpear: '7,9,11,12,Y 9,4,7,8,Y 9,10,7,9,r 11,13,2,3,d 12,1,2,4,n 14,14,2,2,R', pear: '6,10,13,12,Y 9,4,7,9,Y 8,11,4,6,w 12,1,2,4,n 14,2,5,3,g 16,13,2,7,y',
    keepstone: '3,11,18,8,s 6,9,12,12,s 6,10,8,3,S 4,14,16,1,w', sack: '4,7,16,15,N 6,5,12,3,N 8,2,8,3,n 5,8,5,10,Y 7,4,10,1,d', letter: '3,7,18,12,w 3,7,18,2,Y 6,11,9,1,k 6,14,7,1,k 16,13,4,4,r', heart: '5,5,6,6,r 13,5,6,6,r 5,8,14,5,r 7,13,10,3,r 9,16,6,2,r 11,18,2,2,r 7,6,3,2,P', drop: '10,3,4,4,B 8,7,8,5,B 6,11,12,8,B 8,18,8,2,b 8,11,3,5,w', dryCup: '5,8,13,11,N 5,8,13,3,d 7,18,9,2,n 7,12,2,5,Y 14,12,1,5,d', papers: '3,8,14,12,w 5,5,14,13,W 7,3,14,13,w 9,6,9,1,k 9,9,7,1,k 9,12,8,1,k', doll: '8,2,8,7,t 8,2,8,3,k 7,9,10,9,r 5,10,3,5,r 16,10,3,5,r 8,18,3,4,n 13,18,3,4,n 9,6,1,1,k 13,6,1,1,k 11,12,2,2,Y', bowl: '4,10,16,4,w 5,14,14,4,w 8,18,8,2,W 6,7,12,3,Y 8,2,1,4,S 12,1,1,4,S 16,2,1,4,S', knee: '4,2,7,10,b 6,10,10,7,b 13,14,6,8,b 9,9,5,4,R 14,20,7,3,k', laugh: '3,6,8,8,t 13,6,8,8,t 3,4,8,3,k 13,4,8,3,k 5,11,4,2,r 15,11,4,2,r 7,9,2,2,o 15,9,2,2,o', quest: '8,3,8,3,k 14,5,4,6,k 10,10,6,3,k 10,12,3,4,k 10,18,3,3,k 6,5,4,3,k' };
  var made = {};
  function thing(id) {
    if (made[id]) { return made[id]; } var cv = document.createElement('canvas'), c, d; cv.width = cv.height = 26; c = cv.getContext('2d');
    (THINGS[id] || '').split(' ').forEach(function (q) { var a = q.split(','); if (a.length === 5) { r(c, +a[0] + 1, +a[1] + 1, +a[2], +a[3], PAL[a[4]]); } });
    d = c.getImageData(0, 0, 26, 26).data; var out = [], x, y, on = function (x, y) { return x >= 0 && y >= 0 && x < 26 && y < 26 && d[(y * 26 + x) * 4 + 3] > 0; };
    for (y = 0; y < 26; y++) { for (x = 0; x < 26; x++) { if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) { out.push([x, y]); } } }
    out.forEach(function (q) { r(c, q[0], q[1], 1, 1, K); }); return (made[id] = cv);
  }
  function put(c, id, x, y, s) { var q = thing(id); c.imageSmoothingEnabled = false; c.drawImage(q, Math.round(x), Math.round(y), 26 * (s || 1), 26 * (s || 1)); }

  /* ---------- paper bubbles over a head, and paper cards ---------- */
  var css = document.createElement('style');
  css.textContent = '.p4-lay{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}' +
    '.p4-bub{position:absolute;transform:translate(-50%,-100%);background:#fbf0d6;color:#2a1a12;border:2px solid #2a1a12;border-radius:7px;box-shadow:0 2px 0 rgba(42,26,18,.55);padding:.2em .6em .25em;font-family:var(--et-f-read,Andika,sans-serif);font-weight:700;font-size:clamp(13px,3.9cqh,24px);line-height:1.2;max-width:min(46cqw,24em);width:max-content;text-align:center}' +
    '.p4-bub.l1{font-size:clamp(15px,4.7cqh,28px)}.p4-bub.l2{font-size:clamp(17px,5.6cqh,33px)}.p4-bub.s{font-size:clamp(11px,2.9cqh,17px);max-width:26cqw}' +
    '.p4-bub:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#2a1a12;border-bottom:0}.p4-bub.me{background:#fff}' +
    '.p4-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(28,20,28,.55);padding:6px max(8px,env(safe-area-inset-right)) 6px max(8px,env(safe-area-inset-left))}' +
    '.p4-card{position:relative;display:flex;gap:clamp(8px,2.4cqw,24px);align-items:center;max-width:min(92cqw,1240px);max-height:94cqh;box-sizing:border-box;background:#f8ecd0;color:#2a1a12;border:3px solid #2a1a12;outline:2px solid #b98a4c;outline-offset:-7px;border-radius:6px;box-shadow:0 4px 0 #2a1a12;padding:clamp(12px,3.6cqh,26px) clamp(14px,2.6cqw,30px);font-family:var(--et-f-read,Andika,sans-serif)}' +
    '.p4-card canvas{display:block;image-rendering:pixelated;border:2px solid #2a1a12;border-radius:4px;flex:none;box-sizing:content-box;height:auto}' +
    '.p4-side{text-align:left;display:flex;flex-direction:column;gap:clamp(5px,1.7cqh,12px);min-width:0;max-width:46cqw}.p4-nm{font-weight:700;color:#842620;font-size:clamp(13px,3.6cqh,22px)}.p4-tx{font-weight:700;font-size:clamp(16px,4.9cqh,30px);line-height:1.25}' +
    '.p4-paper .help-line,.p4-bub .help-line{text-align:center}.p4-bub>div,.p4-tx{text-wrap:balance}.p4-side .help-line{line-height:1.3;color:#5e4632}.p4-bs{display:flex;flex-wrap:wrap;gap:clamp(6px,1.7cqh,12px)}' +
    '.p4-b{appearance:none;font:inherit;font-weight:700;font-size:clamp(15px,4.3cqh,26px);line-height:1.15;color:#2a1a12;background:#fffaf0;border:2px solid #2a1a12;border-radius:6px;box-shadow:0 3px 0 #2a1a12;padding:.35em .75em;min-height:44px;cursor:pointer;text-align:left}.p4-b:active{transform:translateY(2px);box-shadow:0 1px 0 #2a1a12}.p4-b.no{opacity:.45}.p4-b.ok{background:#d6e8b8}.p4-b.q{background:#ecdcb8}' +
    '.p4-list{overflow:auto;max-height:52cqh;font-size:clamp(14px,3.9cqh,22px);line-height:1.35;padding-right:6px;pointer-events:auto}.p4-list div{margin-bottom:.35em}' +
    '.p4-paper{position:relative;background:#efd58a;color:#2a1a12;padding:clamp(16px,5cqh,34px) clamp(24px,5cqw,56px);text-align:center;clip-path:polygon(0 3%,5% 0,12% 2%,20% 0,31% 2%,42% 0,55% 2%,66% 0,78% 2%,90% 0,100% 3%,99% 22%,100% 40%,98.6% 58%,100% 78%,99% 97%,91% 100%,80% 98%,68% 100%,57% 98%,44% 100%,30% 98%,19% 100%,8% 98%,0 100%,1.2% 80%,0 62%,1% 41%,0 20%)}.p4-no{font-weight:700;color:#842620;letter-spacing:.04em;font-size:clamp(14px,4cqh,24px)}' +
    '.p4-hud{position:absolute;z-index:3;display:flex;align-items:center;gap:6px;background:rgba(42,26,18,.82);border:2px solid #2a1a12;border-radius:20px;color:#f8ecd0;font:700 clamp(14px,3.8cqh,20px) var(--et-f-read,Andika,sans-serif);padding:3px 12px 3px 5px;min-height:38px;box-sizing:border-box;cursor:pointer}.p4-hud canvas{image-rendering:pixelated;display:block}.p4-fade{position:absolute;inset:0;background:#140e14;opacity:0;transition:opacity 1s;z-index:40;pointer-events:none}' +
    '.p4-clap{position:absolute;z-index:4;cursor:pointer}.p4-clap canvas{image-rendering:pixelated;display:block;width:clamp(120px,34cqh,210px);height:auto}';
  document.head.appendChild(css);
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function stage() { return document.getElementById('stage'); }
  // the top left corner, under the hearts and coins: clear of the notch, the buttons and the thumb
  var HEARTS = '#stage > .hud';
  function underHearts(e) { var st = stage().getBoundingClientRect(), q = document.querySelector(HEARTS), b = q && q.getBoundingClientRect(), ok = b && b.width && b.left < st.left + st.width / 2; e.style.left = ok ? Math.round(b.left - st.left) + 'px' : 'max(12px,env(safe-area-inset-left))'; e.style.top = ok ? Math.round(b.bottom - st.top + 7) + 'px' : '12px'; }
  var lay = null, bubs = [];
  function layer() { if (lay && lay.isConnected) { return lay; } var cv = document.getElementById('cv'), st = stage(); if (!st) { return null; } lay = el('div', 'p4-lay'); lay.setAttribute('aria-hidden', 'true'); if (cv && cv.nextSibling) { st.insertBefore(lay, cv.nextSibling); } else { st.appendChild(lay); } return lay; }
  // at(): [x, y] in map units, the top of the head. Only one spoken bubble at a time; it follows the person.
  function bubble(k, at, o) {
    o = o || {}; var l = o.text ? { t: o.text, v: o.v || 'nar', me: false } : L(k), y = layer(); if (!y || !l.t) { return; }
    if (!o.many) { bubs.slice().forEach(function (b) { if (!b.many) { drop(b); } }); }
    var e = el('div', 'p4-bub' + (o.loud ? ' l' + Math.min(2, o.loud) : '') + (o.small ? ' s' : '') + (l.me ? ' me' : ''), null, y), sp = el('div', '', l.t, e);
    if (!l.me && !o.small && window.HelpLang && HelpLang.under) { HelpLang.under(sp, l.t); }
    var b = { e: e, at: at, many: o.many, end: performance.now() + (o.secs || Math.max(2.8, l.t.split(' ').length * .5 + 1)) * 1000 }; bubs.push(b); seat(b);
    if (!o.mute && window.Snd && Snd.say) { Snd.say(l.t, l.v); }
    return b;
  }
  function drop(b) { var i = bubs.indexOf(b); if (i >= 0) { bubs.splice(i, 1); } b.e.remove(); }
  function seat(b) {
    var p = b.at(), cv = document.getElementById('cv'), y = layer(), q, w, h, x, t; if (!p || !cv || !y) { drop(b); return; }
    q = View.toScreen(p[0], p[1]); x = cv.offsetLeft + q[0] / View.W * cv.offsetWidth; t = cv.offsetTop + q[1] / View.H * cv.offsetHeight; w = b.e.offsetWidth; h = b.e.offsetHeight;
    if (x < -40 || x > y.clientWidth + 40) { b.e.style.visibility = 'hidden'; return; } b.e.style.visibility = '';
    x = Math.max(w / 2 + 6, Math.min(y.clientWidth - w / 2 - 6, x)); t = Math.max(h + 6, t);
    // never under the hearts or the round menu: it goes just below them (text check, 23 Dec: "Please! They are tired" was half hidden)
    var st = y.parentElement, r0 = y.getBoundingClientRect(), k = y.clientWidth ? r0.width / y.clientWidth : 1;
    [].forEach.call(st.querySelectorAll('.hud, .tools, .mission-note'), function (o) { var r = o.getBoundingClientRect(), L0 = (r.left - r0.left) / k, R0 = (r.right - r0.left) / k, B0 = (r.bottom - r0.top) / k;
      if (r.width && x + w / 2 > L0 - 4 && x - w / 2 < R0 + 4 && t - h < B0 + 4) { t = Math.max(t, B0 + h + 6); } });
    b.e.style.left = Math.round(x) + 'px'; b.e.style.top = Math.round(t) + 'px';
  }
  function bubbles() { var t = performance.now(); bubs.slice().forEach(function (b) { if (t > b.end || (panel() && !b.many)) { drop(b); } else { seat(b); } }); }
  function clearBubs() { bubs.slice().forEach(drop); }

  /* card({name, text: key or keys, pic: fn(c, t), w, h, scale, buttons: [{k: key | t: text, v, ok, q}], body(side, done)}) -> the value of the
     button she taps. No button given: one "OK". The card stays inside a 640 by 360 phone. */
  var cardOn = null, cardEnd = null;
  function card(o) {
    return new Promise(function (res) {
      var st = stage(), sh, ca, side, done = false, raf = 0, t0 = performance.now(), bs = o.buttons || [{ t: 'OK', v: 'ok', ok: true }]; if (!st) { res(null); return; }
      clearBubs(); var G = ET.G, was = G.busy; G.busy = true;   /* like any talk: she stands still, the stick is away */ sh = el('div', 'p4-shade', null, st); ca = el('div', o.paper ? '' : 'p4-card', null, sh); cardOn = sh; sh.setAttribute('role', 'dialog');
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      if (o.pic) {
        var cv = el('canvas', '', null, ca); cv.width = o.w; cv.height = o.h; var dpr = window.devicePixelRatio || 1, k = Math.floor(Math.min(st.clientWidth * (o.vw || 40) / 100 / o.w, st.clientHeight * (o.vh || 62) / 100 / o.h, 6) * dpr); cv.style.width = o.w * Math.max(1, k) / dpr + 'px';   // a whole number of screen pixels per pixel
        var paint = function () { var c = cv.getContext('2d'); c.imageSmoothingEnabled = false; try { o.pic(c, (performance.now() - t0) / 1000); } catch (e) { if (!paint.e) { paint.e = 1; console.error('pop4 picture', e); } } if (!done && !STILL && o.live) { raf = requestAnimationFrame(paint); } }; paint(); if (o.tap) { cv.style.cursor = 'pointer'; cv.onclick = function () { o.tap(); }; }
      }
      side = el('div', o.paper ? 'p4-paper' : 'p4-side', null, ca); if (o.name) { el('div', 'p4-nm', o.name, side); }
      [].concat(o.text || []).forEach(function (k) { var l = L(k), e = el('div', 'p4-tx', l.t, side); if (!l.me && window.HelpLang && HelpLang.under) { HelpLang.under(e, l.t); } });
      function end(v) { if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); sh.remove(); G.busy = was; if (cardOn === sh) { cardOn = null; } if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } res(v); }
      cardEnd = function () { end(null); };
      if (o.body) { o.body(side, end); }
      var row = el('div', 'p4-bs', null, side), all = [];
      if (o.paper) { row.style.justifyContent = 'center'; row.style.marginTop = '.6em'; }
      (o.fixed ? bs : shuffle(bs.filter(function (b) { return !b.q; })).concat(bs.filter(function (b) { return b.q; }))).forEach(function (b) {
        var e = el('button', 'p4-b' + (b.q ? ' q' : ''), b.k ? L(b.k).t : b.t, row); e.type = 'button'; all.push(e);
        e.onclick = function (ev) { ev.stopPropagation(); if (performance.now() - t0 < 350 && !window.TEST) { return; } if (b.stay) { b.stay(e); return; } if (b.k) { say(b.k); } end(b.v === undefined ? b.k || b.t : b.v); };
        b.e = e;
      });
      function key(ev) { var n = +ev.key; ev.stopPropagation(); if (n >= 1 && n <= all.length) { ev.preventDefault(); all[n - 1].click(); } else if (all.length === 1 && /^(Enter| |e|E|Escape)$/.test(ev.key)) { ev.preventDefault(); all[0].click(); } }
      window.addEventListener('keydown', key, true); sh.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      if (o.text && !o.quiet) { say([].concat(o.text)[0]); }
      if (window.TEST && !API.hold) { var g = bs.filter(function (b) { return b.ok; })[0] || bs[0]; setTimeout(function () { end(g.v === undefined ? g.k || g.t : g.v); }, 20); }
    });
  }

  /* ---------- people of my own, and who may start ---------- */
  var acts = [], T0 = 0, tKey = '', lastSelf = -99, idle = 0;
  function actor(id, who, name, voice, tap) { var q = { id: 'pop4-' + id, who: Actors.WHO[who] ? who : 'office-man', name: name, voice: voice, x: -99, y: -99, dir: 'down', say: ['Hello!'], _p4: tap, step: 0, moving: false }; acts.push(q); pl.people.push(q); return q; }
  function away(q) { q.x = q.y = -99; q.moving = false; }
  function head(q, up) { return function () { return q.x < -50 ? null : [q.x * T + 8, q.y * T + 14 - (up || 33)]; }; }
  function herHead() { return [ET.P.x, ET.P.y - 32]; }
  function think(k) { bubble(k, herHead, { secs: 3.4 }); }
  function atDoor() { return pl.B.some(function (b) { return Math.abs(b.dx * T + 8 - ET.P.x) < 26 && Math.abs(b.dy * T + 10 - ET.P.y) < 22; }); }
  function now() { return performance.now() / 1000; }
  function may() { var t = now(); return (API.auto || !window.TEST) && !panel() && !bubs.length && t - lastSelf > 10 && t - T0 > 30 && !atDoor() && !clap.on && !ET.G.bf; }
  function began() { lastSelf = now(); }
  function person(id) { return pl.people.filter(function (q) { return q.id === id; })[0]; }
  function blink(q) { q.blinkAt = now(); }
  // a step towards (x, y) in tiles; true when there. Never into her.
  function step(q, x, y, sp, dt) {
    var dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), n = sp / T * dt; if (d <= n) { q.x = x; q.y = y; q.moving = false; return true; }
    q.x += dx / d * n; q.y += dy / d * n; q.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); q.moving = true; q.step += n * T / 6; return false;
  }
  function face(q) { var dx = ET.P.x - (q.x * T + 8), dy = ET.P.y - (q.y * T + 14); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; q.moving = false; }
  // a spot that follows something; x and y in tiles, or null when there is nothing to tap
  function spot(id, label, w, h, at, act) { var p = { id: 'pop4-' + id, pop: 1, w: w, h: h, label: label, act: act }; ['x', 'y'].forEach(function (k, i) { Object.defineProperty(p, k, { enumerable: true, get: function () { var s = S(), q = s && s.month === MONTH ? at(s) : null; return q ? q[i] : -99; } }); }); pl.spots.push(p); return p; }
  function sign(q, id, up, t) { if (q.x < -50) { return; } var x = q.x * T + 8, y = q.y * T + 14, b = STILL ? 0 : Math.round(Math.sin(t * 2.4 + q.x) * 1.4); View.queue(y + 1, function (c) { View.at(c, x, y - (up || 33)); r(c, -15, -30 + b, 30, 28, K); r(c, -14, -31 + b, 28, 30, K); r(c, -13, -30 + b, 26, 28, '#fbf0d6'); r(c, -14, -29 + b, 28, 26, '#fbf0d6'); r(c, -3, -2 + b, 6, 3, K); r(c, -2, -2 + b, 4, 2, '#fbf0d6'); put(c, id, -13, -29 + b); View.world(c); }); }

  /* ====================================================== 1. Pearl */
  var OWN = [['fan', 'a1'], ['sock', 'a2'], ['brush', 'a2'], ['bread', 'a1'], ['keys', 'a5'], ['schoolbag', 'a2'], ['ribbons', 'a6'], ['page', 'a3'], ['strap', 'a4']];
  function ans(t) { for (var i = 1; i <= 6; i++) { if (L('pearl-a' + i).t === t) { return 'pearl-a' + i; } } return 'pearl-a1'; }
  var RIGHT = ['It is hers.', 'It is his.', 'It is his.', 'It is hers.', 'They are hers.', 'It is his.', 'They are theirs.', 'It is mine.', 'It is theirs.'];
  var pearl = { on: 0, x: 0, y: 0, d: 1, mode: 'run', t: 0, item: 0 };
  function pearlDog(c, mode, f, item, tail) {   // 0,0 between her feet; faces right; f 0..3
    var w = '#fbf6ea', m = '#e6dac4', d = '#bfae94', run = mode === 'run', up = run && (f === 1 || f === 3) ? -2 : 0, i, leg = function (x, y, h) { r(c, x - 1, y, 6, h + 1, K); r(c, x, y, 4, h, w); r(c, x, y + h - 2, 4, 2, m); };
    if (mode === 'lie') { Pix.ellipse(c, 0, -7, 18, 7, K); Pix.ellipse(c, 0, -8, 16, 6, w); Pix.ellipse(c, 2, -6, 11, 3, m); for (i = 0; i < 4; i++) { r(c, -11 + i * 6, -19 + (i % 2) * 2, 5, 9, K); r(c, -10 + i * 6, -18 + (i % 2) * 2, 3, 8, w); } Pix.disc(c, 18, -7, 8, K); Pix.disc(c, 18, -7, 7, w); r(c, 20, -11, 2, 2, K); r(c, 24, -8, 3, 3, K); r(c, 21, -3, 4, 3, '#d8788e'); return; }
    if (mode === 'sit') { leg(-9, -7, 6); leg(4, -10, 9); Pix.ellipse(c, -2, -12, 11, 11, K); Pix.ellipse(c, -2, -13, 10, 10, w); Pix.ellipse(c, -4, -8, 7, 5, m); }
    else { var a = [[-12, -8, 7, 4], [-14, -9, 2, 9], [-8, -13, 9, 1], [-13, -9, 7, 5]][run ? f : 0]; leg(a[0], -8 + up, 7); leg(a[1] + 4, -8 + up, run && f === 2 ? 5 : 7); leg(a[2], -8 + up, run && f === 1 ? 5 : 7); leg(a[3] + 4, -8 + up, 7); Pix.ellipse(c, 0, -14 + up, 16, 8, K); Pix.ellipse(c, 0, -15 + up, 15, 7, w); Pix.ellipse(c, 1, -11 + up, 12, 3, m); for (i = 0; i < 5; i++) { r(c, -11 + i * 5, -10 + up + i % 2, 3, 2, d); } }
    var by = mode === 'sit' ? -24 : -22 + up, tx = mode === 'sit' ? -14 : -17; r(c, tx - 4, by + 1 + (tail ? 2 : 0), 8, 10, K); r(c, tx - 3, by + 2 + (tail ? 2 : 0), 6, 8, w); r(c, tx - 5, by - 1 + (tail ? 2 : 0), 6, 5, K); r(c, tx - 4, by + (tail ? 2 : 0), 4, 3, w);
    var hx = mode === 'sit' ? 6 : 15, hy = by - 2; Pix.disc(c, hx, hy, 10, K); Pix.disc(c, hx, hy, 9, w); r(c, hx + 6, hy, 8, 7, K); r(c, hx + 6, hy + 1, 7, 5, w); r(c, hx + 12, hy, 3, 3, K); r(c, hx + 2, hy - 3, 3, 4, K); r(c, hx + 2, hy - 3, 1, 1, w);
    r(c, hx - 9, hy - 6 + (run ? f % 2 : 0), 7, 13, K); r(c, hx - 8, hy - 5 + (run ? f % 2 : 0), 5, 11, m); r(c, hx - 8, hy + 3 + (run ? f % 2 : 0), 5, 3, d); r(c, hx - 2, hy - 12, 6, 4, K); r(c, hx - 1, hy - 11, 4, 3, C.pom); r(c, hx - 7, hy + 8, 12, 3, C.pom); r(c, hx - 1, hy + 10, 3, 3, C.goldL);
    if (item != null && item >= 0) { put(c, OWN[item][0], hx + 5, hy - 4); }
  }
  function lineFree(x0, y0, dx, dy, n) { for (var i = 0; i <= n; i++) { if (Town.blocked(x0 + dx * i, y0 + dy * i)) { return false; } } return true; }
  function pearlStart(force) {
    var px = Math.floor(ET.P.x / T), py = Math.floor((ET.P.y - 2) / T), best = null, m = mem();
    [[1, 0, 11, 6], [-1, 0, 11, 6], [0, -1, 7, 4], [0, 1, 7, 4]].forEach(function (v) { for (var o = 1; o <= 2 && !best; o++) { [o, -o].forEach(function (k) { if (best) { return; } var lx = px + (v[1] ? k : 0) - v[0] * v[2], ly = py + (v[0] ? k : 0) - v[1] * v[2], n = v[2] + v[3]; if (lineFree(lx, ly, v[0], v[1], n) && !Town.blocked(lx + v[0] * n, ly + v[1] * n + 1) && !Town.blocked(lx + v[0] * n, ly + v[1] * n + 2)) { best = [lx, ly, v[0], v[1], n]; } }); } });
    if (!best) { for (var back = 9; back >= 4 && !best; back--) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { [1, -1, 2, -2].forEach(function (k) { if (!best && lineFree(px + (v[1] ? k : 0) - v[0] * back, py + (v[0] ? k : 0) - v[1] * back, v[0], v[1], back + 3)) { best = [px + (v[1] ? k : 0) - v[0] * back, py + (v[0] ? k : 0) - v[1] * back, v[0], v[1], back + 3]; } }); }); } }
    if (!best) { return false; }
    var list = obj(m.pearl) ? m.pearl : (m.pearl = { bag: [] }); if (!Array.isArray(list.bag) || !list.bag.length) { list.bag = (list.got | 0) >= 9 ? shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]) : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (i) { return !m.coin['pearl-' + i]; }); if (!list.bag.length) { list.bag = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); } }
    pearl = { on: 1, x: best[0] * T + 8, y: best[1] * T + 13, vx: best[2], vy: best[3], left: best[4] * T, d: best[2] < 0 ? -1 : 1, mode: 'run', t: 0, item: list.bag[0] }; m.day.pearl = day(); sfx('bark'); return true;
  }
  function pearlTick(dt, s) {
    var p = pearl; if (mem().follow === day() && dayTime(s)) { if (!p.on) { p = pearl = { on: 1, follow: 1, x: ET.P.x - 20, y: ET.P.y + 2, d: 1, mode: 'sit', t: 0, item: -1 }; } var dx = ET.P.x - p.x, dy = ET.P.y + 2 - p.y, D = Math.hypot(dx, dy); if (D > 200) { p.x = ET.P.x - 20; p.y = ET.P.y; } if (D > 24) { p.mode = 'run'; p.d = dx < 0 ? -1 : 1; p.x += dx / D * 70 * dt; p.y += dy / D * 70 * dt; } else { p.mode = 'sit'; } p.t += dt; return; }
    if (!p.on) { return; } if (p.follow) { p.on = 0; return; } if (panel()) { return; } p.t += dt;
    if (p.mode === 'run') { var n = Math.min(p.left, 112 * dt); p.x += p.vx * n; p.y += p.vy * n; p.left -= n; if (p.left <= 0) { if (p.off) { p.on = 0; } else { p.mode = 'sit'; p.t = 0; p.d = ET.P.x < p.x ? -1 : 1; } } }
    else if (p.mode === 'sit' && p.t > 10 && dist(p.x, p.y) > 30) { p.mode = 'run'; p.off = 1; p.left = 180; if (p.vx) { p.d = p.vx; } }
    else if (p.mode === 'lie' && p.t > 4) { p.on = 0; }
  }
  function pearlDraw(t) {
    if (!pearl.on) { return; } var p = pearl, f = p.mode === 'run' ? Math.floor(p.t * 11) % 4 : 0, wag = !STILL && Math.floor(p.t * 7) % 2;
    View.queue(p.y, function (c) { View.at(c, p.x, p.y); View.oval(c, 0, 0, 17, 4, .28); c.save(); c.scale(p.d < 0 ? -1 : 1, 1); pearlDog(c, p.mode, f, p.mode === 'lie' ? -1 : p.item, wag); c.restore(); if (p.mode === 'sit' && p.item >= 0 && !p.follow) { View.at(c, p.x, p.y - 26); r(c, -2, -14 + wag * 2, 5, 9, K); r(c, -1, -13 + wag * 2, 3, 7, C.goldL); r(c, -2, -3 + wag * 2, 5, 4, K); r(c, -1, -2 + wag * 2, 3, 2, C.goldL); } View.world(c); });
  }
  spot('pearl', 'Pearl', 2.6, 2.2, function () { return pearl.on && !pearl.follow && pearl.mode === 'sit' ? [pearl.x / T - 1.3, pearl.y / T - 1.4] : null; }, async function () {
    var p = pearl, i = p.item, right = ans(RIGHT[i]), others = shuffle([1, 2, 3, 4, 5, 6].map(function (n) { return 'pearl-a' + n; }).filter(function (k) { return k !== right; })), m = mem(), plural = i === 4 || i === 6;
    if (plural) { var must = ans(i === 4 ? 'It is hers.' : 'It is theirs.'); others = [must].concat(others.filter(function (k) { return k !== must; })); }
    var bs = [right].concat(others.slice(0, 2)).map(function (k) { return { k: k, v: k, ok: k === right }; }), first = true, got, tx = ['pearl-q', 'pearl-' + (i + 1)];
    if (!L(right).t) { return; }
    for (;;) {
      got = await card({ text: tx, quiet: !first, w: 96, h: 84, buttons: bs, live: 1, pic: function (c, t) { r(c, 0, 0, 96, 84, '#c9ddb0'); r(c, 0, 50, 96, 34, '#e0c48e'); r(c, 0, 50, 96, 1, '#b99a62'); Pix.disc(c, 48, 40, 32, '#e6efcf'); put(c, OWN[i][0], 22, 12 + Math.round(Math.sin(t * 2) * 1), 2); } });
      first = false; if (got === null) { return; } if (got === right) { break; } tx = ['pearl-no', 'pearl-' + (i + 1)]; say('pearl-no');
    }
    p.mode = 'lie'; p.t = 0; m.pearl.bag.shift(); if (!m.coin['pearl-' + i]) { m.pearl.got = (m.pearl.got | 0) + 1; } coin('pearl-' + i); sfx('bark');
    if (m.pearl.got === 9 && !m.follow) { m.follow = day() + 1; } save(); setTimeout(function () { bubble('pearl-ok', herHead); }, 250);
  });

  /* ====================================================== 2. the evening drum and the gates */
  var GH = [[11, 13], [60, 13], [20, 17], [15, 29], [64, 17], [67, 29], [9, 32], [25, 32], [48, 32]];
  var drum = { n: 0, rest: 0, on: 0, day: 0, hide: false, said: {} }, drumEl = null, man = actor('gateman', 'tang-gatelau', 'The gatekeeper', 'gatelau', null), man2 = actor('gateman2', 'tang-gatelau', 'The gatekeeper', 'gatelau', null); man.night = man2.night = 1;
  function drumWanted(s) { return evening(s) && pickedUp(s) && s.day >= 2 && s.day <= 29 && s.day !== 15 && (mem().day.drum !== s.day || drum.closing); }
  function drumHud(show) {
    if (!show) { if (drumEl) { drumEl.style.display = 'none'; } return; }
    if (!drumEl || !drumEl.isConnected) { drumEl = el('button', 'p4-hud', null, stage()); drumEl.type = 'button'; drumEl.setAttribute('aria-label', 'The evening drum'); drumEl.style.pointerEvents = 'auto'; var c = el('canvas', '', null, drumEl); c.width = 28; c.height = 26; c.style.width = '34px'; el('span', '', '', drumEl); drumEl.onclick = function (e) { e.stopPropagation(); drum.hide = !drum.hide; }; }
    drumEl.style.display = ''; underHearts(drumEl);
    var g = drumEl.firstChild.getContext('2d'), hit = drum.beat < .12; g.clearRect(0, 0, 28, 26); g.save(); g.translate(0, hit ? 1 : 0); r(g, 4, 7, 20, 17, K); r(g, 2, 9, 24, 12, K); r(g, 5, 8, 18, 15, C.pom); r(g, 3, 10, 22, 10, C.pom); r(g, 5, 9, 4, 12, '#e8604e'); r(g, 4, 5, 20, 6, K); r(g, 5, hit ? 7 : 6, 18, 4, '#f6e7bf'); for (var i = 0; i < 5; i++) { r(g, 5 + i * 4, 12, 2, 2, C.goldL); r(g, 5 + i * 4, 20, 2, 2, C.goldL); } g.restore();
    r(g, hit ? 6 : 2, hit ? 3 : 0, 9, 2, C.woodL); r(g, hit ? 14 : 18, hit ? 3 : 0, 9, 2, C.woodL); drumEl.lastChild.textContent = drum.hide ? '' : String(Math.floor(drum.n / 10) * 10);
  }
  function nearestGates() { return GH.map(function (g) { return { g: g, d: Math.hypot((g[0] + 1) * T - ET.P.x, g[1] * T - ET.P.y) }; }).sort(function (a, b) { return a.d - b.d; }); }
  function drumTick(dt, s) {
    if (!drumWanted(s)) { drumHud(false); away(man); away(man2); drum.on = 0; return; }
    if (drum.day !== s.day) { drum = { n: 0, rest: 0, on: 1, day: s.day, hide: drum.hide, said: {}, beat: 1 }; }
    drum.on = 1; if (window.MiniGames && MiniGames.active && MiniGames.active()) { drumHud(false); return; }
    var ng = nearestGates(), g; [man, man2].forEach(function (q, i) { g = ng[i].g; q.x = g[0] + 2.15; q.y = g[1] + .75; q.dir = 'down'; });
    if (!panel() && !drum.over) {
      if (drum.rest > 0) { drum.rest -= dt; } else { var b = drum.n; drum.n = Math.min(1000, drum.n + 10 * dt); drum.beat = (drum.beat || 0) + dt; if (drum.beat > .5) { drum.beat = 0; if (window.Snd && !Snd.muted && !window.TEST) { thump(.05); } } if (b < 400 && drum.n >= 400) { drum.rest = 6; } }
      [[1, 'drum-1'], [400, 'drum-2'], [900, 'drum-3']].forEach(function (q) { if (drum.n >= q[0] && !drum.said[q[1]]) { drum.said[q[1]] = 1; if (API.auto || !window.TEST) { bubble(q[1], manAt); } } });
      if (drum.n >= 1000) { drum.over = 1; last(s); }
    }
    drumHud(!cardOn);
  }
  function manAt() { return ng0(); }
  function ng0() { var h = [man.x * T + 8, man.y * T - 20]; return Math.abs(h[0] - View.cam[0] - View.UW / 2) < View.UW / 2 + 40 && h[1] - View.cam[1] > 40 && h[1] - View.cam[1] < View.UH * .7 ? h : [ET.P.x, ET.P.y - 34]; }
  var ac = null;
  function thump(v) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { return; } var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .24); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .26); } catch (e) {} }
  async function last(s) {
    var G = ET.G; drum.closing = 1; mark('drum'); G.busy = true;
    try {
      if (s.day >= 22) { bubble('drum-6', manAt, { many: 1 }); await wait(4400); clearBubs(); return; }
      bubble('drum-4', manAt, { many: 1 }); await wait(3000); clearBubs(); bubble('drum-5', manAt, { many: 1 }); await wait(3800);
      var f = el('div', 'p4-fade', null, stage()); await wait(40); f.style.opacity = 1; await wait(1100); clearBubs(); G.busy = false; ET.enter('home'); await wait(500); f.style.opacity = 0; setTimeout(function () { f.remove(); }, 1200);
    } finally { G.busy = false; drum.closing = 0; }
  }
  function drumDraw(t) {
    if (!drum.on) { return; } var k = Math.max(0, Math.min(1, (drum.n - 900) / 100)) * .74;
    GH.forEach(function (g, i) {
      var x = g[0] * T, y = (g[1] + 1) * T, lit = drum.n > 40 + i * 60; if (Math.abs(x - ET.P.x) > 260 || Math.abs(y - ET.P.y) > 190) { return; }
      if (lit) { View.queue(y + 2, function (c) { [-7, 39].forEach(function (d) { View.at(c, x + d, y - 24); if (CAK.lantern) { CAK.lantern(c, 0, 0, true); } if (View.glow) { View.glow(c, 0, 8, 40, '255,170,90', .3); } }); View.world(c); }); }
      if (k > 0) { View.queue(y - 1, function (c) { View.at(c, x, y); var w = Math.round(32 * k), j, side; for (side = 0; side < 2; side++) { var X = side ? 64 - w : 0; r(c, X, -58, w, 58, K); r(c, X + 1, -57, Math.max(1, w - 2), 56, '#a8302a'); r(c, side ? X + 1 : X + w - 3, -57, 2, 56, '#d25a42'); for (j = 0; j < 4; j++) { if (w > 14) { r(c, X + 5, -50 + j * 13, 3, 3, C.goldL); r(c, X + w - 9, -50 + j * 13, 3, 3, C.goldL); } } } View.world(c); }); }
    });
  }

  /* ====================================================== 3. the camel train */
  var ROAD = [[-1, 24.1], [1.6, 24.1], [4, 23.2], [31, 23.1], [33.4, 25.3], [40.8, 25.3], [43, 22.9], [46, 22.9]], LOADS = [['#4e8a84', '#7ab4ac'], ['#c4262e', '#e8604e'], ['#d9a441', '#f4d27c'], ['#6a3a6a', '#9a5e94'], ['#3f6fa8', '#86b4d8']], SEG = [], RL = 0;
  ROAD.forEach(function (p, i) { if (i) { var q = ROAD[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]) * T; SEG.push([RL, d, q, p]); RL += d; } });
  function onRoad(d) { for (var i = 0; i < SEG.length; i++) { var s = SEG[i]; if (d <= s[0] + s[1] || i === SEG.length - 1) { var f = Math.max(0, (d - s[0]) / s[1]); return [(s[2][0] + (s[3][0] - s[2][0]) * f) * T + 8, (s[2][1] + (s[3][1] - s[2][1]) * f) * T + 12]; } } }
  var train = { on: 0, d: 0, w: 0, passed: 0 }, driver = actor('camelman', 'tang-10', 'Camel driver', 'camel', function () { bubble('camels-1', head(driver)); });
  function camel(c, f, n, dip) {   // 0,0 on the ground under its middle; walks right
    var p = CAK.pic('p4camel' + n + f, 150, 130, 60, 120, function (k) {
      var B = n % 2 ? '#c08c50' : '#b88448', L1 = '#dcae72', D = '#8a5e30', y = -18, q = LOADS[n], up = f % 2 ? -1 : 0, i, off = [[0, 5, 0, -5], [4, 0, -4, 0], [0, -5, 0, 5], [-4, 0, 4, 0]][f], lift = [[0, 0, 0, 3], [3, 0, 0, 0], [0, 3, 0, 0], [0, 0, 3, 0]][f];
      [[-24, 1, 1], [16, 1, 3], [-31, 0, 0], [9, 0, 2]].forEach(function (g) { var X = g[0] + off[g[2]], h = 30 - lift[g[2]]; r(k, X, -30, 8, h, K); r(k, X + 1, -30, 6, h - 1, g[1] ? D : B); r(k, X, -30 + h - 4, 9, 4, K); r(k, X + 1, -30 + h - 4, 7, 3, '#6a4524'); });
      k.translate(0, up); r(k, -36, y - 34, 58, 30, K); r(k, -34, y - 33, 54, 27, B); r(k, -34, y - 33, 54, 4, L1); r(k, -32, y - 10, 50, 4, D); r(k, -40, y - 30, 5, 17, K); r(k, -39, y - 29, 3, 14, D);
      [-28, -2].forEach(function (X) { r(k, X, y - 46, 16, 15, K); r(k, X + 1, y - 45, 14, 14, B); r(k, X + 1, y - 45, 9, 5, L1); });
      r(k, -22, y - 40, 30, 27, K); r(k, -21, y - 39, 28, 25, C.pom); r(k, -21, y - 30, 28, 2, C.goldL); r(k, -21, y - 18, 28, 2, C.goldL); for (i = 0; i < 6; i++) { r(k, -19 + i * 5, y - 14, 2, 4, C.goldL); }
      if (n % 3 === 0) { [-24, -6].forEach(function (X) { r(k, X, y - 62, 19, 24, K); r(k, X + 1, y - 61, 17, 22, q[0]); r(k, X + 1, y - 61, 17, 5, q[1]); r(k, X + 1, y - 51, 17, 2, C.goldL); }); }
      else if (n % 3 === 1) { for (i = 0; i < 3; i++) { r(k, -25, y - 46 - i * 8, 36, 9, K); r(k, -24, y - 45 - i * 8, 34, 7, LOADS[(n + i) % 5][0]); r(k, -24, y - 45 - i * 8, 34, 2, LOADS[(n + i) % 5][1]); Pix.disc(k, 9, y - 42 - i * 8, 3, C.goldL); } }
      else { [-22, -4].forEach(function (X) { Pix.ellipse(k, X + 7, y - 47, 10, 12, K); Pix.ellipse(k, X + 7, y - 47, 9, 11, '#8a5232'); Pix.ellipse(k, X + 4, y - 50, 4, 6, '#b87850'); r(k, X + 2, y - 62, 10, 6, K); r(k, X + 3, y - 61, 8, 4, '#e0c088'); }); }
      for (i = 0; i < 20; i++) { r(k, 18 + (i >> 1), y - 22 - i * 2, 12, 5, K); } for (i = 0; i < 20; i++) { r(k, 19 + (i >> 1), y - 21 - i * 2, 9, 4, i > 13 ? L1 : B); }
      r(k, 24, y - 70, 24, 15, K); r(k, 25, y - 69, 20, 11, B); r(k, 25, y - 69, 20, 3, L1); r(k, 40, y - 65, 9, 9, K); r(k, 40, y - 64, 8, 6, L1); r(k, 32, y - 66, 3, 3, K); r(k, 24, y - 75, 5, 6, K); r(k, 25, y - 74, 3, 4, L1); r(k, 30, y - 58, 14, 2, C.pom); r(k, 24, y - 46, 6, 2, C.pom); r(k, 28, y - 42, 6, 7, K); r(k, 29, y - 41, 4, 5, C.goldL);
      if (n === 2) { r(k, 21, y - 77, 6, 6, K); r(k, 22, y - 76, 4, 4, '#e8604e'); } });
    CAK.put(c, p, 0, dip ? 4 : 0);
  }
  function trainStart() { var P = ET.P, d = P.x < 31 * T && P.y > 17 * T && P.y < 30 * T ? 60 : Math.max(60, Math.min(360, P.x - 330)); train = { on: 1, d: d, w: 0, step: 0, said: 0, dip: -9, near: 0 }; mem().day.camels = day(); }
  function trainTick(dt) {
    if (!train.on) { if (driver.x > -50) { away(driver); } return; } var i, q, stop = panel();
    for (i = -1; i < 5 && !stop; i++) { q = onRoad(train.d - i * 46 + (i < 0 ? -4 : 0)); if (train.d - i * 46 > 0 && ET.P.x > q[0] + 4 && ET.P.x < q[0] + 34 && Math.abs(ET.P.y - q[1]) < 11) { stop = true; } if (dist(q[0], q[1]) < 90) { train.near = 1; } }
    train.wait = stop; if (!stop) { train.d += 30 * dt; train.step += dt * 4; } q = onRoad(train.d + 40); if (train.d + 40 < RL) { driver.x = (q[0] - 8) / T; driver.y = (q[1] - 14) / T; driver.dir = 'right'; driver.moving = !stop; driver.step = train.step; } else { away(driver); }
    if (!train.said && dist(driver.x * T, driver.y * T) < 150 && !panel()) { train.said = 1; bubble('camels-1', head(driver)); }
    if (train.d - 4 * 46 > RL + 20) { train.on = 0; away(driver); if (train.near) { coin('camels'); } }
  }
  function trainDraw(t) {
    if (!train.on) { return; } var i; for (i = 0; i < 5; i++) { (function (i) { var d = train.d - i * 46, q, a; if (d < 0 || d > RL + 10) { return; } q = onRoad(Math.min(d, RL)); a = Math.min(1, d / 30, Math.max(0, (RL + 10 - d) / 30)); View.queue(q[1], function (c) { View.at(c, q[0], q[1]); c.globalAlpha = Math.max(0, a); View.oval(c, 0, -1, 32, 7, .28); camel(c, (Math.floor(train.step) + i) % 4, i, t - train.dip < .9 && train.who === i); if (i < 4) { for (var j = 0; j < 14; j++) { r(c, -40 - j * 3, -52 + Math.round(Math.sin(j / 14 * 3.14) * 8), 3, 2, '#7a4a2c'); } } c.globalAlpha = 1; View.world(c); }); })(i); }
  }
  function nearCamel() { var b = -1, bd = 60; for (var i = 0; i < 5; i++) { var d = train.d - i * 46; if (d < 0 || d > RL) { continue; } var q = onRoad(d), e = dist(q[0], q[1]); if (e < bd) { bd = e; b = i; } } return b; }
  spot('camel', 'Camel', 3, 2.2, function () { if (!train.on) { return null; } var i = nearCamel(); if (i < 0) { return null; } var q = onRoad(train.d - i * 46); return [q[0] / T - 1.5, q[1] / T - 1.6]; }, async function () {
    var i = nearCamel(), m = mem(); train.dip = now(); train.who = i; sfx('honk');
    if (day() >= 10 && !m.n.camelsFive) { await talk([['Little Five', 'camels-3'], [null, 'camels-4'], ['Little Five', 'camels-5'], [null, 'camels-6'], ['Little Five', 'camels-7']]); m.n.camelsFive = 1; save(); return; }
    bubble(i === 2 ? 'camels-2' : 'camels-1', i === 2 ? function () { var d = train.d - 92, q = onRoad(Math.max(0, d)); return train.on ? [q[0], q[1] - 48] : null; } : head(driver));
  });
  // a short talk in the game's own talk box; name null: her own words
  async function talk(list) {
    for (var i = 0; i < list.length; i++) { var l = L(list[i][1]), H = window.HelpLang, old = H && H.text, p; if (!l.t) { continue; } if (l.me && H) { H.text = function () { return ''; }; } try { p = UI.say(list[i][0] || (window.Speaker && Speaker.name && Speaker.name('her')) || (S() || {}).name || 'Chloe', l.t, l.v); } finally { if (H) { H.text = old; } } await p; }
  }

  /* ====================================================== 4. a kite on the pagoda */
  var kidB = actor('kiteboy', BOY, 'The boy', 'kid2', kiteTalk), kidG = actor('kitegirl', GIRL, 'The girl', 'kid1', kiteTalk);
  function kiteDay(s) { return s.day >= 17 && s.day <= 27 && dayTime(s); }
  function fish(c, x, y, a, eye) { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a); var i, h; for (i = -30; i < 24; i++) { h = Math.round(13 * Math.sqrt(Math.max(0, 1 - Math.pow((i + 4) / 27, 2)))); r(c, i, -h - 1, 1, h * 2 + 3, K); if (h > 1) { r(c, i, -h, 1, h * 2 + 1, '#e8862e'); r(c, i, -h, 1, Math.max(1, h >> 1), '#f6b45a'); r(c, i, h - 1, 1, 2, '#c4501e'); } } for (i = 0; i < 16; i++) { r(c, 21 + i, -3 - i * .7, 1, 7 + i * 1.4, K); r(c, 21 + i, -2 - i * .7, 1, 5 + i * 1.4, i % 4 < 2 ? '#c4262e' : '#f4d27c'); } for (i = 0; i < 7; i++) { r(c, -8 + (i % 4) * 7, -6 + (i >> 2) * 7, 4, 1, '#fbe3a6'); r(c, -9 + (i % 4) * 7, -5 + (i >> 2) * 7, 1, 3, '#fbe3a6'); } Pix.disc(c, -21, -3, 5, K); Pix.disc(c, -21, -3, 4, eye ? '#fff' : '#a84a1a'); if (eye) { r(c, -22, -4, 3, 3, K); } r(c, -31, 1, 5, 2, K); c.restore(); }
  function kiteTick(s) { if (!kiteDay(s)) { away(kidB); away(kidG); return; } kidG.x = 26.6; kidG.y = 42.2; kidB.x = 28.2; kidB.y = 42.4; kidG.dir = kidB.dir = mem().n.kite ? 'up' : dist(436, 690) < 70 ? 'down' : 'up'; }
  function kiteDraw(t, s) {
    if (!kiteDay(s) || Math.abs(ET.P.x - 25.5 * T) > 300 || Math.abs(ET.P.y - 40 * T) > 300) { return; } var solved = mem().n.kite, w = STILL ? 0 : Math.sin(t * 1.6);
    View.queue(solved ? 44 * T : 41 * T + 4, function (c) { if (solved) { View.at(c, 27.5 * T, 35.4 * T); for (var i = 0; i < 40; i++) { r(c, 14 - i * .2, 20 + i * 5, 1, 3, 'rgba(255,250,235,.7)'); } fish(c, Math.round(w * 9), Math.round(w * 4), w * .12, true); } else { View.at(c, 25.5 * T + 26, 38.3 * T); for (var j = 0; j < 9; j++) { r(c, -2 + (j % 2), -40 + j * 3, 1, 3, '#f8f2e4'); } fish(c, 0, 14, -1.35 + w * .06, false); } View.world(c); });
    if (!solved && dist(436, 690) < 90 && !panel() && !bubs.length && (API.auto || !window.TEST) && (!kiteDraw.t || t - kiteDraw.t > 14)) { kiteDraw.t = t; kiteDraw.k = !kiteDraw.k; bubble(kiteDraw.k ? 'kite-1' : 'kite-2', head(kiteDraw.k ? kidB : kidG, kiteDraw.k ? 24 : 33)); }
  }
  async function kiteTalk(q) {
    if (mem().n.kite) { bubble('kite-8', head(kidG)); return; }
    var pic = function (c, t) { r(c, 0, 0, 104, 96, '#a9d3e4'); r(c, 0, 70, 104, 26, '#8d9aa6'); for (var i = 0; i < 26; i++) { r(c, i * 4, 70, 2, 26, '#6d7884'); } r(c, 0, 66, 104, 5, K); r(c, 0, 67, 104, 3, '#59606c'); c.save(); c.translate(54, 34); c.scale(1.4, 1.4); fish(c, 0, Math.round(Math.sin(t * 2)), 0, false); c.restore(); };
    say('kite-3'); var first = true, k = 'kite-3', nm = 'The monk', got;
    for (;;) {
      got = await card({ name: nm, text: k, quiet: first, w: 104, h: 96, pic: pic, live: 1, buttons: [{ k: 'kite-a1', v: 1, ok: true }, { k: 'kite-a2', v: 0 }, { t: 'Ask the girl', v: 'g', q: 1 }, { t: 'Ask the boy', v: 'b', q: 1 }] }); first = false;
      if (got === null) { return; } if (got === 1) { break; } k = got === 'g' ? 'kite-4' : got === 'b' ? 'kite-5' : 'kite-7'; nm = got === 'g' ? 'The girl' : got === 'b' ? 'The boy' : 'The monk';
    }
    await talk([['The monk', 'kite-6'], ['The girl', 'kite-8']]); mem().n.kite = 1; coin('kite', 2); save();
  }

  /* ====================================================== 5. the clapper board */
  var clap = { on: 0, t: 0, el: null, froze: 0 };
  function clapArt(c, shut, d) { var n = NOTE[d - 1] || NOTE[0], i; c.clearRect(0, 0, 64, 52); r(c, 4, 16, 56, 34, K); r(c, 6, 18, 52, 30, '#3c3a44'); r(c, 6, 18, 52, 2, '#5a5866'); r(c, 32, 20, 1, 15, '#8a8894'); [[8, 36, 48]].forEach(function (q) { r(c, q[0], q[1], q[2], 1, '#8a8894'); }); c.save(); c.translate(5, 16); c.rotate(shut ? 0 : -.42); r(c, 0, -9, 56, 9, K); for (i = 0; i < 7; i++) { r(c, 2 + i * 8, -8, 5, 7, '#f8f2e4'); } c.restore(); r(c, 4, 12, 7, 7, C.goldL); digits(c, n[0], 10, 21, '#f8f2e4', 2); digits(c, n[1], 38, 21, '#f4d27c', 2); [[10, 40, 20], [34, 40, 16], [10, 43, 14]].forEach(function (q) { r(c, q[0], q[1], q[2], 1, '#a8a4b0'); }); }
  var DIG = ['755557', '262227', '717447', '717117', '557111', '747117', '747557', '711222', '757557', '757117'];
  function digits(c, n, x, y, col, s) { s = s || 1; String(n).split('').forEach(function (d, i) { DIG[d].split('').forEach(function (b, j) { for (var k = 0; k < 3; k++) { if (+b >> (2 - k) & 1) { r(c, x + i * 5 * s + k * s, y + j * s, s, s, col); } } }); }); }
  function visible() { return pl.people.filter(function (q) { return q.x > -50 && Math.abs(q.x * T + 8 - View.cam[0] - View.UW / 2) < View.UW / 2 && Math.abs(q.y * T - View.cam[1] - View.UH / 2) < View.UH / 2; }); }
  function clapStart() {
    clap = { on: 1, t: 0, el: el('button', 'p4-clap', null, stage()), froze: 0, m: 0 }; var e = clap.el, cv = el('canvas', '', null, e); cv.width = 64; cv.height = 52; e.type = 'button'; e.setAttribute('aria-label', 'Clapper board'); e.style.cssText += 'right:max(14px,env(safe-area-inset-right));top:23%;background:none;border:0;padding:0;pointer-events:auto'; clapArt(cv.getContext('2d'), false, day()); mem().day.clap = day();
    e.onclick = function (ev) { ev.stopPropagation(); if (day() < 7 || clap.froze || clap.t < .9) { return; } clap.froze = now(); hold(true); bubs.slice().forEach(drop); bubble('clap-2', herHead); coin('clap'); setTimeout(function () { if (clap.froze) { bubble('clap-3', herHead, { secs: 2.6 }); } }, 1700); };
  }
  // everybody else who walks in the street (js/alive.js) stands still too
  function hold(on) { ((pl.alive || {}).strangers || []).forEach(function (q) { if (on && q.p4sp === undefined) { q.p4sp = q.speed; q.speed = .0001; } else if (!on && q.p4sp !== undefined) { q.speed = q.p4sp; delete q.p4sp; } }); }
  function clapTick(dt) {
    if (!clap.on) { return; } clap.t += dt; var c = clap.el.firstChild.getContext('2d');
    if (clap.m === 0 && clap.t > .7) { clap.m = 1; clapArt(c, true, day()); if (window.Snd && !Snd.muted && !window.TEST) { thump(.12); sfx('knock'); } visible().filter(function (q) { return q.p4line !== '' && !/^(pop4-(gateman|camelman|kite|st5b))/.test(q.id) && q.y * T - 24 - View.cam[1] > 34; }).slice(0, 7).forEach(function (q) { bubble(null, head(q), { text: q.p4line || [].concat(q.say)[0], many: 1, mute: 1, small: 1, secs: 1.2 }); }); }
    if (clap.m === 1 && clap.t > 2.2 && !clap.froze) { clap.m = 2; if (day() < 7) { think('clap-1'); } }
    if (clap.froze && now() - clap.froze > 5.2) { clap.froze = 0; hold(false); clap.m = 3; clap.t = 9; bubble('clap-4', herHead, { secs: 2 }); }
    if (!clap.froze && clap.t > 4.2) { clap.el.remove(); clap.on = 0; }
  }

  /* ====================================================== 6. the storyteller, 7. the notice wall */
  var NOTE = [[3, 1], [8, 1], [14, 1], [16, 1], [19, 1], [20, 1], [20, 2], [20, 3], [20, 4], [20, 5], [20, 6], [20, 7], [20, 8], [20, 9], [20, 10], [21, 1], [22, 1], [24, 1], [24, 2], [30, 1], [31, 1], [31, 2], [31, 3], [31, 4], [31, 5], [31, 6], [31, 7], [31, 8], [31, 9], [52, 1]];
  function heard() { var m = mem(); if (!Array.isArray(m.story)) { m.story = []; } var d = day(); if (m.story.indexOf(d) < 0 && d >= 1 && d <= 30) { m.story.push(d); save(); if (m.story.length >= 10) { coin('teller10'); } if (m.story.length >= 30) { coin('teller30', 3); } } }
  function portrait(who, bg, dx) { return function (c, t) { var im = View.img('assets/characters/char-' + who + '-talk.png'), i, f = (window.Actors && Actors.isTalking && Actors.isTalking(who)) || t < 2.6 ? [0, 2, 3, 2][Math.floor(t * 7) % 4] : t % 4 < .14 ? 1 : 0; r(c, 0, 0, 72, 80, bg || '#e6cb9c'); for (i = 0; i < 9; i++) { r(c, i * 9, 0, 1, 80, 'rgba(122,74,44,.12)'); } r(c, 0, 0, 72, 5, C.tileD); r(c, 0, 5, 72, 2, C.tileDD); Pix.ellipse(c, 36 + (dx || 0), 76, 24, 5, 'rgba(42,26,18,.3)'); if (im) { c.drawImage(im, f * 48, 0, 48, 64, 12 + (dx || 0), 13, 48, 64); } }; }
  async function teller() {
    var s = S(), d = Math.min(30, Math.max(1, s.day | 0)), v, re = d < 18 ? 'teller-b' : d < 30 ? 'teller-c' : 'teller-d'; heard();
    v = await card({ name: 'The storyteller', text: 'teller-' + d, w: 72, h: 80, live: 1, pic: portrait('tang-6'), fixed: 1, buttons: [{ k: 'teller-a', v: 'ask', ok: true }, { t: 'The story so far', v: 'list', q: 1 }, { t: 'Goodbye', v: 'bye', q: 1 }] });
    if (v === 'list') { await card({ name: 'The Jade Ring', body: function (side) { var b = el('div', 'p4-list', null, side); mem().story.slice().sort(function (a, b) { return a - b; }).forEach(function (n) { el('div', '', L('teller-' + n).t, b); }); }, buttons: [{ t: 'Close', v: 0 }] }); return; }
    if (v === 'ask') { await wait(1200); var q = person('storyteller'); if (d < 18) { blink(q); } mark('teller'); bubble(re, head(q)); }
  }
  async function notice() {   // today's sheet; she can lift it and see up to three older ones
    var d = Math.min(30, Math.max(1, day())), i = d, v = 'up', m = mem(); m.day.notice = day(); save();
    while (v && v !== 'x') {
      var bs = [{ t: 'Close', v: 'x', ok: true, q: 1 }]; if (i > 1 && i > d - 3) { bs.unshift({ t: i === d ? 'Yesterday' : 'The day before', v: 'up', q: 1 }); } if (i < d) { bs.unshift({ t: 'Today', v: 'now', q: 1 }); } say('notice-' + i);
      v = await card({ paper: 1, quiet: 1, buttons: bs, fixed: 1, body: (function (n) { return function (side) { el('div', 'p4-no', 'Scene ' + NOTE[n - 1][0] + ' \u00b7 Take ' + NOTE[n - 1][1], side); var e = el('div', 'p4-tx', L('notice-' + n).t, side); if (window.HelpLang) { HelpLang.under(e, L('notice-' + n).t); } }; })(i) });
      if (v === 'up') { i--; } else if (v === 'now') { i = d; }
    }
    coin('notice');
  }

  /* ====================================================== 8. two guards, 9. eight people of the street */
  function truthDone() { var j = ((S() || {}).jobs || {})['guard-truth']; return !!j && (j.n | 0) > 0; }
  async function guard(n, q) {
    var m = mem(), key = 'guard' + n; if (truthDone()) { bubble(n === 1 ? 'guards-5' : 'guards-6', head(q)); return; }
    if (day() < 13) { loud(q, 'guards-' + n, key); return; }
    if (q.lost && now() - q.lost < 10) { bubble(n === 1 ? 'guards-3' : 'guards-4', head(q)); return; }
    var v = await card({ name: 'A guard', w: 72, h: 80, live: 1, pic: withSign('tang-soldier', n === 1 ? 'drop' : 'bowl', '#d8b48c'), quiet: 1, text: 'guards-' + n, buttons: [{ k: n === 1 ? 'guards-a1' : 'guards-a3', v: 1, ok: true }, { k: n === 1 ? 'guards-a2' : 'guards-a4', v: 0 }] }); await wait(1300);
    if (v) { q.lost = now(); bubble(n === 1 ? 'guards-3' : 'guards-4', head(q)); coin(key); } else { loud(q, 'guards-' + n, key, 1); }
  }
  // the blink: both eyes shut, and the same line again, one step louder
  function loud(q, k, key, from) { q.p4n = (q.p4k === day() ? q.p4n | 0 : 0); q.p4k = day(); blink(q); face(q); q.dir = 'down'; bubble(k, head(q), { loud: Math.min(2, Math.max(from || 0, q.p4n)) }); q.p4n++; }
  function withSign(who, id, bg) { var p = portrait(who, bg, -9); return function (c, t) { p(c, t); Pix.disc(c, 45, 34, 2, K); Pix.disc(c, 57, 22, 13, K); Pix.disc(c, 57, 22, 12, '#fbf0d6'); c.drawImage(thing(id), 0, 0, 26, 26, 46, 11, 22, 22); }; }
  var ST = [
    { who: 'tang-1', name: 'A man', path: [[36, 9], [36, 19]], sign: 'sack' }, { who: 'tang-2', name: 'A young woman', path: [[38, 28], [38, 38]], sign: 'letter' }, { who: 'tang-4', name: 'An old man', path: [[55, 6], [68, 6]], sign: 'knee', sp: 13 }, { who: WET, name: 'A wet boy', path: [[22, 30], [41, 30]], sign: 'drop', sp: 46, up: 24 },
    { who: 'tang-9', two: TWIN, name: 'Two women', path: [[27, 15], [44, 15]], sign: 'laugh' }, { fixed: 'waterseller', name: 'The water seller', sign: 'dryCup' }, { who: 'tang-8', name: 'A young man', path: [[49, 15], [66, 15]], sign: 'papers', sp: 30 }, { who: 'tang-10', name: 'A trader', path: [[12, 22], [24, 22]], sign: 'doll' }];
  var OUT = [[1, 5, 7], [2, 3, 8], [4, 7, 2]];
  ST.forEach(function (p, i) { p.n = i + 1; if (p.fixed) { return; } p.q = actor('st' + p.n, p.who, p.name, 'st' + p.n, function () { return street(p); }); p.q.p4line = ''; if (p.two) { p.q2 = actor('st5b', p.two, p.name, 'st5', function () { return street(p); }); } p.i = 0; p.hold = 0; p.cool = 0; });
  function streetTick(dt, s) {
    var g = OUT[((s.visit | 0) + s.day) % 3], ok = dayTime(s);
    ST.forEach(function (p) {
      if (p.fixed) { p.q = person(p.fixed); return; } var q = p.q, on = ok && g.indexOf(p.n) >= 0, d; q.p4line = L('street-' + p.n + '-line').t;
      if (!on) { if (q.x > -50 && dist(q.x * T, q.y * T) > 190) { away(q); if (p.q2) { away(p.q2); } } else if (q.x > -50 && !ok) { away(q); if (p.q2) { away(p.q2); } } if (q.x < -50) { return; } }
      if (q.x < -50) { d = p.path[(p.n + s.day) % 2]; if (dist(d[0] * T, d[1] * T) < 60) { return; } q.x = d[0]; q.y = d[1]; p.i = (p.n + s.day + 1) % 2; }
      if (panel() || clap.froze) { q.moving = false; } else {
        d = dist(q.x * T + 8, q.y * T + 14); p.cool -= dt;
        if (d < 30 && p.cool <= 0) { p.hold += dt; face(q); if (p.hold > 15 || (p.hold > 5 && d > 24)) { p.cool = 9; p.hold = 0; } } else if (d < 13) { face(q); } else { p.hold = 0; if (step(q, p.path[p.i][0], p.path[p.i][1], p.sp || 22, dt)) { p.i = 1 - p.i; } }
        if (d < 44 && may() && !today('st' + p.n)) { mem().day['st' + p.n] = day(); began(); bubble('street-' + p.n + '-line', head(q, p.up)); }
      }
      if (p.q2) { p.q2.x = q.x + .95; p.q2.y = q.y + .12; p.q2.dir = q.dir; p.q2.moving = q.moving; p.q2.step = q.step + 1; }
    });
  }
  async function street(p) {
    if (p.fixed) { p.q = person(p.fixed); } var q = p.q, m = mem(), k = 'street-' + p.n + '-', key = 'street' + p.n, up = p.up; p.hold = 0; p.cool = 0;
    if (day() < 13) { loud(q, k + 'line', key); return; }
    if (m.n[key]) { face(q); bubble(k + 'line', head(q, up)); return; }
    var v = await card({ name: p.name, text: k + 'line', w: 72, h: 80, live: 1, pic: withSign(p.fixed ? q.who : p.who, p.sign, ['#e6cb9c', '#d6dcb8', '#e2d2c0'][p.n % 3]), buttons: [{ k: k + 'true', v: 1, ok: true }, { k: k + 'slip', v: 0 }] }); await wait(1300);
    if (!v) { loud(q, k + 'line', key, 1); return; }
    m.n[key] = 1; q.dir = 'down'; bubble(k + 'answer', head(q, up)); coin(key); save();
    if (ST.every(function (o) { return m.n['street' + o.n]; }) && !m.n.streetAll) { m.n.streetAll = 1; save(); setTimeout(function () { think('street-all'); }, 5200); }
  }
  // what she can see on each of them
  function streetDraw(t) {
    ST.forEach(function (p) {
      var q = p.q; if (!q || q.x < -50) { return; } var x = q.x * T + 8, y = q.y * T + 14, s = q.dir === 'left' ? -1 : 1, bob = q.moving ? Math.floor(q.step) % 2 : 0, back = q.dir === 'up';
      if (Math.abs(x - ET.P.x) > 230) { return; }
      View.queue(y + (p.n === 1 && !back ? -1 : 1), function (c) {
        View.at(c, x, y);
        if (p.n === 1) { Pix.ellipse(c, -s * 9, -46 + bob, 19, 17, K); Pix.ellipse(c, -s * 9, -47 + bob, 18, 16, '#c89a5c'); Pix.ellipse(c, -s * 13, -52 + bob, 9, 8, '#e0b878'); r(c, -s * 9 - 5, -66 + bob, 11, 5, K); r(c, -s * 9 - 4, -65 + bob, 9, 3, '#7a4a2c'); }
        else if (p.n === 2) { r(c, s * 10 - 7, -38 + bob, 13, 10, K); r(c, s * 10 - 6, -37 + bob, 11, 8, '#f8f2e4'); r(c, s * 10 - 1, -34 + bob, 3, 3, C.pom); if (!STILL && t % 3 < 1.6) { c.drawImage(thing('heart'), 4, Math.round(-78 - (t % 3) * 8), 13, 13); } }
        else if (p.n === 3) { r(c, s * 15 - 1, -40, 4, 41, K); r(c, s * 15, -39, 2, 39, '#a06a40'); r(c, s * 15 - 4, -42, 9, 4, K); r(c, s * 15 - 3, -41, 7, 2, '#c89a5c'); }
        else if (p.n === 4) { for (var i = 0; i < 6; i++) { var a = (t * 1.6 + i * .37) % 1; r(c, -14 + i * 5, Math.round(-36 + a * 34), 2, 4, i % 2 ? '#86b4d8' : '#cfe8ee'); } Pix.ellipse(c, 0, 1, 15, 3, 'rgba(80,140,170,.45)'); }
        else if (p.n === 7) { var j = STILL ? 0 : Math.floor(t * 14) % 2; r(c, -9 + j, -34, 18, 13, K); r(c, -8 + j, -33, 16, 11, '#f8f2e4'); r(c, -6 + j, -30, 11, 1, '#5e5a52'); r(c, -6 + j, -27, 9, 1, '#5e5a52'); r(c, -10 + j, -26, 4, 5, '#eec09a'); r(c, 7 + j, -26, 4, 5, '#eec09a'); }
        else if (p.n === 8) { c.drawImage(thing('doll'), s > 0 ? 5 : -21, -38 + bob, 17, 17); }
        View.world(c);
      });
      if (day() >= 13 && !mem().n['street' + p.n] && dist(x, y) < 80 && !bubs.length) { sign(q, p.sign, p.n === 1 ? 42 : p.up ? 24 : 33, t); }
    });
  }

  /* ====================================================== 10. Little Five asks what it is */
  var FIVE = ['phone', 'keysNow', 'pen', 'glasses', 'lipstick', 'toothbrush', 'earphones', 'photo', 'buscard', 'boyphoto'];
  function fiveNew(s) { var n = mem().n.five | 0; return dayTime(s) && s.day >= 10 && s.day <= 29 && n < 10 && n <= (s.day - 10 >> 1) && !today('five') ? n + 1 : 0; }
  async function five(q) {
    var n = fiveNew(S()), m = mem(), first = true, k, v, turned = n % 2; if (!n) { return false; } k = 'five-' + n + '-q';
    for (;;) {
      v = await card({ name: 'Little Five', text: k, w: 96, h: 80, live: 1, pic: function (c, t) { var im = View.img('assets/characters/char-tang-five-talk.png'); r(c, 0, 0, 96, 80, '#e2c896'); r(c, 0, 56, 96, 24, '#c2a06c'); r(c, 0, 55, 96, 1, '#a8824e'); if (im) { c.drawImage(im, (t % 4 < .14 ? 1 : 0) * 48, 0, 48, 64, 0, 12, 48, 64); } c.save(); c.translate(70, 34 + Math.round(Math.sin(t * 2))); if (turned) { c.rotate(Math.PI); } c.drawImage(thing(FIVE[n - 1]), -26, -26, 52, 52); c.restore(); var ay = 44 + Math.round(Math.sin(t * 2) / 2); r(c, 30, ay, 22, 7, K); r(c, 30, ay + 1, 21, 5, '#654434'); r(c, 30, ay + 1, 21, 1, '#7c5442'); r(c, 50, ay - 1, 8, 9, K); r(c, 50, ay, 7, 7, '#eec09a'); r(c, 50, ay, 7, 2, '#f8d4b0'); }, buttons: [{ k: 'five-' + n + '-yes', v: 1, ok: true }, { k: 'five-' + n + '-no', v: 0 }] });
      if (v === null) { return true; } if (v) { break; } k = 'five-no';
    }
    await wait(1700); await talk([['Little Five', n === 9 && !m.n.camelsFive ? 'five-9-b' : 'five-' + n + '-a']]); mark('five'); coin('five' + n);
    if ((m.n.five | 0) >= 10 && !m.n.fiveStone) { await talk([['Little Five', 'five-end']]); m.n.fiveStone = 1; save(); await card({ name: 'His best stone', w: 72, h: 64, vh: 48, pic: function (c) { r(c, 0, 0, 72, 64, '#d6dcb8'); put(c, 'keepstone', 10, 6, 2); } }); }
    return true;
  }

  /* ====================================================== 11. the names on the top wall */
  var FONT = { C: '01110 10001 10000 10000 10000 10001 01110', h: '10000 10000 10110 11001 10001 10001 10001', l: '01100 00100 00100 00100 00100 00100 01110', o: '00000 00000 01110 10001 10001 10001 01110', e: '00000 00000 01110 10001 11111 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', a: '00000 00000 01110 00001 01111 10011 01101', n: '00000 00000 10110 11001 10001 10001 10001', i: '00100 00000 01100 00100 00100 00100 01110' };
  function brushText(c, s, x, y, k) { var n = 0; s.split('').forEach(function (ch, i) { FONT[ch].split(' ').forEach(function (row, j) { row.split('').forEach(function (b, q) { if (b === '1' && n++ < k) { var X = x + i * 19 + q * 3 + (j > 3 ? -1 : 0), Y = y + j * 4; r(c, X, Y, 4, 4, '#1c161e'); r(c, X + (j % 2), Y + 3, 3, 2, '#1c161e'); } }); }); }); return n; }
  function wallPic(st) {
    return function (c, t) {
      var i, j, x, y; r(c, 0, 0, 320, 180, '#f2e8d2'); for (i = 0; i < 70; i++) { r(c, (i * 97) % 320, (i * 53) % 150, 5, 1, i % 2 ? '#e4d6ba' : '#faf3e2'); } r(c, 0, 0, 320, 9, K); r(c, 0, 1, 320, 6, '#8a2c26'); for (i = 0; i < 20; i++) { r(c, i * 16 + 4, 2, 7, 3, '#b8483a'); }
      // old names, as running ink: one wavy line each, thick and thin, that nobody can read (no writing on it, on purpose)
      var h = Pix.hash;
      for (i = 0; i < 20; i++) { x = 9 + i * 16; for (y = 14 + (h(i, 2, 7) * 6 | 0); y < (i > 5 && i < 17 ? 30 : 118);) { var ln = (i > 5 && i < 17 ? 14 : 24) + (h(i, y, 5) * 16 | 0), ink = ['#a89e8a', '#7c7264', '#4e4650', '#b8ae9a', '#5e564e'][h(i, y, 4) * 5 | 0], ph = h(i, y, 6) * 6; for (j = 0; j < ln; j++) { var a = Math.sin(j * .62 + ph), q = Math.sin(j * .23 + ph * 2), wd = 1 + Math.round(1.4 + a * q * 1.6); r(c, Math.round(x + a * 3.2 + q * 1.4), y + j, wd, 1, ink); } y += ln + 8; } }
      r(c, 0, 146, 320, 34, K); r(c, 0, 147, 320, 33, '#8a5a34'); for (i = 0; i < 6; i++) { r(c, i * 60 + (i % 2) * 14, 147, 2, 33, '#6a4226'); } r(c, 0, 147, 320, 2, '#b07a48'); r(c, 226, 158, 40, 13, K); r(c, 228, 159, 36, 10, '#4a4650'); r(c, 232, 161, 24, 6, '#1c161e'); r(c, 234, 162, 8, 1, '#8e8a98');
      if (st.a) { brushText(c, 'Chloe', 114, 44, STILL ? 999 : t * 60); } if (st.b) { brushText(c, 'Daniel', 106, 88, STILL ? 999 : (t - (st.a2 ? 0 : 0)) * 60); }
      if (!st.b) { c.save(); c.translate(st.a ? 116 : 122, st.a ? 116 : 66); r(c, 0, 0, 4, 9, '#1c161e'); for (i = 0; i < 26; i++) { r(c, 2 + i, -4 - i, 4, 4, i < 4 ? C.goldL : i % 2 ? '#a06a40' : '#8a5632'); } c.restore(); }
      if (st.d) { c.save(); c.translate(250, 96); r(c, 0, 14, 12, 7, '#3a3238'); r(c, 10, 7, 4, 10, '#3a3238'); r(c, 12, 6, 7, 4, '#3a3238'); r(c, 1, 20, 2, 8, '#3a3238'); r(c, 9, 20, 2, 8, '#3a3238'); r(c, -12, 6, 5, 5, '#3a3238'); r(c, -10, -2, 2, 8, '#3a3238'); r(c, -14, -6, 3, 5, '#3a3238'); r(c, -7, -7, 3, 6, '#3a3238'); r(c, -15, 1, 5, 2, '#3a3238'); r(c, -7, 2, 6, 2, '#3a3238'); c.restore(); } };
  }
  async function names() {
    var m = mem(), s = S(), st = { a: 0, b: 0 }, v, k = ['names-1', 'names-2'], o = { w: 320, h: 180, vw: 50, vh: 72, live: 1 };
    var show = function (x) { return card(Object.assign({ pic: wallPic(st) }, o, x)); };
    if (m.n.names) { st.a = st.b = 1; if (s.day >= 29) { st.d = 1; } await show({ text: st.d ? 'names-6' : 'names-5' }); return; }
    for (;;) { v = await show({ text: k, buttons: [{ t: 'Chloe', v: 1, ok: true }, { t: 'A-Luo', v: 0 }] }); if (v === null) { return; } if (v) { break; } k = 'names-3'; }
    st.a = 1; k = null; for (;;) { v = await show({ text: k, buttons: [{ t: 'Daniel', v: 1, ok: true }, { t: 'Number Three', v: 0 }] }); if (v === null) { return; } if (v) { break; } k = 'names-4'; }
    st.b = 1; await show({ text: 'names-5' }); m.n.names = 1; if (!obj(s.flags)) { s.flags = {}; } s.flags.names4 = 1; coin('names', 5); save();
  }

  /* ====================================================== 12. Lady Wei's window */
  function pose(n) { return n <= 6 ? 1 : n <= 15 ? 2 : n <= 17 ? 3 : n === 18 ? 4 : n === 19 ? 5 : n === 20 ? 6 : n <= 22 ? 7 : n <= 24 ? 8 : n <= 26 ? 9 : n === 27 ? 10 : n === 28 ? 11 : 12; }
  // one flat dark shape behind the paper: her face from the side, high hair with a pin, sloping shoulders, a straight robe
  function shade(c, p, t) {
    var D = '#4a2a22', s = STILL ? 0 : Math.sin(t * 1.5), low = p === 2 || p === 3 ? 4 : 0, sit = p === 3 || p === 5 || p === 7, H = sit ? 52 : 74, i, y, hy = -H + low, fx = p === 3 ? 4 : 0; c.save(); if (p === 9) { c.translate(Math.round(s * 5), 0); } if (p === 8) { c.translate(0, Math.round(Math.abs(s) * -4)); }
    for (y = -H + 15 + (low >> 1); y < 0; y++) { i = y + H - 15; var w = i < 3 ? 4 + i : i < 9 ? 7 + Math.round((i - 3) * 1.4) : 15 + (y > -10 ? 3 : 0); r(c, -w, y, w * 2, 1, D); }   // neck, shoulders, robe
    r(c, -3 + (fx >> 1), hy + 8, 7, 9, D); Pix.ellipse(c, fx, hy + 2, 8, 9, D); r(c, fx + 7, hy + 1, 3, 3, D); r(c, fx + 6, hy + 5, 3, 2, D); r(c, fx + 4, hy + 9, 4, 2, D);   // neck, face, nose, lips, chin
    if (p === 10) { Pix.ellipse(c, -6, hy + 2, 6, 10, D); r(c, -13, hy + 2, 7, 32, D); r(c, -11, hy + 32, 4, 4, D); Pix.ellipse(c, -2, hy - 8, 7, 4, D); } else { Pix.ellipse(c, fx - 4, hy - 2, 8, 8, D); Pix.ellipse(c, fx - 3, hy - 13, 8, 8, D); Pix.ellipse(c, fx + 1, hy - 20, 5, 4, D); r(c, fx - 17, hy - 14, 30, 2, D); Pix.disc(c, fx - 17, hy - 13, 2, D); r(c, fx + 12, hy - 14, 1, 8, D); r(c, fx + 11, hy - 6, 3, 3, D); }
    var arm = function (x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), k; for (k = 0; k <= n; k++) { r(c, Math.round(x0 + (x1 - x0) * k / n) - 2, Math.round(y0 + (y1 - y0) * k / n) - 2, 5, 6, D); } for (k = 0; k < 12; k++) { r(c, Math.round((x0 + x1) / 2) - 4 + (k >> 2), Math.round((y0 + y1) / 2) + 2 + k, 9 - (k >> 1), 1, D); } };   // an arm with a wide sleeve
    if (p === 1 || p === 2) { arm(11, -H + 27, 30, -H + 20); r(c, 31, -H + 8, 2, 14, D); Pix.ellipse(c, 32, -H + 2, 7, 9, D); } if (p === 3) { Pix.ellipse(c, 15, -14, 12, 7, D); Pix.disc(c, 27, -20, 6, D); r(c, 23, -27, 3, 8, D); r(c, 32, -20, 3, 3, D); r(c, 2, -20, 3, 4, D); } if (p === 5) { r(c, 27, -9, 13, 8, D); r(c, 30, -2, 7, 3, D); r(c, -40, -9, 13, 8, D); r(c, -37, -2, 7, 3, D); }
    if (p === 6) { arm(11, -H + 27, 40, -H + 18); r(c, 41, -H + 10, 2, 9, D); r(c, 40, -H + 13, 4, 2, '#5f9a7a'); } if (p === 7) { r(c, 14, -16, 46, 4, D); r(c, 18, -13, 3, 13, D); r(c, 54, -13, 3, 13, D); arm(10, -34, 28, -22); r(c, 29, -36, 2, 18, D); } if (p === 8) { r(c, -22, -24, 42, 5, D); r(c, -22, -52, 4, 52, D); r(c, 16, -20, 4, 20, D); arm(10, -H + 27, 26, -H + 10); }
    if (p === 9) { arm(11, -H + 27, 32, -H + 16); for (i = 0; i < 36; i++) { r(c, 32 + i, -H + 16 - i, 3, 3, D); } r(c, 28, -H + 13, 8, 3, D); arm(-11, -H + 27, -34, -H + 34); } if (p === 4) { arm(11, -H + 27, 29, -H + 8); r(c, 27, -H + 1, 6, 8, D); } if (p === 11) { arm(11, -H + 27, 28, -H + 12); }
    c.restore();
  }
  function windowPic(n, out) {
    var p = pose(n), open = n >= 29 || n === 18;
    return function (c, t) {
      var i, j; r(c, 0, 0, 200, 140, '#1d2036'); for (i = 0; i < 24; i++) { r(c, (i * 71) % 200, (i * 37) % 40, 1, 1, '#8e94b8'); } if (n === 29) { Pix.disc(c, 176, 20, 11, '#f6efcf'); Pix.disc(c, 180, 17, 9, '#1d2036'); } for (i = 0; i < 26; i++) { r(c, i * 8, 0, 7, 12, i % 2 ? '#30353e' : '#434954'); } r(c, 0, 12, 200, 3, K);
      r(c, 24, 18, 152, 110, K); r(c, 26, 20, 148, 106, '#842620'); r(c, 32, 26, 136, 94, out ? '#3a2a34' : '#ffd27a'); if (!out) { Pix.ellipse(c, 100, 76, 64, 44, '#ffe19a'); Pix.ellipse(c, 100, 76, 40, 32, '#ffedb8'); } c.save(); c.beginPath(); c.rect(32, 26, 136, 94); c.clip(); c.translate(100, 121); if (!out) { shade(c, p, t); } c.restore();
      if (!open) { for (i = 0; i < 8; i++) { r(c, 48 + i * 17 - 1, 26, 2, 94, 'rgba(122,60,36,.85)'); } for (j = 0; j < 5; j++) { r(c, 32, 42 + j * 17, 136, 2, 'rgba(122,60,36,.85)'); } r(c, 98, 26, 5, 94, '#842620'); } else { r(c, 12, 22, 18, 102, K); r(c, 14, 24, 14, 98, '#b23a2c'); r(c, 170, 22, 18, 102, K); r(c, 172, 24, 14, 98, '#b23a2c'); for (j = 0; j < 6; j++) { r(c, 16, 28 + j * 16, 10, 11, '#e2cc98'); r(c, 174, 28 + j * 16, 10, 11, '#e2cc98'); } }
      if (n === 19) { [44, 144].forEach(function (x) { r(c, x, 112, 14, 9, K); r(c, x + 1, 113, 12, 7, '#7fae8e'); }); } r(c, 20, 120, 160, 9, K); r(c, 22, 121, 156, 6, '#b23a2c'); r(c, 22, 121, 156, 2, '#d25a42'); r(c, 0, 129, 200, 11, '#c4b492'); r(c, 0, 129, 200, 1, '#8a7a62');
    };
  }
  async function wei() {
    var n = Math.min(29, Math.max(1, day())), k = 'window-' + pose(n), v; mem().day.window = day();
    v = await card({ name: 'Lady Wei', text: k, w: 200, h: 140, vw: 44, live: 1, pic: windowPic(n), fixed: 1, buttons: n >= 18 ? [{ k: 'window-a1', v: 1, ok: true }, { k: 'window-a2', v: 2 }] : [{ t: 'Good night', v: 0, ok: true }] });
    if (v) { await wait(1300); await card({ name: 'Lady Wei', text: v === 1 ? 'window-b1' : 'window-b2', w: 200, h: 140, vw: 44, live: 1, pic: windowPic(n) }); } if (n === 29) { mem().n.lampOut = 1; } save();
  }
  function winSpot(id, x, y) { spot(id, "Lady Wei's window", 2, 1.4, function (s) { return evening(s) && pickedUp(s) && s.day <= 29 && !(s.day === 29 && mem().n.lampOut) ? [x, y] : null; }, wei); }
  winSpot('window1', 17.6, 8.6); winSpot('window2', 5, 11); winSpot('window3', 14.6, 6.1);
  function winDraw(s, t) {
    if (!evening(s) || s.day > 29 || (s.day === 29 && mem().n.lampOut) || Math.abs(ET.P.x - 15 * T) > 330 || ET.P.y > 26 * T) { return; }
    View.queue(6 * T + 3, function (c) { View.at(c, 15 * T, 6 * T - 12); r(c, -1, -31, 32, 32, K); r(c, 0, -30, 30, 30, '#842620'); r(c, 3, -27, 24, 24, '#ffe19a'); c.save(); c.beginPath(); c.rect(3, -27, 24, 24); c.clip(); c.translate(15, -3); c.scale(.3, .3); shade(c, pose(s.day), t); c.restore(); r(c, 14, -27, 2, 24, '#a05a34'); r(c, 3, -16, 24, 2, '#a05a34'); if (View.glow) { View.glow(c, 15, -14, 44, '255,200,110', .3); } View.world(c); });
  }

  /* ====================================================== 13. one line for her brother */
  var broEl = null;
  function broTick(s, home) {
    var on = home && evening(s) && !panel() && s.day >= 1 && s.day <= 30 && !ET.G.inBed; if (!on) { if (broEl) { broEl.style.display = 'none'; } return; }
    if (!broEl || !broEl.isConnected) { broEl = el('button', 'p4-hud', null, stage()); broEl.type = 'button'; broEl.style.pointerEvents = 'auto'; var c = el('canvas', '', null, broEl); c.width = c.height = 26; c.style.width = '30px'; c.getContext('2d').drawImage(thing('phone'), 0, 0); el('span', '', 'Lao Wu', broEl); broEl.onclick = function (e) { e.stopPropagation(); if (!panel()) { ET.run(brother); } }; }
    broEl.style.display = ''; underHearts(broEl);
  }
  function phonePic(st) {
    return function (c, t) { var i, im = View.img('assets/characters/portrait-passer-bo.png') || View.img('assets/characters/char-passer-bo-talk.png'); r(c, 0, 0, 120, 172, '#1a1626'); Pix.ellipse(c, 60, 86, 58, 80, '#26203a'); r(c, 16, 6, 88, 160, K); r(c, 18, 8, 84, 156, '#2e2a34'); r(c, 22, 16, 76, 138, '#3b4a6a'); r(c, 22, 16, 76, 10, '#2a3650'); r(c, 86, 19, 8, 4, '#8e94b8'); r(c, 26, 19, 6, 4, '#c4262e');
      r(c, 38, 30, 44, 44, K); r(c, 39, 31, 42, 42, '#e6cb9c'); if (im) { if (im.naturalWidth === im.naturalHeight || im.naturalWidth < 90) { c.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight, 40, 32, 40, 40); } else { c.drawImage(im, 0, 4, 48, 34, 39, 34, 42, 38); } }
      for (i = 0; i < 4; i++) { r(c, 28, 80 + i * 15, 64, 12, K); r(c, 29, 81 + i * 15, 62, 10, i === 3 ? '#d6e8b8' : '#c8d2e6'); for (var j = 0; j < 14; j++) { var h = 1 + ((j * 7 + i * 5) % 6); r(c, 42 + j * 3, 86 + i * 15 - (h >> 1), 2, h, st.on && i === 3 && j < (t * 9) % 15 ? '#c4262e' : '#5a6688'); } r(c, 33, 83 + i * 15, 5, 6, '#3b4a6a'); }
      if (st.on && t % 1 < .6) { Pix.disc(c, 60, 147, 5, '#c4262e'); } else { Pix.disc(c, 60, 147, 5, '#7a2a34'); } r(c, 58, 145, 2, 2, '#f8c4cc'); };
  }
  async function brother() {
    var m = mem(), n = Math.min(30, Math.max(1, day())), all = Array.isArray(m.bro) ? m.bro : (m.bro = []), i = n, v = 'now', st = { on: 1 };
    if (all.indexOf(n) < 0) { all.push(n); save(); if (all.length >= 10) { coin('brother', 2); } } all.sort(function (a, b) { return a - b; });
    while (v && v !== 'x') {
      var at = all.indexOf(i), bs = [{ t: 'Good night', v: 'x', ok: true, q: 1 }, { t: 'Say it', v: 'say', q: 1, stay: function (e) { if (e.dataset.on) { return; } e.dataset.on = 1; e.textContent = 'Say it now ...'; setTimeout(function () { e.textContent = 'Saved.'; delete e.dataset.on; }, 3600); } }]; if (at > 0) { bs.push({ t: 'Older', v: 'old', q: 1 }); } if (i !== n) { bs.push({ t: 'Tonight', v: 'now', q: 1 }); }
      v = await card({ name: 'Lao Wu', text: 'brother-' + i, w: 120, h: 172, vh: 80, live: 1, pic: phonePic(st), fixed: 1, buttons: bs, tap: (function (n) { return function () { say('brother-' + n); }; })(i), body: function (side) { var e = el('div', 'p4-nm', n === 28 && i === 28 ? 'No signal. Saved. 28 messages for Lao Wu.' : 'No signal. Saved.', side); e.style.color = '#5e4632'; } });
      if (v === 'old') { i = all[at - 1]; } else if (v === 'now') { i = n; }
    }
  }

  /* ====================================================== 14. Old Zhou and the fruit he does not have */
  var MEL = ['pom', 'gourd', 'cup', 'stone', 'jar', 'plums', 'redpear', null];
  function melonOn(s) { var m = mem(), n = m.n.melon | 0; return dayTime(s) && (s.visit | 0) >= 1 && s.day >= 5 && s.day <= 29 && n < 8 && (!m.day.melon || s.day - m.day.melon >= 3) ? n + 1 : 0; }
  spot('melon', 'Old Zhou', 1.2, .8, function (s) { return melonOn(s) ? [9.9, 27] : null; }, async function () {
    var n = melonOn(S()), m = mem(), zh = 'tang-zhou', id = MEL[n - 1]; if (!n) { return; }
    if (n === 1) { await talk([[null, 'melon-0'], ['Old Zhou', 'melon-00']]); }
    await card({ name: 'Old Zhou', text: 'melon-' + n + '-q', w: 96, h: 80, live: 1, pic: function (c, t) { var im = View.img('assets/characters/char-' + zh + '-talk.png'), low = id ? 0 : 14; r(c, 0, 0, 96, 80, '#d6dcb8'); for (var i = 0; i < 12; i++) { r(c, i * 8, 0, 4, 9, i % 2 ? '#4e8a84' : '#f4ecda'); r(c, i * 8 + 4, 0, 4, 9, i % 2 ? '#f4ecda' : '#4e8a84'); } r(c, 0, 9, 96, 1, K); if (im) { c.drawImage(im, (t % 4 < .14 ? 1 : 0) * 48, 0, 48, 64, 2, 13 + low, 48, 64); } r(c, 0, 66, 96, 14, K); r(c, 0, 67, 96, 13, '#a06a40'); r(c, 0, 67, 96, 2, '#c89a5c'); if (id) { put(c, id, 46, 14 + Math.round(Math.sin(t * 2)), 2); } }, buttons: [{ k: 'melon-' + n + '-a', v: 1, ok: true }] });
    await wait(900); mark('melon'); coin('melon' + n); if (n === 8) { await wait(1200); await talk([['Old Zhou', 'melon-end']]); await card({ name: 'A ripe pear', w: 72, h: 64, vh: 48, pic: function (c) { r(c, 0, 0, 72, 64, '#d6dcb8'); put(c, 'pear', 10, 6, 2); } }); }
  });
  function melonDraw(s, t) { if (!melonOn(s) || Math.abs(ET.P.x - 11 * T) > 230 || Math.abs(ET.P.y - 26 * T) > 170) { return; } View.queue(27 * T + 6, function (c) { var b = STILL ? 0 : Math.round(Math.sin(t * 2) * 2); View.at(c, 10.4 * T, 23.6 * T); [[-10, 0, 9], [10, 0, 9], [0, -4, 13], [0, 4, 10]].forEach(function (q) { Pix.disc(c, q[0], q[1] + b, q[2] + 1, K); }); [[-10, 0, 9], [10, 0, 9], [0, -4, 13], [0, 4, 10]].forEach(function (q) { Pix.disc(c, q[0], q[1] + b, q[2], '#fbf0d6'); }); Pix.disc(c, 6, 18 + b, 4, K); Pix.disc(c, 6, 18 + b, 3, '#fbf0d6'); c.drawImage(thing('quest'), -11, -13 + b, 22, 22); View.world(c); }); }

  /* ====================================================== 15. the monk */
  var FROM = [2, 2, 2, 13, 13, 18, 28], puff = -9;
  function monk(q) { var m = mem(), n = m.n.monk | 0, k; if (day() < 2) { k = 1; } else if (today('monk')) { k = Math.max(1, m.monkK | 0); } else { k = n < 7 && FROM[n] <= day() ? n + 1 : Math.max(1, n); if (k > n) { mark('monk'); } else { m.day.monk = day(); } m.monkK = k; save(); } bubble('monk-' + k, head(q)); }
  function monkDraw(s, t) {
    var q = person('monk'); if (!q || !dayTime(s) || Math.abs(ET.P.x - q.x * T) > 240 || Math.abs(ET.P.y - q.y * T) > 170) { return; } var x = q.x * T + 8, y = q.y * T + 14, f = STILL ? 0 : Math.floor(t * 2.2) % 4, sw = [0, 5, 9, 5][f], i, a = Math.min(1, (t - puff) / 2.4);
    View.queue(y + 2, function (c) { View.at(c, x, y); for (i = 0; i < 26; i++) { r(c, -8 - Math.round(i * (.35 + sw * .025)), -34 + i, 3, 2, K); r(c, -8 - Math.round(i * (.35 + sw * .025)) + 1, -34 + i, 1, 2, '#c89a5c'); } var bx = -17 - Math.round(sw * .7); r(c, bx - 5, -9, 14, 10, K); r(c, bx - 4, -8, 12, 8, '#d8b34e'); for (i = 0; i < 4; i++) { r(c, bx - 3 + i * 3, -6, 1, 6, '#a8822e'); } for (i = 0; i < 16; i++) { var s2 = a < 1 ? Math.sin(a * 3.14) * 22 : 0; r(c, -36 - (i * 7 % 17) - Math.round(s2 * ((i % 5) - 1.5) * .6), -1 - (i * 5 % 7) - Math.round(s2 * (i % 3) * .5), 4, 2, ['#c8742e', '#d9a441', '#a84a1a', '#93762e'][i % 4]); } View.world(c); });
  }
  spot('leaves', 'Leaves', 1.2, 1, function (s) { var q = dayTime(s) && person('monk'); return q ? [q.x - 2.4, q.y] : null; }, function () { puff = now(); });

  /* ---------- the people the map already has: my words for them ---------- */
  var MINE = {
    storyteller: function () { return teller(); }, monk: function (q) { monk(q); }, waterseller: function () { return street(ST[5]); }, 'lion-guard': function (q) { return guard(1, q); }, 'palace-guard': function (q) { return guard(2, q); }
  };
  var mine = null;
  function hook() {
    if (!window.Visits || !Visits.person || Visits.person === mine) { return; } var orig = Visits.person;
    mine = Visits.person = async function (q) { var s = S(); if (q && s && s.month === MONTH && Town.place === 'changan') { if (q._p4 !== undefined) { return q._p4 ? q._p4(q) : null; } if (MINE[q.id]) { return MINE[q.id](q); } if (q.id === 'five' && await five(q)) { return; } } return orig.apply(this, arguments); };
  }
  (function () { var q = person('monk'); if (q) { q.who = MONK; } q = person('storyteller'); if (q) { q.x = 34; } pl.spots.forEach(function (p) { if (p.id === 'noticewall' && !p.act) { p.act = notice; p.label = 'Notice wall'; } }); })();
  spot('names', 'The top of the pagoda', 3, 1, function (s) { return dayTime(s) && s.day >= 13 && s.day <= 29 ? [22, 41] : null; }, names);
  function tellerDraw(t, s) {
    var q = person('storyteller'); if (!q || !dayTime(s) || Math.abs(ET.P.x - q.x * T) > 240 || Math.abs(ET.P.y - q.y * T) > 170) { return; } var x = q.x * T + 8, y = q.y * T + 14, up = !STILL && t % 5 < 1.4;
    View.queue(y + 1, function (c) { View.at(c, x, y); c.save(); c.translate(9, up ? -34 : -24); r(c, -1, -10, 14, 14, K); r(c, 0, -9, 12, 12, '#f6e7bf'); r(c, 0, -5, 12, 2, '#c4262e'); r(c, 5, 3, 3, 7, '#7a4a2c'); c.restore(); r(c, 15, -7, 13, 8, K); r(c, 16, -6, 11, 5, '#7a4a2c'); r(c, 16, -6, 11, 2, '#b07a48'); View.world(c); });
    if (dist(x, y) < 46 && may() && !today('tellerSelf')) { mem().day.tellerSelf = day(); began(); heard(); bubble('teller-' + Math.min(30, day()), head(q)); }
  }
  function guardDraw(t) { [['lion-guard', 'drop', 1], ['palace-guard', 'bowl', 2]].forEach(function (g) { var q = person(g[0]); if (q && dist(q.x * T + 8, q.y * T + 14) < 90 && !mem().coin['guard' + g[2]] && !bubs.length) { sign(q, g[1], 34, t); } }); }
  function noticeDraw(t) { if (mem().day.notice === day() || Math.abs(ET.P.x - 30 * T) > 230 || Math.abs(ET.P.y - 9 * T) > 170) { return; } var f = STILL ? 0 : Math.round(Math.sin(t * 3) * 2); View.queue(10 * T + 2, function (c) { View.at(c, 30.4 * T, 9.1 * T); r(c, 0, 0, 14, 16, K); r(c, 1, 1, 12, 14, '#efd58a'); r(c, 3, 4, 8, 1, K); r(c, 3, 7, 6, 1, K); r(c, 9, 11 - f, 5, 5, K); r(c, 9, 11 - f, 4, 4, '#fbf0d6'); r(c, 4, -3, 4, 5, C.pom); View.world(c); }); }

  /* ---------- who starts by itself ---------- */
  function director(dt, s) {
    var k = s.day + '|' + s.phase; if (k !== tKey) { tKey = k; T0 = now(); } idle = ET.P.moving ? 0 : idle + dt; if (!dayTime(s) || !may()) { return; }
    var v = s.visit | 0, d = s.day, t = now() - T0;
    if (d >= 3 && d <= 29 && d % 2 && v >= 1 && !today('camels') && !train.on && ET.P.x < 45 * T && ET.P.y > 16 * T && ET.P.y < 31 * T) { began(); trainStart(); return; }
    if (d >= 2 && d <= 29 && v >= 1 && !today('pearl') && !pearl.on && !train.on && mem().follow !== d) { if (pearlStart()) { began(); return; } }
    if (d >= 2 && d <= 29 && d % 3 === 2 && !today('clap') && idle > 1.2 && !pl.people.some(function (q) { return q.x > -50 && dist(q.x * T + 8, q.y * T + 14) < 64; })) { began(); clapStart(); }
  }

  /* ---------- into the frame ---------- */
  var base = World.draw, lastT = 0, fz = 0;
  // Old Town's changes (the fountain, the flags, the lanterns of js/alive.js) belong to Old Town: not in Chang'an
  var chg = null;
  function oldTown(off) { var t = window.DATA && DATA.TOWN; if (!t) { return; } if (off && !chg && t.changes) { chg = t.changes; t.changes = []; } else if (!off && chg) { t.changes = chg; chg = null; } }
  function tidy() { oldTown(false); if (bubs.length) { clearBubs(); } drumHud(false); if (broEl) { broEl.style.display = 'none'; } if (clap.on) { clap.el.remove(); clap.on = 0; clap.froze = 0; hold(false); } }
  World.draw = function (c, o) {
    var s = S(); if (!s || (s.month | 0) !== MONTH || !window.Town || Town.place !== 'changan' || !o) { tidy(); return base.call(this, c, o); }
    var o2 = o;
    try {
      hook(); oldTown(true); var t = performance.now() / 1000, dt = Math.min(.05, Math.max(0, t - (lastT || t))); lastT = t; broTick(s, o.scene === 'home');
      if (o.scene !== 'out') { bubbles(); drumHud(false); return base.call(this, c, o); }
      streetTick(dt, s); kiteTick(s); drumTick(dt, s); trainTick(clap.froze ? 0 : dt); pearlTick(clap.froze ? 0 : dt, s); clapTick(dt); director(dt, s); bubbles();
      var night = !dayTime(s), ppl = (o.people || []).filter(function (p) { return p.x > -200 && !acts.some(function (q) { return q.who === p.who && Math.abs(q.x * T + 8 - p.x) < 5 && Math.abs(q.y * T + 14 - p.y) < 5; }); });
      acts.forEach(function (q, i) { if (q.x > -50 && (!night || q.night)) { ppl.push({ who: q.who, x: q.x * T + 8, y: q.y * T + 14, dir: q.dir, moving: q.moving && !clap.froze, step: q.step, seed: 31 + i }); } });
      if (!night && !kiteDay(s) && person('storyteller')) { [[BOY, 1.5, 2.1], [GIRL, .1, 2.5]].forEach(function (k, i) { var q = person('storyteller'); ppl.push({ who: k[0], x: (q.x + k[1]) * T + 8, y: (q.y + k[2]) * T + 12, dir: 'up', moving: false, step: 0, seed: 71 + i }); }); }
      pl.people.forEach(function (q) { if (q.blinkAt && t - q.blinkAt < .45) { ppl.forEach(function (p) { if (p.who === q.who && Math.abs(q.x * T + 8 - p.x) < 5 && Math.abs(q.y * T + 14 - p.y) < 5) { p.y -= .5; p.dir = 'down'; p.moving = false; p.seed = -t / 1.7; } }); } });
      o2 = Object.assign({}, o, { people: ppl, under: function (cc) {
        if (o.under) { o.under(cc); }
        if (dayTime(s)) { streetDraw(t); tellerDraw(t, s); guardDraw(t); noticeDraw(t); monkDraw(s, t); kiteDraw(t, s); melonDraw(s, t); if (fiveNew(s) && person('five') && dist(person('five').x * T, person('five').y * T) < 120 && !bubs.length) { sign(person('five'), 'quest', 25, t); } }
        else { drumDraw(t); winDraw(s, t); } trainDraw(t); pearlDraw(t); View.world(cc); } });
    } catch (e) { if (!API.err) { API.err = e; console.error("Chang'an pop-ups", e); } }
    return base.call(this, c, o2);
  };

  var API = window.ChanganPops = {
    may: function () { return { ok: may(), panel: panel(), t: now() - T0, self: now() - lastSelf, door: atDoor(), key: tKey, idle: idle }; },
    auto: false, hold: false, err: null,
    // starts one now, for the checks and pictures
    start: function (id) { return id === 'pearl' ? pearlStart(1) : id === 'camels' ? trainStart() : id === 'clap' ? clapStart() : id === 'teller' ? teller() : id === 'notice' ? notice() : id === 'names' ? names() : id === 'window' ? wei() : id === 'brother' ? brother() : id === 'five' ? five(person('five')) : id === 'kite' ? kiteTalk(kidG) : /^st\d$/.test(id) ? street(ST[id.slice(2) - 1]) : id === 'monk' ? monk(person('monk')) : id === 'guard1' ? guard(1, person('lion-guard')) : id === 'guard2' ? guard(2, person('palace-guard')) : id === 'melon' ? pl.spots.filter(function (p) { return p.id === 'pop4-melon'; })[0].act() : id === 'catch' ? pl.spots.filter(function (p) { return p.id === 'pop4-pearl'; })[0].act() : null; },
    bubble: bubble, close: function () { if (cardOn && cardEnd) { cardEnd(); } clearBubs(); if (clap.on) { clap.t = 9; clap.froze = 0; } }, drum: function (n) { if (n != null) { drum.n = n; } return drum; }, train: function () { return train; }, pearl: function () { return pearl; }, street: ST, road: ROAD,
    lines: function () { var o = []; L('x'); Object.keys(TX).forEach(function (k) { o.push([TX[k].v, TX[k].t]); }); return o; },
    state: function () { return { pearl: pearl.on && pearl.mode, train: train.on, drum: drum.on && drum.n, clap: clap.on, bubbles: bubs.map(function (b) { return b.e.textContent; }), card: !!cardOn }; }
  };
})();

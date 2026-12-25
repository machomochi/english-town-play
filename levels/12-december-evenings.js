/* EnglishTown: December's thirty evenings, "Pick Daniel up" (plans/12-december/story.md, "His evening"; the screen is ui/parts/pickup.js).
   The words are curriculum/lines/12-evening.csv (pickup-m12-d<day>, -a: before, -z: after, alone-, night-), their Chinese
   curriculum/goals-zh/12-evening.csv. This file is the table: where he waits, what he holds, who stands there, and the few
   nights that look different. Loaded before levels/12-december.js, which reads it as DATA.DEC_PICKUP. Plain script, offline.

   What an evening can say here on top of pickup.js (at, with, hold, prop, sleep, alone, sad):
     go      the mission, when "Pick Daniel up" is wrong that night (days 12 and 22: he isn't the one who waits)
     see     what the button on that spot says, on a night nobody stands there
     folk    who else stands in the street: [street sheet, x, y from him in map units, way they look]
     lift    he stands this many units up a ladder (day 8)
     ride    who sits on his shoulders (day 24)
     wakes   the line he wakes up at: until then his eyes are shut on the talk screen, too (day 19)
     sit     [x, y] in map units: he sits there (a bench, the step of his own door); 'shut': with his eyes closed (day 19)
     kite    the red kite is up in the sky, on his string (day 28)
     nocoat  he is out without his coat (day 14)
     there   who stands on that spot instead of him, once she has walked on to it (day 22: Auntie Fong)
     show    { start: ..., a1: ... }   what changes at a line: 'nobody' (he isn't here yet), 'him' (here he is), 'street' (the picture
             goes), 'talker' (whoever talks tonight, but not him), or a picture's name from PIC
     soft    a heart, but no laughing face (day 27: they have both been crying)
     quiet   no hearts and no jolly button (days 20 to 22); beside: he walks home next to her and isn't carried (days 20 and 21, ui/parts/pickup.js)
     end     the last button, instead of "Let's go home!" */
(function () {
  'use strict';
  var D = window.DATA; if (!D) { return; }
  var ME = 12, SEA = 'dec-sea', PHOTO = 'dec-photo', WINDOW = 'dec-window';
  var FAMILY = [['mum-winter', 24, 3, 'left'], ['lao-yi-winter', -42, 5, 'right'], ['lao-er-winter', 40, 12, 'left'], ['lao-san-winter', -56, 14, 'right'], ['lao-si-winter', 25, 24, 'left']];

  var T = D.DEC_PICKUP = {
    1: { at: 'cafe', hold: 'tea' },
    2: { at: 'mailbox', hold: 'letter' },
    3: { at: 'bus-stop' },
    4: { at: 'lumi' },
    5: { at: 'noodles', hold: 'takeaway' },
    6: { at: 'sea-view' },
    7: { at: 'barber', hold: 'phone' },
    8: { at: 'wish-tree', lift: 26 },
    9: { at: 'fong', hold: 'rice' },
    10: { at: 'chess', prop: 'chess', folk: [['lau-winter', 30, 2, 'left']] },
    11: { at: 'cafe', 'with': 'ben' },
    12: { at: 'pier', go: 'Walk to the end of the pier', see: SEA, show: { start: 'pier', a1: 'pier2' } },
    13: { at: 'bus-stop', alone: true },
    14: { at: 'home', alone: true, nocoat: true },
    15: { at: 'noodles', prop: 'bowls', folk: [['unclebo-winter', -30, 0, 'right']] },
    16: { at: 'lumi', 'with': 'coco' },
    17: { at: 'bakery', hold: 'bag' },
    18: { at: 'bus-stop', sleep: true },
    19: { at: 'bench', alone: true, sleep: true, sit: [624, 295, 'shut'], wakes: 'z2' },
    20: { at: 'lumi', see: WINDOW, quiet: true, beside: true, end: 'Go home', show: { start: 'window', a1: 'window', a2: 'window2', a3: 'him' } },
    21: { at: 'mailbox', quiet: true, beside: true, end: 'Go home' },
    22: { at: 'pier', alone: true, sad: true, quiet: true, go: "Take Dad's photo to the pier", see: PHOTO, by: 'fong', show: { start: 'photo', a3: 'street', main: 'talker' }, there: 'fong-winter' },
    23: { at: 'home', sit: [104, 486] },
    24: { at: 'bus-stop', ride: 'lao-wu-winter', folk: FAMILY, show: { start: 'arrive' } },
    25: { at: 'market', folk: [['lao-wu-winter', -22, 4, 'right'], ['lau-winter', 30, -2, 'left']] },
    26: { at: 'noodles', folk: FAMILY.concat([['lao-wu-winter', -14, 22, 'right'], ['unclebo-winter', 16, -8, 'down']]) },
    27: { at: 'sea-bench', soft: true, sit: [905, 647], also: ['mum-winter', 919, 647] },
    28: { at: 'lookout', kite: true, folk: [['lao-wu-winter', 22, 4, 'left']], show: { start: 'hill', z1: 'hill2' } },
    29: { at: 'home' },
    30: { at: 'wish-tree', end: 'Look at the clock', show: { start: 'tree', main: 'tree2', z1: 'label', z2: 'tree3' }, folk: [['lao-wu-winter', 4, 20, 'up'], ['coco-winter', -44, -3, 'right'], ['ben-winter', -58, 3, 'right'], ['unclebo-winter', -72, -3, 'right'], ['wong-winter', -86, 3, 'right'], ['chen-winter', -100, -3, 'right'],
      ['fong-winter', -30, 34, 'up'], ['mum-winter', -14, 36, 'up'], ['lau-winter', 2, 38, 'up'], ['mei', -24, 52, 'up'], ['lao-yi-winter', -8, 54, 'up'], ['lao-er-winter', 8, 56, 'up'], ['lao-san-winter', -16, 70, 'up'], ['lao-si-winter', 0, 72, 'up']] }
  };
  if (!window.document || !window.PickUp || !window.Formats) { return; }   // (the voice tool reads the table without a page)

  var PU = window.PickUp, V = function (p) { return window.View && View.img ? View.img('assets/' + p) : null; };
  function live() { return !!(window.Levels && Levels.live && Levels.live() === ME); }
  function S() { return (window.ET && ET.S && ET.S()) || {}; }
  function tonight() { return live() ? T[S().day] || null : null; }
  var playing = 0;                       // the day whose scene is on screen now

  /* ---------- the mission, and what the button on the spot says ---------- */
  var verb = PU.verb, where = PU.where, name = window.Speaker && Speaker.name;
  PU.verb = function () { var e = tonight(); return e && e.go ? e.go : verb.apply(PU, arguments); };
  PU.where = function (day) { var e = live() && T[day]; return e && e.go ? '' : where.apply(PU, arguments); };
  [12, 20, 22].forEach(function (d) { var who = T[d].by; Object.defineProperty(T[d], 'by', { enumerable: true, get: function () { return playing ? who : T[d].see; } }); });
  if (name) { Speaker.name = function (id) { return id === SEA ? 'Look at the sea' : id === PHOTO ? "Dad's photo" : id === WINDOW ? 'Look in the window' : name.apply(Speaker, arguments); }; }

  /* ---------- in the street ---------- */
  var COAT = { grandma: 'fong-winter', waiter: 'unclebo-winter', 'boutique-owner': 'coco-winter', barista: 'ben-winter', 'passer-lee': 'lau-winter' };
  var people = PU.people, under = PU.under, wear = PU.wear, NOBODY = 'dec-nobody', himHere = false, walked = false;
  function known(s) { return window.Actors && Actors.WHO && Actors.WHO[s]; }
  // he isn't drawn: nobody waits there (12, 22), he is still inside (20), or this file draws him on his ladder (8) or sitting down (19, 23, 27)
  PU.wear = function () { var e = tonight(); return e && S().phase === 'nap' && ((e.see && !himHere) || e.lift || e.sit) ? NOBODY : wear.apply(PU, arguments); };
  if (window.Actors) {
    if (Actors.WHO) { Actors.WHO[NOBODY] = { small: 1 }; }
    var draw = Actors.draw; Actors.draw = function (c, who) { return who === NOBODY ? undefined : draw.apply(Actors, arguments); };
    if (window.Shadow && Shadow.actor) { var sh = Shadow.actor; Shadow.actor = function (c, who) { return who === NOBODY ? undefined : sh.apply(Shadow, arguments); }; }
  }
  PU.people = function (G) {
    var out = people.apply(PU, arguments), e = tonight(), b = G && G.bf; if (!e || !b || b.scene !== G.scene) { return out; }
    out.forEach(function (q) { if (COAT[q.who] && known(COAT[q.who])) { q.who = COAT[q.who]; } });
    if (e.there && walked && known(e.there)) { out.push({ who: e.there, x: b.x, y: b.y, dir: 'left', seed: 19 }); }
    (e.folk || []).forEach(function (f, i) { if (known(f[0])) { out.push({ who: f[0], x: b.x + f[1], y: b.y + f[2], dir: f[3], seed: 20 + i, noShadow: !!f[4] }); } });
    return out;
  };
  // the two in the square stand where the old banyan's snowy crown doesn't hide them (10: the chess table)
  var spot = PU.spot;
  PU.spot = function () { var pl = live() && window.Places && Places.get && Places.get('old-street-snow'), w = pl && pl.wait; if (w && w.chess && !w.chess.dec) { w.chess = Object.assign({}, w.chess, { tx: 34, ty: 21, dec: 1 }); } var o = spot.apply(PU, arguments), e = tonight(); if (o && e && e.sit) { o.x = e.sit[0]; o.y = e.sit[1] + 3; } return o; };
  function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
  // somebody of the street, sitting: the thighs are shorter from the front (as in life/shanghai.js)
  function seated(c, who, x, y, shut) {
    var im = V('characters/char-' + who + '-walk.png'), bl = shut && V('characters/char-' + who + '-talk.png'); if (!im) { return; } View.at(c, x, y);
    c.drawImage(bl || im, bl ? 48 : 0, 0, 48, 45, -24, -54, 48, 45); c.drawImage(im, 0, 53, 48, 11, -24, -9, 48, 11); View.world(c);
  }
  PU.under = function (c, G) {
    var e = tonight(), b = G && G.bf;
    if (e && b && b.scene === G.scene && window.View) {
      if (e.lift) {
        var x = b.x, y = b.y;
        View.queue(y - 1, function (cc) { [-9, 7].forEach(function (d) { R(cc, x + d, y - 82, 3, 82, '#2b2b2b'); R(cc, x + d + 1, y - 81, 1, 80, '#b9814a'); }); for (var i = 6; i < 80; i += 10) { R(cc, x - 7, y - i, 15, 3, '#2b2b2b'); R(cc, x - 7, y - i + 1, 15, 1, '#d9a868'); } });
        View.queue(y, function (cc) { Actors.draw(cc, 'him', x, y - e.lift, { dir: 'up', seed: 2, noShadow: true }); });
      }
      if (e.sit) { View.queue(e.sit[1], function (cc) { seated(cc, 'him-winter', e.sit[0], e.sit[1], e.sit[2]); if (e.also) { seated(cc, e.also[0], e.also[1], e.also[2]); } }); }
      if (e.ride) { View.queue(b.y - 1, function (cc) { Actors.draw(cc, e.ride, b.x, b.y - 16, { dir: window.ET && ET.P && ET.P.x < b.x ? 'left' : 'right', seed: 5, noShadow: true }); }); }
      if (e.kite) {
        // the same hand as in the afternoon (old-street-snow.js): his far arm up with the reel, the kite to the left of it and above every head
        View.queue(b.y + (ET.P.x > b.x ? -0.1 : 0.1), function (cc) {   // she is on his other side: he turns round, and the arm is behind him
          var im = V('world/prop-dec-kite.png'), t = performance.now() / 1000, kx = -290 + Math.sin(t * .8) * 8, ky = -112 + Math.sin(t * 1.3) * 4, hx = -14, hy = -39, i, u;
          View.at(cc, b.x, b.y); cc.fillStyle = '#2b161b';
          for (i = 0; i <= 260; i++) { u = i / 260; cc.fillRect(Math.round(kx + 57 + (hx - kx - 57) * u), Math.round(ky + 16 + (hy - ky - 16) * u + Math.sin(u * Math.PI) * 9), 1, 1); }
          if (window.Snow && Snow.kiteArm) { Snow.kiteArm(cc); }
          if (im) { cc.save(); cc.translate(Math.round(kx) + 72, Math.round(ky)); cc.scale(-1, 1); cc.drawImage(im, 0, 0); cc.restore(); }
          View.world(cc);
        });
      }
    }
    return under.apply(PU, arguments);
  };
  // day 14: his coat is at home, on its hook, and that is the whole evening
  function noCoat() { var e = tonight(); return !!(e && e.nocoat && S().phase === 'nap'); }
  function hung(L, o, k) { var was = L[o]; if (!was) { return; } var now = Object.create(was); Object.defineProperty(now, k, { configurable: true, enumerable: true, get: function () { return noCoat() ? '' : was[k]; } }); L[o] = now; }
  // day 22: from the pier she walks on to Auntie Fong's stool (pickup.js, walks)
  if (window.Levels && Levels.use) { var use = Levels.use; Levels.use = function () { var r = use.apply(this, arguments); if (live() && D.LEVEL) { hung(D.LEVEL, 'costume', 'him'); hung(D.LEVEL, 'heads', 'bf'); D.LEVEL.walks = Object.assign({}, D.LEVEL.walks, { 'pickup-m12-d22-a3': 'fong' }); } return r; }; }

  /* ---------- the scene on the talk screen ---------- */
  var css = document.createElement('style');
  css.textContent = '.box.lesson.pickup > .dec-pic { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0; image-rendering: pixelated; pointer-events: none; }'
    + ' .box.lesson.pickup.dec-nobody > .ls-stand:not(.pu-me):not(.pu-with):not(.pu-lamp) { visibility: hidden; } .box.lesson.pickup.dec-nobody:not(.pu-her-talks) .ls-panel > .sp-tab { visibility: hidden !important; }';
  document.head.appendChild(css);

  var PIC = {};   // name: { id, step, him: his own figure is on the screen beside it, draw(c, ms, step, floor) }. floor: the row the talk box starts at
  function show(what) {
    var box = document.getElementById('box'); if (!box) { return; }
    var old = box.querySelector('.dec-pic'), n = PIC[what]; himHere = what === 'him' || !!(n && n.him); walked = what === 'street' || what === 'talker';
    box.classList.toggle('dec-nobody', n ? !n.him : what === 'nobody');
    if (!n) { if (old) { old.remove(); } return; }
    if (old && old.dataset.pic === n.id) { if (old.step !== n.step) { old.step = n.step; old.t0 = Date.now(); } return; }
    if (old) { old.remove(); }
    var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 640; cv.height = 360; cv.className = 'dec-pic'; cv.dataset.pic = n.id; cv.setAttribute('aria-hidden', 'true'); cv.step = n.step; cv.t0 = Date.now();
    box.insertBefore(cv, box.firstChild);
    (function frame() {
      if (!cv.isConnected) { return; }
      // the talk box is drawn smaller on a small phone: the picture still fills the screen from edge to edge
      var st = (document.getElementById('stage') || document.documentElement).getBoundingClientRect(), bx = box.getBoundingClientRect(), z = (box.offsetWidth && bx.width / box.offsetWidth) || 1, size = [st.left, st.top, st.width, st.height, bx.left, bx.top, z].map(function (v) { return v.toFixed(2); }).join();
      if (cv.size !== size) { cv.size = size; cv.style.width = (st.width + 4) / z + 'px'; cv.style.height = (st.height + 4) / z + 'px'; cv.style.left = (st.left - 2 - bx.left) / z - box.clientLeft + 'px'; cv.style.top = (st.top - 2 - bx.top) / z - box.clientTop + 'px'; }
      var r = cv.getBoundingClientRect(), pn = box.querySelector('.ls-panel'), q = pn && pn.offsetHeight ? pn.getBoundingClientRect().top - r.top : 0, k = Math.max(r.width / 640, r.height / 360), f = q && k ? Math.max(170, Math.min(300, q / k)) : 217;
      cv.floor = cv.floor ? cv.floor + (f - cv.floor) * .3 : f;
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
      try { n.draw(c, Date.now() - cv.t0, cv.step, Math.round(cv.floor)); } catch (e) { cv.remove(); return; }
      setTimeout(frame, 50);
    })();
  }

  var play = PU.play, F = window.Formats;
  PU.play = function (day) {
    var e = live() && T[day]; if (!e) { return play.apply(PU, arguments); }
    var id = 'pickup-m12-d' + day, at = {}, last = '', screen = F.screen;
    ((window.LINES && LINES.lines) || []).forEach(function (r) { if (r.id === id) { at[r.line] = 'main'; } else if (r.id.indexOf(id + '-') === 0) { at[r.line] = r.id.slice(id.length + 1); if (r.format === 'after') { last = at[r.line]; } } });
    F.screen = function () {                        // this scene's own screen, once
      F.screen = screen;
      var sc = screen.apply(F, arguments), say = sc.say, cont = sc.cont, react = sc.react, asleep = !!(e.wakes && sc.fig);
      function eyes(shut) { var f = sc.fig; asleep = shut; f.base = shut ? 1 : 0; f.react(''); if (shut) { f.el.classList.remove('shake'); } }   // his eyes stay shut while he talks in his sleep
      if (asleep) { eyes(true); }
      sc.say = function (line) {
        var k = at[line], said; if (k && e.show && e.show[k]) { show(e.show[k]); if (e.show[k] === 'him' && sc.puCap) { sc.puCap.style.display = 'none'; } }   // he is here: what she saw before is over
        if (asleep && k === e.wakes) { eyes(false); }
        said = say.apply(sc, arguments);
        return e.sad && k === last ? said.then(function () { return cont.call(sc, 'Next', 'next'); }).then(function (r) { stay(); return r; }) : said;   // the lamp picture follows: she goes on when she has read it
      };
      sc.cont = function (label) { var a = [].slice.call(arguments); if (label === "Let's go home!" && e.end) { a[0] = e.end; } return cont.apply(sc, a); };
      sc.react = function (mood) { return asleep ? undefined : e.soft && mood === 'happy' && sc.fig ? sc.fig.emote('heart') : e.quiet ? react.call(sc, mood === 'happy' ? 'oops' : mood, null) : react.apply(sc, arguments); };
      if (e.show && e.show.start) { setTimeout(function () { var b = document.getElementById('box'); if (playing === day && b && !b.querySelector('.dec-pic') && !himHere) { show(e.show.start); } }, 0); show(e.show.start); }
      return sc;
    };
    // the street lamp picture stands on the talk box's own edge, however many lines the words take
    function stay() { var n = 0, iv = setInterval(function () { var b = document.getElementById('box'), l = b && b.querySelector('.pu-lamp'), pn = b && b.querySelector('.ls-panel'); if (l && pn) { l.style.bottom = (b.clientHeight - pn.offsetTop) + 'px'; } if (++n > 60 || (!l && n > 20)) { clearInterval(iv); } }, 60); }
    playing = day; himHere = false;
    var end = function () { playing = 0; walked = false; F.screen = screen; var b = document.getElementById('box'); if (b) { b.classList.remove('dec-nobody'); } };
    return play.apply(PU, arguments).then(function (r) {
      end();
      return day === 30 ? Object.assign({}, r, { boat: true }) : r;   // midnight: no walk home and no bed, the countdown is next (js/main.js, pickUp)
    }, function (x) { end(); throw x; });
  };

  /* ---------- day 20: through Lumi's window, from the dark street ---------- */
  var DOWN = 0, LEFT = 1, RIGHT = 2, UP = 3;
  // one person of the street, feet at (x, y), s times their size; step: walking
  function man(c, sheet, way, x, y, s, step) { var im = V('characters/char-' + sheet + '-walk.png'); if (im) { c.drawImage(im, (step || 0) % 4 * 48, way * 64, 48, 64, Math.round(x - 24 * s), Math.round(y - 63 * s), 48 * s, 64 * s); } }
  function stand(c, sheet, way, x, y, s, step) { c.fillStyle = '#0b153055'; var w = 11 * s; c.fillRect(Math.round(x - w), Math.round(y - 3), w * 2, 5); c.fillRect(Math.round(x - w + 4), Math.round(y - 5), w * 2 - 8, 9); man(c, sheet, way, x, y, s, step); }
  function windowPic(c, t, step) {
    // the wall in the dark, then the bright window with the shop in it
    c.fillStyle = '#1b2440'; c.fillRect(0, 0, 640, 360);
    for (var y = 0; y < 360; y += 24) { for (var x = (y / 24 % 2) * 24 - 24; x < 640; x += 48) { c.fillStyle = (x * 7 + y * 3) % 5 ? '#202b4b' : '#25325a'; c.fillRect(x + 1, y + 1, 46, 22); } }
    var X = 150, Y = 34, W = 340, H = 200;
    c.fillStyle = '#ffd98a22'; c.fillRect(X - 26, Y - 18, W + 52, H + 40); c.fillStyle = '#ffd98a22'; c.fillRect(X - 14, Y - 10, W + 28, H + 24);
    c.fillStyle = '#2a1420'; c.fillRect(X - 12, Y - 12, W + 24, H + 24); c.fillStyle = '#8f3a5c'; c.fillRect(X - 9, Y - 9, W + 18, H + 18); c.fillStyle = '#c4618a'; c.fillRect(X - 9, Y - 9, W + 18, 4); c.fillStyle = '#2a1420'; c.fillRect(X - 3, Y - 3, W + 6, H + 6);
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip();
    var room = V('world/room-lumi.png'); if (room) { c.drawImage(room, 140, 60, 340, 200, X, Y, W, H); } else { c.fillStyle = '#f0a8c0'; c.fillRect(X, Y, W, H); }
    c.fillStyle = '#ffd98a30'; c.fillRect(X, Y, W, H);
    man(c, 'him-winter', 2, X + 122, Y + 236, 3); man(c, 'coco-winter', 1, X + 224, Y + 236, 3);
    // the box: out of his coat, over to her, then down into the drawer
    var k = step ? Math.min(1, t / 1400) : 0, d = step ? Math.max(0, Math.min(1, (t - 1900) / 900)) : 0, bx = X + 148 + 46 * k, by = Y + 112 + (step ? 0 : Math.max(0, 1 - t / 700) * 16) + d * 60;
    var im = V('world/prop-dec-ringbox.png'); if (im && d < 1) { c.drawImage(im, 0, 0, 24, 20, Math.round(bx - 12), Math.round(by - 10), 24, 20); }
    c.restore();
    // the bars of the window, frost in its corners, snow on the sill
    c.fillStyle = '#2a1420'; c.fillRect(X + W / 3 - 38, Y, 5, H); c.fillRect(X + W * 2 / 3 + 34, Y, 5, H);
    c.fillStyle = '#eaf4ff88'; for (var i = 0; i < 7; i++) { c.fillRect(X, Y + H - 30 + i * 4, 34 - (6 - i) * 5, 4); c.fillRect(X + W - 34 + (6 - i) * 5, Y + H - 30 + i * 4, 34 - (6 - i) * 5, 4); }
    c.fillStyle = '#cfdff2'; c.fillRect(X - 18, Y + H + 8, W + 36, 12); c.fillStyle = '#fafafa'; c.fillRect(X - 18, Y + H + 4, W + 36, 8); c.fillRect(X - 8, Y + H, W + 16, 5);
    man(c, 'cx-her', 3, 86, 330, 4);   // she stands outside, in the dark
    c.fillStyle = '#0b153066'; c.fillRect(0, 0, 138, 360);
    flakes(c, t, 46);
  }
  function flakes(c, t, n) { c.fillStyle = '#fafafa'; for (var i = 0; i < n; i++) { var x = (i * 97 + Math.sin(t / 900 + i) * 9 + 640) % 640, y = (i * 53 + (Date.now() / 1000) * (16 + i % 5 * 5)) % 360; c.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, i % 3 ? 2 : 3); } }
  // a painted place, moved up so that the row people stand on is at the edge of the talk box; flip: seen the other way round
  function place(c, art, row, floor, flip) {
    var im = V('world/bg-dec-' + art + '.png'), up = Math.min(0, floor - 5 - row); c.fillStyle = '#1b2440'; c.fillRect(0, 0, 640, 360); if (!im) { return up; }
    c.save(); if (flip) { c.translate(640, 0); c.scale(-1, 1); } c.drawImage(im, 0, up); if (up) { c.drawImage(im, 0, 360 + up, 640, -up, 0, 360 + up, 640, -up); } c.restore(); return up;
  }
  function tint(c, list) { var g = c.createLinearGradient(0, 0, 0, 360); list.forEach(function (x) { g.addColorStop(x[0], x[1]); }); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, 640, 360); c.restore(); }
  function glow(c, x, y, r, col) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,200,110,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function line(c, x0, y0, x1, y1, sag) { c.fillStyle = '#fafafa'; for (var i = 0; i <= 160; i++) { var u = i / 160; c.fillRect(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag), 1, 1); } }

  /* ---------- days 12 and 22: the end of the pier ---------- */
  function pierPic(c, t, step, floor) {
    place(c, 'harbour', 258, floor, true); var y = floor - 6, u = step === 1 ? Math.min(1, t / 1300) : 0;
    stand(c, 'cx-her', step === 1 && u === 1 ? RIGHT : UP, 278, y - 6, 2);
    if (step === 1) { stand(c, 'him-winter', u < 1 ? UP : LEFT, 350 - 16 * u, y + 118 - 124 * u, 2 + (1 - u) * 1, u < 1 ? Math.floor(t / 110) : 0); }
    if (step === 2) { var im = V('world/home-photo.png'), a = Math.min(1, t / 700); if (im) { c.save(); c.globalAlpha = a; c.fillStyle = '#0b153088'; c.fillRect(338, y - 104, 84, 69); c.drawImage(im, 336, y - 108, 80, 65); c.restore(); } }
    flakes(c, t, 60);
  }
  PIC.pier = { id: 'pier', step: 0, draw: pierPic }; PIC.pier2 = { id: 'pier', step: 1, him: 1, draw: pierPic }; PIC.photo = { id: 'pier', step: 2, draw: pierPic };

  /* ---------- day 24: six bags, one small brother on top, everybody else behind ---------- */
  function arrivePic(c, t, step, floor) {
    place(c, 'busstop', 290, floor); tint(c, [[0, '#4a57a0'], [.5, '#7a7fc0'], [1, '#8a93d0']]);
    var up = Math.min(0, floor - 5 - 290), y = floor - 6, bob = Math.floor(t / 420) % 2; glow(c, 556, 116 + up, 90, 'rgba(255,190,90,.55)'); glow(c, 520, 40 + up, 80, 'rgba(255,190,90,.35)'); glow(c, 110, 150 + up, 130, 'rgba(255,210,130,.28)');
    [['lao-yi-winter', 446], ['lao-san-winter', 340], ['lao-er-winter', 394], ['lao-si-winter', 494], ['mum-winter', 288]].forEach(function (p, i) { stand(c, p[0], LEFT, p[1], y - (i < 3 ? 12 : 0), 2); });
    man(c, 'lao-wu-winter', LEFT, 196, y - 52 - bob, 2); stand(c, 'him-winter', LEFT, 196, y - bob, 2);
    [[170, -8, '#b9483c'], [222, -6, '#4a6fae'], [164, -26, '#5f8f4e'], [226, -26, '#c08a4e'], [174, -44, '#8a5aa0'], [218, -46, '#d0a23c']].forEach(function (b) { var X = b[0], Y = y + b[1] - bob; c.fillStyle = '#2b2b2b'; c.fillRect(X - 10, Y - 14, 20, 17); c.fillRect(X - 5, Y - 19, 10, 6); c.fillStyle = b[2]; c.fillRect(X - 8, Y - 12, 16, 13); c.fillStyle = '#ffffff44'; c.fillRect(X - 8, Y - 12, 16, 3); });
    stand(c, 'cx-her', RIGHT, 122, y, 2); flakes(c, t, 50);
  }
  PIC.arrive = { id: 'arrive', step: 0, him: 1, draw: arrivePic };

  /* ---------- day 28: the red kite over the harbour, nearly dark ---------- */
  function hillPic(c, t, step, floor) {
    place(c, 'lookout', 318, floor); tint(c, [[0, '#4c549a'], [.18, '#8d6fa8'], [.34, '#f0997a'], [.42, '#7a78b4'], [1, '#8289c4']]);
    var y = floor - 6, s = t / 1000, kx = 132 + Math.sin(s * .7) * 12, ky = 14 + Math.sin(s * 1.2) * 6, im = V('world/prop-dec-kite.png');
    line(c, kx + 24, ky + 26, step ? 316 : 366, step ? y - 52 : y - 62, 14); if (im) { c.drawImage(im, Math.round(kx), Math.round(ky)); }
    stand(c, 'cx-her', RIGHT, 246, y - 4, 2); stand(c, 'lao-wu-winter', step ? UP : RIGHT, 322, y, 2); stand(c, 'him-winter', LEFT, 384, y - 4, 2);
    flakes(c, t, 26);
  }
  PIC.hill = { id: 'hill', step: 0, him: 1, draw: hillPic }; PIC.hill2 = { id: 'hill', step: 1, him: 1, draw: hillPic };

  /* ---------- day 30: everybody under the wish tree, one minute before midnight ---------- */
  function treePic(c, t, step, floor) {
    var up = place(c, 'tree', 292, floor, true), y = floor - 6; tint(c, [[0, '#7f86c4'], [1, '#9aa2dc']]); glow(c, 512, 146 + up, 120, 'rgba(255,190,90,.5)'); glow(c, 598, 40 + up, 90, 'rgba(255,190,90,.4)');
    ['ben-winter', 'chen-winter', 'wong-winter', 'unclebo-winter', 'fong-winter', 'lau-winter', 'mei'].forEach(function (w, i) { stand(c, w, LEFT, 262 + i * 43, y - 24, 2); });
    ['coco-winter', 'lao-wu-winter', 'mum-winter', 'lao-si-winter', 'lao-san-winter', 'lao-er-winter', 'lao-yi-winter'].forEach(function (w, i) { stand(c, w, LEFT, 240 + i * 43, y - (i === 1 && Math.floor(t / 300) % 4 === 0 ? 4 : 0), 2); });
    // the ladder on the trunk; he goes up it at the end, one branch higher
    var lx = 150, h = step >= 1 ? Math.min(1, (step === 3 ? .6 : 0) + t / 1800 * (step === 3 ? .4 : .6)) * 78 : 0; if (step === 2) { h = 47; }
    c.fillStyle = '#2b2b2b'; [-20, 14].forEach(function (d) { c.fillRect(lx + d, 0, 7, y); }); for (var i = 14; i < y; i += 18) { c.fillRect(lx - 16, y - i, 34, 6); } c.fillStyle = '#b9814a'; [-18, 16].forEach(function (d) { c.fillRect(lx + d, 0, 3, y); }); c.fillStyle = '#d9a868'; for (i = 14; i < y; i += 18) { c.fillRect(lx - 14, y - i + 2, 30, 2); }
    man(c, 'him-winter', UP, lx, y - 4 - h, 2, step !== 2 && step > 0 && t < 1800 ? Math.floor(t / 200) : 0); stand(c, 'cx-her', LEFT, 198, y, 2);
    flakes(c, t, 60);
    var im = step === 2 && V('world/nov-story-label.png'); if (im) { var a = 1 - Math.pow(1 - Math.min(1, t / 500), 3); c.fillStyle = 'rgba(11,21,48,' + .45 * a + ')'; c.fillRect(0, 0, 640, 360); c.drawImage(im, 104, Math.round(floor - 126 * a), 300, 118); }
  }
  PIC.tree = { id: 'tree', step: 0, him: 1, draw: treePic }; PIC.tree2 = { id: 'tree', step: 1, him: 1, draw: treePic }; PIC.label = { id: 'tree', step: 2, him: 1, draw: treePic }; PIC.tree3 = { id: 'tree', step: 3, him: 1, draw: treePic };

  PIC.window = { id: 'window', step: 0, draw: windowPic }; PIC.window2 = { id: 'window', step: 1, draw: windowPic };
  if (window.View && View.img) { setTimeout(function () { if (live()) { ['world/room-lumi.png', 'world/prop-dec-ringbox.png', 'world/prop-dec-kite.png', 'world/home-photo.png', 'world/nov-story-label.png', 'world/bg-dec-harbour.png', 'world/bg-dec-busstop.png', 'world/bg-dec-lookout.png', 'world/bg-dec-tree.png'].forEach(V); } }, 3000); }
})();

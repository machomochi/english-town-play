/* EnglishTown: the nine keepsakes in December, one small thing from every world (plans/12-december/story.md, look.md section 5,
   pop-ups.md). They came home in her bag and stand on her shelf from day 1, beside one empty place. From day 3 they don't stay
   there: one by one they turn up outside, each where it would like to be (the shell by the sea, the hairpin with the flowers, the
   script page at Ben's door). Small footprints lead away from every one; on day 27 she meets who carried them.
     In the street   she walks up and picks it up: one line, one coin, and it is back on the shelf. It waits until she finds it,
                     rests from day 20 to 23, and on day 30 whatever is still outside has come home by itself.
     In her room     the shelf stands under the window next to her father's photo: E or a tap opens it. The Year Album opens from the
                     same card once she has written in it. A thing she taps is one
                     sentence about that world; a gap is a hint where to look; the empty place is only waiting.
   Words: curriculum/lines/12-popups.csv (get-, keep-, gone-, shelf-). Helpers: DecPops.kit (life/december.js), loaded before this.
   Pictures: prop-dec-keep-*.png, prop-dec-shelf.png, closeup-dec-shelf.png. Save: S.pop12.got[id] = the day she picked it up.
   Only in December: in every other month her room is exactly as it was.
   window.Keepsakes: {LIST, state(id), found(), open(), auto}. Plain script, offline. */
(function () {
  'use strict';
  var K = window.DecPops && DecPops.kit; if (!K) { return; }
  var T = K.T, r = K.r, API, PRE = 'prop-dec-keep-';
  // in the shelf's own order: id, the day it is gone from the shelf, where it lies (map units), what she can tap (tiles: x, y, w, h), where the footprints go
  var LIST = [
    { id: 'script', day: 8, x: 178, y: 337, box: [10.2, 20, 2, 1.5], to: [-1, .5] },
    { id: 'hairpin', day: 5, x: 575, y: 338, box: [35.1, 20, 1.9, 1.5], to: [.3, 1] },
    { id: 'sketch', day: 10, x: 762, y: 252, box: [46.6, 15, 2.2, 1.5], to: [.2, 1] },
    { id: 'marble', day: 3, x: 330, y: 352, box: [0, 0, 2.6, 2.2], to: [-1, .1] },
    { id: 'shell', day: 15, x: 736, y: 592, box: [45, 36, 2.2, 1.8], to: [-.2, -1] },
    { id: 'cog', day: 13, x: 668, y: 430, box: [40.6, 25.9, 2, 1.6], to: [-1, .3] },
    { id: 'diary', day: 27, x: 158, y: 516, box: [8.8, 30.9, 2.2, 1.6], to: [-1, -.1] },
    { id: 'bell', day: 17, x: 706, y: 344, box: [43.2, 20.1, 2, 1.9], to: [.5, 1] },
    { id: 'keytag', day: 24, x: 128, y: 487, box: [7, 30, 2, 1.5], to: [1, .4] }
  ], BY = {}; LIST.forEach(function (k) { BY[k.id] = k; k.x0 = k.x; });
  var picked = null, ding = 0, roll = 0;
  function got() { return K.mem().got; }
  // 'home' it never left, 'out' somewhere in the street, 'back' she found it
  function state(k) { var d = K.day(); return got()[k.id] ? 'back' : d < k.day || d > 29 ? 'home' : 'out'; }
  function outside(k) { var s = K.S(); return !!s && s.phase === 'tasks' && !K.sad(s.day) && state(k) === 'out' && (!picked || picked.k !== k); }
  function count() { return LIST.filter(function (k) { return got()[k.id]; }).length; }

  /* ---------- in the street ---------- */
  function take(k) {
    if (picked || !outside(k)) { return; } picked = { k: k, t: K.now(), x: k.x, y: k.y }; got()[k.id] = K.day(); K.save(); K.sfx('secret'); ET.P.dir = Math.abs(k.x - ET.P.x) < 10 ? 'up' : k.x < ET.P.x ? 'left' : 'right';
    var im = PRE + k.id, l = [['get-' + k.id, K.herHead, 0, im]]; if (k.id === 'diary') { l = [['get-diary', K.herHead, 0, im], function () { K.sfx('meow'); }, .9, ['get-diary-2', K.herHead]]; } else if (K.L('get-' + k.id + '-2').t) { l.push(['get-' + k.id + '-2', K.herHead]); }
    K.tell(l, function () { K.coin('keep-' + k.id); picked = null; });
  }
  LIST.forEach(function (k) {
    k.spot = K.spot('keep-' + k.id, 'Pick it up', k.box[2], k.box[3], function () { return outside(k) && !(k.id === 'marble' && roll > 0) ? k.id === 'marble' ? [k.x / T - 1.3, k.y / T - 1.1] : [k.box[0], k.box[1]] : null; }, function () { take(k); });
    // the footprints: twelve small ones, from the thing and away, never quite in a line
    k.paws = []; for (var i = 1; i < 13; i++) { var a = Pix.hash(i, k.day, 5) * 6 - 3; k.paws.push([Math.round(k.x + k.to[0] * i * 8 + (Math.abs(k.to[0]) < .6 ? (i % 2 ? 3 : -3) + a * .5 : 0)), Math.round(k.y + 3 + k.to[1] * i * 8 + (Math.abs(k.to[0]) < .6 ? 0 : (i % 2 ? 3 : -3) + a * .5))]); }
  });
  // the cat sits on the diary, in her scarf; while she does, she isn't at Chloe's heels
  var CAT = { x: BY.diary.x, y: BY.diary.y - 2, dir: 'down', step: 0, seed: 77 };
  function catThere() { return K.live() && (outside(BY.diary) || !!picked && picked.k === BY.diary); }
  var D = Actors.draw; Actors.draw = function (c, who) { if (who === 'companion' && K.month() && (catThere() || DecPops.catAway && DecPops.catAway())) { return; } return D.apply(this, arguments); };
  K.pop({
    tick: function (dt, s, t) {
      var m = BY.marble, d; if (outside(m)) {                                             // it rolls on twice when she comes near, then it waits for her
        d = K.dist(m.x, m.y); if (roll > 0) { roll -= dt; m.x += dt * 62 * Math.min(1, roll * 1.6 + .12); m.turn = (m.turn || 0) + dt * 9; } else if (!K.panel() && K.quiet() && d < 60 && (m.n || 0) < 2) { m.n = (m.n || 0) + 1; roll = 1.25; K.note(1900, 0, .03, .08); K.note(2300, .12, .02, .07); }
      } else if (state(m) !== 'out') { m.x = m.x0; m.n = 0; roll = 0; }
      var b = BY.bell; if (outside(b) && !K.panel() && K.dist(b.x, b.y) < 130 && t > ding) { ding = t + 3.4; b.t = t; [[1180, 1, 1.6], [2370, .35, .9], [3190, .2, .6]].forEach(function (q) { K.note(q[0], 0, .05 * q[1], q[2]); }); }
    },
    people: function () { return catThere() ? [{ who: 'companion-scarf', x: CAT.x, y: CAT.y, dir: picked ? (K.now() - picked.t > 3 ? 'left' : 'down') : 'down', moving: false, step: 0, seed: 77 }] : []; },
    under: function (c) { LIST.forEach(function (k) { if (outside(k) && K.near(k.x, k.y, 110, 110)) { K.prints(c, k.paws, true); if (k.day > 11) { wool(c, k); } } }); },
    draw: function (t) {
      LIST.forEach(function (k) {
        if (!outside(k) || !K.near(k.x, k.y)) { return; } var im = K.pic(PRE + k.id), sw = 0; if (!im) { return; }
        if (k.id === 'diary') { K.draw(im, k.x, k.y + 3, k.y - 4); K.glint(k.x + 9, k.y - 3, t); return; }
        if (k.id === 'bell') { sw = K.STILL ? 0 : Math.sin((t - (k.t || 0)) * 9) * .3 * Math.max(0, 1 - (t - (k.t || -9)) / 2.2); View.queue(k.y + 8, function (c) { View.at(c, k.x, k.y); r(c, 0, -52, 1, 14, '#ce2e32'); c.save(); c.translate(0, -40); c.rotate(sw); c.drawImage(im, -12, 0); c.restore(); View.world(c); }); K.glint(k.x + 6, k.y - 14, t); return; }
        if (k.id === 'keytag') { K.draw(im, k.x, k.y, null, { lift: 16 }); K.glint(k.x + 5, k.y - 14, t); return; }
        if (k.id === 'marble') { K.shade(k.x, k.y + 1, 9); View.queue(k.y, function (c) { View.at(c, k.x, k.y); c.save(); c.translate(0, -9); c.rotate(Math.round((k.turn || 0) * 2) / 2); c.drawImage(im, -12, -12); c.restore(); View.world(c); }); K.glint(k.x + 4, k.y - 7, t); return; }
        K.shade(k.x, k.y + 1, 10); K.draw(im, k.x, k.y + 1); snowAt(k.x, k.y); K.glint(k.x + 6, k.y - 8, t);
      });
      if (picked && t - picked.t < .5) {                                                  // up to her hand; her bubble shows it big
        var p = picked, a = t - p.t, u = Math.min(1, a / .5), g = u * .6, im2 = K.pic(PRE + p.k.id), x = p.x + (ET.P.x - p.x) * u, y = p.y + (ET.P.y - 20 - p.y) * u; if (im2 && g < 1) { View.queue(1e6, function (c) { View.at(c, x, y); View.glow(c, 0, -12, 24, '255,232,160', .7 * (1 - g)); c.globalAlpha = 1 - g; c.drawImage(im2, -12, -24); c.globalAlpha = 1; View.world(c); }); }
      }
    }
  });
  function snowAt(x, y) { View.queue(y + 1, function (c) { View.at(c, x, y); r(c, -11, 0, 23, 3, '#fbfcfe'); r(c, -8, -2, 7, 2, '#fbfcfe'); r(c, 3, -1, 7, 2, '#fbfcfe'); r(c, -9, 3, 19, 1, '#a9c9d9'); View.world(c); }); }
  function wool(c, k) { View.at(c, k.x + 15, k.y + 6); [[0, 0, 5], [5, 1, 4], [8, 2, 2], [6, 3, 3], [3, 4, 4], [2, 5, 2], [4, 6, 6], [10, 5, 3]].forEach(function (q) { r(c, q[0], q[1], q[2], 1, '#ce2e32'); r(c, q[0], q[1] + 1, q[2], 1, 'rgba(110,60,80,.35)'); }); View.world(c); }

  /* ---------- the shelf in her room (painting pixels, twice the map units) ---------- */
  var SX = 164, SY = 96, SPOT = [114, 90], ROOM = window.Rooms && Rooms.ROOM && Rooms.ROOM.home;
  function here() { return K.month() && !!window.ET && ET.G && ET.G.scene === 'home'; }
  function place(i) { return [7 + (i % 5) * 23.4 | 0, i < 5 ? 3 : 35]; }
  function shelf(c) {
    var im = K.pic('prop-dec-shelf'); if (!here() || !im) { return; } c.save(); c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(42,20,26,.35)'; c.fillRect(SX + 3, SY + 63, 128, 4); c.drawImage(im, SX, SY);
    LIST.forEach(function (k, i) { var p = place(i), q = K.pic(PRE + k.id); if (q && state(k) !== 'out') { c.drawImage(q, SX + p[0], SY + p[1]); } }); c.restore();
  }
  if (ROOM) {
    var d0 = ROOM.draw, solid = ROOM.solid; ROOM.draw = function (c) { if (d0) { d0.apply(this, arguments); } shelf(c); };
    var withShelf = (solid || []).concat([[SX / 2, 56, (SX + 128) / 2, (SY + 62) / 2]]);
    try { Object.defineProperty(ROOM, 'solid', { configurable: true, enumerable: true, get: function () { return K.month() ? withShelf : solid; }, set: function (v) { solid = v; withShelf = (v || []).concat([withShelf[withShelf.length - 1]]); } }); } catch (e) { /* the shelf is only a picture then */ }
  }
  function hook() {
    var A = window.Alive; if (!A || !A.target || A.keepsakes) { return; } var target = A.target; A.keepsakes = 1;
    A.target = function (scene) { if (scene === 'home' && here() && ET.P && Math.abs(ET.P.x - SPOT[0]) < 34 && ET.P.y < 104) { var who = ET.P.dir === 'up' ? null : target.apply(this, arguments); if (who) { return who; } return { label: 'My shelf', act: function () { ET.P.dir = 'up'; return ET.run(open); } }; } return target.apply(this, arguments); };
  }
  // last of all, after jobs/december.js has put Lao Wu on the floor beside the shelf: facing the shelf, the shelf answers
  if (document.readyState === 'complete') { setTimeout(hook, 0); } else { window.addEventListener('load', function () { setTimeout(hook, 0); }); }

  /* ---------- the shelf up close: closeup-dec-shelf.png, five places on each board ---------- */
  var CX = [100, 211, 325, 436, 548], css = document.createElement('style');
  css.textContent = '.pd-card.keep{gap:clamp(10px,2cqw,24px);max-width:min(97cqw,1240px);padding:clamp(9px,2.6cqh,20px) clamp(11px,1.8cqw,24px)}.keep .pd-pic{position:relative;flex:none}.keep .pd-pic canvas{width:100%;cursor:pointer}.keep .pd-side{width:clamp(150px,31cqw,400px);align-self:stretch;justify-content:space-between}' +
    '.keep .pd-b+.pd-b{margin-top:clamp(7px,2cqh,12px)}.keep .pd-tx{flex:1;display:flex;align-items:center;font-size:clamp(15px,4.7cqh,28px)}.keep .pd-nm{display:flex;justify-content:space-between;gap:8px}';
  document.head.appendChild(css);
  function cell(i) { return [CX[i % 5], i < 5 ? 1 : 0]; }                                 // the middle of a place, and 1 for the upper board
  function empty() { var d = K.day(); return d < 13 ? 'shelf-empty' : d < 20 ? 'shelf-empty-13' : d < 23 ? 'shelf-empty-20' : 'shelf-empty-23'; }
  function lineOf(i) { return i === 9 ? empty() : (state(LIST[i]) === 'out' ? 'gone-' : 'keep-') + LIST[i].id; }
  function open() {
    var u = K.open({ me: 1 }, true); if (!u) { return Promise.resolve(); }
    return new Promise(function (res) {
      var st = K.stage(), box = K.el('div', 'pd-pic'), cv = K.el('canvas', '', null, box), nm = K.el('div', 'pd-nm', 'My shelf'), b = K.el('button', 'pd-b', 'Close', u.side), at = -1, t0 = K.now(), raf = 0, c = cv.getContext('2d');
      u.card.classList.add('keep'); u.card.insertBefore(box, u.side); u.side.insertBefore(nm, u.side.firstChild); K.el('span', '', count() + ' of 9 found', nm); cv.width = 640; cv.height = 312; b.type = 'button';
      box.style.width = Math.round(Math.min(st.clientWidth * .6, (st.clientHeight - 60) * 640 / 312)) + 'px'; cv.setAttribute('aria-label', 'My shelf');
      function pick(i) { at = i; var k = lineOf(i); u.tx.textContent = K.L(k).t; K.say(k); K.sfx('tap'); }
      function paint() {
        if (u.off) { return; } raf = requestAnimationFrame(paint); var im = K.pic('closeup-dec-shelf'), t = K.now() - t0; if (!im) { return; } c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0);
        LIST.forEach(function (k, i) { if (state(k) === 'out') { gap(i, im); } }); if (at >= 0) { ring(at, t); }
        LIST.forEach(function (k, i) { if (state(k) === 'back') { star(cell(i)[0] + 40, i < 5 ? 84 : 208, K.STILL ? 1 : .7 + .3 * Math.sin(t * 2 + i)); } });
      }
      function gap(i, im) { var q = cell(i), y = q[1] ? 64 : 190; c.drawImage(im, 494, 190, 108, 98, q[0] - 54, y, 108, 98); }
      function ring(i, t) { var q = cell(i), x = q[0] - 54, y = q[1] ? 62 : 186, h = 104, on = K.STILL || t % 1 < .7; [[0, 0, 16, 4], [0, 0, 4, 16], [92, 0, 16, 4], [104, 0, 4, 16], [0, h - 4, 16, 4], [0, h - 16, 4, 16], [92, h - 4, 16, 4], [104, h - 16, 4, 16]].forEach(function (p) { r(c, x + p[0], y + p[1], p[2], p[3], on ? '#fae488' : '#e69b24'); }); }
      function star(x, y, a) { c.globalAlpha = a; r(c, x - 1, y - 6, 3, 13, '#fae488'); r(c, x - 6, y - 1, 13, 3, '#fae488'); r(c, x - 2, y - 2, 5, 5, '#fffbe8'); c.globalAlpha = 1; }
      function close() { window.removeEventListener('keydown', key, true); cancelAnimationFrame(raf); u.shut(); res(); }
      // the Year Album lies beside the shelf as soon as there is something in it (minigames/album.js), also after the year is over
      if (window.YearAlbum && YearAlbum.has()) { var ab = K.el('button', 'pd-b alb', 'The Year Album'); ab.type = 'button'; b.parentNode.insertBefore(ab, b); ab.onclick = function () { var r0 = res; res = function () {}; close(); album().then(r0, r0); }; }
      function key(ev) {
        ev.stopPropagation(); var n = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: -5, w: -5, ArrowDown: 5, s: 5 }[ev.key]; if (n) { ev.preventDefault(); pick(at < 0 ? 0 : (at + n + 10) % 10); } else if (/^(Escape|Enter| |e|E)$/.test(ev.key) && !ev.repeat && K.now() - t0 > .3) { ev.preventDefault(); close(); }
      }
      cv.addEventListener('click', function (ev) { var b0 = cv.getBoundingClientRect(), x = (ev.clientX - b0.left) / b0.width * 640, y = (ev.clientY - b0.top) / b0.height * 312, i = Math.max(0, Math.min(4, Math.round((x - 100) / 112))) + (y > 176 ? 5 : 0); pick(i); });
      b.onclick = close; window.addEventListener('keydown', key, true); paint();
      if (count() === 9 && !K.mem().n.shelf) { K.mark('shelf'); u.tx.textContent = K.L('shelf-all').t; K.say('shelf-all'); }
      if (window.TEST && !DecPops.hold) { setTimeout(close, 20); }
    });
  }

  function album() {
    return new Promise(function (res) {
      ET.G.mini = true; UI.open(true);
      YearAlbum.open({ mount: document.getElementById('box'), onDone: function () { ET.G.mini = false; UI.close(); res(); } });
    });
  }

  if (K.month() || /[?&]month=12\b/.test(location.search)) { ['prop-dec-shelf', 'closeup-dec-shelf'].concat(LIST.map(function (k) { return PRE + k.id; })).forEach(K.pic); }
  API = window.Keepsakes = { LIST: LIST, auto: false, state: function (id) { return state(BY[id]); }, found: function () { return LIST.filter(function (k) { return got()[k.id]; }).map(function (k) { return k.id; }); }, take: function (id) { return take(BY[id]); }, open: open };
})();

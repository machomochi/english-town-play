/* August's evening: "Call Daniel" (plans/08-august/story.md, section 7). In Stillwater she can't pick him up: he is out at
   sea, and she calls him every evening at seven. The whole evening is a picture 640 x 360 with the shared lesson screen over it:
   the glass booth, her with the receiver, the brass telephone, the lake that is always gold. HE IS NEVER SHOWN, only heard:
   while he talks the cord and the line along the paper wobble. Her answers, the mic, the hints: Formats, as in every month.
     ordinary nights   it rings, a coin drops, crackle, the talk; the coins run out one by one, a click, the hum; she walks home alone
     16 and 17         it rings eight times and nobody answers. Dot opens the door of the booth
     28                the telephone goes up the clock tower, half the town holds the wire; Mr Song, and Mrs Song at the other end
     29                the clock strikes eight in the middle of the call and the gold turns to night, for the first time in forty years
     30                no booth. In the morning, right after the lesson at the dock ("It's Daniel! He's here!"), his boat comes out of
                       the mist: here he is, with a beard and two different boots (rows arrive-m8-d30; played once, before the
                       dock's snippet, from Snippets.after). In the evening he waits at platform two: one ticket, one label, the
                       train, and no telephone. They get on, and the month ends there (boat: true, as July ends on its ferry)
   Lines: curriculum/lines/08-evening.csv, rows pickup-m8-d<day>, then -b, -c ... in that order, and alone-m8-d<day> at the end.
   pickup.js hands the evening over when the night's entry says call: true, and gets back what its own play() gives back.
   Pictures: tools/draft/stillwater/call.py. Sounds are made here, no files. Plain script, no network; ?test=1 stands still. */
(function () {
  'use strict';
  /* ---------- where she calls from: the booth by the station on the days that end near it, else booth two by the post office ---------- */
  var P = window.AUGUST_PICKUP = { month: 8, place: 'stillwater' }, ONE = [2, 7, 9, 13, 21, 24];
  for (var d = 1; d <= 29; d++) { P[d] = { at: ONE.indexOf(d) >= 0 ? 'booth-one' : 'booth-two', call: true, verb: 'Call', alone: true, wear: 'sw-nobody' }; }
  P[16]['with'] = P[17]['with'] = 'sw-dot';
  P[28].at = 'tower'; P[28]['with'] = 'sw-dot';   // the telephone goes up the clock tower
  P[30] = { at: 'platform2', call: true, verb: 'Meet', wear: 'sw-him', boat: true };   // he is here: they get on the train together, no walk home and no bed
  var PL = window.Places && Places.get && Places.get('stillwater');
  if (PL && PL.wait && !PL.wait.platform2) { PL.wait.platform2 = { where: 'platform two', tx: 57, ty: 5 }; }   // the gate is open that day

  var TEST = !!window.TEST, W = 640, H = 360, WL = 164;
  var C = window.CallDaniel = {};
  function still() { try { return TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return TEST; } }
  function plain(s) { return String(s == null ? '' : s).replace(/\*/g, ''); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST ? Math.min(ms, 20) : ms); }); }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  function him() { var n = (window.CONFIG && CONFIG.boyfriendName) || 'Daniel'; return window.UI && UI.nice ? UI.nice(n) : n; }
  // his count: one of her days is one of his weeks. Her first call is on the same night (story.md, section 7)
  C.week = function (day) { return day === 1 ? 0 : day < 15 ? day - 1 : day; };
  function title(day, dawn) { return dawn ? 'The first morning' : day === 30 ? 'Platform two' : day === 1 ? 'Day 1 for ' + him() : 'Week ' + C.week(day) + ' for ' + him(); }
  function rows(day, dawn) {
    var L = (window.LINES && LINES.lines) || [], id = (dawn ? 'arrive' : 'pickup') + '-m8-d' + day;
    return L.filter(function (r) { return r.id === id || r.id.indexOf(id + '-') === 0; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
  }

  /* ---------- pictures ---------- */
  var IMG = {}, ART = 'assets/world/', PEOPLE = 'assets/characters/char-';
  function img(src) { if (!IMG[src]) { IMG[src] = new Image(); IMG[src].src = src; } var i = IMG[src]; return i.complete && i.naturalWidth ? i : null; }
  // she and he walk here in the clothes they have in the street (tools/costume_sw.py): rows 0-3 the blue dress, rows 4-7 with her red scarf
  var WALK = null;
  function herwalk() {
    if (WALK) { return WALK; } var a = sheet('sw-her'), b = sheet('sw-her-scarf'); if (!a || !b) { return null; }
    WALK = document.createElement('canvas'); WALK.width = 192; WALK.height = 512; var c = WALK.getContext('2d'); c.drawImage(a, 0, 0); c.drawImage(b, 0, 256); return WALK;
  }
  function art(n) { return n === 'herwalk' ? herwalk() : n === 'himwalk' ? sheet('sw-him') : img(ART + 'sw-call-' + n + '.png'); }
  function world(n) { return img(ART + 'sw-map-' + n + '.png'); }
  function sheet(n) { return img(PEOPLE + n + '-walk.png'); }
  function load(day) {
    (day === 30 ? ['dock', 'himwalk', 'herwalk'] : day === 28 ? ['tower', 'song', 'ling', 'herwalk', 'lake'] : ['lake', 'night', 'booth', 'her', 'herwalk', 'dot']).forEach(art);
    if (day === 30) { ['sw-platform-train', 'sw-platform-him', 'sw-story-label'].forEach(function (n) { img(ART + n + '.png'); }); }
    (day === 30 ? ['prop-twobowls'] : ['tex-stone', 'prop-booth', 'prop-lamp', 'prop-willow', 'prop-bench', 'prop-twobowls', 'teahouse', 'home']).forEach(world);
    if (day > 27 && day < 30) { TOWN.forEach(function (q) { sheet(q[0]); }); }
  }
  var TOWN = [['sw-paul', 2], ['sw-boy', 2], ['sw-iris', 2], ['sw-girl', 2], ['sw-ho', 2], ['sw-lin', 2], ['sw-tan', 2], ['sw-fan', 2], ['sw-dot', 2]];
  function R(c, col, x, y, w, hh) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  // one look out of a strip
  function look(c, im, w, n, x, y) { if (im) { c.drawImage(im, n * w, 0, w, im.naturalHeight, Math.round(x), Math.round(y), w, im.naturalHeight); } }
  // the coat goes on below the picture's edge: its last rows, down and up again
  function cloth(c, im, w, n, x, y) { if (!im) { return; } var H0 = im.naturalHeight, z = 12, k; x = Math.round(x); y = Math.round(y) + H0; for (k = 0; k < 10; k++) { c.save(); c.translate(x, y + k * z + (k % 2 ? 0 : z)); c.scale(1, k % 2 ? 1 : -1); c.drawImage(im, n * w, H0 - z, w, z, 0, 0, w, z); c.restore(); } }
  function person(c, im, row, step, x, feet, k) { if (im) { c.drawImage(im, step * 48, row * 64, 48, 64, Math.round(x - 24 * k), Math.round(feet - 62 * k), 48 * k, 64 * k); } }
  function shade(c, x, feet, k, a) { c.globalAlpha = a || 0.28; R(c, '#2a1c2a', x - 11 * k, feet - 2, 22 * k, 4); R(c, '#2a1c2a', x - 7 * k, feet + 2, 14 * k, 2); c.globalAlpha = 1; }

  /* ---------- the state of the evening: what the picture shows right now ---------- */
  var S = null;
  function fresh() { return { scene: 'booth', night: 0, mood: 0, talk: '', since: 0, ring: 0, amp: 0, coins: 5, drop: 0, heart: 0, gone: 0, dot: 0, side: 0, t0: Date.now(), at: 0, sad: 0 }; }
  // a voice has no picture, so its loudness is made up: quick syllables inside slower breaths
  function voice(t) { return 0.35 + 0.65 * Math.abs(Math.sin(t / 95) * Math.sin(t / 263 + 1) + 0.4 * Math.sin(t / 61)); }
  function face(who, t) {      // 0 calm, 1 eyes shut, 2 and 3 talking, 4 laughing, 5 worried; hers only: 6 waiting, 7 waiting with her eyes shut
    if (S.talk === who && !still()) { return [2, 3, 2, 0][Math.floor(t / 120) % 4]; }
    var m = who === 'her' ? S.mood : who === 'dot' ? S.sad : 0;
    if (m === 6 && !still() && t % 4100 < 130) { return 7; }
    if (m) { return m; }
    return !still() && t % 4100 < 130 ? 1 : 0;
  }

  /* ---------- the booth ---------- */
  function view(c, t) {
    var a = art('lake'), b = art('night'), i;
    if (a) { c.drawImage(a, 0, 0); } else { R(c, '#f0c07c', 0, 0, W, H); }
    if (S.night && b) { c.globalAlpha = S.night; c.drawImage(b, 0, 0); c.globalAlpha = 1; }
    dial(c, 424, 89, S.night || S.strike ? 8 : 7);
    if (still()) { return; }
    for (i = 0; i < 16; i++) {       // the glass lake glints, a star winks
      var on = Math.floor(t / 700 + i * 1.7) % 6; if (on > 1) { continue; }
      if (S.night > 0.5) { R(c, '#fae488', hash(i, 1) * W, (i % 2 ? 34 : 176) + hash(i, 2) * 70, on ? 1 : 2, 1); } else { R(c, '#fff6dc', 84 + hash(i, 1) * 80, 172 + hash(i, 2) * 80, 6 + hash(i, 3) * 10, 1); }
    }
  }
  function glare(c) {
    c.fillStyle = S.night > 0.5 ? 'rgba(170,190,255,0.10)' : 'rgba(255,250,230,0.20)';
    [[92, 20], [120, 6], [352, 24], [384, 7]].forEach(function (g) { for (var y = 34; y < 268; y += 2) { c.fillRect(Math.round(g[0] - (y - 34) * 0.32), y, g[1], 2); } });
  }
  var HX = 176, HY = 34, BX = 474, BY = 212;       // her picture's corner; where the cord goes into the telephone
  // the cord from the telephone to her receiver. He talks: it trembles, and small lights run along it to her ear
  function cord(c, x0, y0, x1, y1, sag, t, amp, bright) {
    var n = 64, i, pts = [];
    for (i = 0; i <= n; i++) {
      var k = i / n, y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag, env = Math.sin(k * Math.PI);
      pts.push([x0 + (x1 - x0) * k, y + (amp ? Math.sin(k * 34 - t / 34) * amp * env * 7 + Math.sin(k * 13 + t / 71) * amp * env * 3 : 0)]);
    }
    [['#1c1218', 6], [bright ? '#c99130' : '#5c3a2e', 3], [bright ? '#fff0b0' : '#a07050', 1]].forEach(function (p) {
      for (i = 0; i < n; i++) { var a = pts[i], b = pts[i + 1], s = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (var j = 0; j < s; j++) { R(c, p[0], a[0] + (b[0] - a[0]) * j / s - p[1] / 2, a[1] + (b[1] - a[1]) * j / s - p[1] / 2, p[1], p[1]); } }
    });
    if (amp > 0.05) { for (i = 0; i < 5; i++) { var q = pts[Math.floor(((t / 1100 + i / 5) % 1) * n)]; R(c, '#fff6dc', q[0] - 2, q[1] - 2, 4, 4); R(c, '#f6cf4e', q[0] - 3, q[1] - 1, 6, 2); } }
    return pts;
  }
  function coin(c, x, y) { R(c, '#2a1a12', x - 7, y - 2, 14, 5); R(c, '#c99130', x - 6, y - 1, 12, 3); R(c, '#f6cf4e', x - 6, y - 1, 9, 1); R(c, '#fff0b0', x - 4, y - 1, 3, 1); }
  function rings(c, x, y, t, dir) {
    if (still() || Math.floor(t / 90) % 2) { c.fillStyle = '#fff6dc'; } else { c.fillStyle = '#f6cf4e'; }
    [10, 17, 24].forEach(function (r, i) { if (!still() && Math.floor(t / 110) % 4 < i) { return; } for (var a = -0.75; a <= 0.75; a += 0.09) { c.fillRect(Math.round(x + dir * Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); } });
  }
  // how far her list of answers reaches over the picture, in the picture's own pixels
  function edge() {
    var l = document.querySelector('#box > .ls-list'), v = document.querySelector('#box > .cd-pic'); if (!l || !v) { return 0; }
    var a = l.getBoundingClientRect(), b = v.getBoundingClientRect(); return (a.right - b.left - b.width / 2) / Math.max(b.width / W, b.height / H) + W / 2;
  }
  // the big clock across the water: seven, and on the last evening eight
  function dial(c, x, y, h) { [[h / 12, 6, 2], [0, 10, 1]].forEach(function (q) { var a = q[0] * Math.PI * 2 - Math.PI / 2; for (var i = 0; i <= q[1]; i += 0.5) { R(c, '#2a1826', x + Math.cos(a) * i, y + Math.sin(a) * i, q[2], q[2]); } }); }
  function booth(c, t) {
    view(c, t); glare(c);
    var im = art('booth'), i, g; if (im) { c.drawImage(im, 0, 0); }
    if (S.night) { c.globalAlpha = 0.34 * S.night; R(c, '#1c2250', 0, 0, W, H); c.globalAlpha = 1; }
    for (i = 0, g = [96, 66, 40]; i < 3; i++) { c.globalAlpha = 0.07 + S.night * 0.03; c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(322, 44, g[i], 0, 7); c.fill(); } c.globalAlpha = 1;   // the little lamp in the roof
    // the coins on the shelf: every bit of talk costs one
    for (i = 0; i < S.coins; i++) { coin(c, 464, 235 - i * 4); }
    if (S.drop) { var f = (t - S.drop) / 420; if (f < 1) { coin(c, 528 + f * 0, 66 + f * f * 48); } else { S.drop = 0; } }
    // she stands in front of it, so her shadow falls on the wood to the right
    var br = !still() && t % 3200 < 1500 ? 1 : 0, n = face('her', t), jx = 0;
    var open = document.querySelector('#box.ls-has-list') ? Math.max(30, Math.min(S.dot ? 84 : 88, edge() - HX - 98)) : 0; S.side += (open - S.side) * (still() ? 1 : 0.16); jx = Math.round(S.side + (S.side - 20) * S.dot);   // a step to the side while her answers are open
    if (S.gone < 1) { cord(c, HX + jx + 138, HY + 172 + br, BX, BY, 26, t, S.amp, S.talk === 'him'); }
    look(c, art('her'), 240, n, HX + jx, HY + br);
    if (S.ring && t - S.ring < 900) { rings(c, HX + jx + 88, HY + 116, t, -1); }
    if (S.heart && t - S.heart < 1700) { var u = (t - S.heart) / 1700; heart(c, HX + jx + 78 - Math.sin(u * 6) * 5, HY + 100 - u * 50); }
    if (S.dot) { door(c, t); }
  }
  function heart(c, x, y) { [[' 11 11 ', 0], ['1222221', 1], ['1222221', 2], [' 12221 ', 3], ['  121  ', 4], ['   1   ', 5]].forEach(function (r) { for (var i = 0; i < 7; i++) { var k = r[0][i]; if (k !== ' ') { R(c, k === '1' ? '#7a1c2c' : i < 3 && r[1] < 2 ? '#ff9aa8' : '#e0485c', x + i * 3, y + r[1] * 3, 3, 3); } } }); }
  // Dot opens the door of the booth and looks in, at the right, in front of the telephone
  function door(c, t) {
    var x = 640 - 214 * S.dot + Math.max(0, S.side - 40) * 0.95 * S.dot, n = face('dot', t + 700); c.globalAlpha = 0.3; R(c, '#1c1218', x + 12, 70, 230, 290); c.globalAlpha = 1;
    look(c, art('dot'), 205, n, x, 74); c.save(); c.beginPath(); c.rect(x + 44, 279, 116, 90); c.clip(); cloth(c, art('dot'), 205, n, x, 74); c.restore();
  }

  /* ---------- day 28: up on the tower stairs ---------- */
  function tower(c, t) {
    var im = art('tower'), i, talk = S.talk; if (im) { c.drawImage(im, 0, 0); }
    var amp = S.amp, hold = [];
    // half the town on the stairs, the wire in their hands
    TOWN.forEach(function (q, k) { var x = -14 + k * 51, feet = 322 - k * 11 + (k % 2 ? 8 : 0), b = !still() && Math.floor(t / 900 + k * 0.6) % 5 === 0 ? 1 : 0; person(c, sheet(q[0]), q[1], 0, x, feet + b, 2); hold.push([x + 12, feet - 52]); });
    c.fillStyle = 'rgba(40,20,20,0.20)'; c.fillRect(0, 0, W, H);
    var far = [-10, 262], end = [452, 214], n = 120, pts = [far].concat(hold.slice(0, 8), [end]);
    [['#1c1218', 6], ['#c99130', 3], ['#fff0b0', 1]].forEach(function (p) {
      for (i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; for (var j = 0; j < 30; j++) { var k = j / 30, w = Math.sin(k * Math.PI), u = i + k; R(c, p[0], a[0] + (b[0] - a[0]) * k - p[1] / 2, a[1] + (b[1] - a[1]) * k + w * 9 + (amp ? Math.sin(u * 7 - t / 40) * amp * 5 * w : 0) - p[1] / 2, p[1] + 1, p[1]); } }
    });
    if (amp > 0.05) { for (i = 0; i < 6; i++) { var z = ((t / 2300 + i / 6) % 1) * (pts.length - 1), g = Math.floor(z), f = z - g, A = pts[g], B = pts[g + 1]; if (B) { R(c, '#fff6dc', A[0] + (B[0] - A[0]) * f - 2, A[1] + (B[1] - A[1]) * f + Math.sin(f * Math.PI) * 9 - 2, 5, 4); } } }
    // Mr Song with the telephone at his ear
    var up = talk === 'song' && !still() ? Math.floor(t / 150) % 2 : 0, br = !still() && t % 3600 < 1700 ? 1 : 0; look(c, art('song'), 252, 0, 396, 40 + br - up);
    if (S.tear) { var y = (t / 26) % 46; R(c, '#dff2ff', 524, 134 + y * 0.8, 3, 5); R(c, '#8ec4e8', 524, 138 + y * 0.8, 3, 2); }
    if (S.far) { other(c, t, S.far); }
  }
  // a small brass ship's lantern on its hook
  function lantern(c, x, y) {
    R(c, '#1c1218', x - 1, y - 14, 2, 8); R(c, '#1c1218', x - 4, y - 7, 8, 4); R(c, '#c99130', x - 3, y - 6, 6, 2); R(c, '#1c1218', x - 8, y - 4, 16, 5); R(c, '#c99130', x - 7, y - 3, 14, 3); R(c, '#fff0b0', x - 6, y - 3, 6, 1);
    R(c, '#1c1218', x - 7, y + 1, 14, 17); R(c, '#e8a83a', x - 6, y + 1, 12, 16); R(c, '#f6cf4e', x - 5, y + 3, 9, 13); R(c, '#fff0b0', x - 3, y + 6, 5, 9); R(c, '#fffaf0', x - 2, y + 8, 3, 6); R(c, '#8a5a1e', x - 1, y + 1, 1, 5); R(c, '#8a5a1e', x + 4, y + 1, 1, 16);
    R(c, '#1c1218', x - 8, y + 17, 16, 6); R(c, '#c99130', x - 7, y + 18, 14, 3); R(c, '#fff0b0', x - 6, y + 18, 5, 1); R(c, '#8a5a1e', x - 7, y + 20, 14, 1);
  }
  // the other end of the wire, in a brass ring: her face, or only a small light on the water while he talks
  function other(c, t, who) {
    var x = 158, y = 136, r = 84, bob = still() ? 0 : Math.sin(t / 900) * 2;
    c.fillStyle = '#1c1218'; c.beginPath(); c.arc(x, y, r + 7, 0, 7); c.fill(); c.fillStyle = '#c99130'; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); c.fillStyle = '#f6cf4e'; c.beginPath(); c.arc(x - 1, y - 1, r + 3, 0, 7); c.fill(); c.fillStyle = '#1c1218'; c.beginPath(); c.arc(x, y, r + 1, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    if (who === 'ling') {
      // the little cabin of Two Bowls: planks and one lamp
      for (var i = 0; i < 12; i++) { R(c, i % 2 ? '#5c3a2e' : '#54342a', x - r, y - r + i * 15, r * 2, 14); R(c, '#2c1a1c', x - r, y - r + i * 15 + 14, r * 2, 1); }
      c.globalAlpha = 0.16; c.fillStyle = '#ffe49a'; [90, 62, 38].forEach(function (q) { c.beginPath(); c.arc(x - 66, y - 26, q, 0, 7); c.fill(); }); c.globalAlpha = 1; lantern(c, x - 66, y - 40);
      look(c, art('ling'), 216, S.talk === 'ling' && !still() ? [2, 3, 2, 0][Math.floor(t / 125) % 4] : S.lingMood || (t % 3900 < 130 ? 1 : 0), x - 96, y - 74 + bob);
    } else {
      var im = art('lake'); if (im) { c.drawImage(im, 30, 60, 240, 200, x - 120, y - 96, 240, 200); }
      c.globalAlpha = 0.62; R(c, '#f0e0c4', x - r, y - 6, r * 2, 26); c.globalAlpha = 0.4; R(c, '#f0e0c4', x - r, y - 18, r * 2, 12); R(c, '#f0e0c4', x - r, y + 20, r * 2, 14); c.globalAlpha = 1;
      var bt = world('prop-twobowls'); if (bt) { c.globalAlpha = 0.86; c.drawImage(bt, x - 40, y - 54 + bob, 66, 71); c.globalAlpha = 1; }
      R(c, '#fff0b0', x - 26, y - 4 + bob, 4, 4); c.globalAlpha = 0.3; R(c, '#fff0b0', x - 30, y - 8 + bob, 12, 12); c.globalAlpha = 1;
    }
    c.restore();
  }

  /* ---------- the way home: she walks alone under the same sky ---------- */
  function walk(c, t) {
    var a = t - S.at, night = S.night > 0.5, bg = art(night ? 'night' : 'lake'), im, x, i; if (bg) { c.drawImage(bg, 0, 0); } dial(c, 424, 89, night ? 8 : 7);
    // the stones of the shore, a low edge, and the long shadows that never move
    if ((im = world('tex-stone'))) { for (x = 0; x < W; x += 256) { c.drawImage(im, 0, 0, 128, 90, x, 190, 256, 180); } }
    R(c, '#4c4448', 0, 182, W, 10); R(c, '#cdc0a8', 0, 183, W, 4); R(c, '#a89a88', 0, 187, W, 3);
    function put(n, px, base, k, sh) { var q = world(n); if (!q) { return; } if (sh && !night) { c.globalAlpha = 0.22; R(c, '#3a2430', px + q.naturalWidth * k * 0.4, base - 5, sh, 9); c.globalAlpha = 1; } c.drawImage(q, px, base - q.naturalHeight * k, q.naturalWidth * k, q.naturalHeight * k); }
    put('prop-willow', -150, 214, 2, 120); put('prop-bench', 316, 210, 2, 60); put('prop-booth', 96, 220, 2, 150); put('prop-lamp', 470, 214, 2, 90); put('teahouse', 560, 208, 2, 0);
    if (night) { c.globalAlpha = 0.46; c.globalCompositeOperation = 'multiply'; R(c, '#5460a8', 0, 180, W, 180); [[-150, 0, 230, 180], [96, 12, 116, 168], [470, 90, 36, 90], [560, 0, 90, 180]].forEach(function (q) { R(c, '#7480c0', q[0], q[1], q[2], q[3]); }); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    [[488, 112, 1], [154, 102, 0]].forEach(function (l) { [70, 46, 26].forEach(function (q) { c.globalAlpha = night ? 0.13 : 0.06; c.fillStyle = '#ffe49a'; c.beginPath(); c.arc(l[0], l[1], q, 0, 7); c.fill(); }); c.globalAlpha = 1; });
    if (night) { [['sw-iris', 250, 3], ['sw-paul', 292, 3], ['sw-boy', 356, 3], ['sw-girl', 398, 3], ['sw-tan', 446, 3], ['sw-fan', 540, 3]].forEach(function (q, k) { shade(c, q[1], 226 + k % 2 * 8, 2); person(c, sheet(q[0]), q[2], 0, q[1], 228 + k % 2 * 8, 2); }); }
    var go = still() ? 0.6 : Math.min(1, a / 9000), px = 236 + go * 206, st = go < 1 && !still() ? Math.floor(t / 190) % 4 : 0, red = S.day === 22 || S.day === 23;
    if (night) { px = 326; st = 0; } if (S.px) { px = S.px; st = 0; }
    shade(c, px, 238, 2, night ? 0.3 : 0.2); if (!night) { c.globalAlpha = 0.2; R(c, '#3a2430', px, 235, 130, 7); c.globalAlpha = 1; }
    person(c, art('herwalk'), S.row != null ? S.row : (night ? 3 : 2) + (red ? 4 : 0), st, px, 240, 2);
  }

  // day 30: his face, close: beard, sun, the jacket he mended himself (tools/costume_sw.py, faces)
  function close(c, t) {
    var im = img(ART + 'sw-platform-him.png'), n = S.talk === 'him' && !still() ? [2, 3, 2, 0][Math.floor(t / 120) % 4] : S.himMood || (!still() && t % 3900 < 130 ? 1 : 0), q = Math.min(1, (t - S.offAt) / 500), y = 42 + (1 - (still() ? 1 : q)) * 220;
    look(c, im, 215, n, 398, y); cloth(c, im, 215, n, 398, y);
  }

  /* ---------- day 30: the dock ---------- */
  function dock(c, t) {
    var a = still() ? 9000 : t - S.at, im = art('dock'), i, k = Math.min(1, a / 6200), e = 1 - Math.pow(1 - k, 2.2), bx = 690 - e * 356, bob = still() ? 0 : Math.round(Math.sin(t / 800) * 1.5), thin = Math.max(0, 1 - a / 5600);
    if (im) { c.drawImage(im, 0, 0); }
    // first waves in forty years
    for (i = 0; i < 26; i++) { var wx = (hash(i, 3) * 700 + (still() ? 0 : t / (60 + i))) % 700 - 30, wy = 172 + hash(i, 4) * 90; if (wx < 340 && wy > 200) { continue; } R(c, i % 2 ? '#fffaf0' : '#7a9cb0', wx, wy, 14 + hash(i, 5) * 16, 1); }
    c.globalAlpha = 0.35 + 0.65 * Math.min(1, k * 1.6); boat(c, bx, 247 + bob, t, S.off ? 0 : 1); c.globalAlpha = 1;
    // the mist lifts
    for (i = 0; i < 9; i++) { var my = 92 + i * 17, sh = still() ? 0 : Math.sin(t / 4000 + i) * 26, op = (0.03 + 0.69 * thin) * (i % 2 ? 1 : 0.8); c.globalAlpha = op; for (var x = 0; x < W; x += 16) { var hh = 12 + Math.round((Math.sin(x / 57 + i * 2) + Math.sin(x / 23 + i)) * 3); if (x > 330 - i * 20) { R(c, i % 3 ? '#fbeee6' : '#f0e6ea', x + sh, my - (hh >> 1), 16, hh); } } } c.globalAlpha = 1;
    // she is on the jetty with her red scarf on, and he comes to her
    var hop = S.mood === 4 && !still() && a > 1200 ? Math.abs(Math.sin(t / 170)) * 5 : 0, hx = S.off ? 262 : 292;
    if (!S.bare) { shade(c, hx, 212, 2); person(c, art('herwalk'), 6, 0, hx, 214 - hop, 2); }
    if (S.off === 2) { shade(c, 324, 212, 2); person(c, art('himwalk'), 1, 0, 322, 214, 2); if (S.heart) { heart(c, 282, 66 - (still() ? 0 : Math.sin(t / 300) * 3)); } }
    if (S.off === 1 && !S.label) { close(c, t); }
  }
  // her name, painted by hand on the side
  var ABC = { T: '11111001000010000100001', W: '1000110001101011101110001', O: '0111010001100011000101110', B: '1111010001111101000111110', L: '1000010000100001000011111', S: '0111110000011100000111110' };
  function name(c, x, y) {
    'TWO BOWLS'.split('').forEach(function (l, n) { for (var i = 0; i < 25; i++) { if ((ABC[l] || '')[i] === '1') { var px = x + n * 13 + (i % 5) * 2, py = y + Math.floor(i / 5) * 2; R(c, '#2a1a12', px - 1, py - 1, 4, 5); } } });
    'TWO BOWLS'.split('').forEach(function (l, n) { for (var i = 0; i < 25; i++) { if ((ABC[l] || '')[i] === '1') { R(c, '#fff6dc', x + n * 13 + (i % 5) * 2, y + Math.floor(i / 5) * 2, 2, 2); } } });
  }
  function boat(c, x, base, t, on) {
    var im = world('prop-twobowls'); if (!im) { return; }
    c.save(); if (on) { person(c, art('himwalk'), 1, 0, x + 62, base - 30, 2); }
    c.drawImage(im, x, base - 284, 264, 284);
    if (on) { c.beginPath(); c.rect(x, 0, 130, base - 88); c.clip(); person(c, art('himwalk'), 1, 0, x + 62, base - 30, 2); c.restore(); c.save(); }   // he stands in front of the sail
    name(c, x + 58, base - 26); c.restore();
    R(c, '#f4f0ec', x + 26, base - 6, 216, 2); R(c, '#7a9cb0', x + 40, base - 2, 180, 2); R(c, '#f4f0ec', x + 60, base + 3, 120, 1);
  }

  /* ---------- day 30, the evening: platform two, and the train to Yesterday (tools/draft/stillwater/platform.py) ---------- */
  function ticket(c, x, y) {     // her ticket from Captain Joe, as on the story screen
    c.globalAlpha = 0.3; R(c, '#1c1218', x + 4, y + 5, 152, 74); c.globalAlpha = 1; R(c, '#20142a', x - 2, y - 2, 154, 74); R(c, '#f4e0a4', x, y, 150, 70); R(c, '#fdf5e2', x, y, 150, 2); R(c, '#fdf5e2', x, y, 2, 70); R(c, '#dfbe74', x + 148, y, 2, 70); R(c, '#dfbe74', x, y + 68, 150, 2);
    R(c, '#a04a38', x + 8, y + 7, 134, 2); R(c, '#a04a38', x + 8, y + 61, 134, 2); for (var i = 0; i < 7; i++) { R(c, '#20142a', x - 2, y + 4 + i * 9, 4, 4); R(c, '#20142a', x + 148, y + 4 + i * 9, 4, 4); }
    c.save(); c.fillStyle = '#5a2a20'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '20px "Jersey 15", monospace'; c.fillText('STILLWATER', x + 75, y + 28); c.font = '26px "Jersey 15", monospace'; c.fillText('ONE SEAT', x + 75, y + 54); c.restore();
  }
  function through(c, im, row, st, x, feet) { c.save(); c.beginPath(); c.rect(270, 0, 77, 189); c.clip(); person(c, im, row, st, x, feet, 2); c.restore(); }
  // from the platform up the steps, then to the right behind the wall of the carriage; a = how long this one has been walking
  function board(c, im, row, t, a, x0) {
    var st = Math.floor(t / 170) % 4, k; if (a < 0) { shade(c, x0, 222, 2); person(c, im, row, 0, x0, 224, 2); return; }
    if (a < 900) { k = a / 900; var x = x0 + (302 - x0) * k; shade(c, x, 222, 2); person(c, im, x0 < 302 ? row : row, st, x, 224, 2); return; }
    if (a < 1700) { k = Math.floor((a - 900) / 800 * 4) / 4; person(c, im, row, st, 302, 224 - k * 44, 2); return; }
    if (a < 2900) { through(c, im, row, st, 302 + (a - 1700) / 1200 * 96, 180); }
  }
  function platform(c, t) {
    var im = img(ART + 'sw-platform-train.png'), i, on = S.board ? (still() ? 9999 : t - S.board) : -1; if (im) { c.drawImage(im, 0, 0); } else { R(c, '#8486b0', 0, 0, W, H); }
    // she stands by the door, he beside her; when he talks he is close
    var hop = S.mood === 4 && !S.off && !still() ? Math.abs(Math.sin(t / 170)) * 4 : 0, hx = 226;
    if (on >= 0) { board(c, art('himwalk'), on > 1500 ? 2 : 1, t, on - 1300, 330); board(c, art('herwalk'), 6, t, on, 226);
      // and there they are in the next window: one seat, two people
      if (on > 3100) { c.save(); c.beginPath(); c.rect(385, 72, 36, 46); c.rect(376, 72, 9, 32); c.rect(421, 72, 9, 32); c.clip(); if (on > 4500) { person(c, art('himwalk'), 0, 0, 417, 186, 2); } person(c, art('herwalk'), 4, 0, 390, 190, 2); c.restore(); }
      if (on > 5100) { heart(c, 392, 40 - (still() ? 0 : Math.sin(t / 300) * 2)); } }
    else {
      shade(c, hx, 222, 2); person(c, art('herwalk'), 6, 0, hx, 224 - hop, 2);
      if (!S.off || S.off === 2 || S.label) { shade(c, 292, 222, 2); person(c, art('himwalk'), 1, 0, 290, 224, 2); }
    }
    // steam from under the train, low over the stones
    for (i = 0; i < 12; i++) { var s = still() ? i * 270 : t, a = (s / 2600 + i * 0.37) % 1, x = 150 + (i % 6) * 84 + Math.sin(i * 5) * 22 - a * 30, r = 6 + a * 20; c.globalAlpha = Math.max(0, 0.34 - a * 0.34); R(c, i % 2 ? '#fff6ec' : '#e8d8e0', x - r, 198 - a * 26 - r * 0.4, r * 2, r * 0.9); R(c, '#fffaf4', x - r * 0.6, 195 - a * 26 - r * 0.6, r * 1.2, r * 0.5); } c.globalAlpha = 1;
    if (S.heart && S.off === 2) { heart(c, 246, 76 - (still() ? 0 : Math.sin(t / 300) * 3)); }
    if (S.ticket) { ticket(c, 14, 50); }
    if (S.off === 1 && !S.label) { close(c, t); }
    if (S.label) {     // she ties it to his wrist: the words come as she writes them
      var b = still() ? 9000 : t - S.label, lb = img(ART + 'sw-story-label.png'), u = Math.min(1, b / 700), one = him() + '.', two = 'Belongs to Chloe.', m = Math.floor((b - 700) / 62);
      R(c, 'rgba(40,24,36,0.55)', 0, 0, W, H); if (lb) { c.drawImage(lb, 0, Math.round(-(1 - u) * (1 - u) * 60)); }
      c.save(); c.fillStyle = '#4a2418'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 32px "Andika", sans-serif'; if (m > 0) { c.fillText(one.slice(0, m), 126, 96); } if (m > one.length + 4) { c.fillText(two.slice(0, m - one.length - 4), 126, 144); } c.restore();
    }
    if (on > 6900 && !still()) { c.globalAlpha = Math.min(1, Math.floor((on - 6900) / 150) / 6); R(c, '#1c1430', 0, 0, W, H); c.globalAlpha = 1; }
  }

  var SCENES = { booth: booth, tower: tower, walk: walk, dock: dock, platform: platform };
  // the month's story screens stand in the same places (ui/parts/story-august.js): one still moment of a scene, whatever the evening is doing
  C.scene = function (c, name, st, t) { var keep = S; S = Object.assign(fresh(), st); try { SCENES[name](c, t); } finally { S = keep; } };
  C.boat = boat; C.heart = heart;
  function stage(box) {
    var cv = h('canvas', 'pu-pic cd-pic'), c, raf = 0; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true'); box.insertBefore(cv, box.firstChild); c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    (function frame() {
      if (!cv.isConnected) { return; } var t = Date.now() - S.t0, aim = S.talk && S.talk !== 'her' && S.talk !== 'dot' ? (still() ? 0.5 : voice(t)) : 0; S.amp += (aim - S.amp) * (aim > S.amp ? 0.5 : 0.18); if (S.amp < 0.02) { S.amp = 0; }
      try { SCENES[S.scene](c, t); } catch (e) { if (window.console) { console.error('call', e); } return; }
      line(t); raf = requestAnimationFrame(frame);
    })();
    return { stop: function () { cancelAnimationFrame(raf); cv.remove(); } };
  }
  // the top edge of the paper is the telephone line: flat, and it wobbles while the voice from far away talks
  var LN = null, PUT = '';
  // hear-again and slow stand in the top right corner of the picture (28 and 30: in the free wall or sky beside the big face), never on a face or on the telephone
  function corner() {
    var p = LN.parentNode, sn = p.querySelector('.ls-snd'), bx = p.closest('#box'); if (!sn || !bx) { return; }
    var a = bx.getBoundingClientRect(), b = p.getBoundingClientRect(), z = a.width / (bx.offsetWidth || a.width) || 1, gap = 8;
    var key = [a.top - b.top, b.right - a.right, a.width, a.height, S.scene].map(function (v) { return typeof v === 'number' ? Math.round(v) : v; }).join(); if (key === PUT && sn.style.top) { return; } PUT = key;
    var cv = bx.querySelector('.cd-pic'); var st = document.getElementById('stage'), q = (st || document.body).getBoundingClientRect();
    if (cv && q.width) { cv.style.width = Math.ceil(q.width / z + 8) + 'px'; cv.style.height = Math.ceil(q.height / z + 8) + 'px'; }   // it fills the game's own 16:9 frame, all of it, on every screen
    sn.style.bottom = 'auto'; sn.style.transform = 'none'; sn.style.top = Math.round((a.top - b.top) / z + gap) + 'px';
    sn.style.right = Math.round((b.right - a.right) / z + gap + (S.scene === 'tower' || S.scene === 'dock' || S.scene === 'platform' ? a.width / z * 0.33 : 0)) + 'px';
  }
  function line(t) {
    if (!LN || !LN.isConnected) { return; } corner(); var p = LN.parentNode, w = Math.round(p.offsetWidth / 2), c; if (!w) { return; } if (LN.width !== w) { LN.width = w; LN.height = 14; } c = LN.getContext('2d'); c.clearRect(0, 0, w, 14); if (S.amp <= 0) { return; }
    [['#3a2418', 3], ['#e8a83a', 1]].forEach(function (q) { for (var x = 6; x < w - 6; x++) { var e = Math.min(1, (x - 6) / 40, (w - 6 - x) / 40), y = 7 + (Math.sin(x / 5.2 - t / 45) * 3.4 + Math.sin(x / 13 + t / 90) * 2) * S.amp * e; c.fillStyle = q[0]; c.fillRect(x, Math.round(y - q[1] / 2), 1, q[1]); } });
  }

  /* ---------- sounds: rings, coins, crackle, the hum, a little of where he is ---------- */
  var ac = null, bus = null, air = null;
  function audio() {
    if (TEST || !window.Snd || Snd.muted) { return null; }
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); document.addEventListener('pointerup', function () { if (ac && ac.state === 'suspended') { ac.resume(); } }, true); } if (ac.state === 'suspended') { ac.resume(); } if (!bus) { bus = ac.createGain(); bus.gain.value = 0.8; bus.connect(ac.destination); } } catch (e) { return null; }
    return ac;
  }
  function tone(f, at, len, vol, type, to) { var a = audio(); if (!a) { return; } try { var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) { o.frequency.exponentialRampToValueAtTime(to, t + len); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.03); } catch (e) { /* no sound */ } }
  function noise(at, len, vol, freq, type, q) {
    var a = audio(); if (!a) { return null; }
    try { var n = Math.floor(a.sampleRate * Math.min(len, 2)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), i, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at; for (i = 0; i < n; i++) { d[i] = Math.random() * 2 - 1; } s.buffer = b; s.loop = len > 2; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 0.8; g.gain.setValueAtTime(vol, t); if (len <= 2) { g.gain.linearRampToValueAtTime(0.0001, t + len); } s.connect(f); f.connect(g); g.connect(bus); s.start(t); if (len <= 2) { s.stop(t + len + 0.02); } return { src: s, gain: g }; } catch (e) { return null; }
  }
  var FX = {
    ring: function () { [0, 0.34].forEach(function (o) { tone(400, o, 0.24, 0.045); tone(450, o, 0.24, 0.045); }); },
    coin: function () { tone(2300, 0, 0.05, 0.05, 'triangle'); tone(3100, 0.05, 0.12, 0.045, 'triangle'); tone(1500, 0.24, 0.05, 0.03, 'triangle'); tone(900, 0.3, 0.07, 0.03, 'triangle'); },
    crackle: function () { for (var i = 0; i < 7; i++) { noise(i * 0.05 + Math.random() * 0.04, 0.03 + Math.random() * 0.03, 0.05, 1500 + Math.random() * 1800, 'bandpass', 2); } },
    click: function () { noise(0, 0.03, 0.22, 1800, 'bandpass', 1.5); tone(180, 0, 0.05, 0.08, 'square'); },
    hum: function () { tone(220, 0.12, 2.6, 0.028, 'sine'); tone(330, 0.12, 2.6, 0.014, 'sine'); tone(110, 0.12, 2.6, 0.03, 'triangle'); },
    bell: function () { [[196, 0.10, 2.4], [392, 0.05, 1.9], [588, 0.035, 1.3], [823, 0.02, 0.9]].forEach(function (p) { tone(p[0], 0, p[2], p[1], 'sine', p[0] * 0.985); }); },
    wave: function () { noise(0, 1.8, 0.05, 500, 'lowpass'); },
    // the whistle, two notes, and the first slow puffs
    go: function () { [[0, 0.5], [0.62, 1.1]].forEach(function (q) { [523, 659, 784].forEach(function (f) { tone(f, q[0], q[1], 0.03, 'triangle', f * 0.985); }); }); [2.4, 3.3, 4.05, 4.65].forEach(function (a) { noise(a, 0.34, 0.09, 420, 'bandpass', 0.7); }); }
  };
  // what you hear behind him, very quiet: the captions say it, night by night
  var BEHIND = { 1: 'rain', 2: 'sea', 3: 'sea', 5: 'wind', 6: 'sea', 7: 'sea', 13: 'sea', 14: 'wind', 18: 'river', 19: 'river', 20: 'river', 21: 'river', 22: 'river', 23: 'river', 24: 'river', 25: 'river', 26: 'river', 27: 'river', 28: 'river', 29: 'river' };
  function behind(day) { hush(); var k = BEHIND[day], q = { rain: [0.016, 3200, 'highpass'], sea: [0.030, 420, 'lowpass'], wind: [0.040, 520, 'bandpass'], river: [0.014, 900, 'bandpass'] }[k]; if (q) { air = noise(0, 60, q[0], q[1], q[2]); } }
  function hush() { if (air) { try { air.gain.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.05); air.src.stop(ac.currentTime + 0.1); } catch (e) { /* already stopped */ } air = null; } }

  /* ---------- the evening ---------- */
  var NAME = { dot: 'Dot', song: 'Mr Song', ling: 'Mrs Song' }, WHO = { bf: 'him', dot: 'dot', song: 'song', ling: 'ling' };
  C.play = function (day, dawn) {
    var F = window.Formats, list = rows(day, dawn), box = document.getElementById('box');
    if (!F || !list.length || !box) { return window.UI ? UI.say(him(), 'Good night!', 'bf', '❤️').then(function () { return { alone: day < 30, boat: day === 30 && !dawn }; }) : Promise.resolve({ alone: day < 30, boat: day === 30 && !dawn }); }
    css(); S = fresh(); S.day = day; S.night = day === 29 ? 0 : 0; S.scene = day === 28 ? 'tower' : dawn ? 'dock' : day === 30 ? 'platform' : 'booth'; load(day);
    var sc = F.screen({ title: title(day, dawn), icon: dawn ? 'sun' : day === 30 ? 'heart' : 'phone' });
    box.classList.add('pickup', 'cd');
    sc.puZh = h('div', 'pu-line-zh', null, sc.lineEl.parentNode); sc.puZh.lang = 'zh-Hans'; sc.puZh.style.display = 'none';
    sc.tab = h('span', 'sp-tab left cd-tab', null, sc.panel); LN = h('canvas', 'cd-line', null, sc.panel); LN.setAttribute('aria-hidden', 'true');
    var pic = stage(box), head = list[0], used = 0;
    function zh(en) { var z = PickUp.zh(en), el = sc.puZh, px = PickUp.zhPx(false, sc.lineEl); el.textContent = z; el.style.display = z ? '' : 'none'; el.style.fontSize = px + 'px'; if (z && el.offsetHeight > px * 1.9) { var sm = PickUp.zhPx(true); if (sm < px) { el.style.fontSize = sm + 'px'; } } }
    function tab(who) { var n = who === 'bf' ? him() : NAME[who] || ''; sc.tab.textContent = n; sc.tab.style.visibility = n ? '' : 'hidden'; if (n && window.Speaker && Speaker.colour) { var col = who === 'bf' ? Speaker.colour('bf') : who === 'dot' ? '#b0485c' : who === 'ling' ? '#2f6c50' : '#5a5a66'; sc.panel.style.setProperty('--sp-c', col); sc.tab.style.background = col; } }
    function clear() { sc.foot.querySelectorAll('.ls-go').forEach(function (x) { x.remove(); }); sc.onGo = null; }
    function go(label) { clear(); return sc.cont(label, 'next').then(clear); }
    function noList() { box.querySelectorAll('.ls-opts').forEach(function (x) { x.remove(); }); box.classList.remove('ls-has-list'); }
    // what stands there, without a voice of his: the caption, in the narrator's quiet italics
    function tell(en) { tab(''); box.classList.add('cd-tell'); sc.show(en); zh(en); }
    function speak(who, text, o) {
      box.classList.remove('cd-tell'); tab(who); if (!o) { zh(text); } if (who === 'bf' && day !== 30) { FX.crackle(); }
      if (day === 28) { S.far = who === 'ling' ? 'ling' : who === 'bf' ? 'boat' : S.far === 'boat' ? '' : S.far; }
      S.talk = WHO[who] || ''; var me = S.talk, end = function () { if (S.talk === me) { S.talk = ''; } };
      return Promise.all([sc.say(text, Object.assign({ voice: who, fig: null }, o || {})), wait(500 + plain(text).length * 22)]).then(end, end);
    }
    function pay() { if (day >= 28) { return; } var n = Math.max(0, 5 - Math.ceil(++used * 5 / (list.length + 1))); if (n < S.coins) { S.coins = n; S.drop = Date.now() - S.t0; FX.coin(); } }
    // one turn: they say it, she answers, they say the last word
    function turn(r, i) {
      var who = r.who, near = who === 'dot';
      return Promise.resolve(i ? wait(260) : null).then(function () { noList(); if (!near) { pay(); } S.mood = MOOD[r.id] || (near ? 5 : S.mood === 4 ? 0 : S.mood); if (who === 'ling') { S.lingMood = 0; } S.label = 0; S.ticket = r.id === 'pickup-m8-d30-c' ? 1 : 0; return speak(who, r.line); }).then(function () {
        if (!r.answer) { if (r.id === 'pickup-m8-d28-e') { S.tear = 1; } return r.then || i < list.length - 1 ? go('Next') : null; }
        var opts = F.shuffle([{ key: plain(r.answer), text: r.answer, ok: true }].concat((r.options || []).slice(0, 2).map(function (s) { return { key: plain(s), text: s, ok: false }; })));
        return F.choose(sc, opts, { kind: 'reply', hint: false, recall: false, accept: r.accept, ctx: {}, onWrong: function () { var m = S.mood; S.mood = 5; setTimeout(function () { if (S.mood === 5) { S.mood = m; } }, 1100); return speak(who, 'Sorry?', { keep: true }); } }).then(function () {
          S.talk = 'her'; var end = function () { if (S.talk === 'her') { S.talk = ''; } }; return Promise.all([sc.her(r.answer), wait(700)]).then(end, end);
        }).then(function () { noList(); if (day === 29 && i === 0) { return strike(); } if (!near && day !== 28) { S.heart = Date.now() - S.t0; if (!/sorry|crying|Please be careful|Nothing arrives|isn't going anywhere/.test(r.answer)) { S.mood = 4; } } });
      }).then(function () {
        if (!r.then) { return null; }
        if (r.id === 'pickup-m8-d28-d') { S.lingMood = 4; } if (r.id === 'pickup-m8-d30') { S.label = Date.now() - S.t0; } if (r.id === 'pickup-m8-d30-b') { S.himMood = 4; } if (S.mood === 4) { setTimeout(function () { if (S.mood === 4) { S.mood = 0; } }, 1500); }
        return speak(who, r.then).then(function () { return i < list.length - 1 ? go('Next') : null; });
      });
    }
    // day 29: she holds the receiver out of the window. Eight strokes, and on the eighth the gold falls to blue in four steps
    function strike() {
      var words = ['One...', 'Two...', 'Three...', 'Four...', 'Five...', 'Six...', 'Seven...', 'Eight!']; S.mood = 0; box.classList.remove('cd-tell'); tab(''); zh('');
      return words.reduce(function (p, w, i) { return p.then(function () { box.classList.add('cd-tell'); sc.show(w); S.strike = Date.now() - S.t0; FX.bell(); return wait(i < 7 ? 900 : 700); }); }, Promise.resolve()).then(function () {
        return [0.25, 0.5, 0.75, 1].reduce(function (p, n) { return p.then(function () { S.night = n; if (n === 0.5) { S.mood = 4; } return wait(800); }); }, Promise.resolve());
      });
    }
    function ringing() {
      var none = list[0].who === 'dot', n = none ? 8 : day === 2 || day === 18 ? 1 : 2, gap = none ? 860 : 1150, read = Math.max(3200, 1300 + plain(head.goal).length * 48);
      tell(plain(head.goal)); if (none) { S.mood = 6; }
      if (day >= 28 && day !== 29) { return wait(read); }
      var all = wait(600).then(function () { FX.coin(); S.drop = Date.now() - S.t0; return wait(700); });
      function ringOnce(k) { S.ring = Date.now() - S.t0; FX.ring(); if (none && k > 4) { S.mood = 5; } return wait(gap); }   // at the sixth ring she knows
      for (var i = 0; i < n; i++) { all = all.then(ringOnce.bind(null, i)); }
      return Promise.all([all, wait(read)]).then(function () { S.ring = 0; if (none) { S.mood = 5; return wait(500); } FX.click(); FX.crackle(); behind(day); return wait(350); });
    }
    function arrive() { S.at = Date.now() - S.t0; FX.wave(); tell(plain(head.goal)); setTimeout(function () { S.mood = 4; }, TEST ? 0 : 3600); return wait(6600).then(function () { return go('Next'); }).then(function () { S.off = 1; S.offAt = Date.now() - S.t0; S.mood = 0; return wait(450); }); }
    // the platform: the train is there, her ticket in her hand; then he comes close
    function meet() { S.ticket = 1; S.mood = 4; FX.wave(); tell(plain(head.goal)); var said = sc.say(plain(head.goal), { voice: 'nar', fig: null, keep: true }); return wait(2600).then(function () { return go('Next'); }).then(function () { S.off = 1; S.ticket = 0; S.offAt = Date.now() - S.t0; S.mood = 0; return wait(450); }).then(function () { return said && null; }); }
    function leave() {
      S.off = 2; S.heart = 1; S.himMood = 0; S.mood = 4; S.ticket = 1; return go('Get on the train').then(function () { S.ticket = 0; S.heart = 0; S.board = Date.now() - S.t0; tab(''); sc.show(''); zh(''); box.classList.add('cd-away'); FX.go(); return wait(8000); });
    }
    function over() {
      hush(); if (dawn) { S.off = 2; S.heart = 1; S.mood = 4; return go("Let's go!"); } if (day === 30) { return leave(); }
      var a = PickUp.aloneRow(day), none = list[0].who === 'dot', last = a ? plain(a.goal) : '';
      if (day !== 28) { S.coins = none ? S.coins : 0; S.talk = ''; if (!none) { FX.click(); FX.hum(); } if (S.mood === 4) { S.mood = 0; } }
      return go(day === 28 ? 'Next' : 'Hang up').then(function () {
        if (day !== 28) { FX.click(); S.dot = 0; S.scene = 'walk'; S.at = Date.now() - S.t0; } if (!last) { return null; }
        tell(last); var said = sc.say(last, { voice: 'nar', fig: null, keep: true }); return wait(1500).then(function () { return go('Go home'); }).then(function () { return said && null; });
      });
    }
    var start = (dawn ? arrive() : day === 30 ? meet() : ringing()).then(function () { if (list[0].who !== 'dot') { return null; } return [0.35, 0.7, 0.9, 1].reduce(function (p, n) { return p.then(function () { S.dot = n; S.sad = 0; return wait(70); }); }, Promise.resolve()); });
    return list.reduce(function (p, r, i) { return p.then(function () { return turn(r, i); }); }, start).then(over).then(function () { hush(); pic.stop(); LN = null; box.classList.remove('cd', 'cd-tell', 'cd-away'); if (window.Speaker) { Speaker.dim(false); } return { alone: day < 30, sad: false, boat: day === 30 && !dawn }; });
  };
  // how she feels while he says it (5: worried, 4: laughing)
  var MOOD = { 'pickup-m8-d2': 5, 'pickup-m8-d12-b': 5, 'pickup-m8-d14': 5, 'pickup-m8-d14-b': 5, 'pickup-m8-d15': 5, 'pickup-m8-d15-c': 5, 'pickup-m8-d23': 5, 'pickup-m8-d23-b': 5, 'pickup-m8-d24': 5, 'pickup-m8-d6-b': 0 };

  function css() {
    if (document.getElementById('cd-css')) { return; }
    var s = h('style'); s.id = 'cd-css'; s.textContent =
      '.box.lesson.cd > .cd-pic { inset: auto; left: 50%; top: 50%; width: calc(100vw + 8px); height: calc(100vh + 8px); transform: translate(-50%, -50%); }' +
      '.cd .cd-line { position: absolute; left: 0; top: -15px; width: 100%; height: 28px; pointer-events: none; image-rendering: pixelated; z-index: 1; }' +
      '.cd .ls-panel > .cd-tab { z-index: 2; }' +
      '.box.lesson.cd .ls-panel > .ls-heard, body.phone .box.lesson.cd .ls-panel > .ls-heard { bottom: calc(100% + 9px); }' +   // low, over the shelf: the telephone and the faces stay clear
      '.cd.cd-away .ls-panel, .cd.cd-away .ls-snd { visibility: hidden; }' +   // they get on: only the picture
      '.cd.cd-tell .ls-line { font-style: italic; }';
    document.head.appendChild(s);
  }

  /* ---------- in the town: nobody stands at the booth ---------- */
  var A = window.Actors;
  if (A && A.WHO && !A.WHO['sw-nobody']) {
    A.WHO['sw-nobody'] = { world: 8 };
    var draw0 = A.draw; A.draw = function (c, who) { return who === 'sw-nobody' ? {} : draw0.apply(this, arguments); };
    if (window.Shadow && Shadow.actor) { var sh0 = Shadow.actor; Shadow.actor = function (c, who) { return who === 'sw-nobody' ? undefined : sh0.apply(this, arguments); }; }
  }

  /* ---------- day 30, the morning: the boat comes in as soon as the dock's lesson is over, once, and before the dock's own snippet ---------- */
  function hook() {
    var SN = window.Snippets; if (!SN || !SN.after || SN.after.august) { return; }
    var after0 = SN.after;
    SN.after = function (place) {
      var s = window.ET && ET.S && ET.S(), me = this, args = arguments, on = place === 'dock' && s && +s.day === 30 && !s.arrived8 && window.Levels && Levels.live && Levels.live() === 8 && rows(30, true).length;
      if (!on) { return after0.apply(me, args); }
      s.arrived8 = 1; if (ET.save) { ET.save(); }
      return C.play(30, true).catch(function (e) { if (window.console) { console.error('arrive', e); } }).then(function () { if (window.UI && UI.close) { UI.close(); } return after0.apply(me, args); });
    };
    SN.after.august = true;
  }
  hook(); document.addEventListener('DOMContentLoaded', hook); window.addEventListener('load', hook);   // ui/parts/snippets.js loads after the month's files
})();

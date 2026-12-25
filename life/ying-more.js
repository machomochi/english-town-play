/* EnglishTown: October's pop-ups, second part (plans/10-october/pop-ups.md, numbers 7 to 18). The first six, the rules (one at
   a time, never in a lesson's way, one coin the first time) and every helper used here are in life/ying.js: window.YingPops.kit.
   Words: curriculum/lines/10-popups.csv. Pictures: tools/draft/ying/popups.py. A card with things to tap in its picture gives
   `picks`, so the arrow keys and Enter work too. Plain script, offline; loaded in October only, right after life/ying.js. */
(function () {
  'use strict';
  var Q = window.YingPops && YingPops.kit, YING = window.YING; if (!Q || !YING) { return; }
  var T = Q.T, r = Q.r, K = Q.INK, S = Q.S, pop = Q.pop, spot = Q.spot, day = Q.day, is = Q.is, dayTime = Q.dayTime, today = Q.today, mark = Q.mark, coin = Q.coin, tell = Q.tell, bubble = Q.bubble, head = Q.head, me = Q.herHead, card = Q.card, sfx = Q.sfx, near = Q.near, dist = Q.dist, sign = Q.sign, mem = Q.mem, save = Q.save, pic = Q.pic, item = Q.item, bit = Q.bit, cell = Q.cell, STILL = Q.STILL, START = Q.START, MINE = Q.MINE, actor = Q.actor, at = Q.at, away = Q.away, person = Q.person, note = Q.note, hz = Q.hz, quiet = Q.quiet, wait = Q.wait, OK = Q.OK, NIL = Q.NIL;
  // a painted face in a small frame, its shoulders on the lower edge
  function chip(c, id, x, y, s, bg) { var im = View.img('assets/characters/face-ying-' + id + '.png'); r(c, x - 2, y - 2, s + 4, s + 4, K); r(c, x - 1, y - 1, s + 2, s + 2, '#c0861a'); r(c, x, y, s, s, bg || '#a9c9d9'); if (!im) { return; } c.save(); c.beginPath(); c.rect(x, y, s, s); c.clip(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y + 1, s, s); c.restore(); c.imageSmoothingEnabled = false; }
  // the day's line of a list [[first day, key], ...]: the last one that has begun
  function since(l) { var d = day(), k = null; l.forEach(function (q) { if (d >= q[0]) { k = q[1]; } }); return k; }
  function talk(o, k, then) { o.set(k); return Q.said(k).then(function () { if (!o.over() && then) { return then(); } }); }

  /* ====================================================== 7. the straw horses */
  // [the last morning it waits there, map x, map y, how high it stands (picture pixels), where she stands (tiles)]
  var STRAW = { 2: [3, 490, 422, 0, 30.2, 24.8], 4: [5, 664, 377, 13, 40, 23], 6: [7, 846, 350, 25, 52, 22.4], 8: [9, 650, 268, 0, 39.4, 16], 10: [11, 697, 682, 12, 42, 41] }, ORDER = [2, 4, 6, 8, 10];
  function straws() { var m = mem(); if (!m.straw || typeof m.straw !== 'object') { m.straw = {}; } return m.straw; }
  function strawNow(s) { var d = s.day - s.day % 2, q = STRAW[d]; return dayTime(s) && q && s.day <= q[0] && !straws()[d] ? d : 0; }
  function straw(c, n, x, y) { cell(c, 'strawhorse', 28, 28, n - 1, x, y); }
  function takeStraw() {
    var d = strawNow(S()), g = person('ying-guard1'); if (!d) { return; } straws()[d] = 1; mark('straw'); Q.began(); sfx('leaves');
    tell([['straw-' + d, me]].concat(d === 8 ? [['straw-8g', head(g)]] : []), function () { coin('straw'); });
  }
  pop({
    draw: function (t, s) {
      var d = strawNow(s), q = STRAW[d];
      if (d && near(q[1], q[2], 240, 180)) { View.queue(q[2] + (d === 6 ? 14 : 2), function (c) { View.at(c, q[1], q[2]); if (!q[3]) { View.oval(c, 0, -1, 11, 3, .3); } straw(c, ORDER.indexOf(d) + 1, 0, 1 - q[3]); View.world(c); }); Q.glint(q[1] + 5, q[2] - 10 - q[3] / 2, t); }
      if (s.day === 30 && Q.evening(s) && near(1100, 650, 260, 190)) { View.queue(658, function (c) { View.at(c, 1111, 654); straw(c, 6, 0, -20); View.world(c); }); if (!mem().n.straw6) { Q.glint(1108, 636, t); } }
    },
    self: function (s) { if (s.day === 13 && dayTime(s) && !mem().n.nohorse && mem().n.straw && dist(530, 396) < 46) { mark('nohorse'); bubble('straw-13', me); return true; } return false; }
  });
  spot('straw', 'Pick it up', 1.6, 1.4, function (s) { var d = strawNow(s); return d ? [STRAW[d][4], STRAW[d][5]] : null; }, takeStraw);
  spot('straw6', 'The last horse', 2, 1.6, function (s) { return s.day === 30 && Q.evening(s) && !mem().n.straw6 ? [67.6, 40.6] : null; }, function () { mark('straw6'); straws()[12] = 1; sfx('leaves'); tell([['straw-30', function () { var b = ET.G.bf; return b ? [b.x, b.y - 34] : me(); }]], function () { coin('straw'); }); });
  // at home: they stand in a row under the window; the feather and the red string lie on the lacquer box
  var home = YING.rooms && YING.rooms.home, home0 = home && home.draw;
  if (home) {
    home.draw = function (c) {
      if (home0) { home0.apply(this, arguments); } if (!YING.live() || !S()) { return; } var w = straws(), m = mem(), d = day(), x = 371;
      ORDER.forEach(function (k, i) { if (w[k]) { r(c, x - 9, 156, 20, 2, 'rgba(20,8,10,.35)'); straw(c, i + 1, x, 158); x += 23; } });
      var im = pic('feather'); if (im && m.feather && d < 29) { c.drawImage(im, 178, 146); } if (m.string && d - m.string < 2) { bit(c, 3, 147, 145); }
    };
  }

  /* ====================================================== 18. the lost list */
  var LIST = [[1, 'list-1'], [3, 'list-3'], [6, 'list-6'], [9, 'list-9'], [10, 'list-10'], [13, 'list-13'], [16, 'list-16'], [19, 'list-19'], [21, 'list-21'], [27, 'list-27'], [28, 'list-28'], [30, 'list-30']];
  // the captain stands at the guard house in the morning, until her first lesson; then he goes back to his gate
  var wu = actor('listwu', Q.mine('wu'), 'wucap', 'Captain Wu', lostList);
  function atList(s) { return dayTime(s) && Q.visit(s) === 0 && s.day > 1 && !Q.lessonAt('eastgate'); }
  Q.hide('ying-wu', function () { return atList(S()); });
  function things(c, n, x, y) { var im = pic('things'); if (im) { c.drawImage(im, n * 52, 0, 52, 34, Math.round(x), Math.round(y), 52, 34); } }
  function listPic(c, t) {
    var m = pic('mat'), k = since(LIST), b = STILL ? 0 : Math.round(Math.sin(t * 1.5)); if (m) { c.drawImage(m, 0, 0); } r(c, 132, 0, 78, 108, '#7c5442'); for (var i = 0; i < 6; i++) { r(c, 132, i * 18, 78, 1, '#573c3b'); r(c, 132, i * 18 + 1, 78, 1, '#966c48'); } r(c, 132, 0, 2, 108, '#2b161b');
    if (k === 'list-1' || k === 'list-30') { chip(c, YING.heads && YING.heads(day()).her ? String(YING.heads(day()).her).replace(/^ying-/, '') : 'her', 14, 32, 46, '#e4c09c'); chip(c, 'him', 72, 32, 46, '#e4c09c'); }
    if (k === 'list-3') { things(c, 0, 40, 36); } if (k === 'list-6') { things(c, 1, 40, 36); } if (k === 'list-9') { chip(c, 'boy', 40, 27, 52, '#e4c09c'); [[50, 58], [72, 66], [64, 50], [80, 56]].forEach(function (q) { r(c, q[0], q[1], 4, 2, '#573c3b'); }); }
    if (k === 'list-10') { things(c, 2, 8, 38); var h = item('item-head-grey'); if (h) { var z = Math.min(1, 60 / h.naturalWidth, 66 / h.naturalHeight); c.imageSmoothingEnabled = z < 1; c.drawImage(h, 66, Math.round(54 - h.naturalHeight * z / 2), h.naturalWidth * z, h.naturalHeight * z); c.imageSmoothingEnabled = false; } }
    if (k === 'list-16') { things(c, 3, 40, 36); } if (k === 'list-19') { [[14, 24], [66, 28], [26, 60], [74, 64]].forEach(function (q) { things(c, 5, q[0], q[1]); }); } if (k === 'list-21') { things(c, 4, 40, 36); } if (k === 'list-28') { things(c, 6, 40, 36 + b); }
    chip(c, 'wu', 142, 24, 60);
  }
  async function lostList() {
    var k = since(LIST), n = day() % 3 + 1;
    await card({ name: 'Captain Wu', w: 210, h: 108, vw: 52, vh: 74, quiet: 1, pic: listPic, body: function (o) {
      function base() { o.buttons([{ k: 'list-again', stay: function () { sayit(); } }].concat(is(1, 12) || is(16, 29) || is(13, 15) ? [{ k: 'list-lost', stay: lost }] : []).concat([OK()])); }
      function sayit() { base(); o.set(k); Q.say(k); }
      async function lost() {
        o.buttons([OK()]); await talk(o, 'list-lost'); if (o.over()) { return; } if (!is(13, 15)) { await talk(o, 'list-a' + n); if (!o.over()) { base(); } return; }
        await talk(o, 'list-me'); if (!o.over()) { talk(o, 'list-13b'); }
      } sayit();
    } });
    mark('list'); coin('list');
  }
  MINE['ying-wu'] = function () { return false; };
  spot('list', 'The lost list', 2, 1, function (s) { return dayTime(s) ? [72.6, 33] : null; }, lostList);
  pop({ tick: function (dt, s) { if (!atList(s)) { away(wu); return; } if (wu.x < 0) { at(wu, 71.6, 33, 'down'); } if (dist(wu.x * T + 8, wu.y * T + 14) < 40) { Q.faceHer(wu); } else { wu.dir = 'down'; } },
    draw: function (t, s) { if (dayTime(s) && !today('list') && quiet() && near(1176, 540, 240, 180)) { if (atList(s)) { sign(wu.x * T + 8, wu.y * T + 14 - 33, 'list', t); } else { sign(1176, 512, 'list', t); } } } });

  /* ====================================================== 15. the rings that sing */
  // 1 a whole ring, 0 one with a cut. The last two of day 22 sing the same note
  var RINGS = [[1, 86], [0, 0], [1, 91], [1, 88]], TWINS = [[0, 0], [1, 86], [1, 91], [1, 91]], hum = 0;
  function singing(m, v) { [0, .02].forEach(function (a, i) { note(hz(m) * (1 + i * .003), a, v / (1 + i), 3); }); }
  function ringSet() { return is(22, 26) ? TWINS : RINGS; }
  async function rings() {
    var L = ringSet(), hit = L.map(function () { return -9; }), got = {}, told = false, wood = null, d = day(), end = d < 16 ? 'ring-14b' : d < 22 ? 'ring-16' : 'ring-22', X = function (i) { return 44 + i * 80; };
    await card({ name: 'Old Bian', col: 1, w: 328, h: 118, vw: 82, vh: 63, quiet: 1,
      pic: function (c, t) {
        wood = t; var i, W = pic('mirror'), wh = item('item-ring-whole'), cu = item('item-ring-cut'); r(c, 0, 0, 328, 118, '#966c48'); for (i = 0; i < 7; i++) { r(c, 0, i * 18 + 9, 328, 1, '#7c5442'); r(c, 0, i * 18 + 10, 328, 1, '#a07556'); for (var j = 0; j < 9; j++) { r(c, (j * 61 + i * 37) % 320, i * 18 + 14 + j % 3, 12 + j * 3, 1, '#8e6651'); } }
        r(c, 0, 0, 328, 13, '#573c3b'); r(c, 0, 1, 328, 2, '#7c5442'); r(c, 0, 12, 328, 1, K); r(c, 0, 113, 328, 5, '#573c3b'); r(c, 0, 113, 328, 1, K);
        L.forEach(function (q, i) {
          var a = t - hit[i], sw = a < 3 && !STILL ? Math.sin(a * 13) * Math.exp(-a * 1.2) * 6 : 0, x = Math.round(X(i) + sw), im = q[0] ? wh : cu; for (var y = 13; y < 46; y++) { r(c, Math.round(X(i) + sw * (y - 13) / 33), y, 2, 1, y % 3 ? '#e2d0aa' : '#ac8c64'); }
          if (im) { c.save(); c.globalAlpha = .28; c.fillStyle = K; c.beginPath(); c.arc(x + 4, 80, 34, 0, 7); c.arc(x + 4, 80, 15, 0, 7, true); c.fill(); c.restore(); if (q[0]) { c.drawImage(im, x - 37, 38); } else { c.save(); c.translate(x, 75); c.rotate(Math.PI / 2); c.drawImage(im, -37, -37); c.restore(); } } r(c, x - 1, 40, 4, 25, '#e2d0aa'); r(c, x - 1, 40, 1, 25, '#ac8c64');
          if (a < 2.6 && q[0]) { for (var z = 0; z < 3; z++) { var k = (a * 1.1 + z * .5) % 1.5, R = 40 + k * 16, u; if (a > z * .3) { for (u = 0; u < 8; u++) { var g = -.7 + u * .2; r(c, Math.round(x + Math.cos(g) * R), Math.round(75 + Math.sin(g) * R), 2, 2, k < .9 ? '#fffbe8' : '#d0a97f'); r(c, Math.round(x - Math.cos(g) * R), Math.round(75 + Math.sin(g) * R), 2, 2, k < .9 ? '#fffbe8' : '#d0a97f'); } } } }
          if (a < .5 && !q[0]) { r(c, x + 34, 44, 6, 2, '#d0a97f'); r(c, x + 36, 50, 5, 2, '#d0a97f'); r(c, x + 31, 39, 2, 5, '#d0a97f'); }
        });
      },
      picks: { n: L.length, at: function (i) { return [X(i), 34]; }, hit: function (x) { return Math.max(0, Math.min(L.length - 1, Math.round((x - 44) / 80))); }, act: function (i) {
        hit[i] = wood; if (L[i][0]) { singing(L[i][1], .1); } else { note(1900, 0, .05, .05, 'square'); note(900, .01, .05, .04, 'triangle'); } got[i] = 1;
        if (!told && got[0] && got[1] && (d < 22 || (got[2] && got[3]))) { told = true; setTimeout(async function () { if (ui.over()) { return; } if (d < 16) { await talk(ui, 'ring-14'); await wait(300); } if (!ui.over()) { talk(ui, end); } }, 1100); }
      } }, body: function (o) { ui = o; } }); var ui;
    if (Object.keys(got).length || window.TEST) { mark('rings'); coin('rings'); }
  }
  spot('rings', 'Tap a ring', 2.4, 2.4, function (s) { return dayTime(s) && is(14, 26) ? [19.8, 24] : null; }, rings);
  Q.paint('rings', function (c, w) { var im = pic('cords'); if (day() < 27 || !im) { return false; } c.drawImage(im, Math.round((w - 66) / 2), -52); return true; });
  pop({ draw: function (t, s) {
    if (!dayTime(s) || !is(14, 26) || !near(328, 410, 240, 170)) { return; } if (!today('rings') && quiet()) { sign(328, 390, 'ring', t); }
    if (t > hum && dist(328, 410) < 90 && !Q.panel()) { hum = t + 7 + (t * 13 % 4); var L = RINGS; singing(L[0][1], .022); setTimeout(function () { singing(L[2][1], .018); }, 260); }
    if (t < hum - 5 && t > hum - 12) { var b = STILL ? 0 : Math.round(Math.sin(t * 9)); View.queue(429, function (c) { View.at(c, 328, 416); [[-22, -36], [-2, -34], [8, -22]].forEach(function (q) { r(c, q[0] + b, q[1], 1, 5, '#fffbe8'); }); View.world(c); }); }
  } });

  /* ====================================================== 13. the red duck */
  var VAT = [34.4, 30.6], rd = { d: 0, st: '', x: 0, y: 0, step: 0 }, LADY = actor('ducklady', Q.mine('courta'), 'courtlady', 'A court lady', duckTap), BOW = actor('duckguard', Q.mine('guard'), 'yingman', 'A guard', duckTap), away2 = -9;
  function duckOn(s) { return dayTime(s) && (s.day > 9 || (s.day === 9 && today('splash') && rd.st !== 'walk')); }
  function duckCol() { var d = day(); return d < 11 ? 1 : d < 13 ? 2 : d < 15 ? 3 : 4; }
  // the way it walks on day 9: from the red vat, past the dyer, up along the canal, over the road and the footbridge, into the pond
  var WAY = (function () { var P = [[34.4, 30.6], [36.3, 30.2], [36.4, 28], [36, 26.4], [35.2, 25], [35.4, 23], [36.8, 22]], o = [P[0]]; P.slice(1).forEach(function (q) { var a = o[o.length - 1], n = Math.max(1, Math.round(Math.hypot(q[0] - a[0], q[1] - a[1]))); for (var i = 1; i <= n; i++) { o.push([a[0] + (q[0] - a[0]) * i / n, a[1] + (q[1] - a[1]) * i / n]); } }); return o; })();
  function duckWay() { return WAY; }
  function duckAt(t) { return [41 * T + Math.sin(t * .16) * 36, 21.1 * T + Math.sin(t * .3) * 4, Math.cos(t * .16) < 0]; }
  function duckScene() {
    mark('splash'); Q.began(); sfx('splash'); rd.st = 'up'; rd.t = 0; rd.x = VAT[0]; rd.y = VAT[1]; duckWay();
    tell([2, ['duck-9', head(person('ying-dyer'))]]); setTimeout(function () { coin('duck'); }, 5000);
  }
  function duckTap() {
    var s = S(), d = s.day, k = d < 10 ? null : d === 10 ? 'duck-10' : d < 13 ? 'duck-11' : d < 15 ? 'duck-13' : d < 17 ? 'duck-15' : d === 17 && !mem().n.duck17 ? 'duck-17' : null, w = k === 'duck-10' ? head(LADY) : k === 'duck-11' ? head(BOW) : k === 'duck-13' ? head(person('ying-gardener')) : me;
    Q.began(); if (k && !today('duck')) { mark('duck'); if (d === 17) { mark('duck17'); } bubble(k, k === 'duck-13' && dist(728, 300) > 150 ? me : w); setTimeout(function () { coin('duck'); }, 1800); return; }
    away2 = Q.now(); sfx('splash'); bubble('duck-tap', me);
  }
  pop({
    tick: function (dt, s) {
      if (rd.d !== s.day) { rd = { d: s.day, st: '', x: 0, y: 0, step: 0 }; }
      if (rd.st === 'up') { rd.t += dt; if (rd.t > 1.3) { rd.st = 'walk'; rd.left = duckWay().slice(); sfx('leaves'); } } if (rd.st === 'walk') { rd.moving = true; rd.dir = rd.dir || 'left'; if (Q.follow(rd, rd.left, 26, dt)) { rd.st = 'in'; sfx('splash'); } }
      if (dayTime(s) && s.day === 10) { if (LADY.x < 0) { at(LADY, 41, 19, 'down'); } } else { away(LADY); }
      if (dayTime(s) && is(11, 12)) { if (BOW.x < 0) { at(BOW, 41, 19, 'down'); } } else { away(BOW); }
    },
    draw: function (t, s) {
      if (s.day === 9 && today('splash') && dayTime(s)) {// red feet all the way to the pond
        var W = duckWay(), stop = rd.st === 'walk' ? W.length - rd.left.length : rd.st === 'up' ? 0 : W.length; for (var i = 1; i < Math.min(stop, W.length - 2); i++) { (function (a, b) { View.queue(0, NIL, function (c) { View.world(c); for (var k = 0; k < 3; k++) { var x = (a[0] + (b[0] - a[0]) * k / 3) * T + 8, y = (a[1] + (b[1] - a[1]) * k / 3) * T + 14, up = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]), z = k % 2 ? 2 : -2; View.at(c, x + (up ? z : 0), y + (up ? 0 : z)); r(c, -2, -1, 4, 2, '#b2191b'); r(c, up ? -3 : 1, up ? -3 : -3, 2, 2, '#b2191b'); r(c, up ? 1 : 1, up ? -3 : 1, 2, 2, '#b2191b'); } View.world(c); }); })(W[i - 1], W[i]); }
      }
      if (rd.st === 'up' || rd.st === 'walk') {
        var f = 5 + Math.floor(rd.step * 1.4) % 2, hop = rd.st === 'up' ? 14 * Math.min(1, rd.t * 2) + (STILL ? 0 : Math.abs(Math.sin(rd.t * 16)) * 3) : 0, x = rd.x * T + 8, y = rd.y * T + 14, L = rd.dir === 'left'; View.queue(y + 3, function (c) { View.at(c, x, y); if (!hop) { View.oval(c, 0, -1, 9, 3, .3); } cell(c, 'ducks', 32, 26, f, 0, -hop, L); if (hop && !STILL) { for (var i = 0; i < 8; i++) { var k = (rd.t * 2.2 + i * .13) % 1; r(c, Math.round((i - 3.5) * 9 * k), Math.round(-26 - Math.sin(k * 3.1) * 22), 3, 3, i % 2 ? '#df4e37' : '#b2191b'); } } View.world(c); });
      }
      if (duckOn(s) && near(39.6 * T, 21.7 * T, 260, 190)) {
        var p = duckAt(t), turn = Q.now() - away2 < 2.4, col = duckCol(); View.queue(p[1], function (c) { View.at(c, p[0], p[1]); r(c, -11, -2, 24, 2, 'rgba(20,40,50,.35)'); cell(c, 'ducks', 32, 26, col, 0, 6 + (STILL ? 0 : Math.round(Math.sin(t * 2) * .8)), turn ? !p[2] : p[2]); View.world(c); });
        if (is(10, 17) && !today('duck') && quiet()) { sign(p[0], p[1] - 12, 'duck', t); }
      }
    },
    self: function (s) { if (s.day === 9 && dayTime(s) && !mem().n.splash && dist(VAT[0] * T, VAT[1] * T) < 96) { duckScene(); return true; } return false; }
  });
  spot('duck', 'The red duck', 5, 1.4, function (s) { return duckOn(s) && s.day < 18 && s.day > 9 ? [37.6, 22.8] : null; }, duckTap);
  spot('duckbank', 'The red duck', 5, 1.4, function (s) { return duckOn(s) && s.day < 18 && s.day > 9 ? [39.6, 18.5] : null; }, duckTap);

  /* ====================================================== 9. the little black boxes */
  var CA = person('ying-courta'), CB = person('ying-courtb'), L3 = actor('box3', Q.mine('courtd'), 'courtlady', 'A court lady', pose), L4 = actor('box4', Q.mine('courtc'), 'courtlady', 'A court lady', pose), BG = actor('boxguard', Q.mine('guard'), 'yingman', 'A guard', pose), flash = -9, look0 = -9, boxT = 0;
  function boxDay(s) { return dayTime(s) && s.day > 8 && !(s.day > 20 && s.day < 29); }
  function boxes() { var d = day(); return d < 13 ? [CA] : d < 18 ? [CA, CB, L3] : d < 21 ? [CA, CB, L3, L4, BG] : [CA]; }
  // where each one holds it: up beside the face, turned to whoever she looks at
  function hold(q) { var o = { down: [7, -17], left: [-9, -18], right: [9, -18], up: [7, -20] }[q.dir] || [7, -17]; return [q.x * T + 8 + o[0], q.y * T + 14 + o[1]]; }
  function pose() {
    var s = S(), d = s.day; if (!boxDay(s)) { return false; } Q.began(); look0 = Q.now(); flash = Q.now() + .4; setTimeout(function () { note(2600, 0, .05, .04, 'square'); note(1700, .05, .04, .05, 'square'); }, 400);
    if (d === 30) { mark('box'); tell([['box-look', head(CA)], ['box-30', head(CA)], function () { boxT = Q.now(); sfx('leaves'); }, .7, ['box-leaf', me]], function () { coin('box'); }); return true; }
    mark('box'); tell([.8, ['box-look', head(CA)]], function () { coin('box'); }); return true;
  }
  MINE['ying-courta'] = pose; MINE['ying-courtb'] = function () { if (day() > 20 && day() < 29 && dayTime(S()) && !today('nobox')) { mark('nobox'); bubble('box-21', head(CB)); return true; } return is(13, 20) ? pose() : false; };
  function boxTalk(s) {
    var d = s.day; mark('boxtalk'); if (d < 13) { flash = Q.now() + 2.6; tell([['box-9', head(CA)], function () { flash = Q.now(); note(2600, 0, .05, .04, 'square'); }, ['box-9b', head(CA)]]); }
    else if (d < 18) { tell([['box-13a', head(CA)], ['box-13b', head(CB)], ['box-13c', head(L3)]]); } else if (d < 21) { bubble('box-18', head(L4)); } else { bubble('box-29', head(CA)); }
  }
  pop({
    tick: function (dt, s) {
      var three = boxDay(s) && is(13, 20), four = boxDay(s) && is(18, 20); if (three) { if (L3.x < 0) { at(L3, 49.2, 9.4, 'left'); } } else { away(L3); }
      if (four) { if (L4.x < 0) { at(L4, 45.4, 11.6, 'right'); at(BG, 46.6, 12.6, 'left'); } } else { away(L4); away(BG); }
    },
    draw: function (t, s) {
      if (!near(768, 176, 260, 190) || !dayTime(s)) { return; }
      if (boxDay(s)) {
        boxes().forEach(function (q, i) { var p = hold(q), mine = i === 0 && Q.now() - look0 < 4, b = STILL ? 0 : Math.round(Math.sin(t * 1.7 + i * 2)); View.queue(q.y * T + (q.dir === 'up' ? 12 : 15), function (c) { var im = pic('box'); if (!im) { return; } View.at(c, p[0], p[1]); c.drawImage(im, mine ? 14 : 0, 0, 12, 18, -6, -9 + b, 12, 18); r(c, -4, 7 + b, 4, 3, '#f0c7a0'); View.world(c); }); });
        var fl = Q.now() - flash; if (fl > 0 && fl < .3 && !STILL) { var f = hold(CA); View.queue(9990, function (c) { View.at(c, f[0], f[1]); [[-12, 0, 6, 1], [7, 0, 6, 1], [0, -15, 1, 6], [0, 10, 1, 5], [-9, -9, 3, 3], [7, -9, 3, 3], [-9, 8, 3, 3], [7, 8, 3, 3]].forEach(function (q) { r(c, q[0], q[1], q[2], q[3], '#fffbe8'); }); View.world(c); }); }
        if (!today('box') && quiet()) { sign(CA.x * T + 8, CA.y * T + 14 - 34, 'box', t); }
      }
      var lf = Q.now() - boxT; if (boxT && lf < 3.4) { var g = hold(CA); View.queue(9990, function (c) { View.at(c, g[0], g[1] - Math.max(0, 12 - lf * 24)); bit(c, 5, -8, -10); View.world(c); }); }
    },
    self: function (s) { if (boxDay(s) && !today('boxtalk') && dist(768, 176) < 78) { boxTalk(s); return true; } if (dayTime(s) && is(21, 28) && s.day % 3 === 0 && !today('nobox') && dist(CB.x * T, CB.y * T) < 60) { mark('nobox'); bubble('box-21', head(CB)); return true; } return false; }
  });
  spot('pose', 'Smile!', 3.4, 1.6, function (s) { return boxDay(s) && !today('box') ? [46, 10] : null; }, pose);
  Object.assign(START, { pose: pose, boxtalk: function () { boxTalk(S()); }, straw: takeStraw, list: lostList, rings: rings, splash: duckScene, duck: duckTap });

  // a piece of one of October's game scenes behind a card's picture
  function scene(c, id, x, y, w, h) { var im = View.img('assets/october/scene-' + id + '.png'); if (im) { c.drawImage(im, x, y, w, h, 0, 0, w, h); } else { r(c, 0, 0, w, h, '#dda76e'); } }

  /* ====================================================== 17. the geese */
  var fl = null, SKY = { 24: ['goose-24', 'ying-gardener'], 25: ['goose-25', 'ying-groom'], 26: ['goose-26', 'ying-neighbour1'], 28: ['goose-28', 'ying-wu'] };
  function honk(v, m) { note(hz(m || 58), 0, v, .16, 'sawtooth'); note(hz((m || 58) + 5), .13, v * .8, .2, 'sawtooth'); }
  function geese(k, w) {
    mark('geese'); Q.began(); var d = day(); fl = { t: 0, x: ET.P.x + 235, y: ET.P.y - (d === 27 ? 34 : 62), lag: d === 30 ? 0 : 46, v: 44, hush: d === 27, next: .5 };
    tell(k ? [1.6, [k, w], .6] : [3], function () { coin('geese'); });
  }
  function lastGoose() { if (!fl || fl.wait) { return; } fl.wait = 1; honk(.035, 63); bubble('goose-tap', me); }
  pop({
    tick: function (dt) {
      if (!fl) { return; } fl.t += dt; fl.v += ((fl.wait && fl.lag > 1 ? 20 : 44) - fl.v) * Math.min(1, dt * 3); if (fl.wait) { fl.lag = Math.max(0, fl.lag - dt * 20); } fl.x -= fl.v * dt; fl.y += dt * 2.2;
      if (!fl.hush && fl.t > fl.next) { fl.next = fl.t + .8 + Math.random() * 1.1; honk(.016, 56 + Math.floor(Math.random() * 5)); } if (fl.t > 26 || fl.x < ET.P.x - 420) { fl = null; }
    },
    draw: function (t) {
      if (!fl) { return; } var i, F = fl; for (i = 0; i < 9; i++) { (function (i) {
        var k = Math.ceil(i / 2), up = i % 2 ? -1 : .62, x = F.x + k * 19 + (i === 8 ? F.lag : 0), y = F.y + up * k * 11 + (STILL ? 0 : Math.sin(t * 2 + i) * 1.4), f = [0, 1, 2, 1][Math.floor(t * 7 + i * 1.7) % 4];
        View.queue(0, NIL, function (c) { View.at(c, x + 10, y + 96); View.oval(c, 0, 0, 11, 3, .2); View.world(c); });
        View.queue(9995, function (c) { var im = pic('goose'); if (im) { View.at(c, x, y); c.drawImage(im, f * 40, 0, 40, 30, -20, -15, 40, 30); View.world(c); } });
      })(i); }
      if (!F.wait && !F.hush && day() < 30 && quiet() && F.t > 4) { sign(F.x + 76 + F.lag, F.y + 24, 'goose', t); }
    },
    self: function (s) {
      if (today('geese') || fl) { return false; } var d = s.day, q = SKY[d], p; if (d === 30 && Q.evening(s) && ET.P.y > 40 * T && ET.P.x > 60 * T) { geese('goose-30', me); return true; }
      if (!dayTime(s) || d < 24 || d === 30) { return false; }
      if (q) { p = person(q[1]); if (p && p.x > 0 && dist(p.x * T, p.y * T) < 70) { geese(q[0], head(p)); return true; } if (Q.visit(s) > 1 && Q.now() - Q.dayStart() > 60) { geese(null); return true; } return false; }
      if (Q.visit(s) < 1) { return false; } geese(d === 29 ? 'goose-29' : null, me); return true;
    }
  });
  spot('goose', 'The last goose', 1, 1, function () { return fl && !fl.wait && !fl.hush && day() < 30 && fl.t > 4 && fl.x < ET.P.x + 110 ? [Math.floor(ET.P.x / T), Math.floor(ET.P.y / T)] : null; }, lastGoose);
  Q.lookers(function (ppl) { return fl && fl.t > 1 && fl.x > ET.P.x - 190 ? ppl.map(function (p) { return p.moving ? p : Object.assign({}, p, { dir: 'up' }); }) : ppl; });

  /* ====================================================== 16. the broken tassels */
  var STR = [[50, 11], [50.4, 9.4], [47, 11.7], [45.6, 14], [43.4, 13.3], [48.2, 13.6], [49.4, 12.8]], tas = { d: 0, st: '', got: [] }, sweep = actor('sweep', Q.mine('servant'), 'yingman', 'An old servant', function () { bubble(tas.st === 'pick' ? 'tas-1b' : 'tas-1', head(sweep)); }), of1 = actor('officer1', Q.mine('guard'), 'yingman', 'An officer', function () {}), of2 = actor('officer2', Q.mine('guard'), 'yingman', 'An officer', function () {});
  function tasDue(s) { return dayTime(s) && is(19, 20) && (!mem().n.tas || tas.st === 'men'); }
  [46.4, 49, 47.5, 50, 45].forEach(function (x) { Q.veil(Q.thing('tassels', x), function () { return !!mem().n.tas || tas.st === 'pick' || tas.st === 'men'; }); });
  function tasStart() { tas.st = 'pick'; Q.began(); tell([['tas-1', head(sweep)], ['tas-1b', head(sweep)]]); }
  function tasEnd() {
    tas.st = 'men'; mark('tas'); mem().string = day(); coin('tas'); save(); Q.began(); at(of1, 43.6, 14, 'right'); at(of2, 42.6, 14, 'right');
    tell([2.4, ['tas-2', head(of1)], ['tas-3', head(of2)], function () { tas.go = 1; }, 1, ['tas-me', me], ['tas-me2', me]], function () { tas.st = ''; });
  }
  pop({
    tick: function (dt, s) {
      if (tas.d !== s.day) { tas = { d: s.day, st: '', got: [] }; } if (!tasDue(s)) { away(sweep); away(of1); away(of2); return; }
      if (sweep.x < 0) { at(sweep, 48.6, 12.4, 'down'); } if (dist(sweep.x * T + 8, sweep.y * T + 14) < 46) { Q.faceHer(sweep); }
      if (tas.st === 'pick') { STR.forEach(function (q, i) { if (!tas.got[i] && dist(q[0] * T + 8, q[1] * T + 12) < 15) { tas.got[i] = 1; var n = tas.got.filter(Boolean).length; sfx('pop'); note(hz(72 + n * 2), 0, .04, .3); if (window.Alive && Alive.pop) { Alive.pop(n + ' / 7', ET.P.x, ET.P.y - 34); } if (n === 7) { tasEnd(); } } }); }
      if (tas.st === 'men') { if (quiet()) { tas.st = ''; } if (tas.go) { Q.step(of1, 43, 14.4, 24, dt); Q.step(of2, 42, 14.4, 24, dt); if (of1.x < 43.2) { away(of1); away(of2); } } else { if (Q.step(of1, 46.4, 13.4, 30, dt)) { Q.faceHer(of1); } if (Q.step(of2, 45.3, 13.9, 30, dt)) { Q.faceHer(of2); } } }
    },
    draw: function (t, s) {
      if (!tasDue(s) || !near(768, 190, 260, 190)) { return; } var im = item('prop-cushion'), bk = item('prop-basket');
      [[45.6, 12.4, 0], [50.6, 12, 1], [47.2, 10.6, 1]].forEach(function (q) { View.queue(q[1] * T, function (c) { if (!im) { return; } View.at(c, q[0] * T, q[1] * T); View.oval(c, 0, -1, q[2] ? 9 : 17, 3, .3); if (q[2]) { c.rotate(-Math.PI / 2); c.drawImage(im, 0, -8); } else { c.drawImage(im, -19, -16); } View.world(c); }); });
      if (bk) { View.queue(sweep.y * T + 16, function (c) { View.at(c, sweep.x * T + 26, sweep.y * T + 16); c.drawImage(bk, 0, 0, 20, 22, -10, -22, 20, 22); var n = tas.got.filter(Boolean).length; for (var i = 0; i < n; i++) { r(c, -7 + i * 2, -24 - i % 3, 2, 5, i % 2 ? '#df4e37' : '#b2191b'); } View.world(c); }); }
      if (tas.st === 'pick') { STR.forEach(function (q, i) { if (!tas.got[i]) { var x = q[0] * T + 8, y = q[1] * T + 14; View.queue(y - 4, function (c) { View.at(c, x, y); bit(c, 3, -8, -13); View.world(c); }); Q.glint(x + 3, y - 4, t); } }); }
      if (tas.st === '' && quiet()) { sign(sweep.x * T + 8, sweep.y * T + 14 - 33, 'string', t); }
    },
    self: function (s) { if (tasDue(s) && tas.st === '' && ET.P.x > 43.5 * T && ET.P.x < 52 * T && ET.P.y > 8.5 * T && ET.P.y < 15 * T) { tasStart(); return true; } return false; }
  });
  spot('tassel', 'Help him', 2, 1, function (s) { return tasDue(s) && tas.st === '' ? [48, 13] : null; }, tasStart);

  /* ====================================================== 10. who is the tallest? */
  var KP = [[27.3, 33.5], [28.3, 33.7], [29.2, 33.5]], KIDS = [0, 1, 2].map(function (n) { return Q.own(actor('kid' + n, Q.mine('boy'), 'yingboy', ['A big girl', 'A boy', 'A small girl'][n], kidTap)); }), MUM = actor('mum', Q.mine('folk8'), 'yingwoman', 'A mother', function () { bubble('kid-21', head(MUM)); }), RIGHT = [0, 2, 2, -1, -1];
  function kidsOut(s) { return dayTime(s) && s.day > 1 && s.day !== 27; }
  function kidTap() { var d = day(); Q.began(); if (d > 20 && d < 29) { bubble('kid-21b', head(KIDS[2], 24)); mark('kids'); coin('kids'); return; } if (d > 28) { mark('kids'); bubble('kid-29', head(KIDS[2], 24)); coin('kids'); return; } kidCard(); }
  function kidPic(c, n, x, y, dir, step) { var im = pic('kids'); if (im) { View.oval(c, x, y - 1, 11, 3, .3); c.drawImage(im, n * 192 + (step | 0) % 4 * 48, dir * 64, 48, 64, Math.round(x - 24), Math.round(y - 63), 48, 64); } }
  async function kidCard() {
    var q = (mem().n.kidq | 0) % 5, t1 = 0, act = -9, won = -1, run = q === 1, X = [44, 95, 146], ui, W = 190, FY = 116, busy = false;
    function ell(p) { return [95 + Math.cos(p) * 66, 92 + Math.sin(p) * 24]; }
    await card({ name: 'Three children', w: W, h: 126, vw: 50, vh: 82, quiet: 1,
      pic: function (c, t) {
        t1 = t; scene(c, 'lane', 300, 154, W, 126); var well = item('prop-well'), hr = item('item-horse-grey'), a = t - act, i, k, L = [];
        if (q === 4 && hr) { View.oval(c, 58, 113, 46, 5, .3); c.drawImage(hr, 1, 116 - hr.naturalHeight); X = [116, 143, 170]; }
        for (i = 0; i < 3; i++) { L.push([i, X[i], FY, 0, 0]); }
        if (q === 0) { var b = item('prop-basket'); if (b) { c.drawImage(b, 0, 0, 20, 22, X[2] - 10, FY - 14, 20, 22); } L[2][2] -= 13; }
        if (run && t < 3.4) {// round the well they go; the small one goes under it
          k = Math.min(1, Math.max(0, (t - .4) / 3)); [0, 1].forEach(function (i) { var p = Math.PI * .5 + Math.PI * 2 * k * (k < 1 ? 1 : 0) + (i ? 0 : .5) * (k < .95 ? 1 : 0), e = ell(p); if (t > .4) { L[i][1] = e[0]; L[i][2] = e[1]; L[i][3] = Math.sin(p) > 0 ? 1 : 2; L[i][4] = t * 9; } });
          k = Math.min(1, Math.max(0, (t - .4) / 1.6)); if (t > .4 && k < 1) { L[2][1] = 146 - Math.sin(k * Math.PI) * 60; L[2][2] = FY - Math.sin(k * Math.PI) * 26; L[2][3] = k < .5 ? 1 : 2; L[2][4] = t * 12; }
        }
        if (won === 0 && q === 0 && a < .8) { L[0][2] -= Math.abs(Math.sin(a * 8)) * 8; }
        if (won >= 0 && q === 4) { L = [[0, 146, FY, 0, 0], [1, 146, FY - 31, 0, 0], [2, 146, FY - 58, 0, 0]]; }
        L.push(['well', 95, q === 4 ? -99 : 92]); L.sort(function (m, n) { return won >= 0 && q === 4 ? 0 : m[2] - n[2]; });
        L.forEach(function (m) { if (m[0] === 'well') { if (well && m[2] > 0) { c.drawImage(well, 61, m[2] - 69); } } else { kidPic(c, m[0], m[1], m[2], m[3], m[4]); } });
        if (q === 2 && (t < 3.6 || (won >= 0 && a < 2))) { X.forEach(function (x, i) { var u = won >= 0 ? (i === 2 ? a : -1) : t - .5 - i; if (u < 0 || u > (won >= 0 ? 2 : .95)) { return; } var big = [8, 11, 26][i]; for (var j = 0; j < 3; j++) { var R = 6 + ((u * 2 + j / 3) % 1) * big, g; for (g = 0; g < 9; g++) { var w = -2.5 + g * .24; r(c, Math.round(x + Math.cos(w) * R * 1.3), Math.round(FY - (i === 2 ? 20 : 28) + Math.sin(w) * R), 2, 2, i === 2 ? '#df4e37' : '#fffbe8'); } } }); }
        if (q === 3) { X.forEach(function (x, i) { for (var j = 0; j < 3; j++) { var u = (t * .8 + j * .33 + i * .2) % 1; r(c, Math.round(x - 14 + j * 13), Math.round(FY - 22 + u * 18), 2, 3, '#a9c9d9'); } }); }
      },
      picks: { n: 3, off: true, at: function (i) { return [X[i], FY - [55, 52, q === 0 ? 58 : 44][i]]; }, hit: function (x) { var b = 0; X.forEach(function (v, i) { if (Math.abs(v - x) < Math.abs(X[b] - x)) { b = i; } }); return b; }, act: function (i) { choose(i); } },
      buttons: [], body: async function (o) {
        ui = o; o.set('kid-call'); Q.say('kid-call'); if (q === 2) { [0, 1, 2].forEach(function (i) { setTimeout(function () { note(hz([64, 60, 76][i]), 0, [.03, .035, .1][i], .5, 'sawtooth'); }, 500 + i * 1000); }); }
        await wait(q === 1 || q === 2 ? 3700 : 1300); if (o.over()) { return; } ask();
      } });
    function ask() { ui.set('kid-q' + (q + 1)); Q.say('kid-q' + (q + 1)); P().off = false; ui.buttons(['kid-big', 'kid-boy', 'kid-small'].map(function (k, i) { return { k: k, stay: function () { choose(i); } }; })); }
    function P() { return ui.picks; }
    async function choose(i) {
      if (busy || won >= 0) { return; } busy = true; if (RIGHT[q] >= 0 && i !== RIGHT[q]) { sfx('no'); ui.set(['kid-no', 'kid-q' + (q + 1)]); await Q.said('kid-no'); busy = false; return; }
      won = i; act = t1; P().off = true; ui.buttons([]); sfx('ok'); var l = [['kid-a1', 'kid-a1b'], ['kid-a2'], ['kid-a3', 'kid-a3b'], ['kid-a4', 'kid-a4b'], ['kid-a5']][q];
      if (q === 2) { note(hz(76), 0, .1, .9, 'sawtooth'); } mark('kids'); mark('kidq');
      for (var j = 0; j < l.length; j++) { if (ui.over()) { return; } if (j === l.length - 1) { ui.buttons([OK()]); } await talk(ui, l[j]); }
    }
    if (won >= 0) { coin('kids'); }
  }
  pop({
    tick: function (dt, s) {
      var o = kidsOut(s), late = s.day > 20; KIDS.forEach(function (k, n) { if (!o || (late && n < 2 && kg.st !== 'call')) { away(k); } else if (k.x < 0 && kg.st !== 'call') { at(k, KP[n][0], KP[n][1], 'down'); } });
      if (kg.d !== s.day) { kg = { d: s.day, st: '' }; } if (o && s.day === 21 && !mem().n.mum && kg.st === '') { [0, 1].forEach(function (n) { if (KIDS[n].x < 0) { at(KIDS[n], KP[n][0], KP[n][1], 'down'); } }); kg.st = 'call'; at(MUM, 25.6, 33.2, 'right'); }
      if (kg.st === 'call' && mem().n.mum && quiet()) { kg.go = 1; } if (kg.st === 'call' && kg.go) { var a = Q.step(KIDS[0], 24, 33.2, 28, dt), b = Q.step(KIDS[1], 24.4, 33.4, 26, dt); Q.step(MUM, 23, 33.2, 26, dt); if (a && b) { kg.st = 'gone'; away(MUM); } } if (kg.st !== 'call') { away(MUM); }
      if (o && KIDS[2].x > 0 && kg.st !== 'call' && dist(KP[1][0] * T, KP[1][1] * T) < 60) { KIDS.forEach(function (k) { if (k.x > 0) { Q.faceHer(k); } }); }
    },
    draw: function (t, s) {
      if (!kidsOut(s) || !near(460, 545, 260, 190)) { return; } var b = item('prop-basket'), kx = KIDS[2];
      if (kx.x > 0) { View.queue(kx.y * T + 13.6, function (c) { if (b) { View.at(c, kx.x * T + 8, kx.y * T + 16); c.drawImage(b, 0, 0, 20, 22, -10, -20, 20, 22); View.world(c); } }); }
      KIDS.forEach(function (k, n) { if (k.x > 0) { Q.kid(k, n, n === 2 ? 12 : !today('kids') && !STILL && (t * 1.3 + n * .4) % 2.6 < .3 ? 5 : 0); } });
      if (!today('kids') && quiet() && kg.st !== 'call') { sign((s.day > 20 ? KIDS[2] : KIDS[1]).x * T + 8, 33.6 * T + 14 - 34, 'tall', t); }
    },
    self: function (s) {
      if (!kidsOut(s) || dist(28.3 * T, 33.6 * T) > 76) { return false; } if (s.day === 21 && kg.st === 'call' && !mem().n.mum) { mark('mum'); tell([['kid-21', head(MUM)], function () { kg.go = 1; }, 1.4, ['kid-21b', head(KIDS[2], 30)]], function () { mark('kids'); coin('kids'); }); return true; }
      if (s.day < 21 && !today('kidcall')) { mark('kidcall'); bubble('kid-call', head(KIDS[0], 28)); return true; } return false;
    }
  }); var kg = { d: 0, st: '' };
  spot('kids', 'The children', 3.4, 1.3, function (s) { return kidsOut(s) && !(s.day === 21 && !mem().n.mum) ? [s.day > 20 ? 28.6 : 27, 32.5] : null; }, kidTap);

  /* ====================================================== 11. the shell changer */
  var CH = person('ying-changer');
  function shellDay(s) { return dayTime(s) && s.day !== 27; }
  async function shells() {
    var d = day(), intro = d < 2 ? null : since([[2, 'shell-2'], [9, 'shell-9'], [15, 'shell-15'], [25, 'shell-25'], [28, 'shell-28']]), left = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], fly = [], n = 0, ui, done = false, hold = true, now0 = 0, W = 216, hundred = d === 29;
    function sx(i) { return 14 + i * 20.6; }
    await card({ name: 'The shell changer', col: 1, w: W, h: 104, vw: 76, vh: 54, quiet: 1,
      pic: function (c, t) {
        now0 = t; scene(c, 'lane', 200, 300, W, 104); r(c, 4, 32, W - 8, 24, '#573c3b'); r(c, 5, 33, W - 10, 22, '#e2d0aa'); for (var i = 0; i < 34; i++) { r(c, 6 + i * 6, 33, 1, 22, '#caaf64'); } r(c, 5, 33, W - 10, 2, '#b2191b'); r(c, 5, 53, W - 10, 2, '#b2191b');
        chip(c, 'folk4', 8, 62, 38); var sh = item('item-shell'), bk = item('item-shells-basket'); if (!sh || !bk) { return; }
        View.oval(c, 120, 101, 40, 4, .3); if (hundred) { c.drawImage(bk, 85, 44); [[70, 90], [164, 88], [178, 92], [156, 94], [56, 93]].forEach(function (q) { c.drawImage(sh, q[0], q[1]); }); if (done && !STILL) { for (i = 0; i < 12; i++) { var u = (t * .7 + i * .17) % 1; r(c, Math.round(120 + Math.cos(i * 1.7) * (20 + u * 70)), Math.round(60 - Math.sin(u * 3.1) * 44), 3, 3, ['#df4e37', '#faeb66', '#fffbe8'][i % 3]); } } return; }
        c.drawImage(bk, 0, 26, 69, 32, 85, 70, 69, 32); for (i = 0; i < Math.min(n, 10); i++) { c.drawImage(sh, 92 + (i % 5) * 9, 66 - (i > 4 ? 4 : 0)); }
        r(c, 88, 72, 63, 1, '#573c3b'); left.forEach(function (i) { r(c, Math.round(sx(i)) - 7, 49, 16, 2, '#ac8c64'); c.drawImage(sh, Math.round(sx(i) - 9), 37); });
        fly = fly.filter(function (f) { return t - f.t < .4; }); fly.forEach(function (f) { var k = (t - f.t) / .4; c.drawImage(sh, Math.round(f.x + (112 - f.x) * k), Math.round(37 + 30 * k - Math.sin(k * 3.1) * 18)); });
      },
      picks: { n: hundred ? 0 : 10, off: true, at: function (i) { return hundred || !left.length ? null : [sx(left[Math.min(i, left.length - 1)]), 33]; }, hit: function (x, y) { if (y > 62 || !left.length) { return -1; } var b = 0; left.forEach(function (v, j) { if (Math.abs(sx(v) - x) < Math.abs(sx(left[b]) - x)) { b = j; } }); return b; }, act: function (i) { take(Math.min(i, left.length - 1)); } },
      buttons: [], body: async function (o) {
        ui = o; o.buttons([OK()]); if (hundred) { await talk(o, 'shell-0'); if (o.over()) { return; } done = true; sfx('ok'); [0, .12, .24, .4].forEach(function (a) { note(hz(72 + a * 30), a, .05, .5); }); o.set('shell-29'); Q.say('shell-29'); return; }
        await talk(o, 'shell-0'); if (o.over()) { return; } await talk(o, 'shell-0b'); if (o.over()) { return; } if (intro) { await talk(o, intro); if (o.over()) { return; } } if (d >= 25 && d < 28) { await talk(o, 'shell-25b'); if (o.over()) { return; } } go();
      } });
    function go() { ui.picks.off = false; hold = false; ui.set('shell-ask'); Q.say('shell-ask'); }
    async function take(j) {
      if (hold || j < 0) { return; } var i = left.splice(j, 1)[0]; n++; fly.push({ x: sx(i) - 9, t: now0 }); ui.picks.n = Math.max(1, left.length); ui.picks.sel = Math.min(j, Math.max(0, left.length - 1)); note(hz(79 + n), 0, .03, .12, 'triangle'); ui.set('shell-n' + n); Q.say('shell-n' + n);
      if (n === 7) { hold = true; ui.picks.off = true; await wait(900); if (!ui.over()) { Q.quiz(ui, 'shell-w', ['shell-wa', 'shell-wb'], 'shell-no', async function () { ui.buttons([OK()]); await talk(ui, 'shell-ok'); if (!ui.over()) { hold = false; ui.picks.off = false; } }); } }
      if (n === 10) { hold = true; ui.picks.off = true; done = true; await wait(900); if (!ui.over()) { sfx('ok'); talk(ui, 'shell-end'); } }
    }
    mark('shells'); if (done || window.TEST) { coin('shells'); }
  }
  MINE['ying-changer'] = async function () { if (!shellDay(S()) || today('shells')) { return false; } await shells(); return true; };
  spot('shells', 'The shells', 1.6, 1.2, function (s) { return shellDay(s) ? [48.6, 31.4] : null; }, shells);
  pop({ draw: function (t, s) { if (shellDay(s) && !today('shells') && quiet() && near(CH.x * T, CH.y * T, 210, 150)) { sign(CH.x * T + 8, CH.y * T + 14 - 33, 'shell', t); } } });
  Object.assign(START, { geese: function () { var q = SKY[day()], p = q && person(q[1]); geese(q ? q[0] : day() === 29 ? 'goose-29' : day() === 30 ? 'goose-30' : null, p ? head(p) : me); }, lastgoose: lastGoose, tassels: tasStart, kids: kidTap, shells: shells });

  /* ====================================================== 8. the bells that count her steps */
  var NOTES = [55, 57, 60, 62, 64, 67, 69, 72, 74], HANG = [30, 53, 76, 97, 116, 133, 149, 163, 175], BX = (function () { var x = 22, o = []; for (var i = 0; i < 9; i++) { var w = 26 - i * 1.7; o.push(Math.round(x + w / 2)); x += w + 1.6; } return o; })(), over = -1, lit = {}, MAN = actor('musicman', Q.mine('folk1'), 'yingman', 'The music man', bells);
  function dong(i, v) { note(hz(NOTES[i]), 0, v, 2.2 - i * .1); }
  async function bells() {
    var d = day(), intro = since([[1, 'bell-1'], [5, 'bell-5'], [18, 'bell-18'], [21, 'bell-21']]), hit = BX.map(function () { return -9; }), n = 0, last = -1, t1 = 0, ui, won = false, W = 228;
    await card({ name: 'The music man', col: 1, w: W, h: 112, vw: 78, vh: 63, quiet: 1,
      pic: function (c, t) {
        t1 = t; scene(c, 'bells', 132, 172, W, 112); var im = pic('bellrow'); if (!im) { return; } c.drawImage(im, 0, 0, W, 104, 0, 4, W, 104);
        BX.forEach(function (x, i) { var a = t - hit[i], sw = a < 2.4 && !STILL ? Math.sin(a * 11) * Math.exp(-a * 1.5) * .16 : 0; c.save(); c.translate(x, 22); c.rotate(sw); c.drawImage(im, i * 30, 104, 30, 60, -15, 0, 30, 60); c.restore(); if (a < .9) { for (var j = 0; j < 2; j++) { var R = (i > 5 ? 9 : 15 - i) + a * 22 + j * 7, g; for (g = 0; g < 7; g++) { var w = .6 + g * .33; r(c, Math.round(x + Math.cos(w) * R * .8), Math.round(66 - i * 4 + Math.sin(w) * R * .5), 2, 2, '#fffbe8'); } } } });
        for (var k = 0; k < 5; k++) { r(c, 92 + k * 10, 98 - k * 2, 7, 7, K); r(c, 93 + k * 10, 99 - k * 2, 5, 5, k < n ? '#faeb66' : '#573c3b'); }
      },
      picks: { n: 9, at: function (i) { return [BX[i], 40 - i * 2]; }, hit: function (x) { var b = 0; BX.forEach(function (v, i) { if (Math.abs(v - x) < Math.abs(BX[b] - x)) { b = i; } }); return b; }, act: function (i) {
        hit[i] = t1; dong(i, d > 20 ? .05 : .11); if (won || i === last) { return; } if (last >= 0 && i < last) { n = 0; last = -1; ui.set('bell-no'); Q.say('bell-no'); return; } last = i; n++; if (n === 5) { won = true; sfx('ok'); setTimeout(function () { if (!ui.over()) { talk(ui, 'bell-ok'); } }, 900); }
      } }, body: async function (o) { ui = o; await talk(o, intro); await wait(500); if (!o.over() && !won) { o.set('bell-ask'); Q.say('bell-ask'); } } });
    mark('bells'); if (won || window.TEST) { coin('bells'); }
  }
  spot('bells', 'Play the bells', 4, 1, function (s) { return dayTime(s) ? [29, 13] : null; }, bells);
  pop({
    tick: function (dt, s) {
      if (!dayTime(s) || s.day === 27) { away(MAN); } else if (MAN.x < 0) { at(MAN, 34.8, 12.8, 'left'); }
      var y = ET.P.y, i = -1; if (y > 200 && y < 250) { HANG.forEach(function (h, k) { if (Math.abs(448.5 + h / 2 - ET.P.x) < 4.5) { i = k; } }); } if (i !== over) { over = i; if (i >= 0 && ET.P.moving && !Q.panel()) { dong(i, .035); lit[i] = Q.now(); } }
    },
    draw: function (t, s) {
      if (!near(496, 200, 240, 180)) { return; } HANG.forEach(function (h, i) { var a = Q.now() - (lit[i] || -9), x = 448.5 + h / 2; if (a < .7) { View.queue(203, function (c) { View.at(c, x, 201); var b = -62 + 46 - i * 3, z = Math.round(a * 10); r(c, -6 - z, b, 3, 2, '#fffbe8'); r(c, 4 + z, b, 3, 2, '#fffbe8'); r(c, 0, b + 4 + z, 2, 3, '#fffbe8'); View.world(c); }); } });
      if (MAN.x > 0 && !today('bells') && quiet()) { sign(MAN.x * T + 8, MAN.y * T + 14 - 33, 'bell', t); }
    }
  });

  /* ====================================================== 12. knock on a melon */
  var MEL = person('ying-melonman');
  async function melons() {
    var d = day(), low = (d * 7 + 1) % 3, mid = (low + 1 + d % 2) % 3, KNOCK = [0, 1, 2].map(function (i) { return i === low ? 2 : i === mid ? 1 : 0; }), hit = [-9, -9, -9], heard = {}, sel = 0, t1 = 0, ui, ask = false, won = false, X = [38, 100, 162], W = 200, busy = false;
    await card({ name: 'The melon man', w: W, h: 108, vw: 52, vh: 80, quiet: 1,
      pic: function (c, t) {
        t1 = t; scene(c, 'lane', 250, 196, W, 108); var im = item('item-melon'); if (!im) { return; }
        X.forEach(function (x, i) {
          var a = t - hit[i], k = KNOCK[i], sw = a < .5 && !STILL ? Math.round(Math.sin(a * 40) * (1 - a * 2) * 2) : 0; View.oval(c, x + 2, 86, 24, 5, .3); if (!(won && i === sel)) { c.drawImage(im, 0, 0, 42, 42, x - 21 + sw, 44, 42, 42); } else { var bt = pic('bits'); if (bt) { c.drawImage(bt, 112, 0, 16, 16, x - 24, 40, 48, 48); } }
          if (a < [.45, .8, 1.6][k]) { for (var j = 0; j < 3; j++) { var R = 26 + ((a * [70, 34, 16][k] + j * [4, 7, 11][k]) % 34), g, m = [5, 8, 13][k]; for (g = 0; g < m; g++) { var w = -Math.PI + g / (m - 1) * Math.PI; r(c, Math.round(x + Math.cos(w) * R), Math.round(62 + Math.sin(w) * R * .9), [2, 2, 3][k], [2, 2, 3][k], ['#fffbe8', '#faeb66', '#e8bc42'][k]); } } }
          if (a < .22) { r(c, x + 12, 44, 9, 8, K); r(c, x + 13, 45, 7, 6, '#dda76e'); r(c, x + 19, 41, 12, 7, K); r(c, x + 19, 42, 11, 5, '#caaf64'); }
        });
      },
      picks: { n: 3, at: function (i) { return [X[i], 42]; }, hit: function (x) { return Math.max(0, Math.min(2, Math.round((x - 38) / 62))); }, act: function (i) {
        if (won) { return; } sel = i; hit[i] = t1; heard[i] = 1; var k = KNOCK[i]; note(hz([77, 65, 50][k]), 0, [.07, .09, .16][k], [.08, .18, .5][k], k ? undefined : 'square'); note(hz([89, 70, 38][k]), .005, .05, [.04, .1, .4][k], 'triangle');
        if (heard[0] && heard[1] && heard[2] && !ask) { ask = true; setTimeout(function () { if (!ui.over()) { ui.set('melon-q'); Q.say('melon-q'); ui.buttons([{ k: 'melon-this', q: 1, stay: choose }]); } }, 700); }
      } }, buttons: [], body: function (o) { ui = o; o.set('melon-1'); Q.say('melon-1'); } });
    async function choose() {
      if (busy || won) { return; } if (KNOCK[sel] === 2) { won = true; ui.picks.off = true; sfx('ok'); ui.buttons([OK()]); talk(ui, 'melon-ok'); return; }
      busy = true; sfx('no'); await talk(ui, 'melon-no'); busy = false; if (!ui.over()) { ui.set('melon-q'); }
    }
    if (won || window.TEST) { mark('melon'); coin('melon'); }
  }
  function melonDay(s) { return dayTime(s) && is(2, 23) && !Q.greyDue(s) && !today('grey'); }
  Q.melons(function () { var s = S(); if (dayTime(s) && s.day > 23 && !mem().n.cold && !Q.greyDue(s)) { mark('cold'); bubble('melon-24', head(MEL)); return true; } if (!melonDay(s) || today('melon')) { return false; } melons(); return true; });
  spot('melon', 'Knock on a melon', 3, 1.2, function (s) { return melonDay(s) ? [44.6, 32.8] : null; }, melons);
  pop({ draw: function (t, s) { if (melonDay(s) && !today('melon') && quiet() && near(752, 545, 230, 170)) { sign(MEL.x * T + 8, MEL.y * T + 14 - 33, 'melon', t); } } });

  /* ====================================================== 14. two leaf boats */
  var WIDE = [[22, 36], [70, 36], [110, 30], [192, 36]], THIN = [[22, 84], [92, 84], [124, 72], [150, 94], [192, 90]];
  function along(P, k) { var i, l = 0, S1 = [], q; for (i = 1; i < P.length; i++) { q = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); S1.push(q); l += q; } k = Math.max(0, Math.min(1, k)) * l; for (i = 0; i < S1.length; i++) { if (k <= S1[i]) { return [P[i][0] + (P[i + 1][0] - P[i][0]) * k / S1[i], P[i][1] + (P[i + 1][1] - P[i][1]) * k / S1[i]]; } k -= S1[i]; } return P[P.length - 1]; }
  async function boats() {
    var go = -1, mineW = false, fell = false, t1 = 0, ui, n = 0, runs = 0, W = 200;
    await card({ name: 'The clerk', w: W, h: 112, vw: 52, vh: 82, quiet: 1,
      pic: function (c, t) {
        t1 = t; var im = pic('channels'); if (im) { c.drawImage(im, 0, 0); } var i, a = go < 0 ? 0 : t - go;
        for (i = 0; i < 9; i++) { var p = along(WIDE, ((t * .1 + i / 9) % 1)), q = along(THIN, ((t * .24 + i / 9) % 1)); r(c, p[0], p[1] + (i % 3) * 4 - 4, 6, 1, '#a9c9d9'); r(c, q[0], q[1] + i % 2, 4, 1, '#a9c9d9'); }
        [[40, 24, 24], [40, 78, 12]].forEach(function (g) { var up = go < 0 ? 0 : Math.min(1, a * 3) * 11; r(c, g[0] - 1, g[1] - 8, 2, g[2] + 14, K); r(c, g[0] + 6, g[1] - 8, 2, g[2] + 14, K); r(c, g[0] + 1, g[1] - 1 - up, 5, g[2] + 2, '#573c3b'); r(c, g[0] + 1, g[1] - 1 - up, 2, g[2] + 2, '#966c48'); r(c, g[0] - 2, g[1] - 9, 11, 2, '#7c5442'); });
        function leaf(P, k, mine, out) { var p = along(P, k), b = STILL ? 0 : Math.round(Math.sin(t * 5 + (mine ? 0 : 2))); if (out > 0) { p = [p[0] + Math.min(1, out * 2) * 12, p[1] + 13 * Math.min(1, out * 2) - Math.sin(Math.min(1, out * 2) * 3.1) * 14]; } c.save(); if (out > 0) { c.translate(Math.round(p[0]), Math.round(p[1])); c.scale(1, -1); bit(c, 4, -8, -8); } else { bit(c, 4, p[0] - 8, p[1] - 9 + b); } c.restore(); if (mine && go >= 0) { var y = p[1] - 20; var z; for (z = 0; z < 7; z++) { r(c, p[0] - 7 + z, y - 3 + z, 15 - z * 2, 1, K); } for (z = 0; z < 5; z++) { r(c, p[0] - 5 + z, y - 2 + z, 11 - z * 2, 1, '#df4e37'); } } }
        var w = go < 0 ? .03 : .03 + Math.max(0, a - .4) / 5.4, s2 = go < 0 ? .03 : .03 + Math.max(0, a - .4) / 2.6, corner = .74; leaf(WIDE, Math.min(1, w), mineW, 0); leaf(THIN, fell ? Math.min(corner, s2) : Math.min(1, s2), !mineW, fell && s2 > corner ? (s2 - corner) * 2.6 : 0);
      }, buttons: [], body: async function (o) {
        ui = o; if (day() > 24) { await talk(o, 'boat-25'); if (o.over()) { return; } } ask();
      } });
    function ask() { ui.set('boat-1'); if (!runs) { Q.say('boat-1'); } ui.buttons([{ k: 'boat-wide', stay: function () { start(true); } }, { k: 'boat-narrow', stay: function () { start(false); } }].concat(runs ? [OK()] : [])); }
    async function start(w) {
      if (n) { return; } n = 1; runs++; var k = w ? 'boat-wide' : 'boat-narrow'; ui.set(k); Q.say(k); ui.buttons([]); mineW = w; fell = (day() + runs + (mem().n.boats | 0)) % 3 !== 0; go = t1 + .5; sfx('splash'); await wait(fell && !w ? 3300 : w ? 6600 : 3900); if (ui.over()) { return; }
      if (!w && fell) { sfx('splash'); } await talk(ui, w ? 'boat-in' : fell ? 'boat-fell' : 'boat-lucky'); if (ui.over()) { return; } await wait(700); if (ui.over()) { return; }
      if (runs === 2 && !mem().n.boatsun) { mark('boatsun'); ui.set('boat-sun'); await Q.said('boat-sun'); await wait(500); if (ui.over()) { return; } } go = -1; n = 0; ask();
    }
    if (runs || window.TEST) { mark('boats'); coin('boats'); }
  }
  spot('boats', 'Two leaf boats', 3.4, 1.3, function (s) { return dayTime(s) && s.day > 5 ? [61.8, 22.9] : null; }, boats);
  pop({ draw: function (t, s) { if (dayTime(s) && s.day > 5 && !today('boats') && quiet() && near(1016, 350, 240, 180)) { sign(1020, 326, 'leaf', t); } } });
  Object.assign(START, { bells: bells, melons: melons, boats: boats });
})();

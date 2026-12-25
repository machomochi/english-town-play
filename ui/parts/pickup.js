/* His evening: "Pick Daniel up" (plans/pickup-plan.md, Daniel 16 Dec). The last mission of every day.

   After the day's three visits he waits at one fixed place that fits the story (D.PICKUP in the month's level file,
   the standing points in the place file's `wait` map). She walks there, and a short snippet plays in English and
   Chinese: what she sees (caption), his line, her reply (mic first, like every talk scene), his closing line.
   On most nights she then carries him home. On the cold nights (`alone`) he leaves; on the sad ones (`sad`) a short
   sad picture holds first (her alone under the street lamp, the pickup-alone caption), and she walks home slowly.
   In bed on a night alone, the night's own caption (night-d<day> rows) shows in place of his "Good night!".

   The lines: curriculum/lines.csv rows with shop 'pickup' (pickup-d<day>, pickup-alone, night-d<day>), built into
   window.LINES. Their Chinese: curriculum/goals-zh.csv (window.GOALS_ZH), hidden when she chose English.

   window.PickUp
     on()            the live month has a D.PICKUP table (else main.js keeps the old "he comes to her")
     entry(day)      {at, with, alone, sad, inside, hold, sleep, by} for that day
                     by: a voice (October, days 13 to 29): he is only seen in the street, and this person talks with her about him. The
                     day's row has the same `who`; a line of his (who bf) shows him beside them
     row(day)        the day's pickup-d row; night(day) the night-d row
     spot(S, G)      where he stands tonight: {scene, x, y} in map units (scene is 'out' only in his place)
     quest(S)        the night's mission, or null to keep main.js's own
     play(day)       the snippet screen -> Promise
     bed(day)        the caption in bed on a night alone -> Promise (null when there is none)
     slow(S)         she walks home slowly (a sad night, after the snippet)
     beside(S)       tonight (beside: true) he walks home next to her and isn't carried; walker(S, G, P): him, for the drawing
     people(G)       the keeper standing beside him tonight, for the street drawing
     under(c, G)     what he holds or sits by (tea, a letter, chess, two bowls ...), feet-sorted, code-drawn
     caption(id)     {en, zh} of a row, for the diary
     apart(day)      a month where they sleep apart (DATA.LEVEL.apart, April): the evening ends with a goodbye at the gate,
                     she walks home by herself and nobody is carried. apart: {boat: 30} is the one night that ends on the boat
     boat(day)       that night: from the snippet straight into the boat, no walk and no bed
     away(day)       the same end for a month where they live together (DATA.LEVEL.boat: 30, May): the talk ends with "To the boat!",
                     and the night's caption stands over the month's own boat picture (STORY_SCENES '<month>-boat')
   Extra lines, in months that have them (ids ...-a1 before, ...-z1 after, played in that order): rows of format 'before' and
   'after' stand round the day's row, rows of format 'bed' come before the night's caption. One tap goes on from each.
   Plain script, textContent only, no network. ?test=1: UI.answer, data-w and data-go as every lesson screen. */
(function () {
  'use strict';
  var TEST = !!window.TEST;
  var PU = {};
  window.PickUp = PU;
  function D() { return window.DATA || {}; }
  function month() { return (D().LEVEL && D().LEVEL.month) || 1; }
  function table() { var t = D().PICKUP; return t && (t.month || 1) === month() ? t : null; }
  function lines() { return (window.LINES && LINES.lines) || []; }
  function plain(s) { return String(s == null ? '' : s).replace(/\*/g, ''); }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function name() { var n = (window.CONFIG && CONFIG.boyfriendName) || 'Daniel'; return window.UI && UI.nice ? UI.nice(n) : n; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST ? Math.min(ms, 20) : ms); }); }

  PU.on = function () { return !!table(); };
  PU.entry = function (day) { var t = table(); return (t && t[day]) || null; };
  function find(fmt, day) { var m = month(); for (var i = 0; i < lines().length; i++) { var r = lines()[i]; if (r.shop === 'pickup' && r.format === fmt && r.month === m && +r.day === +day) { return r; } } return null; }
  PU.row = function (day) { return find('pickup', day); };
  PU.night = function (day) { return find('night', day); };
  // the extra lines of an evening, in the order of their ids (a1, a2 ... z1, z2)
  function more(fmt, day) {
    var m = month(), n = function (r) { return +(/(\d+)$/.exec(r.id) || [0, 0])[1]; };
    return lines().filter(function (r) { return r.shop === 'pickup' && r.format === fmt && r.month === m && +r.day === +day; }).sort(function (a, b) { return n(a) - n(b); });
  }
  PU.apart = function () { return !!(D().LEVEL && D().LEVEL.apart); };
  PU.boat = function (day) { var a = D().LEVEL && D().LEVEL.apart, e = PU.entry(day); return !!(a && a.boat && +a.boat === +day) || !!(e && e.boat); };   // or one evening says it: boat: true in the pickup list (July, day 30)
  PU.away = function (day) { var l = D().LEVEL; return !PU.apart() && !!(l && l.boat && +l.boat === +day); };
  // the lamp picture's line: tonight's own (alone-dN, player review 17 Dec: the same card every night felt copy-pasted), else the month's
  PU.aloneRow = function (day) { var m = month(), own = day && find('alone', day); if (own) { return own; } return lines().filter(function (r) { return r.id === 'pickup-alone' && r.month === m; })[0] || lines().filter(function (r) { return r.id === 'pickup-alone'; })[0] || null; };

  // The Chinese of an English sentence, or '' when she chose English (her first-run choice, S.lang / <html data-lang>).
  function zh(en) {
    var Z = window.GOALS_ZH, S = window.ET && ET.S ? ET.S() : {};
    if (!Z || !en || S.lang === 'en' || document.documentElement.getAttribute('data-lang') === 'en') { return ''; }
    return Z[plain(en).trim()] || '';
  }
  PU.zh = zh;
  // The pixel font is drawn 12 px tall: a size where one font pixel is a whole number of screen pixels, near the
  // wanted size (as formats.js does for the objective). small: the diary's line. On a tablet (phone mode, unit 1.5) it grows
  // with the unit, as the English beside it does (text check, 17 Dec: 18 px Chinese under 25 px English).
  // ref: the English line it sits under; the Chinese is kept at its size (player review, 17 Dec: tiny on the tablet).
  PU.zhPx = function (small, ref) {
    var dpr = window.devicePixelRatio || 1, u = (window.UIKit && UIKit.unit) || 2, phone = document.body.classList.contains('phone');
    var want = phone ? Math.max(small ? 14 : 17, u * (small ? 11 : 15)) : u * (small ? 11 : 13), best = 12 / dpr, off = 9;
    if (ref) { var f = parseFloat(getComputedStyle(ref).fontSize) || 0; if (f > want) { want = f; } }
    for (var k = 1; k <= 8; k++) { var px = k * 12 / dpr, o = Math.abs(px - want) / want; if (px >= 11.9 && o <= off + 1e-6) { off = o; best = px; } }
    return Math.max(best, 12);
  };
  PU.caption = function (id) {
    var r = lines().filter(function (x) { return x.id === id; })[0];
    return r ? { en: plain(r.goal), zh: zh(r.goal) } : null;
  };

  /* ---------- where he stands ---------- */
  // The place file's wait map: {id: {where, tx, ty, with: {tx, ty}}} (where: "the pier", for the mission). Unknown ids fall back to a building's door or a spot.
  // the place he waits in: the night's own `place`, else the month table's `place` (February: 'market-lane'), else Old Town
  function place(day) {
    var t = table() || {}, e = (day && PU.entry(day)) || {}, id = e.place || t.place || 'old-town';
    return window.Places && Places.get ? Places.get(id) : null;
  }
  function waitPoint(at, day) {
    var p = place(day); if (!p) { return null; }
    var w = p.wait && p.wait[at]; if (w) { return w; }
    var b = (p.B || []).filter(function (x) { return x.id === at; })[0]; if (b) { return { tx: b.dx + 1, ty: b.dy }; }
    var s = (p.spots || []).filter(function (x) { return x.id === at; })[0]; if (s) { return { tx: s.x + ((s.w || 1) >> 1), ty: s.y + (s.h || 1) }; }
    return null;
  }
  // nearest tile she can walk on, so he never stands inside a wall or the sea
  function free(x, y) {
    if (!window.World || !World.free) { return { x: x, y: y }; }
    for (var r = 0; r <= 3; r++) {
      for (var dy = -r; dy <= r; dy++) { for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) { continue; }
        var X = x + dx * 16, Y = y + dy * 16;
        try { if (World.free('out', X, Y)) { return { x: X, y: Y }; } } catch (e) { return { x: x, y: y }; }
      } }
    }
    return { x: x, y: y };
  }
  PU.spot = function (S, G) {
    var e = PU.entry(S.day), w = e && waitPoint(e.at, S.day); if (!w) { return null; }
    var p = place(S.day), pid = p ? p.id : 'old-town', at = free(w.tx * 16 + 8, w.ty * 16 + 12);
    var o = { x: at.x, y: at.y, day: S.day, place: pid };
    // he is only in the street of his own place (the minibus can take her elsewhere in later months)
    Object.defineProperty(o, 'scene', { enumerable: true, get: function () { return !window.ET || !ET.G || (ET.G.place || 'old-town') === pid ? 'out' : 'away'; } });
    if (e.with && w.with) { o.keeper = { who: keeperArt(e.with), x: w.with.tx * 16 + 8, y: w.with.ty * 16 + 14 }; }
    return o;
  };
  // the street sprite of each person who can stand with him (js/core/actors.js)
  var KEEPER = { ben: 'barista', coco: 'boutique-owner', bo: 'waiter', lau: 'passer-lee', fong: 'grandma', wong: 'driver', mother: 'grandma', finn: 'look-11', kit: 'kit' };
  // a keeper with no entry above uses the street art of the shop whose voice matches (February's places carry `art`)
  function keeperArt(v) {
    if (KEEPER[v]) { return KEEPER[v]; }
    if (month() > 2 && window.Actors && Actors.WHO && Actors.WHO[v]) { return v; }   // a later month's person has a street picture of their own
    var S = D().SHOPS || {}; for (var k in S) { if (S[k] && S[k].voice === v && S[k].art) { return S[k].art; } } var p = window.Speaker && Speaker.CAST && Speaker.CAST[v]; return (window.Actors && Actors.WHO && Actors.WHO[v]) || !p || !p.art ? v : p.art; }
  // the talking figure on the snippet screen, when the speaker kit has one (ui/parts/speaker.js CAST)
  var CAST = { ben: 'ben', coco: 'coco', wong: 'wong', kit: 'kit', finn: 'finn', mother: 'mother' };

  PU.people = function (G) {
    var b = G && G.bf; if (!b || b.scene !== G.scene || !b.keeper) { return []; }
    var k = b.keeper; return [{ who: k.who, x: k.x, y: k.y, dir: k.x < b.x ? 'right' : 'left', seed: 11 }];
  };
  PU.done = function (S) { return !!S && S.pickDone === S.day; };
  // what he wears tonight, when the month says so (his armour on a filming day: wear: 'him-soldier'); '' = his own clothes
  PU.wear = function () { var S = window.ET && ET.S && ET.S(), e = S && S.phase === 'nap' && PU.entry(S.day), w = e && e.wear; return w && window.Actors && Actors.WHO && Actors.WHO[w] ? w : ''; };
  PU.slow = function (S) { var e = S && S.phase === 'nap' && PU.done(S) && PU.entry(S.day); return !!(e && e.sad); };

  // An evening may say beside: true (December, days 20 and 21: they are barely talking): then nobody is carried. He walks home next to
  // her, a step apart, looking where she looks. S.carry stays set, so the way home, the bed and the night are the same as ever.
  PU.beside = function (S) { var e = S && S.carry && S.phase === 'nap' && PU.entry(S.day); return !!(e && e.beside); };
  var HE = null;   // where he is now, and her last steps
  PU.walker = function (S, G, P) {
    if (!PU.beside(S) || !window.World || !World.free) { HE = null; return null; }
    var now = performance.now(), key = G.scene + '|' + (G.place || ''), up = P.dir === 'up' || P.dir === 'down', i;
    if (!HE || HE.key !== key || Math.hypot(HE.x - P.x, HE.y - P.y) > 70) { HE = { key: key, x: 0, y: 0, s: HE ? HE.s : 1, t: now, step: 0, dir: P.dir, way: [], moving: false }; }
    var w = HE.way[HE.way.length - 1]; if (!w || Math.hypot(w[0] - P.x, w[1] - P.y) > 2) { HE.way.push([P.x, P.y]); if (HE.way.length > 14) { HE.way.shift(); } }
    var back = P.dir === 'left' ? 17 : -17, list = up ? [[19 * HE.s, 1], [-19 * HE.s, 1]] : [[back, -5], [back, 5]], to = null;
    for (i = 0; i < 2 && !to; i++) { if (World.free(G.scene, P.x + list[i][0], P.y + list[i][1])) { to = [P.x + list[i][0], P.y + list[i][1]]; if (i && up) { HE.s = -HE.s; } } }
    if (!to) { to = Math.hypot(HE.way[0][0] - P.x, HE.way[0][1] - P.y) > 9 ? HE.way[0] : [P.x + 12 * HE.s, P.y - 1]; }   // a narrow place: in her steps
    if (!HE.x) { HE.x = to[0]; HE.y = to[1]; }
    var dt = Math.min(0.05, (now - HE.t) / 1000), dx = to[0] - HE.x, dy = to[1] - HE.y, d = Math.hypot(dx, dy), go = Math.min(d, (d > 26 ? 110 : 78) * dt); HE.t = now;
    HE.moving = P.moving ? d > 0.4 : d > 1.5;
    if (HE.moving && d) { HE.x += dx / d * go; HE.y += dy / d * go; HE.step += go / 6; HE.dir = P.moving && d < 9 ? P.dir : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); } else { HE.dir = P.dir; }
    return { who: 'him', x: HE.x, y: HE.y, dir: HE.dir, moving: HE.moving, step: HE.step, seed: 2 };
  };

  /* ---------- the mission ---------- */
  PU.quest = function (S) {
    if (!PU.on() || S.phase !== 'nap' || S.carry) { return null; }
    if (PU.done(S)) { return { text: 'Go home. Time to sleep.', pic: '🌙', target: 'home', say: 'Go home. Time to sleep.' }; }
    var t = PU.verb(), w = PU.where(S.day);
    return { text: w ? t + ' at ' + w : t, pic: '❤️', target: 'bf', say: t + '.' };
  };
  // what the evening is called: she picks him up, or only meets him where they sleep apart (April)
  // (or as the night's own entry says it: verb: 'Call', August)
  PU.verb = function () { var S = window.ET && ET.S && ET.S(), e = S && PU.entry(S.day); return e && e.verb ? e.verb + ' ' + name() : PU.apart() ? 'Meet ' + name() : 'Pick ' + name() + ' up'; };
  // where he waits tonight, as the mission says it ("the pier", "your door"): the wait entry's `where`, else the
  // building's or spot's name (player review, 17 Dec: she had to open the map to find him)
  PU.where = function (day) {
    var e = PU.entry(day), p = e && place(day); if (!p) { return ''; }
    var w = p.wait && p.wait[e.at]; if (w && w.where) { return w.where; }
    var b = (p.B || []).concat(p.spots || []).filter(function (x) { return x.id === e.at; })[0];
    return b && b.name ? 'the ' + String(b.name).toLowerCase() : '';
  };

  /* ---------- small things he holds or sits by, code-drawn in map units (feet-sorted with everyone) ---------- */
  function R(c, x, y, w, hh, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, hh); }
  var INK = '#2b2b2b';
  var HOLD = {
    // March's rehearsals (levels/03-march.js): the spear and the broom stand on the outer side of his hand (side)
    coin: function (c, x, y) { y -= 13; R(c, x + 1, y - 2, 4, 8, INK); R(c, x - 1, y, 8, 4, INK); R(c, x, y - 1, 6, 6, INK); R(c, x + 1, y - 1, 4, 6, '#f2b632'); R(c, x, y, 6, 4, '#f2b632'); R(c, x + 1, y, 2, 2, '#fff0c0'); R(c, x + 3, y + 3, 2, 1, '#b87a1e'); },
    page: function (c, x, y) { y -= 13; R(c, x - 1, y - 7, 10, 13, INK); R(c, x, y - 6, 8, 11, '#fafafa'); [-4, -2, 0, 2].forEach(function (d, i) { R(c, x + 1, y + d, i % 2 ? 4 : 6, 1, '#888888'); }); },
    script: function (c, x, y) { y -= 13; R(c, x - 1, y - 7, 15, 13, INK); R(c, x, y - 6, 6, 11, '#fafafa'); R(c, x + 7, y - 6, 6, 11, '#fafafa'); R(c, x + 6, y - 6, 1, 11, '#c9ccd2'); [-4, -2, 0, 2].forEach(function (d, i) { R(c, x + 1, y + d, i % 2 ? 3 : 4, 1, '#888888'); R(c, x + 8, y + d, i % 2 ? 4 : 3, 1, '#888888'); }); R(c, x + 8, y - 2, 4, 1, '#ce2e32'); },
    spear: function (c, x, y, side) { x += side < 0 ? -9 : 7; y -= 34; R(c, x + 1, y - 58, 5, 115, INK); R(c, x + 2, y - 48, 3, 104, '#8a5a32'); R(c, x + 2, y - 48, 1, 104, '#c08a4e'); R(c, x - 1, y - 62, 9, 12, INK); R(c, x + 2, y - 66, 3, 5, INK); R(c, x + 3, y - 65, 1, 4, '#e8eaee'); R(c, x + 1, y - 61, 5, 8, '#c9ccd2'); R(c, x + 1, y - 61, 2, 8, '#fafafa'); R(c, x, y - 52, 7, 6, INK); R(c, x + 1, y - 51, 5, 7, '#ce2e32'); R(c, x + 2, y - 44, 3, 3, '#ce2e32'); },
    broom: function (c, x, y, side) { x += side < 0 ? -9 : 7; y -= 10; R(c, x + 1, y - 38, 5, 46, INK); R(c, x + 2, y - 37, 3, 45, '#8a5a32'); R(c, x + 2, y - 37, 1, 45, '#c08a4e'); R(c, x - 4, y - 58, 15, 21, INK); R(c, x - 3, y - 57, 13, 16, '#e0bd6a'); [-1, 3, 7].forEach(function (d) { R(c, x + d, y - 57, 1, 16, '#a8843e'); }); R(c, x - 2, y - 43, 11, 3, '#ce2e32'); },
    sandwich: function (c, x, y) { y -= 13; R(c, x - 1, y - 6, 14, 12, INK); R(c, x, y - 5, 12, 3, '#e8c888'); R(c, x, y - 5, 12, 1, '#f6e2b4'); R(c, x, y - 2, 12, 2, '#6fae4e'); R(c, x, y, 12, 1, '#e0563c'); R(c, x, y + 1, 12, 1, '#f2d24a'); R(c, x, y + 2, 12, 3, '#e8c888'); },
    // a paper lantern held up on a short stick, with its light (May, day 9: he looks for the parrot on every roof)
    lantern: function (c, x, y, side) {
      var d = side < 0 ? -1 : 1, lx = x + d * 10 + (d < 0 ? 0 : 2); y -= 26;
      [[26, '#ffd98a22'], [17, '#ffd98a33']].forEach(function (g) { for (var i = -g[0]; i < g[0]; i += 2) { var w = Math.round(Math.sqrt(g[0] * g[0] - i * i) / 2) * 2; R(c, lx - w, y - 4 + i, w * 2, 2, g[1]); } });
      for (var k = 0; k < 11; k++) { R(c, x + d * k, y + 10 - k * 3, 4, 4, INK); R(c, x + d * k + 1, y + 11 - k * 3, 2, 3, '#8a5a32'); }
      R(c, lx - 1, y - 20, 2, 5, INK); R(c, lx - 8, y - 14, 16, 20, INK); R(c, lx - 10, y - 11, 20, 14, INK);
      R(c, lx - 6, y - 12, 12, 16, '#ffe9a8'); R(c, lx - 8, y - 9, 16, 10, '#ffe9a8'); R(c, lx - 3, y - 9, 6, 10, '#fff8dc'); R(c, lx - 6, y - 12, 12, 2, '#ce2e32'); R(c, lx - 6, y + 2, 12, 2, '#ce2e32'); R(c, lx - 1, y + 6, 2, 5, '#ce2e32');
    },
    // September: a box of oranges, one orange, the kite he can't fly yet
    box: function (c, x, y) { y -= 8; R(c, x - 7, y - 8, 22, 18, INK); R(c, x - 6, y - 7, 20, 16, '#c08a4e'); R(c, x - 6, y - 7, 20, 3, '#d9a35b'); R(c, x - 6, y - 1, 20, 1, '#8a5a32'); R(c, x - 6, y + 5, 20, 1, '#8a5a32'); [-3, 3, 9].forEach(function (d) { R(c, x + d, y - 10, 5, 4, INK); R(c, x + d + 1, y - 9, 3, 3, '#f0932b'); }); },
    // October: the water bucket he carries for the horses, and the strip of bamboo he counts his shells on
    bucket: function (c, x, y) { y -= 4; for (var i = 0; i <= 14; i++) { var u = Math.round(Math.sqrt(49 - (i - 7) * (i - 7))); R(c, x - 4 + i, y - 4 - u, 2, 3, INK); } R(c, x - 6, y - 5, 19, 5, INK); R(c, x - 5, y - 1, 17, 16, INK); R(c, x - 5, y - 4, 17, 3, '#8fc3d0'); R(c, x - 3, y - 4, 6, 1, '#e8f6f8'); R(c, x - 4, y, 15, 14, '#b9814a'); R(c, x - 4, y, 3, 14, '#d9a868'); [0, 5, 9].forEach(function (d) { R(c, x + d, y, 1, 14, '#8a5a32'); }); R(c, x - 4, y + 3, 15, 2, '#5a3a24'); R(c, x - 4, y + 10, 15, 2, '#5a3a24'); },
    slip: function (c, x, y) { y -= 12; R(c, x, y - 13, 7, 26, INK); R(c, x + 1, y - 12, 5, 24, '#e6cf98'); R(c, x + 1, y - 12, 1, 24, '#f6e8c2'); [-9, -5, -1, 3, 7].forEach(function (d, i) { R(c, x + 3, y + d, i % 2 ? 1 : 2, 2, '#5a3a20'); }); },
    orange: function (c, x, y) { y -= 5; R(c, x, y - 4, 8, 10, INK); R(c, x - 1, y - 3, 10, 8, INK); R(c, x + 1, y - 3, 6, 8, '#f0932b'); R(c, x, y - 2, 8, 6, '#f0932b'); R(c, x + 1, y - 2, 2, 2, '#ffd08a'); R(c, x + 4, y - 6, 4, 3, INK); R(c, x + 5, y - 5, 2, 1, '#6fae4e'); },
    kite: function (c, x, y) { y -= 26; for (var i = -15; i <= 15; i++) { var w = 11 - Math.round(Math.abs(i) * 11 / 15); R(c, x + 3 - w - 1, y + i, w * 2 + 3, 1, INK); if (w > 0) { R(c, x + 4 - w, y + i, w * 2 - 1, 1, i < 0 ? '#e0473c' : '#ce2e32'); } } R(c, x + 3, y - 13, 1, 27, '#8a5a32'); R(c, x - 6, y, 19, 1, '#8a5a32'); [[0, 17], [4, 21], [1, 25]].forEach(function (t) { R(c, x + t[0], y + t[1], 5, 4, INK); R(c, x + t[0] + 1, y + t[1] + 1, 3, 2, '#ffd98a'); }); },
    tea: function (c, x, y) { [0, 5].forEach(function (d) { R(c, x + d - 1, y - 1, 5, 6, INK); R(c, x + d, y, 3, 4, '#fafafa'); R(c, x + d, y, 3, 1, '#c08a4e'); }); },
    letter: function (c, x, y) { R(c, x - 1, y - 1, 8, 6, INK); R(c, x, y, 6, 4, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#d8d0c0'); R(c, x + 4, y, 2, 1, '#ce2e32'); },
    takeaway: function (c, x, y) { R(c, x - 1, y - 2, 8, 8, INK); R(c, x, y - 1, 6, 6, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#ce2e32'); R(c, x + 2, y - 4, 2, 2, INK); },
    phone: function (c, x, y) { R(c, x, y - 12, 4, 7, INK); R(c, x + 1, y - 11, 2, 4, '#85aacc'); },
    paper: function (c, x, y) { R(c, x, y - 14, 4, 8, INK); R(c, x + 1, y - 13, 2, 6, '#ce2e32'); },
    bag: function (c, x, y) { R(c, x - 1, y - 1, 8, 8, INK); R(c, x, y, 6, 6, '#fafafa'); R(c, x + 2, y + 1, 2, 4, '#3aa66a'); R(c, x + 1, y + 2, 4, 2, '#3aa66a'); R(c, x + 1, y - 3, 4, 2, INK); },
    rice: function (c, x, y) { R(c, x - 2, y - 4, 10, 11, INK); R(c, x - 1, y - 3, 8, 9, '#e8d8b0'); R(c, x + 1, y, 4, 3, '#ce2e32'); R(c, x - 1, y - 3, 8, 1, '#c8b890'); },
    bowls: function (c, x, y) { [0, 7].forEach(function (d) { R(c, x + d - 1, y - 1, 7, 5, INK); R(c, x + d, y, 5, 3, '#fafafa'); R(c, x + d, y, 5, 1, '#c08a4e'); R(c, x + d + 1, y + 3, 3, 1, '#ce2e32'); }); },
    napkin: function (c, x, y) { R(c, x - 1, y - 1, 8, 7, INK); R(c, x, y, 6, 5, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#85aacc'); R(c, x + 1, y + 3, 3, 1, '#85aacc'); },
    cone: function (c, x, y) { R(c, x, y - 4, 6, 5, INK); R(c, x + 1, y - 3, 4, 3, '#f4a6c0'); R(c, x, y + 1, 6, 2, INK); R(c, x + 1, y + 1, 4, 1, '#d9a35b'); R(c, x + 1, y + 3, 4, 2, INK); R(c, x + 2, y + 3, 2, 1, '#d9a35b'); R(c, x + 2, y + 5, 2, 2, INK); },
    ricecooker: function (c, x, y) { var t = TEST ? 0 : Math.floor(performance.now() / 400) % 3; R(c, x - 2, y, 10, 8, INK); R(c, x - 1, y + 1, 8, 6, '#fafafa'); R(c, x - 1, y + 1, 8, 2, '#c9ccd2'); R(c, x + 2, y + 4, 2, 1, '#ce2e32'); R(c, x + 1 + t, y - 3 - t, 2, 2, '#9a9a9a'); R(c, x + 3 - t, y - 6 - t, 2, 2, '#bdbdbd'); },
    // an open black umbrella over his head (June, day 17: the one he bought at the Sun)
    umbrella: function (c, x, y) {
      R(c, x + 2, y - 74, 3, 80, INK); R(c, x + 3, y - 72, 1, 74, '#9c6b3f'); R(c, x - 3, y + 4, 8, 3, INK); R(c, x - 3, y + 1, 3, 4, INK); R(c, x - 2, y + 2, 1, 3, '#d9a35b');
      for (var i = 0; i < 20; i++) { var w = Math.round(Math.sqrt(1 - Math.pow((20 - i) / 21, 2)) * 40); R(c, x + 3 - w, y - 96 + i, w * 2, 1, i < 2 ? INK : '#2c2c3a'); if (i > 1) { R(c, x + 3 - w, y - 96 + i, 1, 1, INK); R(c, x + 2 + w, y - 96 + i, 1, 1, INK); R(c, x + 3 - Math.round(w * 0.72), y - 96 + i, Math.round(w * 0.3), 1, '#4a4c62'); } }
      [-26, -9, 9, 26].forEach(function (d) { for (var j = 3; j < 20; j++) { R(c, x + 3 + Math.round(d * j / 20), y - 96 + j, 1, 1, '#17171f'); } });
      [-32, -11, 11, 32].forEach(function (d) { R(c, x + 3 + d - 6, y - 76, 12, 2, '#17171f'); }); R(c, x + 2, y - 100, 3, 5, INK); [-37, 0, 37].forEach(function (d) { R(c, x + 3 + d, y - 76, 1, 4, INK); });
    },
    book: function (c, x, y) { R(c, x - 1, y - 1, 10, 7, INK); R(c, x, y, 4, 5, '#fafafa'); R(c, x + 5, y, 3, 5, '#fafafa'); R(c, x + 4, y, 1, 5, '#3a5fa8'); R(c, x + 1, y + 1, 2, 1, '#888888'); R(c, x + 1, y + 3, 2, 1, '#888888'); R(c, x + 6, y + 1, 1, 1, '#ce2e32'); }
  };
  // a low table beside him: the chess board (Banyan Square) or two bowls, one untouched (Uncle Bo's)
  function table2(c, x, y, top) {
    R(c, x - 9, y - 11, 18, 10, INK); R(c, x - 8, y - 10, 16, 3, '#c08a4e'); R(c, x - 7, y - 7, 2, 6, '#8a4a32'); R(c, x + 5, y - 7, 2, 6, '#8a4a32');
    if (top === 'chess') { for (var i = 0; i < 4; i++) { for (var j = 0; j < 2; j++) { if ((i + j) % 2) { R(c, x - 6 + i * 3, y - 14 + j * 2, 3, 2, INK); } else { R(c, x - 6 + i * 3, y - 14 + j * 2, 3, 2, '#fbf0d6'); } } } R(c, x - 7, y - 15, 14, 1, INK); R(c, x - 2, y - 17, 1, 3, '#ce2e32'); R(c, x + 3, y - 17, 1, 3, INK); }
    else { HOLD.bowls(c, x - 7, y - 15); R(c, x + 1, y - 18, 1, 3, '#d8d0c0'); R(c, x + 3, y - 19, 1, 4, '#d8d0c0'); }
  }
  PU.under = function (c, G) {
    var b = G && G.bf; if (!b || b.scene !== G.scene || !window.View) { return; }
    var e = PU.entry(b.day) || {}, x = b.x, y = b.y;
    if (e.prop) { View.queue(y + 3, function (cc) { table2(cc, x + (b.keeper && b.keeper.x < x ? -14 : 14), y + 3, e.prop); }); }
    // what he holds is in the hand on the side he faces, at half size (realism review #18: a big box on his back, and
    // on day 8 a red one over the back of his head). He faces her (main.js draws him 'left' when she is to his left).
    if (e.hold && HOLD[e.hold]) {
      var P = window.ET && ET.P, side = P && P.x < x ? -1 : 1;
      View.queue(y + 1, function (cc) { cc.save(); cc.translate(Math.round(x + side * 6) - (side < 0 ? 3 : 0), y - 11); cc.scale(0.5, 0.5); HOLD[e.hold](cc, 0, 0, side); cc.restore(); });
    }
    if (e.sleep) { var t = Math.floor(performance.now() / 500) % 3; View.queue(y + 2, function (cc) { cc.fillStyle = '#fafafa'; cc.font = '8px "Press Start 2P",monospace'; cc.textAlign = 'left'; cc.textBaseline = 'alphabetic'; cc.fillText('z', x + 7, y - 44 - t * 3); if (t) { cc.fillText('z', x + 12, y - 52 - t * 2); } }); }
  };

  /* ---------- the snippet screen ---------- */
  // The caption: in the objective strip's place at the top centre, English with the Chinese under it.
  function capt(sc, en, z) {
    var c = sc.puCap; c.textContent = '';
    h('span', 'pu-en', plain(en), c);
    if (z) { var s = h('span', 'pu-zh', z, c); s.lang = 'zh-Hans'; s.style.fontSize = PU.zhPx() + 'px'; }
  }
  // Keep the caption clear of the place bar, her reply list and the hear-again buttons on every screen size: it may grow
  // to the left over free room, and steps its text down (never under 12 px) when it still reaches the buttons.
  function fitCap(sc) {
    var c = sc.puCap, box = document.getElementById('box');
    if (!c || !c.isConnected || c.style.display === 'none') { return; }
    var b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1;
    var r = function (sel) { var e = box.querySelector(sel); return e && e.offsetHeight ? e.getBoundingClientRect() : null; };
    var top = r('.ls-top'), list = r('.ls-opts'), snd = r('.ls-snd') || r('.ls-stand'), right = b.right - 8 * k;
    var left = Math.max(top ? top.right : b.left, list ? list.right : b.left) + 10 * k, low = snd ? snd.top - 6 * k : b.bottom;
    c.style.visibility = month() > 2 && list && (right - left) / k < 170 ? 'hidden' : '';   // a long answer list on a small phone: she has read the caption, so it steps aside
    c.style.maxWidth = Math.max(160, Math.min((right - left) / k, box.offsetWidth * 0.6)) + 'px';
    var en = c.querySelector('.pu-en'), z = c.querySelector('.pu-zh');
    en.style.fontSize = ''; if (z) { z.style.fontSize = PU.zhPx() + 'px'; }
    var fs = parseFloat(getComputedStyle(en).fontSize) || 14, n = 0;
    while (c.getBoundingClientRect().bottom > low && n++ < 12) {
      if (fs > 12.5) { fs -= 1; en.style.fontSize = fs + 'px'; continue; }
      var zp = z && parseFloat(z.style.fontSize), dpr = window.devicePixelRatio || 1, nx = zp && Math.ceil(zp * dpr / 12 - 1) * 12 / dpr;
      if (z && nx >= 11.9) { z.style.fontSize = nx + 'px'; continue; }
      break;
    }
    if (month() > 2 && sc.lineEl && sc.lineEl.textContent && c.getBoundingClientRect().bottom > low + 2) { c.style.visibility = 'hidden'; }   // still on the sound buttons at its smallest (March's day 19, his long last line): she has read it
    var cr = c.getBoundingClientRect(); if (month() > 2 && list && cr.left < list.right && cr.top < list.bottom && cr.bottom > list.top) { c.style.visibility = 'hidden'; }   // never half under her answers (November's day 14)
  }
  // A long line makes the panel taller: everybody in the scene goes up with it, as the hear-again buttons do, and stays behind
  // it (April's day 1, 23 Dec: half of Sergeant Guo lay on top of the words).
  function lift(sc) {
    var box = document.getElementById('box'), p = sc.panel; if (!p || p.parentNode !== box || !p.offsetHeight) { return; }
    box.querySelectorAll(':scope > .ls-stand').forEach(function (x) { x.style.bottom = 'calc(' + p.offsetHeight + 'px - var(--u) * 2)'; });
  }
  // Her answers can be long enough to reach whoever stands beside him, or her own picture: that one steps out while she picks (pickup.css)
  function room(sc) {
    var box = document.getElementById('box'), list = box && box.querySelector('.ls-opts.ls-list'), L = list && list.getBoundingClientRect(); if (!L) { return; }
    [['.pu-with', 'pu-crowd-with', 'pu-with-talks'], ['.pu-me', 'pu-crowd-me', 'pu-her-talks']].forEach(function (u) {
      var w = box.querySelector(u[0] + ' .sp-who'), r = w && w.getBoundingClientRect(); if (!r || !r.width) { return; }
      box.classList.toggle(u[1], !box.classList.contains(u[2]) && r.left < L.right && r.right > L.left && r.top < L.bottom && r.bottom > L.top);
    });
  }
  function fitLater(sc) { var f = function () { lift(sc); room(sc); fitCap(sc); }; requestAnimationFrame(f); setTimeout(f, 400); setTimeout(f, 900); }
  // the Chinese under the line in the dialogue panel
  function lineZh(sc, en) {
    var z = zh(en), px = PU.zhPx(false, sc.lineEl), el = sc.puZh; el.textContent = z; el.style.display = z ? '' : 'none'; el.style.fontSize = px + 'px';
    // text check, 17 Dec: a long line (night 25, "...所以......买了Bo叔叔的面。两碗。") wrapped onto two lines, split "所/以" and
    // pushed the panel up over her reply list; a line that wraps takes the next whole pixel size down instead
    if (z && el.offsetHeight > px * 1.25 * 1.5) { var sm = PU.zhPx(true); if (sm < px) { el.style.fontSize = sm + 'px'; } }
  }
  PU.play = function (day) {
    var F = window.Formats, r = PU.row(day), e = PU.entry(day) || {};
    if (e.call && window.CallDaniel) { return CallDaniel.play(day); }   // August: she calls him (ui/parts/calldaniel.js)
    if (!F || !r || !window.UI) { return window.UI ? UI.say(name(), "Let's go home!", 'bf', '❤️') : Promise.resolve(); }
    // on a night he is still in costume (wear) the talk box shows him in it too, helmet and all
    var me = window.Speaker && Speaker.CAST && Speaker.CAST.bf, suit = me && e.wear && Speaker.CAST[e.wear], old = me && me.face;
    if (suit && suit.face) { me.face = suit.face; }
    var by = e.by && window.Speaker && Speaker.CAST && Speaker.CAST[e.by] ? e.by : 'bf';   // who talks with her tonight
    var sc = F.screen({ who: by, voice: by, title: 'Tonight', icon: by === 'bf' ? 'heart' : 'moon' });
    if (by !== 'bf') { sc.puMain = by; }
    if (suit && suit.face) { if (old) { me.face = old; } else { delete me.face; } }
    var box = document.getElementById('box');
    box.classList.add('pickup');
    sc.puCap = h('div', 'pu-cap et-panel', null, box);
    sc.puZh = h('div', 'pu-line-zh', null, sc.lineEl.parentNode); sc.puZh.lang = 'zh-Hans'; sc.puZh.style.display = 'none';
    if (e.with && CAST[e.with] && window.Speaker) {   // the keeper in the scene stands beside him and says nothing
      var w = h('div', 'ls-stand pu-with', null, box); if (sc.panel && sc.panel.parentNode === box) { box.insertBefore(w, sc.panel); } w.appendChild(Speaker.figure(CAST[e.with]).el);
    }
    var before = more('before', day), after = more('after', day), apart = PU.apart(), boat = PU.boat(day);
    if (apart) { box.classList.add('pu-apart'); }
    // the night that ends on the boat plays on the water: first the empty bridge, then the boat with the two of them
    var X = window.STORY_SCENES || {}, sea = null, onSea = function (s) { if (sea) { sea.stop(); } sea = boat && X[month() + '-end'] ? picture(box, X[month() + '-end'], s) : null; };
    onSea(before.length ? 'Nobody' : 'I am');
    capt(sc, r.goal, zh(r.goal));
    sc.show('');
    fitLater(sc);
    var onResize = function () { if (!sc.puCap.isConnected) { window.removeEventListener('resize', onResize); return; } fitLater(sc); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver && sc.panel) { var ro = new ResizeObserver(function () { if (!sc.puCap.isConnected) { ro.disconnect(); return; } lift(sc); fitCap(sc); }); ro.observe(sc.panel); }   // as the words make it grow
    var opts = F.shuffle([{ key: plain(r.answer), text: r.answer, ok: true }].concat((r.options || []).slice(0, 2).map(function (s) { return { key: plain(s), text: s, ok: false }; })));
    return wait(1400).then(function () { return before.length ? talk(sc, before) : null; }).then(function () {
      if (before.length) { turn(sc, by); if (boat) { box.querySelectorAll('.pu-with').forEach(function (x) { x.remove(); }); sc.puFigs = {}; onSea('I am'); } }
      lineZh(sc, r.line);
      return sc.say(r.line);
    }).then(function () {
      var ch = F.choose(sc, opts, { kind: 'reply', hint: false, recall: false, accept: r.accept, ctx: {}, onWrong: function () { sc.react('oops'); return sc.say('Sorry?', { keep: true }); } });
      fitLater(sc);   // her reply list is on screen now: keep the caption clear of it
      return ch;
    }).then(function () {
      return sc.her(r.answer);
    }).then(function () {
      sc.react(e.alone && by === 'bf' ? 'oops' : 'happy', e.alone ? null : 'heart');
      if (!r.then) { return null; }
      lineZh(sc, r.then);
      if (month() > 2) { fitLater(sc); }   // a long closing line: keep the caption clear of it on a small phone
      return sc.say(r.then);
    }).then(function () {
      if (!after.length) { return null; }
      if (sc.optsBox && sc.optsBox.remove) { sc.optsBox.remove(); }
      box.querySelectorAll('.ls-opts').forEach(function (x) { x.remove(); }); box.classList.remove('ls-has-list');
      fitLater(sc);
      return (r.then ? go(sc, 'Next', 'next') : Promise.resolve()).then(function () { return talk(sc, after, true); });
    }).then(function () {
      if (apart && !e.sad) { return goodbye(sc, box, day, e, boat); }
      if (e.alone && !e.sad && (D().LEVEL || {}).nights && PU.aloneRow(day)) { return goodbye(sc, box, day, e, boat); }   // May: what she sees last, on every night she goes up alone
      if (!e.sad) { return sc.cont(e.alone ? 'OK' : PU.away(day) ? 'To the boat!' : "Let's go home!", 'next'); }
      if (window.Snippets && Snippets.nightDue(day)) { return sc.cont('OK', 'next'); }   // tonight's painting follows (snippets.js), so no street lamp card
      return sad(sc, box, day, e);
    }).then(function () { if (sea) { sea.stop(); } if (window.Speaker) { Speaker.dim(false); } return { alone: !!e.alone || (apart && !boat), sad: !!e.sad, boat: boat || PU.away(day) }; });
  };

  /* ---------- the extra lines ---------- */
  // one tap to go on; the button before it goes first, key cap and all, and nothing of it is left while she picks her answer
  function clear(sc) { sc.foot.querySelectorAll('.ls-go').forEach(function (x) { x.remove(); }); sc.onGo = null; }
  function go(sc, label, kind) { clear(sc); return sc.cont(label, kind).then(function () { clear(sc); }); }
  // Who speaks: he stands at the right as always, she comes in at the left, anybody else stands beside him. The name tab sits
  // under the one who speaks and the others are a little dim. A narrator line has nobody lit and no name.
  function turn(sc, id) {
    var box = document.getElementById('box'), spot = id === 'her' ? 'pu-me' : id === (sc.puMain || 'bf') || (id === 'bf' && sc.puMain === 'nobody') ? '' : 'pu-with', f = null;
    if (id === 'nar') { f = null; }
    else if (!spot) { f = sc.fig; }
    else if (window.Speaker && Speaker.CAST[id]) {
      f = sc.puFigs && sc.puFigs[id];
      if (!f) {
        if (spot === 'pu-with') { box.querySelectorAll('.pu-with').forEach(function (x) { x.remove(); }); }   // one person beside him at a time
        f = Speaker.figure(id); var w = h('div', 'ls-stand ' + spot, null, box); if (sc.panel && sc.panel.parentNode === box) { box.insertBefore(w, sc.panel); } w.appendChild(f.el);
        sc.puFigs = sc.puFigs || {}; if (spot === 'pu-with') { Object.keys(sc.puFigs).forEach(function (k) { if (k !== 'her') { delete sc.puFigs[k]; } }); } sc.puFigs[id] = f;
      }
    }
    box.classList.toggle('pu-her-talks', id === 'her'); box.classList.toggle('pu-with-talks', spot === 'pu-with'); box.classList.toggle('pu-nar-talks', id === 'nar');
    box.querySelectorAll('.ls-stand').forEach(function (x) { x.classList.toggle('pu-dim', !f || !x.contains(f.el)); });
    if (!sc.tab && sc.panel) { sc.tab = h('span', 'sp-tab', null, sc.panel); }
    var nm = id === 'nar' ? '' : id === 'her' ? herName() : id === 'bf' ? name() : (window.Speaker && Speaker.CAST[id] && Speaker.name(id)) || '';
    if (sc.tab) { sc.tab.textContent = nm; sc.tab.style.visibility = nm ? '' : 'hidden'; }
    if (sc.panel && nm && window.Speaker && Speaker.colour) { sc.panel.style.setProperty('--sp-c', Speaker.colour(id)); }
    return f;
  }
  function herName() { var n = (window.Speaker && Speaker.name('her')) || ''; return n && n !== 'Name' ? n : 'Chloe'; }
  // An extra line can take the two of them on to another place of the wait map: DATA.LEVEL.walks = { row id: place id } (May, day 12:
  // the quarrel starts in the incense shop and goes on on the bridge). The caption belongs to the first place, so it goes.
  function walkOn(sc, id) {
    var to = ((D().LEVEL || {}).walks || {})[id], E = window.ET, b = to && E && E.G && E.G.bf, w = b && waitPoint(to, b.day); if (!w) { return; }
    var at = free(w.tx * 16 + 8, w.ty * 16 + 12), me = free(w.tx * 16 - 12, w.ty * 16 + 12);
    b.x = at.x; b.y = at.y; b.keeper = null; E.P.x = me.x; E.P.y = me.y; E.P.dir = 'right';
    document.querySelectorAll('#box .pu-with').forEach(function (x) { x.remove(); }); sc.puCap.style.display = 'none';
  }
  // rows one after the other, each with one tap to go on; last: the last one goes straight on (the goodbye has its own button)
  function talk(sc, rows, last) {
    return rows.reduce(function (p, r, i) {
      return p.then(function () {
        walkOn(sc, r.id);
        var f = turn(sc, r.who); lineZh(sc, r.line);
        var said = sc.say(r.line, { voice: r.who, fig: f });
        fitLater(sc);
        return last && i === rows.length - 1 ? said : wait(350).then(function () { return go(sc, 'Next', 'next'); });
      });
    }, Promise.resolve()).then(function () { var box = document.getElementById('box'); box.querySelectorAll('.pu-dim').forEach(function (x) { x.classList.remove('pu-dim'); }); });
  }
  // They sleep apart: he says good night and she goes home by herself. On a night he is taken away (alone) the caption turns
  // to what she sees last; on the boat they just go on together.
  function goodbye(sc, box, day, e, boat) {
    if (boat) { return go(sc, 'Go on', 'next'); }
    var a = e.alone && PU.aloneRow(day), own = a && a.id !== 'pickup-alone' ? plain(a.goal) : '';
    if (own) {
      return go(sc, 'Next', 'next').then(function () {
        turn(sc, 'nar'); sc.puCap.style.display = 'none';
        lineZh(sc, own); var said = sc.say(own, { voice: 'nar', fig: null }); fitLater(sc); return wait(TEST ? 0 : 500).then(function () { return go(sc, 'Go home', 'next'); }).then(function () { return said && null; });
      });
    }
    return go(sc, 'Good night', 'next').then(function () {
      turn(sc, 'bf'); lineZh(sc, 'Good night!'); sc.react('happy', 'heart');
      var said = sc.say('Good night!'); return wait(300).then(function () { return go(sc, 'Go home', 'next'); }).then(function () { return said && null; });
    });
  }
  // The sad picture on the cold nights: he goes, she stands alone under the street lamp, head down.
  // After it the evening goes straight to her bedroom (main.js pickUp): the card already says how she got home.
  function sad(sc, box, day, e) {
    var a = PU.aloneRow(day);
    box.classList.add('pu-sad');
    if (sc.fig && sc.fig.el) { sc.fig.el.classList.add('pu-gone'); }
    box.querySelectorAll('.pu-with, .pu-me').forEach(function (x) { x.classList.add('pu-gone'); });   // (pu-me: she spoke in an extra line; one of her is enough)
    var lamp = h('div', 'pu-lamp', null, box); h('i', 'pu-post', null, lamp); h('i', 'pu-head', null, lamp); h('i', 'pu-light', null, lamp);
    // her, head down: the figure's worried face held (frame 5), in the lamp's light
    if (window.Speaker && Speaker.figure) { var her = Speaker.figure('her'); her.el.classList.add('pu-her'); her.mood = 5; if (her.frame) { her.frame(5); } lamp.appendChild(her.el); }
    if (sc.tab) { sc.tab.style.visibility = 'hidden'; }
    box.querySelectorAll('.ls-opts').forEach(function (x) { x.remove(); });
    box.classList.remove('ls-has-list');
    var en = a ? plain(a.goal) : 'She goes home alone tonight.';
    sc.puCap.style.display = 'none';   // the caption moves into the panel, under the picture
    sc.show(en); lineZh(sc, en);
    // April's words can take four lines: she and the lantern stand on the panel's own top edge, not at a fixed height behind it
    if (PU.apart() && sc.panel) { var up = function () { if (lamp.isConnected) { lamp.style.bottom = (box.clientHeight - sc.panel.offsetTop) + 'px'; } }; up(); requestAnimationFrame(up); setTimeout(up, 700); }
    return wait(600).then(function () { return sc.say(en, { voice: 'nar', fig: null }); }).then(function () { return sc.cont(e && e.at === 'home' ? 'Go in' : 'Go home', 'next'); });
  }

  /* ---------- in bed on a night alone: the night's caption, one pillow empty ---------- */
  PU.bed = function (day) {
    var F = window.Formats, r = PU.night(day);
    if (!F || !r) { return null; }
    var sc = F.screen({ title: 'Tonight', icon: 'moon' });
    var box = document.getElementById('box'); box.classList.add('pickup', 'pu-night');
    // the dark room with one pillow empty is the picture; the caption is the panel's line, with its Chinese under it
    sc.puZh = h('div', 'pu-line-zh', null, sc.lineEl.parentNode); sc.puZh.lang = 'zh-Hans';
    if (PU.apart()) { return bedApart(sc, box, day, r); }
    var X = window.STORY_SCENES || {}, sea = PU.away(day) && X[month() + '-boat'] ? picture(box, X[month() + '-boat']) : null;
    if (sea) { box.classList.add('pu-sea'); }
    sc.show(plain(r.goal)); lineZh(sc, r.goal);
    return wait(500).then(function () { return sc.say(plain(r.goal), { voice: 'nar', fig: null }); })
      .then(function () { return sc.cont('Good night', 'next'); })
      .then(function () { if (sea) { sea.stop(); } if (window.Speaker) { Speaker.dim(false); } });
  };
  // A night in the maids' room (April): the 'bed' rows first, if the day has any, over their own picture; then the caption;
  // then the line she says to herself. The one night on the boat has the boat's picture behind it.
  function bedApart(sc, box, day, r) {
    var bed = more('bed', day), X = window.STORY_SCENES || {}, m = month(), pic = null;
    sc.puMain = 'nobody';   // he is not here: whoever comes to her stands at the right
    function back(key) { if (pic) { pic.stop(); pic = null; } if (X[key]) { pic = picture(box, X[key]); } }
    function own() { box.querySelectorAll('.ls-stand').forEach(function (x) { x.remove(); }); sc.puFigs = {}; }
    if (PU.boat(day)) { back(m + '-boat'); }
    return wait(300).then(function () {
      if (!bed.length) { return null; }
      back(m + '-garden'); box.classList.add('pu-visit');
      return talk(sc, bed).then(function () { box.classList.remove('pu-visit'); back(PU.boat(day) ? m + '-boat' : ''); own(); });
    }).then(function () {
      turn(sc, 'nar'); lineZh(sc, r.goal); sc.say(plain(r.goal), { voice: 'nar', fig: null });
      return wait(500).then(function () { return go(sc, r.line ? 'Next' : 'Good night', 'next'); });
    }).then(function () {
      if (!r.line) { return null; }
      var f = turn(sc, 'her'); lineZh(sc, r.line); sc.say(r.line, { voice: 'her', fig: f });
      return wait(500).then(function () { return go(sc, 'Good night', 'next'); });
    }).then(function () { if (pic) { pic.stop(); } if (window.Speaker) { Speaker.dim(false); } });
  }
  // a code-drawn picture behind the night's words (window.STORY_SCENES), whole pixels, stopped when the screen goes
  function picture(box, draw, s) {
    var cv = document.createElement('canvas'), k = draw.big ? 2 : 1, t0 = Date.now(), raf = 0; cv.className = 'pu-pic'; cv.width = 320 * k; cv.height = 180 * k; cv.setAttribute('aria-hidden', 'true');
    box.insertBefore(cv, box.firstChild); var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    (function frame() { if (!cv.isConnected) { return; } try { draw(c, Date.now() - t0, 0, s || ''); } catch (e) { cv.remove(); return; } if (!TEST) { raf = requestAnimationFrame(frame); } })();
    return { stop: function () { cancelAnimationFrame(raf); cv.remove(); } };
  }
})();

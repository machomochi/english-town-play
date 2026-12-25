/* EnglishTown: who is who in October (Ying, capital of Chu, 599 BC: plans/10-october/build.md, "People").
   One id for everything: the street sheet assets/characters/char-chu-<id>-walk.png and -talk.png (made by tools/costume.py chu,
   the table is in tools/costume_chu.py), the painted figure-ying-<id>.png (400 px tall) and face-ying-<id>.png
   (tools/draft/ying/figures.py). `voice` is the key of the recorded lines, `like` the townsperson to draw if a sheet is missing.
   Plain script, loaded only with October's files (levels/later.js), before ying.js. Registers:
     YING_CAST.people[id] = {name, voice, like, art, face, figure}     art = the sheet's name, face and figure without "face-"/"figure-"
     YING_CAST.court, .crowd (folk1 to folk8, Find That Man), .street (sheets who walk about), .outfits (Chloe's and Daniel's sheets)
     YING.sheet(id)      the sheet of anybody here: 'king' gives 'chu-king'
     YING.costume(day)   {her, him}: what they wear that day ('' = their own clothes). YING.costume is also the live version for the
                         level file: DATA.LEVEL.costume = YING.costume (its .her and .him follow the day and her closet, slot 'chu')
     YING.heads(day)     {voice: painted face} for DATA.LEVEL.heads; YING.heads.live is the live version
     YING.live()         true while October is the month being played */
(function () {
  'use strict';
  var YING = window.YING = window.YING || {};
  function p(name, voice, like, plain) { return { name: name, voice: voice, like: like, plain: plain }; }
  var P = {
    king:    p('King Zhuang', 'zhuang', 'barista'),
    fan:     p('Lady Fan', 'ladyfan', 'grandma'),
    sunshu:  p('Sunshu Ao', 'sunshu', 'office-man'),
    bian:    p('Old Bian', 'bian', 'passer-lee'),
    meng:    p('Jester Meng', 'meng', 'clerk'),
    jin:     p('Lady Jin', 'ladyjin', 'boutique-owner'),
    tong:    p('Master Tong', 'tong', 'office-man'),
    qi:      p('Mrs Qi', 'qi', 'boutique-owner'),
    shen:    p('Old Shen', 'shen', 'jo'),
    cook:    p('The cook', 'cook', 'waiter'),
    wu:      p('Captain Wu', 'wucap', 'driver'),
    boatman: p('The boatman', 'boatman', 'jo'),
    boy:     p("The bell maker's boy", 'yingboy', 'passer-bo'),
    conductor: p('The Conductor', 'conductor', 'driver'),
    courta:  p('A court lady', 'courtlady', 'passer-lily'),
    courtb:  p('A court lady', 'courtlady', 'may'),
    courtc:  p('A court lady', 'courtlady', 'nurse'),
    courtd:  p('A court lady', 'courtlady', 'student'),
    servant: p('A servant', 'yingman', 'office-man'),
    guard:   p('A guard', 'yingman', 'office-man'),
    // eight people told apart by words: tall and thin; short, curly hair; strong; friendly; old; shy; a beard and melons; a tall bun
    folk1:   p('A tall man', 'yingman', 'office-man'),
    folk2:   p('A short man', 'yingman', 'waiter'),
    folk3:   p('A strong man', 'yingman', 'driver'),
    folk4:   p('A friendly woman', 'yingwoman', 'may'),
    folk5:   p('An old man', 'yingman', 'passer-lee'),
    folk6:   p('A shy girl', 'yingwoman', 'student'),
    folk7:   p('The melon man', 'yingman', 'waiter'),
    folk8:   p('A woman', 'yingwoman', 'may'),
    hemp1:   p('A mourner', 'yingwoman', 'may', 1),
    hemp2:   p('A mourner', 'yingman', 'waiter', 1)
  };
  var W = window.YING_CAST = {
    people: P,
    court: ['courta', 'courtb', 'courtc', 'courtd'],
    crowd: ['folk1', 'folk2', 'folk3', 'folk4', 'folk5', 'folk6', 'folk7', 'folk8'],
    outfits: ['her', 'her-red', 'her-black', 'her-gold', 'her-blue', 'her-jadepin', 'her-goldpin', 'her-hemp', 'her-white', 'him']
  };
  Object.keys(P).forEach(function (id) { var q = P[id]; q.art = 'chu-' + id; if (!q.plain) { q.face = q.figure = 'ying-' + id; } });
  W.street = W.crowd.concat(['servant', 'guard']).map(function (id) { return 'chu-' + id; });

  if (window.Actors && Actors.world) {
    Actors.world(10, Object.keys(P).concat(W.outfits).map(function (id) { return 'chu-' + id; }));
    // up: a small person's close-up on the talk screen starts this many rows lower
    [['chu-boy', 13], ['chu-folk6', 5], ['chu-folk2', 4], ['chu-fan', 3]].forEach(function (u) { if (Actors.WHO[u[0]]) { Actors.WHO[u[0]].up = u[1]; } });
  }
  YING.sheet = function (id) { return P[id] ? P[id].art : W.outfits.indexOf(id) >= 0 ? 'chu-' + id : (P[id] && P[id].like) || 'clerk'; };
  YING.live = YING.live || function () { return !!(window.Levels && Levels.live && Levels.live() === 10); };

  /* ---------- what they wear: plans/10-october/look.md, section 6 ---------- */
  function save() { return window.ET && ET.S && ET.S() || null; }
  function today() { var S = save(); return S ? +S.day || 1 : 0; }
  function wear(d) {
    var S = save(), L = window.Looks, own = !d || d < 2 || d > 28;
    var her = own ? '' : d === 27 ? 'chu-her-white' : d > 20 ? 'chu-her-hemp' : L && L.WORLDS && L.WORLDS.indexOf('chu') >= 0 ? L.costume(S, 'chu') : 'chu-her';
    return { her: her, him: !d || d < 2 ? '' : 'chu-him' };
  }
  YING.costume = function (d) { return wear(d == null ? today() : +d); };
  ['her', 'him'].forEach(function (k) { Object.defineProperty(YING.costume, k, { enumerable: true, get: function () { return wear(today())[k]; } }); });
  // the walk home with him on her back: one sheet of the two of them for each thing she can wear (tools/draft/ying/carry.py)
  Object.defineProperty(YING.costume, 'her-carry', { enumerable: true, get: function () { var w = wear(today()); return w.him && 'chu-her-carry' + (w.her ? w.her.slice(7) : '-own'); } });
  if (window.Actors) { ['', '-blue', '-gold', '-red', '-black', '-goldpin', '-jadepin', '-hemp', '-white', '-own'].forEach(function (k) { Actors.WHO['chu-her-carry' + k] = { walk: 1, fh: 72, world: 10 }; }); }

  /* ---------- the painted faces ---------- */
  var FIRST = {}; Object.keys(P).forEach(function (id) { var v = P[id].voice; if (!FIRST[v] && P[id].face) { FIRST[v] = id; } });
  function heads(d) {
    var o = {}, w = wear(d); Object.keys(FIRST).forEach(function (v) { o[v] = P[FIRST[v]].face; });
    // Chloe in whatever she wears that day, the robes and pins from the silk market too (tools/draft/ying/figures.py, HERS)
    if (w.her) { o.her = o.nar = 'ying-' + w.her.slice(4); }
    if (w.him) { o.bf = 'ying-him'; }
    return o;
  }
  YING.heads = function (d) { return heads(d == null ? today() : +d); };
  YING.heads.live = {};
  Object.keys(FIRST).concat(['her', 'nar', 'bf']).forEach(function (v) { Object.defineProperty(YING.heads.live, v, { enumerable: true, get: function () { return heads(today())[v]; } }); });

  // the talk screen: each voice shows its Ying person while October is live, and whoever had it before in any other month
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) {
    Object.keys(FIRST).forEach(function (v) {
      var q = P[FIRST[v]], old = CAST[v], mine = { name: q.name, art: q.art, face: q.face };
      Object.defineProperty(CAST, v, { configurable: true, enumerable: true, get: function () { return YING.live() || !old ? mine : old; }, set: function (n) { old = n; } });
    });
  }
})();

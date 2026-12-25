/* EnglishTown: who is who in December (snowy Old Street: plans/12-december/look.md, 6; build-notes.md, 2).
   The street picture of everybody new is assets/characters/char-<sheet>-walk.png and -talk.png, made free by
   tools/draft/dec/people/cast.py from the game's own people. Plain script, loaded only with December's files (levels/later.js),
   before places/old-street-snow.js (which takes the winter sheets by itself once they are in Actors.WHO).
     DEC_PEOPLE.cast[id]   {name, sheet, out}   id: the voice and the `who` in line files; out: the sheet with a coat, outdoors
     DEC_PEOPLE.sheet(id, outdoors)   the sheet of anybody of this month: 'mother' gives 'mum', outdoors 'mum-winter'
     DEC_PEOPLE.costume    for DATA.LEVEL.costume: outdoors her blue coat and red scarf, his long dark coat with the pocket
                           (buttoned on days 29 and 30); indoors their own clothes. The same for everybody whose January
                           sheet the street draws (Uncle Wong, Lily, the walkers): their coat or scarf outdoors, nothing indoors
     DEC_PEOPLE.heads      for DATA.LEVEL.heads, with looks: ['her', 'nar', 'bf']: the same two on the talk screen
     DEC_PEOPLE.face(id, outdoors)    'mother' gives 'assets/characters/face-mum.png', for a mini-game's card or close-up
     DEC_PEOPLE.join()     runs by itself when a month is made live (Levels.use): puts the coats and the faces into the live month
     DEC_PEOPLE.live()     true while December is the month being played */
(function () {
  'use strict';
  var A = window.Actors, D = window.DEC_PEOPLE = {};
  // id: [name tag, sheet indoors, sheet outdoors]
  var WHO = {
    mei: ['Mei', 'mei', 'mei'], eric: ['Eric', 'eric', 'eric-winter'], sophie: ['Sophie', 'sophie', 'sophie-winter'],
    mother: ['Mum', 'mum', 'mum-winter'], laoyi: ['Lao Yi', 'lao-yi', 'lao-yi-winter'], laoer: ['Lao Er', 'lao-er', 'lao-er-winter'],
    laosan: ['Lao San', 'lao-san', 'lao-san-winter'], laosi: ['Lao Si', 'lao-si', 'lao-si-winter'], laowu: ['Lao Wu', 'lao-wu', 'lao-wu-winter']
  };
  // January's people in the street, with a scarf or a coat: only the sheets; their names, voices and faces stay as they are
  var STREET = ['lau', 'fong', 'jo', 'ho', 'wu', 'wong', 'lily', 'chen', 'ben', 'coco', 'amy', 'may', 'mrslee', 'unclebo', 'yip', 'kwok'].map(function (n) { return n + '-winter'; }).concat(['lao-wu-friend']);
  // January's own sheet -> what that person wears outdoors this month, wherever the game draws the old sheet in the street
  var COATS = { driver: 'wong-winter', 'passer-lily': 'lily-winter', 'look-2': 'chen-winter', 'look-10': 'ho-winter', wu: 'wu-winter', jo: 'jo-winter', 'passer-lee': 'lau-winter',
    barista: 'ben-winter', nurse: 'amy-winter', may: 'may-winter', 'look-1': 'look-1-winter', 'look-3': 'look-3-winter', 'look-4': 'look-4-winter', 'look-5': 'look-5-winter', 'look-7': 'look-7-winter', 'look-9': 'look-9-winter', 'look-11': 'look-11-winter',
    'lao-wu': 'lao-wu-winter', 'lao-si': 'lao-si-winter', 'lao-san': 'lao-san-winter', 'lao-er': 'lao-er-winter', 'lao-yi': 'lao-yi-winter', mum: 'mum-winter', eric: 'eric-winter', sophie: 'sophie-winter' };
  D.cast = {};
  Object.keys(WHO).forEach(function (id) { D.cast[id] = { name: WHO[id][0], sheet: WHO[id][1], out: WHO[id][2] }; });
  D.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 12); };
  function outdoors() { var g = window.ET && ET.G; return !g || !g.scene || g.scene === 'out'; }
  function day() { var s = window.ET && ET.S && ET.S(); return s ? +s.day || 1 : 1; }
  function visit() { var s = window.ET && ET.S && ET.S(); return s ? s.visit | 0 : 0; }   // 0, 1, 2: the visit she is on; 3: the evening
  // Mei comes in a thin spring jacket; Coco finds her the green coat in the last visit of day 4
  function thin() { return day() < 4 || day() === 4 && visit() < 3; }
  D.sheet = function (id, out) { var p = D.cast[id]; return id === 'mei' && D.live() && thin() ? 'mei-thin' : p ? (out ? p.out : p.sheet) : id; };
  D.face = function (id, out) { return 'assets/characters/face-' + D.sheet(id, out) + '.png'; };
  var own = ['him-winter', 'him-winter-buttoned', 'cx-her', 'mei-thin', 'chen-office'].concat(STREET, Object.keys(COATS).map(function (k) { return COATS[k]; }).filter(function (s) { return STREET.indexOf(s) < 0; }));
  Object.keys(D.cast).forEach(function (id) { [D.cast[id].sheet, D.cast[id].out].forEach(function (s) { if (own.indexOf(s) < 0) { own.push(s); } }); });
  if (A && A.world) {
    A.world(12, own);
    // she carries him home on her back in the evening (actors.js, 'her-carry'): the two of them in their coats, painted by Gemini (Daniel, 25 Dec; tools/cut_piggyback.py)
    A.WHO['dec-her-carry'] = { walk: 1, fh: 72, world: 12 };
    // up: a small person's close-up on the talk screen starts this many rows lower
    [['mum', 4], ['mum-winter', 4], ['lao-si', 5], ['lao-si-winter', 4], ['lao-san', 2], ['lao-san-winter', 2], ['lao-wu', 12], ['lao-wu-winter', 9]].forEach(function (u) { if (A.WHO[u[0]]) { A.WHO[u[0]].up = u[1]; } });
  }

  D.costume = {}; D.heads = {};
  Object.defineProperty(D.costume, 'her', { enumerable: true, get: function () { return outdoors() ? 'cx-her' : ''; } });
  Object.defineProperty(D.costume, 'him', { enumerable: true, get: function () { return outdoors() ? (day() > 28 ? 'him-winter-buttoned' : 'him-winter') : ''; } });
  Object.defineProperty(D.costume, 'her-carry', { enumerable: true, get: function () { return outdoors() ? 'dec-her-carry' : ''; } });   // indoors: January's painted pair, in their own clothes
  Object.keys(COATS).forEach(function (k) { Object.defineProperty(D.costume, k, { enumerable: true, get: function () { return outdoors() ? COATS[k] : k === 'look-2' ? 'chen-office' : ''; } }); });   // indoors Miss Chen wears her face's navy cardigan, not a school hoodie
  Object.defineProperty(D.costume, 'mei', { enumerable: true, get: function () { return thin() ? 'mei-thin' : ''; } });
  ['her', 'nar'].forEach(function (k) { Object.defineProperty(D.heads, k, { enumerable: true, get: function () { return outdoors() ? 'cx-her' : 'her'; } }); });
  Object.defineProperty(D.heads, 'bf', { enumerable: true, get: function () { return day() > 28 ? 'him-winter-buttoned' : outdoors() ? 'him-winter' : 'cx-him'; } });

  // the talk screen: face-<sheet>.png (tools/draft/dec/people/faces.py), with the coat, the scarf or the hat on when they stand outside
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) {
    Object.keys(D.cast).forEach(function (id) {
      var c = { name: D.cast[id].name }, old = CAST[id];
      ['art', 'face'].forEach(function (k) { Object.defineProperty(c, k, { enumerable: true, get: function () { return D.sheet(id, outdoors()); } }); });
      Object.defineProperty(CAST, id, { configurable: true, enumerable: true, get: function () { return !old || D.live() ? c : old; }, set: function (n) { old = n; } });
    });
  }

  // levels/12-december.js loads later and sets the two of them and its own list of people. When a month is made live, and only
  // if it is December, add what that file leaves out: the neighbours' coats, and a face for the talk screen. Nothing it set is changed.
  D.join = function () {
    if (!D.live()) { return; }
    bed();
    var L = window.DATA && DATA.LEVEL, cos = L && (L.costume = L.costume || {});
    if (cos && !('her-carry' in cos)) { Object.defineProperty(cos, 'her-carry', Object.getOwnPropertyDescriptor(D.costume, 'her-carry')); }
    if (cos) { Object.keys(COATS).concat('mei').forEach(function (k) { if (!(k in cos)) { Object.defineProperty(cos, k, Object.getOwnPropertyDescriptor(D.costume, k)); } }); }
    if (CAST) { Object.keys(D.cast).forEach(function (id) {
      var c = CAST[id]; if (c && !('face' in c)) { Object.defineProperty(c, 'face', { configurable: true, enumerable: true, get: function () { return D.sheet(id, outdoors()); } }); }
    }); }
  };

  // Somebody who comes along to a visit and speaks there stands in the room, too: 'shop day': who, where, looking where
  var GUESTS = { 'cafe 1': ['office-man', 122, 128, 'up'], 'bakery 2': ['mei', 184, 122, 'up'], 'tailor 4': ['mei', 184, 122, 'up'], 'lumi 4': ['mei', 188, 132, 'up'], 'noodles 5': ['mei', 184, 122, 'up'],
    'cafe 19': ['mei', 188, 128, 'up'], 'cafe 25': ['mei', 188, 128, 'up'], 'mart 26': ['lao-si', 184, 122, 'up'], 'noodles 26': ['mum', 184, 122, 'up'], 'farmhouse 28': ['lao-wu', 184, 122, 'up'], 'cafe 30': ['mei', 188, 128, 'up'] };
  var inside = window.Rooms && Rooms.people;
  if (inside) { Rooms.people = function (kind, t, P) {
    var a = inside.apply(this, arguments), g = D.live() && day() < 31 && GUESTS[kind + ' ' + day()], s = g && ET.S(); if (!g || s.free || visit() > 2 || visit() < ((DATA.DAYS || [])[day() - 1] || []).indexOf(kind) || !A.WHO[g[0]]) { return a; }   // not before today's visit there
    var x = P && P.y < g[2] + 8 && P.x > 172 ? 320 - g[1] : g[1];   // on her other side when she stands there herself
    return a.filter(function (p) { return p.who !== g[0]; }).concat({ who: g[0], x: x, y: g[2], dir: P && Math.abs(P.y - g[2]) < 12 && Math.abs(P.x - x) < 44 && P.y > g[2] + 3 ? (P.x < x ? 'left' : 'right') : g[3], seed: 4 });
  }; }
  // Daniel asleep in their bed all day on day 12 (he works that night), and on day 14 as soon as she says he is asleep, until the evening
  var SHOPS = window.DATA && DATA.SHOPS, slept = 0, BED = { x: 62, y: 102, who: 'dec-asleep' };
  function abed() { var s = window.ET && ET.S && ET.S(); return !!s && D.live() && !s.free && s.phase === 'tasks' && (day() === 12 || day() === 14 && slept === 14 && visit() > 0); }
  function bed() {   // DATA.SHOPS.home is this month's own; js/main.js stands him at home.stand, and nobody is drawn for 'dec-asleep'
    var h = SHOPS && DATA.SHOPS.home, st; if (!h || h._abed) { return; } st = h.stand;
    Object.defineProperty(h, '_abed', { value: 1 }); Object.defineProperty(h, 'stand', { configurable: true, enumerable: true, get: function () { return abed() ? BED : st; }, set: function (v) { st = v; } });
  }
  if (window.Actors && Actors.draw) { (function (A, dr) { A.draw = function (c, who) { return who === BED.who ? { kind: 'walk', i: 0 } : dr.apply(this, arguments); }; })(window.Actors, window.Actors.draw); }
  if (window.Shadow && Shadow.actor) { (function (H, sh) { H.actor = function (c, who) { return who === BED.who ? undefined : sh.apply(this, arguments); }; })(window.Shadow, window.Shadow.actor); }
  if (window.Props) { (function (P) { var v = P.sleepers || null, him = []; him[1] = 'him'; Object.defineProperty(P, 'sleepers', { configurable: true, enumerable: true, get: function () { return v || (abed() && ET.G.scene === 'home' ? him : null); }, set: function (n) { v = n; } }); })(window.Props); }
  var FO = window.Formats, run = FO && FO.run;
  if (run) { FO.run = function (t) { if (t && t.id === 'home-m12-d14-2' && D.live()) { slept = 14; bed(); } return run.apply(this, arguments); }; }

  // out in the snow nothing is found "under the table" (life/surprise.js)
  var SUR = window.Surprise && Surprise.LINES, under = SUR && SUR.coins; D.SNOWCOINS = 'Oh, wait! Is this yours? It was in the snow.';
  if (SUR) { Object.defineProperty(SUR, 'coins', { configurable: true, enumerable: true, get: function () { return D.live() && outdoors() ? D.SNOWCOINS : under; } }); }

  var use = window.Levels && Levels.use;
  if (use) { Levels.use = function () { var r = use.apply(this, arguments); D.join(); return r; }; }
})();

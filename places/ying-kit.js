/* EnglishTown: what Ying is made of (October, 599 BC; plans/10-october/build.md, look.md). The size table of its pictures, the
   ground, the city wall, the water and its mist, how a building and a thing in the street is drawn, what blocks her, and the
   small lights of the evening. No layout here: that is places/ying.js. All of it answers only while she is in Ying.
   Pictures: assets/october/bld-<id>.png and prop-<name>.png, drawn by tools/draft/ying/town.py, which also writes PICS
   (w, h, and in picture pixels: win = openings that glow at dusk, fire, steam, smoke = points).
   Plain script, registers window.YING. Loads first in October's list (levels/later.js).

   YING.here()   true while she is in Ying        YING.day()      today, 1 to 30        YING.evening()  her walk to him
   YING.img(k)   the picture 'bld-hall', 'prop-well' ... or null while it loads
   Ground letters: e street earth, d yard, P the palace's tamped yard, j race track, g grass, m marsh she can walk on, k boards,
     s sand, t earth steps, L walk on top of the wall. These block her: T wall top, F wall face, E edge of the palace platform,
     l low earth wall, R canal and river, w pond, n deep reeds, x under something, z the rails */
(function () {
  'use strict';
  var Town = window.Town, View = window.View, Pix = window.Pix, Props = window.Props; if (!Town || !View || !Pix || !Props) { return; }
  var r = Pix.r, h3 = Pix.hash, T = 16, TS = 32, YING = window.YING = window.YING || {};
  // the people and the rooms come with the kit until levels/later.js lists them itself
  var me = document.currentScript && document.currentScript.getAttribute('src') || '', ver = (/\?.*$/.exec(me) || [''])[0], listed = window.LATER && LATER[10] || [];
  if (document.readyState === 'loading') { ['ying-cast', 'ying-rooms'].forEach(function (f) { if (listed.indexOf('places/' + f + '.js') < 0) { document.write('<script src="places/' + f + '.js' + ver + '" onerror="void 0"><\/script>'); } }); }

  var PICS = YING.PICS = /*PICS*/{
  "bld-carpenter": {"w":128,"h":146,"win":[[60,80,50,40]]},
  "bld-eastgate": {"w":192,"h":178,"win":[[34,64,30,18],[128,64,30,18]]},
  "bld-foundry": {"w":256,"h":184,"win":[[30,124,71,50]],"fire":[[65,154]],"smoke":[[69,8]]},
  "bld-guardhouse": {"w":128,"h":150,"win":[[21,99,16,14],[50,92,28,40]]},
  "bld-hall": {"w":448,"h":336,"win":[[45,175,20,20],[383,175,20,20],[142,152,160,70]],"fire":[[114,202],[332,202]]},
  "bld-hemp": {"w":128,"h":120,"win":[[16,56,96,32]]},
  "bld-home": {"w":192,"h":184,"win":[[39,109,26,20],[127,109,26,20],[84,102,24,40]]},
  "bld-jade": {"w":160,"h":112,"win":[[37,75,11,10],[60,64,40,36]]},
  "bld-kitchen": {"w":192,"h":162,"win":[[40,86,100,60]],"fire":[[88,146]],"steam":[[80,90],[94,88]]},
  "bld-lacquer": {"w":192,"h":160,"win":[[50,84,120,40]]},
  "bld-loft": {"w":128,"h":200,"win":[[20,80,60,36]]},
  "bld-maproom": {"w":160,"h":176,"win":[[24,103,16,16],[124,103,16,16],[54,90,52,40]]},
  "bld-minister": {"w":224,"h":188,"win":[[31,113,28,20],[165,113,28,20],[78,100,68,44]]},
  "bld-mirrors": {"w":128,"h":150,"win":[[20,80,88,34]]},
  "bld-pavilion": {"w":160,"h":176,"win":[[48,92,56,50]],"fire":[[119,113]]},
  "bld-port": {"w":160,"h":124,"win":[[23,79,20,14],[64,68,32,40]]},
  "bld-potters": {"w":160,"h":146,"win":[[16,76,130,40]]},
  "bld-rivergate": {"w":192,"h":178,"win":[[34,64,30,18],[128,64,30,18]]},
  "bld-sheds": {"w":224,"h":150,"win":[[24,80,60,36]]},
  "bld-shells": {"w":96,"h":114,"win":[[16,56,64,28]]},
  "bld-silk": {"w":160,"h":132,"win":[[16,58,128,40]]},
  "bld-southgate": {"w":192,"h":178,"win":[[34,64,30,18],[128,64,30,18]]},
  "bld-southgate-open": {"w":192,"h":178,"win":[[34,64,30,18],[128,64,30,18]]},
  "bld-stables": {"w":320,"h":158,"win":[[132,86,56,40]]},
  "prop-awning": {"w":76,"h":70},
  "prop-balance": {"w":72,"h":64},
  "prop-bamboo": {"w":62,"h":54},
  "prop-banner": {"w":34,"h":104},
  "prop-basket": {"w":38,"h":22},
  "prop-bellframe": {"w":190,"h":82},
  "prop-bench": {"w":70,"h":40},
  "prop-bird": {"w":52,"h":47},
  "prop-boat": {"w":150,"h":45},
  "prop-bolts": {"w":64,"h":41},
  "prop-brazier": {"w":31,"h":39,"fire":[[15,9]]},
  "prop-canalmodel": {"w":108,"h":55},
  "prop-carriage": {"w":280,"h":96,"win":[[42,26,20,23],[71,26,20,23],[100,26,20,23],[129,26,20,23],[158,26,20,23],[187,26,20,23],[216,26,20,23],[12,26,14,22],[254,26,14,22]]},
  "prop-cart": {"w":87,"h":52},
  "prop-charcoal": {"w":63,"h":32},
  "prop-chariot": {"w":46,"h":42},
  "prop-chariot-horses": {"w":132,"h":56},
  "prop-cushion": {"w":38,"h":16},
  "prop-drum": {"w":48,"h":62},
  "prop-ducks": {"w":56,"h":22},
  "prop-fence": {"w":64,"h":32},
  "prop-fern": {"w":31,"h":23},
  "prop-fish": {"w":62,"h":46},
  "prop-flame": {"w":24,"h":45},
  "prop-flame-lit": {"w":24,"h":64,"fire":[[12,16]]},
  "prop-furnace": {"w":59,"h":74,"fire":[[29,56]],"smoke":[[29,6]]},
  "prop-gatedoors": {"w":72,"h":50},
  "prop-gateposts": {"w":88,"h":78},
  "prop-geese": {"w":70,"h":22},
  "prop-grave": {"w":60,"h":29},
  "prop-hay": {"w":65,"h":49},
  "prop-hempbranch": {"w":20,"h":36},
  "prop-heron": {"w":31,"h":47},
  "prop-horse-brown": {"w":58,"h":52},
  "prop-horse-fat": {"w":64,"h":54},
  "prop-horse-grey": {"w":58,"h":52},
  "prop-horse-white": {"w":56,"h":42},
  "prop-hurdle": {"w":38,"h":44},
  "prop-jars": {"w":69,"h":46},
  "prop-kiln": {"w":66,"h":57,"fire":[[34,45]],"smoke":[[33,1]]},
  "prop-logs": {"w":52,"h":33},
  "prop-meloncart": {"w":92,"h":58},
  "prop-mooring": {"w":13,"h":34},
  "prop-moulds": {"w":76,"h":38},
  "prop-orange": {"w":87,"h":95},
  "prop-pine": {"w":84,"h":116},
  "prop-platlamp": {"w":25,"h":87,"fire":[[12,16]]},
  "prop-racks": {"w":96,"h":66},
  "prop-reeds": {"w":46,"h":55},
  "prop-rings": {"w":66,"h":52},
  "prop-rope": {"w":36,"h":24},
  "prop-sacks": {"w":68,"h":44},
  "prop-silkcoat": {"w":38,"h":58},
  "prop-stake": {"w":7,"h":26},
  "prop-table": {"w":44,"h":25},
  "prop-target": {"w":44,"h":56},
  "prop-tassels": {"w":55,"h":25},
  "prop-trough": {"w":70,"h":25},
  "prop-vat-black": {"w":44,"h":50},
  "prop-vat-red": {"w":44,"h":50},
  "prop-vat-yellow": {"w":44,"h":50},
  "prop-washing": {"w":94,"h":60},
  "prop-weights": {"w":66,"h":31},
  "prop-well": {"w":68,"h":69},
  "prop-willow": {"w":108,"h":122},
  "prop-workmat": {"w":72,"h":42}
}/*END*/;
  var here = YING.here = function () { return Town.place === 'ying'; };
  var st = function () { return window.ET && ET.S && ET.S() || {}; };
  YING.day = function () { return +st().day || 1; };
  YING.evening = function () { return st().phase === 'nap'; };
  var still = function () { return !!(View.still && View.still()); };
  var dark = YING.dark = function () { try { var p = Light.phase(); return p === 'evening' || p === 'night'; } catch (e) { return false; } };
  var img = YING.img = function (k) { return View.img('assets/october/' + k + '.png'); };

  /* ---------- colours (all from style/palette.hex and palette-world.hex) ---------- */
  var C = { road: '#d19f67', roadL: '#dda76e', roadD: '#c18f60', rut: '#a07556', yard: '#c79a75', yardD: '#be8454', yardL: '#d0a97f', pal: '#dda76e', palL: '#e4c09c', palD: '#d19f67', wall: '#c18f60', wallL: '#d19f67', wallHi: '#e4c09c', wallS: '#a07556', wallD: '#7c5442', K: '#4f3231',
    grass: ['#94b272', '#81ae58', '#76a94a', '#5a7548', '#354c37'], water: ['#a9c9d9', '#8ea493', '#668486', '#5e766f', '#4f6067', '#334034'], mud: '#a07556', mudL: '#af7a53', wood: ['#be8454', '#966c48', '#7c5442', '#5c413f', '#3a2929'], reed: ['#bdb968', '#878243', '#5a7548', '#354c37'], stone: ['#c7b9ca', '#a2989b', '#83756f'] };
  C.grass[0] = '#a6b06a'; C.grass[0] = '#bdb968';

  /* ================= the ground ================= */
  var RANK = { k: 1, t: 2, P: 3, j: 4, n: 4.5, e: 5, d: 6, x: 6, s: 6, m: 4.6, g: 8, h: 8 };
  var FRINGE = { e: [C.road, C.roadD], j: [C.yard, C.yardD], d: [C.yard, C.yardD], x: [C.yard, C.yardD], s: ['#e4c09c', '#d19f67'], m: ['#907861', '#7c5442'], n: ['#907861', '#7c5442'], g: [C.grass[2], C.grass[3]], h: [C.grass[2], C.grass[3]] };
  var WET = { R: 1, w: 1 }, WALL = { T: 1, F: 1, L: 1 };
  function patches(c, x, y, X, Y, s, cols, every) {// big soft patches that cross from tile to tile
    for (var j = -1; j < 2; j++) { for (var i = -1; i < 2; i++) { var a = x + i, b = y + j; if (h3(a, b, s) > every) { continue; }
      var cx = (a * TS + h3(a, b, s + 1) * TS) | 0, cy = (b * TS + h3(a, b, s + 2) * TS) | 0, rx = 9 + (h3(a, b, s + 3) * 17 | 0), ry = 3 + (h3(a, b, s + 4) * 6 | 0), col = cols[(h3(a, b, s + 5) * cols.length) | 0], q, yy, w, x0, x1;
      for (q = -ry; q <= ry; q += 2) { yy = cy + q; w = Math.round(rx * Math.sqrt(1 - q * q / (ry * ry + 0.5))); x0 = Math.max(X, cx - w); x1 = Math.min(X + TS, cx + w); if (yy < Y || yy + 2 > Y + TS || x1 <= x0) { continue; } r(c, x0, yy, x1 - x0, 2, col); } } }
  }
  function speck(c, x, y, X, Y, n, cols, s) { for (var i = 0; i < n; i++) { r(c, X + (h3(x * 7 + i, y, s) * 29 | 0), Y + (h3(x, y * 7 + i, s + 1) * 30 | 0), h3(x * 5 + i, y * 3 + s, 11) > 0.6 ? 3 : 2, 1, cols[i % cols.length]); } }
  function over(c, x, y, X, Y, tile, l0) {// a neighbour that lies higher grows over this tile's edge, unevenly
    var m0 = RANK[l0] || 0, i, n, f, hi = function (l) { return (RANK[l] || 0) > m0 && FRINGE[l]; };
    if ((f = hi(tile(x, y - 1)))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 61) * 6 | 0); r(c, X + i, Y, 2, n, f[0]); r(c, X + i, Y + n, 2, 1, f[1]); } }
    if ((f = hi(tile(x, y + 1)))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 62) * 5 | 0); r(c, X + i, Y + TS - n, 2, n, f[0]); r(c, X + i, Y + TS - n - 1, 2, 1, f[1]); } }
    if ((f = hi(tile(x - 1, y)))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X, Y + i, 63) * 6 | 0); r(c, X, Y + i, n, 2, f[0]); r(c, X + n, Y + i, 1, 2, f[1]); } }
    if ((f = hi(tile(x + 1, y)))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X, Y + i, 64) * 6 | 0); r(c, X + TS - n, Y + i, n, 2, f[0]); r(c, X + TS - n - 1, Y + i, 1, 2, f[1]); } }
    // the shade at the foot of a wall, a ledge or a low wall above this tile
    var up = tile(x, y - 1); if (up === 'F' || up === 'E' || up === 'l') { r(c, X, Y, TS, 4, 'rgba(58,41,41,.28)'); r(c, X, Y + 4, TS, 4, 'rgba(58,41,41,.12)'); }
    if (tile(x - 1, y) === 'T' || tile(x - 1, y) === 'L') { r(c, X, Y, 6, TS, 'rgba(58,41,41,.22)'); }
  }
  function tuft(c, a, b, G) { r(c, a, b - 3, 1, 4, G[4] || G[3]); r(c, a + 2, b - 6, 1, 7, G[3]); r(c, a + 4, b - 4, 1, 5, G[1]); r(c, a + 6, b - 2, 1, 3, G[3]); }
  function soil(c, x, y, X, Y, base, a, b, tuf) {
    r(c, X, Y, TS, TS, base); patches(c, x, y, X, Y, 21, [a, b, a], 0.6); speck(c, x, y, X, Y, 7, [a, b, a], 31); var k = h3(x, y, 40), p, q;
    if (k > 0.88) { p = X + 3 + (h3(x, y, 41) * 22 | 0); q = Y + 4 + (h3(x, y, 42) * 22 | 0); r(c, p, q + 1, 5, 2, C.stone[2]); r(c, p + 1, q, 3, 2, C.stone[1]); r(c, p, q + 3, 6, 1, b); }
    if (tuf && h3(x, y, 43) > 1 - tuf) { tuft(c, X + 5 + (h3(x, y, 44) * 18 | 0), Y + 12 + (h3(x, y, 45) * 16 | 0), C.grass); }
  }
  function grass(c, x, y, X, Y) {
    var G = C.grass, i, a, b, k; r(c, X, Y, TS, TS, G[2]); patches(c, x, y, X, Y, 51, [G[1], '#6a9e48', G[1]], 0.7);
    for (i = 0; i < 9; i++) { a = X + (h3(x * 9 + i, y, 52) * 29 | 0); b = Y + (h3(x, y * 9 + i, 53) * 26 | 0); k = i % 3; r(c, a, b + 1, 1, 3, k ? '#5d9146' : G[1]); r(c, a + 1, b, 1, 4, k ? G[3] : G[1]); }
    if (h3(x, y, 54) > 0.86) { a = X + 4 + (h3(x, y, 55) * 22 | 0); b = Y + 6 + (h3(x, y, 56) * 18 | 0); k = ['#fbf9eb', '#e8bc42', '#e5d3b7'][(x * 3 + y) % 3]; r(c, a, b, 3, 3, k); r(c, a + 1, b + 1, 1, 1, '#c0861a'); r(c, a + 1, b + 3, 1, 3, G[4]); }
  }
  function marsh(c, x, y, X, Y, deep) {
    r(c, X, Y, TS, TS, deep ? '#7d6a63' : '#907861'); patches(c, x, y, X, Y, 71, deep ? ['#5e766f', '#695b50', '#668486'] : ['#a07556', '#7d6a63', '#907861'], deep ? 0.85 : 0.6); speck(c, x, y, X, Y, 6, ['#a89078', '#7c5442'], 72);
    var n = deep ? 9 : 1 + (h3(x, y, 73) * 2 | 0), i, a, b, q, hh; for (i = 0; i < n; i++) { a = X + 1 + (h3(x * 5 + i, y, 74) * 28 | 0); b = Y + 8 + (h3(x, y * 5 + i, 75) * 24 | 0); q = C.reed[(h3(a, b, 76) * 4) | 0]; hh = deep ? 8 + (h3(a, b, 77) * 9 | 0) : 6; hh = Math.min(hh, b - Y); r(c, a, b - hh, 1, hh, C.reed[3]); r(c, a + 1, b - hh + 2, 1, hh - 2, q); if (a + 4 < X + TS) { r(c, a + 3, b - hh + 4, 1, hh - 4, C.reed[2]); } if (deep && i % 4 === 0) { r(c, a, b - hh, 2, 4, C.wood[2]); } }
  }
  function boards(c, x, y, X, Y, tile) {
    var P = C.wood, i, k, run = tile(x - 1, y) === 'k' || tile(x + 1, y) === 'k';// boards lie across the way she walks
    r(c, X, Y, TS, TS, P[1]);
    for (i = 0; i < 4; i++) { k = h3(run ? x * 4 + i : x, run ? y >> 1 : y * 4 + i, 94); var col = k > 0.66 ? '#a36c38' : k > 0.33 ? P[1] : '#8b563b'; if (run) { r(c, X + i * 8, Y, 7, TS, col); r(c, X + i * 8, Y, 1, TS, P[0]); r(c, X + i * 8 + 7, Y, 1, TS, P[3]); if (k > 0.7) { r(c, X + i * 8 + 3, Y + (k * 20 | 0), 1, 8, P[2]); } } else { r(c, X, Y + i * 8, TS, 7, col); r(c, X, Y + i * 8, TS, 1, P[0]); r(c, X, Y + i * 8 + 7, TS, 1, P[3]); } }
    if (run) { if (tile(x, y - 1) !== 'k') { r(c, X, Y, TS, 4, P[3]); r(c, X, Y, TS, 2, P[0]); } if (tile(x, y + 1) !== 'k') { r(c, X, Y + TS - 5, TS, 5, P[4]); r(c, X, Y + TS - 5, TS, 2, P[0]); } }
    else { if (tile(x - 1, y) !== 'k') { r(c, X, Y, 4, TS, P[3]); r(c, X, Y, 2, TS, P[0]); } if (tile(x + 1, y) !== 'k') { r(c, X + TS - 4, Y, 4, TS, P[4]); r(c, X + TS - 4, Y, 2, TS, P[0]); } }
  }
  // the canal, the river and the pond: earth banks held by wooden stakes, a dark line of water at their foot
  function water(c, x, y, X, Y, tile) {
    var W = C.water, i, n, l, pond = tile(x, y) === 'w', k = h3(x, y, 91); r(c, X, Y, TS, TS, pond ? '#768c84' : W[2]); if (pond) { r(c, X, Y, TS, TS, '#6c9193'); }
    patches(c, x, y, X, Y, 95, pond ? ['#668486', '#78929d'] : [W[3], '#6c9193'], 0.55); if (k > 0.3) { r(c, X + (k * 16 | 0), Y + 6 + (h3(x, y, 92) * 20 | 0), 13, 1, W[3]); } if (k < 0.5) { r(c, X + (k * 34 | 0), Y + 3 + (h3(x, y, 93) * 24 | 0), 10, 1, W[1]); }
    var land = function (a, b) { var t = tile(a, b); return WET[t] || b >= Town.OH || a >= Town.OW || a < 0 ? '' : t; };
    if ((l = land(x, y - 1))) {
      if (l === 'k') { r(c, X, Y, TS, 10, W[5]); r(c, X, Y + 10, TS, 2, W[4]); [5, 21].forEach(function (a) { r(c, X + a, Y, 6, 14, C.wood[4]); r(c, X + a + 1, Y, 4, 13, C.wood[2]); r(c, X + a + 1, Y, 1, 13, C.wood[1]); }); }
      else if (l === 'F') { r(c, X, Y, TS, 5, W[5]); }
      else { for (i = 0; i < TS; i += 2) { n = 11 + (h3(X + i, Y, 99) * 4 | 0); r(c, X + i, Y, 2, n, C.wallS); r(c, X + i, Y + 2, 2, 3, C.wall); r(c, X + i, Y + n, 2, 3, W[4]); if (l === 'g') { r(c, X + i, Y, 2, 2 + (h3(X + i, Y, 98) * 5 | 0), i % 6 ? C.grass[2] : C.grass[3]); } } for (i = 3; i < TS; i += 11) { n = h3(X + i, Y, 90) * 3 | 0; r(c, X + i, Y + 1 + n, 5, 16, C.wood[4]); r(c, X + i + 1, Y + 1 + n, 3, 15, C.wood[2]); r(c, X + i + 1, Y + 1 + n, 1, 14, C.wood[0]); r(c, X + i + 1, Y + 1 + n, 3, 1, C.wood[0]); } r(c, X, Y + 7, TS, 2, C.wood[3]); r(c, X, Y + 7, TS, 1, C.wood[1]); }
    }
    if ((l = land(x, y + 1))) {
      if (l === 'k') { r(c, X, Y + TS - 3, TS, 3, C.wood[4]); }
      else { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 96) * 5 | 0); r(c, X + i, Y + TS - n, 2, n, l === 'g' ? C.grass[3] : C.wallS); r(c, X + i, Y + TS - n - 1, 2, 1, W[1]); } for (i = 6; i < TS; i += 12) { r(c, X + i, Y + TS - 9, 5, 9, C.wood[4]); r(c, X + i + 1, Y + TS - 8, 3, 8, C.wood[1]); r(c, X + i + 1, Y + TS - 8, 3, 1, C.wood[0]); } }
    }
    [[-1, 0], [1, 1]].forEach(function (q) {
      if (!(l = land(x + q[0], y)) || l === 'k') { return; } var e = q[1];
      for (i = 0; i < TS; i += 2) { n = 4 + (h3(X + e, Y + i, 94) * 4 | 0); r(c, e ? X + TS - n : X, Y + i, n, 2, l === 'g' ? (i % 6 ? C.grass[2] : C.grass[3]) : C.wallS); r(c, e ? X + TS - n - 2 : X + n, Y + i, 2, 2, e ? W[1] : W[4]); }
      for (i = 4; i < TS; i += 13) { r(c, e ? X + TS - 11 : X + 5, Y + i, 6, 10, C.wood[4]); r(c, e ? X + TS - 10 : X + 6, Y + i + 1, 4, 8, C.wood[1]); r(c, e ? X + TS - 10 : X + 6, Y + i + 1, 4, 2, C.wood[0]); }
    });
  }
  // packed earth: level layers that run through every tile of a wall
  function layers(c, x, y, X, Y, h) {
    var j, i, yy, k; r(c, X, Y, TS, h, C.wall); patches(c, x, y, X, Y, 81, ['#c79a75', '#be8454'], 0.5);
    for (j = 0; j * 9 < h; j++) { yy = Y + j * 9 + (h3(y, j, 82) * 3 | 0); if (yy >= Y + h) { break; } for (i = 0; i < TS; i += 8) { k = h3(X + i, Y + j, 83); if (k > 0.22) { r(c, X + i, yy, k > 0.6 ? 8 : 5, 1, C.wallS); } if (k > 0.6) { r(c, X + i, yy + 1, 5, 1, C.wallL); } } }
    for (i = 0; i < 3; i++) { r(c, X + (h3(x * 3 + i, y, 84) * 28 | 0), Y + (h3(x, y * 3 + i, 85) * (h - 3) | 0), 3, 2, i ? C.wallS : C.stone[1]); }
  }
  function wallTop(c, x, y, X, Y, tile) {
    r(c, X, Y, TS, TS, C.yardL); patches(c, x, y, X, Y, 86, ['#d19f67', '#c79a75'], 0.6); speck(c, x, y, X, Y, 8, [C.wall, C.palL], 87); var w = function (a, b) { return a < 0 || b < 0 || a >= Town.OW || WALL[tile(a, b)]; }, i;
    var edge = function (horizontal, at, inner) {// the low parapet: a lit top, a shaded inner side
      if (horizontal) { r(c, X, at, TS, 10, C.K); r(c, X, at + 1, TS, 5, C.wallHi); r(c, X, at + 6, TS, 3, C.wallS); for (i = (x * 5) % 13; i < TS; i += 13) { r(c, X + i, at + 2, 5, 1, C.wallL); } if (inner) { r(c, X, at + 10, TS, 3, 'rgba(79,50,49,.3)'); } }
      else { r(c, at, Y, 10, TS, C.K); r(c, at + 1, Y, 8, TS, C.wallHi); r(c, at + 6, Y, 3, TS, C.wallL); for (i = (y * 7) % 11; i < TS; i += 11) { r(c, at + 2, Y + i, 1, 5, C.wallL); } r(c, at + 10, Y, 3, TS, 'rgba(79,50,49,.25)'); }
    };
    if (!w(x, y - 1) && tile(x, y - 1) !== 't') { edge(true, Y, true); } if (!w(x, y + 1) || tile(x, y + 1) === 'F') { if (tile(x, y + 1) !== 't') { edge(true, Y + TS - 10); } }
    if (!w(x - 1, y)) { edge(false, X); } if (!w(x + 1, y)) { edge(false, X + TS - 10); }
  }
  var MY = {
    e: function (c, x, y, X, Y, tile) { soil(c, x, y, X, Y, C.road, C.roadL, C.roadD, 0.03); over(c, x, y, X, Y, tile, 'e'); },
    d: function (c, x, y, X, Y, tile) { soil(c, x, y, X, Y, C.yard, C.yardL, C.yardD, 0.16); over(c, x, y, X, Y, tile, 'd'); },
    x: function (c, x, y, X, Y, tile) { soil(c, x, y, X, Y, C.yard, C.yardL, C.yardD, 0); over(c, x, y, X, Y, tile, 'x'); },
    s: function (c, x, y, X, Y, tile) { soil(c, x, y, X, Y, '#e4c09c', '#f7e9ce', '#d19f67', 0); over(c, x, y, X, Y, tile, 's'); },
    P: function (c, x, y, X, Y, tile) { soil(c, x, y, X, Y, C.pal, C.palL, C.palD, 0); if (y % 2) { for (var i = 0; i < TS; i += 8) { if (h3(X + i, y, 47) > 0.35) { r(c, X + i, Y + 15, 6, 1, C.palD); } } } over(c, x, y, X, Y, tile, 'P'); },
    j: function (c, x, y, X, Y, tile) { r(c, X, Y, TS, TS, C.yard); patches(c, x, y, X, Y, 23, [C.yardL, C.yardD], 0.6); for (var j = 2; j < TS; j += 5) { for (var i = 0; i < TS; i += 8) { var k = h3(X + i, Y + j, 24); if (k > 0.3) { r(c, X + i, Y + j + (k > 0.8 ? 1 : 0), k > 0.6 ? 8 : 5, 1, k > 0.7 ? C.rut : C.yardD); } } } over(c, x, y, X, Y, tile, 'j'); },
    g: function (c, x, y, X, Y, tile) { grass(c, x, y, X, Y); over(c, x, y, X, Y, tile, 'g'); }, h: function (c, x, y, X, Y) { grass(c, x, y, X, Y); },
    m: function (c, x, y, X, Y, tile) { marsh(c, x, y, X, Y, false); over(c, x, y, X, Y, tile, 'm'); }, n: function (c, x, y, X, Y, tile) { marsh(c, x, y, X, Y, true); over(c, x, y, X, Y, tile, 'n'); },
    k: boards, z: function (c, x, y, X, Y) { r(c, X, Y, TS, TS, '#83756f'); speck(c, x, y, X, Y, 14, ['#a2989b', '#695b50', '#a2989b'], 57); [4, 20].forEach(function (a) { r(c, X + a, Y + 3, 8, 26, C.wood[4]); r(c, X + a, Y + 3, 7, 25, C.wood[2]); r(c, X + a, Y + 3, 7, 1, C.wood[1]); }); [7, 21].forEach(function (b) { r(c, X, Y + b, TS, 4, '#334034'); r(c, X, Y + b, TS, 2, '#a2989b'); r(c, X, Y + b, TS, 1, '#c7b9ca'); }); },
    R: water, w: water, T: wallTop, L: wallTop,
    F: function (c, x, y, X, Y, tile) {
      layers(c, x, y, X, Y, TS); var i; if (tile(x, y - 1) !== 'F') { r(c, X, Y, TS, 2, C.K); r(c, X, Y + 2, TS, 3, C.wallD); r(c, X, Y + 5, TS, 2, C.wallS); }
      if (tile(x, y + 1) !== 'F') { for (i = 0; i < TS; i += 3) { r(c, X + i, Y + TS - 5 - (h3(X + i, Y, 88) * 5 | 0), 3, 10, C.wallS); } r(c, X, Y + TS - 3, TS, 3, C.wallD); for (i = 0; i < 2; i++) { if (h3(x, y, 89 + i) > 0.45) { tuft(c, X + 3 + (h3(x, i, 91) * 22 | 0), Y + TS - 1, C.grass); } } }
    },
    E: function (c, x, y, X, Y, tile) { layers(c, x, y, X, Y, TS); r(c, X, Y, TS, 7, C.wood[4]); r(c, X, Y + 1, TS, 5, C.wood[2]); r(c, X, Y + 1, TS, 1, C.wood[0]); if (x % 2) { r(c, X + 12, Y + 6, 6, 5, C.wood[4]); r(c, X + 13, Y + 5, 4, 5, C.wood[1]); } r(c, X, Y + 7, TS, 3, C.wallD); r(c, X, Y + TS - 3, TS, 3, C.wallS); },
    t: function (c, x, y, X, Y, tile) { for (var j = 0; j < 4; j++) { r(c, X, Y + j * 8, TS, 8, C.roadL); r(c, X, Y + j * 8 + 3, TS, 3, C.wood[2]); r(c, X, Y + j * 8 + 3, TS, 1, C.wood[0]); r(c, X, Y + j * 8 + 6, TS, 2, C.wallS); } [[-1, 0], [1, TS - 4]].forEach(function (q) { if (tile(x + q[0], y) !== 't') { r(c, X + q[1], Y, 4, TS, C.K); r(c, X + q[1] + 1, Y, 2, TS, C.wallHi); } }); },
    // a low wall of packed earth with a straw cap; along x or up the screen
    l: function (c, x, y, X, Y, tile) {
      MY[tile(x + 1, y) === 'g' || tile(x - 1, y) === 'g' ? 'g' : 'd'](c, x, y, X, Y, tile); var S = ['#e0bd75', '#caaf64', '#998549', '#6e4c28'], i, up = tile(x, y - 1) === 'l', dn = tile(x, y + 1) === 'l';
      if (up || dn) { r(c, X + 6, Y, 20, TS, C.K); r(c, X + 7, Y, 18, TS, S[1]); r(c, X + 7, Y, 5, TS, S[0]); r(c, X + 20, Y, 5, TS, S[2]); for (i = 0; i < TS; i += 5) { r(c, X + 8 + (h3(X, Y + i, 5) * 5 | 0), Y + i, 8, 1, S[2]); r(c, X + 17, Y + i + 2, 6, 1, S[3]); } r(c, X + 26, Y, 5, TS, 'rgba(58,41,41,.24)'); if (!dn) { r(c, X + 6, Y + 8, 20, 24, C.K); r(c, X + 7, Y + 8, 18, 22, C.wall); r(c, X + 7, Y + 8, 18, 4, C.wallD); r(c, X + 7, Y + 19, 14, 1, C.wallS); r(c, X + 7, Y + 27, 18, 3, C.wallS); } }
      else { r(c, X, Y + 2, TS, 30, C.K); r(c, X, Y + 3, TS, 9, S[1]); r(c, X, Y + 3, TS, 2, S[0]); for (i = 0; i < TS; i += 4) { r(c, X + i, Y + 5, 1, 7, S[2]); } r(c, X, Y + 12, TS, 2, S[3]); r(c, X, Y + 14, TS, 16, C.wall); r(c, X, Y + 14, TS, 3, C.wallD); r(c, X, Y + 22, TS, 1, C.wallS); r(c, X, Y + 28, TS, 2, C.wallS); }
    }
  };
  var G = Town.groundExtra = Town.groundExtra || {};
  Object.keys(MY).forEach(function (l) { var own = Object.getOwnPropertyDescriptor(G, l), get = own && own.get, set = own && own.set, val = own && own.value; Object.defineProperty(G, l, { configurable: true, enumerable: true, get: function () { return here() ? MY[l] : get ? get.call(G) : val; }, set: function (v) { if (set) { set.call(G, v); } else { val = v; get = null; } } }); });

  /* wheel ruts, painted once over the finished ground (place.ruts: lists of tile points) */
  var extra0 = Town.paintExtra; Town.paintExtra = function (c, tile) {
    if (!here()) { return extra0 && extra0.apply(this, arguments); }
    ((window.Places && Places.current() || {}).ruts || []).forEach(function (L, k) {
      for (var i = 0; i < L.length - 1; i++) { var a = L[Math.max(0, i - 1)], b = L[i], d = L[i + 1], e = L[Math.min(L.length - 1, i + 2)], n = Math.max(1, Math.hypot(d[0] - b[0], d[1] - b[1]) * 16 | 0);
        for (var t = 0; t < n; t++) { var u = t / n, f = function (z, v) { return 0.5 * (2 * b[z] + (d[z] - a[z]) * v + (2 * a[z] - 5 * b[z] + 4 * d[z] - e[z]) * v * v + (3 * b[z] - a[z] - 3 * d[z] + e[z]) * v * v * v); }, X = f(0, u) * TS, Y = f(1, u) * TS, dx = f(0, u + 0.01) * TS - X, dy = f(1, u + 0.01) * TS - Y, m = Math.hypot(dx, dy) || 1, flat = Math.abs(dx) > Math.abs(dy);
          [-11, 11].forEach(function (o, s) { var p = Math.round(X - dy / m * o), q = Math.round(Y + dx / m * o), l = tile(p >> 5, q >> 5); if ((l !== 'e' && l !== 'd' && l !== 'j') || h3((i * 40 + t) >> 3, k * 2 + s, 73) > 0.88) { return; } r(c, p, q, flat ? 3 : 4, flat ? 4 : 3, C.roadD); r(c, p, q, flat ? 3 : 1, flat ? 1 : 3, C.rut); }); } }
    });
  };

  /* ---------- the water moves; thin mist lies on it, under everybody's feet ---------- */
  function flow(c, t) {
    var cx = View.cam[0], cy = View.cam[1], x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1, x, y, i, nt = dark(), cold = YING.day() > 23; View.world(c);
    for (y = y0; y < y0 + View.UH / T + 3; y++) { for (x = x0; x < x0 + View.UW / T + 3; x++) {
      var l = Town.tile(x, y); if (!WET[l]) { continue; }
      for (i = 0; i < 2; i++) { var k = h3(x, y, 110 + i), s = still() ? 0.5 : (t * (l === 'w' ? 0.1 : 0.17) + k * 7) % 1, a = Math.sin(s * Math.PI); if (k < 0.3 || a < 0.12) { continue; } var len = 3 + k * 6, xx = x * T + h3(y, x, 112 + i) * 8 + s * (l === 'w' ? 3 : 7), yy = y * T + 5 + (h3(x, y, 114 + i) * 9 | 0); if (!WET[Town.tile(Math.floor((xx + len) / T), y)]) { continue; } c.fillStyle = nt ? 'rgba(144,180,202,' + (a * 0.3).toFixed(2) + ')' : 'rgba(188,192,192,' + (a * 0.55).toFixed(2) + ')'; c.fillRect(Math.round(xx * 2) / 2, yy, Math.round(len), 0.5); }
    } }
    for (y = y0 - 1; y < y0 + View.UH / T + 3; y++) { for (x = x0 - 2; x < x0 + View.UW / T + 3; x++) {
      l = Town.tile(x, y); if (!(WET[l] || l === 'n') || h3(x, y, 120) > (cold ? 0.42 : 0.26)) { continue; } k = h3(x, y, 121); s = still() ? 0 : Math.sin(t * 0.12 + k * 20) * 10; a = (cold ? 0.2 : 0.15) * (nt ? 0.6 : 1);
      c.fillStyle = 'rgba(224,227,230,' + a.toFixed(2) + ')'; xx = Math.round(x * T - 10 + s); yy = y * T + (k * 10 | 0); c.fillRect(xx + 6, yy, 30 + k * 16 | 0, 1.5); c.fillRect(xx, yy + 1.5, 44 + k * 18 | 0, 2.5); c.fillRect(xx + 9, yy + 4, 28 + k * 10 | 0, 1.5);
    } }
  }
  var ground0 = Town.drawGround; Town.drawGround = function (c, t) { ground0.apply(this, arguments); if (here()) { try { flow(c, t || 0); } catch (e) { View.err(e); } View.world(c); } };

  /* ================= small moving things ================= */
  function puffs(c, x, y, t, o) {
    var n = o.n || 6, s = still() ? 0 : t, i, k, z, px, py; c.save(); c.fillStyle = o.col || '#e0e3e6';
    for (i = 0; i < n; i++) { k = (s * (o.speed || 0.16) + i / n) % 1; z = Math.max(1, Math.round((o.size || 4) * (0.6 + k * 1.6))); px = Math.round(x + k * (o.dx || 0) + Math.sin(i * 2.4 + k * 5) * 2); py = Math.round(y - k * (o.up || 30)); c.globalAlpha = (o.a || 0.5) * (1 - k) * (k < 0.08 ? k / 0.08 : 1); c.fillRect(px - z, py - (z >> 1), z * 2, z); c.fillRect(px - (z >> 1), py - z, z, z * 2); }
    c.restore();
  }
  YING.puffs = puffs;
  function alive(c, P, x0, y0, t, sd) {// what moves on a picture drawn with its top left at x0, y0
    (P.fire || []).forEach(function (q, i) { var k = still() ? 0 : Math.floor(t * 7 + i * 3 + sd) % 4; r(c, x0 + q[0] - 1 + (k & 1), y0 + q[1] - 2 - k, 2, 3, '#fdd136'); r(c, x0 + q[0] - 3 + k, y0 + q[1] + 4 - k, 2, 2, k > 1 ? '#fbf9eb' : '#ef892b'); });
    (P.steam || []).forEach(function (q, i) { puffs(c, x0 + q[0], y0 + q[1], t + i * 1.7 + sd, { n: 5, up: 30, dx: 5, size: 2, a: 0.6, speed: 0.22 }); });
    (P.smoke || []).forEach(function (q, i) { puffs(c, x0 + q[0], y0 + q[1], t + i + sd, { n: 9, up: 86, dx: 34, size: 6, a: 0.5, speed: 0.07, col: '#8f8082' }); });
    if (dark() && P.win) { c.save(); c.globalCompositeOperation = 'lighter'; P.win.forEach(function (q) { r(c, x0 + q[0], y0 + q[1], q[2], q[3], 'rgba(239,137,43,.16)'); r(c, x0 + q[0] + 2, y0 + q[1] + (q[3] >> 1), q[2] - 4, (q[3] >> 1) - 1, 'rgba(253,209,54,.12)'); }); c.restore(); }
  }

  /* ================= buildings: kind 'yg' =================
     b.pic (a name, may be a getter) draws another picture; b.over(c, t, height) paints what a day adds on top of it. */
  var picOf = YING.picOf = function (b) { return 'bld-' + (b.pic || b.id); };
  Town.drawers = Town.drawers || {};
  Town.drawers.yg = function (c, b, glow, t) {
    var k = picOf(b), im = img(k), P = PICS[k]; if (!P) { return; } if (!im) { return; } var x0 = Math.round((b.w * TS - P.w) / 2), dx, dy;
    c.drawImage(im, x0, -P.h); alive(c, P, x0, -P.h, t || 0, b.x); if (b.over) { b.over(c, t || 0, P.h); }
    if (glow && b.dy >= b.y + b.h) { dx = (b.dx - b.x) * TS + 16 - (b.w % 2 ? 0 : 16); dy = -8; r(c, dx - 20, dy - 2, 40, 3, '#f1d413'); r(c, dx - 20, dy - 9, 3, 8, '#f1d413'); r(c, dx + 17, dy - 9, 3, 8, '#f1d413'); }
  };
  var art0 = Town.art; Town.art = function (b) { return b && b.kind === 'yg' ? null : art0(b); };

  /* ================= things in the street: 'yg-<name>' =================
     [tiles wide, tiles deep, half width of what blocks her (px), its depth (px)]; a zero half width lets her walk over it.
     Left out: as wide as the picture, one tile deep. */
  var FOOT = YING.FOOT = { orange: [1, 1, 8, 10], willow: [1, 1, 10, 10], pine: [1, 1, 8, 10], banner: [1, 1, 7, 8], platlamp: [1, 1, 7, 8], flame: [1, 1, 9, 9], 'flame-lit': [1, 1, 9, 9], reeds: [1, 1, 0, 0], fern: [1, 1, 0, 0], tassels: [2, 1, 0, 0], rope: [1, 1, 12, 9], cushion: [1, 1, 0, 0], heron: [1, 1, 6, 6], stake: [1, 1, 4, 5], mooring: [1, 1, 7, 8],
    silkcoat: [1, 1, 10, 7], furnace: [2, 1, 28, 24], bellframe: [6, 1, 94, 20], carriage: [9, 3, 140, 60], canalmodel: [4, 2, 53, 50], gateposts: [3, 1, 0, 0], gatedoors: [2, 1, 34, 16], hempbranch: [1, 1, 0, 0], ducks: [2, 1, 0, 0], geese: [3, 1, 0, 0], boat: [5, 1, 72, 24], bird: [2, 1, 0, 0], workmat: [2, 1, 34, 22], chariot: [2, 1, 26, 16], 'chariot-horses': [4, 1, 62, 18], bench: [2, 1, 33, 14], awning: [2, 1, 36, 20], washing: [3, 1, 0, 0], grave: [2, 1, 28, 18], hurdle: [1, 1, 18, 12], target: [1, 1, 16, 10] };
  var WATER = { boat: 1, ducks: 1 }, LAMP = { 'flame-lit': 44, platlamp: 62, brazier: 40, furnace: 44, kiln: 36 };
  Object.keys(PICS).forEach(function (k) {
    if (k.slice(0, 5) !== 'prop-') { return; } var n = k.slice(5), P = PICS[k], F = FOOT[n] = FOOT[n] || [Math.max(1, Math.round(P.w / TS)), 1, (P.w >> 1) - 2, Math.min(18, Math.max(10, P.h >> 1))];
    Props.def('yg-' + n, {
      fw: F[0], fh: F[1], solid: false, ying: 1, flat: n === 'tassels' || n === 'cushion',
      draw: function (c, w, h, o, t) {
        var im = img(k); if (!im || o.hidden) { return; } t = t || 0; var x0 = Math.round((w - P.w) / 2), y0 = -P.h - (o.lift || 0); if (WATER[n] && !still()) { y0 += Math.round(Math.sin(t * 1.3 + o.x * 0.7) * 0.9); }
        if (n === 'geese' && !still()) { x0 += Math.round((t * 26 + o.x * 40) % 2200) - 700; y0 += Math.round(Math.sin(t * 3) * 2); }
        if (o.flip) { c.save(); c.translate(x0 * 2 + P.w, 0); c.scale(-1, 1); } c.drawImage(im, x0, y0);
        if (/^(horse|chariot-h)/.test(n) && !still() && (t * 0.7 + o.x * 1.3) % 5 < 0.35) { r(c, x0 - 1, y0 + Math.round(P.h * 0.5), 2, 5, n === 'horse-white' ? '#dcd4c7' : '#2b161b'); } alive(c, P, x0, y0, t, o.x); if (o.flip) { c.restore(); }
      },
      shadow: WATER[n] || n === 'geese' || n === 'tassels' || n === 'cushion' || n === 'bird' ? false : function (c, w, h, o) { var im = img(k); if (!im || !window.Shadow || o && o.hidden) { return; } var oval = F[2] && F[2] < 14 ? F[2] + 3 : 0; if (oval) { View.oval(c, Math.round(w / 2) + 2, -2, oval, Math.max(3, Math.round(oval * 0.35)), 0.3); } if (!(o && o.lift)) { Shadow.cast(c, im, 0, 0, P.w, P.h, Math.round((w - P.w) / 2), -1, 0.22); } }
    });
  });

  /* ================= what blocks her: ground letters, buildings but for their top row, a small box at each thing's foot ================= */
  var STOP = { T: 1, F: 1, E: 1, l: 1, R: 1, w: 1, n: 1, x: 1, z: 1, h: 1 }, boxes = [], tiles = {}, madeFor = '';
  function build() {
    var L = Town.things || [], key = L.length + ':' + L.reduce(function (n, q, i) { return n + (q.hidden || q.noBlock ? i * 7 + 1 : 0); }, 0); if (key === madeFor) { return; } madeFor = key; boxes = []; tiles = {};
    L.forEach(function (o) {
      var n = o.p && o.p.slice(0, 3) === 'yg-' ? o.p.slice(3) : '', F = FOOT[n]; if (!F || !F[2] || o.hidden || o.noBlock) { return; }
      var cx = (o.x + F[0] / 2) * T, by = (o.y + F[1]) * T, b = [cx - F[2] / 2, by - F[3] / 2 - 1, cx + F[2] / 2, by - 1], x, y; boxes.push(b);
      for (y = Math.floor(b[1] / T); y <= Math.floor(b[3] / T); y++) { for (x = Math.floor(b[0] / T); x <= Math.floor(b[2] / T); x++) { if (x * T + 12 > b[0] && x * T + 4 < b[2] && y * T + 13 > b[1] && y * T + 5 < b[3]) { tiles[x + ',' + y] = 1; } } }
    });
  }
  function onBuilding(px, py) { return (Town.B || []).some(function (b) { return b.kind === 'yg' && !b.gap && px >= b.x * T + 2 && px < (b.x + b.w) * T - 2 && py >= (b.y + (b.h > 3 ? 1 : 0.6)) * T && py < (b.y + b.h) * T; }); }
  var use0 = Town.use, ground1 = Town.blockedGround, wall0 = Town.wallAt, blocked0 = Town.blocked;
  Town.use = function () { madeFor = ''; var z = use0.apply(this, arguments); if (here()) { Town.start = YING.door; } return z; };   // what counts as walled in is measured from her door, day one too
  var stops = function (x, y) { return x < 0 || y < 0 || x >= Town.OW || y >= Town.OH || STOP[Town.tile(x, y)] || (YING.shutAt && YING.shutAt(x, y)) || (Town.people || []).some(function (q) { return q.x === x && q.y === y; }); };
  Town.blockedGround = function (x, y) { return here() ? !!stops(x, y) : ground1(x, y); };
  Town.wallAt = function (x, y) { if (!here()) { return wall0 ? wall0(x, y) : false; } build(); for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (x >= b[0] && x < b[2] && y > b[1] && y < b[3]) { return true; } } return onBuilding(x, y); };
  Town.blocked = function (x, y) { if (!here()) { return blocked0(x, y); } build(); return !!(stops(x, y) || tiles[x + ',' + y] || onBuilding(x * T + 8, y * T + 9)); };
  if (window.World && World.unstick) { var un0 = World.unstick; World.unstick = function (scene, P) { if (here() && scene === 'out' && P) { build(); if (tiles[Math.floor(P.x / T) + ',' + Math.floor(P.y / T)] && World.free(scene, P.x, P.y)) { return false; } } return un0.apply(this, arguments); }; }

  /* ================= long things and evening light ================= */
  var queue0 = Town.queue, lights0 = Town.lights;
  Town.queue = function (c, t) {
    queue0.apply(this, arguments); if (!here()) { return; } var cx = View.cam[0] / T, cy = View.cam[1] / T, uw = View.UW / T, uh = View.UH / T;
    (Town.things || []).forEach(function (o) { var F = o.p && FOOT[o.p.slice(3)]; if (!F || o.hidden || F[0] < 4) { return; } if (o.x >= cx - 7 && o.x <= cx + uw + 7 && o.y >= cy - 2 && o.y <= cy + uh + 7) { return; } if (o.x + F[0] > cx - 2 && o.x < cx + uw + 2 && o.y > cy - 4 && o.y < cy + uh + 8) { Props.place(c, o, t); } });
    var pl = window.Places && Places.current(); if (YING.evening() && pl && window.Actors) { (pl.crowd || []).forEach(function (p, i) { if (p[1] > cx - 3 && p[1] < cx + uw + 3 && p[2] > cy - 2 && p[2] < cy + uh + 4) { View.queue((p[2] + 1) * T - 2, function (cc) { Actors.draw(cc, YING.sheet ? YING.sheet(p[0]) : p[0], p[1] * T + 8, p[2] * T + 14, { dir: p[3] || 'down', seed: 40 + i }); }); } }); }
  };
  Town.lights = function (c, t, isDark) {
    if (!here()) { return lights0.apply(this, arguments); } if (!isDark || !View._lm) { return; }
    (Town.B || []).forEach(function (b) { var P = PICS[picOf(b)]; if (!P) { return; } View.at(c, b.x * T, (b.y + b.h) * T); var x0 = Math.round((b.w * TS - P.w) / 2); (P.win || []).forEach(function (q) { View.glow(c, x0 + q[0] + (q[2] >> 1), -P.h + q[1] + (q[3] >> 1), Math.max(34, Math.round(q[2] * 0.8)), '216,130,50', 0.34); View.glow(c, x0 + q[0] + (q[2] >> 1), 6, Math.max(30, Math.round(q[2] * 0.7)), '190,110,40', 0.24, 16); }); (P.fire || []).forEach(function (q) { View.glow(c, x0 + q[0], -P.h + q[1], b.id === 'foundry' ? 130 : 70, b.id === 'foundry' ? '255,90,40' : '255,170,80', 0.6); }); });
    (Town.things || []).forEach(function (o) { var n = o.p && o.p.slice(3), R = LAMP[n], P = R && PICS['prop-' + n], F = FOOT[n]; if (!P || o.hidden) { return; } View.at(c, (o.x + F[0] / 2) * T, (o.y + F[1]) * T); (P.fire || []).forEach(function (q) { View.glow(c, q[0] - (P.w >> 1), q[1] - P.h, R, '255,186,96', 0.34); }); View.glow(c, 0, 0, Math.round(R * 1.35), n === 'platlamp' ? '200,176,110' : '210,130,60', 0.3, Math.round(R * 0.55)); });
    (Town.things || []).forEach(function (o) { if (o.p !== 'yg-carriage' || o.hidden) { return; } View.at(c, o.x * T, (o.y + 3) * T); PICS['prop-carriage'].win.forEach(function (q) { View.glow(c, q[0] + 8, q[1] - 90, 30, '230,190,110', 0.5); }); });
  };
  setTimeout(function () { if (window.Levels && Levels.live && Levels.live() !== 10 && !/[?&]month=10\b/.test(location.search)) { return; } Object.keys(PICS).forEach(img); }, 0);   // October only: ask for every picture at once
})();

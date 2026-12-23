/* EnglishTown: what Bianjing is made of (May, 1102; plans/05-may/build.md and look.md). Everything May has as pictures, and no
   layout: the ground letters, the river and the Rainbow Bridge, the building pictures, the things, the people's sheets, the
   lights of the night. The city itself is places/bianjing.js. All of it answers only while she is in Bianjing, so every other
   place keeps its own drawing.
   Plain script, registers window.BJ and window.BIANJING_CAST. Loads first in May's list (levels/later.js); it brings April's
   drawing kit along by itself (window.CAK: carts, wells, trees, walls), because May reuses it.

   A PICTURE LANDED? Put it in game/assets/may/ (bld-<building id>.png, prop-bj-<name>.png) and run
     python3 tools/draft/bianjing/make_art_js.py
   which writes the three lists below from the files that are really there (a thing's foot and lamps come from the json its
   drawing script writes). A building with no picture yet gets a drawn shop front from April's kit.

   BJ.here()            true while she is in Bianjing        BJ.dark()   evening or night
   BJ.day()             today, 1 to 30
   BJ.rooms[id] = 1     (bianjing-rooms.js) she can walk into this building; the others are talked to at the door
   BJ.shut(b)           true while a market stall is covered (b.days = [5, 10 ...], the days it stands open)
   BJ.BRIDGE            the bridge in numbers: which rows its deck has in each column, where its four pictures go
   Ground letters: R river, w lake (both block), e packed street, d softer earth, a cobbled path, q quay slabs, y temple yard, r pale
     slabs of the Imperial Way, m matting, B bridge deck, b small stone bridge, k wharf planks, t steps, g grass, x under a wall, h hedge */
(function () {
  'use strict';
  if (!window.Town || !window.Pix || !window.View || !window.Props) { return; }
  // April's kit: normally loaded already on the practice page; in May it is asked for here
  var me = document.currentScript && document.currentScript.getAttribute('src') || '', ver = (/\?.*$/.exec(me) || [''])[0];
  if (!window.CAK && document.readyState === 'loading') { ['changan-kinds', 'changan-props'].forEach(function (f) { document.write('<script src="places/' + f + '.js' + ver + '"><\/script>'); }); }

  /* ---------- the lists of pictures: written by tools/draft/bianjing/make_art_js.py ---------- */
  var BLD = /*BLD*/{
  "bj-books": [144,110,88,[]],
  "bj-cart": [212,184,122,[]],
  "bj-drum": [180,268,90,[[36,180,8,16],[136,180,8,16],[34,89,15,12],[132,89,15,12]]],
  "bj-hats": [144,110,88,[]],
  "bj-house1": [180,148,90,[[34,86,22,16]]],
  "bj-house2": [180,152,90,[[32,88,24,20]]],
  "bj-jelly": [144,110,88,[[14,36,14,14],[117,36,14,14]]],
  "bj-lamb": [144,110,88,[[115,37,12,17]]],
  "bj-lanterns": [144,110,88,[[16,18,18,18],[36,18,19,17],[64,18,17,19],[88,18,18,18],[114,18,14,20],[14,52,16,23],[35,52,15,18],[56,52,17,22],[79,52,19,19],[103,52,16,23],[120,52,13,13]]],
  "bj-palace": [372,194,186,[[38,110,32,28],[302,110,32,28]]],
  "bj-pepper": [144,110,88,[[21,36,12,15]]],
  "bj-plums": [144,110,88,[[22,38,14,14]]],
  "bj-rice1": [208,180,120,[[65,61,15,18],[30,70,22,11],[164,70,22,11]]],
  "bj-rice2": [208,194,120,[[21,120,15,18],[180,120,14,17],[35,73,28,12]]],
  "bj-sweets": [144,110,88,[[58,36,15,22]]],
  "bj-tea": [144,110,88,[[116,40,11,16]]],
  "bj-teashed": [208,164,120,[[17,56,15,15],[175,56,15,15],[34,147,14,8]]],
  "bj-temple": [308,226,154,[[43,122,36,38],[229,122,36,38]]],
  "bj-westgate": [276,268,122,[[53,83,13,24],[76,83,13,24],[103,83,14,24],[127,83,14,24],[155,83,13,24],[178,83,13,24],[50,81,17,14],[178,81,17,14]]],
  "bj-wine": [212,224,122,[[153,139,10,36],[173,139,10,36]]],
  "bjkitchen": [180,214,90,[[31,185,16,16],[57,185,16,16]]],
  "drhu": [180,180,90,[]],
  "goldenpool": [284,204,158,[[73,43,11,14],[91,43,11,14],[109,43,11,14],[127,43,11,14],[145,43,11,14],[163,43,11,14],[181,43,11,14],[199,43,11,14],[49,102,13,19],[223,102,13,19]]],
  "home": [148,212,90,[[112,150,12,16],[32,81,16,21],[76,80,42,22],[55,78,15,12]]],
  "incense": [180,214,90,[[29,134,34,58]]],
  "jeweller": [144,100,88,[[68,29,13,13]]],
  "nightmkt": [176,132,88,[[-2,50,18,18],[161,50,18,18],[18,49,13,19],[146,49,13,19]]],
  "robes": [180,204,90,[[32,71,5,15],[47,71,6,15],[63,71,6,15],[79,71,6,15],[95,71,5,15],[110,71,6,15],[126,71,6,15],[142,71,6,15]]],
  "sangsyard": [308,252,154,[[53,91,19,19],[237,91,19,19],[99,91,15,22],[195,91,15,22]]],
  "shadow": [176,186,88,[[41,88,94,54],[18,56,17,17],[142,56,17,17]]],
  "storyshed": [208,178,120,[[22,57,17,17],[170,57,17,17]]],
  "suns": [340,384,186,[[37,179,11,25],[58,179,12,25],[80,179,11,25],[101,179,12,25],[131,179,13,25],[154,179,14,25],[178,179,13,25],[201,179,14,25],[225,179,14,25],[257,179,8,25],[275,179,8,25],[293,179,8,25],[35,179,19,16],[287,179,19,16],[254,293,7,42],[271,293,7,42],[288,293,7,42],[305,293,7,42],[111,271,27,24],[115,192,19,16],[117,134,15,12],[235,271,27,24],[239,192,19,16],[241,134,15,12]]],
  "teahouse": [180,180,90,[[31,151,16,16]]],
  "templemkt": [176,132,88,[[143,45,15,23]]],
  "wharf": [176,172,88,[[17,60,15,15],[22,70,42,18]]]
}/*END*/;
  var PIC = /*PIC*/{
  "acrobat-ring": [164,88,5,3,2,[],[]],
  "bamboo": [94,120,2,1,0,[],[]],
  "banner-blue": [37,139,1,1,0,[],[]],
  "banner-wine": [37,123,1,1,0,[],[]],
  "barge": [226,91,7,2,0,[],[]],
  "barrow": [98,57,3,1,0,[],[]],
  "bench": [58,19,2,1,0,[],[]],
  "birds-cages": [80,85,2,1,0,[],[]],
  "boat-mastdown": [223,101,7,2,0,[],[]],
  "boat": [223,145,7,2,0,[],[]],
  "brazier": [36,45,1,1,0,[[17,10,46]],[]],
  "buckets": [70,39,2,1,0,[],[]],
  "camel": [100,80,3,1,0,[],[]],
  "cat-sack": [54,32,2,1,0,[],[]],
  "crates": [61,51,2,1,0,[],[]],
  "dragonboat": [184,66,5,1,0,[],[]],
  "dragonboat2": [184,66,5,1,0,[],[]],
  "drum-stand": [45,57,1,1,0,[],[]],
  "ducks": [57,25,1,1,1,[],[]],
  "dumplings-tray": [64,41,2,1,0,[],[]],
  "fans-rack": [76,81,2,1,0,[],[]],
  "fareboard": [62,70,2,1,0,[],[]],
  "fence": [64,32,2,1,0,[],[]],
  "fortune-table": [81,86,3,1,0,[],[]],
  "hay": [66,52,2,1,0,[],[]],
  "jars": [69,45,2,1,0,[],[]],
  "knife-stand": [107,102,3,1,0,[],[]],
  "lantern-post": [34,86,1,1,0,[[21,24,60]],[[12,13,19,22]]],
  "lantern-string": [164,95,5,1,1,[],[[23,21,16,16],[50,26,12,17],[73,27,16,16],[100,26,13,23],[124,22,17,17]]],
  "leaves-door": [27,45,1,1,1,[],[]],
  "lotus": [71,39,2,1,1,[],[]],
  "mirror-stand": [46,68,1,1,0,[],[]],
  "ox": [93,65,3,1,0,[],[]],
  "oxcart": [190,68,6,1,0,[],[]],
  "painter-table": [93,46,3,1,0,[],[]],
  "parasol-round": [106,103,1,1,0,[],[]],
  "parasol-square": [106,103,1,1,0,[],[]],
  "parrot-cage": [52,90,1,1,0,[],[]],
  "peach": [119,118,1,1,0,[],[]],
  "pine": [136,141,1,1,0,[],[]],
  "poolgate-open": [92,120,2,1,0,[],[]],
  "poolgate-shut": [92,120,2,1,0,[],[]],
  "reeds": [56,60,1,1,0,[],[]],
  "sacks": [73,40,2,1,0,[],[]],
  "sedan": [128,83,4,1,0,[],[]],
  "skiff": [97,37,3,1,0,[],[]],
  "snack-stand": [103,102,3,1,0,[],[]],
  "steamers": [44,75,1,1,0,[],[]],
  "table": [98,44,3,1,0,[],[]],
  "well": [64,74,2,1,0,[],[]],
  "willow": [120,146,1,1,0,[],[]],
  "willow2": [93,132,1,1,0,[],[]]
}/*END*/;
  var SHEETS = /*SHEETS*/["ben", "clerk", "fai", "guard", "guo", "her", "her-blue", "her-green", "him", "him-hat", "hu", "jay", "kid", "kid2", "lily", "liu", "m1", "m2", "m3", "m4", "mei", "ming", "monk", "oldbo", "player", "qiao", "qing", "sun", "w1", "w2", "w3", "wang", "ye", "zhang"]/*END*/;

  /* The things. A picture in PIC needs no line here: its foot is written beside its size. Lines here are for what floats
     (water: it rocks a little), what is drawn by code (DRAW further down), and what comes from April's kit (like).
     fw, fh: the tiles it stands on, 1 by 1 when left out; solid: false lets her walk through it. In bianjing.js a thing is
     { p: 'bj-<name>', x, y } with flip: 1 to turn it round. */
  var PROPS = {
    boat: { water: 1 }, 'boat-mastdown': { water: 1 }, barge: { water: 1 }, skiff: { water: 1 }, dragonboat: { water: 1 }, dragonboat2: { water: 1 }, ducks: { water: 1 }, lotus: { water: 1 }, reeds: { solid: false },
    willow: { tree: 1 }, willow2: { tree: 1 }, peach: { tree: 1 }, pine: { tree: 1 },
    stall: { fw: 2 }, scrolls: { fw: 2 }, bales: { fw: 2 }, wheels: { fw: 2 }, rope: { solid: false, flat: 1 }, poles: {}, crickets: {}, block: {}, lowwall: {}, 'lowwall-v': {},
    peony: { like: 'ca-peony', solid: false }, rock: { like: 'ca-rock' }, donkey: { fw: 2, like: 'ca-donkey' }, trough: { fw: 2, like: 'ca-trough' }, basket: { like: 'ca-basket' }, parcels: { like: 'ca-parcels' }, stool: { like: 'ca-stool' }, post: { like: 'ca-post' }, washing: { fw: 3, like: 'ca-washing' },
    notices: { fw: 3, like: 'ca-notices' }, incense: { like: 'ca-incense' }, bell: { fw: 2, like: 'ca-bell' }, drum: { fw: 2, like: 'ca-drum' }, wall: { like: 'ca-wall' }, 'wall-v': { like: 'ca-wall-v' }, white: { like: 'ca-white' }, gate: { solid: false, like: 'ca-gate' }
  };

  var Pix = window.Pix, View = window.View, Props = window.Props, r = Pix.r, sh = Pix.shade, h3 = Pix.hash, T = 16, TS = 32;
  var BJ = window.BJ = { rooms: {}, BLD: BLD, PIC: PIC, SHEETS: SHEETS, PROPS: PROPS };
  var here = BJ.here = function () { return Town.place === 'bianjing'; };
  var st = function () { return window.ET && ET.S && ET.S() || {}; };
  var dark = BJ.dark = function () { try { var p = window.Light && Light.phase && Light.phase(); return p === 'night' || p === 'evening'; } catch (e) { return false; } };
  BJ.day = function () { return +st().day || 1; };
  BJ.evening = function () { return st().phase === 'nap'; };   // her walk to him: the day's people are home, place.crowd is out (Bianjing never sleeps)
  BJ.shut = function (b) { return !!(b && b.days && b.days.indexOf(BJ.day()) < 0); };
  var MAY = 'assets/may/';

  /* the palette of look.md and tools/draft/bianjing/kit.py: light, base, shade, dark */
  var C = BJ.C = { K: '#2a1a12', earth: '#d0a97f', earthL: '#dfbe95', earthD: '#c19a70', rut: '#c29b71', rutD: '#af8960', soft: '#cfae84', stone: ['#d2c8b2', '#b9ad95', '#978c75', '#6a6151'], slab: ['#e8dcc0', '#d9ccae', '#c3b594', '#a39576'],
    river: ['#a9bfa6', '#7f9c8c', '#6f8c7d', '#4b665b'], grass: ['#a4c070', '#87a957', '#76984b', '#5b7c3c'], plank: ['#c99a62', '#ad7f4c', '#8c633a', '#664629'], timber: ['#a8683c', '#7f4a2a', '#5e3520', '#3f2417'], straw: ['#f2dc95', '#dcc070', '#b4964e', '#846b36'],
    red: ['#e0604a', '#c23a2e', '#962720', '#651a18'], cream: ['#fff8e6', '#f6e8c8', '#dfcba2', '#b79f74'], indigo: ['#7d92b4', '#566c92', '#3e5073', '#293650'], celadon: ['#cfe0c6', '#a8c4a6', '#81a084', '#5c7862'], plum: ['#a878a0', '#83567d', '#623f60', '#422a43'], lamp: ['#fff3b8', '#ffd76a', '#f0a63c', '#c4702a'],
    rose: ['#f0a7a0', '#dc7f7c', '#b85d60', '#874146'], mustard: ['#f3d26c', '#dcb044', '#b3872f', '#7d5d22'], wood: ['#d6a062', '#b57c46', '#8f5c32', '#653f24'], leaf: ['#7fae58', '#5b8a43', '#416a35', '#2c4b29'] };
  var K = C.K;

  /* ================= the ground ================= */
  var RANK = { m: 1, y: 2, q: 2, r: 2, b: 2, t: 2, a: 3, e: 4, d: 5, x: 5, g: 7, h: 7 };
  var FRINGE = { a: [C.soft, C.earthD], e: [C.earth, C.earthD], d: [C.soft, C.earthD], x: [C.soft, C.earthD], g: ['#7da04e', '#668a42'], h: ['#7da04e', '#668a42'] };
  var WET = { R: 1, w: 1 }, DECK = { B: 1, b: 1, k: 1 };
  function rk(l) { return RANK[l] || 0; }
  // big soft patches that cross from tile to tile, so a street is not a chequerboard
  function patches(c, x, y, X, Y, s, cols, every) {
    for (var j = -1; j < 2; j++) { for (var i = -1; i < 2; i++) { var a = x + i, b = y + j; if (h3(a, b, s) > every) { continue; }
      var cx = (a * TS + h3(a, b, s + 1) * TS) | 0, cy = (b * TS + h3(a, b, s + 2) * TS) | 0, rx = 9 + (h3(a, b, s + 3) * 16 | 0), ry = 3 + (h3(a, b, s + 4) * 6 | 0), col = cols[(h3(a, b, s + 5) * cols.length) | 0];
      for (var q = -ry; q <= ry; q += 2) { var yy = cy + q, w = Math.round(rx * Math.sqrt(1 - q * q / (ry * ry + .5))), x0 = Math.max(X, cx - w), x1 = Math.min(X + TS, cx + w); if (yy < Y || yy + 2 > Y + TS || x1 <= x0) { continue; } r(c, x0, yy, x1 - x0, 2, col); } } }
  }
  function speck(c, x, y, X, Y, n, cols, s) { for (var i = 0; i < n; i++) { var k = h3(x * 5 + i, y * 3 + s, 11); r(c, X + (h3(x * 7 + i, y, s) * 29 | 0), Y + (h3(x, y * 7 + i, s + 1) * 30 | 0), k > .6 ? 3 : 2, 1, cols[i % cols.length]); } }
  // a neighbour that lies higher (grass over earth, earth over stone) grows over this tile's edge, unevenly, corners rounded
  function over(c, x, y, X, Y, tile, me0) {
    var m = rk(me0), up = tile(x, y - 1), dn = tile(x, y + 1), lf = tile(x - 1, y), rt = tile(x + 1, y), i, n, f, k; function hi(l) { return rk(l) > m && FRINGE[l]; }
    if ((f = hi(up))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 61) * 5 | 0); r(c, X + i, Y, 2, n, f[0]); r(c, X + i, Y + n, 2, 1, f[1]); } }
    if ((f = hi(dn))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 62) * 4 | 0); r(c, X + i, Y + TS - n, 2, n, f[0]); r(c, X + i, Y + TS - n - 1, 2, 1, f[1]); } }
    if ((f = hi(lf))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X, Y + i, 63) * 5 | 0); r(c, X, Y + i, n, 2, f[0]); r(c, X + n, Y + i, 1, 2, f[1]); } }
    if ((f = hi(rt))) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X, Y + i, 64) * 5 | 0); r(c, X + TS - n, Y + i, n, 2, f[0]); r(c, X + TS - n - 1, Y + i, 1, 2, f[1]); } }
    [[up, lf, 0, 0], [up, rt, 1, 0], [dn, lf, 0, 1], [dn, rt, 1, 1]].forEach(function (q) { var a = hi(q[0]), b = hi(q[1]); if (!a || !b) { return; } for (k = 0; k < 11; k += 1) { n = 11 - k; r(c, q[2] ? X + TS - n : X, q[3] ? Y + TS - 1 - k : Y + k, n, 1, a[0]); r(c, q[2] ? X + TS - n - 1 : X + n, q[3] ? Y + TS - 1 - k : Y + k, 1, 1, a[1]); } });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { var a = hi(tile(x + q[0], y + q[1])); if (!a || hi(tile(x + q[0], y)) || hi(tile(x, y + q[1]))) { return; } for (k = 0; k < 4; k++) { n = 4 - k; r(c, q[0] > 0 ? X + TS - n : X, q[1] > 0 ? Y + TS - 1 - k : Y + k, n, 1, a[0]); } });
  }
  function earth(c, x, y, X, Y, base) {
    r(c, X, Y, TS, TS, base); patches(c, x, y, X, Y, 21, base === C.soft ? ['#d7b98f', '#c6a378', '#d3b58a'] : ['#d7b28a', '#c9a177', '#d5ae85'], .62); speck(c, x, y, X, Y, 7, [C.earthL, C.earthD, C.earthL], 31);
    var a, b; if (h3(x, y, 40) > .86) { a = X + (h3(x, y, 41) * 22 | 0) + 3; b = Y + (h3(x, y, 42) * 22 | 0) + 4; r(c, a, b + 1, 5, 2, C.stone[2]); r(c, a + 1, b, 3, 2, C.stone[0]); r(c, a, b + 3, 6, 1, C.earthD); }
  }
  function tuft(c, a, b, s) { r(c, a, b - 3, 1, 4, C.grass[3]); r(c, a + 2, b - 6, 1, 7, C.grass[2]); r(c, a + 4, b - 4, 1, 5, C.grass[1]); if (s) { r(c, a + 6, b - 2, 1, 3, C.grass[2]); } }
  function grass(c, x, y, X, Y) {
    r(c, X, Y, TS, TS, C.grass[1]); patches(c, x, y, X, Y, 51, ['#8fb05e', '#7fa151', '#93b463'], .7); var i, a, b, k;
    for (i = 0; i < 9; i++) { a = X + (h3(x * 9 + i, y, 52) * 29 | 0); b = Y + (h3(x, y * 9 + i, 53) * 26 | 0); k = i % 3; r(c, a, b + 1, 1, 3, k ? C.grass[2] : C.grass[0]); r(c, a + 1, b, 1, 4, k ? '#6f9147' : '#b2cc80'); }
    if (h3(x, y, 54) > .78) { a = X + 4 + (h3(x, y, 55) * 22 | 0); b = Y + 5 + (h3(x, y, 56) * 19 | 0); k = ['#fbf4e0', '#f3d26c', '#f0b0ac', '#c9b0d8'][(x * 3 + y) % 4]; r(c, a, b, 3, 3, k); r(c, a + 1, b + 1, 1, 1, '#c49530'); r(c, a + 1, b + 3, 1, 3, C.grass[3]); r(c, a + 6, b + 4, 2, 2, k); r(c, a + 6, b + 6, 1, 2, C.grass[3]); }
  }
  // stone laid in rows: w the length of a slab, rows of 16 px, joints shifted from row to row
  function slabs(c, x, y, X, Y, P, w, s) {
    r(c, X, Y, TS, TS, P[2]); for (var j = 0; j < 2; j++) { var row = y * 2 + j, off = (row % 2) * (w >> 1), a = Math.floor((X - off) / w) * w + off; for (; a < X + TS; a += w) { var x0 = Math.max(X, a), x1 = Math.min(X + TS, a + w - 1), k = h3(a, row, s); if (x1 <= x0) { continue; } var col = k > .72 ? sh(P[1], .1) : k > .4 ? P[1] : k > .16 ? sh(P[1], -.05) : sh(P[1], -.1);
      r(c, x0, Y + j * 16, x1 - x0, 15, col); r(c, x0, Y + j * 16, x1 - x0, 1, P[0]); if (x0 === a) { r(c, x0, Y + j * 16, 1, 15, P[0]); }
      if (k > .86 && a + 10 < X + TS && a + 4 > X) { r(c, a + 4, Y + j * 16 + 6, 5, 1, P[2]); r(c, a + 8, Y + j * 16 + 7, 3, 1, P[2]); } if (k < .1 && a > X) { r(c, a, Y + j * 16 + 11, 3, 3, C.grass[2]); r(c, a + 1, Y + j * 16 + 10, 1, 1, C.grass[1]); } } }
  }
  function ripplesStill(c, x, y, X, Y, lake) { var k = h3(x, y, 91), P = C.river; r(c, X, Y, TS, TS, lake ? '#86a798' : P[1]); patches(c, x, y, X, Y, 95, lake ? ['#7f9f90', '#8dad9e'] : ['#799686', '#86a393'], .5); if (k > .3) { r(c, X + (k * 16 | 0), Y + 6 + (h3(x, y, 92) * 20 | 0), 13, 1, P[2]); } if (k < .5) { r(c, X + (k * 34 | 0), Y + 3 + (h3(x, y, 93) * 24 | 0), 10, 1, '#94ae9d'); } }
  // the river: a stone wall with a lip where a street meets it, an earth bank with grass where the grass does
  function water(c, x, y, X, Y, tile) {
    var lake = tile(x, y) === 'w', P = C.stone, W = C.river, i, n, l; ripplesStill(c, x, y, X, Y, lake);
    var land = function (a, b) { var t = tile(a, b); return WET[t] || t === 'B' || t === 'h' && b > 43 ? '' : t; }, bank = function (t) { return t === 'g' || t === 'd' || t === 'x'; };
    if ((l = land(x, y - 1))) {
      if (l === 'b') { r(c, X, Y, TS, 13, '#3b5248'); r(c, X, Y, TS, 6, P[2]); r(c, X, Y, TS, 2, P[0]); r(c, X, Y + 6, TS, 1, K); for (i = 0; i < TS; i += 4) { r(c, X + i, Y + 13 + (h3(X + i, Y, 9) * 3 | 0), 4, 1, W[3]); } }
      else if (l === 'k') { r(c, X, Y, TS, 9, '#4b5f55'); r(c, X + 5, Y, 6, 12, K); r(c, X + 6, Y, 4, 11, C.timber[1]); r(c, X + 21, Y, 6, 12, K); r(c, X + 22, Y, 4, 11, C.timber[1]); }
      else if (bank(l)) { for (i = 0; i < TS; i += 2) { n = 8 + (h3(X + i, Y, 99) * 5 | 0); r(c, X + i, Y, 2, n, '#a07a50'); r(c, X + i, Y + 2, 2, 2, '#b58e60'); r(c, X + i, Y + n, 2, 2, W[3]); if (l === 'g') { r(c, X + i, Y, 2, 2 + (h3(X + i, Y, 98) * 5 | 0), i % 6 ? C.grass[2] : C.grass[3]); } } }
      else { r(c, X, Y, TS, 16, P[2]); r(c, X, Y, TS, 4, P[0]); r(c, X, Y + 4, TS, 1, P[3]); r(c, X, Y + 10, TS, 1, P[3]); for (i = (x * 7) % 11; i < TS; i += 15) { r(c, X + i, Y + 5, 1, 5, P[3]); r(c, X + (i + 8) % TS, Y + 11, 1, 4, P[3]); } r(c, X, Y + 5, TS, 1, P[1]); r(c, X, Y + 14, TS, 2, '#5c7564'); r(c, X, Y + 16, TS, 3, W[3]); for (i = 0; i < TS; i += 6) { if (h3(X + i, Y, 97) > .45) { r(c, X + i, Y + 20, 5, 1, W[0]); } } }
    }
    if ((l = land(x, y + 1))) {
      if (l === 'b') { r(c, X, Y + TS - 7, TS, 7, P[2]); r(c, X, Y + TS - 7, TS, 2, P[0]); r(c, X, Y + TS - 8, TS, 1, K); }
      else if (l === 'k') { r(c, X, Y + TS - 4, TS, 4, C.plank[2]); r(c, X, Y + TS - 5, TS, 1, K); [6, 22].forEach(function (a) { r(c, X + a, Y + TS - 12, 7, 12, K); r(c, X + a + 1, Y + TS - 11, 5, 11, C.timber[1]); r(c, X + a + 1, Y + TS - 11, 5, 2, C.wood[0]); }); }
      else if (bank(l)) { for (i = 0; i < TS; i += 2) { n = 2 + (h3(X + i, Y, 96) * 5 | 0); r(c, X + i, Y + TS - n, 2, n, l === 'g' ? C.grass[2] : '#b58e60'); r(c, X + i, Y + TS - n - 1, 2, 1, W[0]); } }
      else { r(c, X, Y + TS - 5, TS, 5, P[0]); r(c, X, Y + TS - 6, TS, 1, P[3]); r(c, X, Y + TS - 2, TS, 2, P[1]); for (i = (x * 9) % 17; i < TS; i += 17) { r(c, X + i, Y + TS - 5, 1, 5, P[2]); } }
    }
    [[-1, 0], [1, 1]].forEach(function (q) {
      if (!(l = land(x + q[0], y))) { return; } var e = q[1];
      if (l === 'b') { return; }
      if (bank(l) || l === 'k' && 0) { for (i = 0; i < TS; i += 2) { n = 3 + (h3(X + e, Y + i, 94) * 5 | 0); r(c, e ? X + TS - n : X, Y + i, n, 2, l === 'g' ? (i % 6 ? C.grass[2] : C.grass[3]) : '#a07a50'); r(c, e ? X + TS - n - 2 : X + n, Y + i, 2, 2, W[3]); } }
      else { r(c, e ? X + TS - 7 : X, Y, 7, TS, P[1]); r(c, e ? X + TS - 7 : X + 4, Y, 3, TS, e ? P[0] : P[2]); r(c, e ? X + TS - 8 : X + 7, Y, 1, TS, P[3]); r(c, e ? X + TS - 10 : X + 8, Y, 2, TS, W[3]); for (i = (y * 9) % 13; i < TS; i += 15) { r(c, e ? X + TS - 7 : X, Y + i, 7, 1, P[3]); } }
    });
  }
  function boards(c, x, y, X, Y, tile, vert) { var P = C.plank, i, k; r(c, X, Y, TS, TS, P[1]); for (i = 0; i < 4; i++) { k = h3(vert ? x * 4 + i : x >> 1, vert ? y >> 1 : y * 4 + i, 94); var col = k > .66 ? sh(P[1], .08) : k > .33 ? P[1] : sh(P[1], -.08); if (vert) { r(c, X + i * 8, Y, 7, TS, col); r(c, X + i * 8, Y, 1, TS, P[0]); r(c, X + i * 8 + 7, Y, 1, TS, P[3]); } else { r(c, X, Y + i * 8, TS, 7, col); r(c, X, Y + i * 8, TS, 1, P[0]); r(c, X, Y + i * 8 + 7, TS, 1, P[3]); if ((x + i) % 3 === 0) { r(c, X + (k * 20 | 0), Y + i * 8, 1, 8, P[3]); } } } if (h3(x, y, 77) > .7) { r(c, X + 6 + (h3(x, y, 78) * 12 | 0), Y + 10, 4, 2, P[2]); } }
  var MY = {
    e: function (c, x, y, X, Y, tile) { earth(c, x, y, X, Y, C.earth); over(c, x, y, X, Y, tile, 'e'); },
    d: function (c, x, y, X, Y, tile) { earth(c, x, y, X, Y, C.soft); if (h3(x, y, 43) > .8) { tuft(c, X + 5 + (h3(x, y, 44) * 18 | 0), Y + 12 + (h3(x, y, 45) * 16 | 0), 1); } over(c, x, y, X, Y, tile, 'd'); },
    a: function (c, x, y, X, Y, tile) { r(c, X, Y, TS, TS, C.earthD); for (var j = 0; j < 4; j++) { for (var i = 0; i < 3; i++) { var k = h3(x * 3 + i, y * 4 + j, 71), a = X + i * 11 + (j % 2) * 4 - 1, w = Math.min(9, X + TS - a); if (w > 3) { r(c, Math.max(X, a), Y + j * 8 + 1, w, 6, k > .5 ? C.stone[1] : '#c2b499'); r(c, Math.max(X, a), Y + j * 8 + 1, w, 1, C.stone[0]); r(c, Math.max(X, a), Y + j * 8 + 6, w, 1, C.stone[2]); } } } over(c, x, y, X, Y, tile, 'a'); },
    q: function (c, x, y, X, Y, tile) { slabs(c, x, y, X, Y, C.stone, 32, 81); over(c, x, y, X, Y, tile, 'q'); },
    y: function (c, x, y, X, Y, tile) { slabs(c, x, y, X, Y, ['#ddd3bb', '#c8bda3', '#aba086', '#8a7f68'], 24, 83); over(c, x, y, X, Y, tile, 'y'); },
    r: function (c, x, y, X, Y, tile) { slabs(c, x, y, X, Y, C.slab, 48, 85); over(c, x, y, X, Y, tile, 'r'); },
    m: function (c, x, y, X, Y, tile) { var P = C.straw, i, j; r(c, X, Y, TS, TS, '#d6b873'); for (j = 0; j < 8; j++) { for (i = 0; i < 4; i++) { r(c, X + i * 8 + (j % 2 ? 4 : 0) - (j % 2 && i === 3 ? 0 : 0), Y + j * 4, Math.min(7, TS - i * 8 - (j % 2 ? 4 : 0)), 3, (i + j) % 3 ? '#dcc07c' : '#cfb06a'); } } for (j = 3; j < TS; j += 4) { r(c, X, Y + j, TS, 1, '#c2a25e'); }
      var no = function (a, b) { return tile(a, b) !== 'm'; }, ed = [[no(x, y - 1), 0, 0, TS, 5], [no(x, y + 1), 0, TS - 5, TS, 5], [no(x - 1, y), 0, 0, 5, TS], [no(x + 1, y), TS - 5, 0, 5, TS]]; ed.forEach(function (q) { if (!q[0]) { return; } r(c, X + q[1], Y + q[2], q[3], q[4], C.earth); }); ed.forEach(function (q, n) { if (!q[0]) { return; } var L = n < 2; r(c, X + q[1] + (L ? 0 : n === 2 ? 3 : 0), Y + q[2] + (L ? (n ? 0 : 3) : 0), L ? TS : 2, L ? 2 : TS, P[3]); }); },
    g: grass, h: grass,
    x: function (c, x, y, X, Y) { earth(c, x, y, X, Y, C.soft); },
    t: function (c, x, y, X, Y) { for (var j = 0; j < 4; j++) { r(c, X, Y + j * 8, TS, 8, C.stone[1]); r(c, X, Y + j * 8, TS, 2, C.stone[0]); r(c, X, Y + j * 8 + 6, TS, 2, C.stone[3]); } },
    k: function (c, x, y, X, Y, tile) { boards(c, x, y, X, Y, tile, true); },
    B: function (c, x, y, X, Y, tile) { if (x >= 32 && x <= 43) { water(c, x, y, X, Y, tile); } else { slabs(c, x, y, X, Y, C.stone, 32, 81); } },
    // a small stone bridge: a flat deck, a low wall along both sides
    b: function (c, x, y, X, Y, tile) { slabs(c, x, y, X, Y, C.slab, 32, 87); var P = C.stone; if (tile(x, y - 1) !== 'b') { r(c, X, Y - 6, TS, 15, K); r(c, X, Y - 5, TS, 8, P[0]); r(c, X, Y + 3, TS, 5, P[2]); r(c, X, Y + 9, TS, 2, 'rgba(42,26,18,.25)'); } if (tile(x, y + 1) !== 'b') { r(c, X, Y + TS - 13, TS, 13, K); r(c, X, Y + TS - 12, TS, 7, P[0]); r(c, X, Y + TS - 5, TS, 5, P[2]); } },
    R: water, w: water
  };
  BJ.ground = MY;
  var G = Town.groundExtra = Town.groundExtra || {};
  Object.keys(MY).forEach(function (l) { var own = Object.getOwnPropertyDescriptor(G, l), get = own && own.get; Object.defineProperty(G, l, { configurable: true, enumerable: true, get: function () { return here() ? MY[l] : get ? get.call(G) : own ? own.value : undefined; }, set: function (v) { own = { value: v }; get = null; } }); });
  if (Town.BLOCK_TILES) { Town.BLOCK_TILES.add('R'); }

  /* what is painted once over the finished ground: cart ruts along the streets (place.ruts, lists of tile points), fallen petals */
  function curve(pts, f) { var P = pts.map(function (p) { return [p[0] * TS, p[1] * TS]; }), i, t, n; for (i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; n = Math.max(1, Math.hypot(d[0] - b[0], d[1] - b[1]) / 2 | 0); for (t = 0; t < n; t++) { var u = t / n, u2 = u * u, u3 = u2 * u, q = [0, 1].map(function (k) { return .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u3); }); f(q[0], q[1], d[0] - b[0], d[1] - b[1], i * 100 + t); } } }
  var extra0 = Town.paintExtra; Town.paintExtra = function (c, tile) {
    if (!here()) { return extra0 && extra0.apply(this, arguments); } var pl = window.Places && Places.current && Places.current() || {};
    (pl.ruts || []).forEach(function (line, k) { curve(line, function (x, y, dx, dy, n) { var L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; [-10, 10].forEach(function (o, s) { var a = Math.round(x + nx * o), b = Math.round(y + ny * o), l = tile(a >> 5, b >> 5); if ((l !== 'e' && l !== 'd') || h3(n >> 3, k * 2 + s, 73) > .86) { return; } var flat = Math.abs(dx) > Math.abs(dy); r(c, a, b, flat ? 3 : 5, flat ? 5 : 3, C.rut); r(c, a, b, flat ? 3 : 1, flat ? 1 : 3, C.rutD); if (flat) { r(c, a, b + 5, 3, 1, C.earthL); } else { r(c, a + 5, b, 1, 3, C.earthL); } }); }); });
    (pl.things || []).forEach(function (o) { if (!/peach$/.test(o.p)) { return; } for (var i = 0; i < 16; i++) { var a = o.x * TS - 26 + (h3(o.x, i, 3) * 84 | 0), b = o.y * TS + (h3(i, o.y, 4) * 52 | 0); if (!WET[tile(a >> 5, b >> 5)]) { r(c, a, b, i % 3 ? 2 : 3, 2, i % 2 ? '#f6b9bf' : '#fbdcdc'); } } });
  };

  /* ---------- the Rainbow Bridge and the moving water ---------- */
  var BR = BJ.BRIDGE = { deck: { 29: [36, 40], 30: [35, 39], 31: [34, 38], 32: [33, 37], 33: [33, 37], 34: [33, 37], 35: [32, 36], 36: [32, 36], 37: [32, 36], 38: [32, 36], 39: [32, 36], 40: [32, 36], 41: [33, 37], 42: [33, 37], 43: [33, 37], 44: [34, 38], 45: [35, 39], 46: [36, 40] },
    back: [899, 981, 632, 332], front: [921, 1141, 591, 200], under: [1030, 1220, 367, 138], mirror: [1030, 1341, 373, 99], sortRow: 41, lamps: [[926, 1081], [948, 1081], [1484, 1081], [1506, 1081], [926, 1223], [948, 1223], [1484, 1223], [1506, 1223]],
    blocked: [[29, 35], [46, 35], [29, 41], [46, 41], [30, 34], [30, 40], [31, 33], [31, 39], [31, 40], [44, 33], [44, 39], [44, 40], [45, 34], [45, 40]] };
  function inView(x, y, w, h) { var a = x - View.cam[0] * 2, b = y - View.cam[1] * 2; return a < View.UW * 2 && b < View.UH * 2 && a + w > 0 && b + h > 0; }
  function lay(c, n) { var q = BR[n]; if (!inView(q[0], q[1], q[2], q[3])) { return; } var im = View.img(MAY + 'bridge-' + n + '.png'); if (im) { View.at(c, q[0] / 2, q[1] / 2); c.drawImage(im, 0, 0); } }
  // pale lines that slide along and fade, and at night the lamps' light on the water
  function flow(c, t) {
    var cx = View.cam[0], cy = View.cam[1], x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1, x, y, i, still = View.still && View.still(), nt = dark(); View.world(c);
    for (y = y0; y < y0 + View.UH / T + 3; y++) { for (x = x0; x < x0 + View.UW / T + 3; x++) { var l = Town.tile(x, y); if (!WET[l] && !(l === 'B' && x > 31 && x < 44)) { continue; }
      for (i = 0; i < 2; i++) { var k = h3(x, y, 110 + i), s = still ? .5 : (t * (l === 'w' ? .1 : .17) + k * 7) % 1, a = Math.sin(s * Math.PI); if (k < .3 || a < .12) { continue; } var len = 3 + k * 6, xx = x * T + (h3(y, x, 112 + i) * 8) + s * (l === 'w' ? 3 : 9), yy = y * T + 4 + (h3(x, y, 114 + i) * 11 | 0); if (!WET[Town.tile(Math.floor((xx + len) / T), y)]) { continue; } c.fillStyle = nt ? 'rgba(170,196,214,' + (.3 * a).toFixed(2) + ')' : 'rgba(224,236,214,' + (.55 * a).toFixed(2) + ')'; c.fillRect(Math.round(xx * 2) / 2, yy, Math.round(len * 2) / 2, .5); if (k > .75) { c.fillRect(Math.round(xx * 2) / 2 + 2, yy + 1, Math.round(len) / 2, .5); } } } }
    if (!nt) { return; } ((window.Places && Places.current && Places.current() || {}).shine || []).forEach(function (q, n) { if (!inView(q[0] * TS - 40, q[1] * TS, 80, 80)) { return; } for (i = 0; i < 9; i++) { var w = Math.round((9 - i) * 1.5 + Math.sin(t * 2.2 + i * 1.7 + n) * 3) + 3; c.fillStyle = 'rgba(' + (q[2] ? '240,110,80,' : '255,206,120,') + (.5 - i * .045).toFixed(2) + ')'; c.fillRect(q[0] * T + 8 - w / 2 + Math.round(Math.sin(t * 1.4 + i + n) * 2) / 2, q[1] * T + 4 + i * 3.5, w, 1); } });
  }
  var ground0 = Town.drawGround; Town.drawGround = function (c, t) { ground0.apply(this, arguments); if (!here()) { return; } flow(c, t || 0); lay(c, 'mirror'); lay(c, 'under'); lay(c, 'back'); View.world(c); };
  var queue0 = Town.queue; Town.queue = function (c, t) { queue0.apply(this, arguments); if (!here()) { return; } var q = BR.front; if (inView(q[0], q[1], q[2], q[3])) { View.queue((BR.sortRow + 1) * T, function (cc) { lay(cc, 'front'); }); }
    if (BJ.evening() && window.Actors) { ((window.Places && Places.current && Places.current() || {}).crowd || []).forEach(function (p, i) { if (inView(p[1] * TS - 30, p[2] * TS - 70, 90, 110)) { View.queue((p[2] + 1) * T - 2, function (cc) { Actors.draw(cc, BJ.sheet(p[0]), p[1] * T + 8, p[2] * T + 14, { dir: p[3] || 'down', seed: 40 + i }); }); } }); } };

  /* ================= buildings =================
     A picture stands with its door on the door tile. Until it is here: a shop front from April's kit. The seller of a stall
     stands between its back wall and its counter: [person, x in the picture, the row where the counter's
     goods begin]; with 0 for the row she or he stands in front, at that end of the counter. */
  var KEEPER = { jeweller: ['guo', 72, 58], 'bj-lamb': ['m2', 74, 58], 'bj-jelly': ['w1', 72, 58], 'bj-plums': ['w3', 40, 62], 'bj-sweets': ['w2', 100, 64], 'bj-pepper': ['m1', 72, 60], 'bj-tea': ['m2', 62, 60], 'bj-lanterns': ['kid', 24, 0], 'bj-books': ['m3', 60, 66], 'bj-hats': ['m1', 104, 62] };
  BJ.KEEPER = KEEPER;
  var LIKE = { house: ['bj-house1', 'bj-house2', 'home', 'bjkitchen'], barracks: ['bj-rice1', 'bj-rice2', 'wharf'], drumtower: ['bj-drum'], hall: ['bj-temple', 'goldenpool'], citygate: ['bj-palace', 'bj-westgate'], pavilion: ['storyshed'], cloth: ['bj-teashed', 'jeweller', 'bj-books', 'bj-hats', 'bj-lamb', 'bj-jelly', 'bj-plums', 'bj-sweets', 'bj-pepper', 'bj-lanterns', 'bj-tea'] };
  function likeOf(id) { for (var k in LIKE) { if (LIKE[k].indexOf(id) >= 0) { return k; } } return 'shop'; }
  var fileOf = function (id) { return MAY + 'bld-' + id + '.png'; };
  var doorX = function (b) { return (b.dx - b.x) * TS + 16; };
  function leftOf(b, S) { return doorX(b) - S[2] + (b.off || 0); }
  function codeFront(c, b, lit) { var CAK = window.CAK; if (!CAK) { return Town.drawBuilding(c, b, false, 0); } var q = Object.assign({}, b, { ca: likeOf(b.id), kind: 'stall', h: Math.min(b.h, likeOf(b.id) === 'citygate' ? 5 : b.h), goods: b.goods || 'tea', cloth: b.cloth || '#e4d4b4', col: undefined }), W = b.w * TS;
    CAK.put(c, CAK.pic('may:' + b.id + (lit ? '*' : ''), W + 80, 330 + b.h * TS + 30, 40, 330 + b.h * TS, function (k) { CAK.building(k, q, lit); })); }
  // a covered stall: matting let down over the counter and tied, and a plain board
  function cover(c, x, y, w, h) { var P = C.straw, i; r(c, x, y, w, h, K); r(c, x + 1, y + 1, w - 2, h - 2, P[1]); for (i = 5; i < h - 2; i += 5) { r(c, x + 1, y + i, w - 2, 1, P[2]); } for (i = 0; i < w * h / 90; i++) { r(c, x + 3 + (h3(i, w, 5) * (w - 12) | 0), y + 2 + (h3(i, w, 6) * (h - 6) | 0), 5, 1, i % 2 ? P[0] : P[2]); } [.12, .5, .88].forEach(function (f) { var a = x + Math.round(w * f); r(c, a - 1, y, 3, h, P[3]); r(c, a - 1, y, 1, h, P[0]); }); r(c, x, y + (h >> 1), w, 3, '#6b4a2c'); r(c, x, y + (h >> 1), w, 1, '#a97b4c');
    var m = x + (w >> 1), n = y + (h >> 1) - 9; r(c, m - 20, n, 40, 17, K); r(c, m - 19, n + 1, 38, 15, C.wood[1]); r(c, m - 18, n + 2, 36, 13, C.cream[1]); View.pixText(c, 'CLOSED', m, n + 9, 1, '#8a2a1e'); }
  function draw(c, b, glow, t) {
    var S = BLD[b.id], im = S && View.img(fileOf(b.id)), lit = dark(), day = !BJ.shut(b); if (!im) { if (!S || View.imgBad(fileOf(b.id))) { codeFront(c, b, lit); } return mark(c, b, glow, 150); }
    var L = leftOf(b, S), w = S[0], h = S[1], k = KEEPER[b.id];
    r(c, L + 5, -2, w - 8, 5, 'rgba(42,26,18,.22)'); c.drawImage(im, L, -h);
    if (!day) { cover(c, L + 9, -h + Math.round(h * .33), w - 18, Math.round(h * .67) - 4); }
    else if (k && window.Actors) { var who = BJ.sheet(k[0]), wh = Actors.WHO[who]; if (wh && !k[2]) { Actors.draw(c, who, b.x * T + (L + k[1]) / 2, (b.y + b.h) * T + 5, { dir: 'down', seed: b.x }); View.at(c, b.x * T, (b.y + b.h) * T); } else if (wh) { c.save(); c.beginPath(); c.rect(L + k[1] - 26, -h + 24, 52, k[2] - 24); c.clip(); Actors.draw(c, who, b.x * T + (L + k[1]) / 2, (b.y + b.h) * T - (h - k[2]) / 2 + 17, { dir: 'down', seed: b.x + b.y, noShadow: true }); c.restore(); View.at(c, b.x * T, (b.y + b.h) * T); } }
    if (lit && day) { var on = Town.isOpen && b.id !== 'home' && !b.late && !Town.isOpen(b) ? .16 : .36; c.save(); c.globalCompositeOperation = 'lighter'; S[3].forEach(function (q) { c.fillStyle = 'rgba(255,186,90,' + on + ')'; c.fillRect(L + q[0], -h + q[1], q[2], q[3]); c.fillStyle = 'rgba(255,220,150,' + (on * .6).toFixed(2) + ')'; c.fillRect(L + q[0] + 2, -h + q[1] + Math.round(q[3] * .45), q[2] - 4, Math.round(q[3] * .55) - 2); }); c.restore(); }
    if (day && b.open && BJ.day() >= 25) { leaves(c, doorX(b) + (h < 140 ? -Math.round(w * .36) : 27), h < 140 ? -h + 40 : -46); }
    mark(c, b, glow, h);
  }
  // day 25 on: a bundle of green leaves tied with a red cord beside every door
  function leaves(c, x, y) { var im = PIC['leaves-door'] && View.img(MAY + 'prop-bj-leaves-door.png'); if (im) { c.drawImage(im, x - 13, y - 10); } }
  function mark(c, b, glow, h) { if (!glow) { return; } var y = -Math.min(b.mark || 84, h + 8), x = doorX(b); r(c, x - 20, y, 40, 5, K); r(c, x - 19, y + 1, 38, 3, '#f6cf4a'); r(c, x - 19, y + 1, 38, 1, '#fff0a8'); }
  var DR = Town.drawers = Town.drawers || {}; DR.bj = draw;
  // the place file marks its buildings with bj: 1; one without a room is a 'stall' for the game (she talks at the door)
  Object.defineProperty(DR, 'stall', { configurable: true, enumerable: true, get: (function () { var was = Object.getOwnPropertyDescriptor(DR, 'stall'), v = was && was.value; BJ._stall = function (f) { v = f; }; return function () { return function (c, b, g, t) { return b.bj ? draw(c, b, g, t) : v ? v(c, b, g, t) : Town.drawBuilding(c, b, g, t); }; }; })(), set: function (f) { BJ._stall(f); } });
  var art0 = Town.art; Town.art = function (b) { return b && b.bj ? null : art0(b); };   // January's paintings go by the same ids

  /* ---------- the light of the evening ----------
     The engine makes one light map for the whole place; here every lamp, window and stall in the city is put on it. */
  var lights0 = Town.lights; Town.lights = function (c, t, dk) {
    if (!here()) { return lights0.apply(this, arguments); }
    if (!View._lm) { return lights0.apply(this, arguments); }
    Town.things.forEach(function (o) { Props.light(c, o, t, dk); }); if (!dk) { return; }
    BR.lamps.forEach(function (q, i) { if (i % 2) { return; } View.at(c, q[0] / 2 + 5, q[1] / 2); View.glow(c, 0, 12, 66, '255,190,110', .5, 74); });
    Town.B.forEach(function (b) { if (!b.bj || BJ.shut(b)) { return; } View.at(c, b.x * T, (b.y + b.h) * T); var S = BLD[b.id], x = doorX(b), stall = b.h <= 5 && b.w <= 5 && (!S || S[1] < 140);
      if (S) { var L = leftOf(b, S); // one soft light over a stall or a whole row of windows, not one ring for each (many rings make a pattern of circles)
      if (stall) { View.glow(c, L + S[0] / 2, -30, 112, '255,196,120', .6, 78); return; }
        var rowsOf = {}; S[3].forEach(function (q) { var k = Math.round((q[1] + q[3] / 2) / 44); (rowsOf[k] = rowsOf[k] || []).push(q); }); Object.keys(rowsOf).forEach(function (k) { var a = 1e9, z = -1e9, y = 0, n = rowsOf[k].length; rowsOf[k].forEach(function (q) { a = Math.min(a, q[0]); z = Math.max(z, q[0] + q[2]); y += (q[1] + q[3] / 2) / n; }); View.glow(c, L + (a + z) / 2, -S[1] + y, (z - a) / 2 + 24, '255,190,110', .46, 34); }); }
      if (b.open) { View.glow(c, x, -14, 66, '255,200,125', .45, 52); } });
  };

  /* ================= things ================= */
  function stillPic(key, w, h, ox, oy, fn) { var p = cache[key]; if (!p) { p = cache[key] = { cv: document.createElement('canvas'), ox: ox, oy: oy }; p.cv.width = w; p.cv.height = h; var k = p.cv.getContext('2d'); k.translate(ox, oy); fn(k); } return p; } var cache = {};
  function table(c, x, y, w, cloth) { var P = cloth; r(c, x, y - 27, w, 27, K); r(c, x + 1, y - 26, w - 2, 9, C.wood[1]); r(c, x + 1, y - 26, w - 2, 1, C.wood[0]); if (P) { r(c, x + 1, y - 17, w - 2, 15, P[1]); r(c, x + 1, y - 17, w - 2, 2, P[0]); for (var i = 7; i < w - 3; i += 9) { r(c, x + i, y - 15, 1, 13, P[2]); } r(c, x + 1, y - 3, w - 2, 1, P[2]); } else { r(c, x + 1, y - 17, w - 2, 2, C.wood[3]); r(c, x + 5, y - 15, w - 10, 15, 'rgba(42,26,18,.9)'); r(c, x + 1, y - 15, 5, 14, C.wood[2]); r(c, x + w - 6, y - 15, 5, 14, C.wood[2]); } }
  var GOODS = {
    fruit: function (c, y) { [[10, ['#e8956a', '#f2b48a']], [28, ['#a8c060', '#c4d884']], [46, ['#83567d', '#a878a0']]].forEach(function (q) { r(c, q[0], y - 5, 15, 7, K); r(c, q[0] + 1, y - 4, 13, 5, C.wood[1]); [[1, -9], [6, -10], [10, -8], [4, -13]].forEach(function (p) { r(c, q[0] + p[0] - 1, y + p[1] - 1, 6, 6, K); r(c, q[0] + p[0], y + p[1], 4, 4, q[1][0]); r(c, q[0] + p[0], y + p[1], 2, 2, q[1][1]); }); }); },
    buns: function (c, y) { [10, 36].forEach(function (x) { r(c, x, y - 12, 20, 13, K); r(c, x + 1, y - 11, 18, 11, C.straw[2]); r(c, x + 1, y - 11, 18, 2, C.straw[0]); r(c, x + 1, y - 5, 18, 1, C.straw[3]); [3, 9, 14].forEach(function (a) { r(c, x + a - 1, y - 17, 6, 6, K); r(c, x + a, y - 16, 4, 5, '#fff8e6'); }); }); r(c, 57, y - 6, 6, 7, K); r(c, 58, y - 5, 4, 5, C.celadon[1]); },
    fans: function (c, y) { [[13, C.rose], [27, C.celadon], [41, C.mustard], [55, C.indigo]].forEach(function (q) { Pix.disc(c, q[0], y - 12, 7, K); Pix.disc(c, q[0], y - 12, 6, q[1][1]); r(c, q[0] - 3, y - 15, 3, 2, q[1][0]); r(c, q[0], y - 5, 2, 7, C.wood[2]); r(c, q[0] - 1, y - 12, 4, 1, '#fff8e6'); }); },
    pots: function (c, y) { [[9, C.celadon, 10], [22, C.indigo, 14], [38, C.celadon, 13], [53, C.plum, 9]].forEach(function (q) { var h = q[2]; r(c, q[0], y - h, 12, h + 1, K); r(c, q[0] + 1, y - h + 1, 10, h - 1, q[1][1]); r(c, q[0] + 2, y - h + 1, 2, h - 2, q[1][0]); r(c, q[0] + 9, y - h + 1, 2, h - 1, q[1][2]); r(c, q[0] + 3, y - h - 3, 6, 4, K); r(c, q[0] + 4, y - h - 2, 4, 3, q[1][1]); }); },
    cloth: function (c, y) { [C.plum, C.celadon, C.indigo, C.rose, C.mustard].forEach(function (P, i) { var x = 8 + i * 10; r(c, x, y - 14 + i % 2 * 3, 9, 15 - i % 2 * 3, K); r(c, x + 1, y - 13 + i % 2 * 3, 7, 13 - i % 2 * 3, P[1]); r(c, x + 1, y - 13 + i % 2 * 3, 2, 13 - i % 2 * 3, P[0]); r(c, x + 1, y - 8, 7, 1, P[2]); }); },
    fish: function (c, y) { [8, 26, 44].forEach(function (x, i) { r(c, x, y - 4, 16, 6, K); r(c, x + 1, y - 3, 14, 4, C.straw[1]); r(c, x + 2, y - 8, 11, 5, K); r(c, x + 3, y - 7, 9, 3, i % 2 ? '#c98a70' : '#9fb0a8'); r(c, x + 12, y - 9, 3, 7, K); r(c, x + 12, y - 8, 2, 5, '#8a9c94'); r(c, x + 4, y - 7, 1, 1, K); }); },
    flowers: function (c, y) { [9, 25, 41, 53].forEach(function (x, i) { r(c, x, y - 7, 11, 8, K); r(c, x + 1, y - 6, 9, 6, C.wood[1]); var P = [C.rose, C.mustard, C.plum, C.cream][i]; [[0, -14], [5, -16], [3, -11], [8, -12]].forEach(function (p) { r(c, x + p[0] - 1, y + p[1] - 1, 6, 6, C.leaf[3]); r(c, x + p[0], y + p[1], 4, 4, P[1]); r(c, x + p[0], y + p[1], 2, 2, P[0]); }); }); },
    toys: function (c, y) { [[10, C.red], [24, C.mustard], [38, C.indigo], [52, C.celadon]].forEach(function (q, i) { r(c, q[0] + 4, y - 10, 2, 11, K); if (i % 2) { Pix.disc(c, q[0] + 5, y - 13, 6, K); Pix.disc(c, q[0] + 5, y - 13, 5, q[1][1]); r(c, q[0] + 2, y - 16, 3, 2, q[1][0]); } else { r(c, q[0], y - 19, 11, 11, K); r(c, q[0] + 1, y - 18, 4, 4, q[1][0]); r(c, q[0] + 6, y - 18, 4, 4, q[1][1]); r(c, q[0] + 1, y - 13, 4, 4, q[1][1]); r(c, q[0] + 6, y - 13, 4, 4, q[1][0]); } }); },
    tea: function (c, y) { r(c, 9, y - 16, 20, 17, K); r(c, 10, y - 15, 18, 15, '#5a4a40'); r(c, 10, y - 15, 4, 15, '#8a7666'); r(c, 7, y - 18, 24, 4, K); r(c, 8, y - 17, 22, 2, '#7a6656'); [36, 46, 56].forEach(function (x) { r(c, x, y - 6, 8, 7, K); r(c, x + 1, y - 5, 6, 3, '#4b4652'); r(c, x + 2, y - 5, 4, 1, '#cfe0c6'); }); }
  };
  var GOODNAMES = Object.keys(GOODS);
  var DRAW = {
    // a market stall: a table of goods under a matting parasol (the parasol is a picture, the table is drawn). goods: a name in GOODS
    stall: function (c, w, o, lit) {
      var x = w >> 1, v = GOODS[o.goods] ? o.goods : GOODNAMES[(o.x * 5 + o.y * 3) % GOODNAMES.length], Q = [C.indigo, C.plum, C.celadon, C.rose, C.mustard][(o.x + o.y * 2) % 5], n = 'parasol-' + ((o.x + o.y) % 2 ? 'round' : 'square'), S = PIC[n], im = S && View.img(MAY + 'prop-bj-' + n + '.png'); if (S && !im) { return 'wait'; }
      if (im) { c.drawImage(im, x - (S[0] >> 1), -S[1] - 6); } table(c, 3, 0, w - 6, Q); GOODS[v](c, -26);
    },
    // Master Zhang's painted scrolls, or a book seller's, standing against a low rack
    scrolls: function (c, w) { r(c, 1, -30, w - 2, 30, K); r(c, 2, -29, w - 4, 27, C.wood[2]); r(c, 2, -29, w - 4, 2, C.wood[0]); r(c, 4, -26, w - 8, 22, C.wood[3]); [[7, 13], [24, 15], [43, 13]].forEach(function (q, i) { r(c, q[0], -28, q[1], 22, K); r(c, q[0] + 1, -27, q[1] - 2, 20, '#f7ebcf'); r(c, q[0] + 1, -27, q[1] - 2, 1, C.wood[1]); r(c, q[0] + 3, -21, q[1] - 7, 4 + i, ['#b85d60', '#7f9c8c', '#7a6a58'][i]); r(c, q[0] + 2, -14, q[1] - 5, 1, '#9a8a74'); r(c, q[0] + 3, -11, q[1] - 8, 1, '#9a8a74'); }); },
    bales: function (c, w) { [[2, 0], [23, 0], [44, 0], [12, -16], [33, -16], [22, -32]].forEach(function (q) { var x = q[0], y = q[1]; r(c, x, y - 17, 20, 17, K); r(c, x + 1, y - 16, 18, 15, C.straw[1]); r(c, x + 1, y - 16, 18, 4, C.straw[0]); r(c, x + 1, y - 4, 18, 3, C.straw[2]); r(c, x + 5, y - 16, 2, 15, C.straw[3]); r(c, x + 13, y - 16, 2, 15, C.straw[3]); }); },
    // cart wheels leaning at the cart maker's
    wheels: function (c) { [[17, 16], [44, 13]].forEach(function (q) { var R = q[1], cy = -R - 1, i, d, a; Pix.disc(c, q[0], cy, R, K); Pix.disc(c, q[0], cy, R - 1, C.wood[1]); Pix.disc(c, q[0], cy, R - 4, K); Pix.disc(c, q[0], cy, R - 5, C.earthD); for (i = 0; i < 4; i++) { a = i * .785; for (d = 5 - R; d < R - 4; d++) { r(c, Math.round(q[0] + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 2, 2, C.wood[2]); } } Pix.disc(c, q[0], cy, 3, K); Pix.disc(c, q[0], cy, 2, C.wood[0]); }); },
    rope: function (c) { Pix.ellipse(c, 16, -14, 13, 7, K); Pix.ellipse(c, 16, -15, 12, 6, C.straw[2]); Pix.ellipse(c, 16, -15, 8, 4, C.straw[1]); Pix.ellipse(c, 16, -15, 4, 2, C.plank[2]); },
    // the acrobats' long poles in their stand
    poles: function (c) { [[4, -118, C.red], [12, -132, C.mustard], [20, -110, C.celadon], [27, -124, C.indigo]].forEach(function (q) { r(c, q[0], q[1], 4, -q[1], K); r(c, q[0] + 1, q[1] + 1, 2, -q[1] - 1, C.straw[1]); for (var y = q[1] + 10; y < -8; y += 22) { r(c, q[0] + 1, y, 2, 6, q[2][1]); } }); r(c, 0, -46, 32, 5, K); r(c, 1, -45, 30, 3, C.wood[1]); r(c, 0, -5, 32, 5, K); r(c, 1, -4, 30, 3, C.wood[2]); },
    // a low white garden wall with a grey tiled top: along (w tiles), and going up the map (one tile each, end: 1 for the last)
    lowwall: function (c, w) { var i; r(c, 0, -42, w, 42, K); r(c, 0, -29, w, 24, '#efe4cc'); r(c, 0, -29, w, 4, '#cdbd9c'); r(c, 0, -9, w, 4, '#ddcfb2'); r(c, 0, -5, w, 4, C.stone[2]); r(c, 0, -5, w, 1, C.stone[0]); for (i = 9; i < w; i += 23) { r(c, i, -21 + i % 3 * 4, 7, 1, '#ddcfb2'); }
      r(c, 0, -41, w, 11, '#6d6b69'); r(c, 0, -41, w, 2, '#a09d97'); for (i = 0; i < w; i += 8) { r(c, i, -39, 1, 9, '#4a4846'); r(c, i + 1, -39, 2, 8, '#8a8782'); r(c, i + 1, -31, 6, 1, '#4a4846'); } r(c, 0, -30, w, 1, K); },
    'lowwall-v': function (c, w, o) { var i, h = 32 + (o.end ? 0 : 6); r(c, 6, -42, 20, h, K); r(c, 7, -42, 18, h, '#6d6b69'); r(c, 14, -42, 4, h, '#a09d97'); r(c, 17, -42, 1, h, '#4a4846'); for (i = 1; i < h; i += 7) { r(c, 7, -42 + i, 7, 1, '#4a4846'); r(c, 18, -42 + i, 7, 1, '#4a4846'); r(c, 7, -41 + i, 7, 1, '#8a8782'); } if (o.end) { r(c, 8, -11, 16, 11, K); r(c, 9, -11, 14, 9, '#efe4cc'); r(c, 9, -11, 14, 2, '#cdbd9c'); r(c, 9, -4, 14, 3, C.stone[2]); } },
    crickets: function (c) { r(c, 2, -14, 28, 14, K); r(c, 3, -13, 26, 12, C.wood[1]); r(c, 3, -13, 26, 1, C.wood[0]); [3, 12, 21].forEach(function (x) { r(c, x, -24, 8, 11, K); r(c, x + 1, -23, 6, 9, C.straw[1]); r(c, x + 3, -23, 1, 9, C.straw[3]); r(c, x + 5, -23, 1, 9, C.straw[3]); }); }
  };
  var bob = function (o, t) { return View.still && View.still() ? 0 : Math.round(Math.sin((t || 0) * 1.2 + o.x * 1.7)); };
  // an ordinary picture is drawn by Props.place itself; one that floats, is turned round or has lamps to light is drawn here
  Object.keys(PIC).forEach(function (n) { if (!PROPS[n]) { PROPS[n] = {}; } });
  Object.keys(PROPS).forEach(function (n) {
    var P = PROPS[n], S = PIC[n], d = { fw: S ? S[2] : P.fw || 1, fh: S ? S[3] : P.fh || 1, solid: P.solid === false ? false : S ? !S[4] : true, flat: S ? S[4] === 2 : !!P.flat, oval: P.tree ? .3 : 0 };
    var april = function () { return P.like && Props.defs[P.like]; }, file = MAY + 'prop-bj-' + n + '.png';
    d.draw = function (c, w, h, o, t) {
      if (o.hidden) { return; }
      if (S) {
        var im = View.img(file); if (!im) { return; } var y = P.water ? bob(o, t) : 0, L = (w >> 1) - (S[0] >> 1);
        if (P.water && S[1] > 30) { r(c, L + 10, -5 - (n === 'skiff' ? 0 : 1), S[0] - 20, 6, 'rgba(40,62,54,.34)'); }
        if (o.flip) { c.save(); c.translate(L + S[0], 0); c.scale(-1, 1); c.drawImage(im, 0, -S[1] + y); c.restore(); } else { c.drawImage(im, L, -S[1] + y); }
        if (S[6].length && dark()) { c.save(); c.globalCompositeOperation = 'lighter'; S[6].forEach(function (q) { c.fillStyle = 'rgba(255,176,80,.34)'; c.fillRect(L + q[0] + 3, -S[1] + q[1] + 3, q[2] - 6, q[3] - 9); c.fillStyle = 'rgba(255,226,150,.3)'; c.fillRect(L + q[0] + 4, -S[1] + q[1] + 4, q[2] - 8, q[3] - 9); }); c.restore(); }
        return;
      }
      if (DRAW[n]) { var lit = dark(), key = n + ':' + w + ':' + (o.goods || '') + (o.end || '') + ':' + o.x % 15 + ',' + o.y % 15, p = cache[key], wait; if (!p) { p = stillPic(key, w + 120, h + 200, 60, h + 180, function (k) { wait = DRAW[n](k, w, o, lit); }); if (wait) { delete cache[key]; return; } } c.drawImage(p.cv, -p.ox, -p.oy); return; }
      var a = april(); if (a) { a.draw(c, w, h, o, t); }
    };
    d.light = function (c, w, h, o, t, dk) {
      if (!dk) { return; } if (S) { var L = (w >> 1) - (S[0] >> 1), F = o.flip ? S[0] : 0; S[5].forEach(function (q) { View.glow(c, L + Math.abs(F - q[0]), q[1] - S[1], q[2], '255,190,110', .55); View.glow(c, L + Math.abs(F - q[0]), 0, q[2], '255,190,110', .32, q[2] * .45); }); if (S[6].length && !S[5].length) { View.glow(c, w / 2, -46, 104, '255,190,110', .62, 74); } return; }
      if (n === 'stall') { View.glow(c, w / 2, -44, 56, '255,196,120', .42); View.glow(c, w / 2, 6, 54, '255,196,120', .24, 26); return; } var a = april(); if (a && a.light) { a.light(c, w, h, o, t, dk); }
    };
    d.shadow = P.water || d.flat || P.solid === false || /^lowwall|^lantern-string/.test(n) ? false : function (c, w, h, o) { var a = !S && !DRAW[n] && april(); if (a) { if (a.shadow === false) { return; } if (a.shadow) { return a.shadow(c, w, h, o); } } View.oval(c, w / 2 + 6, -3, Math.max(13, (S ? S[0] : w) * .4), P.tree ? 13 : 7, .24); };
    if (n === 'block') { d.draw = function () { }; d.shadow = false; }
    Props.def('bj-' + n, d);
  });

  /* ================= the people =================
     The id is the sheet's name (assets/characters/char-song-<id>-walk.png, made by tools/costume.py). `voice` is the key of the
     recorded lines: the same people as in January, in Song dress, and while she is in Bianjing that voice shows the Song picture.
     People of the crowd have keys of their own ('bjw1' ...), so a woman in the street never talks with Mrs Mei's face. */
  var W = window.BIANJING_CAST = { people: {
    sun: { name: 'Madam Sun', face: 'fong', voice: 'fong', like: 'tang-motherluo' }, oldbo: { name: 'Old Bo', face: 'bo', voice: 'unclebo', like: 'tang-zhou' }, ben: { name: 'Young Ben', voice: 'ben', like: 'tang-jay' }, ye: { name: 'Mistress Ye', face: 'yip', voice: 'yip', like: 'tang-gongsun' }, mei: { name: 'Mrs Mei', face: 'may', voice: 'may', like: 'tang-kiteyu' },
    guo: { name: 'Mr Guo', face: 'kwok', voice: 'kwok', like: 'tang-guo' }, liu: { name: 'Grandpa Liu', face: 'lau', voice: 'lau', like: 'tang-liu' }, lily: { name: 'Lily', face: 'lily', voice: 'lily', like: 'tang-ladywei' }, jay: { name: 'Jay', voice: 'tam', like: 'tang-jay' }, fai: { name: 'Fai', voice: 'fai', like: 'tang-10' }, hu: { name: 'Dr Hu', voice: 'amy', like: 'tang-dran' },
    zhang: { name: 'Master Zhang', face: 'ho', voice: 'ho', like: 'tang-gatelau' }, qing: { name: 'Qingzhao', voice: 'coco', like: 'tang-coco' }, ming: { name: 'Mingcheng', voice: 'bjming', like: 'tang-6' }, qiao: { name: 'Old Qiao', face: 'chan', voice: 'chan', like: 'tang-qiao' }, wang: { name: 'Old Wang', face: 'wu', voice: 'wu', like: 'tang-5' }, clerk: { name: 'The boat clerk', voice: 'wong', like: 'tang-gatelau' },
    monk: { name: 'The monk', voice: 'bjmonk', like: 'tang-monk' }, guard: { name: 'A guard', voice: 'bjguard', like: 'tang-soldier' }, player: { name: 'An opera player', voice: 'bjplayer', like: 'tang-gongsun' }, kid: { name: 'A child', voice: 'bjkid', like: 'tang-kidb' }, kid2: { name: 'A little girl', voice: 'bjkid2', like: 'tang-kidg' },
    w1: { name: 'A woman', voice: 'bjw1', like: 'tang-1' }, w2: { name: 'A shopper', voice: 'bjw2', like: 'tang-2' }, w3: { name: 'A neighbour', voice: 'bjw3', like: 'tang-3' }, m1: { name: 'A merchant', voice: 'bjm1', like: 'tang-8' }, m2: { name: 'A porter', voice: 'bjm2', like: 'tang-4' }, m3: { name: 'A scholar', voice: 'bjm3', like: 'tang-6' }, m4: { name: 'A boatman', voice: 'bjm4', like: 'tang-9' }
  }, outfits: ['her', 'him', 'her-green', 'her-blue', 'him-hat'] };
  var BASE = { ben: 'barista', sun: 'grandma', oldbo: 'waiter', ye: 'boutique-owner', mei: 'may', lily: 'passer-lily', kid: 'passer-bo', kid2: 'passer-bo', monk: 'passer-lee', liu: 'passer-lee' };
  // BJ.sheet('sun') -> the sheet to draw: her Song one, else somebody of April's, else a townsperson
  BJ.sheet = function (id) { if (SHEETS.indexOf(id) >= 0) { return 'song-' + id; } var p = W.people[id], a = p && p.like; return a && window.Actors && Actors.WHO[a] ? a : BASE[id] || 'clerk'; };
  if (window.Actors && Actors.world) {
    Actors.world(5, SHEETS.map(function (s) { return 'song-' + s; }));
    Object.keys(W.people).concat(W.outfits).forEach(function (id) { if (SHEETS.indexOf(id) < 0 && W.people[id]) { Actors.world(5, [W.people[id].like]); } });
    ['kid', 'kid2'].forEach(function (k) { var q = Actors.WHO['song-' + k]; if (q) { q.up = 13; } });
  }
  Object.keys(W.people).forEach(function (id) { W.people[id].art = BJ.sheet(id); });
  W.street = ['w1', 'w2', 'w3', 'm1', 'm2', 'm3', 'm4', 'kid', 'kid2', 'guard', 'monk'].map(BJ.sheet);
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) { Object.keys(W.people).forEach(function (id) { var p = W.people[id], v = p.voice, old = CAST[v], mine = { name: p.name, art: p.art }; Object.defineProperty(CAST, v, { configurable: true, enumerable: true, get: function () { return here() || !old ? mine : old; }, set: function (q) { old = q; } }); }); }

  /* ---------- the town map (M) and the round one in the corner: the real city, made small ---------- */
  var city = {}, cityKey = function () { return (dark() ? 'n' : 'd') + BJ.day(); }; BJ.city = function () {
    var key = cityKey(); if (city.key === key) { return city.cv; } if (!here() || !BJ.ready()) { return null; }
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), a = document.createElement('canvas'), k = a.getContext('2d'), cam = [View.cam[0], View.cam[1]], i, j; cv.width = cv.naturalWidth = 1280; cv.height = cv.naturalHeight = 720; a.width = 640; a.height = 360; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; k.imageSmoothingEnabled = false;
    try { for (j = 0; j < 4; j++) { for (i = 0; i < 4; i++) { View.setCam(i * 320, j * 180); Town.drawGround(k, 0); Town.queue(k, 0); View.flush(k); c.drawImage(a, i * 320, j * 180, 320, 180); } } } finally { View.setCam(cam[0], cam[1]); }
    city = { key: key, cv: cv }; return cv; };
  // are the pictures of the city here? (asks for them all the first time)
  BJ.ready = function () { var ok = true; Object.keys(BLD).forEach(function (id) { if (!View.img(fileOf(id)) && !View.imgBad(fileOf(id))) { ok = false; } }); ['back', 'front', 'under', 'mirror'].forEach(function (n) { if (!View.img(MAY + 'bridge-' + n + '.png')) { ok = false; } }); return ok; };
  window.addEventListener('load', function () { var TM = window.TownMap; if (!TM || !TM.paint) { return; } var paint = TM.paint, painted = TM.painted;
    TM.painted = function (p) { var d = p && p.id === 'bianjing' && here() ? BJ.city() : null; return d ? { day: d, night: null } : painted.apply(this, arguments); };
    TM.paint = function () { var q = paint.apply(this, arguments), d = here() && q && q.cv && BJ.city(); if (d) { q.bj = city.key; var c = q.cv.getContext('2d'); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(d, 0, 0, q.cv.width, q.cv.height); c.restore(); } return q; };
    // the map keeps its picture; ask for a new one when the city's pictures have loaded, and when the day or the light changes
    var plan = TM.plan; TM.plan = function (k) { var q = plan.apply(this, arguments); if (here() && q && q.bj !== cityKey() && BJ.ready()) { q.partial = true; q = plan.apply(this, arguments); } return q; }; });
})();

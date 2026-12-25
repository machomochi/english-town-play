/* EnglishTown: what The Crossing is made of (November, plans/11-november/map.md): the grand hotel in the snow where every
   railway line ends. Floors, walls, snow and rails, drawn by code at the world's own size (32 px a tile), plus the same
   materials as backdrops for November's mini-games, so the map and the games look like one place.
   Plain script, registers window.CX. Loads first in November's list (levels/later.js), before the-crossing-props-*.js,
   the-crossing.js and the mini-games. Needs js/core/view.js, props.js, town.js.

   Ground letters (Places.grid takes any string): 'cx-' + a floor name, or 'cxw-' + a wall kind.
     floors   carpet wood marble tile stone snow path ice kitchen     (she walks on them)
     blocked  rail (tracks), drift (deep snow), void (outside the building)
     walls    green (lobby, returns, guest floors, offices: the hotel's own deep green), cream (dining room, clinic), marble (bank),
              brick (luggage hall, kitchen), glass (platform side), stone (the outside front); wood and rose are spare
   A wall is as thick as you lay it. The two lowest wall tiles above a floor show its face (64 px: panels below, paper
   above); wall tiles above those, and walls with no floor under them, show their dark top. So a wall she sees from the
   front is 3 tiles tall (1 top + 2 face), a wall beside her or below her is 1 tile thick.

   CX.C                      the palette (plans/11-november/look.md: brass, deep green, burgundy, cream and sage marble)
   CX.floor(c,name,X,Y,x,y,get)   one floor tile (get(x,y) = the letter there, optional)
   CX.wall(c,kind,X,Y,w,h,x0)     a wall face w by h px with its foot at Y+h; x0 = where its pattern starts
   CX.draw(c,id,x,y,o,t)     a prop (Props.defs) in the current transform, bottom-left corner at x, y (px)
   CX.room(c,o)              a backdrop W x H px: {W,H, wall, wallH, floor, x0, things:[{p,x,y,...}], t}
   CX.isWall(letter) */
(function () {
  'use strict';
  var Pix = window.Pix, View = window.View; if (!Pix || !View) { return; }
  var r = Pix.r, sh = Pix.shade, h3 = Pix.hash, TS = 32;
  var CX = {}; window.CX = CX;
  var C = CX.C = { ink: '#2a1a12', red: '#781b29', redD: '#4c0e13', redL: '#9c3340', gold: '#c99130', goldL: '#f6cf4e', goldD: '#82592d',
    wood: '#6b3f26', woodL: '#8f5a36', woodD: '#472716', dark: '#2c1a18', cream: '#f7e9ce', creamD: '#e6d3ab', green: '#23584b', greenD: '#1a4838', greenL: '#3a7463',
    rose: '#b9675f', roseD: '#96483f', marble: '#eeddc4', marbleD: '#d3c0a4', marbleG: '#8ea493', brick: '#9a5b45', brickD: '#7b4534', brickL: '#b57358',
    snow: '#eef3f7', snowS: '#cfe0ea', snowD: '#a9c9d9', ice: '#b8dcee', iceL: '#e4f6fc', stone: '#a8a49e', stoneL: '#c4c0b8', stoneD: '#7f7b78', brass: '#c9953a', lamp: '#ffd98a' };
  CX.isWall = function (t) { return typeof t === 'string' && t.slice(0, 4) === 'cxw-'; };

  /* ---------- floors ---------- */
  function px(c, seed, x, y, X, Y, n, w, h, cols) { for (var i = 0; i < n; i++) { r(c, X + (h3(x * 9 + i, y, seed) * (TS - w) | 0), Y + (h3(x, y * 9 + i, seed + 1) * (TS - h) | 0), w, h, cols[i % cols.length]); } }
  var F = {
    // deep red carpet with a small gold flower, and a gold border where it ends
    carpet: function (c, X, Y, x, y, get) {
      r(c, X, Y, TS, TS, C.red); var i;
      for (i = 0; i < 4; i++) { r(c, X, Y + i * 8 + 3, TS, 1, sh(C.red, -0.07)); }
      if ((x + y) % 2 === 0) { r(c, X + 15, Y + 11, 2, 10, C.goldD); r(c, X + 11, Y + 15, 10, 2, C.goldD); r(c, X + 14, Y + 14, 4, 4, C.gold); r(c, X + 13, Y + 13, 1, 1, C.goldD); r(c, X + 18, Y + 13, 1, 1, C.goldD); r(c, X + 13, Y + 18, 1, 1, C.goldD); r(c, X + 18, Y + 18, 1, 1, C.goldD); }
      else { r(c, X + 15, Y + 15, 2, 2, C.redL); r(c, X + 15, Y + 12, 2, 1, C.redD); r(c, X + 15, Y + 19, 2, 1, C.redD); r(c, X + 12, Y + 15, 1, 2, C.redD); r(c, X + 19, Y + 15, 1, 2, C.redD); }
      if (!get) { return; }
      var on = function (a, b) { return get(a, b) === 'cx-carpet'; }, L = !on(x - 1, y), R = !on(x + 1, y), T = !on(x, y - 1), B = !on(x, y + 1);
      if (L) { r(c, X, Y, 6, TS, C.redD); r(c, X + 2, Y, 2, TS, C.gold); } if (R) { r(c, X + TS - 6, Y, 6, TS, C.redD); r(c, X + TS - 4, Y, 2, TS, C.gold); }
      if (T) { r(c, X, Y, TS, 6, C.redD); r(c, X + (L ? 2 : 0), Y + 2, TS - (L ? 2 : 0) - (R ? 2 : 0), 2, C.gold); } if (B) { r(c, X, Y + TS - 6, TS, 6, C.redD); r(c, X + (L ? 2 : 0), Y + TS - 4, TS - (L ? 2 : 0) - (R ? 2 : 0), 2, C.gold); }
      if (L && !T) { r(c, X + 2, Y, 2, TS, C.gold); } if (R && !T) { r(c, X + TS - 4, Y, 2, TS, C.gold); }
    },
    // dark polished boards, long, laid left to right
    wood: function (c, X, Y, x, y) {
      for (var j = 0; j < 4; j++) { var k = h3((x + (j % 2 ? 1 : 0)) >> 1, y * 4 + j, 31), b = k > 0.66 ? '#7d4c2e' : k > 0.33 ? '#734528' : '#694024';
        r(c, X, Y + j * 8, TS, 8, b); r(c, X, Y + j * 8, TS, 1, sh(b, 0.13)); r(c, X, Y + j * 8 + 7, TS, 1, '#4a2a18');
        if ((x + (j % 2)) % 2 === 0) { r(c, X, Y + j * 8, 1, 8, '#4a2a18'); } r(c, X + (h3(x, y * 4 + j, 32) * 20 | 0) + 4, Y + j * 8 + 3, 6, 1, sh(b, -0.12)); }
    },
    // cream and sage marble squares, a faint vein
    marble: function (c, X, Y, x, y) {
      for (var j = 0; j < 2; j++) { for (var i = 0; i < 2; i++) { var a = (i + j) % 2 ? C.marble : C.marbleG, q = X + i * 16, w = Y + j * 16; r(c, q, w, 16, 16, a); r(c, q, w, 16, 1, sh(a, 0.35)); r(c, q, w + 15, 16, 1, sh(a, -0.16)); r(c, q + 15, w, 1, 16, sh(a, -0.1));
        if (h3(x * 2 + i, y * 2 + j, 33) > 0.6) { r(c, q + 3, w + 5, 4, 1, sh(a, -0.12)); r(c, q + 7, w + 6, 3, 1, sh(a, -0.12)); r(c, q + 10, w + 7, 2, 1, sh(a, -0.12)); } } }
    },
    // pale small tiles (clinic, wash corners)
    tile: function (c, X, Y, x, y) { for (var j = 0; j < 4; j++) { for (var i = 0; i < 4; i++) { var a = (i + j + x + y) % 7 === 0 ? '#cfe3dc' : '#eef3ee'; r(c, X + i * 8, Y + j * 8, 8, 8, '#c5cfca'); r(c, X + i * 8, Y + j * 8, 7, 7, a); r(c, X + i * 8, Y + j * 8, 7, 1, '#ffffff'); } } },
    // kitchen: black and white, a little worn
    kitchen: function (c, X, Y) { for (var j = 0; j < 2; j++) { for (var i = 0; i < 2; i++) { var a = (i + j) % 2 ? '#e9e2d2' : '#5b5550'; r(c, X + i * 16, Y + j * 16, 16, 16, a); r(c, X + i * 16, Y + j * 16, 16, 1, sh(a, 0.2)); r(c, X + i * 16, Y + j * 16 + 15, 16, 1, sh(a, -0.2)); } } },
    // platform and yard slabs with a dusting of snow; a yellow line and a step where the rails are
    stone: function (c, X, Y, x, y, get) {
      var off = (y % 2) * 16; r(c, X, Y, TS, TS, '#b9b8b6'); r(c, X, Y, TS, 1, '#d6d6d4'); r(c, X, Y + TS - 1, TS, 1, '#8f8f92'); r(c, X + ((off + 15) % TS), Y, 1, TS, '#8f8f92');
      px(c, 34, x, y, X, Y, 4, 2, 1, ['#a4a4a6', '#cdced0']); if (h3(x, y, 35) > 0.55) { r(c, X + (h3(x, y, 36) * 18 | 0), Y + (h3(x, y, 37) * 22 | 0), 10, 3, C.snow); r(c, X + (h3(x, y, 36) * 18 | 0) + 2, Y + (h3(x, y, 37) * 22 | 0) - 1, 6, 5, C.snow); }
      if (get && get(x, y + 1) === 'cx-rail') { r(c, X, Y + 20, TS, 3, '#f1d15a'); r(c, X, Y + 24, TS, 8, '#8f8f92'); r(c, X, Y + 24, TS, 1, '#e6e6e4'); }
    },
    // untouched snow, blue in its hollows
    snow: function (c, X, Y, x, y, get) { r(c, X, Y, TS, TS, C.snow); px(c, 38, x, y, X, Y, 4, 5, 1, [C.snowS, '#ffffff']); if (h3(x, y, 40) > 0.7) { r(c, X + 6, Y + 18, 14, 2, C.snowS); r(c, X + 9, Y + 20, 8, 1, C.snowS); r(c, X + 6, Y + 16, 14, 2, '#ffffff'); }
      if (get && get(x, y + 1) === 'cx-path') { r(c, X, Y + TS - 3, TS, 3, C.snowS); } if (get && get(x, y - 1) === 'cx-path') { r(c, X, Y, TS, 2, '#ffffff'); r(c, X, Y - 2, TS, 2, C.snowD); } },
    // the trodden way: greyer snow with footprints and the paving showing through
    path: function (c, X, Y, x, y) { r(c, X, Y, TS, TS, '#d3dfe9'); px(c, 41, x, y, X, Y, 5, 6, 2, ['#c2d0dd', '#dfe9f1']); if (h3(x, y, 43) > 0.45) { var a = X + 5 + (h3(x, y, 44) * 14 | 0), b = Y + 5 + (h3(x, y, 45) * 14 | 0); r(c, a, b, 3, 5, '#a9bccd'); r(c, a + 6, b + 5, 3, 5, '#a9bccd'); } if (h3(x, y, 46) > 0.75) { r(c, X + 12, Y + 20, 9, 5, '#b3b5b8'); r(c, X + 12, Y + 20, 9, 1, '#cfd1d3'); } },
    // ice she can slide on
    ice: function (c, X, Y, x, y) { r(c, X, Y, TS, TS, C.ice); r(c, X, Y, TS, 10, '#c4e4f2'); if (h3(x, y, 47) > 0.4) { var a = X + (h3(x, y, 48) * 14 | 0), b = Y + 6 + (h3(x, y, 49) * 14 | 0), i; for (i = 0; i < 6; i++) { r(c, a + i * 2, b + 6 - i, 3, 1, C.iceL); } } if (h3(x, y, 50) > 0.8) { r(c, X + 6, Y + 22, 12, 1, '#8dbbd4'); r(c, X + 14, Y + 23, 1, 4, '#8dbbd4'); } },
    // tracks: two rails on sleepers, running left to right, snow between them
    rail: function (c, X, Y, x, y) { r(c, X, Y, TS, TS, '#6d6a70'); px(c, 51, x, y, X, Y, 9, 3, 2, ['#5a575e', '#807d84', '#8f8c93']); r(c, X + 3, Y + 3, 9, 26, '#4c3022'); r(c, X + 3, Y + 3, 9, 1, '#6b4430'); r(c, X + 19, Y + 3, 9, 26, '#4c3022'); r(c, X + 19, Y + 3, 9, 1, '#6b4430');
      if (h3(x, y, 52) > 0.35) { r(c, X + 12, Y + 12, 7, 6, C.snow); r(c, X + 13, Y + 18, 6, 1, C.snowD); } r(c, X, Y + 7, TS, 4, '#3a3a42'); r(c, X, Y + 7, TS, 1, '#c9ccd6'); r(c, X, Y + 22, TS, 4, '#3a3a42'); r(c, X, Y + 22, TS, 1, '#c9ccd6'); },
    // a drift taller than a person: a rounded bank with a blue foot
    drift: function (c, X, Y, x, y, get) { r(c, X, Y, TS, TS, '#f4f9fd'); px(c, 53, x, y, X, Y, 4, 7, 2, [C.snowS, '#ffffff']); if (get && get(x, y + 1) !== 'cx-drift') { r(c, X, Y + 12, TS, 20, C.snowS); for (var i = 0; i < TS; i += 4) { var k = (h3(x * 8 + i, y, 54) * 6 | 0); r(c, X + i, Y + 8 + k, 4, 8, '#f4f9fd'); r(c, X + i, Y + 28, 4, 4, C.snowD); } } },
    // outside the building: the dark behind everything
    void: function (c, X, Y) { r(c, X, Y, TS, TS, '#1d1216'); }
  };
  CX.floors = F;
  CX.floor = function (c, name, X, Y, x, y, get) { (F[name] || F.wood)(c, X, Y, x | 0, y | 0, get); };

  /* ---------- walls ----------
     h px tall with the foot at Y + h. Panels (the lowest 26 px of every 64), a rail, paper above, a cornice at the top. */
  var W = {
    cream: { paper: C.cream, mark: C.creamD, panel: C.green, rail: C.gold }, rose: { paper: '#c9756a', mark: '#b7655b', panel: '#5b3120', rail: C.gold },
    green: { paper: C.green, mark: '#2b6455', panel: '#5a2c28', rail: C.gold }, wood: { paper: '#e3d3ae', mark: '#d2c095', panel: '#5d3a24', rail: C.woodL },
    marble: { paper: '#f1e6d2', mark: '#e0d0b4', panel: C.greenD, rail: C.goldL }, brick: { brick: 1 }, stone: { stone: 1 }, glass: { glass: 1 }
  };
  CX.walls = W;
  CX.wall = function (c, kind, X, Y, w, h, x0) {
    var k = W[kind] || W.cream, i, j, base = Y + h, ox = x0 == null ? X : x0, m = function (a, n) { return ((a % n) + n) % n; };
    c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip();
    if (k.brick) { r(c, X, Y, w, h, C.brick); for (j = 0; j < h; j += 8) { r(c, X, base - j - 1, w, 1, C.brickD); for (i = X - m(X - ox + (j / 8 % 2) * 8, 16); i < X + w; i += 16) { r(c, i, base - j - 8, 1, 7, C.brickD); if (h3(i - ox, j, 60) > 0.7) { r(c, i + 1, base - j - 8, 15, 7, h3(i - ox, j, 61) > 0.5 ? C.brickL : '#8c503c'); } } } r(c, X, base - 7, w, 7, '#5b3a2e'); r(c, X, base - 8, w, 1, C.brickL); }
    else if (k.stone) { r(c, X, Y, w, h, C.stone); for (j = 0; j < h; j += 16) { r(c, X, base - j - 1, w, 1, C.stoneD); for (i = X - m(X - ox + (j / 16 % 2) * 16, 32); i < X + w; i += 32) { r(c, i, base - j - 16, 1, 15, C.stoneD); r(c, i + 1, base - j - 16, 31, 1, C.stoneL); } } r(c, X, base - 6, w, 6, C.snow); r(c, X, base - 7, w, 1, '#ffffff'); }
    else if (k.glass) { r(c, X, Y, w, h, '#24333f'); for (i = X - m(X - ox, 16); i < X + w; i += 16) { r(c, i + 1, Y + 4, 15, h - 22, '#8fb7cf'); r(c, i + 1, Y + 4, 15, (h - 22) / 2, '#a9cfe2'); r(c, i + 3, Y + 8, 2, h - 36, '#d8edf6'); r(c, i, Y, 1, h, '#1a2730'); } r(c, X, Y + 4 + (h - 22) / 2, w, 2, '#24333f'); r(c, X, base - 18, w, 18, '#3b4d5a'); r(c, X, base - 18, w, 1, '#6d8796'); }
    else {
      r(c, X, Y, w, h, k.paper); for (i = X - m(X - ox, 16); i < X + w; i += 16) { r(c, i + 7, Y, 2, h, k.mark); for (j = 0; j < h; j += 16) { r(c, i, base - 40 - j, 2, 2, k.mark); r(c, i - 1, base - 39 - j, 4, 1, k.mark); } }
      r(c, X, base - 26, w, 26, k.panel); r(c, X, base - 28, w, 2, k.rail); r(c, X, base - 26, w, 1, sh(k.panel, -0.35));
      for (i = X - m(X - ox, 32); i < X + w; i += 32) { r(c, i + 3, base - 22, 26, 15, sh(k.panel, -0.22)); r(c, i + 4, base - 21, 24, 13, sh(k.panel, 0.08)); r(c, i + 4, base - 21, 24, 1, sh(k.panel, 0.25)); r(c, i + 4, base - 9, 24, 1, sh(k.panel, -0.15)); }
      r(c, X, base - 4, w, 4, sh(k.panel, -0.4)); r(c, X, Y, w, 4, sh(k.panel, -0.1)); r(c, X, Y + 4, w, 1, k.rail); r(c, X, Y + 5, w, 2, 'rgba(30,16,20,.25)');
    }
    c.restore();
  };

  /* ---------- ground letters for the map ---------- */
  var G = window.Town && Town.groundExtra ? Town.groundExtra : (window.Town ? (Town.groundExtra = {}) : {});
  // the soft dark a wall throws on the floor below it, and beside it on its right
  function lean(c, X, Y, x, y, get) { if (CX.isWall(get(x, y - 1))) { r(c, X, Y, TS, 5, 'rgba(24,10,20,.34)'); r(c, X, Y + 5, TS, 5, 'rgba(24,10,20,.16)'); } if (CX.isWall(get(x - 1, y))) { r(c, X, Y, 5, TS, 'rgba(24,10,20,.22)'); } }
  Object.keys(F).forEach(function (n) { G['cx-' + n] = function (c, x, y, X, Y, tile) { F[n](c, X, Y, x, y, tile); lean(c, X, Y, x, y, tile); }; });
  function wallTile(c, x, y, X, Y, tile) {
    var w1 = CX.isWall(tile(x, y + 1)), w2 = CX.isWall(tile(x, y + 2)), kind = tile(x, y).slice(4);
    if (!w1) { c.save(); c.beginPath(); c.rect(X, Y, TS, TS); c.clip(); CX.wall(c, kind, X, Y - TS, TS, 64, 0); c.restore(); return; }
    if (!w2 && tile(x, y + 1) !== undefined) { c.save(); c.beginPath(); c.rect(X, Y, TS, TS); c.clip(); CX.wall(c, tile(x, y + 1).slice(4), X, Y, TS, 64, 0); c.restore(); return; }
    // the top of the wall, dark, with a lit edge where it ends
    var out = kind === 'stone' || kind === 'glass', t = out ? C.snow : '#2b1a1c'; r(c, X, Y, TS, TS, t); if (out) { px(c, 57, x, y, X, Y, 3, 6, 1, [C.snowS, '#ffffff']); }
    var e = out ? C.snowD : '#5a2c28', op = function (a, b) { return !CX.isWall(tile(a, b)); };
    if (op(x - 1, y)) { r(c, X, Y, 3, TS, e); r(c, X, Y, 1, TS, C.ink); } if (op(x + 1, y)) { r(c, X + TS - 3, Y, 3, TS, e); r(c, X + TS - 1, Y, 1, TS, C.ink); } if (op(x, y - 1)) { r(c, X, Y, TS, 3, e); r(c, X, Y, TS, 1, C.ink); }
  }
  Object.keys(W).forEach(function (n) { G['cxw-' + n] = wallTile; if (window.Town && Town.BLOCK_TILES) { Town.BLOCK_TILES.add('cxw-' + n); } });
  if (window.Town && Town.BLOCK_TILES) { ['cx-rail', 'cx-drift', 'cx-void'].forEach(function (n) { Town.BLOCK_TILES.add(n); }); }

  /* ---------- props and backdrops ---------- */
  CX.draw = function (c, id, x, y, o, t) { var d = window.Props && Props.defs[id]; if (!d) { return false; } o = o || {}; c.save(); c.translate(Math.round(x), Math.round(y)); try { d.draw(c, (o.w || d.fw) * TS, (o.h || d.fh) * TS, o, t || 0); } catch (e) { View.err && View.err(e); } c.restore(); return true; };
  // a game's room at 1x: a wall with its foot at wallH, the floor below it, then things by their feet (x = left, y = foot)
  CX.room = function (c, o) {
    var Wd = o.W || 640, H = o.H || 480, wh = o.wallH == null ? 128 : o.wallH, x, y, fl = 'cx-' + (o.floor || 'carpet'), get = function (a, b) { return b < 0 ? 'cxw-cream' : fl; };
    if (wh > 0) { CX.wall(c, o.wall || 'cream', 0, 0, Wd, wh, o.x0 || 0); }
    for (y = 0; wh + y * TS < H; y++) { for (x = 0; x * TS < Wd; x++) { F[o.floor || 'carpet'](c, x * TS, wh + y * TS, x, y, get); } }
    if (wh > 0) { r(c, 0, wh, Wd, 5, 'rgba(24,10,20,.34)'); r(c, 0, wh + 5, Wd, 5, 'rgba(24,10,20,.16)'); }
    (o.things || []).slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (q) { CX.draw(c, q.p, q.x, q.y, q, o.t); });
  };
})();

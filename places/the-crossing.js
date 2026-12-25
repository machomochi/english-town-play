/* EnglishTown: The Crossing (November's place; plans/11-november/map.md, look.md, november-build.md). 80 by 45 tiles: a grand
   hotel in the snow where every railway line ends, nearly all of it one open indoor map. The Lobby is in the middle.

       y  0-13   Dining Room (and the kitchen, the yard) | Guest Floors | The Offices (switchboard, clinic, the Manager)
       y 14-28   Luggage Hall                            | The Lobby    | Returns and Lost Property
       y 29-44   Platforms                               | Station Square (outdoors) | The Bank of All Times

   The plan page had the platforms on top. They are at the bottom here, because a wall only shows its face to somebody below
   it: so the hotel's stone front looks onto the square, and the grand stairs go up to the rooms.
   Walls are ground letters (the-crossing-kit.js): 3 tiles between two rooms (1 dark top, 2 of face), 1 tile at the sides.
   Things are the hotel's props (the-crossing-props-a, -b, -c.js) and a few small ones made here (rugs, door frames, a floor
   lamp); people are in PEOPLE below, their pictures and the guests' in the-crossing-people.js; insides (her room, the clock
   room) in the-crossing-rooms.js.

   In this order: ground, doors, small props, things, names and spots, people, guests, the place, then what this place does
   by itself: the day changes, talking over a counter, the evening, the light (warm inside, blue outside), the snow and the
   town map. Loaded in November only. Plain script. */
(function () {
  'use strict';
  if (!window.Places) { return; }
  var W = 80, H = 45, T16 = 16, CX = window.CX || {}, Town = window.Town, Props = window.Props, View = window.View, Pix = window.Pix, ID = 'the-crossing';
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +save().day || 1; }
  function late() { var p = save().phase; return p === 'nap' || p === 'asleep'; }
  function here() { return !!Town && Town.place === ID; }
  function on(a, b) { return function () { var d = day(); return d >= a && d <= (b || a); }; }
  function not(fn) { return function () { return !fn(); }; }
  var gala = on(20), storm = on(28), last = on(30);
  function stopped() { return storm() && late(); }   // the cart comes across the lobby in the evening; by day everything is still in its place

  /* ---------- ground ---------- */
  var g = Places.grid(W, H, 'cx-void');
  // a floor she can't stand on, drawn like the free one (the sides of the grand stairs)
  ['marble', 'wood', 'carpet'].forEach(function (n) { if (Town && Town.groundExtra && CX.floors) { Town.groundExtra['cx-' + n + 'x'] = function (c, x, y, X, Y, tile) { CX.floors[n](c, X, Y, x, y, tile); }; Town.BLOCK_TILES.add('cx-' + n + 'x'); } });
  function room(wall, floor, x, y, w, h) { g.rect(x - 1, y - 3, w + 2, h + 4, 'cxw-' + wall).rect(x, y, w, h, 'cx-' + floor); }
  // lowest row first, so each room's top wall is its own
  room('stone', 'snow', 27, 32, 26, 13); room('glass', 'stone', 1, 32, 25, 13); room('marble', 'marble', 54, 32, 25, 12);
  room('brick', 'wood', 1, 17, 25, 12); room('green', 'marble', 27, 17, 26, 12); room('green', 'wood', 54, 17, 25, 12);
  room('cream', 'wood', 1, 3, 25, 11); room('green', 'carpet', 27, 3, 26, 11); room('green', 'marble', 54, 3, 25, 11);
  // the walls that belong to the room below them
  g.rect(27, 29, 26, 3, 'cxw-stone').rect(0, 29, 27, 3, 'cxw-glass').rect(53, 29, 27, 3, 'cxw-marble').rect(0, 14, 27, 3, 'cxw-brick').rect(27, 14, 53, 3, 'cxw-green').rect(0, 0, 27, 3, 'cxw-cream').rect(27, 0, 53, 3, 'cxw-green');
  // --- Platforms: two lines, their ends, the open end in the snow
  g.rect(0, 29, 1, 16, 'cx-drift').rect(0, 36, 19, 3, 'cx-rail').rect(0, 42, 19, 2, 'cx-rail').rect(0, 44, 80, 1, 'cx-drift').rect(1, 32, 2, 4, 'cx-snow').rect(1, 39, 2, 3, 'cx-snow').rect(19, 43, 7, 1, 'cx-snow');
  // --- Station Square: the trodden way from the platforms to the front door, round the fountain, to the far gate and the bank
  g.rect(27, 43, 26, 2, 'cx-drift').rect(27, 35, 26, 3, 'cx-path').rect(38, 32, 4, 4, 'cx-path').rect(36, 38, 8, 4, 'cx-path').rect(38, 42, 4, 1, 'cx-path').rect(29, 38, 3, 2, 'cx-path').rect(44, 38, 7, 5, 'cx-ice');
  // --- Guest Floors: from the stairs along one corridor, round the end and back along the other
  g.rect(27, 6, 22, 3, 'cxw-green');
  // --- The dining room: the kitchen in its own corner, the snowy yard below it
  g.rect(9, 3, 1, 3, 'cxw-cream').rect(0, 0, 10, 3, 'cxw-brick').rect(1, 3, 8, 5, 'cx-kitchen').rect(9, 6, 1, 2, 'cx-kitchen').rect(1, 8, 9, 3, 'cxw-brick').rect(1, 11, 8, 3, 'cx-snow').rect(9, 11, 1, 3, 'cxw-brick').rect(6, 8, 2, 3, 'cx-kitchen');
  // --- The offices: the clinic, the switchboard, the Manager's room behind its frosted door
  g.rect(53, 0, 9, 3, 'cxw-cream').rect(54, 3, 7, 5, 'cx-tile').rect(61, 3, 1, 4, 'cxw-green').rect(67, 3, 1, 4, 'cxw-green').rect(67, 7, 12, 3, 'cxw-green').rect(68, 3, 11, 4, 'cx-carpet').rect(72, 7, 2, 3, 'cx-carpet').rect(62, 3, 5, 4, 'cx-wood');
  // --- the Lobby: a corner by the fire
  g.rect(27, 22, 6, 3, 'cxw-green').rect(27, 25, 6, 4, 'cx-carpet');
  // --- the burgundy runners: one long one from the front door to reception, one across it from the Luggage Hall's door to
  // Returns, and there down the hall from the Offices to the Bank. Each ends at a desk or in a doorway, never on open floor.
  g.rect(38, 20, 4, 9, 'cx-carpet').rect(39, 29, 2, 3, 'cx-carpet').rect(26, 20, 28, 2, 'cx-carpet').rect(29, 14, 3, 3, 'cx-carpet').rect(28, 17, 1, 3, 'cx-marblex').rect(32, 17, 1, 3, 'cx-marblex');
  g.rect(54, 20, 3, 2, 'cx-carpet').rect(56, 13, 3, 23, 'cx-carpet').rect(53, 35, 6, 3, 'cx-carpet');
  g.rect(51, 11, 21, 2, 'cx-carpet').rect(72, 10, 2, 3, 'cx-carpet').rect(26, 11, 1, 2, 'cx-carpet');
  // --- the other doorways: the floor simply goes on
  g.rect(26, 35, 1, 3, 'cx-path').rect(18, 14, 2, 3, 'cx-wood').rect(21, 29, 3, 3, 'cx-wood');
  g.rect(79, 0, 1, 45, 'cxw-green').rect(0, 0, 1, 29, 'cxw-brick').rect(79, 29, 1, 15, 'cxw-marble');

  /* ---------- the buildings: only the two doors that open (the pictures are props) ---------- */
  var B = [
    { id: 'home', kind: 'cx-in', name: 'My room', word: 'home', x: 36, y: 2, w: 1, h: 1, dy: 3, open: 1, get dx() { return CX.double && CX.double() ? 39 : 36; }, set dx(v) { } },
    { id: 'clockroom', kind: 'cx-in', name: 'Clock room', word: 'clock room', x: 46, y: 35, w: 1, h: 1, dx: 46.5, dy: 36, open: 1 }];
  if (Town && Town.drawers && !Town.drawers['cx-in']) { Town.drawers['cx-in'] = function () { }; }

  /* ---------- small things made here ---------- */
  if (Props && Props.def && Pix && View && CX.C) { smallProps(); }
  function smallProps() {
    var r = Pix.r, sh = Pix.shade, K = Pix.K, C = CX.C, baked = {}, TONE = { green: ['#1d4a3e', '#2c6654', '#c9953a'], blue: ['#24364f', '#38557a', '#d3b06a'], red: [C.redD, C.red, C.gold] };
    // drawn once on a small canvas and kept
    function bake(c, key, w, tall, fn) {
      if (c.isCrisp) { fn(c); return; } var k = baked[key], s = c.imageSmoothingEnabled;
      if (!k) { k = document.createElement('canvas'); k.width = w + 24; k.height = tall + 12; var x = k.getContext('2d'); x.translate(12, tall); fn(x); baked[key] = k; }
      c.imageSmoothingEnabled = false; c.drawImage(k, -12, -tall); c.imageSmoothingEnabled = s;
    }
    // strong capitals for the plates over the doors, 7 px tall (the same letters as the hotel's other signs)
    var L = { A: '.###.|##.##|##.##|#####|##.##|##.##|##.##', C: '.####|##...|##...|##...|##...|##...|.####', D: '####.|##.##|##.##|##.##|##.##|##.##|####.', E: '#####|##...|##...|####.|##...|##...|#####', F: '#####|##...|##...|####.|##...|##...|##...', G: '.####|##...|##...|##.##|##.##|##.##|.####', H: '##.##|##.##|##.##|#####|##.##|##.##|##.##', I: '##|##|##|##|##|##|##',
      K: '##.##|##.##|####.|###..|####.|##.##|##.##', L: '##...|##...|##...|##...|##...|##...|#####', M: '##...##|###.###|#######|##.#.##|##...##|##...##|##...##', N: '##..##|###.##|######|##.###|##..##|##..##|##..##', O: '.###.|##.##|##.##|##.##|##.##|##.##|.###.', R: '####.|##.##|##.##|####.|##.##|##.##|##.##', S: '.####|##...|##...|.###.|...##|...##|####.', T: '######|..##..|..##..|..##..|..##..|..##..|..##..', U: '##.##|##.##|##.##|##.##|##.##|##.##|.###.', ' ': '..|..|..|..|..|..|..' };
    function rows(ch) { return (L[ch] || L[' ']).split('|'); }
    function wide(s) { var n = -1, i; for (i = 0; i < s.length; i++) { n += rows(s[i])[0].length + 1; } return n; }
    function bold(c, s, cx, y, col) { var x = Math.round(cx - wide(s) / 2), i, j, k; for (i = 0; i < s.length; i++) { var q = rows(s[i]); for (j = 0; j < 7; j++) { for (k = 0; k < q[j].length; k++) { if (q[j][k] === '#') { r(c, x + k, y + j, 1, 1, col); } } } x += q[0].length + 1; } }

    Props.def('cx-away', { fw: 1, fh: 1, solid: false, shadow: false, draw: function () { } });
    Props.def('cx-seat', { fw: 1, fh: 1, shadow: false, draw: function () { } });   // the tile somebody sits on
    // the grand stairs in two parts, so she can walk up them: the steps lie on the floor, she goes in behind the curtain
    var clip = function (c, x, y, w, h, fn) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); };
    Props.def('cx-stairs-steps', { fw: 5, fh: 3, solid: false, flat: true, shadow: false, draw: function (c, w, h, o, t) { clip(c, -8, -96, 176, 96, function () { Props.defs['cx-stairs'].draw(c, w, h, o, t); }); } });
    Props.def('cx-stairs-arch', { fw: 5, fh: 1, solid: false, shadow: false, draw: function (c, w, h, o, t) { clip(c, -8, -140, 176, 140, function () { c.translate(0, 96); Props.defs['cx-stairs'].draw(c, w, 96, o, t); }); },
      light: function (c, w, h, o, t, dark) { c.save(); c.translate(0, 96); Props.defs['cx-stairs'].light(c, w, 96, o, t, dark); c.restore(); } });
    // a door frame in a wall she sees from the front: w tiles wide, a plate over it with the room's name; she walks under it
    Props.def('cx-arch', { fw: 3, fh: 1, solid: false, shadow: false, tall: 60, draw: function (c, w, h, o) {
      bake(c, 'arch' + w + o.label, w, 92, function (x) {
        var m = '#74382a', i, pw = Math.max(w - 8, wide(o.label) + 24), px = Math.round(w / 2 - pw / 2);
        for (i = 0; i < 2; i++) { var X = i ? w - 1 : -7; r(x, X, -68, 8, 68, K); r(x, X + 1, -67, 6, 66, m); r(x, X + 1, -67, 1, 66, sh(m, 0.3)); r(x, X + 5, -67, 1, 66, sh(m, -0.3)); r(x, X - 1, -7, 10, 7, K); r(x, X, -6, 8, 5, sh(m, -0.2)); r(x, X, -6, 8, 1, C.gold); }
        r(x, 1, -64, w - 2, 6, 'rgba(24,10,20,.5)'); r(x, 1, -58, w - 2, 5, 'rgba(24,10,20,.24)');
        r(x, -10, -72, w + 20, 9, K); r(x, -9, -71, w + 18, 7, m); r(x, -9, -71, w + 18, 1, sh(m, 0.35)); r(x, -9, -66, w + 18, 1, C.gold);
        r(x, px, -86, pw, 16, K); r(x, px + 1, -85, pw - 2, 14, C.gold); r(x, px + 1, -85, pw - 2, 1, C.goldL); r(x, px + 3, -83, pw - 6, 10, C.greenD); r(x, px + 3, -83, pw - 6, 1, '#12352a'); bold(x, o.label, w / 2 - 6, -82, '#f3dcae'); X = Math.round(w / 2 + wide(o.label) / 2); r(x, X + 3, -82, 2, 1, C.goldL); r(x, X + 2, -81, 4, 1, C.goldL); r(x, X + 1, -80, 6, 1, C.goldL); r(x, X + 3, -79, 2, 4, C.goldL); });
    }, light: function (c, w, h, o, t, dark) { View.glow(c, w / 2, -76, dark ? 40 : 24, '255,214,140', dark ? 0.2 : 0.06, 12); } });
    // a rug: o.w by o.h tiles, o.tone green, blue or red
    Props.def('cx-rug', { fw: 4, fh: 2, solid: false, flat: true, shadow: false, draw: function (c, w, h, o) {
      bake(c, ['rug', w, h, o.tone].join(), w, h, function (x) {
        var q = TONE[o.tone] || TONE.green, i, y0 = -h + 3, hh = h - 6, cy = Math.round(-h / 2); for (i = 0; i < hh - 4; i += 4) { r(x, 0, y0 + 2 + i, 4, 2, C.creamD); r(x, w - 4, y0 + 2 + i, 4, 2, C.creamD); }
        r(x, 3, y0, w - 6, hh, K); r(x, 4, y0 + 1, w - 8, hh - 2, q[0]); r(x, 7, y0 + 4, w - 14, hh - 8, q[2]); r(x, 8, y0 + 5, w - 16, hh - 10, q[1]); r(x, 13, y0 + 10, w - 26, hh - 20, q[0]); r(x, 14, y0 + 11, w - 28, hh - 22, q[1]);
        var dia = function (X, Y, n, a, b) { for (var k = -n; k <= n; k++) { var z = n - Math.abs(k); r(x, X - z, Y + k, z * 2 + 1, 1, a); if (z > 3) { r(x, X - z + 3, Y + k, z * 2 - 5, 1, b); } } };
        var big = Math.min(14, Math.floor(hh / 2) - 14), step = big * 2 + 14; for (i = 0; w / 2 + i * step + big < w - 16; i++) { dia(Math.round(w / 2 + i * step), cy, big, q[2], q[0]); dia(Math.round(w / 2 + i * step), cy, Math.max(2, big - 7), q[2], C.cream); if (i) { dia(Math.round(w / 2 - i * step), cy, big, q[2], q[0]); dia(Math.round(w / 2 - i * step), cy, Math.max(2, big - 7), q[2], C.cream); } }
        for (i = 0; i < w - 28; i += 8) { r(x, 10 + i + 4, y0 + 7, 2, 1, q[2]); r(x, 10 + i + 4, -h + h - 11, 2, 1, q[2]); } });
    } });
    // the green doormat of the Luggage Hall
    Props.def('cx-mat', { fw: 3, fh: 1, solid: false, flat: true, shadow: false, draw: function (c, w) { r(c, 6, -24, w - 12, 18, K); r(c, 7, -23, w - 14, 16, '#3f6b4a'); r(c, 9, -21, w - 18, 12, '#345a3e'); for (var i = 12; i < w - 12; i += 4) { r(c, i, -21, 1, 12, '#4d7d58'); } } });
    // a brass floor lamp with a fringed shade
    Props.def('cx-floorlamp', { fw: 1, fh: 1, tall: 60, draw: function (c) {
      r(c, 7, -5, 18, 5, K); r(c, 8, -4, 16, 3, C.goldD); r(c, 8, -4, 16, 1, C.goldL); r(c, 14, -60, 4, 56, K); r(c, 15, -60, 2, 56, C.gold); r(c, 15, -60, 1, 56, C.goldL); r(c, 13, -34, 6, 4, K); r(c, 14, -33, 4, 2, C.goldL);
      for (var i = 0; i < 20; i++) { var a = 7 + Math.floor(i * 0.36); r(c, 16 - a - 1, -84 + i, a * 2 + 2, 1, K); r(c, 16 - a, -84 + i, a * 2, 1, i < 2 || i > 17 ? C.gold : '#f0c886'); r(c, 16 - a, -84 + i, 2, 1, '#ffeec4'); r(c, 16 + a - 3, -84 + i, 3, 1, i < 2 || i > 17 ? C.goldD : '#d49f5e'); }
      r(c, 8, -85, 16, 1, K); for (i = 0; i < 13; i++) { r(c, 3 + i * 2, -64, 1, 3 + i % 2, C.goldD); } r(c, 21, -64, 1, 9, C.goldD); r(c, 20, -55, 3, 3, C.gold);
    }, shadow: function (c) { View.oval(c, 20, -2, 12, 4, 0.3); }, light: function (c, w, h, o, t, dark) { View.glow(c, 16, -68, dark ? 70 : 36, '255,206,130', dark ? 0.42 : 0.16); View.glow(c, 16, 2, dark ? 74 : 40, '255,206,130', dark ? 0.26 : 0.08, dark ? 26 : 14); } });
    // the luggage room's telephone on its little table
    Props.def('cx-phone', { fw: 1, fh: 1, tall: 30, draw: function (c) {
      r(c, 5, -26, 4, 26, K); r(c, 23, -26, 4, 26, K); r(c, 6, -26, 2, 25, C.woodL); r(c, 24, -26, 2, 25, C.wood); Pix.box(c, 2, -36, 28, 9, 7, '#b57b4b', C.woodL); r(c, 14, -23, 4, 2, C.goldL); r(c, 8, -12, 16, 3, K); r(c, 9, -11, 14, 1, C.woodL);
      r(c, 6, -44, 17, 12, K); r(c, 7, -43, 15, 10, '#34303a'); r(c, 8, -43, 13, 1, '#65606e'); Pix.disc(c, 14, -38, 3, '#e9e2d2'); r(c, 14, -38, 1, 1, K); r(c, 3, -50, 23, 6, K); r(c, 4, -49, 21, 3, '#34303a'); r(c, 4, -49, 21, 1, '#65606e'); r(c, 4, -46, 5, 2, '#34303a'); r(c, 20, -46, 5, 2, '#34303a'); r(c, 24, -36, 5, 5, '#fffaf0'); r(c, 25, -35, 3, 1, '#a3a0a8');
    }, shadow: function (c) { View.oval(c, 20, -2, 13, 4, 0.3); } });
    // what waits outside a guest's door: 0 shoes to be polished, 1 a breakfast tray, 2 the paper and a bottle of milk
    Props.def('cx-doorbits', { fw: 1, fh: 1, solid: false, flat: true, shadow: false, draw: function (c, w, h, o) { var i;
      r(c, 5, -22, 22, 3, 'rgba(24,8,16,.35)');
      if (!o.v) { for (i = 0; i < 2; i++) { var x = 7 + i * 9; r(c, x, -35, 8, 15, K); r(c, x + 1, -34, 6, 13, '#5a3322'); r(c, x + 1, -34, 6, 4, '#2a1712'); r(c, x + 1, -26, 2, 4, '#9a6244'); r(c, x + 3, -29, 2, 1, C.cream); } }
      else if (o.v === 1) { r(c, 3, -35, 26, 15, K); r(c, 4, -34, 24, 13, '#c3cad2'); r(c, 4, -34, 24, 1, '#ffffff'); r(c, 6, -32, 20, 9, '#aab3bd'); r(c, 7, -37, 11, 10, K); r(c, 8, -36, 9, 7, '#e2e7ec'); r(c, 9, -36, 3, 5, '#ffffff'); r(c, 12, -39, 2, 2, K); r(c, 20, -33, 6, 7, K); r(c, 21, -32, 4, 5, '#fffaf0'); r(c, 21, -32, 4, 2, '#8a5a38'); r(c, 8, -27, 10, 3, '#fffaf0'); }
      else { r(c, 4, -31, 17, 11, K); r(c, 5, -30, 15, 9, '#f3eee0'); r(c, 6, -29, 13, 2, '#4a4650'); r(c, 6, -26, 6, 1, '#a3a0a8'); r(c, 6, -24, 6, 1, '#a3a0a8'); r(c, 13, -26, 6, 4, '#b9b4ac'); r(c, 22, -39, 7, 19, K); r(c, 23, -34, 5, 13, '#f7f9fb'); r(c, 24, -38, 3, 4, '#f7f9fb'); r(c, 23, -34, 1, 13, '#ffffff'); r(c, 24, -39, 3, 2, C.redL); }
    } });
    // the old coin in the bank's floor: round like the sky, a square hole like the earth
    Props.def('cx-coin', { fw: 5, fh: 5, solid: false, flat: true, shadow: false, draw: function (c, w) {
      bake(c, 'coin', w, w, function (x) { var m = w / 2, q, i; [[78, C.goldD], [76, C.greenD], [68, C.gold], [66, '#f2e7cf'], [50, C.goldD], [49, '#d8a950'], [44, C.goldD], [43, '#e2bb68']].forEach(function (e) { Pix.disc(x, m, -m, e[0], e[1]); });
        for (i = 0; i < 24; i++) { q = i * Math.PI / 12; r(x, Math.round(m + Math.sin(q) * 72) - 1, Math.round(-m - Math.cos(q) * 72) - 1, 3, 3, C.goldL); } for (i = 0; i < 8; i++) { q = i * Math.PI / 4 + Math.PI / 8; r(x, Math.round(m + Math.sin(q) * 58) - 2, Math.round(-m - Math.cos(q) * 58) - 2, 5, 5, C.green); r(x, Math.round(m + Math.sin(q) * 58) - 1, Math.round(-m - Math.cos(q) * 58) - 1, 3, 3, C.greenL); }
        r(x, m - 15, -m - 15, 30, 30, C.goldD); r(x, m - 12, -m - 12, 24, 24, '#6a4a22'); r(x, m - 11, -m - 11, 22, 22, C.marbleG); r(x, m - 11, -m - 11, 22, 2, sh(C.marbleG, -0.3)); r(x, m - 11, -m - 11, 2, 22, sh(C.marbleG, -0.2));
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (e) { var X = m + e[0] * 29, Y = -m + e[1] * 29, k; for (k = -7; k <= 7; k++) { r(x, X - (7 - Math.abs(k)), Y + k, (7 - Math.abs(k)) * 2 + 1, 1, C.goldD); } for (k = -4; k <= 4; k++) { r(x, X - (4 - Math.abs(k)), Y + k, (4 - Math.abs(k)) * 2 + 1, 1, C.goldL); } }); }); } });
    // lanterns on a line over the dance floor, between two brass poles
    Props.def('cx-string', { fw: 6, fh: 1, solid: false, shadow: false, tall: 60, draw: function (c, w, h, o, t) { for (var i = 0; i < 2; i++) { var X = i ? w - 5 : 1; r(c, X - 3, -5, 10, 5, K); r(c, X - 2, -4, 8, 3, C.gold); r(c, X, -86, 4, 82, K); r(c, X + 1, -85, 2, 81, C.gold); r(c, X + 1, -85, 1, 81, C.goldL); r(c, X - 1, -89, 6, 5, K); r(c, X, -88, 4, 3, C.goldL); } c.save(); c.translate(0, -16); Props.defs['cx-lanterns'].draw(c, w, h, o, t); c.restore(); },
      light: function (c, w, h, o, t, dark) { c.save(); c.translate(0, -16); Props.defs['cx-lanterns'].light(c, w, h, o, t, dark); c.restore(); View.glow(c, w / 2, 70, 150, '255,206,130', dark ? 0.3 : 0.1, 76); } });
    // the snowy edge of the pond, so the ice is round
    Props.def('cx-shore', { fw: 7, fh: 5, solid: false, flat: true, shadow: false, draw: function (c, w, h) {
      bake(c, 'shore', w, h, function (x) { for (var y = 0; y < h; y += 2) { var k = (y + 1 - h / 2) / (h / 2 - 3), b = Math.round((w / 2 - 4) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.6)), 1 / 2.6) + Math.sin(y * 0.13) * 5 + Math.sin(y * 0.31 + 2) * 3), a = Math.max(0, w / 2 - b), e = Math.max(0, w / 2 - b + Math.sin(y * 0.2) * 3);
        if (b < 10) { r(x, 0, y - h, w, 2, C.snow); continue; } a = Math.round(a / 2) * 2; e = Math.round(e / 2) * 2; r(x, 0, y - h, a, 2, C.snow); r(x, w - e, y - h, e, 2, C.snow); r(x, a, y - h, 4, 2, k < 0 ? C.snowD : '#ffffff'); r(x, w - e - 4, y - h, 4, 2, k < 0 ? C.snowD : '#ffffff'); if (k < 0) { r(x, a + 4, y - h, 4, 2, '#9ccbe0'); } }
        // the marks of skates, and one place where somebody sat down
        for (y = 0; y < 26; y++) { r(x, 70 + y * 3, Math.round(-86 + Math.sin(y * 0.24) * 16), 3, 1, C.iceL); r(x, 60 + y * 3, Math.round(-52 - Math.sin(y * 0.2) * 14), 3, 1, C.iceL); } }); } });
    // the light of a ceiling lamp nobody sees: a warm pool on the floor in the evening, o.r px wide
    Props.def('cx-pool', { fw: 1, fh: 1, solid: false, shadow: false, draw: function () { }, light: function (c, w, h, o, t, dark) { if (dark) { View.glow(c, 16, 0, o.r || 170, '255,206,130', 0.2, Math.round((o.r || 170) * 0.6)); } } });
    // a tall window of the hotel's stone front, warm light behind it
    Props.def('cx-frontwin', { fw: 2, fh: 1, solid: false, shadow: false, tall: 40, draw: function (c) {
      r(c, 6, -58, 52, 50, K); r(c, 7, -57, 50, 48, C.stoneL); r(c, 10, -54, 44, 41, K); r(c, 11, -53, 42, 39, '#ffcf82'); r(c, 11, -53, 42, 12, '#ffe3ae'); r(c, 11, -53, 8, 39, C.red); r(c, 45, -53, 8, 39, C.red); r(c, 13, -53, 1, 39, C.redD); r(c, 17, -53, 1, 39, C.redL); r(c, 47, -53, 1, 39, C.redD); r(c, 51, -53, 1, 39, C.redL); r(c, 11, -53, 42, 5, C.redD); r(c, 11, -49, 42, 1, C.gold);
      r(c, 31, -53, 2, 39, K); r(c, 11, -34, 42, 2, K); r(c, 5, -13, 54, 6, K); r(c, 6, -12, 52, 4, C.stoneL); r(c, 6, -16, 52, 4, C.snow); r(c, 8, -17, 46, 1, '#ffffff'); r(c, 7, -60, 50, 3, C.snow);
    }, light: function (c, w, h, o, t, dark) { View.glow(c, 32, -32, dark ? 56 : 26, '255,206,130', dark ? 0.46 : 0.08); if (dark) { View.glow(c, 32, 10, 62, '255,206,130', 0.26, 22); } } });
  }

  /* ---------- things ---------- */
  var T = [];
  function add(p, x, y, o) { var q = Object.assign({ p: 'cx-' + p, x: x, y: y }, o || {}); T.push(q); return q; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], Object.assign({}, o || {}, q[2] || {})); }); }
  // a thing that is there only on some days: on the others it has no drawing and doesn't block her
  function days(when, p, x, y, o) { var q = add(p, x, y, o), id = q.p; Object.defineProperty(q, 'p', { enumerable: true, get: function () { return when() ? id : 'cx-away'; } }); return q; }
  function read(q, key, fn) { Object.defineProperty(q, key, { enumerable: true, get: fn }); return q; }
  // --- the Platforms
  add('hut', 4, 32); many('bench', [[8, 33], [6, 40], [12, 40]]); many('roofpost', [[3, 35], [9, 35], [19, 35], [4, 39], [15, 39]]);
  // the board of years: four trains that change every day, and always at the bottom the one nobody can take yet
  var TRAINS = [['751', 'Chang\'an', '1'], ['1102', 'Bianjing', '3'], ['1937', 'Shanghai', '4'], ['2003', 'Kite Hill', '1'], ['599 BC', 'Ying', '3'], ['1985', 'Stillwater', '4'], ['762', 'Yangzhou', '1']], HOME = ['2026', 'Old Street', '2'];
  read(add('board', 11, 33), 'lines', function () { var d = day(), i, a = []; if (d >= 30) { return [['', '', ''], ['', '', ''], HOME]; } for (i = 0; i < 4; i++) { a.push(TRAINS[(d + i) % TRAINS.length]); } a.push(HOME); return a; });
  add('platno', 17, 33, { n: 2 }); add('platno', 21, 33, { n: 1 }); add('platno', 10, 40, { n: 3 }); add('platno', 18, 40, { n: 4 }); add('chute', 24, 32); add('buffer', 18, 36, { noBlock: true }); add('buffer', 18, 42, { noBlock: true }); add('arch', 21, 31, { w: 3, label: 'LUGGAGE HALL' });
  var home = function () { var d = day(); return d === 1 || d === 30; };
  [[0, 6, 1], [6, 5, 7], [11, 5, 12]].forEach(function (q) { days(home, 'train', q[2], 36, { from: q[0], w: q[1] }); });
  days(function () { return day() % 3 === 2; }, 'train', 7, 41, { from: 11, w: 5, noBlock: true });
  many('snowpile', [[1, 40], [24, 43, { v: 1 }]]); many('case', [[6, 34, { v: 2 }], [7, 34, { v: 6 }], [23, 41, { v: 0 }]]); add('cases', 21, 41); days(not(stopped), 'cart', 21, 37, { load: 1 }); add('lamp', 25, 39);
  // --- Station Square
  add('frontdoor', 38, 31, { noBlock: true }); add('doorbox', 36, 32); add('clock', 45, 33); many('frontwin', [[33, 31], [43, 31], [50, 31]]); read(add('fountain', 38, 38), 'lanterns', gala); add('chestnut', 30, 33); add('gate', 38, 43);
  read(add('snowman', 34, 38), 'stage', function () { return Math.min(5, Math.floor((day() - 1) / 5)); }); add('shore', 44, 38); many('bench', [[30, 40], [33, 41], [50, 35]]); many('lamp', [[28, 34], [35, 34], [44, 34], [49, 34], [36, 41], [43, 41]]);
  many('fir', [[27, 32], [29, 32], [52, 33], [27, 41], [52, 41]]); many('fir', [[51, 32], [28, 42], [51, 42], [31, 42]], { v: 1 }); many('snowpile', [[42, 32], [27, 39, { v: 1 }]]); add('snowpile', 33, 33);
  // --- the Bank of All Times
  add('rates', 62, 31); add('vault', 67, 31); add('arch', 56, 31, { w: 3, label: 'RETURNS' }); add('bankdesk', 61, 34, { sign: 'CLOSED' }); add('bankdesk', 65, 34); add('bankdesk', 69, 34, { sign: 'BACK AT TWO' }); add('coin', 62, 37); many('column', [[60, 32], [74, 32], [55, 41], [61, 42], [67, 42], [73, 41]]); add('cloth', 58, 40); add('copy', 76, 33); add('postdesk', 74, 39); add('scale', 72, 39); many('parcels', [[76, 36], [70, 42]]); many('rope', [[62, 36], [66, 36], [70, 36]]); many('plant', [[54, 33], [78, 42], [54, 42]]);
  // --- the Luggage Hall: Daniel's corner first (sea chest, harp, armour), then everybody else's things
  read(add('pipes', 2, 16), 'hot', on(17, 30)); add('smallwindow', 8, 16); add('luglift', 23, 16); days(not(last), 'chest', 11, 18); days(function () { return !gala() && !last(); }, 'harp', 13, 18); days(function () { return !gala() && !last(); }, 'armour', 14, 18); days(not(last), 'coats', 10, 18); add('haldesk', 20, 25); days(not(last), 'cage', 16, 18); add('arch', 18, 16, { w: 2, label: 'DINING ROOM' });
  add('rug', 11, 19, { w: 5, h: 2, tone: 'blue' }); add('floorlamp', 17, 18); many('sconce', [[7, 16], [12, 16], [15, 16], [21, 16]]); add('mat', 21, 28); add('phone', 25, 22); add('scale', 24, 24); add('painting', 13, 16, { v: 5 });
  var left = function (n) { return function () { var d = day(); return d < 26 || (d < 30 && (d - 25) * 9 < n); }; };   // from day 26 fewer trunks every day, none on the last
  [[1, 18, 't', 0], [3, 18, 't', 1], [5, 18, 'c', 3], [6, 18, 'h'], [7, 18, 'c', 7], [1, 20, 't', 3], [3, 20, 's'], [6, 21, 't', 2], [1, 22, 'c', 0], [2, 22, 'c', 5], [3, 22, 'h'], [8, 21, 'c', 1], [9, 21, 't', 4], [1, 24, 's'], [3, 24, 't', 5], [5, 24, 'c', 6], [6, 24, 'c', 2], [8, 24, 't', 0], [10, 24, 's'],
    [12, 24, 'h'], [1, 27, 't', 1], [3, 27, 'c', 4], [4, 27, 'c', 3], [5, 27, 't', 3], [8, 27, 's'], [10, 27, 'c', 7], [11, 27, 't', 2], [13, 27, 'c', 0], [21, 18, 'c', 2], [22, 18, 'h'], [12, 21, 'c', 4], [13, 21, 'c', 1], [16, 24, 'c', 5], [24, 27, 's'], [17, 24, 'h'], [15, 27, 't', 4]].forEach(function (q, i, a) {
    days(left(a.length - i), { t: 'trunk', c: 'case', h: 'hatbox', s: 'cases' }[q[2]], q[0], q[1], { v: q[3] || 0 }); });
  days(function () { return !stopped() && !last(); }, 'cart', 17, 21, { load: 1 });
  // --- the Lobby
  add('stairs-steps', 28, 17, { noBlock: true }); add('stairs-arch', 28, 16, { noBlock: true }); add('reception', 36, 19); add('keys', 38, 16); read(add('notice', 33, 16), 'full', on(26, 30)); add('dumb', 43, 16); many('lift', [[44, 16], [46, 16]]); add('homewindow', 48, 16);
  add('fire', 28, 24); many('armchair', [[28, 27], [30, 27, { v: 1 }]], { face: 'up', dy: 3 }); add('lowtable', 29, 27); many('palm', [[36, 27], [43, 27], [33, 24]]); many('plant', [[36, 17], [52, 23]]); add('phonebox', 51, 27); add('writing', 45, 26); add('chair', 46, 27, { face: 'up', dy: 3 }); days(not(stopped), 'rope', 36, 22); many('rope', [[42, 22], [48, 19], [50, 19]]); add('floorlamp', 32, 27); add('chairs', 48, 23);
  days(stopped, 'cart', 36, 24, { load: 2 });
  // --- Returns and Lost Property
  [['599 BC', 60], [751, 63], [1102, 66], [1937, 69]].forEach(function (q) { add('years', q[1], 17, { year: q[0] }); }); read(add('returns', 61, 20), 'ring', on(25)); add('book', 71, 20); add('claims', 73, 16); add('lostdoor', 77, 16); add('helmet', 73, 18); add('sword', 74, 18); add('umbrellas', 55, 18); many('rope', [[60, 22], [67, 22]]); add('arch', 56, 16, { w: 3, label: 'OFFICES' });
  [[762, 60], [2003, 64], [2026, 68], [2126, 72]].forEach(function (q) { add('years', q[1], 26, { year: q[0] }); }); add('parcels', 76, 26); add('scale', 75, 26); add('rug', 62, 21, { w: 5, h: 2, tone: 'green' }); add('floorlamp', 59, 18); add('plant', 54, 27); add('plant', 54, 24); days(not(stopped), 'cart', 74, 22, { load: 0 });
  // --- the Dining Room, the kitchen, the yard
  add('pots', 5, 2); add('stove', 1, 3); add('prep', 2, 6); add('sledge', 1, 12); add('yardgate', 5, 13); add('arch', 6, 10, { w: 2, label: 'KITCHEN' }); add('pass', 11, 2); add('bottles', 20, 2); add('bar', 20, 5); many('stool', [[20, 6], [22, 6], [24, 6]]); many('cwindow', [[15, 2], [17, 2]]); add('breakfast', 16, 4); add('chair', 15, 4, { face: 'right' });
  add('dance', 15, 8, { noBlock: true }); add('stage', 21, 8); [[11, 5, 0], [11, 8, 1], [11, 11, 0], [22, 12, 1]].forEach(function (q) { add('round', q[0], q[1], { v: q[2] }); add('chair', q[0] - 1, q[1] + 1, { face: 'right' }); add('chair', q[0] + 2, q[1] + 1, { face: 'left' }); }); add('plant', 25, 3); add('plant', 10, 3); add('plant', 14, 13);
  days(gala, 'lanterns', 14, 2); days(gala, 'string', 15, 7); days(gala, 'cart', 15, 13, { load: 0 }); days(gala, 'armour', 20, 13); many('sconce', [[10, 2], [14, 2], [19, 2], [24, 2]]);
  // --- the Guest Floors: doors by year, a lamp between them, what the guests put outside
  [[751, 34], [762, 37], [1102, 40], [1937, 43]].forEach(function (q) { add('door', q[1], 8, { n: q[0] }); }); [[1985, 29], [2126, 45]].forEach(function (q) { add('door', q[1], 2, { n: q[0] }); });
  read(add('door', 36, 2), 'n', function () { return CX.double && CX.double() ? 2025 : 2026; }); read(add('door', 39, 2), 'n', function () { return CX.double && CX.double() ? 2026 : 2027; });
  many('sconce', [[31, 2], [35, 2], [40, 2], [44, 2], [47, 2], [30, 8], [36, 8], [39, 8], [42, 8]]); many('cwindow', [[32, 2], [42, 2], [50, 2]]); add('painting', 27, 2, { v: 1 }); add('painting', 27, 8, { v: 4 }); add('painting', 31, 8, { v: 3 });
  add('linen', 46, 9); add('cupboard', 44, 9); add('trolley', 41, 13); many('plant', [[27, 5], [27, 9], [51, 3], [33, 9], [51, 13]]); many('doorbits', [[35, 9, { v: 0 }], [38, 9, { v: 1 }], [41, 9, { v: 2 }], [30, 3, { v: 2 }], [46, 3, { v: 0 }]]);
  // --- the Offices
  add('sickbed', 55, 3); add('medcab', 58, 3); add('cwindow', 54, 2); add('switch', 62, 3); add('clocks', 71, 2); add('mandesk', 71, 5); add('files', 76, 3); add('files', 68, 3); add('painting', 76, 2, { v: 0 }); add('frost', 72, 9, { noBlock: true });
  add('apptdesk', 63, 10); add('chairs', 67, 10); add('secdesk', 75, 12); add('chairs', 54, 9); many('plant', [[60, 3], [71, 10], [78, 10], [54, 13], [66, 10]]); many('sconce', [[68, 9], [70, 9], [75, 9], [77, 9]]);

  // --- ceiling lamps, for the middle of the big rooms
  many('pool', [[39, 23], [47, 23, { r: 130 }], [8, 22], [18, 25, { r: 130 }], [65, 24], [74, 23, { r: 130 }], [57, 24, { r: 110 }], [64, 39], [74, 37, { r: 130 }], [57, 37, { r: 110 }], [36, 12], [47, 12], [40, 5], [50, 7, { r: 110 }], [57, 6, { r: 110 }], [64, 8, { r: 110 }], [60, 12], [73, 5, { r: 110 }], [75, 13, { r: 110 }], [18, 9], [6, 6, { r: 110 }]]);

  /* ---------- named areas, spots, where Daniel waits ---------- */
  var areas = [{ id: 'dining', name: 'The Dining Room', x: 0, y: 0, w: 27, h: 14 }, { id: 'floors', name: 'Guest Floors', x: 27, y: 0, w: 26, h: 14 }, { id: 'offices', name: 'The Offices', x: 53, y: 0, w: 27, h: 14 },
    { id: 'luggage', name: 'Luggage Hall', x: 0, y: 14, w: 27, h: 15 }, { id: 'lobby', name: 'The Lobby', x: 27, y: 14, w: 26, h: 15 }, { id: 'returns', name: 'Returns and Lost Property', x: 53, y: 14, w: 27, h: 15 },
    { id: 'platforms', name: 'The Platforms', x: 0, y: 29, w: 27, h: 16 }, { id: 'square', name: 'Station Square', x: 27, y: 29, w: 26, h: 16 }, { id: 'bankhall', name: 'The Bank of All Times', x: 53, y: 29, w: 27, h: 16 }];
  var spots = [];
  function spot(id, name, x, y, w, h, say) { var q = { id: id, name: name, x: x, y: y, w: w, h: h, act: 1 }; if (typeof say === 'function') { Object.defineProperty(q, 'say', { enumerable: true, get: say }); } else { q.say = say; } spots.push(q); return q; }
  spot('yearboard', 'The board of years', 12, 34, 4, 1, function () { return day() === 30 ? 'One line tonight. Old Street. I read it four times.' : 'It has years where the places should be. Our year is there too, right at the bottom.'; });
  spot('platform2', 'Platform 2', 10, 35, 4, 1, 'Four stamps, or no train. The Conductor says it very kindly, every time.');
  spot('cartrun', 'Luggage chute', 23, 34, 2, 1, 'Suitcases go down here with a big bump. I hope nobody packed any eggs.');
  spot('drift', 'The far gate', 38, 42, 4, 1, 'No road. All lines end here. The snow is taller than Daniel.');
  spot('snowlamps', 'Lamp posts', 35, 35, 2, 1, 'The lamps swing in the wind. They look very easy to hit with a snowball.');
  spot('ice', 'The ice', 45, 40, 3, 1, 'The fountain leaked, and then it froze. A knight fell over here this morning.');
  spot('snowman', 'The snowman', 34, 39, 1, 1, function () { var n = Math.floor((day() - 1) / 5); return ['One small ball of snow. It is a start.', 'Somebody gave him a tummy.', 'He has a head now. He looks surprised about it.', 'He has a carrot, two eyes and two arms.', 'He has a hat now. It is the doorman\'s hat. The doorman is looking for it.', 'He has a scarf and a label. The label says: Old Street. I like him.'][Math.min(5, n)]; });
  spot('greencloth', 'The green cloth', 58, 41, 3, 1, 'Money from six worlds, all in one line. Mr Penny says good morning to every coin.');
  spot('trunkroom', 'The luggage room', 15, 22, 2, 1, function () { return day() >= 30 ? 'It is empty. It sounds much bigger now.' : day() >= 26 ? 'There is more floor every day. Everybody is going home.' : 'Every trunk has a label, and every label has a home on it.'; });
  spot('luglift', 'The luggage lift', 23, 17, 1, 1, 'A very small lift for very small bags. Daniel put his arm in it once. Only once.');
  spot('writingtable', 'The writing table', 48, 26, 1, 2, 'The pen is on a chain. Somebody took one in 1102, and they have never forgotten it.');
  spot('noticeboard', 'The notice board', 33, 17, 1, 1, function () { return day() >= 26 ? 'Check out, check out, check out. The whole board is people going home.' : 'Lost: one parrot. Found: one parrot. Please talk to reception. Please do not talk to the parrot.'; });
  spot('lobbyphone', 'The lobby phone', 50, 27, 1, 1, 'It rings on Sundays. I always know who it is.');
  spot('returnsdesk', 'The returns desk', 65, 21, 2, 1, 'Something from every world comes back here. The book is so big that it needs its own table.');
  spot('lostdoor', 'Lost Property', 77, 17, 1, 1, 'It is only a door. I don\'t like it.');
  spot('poetbar', 'The end of the bar', 23, 7, 1, 1, 'A Go board, two bowls of stones, and one cold cup of tea. Old Li is never far away.');
  spot('dancefloor', 'The dance floor', 16, 8, 4, 4, function () { return gala() ? 'The lamps are lit, and the harp is in tune. Nearly.' : 'They dance here on Guest Night. Today a waiter is dancing with a broom.'; });
  spot('trolley', 'The linen trolley', 41, 12, 2, 1, 'Pillows on top, blankets below. Mrs Fong counts them every morning, and one is always missing.');
  spot('shelf', 'The window over the square', 42, 3, 2, 1, 'I can see the clock from here. It is the only one in the hotel with the right time.');
  spot('switchboard', 'The switchboard', 63, 5, 1, 1, 'Every little light is somebody\'s voice. Some of them have been waiting for a hundred years.');
  spot('secdesk', 'The appointment book', 75, 13, 3, 1, 'Next Friday is full. The Friday after it is full. This is a very full book.');
  // where he waits: [x, y] and the same as tx, ty for his evenings (ui/parts/pickup.js); where: "I'm waiting at ..."; with: where the person beside him stands
  var wait = {};
  [['lugdoor', 20, 27, 'the luggage room door'], ['seachest', 12, 19, 'the sea chest'], ['harp', 14, 19, 'the harp'], ['cookstool', 15, 21, 'the cook\'s stool', 16, 20], ['haldesk', 22, 25, 'Hal\'s desk', 21, 24], ['pirate', 9, 22, 'the pirate\'s chest', 8, 23], ['smallwindow', 9, 17, 'the small window'], ['cart', 18, 22, 'the brass cart'], ['armour', 15, 19, 'the suit of armour'], ['luglift', 22, 17, 'the luggage lift'], ['coats', 10, 19, 'the coat stand'], ['poetcorner', 14, 25, 'the quiet corner', 13, 25], ['lookup', 19, 26, 'the luggage room', 20, 27], ['clinicbed', 57, 5, 'the clinic', 59, 5], ['pipes', 5, 17, 'the warm pipes'], ['lugphone', 24, 22, 'the luggage room phone', 24, 21],
    ['dancefloor', 18, 10, 'the dance floor'], ['cage', 17, 19, 'the empty cage'], ['writingtrunk', 9, 25, 'the big trunk'], ['lobbycart', 39, 25, 'the Lobby', 40, 26], ['manstairs', 33, 20, 'the stairs'], ['platform2', 13, 35, 'Platform 2', 14, 34]].forEach(function (q) {
    wait[q[0]] = Object.assign([q[1], q[2]], { tx: q[1], ty: q[2], where: q[3], with: q[4] == null ? { tx: q[1] + 1, ty: q[2] } : { tx: q[4], ty: q[5] } }); });

  /* ---------- the people ----------
     who: their own sheet when it exists (the-crossing-people.js), else the townsperson they are made from. early: goes home when
     her work is done (the banks and the offices close, children go to bed). far: stands behind a counter, so she may talk from the
     other side of it. */
  var BASE = { cxmanager: 'boutique-owner', cxcarter: 'boutique-owner', cxclerk: 'boutique-owner', cxpat: 'may', cxlily: 'passer-lily', cxteller: 'passer-lily', cxpenny: 'office-man', cxsec: 'office-man', cxfong: 'grandma', cxlee: 'grandma', cxhal: 'jo', cxhale: 'nurse', cxnurse: 'look-2', cxcook: 'waiter', cxli: 'passer-lee', cxwong: 'driver', cxhugh: 'barista', cxvega: 'look-2', cxpirate: 'driver' };
  var people = [];
  function who(id) { var P = window.CX_PEOPLE; return P && P[id] && P[id].sheet || BASE[id] || id; }
  function person(id, name, x, y, dir, say, o) { var q = Object.assign({ id: id, name: name, x: x, y: y, dir: dir, voice: id, say: say }, o || {}), w = q.as || id; Object.defineProperty(q, 'who', { enumerable: true, get: function () { return who(w); } }); people.push(q); return q; }
  person('cxwong', 'The Conductor', 17, 35, 'down', ['Four stamps, please. No stamps, no train.', 'The midnight train is never late. The guests are.', 'All tickets, please. And all luggage with a label.'], { shop: 'cxplatform' });
  person('cxcarter', 'Ms Carter', 40, 18, 'down', ['Good morning! How can I help you?', 'I\'m so sorry. I can\'t change the rules, but I can tell you which one to use.', 'Your booking says one guest and one piece of luggage.'], { shop: 'hotel', far: 1 });
  person('cxpenny', 'Mr Penny', 59, 39, 'down', ['Please sign here, and write the date.', 'Gently, please. This coin is older than the hotel.', 'Seven hundred and seventy to the string, and they called it a thousand. Lovely.'], { shop: 'bank', far: 1, early: 1 });
  person('cxpat', 'Pat', 65, 19, 'down', ['If it was a gift, you can keep one.', 'Everything comes back in the end, dear. I just write it down.', 'Give me a good reason, and I\'ll find you a good stamp.'], { shop: 'lumi', far: 1 });
  var sec = person('cxsec', 'The secretary', 64, 9, 'down', ['The Manager isn\'t available until Friday.', 'Would you like to make an appointment to make an appointment?', 'I\'m afraid this Friday is not that Friday.'], { shop: 'clinic', far: 1, early: 1 });
  person('cxhal', 'Hal', 21, 24, 'down', ['He\'s the best luggage I\'ve ever had.', 'Mind the harp, please. It bites.', 'I only follow the list, miss. I don\'t write it.'], { shop: 'cxluggage', far: 1 });
  person('cxfong', 'Mrs Fong', 45, 11, 'down', ['Two pillows? Tell me everything.', 'I know who is in every room, dear. And who isn\'t.', 'If you turn on the heating, please close the window first!'], { shop: 'cxhouse' });
  person('cxcook', 'The cook', 12, 3, 'down', ['He\'s in the luggage room? Then the luggage gets noodles.', 'Two bowls. Always two bowls.', 'Breakfast is included. Seconds are included too, if you ask nicely.'], { shop: 'cxdining' });
  var lily = person('cxlily', 'Lily', 64, 4, 'up', ['Could you hold for a moment, please?', 'I can put you through to any year you like.', 'Your brother asked for the hotel song again. We don\'t have a hotel song.'], { shop: 'cxswitch' });
  // Thursday the 18th she calls the secretary from Lily's board ("he can't see your face"), so for that visit the two change places
  function onPhone() { var S = save(); return day() === 18 && S.phase === 'tasks' && S.visit === 1; }
  read(sec, 'shop', function () { return onPhone() ? 'cxswitch' : 'clinic'; }); read(lily, 'shop', function () { return onPhone() ? 'clinic' : 'cxswitch'; });
  person('cxli', 'Old Li', 35, 41, 'down', ['My train was at nine. It was a beautiful train. I watched it leave.', 'A poem doesn\'t need a ticket.', 'If I go home, who will miss the train?'], { shop: 'cxsquare' });
  person('cxclerk', 'The Going Home clerk', 51, 17, 'down', ['One form for each guest, please.', 'You need four stamps. They must be in the right boxes.', 'Next, please! Oh. You\'re the only one here.'], { shop: 'cxhome' });
  // Monday the 29th she sits at her small breakfast table, and has four minutes there too. The weekend before she isn't here at all:
  // the cook says she has her egg in 1851 at weekends, and her table is empty.
  var boss = person('cxmanager', 'The Manager', 72, 4, 'down', ['I have four minutes, and you have used one.', 'Which century is this about?', 'Come back on Friday, please.'], { shop: 'cxoffice', far: 1, early: 1, when: not(on(27, 28)) }), eats = on(29);
  // That day she also comes down to reception for the last box of the form. She never jumps while Chloe can see it.
  var DESK = [72, 4, 'down'], EGG = [16, 3, 'down'], FORM = [43, 20, 'left'], bossAt = null, bossDay = 0;
  function seen(a) { var P = window.ET && ET.P; return !!P && !!ET.G && ET.G.scene === 'out' && Math.abs(P.x / 16 - a[0]) < 19 && Math.abs(P.y / 16 - a[1]) < 12; }
  function bossSpot() {
    var S = save(), to = !eats() ? DESK : S.phase === 'tasks' && !S.visit ? EGG : S.phase === 'tasks' && S.visit === 1 ? FORM : DESK;
    if (to !== bossAt && (!bossAt || bossDay !== day() || !(seen(bossAt) || seen(to)))) { bossAt = to; } bossDay = day(); return bossAt;
  }
  read(boss, 'x', function () { return bossSpot()[0]; }); read(boss, 'y', function () { return bossSpot()[1]; }); Object.defineProperty(boss, 'dir', { enumerable: true, get: function () { return bossSpot()[2]; }, set: function () { } });
  person('cxhale', 'Dr Hale', 59, 5, 'left', ['Rest, warm water and no more poems after midnight.', 'The doctor isn\'t available. I know, because I\'m the doctor.', 'Say "ah". Now say it in your own century.']);
  person('cxteller', 'The junior teller', 66.5, 33.5, 'down', ['We\'re open. Mr Penny is just counting the small ones again.', 'I can copy your passport, but not your poem.', 'Could you sign it one more time, please?'], { far: 1, early: 1 });
  person('cxlee', 'The chestnut seller', 31, 34, 'down', ['Hot chestnuts! They\'re warmer than the hotel!', 'Take two bags, love. One is for the luggage.', 'It has snowed every day since I came here. I like it.'], { get early() { return !gala(); } });
  person('cxhugh', 'Sir Hugh', 46, 27, 'up', ['Could you tell me, what is a date of birth? I only know the season.', 'I slept on the floor. The bed was too kind.', 'They have taken my sword and given me a receipt.'], { when: not(last) });
  person('cxvega', 'Captain Vega', 63, 21, 'up', ['I\'d like to return this, because it belongs to next century.', 'The coffee was better in space. Everything else is better here.', 'In my time this hotel has a pool.'], { when: not(last), early: 1 });
  person('cxpirate', 'A pirate', 8, 23, 'down', ['I visit my chest on Tuesdays. We have a lot to talk about.', 'There\'s a man asleep on my treasure. He\'s very polite.'], { when: function () { return day() < 27 && (day() % 7 === 2 || day() === 6); } });

  /* ---------- the guests ----------
     From the other months, in their own clothes (CX_PEOPLE.guests: only the names come from there). at(day): where they are, [x, y, dir],
     or nothing when they are out. A half tile means sitting behind a table. say: ordinary days; ball: Guest Night; bye: from day 27. */
  var NAMES = {}; ((window.CX_PEOPLE && CX_PEOPLE.guests) || []).forEach(function (q) { NAMES[q.who] = q.name; });
  function when() { return storm() && !late() ? 27 : day(); }   // the crowd of the 28th only comes together in the evening
  function guest(sheet, name, voice, at, say, ball, bye, o) {
    var q = { id: 'g-' + sheet, name: NAMES[sheet] || name, who: sheet, voice: voice, guest: 1 }, spotOf = function (k, no) { return function () { var a = at(when()); return a ? a[k] : no; }; };
    read(q, 'x', spotOf(0, -9)); read(q, 'y', spotOf(1, -9)); read(q, 'dir', spotOf(2, 'down')); read(q, 'say', function () { return gala() && ball ? [ball] : day() > 26 && bye ? [bye] : say; });
    q.when = function () { return !!at(when()) && (!o || !o.when || o.when()); }; q.early = o && o.early; people.push(q);
    // whoever sits between two tiles still blocks them
    if (Props) { [Math.floor, Math.ceil].forEach(function (f) { var s = { }; read(s, 'p', function () { var a = at(when()); return a && a[0] % 1 && q.when() ? 'cx-seat' : 'cx-away'; }); read(s, 'x', function () { return f(q.x); }); read(s, 'y', function () { return Math.floor(q.y); }); T.push(s); }); }
    // the talk screen shows the same person
    var CAST = window.Speaker && Speaker.CAST; if (CAST && !CAST[voice]) { CAST[voice] = { name: q.name, art: sheet }; }
    return q;
  }
  if (window.Actors && Actors.world && Actors.WHO) { Actors.world(11, ['tang-2', 'song-m1', 'si-band3', 'chu-courta', 'tang-monk', 'shman2', 'song-m4', 'si-surfer', 'sw-boy', 'song-kid', 'sw-walk3', 'cxporter', 'cxmaid', 'cxwaiter'].filter(function (s) { return !Actors.WHO[s]; })); }
  guest('tang-2', 'A lady from 751', 'bjw2', function (d) { return d === 20 ? [15, 9, 'right'] : d === 28 ? [40, 23, 'left'] : d === 30 ? [16, 34, 'down'] : d % 2 ? [36, 20, 'up'] : [36, 11, 'left']; },
    ['I asked for a room with a moon. They gave me a form.', 'My hair has its own pillow. Mrs Fong understands.'], 'Would you like to dance? My sleeves are ready.', 'My brother is waiting with the horses. It\'s a long way to 751.', { when: function () { return !(last() && late()); } });
  guest('shman2', 'A gentleman from 1937', 'shman2', function (d) { return d === 20 ? [16, 9, 'left'] : d === 28 ? [41, 25, 'left'] : d === 30 ? [11, 35, 'right'] : [30, 27, 'up']; },
    ['I\'ve read this newspaper eleven times. It\'s still 1937 in there.', 'The coffee is excellent. The bill will be a surprise.'], 'I only know one dance, but I know it very well.', 'I\'m going home at nine. I\'ve packed everything except the view.', { when: function () { return !(last() && late()); } });
  guest('song-m1', 'A trader from 1102', 'bjm1', function (d) { return d === 20 ? [14, 11, 'right'] : d === 28 ? [35, 23, 'right'] : d > 28 ? null : [64, 36, 'up']; },
    ['I\'m counting my coins. Nine hundred and ninety eight... Oh no. One, two...', 'Could you lend me a finger? I\'ve run out of mine.'], 'The chestnuts are free tonight. I\'ve had nine bags.', 'I came with one bag, and I\'m leaving with six. Good business.');
  guest('si-band3', 'A singer from 1937', 'band3', function (d) { return d === 20 ? [23, 9.2, 'down'] : d === 28 ? [35, 26, 'right'] : d > 28 ? null : [20, 6, 'up']; },
    ['I sing here on Guest Night. Until then, I just hum.', 'The barman knows my song. He doesn\'t like it, but he knows it.'], 'This one is for everybody who is far from home.', 'I\'m taking the night train. Trains like my low songs.');
  guest('chu-courta', 'A lady from 599 BC', 'bjw1', function (d) { return d === 20 ? [19, 8, 'right'] : d > 27 ? null : [11.5, 7.75, 'down']; },
    ['This soup is very young. At home our soup is older than I am.', 'They gave me a fork. Is it for my hair?'], 'At home we dance for rain. Please don\'t tell the snow.', 'I\'ll miss the breakfast. I won\'t miss the forms.');
  guest('tang-monk', 'A monk from 751', 'bjmonk', function (d) { return d === 20 ? [14, 6, 'down'] : d === 30 ? null : [31, 25, 'left']; },
    ['I have no luggage. They gave me a label anyway.', 'I came for one night of quiet. That was in spring.'], 'I don\'t dance. I hold the coats.', 'I came with nothing, and now I have a hotel pen.');
  guest('song-m4', 'An official from 1102', 'bjm3', function (d) { return d === 20 ? [20, 8, 'left'] : d === 28 ? [34, 25, 'right'] : d > 28 ? null : d % 2 ? [68, 10.15, 'down'] : [45, 18, 'up']; },
    ['My hat doesn\'t fit in the lift, so I take the stairs.', 'I wrote this form, you know. I can\'t fill it in either.'], 'Please dance one arm away from me. It\'s the hat.', 'I have all four stamps. I\'ve never been so proud.');
  guest('si-surfer', 'A surfer, a little cold', 'surfer', function (d) { return d === 20 ? [19, 11, 'down'] : d > 28 ? null : d > 16 ? [3, 17, 'up'] : [49, 37, 'down']; },
    ['I asked for a room by the sea. This is the sea. It\'s just very hard.', 'I\'m not cold. My teeth are only talking to each other.'], 'I\'m dancing because it\'s warm in here.', 'Goodbye, snow. It was nice to meet you once.', { get early() { return day() < 17; } });
  guest('sw-boy', 'A boy', 'kidboy', function (d) { return d === 28 || d === 30 ? null : [48, 40, 'left']; }, ['Watch me! I can go backwards!', 'I fell over six times. Seven is my lucky number.'], null, null, { early: 1 });
  guest('song-kid', 'A little girl', 'bjkid', function (d) { return d === 28 || d === 30 ? null : [33, 38, 'right']; }, ['He\'s my snowman. You can talk to him, but he\'s shy.', 'My mum says one more minute. She said that an hour ago.'], null, null, { early: 1 });

  // who is there now: the others are neither drawn, nor in her way, nor on the map
  function present(q) { return (!q.when || q.when()) && !(q.early && late()); }

  /* ---------- the place ---------- */
  // by day he is in his corner of the Luggage Hall; on days 1 and 30 on Platform 2; in the evening ui/parts/pickup.js draws him
  function his() { return late() ? { tx: -99, ty: -99 } : home() ? { tx: 13, ty: 35 } : { tx: 13, ty: 20 }; }
  // the cat has the best places in the hotel
  var CATS = [[31, 26, 'sleep'], [14, 20, 'sleep'], [47, 23, 'sleep'], [18, 12, 'sleep'], [49, 11, 'sleep']], cats = [], i; for (i = 0; i < 30; i++) { cats.push(i === 16 ? [6, 17, 'sleep'] : CATS[i % CATS.length]); }
  var alive = { lamps: [], benches: [], flowers: [], secrets: [], walkers: [], cats: cats, strangers: [
    { id: 'cx-s1', art: 'cxporter', quiet: true, speed: 24, path: [[34, 21, 3], [48, 21, 2], [58, 22, 2], [59, 24, 4], [48, 21], [34, 21, 2], [24, 21, 4]] },
    { id: 'cx-s2', art: 'cxmaid', quiet: true, speed: 20, path: [[31, 11, 3], [50, 11], [50, 4, 2], [32, 4, 4], [50, 4], [50, 11, 2]] },
    { id: 'cx-s3', art: 'cxwaiter', quiet: true, speed: 24, path: [[14, 4, 4], [14, 7, 2], [18, 7, 3], [14, 10, 3], [17, 12, 2], [14, 7]] },
    { id: 'cx-s4', art: 'sw-walk3', quiet: true, speed: 18, path: [[20, 34, 5], [20, 40, 6], [22, 39, 2], [20, 34], [16, 34, 5]] }] };
  var place = { id: ID, title: 'The Crossing', month: 11, W: W, H: H, ground: g, paved: '', beyond: '#dfe9f0', areas: areas, B: B, things: T, exits: [], spots: spots, art: { home: null, clockroom: null },   // January's painted house has the same id as her room
    busStop: { tx: 12, ty: 35 }, lost: [[7, 35], [20, 40], [30, 36], [42, 37], [57, 38], [72, 37], [16, 19], [49, 25], [72, 23], [18, 12]],
    wait: wait, alive: alive, city: { x: 40, y: 8 } };
  read(place, 'BF', his);
  // she gets off the train on day 1; after that she starts at her own door
  read(place, 'start', function () { return day() === 1 && !(save().visit | 0) ? { tx: 12, ty: 35 } : { tx: CX.double && CX.double() ? 39 : 36, ty: 3 }; });
  Object.defineProperty(place, 'people', { enumerable: true, get: function () { return window.ET ? people.filter(present) : people; }, set: function () { } });
  Places.add(place); CX.place = place;
  if (!Town || !View || !Town.use) { return; }

  /* ---------- day changes: what is there, and what blocks her, is counted again when the day or the hour changes ---------- */
  var use0 = Town.use, stamp = '', ground0 = Town.drawGround, blocked0 = Town.blocked;
  function now() { return day() + '/' + (late() ? 1 : 0) + '/' + (CX.double && CX.double() ? 2 : 1); }
  function fresh() { if (here() && stamp !== now()) { stamp = now(); Town.use(place); } }
  Town.use = function () { stamp = now(); return use0.apply(this, arguments); };
  Town.drawGround = function () { fresh(); return ground0.apply(this, arguments); };
  Town.blocked = function () { fresh(); return blocked0.apply(this, arguments); };

  // Old Street's little changes and its rainy days (DATA.TOWN) stay on Old Street: here it only snows
  var TW = window.DATA && DATA.TOWN;
  function hand(key, mine) { var d0 = Object.getOwnPropertyDescriptor(TW, key), val = TW[key]; Object.defineProperty(TW, key, { configurable: true, enumerable: true, get: function () { return here() ? mine : d0 && d0.get ? d0.get.call(TW) : val; }, set: function (v) { if (d0 && d0.set) { d0.set.call(TW, v); } else { val = v; } } }); }
  if (TW && !TW.november) { TW.november = 1; hand('changes', []); hand('days', []); if (TW.patients) { hand('patients', []); } }

  // talking over a counter: it is one tile deep, so the person behind it is a little further away than on a street
  var near0 = Places.personNear;
  Places.personNear = function (x, y) {
    var q = near0.apply(this, arguments), best = null, bd = 36; if (q || !here()) { return q; }
    people.forEach(function (p) { if (!p.far || !present(p)) { return; } var dx = Math.abs(x - (p.x * T16 + 8)), dy = y - (p.y * T16 + 14), d = Math.hypot(dx, dy); if (dy > 0 && dx < 18 && d < bd) { bd = d; best = p; } }); return best;
  };

  /* ---------- the evening ----------
     Elsewhere the street is empty once her work is done. A hotel never is: whoever doesn't go home early stays where he was. */
  var queue0 = Town.queue, seen0 = Town.npcVisible;
  Town.npcVisible = function () { return here() && save().phase === 'nap' ? true : seen0.apply(this, arguments); };
  Town.queue = function (c, t) {
    queue0.apply(this, arguments); if (!here() || save().phase !== 'nap' || !window.Actors) { return; }
    var e = window.PickUp && PickUp.entry && PickUp.entry(day()), cx = View.cam[0] - 24, cy = View.cam[1] - 8;
    people.forEach(function (q, k) {
      if (!present(q) || (e && e.with === q.id)) { return; } var px = q.x * T16 + 8, py = q.y * T16 + 14, id = q.who, p = { dir: q.dir, seed: 4 + k }; if (px < cx || py < cy || px > cx + View.UW + 48 || py > cy + View.UH + 72) { return; }
      View.queue(py, function (cc) { Actors.draw(cc, id, px, py, window.Shadow ? Object.assign({ noShadow: true }, p) : p); }, window.Shadow ? function (cc) { Shadow.actor(cc, id, px, py, p); } : null); });
  };

  /* ---------- the light ----------
     js/core/light.js gives one colour to the whole street. Here the rooms are warm and the snow is blue, so this place keeps its own
     light map: made once for the hour and the day, then only copied. The lamps of all things are in it (their `light`). */
  var Light = window.Light, OUT = [0, 29, 53, 16];   // the platforms and the square, in tiles
  var IN = { morning: [250, 236, 214], day: [250, 238, 220], afternoon: [250, 230, 202], evening: [218, 178, 144], night: [160, 126, 114] };
  var SNOW = { morning: [240, 238, 246], day: [240, 243, 250], afternoon: [228, 224, 240], evening: [108, 122, 184], night: [72, 88, 150] };
  var lm = null, lx = null, lkey = '';
  /* Glows in this place fall off in many small steps, and where two meet the brighter one wins: with the usual three steps, added
     up, a hundred lamps would draw a hundred white discs. While fn runs, View.glow is one of these: k = how strong, wide = how far.
     base: the hour's colour on the light map, to be lit up to WARM; without it the glow is a little shine on the picture itself. */
  var WARM = [255, 226, 172], COOL = [206, 214, 226], REDS = [255, 150, 140];
  function soften(k, wide, base, fn) {
    var glow0 = View.glow; View.glow = function (c, x, y, r, col, a, ry) {
      var q = String(col || '').split(',').map(Number), to = q[1] < 130 ? REDS : q[2] > q[0] ? COOL : WARM, n = base ? 12 : 6, i, j, e = ry ? ry / r : 1, R = Math.round(r * wide / 2) * 2, s = Math.min(1, (a == null ? 0.28 : a) * k);
      if (R < 6 || s <= 0) { return; } x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; c.save(); c.globalCompositeOperation = base ? 'lighten' : 'lighter';
      for (i = 0; i < n; i++) { var f = (i + 1) / n, rr = R * (1 - i / n), hh = Math.max(2, Math.round(rr * e / 2) * 2); f = s * f * (2 - f);
        c.fillStyle = base ? 'rgb(' + base.map(function (v, m) { return Math.round(v + Math.max(0, to[m] - v) * (to === WARM ? Math.pow(f, m ? 0.75 : 1.15) : f)); }) + ')' : 'rgba(' + (to === REDS ? '120,20,10' : to === COOL ? '40,60,70' : '100,74,34') + ',' + (s / n).toFixed(4) + ')';
        for (j = -hh; j < hh; j += 2) { var z = (j + 1) / hh, m2 = Math.round(rr * Math.sqrt(Math.max(0, 1 - z * z)) / 2) * 2; c.fillRect(x - m2, y + j, m2 * 2, 2); } } c.restore(); };
    try { fn(); } finally { View.glow = glow0; }
  }
  function outside(q) { return q.y >= 30 && q.x < 53; }
  function lightMap(t) {
    var ph = Light.phase(), dark = ph === 'evening' || ph === 'night', key = ph + '/' + now(), cam = [View.cam[0], View.cam[1]], k = 32; if (lm && key === lkey) { return lm; } lkey = key;
    if (!lm) { lm = document.createElement('canvas'); lm.width = W * k; lm.height = H * k; lx = lm.getContext('2d'); lx.imageSmoothingEnabled = false; }
    var all = last() ? 22 : 0, ing = IN[ph].map(function (v) { return Math.min(255, v + all); });   // on the last night every lamp in the hotel is lit
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.fillStyle = 'rgb(' + ing + ')'; lx.fillRect(0, 0, W * k, H * k); lx.fillStyle = 'rgb(' + SNOW[ph] + ')'; lx.fillRect(OUT[0] * k, OUT[1] * k, OUT[2] * k, OUT[3] * k); lx.fillRect(k, 11 * k, 8 * k, 3 * k); lx.fillRect(OUT[2] * k, 44 * k, (W - OUT[2]) * k, k);
    if (dark) { lx.globalCompositeOperation = 'lighter'; lx.fillStyle = 'rgba(255,214,40,.32)'; lx.fillRect(k, 30 * k, 20 * k, 2 * k); lx.fillRect(24 * k, 30 * k, 2 * k, 2 * k); lx.fillStyle = 'rgba(255,214,40,.12)'; lx.fillRect(k, 32 * k, 25 * k, 18); lx.globalCompositeOperation = 'source-over'; }   // the glass side of the hotel
    View.setCam(0, 0);
    try { [0, 1].forEach(function (o) { lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.beginPath(); if (o) { lx.rect(OUT[0], OUT[1] * k, OUT[2] * k, OUT[3] * k); } else { lx.rect(0, 0, W * k, 11 * k); lx.rect(9 * k, 11 * k, (W - 9) * k, 3 * k); lx.rect(0, 14 * k, W * k, 15 * k); lx.rect(OUT[2] * k, OUT[1] * k, (W - OUT[2]) * k, 15 * k); } lx.clip(); if (dark || !o) { soften(dark ? (o ? 2.6 : 3) : 1.6, dark ? 1.7 : 1.5, o ? SNOW[ph] : ing, function () { T.forEach(function (q) { if (outside(q) === !!o) { Props.light(lx, q, 0, dark); } }); }); } lx.restore(); }); } catch (e) { View.err(e); } finally { View.setCam(cam[0], cam[1]); }
    return lm;
  }
  // a lamp's own shine on top, so the glass, the flames and the brass sparkle in the dark
  var FIRES = { 'cx-fire': 1, 'cx-stove': 1, 'cx-chestnut': 1 };
  function shine(c, t, dark) {
    var x0 = View.cam[0] / T16 - 6, y0 = View.cam[1] / T16 - 2, x1 = x0 + View.UW / T16 + 7, y1 = y0 + View.UH / T16 + 8;
    c.save(); soften(dark ? 1.1 : 0.9, 0.55, null, function () { T.forEach(function (q) { var p = q.p; if ((!dark && !FIRES[p]) || q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) { return; } Props.light(c, q, t, dark); }); }); c.restore();
  }
  if (Light && Light.apply) {
    var apply0 = Light.apply;
    Light.apply = function (c, sc, t) {
      if (sc !== 'out' || !here()) { return apply0.apply(this, arguments); } var m = lightMap(t), ph = Light.phase();
      View.screen(c); c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(m, -Math.round(View.cam[0] * 2), -Math.round(View.cam[1] * 2)); c.restore(); shine(c, t, ph === 'evening' || ph === 'night'); View.world(c);
    };
  }

  /* ---------- the snow ----------
     It never stops, and it never comes in: only over the platforms, the square and the kitchen yard. No leaves, no birds. */
  var FLAKES = [], BOX = [340, 200], n; if (Pix && Pix.hash) { for (n = 0; n < 340; n++) { FLAKES.push({ x: Pix.hash(n, 1, 71) * BOX[0], y: Pix.hash(n, 2, 72) * BOX[1], v: 9 + Pix.hash(n, 3, 73) * 13, s: Pix.hash(n, 4, 74), p: Pix.hash(n, 5, 75) * 6.28 }); } }
  function snow(c, t) {
    var ox = View.cam[0], oy = View.cam[1], vw = View.UW, vh = View.UH, heavy = storm(), many = heavy ? 340 : day() === 1 ? 80 : 120, wind = heavy ? 13 : 4, k, f, x, y, i, j;
    if (oy + vh < 11 * T16 || (oy + vh < OUT[1] * T16 && ox > 9 * T16) || (ox > OUT[2] * T16)) { return; }
    if (View.still()) { t = 3; } View.world(c); c.save(); c.beginPath(); c.rect(0, OUT[1] * T16, OUT[2] * T16, OUT[3] * T16); c.rect(T16, 11 * T16, 8 * T16, 3 * T16); c.clip();
    if (heavy) { c.fillStyle = 'rgba(226,234,246,.2)'; c.fillRect(ox - 1, oy - 1, vw + 2, vh + 2); }   // day 28: she can hardly see the other side of the square
    for (k = 0; k < many; k++) { f = FLAKES[k]; x = f.x + Math.sin(t * 0.8 + f.p) * 5 + t * wind * (0.6 + f.s); y = f.y + t * f.v * (heavy ? 2.2 : 1);
      x = ((x - ox) % BOX[0] + BOX[0]) % BOX[0] + ox - 8; y = ((y - oy) % BOX[1] + BOX[1]) % BOX[1] + oy - 8; i = (f.s > 0.86 ? 2 : f.s > 0.6 ? 1.5 : f.s > 0.25 ? 1 : 0.5) + (heavy ? 0.5 : 0); x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
      if (i > 0.5) { c.fillStyle = 'rgba(120,150,184,.5)'; c.fillRect(x + 0.5, y + 0.5, i, i); } c.fillStyle = k % 4 ? '#ffffff' : '#cfe2f0'; c.fillRect(x, y, i, i); }
    c.restore(); View.world(c);
  }
  var Life = window.Life;
  if (Life && Life.air) {
    var air0 = Life.air, birds0 = Life.queue;
    Life.air = function (c, sc, t) { if (sc !== 'out' || !here()) { return air0.apply(this, arguments); } snow(c, t || 0); };
    if (birds0) { Life.queue = function (c, sc) { if (sc === 'out' && here()) { return; } return birds0.apply(this, arguments); }; }
  }

  /* ---------- the town map (M) and the round one in the corner: the real hotel, made small ---------- */
  var city = {}, busy = false;
  function cityPic() {
    var dark = late(), key = now(), im, k, a, c, i, j, cam; if (city.key === key && city.n > 1) { return city.cv; } if (!here() || busy) { return city.cv || null; }
    if (city.key !== key) { city = { key: key, n: 0 }; } im = document.createElement('canvas'); im.width = im.naturalWidth = 1280; im.height = im.naturalHeight = 720; c = im.getContext('2d'); a = document.createElement('canvas'); a.width = 640; a.height = 360; k = a.getContext('2d'); cam = [View.cam[0], View.cam[1]]; busy = true;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; k.imageSmoothingEnabled = false;
    var UW = View.UW; View.UW = 320;
    try { for (j = 0; j < 4; j++) { for (i = 0; i < 4; i++) { View.setCam(i * 320, j * 180); ground0.call(Town, k, 0); queue0.call(Town, k, 0); View.flush(k); if (dark && Light) { View.screen(k); k.globalCompositeOperation = 'multiply'; k.globalAlpha = 0.75; k.drawImage(lightMap(0), -i * 640, -j * 360); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; } c.drawImage(a, i * 320, j * 180, 320, 180); } } } catch (e) { View.err(e); } finally { View.UW = UW; View.setCam(cam[0], cam[1]); busy = false; }
    city.n++; city.cv = im; return im;
  }
  window.addEventListener('load', function () {
    var TM = window.TownMap; if (!TM || !TM.paint || TM.november) { return; } TM.november = 1; var paint = TM.paint, painted = TM.painted, plan = TM.plan;
    // on the big map each area's name lies on one open row of its floor (ui/parts/townmap.js looks for the longest path)
    var place0 = TM.place, ROW = { dining: 7, floors: 12, offices: 12, luggage: 23, lobby: 21, returns: 24, platforms: 34, square: 36, bankhall: 37 }, NAMEROW = {}; areas.forEach(function (a) { for (var x = a.x + 2; x < a.x + a.w - 2; x++) { NAMEROW[x + ',' + ROW[a.id]] = 1; } });
    if (place0) { TM.place = function () { var p = place0.apply(this, arguments); if (p && p.id === ID) { p.tile = function (x, y) { return NAMEROW[x + ',' + y] ? '.' : 'x'; }; } return p; }; }
    TM.painted = function (p) { var d = p && p.id === ID && here() ? cityPic() : null; return d ? { day: d, night: null } : painted.apply(this, arguments); };
    TM.paint = function () { var q = paint.apply(this, arguments), d = here() && q && q.cv && cityPic(); if (d) { q.cx = city.key; var c = q.cv.getContext('2d'); c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(d, 0, 0, q.cv.width, q.cv.height); c.restore(); } return q; };
    // it keeps its picture until the day or the hour changes
    TM.plan = function () { var q = plan.apply(this, arguments); if (here() && q && q.cx !== now()) { q.partial = true; q = plan.apply(this, arguments); } return q; };
  });
})();

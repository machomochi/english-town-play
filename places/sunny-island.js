/* EnglishTown: Sunny Island (July's place; plans/07-july/map.md). 80 by 45 tiles, nine areas, sea all round.
   North: Lighthouse Point, the Hill Temple with its stone steps, Quiet Cove behind the cave. Middle: the fish farm and the
   boat yard, the Village Lanes (home is the One Night Inn), the Main Beach. South: Harbour Street, the Ferry Pier, South Sands.
   Buildings and ground letters are in sunny-island-art.js, things in sunny-island-props.js, insides in sunny-island-rooms.js,
   people in sunny-island-cast.js. Shape of this file: places.js. Loaded in July only. Plain script. Needs places.js. */
(function () {
  'use strict';
  if (!window.Places) { return; }
  var W = 80, H = 45, SI = window.SI = window.SI || {};
  // what depends on the day reads it when asked, so nothing has to be reloaded
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +save().day || 1; }
  function landing() { return day() <= 2; }               // the steamer sits on the sandbar
  function dry() { var d = day(); return d === 28 || d === 29; }   // the Dry Day party
  function sailing() { return day() >= 30; }
  function until30() { return !sailing(); }
  function usual() { return !dry(); }

  /* ---------- the coast ----------
     Curves through points, in tiles. Everything inside LAND is dry; the rings round it are made from the distance. */
  function curve(p) {
    var out = [], n = p.length, i, t;
    for (i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (t = 0; t < 1; t += 0.125) { out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); })); }
    }
    return out;
  }
  function inside(p, x, y) { var r = false, i, j; for (i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) { r = !r; } } return r; }
  var LAND = curve([[6, 5.5], [10, 4], [15, 4.3], [19, 6], [24, 5.2], [30, 3.6], [38, 2.8], [47, 3], [54, 4.6], [58, 4], [62, 2.7], [68, 3], [72, 5.5], [71.5, 9], [71, 13], [73, 17], [72, 21.5], [69, 24.5], [65.5, 26.5], [63.5, 29.5], [63.5, 32.5],
    [66, 34.8], [70, 35.5], [71.6, 37.6], [68, 40], [61.5, 40.8], [57.5, 38.8], [54, 37], [50, 38], [45, 38.2], [36, 38], [28, 38.8], [20, 38], [12, 37.6], [8, 34.5], [6.8, 30.5], [8, 27], [10.5, 23.8], [10.5, 20.5], [8.5, 17], [5, 13.5], [4.2, 9]]);
  var BAR = curve([[60, 32], [66, 32.4], [73, 32.6], [77.6, 33.6], [76, 35.4], [70, 36.2], [62, 36]]);   // days 1 and 2 only
  var GRASS = curve([[7.5, 7], [12.5, 6], [20, 8], [28, 6.2], [38, 4.6], [48, 4.8], [55, 7], [55.5, 12], [54, 14.5], [51.5, 18], [51, 24], [50.5, 29], [46, 31], [34, 30], [24, 31], [15.5, 30.5], [17, 24], [15.8, 18], [11, 14], [7.5, 11]]);
  var COVE = curve([[60, 3.8], [65.5, 4], [67, 6.4], [64, 8.6], [60, 9]]);
  function h3(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function make(bar) {
    var g = Places.grid(W, H, 'W'), dryAt = [], x, y, i, j, d, m;
    for (y = 0; y < H; y++) { for (x = 0; x < W; x++) { dryAt.push(inside(LAND, x + 0.5, y + 0.5) || (bar && inside(BAR, x + 0.5, y + 0.5))); } }
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        d = 99; m = !dryAt[y * W + x];
        for (j = Math.max(0, y - 7); j <= Math.min(H - 1, y + 7); j++) { for (i = Math.max(0, x - 7); i <= Math.min(W - 1, x + 7); i++) { if (dryAt[j * W + i] === m) { d = Math.min(d, Math.hypot(i - x, j - y)); } } }
        if (m) { g.set(x, y, d <= 1.5 ? 'z' : d < 4.3 + 1.6 * Math.sin(x * 0.31 + y * 0.17) + h3(x, y) * 0.5 ? 'm' : 'W'); } else { g.set(x, y, d <= 1 ? 'v' : inside(GRASS, x + 0.5, y + 0.5) || inside(COVE, x + 0.5, y + 0.5) ? 'j' : 'y'); }
      }
    }
    // --- the hill: a line of rocks along its foot, three ways up (the steps, the lighthouse path, the beach path)
    for (x = 16; x < 56; x++) { if (x < 42 || x > 46) { if (x < 52 || x > 54) { g.set(x, 13 - (Math.sin(x * 0.7) > 0.5 ? 1 : 0), 'x'); if (h3(x, 4) > 0.45) { g.set(x, 12, 'x'); } } } }
    g.rect(42, 11, 1, 3, 'x').rect(46, 11, 1, 3, 'x').rect(43, 11, 3, 6, 'n').rect(38, 10, 14, 1, 'k').rect(37, 9, 15, 1, 'k');
    [[21, 7], [24, 6], [33, 4], [34, 5], [52, 5], [53, 6], [28, 5]].forEach(function (q) { g.set(q[0], q[1], 'x'); });
    // the ridge path from the lighthouse to the temple, and down to the beach on the other side
    g.path([[11, 10], [16, 10], [22, 9], [30, 9], [37, 9]], 2, 'y').path([[51, 9], [53, 11], [53, 16]], 2, 'y').path([[12, 11], [12, 16]], 2, 'y');
    // --- Quiet Cove: rock all round, one way in
    for (y = 0; y < 14; y++) { g.set(57, y, 'x'); if (y > 2) { g.set(56 + (y % 3 ? 2 : 0), y, 'x'); } }
    g.rect(57, 11, 20, 3, 'x').rect(63, 11, 2, 3, 'y').set(76, 10, 'x').set(75, 10, 'x');
    // --- the village: two lanes across, two lanes down to the sea, a yard with the well behind the inn
    g.rect(17, 24, 35, 2, 'k').rect(16, 17, 34, 2, 'k').rect(31, 14, 12, 3, 'k').rect(43, 17, 3, 17, 'k').rect(26, 24, 2, 10, 'k').rect(21, 17, 2, 8, 'k').rect(28, 17, 2, 8, 'k').rect(35, 30, 9, 1, 'k').rect(34, 27, 10, 1, 'k');
    // --- Harbour Street and the pier: one long boardwalk, and the pier with its head
    g.rect(10, 33, 35, 3, 'q').rect(43, 33, 8, 3, 'q').rect(32, 36, 16, 1, 'q').rect(37, 36, 5, 8, 'q').rect(32, 41, 10, 3, 'q');
    // --- the cafe's deck; the fish farm's jetty
    g.rect(51, 21, 9, 2, 'q').rect(2, 20, 12, 2, 'q');
    // water round the jetty and the ferry's berth is deep enough for boats
    g.swap(1, 16, 8, 9, 'z', 'm').swap(42, 40, 16, 4, 'z', 'm');
    return g;
  }
  var ground = make(false), first = make(true);
  function tile(x, y) { return (landing() ? first : ground).get(x, y); }

  /* ---------- buildings ----------
     The door is the tile below dx. shut(): a door that stays shut; what she reads or thinks there is in `spots`. */
  var B = [], doors = [];
  function b(id, kind, name, x, y, w, h, o) { var q = Object.assign({ id: id, kind: 'si-' + kind, name: name, x: x, y: y, w: w, h: h, dx: x + (w >> 1), dy: y + h }, o || {}); B.push(q); return q; }
  function open(id, kind, name, x, y, w, h, o) { return b(id, kind, name, x, y, w, h, Object.assign({ open: 1 }, o || {})); }
  function shut(id, kind, name, x, y, w, h, say, o) { var q = b(id, kind, name, x, y, w, h, o), s = { id: 'door-' + id, name: name, x: q.dx, y: q.dy, w: 1, h: 1, act: 1 }; if (typeof say === 'function') { Object.defineProperty(s, 'say', { enumerable: true, get: say }); } else { s.say = say; } doors.push(s); q.dy = -9; return q; }
  // the lesson places and home
  open('home', 'inn', 'One Night Inn', 37, 20, 6, 4, { word: 'ONE NIGHT INN', who: 'Auntie Pearl' });
  open('cafe', 'cafe', "Mimi's Beach Café", 53, 18, 5, 3, { word: "MIMI'S", who: 'Mimi' });
  open('phone', 'phone', "Dev's Phone Shop", 28, 30, 5, 3, { word: 'PHONES', who: 'Dev' });
  open('ferry', 'ticket', 'Ticket Hut', 46, 30, 4, 3, { word: 'TICKETS', who: 'Captain Joe' });
  // the village
  shut('noodlehut', 'noodle', "Cook Su's Noodle Hut", 30, 21, 5, 3, function () { return dry() ? 'The fire is out. Cook Su is on the beach today, with every dish he knows.' : 'It smells of soup and ginger. Every stool has sand on it.'; }, { word: 'NOODLES' });
  shut('bakery', 'shop', 'Bakery', 46, 21, 4, 3, 'Warm bread! The sign says: Open until the rain.', { goods: 'bakery', word: 'BREAD' });
  shut('house1', 'house', 'Village house', 23, 21, 4, 3, 'White walls and a dark roof. A round fan is drying on the door.', { v: 0 });
  shut('house2', 'house', 'Village house', 17, 21, 4, 3, 'Somebody painted the window blue. The paint is still wet. It rains on it every day.', { v: 1 });
  shut('house3', 'house', 'Village house', 17, 14, 4, 3, 'Red brick, like the lanes in Shanghai. For a second I look for our door.', { v: 2 });
  shut('house4', 'house', 'Village house', 23, 14, 4, 3, 'A note on the door says: Gone for one night. The paper is very old.', { v: 3 });
  shut('house5', 'house', 'Village house', 47, 14, 4, 3, 'Four umbrellas stand by the door. One is silk, one is paper, and two are plastic.', { v: 4 });
  shut('bikes', 'bikes', 'Bike rental', 37, 28, 4, 2, 'Bikes for rent! says the sign. But every bike is stuck to the rack.', { word: 'BIKES' });
  // Harbour Street
  shut('seafood', 'shop', 'Seafood restaurant', 21, 30, 4, 3, 'Fish, crabs and shrimps in big glass tanks. They look at me. I look at them.', { goods: 'seafood', word: 'SEAFOOD' });
  shut('driedfish', 'shop', 'Dried fish shop', 16, 30, 4, 3, 'Rows and rows of dried fish. I smell it before I see it.', { goods: 'driedfish', word: 'DRIED FISH' });
  shut('shellstall', 'stall', 'Shell stall', 11, 31, 4, 2, 'These shells are near me. Those shells are at the back. I want one of each!', { word: 'SHELLS' });
  b('waitshed-roof', 'shed', 'Waiting shed', 33, 31, 4, 2, { v: 0, dy: -9 });
  // the north
  shut('lighthouse', 'lighthouse', 'Lighthouse', 9, 7, 3, 3, function () { return dry() ? 'The lamp is on! The whole tower is warm.' : 'One hundred and one steps, says the wall. The lamp at the top is dark.'; });
  shut('temple', 'temple', 'Hill temple', 41, 4, 7, 5, 'It is cool and quiet inside. Somebody lit three sticks of incense.', { kind: 'temple', wall: '#c8443a', band: '#f1d413', roof: '#3f8a52', dx: 44 });
  b('poethut', 'poet', "Old Li's hut", 60, 4, 3, 3, { dy: -9 });
  // the beach and the boat yard
  shut('surfshack', 'surf', 'Surf shack', 57, 14, 4, 3, 'Boards for rent. A paper fish on the wall says: Big waves soon!', { word: 'SURF' });
  shut('kenhut', 'ken', "Ken's photo hut", 67, 14, 3, 2, "A little yellow door. Behind it I can hear music from a very old radio.", { word: 'PHOTOS' });
  shut('boatyard', 'shed', 'Tool shed', 13, 17, 4, 2, 'A big lock and a small sign. The sign says: Not ready.', { v: 1, word: 'TOOLS' });

  /* ---------- things on the island ---------- */
  var T = [];
  function add(p, x, y, o) { var q = Object.assign({ p: p.charAt(0) === '*' ? p.slice(1) : 'si-' + p, x: x, y: y }, o || {}); T.push(q); return q; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], Object.assign({}, o || {}, q[2] || {})); }); }
  // a thing that is there only on some days: on the others it has no drawing and doesn't block her
  function onDays(when, p, x, y, o) { var q = add(p, x, y, o), id = q.p; Object.defineProperty(q, 'p', { enumerable: true, get: function () { return when() ? id : 'si-away'; } }); return q; }
  function read(q, key, fn) { Object.defineProperty(q, key, { enumerable: true, get: fn }); return q; }
  // --- the Ferry Pier
  add('island-arch', 37, 36);
  read(add('weather-board', 44, 35), 'lines', function () { var d = day(); return d < 27 ? ['RAIN AT 3:00', 'FERRY: SOON'] : d === 27 ? ['RAIN AT 3:00', 'FERRY: NOW'] : ['NO RAIN', 'FERRY: NOW']; });
  read(add('ferry-bell', 36, 42), 'v', function () { return sailing() ? 1 : 0; });
  add('tea-table', 33, 35); add('*crates', 45, 33); add('*planter', 36, 33); add('luggage', 31, 36);
  many('*bench', [[33, 33], [32, 41]]); many('lantern', [[36, 38], [42, 38], [32, 43], [47, 36], [51, 34]]); add('buoy', 35, 39); many('buoy', [[58, 43], [28, 42]]);
  onDays(sailing, 'ferry-white', 42, 41); many('beach-grass', [[48, 37], [30, 37], [52, 35]]); many('palm', [[52, 32, { flip: 1 }], [50, 36]]);
  // --- Harbour Street
  add('postbox-stuffed', 25, 33); add('postcard-rack', 20, 33); add('shell-baskets', 9, 33); many('lantern', [[15, 33], [26, 35], [10, 35]]); add('*planter', 28, 33);
  many('*bench', [[17, 35], [22, 35]]); many('palm', [[13, 37], [7, 31]]); many('palm-2', [[19, 37]]); many('*boat', [[14, 40], [21, 41], [31, 40]]); many('beach-chair', [[27, 37], [29, 36]]); add('umbrella-yellow', 28, 36); add('buoy', 17, 42); add('net-rack', 11, 36);
  // --- the fish farm and the boat yard
  many('fish-raft', [[3, 17], [1, 23], [6, 23]]); many('net-rack', [[9, 23], [13, 23], [17, 26]]); add('half-boat', 10, 27); many('*crates', [[11, 19], [12, 19], [9, 27]]); add('*boat', 1, 28); add('lantern', 13, 19); add('buoy', 1, 15); add('buoy', 1, 22); many('beach-grass', [[8, 29], [16, 28], [9, 18]]);
  // --- Lighthouse Point
  add('rain-gauge', 14, 9); many('rock-pool', [[6, 13], [10, 14], [12, 4]]); many('beach-rocks', [[5, 7], [4, 11]]); add('*bench', 6, 10); add('*flowers', 13, 7); many('beach-grass', [[7, 12], [16, 8], [5, 9]]); add('starfish', 9, 13); add('crab', 9, 15); add('lantern', 12, 9);
  // --- the Hill Temple: wish boards on one side, the lookout on the other
  many('wish-boards', [[34, 8], [37, 8]]); add('*wish-tree', 30, 5); add('*telescope', 51, 7); add('*bench', 49, 7); many('lantern', [[40, 9], [48, 9], [41, 14], [47, 13]]); many('*tree', [[26, 6], [38, 4], [49, 4], [20, 9], [24, 8]]); many('*flowers', [[36, 5], [48, 6], [29, 11], [33, 11], [22, 11], [50, 11]]); many('*bush', [[39, 6], [27, 11], [49, 11], [19, 11]]);
  add('*bench', 40, 15);
  // --- Quiet Cove
  add('cave', 62, 13); add('moon-rock', 65, 6); many('palm', [[69, 6], [59, 9]]); add('palm-2', 60, 9); add('beach-rocks', 71, 7, { flip: 1 }); many('starfish', [[62, 10], [66, 10], [69, 9]]); add('crab', 67, 10); many('beach-grass', [[64, 4], [68, 5], [61, 8]]); add('*boat', 73, 3); add('sandcastle', 68, 4, { v: 0 });
  // --- the Village Lanes: the yard behind the inn, washing, gardens, cats
  add('well', 38, 15); many('washing', [[32, 14], [19, 27]]); add('bike-rack-rusty', 33, 28); many('lantern', [[36, 24], [43, 26], [28, 26], [22, 20], [46, 20], [16, 24]]);
  add('*apple-tree', 30, 27); add('gramophone', 38, 32, { play: 1 }); many('*tree', [[24, 28], [21, 28], [15, 20]]); many('*flowers', [[29, 28], [23, 26], [45, 28], [47, 26], [36, 28], [19, 19], [41, 28], [38, 32], [41, 32]]); many('*bush', [[25, 28], [32, 27], [50, 20], [22, 27], [35, 19], [49, 27]]); many('*crates', [[35, 23], [50, 22]]); add('*bench', 47, 27);
  // --- the Main Beach: twelve umbrella tables, chairs by the water, the bandstand
  [[52, 24], [55, 24], [58, 24], [50, 27], [53, 27], [56, 27], [59, 27], [62, 27], [51, 30], [54, 30], [57, 30], [60, 30]].forEach(function (q, i) {
    var u = 'umbrella-' + ['red', 'yellow', 'red', 'blue'][(i + (i >> 2)) % 4];// on the Dry Day four of them make room to dance
    if (q[0] < 56 || q[1] > 29) { add(u, q[0], q[1]); return; } read(onDays(usual, u, q[0], q[1]), 'noBlock', dry);
  });
  add('bandstand', 61, 19); add('lifeguard-tower', 70, 20); add('surfboards', 61, 15); add('photo-string', 70, 16); many('beach-chair', [[68, 24], [64, 26], [71, 18], [52, 28], [59, 31]]); add('umbrella-blue', 70, 23); add('umbrella-red', 66, 26);
  many('palm', [[51, 19], [71, 14], [67, 19]]); many('palm-2', [[59, 19], [65, 15]]); many('beach-grass', [[60, 17], [68, 18], [55, 16], [64, 23], [49, 29]]); many('lantern', [[52, 20], [59, 20], [66, 17]]); add('starfish', 70, 24); add('bottle', 67, 26); add('buoy', 77, 20); add('*boat', 75, 24);
  // --- South Sands
  read(add('sandcastle', 61, 36), 'v', function () { return day() % 3; }); many('sandcastle', [[65, 38]], { v: 1 }); many('beach-rocks', [[69, 37], [67, 39, { flip: 1 }]]); add('rock-pool', 57, 36); many('bottle', [[62, 40], [59, 38]]); many('crab', [[66, 37], [64, 40]]); many('starfish', [[60, 39], [68, 36]]); many('palm', [[55, 34]]); add('palm-2', 66, 36); many('beach-grass', [[56, 36], [62, 34], [58, 39]]);
  read(onDays(function () { return day() >= 9; }, 'driftwood-chair', 62, 30), 'noBlock', function () { return day() < 9; });
  onDays(landing, 'steamer', 63, 30, { still: 1 }); onDays(function () { return !landing(); }, 'buoy', 72, 33); add('buoy', 75, 29);
  // --- the Dry Day (28 and 29): flags, lanterns from the bandstand to the cafe, Cook Su's stall, everybody's lunch
  [[32, 36], [42, 36], [50, 24], [55, 24], [60, 24]].forEach(function (q) { onDays(dry, 'flags-string', q[0], q[1]); });
  [[53, 22], [58, 22], [63, 22]].forEach(function (q) { onDays(dry, 'lanterns-string', q[0], q[1]); });
  read(onDays(dry, 'sustall', 58, 23), 'noBlock', usual);
  // the day the ferry stops for them there are no umbrellas to shut; before it, they shut for the rain at three
  if (window.SIProps && !SIProps.byPlace) { var forced = null; SIProps.byPlace = 1; Object.defineProperty(SIProps, 'rain', { enumerable: true, configurable: true, get: function () { var s = save(); return forced != null ? forced : day() < 28 && s.phase === 'tasks' && (s.visit | 0) >= 2; }, set: function (v) { forced = v == null ? null : !!v; } }); }

  /* ---------- three things only this file needs ---------- */
  var Props = window.Props, View = window.View, SIP = window.SIProps;
  if (Props && View && SIP) {
    // a wooden post with one of the bandstand's lanterns: it lights the lanes at dusk
    SIP.PICS['lantern-post'] = { w: 32, h: 72, lamps: [[21, 25]] };
    Props.def('si-lantern', {
      fw: 1, fh: 1, solid: true, walls: [[-6, -7, 2, 0]], isle: { lights: function (P) { return P.lamps.map(function (q) { return [q[0], q[1], 40, 1, 2]; }); } }, pic: function () { return 'lantern-post'; },
      draw: function (c) {
        var im = View.img('assets/world/july-prop-lanterns-string.png'), q = SIP.PICS['lanterns-string'].bits[2], r = function (x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); };
        r(9, -70, 8, 70, '#3a2a22'); r(10, -69, 6, 68, '#8a633f'); r(10, -69, 2, 68, '#b98f60'); r(14, -69, 2, 68, '#6b4a30'); r(11, -58, 1, 9, '#6b4a30'); r(12, -34, 1, 12, '#6b4a30'); r(9, -46, 8, 3, '#d2b48c'); r(9, -44, 8, 1, '#8a633f');
        r(8, -64, 20, 5, '#3a2a22'); r(9, -63, 18, 3, '#a2744c'); r(9, -63, 18, 1, '#cda87b'); r(8, -72, 10, 3, '#3a2a22'); r(9, -72, 8, 2, '#cda87b'); r(20, -59, 1, 4, '#3a2a22');
        r(6, -3, 14, 4, '#5d584f'); r(7, -4, 5, 3, '#a39b8c'); r(13, -4, 6, 4, '#8a8378'); r(8, -4, 3, 1, '#cfc7b6');
        if (im) { c.drawImage(im, q[0], q[1], q[2], q[3], 13, -56, q[2], q[3]); }
      }
    });
    // the mouth of the cave: the island's own rocks piled into an arch, dark inside, so she walks into the dark
    Props.def('si-cave', {
      fw: 4, fh: 1, solid: false, shadow: false, draw: function (c) {
        var im = View.img('assets/world/july-tex-rocks.png'), k; if (!im) { return; }
        for (var y = 0; y < 76; y += 2) {// the dark: a round mouth, darker towards the middle
          k = y < 40 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((y - 40) / 37, 2)));
          [[33, 0.5], [28, 0.45], [20, 0.4]].forEach(function (q, i) { if (y > 72 - i * 8 && i) { return; } var w = Math.round(q[0] * k); c.fillStyle = 'rgba(22,16,34,' + q[1] + ')'; c.fillRect(64 - w, -y - 2, w * 2, 2); });
        }
        [[3, 42, -86, 0], [1, 86, -88, 1], [8, 64, -96, 0], [0, 64, -70, 0], [5, 30, -58, 0], [2, 98, -58, 1], [4, 8, -30, 0], [1, 120, -30, 0], [10, -4, -62, 0], [7, 128, -64, 0], [3, 8, 0, 0], [2, 120, 0, 0], [6, -14, 2, 0]].forEach(function (q) {
          k = q[0]; c.save(); c.translate(q[1], q[2]); if (q[3]) { c.scale(-1, 1); } c.drawImage(im, k * 64, 0, 64, 60, -32, -56, 64, 60); c.restore();
        });
      }
    });
    // Cook Su's stall on the sand
    Props.def('si-sustall', {
      fw: 2, fh: 1, solid: true, walls: [[-30, -18, 30, 0]], isle: {}, pic: function () { return 'tea-table'; }, draw: function (c, w) {
        var im = View.img('assets/world/prop-stall-tea.png'), i, k, t = View.still && View.still() ? 0 : performance.now() / 1000; if (im) { c.drawImage(im, Math.round(w / 2 - im.naturalWidth / 2), -im.naturalHeight); }
        for (i = 0; i < 4; i++) { k = (t * 0.3 + i / 4) % 1; c.fillStyle = 'rgba(251,246,236,' + (0.5 * (1 - k)).toFixed(2) + ')'; c.fillRect(Math.round(w / 2 - 6 + Math.sin(k * 6 + i) * 4), Math.round(-44 - k * 34), 4 + Math.round(k * 5), 3); }
      }
    });
  }

  /* ---------- named areas and spots ---------- */
  var areas = [
    { id: 'lighthousepoint', name: 'Lighthouse Point', x: 0, y: 0, w: 22, h: 15 }, { id: 'hilltemple', name: 'Hill Temple', x: 22, y: 0, w: 34, h: 14 }, { id: 'cove', name: 'Quiet Cove', x: 56, y: 0, w: 24, h: 14 },
    { id: 'fishfarm', name: 'Fish Farm', x: 0, y: 15, w: 16, h: 15 }, { id: 'village', name: 'Village Lanes', x: 16, y: 14, w: 34, h: 16 }, { id: 'mainbeach', name: 'Main Beach', x: 50, y: 14, w: 30, h: 17 },
    { id: 'harbourstreet', name: 'Harbour Street', x: 0, y: 30, w: 33, h: 15 }, { id: 'pier', name: 'Ferry Pier', x: 33, y: 30, w: 19, h: 15 }, { id: 'southsands', name: 'South Sands', x: 52, y: 31, w: 28, h: 14 }];
  var spots = [];
  function spot(id, name, x, y, w, h, say) { var q = { id: id, name: name, x: x, y: y, w: w, h: h, act: 1 }; if (typeof say === 'function') { Object.defineProperty(q, 'say', { enumerable: true, get: say }); } else { q.say = say; } spots.push(q); return q; }
  // the pier
  spot('arch', 'Welcome arch', 38, 36, 3, 1, 'Sunny Island. Somebody painted the letters by hand. They are a little crooked.');
  spot('weatherboard', 'Weather board', 44, 36, 2, 1, function () { var d = day(); return d < 27 ? 'Rain at three. Ferry: soon. Nobody ever has to change this board.' : d === 27 ? 'Ferry: NOW. I wrote that.' : 'No rain! The board looks very surprised.'; });
  spot('waitshed', 'Waiting shed', 34, 33, 3, 1, 'A long bench, and bags with moss on them. Every bag has a tag, and every tag has a different year.');
  spot('mossbags', 'Old bags', 31, 37, 2, 1, 'These bags have been here so long that small plants are growing on them.');
  spot('ferrybell', 'Ferry bell', 36, 43, 1, 1, function () { return sailing() ? 'The bell is shining. It is still moving a little.' : 'A spider lives in the bell. Nobody has touched it for a long time.'; });
  spot('teatable', 'Tea table', 33, 36, 2, 1, 'Six cups, and one is always warm. Captain Joe pours tea for everybody who comes.');
  spot('pierend', 'End of the pier', 38, 43, 3, 1, function () { return sailing() ? 'There it is. A real ferry, small and white.' : 'I can see the sea, and more sea. No ferry.'; });
  // Harbour Street
  spot('postbox', 'Postbox', 25, 34, 1, 1, 'It is full. The letters are coming out of the top. One of them says: Old Street. That is our street!');
  spot('postcards', 'Postcards', 20, 34, 1, 1, 'Postcards of a big city at night. I know those lights. That is home!');
  spot('fishtanks', 'Fish tanks', 21, 33, 2, 1, 'One big crab is looking at me. I think he knows.');
  // the fish farm and the boat yard
  spot('nets', 'Fishing nets', 11, 24, 4, 1, 'Nets on the left, nets on the right. It is like walking through a green cloud.');
  spot('halfboat', 'Half a boat', 10, 29, 6, 1, 'Half a boat, with grass inside. Captain Joe started it a hundred years ago. He is finishing it soon.');
  spot('fishjetty', 'Fishing place', 2, 20, 2, 2, 'The fish come right up to the wood here. It is a good place to sit and fish.');
  // Lighthouse Point
  spot('raingauge', 'Rain gauge', 14, 10, 1, 1, function () { return day() < 28 ? 'A glass for the rain. It is always full by four.' : 'The rain glass is empty. It is dry inside!'; });
  spot('rockpools', 'Rock pools', 10, 15, 3, 1, 'Small pools with small crabs. They are fast, and they walk sideways.');
  // the hill
  spot('steps', 'Stone steps', 43, 14, 3, 1, 'So many steps! I can sit down for a minute, and look at the pier.');
  spot('wishboards', 'Wish boards', 34, 9, 6, 1, 'Small wooden boards with a boat, a house, a bird. A lot of people here wish for the same thing. They want to go home.');
  spot('wishtree', 'Wish tree', 31, 7, 3, 1, 'Red ribbons, blue ribbons, old ribbons and new ones. The wind is reading them.');
  spot('lookout', 'The lookout', 49, 8, 3, 1, function () { return sailing() ? 'There is a small white ship on the sea!' : 'I can see the whole island from here. There is sea on every side, and there is no ship on it.'; });
  // Quiet Cove
  spot('cave', 'The cave', 63, 14, 2, 1, 'It is dark and cool in there. I can hear the sea on the other side.');
  spot('moonrock', 'The moon rock', 65, 8, 2, 1, 'A flat, white rock, with one small cup on it. At night the moon sits here too.');
  spot('fishrock', 'Fishing rock', 71, 8, 2, 1, 'The water is deep and very blue here. The big fish must live down there.');
  spot('hiddenbeach', 'Hidden beach', 66, 10, 3, 1, 'Nobody walks here. The shells are bigger, and one is as pink as the evening.');
  // the village
  spot('well', 'The well', 38, 16, 2, 1, 'The water is cold and sweet. Four ladies, four buckets, and a lot of news.');
  spot('laundry', 'Washing line', 33, 15, 2, 1, 'A long robe, a nice old dress and a T-shirt, all on one line. At five to three somebody takes them in.');
  spot('bikerack', 'Old bikes', 33, 29, 3, 1, 'Five bikes, all orange with rust. They are holding on to each other.');
  spot('housecat', 'A cat on the step', 26, 24, 1, 1, 'A cat was here. It left some fish behind.');
  // the beach
  spot('tables', 'Umbrella tables', 55, 25, 2, 1, 'Twelve tables, and somebody is leaving tomorrow at every one.');
  spot('bandstand', 'Bandstand', 63, 22, 2, 1, "Mr Bao's band plays here every evening. The pink light comes from Shanghai.");
  spot('lifeguard', 'Lifeguard tower', 70, 21, 2, 1, 'Nobody is up there. The chair is a good place to look down the beach.');
  spot('photostring', "Ken's photos", 71, 17, 1, 1, 'Twenty-four photos on a string. They are all of the same beach.');
  // South Sands
  spot('sandbar', 'The sandbar', 66, 35, 3, 1, function () { return landing() ? 'The steamer is sitting on the sand like a very big duck.' : 'The sandbar is gone. There is only water now.'; });
  spot('sandcastle', 'Sandcastle', 61, 37, 2, 1, 'A castle with a shell on top. It has to be finished before three.');
  spot('crabrocks', 'Crab rocks', 68, 38, 2, 1, 'Click, click, click. There is somebody under this rock.');
  spot('bottles', 'Bottle line', 58, 39, 5, 1, 'The sea leaves things here at night: wood, shells, and sometimes a bottle.');
  spot('driftchair', 'Driftwood chair', 62, 31, 1, 1, 'Daniel made this chair for me. All the wood is from the sea.').when = function () { return day() >= 9; };
  spots.forEach(function (q) { if (q.when) { var w = q.when; delete q.when; Object.defineProperty(q, 'act', { enumerable: true, get: function () { return w() ? 1 : 0; } }); } });
  spots = spots.concat(doors);

  /* ---------- people on the island ----------
     Those who work inside (Mimi, Dev, Auntie Pearl) are in their rooms; on the Dry Day and on day 30 everybody is out.
     at: [x, y], or a function of the day that returns one, or null when they are not out today. */
  var people = [], CAST = SI.cast || {}, BASE = { joe: 'look-4', mimi: 'passer-lily', dev: 'clerk', li: 'passer-lee', su: 'waiter', bao: 'barista', ken: 'look-11', pearl: 'grandma', conch: 'look-6', keeper: 'jo', shho: 'look-10', surfer: 'look-9', fishwife: 'may', monk: 'wu', band1: 'office-man', band2: 'look-3', band3: 'student', tang: 'grandma', song: 'look-7', lane: 'nurse', mod: 'boutique-owner', kid1: 'passer-bo', kid2: 'student', guest1: 'look-2', guest2: 'look-5', guest3: 'look-12', guest4: 'look-8', guest5: 'look-1', guest6: 'passer-lee' };
  // the island's own sheets (sunny-island-cast.js); the person each was made from stands in while one is missing
  function sprite(id) { var A = window.Actors && Actors.WHO, k = SI.sheet ? SI.sheet(id) : 'si-' + id; return A && A[k] && !(View && View.imgBad && View.imgBad('assets/characters/char-' + k + '-walk.png')) ? k : BASE[id]; }
  function who(id, at, dir, say, o) {
    var pos = function () { return o && o.early && usual() && save().phase === 'nap' ? null : typeof at === 'function' ? at(day()) : at; };
    var q = Object.assign({ id: id, voice: SI.voice ? SI.voice(id) : id, name: (CAST[id] || {}).name || (o && o.name) || 'Hello', dir: dir, say: say, when: function () { return !!pos(); } }, o || {});
    Object.defineProperty(q, 'who', { enumerable: true, get: function () { return sprite(id); } });
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } });
    Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    people.push(q); return q;
  }
  // most days here, on the Dry Day there, on the last day by the pier (null: not out)
  function at(here, party, last) { return function (d) { return d === 28 || d === 29 ? party : d >= 30 ? last : here; }; }
  who('joe', at([35, 35], [57, 27], [40, 41]), 'down', ["The ferry? Oh, it's coming soon.", 'Sit down, there is tea.', "It's dry now. Later, it's wet. That is all I know.", 'I am building a boat, too. It is not ready.'], { name: 'Captain Joe' });
  who('mimi', at(null, [56, 24], [44, 33]), 'down', ['Lunch is free today! Everybody eats!', "I'm not working today. I don't know what to do with my hands.", 'Come back one day, okay? Soon. No, not soon! You know what I mean.'], { name: 'Mimi' });
  who('dev', at(null, [57, 25], [34, 34]), 'down', ["There is no wifi on the beach. It's strange, and I like it.", 'Is your phone okay? Good. Keep it dry!', "I'm standing in the sun. My mum won't believe it."], { name: 'Dev' });
  who('li', function (d) { return d === 24 ? [46, 10] : d === 28 || d === 29 ? [66, 24] : d >= 30 ? [37, 38] : [67, 8]; }, 'left', ['Shh. I am listening to the sea.', 'There is always one more cup of tea.', 'I came here for one night. The moon was very big that night.', 'I am writing a poem. It is about waiting. It is a long one.'], { name: 'Old Li' });
  who('su', at([31, 24], [60, 23], [34, 36]), 'down', ['Sit down, sit down! Are you hungry?', "The soup is ready. Everything else is coming soon!", 'Somebody is stealing my fish. She is small and she has four feet.', 'Two bowls today? I like that. Two bowls is a good number.'], { name: 'Cook Su' });
  who('bao', at([62, 23], [62, 23], [43, 34]), 'down', ['We play every evening. Come and sing!', 'In Shanghai we played until four. Here we stop for the rain.', 'One, two, three, four. Good! Again, boys!', "The ship went without us. It's only one night, we said."], { name: 'Mr Bao' });
  who('band1', at([60, 22], [60, 22], null), 'right', ["I'm looking for my hat. I think the sea has it.", "There is sand in my piano again."], { name: 'The trumpet player' });
  who('band2', at([66, 22], [66, 22], null), 'left', ["There is sand in my trumpet. It sounds better now!", "I'm playing the slow one tonight."], { name: 'The bass player' });
  who('band3', at([67, 22], [67, 22], null), 'left', ["I sing the same song every evening. Nobody minds.", "Do you know this song? Everybody here knows it."], { name: 'The drummer' });
  who('ken', at([70, 17], [58, 28], [41, 38]), 'down', ["Smile! I'm leaving soon.", "I've got work on Monday, you know.", 'I have one photo left. I am waiting for a really good one.', 'Is it Monday yet? No? Good.'], { name: 'Ken' });
  who('pearl', at(null, [59, 26], [36, 36]), 'down', ['I closed the inn for a day. The first time ever!', 'Your room is always there, dear. But go home.', "Where is my stool? I can't stand all day."], { name: 'Auntie Pearl' });
  who('conch', at([12, 33], [61, 27], [46, 36]), 'down', ['These ones are pretty. Those ones are prettier!', 'My niece makes the coffee. I sell the shells.', "Put it on your ear. That's the sea. Yes, I know the sea is there, too.", 'I am closing at three. I always close at three.'], { early: 1, name: 'Auntie Conch' });
  who('keeper', at([13, 11], [10, 11], [10, 11]), 'left', ['I look for ships every day. There are none today.', 'The lamp is ready. It is only waiting for a boat.', 'The rain comes from that side. You can see it first from here.', 'Mind the stairs. There are one hundred and one.'], { name: 'The lighthouse keeper' });
  who('shho', function (d) { return d <= 2 ? [68, 34] : null; }, 'down', ['The ship is fine, miss. She is only sitting down.', 'We sail when the water comes up.', 'This ship sails on to 1937. That is not your year.', 'Please take the island ferry. It is coming soon, they say.'], { name: 'Mr Ho' });
  who('surfer', at([57, 17], [68, 22], null), 'down', ["There are no big waves today. I'm waiting.", "I'm cleaning my board. I cleaned it yesterday, too.", 'The best wave is always the next one.'], { name: 'The surfer' });
  who('fishwife', at([17, 33], [63, 27], [33, 34]), 'down', ['This fish is from this morning!', 'Which morning? Oh, I don\'t know. A nice one.', 'Do you want a small one or a big one? They are all dry.'], { early: 1, name: 'The fish seller' });
  who('monk', [42, 10], 'down', ['Good morning. It is quiet up here today.', 'You can write a wish. There is still one empty board.', 'I ring the bell in the morning. Nobody knows which morning.'], { early: 1, name: 'The temple keeper' });
  // the four at the well, one from each age: the washing and the rain, every day
  who('tang', at([40, 16], [55, 27], [42, 34]), 'left', ['We take it in at five to three. My mother did that, too.', "It's raining at three. It rained at three yesterday.", 'My robe is still wet. It is always still wet.'], { early: 1, name: 'The lady with the fan' });
  who('song', at([37, 16], [60, 25], null), 'right', ['Is my husband in the tea house again? I am not asking. I know.', 'Whose T-shirt is this? What does it say?', "She washed the blue one again. It isn't blue now!"], { early: 1, name: 'The lady with the basket' });
  who('lane', at([34, 15], [61, 25], [47, 35]), 'left', ['In my old lane we had one tap for twenty people. This well is lovely.', "Don't put that one next to the red one!", 'I hang it up, I take it in. I hang it up, I take it in.'], { early: 1, name: 'The lady in the long dress' });
  who('mod', at([32, 15], [64, 25], null), 'right', ["There is a washing machine at home. I don't miss it!", 'I came for one weekend. I only have one T-shirt.', 'Five to three! Come on, everybody, take it in!'], { early: 1, name: 'The lady in the T-shirt' });
  who('kid1', at([63, 37], [65, 28], [39, 39]), 'left', ["We're building a castle! It's for a crab.", 'It has to be ready before the rain.', 'Do you want to help? You can carry the water.'], { early: 1, name: 'The boy with the bucket' });
  who('kid2', at([60, 37], [64, 27], null), 'right', ['My crab is called Mr Fast.', "He's sleeping. He isn't fast now.", 'Yesterday the rain ate our castle.'], { early: 1, name: 'The girl with the crab' });
  // the guests: they are always leaving tomorrow
  who('guest1', at([53, 25], [53, 25], null), 'left', ["I'm leaving tomorrow.", "One more cup, and then I'm leaving tomorrow.", "My books are ready. I put them by the door last summer."], { name: 'The man in the sun hat' });
  who('guest2', at([54, 28], [54, 28], null), 'left', ["I sell silk. Nobody needs silk on a beach.", "The coffee here is so good. I want one more."], { name: 'A guest' });
  who('guest3', at([59, 25], [56, 29], null), 'left', ["I'm reading this book again. It's the only one here.", 'There are no clocks here. Did you see that?'], { name: 'A guest' });
  who('guest4', at([60, 28], [59, 30], null), 'left', ["I'm not fishing today. I'm thinking about fishing.", "There is sand in my sandwich."], { name: 'A guest' });
  who('guest5', at([67, 24], [67, 24], null), 'down', ["I'm listening to the same tape again. It's a good tape.", "It's warm today. It was warm yesterday, too."], { name: 'A guest' });
  who('guest6', at([56, 31], [53, 29], null), 'left', ["My boss is waiting for me, I think. He stopped calling.", "Is it lunch time? I think it is always lunch time."], { name: 'A guest' });

  /* ---------- island life (js/alive.js) ---------- */
  var alive = {
    lamps: [], benches: [], board: null, flowers: [], fountain: null, walkers: {},
    secrets: [
      { id: 'bell', x: 36, y: 42, r: 18, say: 'Hello, little spider.' },
      { id: 'arch', x: 37, y: 36, r: 16, say: 'The U is falling down.' },
      { id: 'bags', x: 31, y: 36, r: 20, say: 'There is a snail on this bag. He is also waiting.' },
      { id: 'postbox', x: 25, y: 33, r: 18, say: 'So many letters! Nobody came for them.', sound: 'page' },
      { id: 'well', x: 38, y: 15, r: 20, say: 'Hello! ... Hello! ... Somebody down there is very polite.', sound: 'splash' },
      { id: 'halfboat', x: 12, y: 29, r: 26, say: 'A bird lives in the boat now.', sound: 'chirp' },
      { id: 'raft', x: 7, y: 22, r: 24, say: 'Splash! That fish said hello.', sound: 'splash' },
      { id: 'palm', x: 52, y: 32, r: 18, say: 'One coconut, two coconuts. I will not stand here.', anim: 'leaves', sound: 'leaves' },
      { id: 'moon', x: 66, y: 7, r: 26, say: 'The cup is still warm.' },
      { id: 'pool', x: 11, y: 14, r: 22, say: 'A crab with one big hand!', sound: 'splash' },
      { id: 'cat', r: 18 }],
    strangers: [
      { id: 'i1', art: 'look-2', quiet: true, speed: 18, path: [[50, 25], [44, 24, 2], [35, 25, 3], [23, 25, 2], [35, 25]] },
      { id: 'i2', art: 'look-7', quiet: true, speed: 16, path: [[30, 34], [20, 34, 4], [10, 35, 3], [40, 34, 2]] },
      { id: 'i3', art: 'look-5', quiet: true, speed: 16, path: [[61, 33, 3], [58, 34, 3], [53, 31, 2], [62, 26, 4]] },
      { id: 'i4', art: 'look-8', quiet: true, speed: 20, path: [[44, 19], [44, 31, 2], [39, 37, 2], [38, 42, 6], [39, 37]] },
      { id: 'i5', art: 'passer-lee', quiet: true, speed: 14, path: [[44, 10, 4], [50, 9, 5], [38, 10, 3]] },
      { id: 'i6', art: 'look-12', quiet: true, speed: 18, path: [[14, 24], [11, 21, 3], [6, 21, 6], [12, 20]] },
      { id: 'i7', art: 'look-10', quiet: true, speed: 34, path: [[20, 18], [29, 18, 1], [29, 24, 1], [22, 24, 2], [21, 18]] },
      { id: 'i8', art: 'look-1', quiet: true, speed: 14, path: [[70, 19, 4], [69, 24, 5], [66, 26, 3], [70, 22, 2]] }],
    cats: [[27, 24, 'sleep'], [35, 25], [45, 21, 'sleep'], [34, 34], [12, 24, 'sleep'], [66, 9], [55, 22, 'sleep'], [29, 18], [40, 37, 'right'], [46, 24, 'sleep']]
  };

  var place = {
    id: 'sunny-island', beyond: '#2a5a86', title: 'Sunny Island', month: 7, until: 7, W: W, H: H, ground: ground, tile: tile, paved: 'qkn', areas: areas, B: B, things: T, people: people, exits: [], spots: spots,
    busStop: { tx: 39, ty: 38 },
    lost: [[62, 34], [55, 32], [47, 34], [39, 40], [22, 34], [12, 21], [13, 12], [36, 10], [46, 17], [66, 9]],
    crossings: [], alive: alive, art: { home: null, cafe: null, temple: { door: 107, sign: -9999 } },   // January's painted house and cafe have the same ids
    // where feet have worn a path in the sand: the loop, and the ways off it
    trodden: [[[12.5, 10.5], [12.5, 16.5], [12, 20]], [[13, 25], [9, 25], [8, 28], [8.8, 32], [10, 34]], [[53.8, 12], [53.6, 17], [51.5, 20], [51.5, 25.5], [55, 25.8], [61, 25.6], [64.5, 23.5]], [[58, 23], [58, 26], [59.5, 29], [60, 33], [57, 34.5], [50.5, 34.5]], [[53.8, 17], [59, 17.8], [63.9, 15], [64, 10], [66, 9], [70, 9]], [[64, 17.3], [68.5, 17.5], [71, 19]], [[60, 33], [62, 38], [66, 38]], [[46, 33], [50.5, 31], [51.5, 26]], [[23, 36], [23, 37.5]]],
    // His evenings (ui/parts/pickup.js): where he waits, in tiles; with: where the person beside him stands
    wait: {
      pier: { where: 'the pier', tx: 39, ty: 36, with: { tx: 35, ty: 35 } },
      sandbar: { where: 'the sandbar', tx: 70, ty: 34, with: { tx: 68, ty: 34 } },
      phoneshop: { where: 'the phone shop', tx: 32, ty: 34, with: { tx: 29, ty: 34 } },
      noodlehut: { where: 'the noodle hut', tx: 33, ty: 25, with: { tx: 31, ty: 24 } },
      moonrock: { where: 'the moon rock', tx: 65, ty: 8, with: { tx: 67, ty: 8 } },
      inn: { where: 'the inn door', tx: 41, ty: 24, with: { tx: 38, ty: 24 } },
      fishfarm: { where: 'the fish farm', tx: 6, ty: 21, with: { tx: 4, ty: 20 } },
      beach: { where: 'the beach', tx: 62, ty: 29, with: { tx: 60, ty: 28 } },
      bandstand: { where: 'the bandstand', tx: 64, ty: 23, with: { tx: 62, ty: 23 } },
      innstairs: { where: 'the inn stairs', tx: 39, ty: 24, with: { tx: 41, ty: 25 } },
      kenhut: { where: "Ken's hut", tx: 68, ty: 17, with: { tx: 70, ty: 17 } },
      harbour: { where: 'Harbour Street', tx: 21, ty: 34, with: { tx: 23, ty: 34 } },
      surfshack: { where: 'the surf shack', tx: 60, ty: 17, with: { tx: 57, ty: 17 } },
      innstep: { where: 'the inn step', tx: 38, ty: 25, with: { tx: 41, ty: 24 } },
      lighthouse: { where: 'the lighthouse', tx: 11, ty: 11, with: { tx: 13, ty: 11 } },
      weatherboard: { where: 'the weather board', tx: 44, ty: 36, with: { tx: 42, ty: 36 } },
      pierend: { where: 'the end of the pier', tx: 39, ty: 43, with: { tx: 40, ty: 41 } }
    },
    city: { x: 0.5, y: 0.5 }
  };
  // she lands on the sandbar on day 1; after that she starts at the inn's door
  Object.defineProperty(place, 'start', { enumerable: true, get: function () { return day() === 1 ? { tx: 66, ty: 34 } : { tx: 40, ty: 25 }; } });
  Places.add(place);
  // the ground is painted once and kept: paint it again when the sandbar has gone under
  if (window.Town && Town.drawGround) { var draw0 = Town.drawGround, bar = null; Town.drawGround = function () { if (Town.place === 'sunny-island' && bar !== landing()) { bar = landing(); if (SI.repaint) { SI.repaint(); } } return draw0.apply(this, arguments); }; }

  // Old Street's little changes (lanterns, a fountain, Lumi's new sign: DATA.TOWN.changes) and its rainy days (DATA.TOWN.days)
  // stay on Old Street. The island's rain is its own: every day at three, until the Dry Day.
  var TW = window.DATA && DATA.TOWN, rainy = [];
  function hand(key, mine) {
    var d0 = Object.getOwnPropertyDescriptor(TW, key), val = TW[key];
    Object.defineProperty(TW, key, { configurable: true, enumerable: true, get: function () { return window.Town && Town.place === 'sunny-island' ? mine() : d0 && d0.get ? d0.get.call(TW) : val; }, set: function (v) { if (d0 && d0.set) { d0.set.call(TW, v); } else { val = v; } } });
  }
  if (TW && !TW.july) {
    for (var n = 0; n < 12; n++) { rainy.push(Object.defineProperty({}, 'rain', { enumerable: true, get: function () { return !!(window.SIProps && SIProps.rain); } })); }
    TW.july = 1; hand('changes', function () { return []; }); hand('days', function () { return rainy; });
  }

  /* ---------- the evening ----------
     Elsewhere the street is empty once her work is done. Here the music starts then, so people stay out; those marked
     `early` (the stalls, the washing, the children) go home. */
  function evening() { return save().phase === 'nap'; }
  if (window.Town && window.Actors && View && View.queue) {
    var queue0 = Town.queue, seen0 = Town.npcVisible;
    Town.npcVisible = function () { return Town.place === 'sunny-island' && evening() ? true : seen0.apply(this, arguments); };
    Town.queue = function (c, t) {
      queue0.apply(this, arguments); if (Town.place !== 'sunny-island' || !evening() || !window.ET || ET.G.scene !== 'out') { return; }
      var e = window.PickUp && PickUp.entry && PickUp.entry(day()), cx = View.cam[0] - 24, cy = View.cam[1] - 8;
      people.forEach(function (q, i) {
        if (!q.when() || (e && e.with === q.id)) { return; } var x = q.x * 16 + 8, y = q.y * 16 + 14, id = q.who, p = { dir: q.dir, seed: 4 + i }; if (x < cx || y < cy || x > cx + View.UW + 48 || y > cy + View.UH + 56) { return; }
        View.queue(y, function (cc) { Actors.draw(cc, id, x, y, window.Shadow ? Object.assign({ noShadow: true }, p) : p); }, window.Shadow ? function (cc) { Shadow.actor(cc, id, x, y, p); } : null);
      });
    };
  }

  /* ---------- the full map screen and the small one (ui/parts/townmap.js, minimap.js) ----------
     They know only the first year's ground letters and buildings, so July hands them its own: each letter as its nearest, the
     island's buildings shrunk, July's sea, and the big sights drawn like buildings. */
  var LIKE = { m: 'W', z: 'W', y: 's', v: 's', q: 'k', k: 'a', n: 't', j: 'g', x: 'h' }, ICONS = {}, QUIET = /^(door-house\d|mossbags|fishtanks|housecat|wishtree|bikerack|pierend|hiddenbeach|crabrocks|sandcastle|laundry|teatable|steps|cave|door-boatyard|sandbar|bottles|postcards)$/;
  var SIGHTS = [['bandstand', 'Bandstand', 61, 19, 6, 3, 'bandstand'], ['halfboat', 'Half a boat', 10, 27, 6, 2, 'half-boat'], ['arch', 'Sunny Island', 37, 36, 5, 1, 'island-arch'], ['moonrock', 'The moon rock', 65, 6, 4, 2, 'moon-rock'], ['raft1', 'Fish farm', 1, 23, 4, 2, 'fish-raft'], ['raft2', 'Fish farm', 3, 17, 4, 2, 'fish-raft'], ['well', 'The well', 38, 15, 2, 1, 'well'], ['board', 'Weather board', 44, 35, 2, 1, 'weather-board'], ['boards', 'Wish boards', 34, 8, 3, 1, 'wish-boards'], ['tower', '', 70, 20, 2, 1, 'lifeguard-tower'],
    ['steamer', 'The steamer', 63, 30, 16, 3, 'steamer', landing], ['ferry-white', 'The ferry', 42, 41, 14, 3, 'ferry-white', sailing]]
    .concat([[52, 32], [50, 36], [13, 37], [7, 31], [51, 19], [71, 14], [69, 6], [59, 9], [55, 34], [66, 36]].map(function (q, i) { return ['palm' + i, '', q[0], q[1], 1, 1, 'palm']; }))
    .concat([[52, 24, 'red'], [55, 24, 'yellow'], [58, 24, 'red'], [53, 27, 'yellow'], [56, 27, 'red'], [59, 27, 'blue'], [62, 27, 'red'], [51, 30, 'red'], [54, 30, 'blue'], [57, 30, 'red'], [60, 30, 'yellow'], [70, 23, 'blue']].map(function (q, i) { return ['table' + i, '', q[0], q[1], 1, 1, 'umbrella-' + q[2]]; }))
    .map(function (q) { return { id: 'sight-' + q[0], name: q[1], x: q[2], y: q[3], w: q[4], h: q[5], dx: q[2] + (q[4] >> 1), dy: q[3] + q[5], pic: q[6], on: q[7] }; });
  function source(q) {// [picture, left, top, width, height] of a building or a sight, in the picture's own pixels
    if (q.pic) { var im0 = SIP && SIP.img(q.pic); return im0 ? [im0, 0, 0, im0.naturalWidth || im0.width, im0.naturalHeight || im0.height] : null; }
    if (q.id === 'temple') { var tp = View && View.img('assets/world/building-temple.png'); return tp ? [tp, 0, 0, tp.naturalWidth, tp.naturalHeight] : null; }
    var k = String(q.kind || '').slice(3), A = SI.art, z = A && A.sizes && A.sizes[k], im = z && View && View.img('assets/world/july-bld-' + k + '.png');
    return im ? [im, 0, A.row(k, q) * z.h, z.w, z.h] : null;
  }
  function icon(id, f) {
    var key = id + '/' + f, q = ICONS[key] ? null : B.concat(SIGHTS).filter(function (k) { return k.id === id; })[0], s = q && source(q), c, x; if (!s) { return ICONS[key] || null; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.round(s[3] / f)); c.height = Math.max(1, Math.round(s[4] / f)); x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(s[0], s[1], s[2], s[3], s[4], 0, 0, c.width, c.height); return (ICONS[key] = c);
  }
  function mapLetters() {
    var M = window.TownMap; if (!M || !M.place || M.july) { return; } var place0 = M.place, bld0 = M.bldPic, pic0 = M.pic; M.july = 1;
    var here = function () { return window.Town && Town.place === 'sunny-island'; };
    M.place = function () {
      var p = place0.apply(this, arguments), t = p.tile; if (p.id !== 'sunny-island') { return p; }
      p.mapWater = ['#2bbcbf', '#8fe6dc', '#219fae', '#eafcf2']; p.tile = function (x, y) { var k = t(x, y); return LIKE[k] || k; }; p.B = p.B.concat(SIGHTS.filter(function (q) { return !q.on || q.on(); }));
      p.spots = p.spots.map(function (s) { return QUIET.test(s.id) || s.act === 0 ? Object.assign({}, s, { name: '' }) : s; }); return p;
    };
    if (bld0) { M.bldPic = function (q) { return here() ? 'july:' + q.id : bld0.apply(this, arguments); }; }
    if (pic0) { M.pic = function (n, f) { return String(n).slice(0, 5) === 'july:' ? icon(n.slice(5), f) : pic0.apply(this, arguments); }; }
    B.concat(SIGHTS).forEach(source);   // ask for the pictures early, so the map has them when it opens
  }
  if (document.readyState === 'complete') { mapLetters(); } else { window.addEventListener('load', mapLetters); }
})();

/* EnglishTown: Kite Hill, 2003 (September's place; plans/09-september/map.md). 80 by 45 tiles, nine areas, at the end of a line.
   North: the orange orchards, the hill, the school by the stream. Middle: Family Lane, Market Street, the clinic and the
   square. South: Inn Lane, the halt, the rice fields and the bridge. Market Street runs straight from the halt to the hill.
   Buildings and ground letters are in kite-hill-art.js, things in kite-hill-props.js, insides in kite-hill-rooms.js, people's
   sheets in kite-hill-cast.js, kites and pop-ups in game/life/kite-hill.js. Shape of this file: places.js.
   SPECIAL DAYS: KH.on below says which day is which; everything that comes and goes on the map asks it.
   Loaded in September only. Plain script. */
(function () {
  'use strict';
  if (!window.Places) { return; }
  var W = 80, H = 45, KH = window.KH = window.KH || {}, View = window.View, Town = window.Town;
  /* ---------- the day, read when asked, so nothing has to be reloaded ---------- */
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +save().day || 1; }
  function evening() { return save().phase === 'nap'; }
  function visit() { return save().phase === 'tasks' ? save().visit | 0 : evening() ? 9 : 0; }
  // today's lesson place, or null (asked at most five times a second)
  var aim = { t: -1, v: null };
  function target() { var t = performance.now(); if (t - aim.t > 200 || aim.t < 0) { aim.t = t; try { var q = window.ET && ET.S && ET.S() && ET.quest && ET.quest(); aim.v = q ? q.target : null; } catch (e) { aim.v = null; } } return aim.v; }
  var WINDY = [1, 5, 10, 14, 18, 22, 24, 28, 29];
  var ON = KH.on = {
    film:   function () { return day() === 12; },          // the film in the square (the picture runs in the evening)
    market: function () { return day() === 15; },          // twice the stalls, the pedlar in his corner
    moon:   function () { return day() === 16; },          // the Moon Festival: lanterns and tables down Market Street
    photo:  function () { return day() === 26; },          // the photographer in the square
    picnic: function () { return day() === 29; },          // the family is on the hilltop; the stall is empty
    windy:  function () { return WINDY.indexOf(day()) >= 0; },   // kites over the hill
    train:  function () { return day() === 1 || day() === 30; }  // the train stands at the platform
  };
  KH.day = day; KH.evening = evening; KH.visit = visit; KH.target = target; KH.windy = WINDY;
  function no(f) { return function () { return !f(); }; }

  /* ---------- the ground (letters: kite-hill-art.js; n: grass behind a house, nobody walks there) ---------- */
  var g = Places.grid(W, H, 'g'), x, y;
  function h3(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  // --- the hill: round, two grassy banks across it, a stony path with steps up through them
  function b1(i) { return i < 29 || i > 52 ? 9 : i < 33 || i > 48 ? 10 : 11; }
  function b2(i) { return i < 32 ? 6 : i < 36 || i > 52 ? 7 : 8; }
  for (x = 27; x < 55; x++) { g.set(x, b1(x), 'c').set(x, b2(x), 'c'); }
  for (y = 4; y < 13; y++) { g.set(26, y, 'x').set(55, y, 'x'); }
  g.rect(39, 12, 2, 1, 'e').path([[39, 9], [43, 9]], 2, 'e').rect(39, 11, 2, 1, 't').rect(43, 9, 3, 1, 'e').rect(44, 8, 2, 1, 't').rect(44, 7, 2, 1, 'e');
  // --- the orchards: red earth terraces held by low stone walls, the farmer's hut, the far track to the gate
  g.rect(3, 4, 22, 8, 'e').rect(3, 6, 14, 1, 'l').rect(8, 9, 17, 1, 'l').rect(12, 12, 2, 1, 'e').rect(2, 7, 2, 6, 'd');
  // --- the school: swept yard, a path down to Clinic Corner
  g.rect(57, 11, 14, 2, 's');
  // --- the stream, from the hills to the river bridge, with stepping stones at the end of the upper lane
  for (y = 4; y < H; y++) { x = y < 7 ? 75 : y < 12 ? 74 : y < 22 ? 73 : y < 31 ? 74 : 73; g.rect(x, y, 2, 1, 'w'); }
  g.rect(73, 13, 2, 1, 'o');
  // --- the lanes
  g.rect(2, 13, 71, 2, 'd').rect(37, 13, 6, 22, 'd').rect(2, 20, 71, 2, 'd').rect(16, 26, 56, 2, 'd').rect(0, 33, 73, 2, 'd');
  g.rect(39, 14, 2, 20, 'r');   // the worn slabs down the middle of Market Street
  g.rect(22, 15, 2, 5, 'd').rect(56, 15, 2, 5, 'd').rect(71, 15, 2, 11, 'd').rect(16, 22, 2, 11, 'd').rect(9, 15, 6, 5, 'd').rect(28, 24, 9, 2, 'd').rect(43, 22, 3, 11, 'd').rect(34, 28, 3, 5, 'd').rect(71, 17, 2, 2, 'r');
  g.rect(51, 22, 21, 10, 's').rect(12, 32, 1, 1, 'd').rect(51, 32, 2, 1, 'd');
  // --- the halt: forecourt, platform, one line of rails along the whole south edge
  g.rect(29, 35, 26, 3, 'd').rect(29, 38, 23, 3, 'p').rect(0, 41, W, 2, 'k');
  // --- the fields: rice on both sides of the line's end, vegetable beds, a field path that ends at the river
  g.rect(56, 36, 7, 4, 'i').rect(65, 36, 7, 4, 'i').rect(63, 35, 2, 5, 'd').rect(15, 36, 12, 4, 'i').rect(2, 28, 6, 5, 'e').rect(2, 36, 11, 4, 'e');
  // --- the river bridge (roped) and the far bank
  g.rect(73, 33, 3, 2, 'b').rect(76, 33, 4, 2, 'd');
  // --- the edges: the sky, and hedges nobody gets through
  g.rect(0, 0, W, 4, 'y'); for (y = 4; y < 41; y++) { if (y !== 33 && y !== 34) { g.set(0, y, 'x'); if (g.get(79, y) !== 'd') { g.set(79, y, 'x'); } } if (h3(y, 5) > 0.6 && g.get(1, y) === 'g') { g.set(1, y, 'x'); } }
  for (y = 4; y < 41; y++) { if (y < 10 || y > 16) { if (g.get(77, y) !== 'd') { g.set(77, y, 'x'); } } } g.rect(76, 10, 3, 1, 'x').rect(76, 16, 3, 1, 'x');
  for (x = 1; x < 79; x++) { if (h3(x, 44) > 0.45) { g.set(x, 44, 'x'); } if ((x < 28 || x > 52) && 'ge'.indexOf(g.get(x, 40)) >= 0) { g.set(x, 40, h3(x, 40) > 0.35 ? 'x' : 'g'); } }
  g.rect(57, 4, 1, 6, 'x').rect(70, 4, 1, 3, 'x').rect(71, 4, 1, 1, 'x');

  /* ---------- buildings ----------
     The door is the tile below dx. open(): she goes in, or its lesson starts there. shut(): a door that stays shut; what she
     thinks there is in `spots` as door-<id>. The row behind each house is covered by its roof, so nobody walks there. */
  var B = [], doors = [];
  function b(id, kind, name, x0, y0, w, h, dx, o) { var q = Object.assign({ id: id, kind: 'kh-' + kind, name: name, x: x0, y: y0, w: w, h: h, dx: dx, dy: y0 + h }, o || {}); B.push(q); if (q.kind !== 'stall') { g.rect(x0, y0, w, 1, 'n'); } return q; }
  function open(id, kind, name, x0, y0, w, h, dx, o) { return b(id, kind, name, x0, y0, w, h, dx, Object.assign({ open: 1 }, o || {})); }
  function shut(id, kind, name, x0, y0, w, h, dx, say, o) { var q = b(id, kind, name, x0, y0, w, h, dx, o), s = { id: 'door-' + id, name: name, x: dx, y: q.dy, w: 1, h: 1, act: 1 }; if (typeof say === 'function') { Object.defineProperty(s, 'say', { enumerable: true, get: say }); } else { s.say = say; } doors.push(s); q.dy = -9; return q; }
  // a stall: kind 'stall' keeps the engine from giving it an indoor room; who sells stands between the back poles and the boards
  function stall(id, v, name, x0, y0, w, o) { return Object.assign(b(id, 'stall', name, x0, y0, w, 2, x0 + (w >> 1), Object.assign({ kind: 'stall', kh: 'stall', v: v }, o || {})), {}); }
  // the lesson places and home
  open('home', 'inn', "Granny Tao's inn", 9, 28, 6, 5, 12, { word: 'INN', who: 'Granny Tao' });
  stall('market', 0, "Dad and Mum's stall", 32, 24, 4, { word: 'ORANGES', who: 'Mum', open: 1, dx: 33 });
  open('clinic', 'clinic', 'Clinic', 58, 16, 7, 4, 61, { word: 'CLINIC', who: 'Nurse Fang' });
  open('khnoodle', 'noodles', 'Noodle shop', 50, 16, 6, 4, 53, { word: 'NOODLES', who: 'Noodle man' });
  open('khschool', 'school', 'School', 59, 5, 10, 6, 63, { word: 'SCHOOL', who: 'Teacher Chen' });
  // Family Lane
  shut('khhouse', 'family', "The kite man's house", 16, 16, 6, 4, 20, function () { return evening() ? 'The lamp is on. I can smell their dinner.' : 'The door is open. I can see their table. I am not going in.'; });
  shut('house1', 'house', 'Neighbours', 3, 16, 5, 4, 5, 'Somebody is singing in the kitchen. The song is old, and very loud.', { v: 0 });
  shut('house2', 'house', 'Neighbours', 24, 16, 5, 4, 27, 'Six pairs of shoes by one small door. Two of them are the same.', { v: 1 });
  shut('khcloth', 'shop', 'Cloth shop', 31, 16, 5, 4, 34, 'Blue cloth, green cloth, flowers. My mum had a skirt like this one.', { v: 2, word: 'CLOTH' });
  // Market Street and Clinic Corner
  shut('khtofu', 'shop', 'Tofu shop', 44, 16, 5, 4, 47, 'The tofu is white, wet and very fresh. It is moving a little.', { v: 1, word: 'TOFU' });
  shut('khpost', 'shop', 'Post office', 66, 16, 5, 4, 69, 'My letters stay here. A postcard of the hill is two coins.', { v: 4, word: 'POST' });
  stall('kheggs', 1, "Auntie Egg's stall", 28, 24, 3, { word: 'EGGS', who: 'Auntie Egg', dy: -9 });
  shut('khhardware', 'shop', 'Hardware shop', 46, 22, 5, 4, 49, 'Nails, rope, kite string and one hundred keys. Nobody knows the doors.', { v: 0, word: 'TOOLS' });
  shut('house3', 'house', 'Neighbours', 19, 22, 5, 4, 21, 'A radio is telling the news of 2003. I know what comes next.', { v: 2 });
  // Inn Lane
  shut('khbike', 'shed', 'Bicycle repair', 18, 30, 4, 3, 20, 'Wheels on the wall, wheels on the floor. One bicycle has no wheels at all.', { v: 0, word: 'BICYCLES' });
  shut('khrice', 'shop', 'Rice shop', 22, 29, 5, 4, 25, 'Long rice, short rice, old rice. The cat is sleeping on the best rice.', { v: 3, word: 'RICE' });
  shut('house4', 'tiled', 'New house', 28, 29, 5, 4, 31, 'White tiles in front, bare brick at the side. The money stopped at the corner.', { v: 0 });
  shut('house5', 'house', 'Neighbours', 47, 29, 5, 4, 48, 'A calendar from this year hangs by the door. It is September 2003.', { v: 3 });
  // the halt and the orchard
  shut('khhalt-hut', 'halt', 'The halt', 31, 35, 4, 3, 32, 'One bench, one window, one clock. The clock is not in a hurry.', { word: 'KITE HILL' });
  stall('khtea', 6, 'Tea stall', 43, 35, 3, { word: 'TEA', who: 'The tea man', dy: -9 });
  shut('khhut', 'shed', "The farmer's hut", 19, 4, 4, 3, 21, 'A hat, a ladder and forty empty crates. It smells of oranges in here.', { v: 1 });
  // market day and the Moon Festival: more stalls. On the other days they are not there at all
  function extra(id, v, name, x0, y0, word, when) { var q = stall(id, v, name, x0, y0, 3, { word: word, dy: -9, when: when }); return q; }
  function fair() { return ON.market() || ON.moon(); }
  extra('khgreens', 2, 'Vegetable stall', 43, 23, 'GREENS', ON.market); extra('khbowls', 3, 'Bowl stall', 34, 28, 'BOWLS', ON.market);
  extra('khtoys', 4, 'Toy stall', 34, 31, 'TOYS', fair); extra('khcakes', 5, 'Mooncake stall', 43, 31, 'CAKES', fair);

  /* ---------- things ---------- */
  var T = [];
  function add(p, x0, y0, o) { var q = Object.assign({ p: p.charAt(0) === '*' ? p.slice(1) : 'kh-' + p, x: x0, y: y0 }, o || {}); T.push(q); return q; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], Object.assign({}, o || {}, q[2] || {})); }); }
  // a thing that is there only on some days: on the others it has no drawing and doesn't block her
  function onDays(when, p, x0, y0, o) { var q = add(p, x0, y0, o), id = q.p; Object.defineProperty(q, 'p', { enumerable: true, get: function () { return when() ? id : 'kh-away'; } }); Object.defineProperty(q, 'noBlock', { enumerable: true, get: function () { return !when(); } }); return q; }
  // --- the hill: the old pine, the flat stone, a bench at the lookout. Nothing else stands here
  add('pine', 47, 5); add('flat-stone', 49, 6); add('*bench', 30, 5); many('orange-tree', [[28, 8], [31, 9], [54, 11], [29, 11], [51, 12], [34, 12], [47, 12]]); many('*bush', [[33, 5], [53, 5], [36, 10], [48, 10]]); many('beach-grass', [[37, 6], [52, 5], [35, 9], [32, 12], [44, 12]]);
  onDays(ON.picnic, 'picnic', 49, 7);
  // --- the orchards
  many('orange-tree', [[4, 5], [7, 5], [10, 5], [13, 5], [16, 5], [5, 8], [8, 8], [11, 8], [14, 8], [17, 8], [20, 8], [23, 8], [4, 11], [7, 11], [10, 11], [15, 11], [18, 11], [21, 11], [24, 11]]);
  add('ladder', 19, 11, { flip: 1 }); many('crate', [[22, 7], [23, 7], [16, 12], [9, 12]]); add('crate-empty', 24, 7); add('gate', 1, 7); add('gate', 0, 33); add('orange-tree', 1, 12); add('cart', 5, 12); many('*tree', [[24, 5]]); add('basket', 12, 11);
  // --- the school and the stream
  add('bell-tree', 70, 10); many('*tree', [[58, 9], [72, 7], [78, 12]]); many('fence', [[57, 10], [58, 10]]); add('*bench', 65, 12); many('bicycle', [[57, 12]]); many('*flowers', [[59, 15], [68, 14], [77, 14]]); many('*bush', [[72, 9], [61, 15], [66, 15]]); add('bamboo', 71, 6); add('*bench', 76, 12);
  many('reeds', [[75, 17], [72, 23], [75, 26], [73, 10], [75, 38]]); many('reeds-2', [[75, 21], [73, 29], [76, 6], [72, 30], [72, 36]]); many('ducks', [[73, 16], [73, 24], [74, 28]]); many('bamboo', [[75, 23], [75, 30], [75, 36]]); add('baskets', 71, 16);
  // --- Family Lane: the well at its end, the kite yard, washing
  add('well', 1, 20); add('kite-line', 9, 15); add('kite-table', 9, 18); add('straw', 13, 17); add('bicycle', 13, 19); many('fence', [[8, 15], [8, 16], [8, 17], [15, 15], [15, 16], [15, 17]]);
  many('washing', [[24, 15], [3, 22]]); many('pot', [[22, 16], [36, 19], [2, 19]]); many('pot-1', [[15, 19], [29, 19]]); many('crate', [[30, 19]]); many('*bush', [[1, 16], [30, 16]]); add('bamboo-chair', 3, 21);
  // --- the garden behind the inn
  many('bamboo', [[2, 24], [4, 25], [6, 26]]); many('orange-tree', [[9, 24], [13, 25]]); add('*henhouse', 10, 26); add('greens', 13, 23); add('straw', 7, 23); many('*bush', [[15, 24], [2, 26]]);
  // --- Market Street
  many('crate', [[27, 25], [36, 25], [36, 24], [31, 24]]); add('crate-empty', 26, 25); add('cart', 24, 27); many('baskets', [[43, 24]]); add('sacks', 21, 28); many('*tree', [[25, 23], [47, 14]]); add('stove', 44, 22); many('*bench', [[35, 14]]); many('*bush', [[24, 15], [52, 15], [36, 15], [43, 16]]); add('table', 50, 20);
  onDays(function () { return !ON.market(); }, 'crate-empty', 45, 30); onDays(function () { return ON.market(); }, 'pedlar-cloth', 43, 29); onDays(function () { return ON.market(); }, 'basket-pole', 46, 28);
  // --- the square: the big tree, chess, the barber's chair
  add('*banyan', 60, 26); add('chess', 63, 28); onDays(no(ON.film), 'bamboo-chair', 57, 27); onDays(no(ON.photo), 'stool', 58, 28); many('*bench', [[62, 30], [63, 23], [70, 29]]); many('*tree', [[71, 31], [53, 32], [58, 32]]); many('*bush', [[55, 32], [61, 32], [64, 32], [66, 32], [50, 22]]); add('bicycle', 56, 22); many('pot', [[57, 21], [65, 21]]); many('pot-1', [[51, 21]]);
  // --- Inn Lane
  many('greens', [[2, 29], [4, 29], [6, 29], [2, 31], [4, 31], [6, 31]]); many('fence', [[8, 29], [8, 30], [8, 31]]); add('bicycle', 20, 33, { flip: 1 }); many('pot', [[15, 32]]); many('pot-1', [[8, 32]]); add('sacks', 26, 33); add('*bench', 28, 33); many('*bush', [[33, 28], [28, 28]]);
  // --- the halt
  add('signal', 28, 40); many('*bench', [[36, 38], [40, 38]]); add('crate', 43, 38); add('crate-empty', 50, 38); add('*tree', 30, 36); add('buffer', 77, 41); many('*bush', [[29, 37], [52, 38]]); add('table', 48, 38);
  onDays(ON.train, 'train', 26, 42); onDays(function () { return visit() === 1 && !ON.train(); }, 'bus', 46, 37); add('busstop', 46, 36);
  // --- the fields and the bridge
  many('straw', [[54, 37], [54, 39], [13, 37], [27, 39]]); add('buffalo', 62, 37); add('rope', 72, 33); many('greens', [[2, 37], [4, 37], [6, 37], [8, 37], [10, 37], [2, 39], [4, 39], [6, 39], [8, 39], [10, 39]]); many('*tree', [[13, 40], [28, 37], [72, 39]]); many('fence', [[1, 36], [1, 37], [1, 38], [1, 39]]);
  // --- electric poles and their wires (KH.wires: lines of pole tiles), up Market Street and along the lanes
  var POLES = [[42, 36], [42, 29], [42, 22], [42, 15]], EAST = [[42, 22], [49, 21], [57, 22], [65, 22], [71, 22]], WEST = [[42, 22], [36, 21], [29, 21], [23, 21], [8, 21]], INN = [[42, 36], [35, 35], [27, 35], [16, 35], [7, 35]];
  var seenPole = {}; [POLES, EAST, WEST, INN].forEach(function (l) { l.forEach(function (q) { if (!seenPole[q]) { seenPole[q] = 1; add('pole', q[0], q[1]); } }); }); KH.wires = [POLES, EAST, WEST, INN];
  // --- signposts at the corners
  add('signpost', 36, 22, { text: ['THE WELL', 'CLINIC'] }); add('signpost', 43, 15, { text: ['ORANGES', 'SCHOOL'] }); add('signpost', 36, 35, { text: ['THE INN', 'RICE'] });
  // --- 12: the film in the square
  onDays(ON.film, 'film-sheet', 52, 23); onDays(ON.film, 'projector', 54, 30); [[52, 26], [54, 26], [56, 26], [53, 27], [55, 27], [52, 28], [54, 28], [56, 28], [53, 29], [55, 29]].forEach(function (q) { onDays(ON.film, 'stool', q[0], q[1]); });
  // --- 16: the Moon Festival: paper lanterns over Market Street, tables down one side of it
  [17, 20, 24, 28, 31].forEach(function (q) { onDays(ON.moon, 'lantern-line', 37, q); }); [[37, 18], [37, 23], [37, 30]].forEach(function (q) { onDays(ON.moon, 'feast-table', q[0], q[1]); onDays(ON.moon, 'stool', q[0], q[1] + 1); onDays(ON.moon, 'stool', q[0] + 2, q[1] + 1); });
  // --- 26: the photographer: his painted cloth and his box camera
  onDays(ON.photo, 'backdrop', 66, 25); onDays(ON.photo, 'boxcamera', 68, 29);

  /* ---------- named areas and spots ---------- */
  var areas = [
    { id: 'orchards', name: 'Orange Orchards', x: 0, y: 0, w: 26, h: 15 }, { id: 'hill', name: 'The Hill', x: 26, y: 0, w: 30, h: 15 }, { id: 'schoolstream', name: 'School and Stream', x: 56, y: 0, w: 24, h: 15 },
    { id: 'familylane', name: 'Family Lane', x: 0, y: 15, w: 30, h: 13 }, { id: 'marketstreet', name: 'Market Street', x: 30, y: 15, w: 20, h: 18 }, { id: 'cliniccorner', name: 'Clinic Corner', x: 50, y: 15, w: 30, h: 18 },
    { id: 'innlane', name: 'Inn Lane', x: 0, y: 28, w: 29, h: 17 }, { id: 'thehalt', name: 'The Halt', x: 29, y: 33, w: 26, h: 12 }, { id: 'ricefields', name: 'Rice Fields', x: 55, y: 33, w: 25, h: 12 }];
  var spots = [];
  function spot(id, name, x0, y0, w, h, say, when) { var q = { id: id, name: name, x: x0, y: y0, w: w, h: h, act: 1 }; if (typeof say === 'function') { Object.defineProperty(q, 'say', { enumerable: true, get: say }); } else { q.say = say; } if (when) { Object.defineProperty(q, 'act', { enumerable: true, get: function () { return when() ? 1 : 0; } }); } spots.push(q); return q; }
  // the halt
  spot('platform', 'The platform', 46, 39, 3, 2, function () { return ON.train() ? 'The train is green and very quiet. It came from today.' : 'Two rails and a lot of grass. My train is not here yet.'; });
  spot('haltbench', 'Waiting bench', 36, 39, 2, 1, 'Nobody is waiting. The bench is warm.');
  spot('signal', 'Signal post', 28, 40, 2, 1, 'Green means go. It was red all day yesterday.');
  spot('busstop', 'Bus stop', 45, 37, 1, 1, function () { return visit() === 1 ? 'The driver looked at my ticket. "This is not for my bus, Miss."' : 'The bus comes twice a day. It was here this morning.'; });
  // Market Street
  spot('eggs', 'The egg stall', 28, 26, 3, 1, 'Forty eggs in six rows. I am standing very still.');
  spot('pedlarcorner', "The pedlar's corner", 43, 29, 3, 1, function () { return ON.market() ? 'Buttons, combs, old coins, and one green ring.' : 'An empty corner. A man with two baskets comes on market day.'; });
  spot('khextra', 'Market day', 41, 24, 1, 1, 'Twice the stalls, twice the people. Everybody is shouting, and nobody is angry.', ON.market);
  spot('tables', 'The long table', 40, 23, 1, 2, 'Mooncakes, oranges and nine kinds of tea. The moon is late.', ON.moon);
  // Family Lane
  spot('khstep', 'The step', 17, 20, 2, 1, function () { return evening() ? 'The step is full tonight.' : 'The stone is smooth in the middle. Somebody sits here every night.'; });
  spot('lanespot', 'A place in the lane', 23, 20, 1, 1, 'It is dark here in the evening. I can hear every word from here.');
  spot('khyard', 'The kite yard', 9, 19, 3, 1, 'Bamboo, paper, glue and string. Six kites are drying on the line.');
  spot('well', 'The well', 1, 21, 3, 1, 'Cold water, and warm news. The two sisters know everything.');
  spot('washing', 'Washing line', 24, 16, 1, 1, 'One small red dress on a long line. It is dancing.', function () { return false; });
  // the hill
  spot('stonypath', 'The stony path', 41, 9, 2, 1, 'Small stones, and a small girl who never walks. She runs.');
  spot('kiterun', 'The kite run', 38, 5, 4, 2, function () { return ON.windy() ? 'The wind is good today. Look up!' : 'No wind today. The grass is standing still.'; });
  spot('pine', 'The old pine', 47, 6, 2, 1, 'It leans a little. I sat under this tree when I was six.');
  spot('flatstone', 'The flat stone', 49, 7, 3, 1, function () { return ON.picnic() ? 'Rice, eggs, oranges, and four people on one small cloth.' : 'A flat stone, a good place for lunch. We ate here every autumn.'; });
  spot('lookout', 'The lookout', 30, 6, 2, 1, 'The whole town is under me: the school, the market, the halt. It is so small!');
  // the orchards
  spot('oranges', 'Orange trees', 10, 7, 3, 1, 'The top oranges are always the good ones. Nobody can get them.');
  spot('orchardgate', 'The last gate', 2, 8, 1, 1, 'The track stops here. There is one more hill, and then one more.');
  // the school and the stream
  spot('schoolbell', 'The bell tree', 69, 11, 2, 1, 'Three bells on one tree. The small one is for lunch.');
  spot('khstones', 'Stepping stones', 72, 13, 1, 2, 'Two flat stones. I fell in here when I was five.');
  spot('washrocks', 'Washing rocks', 71, 17, 2, 2, 'Wet stones, soap and one lost sock.');
  // Clinic Corner
  spot('bigtree', 'The big tree', 59, 28, 3, 1, 'It was old when my grandpa was young.');
  spot('chess', 'Chess table', 63, 29, 2, 1, 'They started this game on Monday.');
  spot('barber', "The barber's chair", 56, 27, 1, 1, 'One chair, one mirror, one kind of haircut.', no(ON.film));
  spot('filmsheet', 'The film', 53, 24, 3, 1, 'A white sheet on two poles. Tonight it is a cinema.', ON.film);
  spot('photocloth', "The photographer's cloth", 66, 26, 4, 1, 'A green hill and a blue sea. Kite Hill has no sea.', ON.photo);
  // Inn Lane and the fields
  spot('plots', "Granny Tao's vegetables", 8, 33, 1, 1, 'Every cabbage has a name. I am not joking.');
  spot('ricefield', 'The rice', 57, 35, 4, 1, 'The rice is yellow and heavy. It sounds like rain in the wind.');
  spot('buffalo', 'The buffalo', 63, 36, 2, 1, 'He is standing on the path. It is his path.');
  spot('ropebridge', 'The river bridge', 70, 33, 2, 2, 'A rope and a sign. "Not today," says the sign.');
  spots = spots.concat(doors);

  /* ---------- people ----------
     Those who work inside (Nurse Fang, the noodle man, Teacher Chen) are in their rooms. at: [x, y], or a function that returns
     one, or null when they are not out now. In the evening everybody is home, but for `out` (see "the evening" below). */
  var people = [];
  function who(id, at, dir, say, o) {
    var C = (KH.cast || {})[id] || {}, q = Object.assign({ id: id, voice: id, name: C.name || 'Hello', say: say, when: function () { return !!pos(); } }, o || {});
    function pos() { return typeof at === 'function' ? at() : evening() ? null : at; }
    if (typeof dir === 'function') { Object.defineProperty(q, 'dir', { enumerable: true, get: dir }); } else { q.dir = dir; }
    Object.defineProperty(q, 'who', { enumerable: true, get: function () { return o && o.art ? o.art : KH.sheet ? KH.sheet(id) : C.base; } });
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } });
    Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    people.push(q); return q;
  }
  function lesson(q, fn) { Object.defineProperty(q, 'shop', { enumerable: true, get: fn }); return q; }
  // the family. By day at the stall; where today's lesson is with one of them, that one is there
  function family(at, step, table, film, hill, photo) {
    return function () {
      var t = target();
      if (evening()) { return ON.film() ? film : ON.moon() ? table : day() >= 6 ? step : null; }
      return ON.picnic() ? hill : t === 'khstep' && step ? step : ON.photo() && t === 'khsquare' ? photo : at(t);
    };
  }
  lesson(who('khdad', family(function (t) { return t === 'khhill' ? [43, 6] : day() === 18 ? null : day() === 17 && t !== 'market' ? [9, 10] : t === 'home' && visit() === 0 ? [12, 19] : [32.7, 24.56]; }, [18, 20], [40, 23], [53, 28], [52, 7], [67, 26]), 'down',
    ['Hello, Miss! Sweet oranges, sour jokes.', 'This kite is not for sale. It is for my boss. She is six.', 'I sold two kites and forty oranges. My wife counted. Twice.', 'Today is good. Tomorrow is a different kite.']),
    function () { var t = target(); return t === 'khhill' || t === 'khstep' ? t : t === 'market' ? 'market' : null; });
  who('khmum', family(function () { return [34.5, 24.56]; }, [20, 20], [41, 24], [52, 28], [48, 7], [68, 26]), 'down', ['Eleven, twelve, thirteen. Hello! Fourteen.', 'He gave away three oranges this morning. I saw him.', 'You are thin. Take one. No, take two. Fifteen, sixteen.']);
  who('khgirl', family(function (t) { return t === 'khhill' ? [41, 6] : visit() === 0 && !ON.moon() ? [62, 12] : visit() === 1 ? [38, 28] : [72, 15]; }, [17, 21], [40, 25], [55, 28], [46, 6], [67, 27]), 'down', ['Hello, Big Sister! I was a bird this morning.', 'I lost a tooth yesterday. I did not lose it. Lao Yi hit it.', 'My kite went up, up, up. Then it was a tree.']);
  who('khyi', family(function (t) { return t === 'khhill' ? [45, 7] : [36.6, 26]; }, [20, 21], [38, 25], [54, 27], [53, 6], [69, 27]), 'down', ['I am four. I bite.', 'I was not sleeping. My eyes were sleeping.', 'That is my orange. That one, too.']);
  // the town
  who('khtao', function () { return ON.moon() && evening() ? [38, 19] : evening() ? [15, 33] : visit() === 0 ? [8, 33] : [15, 33]; }, function () { return visit() === 0 ? 'left' : 'down'; }, ['You two came in late. I heard every step.', 'I made soup. It was good. Now it is cold.', 'My knees say rain. My knees were wrong yesterday.']);
  lesson(who('khegg', function () { return target() === 'khsquare' ? [59, 29] : evening() ? (ON.film() ? [56, 27] : ON.moon() ? [38, 31] : null) : [29, 24.56]; }, 'down', ['Forty eggs. Yesterday there were forty-one.', 'I saw everything. I said nothing. Come here, I will tell you.', 'Brown eggs or white eggs? Inside they are both yellow.']), function () { return 'khsquare'; });
  lesson(who('khcond', function () { return ON.train() ? [39, 38] : [34, 39]; }, 'down', ['Yesterday comes only once, Miss. Mind the step.', 'I read this paper every day. It is always the same paper.', 'Nothing came at ten. Nothing came at two. We are on time.']), function () { return 'khhalt'; });
  who('khtea', [44, 35.56], 'down', ['Did the train come? No? Then you have time for tea.', 'I made this tea at six. It is strong now.', 'Yesterday I sold nine cups. I drank five of them.']);
  who('khchess', [62, 28], 'right', ['He moved on Monday. I am thinking.', 'I was winning. Then the cat sat down.', 'Shh. This is the good part.']);
  who('khchess2', [65, 28], 'left', ['Take your time. I ate lunch. I ate dinner.', 'We played this game last year, too. The same one.'], { art: 'passer-lee', voice: 'khchess', name: 'A chess player' });
  who('khbarber', function () { return evening() || ON.film() ? null : [57, 28]; }, 'left', ['Short or very short? I only know two.', 'Your friend sat down for five minutes. He got up a new man.']);
  who('khposter', [68, 21], 'down', ['I had one letter today. It was for me.', 'A stamp is one coin. The hill on it is our hill.']);
  who('khricer', [26, 32.9], 'down', ['The cat ate nothing. She only sleeps on it.', 'One bag for Granny Tao. She said it was small last time.']);
  who('khkid1', [21, 34], 'left', ['This wheel was round this morning.', 'I fixed the bell. Now the bicycle does not stop.']);
  who('khkid3', [64, 35], 'left', ['His name is Mister. He does not move for people.', 'I pushed him. I pulled him. Then I sat on him.']);
  lesson(who('khfarmer', [20, 12], 'down', ['The top ones are sweet. My ladder is short.', 'I picked two hundred oranges. I ate only six.', 'The kite man helped me all morning. He sang. It was terrible.']), function () { return 'khorchard'; });
  who('khchen2', function () { return !evening() && target() !== 'khschool' && visit() === 2 ? [61, 12] : null; }, 'down', ['Today we learned "was" and "were". Everybody was tired.', 'The small one with the red tie asks forty questions a day.'], { art: 'kh-chen', voice: 'khchen', name: 'Teacher Chen' });
  who('khkid2', function () { return evening() ? (ON.film() ? [52, 27] : null) : visit() === 2 ? [70, 14] : visit() === 1 && ON.windy() ? [36, 5] : [66, 11]; }, 'left', ['I ran home, and I ran back. I forgot my shoes.', 'We had a test. My pen was asleep.']);
  who('khsis1', function () { return evening() ? null : visit() === 0 ? [71, 21] : [2, 22]; }, 'right', ['Those two travellers? They came on the train that never comes.', 'My sister said it first. I said it better.'], { art: 'look-5', voice: 'khtao', name: 'The first sister' });
  who('khsis2', function () { return evening() ? null : visit() === 0 ? [72, 22] : [4, 22]; }, 'left', ['She washed for ten minutes and talked for an hour.', 'The young man carried four crates. I counted his arms. Two.'], { art: 'look-6', voice: 'khtao', name: 'The second sister' });
  who('khtofuman', [46, 20], 'down', ['Fresh this morning! I got up at three.', 'Soft tofu, hard work.'], { art: 'look-12', voice: 'khtea', name: 'The tofu man' });
  who('khclothlady', [33, 20], 'down', ['Red? No red today. A little girl bought all of it.', 'Feel this one. It was a curtain last year.'], { art: 'passer-lily', voice: 'khchen', name: 'The cloth seller' });
  who('khtoolman', [47, 26], 'down', ['He bought string again. That kite is on the moon now.', 'I had a hammer here. Did you see my hammer?'], { art: 'look-9', voice: 'khphoto', name: 'The hardware man' });
  // the special days
  who('khfilm', function () { return ON.film() ? [55, 31] : null; }, 'up', ['The film broke twice last night. People liked it.', 'Sit in front. The machine is loud, and I sing.']);
  who('khpedlar', function () { return evening() ? null : ON.market() ? [44, 28] : ON.moon() && visit() === 0 ? [70, 34] : null; }, 'down', ['Old things for young people. Come and look.', 'I walked two days with this. My feet remember every stone.', 'I only come once. Look twice.']);
  who('khphoto', function () { return ON.photo() && !evening() ? [67, 30] : null; }, 'up', ['Stand still. Smile. No, the other smile.', 'The sea is only paint. Nobody gets wet.', 'One, two... Who moved? Somebody moved.']);
  who('khgreenman', function () { return ON.market() && !evening() ? [44, 23.56] : null; }, 'down', ['These beans were in the ground at five!', 'Buy one cabbage. Get my opinion for free.'], { art: 'look-4', voice: 'khpedlar', name: 'The vegetable man' });
  who('khbowllady', function () { return ON.market() && !evening() ? [35, 28.56] : null; }, 'down', ['I had thirty bowls. Then Lao Yi came.', 'This one has a fish in it. A painted one.'], { art: 'look-1', voice: 'khmum', name: 'The bowl seller' });
  who('khtoyman', function () { return fair() ? [35, 31.56] : null; }, 'down', ['It flew this morning. Now it only walks.', 'The little one broke this. She said it was a bird.'], { art: 'clerk', voice: 'khfilm', name: 'The toy man' });
  who('khcakelady', function () { return fair() ? [44, 31.56] : null; }, 'down', ['Red bean or egg? I made both last night.', 'Look at the moon. Now look at my cakes. The same!'], { art: 'look-8', voice: 'khegg', name: 'The cake lady' });

  /* ---------- town life (js/alive.js) ---------- */
  var alive = {
    lamps: [], benches: [], board: [-20, -20] /* off the map: with null, js/alive.js draws a board in the corner at 0,0 */, flowers: [], fountain: null, walkers: {},
    secrets: [
      { id: 'henhouse', x: 10, y: 26, r: 18, say: 'Good morning, ladies.', sound: 'chirp' },
      { id: 'chair', x: 3, y: 21, r: 16, say: 'This chair says something every time.' },
      { id: 'ducks', x: 73, y: 24, r: 26, say: 'One duck swam away. The other duck did not see it.', sound: 'splash' },
      { id: 'cart', x: 25, y: 27, r: 18, say: 'One wheel is new. It is very proud.' },
      { id: 'straw', x: 54, y: 37, r: 20, say: 'Somebody slept here. There is an apple in it.' },
      { id: 'bamboo', x: 3, y: 24, r: 20, say: 'The bamboo is talking about me.', anim: 'leaves', sound: 'leaves' },
      { id: 'cat', r: 18 }],
    strangers: [
      { id: 'k1', art: 'kh-kid2', quiet: true, speed: 34, path: [[40, 16], [40, 21, 1], [30, 21, 2], [23, 20], [23, 14, 1], [40, 14]] },
      { id: 'k2', art: 'look-11', quiet: true, speed: 16, path: [[50, 34], [40, 34, 3], [20, 34, 2], [40, 33, 2]] },
      { id: 'k3', art: 'passer-lily', quiet: true, speed: 15, path: [[56, 21], [50, 27, 3], [41, 27, 3], [41, 21, 2]] },
      { id: 'k4', art: 'look-10', quiet: true, speed: 14, path: [[60, 23, 4], [68, 24, 3], [68, 30, 3], [61, 31, 4]] },
      { id: 'k5', art: 'look-7', quiet: true, speed: 18, path: [[17, 24], [17, 32, 2], [6, 34, 3], [17, 33]] }],
    cats: [[27, 34, 'sleep'], [18, 23], [58, 31, 'sleep'], [48, 33], [15, 21], [37, 40, 'sleep'], [6, 14], [66, 14, 'sleep']]
  };

  var place = {
    id: 'kite-hill', beyond: '#57873c', title: 'Kite Hill', month: 9, until: 9, W: W, H: H, ground: g, paved: 'drpsb', areas: areas, B: B, things: T, people: people, spots: spots,
    exits: [
      { id: 'road', x: 0, y: 33, w: 1, h: 2, to: null, name: 'The road out', month: 99, barrier: false, closed: 'The road goes on and on. My ticket is for the train.' }],
    busStop: { tx: 40, ty: 37 },
    lost: [[25, 14], [6, 13], [35, 21], [66, 13], [70, 25], [54, 31], [20, 34], [41, 18], [64, 34], [38, 36]],
    crossings: [], alive: alive, art: { home: null, clinic: null, market: null },
    // where feet have worn a path through the grass: up the hill, to the pine, round the school
    trodden: [{ w: 0.6, p: [[45, 7.5], [44, 6.4], [38, 5.8], [31.5, 6]] }, { w: 0.55, p: [[45, 7], [47.5, 6.9], [49, 7.6]] }, { w: 0.6, p: [[17, 27], [12, 27.3], [7, 24], [5, 22]] }, { w: 0.6, p: [[52, 33], [52, 31]] }, { w: 0.6, p: [[77.5, 11], [77, 15], [75, 13.5]] }, { w: 0.5, p: [[70.5, 13], [70, 11]] }],
    tracks: [[[3, 13.9], [36, 14.1], [72, 13.9]], [[3, 21], [36, 20.8]], [[43, 21], [72, 21]], [[37.6, 15], [37.6, 34]], [[1, 34], [40, 34], [71, 33.9]], [[17, 22], [17, 33]]],
    // His evenings (ui/parts/pickup.js): where he waits, in tiles; with: where the person beside him stands
    wait: {
      noodle:      { where: 'the noodle shop', tx: 52, ty: 21, with: { tx: 54, ty: 21 } },
      stall:       { where: "Dad and Mum's stall", tx: 35, ty: 27, with: { tx: 33, ty: 27 } },
      halt:        { where: 'the halt', tx: 38, ty: 39, with: { tx: 36, ty: 40 } },
      clinic:      { where: 'the clinic', tx: 62, ty: 21, with: { tx: 60, ty: 21 } },
      hillfoot:    { where: 'the foot of the hill', tx: 41, ty: 13, with: { tx: 39, ty: 13 } },
      lane:        { where: 'Family Lane', tx: 23, ty: 21, with: { tx: 25, ty: 21 } },
      hill:        { where: 'the hill path', tx: 40, ty: 10, with: { tx: 42, ty: 10 } },
      inndesk:     { where: "Granny Tao's desk", tx: 11, ty: 33, with: { tx: 13, ty: 33 } },
      schoolgate:  { where: 'the school gate', tx: 62, ty: 13, with: { tx: 64, ty: 13 } },
      square:      { where: 'the square', tx: 57, ty: 30, with: { tx: 55, ty: 31 } },
      table:       { where: 'the long table', tx: 41, ty: 23, with: { tx: 42, ty: 25 } },
      orchardtrack:{ where: 'the orchard track', tx: 3, ty: 12, with: { tx: 5, ty: 13 } },
      innstep:     { where: 'the inn step', tx: 13, ty: 33, with: { tx: 11, ty: 33 } },
      innroom:     { where: 'our room', tx: 12, ty: 34, with: { tx: 14, ty: 34 } },
      yard:        { where: 'the kite yard', tx: 12, ty: 18, with: { tx: 10, ty: 20 } },
      hilltop:     { where: 'the hilltop', tx: 46, ty: 6, with: { tx: 44, ty: 5 } }
    },
    plain: [26, 4, 30, 9],   // the hill: grass only, no wild flowers (kite-hill-art.js)
    city: { x: 0.5, y: 0.5 }
  };
  // she gets off the train on day 1; after that she starts at the inn's door
  Object.defineProperty(place, 'start', { enumerable: true, get: function () { return day() === 1 && !(save().visit | 0) ? { tx: 40, ty: 39 } : { tx: 12, ty: 34 }; } });
  Places.add(place); KH.place = place;

  /* a stall that isn't there today doesn't block her either */
  if (Town && Town.wallAt) {
    var gone = function (tx, ty) { return Town.place === 'kite-hill' && B.some(function (q) { return q.when && !q.when() && tx >= q.x && tx < q.x + q.w && ty >= q.y && ty < q.y + q.h; }); };
    var wall0 = Town.wallAt, bl0 = Town.blocked, bs0 = Town.buildingSolid;
    Town.wallAt = function (px, py) { return gone(Math.floor(px / 16), Math.floor(py / 16)) ? false : wall0.apply(this, arguments); };
    Town.blocked = function (tx, ty) { return gone(tx, ty) ? Town.blockedGround(tx, ty) : bl0.apply(this, arguments); };
    if (bs0) { Town.buildingSolid = function (tx, ty) { return gone(tx, ty) ? false : bs0.apply(this, arguments); }; }
    // things that come and go: count what blocks her again when the day or the visit changes
    var use0 = Town.use, stamp = '', draw0 = Town.drawGround; var now = function () { return day() + '/' + visit(); };
    Town.use = function () { stamp = now(); return use0.apply(this, arguments); };
    Town.drawGround = function () { if (Town.place === 'kite-hill' && stamp !== now()) { stamp = now(); Town.use(place); if (KH.repaint) { /* same letters: the painted ground stays */ } } return draw0.apply(this, arguments); };
  }

  // Old Street's little changes (lanterns, a fountain: DATA.TOWN.changes) and its rainy days (DATA.TOWN.days) stay on Old Street
  var TW = window.DATA && DATA.TOWN;
  function hand(key, mine) {
    var d0 = Object.getOwnPropertyDescriptor(TW, key), val = TW[key];
    Object.defineProperty(TW, key, { configurable: true, enumerable: true, get: function () { return window.Town && Town.place === 'kite-hill' ? mine : d0 && d0.get ? d0.get.call(TW) : val; }, set: function (v) { if (d0 && d0.set) { d0.set.call(TW, v); } else { val = v; } } });
  }
  if (TW && !TW.september) { TW.september = 1; hand('changes', []); hand('days', []); if (TW.patients) { hand('patients', []); } }

  /* ---------- the evening ----------
     Elsewhere the street is empty once her work is done. Here the people `at` still finds stay out: the family on the step, the
     film, the Moon Festival. */
  if (Town && window.Actors && View && View.queue) {
    var queue0 = Town.queue, seen0 = Town.npcVisible;
    Town.npcVisible = function () { return Town.place === 'kite-hill' && evening() ? true : seen0.apply(this, arguments); };
    Town.queue = function (c, t) {
      queue0.apply(this, arguments); if (Town.place !== 'kite-hill' || !evening() || !window.ET || ET.G.scene !== 'out') { return; }
      var e = window.PickUp && PickUp.entry && PickUp.entry(day()), cx = View.cam[0] - 24, cy = View.cam[1] - 8;
      people.forEach(function (q, i) {
        if (!q.when() || (e && e.with === q.id)) { return; } var px = q.x * 16 + 8, py = q.y * 16 + 14, id = q.who, p = { dir: q.dir, seed: 4 + i }; if (px < cx || py < cy || px > cx + View.UW + 48 || py > cy + View.UH + 56) { return; }
        View.queue(py, function (cc) { Actors.draw(cc, id, px, py, window.Shadow ? Object.assign({ noShadow: true }, p) : p); }, window.Shadow ? function (cc) { Shadow.actor(cc, id, px, py, p); } : null);
      });
    };
  }

  /* ---------- the full map screen and the small one (ui/parts/townmap.js, minimap.js) ----------
     They know only the first year's ground letters and buildings: each letter as its nearest, the town's buildings shrunk, and
     the big sights drawn like buildings. */
  var LIKE = { e: 'f', r: '.', o: 'b', i: 'a', l: 'x', c: 'u', k: 'x', y: 'W', n: 'g', x: 'h', w: 'W' }, ICONS = {}, QUIET = /^(door-house\d|haltbench|signal|khextra|tables|lanespot|washing|stonypath|oranges|chess|barber|pine|eggs|plots|ricefield|filmsheet|photocloth|platform|pedlarcorner)$/;
  var SIGHTS = [['pine', 'The old pine', 47, 3, 3, 3, 'pine'], ['well', 'The well', 1, 20, 2, 1, 'well'], ['tree', 'The big tree', 59, 24, 4, 4, 'banyan'], ['bells', 'The bell tree', 69, 9, 2, 2, 'bell-tree'], ['kites', 'The kite yard', 9, 17, 4, 3, 'kite-line'], ['buffalo', 'The buffalo', 62, 37, 3, 1, 'buffalo'], ['train', 'The train', 28, 41, 20, 2, 'train', ON.train]]
    .concat([[4, 5], [7, 5], [10, 5], [13, 5], [16, 5], [5, 8], [8, 8], [11, 8], [14, 8], [17, 8], [20, 8], [23, 8], [4, 11], [7, 11], [10, 11], [15, 11], [18, 11], [21, 11]].map(function (q, i) { return ['orange' + i, '', q[0], q[1], 1, 1, 'orange-tree']; }))
    .map(function (q) { return { id: 'sight-' + q[0], name: q[1], x: q[2], y: q[3], w: q[4], h: q[5], dx: q[2] + (q[4] >> 1), dy: q[3] + q[5], pic: q[6], on: q[7] }; });
  function source(q) {// [picture, left, top, width, height] of a building or a sight, in the picture's own pixels
    var im = q.pic ? (q.pic === 'banyan' ? View.img('assets/world/prop-banyan.png') : KH.img && KH.img(q.pic)) : null; if (q.pic) { return im ? [im, 0, 0, im.naturalWidth, im.naturalHeight] : null; }
    var A = KH.art, k = A && A.kindOf(q), z = k && A.sizes[k]; im = z && View.img('assets/world/kh-bld-' + k + '.png'); if (!im) { return null; } var n = A.row(k, q), m = z.v[n]; return [im, 0, n * z.h + z.h - m.h, m.w, m.h];
  }
  function icon(id, f) {
    var key = id + '/' + f, q = ICONS[key] ? null : B.concat(SIGHTS).filter(function (k) { return k.id === id; })[0], s = q && source(q), c, x0; if (!s) { return ICONS[key] || null; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.round(s[3] / f)); c.height = Math.max(1, Math.round(s[4] / f)); x0 = c.getContext('2d'); x0.imageSmoothingEnabled = true; x0.imageSmoothingQuality = 'high'; x0.drawImage(s[0], s[1], s[2], s[3], s[4], 0, 0, c.width, c.height); return (ICONS[key] = c);
  }
  function mapLetters() {
    var M = window.TownMap; if (!M || !M.place || M.september) { return; } var place0 = M.place, bld0 = M.bldPic, pic0 = M.pic; M.september = 1; var here = function () { return window.Town && Town.place === 'kite-hill'; };
    M.place = function () {
      var p = place0.apply(this, arguments), t = p.tile; if (p.id !== 'kite-hill') { return p; }
      p.mapWater = ['#a9cbd8', '#d5e6ea', '#8db4c4', '#eef6f7']; p.tile = function (tx, ty) { var k = t(tx, ty); return LIKE[k] || k; }; p.B = p.B.filter(function (q) { return !q.when || q.when(); }).concat(SIGHTS.filter(function (q) { return !q.on || q.on(); }));
      p.spots = p.spots.map(function (s) { return QUIET.test(s.id) || s.act === 0 ? Object.assign({}, s, { name: '' }) : s; }); return p;
    };
    if (bld0) { M.bldPic = function (q) { return here() ? 'khmap:' + q.id : bld0.apply(this, arguments); }; }
    if (pic0) { M.pic = function (n, f) { return String(n).slice(0, 6) === 'khmap:' ? icon(n.slice(6), f) : pic0.apply(this, arguments); }; }
    B.concat(SIGHTS).forEach(source);
  }
  if (document.readyState === 'complete') { mapLetters(); } else { window.addEventListener('load', mapLetters); }
})();

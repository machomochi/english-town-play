/* EnglishTown: Stillwater (August's place; plans/08-august/map.md). 80 by 45 tiles, nine areas round a lake that never moves.
   North: the Tea Hills, Clock Square with the tower, Station Road. Middle: Old Tea Street (her room is over the tea house), the
   Lakeside Promenade, Post Office Lane. South: the Willow Quarter, the lake and the dock, Mist Point.
   The ground, the light, the mist and every picture are in stillwater-art.js, the insides in stillwater-rooms.js, people in
   stillwater-cast.js. Shape of this file: places.js. Loaded in August only (levels/later.js). Plain script. */
(function () {
  'use strict';
  if (!window.Places || !window.SW || !SW.fronts) { return; }
  var W = 80, H = 45, TS = 32;
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +save().day || 1; }
  function light() { return Places.stillwaterLight(); }
  function morning() { return light() === 'morning'; }
  function flagsUp() { return day() >= 26 || morning(); }

  /* ---------- the ground (letters: stillwater-art.js) ---------- */
  var g = Places.grid(W, H, 'W'), x, y;
  g.rect(0, 0, 80, 29, 'g').rect(27, 28, 31, 1, 'k');
  // the Willow Quarter's shore and Mist Point's, each row its own length
  [25, 25, 25, 26, 26, 26, 26, 26, 25, 24, 24, 23, 22, 21, 20, 19].forEach(function (n, i) { g.rect(0, 29 + i, n, 1, 'g'); });
  [59, 60, 61].forEach(function (n, i) { g.rect(n, 29 + i, 80 - n, 1, 'g'); }); g.rect(67, 32, 13, 1, 'g').rect(74, 33, 6, 1, 'g');
  g.rect(71, 35, 6, 6, 'g').rect(72, 34, 4, 1, 'g').rect(72, 41, 3, 1, 'g').set(71, 40, 'W').set(76, 40, 'W');
  // Old Tea Street, the promenade and Post Office Lane are one long street
  g.rect(1, 24, 78, 4, 'k');
  // Clock Square, the avenue down to the lake, Station Road and the lane between
  g.rect(28, 11, 28, 6, 'c').rect(38, 17, 5, 7, 'k').rect(56, 14, 23, 3, 'k').rect(59, 17, 2, 7, 'k').rect(58, 8, 2, 6, 'k').rect(34, 22, 1, 2, 'k').rect(46, 22, 1, 2, 'k');
  // the railway: platform 1, the track, the crossing and platform 2
  g.rect(57, 6, 23, 2, 'b').rect(59, 4, 21, 2, 'x').rect(57, 4, 2, 2, 'b').rect(57, 2, 23, 2, 'b');
  // the Tea Hills: the path at the foot, the stair, the rows, the path at the top
  g.rect(1, 14, 27, 2, 'd').rect(6, 16, 2, 8, 'k').rect(0, 4, 9, 1, 'd').rect(0, 5, 2, 1, 'd').rect(3, 14, 3, 1, 'd').rect(21, 13, 3, 1, 'd');
  for (y = 1; y < 13; y++) { g.rect(12, y, y < 8 ? 15 : 7, 1, y % 2 ? 'h' : 'u'); }
  g.rect(2, 5, 7, 1, 'h').rect(1, 6, 8, 1, 'u').rect(2, 7, 7, 1, 'h').rect(1, 8, 8, 1, 'u').rect(2, 9, 7, 1, 'h').rect(1, 6, 1, 8, 'u').rect(9, 2, 3, 12, 't').rect(26, 1, 1, 7, 'g');
  // the Willow Quarter: one lane that ends at Paul's door, one path to the last house
  g.rect(11, 28, 2, 8, 'k').rect(1, 35, 24, 2, 'k').rect(16, 37, 1, 6, 'd').rect(11, 42, 6, 1, 'd').rect(21, 37, 1, 2, 'd').rect(21, 38, 3, 3, 'd');
  // the dock: the pier, the boat hut's landing, the shelter's landing
  g.rect(39, 29, 3, 10, 'q').rect(36, 38, 10, 3, 'q').rect(27, 29, 9, 6, 'q').rect(36, 33, 3, 2, 'q').rect(42, 31, 12, 4, 'q');
  // the boardwalk to the stone light, and on into the mist
  g.rect(64, 32, 2, 6, 'q').rect(66, 36, 5, 2, 'q').rect(77, 37, 3, 2, 'q');

  /* ---------- buildings ----------
     Everything is worked out from the picture (SW.fronts): dx is the door's tile, foot the last row the house stands on; the
     door step is the tile below. shut(): a door that stays shut; what she reads or thinks there is in `spots`. */
  var B = [], doors = [], art = {};
  function b(id, pic, name, dx, foot, o) {
    var f = SW.fronts[pic], L = (dx + 0.5) * TS - f.door, x0 = Math.floor(L / TS), h = Math.max(3, Math.ceil(f.h / TS - 0.3));
    var q = Object.assign({ id: id, pic: pic, kind: 'house', wall: '#efe6d2', roof: '#5d6a7c', band: '#7a8f6a', name: name, x: x0, y: foot - h + 1, w: Math.ceil((L + f.w) / TS) - x0, h: h, dx: dx, dy: foot + 1 }, o || {});
    art[id] = { door: f.door, board: f.board, text: f.text }; B.push(q); return q;
  }
  function open(id, pic, name, dx, foot, o) { return b(id, pic, name, dx, foot, Object.assign({ open: 1 }, o || {})); }
  function shut(id, pic, name, dx, foot, say, o) { var q = b(id, pic, name, dx, foot, o), s = { id: 'door-' + id, name: name, x: q.dx, y: q.dy, w: 1, h: 1, act: 1 }; if (typeof say === 'function') { Object.defineProperty(s, 'say', { enumerable: true, get: say }); } else { s.say = say; } doors.push(s); q.dy = -9; return q; }
  // the lesson places and home
  open('tower', 'tower', 'The clock tower', 40, 10, { who: 'Mr Song' });
  open('clocks', 'clocks', "Mr Song's clock shop", 33, 10, { who: 'Mr Song' });
  open('classroom', 'classroom', 'The school', 49, 10, { who: 'Miss Ho' });
  open('station', 'station', 'Stillwater Station', 66, 13, { who: 'Mr Tan' });
  open('teahouse', 'teahouse', 'The Evening Tea House', 17, 23, { who: 'Master Lin' });
  open('home', 'home', 'Your room', 22, 23, { word: 'YOUR ROOM' });
  open('phone', 'phone', 'Post office', 56, 23, { who: 'Dot' });
  open('dock', 'dock', 'The dock', 46, 32, { who: 'Iris' });
  // Old Tea Street and the hills
  shut('teashop', 'teashop', 'Tea shop', 4, 23, 'Tea from the hills behind the town. The whole street smells of it.');
  shut('sweets', 'sweets', 'Sweet shop', 11, 23, 'Sweets in tall glass jars. The children know every one by name.');
  shut('lamps', 'lamps', 'Lamp shop', 28, 23, function () { return day() >= 25 ? 'My lamp came from here. It is the small one with the warm light.' : 'Lamps and paper fans. Every lamp is on, and it is still light outside.'; });
  shut('dryshed', 'dryshed', 'Drying shed', 22, 12, 'They dry the tea in here, every evening. It is always evening.');
  shut('hut', 'hut', "The pickers' hut", 4, 13, 'Three straw hats, three baskets, and a pot of tea that is still warm.');
  // the avenue
  shut('house1', 'housea', 'A house', 34, 21, 'Somebody is cooking dinner. I can smell ginger and rice.');
  shut('house2', 'housec', 'A house', 46, 21, 'A table for four. The bowls are out, and nobody is hungry yet.');
  // Post Office Lane
  shut('baths', 'baths', 'Public baths', 65, 23, 'Warm water and clean towels. The sign says: Open all evening.');
  shut('dress', 'dress', 'Dress shop', 72, 23, function () { return morning() ? 'The window is empty. Iris is wearing the dress!' : "Iris's wedding dress. Her mother makes it a little better every evening."; });
  shut('mapshop', 'mapshop', 'Map shop', 76, 23, function () { return morning() ? 'Somebody drew the river on the map this morning. The ink is still wet.' : 'An old map of the lake. At the mouth of the river it says: No way in.'; });
  // the Willow Quarter
  shut('house3', 'houseb', 'A house', 3, 34, 'Blue shutters, white curtains. A cat looks at me and closes its eyes.');
  shut('house4', 'housec', 'A house', 8, 34, 'There are four pairs of shoes by the door, from big to very small.');
  shut('paul', 'paul', "Paul's house", 21, 34, function () { return morning() ? 'Everybody is at the dock. The cake is gone, too.' : 'A white tablecloth, two plates and a cake. Somebody is getting married tomorrow.'; });
  shut('house5', 'housea', 'The last house', 13, 41, 'The last house in the lane. It has the best view of the lake.');
  shut('boathut', 'boathut', 'Boat hut', 31, 32, 'Nets, oars and old rope. Paul can find everything in here. I can not.');

  /* ---------- the things ---------- */
  var T = [];
  function add(p, tx, ty, o) { var q = Object.assign({ p: p.charAt(0) === '*' ? p.slice(1) : 'sw-' + p, x: tx, y: ty }, o || {}); T.push(q); return q; }
  function many(p, l, o) { l.forEach(function (q) { add(p, q[0], q[1], Object.assign({}, o || {}, q[2] || {})); }); }
  // a thing that is there only on some days: on the others it has no drawing and doesn't block her
  function when(on, p, tx, ty, o) { var q = add(p, tx, ty, o), id = q.p; Object.defineProperty(q, 'p', { enumerable: true, get: function () { return on() ? id : 'sw-none'; } }); return q; }
  // --- Clock Square
  add('sundial', 40, 14); add('bell', 43, 10); many('bench', [[30, 11], [35, 11], [45, 16], [34, 16], [53, 11]]); many('lamp', [[37, 11], [28, 11], [55, 11], [28, 16], [38, 17], [42, 17], [53, 16]]); many('planter', [[30, 16], [51, 16], [47, 11], [51, 11], [34, 11]]);
  many('tree', [[28, 4], [32, 3], [36, 6], [45, 2], [49, 2], [54, 4], [27, 9], [55, 9]]); many('willow2', [[36, 2]]); many('hedge', [[29, 5], [31, 4], [51, 3], [46, 4]]); many('bush', [[35, 9], [35, 8], [43, 4], [50, 4], [31, 2], [55, 7], [28, 6]]); many('flowers', [[33, 5], [49, 4], [36, 9], [43, 7], [37, 8], [43, 9]]);
  // --- the avenue
  many('lamp', [[38, 23], [42, 23]]); many('tree', [[37, 20], [32, 19], [50, 20]]); many('hedge', [[35, 22], [32, 22], [47, 22], [44, 22]]); many('bush', [[49, 18], [47, 18], [33, 18], [31, 21]]); many('flowers', [[33, 23], [45, 23], [48, 23], [37, 21], [36, 18], [44, 18], [37, 22], [43, 22], [42, 21]]);
  add('booth', 50, 23); add('booth', 56, 13); add('planter', 49, 23);
  // --- Old Tea Street
  add('teatable', 14, 24); add('bench', 8, 28); many('lamp', [[8, 24], [24, 24], [2, 28], [18, 28]]); many('planter', [[9, 24], [25, 24], [31, 24], [2, 24]]); add('baskets', 5, 24); many('bush', [[0, 24], [0, 26], [79, 24], [79, 26]]); many('hedge', [[4, 28], [6, 28], [13, 28], [15, 28]]); many('tree', [[1, 18], [8, 18], [25, 18], [29, 18], [5, 18]]); many('bush', [[9, 19], [10, 18], [24, 17], [2, 17], [26, 17]]);
  many('flowers', [[8, 20], [5, 17], [26, 18], [9, 17], [3, 28], [20, 28]]);
  // --- the promenade
  many('lamp', [[28, 28], [38, 28], [42, 28], [49, 28], [56, 28]]); many('bench', [[33, 28], [43, 28], [50, 28]]); many('willow', [[36, 28], [54, 28]]); many('willow2', [[47, 28], [58, 28]]); add('cart', 46, 24); add('easel', 30, 27); add('canvases', 28, 26); many('planter', [[29, 28], [52, 28]]);
  // --- Post Office Lane
  many('lamp', [[61, 28], [67, 28], [74, 28], [67, 23], [78, 28]]); many('planter', [[61, 24], [74, 24], [53, 24]]); many('hedge', [[52, 17], [54, 17], [56, 17], [62, 17], [64, 17], [66, 17], [69, 18], [71, 18], [74, 18], [76, 18]]); many('tree', [[51, 18], [68, 18], [78, 18]]); many('willow', [[63, 29], [71, 30]]); many('bench', [[65, 28], [72, 28]]); many('flowers', [[60, 28], [69, 29], [70, 28], [76, 28], [77, 19], [75, 19]]);
  // --- Station Road
  add('board', 72, 13); add('buffer', 59, 5); when(function () { return !morning(); }, 'gate', 57, 3); many('lamp', [[61, 6], [70, 6], [58, 13], [75, 14]]); many('bench', [[63, 6], [67, 6]]); add('suitcase', 65, 6); add('cart', 76, 13); many('planter', [[60, 14], [71, 14]]); many('tree', [[60, 11], [77, 11]]); many('hedge', [[59, 1], [61, 1], [63, 1], [65, 1], [67, 1], [69, 1], [71, 1], [73, 1], [75, 1]]); many('tree', [[60, 0], [66, 0], [72, 0], [55, 1]]); many('flowers', [[73, 9], [75, 10], [56, 8], [73, 11]]); many('bush', [[73, 10], [76, 9]]); add('bench', 56, 10);
  // --- the Tea Hills
  add('pavilion', 2, 2); add('signpost', 0, 3); many('lamp', [[8, 14], [20, 14], [7, 4]]); many('tree', [[8, 2], [9, 0], [26, 11], [27, 3], [27, 6], [0, 9], [0, 12], [13, 0], [16, 0], [20, 0], [24, 0]]); many('bush', [[7, 3], [8, 12], [19, 10], [20, 8], [25, 12], [8, 10], [25, 9]]); many('baskets', [[19, 13], [1, 13]]); add('baskets', 13, 12); many('flowers', [[7, 1], [25, 13], [18, 13], [12, 13], [15, 13], [26, 13], [2, 10], [24, 8], [23, 9], [21, 8]]); many('hedge', [[26, 12], [2, 16], [4, 16], [9, 16], [11, 16], [14, 16], [16, 16], [19, 16], [21, 16], [23, 16]]);
  // --- the Willow Quarter
  add('swings', 14, 30); add('bags', 17, 32); many('bench', [[16, 34], [13, 34]]); many('willow', [[24, 31]]); many('willow2', [[19, 41], [23, 37]]); many('tree', [[17, 30], [1, 30], [6, 30], [9, 30], [10, 40], [3, 41]]); many('washing', [[2, 38], [6, 38]]); many('hedge', [[0, 31], [2, 30], [4, 31], [0, 37], [18, 37], [11, 37], [13, 37]]); many('hedge', [[4, 43], [6, 43], [8, 43]]); add('bench', 18, 42); many('lamp', [[10, 34], [19, 34], [17, 37]]); many('flowers', [[18, 31], [19, 31], [18, 29], [15, 38], [19, 38], [5, 40], [9, 41], [23, 36], [1, 40], [15, 43]]); many('bush', [[10, 38], [1, 42], [17, 43], [20, 30]]); add('planter', 18, 33);
  many('reeds', [[20, 43], [22, 41]]); many('reeds2', [[25, 36], [26, 35], [19, 44]]);
  // --- the lake and the dock
  add('bridebench', 50, 32); add('boat', 36, 36); many('boat', [[29, 36, { flip: 1 }], [53, 36, { flip: 1 }]]); many('rope', [[41, 38], [28, 33]]); many('lamp', [[42, 34], [38, 40], [45, 40], [27, 34], [53, 34], [38, 33]]); many('ducks', [[47, 37], [32, 39], [61, 35], [57, 32]]); many('lily', [[28, 37], [29, 39], [55, 32], [60, 33], [62, 36], [26, 38], [69, 39], [67, 40], [33, 40]]); add('baskets', 29, 34);
  when(function () { return day() === 1 && !morning(); }, 'ferry', 47, 39); when(morning, 'twobowls', 46, 38);
  // --- Mist Point
  add('stonelight', 73, 36); many('reeds', [[66, 34], [68, 38], [62, 32], [69, 33], [69, 41], [76, 36]]); many('reeds2', [[63, 34], [66, 39], [71, 41], [72, 33], [60, 31], [75, 41], [67, 35]]); many('willow2', [[76, 32]]); many('bush', [[78, 30], [75, 40], [66, 30]]); many('flowers', [[72, 39], [75, 35], [71, 37], [68, 30], [74, 31]]); add('bench', 71, 35);
  // --- the wedding: flags along the promenade from day 26
  [29, 34, 43, 48, 53].forEach(function (q) { when(flagsUp, 'flags', q, 23, { dy: -78 }); }); when(flagsUp, 'flags', 44, 30, { dy: -70 }); when(flagsUp, 'flags', 38, 23, { dy: -96 });

  /* ---------- named areas and spots ---------- */
  var areas = [
    { id: 'teahills', name: 'Tea Hills', x: 0, y: 0, w: 27, h: 16 }, { id: 'clocksquare', name: 'Clock Square', x: 27, y: 0, w: 29, h: 17 }, { id: 'stationroad', name: 'Station Road', x: 56, y: 0, w: 24, h: 17 },
    { id: 'teastreet', name: 'Old Tea Street', x: 0, y: 16, w: 31, h: 12 }, { id: 'promenade', name: 'Lakeside Promenade', x: 31, y: 17, w: 20, h: 12 }, { id: 'postofficelane', name: 'Post Office Lane', x: 51, y: 17, w: 29, h: 12 },
    { id: 'willowquarter', name: 'Willow Quarter', x: 0, y: 28, w: 26, h: 17 }, { id: 'lakedock', name: 'The Dock', x: 26, y: 29, w: 32, h: 16 }, { id: 'mistpoint', name: 'Mist Point', x: 58, y: 29, w: 22, h: 16 }];
  var spots = [];
  function spot(id, name, tx, ty, w, h, say) { var q = { id: id, name: name, x: tx, y: ty, w: w, h: h, act: 1 }; if (typeof say === 'function') { Object.defineProperty(q, 'say', { enumerable: true, get: say }); } else { q.say = say; } spots.push(q); return q; }
  function lit(gold, later) { return function () { return morning() ? later : gold; }; }
  spot('booth-one', 'Telephone booth', 56, 14, 2, 1, 'A telephone booth by the station. The telephone is black and very heavy.');
  spot('booth-two', 'Booth two', 50, 24, 2, 1, 'Booth two. This is where I call Daniel, every evening at seven.');
  spot('skip-stones', 'Pebble beach', 22, 39, 2, 1, lit('Small flat stones and very still water. Paul says one of them can go nine times.', 'The water is moving today! Small lines, one after another.'));
  spot('tea-terrace', 'Tea terraces', 12, 8, 3, 1, 'Rows and rows of small round tea bushes. The new leaves are bright green.');
  spot('mist-lamp', 'Lookout over the water', 71, 38, 2, 1, lit('White mist, and then nothing. Behind me I can see the whole town.', 'No mist! There is a river, and it goes to the sea.'));
  spot('bench', "The bride's bench", 50, 33, 2, 1, "Iris's flowers. She put them here forty years ago, and they are still fresh.");
  spot('sundial', 'Sundial', 40, 15, 1, 1, lit('The shadow is on seven. I can wait here all day, and it is still on seven.', 'The shadow is moving! The cat is watching it, too.'));
  spot('bell', 'School bell', 43, 11, 1, 1, 'The school bell. One ring, and all the children run to the gate.');
  spot('pavilion', 'Hilltop pavilion', 3, 4, 4, 1, lit('I can see the whole town from here, and the lake, and a wall of mist.', 'I can see the river from here. It goes all the way to the sea.'));
  spot('stonelight', 'Old stone light', 73, 37, 2, 1, 'An old stone light for the boats. Somebody still cleans the glass.');
  spot('painter', "The painter's easel", 30, 28, 2, 1, lit('A gold sky, a gold lake, two hills. There are a lot of paintings here, and they are all the same.', 'It is a new painting! A pink sky, and a small boat.'));
  spot('noodles', 'Noodle cart', 46, 25, 2, 1, 'Hot noodles with egg. One bowl, please.');
  spot('stationboard', 'Station board', 72, 14, 4, 1, function () { var d = day(); return d >= 30 ? 'Seven trains today! Mr Tan is very proud.' : d >= 13 ? 'The board is filling up. That is our work!' : d >= 7 ? 'Seven days on the board. I did that!' : 'A big board, with no trains on it at all.'; });
  spot('platform1', 'Platform 1', 65, 7, 2, 1, lit('The rails go into the mist. No train comes out of it.', 'I can hear something far away. I think it is a train!'));
  spot('platform2', 'Platform 2', 57, 4, 2, 1, lit('A gate with a big lock. The sign says: Platform 2. Yesterday.', 'The lock is gone. The gate is open.'));
  spot('washing', 'Washing lines', 3, 39, 5, 1, 'White shirts and white sheets. They are never quite dry.');
  spot('swings', 'Small park', 14, 31, 3, 1, 'Two swings, a lot of school bags, and nobody wants to go home.');
  spot('hillsign', 'Signpost', 0, 4, 2, 1, lit('Stillwater, this way. Stillwater, that way.', 'It points two ways now. One of them is out!'));
  spot('pierend', 'End of the pier', 39, 40, 3, 1, function () { var d = day(); return d === 1 ? 'The ferry is already leaving. Nobody else got off.' : morning() ? 'Two Bowls. He came all the way here in that small boat.' : 'The water is like glass. I can see myself in it, and the whole sky.'; });
  spot('paulboat', "Paul's boat", 37, 34, 2, 1, "Paul's boat, tied with a very good knot. It always comes back here.");
  spot('teatable', 'A cup of tea', 14, 25, 2, 1, 'Master Lin puts a pot of tea out here for anybody who is tired.');
  spots = spots.concat(doors);

  /* ---------- people ----------
     It is always seven in the evening, so they are always out. at: [x, y], or a function of the day that returns one or null.
     Those who teach inside (Mr Song, Miss Ho, Master Lin, Dot, Mr Tan) are in their rooms; on the first night and on day 30 they
     are out, too. BASE: who stands in until a sheet is there. */
  var people = [], CAST = SW.cast || {};
  function party() { return light() !== 'gold'; }
  function sheet(id) { var A = window.Actors && Actors.WHO, k = SW.sheet(id); return A && A[k] ? k : 'passer-lee'; }
  function who(id, name, at, dir, say, o) {
    o = o || {}; var pos = function () { return typeof at === 'function' ? at(day()) : at; }, art = o.art;
    var q = Object.assign({ id: id, voice: (CAST[o.as || id] ? o.as || id : 'nar'), name: name, dir: dir, when: function () { return !!pos(); } }, o); delete q.art;
    Object.defineProperty(q, 'say', { enumerable: true, get: function () { return typeof say === 'function' ? say() : say; } });
    Object.defineProperty(q, 'who', { enumerable: true, get: function () { return art || sheet(o.as || id); } });
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } });
    Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    people.push(q); return q;
  }
  function out(night, last) { return function () { var l = light(); return l === 'night' ? night : l === 'morning' ? last : null; }; }
  who('iris', 'Iris', function () { return morning() ? [43, 32] : [49, 33]; }, 'down', function () { return morning() ? ["It's today! It's really today!", 'Do I look nice? I feel like I can fly.'] : ["I'm getting married tomorrow!", 'Is the cake ready? I think the cake is ready.', 'Sit with me. The lake is pretty from here.', "Paul is out on the lake again. He's coming back soon."]; });
  who('paul', 'Paul', function () { return morning() ? [44, 32] : [33, 34]; }, 'left', function () { return morning() ? ["I'm wearing my good shoes. Don't look at them too long!", 'Which way do I stand?'] : ['I row out, and I come back in. Every time!', 'The lake is so still. You can skip a stone all the way to the other side.', "Don't tell Iris, but I still can't dance."]; });
  who('conductor', 'The conductor', function () { return morning() ? [62, 7] : [69, 7]; }, 'down', function () { return morning() ? ['All aboard! I love saying that.', 'Tickets, please! Real tickets!'] : ['Tickets, please! ... Oh. Not today.', 'The next train is late. It is very, very late.', 'I clean my whistle every evening. It has to be ready.']; });
  who('ling', 'Mrs Song', function () { return light() === 'gold' ? [66, 7] : light() === 'night' ? [42, 12] : [44, 34]; }, 'down', function () { return light() === 'gold' ? ["I'm waiting for my train, dear.", 'My bag is ready. I am ready. The train is not.', 'My husband fixes clocks. He is always busy with his clocks.'] : ['He talks to me now, not to his clocks.', "I'm not going anywhere tonight."]; });
  who('fan', 'Auntie Fan', function () { return party() ? null : [16, 25]; }, 'down', ['Sit, sit! You are too thin.', 'My daughter went to the city. This is her chair.', 'I always make one more cup, just in case.']);
  who('kidboy', 'Ming', function () { return light() === 'gold' ? [16, 32] : light() === 'night' ? [38, 14] : [47, 34]; }, 'right', function () { return light() === 'night' ? ["It's dark! It's really dark!", 'I counted fifty stars. I need more fingers.'] : ['Is it home time yet? No? Good!', "I'm eight. I'm always eight.", 'Do you want to play? You can be the train.']; });
  who('kidgirl', 'Mei', function () { return light() === 'gold' ? [18, 31] : light() === 'night' ? [39, 16] : [48, 34]; }, 'left', function () { return light() === 'night' ? ['What are those little lights? Are they lamps?', "I'm not sleepy at all!"] : ['Ring the bell! Please, please!', 'My birthday is tomorrow. It is always tomorrow.', 'I can swing so high! Look at me!']; });
  who('picker1', 'A tea picker', function () { return morning() ? null : [14, 4]; }, 'down', ['Only the small leaves, love. The big ones are bitter.', 'We pick, we drink, we pick some more.'], { as: 'picker' });
  who('picker2', 'A tea picker', function () { return morning() ? null : [16, 10]; }, 'down', ['This row again. I know every leaf by name.', 'The evening is the best time for tea.'], { as: 'picker' });
  who('picker3', 'A tea picker', function () { return morning() ? null : [22, 6]; }, 'down', ['You can see the whole lake from up here.', 'My basket is never full. Strange, isn\'t it?'], { as: 'picker' });
  who('painter', 'The painter', function () { return light() === 'night' ? [41, 26] : [32, 27]; }, 'left', function () { return morning() ? ['Pink! Do you see that? I need more pink!', 'My first morning. My hands are cold, and I am so happy.'] : light() === 'night' ? ['I have no blue left. I used it all in ten minutes!'] : ['Hold still, sun. Oh. It always does.', 'This is my best one. They are all my best one.', 'I only need three colours here: gold, gold and gold.']; }, { art: 'wu', voice: 'wu' });
  who('noodlecook', 'The noodle cook', [48, 25], 'left', ['Hot noodles! Sit down, sit down.', 'One bowl? Or two?', 'With egg? Everything is better with egg.'], { art: 'look-9', voice: 'fai' });
  who('lamplighter', 'The lamplighter', function () { return morning() ? [36, 26] : [40, 25]; }, 'down', function () { return light() === 'night' ? ['Forty years I waited for this. Look at them all!', 'That one, and that one, and that one!'] : morning() ? ['I turned them off this morning. All of them. My arms hurt!'] : ['I light the lamps when it gets dark. It never gets dark.', 'I have the easiest job in town. I don\'t like it.', 'One day I am going to light every lamp on this street.']; }, { art: 'look-12', voice: 'jo' });
  who('neighbour', 'A neighbour', function () { return morning() ? null : [5, 39]; }, 'up', ['Still wet! I hung these up this evening.', 'White is hard to keep clean, but it is so pretty.', 'Are you the girl from the tea house? You are very quick.'], { art: 'look-5', voice: 'grandma' });
  who('teaboy', 'The tea egg seller', [78, 14], 'left', ['Tea eggs! Two coins, very hot.', 'I sell them to the people on the train. What train? Good question.'], { art: 'office-man', voice: 'clerk' });
  // the first night and the first morning: the whole town is in the street
  who('song', 'Mr Song', out([41, 12], [49, 32]), 'down', ['Do you hear it? Tick, tock. I missed that sound.', 'Look up, my dear. Look up!'], {});
  who('lin', 'Master Lin', out([37, 13], [43, 31]), 'right', ['The tea house is closed. The first time ever!', 'Tonight nobody pays for tea.'], {});
  who('missho', 'Miss Ho', out([44, 13], [52, 34]), 'left', ['Tomorrow I am teaching a new page!', 'Children! Stay where I can see you!'], {});
  who('dot', 'Dot', out([36, 15], [50, 34]), 'right', ['Every line is ringing, love! Everybody wants to know what time it is!', "Is he here yet? I know his voice. I don't know his face!"], {});
  who('tan', 'Mr Tan', out([43, 15], [65, 14]), 'left', ['A train is leaving in the morning. A real train!', 'My board is full. Did you see my board?'], {});

  /* ---------- town life (js/alive.js) ---------- */
  var alive = {
    get still() { return light() !== 'morning'; },                    // no bird sings before the first morning
    lamps: [], benches: [], board: null, flowers: [], fountain: null, walkers: {},
    secrets: [
      { id: 'rope', x: 41, y: 38, r: 16, say: 'This rope is older than me.' },
      { id: 'shoes', x: 51, y: 32, r: 18, say: 'White shoes. They are very clean.' },
      { id: 'duck', x: 47, y: 36, r: 26, say: 'The ducks never move. I think they are happy.', sound: 'chirp' },
      { id: 'suitcase', x: 65, y: 6, r: 16, say: 'A name on the bag: Ling.' },
      { id: 'bags', x: 17, y: 32, r: 18, say: 'One school bag is full of stones.' },
      { id: 'teapot', x: 14, y: 24, r: 18, say: 'The tea is always warm.' },
      { id: 'easel', x: 29, y: 26, r: 18, say: 'One, two, three ... they are all the same!' },
      { id: 'cat', r: 18 }],
    strangers: [
      { id: 'a1', art: 'look-7', quiet: true, speed: 14, path: [[34, 26], [45, 27, 4], [56, 26, 3], [66, 26, 2], [48, 26]] },
      { id: 'a2', art: 'passer-lee', quiet: true, speed: 11, path: [[26, 26, 3], [20, 26, 4], [9, 26, 3], [22, 27]] },
      { id: 'a3', art: 'look-3', quiet: true, speed: 13, path: [[41, 18], [41, 15, 4], [47, 14, 3], [53, 14, 2], [41, 17]] },
      { id: 'a4', art: 'look-6', quiet: true, speed: 11, path: [[60, 19, 2], [60, 25, 3], [70, 26, 5], [61, 25]] },
      { id: 'a5', art: 'student', quiet: true, speed: 13, path: [[12, 30], [12, 35, 2], [18, 36, 4], [5, 36, 3]] }],
    cats: [[41, 15, 'sleep']]
  };

  var place = {
    id: 'stillwater', beyond: '#a59a72', title: 'Stillwater', month: 8, until: 8, W: W, H: H, ground: g, paved: '.', areas: areas, B: B, things: T, people: people, exits: [], spots: spots, art: art,
    busStop: { tx: 40, ty: 37 }, crossings: [], alive: alive,
    lost: [[13, 26], [30, 25], [47, 14], [60, 21], [69, 15], [14, 6], [12, 32], [37, 34], [65, 34], [75, 26]],
    // her evenings: she waits there for his call, and Dot, Iris or nobody is near (ui/parts/pickup.js, calldaniel.js)
    wait: {
      'booth-one': { where: 'the booth by the station', tx: 57, ty: 14, with: { tx: 59, ty: 15 } },
      'booth-two': { where: 'booth two', tx: 50, ty: 24, with: { tx: 53, ty: 25 } },
      dock: { where: 'the dock', tx: 40, ty: 39, with: { tx: 42, ty: 39 } },
      tower: { where: 'the clock tower', tx: 40, ty: 12, with: { tx: 42, ty: 12 } }   // day 28: the telephone is up there
    },
    city: { x: 0.5, y: 0.5 }
  };
  // she steps off the ferry on day 1; after that she starts at her own door
  Object.defineProperty(place, 'start', { enumerable: true, get: function () { return day() === 1 ? { tx: 40, ty: 38 } : { tx: 22, ty: 25 }; } });
  Places.add(place);

  /* ---------- the ways out ----------
     Mist, at the hill road, the end of the railway and the lake mouth: she walks in and comes out facing the town. */
  var OUTS = [{ x: 0, y: 3, w: 1, h: 4, back: [3, 5], dir: 'right' }, { x: 78, y: 36, w: 2, h: 4, back: [75, 38], dir: 'left' }, { x: 78, y: 6, w: 2, h: 2, back: [74, 7], dir: 'left' }], white = 0;
  function mistTick() {
    var P = window.ET && ET.P; if (!P || morning() || ET.G.busy || (window.UI && UI.isOpen) || !ET.run) { return; }
    var tx = Math.floor(P.x / 16), ty = Math.floor((P.y - 2) / 16), q = OUTS.filter(function (o) { return tx >= o.x && ty >= o.y && tx < o.x + o.w && ty < o.y + o.h; })[0]; if (!q) { return; }
    ET.run(function () {
      white = 1; return new Promise(function (r) { setTimeout(r, window.TEST ? 10 : 700); }).then(function () {
        P.x = q.back[0] * 16 + 8; P.y = q.back[1] * 16 + 12; P.dir = q.dir; if (P.path) { P.path = null; } white = 0.7; return UI.say('', (window.StillPops && StillPops.mist && StillPops.mist()) || 'The mist brought me back.', 'nar');
      }).then(function () { white = 0; });
    });
  }

  /* ---------- it is always seven: people stay out in the evening, too ----------
     Elsewhere the street is empty once her work is done (phase 'nap'); here nobody ever goes home. */
  var when0 = '';
  function renew() { var k = day() + light(); if (when0 && when0 !== k) { Town.use(place); } when0 = k; }
  function late() { var p = save().phase; return p === 'nap' || p === 'asleep'; }
  if (window.Town && window.Actors && window.View && View.queue) {
    var queue0 = Town.queue, seen0 = Town.npcVisible, here = function () { return Town.place === 'stillwater'; };
    Town.npcVisible = function () { return here() && late() ? true : seen0.apply(this, arguments); };
    Town.queue = function (c, t) {
      queue0.apply(this, arguments); if (!here() || !window.ET || ET.G.scene !== 'out') { return; } mistTick(); renew();
      if (white) { View.queue(99995, function (k) { View.screen(k); k.fillStyle = 'rgba(236,228,208,' + white + ')'; k.fillRect(0, 0, View.W, View.H); }); }
      if (!late()) { return; }
      var e = window.PickUp && PickUp.entry && PickUp.entry(day()), cx = View.cam[0] - 24, cy = View.cam[1] - 8;
      people.forEach(function (q, i) {
        if (!q.when() || (e && e.with === q.id)) { return; } var px = q.x * 16 + 8, py = q.y * 16 + 14, id = q.who, p = { dir: q.dir, seed: 4 + i }; if (px < cx || py < cy || px > cx + View.UW + 48 || py > cy + View.UH + 56) { return; }
        View.queue(py, function (cc) { Actors.draw(cc, id, px, py, window.Shadow ? Object.assign({ noShadow: true }, p) : p); }, window.Shadow ? function (cc) { Shadow.actor(cc, id, px, py, p); } : null);
      });
    };
  }
  // Old Street's little changes (lanterns, a fountain) and its rainy days stay on Old Street
  var TW = window.DATA && DATA.TOWN;
  if (TW && !TW.august) {
    TW.august = 1; ['changes', 'days'].forEach(function (key) {
      var d0 = Object.getOwnPropertyDescriptor(TW, key), val = TW[key]; if (d0 && d0.configurable === false) { return; }
      Object.defineProperty(TW, key, { configurable: true, enumerable: true, get: function () { return window.Town && Town.place === 'stillwater' ? [] : d0 && d0.get ? d0.get.call(TW) : val; }, set: function (v) { if (d0 && d0.set) { d0.set.call(TW, v); } else { val = v; } } });
    });
  }

  /* ---------- the full map screen and the small one (ui/parts/townmap.js, minimap.js) ----------
     They know only the first year's letters and pictures: each letter as its nearest, the houses shrunk, a pale lake. */
  var LIKE = { k: 'a', c: 'r', q: 'k', u: 'd', x: 'd', b: '.' }, QUIET = /^(door-house\d|teatable|pierend|paulboat|washing|swings|platform2|hillsign|door-hut)$/, ICONS = {};
  function icon(id, f) {
    var key = id + '/' + f, q = ICONS[key] ? null : B.filter(function (k) { return k.id === id; })[0], im = q && SW.img(q.pic), c, k; if (!im) { return ICONS[key] || null; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth / f)); c.height = Math.max(1, Math.round(im.naturalHeight / f)); k = c.getContext('2d'); k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(im, 0, 0, c.width, c.height); return (ICONS[key] = c);
  }
  function mapLetters() {
    var M = window.TownMap; if (!M || !M.place || M.august) { return; } var place0 = M.place, bld0 = M.bldPic, pic0 = M.pic, on = function () { return window.Town && Town.place === 'stillwater'; }; M.august = 1;
    M.place = function () {
      var p = place0.apply(this, arguments), t = p.tile; if (p.id !== 'stillwater') { return p; }
      p.mapWater = ['#c9ccb4', '#e6e2cc', '#b8c2aa', '#f4efdc']; p.tile = function (a, z) { var k = t(a, z); return LIKE[k] || k; };
      p.spots = p.spots.map(function (s) { return QUIET.test(s.id) ? Object.assign({}, s, { name: '' }) : s; }); return p;
    };
    if (bld0) { M.bldPic = function (q) { return on() ? 'aug:' + q.id : bld0.apply(this, arguments); }; }
    if (pic0) { M.pic = function (n, f) { return String(n).slice(0, 4) === 'aug:' ? icon(n.slice(4), f) : pic0.apply(this, arguments); }; }
    B.forEach(function (q) { SW.img(q.pic); });
  }
  if (document.readyState === 'complete') { mapLetters(); } else { window.addEventListener('load', mapLetters); }
})();

/* EnglishTown: Ying, capital of Chu, 599 BC (October's place; plans/10-october/map.md and build.md). 80 by 45 tiles, nine areas.
   North: the bronze foundry, the palace on its earth platform, the royal stables and the race track. Middle: Lacquer and Jade
   Lane, the palace pond (home), the minister's yard. South: the potters and the south gate, the Silk Market on the canal, the
   cook and the east gate. All three gates are in the south wall; outside it lie Burial Hill, the river port and the platform.
   Pictures, ground letters, what blocks her and the evening light: ying-kit.js. Insides: ying-rooms.js. People: ying-cast.js.
   What follows the day reads YING.day() when asked, so nothing has to be reloaded. Shape of this file: places.js.
   Plain script. Loaded in October only. */
(function () {
  'use strict';
  var YING = window.YING; if (!window.Places || !YING || !YING.day) { return; }
  var W = 80, H = 45, g = Places.grid(W, H, 'd'), i, day = YING.day;
  function is() { var a = arguments, d = day(), k; for (k = 0; k < a.length; k += 2) { if (d >= a[k] && d <= a[k + 1]) { return true; } } return false; }
  var REEDS_OPEN = function () { return is(1, 1, 30, 30); }, SOUTH_OPEN = function () { return is(27, 27); };

  /* ================= ground (letters: ying-kit.js) ================= */
  // the wall round the city; the walk on top she can climb to is L
  g.rect(0, 0, W, 1, 'T').rect(3, 1, 74, 2, 'F').rect(0, 0, 3, 40, 'T').rect(77, 0, 3, 40, 'T').rect(3, 35, 74, 3, 'T').rect(0, 38, W, 2, 'F').rect(66, 35, 10, 3, 'L').rect(67, 34, 2, 1, 't');
  // grass along the north wall, the race track, the horses' field
  g.rect(3, 3, 24, 2, 'g').rect(52, 3, 25, 1, 'g').rect(53, 3, 24, 3, 'j').rect(52, 6, 25, 1, 'g').rect(70, 13, 7, 3, 'g');
  // the palace: a tamped yard on a platform, its ledge, the king's steps; low walls to both sides
  g.rect(27, 3, 25, 12, 'P').rect(27, 15, 25, 1, 'E').rect(37, 15, 5, 1, 't').rect(26, 3, 1, 13, 'l').rect(52, 7, 1, 9, 'l').rect(52, 3, 1, 4, 'l');
  // the two roads from side to side, and the ways between them
  g.rect(3, 16, 74, 2, 'e').rect(3, 26, 74, 2, 'e').rect(12, 10, 2, 6, 'e').rect(8, 10, 5, 2, 'e').rect(16, 10, 1, 2, 'e').rect(13, 11, 4, 1, 'e').rect(59, 12, 2, 4, 'e');
  g.rect(3, 23, 23, 2, 'e').rect(17, 18, 2, 8, 'e').rect(58, 23, 2, 3, 'e').rect(52, 23, 7, 1, 'e');
  g.rect(16, 28, 2, 12, 'e').rect(3, 33, 24, 2, 'e').rect(62, 28, 2, 12, 'e').rect(53, 33, 24, 1, 'e').rect(40, 33, 14, 1, 'e').rect(29, 28, 3, 5, 'e');
  // green corners inside the wall
  g.rect(3, 18, 1, 4, 'g').rect(19, 18, 1, 4, 'g').rect(3, 28, 1, 5, 'g').rect(10, 28, 5, 4, 'g').rect(19, 28, 8, 4, 'g').rect(65, 28, 5, 4, 'g');
  // the pond garden: grass and earth paths, a wall to the lane and one to the minister's yard
  g.rect(27, 18, 25, 8, 'g').rect(26, 18, 1, 8, 'l').set(26, 23, 'd').rect(51, 18, 1, 5, 'l').set(51, 25, 'g').rect(51, 23, 1, 2, 'd');
  g.rect(27, 23, 7, 1, 'd').rect(46, 23, 5, 1, 'd').rect(30, 18, 2, 1, 'g').rect(31, 24, 1, 2, 'd').rect(49, 24, 2, 2, 'd').rect(44, 18, 1, 2, 'd');
  g.rect(34, 20, 12, 5, 'w').rect(34, 20, 1, 1, 'g').rect(45, 20, 1, 1, 'g').set(34, 24, 'g').set(45, 24, 'g').rect(34, 23, 12, 1, 'k');
  // the canal from the pond, under the road, past the market, out of the river gate; the towpath beside it in the gate
  g.rect(37, 25, 3, 20, 'R').rect(36, 26, 5, 2, 'k').rect(40, 35, 1, 5, 'k');
  // the archery ground
  g.rect(66, 18, 11, 8, 'g').rect(68, 19, 8, 6, 'd');
  // outside: burial hill, reeds, the river and its quay, the sand bank, reeds, the platform and its rails
  g.rect(0, 40, W, 5, 'n').rect(3, 40, 17, 5, 'g').rect(16, 40, 2, 2, 'e').rect(5, 41, 12, 1, 'd').rect(29, 42, 26, 3, 'R').rect(30, 40, 10, 2, 'R');
  g.rect(40, 40, 10, 3, 'k').rect(50, 40, 5, 3, 's').rect(51, 43, 3, 1, 's').rect(60, 40, 6, 2, 'm').rect(62, 40, 2, 2, 'e').rect(64, 41, 2, 1, 'e').rect(66, 40, 11, 2, 'k').rect(66, 42, 14, 2, 'x').rect(62, 44, 18, 1, 'z');

  /* ================= buildings =================
     The door is the tile below dx. The three gates are doors on the city side. */
  var B = [];
  function b(id, name, x, y, w, h, dx, o) { var q = Object.assign({ id: id, kind: 'yg', name: name, x: x, y: y, w: w, h: h, dx: dx, dy: y + h, open: 1, ying: 1 }, o || {}); B.push(q); return q; }
  // a door that stays shut: what she reads or thinks there is a spot
  var shutDoors = [];
  function shut(id, name, x, y, w, h, dx, say) { var q = b(id, name, x, y, w, h, dx, { open: 0 }), s = { id: 'door-' + id, name: name, x: dx, y: q.dy, w: 1, h: 1, act: 1 }; Object.defineProperty(s, 'say', { enumerable: true, get: typeof say === 'function' ? say : function () { return say; } }); shutDoors.push(s); q.dy = -9; return q; }
  b('hall', 'The Great Hall', 32, 4, 14, 7, 39, { who: 'King Zhuang', npc: 'chu-king' });
  shut('maproom', 'The map room', 47, 3, 5, 4, 49, 'Every road in Chu is on one piece of silk. No road goes to Shanghai.');
  b('foundry', 'The foundry', 4, 5, 8, 5, 8, { who: 'Master Tong', npc: 'chu-tong' });
  shut('mirrors', 'The mirror maker', 14, 6, 4, 4, 16, 'A bronze mirror. My face is gold in it. I look a bit tired.');
  b('stables', 'The royal stables', 54, 8, 10, 4, 59, { who: 'Old Shen' });
  shut('loft', 'The loft', 65, 7, 4, 5, 67, function () { return is(1, 1) ? 'A ladder, and a lot of straw.' : is(2, 12) ? 'Daniel sleeps up there, on the straw. The horses keep him warm.' : 'His bed is empty. The straw is cold.'; });
  shut('sheds', 'The chariot sheds', 70, 8, 7, 4, 73, 'A man is making a wheel. It has thirty pieces, and no nails.');
  b('lacquer', 'The lacquer workshop', 4, 19, 6, 4, 7, { who: 'Mrs Qi', npc: 'chu-qi' });
  shut('carpenter', 'The carpenter', 12, 19, 4, 4, 14, 'Cups, boxes and bowls, all plain wood. Mrs Qi paints them next door.');
  // Old Bian's door opens to her from the day she finds the gap in the wall, and is shut after he dies
  var JADE = function () { return is(14, 26); }, jade = b('jade', "Old Bian's workshop", 20, 19, 5, 4, 22, { who: 'Old Bian', npc: 'chu-bian' });
  Object.defineProperty(jade, 'dy', { enumerable: true, configurable: true, get: function () { return JADE() ? 23 : -9; }, set: function () {} });
  b('home', 'Home', 28, 19, 6, 4, 31);
  b('pavilion', "Lady Fan's pavilion", 46, 19, 5, 4, 48, { who: 'Lady Fan', npc: 'chu-fan' });
  b('minister', "The minister's office", 55, 18, 7, 5, 58, { who: 'Sunshu Ao', npc: 'chu-sunshu' });
  shut('potters', 'The potters', 4, 29, 5, 4, 6, 'Grey bowls in long rows, still warm. I want to buy two.');
  b('silk', "Lady Jin's silk", 28, 28, 5, 3, 30, { who: 'Lady Jin' });
  shut('hemp', 'The hemp shop', 43, 28, 4, 3, 45, function () { return is(26, 28) ? 'White hemp today. Everybody in Jade Lane needs some.' : 'Hemp for shirts, hemp for bags. It is strong, but it is not soft.'; });
  shut('shells', 'The shell changer', 48, 28, 3, 3, 49, 'She counts shells faster than I can count anything. Ten shells buy one melon.');
  b('kitchen', "The cook's kitchen", 54, 29, 6, 4, 57, { who: 'The cook', npc: 'chu-cook' });
  shut('guardhouse', 'The guard house', 71, 29, 4, 4, 73, 'A guard says: "One lost hen, one lost shoe, one lost boy." Then he says it again.');
  var south = b('southgate', 'The south gate', 14, 35, 6, 5, 16, { open: 0, gap: 1, dy: -9 }); Object.defineProperty(south, 'pic', { get: function () { return SOUTH_OPEN() ? 'southgate-open' : 'southgate'; } });
  b('eastgate', 'The east gate', 60, 35, 6, 5, 62, { who: 'Captain Wu', gap: 1, dy: 31 });
  b('rivergate', 'The river gate', 36, 35, 6, 5, 40, { open: 0, gap: 1, dy: -9 });
  b('port', 'The river port', 44, 38, 5, 3, 46, { who: 'The boatman' });

  /* ================= things ================= */
  var T = [];
  function add(p, x, y, o) { var q = Object.assign({ p: 'yg-' + p, x: x, y: y }, o || {}); T.push(q); return q; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], o); }); }
  // a thing that is there on some days only: `hidden` is asked every time
  function when(f, p, x, y, o) { var q = add(p, x, y, o); Object.defineProperty(q, 'hidden', { enumerable: true, configurable: true, get: function () { return !f(); }, set: function () {} }); return q; }
  var feast = function () { return is(18, 18); }, eve = YING.evening;
  // the palace: bells on the left, banners, the king's flames, the feast yard on the right
  add('bellframe', 28, 11.6); add('drum', 28.4, 14); many('banner', [[34, 11], [46, 11], [36, 14], [42, 14]]); many('flame-lit', [[35, 12], [43, 12]]); many('brazier', [[45, 13]]);
  many('pine', [[28, 5], [30, 8]]); add('bamboo', 46.4, 7); add('jars', 50.4, 7); add('horse-grey', 34, 16, { flip: 1 }).hidden = true;
  when(is.bind(null, 1, 4), 'bird', 37.4, 6, { lift: 214, noBlock: true });
  many('tassels', []); [[46.4, 9], [49, 10], [47.5, 12], [50, 13], [45, 14]].forEach(function (q) { when(is.bind(null, 19, 20), 'tassels', q[0], q[1], { noBlock: true }); });
  [[46.5, 9], [49, 9], [46.5, 11], [49, 11], [47.7, 13]].forEach(function (q) { when(feast, 'table', q[0], q[1]); }); [[48, 9], [50.5, 11], [50.5, 13]].forEach(function (q) { when(feast, 'flame-lit', q[0], q[1]); }); when(function () { return !feast(); }, 'flame', 50.5, 13); when(function () { return !feast(); }, 'flame', 48, 9);
  // the foundry quarter
  many('furnace', [[4, 11], [6.2, 12]]); add('charcoal', 4, 14); add('logs', 6.4, 14.2); add('basket', 8.4, 14); add('cart', 9, 14); add('kiln', 20, 5); many('moulds', [[19, 9], [22, 9], [20, 12]]); add('workmat', 23, 12); add('sacks', 22, 7); add('hurdle', 24, 7); add('jars', 17.6, 11); add('washing', 17, 14);
  many('fern', [[3, 4], [12, 5], [19, 3], [22, 4]]); add('stake', 13, 5); add('basket', 14, 10.2); add('pine', 13, 6);
  // the stables: the track and its fence, the horse lines, the yard
  many('fence', [[53, 6], [55, 6], [57, 6], [59, 6], [61, 6], [68, 6], [70, 6], [72, 6], [74, 6]]); add('chariot-horses', 71, 3); add('chariot', 74, 12); many('stake', [[63.4, 6], [67, 6]]);
  add('trough', 55, 13); many('hay', [[53, 12], [64, 13]]); add('sacks', 61.6, 12); add('logs', 69, 12);
  add('horse-brown', 72, 14); add('horse-white', 75, 14, { flip: 1 }); add('horse-grey', 57.6, 14); many('fence', [[70, 15], [72, 15], [74, 15]]); when(is.bind(null, 1, 7), 'horse-fat', 62, 14); when(is.bind(null, 8, 30), 'silkcoat', 63.2, 12);
  // Lacquer and Jade Lane
  add('racks', 3.6, 24.4); add('table', 7, 25); add('cushion', 8.4, 25); add('well', 11, 25); add('washing', 13.6, 25); add('jars', 10, 21); add('logs', 15.2, 24.6); many('basket', [[9, 23.6]]);
  when(is.bind(null, 1, 28), 'rings', 20, 25); when(is.bind(null, 1, 26), 'workmat', 23.4, 25); when(is.bind(null, 27, 30), 'hempbranch', 22, 22, { dy: 16, lift: 34, noBlock: true }); add('pine', 25, 19); add('fern', 19, 21); add('fern', 3, 20);
  // the pond garden: orange trees on the bank, ducks, willows
  many('orange', [[36, 19], [39.4, 19], [42.6, 18.9], [28, 25], [47, 25]]); many('ducks', [[36, 21], [41, 22]]); many('willow', [[33, 25], [45, 25]]); add('heron', 34, 22); many('reeds', [[35, 24], [44, 24], [43.4, 20.3], [34.6, 21]]); add('flame', 29, 24); add('jars', 32.4, 23.2, { noBlock: true }).hidden = true; many('fern', [[27, 19], [50, 25], [41, 25]]); add('pine', 27, 18.4);
  when(is.bind(null, 1, 13), 'hurdle', 26, 23);
  // the minister's yard, the canal model, the archery ground
  add('balance', 53, 21); add('weights', 53, 22.4); add('bamboo', 62, 19); add('canalmodel', 61.6, 21); add('bolts', 55, 24.4); add('pine', 53, 18.6); add('banner', 60.4, 23);
  many('target', [[69, 19], [71.6, 19], [74, 19]]); many('fence', [[67, 25], [69, 25], [73, 25], [75, 25]]); many('stake', [[68, 23], [75.6, 23]]); add('basket', 76, 24); add('pine', 66, 19); add('banner', 67, 21);
  // the potters and the south gate
  add('kiln', 10, 32); many('jars', [[3.6, 34], [8.6, 34]]); add('logs', 12, 32); many('pine', [[12, 30], [21, 31], [24, 30]]); add('gateposts', 15.5, 33); when(function () { return !SOUTH_OPEN(); }, 'gatedoors', 16, 33); many('flame', [[14, 34], [19, 34]]); add('cart', 21, 34); add('hay', 25, 32); many('fern', [[19, 29], [23, 32], [10, 29]]);
  // the Silk Market
  many('awning', [[42, 34], [51, 31]]); add('bolts', 28, 32); add('basket', 32.4, 32); many('vat-red', [[33.6, 29]]); add('vat-black', 35.2, 29); add('vat-yellow', 34.2, 30.4, { noBlock: true }).hidden = true; add('vat-yellow', 35.4, 32); add('washing', 33.4, 34); add('well', 30, 34); add('meloncart', 45, 34); add('fish', 49, 34); add('sacks', 42, 32); add('basket', 47, 32.2); add('table', 51.4, 33); add('jars', 41, 29); many('willow', [[27, 31], [52, 30]]); many('mooring', [[40, 28.6], [40, 30.6]]); add('fern', 27, 34);
  add('boat', 37, 31, { noBlock: true });
  // the cook, the guards and the east gate
  add('racks', 54, 34.5, { noBlock: true }).hidden = true; add('jars', 53, 32); add('logs', 66, 32); add('sacks', 52, 28.2); add('gateposts', 61.5, 33); when(function () { return !REEDS_OPEN(); }, 'gatedoors', 62, 33); many('flame-lit', [[60.4, 34], [65, 34]]); add('hay', 69.6, 34); add('target', 75.6, 31); add('chariot', 67, 30); many('fern', [[66, 29], [69, 31]]); add('banner', 70, 32); add('brazier', 74.6, 34);
  add('table', 59.4, 34, { noBlock: true }).hidden = true;
  // on the wall: a fire for the guards, and the end of the walk
  add('brazier', 74.4, 35); add('hurdle', 75.2, 36.6); add('sacks', 73.4, 37, { noBlock: true }).hidden = true;
  // outside: burial hill
  many('grave', [[4, 42], [7, 43], [10, 42.4], [13, 43]]); many('pine', [[4, 40], [9, 40], [14, 44], [19, 42]]); many('fern', [[6, 44], [11, 44], [3, 44]]);
  // the river port
  add('boat', 40.6, 43.3); add('boat', 46, 43.7); add('bolts', 41, 40); add('sacks', 43, 40, { noBlock: true }).hidden = true; many('rope', [[43, 41.7], [49, 40]]); many('mooring', [[41, 42.2], [45, 42.2], [48.6, 42.2]]); add('jars', 48.6, 41.9); add('heron', 53, 41.6); many('reeds', [[55, 41], [54.4, 43], [30, 41], [33, 42], [50, 43.6]]); many('ducks', [[32, 43]]);
  // the reed path and the platform: a lamp, a bench, the side of one carriage
  many('reeds', [[60, 40], [61, 41.4], [64.6, 39.8], [59, 42], [61, 43], [63, 43.2], [65, 42.4], [77, 41], [78, 42]]); add('heron', 58, 41); add('bench', 69.4, 40); add('platlamp', 72.4, 40); add('carriage', 67.4, 41.9, { noBlock: true }); add('basket', 75, 40);
  // geese go over when it turns cold
  when(is.bind(null, 24, 30), 'geese', 20, 1.6, { noBlock: true }); when(is.bind(null, 24, 30), 'geese', 45, 43, { lift: 6, noBlock: true });
  T = T.filter(function (q) { return Object.getOwnPropertyDescriptor(q, 'hidden') === undefined || Object.getOwnPropertyDescriptor(q, 'hidden').get; });

  /* ================= the nine areas, the spots ================= */
  var areas = [
    { id: 'foundryquarter', name: 'The Bronze Foundry', x: 0, y: 0, w: 27, h: 16 }, { id: 'palace', name: 'The Palace', x: 27, y: 0, w: 25, h: 16 }, { id: 'stablesyard', name: 'The Royal Stables', x: 52, y: 0, w: 28, h: 16 },
    { id: 'jadelane', name: 'Jade Lane', x: 0, y: 16, w: 27, h: 11 }, { id: 'pond', name: 'The Palace Pond', x: 27, y: 16, w: 25, h: 11 }, { id: 'ministersyard', name: "The Minister's Yard", x: 52, y: 16, w: 28, h: 11 },
    { id: 'southside', name: 'The South Gate', x: 0, y: 27, w: 27, h: 18 }, { id: 'silkmarket', name: 'The Silk Market', x: 27, y: 27, w: 26, h: 18 }, { id: 'eastside', name: 'The East Gate', x: 53, y: 27, w: 27, h: 18 }];
  function spot(id, name, x, y, w, h, say) { var s = { id: id, name: name, x: x, y: y, w: w, h: h, act: 1 }; Object.defineProperty(s, 'say', { enumerable: true, configurable: true, get: typeof say === 'function' ? say : function () { return say; }, set: function (v) { Object.defineProperty(s, 'say', { value: v, enumerable: true, configurable: true, writable: true }); } }); return s; }
  var spots = [
    spot('racetrack', 'The race track', 64, 5, 3, 2, 'Two horses, two wheels, and no seat. No, thank you.'),
    spot('archery', 'The archery ground', 71, 23, 3, 2, 'The arrows all stand in one small circle. These men are good.'),
    spot('bianmat', "Old Bian's mat", 23, 24, 2, 1, function () { return is(1, 13) ? 'An old man is grinding a green stone. He never looks up.' : is(14, 26) ? 'Wet sand, a bow and a green ring. He has all the time in the world.' : 'The mat is gone. There is still a little sand here.'; }),
    spot('bellcourt', 'The bell court', 28, 13, 4, 1, 'Nine gold bells. The big one is low, and the small one is high.'),
    spot('feastyard', 'The feast yard', 46, 10, 1, 4, function () { return is(1, 17) ? 'A big, empty yard. They only use it for feasts.' : is(18, 18) ? 'Tables, lamps, and meat for two hundred people!' : is(19, 20) ? 'Red strings all over the ground. So many of them!' : 'It is so quiet here now.'; }),
    spot('moulds', 'The mould yard', 20, 10, 4, 1, 'The bell is a hole inside the clay. Then they fill the hole with bronze.'),
    spot('greyhorse', 'The grey horse', 57, 15, 3, 1, function () { return ['He looks at my bag. There is an apple in it.', 'He is asleep on his feet.', 'Hello, you. He puts his nose in my hair.', 'He knows my steps now.', 'He looks past me, for Daniel.'][day() % 5]; }),
    spot('fathorse', "The king's fat horse", 62, 15, 2, 1, function () { return is(1, 7) ? 'A silk coat, and a dish of dates. This horse eats better than I do.' : 'His silk coat is still here. The horse is not.'; }),
    spot('ducks', 'The ducks', 39, 23, 4, 1, 'Four ducks. They swim round and round, and nobody bows to them.'),
    spot('orangetree', 'The orange trees', 38, 18, 2, 1, "They smell like Dad's hill."),
    spot('gardengap', 'The garden wall', 27, 23, 1, 1, function () { return is(1, 13) ? 'Somebody put an old fence here.' : 'The gap in the wall. It is the short way to Jade Lane.'; }),
    spot('lanewell', 'The lane well', 11, 24, 2, 1, function () { return is(1, 26) ? 'Three women are talking about Old Bian. "The slowest man in Chu!" they say.' : 'Nobody is talking at the well today.'; }),
    spot('marketwell', 'The market well', 30, 33, 2, 1, 'Cold, clean water. The whole market drinks here.'),
    spot('meloncart', 'The melon cart', 45, 33, 3, 1, function () { return day() < 24 ? 'Big green melons. One costs ten shells.' : 'The last melons of the year.'; }),
    spot('dyevats', 'The dye vats', 34, 30, 2, 1, 'Red, black and yellow. The man has red arms up to here.'),
    spot('canalmodel', 'The little canal', 62, 23, 3, 1, 'A small canal made of clay, with real water in it! He built it to think.'),
    spot('lookout', 'The lookout', 70, 36, 4, 1, function () { return is(1, 12) ? 'Reeds, water, and more reeds. The world is very big from up here.' : is(13, 28) ? 'One small light in the reeds. And the bench, next to it.' : 'I can see the train from here.'; }),
    spot('reedpath', 'The reed path', 62, 40, 2, 2, 'The reeds are taller than me. Everything is wet.'),
    spot('platform', 'The platform', 69, 41, 4, 1, function () { return is(1, 1) ? 'A lamp, a bench, and nothing else. Where are we?' : 'The people here call it the old jetty. We call it the platform.'; }),
    spot('sandbank', 'The sand bank', 51, 41, 3, 1, 'Clean, white river sand. Old Bian says it is the best.'),
    spot('burialhill', 'Burial Hill', 8, 41, 4, 1, 'It is quiet here. I can hear the wind in the grass.'),
    // the ways out that are shut, and why
    spot('southdoor', 'The south gate', 16, 31, 2, 1, function () { return SOUTH_OPEN() ? 'The gate is open today.' : 'The guard says: "Only for the dead, and the people who loved them."'; }),
    spot('riverway', 'The river', 42, 41, 2, 1, 'The great river is a month away. The king has not said I may go.'),
    spot('feastdoor', "The king's steps", 37, 16, 5, 1, 'Red banners, two flames, and a lot of steps.'),
    spot('door-jade', "Old Bian's workshop", 22, 23, 1, 1, function () { return is(1, 13) ? 'Green rings, on long strings. An old man sits behind them. He is busy.' : 'White hemp on the door. Nobody opens it now.'; })
  ].concat(shutDoors);
  // while his door is open it is a door, not something to look at
  Object.defineProperty(spots.filter(function (s) { return s.id === 'door-jade'; })[0], 'x', { enumerable: true, get: function () { return JADE() ? -9 : 22; } });

  /* ================= people outdoors =================
     at: [x, y], or a function that returns one, or null when they are not out today. say: lines, or a function of the day. */
  var people = [], CAST = (window.YING_CAST || {}).people || {};
  function who(id, key, at, dir, say, o) {
    var pos = function () { return typeof at === 'function' ? at(day()) : at; }, c = CAST[key] || {};
    var q = { id: 'ying-' + id, who: YING.sheet ? YING.sheet(key) : 'clerk', voice: c.voice || 'nar', name: c.name || 'Hello', dir: dir, when: function () { return !!pos(); } };
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } });
    Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    Object.defineProperty(q, 'say', { enumerable: true, get: typeof say === 'function' ? function () { return say(day()); } : function () { return say; } });
    people.push(Object.assign(q, o || {})); return q;
  }
  var from = function (a, z, x, y) { return function (d) { return d >= a && d <= z ? [x, y] : null; }; };
  // how the city talks to her: the first days they stare, then they bow, then they stop
  function city(stare, bow, after) { return function (d) { return d < 3 ? stare : d < 21 ? bow : after; }; }
  // the palace
  who('guard1', 'guard', [36, 16], 'down', city(['Stop! Who are you?', 'Your clothes are very strange.'], ['Good morning, my lady. Please go up.', 'He has to wait down here. It is the rule.'], ['Go up, please.', 'It is quiet in there now.']));
  who('guard2', 'guard', [42, 16], 'down', city(['Is it true? Did you fall from the sky?', 'Go up slowly. The king is watching.'], ['Please go up. The king is waiting.', 'I stand here all day. I count the birds.'], ['Not so many people come now.', 'My feet hurt today.']));
  who('courta', 'courta', [47, 9], 'down', city(['Look at her shoes!', "Don't stand so close to her."], ['My lady! What a lovely robe.', 'Will it rain tomorrow? You must know!'], ["Oh. It's you.", "I'm busy today."]));
  who('courtb', 'courtb', [48, 11], 'left', city(['Why is her hair down?', 'What is that little black box?'], ['Come and stand with us.', 'Everybody is talking about you.'], ['Did you hear? No, never mind.', 'The feast was cold this year.']));
  who('courtc', 'courtc', from(4, 20, 38, 12), 'left', ['The king laughed yesterday. He never laughs!', 'Is that your servant down there? He looks so tired.', 'Tell us about tomorrow again.']);
  who('meng', 'meng', function (d) { return d > 7 && d < 29 ? [64, 15] : [44, 14]; }, 'down', function (d) { return d < 8 ? ['I am the only man here who can laugh at the king.', 'My robe is too big. It hides a small dinner.', "Don't tell him, but I like you."] : d < 21 ? ['The fat horse is dead. The silk coat is still nice.', 'I come here when the hall is too loud.', 'Horses never ask for a joke.'] : ['He asked about you this morning. Not the king. The boy.', 'Go and find your friend, my lady.', 'I tell jokes all day. This is not one.']; });
  // the foundry
  who('smelter', 'folk3', [9, 11], 'down', ['Stand back! This is very hot.', 'Bronze is soft for a minute, and then hard for a thousand years.', 'Master Tong is inside. He is listening to a bell.']);
  who('boy', 'boy', [13, 13], 'left', function (d) { return d < 9 ? ['I carry the charcoal. It is heavy!', 'I can hit the small bell. The big one is too high.', 'Are you really from tomorrow?'] : ['I got lost, and they found me!', 'I have curly hair. That is how they knew.', 'I made this bell. It is as small as my thumb.']; });
  who('mirror', 'folk2', [18, 10], 'left', ['Look in here. That is you, in gold.', 'I rub one mirror for ten days.', 'A good mirror never lies. A bad one is kinder.']);
  // the stables
  who('shen', 'shen', [60, 13], 'down', function (d) { return d < 13 ? ['Your man is good with horses. They listen to him.', 'The grey one is smart. The brown one is lazy.', 'He gets up before the sun, that boy.'] : d < 29 ? ['He comes in the morning, and he works. He never talks.', 'The grey horse waits for him at the door.', 'I am old. I know a sad man when I see one.'] : ['Red silk, for the grey horse! The king said so.', 'Go on, then. Go and find him.']; }, { shop: 'stables' });
  who('groom', 'servant', [68, 14], 'left', ['This wheel is wider than that one. That is bad.', 'We race every afternoon. Come and shout for me!', "I don't ride them. I drive them. Nobody sits on a horse!"]);
  // Jade Lane
  who('painter', 'folk8', [8, 23], 'down', ['Red first, then black. Then red again.', "It has to dry for a week. No, you can't touch it.", 'Thirty coats of paint on one small cup! Mrs Qi counts them.']);
  who('neighbour1', 'folk5', [10, 24], 'right', function (d) { return d < 27 ? ['Old Bian? He is the slowest man in Chu!', 'He made one ring this year. One!', "But he's a good man. He never says no."] : ['He was the best man in this lane.', 'I took him soup every night. The bowl is still warm.', 'We all wear white today.'].slice(0, d === 27 ? 3 : 2); });
  who('neighbour2', 'folk6', [14, 24], 'left', city(['Hello.', 'Your hair is pretty.'], ['Good morning, my lady.', 'I saw you from my window. I was too shy.'], ['You still say hello. That is nice.', 'I made this bag. Do you like it?']));
  who('ringseller', 'folk4', function (d) { return d < 29 ? [21, 24] : null; }, 'down', function (d) { return d < 27 ? ['One ring, one hen. A good hen!', 'He makes one a week for the table.', 'The ones with a cut are for goodbyes.'] : ['These are the last ones.', 'I will keep one for me.']; });
  who('mourner1', 'hemp1', from(27, 27, 16, 31), 'down', ['We walk behind him today, all of us.', 'He made my wedding ring.']);
  who('mourner2', 'hemp2', from(27, 27, 19, 32), 'left', ['Come with us, my lady. He liked you.', 'Forty years in one lane. Everybody knew him.']);
  // the pond
  who('servant', 'servant', [29, 23], 'down', city(['This is your house now. The king gave it to you.', 'There is a bed, and three robes.'], ['Your house is clean, my lady.', 'Somebody left your shoes by the door.'], ['Shall I light the lamp, my lady?', 'You were out late. I kept the door open.']));
  who('gardener', 'folk5', [45, 18], 'left', ['One orange a day, my lady. Take a big one.', 'The trees are from the south. They hate the cold.', 'In the spring they are white with flowers.']);
  // the minister's yard
  who('clerk', 'folk1', [54, 23], 'down', ['Heavy on this side, light on that side.', 'One of these weights is wrong. He will find it.', 'We write on bamboo. A long letter needs a cart!']);
  who('officer', 'guard', [70, 24], 'up', ['Stand behind the line, please.', 'I hit it nine times. Ask me about the tenth.', 'Breathe out, and then let go.']);
  // the market
  who('jin', 'jin', [31, 31], 'down', city(['What is that shirt? Can I touch it?', 'It is so soft! Is it a plant?'], ['For you, my lady, the softest one!', 'Red is your colour. Red and gold.', 'Turn round. Oh, very good.'], ['I still wave. I always wave!', 'Hemp today? You look nice in it.', 'Come in. Sit with me for a minute.']), { shop: 'silk' });
  who('dyer', 'folk2', [36, 31], 'left', ['Look at my arms! It never comes off.', 'Yellow is easy. Black is difficult.', "Don't lean on that, my lady. It's wet."]);
  who('melonman', 'folk7', [48, 34], 'left', function (d) { return d < 24 ? ['Melons! Sweet ones! Ten shells!', 'Knock on it. Hear that? That one is ready.', 'I walked all night with this cart.'] : ['The last ones! It is too cold for melons.', 'Take it for five shells. I want to go home.']; });
  who('weaver', 'folk8', [44, 31], 'down', function (d) { return d < 26 || d > 28 ? ['Hemp is for work. Silk is for looking at.', 'It is hard now. Wash it ten times!', 'This piece is wide enough for two.'] : ['White hemp. Take what you need.', 'You can pay me another day.']; });
  who('changer', 'folk4', [50, 31], 'left', ['Shells for silk, shells for bronze.', 'Small ones, please. Big ones are only pretty.', 'One, two, three. No, no. Now I have to start again!']);
  who('fishwoman', 'folk6', [50, 33], 'right', ['Dried fish, from the big river.', 'It smells strong, but it tastes good.']);
  // day one: a crowd round her at the well
  [['folk1', 27, 32, 'right'], ['folk4', 28, 33, 'right'], ['folk2', 31, 32, 'down'], ['folk8', 33, 34, 'left']].forEach(function (q, k) { who('stare' + k, q[0], from(1, 1, q[1], q[2]), q[3], [['What is she wearing?'], ['She fell from the sky! I saw it!'], ['Two windows on her eyes! Why?'], ['Can I touch her bag?']][k]); });
  // the cook, the gates, the wall
  who('eater', 'folk1', [58, 33], 'down', function (d) { return d < 13 ? ['Rice and fish soup. Go in, there is room.', 'Grooms, guards, ladies. Everybody eats from one pot.', 'Your friend eats here every night. He never leaves any rice.'] : d < 29 ? ['The cook keeps a bowl for him. It gets cold.', 'You look cold. Go in and eat something.'] : ['Go in! The cook made two bowls today.', 'It was quiet here without you two.']; });
  who('wu', 'wu', [61, 31], 'down', function (d) { return d === 1 ? ['Two lost people, on my first day of the month!', 'Go up to the hall. The king wants to see you.', 'I guard this gate. You can trust me.'] : d < 13 ? ['The path is under water today. Stay inside, my lady.', 'I never forget a face.', "Lost something? Tell me what it's like."] : d < 29 ? ["He asked me not to let you follow him. I'm sorry.", 'A guard keeps his word.', 'You can go up on the wall and look. I never said no to that.'] : d === 29 ? ['The king says the gate opens for you in the morning.', 'I am glad. I was tired of saying no.'] : ['The gate is open, my lady. Go!', 'He is out there. I saw the lamp.']; }, { shop: 'eastgate' });
  who('gateguard', 'guard', [65, 32], 'left', ['Nobody goes in with a bow. Leave it here.', 'Rain tonight. I can smell it.', 'The stairs are over there. Mind your head.']);
  who('southguard', 'guard', function (d) { return d === 27 ? [18, 32] : [15, 31]; }, 'down', function (d) { return d === 27 ? ['Go through, my lady. Take your time.'] : ['Only for the dead, and the people who loved them.', "It's a quiet gate. I like it."]; });
  who('potter', 'folk2', [8, 33], 'right', ['Two bowls? They come in ones, twos and tens.', 'The fire was too hot. Look, this one is not round!', 'Red earth goes in, and a grey pot comes out.']);
  who('boatman', 'boatman', [45, 41], 'down', function (d) { return d < 19 ? ['Down the river is a month away, my lady.', 'The king has not said you may go. Sorry!', 'Silk to the front, bronze in the middle.'] : ['That lamp out there? I see it every night.', 'There is a man on the old jetty. He looks east.', 'Help me with these bolts? They are light.']; }, { shop: 'port' });
  who('conductor', 'conductor', from(30, 30, 75, 41), 'left', ['Good morning, miss. We leave when you are both here.', 'Take your time. The train can wait a little.']);

  /* the evening's crowd: [who, x, y, dir] */
  var crowd = [['guard', 36, 16, 'down'], ['guard', 42, 16, 'down'], ['folk3', 53, 14, 'right'], ['folk1', 56, 34, 'right'], ['folk2', 55, 33, 'right'], ['guard', 59, 33, 'left'], ['guard', 65, 32, 'left'], ['folk4', 10, 24, 'right'], ['folk6', 13, 24, 'left'], ['folk7', 48, 34, 'left'], ['jin', 31, 31, 'down'], ['folk5', 32, 33, 'left'], ['servant', 29, 23, 'down'], ['boatman', 47, 41, 'left'], ['guard', 73, 35, 'down'], ['shen', 62, 13, 'left'], ['courtb', 47, 10, 'right'], ['courtd', 48, 12, 'left'], ['guard', 15, 31, 'down']];

  /* ================= town life ================= */
  function goer(n, id, path, speed) { var a = YING.sheet ? YING.sheet(id) : 'clerk'; return { id: 'ying-s' + n, art: a, quiet: true, path: path, speed: speed || 22, umbrella: '#caaf64' }; }
  var alive = {
    lamps: [], benches: [], board: null, flowers: [], fountain: null, walkers: {},
    secrets: [
      { id: 'bell', x: 28, y: 13, r: 20, say: 'Bong! Oh. That was louder than I wanted.', sound: 'bell' }, { id: 'heron', x: 34, y: 23, r: 18, say: 'He stands on one leg. He is not tired at all.' },
      { id: 'oranges', x: 40, y: 19, r: 20, say: 'One orange a day. This one is mine.', anim: 'leaves', sound: 'leaves' }, { id: 'racks', x: 5, y: 24, r: 18, say: "Don't touch! It's still wet." },
      { id: 'vat', x: 35, y: 30, r: 18, say: 'Now I have one red finger.', sound: 'splash' }, { id: 'well', x: 31, y: 33, r: 18, say: 'The water is so cold!', sound: 'splash' },
      { id: 'wheel', x: 74, y: 13, r: 18, say: 'This wheel is taller than a table.' }, { id: 'grey', x: 58, y: 14, r: 18, say: 'His nose is as soft as silk.' },
      { id: 'model', x: 63, y: 22, r: 20, say: 'Open this one, and the water goes there. Smart!', sound: 'splash' }, { id: 'cat', r: 18 }],
    strangers: [
      goer(1, 'folk1', [[5, 16], [24, 17, 2], [35, 17, 1], [50, 16, 2], [24, 17]], 24), goer(2, 'folk8', [[74, 17], [54, 17, 2], [44, 17, 3], [54, 17]], 20), goer(3, 'folk4', [[31, 24], [31, 26, 1], [50, 26, 2], [31, 26]], 24), goer(4, 'folk2', [[6, 26], [24, 27, 2], [34, 26, 2], [24, 27]], 26),
      goer(5, 'folk3', [[13, 12, 2], [13, 16], [17, 17], [18, 25], [16, 27, 1], [16, 30, 2], [16, 27], [18, 25], [17, 17], [13, 16]], 26), goer(6, 'guard', [[66, 33.2, 2], [74, 33.2, 3], [70, 33, 1]], 14), goer(7, 'folk4', [[41, 31], [41, 33, 1], [44, 33, 3], [41, 33]], 18), goer(8, 'folk7', [[53, 26], [63, 27, 1], [63, 31, 2], [63, 27]], 24),
      goer(9, 'courtd', [[34, 13, 3], [39, 13, 2], [44, 12, 3]], 16), goer(10, 'folk6', [[43, 23], [36, 23, 4], [43, 23, 1], [48, 24, 2]], 18), goer(11, 'servant', [[72, 26], [58, 26, 2], [58, 24, 3], [58, 26]], 22), goer(12, 'folk5', [[12, 24], [17, 24, 3], [16, 23], [12, 24, 2]], 14)],
    cats: [[9, 13, 'sleep'], [22, 24], [55, 33, 'sleep'], [47, 32], [58, 15, 'sleep'], [44, 40], [30, 24, 'sleep'], [66, 27], [18, 33], [5, 33, 'sleep']]
  };

  /* ================= his evenings (ui/parts/pickup.js): where he waits; with: who stands beside him ================= */
  function w2(tx, ty, bx, by, where, o) { return Object.assign({ tx: tx, ty: ty, with: { tx: bx, ty: by }, where: where }, o || {}); }
  var LOOK = ['the wall by the east gate'];
  var wait = {
    stableyard: w2(59, 14, 61, 14, 'the stable yard'), loft: w2(66, 13, 67, 13, 'the loft'), trough: w2(57, 13, 58, 13, "the horses' trough"), foundrygate: w2(14, 14, 15, 14, 'the foundry'), hallsteps: w2(44, 16, 45, 16, "the king's steps"), feast: w2(34, 16, 33, 16, "the king's steps"),
    kitchen: w2(57, 34, 58, 34, "the cook's kitchen"), pondgate: w2(31, 25, 32, 25, 'the pond'), eastgate: w2(63, 30, 64, 30, 'the east gate'), port: w2(43, 40, 42, 40, 'the river port'), ministeryard: w2(59, 24, 60, 24, "the minister's yard"), southgate: w2(17, 30, 18, 30, 'the south gate'),
    // she stands on the wall; he is on the bench below, by the lamp (drawn there by this file)
    lookout: w2(71, 36, 73, 36, LOOK[0], { bench: 1 }), bench: w2(71, 41, 74, 41, 'the platform')
  };
  ['stableyard', 'loft', 'trough', 'foundrygate', 'hallsteps', 'kitchen', 'pondgate', 'stableyard', 'eastgate', 'port', 'loft', 'hallsteps', 'lookout', 'eastgate', 'lookout', 'kitchen', 'stableyard', 'feast', 'port', 'stableyard', 'lookout', 'kitchen', 'stableyard', 'lookout', 'ministeryard', 'eastgate', 'southgate', 'lookout', 'stableyard', 'bench'].forEach(function (k, n) { wait['m10d' + (n + 1)] = wait[k]; });

  // a shut gate: nobody walks into the wall there
  YING.shutAt = function (x, y) { return y > 33 && y < 40 && ((x > 15 && x < 18 && !SOUTH_OPEN()) || (x > 61 && x < 64 && !REEDS_OPEN())); };

  var P = Places.add({
    id: 'ying', beyond: '#5a7548', title: 'Ying, 599 BC', month: 10, until: 10, tidyMap: true, W: W, H: H, ground: g, paved: '', areas: areas, B: B, things: T, people: people, exits: [], spots: spots, wait: wait, crowd: crowd,
    start: { tx: 31, ty: 24 }, busStop: { tx: 62, ty: 30 }, lost: [[14, 12], [22, 11], [40, 13], [47, 14], [66, 14], [5, 25], [48, 24], [70, 26], [28, 34], [52, 40]], crossings: [], alive: alive,
    // January's painted buildings have some of the same ids
    art: B.reduce(function (o, q) { o[q.id] = null; return o; }, {}), city: { x: 0.5, y: 0.5 },
    ruts: [[[13, 10.8], [12.6, 14], [13, 16.6], [17, 17.4], [18, 21], [17.6, 26], [17, 30], [17, 34]], [[3.6, 17], [14, 17.1], [28, 16.9], [40, 17.2], [54, 16.9], [66, 17.1], [76.6, 17]], [[3.6, 27], [15, 26.9], [26, 27.1], [35.6, 27]], [[41.4, 27], [52, 27.2], [62, 26.9], [76, 27.1]], [[60, 12.4], [60, 14], [59.6, 16.6]], [[63, 27.4], [63, 30], [63, 34]], [[53, 4.6], [60, 4.4], [70, 4.6], [76.6, 4.5]]]
  });
  // the first morning begins on the platform; every other day at her door
  Object.defineProperty(P, 'start', { enumerable: true, configurable: true, get: function () { return day() === 1 ? { tx: 70, ty: 41 } : { tx: 31, ty: 24 }; } });
  // someone who stands with him tonight is not also a few steps away
  Object.defineProperty(P, 'crowd', { enumerable: true, configurable: true, get: function () { var q = window.ET && ET.G && ET.G.bf, k = q && q.keeper; return crowd.filter(function (p) { return !(k && YING.sheet && YING.sheet(p[0]) === k.who); }); } });
  YING.door = { tx: 31, ty: 24 };
  var place = YING.place = P;

  /* what a day adds on top of a building */
  B.filter(function (q) { return q.id === 'hall'; })[0].over = null;

  /* the lookout nights: she is on the wall, he is small and far below, on the bench beside the lamp */
  function onBench() { var G = window.ET && ET.G, q = G && G.bf, S = window.ET && ET.S && ET.S(), e; if (!q || !YING.here() || !window.PickUp || !PickUp.entry) { return false; } e = PickUp.entry(S.day); return !!(e && place.wait[e.at] && place.wait[e.at].bench); }
  /* The other nights when he must not see her (or has just gone): whoever talks with her about him stands where the arrow is, and Daniel
     is some steps away with his back to her: [x, y, dir] in tiles. null: he isn't there at all (16: out by the back door; 19: over the river). */
  var AWAY = { 16: null, 18: [41, 14, 'right'], 19: null, 20: [62, 14, 'left'], 22: [57.9, 32.7, 'up'], 23: [64.6, 13.4, 'up'], 25: [55.6, 23.4, 'up'], 26: [59.9, 27.2, 'left'], 27: [18.7, 31.5, 'left'], 29: [60.1, 14.2, 'left'] };
  function apart() { var S = window.ET && ET.S && ET.S(), q = window.ET && ET.G && ET.G.bf; return !!(S && q && q.keeper && YING.here() && S.phase === 'nap' && AWAY[S.day] !== undefined); }
  if (window.World && World.draw && !World.yingBench) {
    World.yingBench = 1; var draw0 = World.draw;
    World.draw = function (c, o) {
      if (o && o.scene === 'out' && o.people && onBench()) {
        var q = ET.G.bf, k = q.keeper; o = Object.assign({}, o, { people: o.people.filter(function (p) { return !(p.x === q.x && p.y === q.y); }).map(function (p) { return k && p.x === k.x && p.y === k.y ? Object.assign({}, p, { x: q.x, y: q.y, dir: ET.P.x < q.x ? 'left' : 'right' }) : p; }) });   // the guard she talks to stands where the arrow is
        var him = (PickUp.wear && PickUp.wear()) || 'him', under = o.under;
        o.under = function (cc) { if (under) { under.apply(this, arguments); } View.queue(41 * 16 + 1, function (c2) { c2.save(); View.world(c2); c2.beginPath(); c2.rect(1120, 600, 48, 51); c2.clip(); Actors.draw(c2, him, 1127, 654, { dir: 'down', noShadow: true, seed: 2 }); c2.restore(); }); var dn = ET.S().day; if (dn === 21 || dn === 24) { View.queue(41 * 16 + 8, function (c2) { Actors.draw(c2, 'chu-conductor', dn === 21 ? 1149 : 1098, 660, { dir: dn === 21 ? 'left' : 'right', seed: 11 }); }); } };
      }
      else if (o && o.scene === 'out' && o.people && apart()) {
        var b = ET.G.bf, w = b.keeper, at = AWAY[ET.S().day], her = ET.P;
        o = Object.assign({}, o, { people: o.people.map(function (p) {
          if (p.x === b.x && p.y === b.y) { return at && Object.assign({}, p, { x: at[0] * 16 + 8, y: at[1] * 16 + 14, dir: at[2], moving: false, step: 0 }); }
          return p.x === w.x && p.y === w.y ? Object.assign({}, p, { x: b.x, y: b.y, dir: her.x < b.x ? 'left' : 'right' }) : p;
        }).filter(Boolean) });
      }
      return draw0.call(this, c, o);
    };
  }

  // a room that is not painted yet: she is served at the door
  if (window.Visits && Visits.outside && !Visits.ying) { Visits.ying = 1; var out0 = Visits.outside; Visits.outside = function (q) { return q && q.ying ? !(YING.rooms && YING.rooms[q.id]) : out0(q); }; }
  // Old Street's little changes (lanterns, a fountain) stay on Old Street
  var TW = window.DATA && DATA.TOWN;
  if (TW && !TW.ying) { var ch = Object.getOwnPropertyDescriptor(TW, 'changes') || {}, val = ch.value; TW.ying = 1; Object.defineProperty(TW, 'changes', { configurable: true, enumerable: true, get: function () { return YING.here() ? [] : ch.get ? ch.get.call(TW) : val; }, set: function (v) { if (ch.set) { ch.set.call(TW, v); } else { val = v; } } }); }

  /* ================= the map screen and the small map (ui/parts/townmap.js): each letter as its nearest, our own pictures ================= */
  var LIKE = { e: 'd', d: 's', P: 'r', j: 'd', m: 'u', T: 'a', L: 'a', F: 'x', E: 'x', l: 'x', R: 'W', w: 'w', n: 'u', x: 'd', z: 'a' }, ICONS = {}, QUIET = /^(door-|feastdoor|southdoor|riverway)/;
  var SIGHTS = [['bells', 'The bells', 28, 11, 6, 1, 'prop-bellframe'], ['train', 'The train', 68, 42, 9, 3, 'prop-carriage']].map(function (q) { return { id: 'sight-' + q[0], name: q[1], x: q[2], y: q[3], w: q[4], h: q[5], dx: q[2] + 2, dy: q[3] + q[5], pic: q[6] }; });
  function icon(id, f) {
    var key = id + '/' + f, q = ICONS[key] ? null : B.concat(SIGHTS).filter(function (k) { return k.id === id; })[0], im = q && YING.img(/^prop-/.test(q.pic || '') ? q.pic : YING.picOf(q)), c, x; if (!im) { return ICONS[key] || null; }
    c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth / f); c.height = Math.round(im.naturalHeight / f); x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return (ICONS[key] = c);
  }
  function mapLetters() {
    var M = window.TownMap; if (!M || !M.place || M.ying) { return; } var place0 = M.place, bld0 = M.bldPic, pic0 = M.pic; M.ying = 1;
    M.place = function () {
      var p = place0.apply(this, arguments), t = p.tile; if (p.id !== 'ying') { return p; }
      p.mapWater = ['#668486', '#8ea493', '#5e766f', '#a9c9d9']; p.tile = function (x, y) { var k = t(x, y); return LIKE[k] || k; }; p.B = p.B.concat(SIGHTS);
      p.things = p.things.map(function (o) { return /^yg-(orange|willow|pine)$/.test(o.p) ? { p: 'tree', x: o.x, y: o.y } : o; });
      p.spots = p.spots.map(function (s) { return QUIET.test(s.id) ? { id: s.id, x: s.x, y: s.y, w: s.w, h: s.h, act: 1, name: '' } : s; }); return p;
    };
    if (bld0) { M.bldPic = function (q) { return YING.here() ? 'ying:' + q.id : bld0.apply(this, arguments); }; }
    if (pic0) { M.pic = function (n, f) { return String(n).slice(0, 5) === 'ying:' ? icon(n.slice(5), f) : pic0.apply(this, arguments); }; }
  }
  if (document.readyState === 'complete') { mapLetters(); } else { window.addEventListener('load', mapLetters); }
})();

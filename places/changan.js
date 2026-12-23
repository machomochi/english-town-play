/* EnglishTown: Chang'an, April's place (plans/04-april/map.md, build-notes.md section 3). 80 by 45 tiles: the Tang capital in the
   year 751, a grid of walled wards. Everything is drawn by code (changan-kinds.js, changan-props.js).

     x 1-27 General Li's House   | 29-45 the Palace Gate      | 47-70 East Market        y 1-12
     ------------- the cross street y 14-16 ----------------------------------------
     x 1-30 West Market          | 32-42 Vermilion Bird Avenue| 44-70 Barracks, polo     y 18-28
     ------------- the south street y 30-31 ----------------------------------------
     x 1-18 Bread Lane | 20-30 the Pagoda | the Avenue        | 44-70 Qujiang Pool       y 33-43
     x 71 the east city wall, x 72-79 outside it: the canal, the bridge, the wharf (through the Chunming Gate)

   Lesson buildings keep the ids of the word list (home parkclinic fruit picnic pond pavilion dogs photo). All month long there
   is one place, so every way out is shut: palacegate, westgate, mingdegate, chunminggate, each with its reason. The Chunming
   Gate stands open on day 26 (he waits on the bridge that night) and from day 30 (the ending): Changan.openDay(day).
   window.Changan: {gate(open), openDay(day)}. Shape of this file: game/places/places.js. Loads last of the three. */
(function () {
  'use strict';
  if (!window.Places || !window.CAK) { return; }
  var W = 80, H = 45, g = Places.grid(W, H, 'd'), T = [], CAK = window.CAK, i;
  function add(p, x, y, o) { var t = { p: p, x: x, y: y }; if (o) { for (var k in o) { t[k] = o[k]; } } T.push(t); return t; }

  /* ---------- walls: the ground under them blocks, the thing on it is what she sees ---------- */
  function wallH(x0, x1, y, gaps) { var x = x0; while (x <= x1) { if (gaps && gaps.some(function (q) { return x >= q[0] && x < q[0] + q[1]; })) { x++; continue; } var n = 1; while (n < 4 && x + n <= x1 && !(gaps && gaps.some(function (q) { return x + n >= q[0] && x + n < q[0] + q[1]; }))) { n++; } g.rect(x, y, n, 1, 'x'); add('ca-wall', x, y, { w: n }); x += n; } }
  function wallV(x, y0, y1, gaps) { for (var y = y0; y <= y1; y++) { if (gaps && gaps.some(function (q) { return y >= q[0] && y < q[0] + q[1]; })) { continue; } g.set(x, y, 'x'); add('ca-wall-v', x, y); } }

  // roads first: the Avenue, the two streets
  g.rect(32, 5, 11, 39, 'a').rect(1, 14, 70, 3, 'a').rect(1, 30, 70, 2, 'a');

  // the city wall round everything
  wallH(0, 79, 0, [[31, 13]]); g.rect(31, 0, 13, 5, 'x');
  wallH(0, 31, 44); wallH(43, 73, 44); wallH(78, 79, 44); g.rect(32, 41, 11, 4, 'x');
  wallV(0, 1, 43, [[24, 2]]); g.rect(0, 24, 1, 2, 'x'); wallV(71, 1, 43, [[22, 2]]);
  g.rect(79, 1, 1, 43, 'x');
  // the wards
  wallH(1, 27, 13, [[11, 2]]); wallV(28, 1, 13); wallH(29, 31, 13); wallH(43, 45, 13); wallV(46, 1, 13); wallH(47, 70, 13, [[60, 2]]);
  wallH(1, 30, 17, [[20, 2]]); wallV(31, 17, 29, [[22, 2]]); wallH(1, 30, 29, [[15, 2]]);
  wallV(43, 17, 29, [[22, 2]]); wallH(44, 70, 17, [[64, 2]]); wallH(44, 70, 29, [[67, 2]]);
  wallH(1, 30, 32, [[9, 2], [25, 2]]); wallV(31, 32, 43); wallV(19, 33, 43); wallV(43, 32, 43, [[37, 2]]); wallH(44, 70, 32, [[48, 2]]);
  // ward gates: red pillars and a tiled roof over each way in
  add('ca-gate', 10, 13, { w: 4, rich: 1 }); add('ca-gate', 59, 13, { w: 4 }); add('ca-gate', 19, 17, { w: 4 }); add('ca-gate', 14, 29, { w: 4 }); add('ca-gate', 63, 17, { w: 4 }); add('ca-gate', 66, 29, { w: 4 });
  add('ca-gate', 8, 32, { w: 4 }); add('ca-gate', 24, 32, { w: 4, rich: 1 }); add('ca-gate', 47, 32, { w: 4 });
  add('ca-gate-v', 31, 22, { h: 2 }); add('ca-gate-v', 43, 22, { h: 2 }); add('ca-gate-v', 43, 37, { h: 2 });
  // the two city gates on the sides, their red leaves shut
  add('ca-leaves', 0, 24, { h: 2 }); add('ca-gate-v', 0, 24, { h: 2, big: 1 });
  add('ca-leaves', 71, 22, { h: 2, opens: 1 }); add('ca-gate-v', 71, 22, { h: 2, big: 1 });

  /* ---------- ground inside the wards ---------- */
  // the General's house: a stone way from the gate to the great hall, a court, the garden's grass
  g.rect(11, 6, 2, 7, 'r').rect(8, 6, 8, 2, 'r').rect(18, 1, 10, 12, 'u').rect(21, 4, 4, 1, 'r').rect(19, 9, 5, 3, 'r').rect(17, 9, 2, 2, 'd').rect(22, 5, 1, 4, 'd');
  g.rect(24, 6, 3, 2, 'w');
  g.rect(32, 5, 11, 4, 'r');
  g.rect(47, 5, 24, 2, 'r').rect(60, 5, 2, 8, 'r');
  // the West Market's middle path; the barracks yard, the polo field
  g.rect(46, 24, 21, 4, 's');
  // the pagoda's court and the monks' garden; the school's step
  g.rect(20, 33, 11, 11, 'u').rect(25, 33, 2, 5, 'r').rect(22, 37, 8, 1, 'r').rect(22, 41, 8, 2, 'r').rect(22, 38, 1, 3, 'r').rect(28, 38, 2, 3, 'r');
  // Qujiang: lawn, the pool with its own shape, the landing
  g.rect(44, 33, 27, 11, 'u').rect(44, 37, 10, 2, 'd').rect(48, 33, 2, 5, 'd').rect(52, 38, 5, 1, 'd');
  g.rect(59, 36, 10, 6, 'w').rect(61, 35, 7, 1, 'w').rect(60, 42, 8, 1, 'w').rect(58, 38, 1, 3, 'w').rect(69, 37, 1, 4, 'w');
  g.rect(57, 38, 4, 2, 'k');
  // outside the east wall: the road from the gate, the canal, its bridge and the wharf
  g.rect(72, 1, 2, 43, 'u').rect(72, 21, 2, 12, 'd').rect(74, 1, 4, 44, 'w').rect(74, 22, 4, 2, 'b').rect(78, 1, 1, 43, 'u').rect(78, 21, 1, 4, 'd').rect(73, 26, 1, 5, 'k');

  /* ---------- buildings ---------- */
  function who(tang, base) { return window.Actors && Actors.WHO && Actors.WHO[tang] ? tang : base; }
  var B = [
    // General Li's House
    { id: 'study', name: 'Study', ca: 'house', x: 1, y: 1, w: 5, h: 4, dx: 3, col: '#913f3a', say: "The General's study. He reads here at night." },
    { id: 'greathall', name: 'Great hall', ca: 'hall', x: 7, y: 1, w: 10, h: 5, dx: 12, say: 'The great hall. The family sits here.', mark: -72 },
    { id: 'home', name: 'Kitchen', word: 'home', ca: 'house', x: 1, y: 6, w: 6, h: 4, dx: 4, chimney: 1, curtain: '#5a7ab0', open: 1, npc: who('tang-feng', 'grandma'), who: 'Auntie Feng', voice: 'feng', say: 'There you are, A-Luo! The rice is hot.' },
    { id: 'pavilion', name: 'Pavilion', ca: 'pavilion', x: 21, y: 1, w: 4, h: 3, dx: 22, open: 1, mark: -96, npc: who('tang-ladywei', 'passer-lily'), who: 'Lady Wei', voice: 'ladywei', say: 'Come in, A-Luo. Sit with me.' },
    // the Palace Gate
    { id: 'palacegate', name: 'Palace gate', ca: 'citygate', x: 31, y: 0, w: 13, h: 5, dx: 37, open: 1, who: 'A guard', voice: 'guard', mark: -82, say: ['No maids. This is the palace.', 'This gate is shut, miss.'] },
    // East Market
    { id: 'silkshop', name: 'Silk shop', ca: 'shop', goods: 'silk', cloth: '#b0527a', x: 48, y: 1, w: 6, h: 4, dx: 51, open: 1, npc: who('tang-coco', 'boutique-owner'), who: 'Coco', voice: 'silkcoco', say: 'Welcome! Red is lucky, and blue is new.' },
    { id: 'photo', name: 'Painting shop', ca: 'shop', goods: 'paint', cloth: '#3f6a7a', x: 55, y: 1, w: 7, h: 4, dx: 58, open: 1, npc: who('tang-liu', 'office-man'), who: 'Master Liu', voice: 'liu', say: 'Please stand still. This is a good face.' },
    { id: 'jeweller', name: 'Jeweller', ca: 'shop', shutters: 1, x: 64, y: 1, w: 6, h: 4, dx: 67, say: 'The shutters are down. The jeweller is away this month.' },
    { id: 'teashop', name: 'Tea shop', ca: 'shop', goods: 'tea', cloth: '#6f9a48', x: 47, y: 7, w: 6, h: 4, dx: 50, open: 1, who: 'Tea seller', voice: 'st5', say: 'Hot tea, with a little salt!' },
    { id: 'brushshop', name: 'Brush shop', ca: 'shop', goods: 'brush', cloth: '#5a7ab0', x: 54, y: 7, w: 5, h: 4, dx: 56, open: 1, who: 'Brush seller', voice: 'st1', say: 'Soft brushes, good paper. Look all you like.' },
    // Vermilion Bird Avenue
    { id: 'drumtower', name: 'Drum tower', ca: 'drumtower', x: 35, y: 22, w: 5, h: 3, dx: 37, mark: -58, say: 'The drums shut the gates at the end of the day.' },
    { id: 'mingdegate', name: 'South gate', ca: 'southgate', x: 32, y: 41, w: 11, h: 4, dx: 37, dy: 40, open: 1, who: 'A guard', voice: 'guard', mark: -150, say: ['Show me your pass, please. No pass, no gate.', 'This gate is shut, miss.'] },
    // West Market
    { id: 'parkclinic', name: 'Medicine Hall', ca: 'shop', goods: 'herbs', cloth: '#4c7436', x: 3, y: 18, w: 7, h: 4, dx: 6, open: 1, npc: who('tang-dran', 'nurse'), who: 'Doctor An', voice: 'dran', say: 'Come in and sit down. How are you today?' },
    { id: 'wineshop', name: 'Wine shop', ca: 'shop', goods: 'wine', cloth: '#842620', x: 12, y: 18, w: 5, h: 4, dx: 14, open: 1, who: 'Wine seller', voice: 'st6', say: 'Good wine, from a long way away!' },
    { id: 'noodlestall', name: 'Noodles', ca: 'cloth', goods: 'noodles', cloth: '#d3a355', x: 24, y: 18, w: 5, h: 3, dx: 26, open: 1, npc: who('tang-10', 'waiter'), who: 'Noodle man', voice: 'st8', say: 'Hot noodles! Sit down, sit down.' },
    { id: 'fruit', name: 'Fruit stall', ca: 'cloth', goods: 'fruit', cloth: '#5c7fa6', x: 10, y: 24, w: 4, h: 3, dx: 12, open: 1, npc: who('tang-zhou', 'driver'), who: 'Old Zhou', voice: 'zhou', say: 'Sweet fruit! Smell this one.' },
    { id: 'spicestall', name: 'Spices', ca: 'cloth', goods: 'spice', cloth: '#d3a355', x: 18, y: 24, w: 4, h: 3, dx: 20, open: 1, npc: who('tang-4', 'barista'), who: 'Spice seller', voice: 'st3', say: 'Yellow, red, brown. They all smell good.' },
    { id: 'breadstall', name: 'Bread stall', ca: 'cloth', goods: 'bread', cloth: '#e4d4b4', x: 25, y: 24, w: 4, h: 3, dx: 27, open: 1, npc: who('tang-motherluo', 'grandma'), who: 'Mother Luo', voice: 'motherluo', say: 'Hot bread, my girl! Take one.' },
    { id: 'westgate', name: 'West gate', ca: 'none', x: 0, y: 23, w: 1, h: 1, dx: 1, dy: 24, open: 1, who: 'A guard', voice: 'guard', mark: 0, say: ['No pass, no gate. Sorry, miss.', 'The camels have a pass. You do not.'] },
    // Barracks and polo field
    { id: 'barracks', name: 'Barracks', ca: 'barracks', x: 53, y: 18, w: 8, h: 4, dx: 57, say: 'Forty soldiers sleep here. One of them is Daniel.' },
    { id: 'dogs', name: 'Barracks gate', ca: 'guardhouse', x: 45, y: 18, w: 5, h: 3, dx: 47, open: 1, who: 'Sergeant Guo', voice: 'guo', say: 'Stand up straight! Oh, it is you, A-Luo.' },
    { id: 'stables', name: 'Stables', ca: 'stable', x: 66, y: 18, w: 5, h: 3, dx: 68, say: 'The horses are eating. They are big and gentle.' },
    { id: 'chunminggate', name: 'East gate', ca: 'none', x: 71, y: 21, w: 1, h: 1, dx: 70, dy: 22, open: 1, who: 'A guard', voice: 'guard', say: ['This gate is for the army, miss.', 'It is shut today. You can look.'] },
    // Bread Lane
    { id: 'breadhouse', name: "Mother Luo's house", ca: 'house', chimney: 1, x: 1, y: 33, w: 6, h: 4, dx: 4, wall: '#e2c896', curtain: '#c4262e', open: 1, who: 'Mother Luo', voice: 'motherluo', say: 'My girl is home! Are you hungry?' },
    { id: 'school', name: 'Temple school', ca: 'house', x: 12, y: 33, w: 6, h: 4, dx: 15, say: 'You can hear the children read.' },
    // the Wild Goose Pagoda
    { id: 'pagoda', name: 'Pagoda', ca: 'pagoda', x: 23, y: 38, w: 5, h: 3, dx: 25, mark: -52, say: 'Seven floors. The stairs are narrow.' },
    // Qujiang Pool
    { id: 'picnic', name: 'Kite corner', ca: 'cloth', goods: 'tea', cloth: '#e4d4b4', x: 45, y: 40, w: 3, h: 3, dx: 46, open: 1, npc: who('tang-kiteyu', 'clerk'), who: 'Auntie Yu', voice: 'kiteyu', say: 'What a wind! It is a good day for a kite.' },
    { id: 'pond', name: 'Tea stall', ca: 'cloth', goods: 'tea', cloth: '#5c7fa6', x: 53, y: 34, w: 4, h: 3, dx: 55, open: 1, npc: who('tang-jay', 'waiter'), who: 'Jay', voice: 'jay', say: 'Tea by the water! Sit anywhere.' }
  ];
  // 'ca': she goes in (changan-props.js has the rooms); 'stall': she talks at the door
  B.forEach(function (b) { b.kind = CAK.rooms && CAK.rooms[b.id] ? 'ca' : 'stall'; b.dy = b.dy == null ? b.y + b.h : b.dy; });

  /* ---------- things ---------- */
  // General Li's House: two mounting stones at the gate, the washing yard, tubs, the court's trees, the garden
  add('ca-lion', 9, 14, { mount: 1 }); add('ca-lion', 14, 14, { mount: 1, flip: 1 }); add('ca-washing', 1, 11); add('ca-washing', 5, 12); add('ca-jars', 7, 9); add('ca-basket', 1, 12);
  add('ca-lantern', 9, 8); add('ca-lantern', 14, 8); add('ca-pom', 16, 7); add('ca-incense', 14, 10); add('ca-pine', 8, 10);
  for (i = 1; i < 8; i++) { add('ca-white', 17, i); } add('ca-white', 17, 11); add('ca-white', 17, 12);
  add('ca-peach', 19, 6); add('ca-peach', 26, 10); add('ca-bamboo', 27, 1); add('ca-bamboo', 27, 2); add('ca-bamboo', 26, 1); add('ca-rock', 26, 4); add('ca-rock', 18, 2); add('ca-peony', 18, 4); add('ca-peony', 19, 3); add('ca-peony', 26, 8); add('ca-peony', 24, 5); add('ca-peony', 18, 12); add('ca-carp', 24, 6); add('ca-lotus', 25, 7); add('ca-basket', 25, 11); add('ca-lantern', 23, 5); add('ca-willow', 27, 7);
  // the Palace Gate: two towers, the notice wall, the petition drum, banners, spikes across the shut arches
  add('ca-tower', 29, 3); add('ca-tower', 44, 3); add('ca-notices', 29, 9); add('ca-drum', 43, 10); add('ca-lion', 34, 5); add('ca-lion', 40, 5, { flip: 1 }); add('ca-banner', 32, 6); add('ca-banner', 42, 6); add('ca-pine', 30, 6); add('ca-pine', 29, 2); add('ca-pine', 45, 2); add('ca-pine', 45, 7); add('ca-lantern', 31, 11); add('ca-lantern', 42, 12); add('ca-peony', 29, 12); add('ca-peony', 45, 12);
  // East Market
  add('ca-drum', 64, 8); add('ca-parcels', 69, 5); add('ca-cart', 66, 10, { load: 'ox' }); add('ca-parcels', 59, 10); add('ca-pom', 69, 8); add('ca-lantern', 62, 7); add('ca-lantern', 53, 6); add('ca-jars', 47, 12); add('ca-table', 51, 12); add('ca-peony', 63, 5); add('ca-banner', 54, 5, { col: '#4e8a84' }); add('ca-apricot', 57, 12);
  // Vermilion Bird Avenue: two rows of willows, posts to tie a horse to, the water seller, the storyteller's mat
  [[32, 9], [42, 8], [32, 19], [42, 19], [32, 26], [42, 26], [32, 28], [42, 28], [32, 34], [42, 34], [32, 38], [42, 40], [32, 12], [42, 11]].forEach(function (q) { if (q[1] === 12 || q[1] === 11) { return; } add('ca-willow', q[0], q[1]); });
  add('ca-lantern', 33, 23); add('ca-lantern', 41, 23); add('ca-lantern', 34, 26); add('ca-lantern', 40, 26); add('ca-barrow', 40, 19); add('ca-mat', 33, 35, {}); add('ca-stool', 33, 34); add('ca-spikes', 34, 40); add('ca-spikes', 39, 40); add('ca-lantern', 33, 40); add('ca-lantern', 41, 40);
  add('ca-willow', 5, 15, { x: 5, y: 14 }); add('ca-willow', 19, 14); add('ca-willow', 25, 14); add('ca-willow', 50, 14); add('ca-willow', 56, 14); add('ca-willow', 67, 14); add('ca-lantern', 17, 16); add('ca-lantern', 23, 16); add('ca-lantern', 62, 16); add('ca-lantern', 67, 16); add('ca-cart', 26, 16); add('ca-lantern', 58, 14); add('ca-lantern', 63, 14);
  // West Market: trays of herbs, wine jars, the camel yard by the west gate, rugs
  add('ca-herbs', 1, 22); add('ca-herbs', 8, 22); add('ca-jars', 11, 21); add('ca-jars', 17, 21); add('ca-camel', 2, 26, { pack: 1 }); add('ca-camel', 5, 25); add('ca-camel', 5, 27, { sit: 1, flip: 1 }); add('ca-hay', 2, 28); add('ca-trough', 7, 24); add('ca-sacks', 8, 28); add('ca-sacks', 22, 26); add('ca-jars', 17, 26); add('ca-basket', 14, 26); add('ca-lantern', 29, 21); add('ca-lantern', 18, 18); add('ca-parcels', 29, 28); add('ca-pom', 23, 21); add('ca-table', 27, 22); add('ca-stool', 26, 22); add('ca-banner', 11, 23, { col: '#e0a43c' });
  // Barracks: spears, targets, the well, hay for the stables; the polo field's red goals
  add('ca-spears', 50, 20); add('ca-spears', 61, 20); add('ca-banner', 50, 22); add('ca-banner', 44, 21); add('ca-well', 63, 19); add('ca-hay', 66, 21, { x: 65, y: 21, w: 1 }); add('ca-goal', 45, 25); add('ca-goal', 67, 25); add('ca-polo', 69, 26); add('ca-lantern', 69, 21); add('ca-lantern', 44, 24); add('ca-trough', 69, 28); add('ca-banner', 68, 24, { col: '#4e8a84' }); add('ca-weapon-target', 52, 20); add('ca-spikes', 69, 24);
  // Bread Lane: the oven, sacks of flour, the well, the pomegranate tree, the wall with the chess board
  add('ca-oven', 7, 36); add('ca-sacks', 9, 35); add('ca-sacks', 1, 37); add('ca-well', 8, 39); add('ca-chess', 13, 41); add('ca-stool', 14, 42); add('ca-stool', 14, 40); add('ca-pom', 17, 39); add('ca-jars', 6, 37); add('ca-donkey', 2, 41); add('ca-cart', 4, 42, { load: 'hay' }); add('ca-washing', 9, 42); add('ca-basket', 5, 40); add('ca-lantern', 11, 34); add('ca-lantern', 12, 37); add('ca-pine', 18, 42); add('ca-peony', 18, 37);
  // the Wild Goose Pagoda
  add('ca-incense', 24, 42); add('ca-bell', 28, 35); add('ca-pine', 20, 34); add('ca-pine', 30, 38); add('ca-pine', 20, 42); add('ca-apricot', 21, 36); add('ca-peony', 22, 34); add('ca-peony', 21, 39); add('ca-peony', 20, 40); add('ca-peony', 21, 41); add('ca-peony', 30, 41); add('ca-rock', 30, 43); add('ca-bamboo', 30, 34); add('ca-lantern', 24, 34); add('ca-lantern', 27, 34);
  // Qujiang Pool: willows and blossom, picnic cloths, kites, boats, the apricot garden
  [[45, 33], [51, 34], [57, 42], [58, 34], [69, 42]].forEach(function (q) { add('ca-willow', q[0], q[1]); }); [[63, 33], [66, 33], [69, 34], [60, 33], [56, 43]].forEach(function (q) { add('ca-apricot', q[0], q[1]); }); add('ca-peach', 46, 35);
  add('ca-mat', 50, 40, { kind: 'cloth' }); add('ca-mat', 53, 39, { kind: 'cloth' }); add('ca-kites', 48, 42); add('ca-kite-up', 49, 39); add('ca-kite-up', 52, 41, { col: 1 }); add('ca-kite-up', 47, 39, { col: 2 }); add('ca-dragonboat', 61, 36); add('ca-dragonboat', 63, 41, { v: 'b' }); add('ca-rowboat', 62, 39); add('ca-lotus', 66, 37); add('ca-lotus', 67, 39); add('ca-lotus', 59, 41); add('ca-lotus', 61, 42); add('ca-post', 57, 40); add('ca-post', 57, 37); add('ca-lantern', 52, 37); add('ca-table', 51, 36); add('ca-peony', 58, 36); add('ca-peony', 50, 34); add('ca-lantern', 46, 39); add('ca-peony', 56, 40);
  // outside the east gate: the flour boat at the wharf, grain, willows on the banks
  add('ca-flourboat', 74, 29); add('ca-plank', 73, 28, { w: 2 }); add('ca-sacks', 72, 27); add('ca-sacks', 72, 30); add('ca-post', 73, 25); add('ca-post', 73, 31); add('ca-cart', 72, 32, { w: 2, x: 72, y: 33 }); add('ca-rowboat', 74, 18); add('ca-lantern', 73, 21); add('ca-lantern', 73, 24); [[72, 18], [73, 12], [72, 6], [78, 19], [78, 13], [78, 7], [78, 27], [78, 33], [78, 39], [72, 37], [73, 41]].forEach(function (q) { add('ca-willow', q[0], q[1]); }); add('ca-lotus', 75, 10); add('ca-lotus', 76, 37); add('ca-rowboat', 75, 35);

  /* ---------- people outdoors ---------- */
  var say = function () { return [].slice.call(arguments); };
  var st = function () { return window.ET && ET.S && ET.S() || {}; };
  var people = [
    { id: 'lion-guard', who: who('tang-soldier', 'office-man'), x: 36, y: 6, dir: 'down', name: 'A guard', voice: 'guard', say: say('No maids. This is the palace.', 'Good morning, miss. Keep walking, please.') },
    { id: 'palace-guard', who: who('tang-soldier', 'office-man'), x: 39, y: 6, dir: 'down', name: 'A guard', voice: 'guard', say: say('The gate is shut, miss.', 'It is a long day.') },
    { id: 'south-guard', who: who('tang-soldier', 'office-man'), x: 36, y: 39, dir: 'up', name: 'A guard', voice: 'guard', say: say('Show me your pass, please.', 'No pass, no gate.') },
    { id: 'west-guard', who: who('tang-soldier', 'office-man'), x: 1, y: 23, dir: 'right', name: 'A guard', voice: 'guard', say: say('No pass, no gate. Sorry, miss.') },
    { id: 'east-guard', who: who('tang-soldier', 'office-man'), x: 70, y: 21, dir: 'left', name: 'A guard', voice: 'guard', say: say('This gate is for the army, miss.') },
    { id: 'soldier1', who: who('tang-soldier', 'office-man'), x: 59, y: 23, dir: 'down', name: 'A soldier', voice: 'guard', say: say('Shh! We are standing in line.', 'My feet hurt. Do not tell him.') },
    { id: 'soldier2', who: who('tang-soldier', 'office-man'), x: 60, y: 23, dir: 'down', name: 'A soldier', voice: 'guard', say: say('One, two... who is number three?', 'He is not here. He is always late!') },
    { id: 'soldier4', who: who('tang-soldier', 'office-man'), x: 62, y: 23, dir: 'down', name: 'A soldier', voice: 'guard', say: say('I am number four. It is a good number.') },
    { id: 'guo', shop: 'dogs', who: who('tang-guo', 'office-man'), x: 49, y: 21, dir: 'down', name: 'Sergeant Guo', voice: 'guo', say: say('Stand up straight! Oh, it is you, A-Luo.', 'Forty men, and one of them is very funny.') },
    { id: 'gatelau', who: who('tang-gatelau', 'clerk'), x: 15, y: 14, dir: 'left', name: 'The gatekeeper', voice: 'gatelau', say: say('Be home before the last drum, A-Luo.', 'I count every drum. All of them!') },
    { id: 'gongsun', who: who('tang-gongsun', 'passer-lily'), x: 20, y: 9, dir: 'right', name: 'Madam Gongsun', voice: 'gongsun', say: say('Slow hands, quick feet.', 'Watch my sword, not my face.') },
    { id: 'sis1', who: who('tang-sis1', 'student'), x: 12, y: 41, dir: 'right', name: 'Sister One', voice: 'sis1', say: say('Sit down. You are red, I am black.', 'I am the oldest, so I am first.') },
    { id: 'five', who: who('tang-five', 'passer-bo'), x: 11, y: 39, dir: 'down', name: 'Little Five', voice: 'five', say: say('Look, A-Luo! I am taller today!', 'I am number five. I am the last one.') },
    { id: 'monk', who: who('tang-6', 'passer-lee'), x: 29, y: 41, dir: 'left', name: 'The monk', voice: 'monk', say: say('Good morning. It is quiet here.', 'I sweep, and the leaves come back.') },
    { id: 'waterseller', who: who('tang-5', 'barista'), x: 39, y: 20, dir: 'left', name: 'Water seller', voice: 'st7', say: say('Cold water! One coin!') },
    { id: 'storyteller', who: who('tang-6', 'passer-lee'), x: 34, y: 34, dir: 'right', name: 'The storyteller', voice: 'teller', say: say('Sit down! This is a story about a ring.', 'The General is brave. His wife is sad.') },
    { id: 'cameldriver', who: who('tang-8', 'driver'), x: 4, y: 24, dir: 'right', name: 'Camel driver', voice: 'camel', say: say('This one is Honey. She is slow, and she bites.', 'We are a long way from home.') },
    { id: 'qiao', who: who('tang-qiao', 'driver'), x: 72, y: 28, dir: 'right', name: 'Old Qiao', voice: 'qiao', say: say('My boat is old, but she is dry.', 'Bian is far. The water knows the way.'), when: function () { return CAK.gateOpen(); } }
  ];
  // the engine draws everybody in the list, so he waits off the map while the gate is shut
  Object.defineProperty(people[people.length - 1], 'x', { get: function () { return CAK.gateOpen() ? 72 : -99; } });

  /* ---------- named areas and spots ---------- */
  var areas = [
    { id: 'general', name: "General Li's House", x: 1, y: 1, w: 17, h: 13 }, { id: 'garden', name: "Lady Wei's Garden", x: 18, y: 1, w: 11, h: 13 },
    { id: 'palace', name: 'The Palace Gate', x: 29, y: 0, w: 17, h: 14 }, { id: 'eastmarket', name: 'East Market', x: 47, y: 1, w: 24, h: 13 },
    { id: 'westmarket', name: 'West Market', x: 1, y: 17, w: 30, h: 13 }, { id: 'avenue', name: 'Vermilion Bird Avenue', x: 32, y: 14, w: 11, h: 31 },
    { id: 'barracksfield', name: 'Barracks and Polo Field', x: 44, y: 17, w: 27, h: 13 }, { id: 'breadlane', name: 'Bread Lane', x: 1, y: 32, w: 18, h: 12 },
    { id: 'wildgoose', name: 'Wild Goose Pagoda', x: 20, y: 32, w: 11, h: 12 }, { id: 'qujiang', name: 'Qujiang Pool', x: 44, y: 32, w: 27, h: 12 },
    { id: 'canalside', name: 'The Canal', x: 71, y: 1, w: 9, h: 43 }, { id: 'northstreet', name: 'North Street', x: 1, y: 14, w: 70, h: 3 }, { id: 'southstreet', name: 'South Street', x: 1, y: 30, w: 70, h: 2 }];
  var spots = [
    { id: 'washyard', name: 'Washing yard', x: 4, y: 11, w: 3, h: 1, say: 'Clean clothes, and all of them wet.' }, { id: 'garden', name: 'The garden', x: 20, y: 10, w: 3, h: 2, say: 'A good floor for a sword dance.' },
    { id: 'chess-wall', name: 'The chess wall', x: 13, y: 40, w: 4, h: 1 }, { id: 'kite-corner', name: 'Kite corner', x: 49, y: 41, w: 2, h: 2 }, { id: 'landing', name: 'Boat landing', x: 57, y: 38, w: 4, h: 2 },
    { id: 'polo', name: 'Polo field', x: 55, y: 25, w: 3, h: 2 }, { id: 'avenue', name: 'The Avenue', x: 36, y: 18, w: 3, h: 2 }, { id: 'noticewall', name: 'Notice wall', x: 29, y: 10, w: 3, h: 1, say: "Today's scene is on the wall." },
    { id: 'lanewell', name: 'The well', x: 8, y: 40, w: 2, h: 1, say: 'The water is cold and clean.' }, { id: 'pagodatop', name: 'The pagoda stairs', x: 24, y: 41, w: 3, h: 1 },
    { id: 'templegate', name: 'Temple gate', x: 25, y: 33, w: 2, h: 1 }, { id: 'camelyard', name: 'Camel yard', x: 3, y: 27, w: 2, h: 1 }, { id: 'templebell', name: 'The bell', x: 28, y: 36, w: 2, h: 1 }, { id: 'marketdrum', name: 'Market drum', x: 64, y: 9, w: 2, h: 1 },
    { id: 'carppond', name: 'Carp pond', x: 23, y: 7, w: 1, h: 1 }, { id: 'canalbridge', name: 'The canal bridge', x: 74, y: 22, w: 4, h: 2 }];

  /* ---------- the four ways out: all shut ---------- */
  var exits = [
    { id: 'north', x: 36, y: 5, w: 3, h: 1, barrier: false, name: 'The palace', closed: 'No maids. The palace gate is shut.' }, { id: 'west', x: 1, y: 24, w: 1, h: 2, barrier: false, name: 'The road west', closed: 'No pass, no gate. The road west is shut.' },
    { id: 'south', x: 36, y: 40, w: 3, h: 1, barrier: false, name: 'The road south', closed: 'Soldiers check every pass. The south gate is shut.' }, { id: 'east', x: 78, y: 22, w: 1, h: 2, barrier: false, name: 'The road east', closed: 'The road goes on and on. Not today.' }];

  /* ---------- town life: no lamps, benches, boards or cars of the modern street ---------- */
  function goer(id, sheet, base, path, speed) { return { id: id, who: who(sheet, base), sprite: who(sheet, base), quiet: true, path: path, speed: speed || 24 }; }
  var alive = {
    lamps: [], benches: [], flowers: [], secrets: [], walkers: {}, fountain: null, cats: [[16, 9, 'sleep'], [10, 37], [55, 38, 'sleep']],
    strangers: [
      goer('ca-w1', 'tang-1', 'grandma', [[34, 12, 2], [34, 38, 3], [40, 30, 1], [40, 13, 2]]), goer('ca-w2', 'tang-2', 'student', [[40, 36, 2], [40, 11, 2], [37, 15, 1]], 28), goer('ca-w3', 'tang-9', 'passer-lee', [[4, 16, 2], [30, 16, 1], [38, 15, 2], [66, 15, 2]], 22),
      goer('ca-w4', 'tang-10', 'passer-lily', [[21, 19, 2], [21, 27, 2], [16, 27, 1], [16, 31, 2], [38, 30, 2]], 24), goer('ca-w5', 'tang-soldier', 'office-man', [[46, 15, 2], [35, 15, 2], [35, 28, 2], [46, 22, 2], [62, 22, 2]], 26), goer('ca-w6', 'tang-3', 'waiter', [[61, 11, 2], [61, 6, 2], [50, 5, 3], [61, 15, 1], [44, 16, 2]], 22)] };

  /* ---------- where he waits in the evening ---------- */
  var w2 = function (tx, ty, bx, by, where) { return { tx: tx, ty: ty, with: { tx: bx, ty: by }, where: where }; };
  var wait = {
    polo: w2(56, 25, 57, 25, 'the polo field'), barracksgate: w2(47, 22, 48, 22, 'the barracks gate'), well: w2(62, 21, 63, 21, 'the barracks well'), yardwall: w2(7, 11, 8, 11, 'the washing yard'), wardgate: w2(12, 15, 13, 15, 'the gate of her ward'),
    fruitstall: w2(13, 28, 14, 28, 'the fruit stall'), westgate: w2(2, 24, 3, 24, 'the west gate'), stables: w2(67, 22, 68, 23, 'the stables'), pagoda: w2(26, 42, 27, 42, 'the pagoda'), silkshop: w2(52, 5, 53, 5, 'the silk shop'), noodles: w2(25, 22, 24, 22, 'the noodle stall'),
    pool: w2(57, 41, 58, 41, 'the pool'), gardenwall: w2(18, 9, 18, 10, 'the garden wall'), halldoor: w2(13, 7, 12, 7, 'the great hall'), breadstall: w2(26, 28, 27, 28, 'the bread stall'), chunming: w2(69, 22, 69, 23, 'the east gate'),
    bridge: w2(75, 22, 76, 22, 'the canal bridge'), lawn: w2(52, 41, 53, 41, 'the lawn'), canal: w2(73, 27, 73, 26, 'the canal') };

  var P = Places.add({ id: 'changan', title: "Chang'an", month: 4, until: 4, tidyMap: true, W: W, H: H, ground: g, paved: '', beyond: '#c2a06c', areas: areas, B: B, things: T, people: people, exits: exits, spots: spots, wait: wait,
    start: { tx: 4, ty: 10 }, lost: [[8, 12], [35, 12], [50, 6], [22, 16], [17, 25], [52, 23], [11, 38], [23, 43], [49, 36], [38, 33]], alive: alive, art: { home: null, cafe: null, clinic: null, mart: null, lumi: null }, city: { x: .5, y: .5 } });

  // the Chunming Gate: open on day 26 and from day 30, shut on every other
  var Changan = window.Changan = { place: P, openDay: function (d) { return d === 26 || d >= 30; }, gate: function (on) { CAK.openGate(on); } };
  var load = Places.load; Places.load = function (id) { var p = load.apply(this, arguments); if (p && Town.place === 'changan') { Changan.check(); } return p; };
  var gateDay = 0;
  Changan.check = function () {
    var d = +st().day || 1, open = Changan.openDay(d), g = ((window.ET && ET.B) || []).filter(function (b) { return b.id === 'chunminggate'; })[0];
    // day 27: Lady Wei tries on the bride's green dress ("So much green. Am I a bride or a tree?")
    var lady = d === 27 && window.Actors && Actors.WHO && Actors.WHO['tang-ladywei-bride'] ? 'tang-ladywei-bride' : 'tang-ladywei', SH = window.DATA && DATA.SHOPS && DATA.SHOPS.pavilion;
    ((window.ET && ET.B) || []).forEach(function (b) { if (b.id === 'pavilion' && b.npc) { b.npc = lady; } });
    if (window.Speaker && Speaker.CAST && Speaker.CAST.ladywei) { Speaker.CAST.ladywei.art = lady; } if (SH && SH.voice === 'ladywei') { SH.art = lady; }
    CAK.openGate(open); gateDay = g ? d : 0; if (g) { g.dy = open ? -9 : 22; }   // an open gate has no door to ask at: she walks through to the bridge
  };
  // a new day starts without loading the city again, so the gate looks at the day by itself
  // his helmet: on some evenings it is off (the evening's `wear` in levels/04-april.js), on the street and in the talk box
  function helmet() { var c = window.DATA && DATA.LEVEL && DATA.LEVEL.month === 4 && DATA.LEVEL.costume; if (c) { c.him = (window.PickUp && PickUp.wear && PickUp.wear()) || 'tang-him'; } }
  setInterval(function () { if (!window.Town || Town.place !== 'changan') { return; } helmet(); if (gateDay !== (+st().day || 1)) { Changan.check(); } }, 400);
  if (window.Breaks && Breaks.attach) { Breaks.attach(); }
})();

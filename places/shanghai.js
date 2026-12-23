/* EnglishTown: Shanghai, June 1937 (June's place; plans/06-june/map.md). 80 by 45 tiles, nine areas.
   North: the station and its tram road, the post office, Suzhou Creek, the Public Garden, the Garden Bridge.
   Middle: the Paramount, Nanjing Road with the Sun, the banks, the Bund's promenade. South: the lanes (home), the old
   lanes and their market, Shiliupu wharf with the Morning Star. The river runs down the whole east side.
   Buildings (kinds sh-*) are in shanghai-art.js, street things and the ground letters q y m z v in shanghai-props.js,
   insides in shanghai-rooms.js, people in shanghai-cast.js. Shape of this file: places.js. Loaded in June only.
   Plain script. Needs places.js. */
(function () {
  'use strict';
  if (!window.Places) { return; }
  var W = 80, H = 45, g = Places.grid(W, H, 'q'), i;
  // what depends on the day reads it when asked, so nothing has to be reloaded
  function day() { var S = window.ET && ET.S && ET.S(); return (S && +S.day) || 1; }
  function festival() { return day() === 13; }

  /* ---------- ground ---------- */
  // the edges
  g.rect(0, 0, 40, 1, 'x').rect(0, 0, 1, H, 'x').rect(0, H - 1, 52, 1, 'x');
  // North Station: yards behind the wall, the forecourt, the tram road in front
  g.rect(1, 1, 5, 7, 'g').rect(20, 1, 8, 7, 'g').rect(1, 8, 5, 1, 'x').rect(20, 8, 8, 1, 'x').rect(38, 1, 2, 7, 'g');
  g.rect(1, 9, 27, 3, 'r').rect(28, 8, 22, 4, '.').rect(1, 14, 64, 1, '.');
  g.rect(1, 12, 78, 2, 'y').rect(79, 12, 1, 2, 'y');
  // the creek, its bank and the Public Garden
  g.rect(40, 0, 40, 5, 'z').rect(65, 5, 15, 7, 'z').rect(40, 5, 10, 3, 'v');
  g.rect(50, 5, 13, 7, 'g').rect(50, 9, 13, 2, 'r').rect(62, 5, 3, 7, 'v').rect(50, 11, 12, 1, '.');
  // the back yards between the tram road and Nanjing Road, behind their wall
  g.rect(1, 15, 8, 9, 'g').rect(12, 15, 25, 9, 'g').rect(40, 15, 23, 9, 'g');
  g.rect(1, 15, 8, 1, 'x').rect(12, 15, 25, 1, 'x').rect(40, 15, 23, 1, 'x').rect(38, 7, 2, 1, 'x');
  [[8, 5], [12, 8], [36, 5], [40, 7], [62, 5]].forEach(function (q) { g.rect(q[0], 15, 1, q[1], 'x'); });
  // the Paramount's alley, and the street between the Sun and the camera shop
  g.rect(9, 15, 3, 9, 'q').rect(37, 14, 3, 10, '.');
  // Nanjing Road
  g.rect(1, 24, 62, 2, '.').rect(1, 26, 62, 2, 'y').rect(1, 28, 62, 2, '.');
  // the Bund and the river
  g.rect(63, 15, 8, 15, 'v').rect(71, 14, 9, 31, 'm').rect(65, 14, 6, 1, 'm');
  // the lanes: two walls, the lane gate between them
  g.rect(1, 30, 12, 1, 'x').rect(16, 30, 12, 1, 'x').rect(12, 38, 1, 4, 'x');
  // the rank's little square, the old lanes, the market
  g.rect(28, 30, 7, 7, 'a').rect(35, 30, 22, 2, 'x').rect(35, 32, 23, 6, 'a').rect(28, 37, 24, 7, 'a');
  // Shiliupu: the wharf road, its wall and gate, the dock and the quay
  g.rect(57, 30, 1, 5, 'x').rect(58, 30, 4, 14, 'a').rect(50, 37, 8, 7, 'a').rect(62, 30, 18, 10, 'm').rect(62, 40, 18, 4, 'a').rect(52, 44, 28, 1, 'm');

  /* ---------- buildings ----------
     The door is the tile below dx. Lesson buildings keep their ids (home, lane, station, news, taxi, sun, sunlift, gpo, water,
     wonton, attic, paramount, wharf, pawn). shut(): a door that stays shut; what she reads or thinks there is in `spots`. */
  var B = [], doors = [];
  function b(id, kind, name, x, y, w, h, o) { var q = Object.assign({ id: id, kind: 'sh-' + kind, name: name, x: x, y: y, w: w, h: h, dx: x + (w >> 1), dy: y + h }, o || {}); B.push(q); return q; }
  function open(id, kind, name, x, y, w, h, o) { return b(id, kind, name, x, y, w, h, Object.assign({ open: 1 }, o || {})); }
  function shut(id, kind, name, x, y, w, h, say, o) { var q = b(id, kind, name, x, y, w, h, o); doors.push({ id: 'door-' + id, name: name, x: q.dx, y: q.dy, w: 1, h: 1, act: 1, say: say }); q.dy = -9; return q; }
  // north
  open('station', 'station', 'North Station', 6, 4, 14, 5, { word: 'NORTH STATION' });
  open('news', 'stall', 'Newsstand', 23, 8, 3, 2, { goods: 'news', word: 'NEWS', who: 'Mr Ding' });
  open('gpo', 'gpo', 'Post Office', 28, 4, 10, 4, { word: 'POST OFFICE' });
  // Nanjing Road
  open('paramount', 'paramount', 'The Paramount', 1, 19, 8, 5, { word: 'PARAMOUNT' });
  shut('flowerstall', 'stall', 'Flower stall', 12, 22, 3, 2, 'Roses, lilies, and little white flowers on strings. The whole corner smells good.', { goods: 'flowers', word: 'FLOWERS' });
  shut('silk', 'shop', 'Silk shop', 15, 21, 4, 3, 'A card in the window says: Back at three. We are at the hairdresser.', { goods: 'silk', word: 'SILK' });
  open('sun', 'sun', 'The Sun', 19, 19, 14, 5, { word: 'THE SUN' });
  open('sunlift', 'sunside', 'The lifts', 33, 19, 4, 5, { word: 'LIFTS' });
  shut('camera', 'shop', 'Camera shop', 40, 21, 4, 3, "They don't have a charger. The man asked me what a charger is. I had no answer.", { goods: 'camera', word: 'CAMERAS' });
  shut('cathay', 'cathay', 'Grand hotel', 44, 19, 6, 5, 'A brass plate says: Hotel guests only. The carpet inside is as thick as grass.', { word: 'HOTEL' });
  shut('shbank', 'bank', 'Bank', 50, 19, 6, 5, 'A brass plate says: Members only. The door is as tall as a house.', { word: 'BANK' });
  shut('custom', 'custom', 'Custom House', 56, 19, 7, 5, 'Ships and boxes only, says the sign. But everybody can look at the clock.', { word: 'CUSTOM HOUSE' });
  // the lane: six doors that look the same
  open('home', 'lane', 'Home', 1, 31, 4, 4, { v: 0, word: 'HOME' });
  open('lane', 'lane', "Mrs Zhou's", 5, 31, 4, 4, { v: 1, who: 'Mrs Zhou' });
  shut('lane3', 'lane', 'Lane house', 9, 31, 4, 4, 'Not this one. Our door is two doors to the left.', { v: 2 });
  shut('lane4', 'lane', 'Lane house', 16, 31, 4, 4, 'Somebody is playing the piano upstairs. This is not our house.', { v: 3 });
  shut('lane5', 'lane', 'Lane house', 20, 31, 4, 4, 'The same door, the same stone, the same window. But not our house.', { v: 4 });
  shut('lane6', 'lane', 'Lane house', 24, 31, 4, 4, 'Daniel knocked here on day two. The lady gave him a cup of tea and sent him home.', { v: 5 });
  open('water', 'water', 'Hot water', 8, 39, 4, 3, { word: 'HOT WATER', who: 'Mrs Tang' });
  open('attic', 'attic', 'The attic', 13, 38, 3, 4, { dx: 14, who: 'Little Six' });
  shut('shtailor', 'old', 'Tailor', 16, 39, 4, 3, 'Mr Shum works outside today. The light is better, he says.', { goods: 'tailor', word: 'TAILOR' });
  open('wonton', 'stall', 'Wontons', 22, 38, 3, 2, { goods: 'wonton', word: 'WONTONS', who: 'Uncle Wen' });
  // the rank and the old lanes
  open('taxi', 'stall', 'Rickshaws', 29, 31, 3, 2, { goods: 'rank', word: 'RICKSHAWS', who: 'Ah Fu' });
  shut('cakes', 'shop', 'Cake shop', 35, 32, 4, 3, 'No more cakes today! says the sign. The window is full of paper roses.', { goods: 'cakes', word: 'CAKES' });
  shut('shtea', 'old', 'Tea house', 39, 32, 4, 3, "Every table is full. The old men have been here since six, and they aren't leaving.", { goods: 'tea', word: 'TEA' });
  open('pawn', 'old', 'Pawnshop', 43, 32, 4, 3, { goods: 'pawn', word: 'PAWNSHOP', who: 'Mr Qian' });
  shut('police', 'police', 'Police box', 47, 33, 2, 2, "The police box. I don't want the police. I just want my photo.", { word: 'POLICE' });
  shut('warehouse2', 'ware', 'Warehouse 2', 49, 31, 8, 4, 'Tea, silk and cotton, up to the roof. Workers only.', { v: 1, word: 'WAREHOUSE 2' });
  shut('market1', 'stall', 'Fruit', 29, 38, 3, 2, 'Peaches, plums, and the first watermelons of the summer.', { goods: 'fruit', word: 'FRUIT' });
  shut('market2', 'stall', 'Rice dumplings', 35, 38, 3, 2, 'Rice dumplings, tied with string. Some are sweet and some are not. You find out when you bite.', { goods: 'dumplings', word: 'DUMPLINGS' });
  // the wharf
  shut('warehouse1', 'ware', 'Warehouse 1', 42, 38, 8, 4, 'Daniel carries boxes in here all day. Workers only, says the door.', { word: 'WAREHOUSE 1' });
  open('wharf', 'steamer', 'Steamer office', 52, 38, 6, 3, { word: 'STEAMERS', who: 'Mr Ho' });

  /* ---------- things in the street ---------- */
  var T = [];
  function add(p, x, y, o) { var q = Object.assign({ p: p.charAt(0) === '*' ? p.slice(1) : 'sh-' + p, x: x, y: y }, o || {}); T.push(q); return q; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], o); }); }
  // a thing that is there only on some days: on the others it has no drawing, and it never blocks her
  function onDays(when, p, x, y, o) { var q = add(p, x, y, Object.assign({ noBlock: true }, o || {})), id = q.p; Object.defineProperty(q, 'p', { enumerable: true, get: function () { return when() ? id : 'sh-away'; } }); return q; }
  var usual = function () { return !festival(); };
  // --- North Station: the bench in front of the clock, the porters' corner, the newsstand's boards
  add('clock', 17, 9); add('bench', 16, 10); add('trolley', 8, 10); add('sacks', 2, 9); add('crates', 4, 9); add('planter', 10, 9); add('planter', 18, 9);
  add('headline', 21, 9); add('news', 22, 10); add('stopsign', 19, 11); many('lamp', [[6, 11]]); add('flowerpot', 15, 9);
  many('tree', [[1, 6], [3, 4], [20, 6], [25, 5], [37, 6]]);
  // --- the tram road, its poles and wires
  many('wire', [[3, 14], [12, 14], [21, 14], [30, 14], [39, 14], [48, 14], [57, 14], [64, 14]]);
  // --- the post office and the creek bank
  many('lamp', [[30, 11], [40, 8], [48, 11]]); add('bike', 36, 9); add('bike', 28, 9); add('planter', 42, 8); add('stove', 48, 7); add('table', 45, 7);
  for (i = 40; i < 65; i++) { add('rail', i, 5); } for (i = 6; i < 12; i++) { add('rail', 64, i); }
  onDays(usual, 'sampan', 42, 2); onDays(usual, 'sampan', 48, 3, {}); onDays(usual, 'junk', 56, 1); add('sampan', 72, 7); add('junk', 66, 3); add('sampan', 74, 2);
  // the Dragon Boat Festival: three long boats on the creek
  [[42.5, 2, 0], [50, 3, 2], [57, 1, 4]].forEach(function (q) {
    var d = onDays(festival, 'dragonboat', q[0], q[1], { crew: ['shman1', 'shman2', 'shman3', 'shboy1', 'shman1', 'shman2'] });
    Object.defineProperty(d, 'x', { enumerable: true, get: function () { var t = window.View && View.still && View.still() ? 0 : performance.now() / 1000; return q[0] + Math.round(Math.sin(t * 0.35 + q[2]) * 48) / 32; } });
  });
  // --- the Public Garden
  add('bandstand', 52, 5); many('bench', [[59, 8], [62, 8]]); many('cage', [[58, 9], [61, 7]]); many('tree', [[50, 7], [59, 6]]); many('*flowers', [[51, 8], [58, 7], [60, 11]]); many('lamp', [[51, 11], [63, 6], [63, 11]]);
  // --- the Garden Bridge: two arches, seen from the side; a tram waits on the far half
  many('truss', [[65, 11], [73, 11], [65, 14], [73, 14]]); add('tram', 73, 12);
  // --- the back yards behind the shops
  many('tree', [[12, 18], [16, 18], [41, 18]]); add('poles', 14, 19);
  // --- the Paramount: posters, taxis, the alley
  add('taxi', 1, 26); add('taxi', 5, 26); add('poster', 9, 22); add('crates', 9, 16); add('flowerpot', 9, 19); add('bike', 10, 15);
  // --- Nanjing Road
  many('wire', [[2, 29], [11, 29], [20, 29], [29, 29], [38, 29], [47, 29], [56, 29]]);
  many('lamp', [[9, 24], [18, 24], [37, 24], [44, 24], [50, 24], [56, 24], [6, 29], [16, 29], [25, 29], [34, 29], [43, 29], [52, 29]]);
  add('tram', 27, 26); add('stopsign', 23, 28); many('bench', [[21, 29], [48, 29]]); many('planter', [[8, 29], [13, 29], [40, 29], [54, 29]]); add('poster', 39, 16); add('headline', 38, 20); add('bike', 37, 18);
  many('flowerpot', [[45, 24], [49, 24], [57, 24], [62, 24]]);
  // --- the Bund: railing, lamps, plane trees, benches, the steps down to the water
  for (i = 15; i < 30; i++) { add('rail', 70, i); } [63, 64, 68, 69].forEach(function (x) { add('rail', x, 29); }); add('steps', 65, 30);
  many('tree', [[64, 18], [64, 23]]); many('bench', [[65, 19], [65, 24]]); many('lamp', [[69, 16], [69, 20], [69, 24], [69, 28]]); many('planter', [[66, 16], [63, 27]]);
  add('ship', 71, 19); add('junk', 74, 25); add('sampan', 72, 16); add('sampan', 71, 28); add('sampan', 76, 29);
  // --- the lanes: the gate, washing, the tap, flower pots at the doors
  add('gate', 13, 33); many('poles', [[9, 37], [19, 37]]); add('tap', 6, 41); add('table', 4, 38); add('bike', 1, 38); add('tree', 1, 43);
  add('flowerpot', 7, 41); many('lamp', [[12, 37], [27, 37], [21, 43]]);
  add('stove', 21, 39); add('table', 19, 40, { noBlock: false }); add('mahjong', 25, 41); add('stove', 7, 39);
  // the festival in the lanes: green leaves on every door, baskets of rice dumplings, Mrs Zhou's table laid
  [3, 7, 11, 18, 22, 26].forEach(function (x) { onDays(festival, 'leaves', x, 34, { dy: 1, lift: 28 }); }); onDays(festival, 'leaves', 10, 41, { dy: 1, lift: 30 }); onDays(festival, 'leaves', 18, 41, { dy: 1, lift: 30 }); onDays(festival, 'leaves', 14, 40, { dy: 17, lift: 28 });
  [[3, 38], [8, 36], [33, 40], [38, 39], [38, 40], [34, 41]].forEach(function (q) { onDays(festival, 'zongzi', q[0], q[1]); });
  // --- the rank and the old lanes
  many('rickshaw', [[33, 31], [33, 33], [28, 34]]); add('planter', 28, 30); many('lamp', [[39, 36], [47, 36], [57, 36]]);
  add('table', 40, 37); add('cage', 42, 37); add('sacks', 32, 38); add('crates', 39, 40); add('barrow', 31, 42); add('news', 28, 40); add('sacks', 37, 43); add('stove', 34, 39); add('bike', 50, 36); add('flowerpot', 43, 35);
  // --- Shiliupu wharf: the Morning Star alongside, and what goes into her
  add('steamship', 62, 35); many('mooring', [[62, 40], [71, 40], [79, 40]]); many('ropes', [[63, 40], [70, 40], [51, 43]]); many('crates', [[74, 40], [76, 40], [40, 42]]); many('sacks', [[72, 40], [78, 43], [42, 43]]);
  add('barrow', 78, 42); add('trolley', 66, 43); many('lamp', [[58, 33], [61, 33], [58, 41], [70, 43], [76, 43]]); add('planter', 52, 41); for (i = 30; i < 33; i++) { add('rail', 61, i); } add('sampan', 56, 44);

  /* ---------- named areas and spots ---------- */
  var areas = [
    { id: 'station', name: 'North Station', x: 0, y: 0, w: 28, h: 15 }, { id: 'creek', name: 'Suzhou Creek', x: 28, y: 0, w: 22, h: 15 }, { id: 'garden', name: 'The Public Garden', x: 50, y: 0, w: 30, h: 15 },
    { id: 'paramount', name: 'The Paramount', x: 0, y: 15, w: 15, h: 15 }, { id: 'nanjing', name: 'Nanjing Road', x: 15, y: 15, w: 35, h: 15 }, { id: 'bund', name: 'The Bund', x: 50, y: 15, w: 30, h: 15 },
    { id: 'lanes', name: 'The Lanes', x: 0, y: 30, w: 28, h: 15 }, { id: 'oldlanes', name: 'The Old Lanes', x: 28, y: 30, w: 23, h: 15 }, { id: 'wharf', name: 'Shiliupu Wharf', x: 51, y: 30, w: 29, h: 15 }];
  function boards() {// the headline board: ordinary June news, all month
    var d = day(); return d < 13 ? 'The front page is about the price of rice. It is up again.' : d === 13 ? 'The front page says: Dragon boats on the creek today!' : d < 22 ? 'The front page is about the heat. Drink more water, it says.' : d < 26 ? 'A film star is getting married. Her dress is on the front page.' : 'The heat, the price of rice, and a big wedding. An ordinary summer.';
  }
  var spots = [
    { id: 'bench', name: 'The bench', x: 16, y: 10, w: 2, h: 1, act: 1, say: 'This is the bench. My bag was here, next to me.' },
    { id: 'tramstop', name: 'Tram stop', x: 18, y: 11, w: 3, h: 1, act: 1, say: 'The tram goes to Nanjing Road. The next one comes in ten minutes.' },
    { id: 'headlines', name: 'Headline board', x: 21, y: 9, w: 2, h: 1, act: 1, get say() { return boards(); } },
    { id: 'gardenbridge', name: 'Garden Bridge', x: 65, y: 12, w: 6, h: 2 },
    { id: 'creekbank', name: 'Creek bank', x: 40, y: 5, w: 10, h: 2 },
    { id: 'bandstand', name: 'Bandstand', x: 52, y: 8, w: 6, h: 1, act: 1, say: 'Six chairs and a piano. The band plays here on Sundays.' },
    { id: 'dancefloor', name: 'Dance floor', x: 3, y: 24, w: 1, h: 1, act: 1, say: 'I can hear the band from here. My feet are moving already.' },
    { id: 'roofdoor', name: 'Roof door', x: 37, y: 22, w: 1, h: 1, act: 1, say: 'These stairs go up to the roof, and to the big sign.' },
    { id: 'steps', name: 'Stone steps', x: 65, y: 28, w: 3, h: 1, act: 1, say: 'A paper on the wall says: No ferry this week. The river is too full of ships.' },
    { id: 'zhoutable', name: "Mrs Zhou's table", x: 4, y: 38, w: 2, h: 1, act: 1, get say() { return festival() ? 'Six bowls, a basket of rice dumplings, and one empty chair.' : "Mrs Zhou's table. There is always tea on it."; } },
    { id: 'galley', name: 'Galley door', x: 68, y: 40, w: 1, h: 1, act: 1, say: 'The kitchen of the Morning Star. It smells of rice and onions.' }
  ].concat(doors);

  /* ---------- people in the street ----------
     Those who work inside (Mr Gu, Mr Ma, Miss Bai, Mr Qian, Little Six) are in their rooms; on day 30 they come to the wharf.
     at: [x, y], or a function of the day that returns one, or null when they are not out today. */
  var people = [], CAST = (window.SH && SH.cast) || {};
  function who(id, at, dir, say, o) {
    var pos = function () { return typeof at === 'function' ? at(day()) : at; };
    var q = Object.assign({ id: id, who: id, voice: id, name: (CAST[id] || {}).name || 'Hello', dir: dir, say: say, when: function () { return !!pos(); } }, o || {});
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } });
    Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    people.push(q); return q;
  }
  function last(x, y) { return function (d) { return d === 30 ? [x, y] : null; }; }
  who('shqiao', function (d) { return d === 1 ? [60, 43] : null; }, 'up', ['This is the end of my river. After this it is the sea.', 'Ask for the steamer, not the train.', 'Look at all these ships! My boat feels very small today.', 'I go home in the morning. The river only takes me one way.']);
  who('shtony', [10, 10], 'down', ['Careful, miss! These cases are heavy.', 'I see everybody who comes through this door.', 'The Hangzhou train comes in at twelve. Then nobody can move in here!', 'Do you need help with your bags? Oh. You have no bags.']);
  who('shding', [27, 10], 'down', ['Papers! Morning papers!', 'I sit opposite the station all day. I see everything.', 'You can read the front page for free. Page two costs money.', "It's so hot today. Even the news is slow."]);
  who('shtram', [21, 11], 'down', ['The next tram comes in ten minutes.', 'Nanjing Road? Yes, get on here.', 'Hold on tight at the corner, please.', "No, you can't ride on the back. It's not safe!"]);
  who('shpolice', [71, 13], 'left', ['Trams only on this side, miss. Please go back.', 'The bridge is for trams this week. They are painting the path.', "Enjoy the view. But don't stand on the rails!"]);
  who('shbao', [55, 9], 'down', ['We play here on Sundays. Come and listen!', 'One, two, three, four. No, no. Again!', 'The Paramount is open again, so we have work. I am a happy man.', 'Do you dance? Everybody can dance a little.']);
  who('shdoor', [7, 24], 'down', ['Good evening, miss. Welcome to the Paramount.', 'The band starts at eight.', "That's a nice uniform. Do you work at the Sun?", 'Miss Bai sings tonight. Every seat is full.']);
  who('shflower', [15, 24], 'down', ['Fresh flowers! They came in this morning.', 'White ones for your hair? They smell lovely.', 'A small boy carries my flowers to the Paramount every evening.', 'Put them in water, and they stay fresh for a week.']);
  who('shclerk', [23, 24], 'down', ['Welcome to the Sun, miss! Come in, it is cool inside.', 'We have soap, towels, pens and paper. What do you need?', 'Try the moving stairs! Everybody screams the first time.', "I stand here all day. My feet hurt, but don't tell Mr Ma."]);
  who('shpearl', [36, 24], 'down', ['Going up? I only came out for some air.', 'First floor, second floor, third floor. I say it in my sleep!', 'The ice rink is on the fifth floor. It is lovely and cold up there.', 'I know every face in this store.']);
  who('shahfu', [32, 34], 'left', ['Where to, miss? Sit down, sit down!', 'I know every road in this city, and every short cut.', "Don't talk to me on the bridge. I need my breath!", 'My legs are tired, but my hat is new. Do you like it?']);
  who('shzhou', function () { return festival() ? [6, 38] : [8, 36]; }, 'down', ['You are up early! Have you eaten?', 'Your door is this one, next to mine. Tell your man again.', 'Does he always walk that fast the wrong way?', 'I know everybody in this lane. Ask me anything.', 'My sister lives in the country. It is too quiet there for me.']);
  who('shtang', [8, 42], 'down', ['Hot water! Bring your kettle, dear.', 'Careful, it is very hot.', 'Your young man carries my kettles. He never says a word!', 'Somebody is always running up and down those stairs.']);
  who('shwen', [25, 39], 'down', ['Sit down, sit down! One bowl or two?', 'My soup cooks all night. That is the secret.', 'Two bowls again? There is only one of you!', 'We play mahjong here after eight. Mrs Zhou always wins.']);
  who('shshum', [20, 42], 'down', ['Stand still, please. Oh, sorry. I say that to everybody.', 'I can make you a dress by Friday.', 'You lost a button? I have a thousand buttons.', 'The light is better out here, so I sew in the lane.']);
  who('shboss', [61, 35], 'left', ['Mind your back! Boxes coming through!', 'Your man is strong. He never talks, but he is strong.', 'Work finishes at six. You can wait for him here.', 'This one goes to the Morning Star. No, not that one!']);
  who('shho', [53, 42], 'down', ['Good morning. Tickets are inside.', 'The Morning Star sails on the thirtieth.', 'Two tickets? Bring the money, and I write your names.', 'Please make one line. One line, please!']);
  who('shcook', [69, 41], 'down', ['Rice, onions, more rice. A ship is always hungry.', 'I need a boy who can carry. Do you know one?', "Don't stand there, you smell the soup and then you want some!", 'Two hundred people for dinner, and one cook. Me.']);
  who('shyi', function (d) { return d === 30 ? [72, 43] : d > 20 ? [6, 43] : null; }, 'down', ['Six says hello.', "I can read this sign. It says HOT WATER.", 'I look after the little ones. I am eight.']);
  who('sher', last(73, 43), 'down', ['Is that our boat? It is so big!', 'I am seven. I am not scared.', 'Which window is ours?']);
  who('shsan', function (d) { return d === 30 ? [74, 43] : d > 20 ? [3, 42] : null; }, 'right', ["I am five. How old are you?", 'We are playing shop. Do you want to buy a stone?', 'Your photo man looks nice.']);
  who('shsi', function (d) { return d === 30 ? [75, 43] : d > 20 ? [4, 42] : null; }, 'left', ['Hello!', 'I have a stone. It is my best one.', 'Up! Carry me up!']);
  who('shsix', last(71, 43), 'down', ['One, two, three, four sisters. All here.', 'I am not scared. Are you scared?', 'I carry the rice, and the cook gives me soup.']);
  who('shbai', last(66, 42), 'down', ['These are my nieces. They carry my flowers.', 'I have never been on a ship. Do I look all right?', 'The Paramount can do without me for one summer.']);

  /* ---------- town life (js/alive.js) ---------- */
  var alive = {
    lamps: [],   // June's own lamps (sh-lamp) carry their light with them: places/shanghai-props.js
    benches: [], board: null, flowers: [], fountain: null, walkers: {},
    secrets: [
      { id: 'cage', x: 58, y: 9, r: 20, say: 'Hello, little bird!', sound: 'chirp' },
      { id: 'cage2', x: 42, y: 37, r: 20, say: 'What a beautiful song.', sound: 'chirp' },
      { id: 'mahjong', x: 26, y: 42, r: 22, say: 'Mrs Zhou has all the good ones.' },
      { id: 'clock', x: 17, y: 9, r: 16, say: 'Tick, tock. The station clock is never late.' },
      { id: 'tap', x: 6, y: 41, r: 18, say: 'The water is so cold!', sound: 'splash' },
      { id: 'poster', x: 9, y: 22, r: 18, say: 'Miss Bai, every night at eight!', sound: 'page' },
      { id: 'tree', x: 65, y: 18, r: 20, say: 'It is cool under the trees.', anim: 'leaves', sound: 'leaves' },
      { id: 'rail', x: 69, y: 22, r: 18, say: 'One, two, three. I can count nine ships.' },
      { id: 'sampan', x: 44, y: 6, r: 20, say: 'A family lives on that boat.', sound: 'splash' },
      { id: 'cat', r: 18 }],
    strangers: [
      { id: 's1', art: 'shman1', quiet: true, speed: 26, path: [[7, 25], [20, 25, 2], [36, 25, 3], [20, 25]] },
      { id: 's2', art: 'shlady1', quiet: true, speed: 20, path: [[57, 25], [46, 25, 3], [40, 25, 2], [52, 25, 2]] },
      { id: 's3', art: 'shlady2', quiet: true, speed: 22, path: [[5, 28], [22, 28, 2], [58, 28, 3], [36, 28]] },
      { id: 's4', art: 'shman2', quiet: true, speed: 16, path: [[67, 17, 3], [67, 27, 5], [68, 21, 2]] },
      { id: 's5', art: 'shlady3', quiet: true, speed: 16, path: [[51, 10], [61, 10, 4], [62, 7, 4], [61, 10]] },
      { id: 's6', art: 'shboy1', quiet: true, speed: 40, path: [[5, 36], [27, 36, 1], [30, 37, 2], [27, 36]] },
      { id: 's7', art: 'shman3', quiet: true, speed: 24, path: [[59, 31], [59, 42, 2], [71, 42, 4], [59, 42]] },
      { id: 's8', art: 'shboy2', quiet: true, speed: 34, path: [[12, 11], [4, 11, 2], [13, 11], [13, 9, 5, 'in']] },
      { id: 's9', art: 'shlady1', quiet: true, speed: 20, path: [[30, 41, 3], [38, 41, 4], [35, 36], [54, 36, 3], [35, 36]] },
      { id: 's10', art: 'shman2', quiet: true, speed: 24, path: [[38, 15], [38, 25, 2], [38, 15], [44, 10, 3]] }],
    cats: [[5, 36], [24, 41, 'sleep'], [31, 36], [53, 42, 'sleep'], [47, 6], [66, 26, 'right'], [40, 38, 'sleep'], [11, 20], [60, 9], [3, 43, 'sleep']]
  };

  Places.add({
    id: 'shanghai', beyond: '#5a5048', title: 'Shanghai, 1937', month: 6, until: 6, W: W, H: H, ground: g, paved: '.arptqv', areas: areas, B: B, things: T, people: people, exits: [], spots: spots,
    start: { tx: 59, ty: 42 }, busStop: { tx: 31, ty: 35 },
    lost: [[14, 11], [35, 10], [46, 9], [54, 10], [10, 25], [42, 28], [68, 26], [14, 36], [37, 41], [64, 42]],
    crossings: [], alive: alive, art: { home: null },   // January's painted house has the same id: here home is a lane house
    // His evenings (ui/parts/pickup.js): where he waits, in tiles; with: where the person beside him stands
    wait: {
      board: { where: 'the North Station', tx: 12, ty: 10, with: { tx: 10, ty: 10 } },
      wronglane: { where: 'the wrong lane', tx: 17, ty: 43 },
      tramstop: { where: 'the tram stop', tx: 18, ty: 10, with: { tx: 21, ty: 11 } },
      sun: { where: 'the Sun', tx: 28, ty: 24, with: { tx: 23, ty: 24 } },
      bridge: { where: 'the Garden Bridge', tx: 68, ty: 13 },
      news: { where: 'the newsstand', tx: 23, ty: 11, with: { tx: 26, ty: 10 } },
      gpo: { where: 'the post office', tx: 34, ty: 9 },
      water: { where: 'the hot-water shop', tx: 11, ty: 43, with: { tx: 8, ty: 42 } },
      wharfgate: { where: 'the wharf gate', tx: 59, ty: 35, with: { tx: 61, ty: 35 } },
      wonton: { where: "Uncle Wen's stall", tx: 22, ty: 41, with: { tx: 25, ty: 39 } },
      bench: { where: 'the station bench', tx: 15, ty: 11 },
      creek: { where: 'the creek', tx: 44, ty: 6 },
      window: { where: 'our lane', tx: 2, ty: 36 },
      paramount: { where: 'the Paramount', tx: 4, ty: 25, with: { tx: 7, ty: 24 } },
      waterback: { where: 'the back of the hot-water shop', tx: 13, ty: 43 },
      atticstairs: { where: 'the attic stairs', tx: 15, ty: 43, with: { tx: 13, ty: 43 } },
      customs: { where: 'the big clock', tx: 60, ty: 25 },
      steamerline: { where: 'the steamer office', tx: 56, ty: 42, with: { tx: 53, ty: 42 } },
      pawn: { where: 'the pawnshop', tx: 46, ty: 36 },
      wharfside: { where: 'the wharf', tx: 62, ty: 42, with: { tx: 61, ty: 35 } },
      galley: { where: 'the ship', tx: 67, ty: 41, with: { tx: 69, ty: 41 } },
      rail: { where: 'the Morning Star', tx: 65, ty: 41 }
    },
    city: { x: 0.5, y: 0.5 }
  });

  // Old Street's little changes (lanterns, a fountain, Lumi's new sign: DATA.TOWN.changes) stay on Old Street
  var TW = window.DATA && DATA.TOWN;
  if (TW && !TW.june) { var changes = TW.changes; TW.june = 1; Object.defineProperty(TW, 'changes', { configurable: true, enumerable: true, get: function () { return window.Town && Town.place === 'shanghai' ? [] : changes; }, set: function (v) { changes = v; } }); }

  /* ---------- the full map screen and the small one (ui/parts/townmap.js, minimap.js) ----------
     They know only the first year's ground letters and buildings, so June hands them its own: each letter as its nearest, the
     June buildings' pictures shrunk by a whole number, and the ship, the bridge and the bandstand drawn like buildings. */
  var LIKE = { m: 'W', z: 'w', q: 'a', y: '=', v: 'r' }, ICONS = {}, QUIET = /^(door-lane\d|dancefloor|roofdoor|headlines|bench|zhoutable)$/;
  var SIGHTS = [['truss', 'Garden Bridge', 65, 11, 8, 1, 'truss'], ['truss2', 'Garden Bridge', 73, 11, 7, 1, 'truss'], ['bandstand', 'Bandstand', 52, 5, 6, 4, 'bandstand'], ['farship', 'A big ship', 71, 19, 9, 3, 'ship'], ['junk', 'A junk', 74, 25, 5, 2, 'junk'],
    ['morningstar', 'The Morning Star', 62, 35, 18, 5, 'steamship']].map(function (q) { return { id: 'sight-' + q[0], name: q[1], x: q[2], y: q[3], w: q[4], h: q[5], dx: q[0] === 'morningstar' ? 65 : q[2], dy: q[3] + q[5], pic: q[6] }; });
  function source(b) {// [picture, left, top, width, height] of a building or a sight, in the picture's own pixels
    if (b.pic) { var im0 = window.View && View.img('assets/world/june-prop-' + b.pic + '.png'); return im0 ? [im0, 0, 0, im0.naturalWidth, im0.naturalHeight] : null; }
    var k = String(b.kind || '').slice(3), A = window.SH && SH.art, z = A && A.sizes && A.sizes[k], im = z && window.View && View.img('assets/world/june-bld-' + k + '.png');
    return im ? [im, 0, A.row(k, b) * z.h, z.w, z.h] : null;
  }
  function icon(id, f) {
    var key = id + '/' + f, b = ICONS[key] ? null : B.concat(SIGHTS).filter(function (q) { return q.id === id; })[0], q = b && source(b), c, x; if (!q) { return ICONS[key] || null; }
    c = document.createElement('canvas'); c.width = Math.round(q[3] / f); c.height = Math.round(q[4] / f); x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(q[0], q[1], q[2], q[3], q[4], 0, 0, c.width, c.height); return (ICONS[key] = c);
  }
  function mapLetters() {
    var M = window.TownMap; if (!M || !M.place || M.june) { return; } var place0 = M.place, bld0 = M.bldPic, pic0 = M.pic; M.june = 1;
    var here = function () { return window.Town && Town.place === 'shanghai'; };
    M.place = function () {
      var p = place0.apply(this, arguments), t = p.tile; if (p.id !== 'shanghai') { return p; }
      p.mapWater = ['#907861', '#b89a72', '#74604c', '#d8c4a0']; p.tile = function (x, y) { var k = t(x, y); return LIKE[k] || k; }; p.B = p.B.concat(SIGHTS);
      p.things = p.things.map(function (o) { return o.p === 'sh-tree' ? { p: 'tree', x: o.x + 0.5, y: o.y } : o; });
      p.spots = p.spots.map(function (s) { return QUIET.test(s.id) ? Object.assign({}, s, { name: '' }) : s; }); return p;
    };
    if (bld0) { M.bldPic = function (b) { return here() ? 'june:' + b.id : bld0.apply(this, arguments); }; }
    if (pic0) { M.pic = function (n, f) { return String(n).slice(0, 5) === 'june:' ? icon(n.slice(5), f) : pic0.apply(this, arguments); }; }
    B.concat(SIGHTS).forEach(source);   // ask for the pictures early, so the map has them when it opens
  }
  if (document.readyState === 'complete') { mapLetters(); } else { window.addEventListener('load', mapLetters); }
})();

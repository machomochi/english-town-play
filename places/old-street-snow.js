/* EnglishTown: December's Old Street under snow (plans/12-december/map.md, build-notes.md section 3).
   The same street as January, walked again a year later: a deep copy of old-town.js made here at load time. Nothing in January's
   file is touched and nothing in the copy is moved. New on it: the English school on the empty lot, the Christmas market, the
   countdown clock, the snowman, the bus shelter, and a snow bank with a board at every closed way out.
   The white ground, the snow on the roofs, the light, the falling snow and what changes from day to day: places/snow.js.
   Pictures: tools/draft/dec/. Shape of this file: places.js. Loaded in December only (levels/later.js). Plain script. */
(function () {
  'use strict';
  var J = window.Places && Places.get('old-town'); if (!J || !window.Props) { return; }
  var ID = 'old-street-snow';
  function copy(v) { var o, k; if (Array.isArray(v)) { return v.map(copy); } if (v && typeof v === 'object') { o = {}; for (k in v) { if (typeof v[k] !== 'function') { o[k] = copy(v[k]); } } return o; } return v; }
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function day() { return +(window.Snow && Snow.today) || +save().day || 1; }

  /* ---------- the ground: January's letters; the lot has a floor under the new school ---------- */
  var W = J.W, H = J.H, g = Places.grid(W, H, 'g'), x, y;
  for (y = 0; y < H; y++) { for (x = 0; x < W; x++) { g.set(x, y, J.tile(x, y)); } }

  /* ---------- buildings: all of January's, and the English school ---------- */
  var B = copy(J.B), art = copy(J.art), name = {
    school: 'The children are building a snowman. Nobody is learning anything today!', stationery: 'Hi! We have cards, ribbon and paper stars.', bookshop: 'Come in, dear, come in. Bring some of that cold in with you.',
    laundromat: "Hi! It's the warmest shop on the street. Stay as long as you like.", temple: 'Welcome. The candles are lit. Sit down where it is warm.', farmhouse: "Hello! The hens don't like the snow one bit.",
    bakery: 'Good morning! Did you see the star in my window? I made it myself.', barber: "Hello! Not too short in this weather, I think.", flowers: 'Hi! Flowers in the snow. People think I am crazy.',
    noodles: 'Come in, come in, and shut the door! The soup is hot.', tailor: 'Hello! Is that coat warm enough?', fish: "Fresh fish! I don't even need the ice today!", shoes: 'Hello! Are your feet dry?', boathut: "Hi! No boats today. Just me and a cup of tea."
  };
  B.forEach(function (b) { if (name[b.id]) { b.say = name[b.id]; } });
  B.push({ id: 'office', name: 'English School', kind: 'school', x: 42, y: 12, w: 7, h: 3, dx: 45, dy: 15, wall: '#f2e6c8', band: '#3d6895', roof: '#3d4f6e', open: 1, word: 'English School', npc: 'look-2', who: 'Miss Chen', voice: 'chen', say: 'Good morning! Hang your coat up. There is tea.', place: ID });
  art.office = { door: 108, board: [46, 16, 124, 17], text: 'ENGLISH SCHOOL' };

  /* ---------- things ---------- */
  var gone = { 'washing': 1, 'ferry': 1, 'sign-ferry': 1, 'sign-soon': 1, 'barrier': 1 };
  var T = copy(J.things).filter(function (t) { return !gone[t.p] && !(t.x >= 42 && t.x < 49 && t.y >= 12 && t.y < 15); });
  function add(p, tx, ty, o) { var q = Object.assign({ p: p, x: tx, y: ty }, o || {}); T.push(q); return q; }
  // a thing that is there only on some days: on the others it has no picture and doesn't block her (snow.js lays the town out again when the day turns)
  function when(on, p, tx, ty, o) { var q = add(p, tx, ty, o); Object.defineProperty(q, 'p', { enumerable: true, get: function () { return on() ? p : 'dec-none'; } }); return q; }
  function market() { return day() >= 10; }
  function eve() { return day() >= 30; }
  function train() { return !!(window.Snow && Snow.train && Snow.train()); }
  T.forEach(function (t) { if (t.p === 'bus') { Object.defineProperty(t, 'p', { enumerable: true, get: function () { return train() ? 'dec-none' : 'bus'; } }); } });
  // the bus stop: a shelter, a snowman with a traffic cone for a hat (up on the grass, or the parked bus hides him and whoever stands with him), and on the first day the train
  add('dec-shelter', 68, 19); add('dec-snowman', 66, 15); when(train, 'dec-train', 53, 22);
  // the market: three stalls in the square, three across the way, all facing her; lights in the banyan tree (snow.js)
  [[37, 27, 1], [39, 27, 2], [42, 27, 3], [39, 31, 2], [42, 31, 1], [45, 31, 3]].forEach(function (q) { when(market, 'dec-stall-' + q[2], q[0], q[1]); });
  when(function () { return day() === 24; }, 'dec-suitcase', 74, 21); [[75, 21]].forEach(function (q) { when(function () { return day() === 24; }, 'dec-suitcase', q[0], q[1]); });   // the big bags wait at the bus stop until the evening
  // the countdown clock: in the square; on New Year's Eve it stands under the wish tree
  when(function () { return !eve(); }, 'dec-clock', 40, 25); when(eve, 'dec-clock', 49, 9, { mid: 1 });
  [2, 5, 8, 11].forEach(function (q) { when(eve, 'dec-lanterns', 38, q); }); when(eve, 'dec-barge', 64, 42);
  // the ways out: a bank of snow and a plain board
  [['west', 0, 20, 4], ['east', W - 1, 20, 4]].forEach(function (q) { for (var i = 0; i < q[3]; i++) { add('dec-bank-v', q[1], q[2] + i, { v: 0, n: i }); } });
  add('dec-bank', 39, 1); add('dec-bank', 17, 1); add('dec-bank', 62, 41); [[1, 19, 'SEE YOU', 'IN SPRING'], [W - 2, 19, 'ROAD', 'CLOSED'], [38, 2, 'SEE YOU', 'IN SPRING'], [19, 2, 'ROAD', 'CLOSED'], [61, 40, 'NO FERRY', 'IN WINTER']].forEach(function (q) { add('dec-board', q[0], q[1], { words: [q[2], q[3]] }); });

  /* ---------- the ways out ---------- */
  var why = { west: "It's all snow from here. The board says: See you in spring.", east: 'The road is closed for the snow until New Year.', north: 'The gate is snowed in. The board says: See you in spring.', 'school-top': 'Nobody has cleared this road. It can wait until spring.', ferry: 'No ferry in winter.' };
  var exits = copy(J.exits); exits.forEach(function (e) { e.closed = why[e.id] || e.closed; e.month = 99; e.barrier = false; e.to = ''; });

  /* ---------- spots ---------- */
  var spots = copy(J.spots).filter(function (s) { return s.id !== 'lot'; });
  function spot(id, title, tx, ty, w, h, say) { var q = { id: id, name: title, x: tx, y: ty, w: w, h: h }; if (say) { q.act = 1; if (typeof say === 'function') { Object.defineProperty(q, 'say', { enumerable: true, get: say }); } else { q.say = say; } } spots.push(q); return q; }
  spot('lot', 'English School', 42, 12, 7, 3);
  spot('xmas', 'Christmas market', 37, 26, 9, 6);
  spot('snowman', 'Snowman', 66, 16, 1, 1, "Somebody's uncle built him. The traffic cone is his favourite hat.");
  var clock = spot('clock', 'Countdown clock', 40, 26, 2, 1, function () { var n = 31 - day(); return n > 1 ? n + ' days to New Year.' : 'New Year is tonight!'; });
  Object.defineProperty(clock, 'x', { enumerable: true, get: function () { return eve() ? 49 : 40; } }); Object.defineProperty(clock, 'y', { enumerable: true, get: function () { return eve() ? 10 : 26; } });

  /* ---------- people outdoors ----------
     at: [x, y] or a function that returns one or null. Those who aren't there today stand off the map. */
  var people = [];
  function sheet(want, base) { var A = window.Actors && Actors.WHO; return want && window.View && A && A[want] && View.img('assets/characters/char-' + want + '-walk.png') ? want : base; }
  function who(id, want, base, title, at, dir, say, o) {
    var pos = function () { return typeof at === 'function' ? at() : at; }, q = Object.assign({ id: id, name: title, dir: dir, say: say }, o || {});
    Object.defineProperty(q, 'who', { enumerable: true, get: function () { return sheet(want, base); } });
    Object.defineProperty(q, 'when', { value: function () { return !!pos(); } });
    Object.defineProperty(q, 'x', { enumerable: true, get: function () { return (pos() || [-99, -99])[0]; } }); Object.defineProperty(q, 'y', { enumerable: true, get: function () { return (pos() || [-99, -99])[1]; } });
    people.push(q); return q;
  }
  who('lau', 'lau-winter', 'passer-lee', 'Grandpa Lau', [36, 18], 'down', ['Sit down, sit down. The snow is good for old stories.', 'I have seen sixty winters under this tree.']);
  who('fong', 'fong-winter', 'grandma', 'Auntie Fong', [15, 31], 'down', ['Cold? This is not cold! Sit with me.', 'Have you eaten yet? You look cold.']);
  who('jo-xmas', 'jo-winter', 'jo', 'Farmer Jo', function () { return market() ? [41, 28] : null; }, 'down', ["Merry Christmas! Look at everything. Touch nothing. I'm joking!", 'My apples are cold, and they are sweeter for it.'], { shop: 'xmas', voice: 'jo' });
  who('jo', 'jo-winter', 'jo', 'Farmer Jo', function () { return market() ? null : [60, 10]; }, 'down', ["Good morning! I can't find my field. It was here yesterday.", 'The hens are staying in bed today.']);
  who('laowu-hill', 'lao-wu', 'passer-bo', 'Lao Wu', function () { return day() === 28 ? [74, 4] : null; }, 'down', ["Look up! It's flying! Dad's kite is flying!"], { shop: 'hill', voice: 'laowu' });
  who('ho', 'ho-winter', 'look-10', 'Mr Ho', function () { return train() ? [51, 20] : [54, 20]; }, 'down', ['Oranges for New Year. Everybody wants oranges!', 'Mind the ice there. I found it with my foot.']);
  who('wu', 'wu-winter', 'wu', 'Mr Wu', [43, 18], 'down', ['We play cards in the snow now. My hands are ice!', 'Chess is slower in winter. Everything is slower in winter.']);
  // Mei: at the signs by the bus stop on her first morning; next to Uncle Wong on days 7 and 19, and next to Lily on days 8 and 29
  function at(d, v) { var s = window.ET && ET.S && ET.S(); return !!s && !s.free && day() === d && (s.visit | 0) === v; }
  who('mei-out', 'mei', 'mei', 'Mei', function () { return at(1, 0) ? [76, 20] : at(7, 2) || at(19, 1) ? [75, 20] : at(8, 2) || at(29, 2) ? [34, 20] : null; }, 'left', ['Bus? ...Sorry.', 'Hand out. Bus stops!', 'My wish is ready!', 'Bus stop. Road closed. I can read everything!'], { voice: 'mei' });
  (function (m, all) { Object.defineProperty(m, 'dir', { enumerable: true, get: function () { return day() === 1 ? 'right' : 'left'; } }); Object.defineProperty(m, 'say', { enumerable: true, get: function () { return [all[day() === 1 ? 0 : day() === 7 ? 1 : day() === 19 ? 3 : 2]]; } }); })(people[people.length - 1], people[people.length - 1].say);
  who('snowkid', 'lao-wu-friend', 'passer-bo', 'Bo', [67, 16], 'left', ["He's bigger than my dad!", 'Uncle Wong wants his cone back. Ssh.']);
  /* Her family outdoors, on the visit where they talk to her there: 'day.visit': [who, x, y, looking where]. Not whole tiles, so they never shut
     a door or a path. A tap on any of them starts that visit (Visits.person, below), as a tap on the keeper does. */
  var OUTDOORS = {
    '24.0': [['mum', 74.7, 20, 'left'], ['yi', 75.8, 19.9, 'left'], ['er', 76.9, 19.9, 'left'], ['san', 77.9, 19.9, 'left'], ['wu', 76.2, 20.9, 'left'], ['si', 77.3, 20.9, 'left']],
    '24.2': [['er', 43.6, 29.2, 'left'], ['yi', 44.8, 29.5, 'left'], ['mum', 46, 29.2, 'left'], ['si', 39.4, 29.2, 'right'], ['wu', 38.3, 29.5, 'right']],
    '25.0': [['er', 43.6, 29.2, 'left'], ['yi', 44.8, 29.5, 'left'], ['san', 39.2, 29.2, 'right']],
    '27.1': [['er', 30.8, 20.2, 'right'], ['mum', 56.1, 40.1, 'left'], ['him', 55, 40.1, 'right']], '27.2': [['mum', 56.1, 40.1, 'left'], ['him', 55, 40.1, 'right']],
    '28.2': [['him', 72.4, 4.2, 'left'], ['san', 76.6, 4.2, 'left'], ['si', 75.4, 4.2, 'left']], '29.0': [['mum', 43.4, 29.2, 'left']], '29.2': [['er', 30.8, 20.2, 'right']]
  };
  function now(t) { var s = window.ET && ET.S && ET.S(); return s && s.phase === 'tasks' && !s.free && t[day() + '.' + (s.visit | 0)]; }
  [['him', 'him', 'Daniel', 'bf', ["Oh! Hello! We came to look at the sea. It's a very good sea."]], ['mum', 'mum', 'Mum', 'mother', ["The weather, dear. We're only talking about the weather.", "Go on, go on! We'll be home before dark."]], ['yi', 'lao-yi', 'Lao Yi', 'laoyi', ['Is your coat warm enough? Show me.']], ['er', 'lao-er', 'Lao Er', 'laoer', ['I love it here. I love all of it!']],
    ['san', 'lao-san', 'Lao San', 'laosan', ["Keep walking! You're in my film."]], ['si', 'lao-si', 'Lao Si', 'laosi', ["I'm not hungry. I'm only looking."]], ['wu', 'lao-wu', 'Lao Wu', 'laowu', ['Which way is the sea?']]].forEach(function (f) {
    function here() { return (now(OUTDOORS) || []).filter(function (q) { return q[0] === f[0]; })[0]; }
    var q = who('fam-' + f[0], f[0] === 'him' ? 'him' : f[1] + '-winter', f[1], f[2], function () { var h = here(); return h ? [h[1], h[2]] : null; }, 'left', f[4], { voice: f[3], family: 1 });
    Object.defineProperty(q, 'dir', { enumerable: true, get: function () { var h = here(); return h ? h[3] : 'left'; } });
  });
  if (window.Visits && Visits.person) { var chat = Visits.person; Visits.person = function (q) { var t = q && q.family && window.ET && ET.quest && ET.quest().target; return /^(bus|xmas|street|hill)$/.test(t || '') && !(day() === 27 && q.x > 50) ? ET.counter(t) : chat.apply(this, arguments); }; }
  // Day 28: Daniel flies the red kite the way her father did, his far arm up with the reel in it; when he isn't there, Lao Wu has the string.
  // hand: from the feet, in pixels. Nobody may stand to the left of whoever holds it: the string goes up that way (snow.js, sky).
  {
    (window.Snow = window.Snow || {}).KITE = function () { var s = window.ET && ET.S && ET.S(), him = (now(OUTDOORS) || []).filter(function (q) { return q[0] === 'him'; })[0]; return !s || day() !== 28 || (s.visit | 0) < 2 ? null : him ? { x: him[1], y: him[2], hand: [-14, -39] } : { x: 74, y: 4, hand: [-9, -17] }; };
    Snow.kiteArm = function (c) {
      function b(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
      [[-6, -34], [-7, -35], [-8, -36], [-9, -36], [-10, -37], [-11, -37]].forEach(function (q) { b(q[0] - 1, q[1] - 1, 4, 6, '#0d1115'); });
      [[-5, -33], [-6, -34], [-7, -35], [-8, -36], [-9, -36], [-10, -37]].forEach(function (q) { b(q[0], q[1], 2, 4, '#223454'); });
      b(-15, -39, 4, 5, '#0d1115'); b(-14, -38, 3, 3, '#eca97c'); b(-16, -42, 3, 7, '#3a1a20'); b(-15, -41, 1, 5, '#c98a4a');
    };
    people.filter(function (q) { return q.id === 'fam-him'; })[0].after = function (c, f) { if (day() === 28 && f.kind === 'walk') { Snow.kiteArm(c); } };
  }
  // Lao San films the snow and the snowman from day 24, whenever she isn't indoors with the others (jobs/december.js, IN)
  var OUT = { 24: [2], 25: [1, 2], 26: [0], 27: [0, 1, 2, 3], 28: [1], 29: [0, 1, 2, 3], 30: [0, 1, 2, 3] };
  who('san-out', 'lao-san-winter', 'lao-san', 'Lao San', function () { var s = window.ET && ET.S && ET.S(); return s && (OUT[day()] || []).indexOf(Math.min(3, s.visit | 0)) >= 0 ? [64, 16] : null; }, 'right', ["I've got forty-six videos of snow. Do you want to see them?", 'Everybody at home wants to see the snow. Say hello!'], { voice: 'laosan' });

  /* ---------- life in the street ---------- */
  var alive = copy(J.alive);
  alive.lamps = alive.lamps.map(function (l) { return l[0] === 45 && l[1] === 15 ? [42, 15] : l; });
  alive.benches = alive.benches.filter(function (b) { return b[1] !== 26; }); [[37, 26], [42, 26]].forEach(function (b) { when(function () { return !market(); }, 'bench', b[0], b[1]); });
  alive.flowers = []; alive.fireflies = [];
  alive.cats = [[35, 31, 'sleep'], [28, 26, 'right'], [36, 30], [24, 26, 'sleep'], [10, 31], [34, 33, 'sleep']];
  alive.secrets = alive.secrets.filter(function (s) { return !/^flowers/.test(s.id); });
  // fewer strangers than in January, and nobody hurries: two of them only on the busy days
  alive.strangers = alive.strangers.filter(function (s) { return /^s[1-7]$/.test(s.id); }); alive.strangers.forEach(function (s) { s.speed = Math.round(s.speed * 0.85); if (s.id === 's4') { s.path = [[36, 16, 6], [44, 16], [46, 25, 5], [46, 29, 8], [36, 29, 4], [35, 20]]; } s.path = s.path.map(function (q) { return q[0] === 46 && q[1] === 23 ? [47, 23].concat(q.slice(2)) : q; }); });

  /* ---------- where he waits ---------- */
  var wait = copy(J.wait);
  Object.assign(wait, { lookout: { where: 'the lookout', tx: 75, ty: 3, with: { tx: 73, ty: 3 } }, market: { where: 'the Christmas market', tx: 41, ty: 29, with: { tx: 39, ty: 29 } }, 'sea-bench': { where: 'the sea-view bench', tx: 55, ty: 40, with: { tx: 58, ty: 40 } } });
  wait['wish-tree'] = { where: (wait['wish-tree'] || {}).where || 'the wish tree', tx: 51, ty: 10, with: { tx: 49, ty: 10 } };
  if (wait['bus-stop']) { wait['bus-stop'].tx = 76; wait['bus-stop'].with = { tx: 75, ty: 20 }; }

  Places.add({
    id: ID, title: 'Old Street', month: 12, until: 12, beyond: '#394e77', W: W, H: H, ground: g, paved: J.paved, areas: copy(J.areas), B: B, things: T, people: people, exits: exits, spots: spots,
    start: copy(J.start), DRIVER: copy(J.DRIVER), BF: copy(J.BF), LILY: copy(J.LILY), lost: copy(J.lost), crossings: copy(J.crossings), alive: alive, art: art, busStop: copy(J.busStop), wait: wait, city: copy(J.city), snow: 1
  });

  /* ---------- inside the English school ---------- */
  var ROOM = window.Rooms && Rooms.ROOM;
  if (ROOM && !ROOM.office) {
    // Miss Chen by her desk; Eric and Sophie from day 3, Mei from day 4; on day 27 the party: lights, a table, and some of the thirty students
    var CLASS = [[1, { who: 'look-2', x: 112, y: 123, dir: 'down', turn: 'right', seed: 2 }], [3, { who: 'eric', x: 194, y: 130, dir: 'left', turn: 'down', seed: 5 }], [3, { who: 'sophie', x: 222, y: 134, dir: 'left', turn: 'down', seed: 8 }], [4, { who: 'mei', x: 274, y: 146, dir: 'left', turn: 'up', seed: 11 }]],
      PARTY = [{ who: 'student', x: 40, y: 146, dir: 'right', turn: 'down', seed: 3 }, { who: 'look-5', x: 66, y: 160, dir: 'up', turn: 'right', seed: 6 }, { who: 'look-7', x: 230, y: 164, dir: 'up', turn: 'left', seed: 9 }, { who: 'look-9', x: 282, y: 166, dir: 'up', turn: 'left', seed: 4 }],
      MOVED = { eric: [246, 130], sophie: [270, 138], mei: [296, 134] };   // beside the table, so the food is in sight
    var schoolDay = function () { var s = window.ET && ET.S && ET.S(); return s ? s.day | 0 : 1; }, party = function () { return schoolDay() === 27; };
    var office = ROOM.office = { pic: 'assets/world/bg-classroom.png', scale: 1.6, npc: 'look-2', floor: [10, 118, 312, 179], talk: [84, 118, 146, 148], arrow: [112, 74], december: 1,
      draw: function (c) {   // in the painting's pixels, against the wall
        if (!party()) { return; } var b = View.img('assets/world/prop-dec-bulbs.png'), t = View.img('assets/world/prop-dec-table-newyear.png'), k = View.img('assets/world/prop-dec-gift-cake.png');
        c.save(); c.imageSmoothingEnabled = false; if (b) { [[72, 52], [202, 28], [330, 28], [460, 52]].forEach(function (q) { c.drawImage(b, q[0], q[1], 128, 24); }); } if (t) { c.fillStyle = 'rgba(42,20,26,.3)'; c.fillRect(334, 242, 120, 6); c.drawImage(t, 330, 190); } if (k) { c.drawImage(k, 116, 156); } c.restore();
      } };
    var PEOPLE = {}, walls = [[30, 96, 94, 126], [236, 96, 316, 124]], tabled = walls.concat([[164, 100, 230, 124]]);
    Object.defineProperty(office, 'solid', { enumerable: true, get: function () { return party() ? tabled : walls; } });
    Object.defineProperty(office, 'people', { enumerable: true, get: function () { var d = schoolDay(); return PEOPLE[d] || (PEOPLE[d] = CLASS.filter(function (q) { return d >= q[0]; }).map(function (q) { var m = party() && MOVED[q[1].who]; return m ? Object.assign({}, q[1], { x: m[0], y: m[1] }) : q[1]; }).concat(party() ? PARTY : [])); } });
  }
})();

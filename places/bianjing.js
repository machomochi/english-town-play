/* EnglishTown: Bianjing, May's place (plans/05-may/build.md has the same table, map.md the reasons). 80 by 45 tiles: the Song
   capital in the spring of 1102, after the scroll "Along the River During the Qingming Festival".

     x 1-26 Temple Market      | 27-53 the Imperial Way      | 54-78 Sang's Yard           y 1-12
     x 1-26 West Gate Road     | 27-53 Sun's Lane            | canal 54-55 | Night Market  y 13-28
     x 1-26 Golden Pool        | 27-47 the Rainbow Bridge    | the river, then the Wharf   y 29-44

   The only way to the Wharf is over the bridge. How things look is in bianjing-art.js (window.BJ); this file is only where they
   stand. Lesson buildings keep the ids of the word list. The month has one place, so every way out is shut, each with a reason.
   Two things change with the day: the temple stalls stand open on days 5, 10, 15, 20 and 24 (covered on the others), and the gate
   of the Golden Pool opens on day 25. window.Bianjing: { place, openDay(day), check() }.
   Shape of this file: game/places/places.js. */
(function () {
  'use strict';
  if (!window.Places || !window.BJ) { return; }
  var W = 80, H = 45, g = Places.grid(W, H, 'e'), T = [], BJ = window.BJ, i;
  function add(p, x, y, o) { var t = { p: 'bj-' + p, x: x, y: y }; if (o) { for (var k in o) { t[k] = o[k]; } } T.push(t); return t; }
  function many(p, list, o) { list.forEach(function (q) { add(p, q[0], q[1], o); }); }
  function rows(x, w, y0, y1, l) { g.rect(x, y0, w, y1 - y0 + 1, l); }

  /* ================= the ground ================= */
  // Temple Market: grass and trees behind the temple, the paved yard in front
  rows(1, 26, 1, 6, 'g'); rows(1, 26, 7, 11, 'y'); rows(2, 5, 3, 6, 'e'); rows(19, 8, 3, 6, 'e');
  // the Imperial Way: pale slabs from the palace down to the lane, a lotus channel on each side, gardens beyond
  rows(27, 29, 1, 8, 'g'); rows(29, 6, 7, 8, 'e'); rows(35, 11, 6, 8, 'r'); rows(38, 5, 9, 15, 'r'); rows(27, 11, 9, 10, 'e'); rows(43, 13, 9, 10, 'e'); rows(37, 1, 11, 15, 'g'); rows(43, 1, 11, 15, 'g');
  rows(37, 1, 11, 14, 'R'); rows(43, 1, 11, 14, 'R');
  rows(44, 12, 11, 12, 'g'); rows(54, 2, 11, 12, 'e');
  // Sang's Yard: straw matting in front of the big stage
  rows(56, 23, 1, 6, 'g'); rows(56, 23, 6, 13, 'e'); rows(65, 7, 9, 11, 'm');
  // West Gate Road and the ox yard
  rows(1, 12, 23, 25, 'd'); rows(1, 9, 13, 18, 'g'); rows(3, 3, 18, 19, 'e'); rows(9, 2, 12, 18, 'e'); rows(11, 14, 13, 18, 'e'); rows(17, 2, 12, 18, 'e'); rows(20, 1, 22, 26, 'g');
  // the river street in front of Sun's: stone along the water
  rows(32, 24, 28, 28, 'q'); rows(44, 10, 29, 29, 'q'); rows(56, 23, 28, 28, 'q');
  // the canal with its two stone bridges
  rows(54, 2, 13, 28, 'R'); rows(54, 2, 17, 19, 'b'); rows(54, 2, 26, 28, 'b'); rows(53, 1, 20, 25, 'q'); rows(56, 1, 20, 25, 'q'); rows(56, 1, 14, 16, 'q');
  // the river: from the west along the bottom, north under the bridge, then east past the wharf
  rows(32, 12, 29, 44, 'R'); rows(44, 10, 30, 33, 'R'); rows(54, 26, 29, 33, 'R'); rows(0, 27, 40, 44, 'R'); rows(27, 5, 44, 44, 'R');
  // the west bank: grass, a road down to the bridge, the tow path under its end
  rows(26, 6, 29, 43, 'g'); rows(27, 2, 29, 40, 'e'); rows(29, 1, 36, 40, 'e'); rows(27, 5, 41, 43, 'd');
  // the bridge deck, as the arch goes; what the back rail and the piers cover is blocked
  Object.keys(BJ.BRIDGE.deck).forEach(function (x) { var q = BJ.BRIDGE.deck[x]; rows(+x, 1, q[0], q[1], 'B'); });
  // the wharf side: grass behind the bridge end, planks along the water, the road
  rows(44, 35, 34, 44, 'e'); rows(44, 3, 41, 44, 'g'); rows(44, 2, 34, 35, 'g'); rows(48, 31, 34, 35, 'k'); rows(47, 32, 44, 44, 'g'); Object.keys(BJ.BRIDGE.deck).forEach(function (x) { var q = BJ.BRIDGE.deck[x]; if (x > 43) { rows(+x, 1, q[0], q[1], 'B'); } });
  // the Golden Pool: a lake of its own shape inside white walls
  rows(1, 25, 29, 39, 'g'); rows(3, 23, 30, 31, 'q'); rows(22, 4, 30, 38, 'q'); rows(12, 2, 30, 35, 'q'); rows(3, 11, 35, 35, 'q'); rows(14, 7, 32, 35, 'w'); rows(3, 18, 36, 38, 'w'); rows(2, 1, 36, 37, 'w'); rows(16, 4, 39, 39, 'w'); rows(8, 2, 36, 37, 'k'); rows(24, 2, 29, 29, 'q');
  // the city wall
  rows(0, W, 0, 0, 'x'); rows(0, 1, 1, 39, 'x'); rows(79, 1, 1, 28, 'x'); rows(79, 1, 34, 44, 'x'); rows(1, 23, 29, 29, 'x'); rows(26, 1, 29, 39, 'x');
  for (i = 0; i < W; i += 4) { add('wall', i, 0, { w: 4 }); } for (i = 1; i < 45; i++) { if (i < 40) { add('wall-v', 0, i); } if (i < 29 || i > 33) { add('wall-v', 79, i); } }
  // low white walls: round the temple yard, round the Golden Pool
  [[1, 8, 12], [11, 6, 12], [19, 6, 12], [1, 23, 29]].forEach(function (q) { g.rect(q[0], q[2], q[1], 1, 'x'); for (var x = 0; x < q[1]; x += 4) { add('lowwall', q[0] + x, q[2], { w: Math.min(4, q[1] - x) }); } }); for (i = 29; i < 40; i++) { add('lowwall-v', 26, i, { end: i === 39 ? 1 : 0 }); }
  add('gate', 8, 12, { w: 4 });

  /* ================= buildings =================
     x y w h: what it stands on; dx dy: the door tile (its picture is hung on it). Upper row of the footprint can be walked behind. */
  var MARKET = [5, 10, 15, 20, 24];   // the temple market's days
  var B = [
    // Temple Market
    { id: 'bj-temple', name: 'Temple', x: 9, y: 1, w: 9, h: 6, dx: 13, open: 1, voice: 'nar', say: ['It is quiet here. I like the smell.', 'People come here every day.'] },
    { id: 'templemkt', name: 'Bird stall', x: 2, y: 3, w: 5, h: 4, dx: 4, open: 1, days: MARKET, npc: 'jay', say: ['Good morning! Do you like birds?', 'This one sings. It does not like rain.'], shut: 'The bird stall is shut today.' },
    { id: 'bj-books', name: 'Book stall', x: 19, y: 3, w: 4, h: 4, dx: 21, open: 1, days: MARKET, npc: 'm3', say: ['Old books and good paper. Please look.', 'Do you like poems?'], shut: 'The book stall is shut today.' },
    { id: 'bj-hats', name: 'Hat stall', x: 23, y: 3, w: 4, h: 4, dx: 25, open: 1, days: MARKET, npc: 'm1', say: ['The sun is hot. Do you want a hat?', 'This hat is for you!'], shut: 'The hat stall is shut today.' },
    // the Imperial Way
    { id: 'bj-drum', name: 'Drum tower', x: 29, y: 2, w: 5, h: 7, dx: 31, open: 1, npc: 'guard', say: ['The drum is up there. It is very loud.', 'Listen! It tells everyone the time.'] },
    { id: 'bj-palace', name: 'Palace', x: 35, y: 1, w: 11, h: 5, dx: 40, open: 1, npc: 'guard', say: ['This is the palace, miss. You can\'t go in.', 'The red doors are shut. Sorry, miss.'] },
    // Sang's Yard
    { id: 'storyshed', name: 'Story shed', x: 56, y: 2, w: 6, h: 5, dx: 59, open: 1, npc: 'liu', say: ['Sit down, sit down! The tiger is hungry.', 'Do you want a new story?'] },
    { id: 'sangsyard', name: "Sang's Yard", x: 64, y: 2, w: 9, h: 6, dx: 68, open: 1, npc: 'lily', say: ['Hello! Do you want to sing with me?', 'I sing here every day. I love it.'] },
    { id: 'shadow', name: 'Shadow theatre', x: 74, y: 2, w: 5, h: 5, dx: 76, open: 1, npc: 'm3', say: ['Come in! The story starts now.', 'Look, a horse! It is only paper.'] },
    // Sun's Lane, upper row (doors on the lane)
    { id: 'incense', name: 'Incense shop', x: 27, y: 11, w: 5, h: 5, dx: 29, open: 1, npc: 'mei', say: ['Come in. Do you like this smell?', 'This one is flowers. That one is wood.'] },
    { id: 'drhu', name: "Dr Hu's clinic", x: 32, y: 11, w: 5, h: 5, dx: 34, open: 1, npc: 'hu', say: ['Hello. Do you need some medicine?', 'Drink warm water, and sleep well.'] },
    { id: 'teahouse', name: 'Tea house', x: 44, y: 11, w: 5, h: 5, dx: 46, open: 1, npc: 'ben', say: ['Welcome! Do you want some tea?', 'I can make a picture in the tea. Look!'] },
    { id: 'robes', name: "The tailor's", x: 49, y: 11, w: 5, h: 5, dx: 51, open: 1, npc: 'ye', say: ['Stand here, please. What do you need?', 'He needs a robe. She wants a skirt.'] },
    // lower row (doors on the river street)
    { id: 'suns', name: "Sun's", x: 31, y: 17, w: 10, h: 10, dx: 36, open: 1, npc: 'sun', mark: 100, say: ['There you are! We have forty guests today.', 'Do you see the tables? They need bowls.'] },
    { id: 'bjkitchen', name: 'Kitchen', x: 42, y: 21, w: 5, h: 6, dx: 44, open: 1, npc: 'oldbo', say: ['The soup is hot. Don\'t touch the pot!', 'I don\'t talk much. I cook.'] },
    { id: 'home', name: 'My room', word: 'home', x: 48, y: 21, w: 4, h: 6, dx: 50, open: 1, voice: 'nar', say: ['My room is up these stairs.', 'It is small, but I can see the river.'] },
    // West Gate Road
    { id: 'bj-westgate', name: 'West gate', x: 1, y: 12, w: 8, h: 7, dx: 4, open: 1, npc: 'guard', say: ['Do you have a pass? No pass, no gate.', 'The camels have a pass. You don\'t.'] },
    { id: 'bj-cart', name: 'Cart maker', x: 11, y: 13, w: 6, h: 6, dx: 14, open: 1, npc: 'm2', say: ['I make wheels. Big wheels and small wheels.', 'This cart needs a new wheel.'] },
    { id: 'bj-wine', name: 'Wine shop', x: 19, y: 13, w: 6, h: 6, dx: 22, open: 1, npc: 'm1', say: ['Good evening! Do you like plum wine?', 'Everyone here talks, and nobody listens.'] },
    { id: 'bj-house1', name: 'A small house', x: 15, y: 22, w: 5, h: 5, dx: 17 },
    { id: 'bj-house2', name: 'A small house', x: 21, y: 22, w: 5, h: 5, dx: 23 },
    // Night Market
    { id: 'nightmkt', name: "Fai's noodles", x: 58, y: 14, w: 5, h: 4, dx: 60, open: 1, npc: 'fai', say: ['Hot noodles! Do you want a bowl?', 'He likes big bowls. I like that.'] },
    { id: 'bj-lamb', name: 'Lamb stall', x: 63, y: 14, w: 4, h: 4, dx: 65, open: 1, npc: 'm2', say: ['Hot lamb! It smells good, and it is good.', 'Do you want one or two?'] },
    { id: 'bj-jelly', name: 'Jelly stall', x: 68, y: 14, w: 4, h: 4, dx: 70, open: 1, npc: 'w1', say: ['Look! There is a little fish in it.', 'It is cold, and it moves. Do you like it?'] },
    { id: 'bj-plums', name: 'Plum stall', x: 73, y: 14, w: 4, h: 4, dx: 75, open: 1, npc: 'w3', say: ['Sweet plums! Do you want some?', 'These are sweet, but those are not.'] },
    { id: 'bj-sweets', name: 'Sweet stall', x: 58, y: 22, w: 4, h: 4, dx: 60, open: 1, npc: 'w2', say: ['Sweets, sweets! Every child loves them.', 'This one is a bird. That one is a tiger.'] },
    { id: 'bj-pepper', name: 'Pepper soup', x: 62, y: 22, w: 4, h: 4, dx: 64, open: 1, npc: 'm1', say: ['This soup is hot. Do you like pepper?', 'He eats three bowls every night.'] },
    { id: 'bj-lanterns', name: 'Lantern stall', x: 67, y: 22, w: 4, h: 4, dx: 69, open: 1, npc: 'kid', say: ['Big ones, small ones, red ones!', 'My father makes them, and I sell them.'] },
    { id: 'bj-tea', name: 'Cold drinks', x: 72, y: 22, w: 4, h: 4, dx: 74, open: 1, npc: 'm2', say: ['A cold drink? It is sweet and good.', 'Everyone needs a cold drink today.'] },
    // Golden Pool (only from day 25: its gate is shut before)
    { id: 'goldenpool', name: 'Golden Pool hall', x: 4, y: 30, w: 8, h: 5, dx: 8, open: 1, npc: 'm3', say: ['Welcome! You can see all the boats here.', 'The blue dragon is fast. The red one is beautiful.'] },
    { id: 'bj-poolgate', name: 'Golden Pool gate', x: -9, y: -9, w: 1, h: 1, dx: 24, dy: 28, open: 1, npc: 'guard', mark: 0, say: ['The gate opens on day twenty-five, miss.', 'Come back for the dragon boats!'] },
    // the Rainbow Bridge and the Wharf
    { id: 'jeweller', name: "Mr Guo's stall", x: 35, y: 31, w: 4, h: 2, dx: 37, open: 1, npc: 'guo', say: ['Please look. Do you like this ring?', 'Everything here is old, and so am I.'] },
    { id: 'wharf', name: 'Boat office', x: 49, y: 37, w: 5, h: 5, dx: 51, open: 1, npc: 'clerk', say: ['Good morning. Where do you want to go?', 'It is six hundred coins to Quanzhou.'] },
    { id: 'bj-rice1', name: 'Rice store', x: 56, y: 37, w: 6, h: 5, dx: 59, open: 1, npc: 'm2', say: ['We need ten men. This boat is full!', 'Rice comes in, and rice goes out.'] },
    { id: 'bj-rice2', name: 'Rice store', x: 63, y: 37, w: 6, h: 5, dx: 66 },
    { id: 'bj-teashed', name: 'Tea shed', x: 71, y: 37, w: 6, h: 5, dx: 74, open: 1, npc: 'm1', say: ['Sit down. The tea here is cheap.', 'The men drink it all day.'] }
  ];
  B.forEach(function (b) {
    b.bj = 1; if (b.x > 56 && b.y > 13 && b.y < 26) { b.late = 1; } b.dy = b.dy == null ? b.y + b.h : b.dy; var p = b.npc && window.BIANJING_CAST.people[b.npc]; b.cast = b.npc;
    if (p) { b.npc = p.art; b.who = p.name; b.voice = p.voice; }
    // it is a room to walk into as soon as bianjing-rooms.js has one for it; until then she talks at the door
    Object.defineProperty(b, 'kind', { enumerable: true, configurable: true, get: function () { return BJ.rooms[b.id] ? 'bj' : 'stall'; }, set: function (v) { Object.defineProperty(b, 'kind', { value: v, writable: true, enumerable: true, configurable: true }); } });
    if (b.days) { var open = b.say, who = b.who, npc = b.npc, voice = b.voice, shut = function (a, z) { return function () { return BJ.shut(b) ? z : a; }; };
      Object.defineProperty(b, 'say', { enumerable: true, get: shut(open, [b.shut, 'The market comes here every five days.']) }); Object.defineProperty(b, 'who', { enumerable: true, get: shut(who, '') }); Object.defineProperty(b, 'npc', { enumerable: true, configurable: true, get: shut(npc, undefined), set: function (v) { npc = v; } }); Object.defineProperty(b, 'voice', { enumerable: true, get: shut(voice, 'nar') }); }
  });

  /* ================= things ================= */
  // Temple Market: incense burner in front of the door, stalls along the low wall, the fortune teller's corner, old trees
  add('incense', 13, 9); add('fortune-table', 5, 11); many('stall', [[1, 11], [21, 11]]); add('stall', 15, 11, { goods: 'flowers' }); add('scrolls', 12, 11); add('scrolls', 23, 11); add('crickets', 2, 8); add('fans-rack', 18, 8); add('birds-cages', 7, 7); add('pine', 8, 5); add('pine', 18, 4); add('bamboo', 1, 2); add('bamboo', 24, 2); add('peach', 20, 2); add('rock', 7, 3); add('peony', 8, 6); add('peony', 18, 6); add('bench', 10, 8); add('bench', 15, 8); add('lantern-post', 11, 7); add('lantern-post', 16, 7); add('willow2', 26, 8);
  // the Imperial Way: blossom, guards' posts, the big drum beside its tower, a sedan chair waiting
  add('drum', 34, 8); many('peach', [[47, 4], [51, 2], [53, 5], [49, 7], [28, 7], [44, 8], [36, 8]]); many('pine', [[27, 3], [55, 3], [34, 1]]); add('bamboo', 47, 1); add('bamboo', 54, 7); many('peony', [[48, 5], [50, 8], [46, 7], [52, 7], [55, 8], [27, 8], [50, 5], [28, 4]]); add('rock', 52, 8); add('rock', 46, 3); add('bench', 47, 8); add('lantern-post', 37, 8); add('lantern-post', 43, 8); add('sedan', 49, 9); add('lantern-post', 38, 13); add('lantern-post', 42, 13);
  many('lotus', [[37, 12], [43, 13]], { w: 1 });
  // Sang's Yard: benches on the mats, the acrobats' ring, Lily's drum, the fence children look over
  many('bench', [[65, 10], [70, 10], [65, 11], [70, 11]]); add('acrobat-ring', 59, 9); add('poles', 57, 11); add('drum-stand', 73, 9); add('fence', 57, 8); add('fence', 61, 8, { w: 2 }); add('lantern-post', 63, 7); add('lantern-post', 73, 7); add('banner-blue', 62, 6); add('stall', 76, 11, { goods: 'toys' }); add('snack-stand', 55, 12, { w: 2 }); add('stall', 73, 13, { goods: 'fruit' }); many('peach', [[62, 2], [73, 3]]); add('willow2', 78, 9); add('stall', 62, 13, { goods: 'fans' });
  // Sun's Lane: the parrot, the lane well, tea tables, steamers by the kitchen
  add('parrot-cage', 27, 16); add('well', 28, 24); add('buckets', 28, 26, { w: 1 }); add('table', 45, 19); add('table', 49, 20); add('steamers', 42, 20); add('crates', 43, 20); add('jars', 47, 20, { w: 1 }); add('lantern-post', 41, 19); add('lantern-post', 48, 19); add('banner-blue', 53, 21); add('jars', 41, 26, { w: 1 }); add('basket', 47, 26); add('block', 41, 20); add('block', 47, 21); add('lantern-post', 30, 22); add('parcels', 32, 16); add('mirror-stand', 48, 16); add('stall', 29, 19, { goods: 'fruit' });
  // the river street and its quay: benches under willows, a lantern at the gate
  add('lantern-post', 44, 29); add('lantern-post', 31, 29); add('willow2', 48, 29); add('willow2', 53, 29); add('bench', 50, 29); add('jars', 52, 29, { w: 1 }); add('washing', 1, 26); add('jars', 20, 26, { w: 1 }); add('basket', 14, 26);
  // West Gate Road: the cart maker's wheels, wine jars, the ox yard with its camel, a loaded cart on the road
  add('wheels', 11, 19); add('jars', 24, 19); add('ox', 5, 24); add('camel', 9, 25); add('trough', 2, 23); add('hay', 11, 23); add('oxcart', 1, 22); add('barrow', 8, 22); many('fence', [[1, 26], [3, 26], [5, 26], [7, 26], [9, 26]]); add('lantern-post', 8, 19); add('lantern-post', 18, 18); add('sacks', 19, 22); add('stall', 24, 22, { goods: 'buns' });
  // Night Market: tables between the two rows of stalls, strings of lanterns over the street
  [57, 62, 67, 72].forEach(function (x) { add('lantern-string', x, 21); add('lantern-string', x, 28); }); [57, 62, 67, 72, 76].forEach(function (x) { add('block', x, 21); add('block', x, 28); });   // the strings share their poles; the poles stand in her way
  many('table', [[58, 21], [63, 21], [73, 21], [68, 20]]); add('brazier', 61, 21); add('brazier', 71, 21); add('steamers', 78, 21); add('stool', 67, 20); add('basket', 72, 17); add('willow2', 78, 28); add('sacks', 78, 23, { w: 1 }); add('lantern-post', 56, 14); add('barrow', 73, 28); add('bench', 68, 28); add('bench', 59, 28); add('crates', 64, 28);
  // the canal: lotus and reeds
  add('lotus', 54, 15); add('lotus', 54, 24); add('ducks', 55, 22); add('reeds', 54, 21); add('reeds', 55, 25); add('reeds', 55, 14);
  // the river: Old Qiao's boat at the wharf, grain barges, small boats, reeds along the grass
  add('boat', 52, 32); add('barge', 62, 32); add('barge', 70, 31, { flip: 1 }); add('boat-mastdown', 45, 31, { flip: 1 }); add('skiff', 60, 30); add('skiff', 40, 42, { flip: 1 }); add('ducks', 34, 42); add('ducks', 57, 30); add('skiff', 9, 42); add('barge', 15, 43); add('ducks', 5, 42); add('lotus', 32, 30); add('lotus', 23, 42); many('reeds', [[32, 41], [32, 43], [26, 42], [24, 40], [43, 42], [43, 44], [7, 40], [14, 40]]);
  // the west bank and the tow path; the cat asleep on her rice sack
  add('willow', 30, 32); add('willow2', 26, 41); add('cat-sack', 30, 42); add('rock', 30, 29); add('post', 31, 43); add('rope', 28, 43);  add('peony', 31, 30);
  // on the bridge: a snack stall and a knife stall against the back rail, Master Zhang's table with the scroll
  add('snack-stand', 33, 33, { w: 2 }); add('knife-stand', 39, 32, { w: 2 }); add('painter-table', 42, 33, { w: 2 });
  // the Wharf: rice, bales, ropes, barrows, the board with the fares is on the office itself
  many('sacks', [[60, 35], [69, 34], [75, 35], [69, 41]]); add('crates', 64, 35); add('crates', 75, 36); add('bales', 72, 35); add('bales', 78, 40, { w: 1 }); add('rope', 59, 34); add('rope', 68, 35); many('post', [[51, 34], [61, 34], [69, 35], [78, 34]]); add('barrow', 67, 44); add('fareboard', 47, 34); add('oxcart', 60, 44); add('willow', 55, 44); add('willow2', 77, 44); add('willow', 45, 43); add('lantern-post', 48, 41); add('lantern-post', 62, 41); add('lantern-post', 63, 34); add('lantern-post', 77, 42); add('donkey', 71, 44); add('hay', 73, 44); add('peony', 46, 44); add('peony', 57, 44); add('jars', 70, 41, { w: 1 });
  // the Golden Pool: willows round the lake, two dragon boats
  many('willow', [[21, 33], [2, 34], [13, 39], [24, 39]]); add('willow2', 6, 39); add('willow2', 21, 38); add('dragonboat', 14, 34); add('dragonboat2', 13, 37); many('lotus', [[4, 38], [17, 32], [18, 38], [3, 36]]); many('peach', [[2, 32], [16, 31]]); add('lantern-post', 15, 31); add('lantern-post', 23, 33); add('peony', 11, 39); add('peony', 1, 38); add('reeds', 20, 35); add('reeds', 14, 38);
  add('poolgate-shut', 24, 29); add('poolgate-open', 24, 29);

  /* ================= people outdoors ================= */
  var cast = window.BIANJING_CAST.people;
  function person(id, who, x, y, dir, say, name) { var p = cast[who]; return { id: id, who: p.art, x: x, y: y, dir: dir, name: name || p.name, voice: p.voice, say: say }; }
  // somebody who is only here on the temple market's days (the engine draws the whole list, so on other days he stands off the map)
  function marketDay(p) { var x = p.x, on = function () { return MARKET.indexOf(BJ.day()) >= 0; }; p.when = on; Object.defineProperty(p, 'x', { enumerable: true, get: function () { return on() ? x : -99; } }); return p; }
  // the parrot hangs in the lane from day 9 on (life/bianjing.js): until then his neighbour talks about something else
  function parrotDays(p, before) { var later = p.say; Object.defineProperty(p, 'say', { enumerable: true, get: function () { return BJ.day() > 9 ? later : before; } }); return p; }
  var people = [
    // Temple Market
    person('bjp-fortune', 'm3', 6, 10, 'down', ['Sit down. I can see a river.', 'Everyone wants to know. Do you?'], 'The fortune teller'),
    person('bjp-monk', 'monk', 14, 8, 'left', ['Good morning. The yard is clean now.', 'The birds come here, and I give them rice.']),
    person('bjp-qing', 'qing', 19, 9, 'right', ['We read, and then we drink tea.', 'He knows the book, but not the page!']),
    person('bjp-ming', 'ming', 20, 9, 'left', ['She likes old books. I like her poems.', 'We don\'t have money, but we have books.']),
    person('bjp-hatlady', 'w2', 24, 9, 'up', ['I want a hat, but he wants a bird.', 'This market is big. I love it here.']),
    marketDay(Object.assign(person('bjp-jay', 'jay', 6, 7, 'down', ['This bird says hello. Do you hear it?', 'I like birds, and birds like me.']), { shop: 'templemkt' })),
    // the Imperial Way
    person('bjp-guard1', 'guard', 38, 6, 'down', ['Good morning, miss. Don\'t stand here, please.', 'I stand here all day. My feet hurt.']),
    person('bjp-guard2', 'guard', 42, 6, 'down', ['You can look, but you can\'t go in.', 'Listen for the drum. It is very loud.']),
    person('bjp-lady', 'w1', 48, 9, 'right', ['Look at the flowers! They are so pretty.', 'My chair is here, but my men are not.']),
    // Sang's Yard
    person('bjp-kid1', 'kid', 59, 8, 'up', ['Shh! The tiger is in the noodle shop.', 'I come here every day. It is free here!']),
    person('bjp-kid2', 'kid2', 58, 9, 'up', ['Does the tiger like noodles? I do.', 'I can\'t see! He is too tall.']),
    person('bjp-player', 'player', 63, 10, 'left', ['Today I am a king. It is hot in here!', 'Can you stand on one hand? I can.']),
    person('bjp-fan1', 'm1', 66, 9, 'up', ['Sit here. You can see everything.', 'She sings well. I come every night.'], 'A man from the wine shop'),
    // Sun's Lane
    person('bjp-wang', 'wang', 28, 25, 'up', ['Fresh water! I walk all day long.', 'This well is good. The river is not.']),
    parrotDays(person('bjp-neighbour', 'w3', 31, 16, 'left', ['Do you hear the parrot? He never stops!', 'Everyone knows everyone in this lane.']), ['Are you the new girl from Sun\'s? Welcome!', 'Everyone knows everyone in this lane.']),
    person('bjp-scholar', 'm3', 44, 19, 'right', ['I drink tea and I write.', 'Ben makes good tea, but he talks a lot.']),
    person('bjp-fisher', 'm4', 46, 29, 'down', ['The big boats come in the morning.', 'I like this river. It gives me fish.']),
    // West Gate Road
    person('bjp-camelman', 'm2', 8, 24, 'right', ['Don\'t stand behind her, please. She kicks.', 'We are tired, but the camel is not.'], 'The camel man'),
    person('bjp-carter', 'm4', 7, 21, 'left', ['My ox is old, but he knows the road.', 'We go out in the morning with empty carts.'], 'A cart driver'),
    person('bjp-shopper', 'w1', 12, 28, 'left', ['I need fish for dinner.', 'Do you live here? I live in that house.']),
    // the Rainbow Bridge
    person('bjp-zhang', 'zhang', 41, 33, 'right', ['I draw one boat, one tree, one face.', 'Don\'t move, please. Good. Thank you!']),
    person('bjp-bridge', 'm1', 34, 34, 'up', ['Snacks here! They are hot and cheap.', 'Look down! There is a boat under us.'], 'The snack seller'),
    person('bjp-couple', 'w2', 40, 36, 'down', ['Look at that big boat! Can it pass?', 'I like to stand here. I can see everything.']),
    // Night Market
    person('bjp-watch', 'guard', 58, 20, 'right', ['The night market never sleeps, but I want to.', 'Keep your money in your bag, miss.'], 'The night guard'),
    Object.assign(person('bjp-fai', 'fai', 58, 18, 'down', ['Hot noodles! Do you want a bowl?', 'My noodles are good, and my jokes are bad.']), { shop: 'nightmkt' }),
    person('bjp-eater1', 'm2', 66, 19, 'up', ['I want two bowls, and I want lamb.', 'We work all day, and we eat at night.']),
    person('bjp-eater2', 'w3', 74, 20, 'down', ['The plums are sweet. Take some home!', 'My son wants a lantern, a big one.']),
    // the Wharf
    person('bjp-qiao', 'qiao', 57, 34, 'up', ['My boat is old, but the water knows her.', 'Forward. My boat only goes forward.']),
    person('bjp-porter1', 'm2', 64, 36, 'up', ['One more bag, and then I can eat.', 'This rice comes from the south.']),
    person('bjp-porter2', 'm4', 72, 43, 'left', ['We carry rice, and we sing.', 'He carries two bags. I carry one!'])
  ];

  // the evening's people, only to look at: the night market eats, the stage sings, a couple counts the lamps on the river
  var crowd = [['fai', 58, 18], ['m1', 59, 20], ['w2', 60, 20], ['m4', 59, 22, 'up'], ['m2', 64, 20], ['w3', 65, 20], ['m3', 64, 22, 'up'], ['w1', 66, 20, 'right'], ['m1', 69, 22, 'up'], ['guard', 71, 20, 'left'], ['w2', 74, 20], ['m4', 75, 20], ['kid', 73, 22, 'up'], ['kid2', 71, 25, 'down'], ['m2', 66, 25, 'down'], ['w3', 78, 25, 'left'],
    ['m1', 66, 9, 'up'], ['w1', 67, 10, 'up'], ['m3', 71, 9, 'up'], ['kid', 60, 8, 'up'], ['player', 63, 10, 'left'], ['qing', 42, 36], ['ming', 43, 36], ['w2', 40, 34, 'left'], ['oldbo', 43, 28, 'up'], ['ben', 45, 18, 'left'], ['guard', 38, 6], ['guard', 42, 6], ['qiao', 57, 34, 'up'], ['wang', 28, 25, 'up'], ['monk', 14, 8, 'left'], ['m2', 13, 21, 'left']];

  /* ================= named areas, spots ================= */
  var areas = [
    { id: 'temple-market', name: 'Temple Market', x: 1, y: 1, w: 26, h: 12 }, { id: 'imperial-way', name: 'Imperial Way', x: 27, y: 1, w: 27, h: 10 }, { id: 'imperial-way', name: 'Imperial Way', x: 37, y: 11, w: 7, h: 5 },
    { id: 'sangs-yard', name: "Sang's Yard", x: 54, y: 1, w: 25, h: 13 }, { id: 'suns-lane', name: "Sun's Lane", x: 26, y: 11, w: 28, h: 18 }, { id: 'west-gate', name: 'West Gate Road', x: 1, y: 13, w: 25, h: 16 },
    { id: 'night-market', name: 'Night Market', x: 54, y: 14, w: 25, h: 15 }, { id: 'golden-pool', name: 'Golden Pool', x: 1, y: 29, w: 26, h: 11 }, { id: 'rainbow-bridge', name: 'Rainbow Bridge', x: 27, y: 29, w: 20, h: 16 }, { id: 'wharf-side', name: 'The Wharf', x: 47, y: 34, w: 32, h: 11 }];
  // games, jobs and pop-ups put their `act` on these by id
  var spots = [
    { id: 'drum-corner', name: 'The drum corner', x: 72, y: 9, w: 1, h: 2, say: 'Lily dances here with her drum.' }, { id: 'acrobats', name: 'The acrobats', x: 60, y: 10, w: 3, h: 2, say: 'They stand on one hand here.' }, { id: 'boat-race', name: 'The jetty', x: 8, y: 36, w: 2, h: 2, say: 'The dragon boats start here.' },
    { id: 'parrot', name: 'The parrot', x: 27, y: 17, w: 1, h: 1 }, { id: 'scroll', name: 'The long picture', x: 42, y: 34, w: 2, h: 1 }, { id: 'fortune', name: 'The fortune teller', x: 7, y: 10, w: 1, h: 1 }, { id: 'big-drum', name: 'The big drum', x: 33, y: 9, w: 2, h: 1, say: 'The drum is red and very big.' },
    { id: 'jelly', name: 'The dish of the day', x: 71, y: 18, w: 1, h: 1 }, { id: 'cat', name: 'The cat on the sack', x: 30, y: 43, w: 2, h: 1 }, { id: 'lane-well', name: 'The lane well', x: 29, y: 25, w: 1, h: 1, say: 'The water is cold and clean.' }, { id: 'suns-gate', name: "Sun's gate", x: 35, y: 27, w: 3, h: 1 },
    { id: 'cord-child', name: 'By the well', x: 30, y: 27, w: 1, h: 1 }, { id: 'temple-yard', name: 'The temple yard', x: 16, y: 9, w: 3, h: 2 }, { id: 'ox-yard', name: 'The ox yard', x: 6, y: 25, w: 2, h: 1, say: 'The ox is eating. He is big and slow.' }, { id: 'crickets', name: 'The crickets', x: 3, y: 8, w: 1, h: 1 }, { id: 'story-fence', name: 'The story fence', x: 60, y: 8, w: 1, h: 1 },
    { id: 'camel-road', name: 'West Gate Road', x: 12, y: 20, w: 3, h: 1 }, { id: 'watch-upper', name: 'Night Market street', x: 66, y: 18, w: 2, h: 2 }, { id: 'watch-lower', name: 'Night Market street', x: 66, y: 26, w: 2, h: 2 }, { id: 'bridge-top', name: 'The top of the bridge', x: 36, y: 35, w: 3, h: 2, say: 'I can see all the boats from here.' }, { id: 'boat-landing', name: "Old Qiao's boat", x: 54, y: 34, w: 2, h: 1, say: 'Her boat goes to Quanzhou.' },
    // corners where Daniel may turn up in the day
    { id: 'daniel-kitchen', name: 'The kitchen lane', x: 52, y: 24, w: 1, h: 1 }, { id: 'daniel-market', name: 'The night market', x: 62, y: 19, w: 1, h: 1 }, { id: 'daniel-yard', name: "Sang's Yard", x: 72, y: 11, w: 1, h: 1 }, { id: 'daniel-teahouse', name: 'The tea house', x: 48, y: 17, w: 1, h: 1 }, { id: 'daniel-wharf', name: 'The wharf', x: 66, y: 34, w: 1, h: 1 }];
  spots.filter(function (s) { return s.id === 'boat-landing'; })[0].say = 'This boat goes to Quanzhou.';

  /* ================= the ways out: all shut, each with a reason ================= */
  var day = BJ.day, openDay = function (d) { return { temple: MARKET.indexOf(d) >= 0, pool: d >= 25, leaves: d >= 25 }; };
  var exits = [
    { id: 'west', x: 3, y: 20, w: 3, h: 1, barrier: false, name: 'The road west', closed: 'No pass, no gate. The road west is shut.' },
    { id: 'north', x: 39, y: 7, w: 3, h: 1, barrier: false, name: 'The palace', closed: 'The red doors are shut. This is the palace.' },
    { id: 'boat', x: 53, y: 34, w: 1, h: 1, barrier: false, name: 'The river east', closed: 'The boat waits for day thirty. Not today.' },
    { id: 'pool', x: 24, y: 28, w: 2, h: 1, barrier: false, name: 'The Golden Pool', closed: 'The gate is shut until day twenty-five.' }];

  /* ================= town life ================= */
  function goer(id, who, path, speed) { var a = cast[who].art; return { id: id, who: a, sprite: a, quiet: true, path: path, speed: speed || 24 }; }
  var alive = {
    lamps: [], benches: [], flowers: [], secrets: [], walkers: {}, fountain: null, cats: [[22, 7, 'sleep'], [51, 18], [75, 36, 'sleep']],
    strangers: [
      goer('bj-s1', 'm2', [[10, 21, 1], [26, 20, 2], [28, 17, 1], [40, 17, 1], [47, 17, 2]], 26), goer('bj-s2', 'w1', [[42, 18, 1], [52, 18, 2], [57, 19, 1], [64, 19, 2]], 22), goer('bj-s3', 'm3', [[40, 7, 2], [40, 16, 2], [45, 17, 2]], 20),
      goer('bj-s4', 'm1', [[28, 29, 1], [28, 38, 0], [30, 37, 0], [33, 35, 0], [37, 35, 2], [41, 35, 0], [44, 36, 0], [46, 38, 0], [47, 39, 1], [47, 42, 0], [65, 43, 2]], 24), goer('bj-s5', 'w3', [[2, 27, 2], [30, 27, 1], [52, 27, 2], [56, 27, 1], [77, 27, 2]], 23), goer('bj-s6', 'kid2', [[28, 18, 1], [28, 22, 0], [30, 23, 1], [30, 27, 1], [42, 27, 1]], 34),
      goer('bj-s7', 'w2', [[10, 19, 1], [10, 10, 1], [23, 10, 2], [27, 10, 1], [55, 10, 2]], 24), goer('bj-s8', 'm4', [[57, 12, 2], [72, 12, 1], [77, 12, 0], [77, 26, 1], [67, 26, 2]], 23), goer('bj-s9', 'guard', [[62, 26, 2], [57, 26, 1], [57, 22, 0], [70, 22, 2]], 22), goer('bj-s10', 'm2', [[54, 36, 1], [63, 36, 2]], 27)]
  };

  /* ================= where he waits in the evening (story.md, "His evening") =================
     by place, and m5d1 to m5d30 point at them; tx ty is where he stands, `with` is where the evening's third person stands: beside
     him, never on the tile in front of him (they covered him from the neck down) */
  function w2(tx, ty, bx, by, where) { return { tx: tx, ty: ty, with: { tx: bx, ty: by }, where: where }; }
  var wait = {
    wharf: w2(50, 34, 51, 34, 'the wharf'), well: w2(30, 24, 30, 25, 'the well in the lane'), bridge: w2(38, 34, 37, 34, 'the top of the bridge'), bridgerail: w2(35, 36, 36, 36, 'the bridge'), templegate: w2(11, 13, 10, 13, 'the temple gate'), storyfence: w2(61, 7, 62, 7, "the fence of Sang's Yard"),
    tailor: w2(52, 16, 51, 16, "the tailor's door"), tailorwindow: w2(50, 16, 50, 17, "the tailor's window"), lantern: w2(43, 17, 42, 17, 'the lantern in the lane'), noodles: w2(61, 18, 60, 18, "Fai's stall"), clinic: w2(35, 16, 35, 17, "Dr Hu's door"), incense: w2(30, 16, 29, 16, 'the incense shop'),
    incensewindow: w2(28, 16, 29, 16, "Mrs Mei's window"), oxyard: w2(12, 24, 13, 24, 'the ox yard'), kitchen: w2(45, 27, 46, 27, 'the kitchen door'), teahouse: w2(47, 16, 46, 16, 'the tea house'), wineshop: w2(23, 19, 22, 19, 'the wine shop'), pool: w2(9, 36, 9, 35, 'the Golden Pool'), sangsyard: w2(69, 9, 68, 9, "Sang's Yard")
  };
  ['wharf', 'well', 'bridge', 'bridge', 'templegate', 'well', 'storyfence', 'tailor', 'lantern', 'noodles', 'clinic', 'incense', 'noodles', 'well', 'noodles', 'oxyard', 'wharf', 'kitchen', 'tailorwindow', 'bridgerail', 'noodles', 'teahouse', 'wineshop', 'templegate', 'pool', 'kitchen', 'sangsyard', 'wharf', 'incensewindow', 'bridge'].forEach(function (k, n) { wait['m5d' + (n + 1)] = wait[k]; });

  var P = Places.add({ id: 'bianjing', title: 'Bianjing', month: 5, until: 5, tidyMap: true, W: W, H: H, ground: g, paved: '', beyond: '#7f9c8c', areas: areas, B: B, things: T, people: people, exits: exits, spots: spots, wait: wait, crowd: crowd,
    start: { tx: 51, ty: 35 }, lost: [[11, 10], [45, 10], [58, 13], [46, 17], [22, 21], [64, 19], [29, 30], [38, 35], [67, 42], [36, 28]], alive: alive, art: { home: null, cafe: null, clinic: null, mart: null, lumi: null }, city: { x: .5, y: .5 },
    // cart ruts down the earth streets, as lists of tile points (bianjing-art.js paints them)
    ruts: [[[4.5, 19], [6, 20.4], [14, 20.7], [22, 20.4], [27, 20.6], [28, 23], [27, 26], [28, 28], [28, 32], [28, 36], [29, 38]], [[1, 28], [8, 27.8], [18, 28.1], [27, 28]], [[27, 10], [34, 10], [38, 10.1]], [[43, 10.1], [50, 10.2], [57, 10.8], [64, 13], [70, 13.2], [78, 13]], [[47, 38.5], [48, 40], [49, 42.6], [56, 43.2], [66, 43], [78, 43.2]], [[28, 17.6], [36, 17.4], [44, 18], [53, 18]], [[57, 19], [66, 19.2], [78, 19]], [[1, 13.6], [1, 13.6]]],
    // lantern light on the water at night: tile, and 1 for a red lamp
    shine: [[33, 29], [36, 29, 1], [40, 29], [46, 33], [54, 33], [66, 33], [59, 29], [68, 29], [75, 29], [35, 41, 1], [38, 41], [42, 41, 1]] });

  // someone who stands with him tonight is not at their own place a few steps away as well (two Fais at one stall)
  Object.defineProperty(P, 'crowd', { enumerable: true, configurable: true, get: function () {
    var b = window.ET && ET.G && ET.G.bf, k = b && b.keeper; if (!k) { return crowd; }
    return crowd.filter(function (p) { return 'song-' + p[0] !== k.who || Math.abs(p[1] - k.x / 16) > 8; }); } });

  /* ---------- what changes with the day ---------- */
  var gateB = B.filter(function (b) { return b.id === 'bj-poolgate'; })[0], poolExit = exits[3], crowdOn = [], seen = '', now = function () { return day() + (BJ.evening() ? 'e' : 'd'); };
  var Bianjing = window.Bianjing = { place: P, openDay: openDay,
    check: function () {
      var d = day(), o = openDay(d), live = (window.Town && Town.things) || T, key; seen = now();
      [T, live].forEach(function (list) { list.forEach(function (t) { if (t.p === 'bj-poolgate-shut') { t.hidden = t.noBlock = o.pool; } if (t.p === 'bj-poolgate-open') { t.hidden = !o.pool; t.noBlock = true; } }); });
      // an open gate has nothing to ask at: she walks through
      ((window.ET && ET.B) || B).concat(gateB).forEach(function (b) { if (b.id === 'bj-poolgate') { b.dy = o.pool ? -9 : 28; } }); poolExit.x = o.pool ? -9 : 24;
      if (window.Town && Town.place === 'bianjing' && Town.solid) { ['24,29', '25,29'].forEach(function (k) { key = k; if (o.pool) { Town.solid.delete(key); } else { Town.solid.add(key); } });
        // nobody walks through the evening's people
        crowdOn.forEach(function (k) { Town.solid.delete(k); }); crowdOn = []; if (BJ.evening()) { P.crowd.forEach(function (p) { var k = p[1] + ',' + p[2]; if (!Town.solid.has(k)) { Town.solid.add(k); crowdOn.push(k); } }); } }
    } };
  Bianjing.check();
  var load = Places.load; Places.load = function (id) { var p = load.apply(this, arguments); if (p && Town.place === 'bianjing') { Bianjing.check(); } return p; };
  // a new day or the evening starts without loading the city again, so it looks by itself
  setInterval(function () { if (window.Town && Town.place === 'bianjing' && seen !== now()) { Bianjing.check(); } }, 400);
  if (window.Breaks && Breaks.attach) { Breaks.attach(); }
})();

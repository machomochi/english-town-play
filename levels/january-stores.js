/* Old Town's other stores in January: a short real visit at each one practises the words she can see there.
   The bakery for bread and cake, the noodle shop for soup and rice, the fish stall for counting, the shoe shop, the
   tailor, Lily's flowers, the farm, the barber, the school and the boat hut. Their lines are in curriculum/lines.csv
   (shop = the building id in places/old-town.js), so a visit uses the same lesson formats as the five shops.

   A visit is two or three turns with words she already knows and hasn't mastered (js/core/memory.js), once a day per
   store; after that, or when she knows none of its words yet, the person just says their usual line (places/visits.js).
   Every answer counts in the word memory, and each right answer earns a coin.

   window.DATA.STORES[id]  {name, voice, art, kokoro, title, icon, words}
   DATA.January.storeVisit(id) → Promise<true if a visit ran>
   Visits.storeHook(b)        called by places/visits.js at the counter of a building with no lesson */
(function () {
  'use strict';
  var D = window.DATA; if (!D) { return; }
  // kokoro: the Kokoro voice for game/tools/make_voices.py; art: the person's sprite (places/old-town.js npc);
  // face: their painted face (assets/characters/face-<face>.png), the talk portrait, so it matches their mini-game card (Daniel, 18 Dec)
  var STORES = {
    bakery:    { name: 'Mrs Lee',     voice: 'mrslee',  kokoro: 'bf_emma',    art: 'grandma', face: 'mrslee',        title: 'Bakery',  icon: 'shop',
                 words: ['bread', 'cake', 'cookie', 'sandwich', 'toast', 'chocolate'] },
    noodles:   { name: 'Uncle Bo',    voice: 'unclebo', kokoro: 'am_adam',    art: 'waiter', face: 'bo',         title: 'Noodles', icon: 'shop',
                 words: ['noodles', 'soup', 'rice', 'chicken', 'egg', 'meat', 'tea', 'water', 'juice', 'milk'] },
    fish:      { name: 'Uncle Chan',  voice: 'chan',    kokoro: 'am_onyx',    art: 'look-11', face: 'chan',         title: 'Fish',    icon: 'shop',
                 words: ['one', 'two', 'three', 'four', 'five', 'big', 'small', 'salt', 'lemon'] },
    shoes:     { name: 'Uncle Ming',  voice: 'ming',    kokoro: 'bm_lewis',   art: 'office-man',     title: 'Shoes',   icon: 'shop',
                 words: ['shoes', 'socks', 'black', 'brown', 'white', 'red', 'blue'] },
    tailor:    { name: 'Mrs Yip',     voice: 'yip',     kokoro: 'bf_alice',   art: 'boutique-owner', face: 'yip', title: 'Tailor',  icon: 'shop',
                 words: ['shirt', 'dress', 'coat', 'skirt', 'jacket', 'scarf', 'red', 'blue', 'green', 'pink', 'purple'] },
    flowers:   { name: 'Lily',        voice: 'lily',    kokoro: 'af_sky',     art: 'passer-lily', face: 'lily',    title: 'Flowers', icon: 'shop',
                 words: ['red', 'yellow', 'pink', 'purple', 'white', 'one', 'two', 'three', 'four', 'five', 'six'] },
    farmhouse: { name: 'Farmer Jo',   voice: 'jo',      kokoro: 'am_echo',    art: 'jo', face: 'jo',      title: 'Farm',    icon: 'house',
                 words: ['egg', 'apple', 'pear', 'carrot', 'potato', 'corn', 'tomato', 'dog', 'cat'] },
    barber:    { name: 'Mr Kwok',     voice: 'kwok',    kokoro: 'bm_daniel',  art: 'office-man', face: 'kwok',     title: 'Barber',  icon: 'shop',
                 words: ['hair', 'face', 'ear', 'neck'] },
    school:    { name: 'Miss Chen',   voice: 'chen',    kokoro: 'af_jessica', art: 'look-2', face: 'chen',     title: 'School',  icon: 'book',
                 words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'boy', 'girl'] },
    boathut:   { name: 'Mr Tam',      voice: 'tam',     kokoro: 'am_fenrir',  art: 'look-4', face: 'tam',      title: 'Boats',   icon: 'map',
                 words: ['water', 'umbrella', 'hat', 'wind', 'rain', 'big', 'small'] }
  };
  D.STORES = STORES;
  D.January = D.January || {};

  // The talking character for each store person (ui/parts/speaker.js), registered once the page has loaded.
  function cast() {
    if (!window.Speaker || !Speaker.CAST) { return; }
    Object.keys(STORES).forEach(function (id) { var s = STORES[id]; if (!Speaker.CAST[s.voice]) { Speaker.CAST[s.voice] = { name: s.name, art: s.art, face: s.face }; } });
  }
  if (typeof document !== 'undefined') { document.addEventListener('DOMContentLoaded', cast); }

  // Once a day per store, kept apart from the main save so an old save never changes shape.
  var KEY = 'englishtown.stores.v1';
  function seen() { try { var j = JSON.parse(localStorage.getItem(KEY) || '{}'); return j && typeof j === 'object' ? j : {}; } catch (e) { return {}; } }
  function mark(id, day) { try { var j = seen(); j[id] = day; localStorage.setItem(KEY, JSON.stringify(j)); } catch (e) { } }

  D.January.storeVisit = function (id) {
    var s = STORES[id], ET = window.ET, L = window.Lessons;
    // a place that is a full lesson place now (levels/01-january.js) has its lessons instead
    if (!s || D.SHOPS[id] || !ET || !L || !L.practice || !window.Formats) { return Promise.resolve(false); }
    var S = ET.S(); if (!S || S.phase === 'asleep') { return Promise.resolve(false); }
    var day = S.day || 1; if (seen()[id] === day) { return Promise.resolve(false); }
    var known = Object.keys(S.known || {}).filter(function (w) { return D.WORDS[w]; });
    var ask = window.Memory ? Memory.askable(known) : known;
    var mine = s.words.filter(function (w) { return ask.indexOf(w) >= 0; });
    if (!mine.length) { return Promise.resolve(false); }
    mark(id, day);
    return L.practice(id, { known: ask, focus: mine, turns: 3, help: true }).then(function (r) {
      if (r && r.total) { S.coins = (S.coins || 0) + (r.score || 0); if (ET.hud) { ET.hud(); } }
      return !!(r && r.total);
    });
  };

  if (typeof window !== 'undefined') {
    var hook = function () { if (window.Visits && !Visits.storeHook) { Visits.storeHook = function (b) { return D.January.storeVisit(b && b.id); }; } };
    hook(); if (typeof document !== 'undefined') { document.addEventListener('DOMContentLoaded', hook); }
  }
})();

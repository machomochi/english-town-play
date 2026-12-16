/* February: Market Lane, numbers and prices. 82 words over 24 days (plans/february-plan.md; decided by Daniel on
   16 December: 82 words, prices in yuan, the keepers' names, Sam at the ice cream shop). Build list: plans/february-build.md.
   Loads after levels/levels.js and levels/words-02.js. It only registers the month (Levels.add): nothing here changes
   DATA until February is the live month, so January plays exactly as before.

   Still closed: ready is false, and Levels.missing(2) lists what is left (Market Lane's place file, the talk tasks,
   lesson lines, his texts, missions, picture cards). Open it for building with ?month=2 on the URL.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-02.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // The new lesson places. Ids avoid Old Town's building ids (fish, temple, shoes, noodles, tailor).
  // kokoro: the proposed Kokoro voice for game/tools/make_voices.py (check it against the voice list before recording);
  // art: the character the keeper is recoloured from (a stand-in until Francis's portraits arrive).
  // talk: the evening conversation's tasks, written with the lesson lines (plans/february-plan.md, "Talk tasks").
  // goPic: empty until the place's word card exists (ui/parts/mission.js shows a card by its emoji; no emoji on screen).
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [] }, o); }
  var SHOPS = {
    veg:        place({ name: 'VEGETABLES', title: 'Vegetables', npc: 'Auntie Ping', voice: 'ping', kokoro: 'bf_isabella', art: 'grandma',
                        go: 'Go to the vegetable stall in Market Lane.', goPic: '' }),
    fishmarket: place({ name: 'FISH AND MEAT', title: 'Fish and meat', npc: 'Auntie Kam', voice: 'kam', kokoro: 'af_alloy', art: 'clerk',
                        go: 'Go to the fish and meat stall in Market Lane.', goPic: '' }),
    chaa:       place({ name: 'TEA RESTAURANT', title: 'Tea restaurant', npc: 'Fai', voice: 'fai', kokoro: 'bm_fable', art: 'waiter',
                        go: 'Go to the tea restaurant in Market Lane.', goPic: '' }),
    icetea:     place({ name: 'ICE CREAM', title: 'Ice cream and tea', npc: 'Sam', voice: 'sam', kokoro: 'am_liam', art: 'student',
                        go: 'Go to the ice cream shop in Market Lane.', goPic: '' }),
    clothes:    place({ name: 'CLOTHES', title: 'Clothes stall', npc: 'Mui', voice: 'mui', kokoro: 'af_river', art: 'boutique-owner',
                        go: "Go to Mui's clothes stall in Market Lane.", goPic: '' }),
    bargain:    place({ name: 'BARGAIN STREET', title: 'Bargain Street', npc: 'Tony', voice: 'tony', kokoro: 'am_santa', art: 'office-man',
                        go: "Go to Tony's stall on Bargain Street.", goPic: '' }),
    nails:      place({ name: 'NAILS', title: 'Nail salon', npc: 'Kiki', voice: 'kiki', kokoro: 'af_aoede', art: 'passer-lily',
                        go: "Go to Kiki's nail salon in Market Lane.", goPic: '' }),
    lucky:      place({ name: 'LUCKY DRAW', title: 'Lucky draw', npc: 'Mr Luk', voice: 'luk', kokoro: 'bf_lily', art: 'driver',
                        go: 'Go to the lucky draw stand in Market Lane.', goPic: '' }),
    court:      place({ name: 'TEMPLE COURT', title: 'Temple Court', icon: 'house', npc: 'Old Mr Yuen', voice: 'lau', art: 'passer-lee',
                        go: 'Go to Temple Court. The lanterns are up!', goPic: '' })
  };

  // The 24 days (plans/february-plan.md, section 4; plans/levels.md, "February"). Three visits a day; the third ends
  // with the talk. Short review visits to January's places: café day 2, bus 4, bakery 10, tailor 12, clinic 19, noodles 23.
  // No place two days running and no place first two days running (checked by checks/months.js).
  var PLAN = [
    ['home', 'mart', 'veg'], ['cafe', 'fishmarket', 'chaa'], ['mart', 'veg', 'home'], ['bus', 'chaa', 'fishmarket'],
    ['veg', 'icetea', 'home'], ['court', 'chaa', 'lumi'], ['fishmarket', 'veg', 'mart'], ['chaa', 'bargain', 'home'],
    ['veg', 'icetea', 'clothes'], ['bakery', 'chaa', 'lucky'], ['clothes', 'fishmarket', 'home'], ['tailor', 'veg', 'chaa'],
    ['clothes', 'nails', 'lumi'], ['bargain', 'chaa', 'home'], ['clothes', 'lucky', 'veg'], ['nails', 'bargain', 'icetea'],
    ['clothes', 'chaa', 'home'], ['lucky', 'fishmarket', 'bargain'], ['clinic', 'clothes', 'nails'], ['bargain', 'chaa', 'lucky'],
    ['clothes', 'icetea', 'home'], ['bargain', 'lumi', 'chaa'], ['noodles', 'clothes', 'lucky'], ['nails', 'bargain', 'lumi']];

  Levels.add(2, {
    name: 'February',
    place: 'market-lane',          // where the month happens (game/places/market-lane.js, not built yet)
    shops: SHOPS,
    plan: PLAN,
    gift: { day: 24, shop: 'lumi' },   // she buys the red bag at Lumi (plans/levels.md)
    level: { objectiveLang: 'zh', money: 'yuan', moneySign: '¥' },
    // The Lunar New Year market: from the real date (6 February 2027), or her sixth day if she starts later
    // (plans/february-plan.md, section 3). Read by the town life owner when the festival is built.
    festival: { date: '2027-02-06', day: 6, place: 'court' },
    missions: [],                  // one a day, written with February's lines
    texts: [],                     // his morning texts: lines.csv rows (format text, month 2) once the story is approved
    ready: false
  });
})();

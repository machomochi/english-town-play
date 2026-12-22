/* January: 200 words over 25 days (plans/vocabulary-plan.md, chosen by Daniel on 15 December).
   Loads after js/data.js and before levels/words.js (which fills each place's words from curriculum/words.csv).
   Adds two lesson places, Home (him, in her room) and Street (Lily, a neighbour, outside), and replaces the
   12-day plan with 25 days. The words each place teaches, and their order, come only from curriculum/. */
(function () {
  'use strict';
  var D = window.DATA; if (!D) { return; }
  var him = (window.CONFIG && CONFIG.boyfriendName) || 'HIM';
  var TH = /thank/i, HI = /\b(hello|hi|hey|good morning)\b/i, BYE = /\b(bye|goodbye|see you)\b/i;

  D.SHOPS.home = {
    name: 'HOME', npc: him, voice: 'bf', go: 'Go home. He is waiting for you.', goPic: '🏠', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to him', pic: '🙋', re: HI, ask: "Hey, you're back! How was your day?", ok: 'I missed you!', hint: 'Hello!', no: ["Bye!","Good night!"] },
      { id: 'want', label: 'Ask him for your phone', pic: '📱', re: /\b(phone|book|key|photo|clock)s?(?![a-z])/i, ask: 'What are you looking for?', ok: 'Here it is!', hint: 'My phone, please.', needs: 'phone', no: ["Me phone, please.","I phone, please.","Mine phone, please."] },
      { id: 'love', label: 'Tell him you love him', pic: '❤️', re: /\blove\b/i, ask: 'Come here. I missed you today.', ok: 'I love you too!', hint: 'I love you!', needs: 'love', no: ["I loves you!","Me love you!","I love you too!"] },
      { id: 'thanks', label: 'Thank him', pic: '😊', re: TH, ask: 'I made you some tea.', ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ["Thanks you!","Thank for you!","You're welcome!"] },
      { id: 'bye', label: 'Say bye to him', pic: '👋', re: BYE, ask: 'I have to go out for a bit.', ok: 'Bye! See you soon!', hint: 'Bye!', needs: 'bye', no: ["Hello!","Good morning!"] }]
  };
  D.SHOPS.street = {
    name: 'STREET', npc: 'LILY', voice: 'lily', go: 'Go outside. Lily wants to say hi.', goPic: '🌼', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Lily', pic: '🙋', re: HI, ask: 'Hi, neighbour! Nice to see you!', ok: 'Lovely day, right?', hint: 'Hello!', no: ["Bye!","Good night!"] },
      { id: 'see', label: 'Tell Lily what you can see', pic: '🐱', re: /\b(cat|dog|bird|flower|tree|ball|bike|sun|moon|star|sky|sea|cloud|people)s?(?![a-z])/i, ask: 'Look over there! What can you see?', ok: 'Oh, yes! I see it too!', hint: 'A cat!', needs: 'cat', no: ["An cat!","Cat a!"] },
      { id: 'sky', label: 'Tell Lily about the weather', pic: '☀️', re: /\b(sun|rain|wind|cloud|sunny|rainy|windy|cloudy)s?(?![a-z])/i, ask: "What's the weather like today?", ok: "Yes, you're right!", hint: 'Sun!', needs: 'sun', no: ["A sun!","The suns!"] },
      { id: 'bye', label: 'Say goodbye to Lily', pic: '👋', re: BYE, ask: 'Okay, I have to go. See you!', ok: 'Bye! See you later!', hint: 'Bye!', needs: 'bye', no: ["Hello!","Good morning!"] }]
  };
  // Wave 1 of the new lesson places (plans/01-january/january-polish.md, item 1): food at the bakery, the noodle shop and the farm.
  // Each is a building in places/old-town.js with its keeper; the people's voices are in levels/january-stores.js.
  var EAT = /\b(bread|cake|cookie|sandwich|toast|egg|cheese|chocolate|butter)s?(?![a-z])/i;
  D.SHOPS.bakery = {
    name: 'BAKERY', title: 'Bakery', icon: 'shop', npc: 'Mrs Lee', voice: 'mrslee', go: 'Go to the bakery. Mrs Lee needs hands this morning.', goPic: '🍞', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Mrs Lee', pic: '🙋', re: HI, ask: 'Good morning, dear! Come in, come in.', ok: 'Hello! The bread is still warm.', hint: 'Good morning!', no: ['Bye!', 'Good night!'] },
      { id: 'want', label: 'Ask Mrs Lee for something to eat', pic: '🍞', re: EAT, ask: 'What would you like today?', ok: 'Good choice! Here you are.', hint: 'Bread, please.', needs: 'bread', no: ['A bread, please.', 'Me bread, please.', 'Bread you, please.'] },
      { id: 'thanks', label: 'Thank Mrs Lee', pic: '😊', re: TH, ask: 'Here you are. Have a lovely day!', ok: "You're welcome, dear!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Mrs Lee', pic: '👋', re: BYE, ask: 'Come back tomorrow for fresh bread!', ok: 'Bye, dear! See you!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  D.SHOPS.noodles = {
    name: 'NOODLES', title: 'Noodles', icon: 'shop', npc: 'Uncle Bo', voice: 'unclebo', go: 'Go to the noodle shop. Uncle Bo needs help at lunchtime.', goPic: '🍜', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Uncle Bo', pic: '🙋', re: HI, ask: 'Hi! Sit down, sit down!', ok: 'Hello! Nice to see you again.', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'eat', label: 'Tell Uncle Bo what you want to eat', pic: '🍜', re: /\b(noodles?|rice|soup|chicken|fish|meat)(?![a-z])/i, ask: 'What would you like to eat?', ok: 'Okay! It will be ready soon.', hint: 'Noodles, please.', needs: 'noodles', no: ['A noodles, please.', 'Me noodles, please.', 'Noodles you, please.'] },
      { id: 'spoon', label: 'Ask Uncle Bo for a spoon', pic: '🥄', re: /\bspoons?(?![a-z])/i, ask: "Here's your soup! Careful, it's hot.", ok: 'Oh, sorry! Here you go.', hint: 'A spoon, please.', needs: 'spoon', no: ['Spoon me, please.', 'A plate, please.', 'Spoon is please.'] },
      { id: 'thanks', label: 'Thank Uncle Bo', pic: '😊', re: TH, ask: 'Was it good?', ok: "You're welcome! Come again.", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Uncle Bo', pic: '👋', re: BYE, ask: 'Okay, see you next time!', ok: 'Bye! Take care!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  D.SHOPS.farmhouse = {
    name: 'FARM', title: 'Farm', icon: 'house', npc: 'Farmer Jo', voice: 'jo', go: 'Go up Hill Road to the farm. Farmer Jo needs help with the eggs.', goPic: '🍎', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Farmer Jo', pic: '🙋', re: HI, ask: 'Hello there! You came all the way up the hill!', ok: 'Welcome to the farm!', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'fruit', label: 'Ask Farmer Jo for some fruit', pic: '🍎', re: /\b(apple|banana|orange|grape|pear|peach|lemon|mango|strawberr(y|ies))s?(?![a-z])/i, ask: 'What fruit would you like?', ok: 'Picked this morning! Here you go.', hint: 'An apple, please.', needs: 'apple', no: ['A apple, please.', 'Me apple, please.', 'Apple you, please.'] },
      { id: 'thanks', label: 'Thank Farmer Jo', pic: '😊', re: TH, ask: "Here's a bag for you.", ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Farmer Jo', pic: '👋', re: BYE, ask: 'Be careful going down the hill!', ok: 'Bye! Come back soon!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  // Wave 2: clothes at the tailor (Mrs Yip) and hair at the barber (Mr Kwok).
  D.SHOPS.tailor = {
    name: 'TAILOR', title: 'Tailor', icon: 'shop', npc: 'Mrs Yip', voice: 'yip', go: 'Go to Mrs Yip, the tailor. She has mending for you.', goPic: '🧥', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Mrs Yip', pic: '🙋', re: HI, ask: 'Hello, dear! Come in.', ok: 'Nice to see you!', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'fix', label: 'Tell Mrs Yip what needs fixing', pic: '🧥', re: /\b(coat|jacket|skirt|pants|scarf|socks|dress|shirt)s?(?![a-z])/i, ask: 'What do you need fixed today?', ok: 'No problem. I can do that.', hint: 'My coat, please.', needs: 'coat', no: ['I coat, please.', 'Coat my, please.', 'A my coat, please.'] },
      { id: 'size', label: 'Tell Mrs Yip it is too big', pic: '📏', re: /\b(big|small)(?![a-z])/i, ask: 'Try it on. How is it?', ok: "Okay, I'll make it a little smaller.", hint: 'Too big!', needs: 'big', no: ['Too bigs!', 'Is big too!', 'Very too big!'] },
      { id: 'thanks', label: 'Thank Mrs Yip', pic: '😊', re: TH, ask: 'All done! Here you are.', ok: "You're welcome, dear!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Mrs Yip', pic: '👋', re: BYE, ask: 'Come back any time!', ok: 'Bye, dear!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  D.SHOPS.barber = {
    name: 'BARBER', title: 'Barber', icon: 'shop', npc: 'Mr Kwok', voice: 'kwok', go: 'Go to the barber. Mr Kwok always has news.', goPic: '💈', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Mr Kwok', pic: '🙋', re: HI, ask: 'Hello! Sit down, please.', ok: 'Nice to see you again!', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'wash', label: 'Ask Mr Kwok to wash your hair', pic: '🚿', re: /\b(wash|hair)(?![a-z])/i, ask: 'What would you like today?', ok: 'Sure. Lean back for me.', hint: 'Wash my hair, please.', needs: 'wash', no: ['Hair wash me, please.', 'My hair wash you.', 'Wash you hair, please.'] },
      { id: 'thanks', label: 'Thank Mr Kwok', pic: '😊', re: TH, ask: 'All done! You look great.', ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Mr Kwok', pic: '👋', re: BYE, ask: 'See you next month!', ok: 'Bye! Take care!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  // Wave 3: moving words with Miss Chen at the school (Grandpa Lau and Auntie Fong come when they can be talked to).
  D.SHOPS.school = {
    name: 'SCHOOL', title: 'School', icon: 'book', npc: 'Miss Chen', voice: 'chen', go: "Go to the school. School's out, and Miss Chen needs help.", goPic: '🏫', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Miss Chen', pic: '🙋', re: HI, ask: "Hello! School's out. Come in!", ok: 'Nice to see you!', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'kids', label: 'Tell the children to walk', pic: '🚶', re: /\b(walk|wait|stop)(?![a-z])/i, ask: 'The children are running everywhere!', ok: 'Thank you! They listen to you.', hint: 'Walk, please!', needs: 'walk', no: ['Walks, please!', 'You walk me!', 'Please walking!'] },
      { id: 'thanks', label: 'Thank Miss Chen', pic: '😊', re: TH, ask: 'Here, the children made this card for you.', ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Miss Chen', pic: '👋', re: BYE, ask: 'See you tomorrow!', ok: 'Bye! Come back soon!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  // Wave 3, people outdoors (places/old-town.js people; talking to them starts the lesson): Grandpa Lau in Banyan
  // Square with the town's places, Auntie Fong at her door with her family photos.
  D.SHOPS.lau = {
    name: 'GRANDPA LAU', title: 'Banyan Square', icon: 'map', npc: 'Grandpa Lau', voice: 'lau', go: 'Grandpa Lau in Banyan Square needs help with his letters.', goPic: '✉️', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Grandpa Lau', pic: '🙋', re: HI, ask: 'Hello, young lady! Sit with me a minute.', ok: 'Lovely day, isn\'t it?', hint: 'Hello!', no: ['Bye!', 'Good night!'] },
      { id: 'way', label: 'Ask Grandpa Lau the way to the bank', pic: '🏦', re: /\b(bank|station|hotel|market|bridge|road)s?(?![a-z])/i, ask: 'Where do you need to go?', ok: 'Go down this road, then turn left.', hint: 'Where is the bank?', needs: 'bank', no: ['Where the bank is?', 'Bank where?', 'Where is bank the?'] },
      { id: 'thanks', label: 'Thank Grandpa Lau', pic: '😊', re: TH, ask: 'There you go. Easy!', ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Grandpa Lau', pic: '👋', re: BYE, ask: 'Off you go. Thank you for your help!', ok: 'Bye! See you tomorrow!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  D.SHOPS.fong = {
    name: 'AUNTIE FONG', title: "Auntie Fong's", icon: 'house', npc: 'Auntie Fong', voice: 'fong', go: 'Go next door. Auntie Fong wants to see you.', goPic: '📷', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say good morning to Auntie Fong', pic: '🙋', re: HI, ask: 'Good morning, my girl!', ok: 'So nice to see you! Come and look at my photos.', hint: 'Good morning!', no: ['Good night!', 'Bye!'] },
      { id: 'family', label: 'Tell Auntie Fong about your family', pic: '👪', re: /\b(mother|father|sister|brother|baby|family|mum|dad)s?(?![a-z])/i, ask: 'Who is in your family?', ok: 'How lovely! You must miss them.', hint: 'My mother and my father.', needs: 'mother', no: ['I mother and I father.', 'Me mother and me father.', 'My mother and I father.'] },
      { id: 'thanks', label: 'Thank Auntie Fong', pic: '😊', re: TH, ask: 'Here, take some fruit home with you.', ok: "You're welcome, my girl!", hint: 'Thank you!', needs: 'thankyou', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] },
      { id: 'bye', label: 'Say goodbye to Auntie Fong', pic: '👋', re: BYE, ask: 'Come back later. The cats like you!', ok: 'Bye, my girl! See you soon!', hint: 'Bye!', needs: 'bye', no: ['Hello!', 'Good morning!'] }]
  };
  // Lily talks in lessons like the shop people (the speaker, ui/parts/speaker.js), and her mouth moves in the street
  // (js/core/actors.js). Both load after this file, so this waits until the page has loaded every script.
  function cast() {
    if (window.Speaker && Speaker.CAST && !Speaker.CAST.lily) { Speaker.CAST.lily = { name: 'Lily', art: 'passer-lily', face: 'lily' }; }
    if (window.Speaker && Speaker.CAST) { [['lau', 'Grandpa Lau', 'passer-lee'], ['fong', 'Auntie Fong', 'grandma']].forEach(function (x) { if (!Speaker.CAST[x[0]]) { Speaker.CAST[x[0]] = { name: x[1], art: x[2], face: x[0] }; } }); }
    if (window.Actors) {
      if (Actors.WHO && !Actors.WHO['passer-lily']) { Actors.WHO['passer-lily'] = { walk: 1, talk: 1 }; }
      if (Actors.BY_SHOP && !Actors.BY_SHOP.street) { Actors.BY_SHOP.street = 'passer-lily'; }
      // the keepers of the new lesson places stand behind their counters (their sprites from places/old-town.js)
      if (Actors.BY_SHOP) { [['bakery', 'grandma'], ['noodles', 'waiter'], ['farmhouse', 'jo'], ['tailor', 'boutique-owner'], ['barber', 'office-man'], ['school', 'look-2']].forEach(function (x) { if (!Actors.BY_SHOP[x[0]]) { Actors.BY_SHOP[x[0]] = x[1]; } }); }
    }
  }
  if (typeof document === 'undefined') { /* node (tools/lines.js) */ } else if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', cast); } else { cast(); }

  /* ---------- the 25 days (plans/01-january/january-polish.md, item 1) ---------- */
  // Fifteen lesson places. Three visits a day; the third one ends with the conversation. No place comes up two days
  // running, and the café is the first stop 4 times. A place that isn't built yet (no D.SHOPS entry) is swapped for
  // one of the places that still teach its words, chosen so the no-repeat rule still holds; when its wave lands, the
  // table fills itself in. Day 1 is unchanged, and Lumi is last on day 25 (the Kucci glasses,
  // plans/story.md: January's story "Two secrets" runs through the day-pinned rows of curriculum/lines.csv).
  var PLAN = [
    ['cafe', 'bus', 'clinic'], ['lumi', 'bakery', 'home'], ['clinic', 'mart', 'bus'], ['home', 'cafe', 'lumi'], ['street', 'noodles', 'mart'],
    ['bus', 'bakery', 'clinic'], ['home', 'farmhouse', 'cafe'], ['lumi', 'street', 'mart'], ['clinic', 'fong', 'home'], ['cafe', 'tailor', 'bus'],
    ['street', 'mart', 'lumi'], ['barber', 'home', 'clinic'], ['bakery', 'lau', 'cafe'], ['lumi', 'school', 'noodles'], ['cafe', 'clinic', 'street'],
    ['bus', 'farmhouse', 'mart'], ['fong', 'cafe', 'lumi'], ['tailor', 'home', 'clinic'], ['street', 'school', 'bus'], ['cafe', 'barber', 'mart'],
    ['fong', 'lumi', 'home'], ['bakery', 'street', 'cafe'], ['lau', 'farmhouse', 'noodles'], ['barber', 'school', 'street'], ['fong', 'tailor', 'lumi']];
  // where a not-yet-built place's words are taught until then (curriculum/words.csv), tried first
  var STANDIN = { bakery: ['cafe', 'mart'], noodles: ['mart', 'cafe'], farmhouse: ['mart', 'cafe'], tailor: ['lumi', 'mart', 'bus'], barber: ['clinic', 'home', 'cafe'], lau: ['bus', 'street', 'mart'], school: ['bus', 'street', 'cafe'], fong: ['home', 'street', 'mart'] };
  D.January = D.January || {};
  D.January.PLAN = PLAN;
  D.January.days = function () {
    var ready = function (p) { return !!D.SHOPS[p]; };
    var any = ['cafe', 'mart', 'lumi', 'bus', 'clinic', 'home', 'street'].concat(Object.keys(D.SHOPS).filter(function (p) { return PLAN.some(function (d) { return d.indexOf(p) >= 0; }); }));
    var out = PLAN.map(function (d) { return d.map(function (p) { return ready(p) ? p : null; }); });
    var slots = []; PLAN.forEach(function (d, i) { d.forEach(function (p, j) { if (!ready(p)) { slots.push([i, j, p]); } }); });
    // strict: no place two days running; then: at most one place shared with the day before or after; last: only no
    // place twice in one day (while few places are built, the strict rule can't always hold)
    var level = 2;
    function ok(i) {
      var d = out[i]; if (d.indexOf(null) >= 0) { return true; }
      if (d[0] === d[1] || d[1] === d[2] || d[0] === d[2]) { return false; }
      return [i - 1, i + 1].every(function (k) {
        var e = out[k]; if (!e || e.indexOf(null) >= 0) { return true; }
        var same = d.filter(function (p) { return e.indexOf(p) >= 0; }).length;
        return level === 2 ? same === 0 : level === 1 ? same <= 1 && d[0] !== e[0] : true;
      });
    }
    function go(k) {
      if (k === slots.length) { return true; }
      var i = slots[k][0], j = slots[k][1], c = (STANDIN[slots[k][2]] || []).concat(any);
      for (var n = 0; n < c.length; n++) { if (!ready(c[n])) { continue; } out[i][j] = c[n]; if (ok(i) && go(k + 1)) { return true; } }
      out[i][j] = null; return false;
    }
    while (level >= 0 && !go(0)) { level--; }
    return out;
  };
  D.DAYS = D.January.days();
  D.GIFT = { day: D.DAYS.length, shop: 'lumi' };
  // The level's settings. objectiveLang 'zh': the lesson objective shows in Simplified Chinese after an English
  // "OBJECTIVE:" label (Daniel, 16 Dec: Chinese objectives for the easy early months, English later). The Chinese is in
  // curriculum/goals-zh.csv (built into levels/goals-zh.js). A later month leaves it out, or sets 'en'.
  // recall: from day 2 she answers lesson questions from memory; the choices are only a hint (formats/recall.js)
  D.LEVEL = Object.assign({}, D.LEVEL, { month: 1, objectiveLang: 'zh', recall: { from: 2 },
    // The story (plans/story.md): debt = her friend's plane money, shown in Today's mission: 10 coins put aside after every
    // job, all of it after Mrs Yip's pay on day 25 (74 jobs). away = the cold week's mornings: he is out, she practises alone.
    debt: { total: 740, each: 10 }, away: [13, 20] });

  // His evening (plans/pickup-plan.md, plans/story.md "His evening"): where he waits once her three visits are done.
  // at: a `wait` point of the place file (game/places/old-town.js), else a building's door or a spot.
  // with: the person standing with him (ben, coco, bo, lau, fong, wong). alone: she goes home without him.
  // sad: after his closing line, the short sad picture (her alone under the street lamp). hold / prop: what he holds or
  // sits by (code-drawn in ui/parts/pickup.js). sleep: he is asleep. The lines are the pickup-d<day> rows of lines.csv.
  D.PICKUP = { month: 1,
    1: { at: 'cafe', hold: 'tea' }, 2: { at: 'mailbox', hold: 'letter' }, 3: { at: 'bus-stop' }, 4: { at: 'lumi' },
    5: { at: 'noodles', with: 'bo', inside: true, hold: 'takeaway' }, 6: { at: 'sea-view' }, 7: { at: 'barber', hold: 'phone' },
    8: { at: 'wish-tree', hold: 'paper' }, 9: { at: 'fong', with: 'fong', hold: 'rice' }, 10: { at: 'chess', with: 'lau', prop: 'chess' },
    11: { at: 'cafe', with: 'ben', inside: true },
    12: { at: 'pier', alone: true, sad: true }, 13: { at: 'bus-stop', alone: true, sad: true }, 14: { at: 'home', alone: true, sad: true },
    15: { at: 'noodles', with: 'bo', inside: true, prop: 'bowls', alone: true, sad: true }, 16: { at: 'lumi', with: 'coco', inside: true, alone: true, sad: true },
    17: { at: 'bakery', hold: 'bag', alone: true, sad: true }, 18: { at: 'bus-stop', sleep: true, alone: true, sad: true },
    19: { at: 'bench', sleep: true, alone: true, sad: true },
    20: { at: 'home' }, 21: { at: 'mailbox', hold: 'letter' }, 22: { at: 'pier' }, 23: { at: 'bus-stop', with: 'wong', alone: true },
    24: { at: 'chess', with: 'lau', prop: 'chess' }, 25: { at: 'home', hold: 'bowls' } };

  // Snippets (plans/snippets-plan.md; Daniel, 18 Dec): a painted moment with one line, English and the Chinese under it,
  // that plays once, right after she finishes a job at that place (ui/parts/snippets.js). at: the D.SHOPS id. from: not
  // before this day (the story beats of the second half). The lines are the snip-* rows of curriculum/lines.csv, the
  // paintings game/assets/snippets/<id>.jpg; a snippet whose painting is missing waits until it is there. soon: its painting
  // is not made yet, so the game skips it and loads nothing (take it off when the .jpg is committed).
  // night: plays that evening, after she meets Daniel. to: not after this day.
  D.SNIPPETS = { month: 1, list: [
    { id: 'snip-cafe', at: 'cafe' }, { id: 'snip-bus', at: 'bus' }, { id: 'snip-clinic', at: 'clinic' },
    { id: 'snip-lumi', at: 'lumi' }, { id: 'snip-bakery', at: 'bakery' }, { id: 'snip-home', at: 'home' },
    { id: 'snip-mart', at: 'mart' }, { id: 'snip-street', at: 'street' }, { id: 'snip-noodles', at: 'noodles' },
    { id: 'snip-farmhouse', at: 'farmhouse' }, { id: 'snip-fong', at: 'fong' }, { id: 'snip-tailor', at: 'tailor' },
    { id: 'snip-barber', at: 'barber' }, { id: 'snip-lau', at: 'lau' }, { id: 'snip-school', at: 'school' },
    { id: 'snip-cafe-2', at: 'cafe', from: 15 }, { id: 'snip-lumi-2', at: 'lumi', from: 17 },
    { id: 'snip-home-2', at: 'home', from: 18 }, { id: 'snip-home-3', at: 'home', from: 21 },
    { id: 'snip-tailor-2', at: 'tailor', from: 25 },
    // the 11 new ones (Daniel, 23 Dec), most of them about the two of them
    { id: 'snip-home-4', at: 'home', from: 12, to: 12 }, { id: 'snip-school-2', at: 'school', from: 24 },
    { id: 'snip-eve-4', night: 4 }, { id: 'snip-eve-6', night: 6 }, { id: 'snip-eve-8', night: 8 },
    { id: 'snip-eve-12', night: 12 }, { id: 'snip-eve-15', night: 15 }, { id: 'snip-eve-19', night: 19 },
    { id: 'snip-eve-20', night: 20 }, { id: 'snip-eve-22', night: 22 }, { id: 'snip-eve-25', night: 25 } ] };

  // Real-life missions: she says it to him, he presses K. One a day.
  D.MISSIONS = D.MISSIONS.slice(0, 12).concat(['Good morning!', 'A cookie, please.', 'I miss you.', 'Pink, please.', 'Ouch! My back hurts!',
    'Wait for me!', 'Come here, please!', 'The park, please.', 'Sorry!', 'Look! The moon!', 'More, please.', 'Good night!', 'Thank you! I love you!']);
  // His text when lesson lines have none for the day (the old phone screen in main.js): [what he says, her reply, word id].
  // Days 13 to 17 are the story's cold week (plans/story.md): short, practical texts, no "I love you".
  D.TEXTS = D.TEXTS.slice(0, 12).concat([['Morning. At work. Back late.', 'Good morning!', 'goodmorning'], ['A cookie for your lunch?', 'Yes, please.', 'yes'],
    ['A new toothbrush for you. Pink or purple?', 'Pink, please.', 'pink'], ['Back late. There is a cat at our door again.', 'Wow!', 'cat'], ['How is your back today?', 'Okay!', 'okay'],
    ["I'll be home at six. Wait for me?", 'Okay!', 'okay'], ['Night shift again. Dinner is in the fridge.', 'Okay!', 'okay'], ['Do you want to go to the park on Sunday?', 'Yes, please.', 'yes'],
    ['Come home early tonight? I love you.', 'I love you!', 'love'], ['Good morning! Look out of the window!', 'Wow!', 'window'], ['Making tea. Do you want some?', 'Yes, please.', 'yes'],
    ["Last night shift! I'm so tired. Good night!", 'Good night!', 'goodnight'], ['Four days are up. No more secrets. Go and see Coco first!', 'Okay!', 'okay']]);

  /* ---------- which new words a visit teaches ---------- */
  // 3, 3 and 2 new words for the day's first, second and third visit (8 a day). A place that is behind (fewer visits
  // left than its words need) teaches up to 5. Words that come in one sentence of curriculum/lines.csv come together.
  // A word with no picture card yet waits (no emoji on screen); it is taught on a later visit once its card exists.
  function visitsLeft(shop, day, visit) {
    var n = 0;
    D.DAYS.forEach(function (d, i) { d.forEach(function (s, j) { if (s === shop && (i + 1 > day || (i + 1 === day && j >= visit))) { n++; } }); });
    return Math.max(1, n);
  }
  var FIRST = ['hello', 'please', 'thankyou', 'yes', 'no', 'sorry', 'okay'];
  function newWords(shop, S, day, visit) {
    var W = D.WORDS, all = ((D.SHOPS[shop] || {}).words || []).filter(function (w) { return W[w] && !(S.known || {})[w]; });
    var ready = all.filter(function (w) { return W[w].pic !== false; });
    // While reviews pile up (more than 25 due today) a visit teaches one or two fewer, never under one; a place that
    // is behind still catches up (js/core/memory.js pace(), plans/research/words-per-day.md idea 1).
    var cut = window.Memory && Memory.pace ? Memory.pace().cut : 0;
    var target = Math.min(5, Math.max(Math.max(1, (visit < 2 ? 3 : 2) - cut), Math.ceil(all.length / visitsLeft(shop, day, visit))));
    // The polite words come first, and on days 1 and 2 a visit may teach up to 5 to fit them in: the story and the talks
    // ask for "Thank you!", "Sorry!" and "Yes, please!" from the first visit (January audit, 16 Dec; before, they came on
    // days 4 to 15).
    var first = FIRST.filter(function (w) { return ready.indexOf(w) >= 0; });
    if (first.length) {
      ready = first.concat(ready.filter(function (w) { return first.indexOf(w) < 0; }));
      if (day <= 2) { target = Math.max(target, Math.min(5, first.length)); }
    }
    var rows = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 1 && r.shop === shop && r.format === 'intro' && r.new; });
    var out = [];
    ready.forEach(function (w) {
      if (out.length >= target || out.indexOf(w) >= 0) { return; }
      var row = rows.filter(function (r) { return r.new.indexOf(w) >= 0 && r.new.every(function (x) { return ready.indexOf(x) >= 0; }); })[0];
      var group = row ? row.new : [w];
      if (out.length && out.length + group.length > target + 1) { return; }
      group.forEach(function (x) { if (out.indexOf(x) < 0) { out.push(x); } });
    });
    return out;
  }
  D.January = { newWords: newWords, visitsLeft: visitsLeft };
})();

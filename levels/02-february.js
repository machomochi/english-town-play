/* February: "Short on rent" (plans/story.md, approved by Daniel on 16 December). Market Lane, in the new city; Old Town
   is closed for the whole month. 82 words over 30 days (plans/02-february/february-plan.md; decided 16 December: 82 words, prices in
   yuan, the keepers' names). Build list: plans/02-february/february-build.md. Days and places: plans/levels.md, "February".
   Loads after levels/levels.js and levels/words-02.js. It only registers the month (Levels.add): nothing here changes
   DATA until February is the live month, so January plays exactly as before.

   Still closed: ready is false, and Levels.missing(2) lists what is left (Market Lane's place file, the talk tasks,
   lesson lines, picture cards). Open it for building with ?month=2 on the URL.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-02.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // The lesson places, all in Market Lane. Ids avoid Old Town's building ids (fish, temple, shoes, noodles, tailor).
  // kokoro: the Kokoro voice in game/tools/make_voices.py VOICES under the place's voice id (chosen 17 Dec); art: the character the keeper is recoloured from (a stand-in until Francis's portraits).
  // talk: the evening conversation's tasks (TALK below).
  // goPic: empty (no emoji); goWord: the word card the mission note shows for the place (ui/parts/mission.js).
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [] }, o); }
  var SHOPS = {
    veg:        place({ name: 'VEGETABLES', title: 'Vegetables', npc: 'Auntie Ping', voice: 'ping', kokoro: 'bf_isabella', art: 'grandma',
                        go: 'Go to the vegetable stall in Wet Market Hall.', goPic: '', goWord: 'cabbage' }),
    fishmarket: place({ name: 'FISH AND MEAT', title: 'Fish and meat', npc: 'Auntie Kam', voice: 'kam', kokoro: 'af_alloy', art: 'nurse',
                        go: "Go to Auntie Kam's fish stall in Wet Market Hall.", goPic: '', goWord: 'crab' }),
    rice:       place({ name: 'RICE SHOP', title: 'Rice shop', npc: 'Mrs Choi', voice: 'choi', kokoro: 'bf_alice', art: 'grandma',
                        go: "Go to Mrs Choi's rice shop in Dry Goods Alley.", goPic: '', goWord: 'rice' }),
    chaa:       place({ name: 'TEA RESTAURANT', title: 'Tea restaurant', npc: 'Fai', voice: 'fai', kokoro: 'bm_lewis', art: 'waiter',
                        go: 'Go to the tea restaurant on Tea Restaurant Row.', goPic: '', goWord: 'bowl' }),
    icetea:     place({ name: 'ICE CREAM', title: 'Ice cream and tea', npc: 'Leo', voice: 'leo', kokoro: 'am_echo', art: 'passer-bo',
                        go: "Go to Leo's ice cream shop in Market Lane.", goPic: '', goWord: 'icecream' }),
    clothes:    place({ name: 'CLOTHES', title: 'Clothes stall', npc: 'Mui', voice: 'mui', kokoro: 'af_nicole', art: 'boutique-owner',
                        go: "Go to Mui's clothes stall in Market Lane.", goPic: '', goWord: 'tshirt' }),
    bargain:    place({ name: 'BARGAIN STREET', title: 'Bargain Street', npc: 'Tony', voice: 'tony', kokoro: 'am_fenrir', art: 'office-man',
                        go: "Go to Tony's stall on Bargain Street.", goPic: '', goWord: 'boots' }),
    nails:      place({ name: 'NAILS', title: 'Nail salon', npc: 'Kiki', voice: 'kiki', kokoro: 'af_aoede', art: 'passer-lily',
                        go: "Go to Kiki's nail salon in Market Lane.", goPic: '', goWord: 'nail' }),
    lucky:      place({ name: 'LUCKY DRAW', title: 'Lucky draw', npc: 'Mr Luk', voice: 'luk', kokoro: 'bm_daniel', art: 'driver',
                        go: 'Go to the lucky draw stand in Market Lane.', goPic: '', goWord: 'prize' }),
    court:      place({ name: 'TEMPLE COURT', title: 'Temple Court', icon: 'house', npc: 'Old Mr Yuen', voice: 'yuen', kokoro: 'bm_fable', art: 'passer-lee',
                        go: 'Go to Temple Court. The lanterns are up!', goPic: '', goWord: 'lantern' })
  };

  // The evening conversation at each place (plans/02-february/february-plan.md, "Talk tasks"; wrong choices from its section 5).
  // A task shows once she knows the word in `needs`. `no`: near misses that teach (two grammar slips, at most one wrong
  // meaning, never a correct sentence, teen always against ty). Home keeps January's talk with him.
  var HI = /\b(hello|hi|hey)\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye)\b/i;
  var HOW = /^\W*how\s+much(\s+is\s+(it|this|that))?\W*$/i;
  var HOWNO = ['How much money?', 'How many?', 'How many yuan?'];
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '🙋', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function thanks(who, ask, ok, no) { return { id: 'thanks', label: 'Thank ' + who, pic: '😊', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: no || ["Thanks you!", 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok, no) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '👋', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: no || ['Hello!', 'Good morning!'] }; }
  function price(ask, ok, needs) { return { id: 'price', label: 'Ask how much it is', pic: '', re: HOW, ask: ask, ok: ok, hint: 'How much is it?', needs: needs, no: HOWNO }; }
  var TALK = {
    veg: [hi('Auntie Ping', 'Hello, dear! Everything is fresh today.', 'What can I get you?'),
      { id: 'two', label: 'Ask for two tomatoes', pic: '', re: /\btwo\s+tomatoes\b/i, ask: 'What would you like?', ok: 'Two tomatoes. Nice and red!', hint: 'Two tomatoes, please.', needs: 'tomato',
        no: ['Two tomato, please.', 'Two piece tomatoes, please.', 'Two piece tomato, please.'] },
      price('Anything else for you?', 'Fourteen yuan, please.', 'fourteen'),
      thanks('Auntie Ping', "Here's your change.", "You're welcome, dear.", ["You're welcome!", 'How much?', 'Fourteen yuan.']),
      bye('Auntie Ping', 'Come back tomorrow, okay?', 'Bye bye! Take care!')],
    fishmarket: [hi('Auntie Kam', 'Hello! Fish, crab, shrimp. All fresh!', 'What do you need today?'),
      { id: 'crab', label: 'Ask for a crab', pic: '', re: /\b(a|one)\s+crab\b(?!s)/i, ask: 'What would you like?', ok: 'This one is big. A good crab!', hint: 'A crab, please.', needs: 'crab',
        no: ['A crabs, please.', 'One crabs, please.', 'Two crab, please.'] },
      price('Do you want it?', 'Eighteen yuan. Very fresh!', 'eighteen'),
      bye('Auntie Kam', 'Here you go. See you tomorrow!', 'Bye! Cook it tonight!')],
    rice: [hi('Mrs Choi', 'Hello! Come in, come in.', 'What do you need?'),
      { id: 'eggs', label: 'Ask for twelve eggs', pic: '', re: /\btwelve\s+eggs\b/i, ask: 'Rice? Eggs? Noodles?', ok: 'Twelve eggs. Careful, they break!', hint: 'Twelve eggs, please.', needs: 'twelve',
        no: ['Twelve egg, please.', 'Twelve piece eggs, please.', 'Twenty eggs, please.'] },
      price('Anything else?', 'Eleven yuan, please.', 'eleven'),
      thanks('Mrs Choi', "Here's your change.", "You're welcome.", ["You're welcome!", 'How much?', 'Eleven yuan.']),
      bye('Mrs Choi', 'See you next time!', 'Bye! Say hello to your boyfriend!')],
    chaa: [{ id: 'hi', label: 'Say good evening to Fai', pic: '🙋', re: /\b(good\s+evening|hello|hi)\b/i, ask: 'Good evening! Sit anywhere you like.', ok: "Here's the menu.", hint: 'Good evening!',
        no: ['Good morning!', 'Good night!', 'Bye!'] },
      { id: 'order', label: 'Order soup and tea', pic: '', re: /\bsoup\b.*\band\b.*\btea\b|\btea\b.*\band\b.*\bsoup\b/i, ask: 'What would you like?', ok: 'A soup and a tea. Coming up!', hint: 'A soup and a tea, please.', needs: 'soup',
        no: ['A soup a tea, please.', 'One soup and one teas, please.', 'Soup tea, please.'] },
      { id: 'hot', label: 'Say hot or cold', pic: '', re: /\b(hot|cold)\s+tea\b/i, ask: 'Hot tea or cold tea?', ok: 'Okay!', hint: 'Hot tea, please.', needs: 'hot',
        no: ['Tea hot, please.', 'A hot, please.'] },
      { id: 'sticks', label: 'Ask for chopsticks', pic: '', re: /^\W*(some\s+)?chopsticks\b/i, ask: "Here's your soup. Do you need anything else?", ok: 'Here you go.', hint: 'Chopsticks, please.', needs: 'chopsticks',
        no: ['Chopstick, please.', 'A chopsticks, please.', 'Two chopstick, please.'] },
      thanks('Fai', 'Enjoy your soup!', 'No problem!'),
      bye('Fai', 'Thanks for coming. Good night!', 'Bye! See you tomorrow!', ['Hello!', 'Good evening!'])],
    icetea: [hi('Leo', 'Hey! Welcome!', 'What can I get you?'),
      { id: 'ice', label: 'Ask for an ice cream', pic: '', re: /\ban\s+ice\s*cream\b(?!s)/i, ask: 'Ice cream? Lemon tea?', ok: 'Good choice!', hint: 'An ice cream, please.', needs: 'icecream',
        no: ['A ice cream, please.', 'An ice creams, please.', 'One ice creams, please.'] },
      { id: 'cone', label: 'Ask for a cone', pic: '', re: /\ba\s+cone\b(?!s)/i, ask: 'In a cup or in a cone?', ok: 'A cone. Here you go!', hint: 'A cone, please.', needs: 'cone',
        no: ['An cone, please.', 'A cones, please.'] },
      thanks('Leo', "It's very sweet. Enjoy!", 'Any time!'),
      bye('Leo', 'See you!', 'Bye! Come back soon!')],
    clothes: [hi('Mui', 'Hello! Have a look!', 'Everything is new today.'),
      { id: 'which', label: 'Pick the red one', pic: '', re: /\bthe\s+red\s+one\b(?!s)/i, ask: 'Which one do you like?', ok: 'The red one. Very nice!', hint: 'The red one, please.', needs: 'this',
        no: ['The red ones, please.', 'The red, please.', 'A red, please.'] },
      { id: 'size', label: 'Ask for a small one', pic: '', re: /\ba\s+small\s+one\b/i, ask: 'What size?', ok: 'A small one. Here.', hint: 'A small one, please.', needs: 'size',
        no: ['A small, please.', 'A one small, please.', 'A big one, please.'] },
      price('It looks nice on you!', 'For you? Forty yuan.', 'price'),
      // payday (day 30): the red bag from her window (plans/story.md); the gift line comes after the talk
      { id: 'redbag', day: 30, label: 'Ask for the red bag', pic: '👜', re: /\bthe\s+red\s+bag\b(?!s)/i, ask: 'Payday today? What would you like?', ok: 'The red bag! I kept it for you.', hint: 'The red bag, please.', needs: 'bag',
        no: ['The bag red, please.', 'Red the bag, please.', 'The red, please.'] },
      bye('Mui', 'Thank you! Come again!', 'Bye bye!')],
    bargain: [hi('Tony', 'Hey! Boots! Belts! Gloves! Very cheap!', 'Have a look!'),
      price('Do you like it?', 'Fifty yuan. Very good price!', 'fifty'),
      { id: 'dear', label: 'Say it is too expensive', pic: '', re: /\btoo\s+expensive\b/i, ask: 'Fifty yuan. Very good price!', ok: 'Too expensive? No, no, no!', hint: "It's too expensive!", needs: 'expensive',
        no: ["It's too cheap!", "It's expensive too!", 'Too much expensive!'] },
      { id: 'offer', label: 'Offer forty yuan', pic: '', re: /^\W*forty(\s+yuan)?\W*$/i, ask: "Okay, okay. What's your price?", ok: 'Forty? Okay. Deal!', hint: 'Forty?', needs: 'forty',
        no: ['Fourteen?', 'Forty money?', 'Four ten?'] },
      thanks('Tony', 'Here you go. Good boots!', "You're a tough one!"),
      bye('Tony', 'Come back tomorrow. New things!', 'Bye!')],
    nails: [hi('Kiki', 'Hi! Sit down, please.', 'Show me your hands.'),
      { id: 'colour', label: 'Pick a colour', pic: '', re: /^\W*(gold|silver|red|pink|blue|green|yellow|black|white|purple)(,?\s+please)?\W*$/i, ask: 'Which colour would you like?', ok: 'Ooh, so pretty!', hint: 'Gold, please.', needs: 'gold',
        no: ['Colour gold, please.', 'A gold, please.'] },
      { id: 'nice', label: 'Tell Kiki it looks nice', pic: '', re: /\bvery\s+nice\b|\bit'?s\s+nice\b(?!\s+very)/i, ask: 'All done! Do you like it?', ok: "Yay! I'm so happy!", hint: "Yes! It's very nice!", needs: 'nice',
        no: ["Yes! It's very cheap!", "Yes! It's nice very!"] },
      thanks('Kiki', "Okay, they're dry now.", "You're welcome!"),
      bye('Kiki', 'Come back soon!', 'Bye! Be careful with your nails!')],
    lucky: [{ id: 'hi', label: 'Say good afternoon to Mr Luk', pic: '🙋', re: /\b(good\s+afternoon|hello|hi)\b/i, ask: 'Good afternoon! Lucky draw! One ticket, one spin!', ok: 'Do you have a ticket?', hint: 'Good afternoon!',
        no: ['Good night!', 'Good morning!', 'Bye!'] },
      { id: 'number', label: 'Read your ticket number', pic: '', re: /^\W*(number\s+)?seventy\W*$/i, ask: 'Your ticket says 70. Can you read it?', ok: 'Seventy! Okay, spin the wheel!', hint: 'Seventy.', needs: 'seventy',
        no: ['Seventeen.', 'Seven.', 'Seven ten.'] },
      { id: 'won', label: 'Say what you won', pic: '', re: /\bwon\b.*\bprize\b/i, ask: 'Look at the wheel! What did you win?', ok: "Yes! You're lucky today!", hint: 'I won a prize!', needs: 'prize',
        no: ['I win a prize!', 'I won a prizes!'] },
      bye('Mr Luk', 'Come back with a new ticket!', 'Bye! Good luck!')],
    court: [hi('Old Mr Yuen', 'Hello, young lady. Look at the lanterns!', 'I make them all myself.'),
      { id: 'lantern', label: 'Ask for a red lantern', pic: '', re: /\ba\s+red\s+lantern\b(?!s)/i, ask: 'Would you like one?', ok: 'A red one. Very lucky!', hint: 'A red lantern, please.', needs: 'lantern',
        no: ['A lantern red, please.', 'A red lanterns, please.'] },
      { id: 'newyear', label: 'Say Happy New Year', pic: '', re: /\bhappy\s+new\s+year\b(?!s)/i, ask: 'The New Year is coming soon.', ok: 'Happy New Year to you too!', hint: 'Happy New Year!', needs: 'newyear',
        no: ['New Year happy!', 'Happy New Years!'] },
      thanks('Old Mr Yuen', 'Here. Hang it by your door.', "You're welcome."),
      bye('Old Mr Yuen', 'Come back on New Year\'s day!', 'Bye bye!')]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });
  // People in the story who teach no lesson (plans/story.md, "The people"): stand-ins until their art and voices exist.
  var PEOPLE = {
    lau:    { name: 'Mr Lau', voice: 'mrlau', role: 'the landlord, downstairs (rent notes; two more days on day 20)', art: 'clerk', kokoro: 'am_onyx' },
    sam:    { name: 'Slick Sam', voice: 'sam', role: 'a folding table on Bargain Street, days 15 to 21', art: 'barista', kokoro: 'am_santa' },
    mother: { name: "Daniel's mother", voice: 'mother', role: 'phones on day 12, New Year dinner on day 28', art: 'grandma', kokoro: 'bf_lily' }
  };

  // The 30 days (plans/levels.md, "February"). Three visits a day; the third ends with the talk. Market Lane only.
  // Rules (checked by checks/months.js): three different places a day, no place two days running, no place first two
  // days running. The story's days: 1 the new flat and the fish stall; 2 Mrs Choi's rice; 6 lanterns going up;
  // 10, 20 rent (home last); 12 his mother phones (home); 13 the blue shirt (clothes); 14 dinner at Fai's (last stop);
  // 15 Slick Sam (Bargain Street); 16 home; 18 dumplings at the New Year market (tea restaurant); 19 one lucky ticket;
  // 21 Tony finds Sam; 23 nails; 24 the red bag in Mui's window; 28 the cooking errand (rice shop, fish stall,
  // vegetable stall); 29 New Year's day (Temple Court, lucky draw); 30 payday at the fish stall, the red bag at Mui's.
  var PLAN = [
    ['home', 'fishmarket', 'veg'], ['rice', 'chaa', 'clothes'], ['bargain', 'home', 'fishmarket'], ['chaa', 'veg', 'clothes'],
    ['icetea', 'home', 'bargain'], ['court', 'chaa', 'fishmarket'], ['veg', 'clothes', 'bargain'], ['chaa', 'rice', 'fishmarket'],
    ['nails', 'clothes', 'lucky'], ['chaa', 'fishmarket', 'home'], ['veg', 'lucky', 'rice'], ['home', 'chaa', 'bargain'],
    ['clothes', 'veg', 'lucky'], ['home', 'rice', 'chaa'], ['bargain', 'nails', 'icetea'], ['home', 'veg', 'fishmarket'],
    ['nails', 'rice', 'clothes'], ['chaa', 'fishmarket', 'icetea'], ['lucky', 'bargain', 'veg'], ['chaa', 'nails', 'home'],
    ['bargain', 'veg', 'rice'], ['chaa', 'icetea', 'fishmarket'], ['nails', 'lucky', 'bargain'], ['clothes', 'icetea', 'veg'],
    ['rice', 'home', 'lucky'], ['clothes', 'chaa', 'nails'], ['court', 'bargain', 'home'], ['rice', 'fishmarket', 'veg'],
    ['court', 'icetea', 'lucky'], ['fishmarket', 'chaa', 'clothes']];

  // Real-life missions: the line of the day she says to him (plans/story.md, "His texts and the line of the day").
  var MISSIONS = ['Good morning!', 'How much?', 'Two teas, please.', 'Twelve yuan.', 'An ice cream, please.', 'This one, please.',
    "It's too expensive!", 'That one, please.', 'Hot or cold?', 'Thirty yuan.', 'A soup and a tea, please.', 'How are you?',
    'The blue one, please.', 'I love you.', "It's so cheap!", 'Sorry!', 'How much is it?', 'Two, please.', 'What number?',
    'Two more days, please.', 'Thank you!', 'Welcome home!', "It's nice!", 'What colour?', 'A small one, please.', 'Forty?',
    'You win!', 'Welcome!', 'Happy New Year!', 'The red bag, please.'];
  // His morning text when lesson lines have none for the day (lines.csv rows of format text, month 2, win):
  // [what he says, her reply, word id]. Replies use only words she has by then; the story's drafts that use others
  // ("So pretty!" kept: pretty is January's; "Wow!", "Curry!", "See you!" became "Okay!") are noted in plans/02-february/february-build.md.
  var TEXTS = [
    ['New home! Mr Lau left a note on the door. Rent every ten days.', 'Okay!', 'okay'],
    ['How much is rice here? Ask Mrs Choi!', 'Okay!', 'rice'],
    ['First week with Auntie Kam! How is it?', 'Good!', 'good'],
    ["I walked home. It's cheaper!", 'Good!', 'good'],
    ['Ice cream tonight? One for two.', 'Yes, please.', 'yes'],
    ['The lanterns are going up!', 'So pretty!', 'pretty'],
    ['Tony says my socks are cheap. Are they?', 'No!', 'no'],
    ['I fixed the window. Kind of.', 'Thank you!', 'thankyou'],
    ['Auntie Ping says hi to the fish girl.', 'Hello!', 'hello'],
    ['Rent night. Have we got it?', 'Yes!', 'yes'],
    ['Fai gave me free tea!', 'Nice!', 'nice'],
    ["Mum wants to talk to us. Come home soon, okay?", 'Okay!', 'okay'],
    ['What do I wear for Mum? Blue or white?', 'Blue, please.', 'blue'],
    ["Dinner tonight? Fai's. My treat.", 'Yes, please!', 'yes'],
    ['Bargain Street sells rice cookers. Half price?', 'Okay!', 'okay'],
    ["Don't be sad. We'll fix it.", 'Thank you.', 'thankyou'],
    ['The budget book says: walk today! Okay?', 'Okay!', 'okay'],
    ['Fai needs help at the New Year market. Ask him!', 'Okay!', 'okay'],
    ['One lucky draw ticket. Just one!', 'Okay!', 'okay'],
    ['Rent night. Ask Mr Lau nicely.', 'Okay.', 'okay'],
    ["Tony wants to see you. I think it's good news!", 'Okay!', 'okay'],
    ['Rent night again. This time we have it!', 'Yes!', 'yes'],
    ['Kiki says you look tired. Rest a little?', 'Okay.', 'okay'],
    ['Mum loves red. Just saying.', 'Okay!', 'red'],
    ['Mum loves curry. Always curry.', 'Okay!', 'okay'],
    ["Three days! I'm nervous.", 'Okay!', 'okay'],
    ["I'm cleaning everything!", 'Thank you!', 'thankyou'],
    ['Mum is here at six!', 'Okay!', 'okay'],
    ['Happy New Year!', 'Happy New Year!', 'newyear'],
    ['Payday!', 'Yes!', 'yes']];

  // Where he waits each evening (ui/parts/pickup.js reads it as D.PICKUP; the spots are the `wait` map in
  // places/market-lane.js; the nights and their lines are in plans/story.md and curriculum/lines.csv, pickup-m2-d<day>).
  // No alone or sad nights in February. `with`: the keeper standing beside him (pickup.js finds their street art by
  // voice); Mr Lau (10, 20, 22) already stands at his own door beside the laudoor spot. `hold`: what he holds.
  var PICKUP = {
    1: { at: 'stairs', place: 'market-lane' },
    2: { at: 'tea', place: 'market-lane', hold: 'napkin' },
    3: { at: 'hall', place: 'market-lane' },
    4: { at: 'minibus', place: 'market-lane' },
    5: { at: 'icecream', place: 'market-lane', with: 'leo', hold: 'cone' },
    6: { at: 'gate', place: 'market-lane' },
    7: { at: 'bargain', place: 'market-lane', with: 'tony' },
    8: { at: 'flat', place: 'market-lane' },
    9: { at: 'veg', place: 'market-lane', with: 'ping' },
    10: { at: 'laudoor', place: 'market-lane', hold: 'letter' },
    11: { at: 'tea', place: 'market-lane', with: 'fai' },
    12: { at: 'stairs', place: 'market-lane' },
    13: { at: 'clothes', place: 'market-lane', with: 'mui' },
    14: { at: 'tea', place: 'market-lane', prop: 'bowls' },
    15: { at: 'flat', place: 'market-lane', hold: 'ricecooker' },
    16: { at: 'bargain', place: 'market-lane' },
    17: { at: 'flat', place: 'market-lane', hold: 'book' },
    18: { at: 'nymarket', place: 'market-lane', hold: 'takeaway' },
    19: { at: 'lucky', place: 'market-lane', with: 'luk' },
    20: { at: 'laudoor', place: 'market-lane' },
    21: { at: 'bargain', place: 'market-lane', with: 'tony' },
    22: { at: 'laudoor', place: 'market-lane', hold: 'letter' },
    23: { at: 'nails', place: 'market-lane' },
    24: { at: 'gate', place: 'market-lane' },
    25: { at: 'flat', place: 'market-lane', hold: 'book' },
    26: { at: 'temple', place: 'market-lane', hold: 'paper' },
    27: { at: 'flat', place: 'market-lane' },
    28: { at: 'flat', place: 'market-lane', with: 'mother' },
    29: { at: 'temple', place: 'market-lane', with: 'yuen' },
    30: { at: 'clothes', place: 'market-lane', with: 'mui' }
  };

  // Snippets (plans/snippets-plan.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: its painting is not made yet, so it is skipped (take it off when the .jpg is in assets/snippets/).
  var SNIPPETS = [
    { id: 'snip-m2-home', at: 'home' }, { id: 'snip-m2-fishmarket', at: 'fishmarket' }, { id: 'snip-m2-veg', at: 'veg' },
    { id: 'snip-m2-rice', at: 'rice' }, { id: 'snip-m2-chaa', at: 'chaa' }, { id: 'snip-m2-clothes', at: 'clothes' },
    { id: 'snip-m2-bargain', at: 'bargain' }, { id: 'snip-m2-court', at: 'court' }, { id: 'snip-m2-nails', at: 'nails' },
    { id: 'snip-m2-lucky', at: 'lucky' }, { id: 'snip-m2-home-2', at: 'home', from: 16, to: 16 },
    { id: 'snip-m2-home-3', at: 'home', from: 20, to: 20 }, { id: 'snip-m2-bargain-2', at: 'bargain', from: 21 },
    { id: 'snip-m2-clothes-2', at: 'clothes', from: 30 },
    { id: 'snip-m2-eve-5', night: 5 }, { id: 'snip-m2-eve-10', night: 10 }, { id: 'snip-m2-eve-14', night: 14 },
    { id: 'snip-m2-eve-15', night: 15 }, { id: 'snip-m2-eve-18', night: 18 }, { id: 'snip-m2-eve-28', night: 28 },
    { id: 'snip-m2-eve-29', night: 29 }
  ];

  Levels.add(2, {
    name: 'February',
    story: 'Short on rent',
    place: 'market-lane',          // where the month happens (game/places/market-lane.js); Old Town is closed
    shops: SHOPS,
    people: PEOPLE,
    plan: PLAN,
    gift: { day: 30, shop: 'clothes' },   // payday: she buys the red bag at Mui's (plans/story.md)
    // Rent (game/life/rent.js): ¥300 every ten days; on day 20 Mr Lau gives her until day 22.
    level: { objectiveLang: 'zh', money: 'yuan', moneySign: '¥', rent: { every: 10, amount: 300, grace: { 20: 22 }, landlord: 'Mr Lau' } },
    // The Lunar New Year by day number (the story needs these days): the New Year market from day 17, New Year's Eve
    // dinner on day 28, New Year's day at Temple Court on day 29; lanterns: the day they go up. Drawn by game/life/festival.js.
    festival: { lanterns: 6, market: 17, eve: 28, day: 29, place: 'court' },
    // Day 28: the cooking errand (plans/story.md, "The cooking errand"), built in game/jobs/cooking.js (dishes and prices there).
    errand: { day: 28, budget: 60, dishes: ['curry', 'steamed fish', 'vegetables with garlic'], wrong: 'noodles', shops: ['rice', 'fishmarket', 'veg'] },
    missions: MISSIONS,
    texts: TEXTS,
    pickup: PICKUP,
    snippets: SNIPPETS,
    ready: false
  });
})();

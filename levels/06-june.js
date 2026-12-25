/* June: "The missing bag" (Shanghai, summer 1937; plans/06-june/story.md). Closed: ready is false; open it for building with
   ?month=6. Loaded with June's other files by levels/later.js, last. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  // The new words, by the day and the place that teach them (plans/06-june/english-check.md, section 1: one new question word
  // a day, in the order the case needs them, and the heavy days first). The curriculum files all 77 under three places
  // (station, mart, taxi); here every person teaches the words that belong to them, each in an intro line of their own.
  var TEACH = [[1, 'wharf', 'wharf ship'], [1, 'news', 'newspaper thing'], [1, 'station', 'exit entrance bench'],
    [2, 'water', 'corner opposite'], [2, 'lane', 'stairs some any'], [3, 'wonton', 'another'], [3, 'news', 'person someone of'], [3, 'station', 'what at train'],
    [4, 'lane', 'inside outside'], [4, 'taxi', 'rickshaw driver show take'], [5, 'news', 'hear clue'], [5, 'water', 'in on'], [5, 'sunlift', 'lift floor soap toothbrush'],
    [6, 'taxi', 'address find lost'], [6, 'sun', 'box snack charger'], [7, 'gpo', 'building pen paper'], [7, 'news', 'question answer out around'],
    [8, 'sun', 'towel toothpaste shampoo cost'], [9, 'taxi', 'ask tell'], [9, 'station', 'under behind nextto infrontof'], [10, 'sunlift', 'toilet'], [10, 'news', 'who'],
    [11, 'sun', 'get lookfor other'], [11, 'taxi', 'when tram'], [12, 'station', 'between'], [13, 'news', 'which'], [14, 'taxi', 'how thief police'], [15, 'sun', 'same different'],
    [17, 'news', 'because'], [17, 'paramount', 'put give'], [19, 'taxi', 'safe'], [20, 'attic', 'why roof'], [26, 'pawn', 'tissue']];
  var MW = (D.MONTH_WORDS || {})[6], DAY = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { var at = s === 'mart' ? 'sun' : s; if (!DAY[w]) { DAY[w] = 1; (ORDER[at] = ORDER[at] || []).push(w); } }); });
    MW.order = ORDER;
  }
  // what a visit teaches: the place's words due by today that she doesn't know yet, five at most (a word with no card waits)
  function newWords(shop, S, day) {
    return (ORDER[shop] || []).filter(function (w) { var W = D.WORDS[w]; return W && W.pic !== false && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 5);
  }
  var G = ['listen', 'match', 'catch', 'spell'];
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [], goPic: '' }, o); }
  // The lesson places.
  // The Sun has two doors on purpose: the front door and the desk (sun), and the lift hall round the side (sunlift).
  var SHOPS = {
    station:   place({ name: 'NORTH STATION', title: 'Lost property', npc: 'Mr Gu', voice: 'shgu', art: 'passer-lee', go: 'Go to the North Station. Find Mr Gu.', goWord: 'exit' }),
    news:      place({ name: 'NEWSSTAND', title: "Mr Ding's newsstand", npc: 'Mr Ding', voice: 'shding', art: 'clerk', go: "Go to Mr Ding's newsstand, opposite the station.", goWord: 'newspaper' }),
    taxi:      place({ name: 'RICKSHAWS', title: 'Rickshaw rank', npc: 'Ah Fu', voice: 'shahfu', art: 'jo', go: 'Go to the rickshaw rank on Nanjing Road.', goWord: 'driver' }),
    sun:       place({ name: 'THE SUN', title: 'The Sun store', npc: 'Mr Ma', voice: 'shma', art: 'office-man', go: 'Go to the Sun on Nanjing Road.', goWord: 'box' }),
    sunlift:   place({ name: 'THE SUN: LIFT', title: 'The lift at the Sun', npc: 'Pearl', voice: 'shpearl', art: 'passer-lily', go: 'Go to the lift at the Sun. The door is round the side.', goWord: 'lift' }),
    gpo:       place({ name: 'POST OFFICE', title: 'General Post Office', npc: 'The post clerk', voice: 'shclerk', art: 'may', go: 'Go to the General Post Office by the creek.', goWord: 'paper' }),
    lane:      place({ name: "MRS ZHOU'S", title: "Mrs Zhou's kitchen", icon: 'house', npc: 'Mrs Zhou', voice: 'shzhou', art: 'grandma', go: "Go to Mrs Zhou's kitchen, downstairs.", goWord: 'stairs' }),
    water:     place({ name: 'HOT WATER', title: 'Hot-water shop', npc: 'Mrs Tang', voice: 'shtang', art: 'grandma', go: "Go to Mrs Tang's hot-water shop.", goWord: 'corner' }),
    wonton:    place({ name: 'WONTONS', title: 'Wonton stall', npc: 'Uncle Wen', voice: 'shwen', art: 'waiter', go: "Go to Uncle Wen's wonton stall.", goWord: 'snack' }),
    attic:     place({ name: 'THE ATTIC', title: 'The attic', icon: 'house', npc: 'Little Six', voice: 'shsix', art: 'passer-bo', go: 'Go up the stairs behind the hot-water shop.', goWord: 'stairs' }),
    paramount: place({ name: 'PARAMOUNT', title: 'The Paramount', npc: 'Miss Bai', voice: 'shbai', art: 'boutique-owner', go: 'Go to the Paramount. Ask for Miss Bai.', goWord: 'entrance' }),
    wharf:     place({ name: 'STEAMERS', title: 'Steamer office', npc: 'Mr Ho', voice: 'shho', art: 'look-10', go: 'Go to the steamer office at the wharf.', goWord: 'ship' }),
    pawn:      place({ name: 'PAWNSHOP', title: 'Pawnshop', npc: 'Mr Qian', voice: 'shqian', art: 'clerk', go: 'Go to the pawnshop in the old lanes.', goWord: 'ring' })
  };
  // Three places a day, none two days running (checks/months.js); each day's places follow story.md, "The 30 days".
  // Daniel sleeps at the wharf from day 12 to day 16, so no day from 12 to 17 has a lesson at home.
  var PLAN = [
    ['wharf', 'news', 'station'], ['water', 'lane', 'home'], ['wonton', 'news', 'station'], ['lane', 'home', 'taxi'], ['news', 'water', 'sunlift'],
    ['home', 'taxi', 'sun'], ['lane', 'gpo', 'news'], ['water', 'sun', 'home'], ['wonton', 'taxi', 'station'], ['lane', 'sunlift', 'news'],
    ['home', 'sun', 'taxi'], ['gpo', 'water', 'station'], ['lane', 'wonton', 'news'], ['gpo', 'station', 'taxi'], ['water', 'lane', 'sun'],
    ['wonton', 'gpo', 'sunlift'], ['news', 'sun', 'paramount'], ['lane', 'wonton', 'wharf'], ['taxi', 'paramount', 'water'], ['news', 'lane', 'attic'],
    ['wonton', 'sun', 'water'], ['home', 'news', 'station'], ['lane', 'taxi', 'wharf'], ['gpo', 'sunlift', 'sun'], ['wharf', 'lane', 'paramount'],
    ['home', 'water', 'pawn'], ['lane', 'sun', 'wharf'], ['taxi', 'news', 'attic'], ['home', 'pawn', 'paramount'], ['lane', 'taxi', 'wharf']
  ];
  // The evening conversation at each place (as February's): a task shows once she knows the word in `needs`; a task with a
  // `day` is asked only that day, and always then (the case, step by step: plans/06-june/story.md). `no`: near misses that
  // teach June's slip, a question in the order of a plain sentence ("Where the exit is?", "You have any soap?").
  var HI = /\b(hello|hi|good\s+(morning|afternoon|evening))\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye)\b/i;
  var HOW = /\bhow\s+much\s+(is\s+(it|this|that)|does\s+(it|this|that)\s+cost)\b/i, HOWNO = ['How much it is?', 'How many is it?', 'How much it costs?'];
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '🙋', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '😊', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '👋', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: ['Hello!', 'Good morning!'] }; }
  function price(ask, ok, needs) { return { id: 'price', label: 'Ask how much it is', pic: '', re: HOW, ask: ask, ok: ok, hint: 'How much is it?', needs: needs, no: HOWNO }; }
  function t(id, needs, label, ask, hint, re, ok, no) { var o = { id: id, label: label, pic: '', re: re, ask: ask, ok: ok, hint: hint, no: no }; if (typeof needs === 'number') { o.day = needs; } else if (needs) { o.needs = needs; } return o; }
  var TALK = {
    station: [hi('Mr Gu', 'Good morning, miss. Sit, sit.', 'Slowly, please. We have time.'),
      t('exit', 'exit', 'Ask where the exit is', 'You look lost, miss.', 'Where is the exit?', /\bwhere('s|\s+is)\s+the\s+(south\s+)?exit\b/i, "Behind you. It's always behind you.", ['Where the exit is?', 'Where is exit the?', 'Where the exit?']),
      t('when', 'when', 'Ask when the train comes', 'Everybody looks at my clock today.', 'When does the train come?', /\bwhen\s+does\s+the\s+train\s+come\b(?!s)/i, 'At twelve, from Hangzhou. Always at twelve.', ['When the train comes?', 'When do the train come?', 'When does the train comes?']),
      t('who', 'who', 'Ask who the old man is', 'See that old man? He never takes a train.', 'Who is he?', /\bwho('s|\s+is)\s+(he|that|that\s+man)\b/i, 'I never asked him. Good question, miss.', ['Who he is?', 'Who is him?', 'Who does he?']),
      t('bag', 3, 'Tell Mr Gu what is in the bag', 'I can\'t look for "a bag", miss. What is in it?', 'A photo of my dad.', /\bphoto\s+of\s+my\s+(dad|father)\b|\bmy\s+(dad|father)'s\s+photo\b/i, 'A photo of your father. Now I know what to look for.', ['A photo of me dad.', 'A photo my dad.', 'A my dad photo.']),
      t('closed', 22, 'Tell Mr Gu you have the photo', 'Well, miss? Do you want the police?', 'No, thank you. I have it.', /\bi\s+have\s+(it|the\s+photo|my\s+photo)\b/i, 'Then I write one word in my book: found.', ['No, thank you. I has it.', 'No, thank you. I have.', 'No, thank you. Have I it.']),
      thanks('Mr Gu', 'I wrote everything down.', "You're welcome, miss."),
      bye('Mr Gu', "Come back any time. I'm always here.", 'Goodbye. Mind the stairs.')],
    news: [hi('Mr Ding', 'Newspaper! Newspaper! Oh, hello, miss.', 'Look all you want. Looking is free.'),
      t('says', 'newspaper', 'Ask what the newspaper says', 'Hot news today, miss! Very hot!', 'What does it say?', /\bwhat\s+does\s+(it|the\s+newspaper)\s+say\b(?!s)/i, "It says it's hot. That's the hot news.", ['What it says?', 'What does it says?', 'What it say?']),
      t('paper', 'newspaper', 'Ask for a newspaper', 'Are you reading it, or are you buying it?', 'Can I have a newspaper, please?', /\bcan\s+i\s+have\s+(a|this|the)\s+newspaper\b(?!s)/i, 'Here you are. Careful, your fingers will go black.', ['Can I have newspaper, please?', 'I can have a newspaper, please?', 'Can I has a newspaper, please?']),
      t('tram', 'which', 'Ask which tram goes to the Bund', 'All the trams stop here. All of them!', 'Which tram goes to the Bund?', /\bwhich\s+tram\s+goes\s+to\s+the\s+bund\b/i, 'The next one. No, the other one. Yes, that one!', ['Which tram go to the Bund?', 'Which tram does goes to the Bund?', 'Which the tram goes to the Bund?']),
      t('date', 1, 'Ask what day it is', "You're very quiet, miss. Is something wrong?", 'What day is it today?', /\bwhat\s+day\s+is\s+it\b/i, "The first of June, 1937. It's on every page.", ['What day it is today?', 'What day today is?', 'What day does it today?']),
      t('bench', 10, 'Ask who sits on the bench', 'That bench? I see everybody who sits there.', 'Who sits there every day?', /\bwho\s+sits\s+(there|on\s+the\s+bench)\b/i, 'A small boy with a cap. He never buys a newspaper.', ['Who sit there every day?', 'Who does sits there every day?', 'Who is sits there every day?']),
      t('boy', 13, 'Ask which boy it is', 'Station boys? Look, there are six of them!', 'Which boy is it?', /\bwhich\s+(boy|one)\s+is\s+it\b/i, 'The small one. Grey cap, and one button is missing.', ['Which boy it is?', 'Which boy does it?', 'Which the boy is it?']),
      thanks('Mr Ding', 'And today the bad jokes are free.', 'Any time, miss!'),
      bye('Mr Ding', 'Tomorrow there will be new news!', 'Bye! Watch out for the tram!')],
    taxi: [hi('Ah Fu', 'Hello, hello! Best seat in Shanghai!', "It's soft on the left side. Sit on the left."),
      t('take', 'take', 'Ask Ah Fu to take you to the Sun', 'Sit down, sit down! Where to?', 'Can you take me to the Sun, please?', /\bcan\s+you\s+take\s+me\s+to\s+(the\s+)?\w+/i, 'Hold on to your hat! Here we go!', ['Can you take me the Sun, please?', 'You can take me to the Sun, please?', 'Can you take I to the Sun, please?']),
      price("It's far, miss. And there's a big hill.", 'For you, a good price. ...Okay, there is no hill.', 'driver'),
      t('address', 'address', 'Give Ah Fu the address', "What's the address? My legs are good. My ears are not.", 'Here is the address.', /\bhere('s|\s+is)\s+the\s+address\b/i, 'The short way or the nice way? I like the nice way.', ['Here the address is.', 'Here is address the.', 'Here are the address.']),
      t('when', 11, 'Ask when the boy comes', 'The boy with the cap? Oh, I see him. Ask me!', 'When does he come?', /\bwhen\s+does\s+(he|the\s+boy)\s+come\b(?!s)/i, 'At twelve, with the Hangzhou train. That boy is never late.', ['When he comes?', 'When does he comes?', 'When do he come?']),
      t('how', 14, 'Ask how the boy gets there', "Ha! He's fast, that boy. Faster than me!", 'How does he get there?', /\bhow\s+does\s+(he|the\s+boy)\s+(go|leave|get\s+(there|to|home|away))\b/i, 'He takes the tram. On the back of it! He never pays!', ['How he gets there?', 'How does he gets there?', 'How do he get there?']),
      t('five', 28, 'Ask if he can take five children', 'I have one seat and two legs, miss. What do you need?', 'Can you take five children?', /\bcan\s+you\s+take\s+(the\s+)?five\s+children\b/i, 'Three in the seat, two on my back. Easy!', ['You can take five children?', 'Can you take five childs?', 'Can you to take five children?']),
      t('free', 30, 'Ask how much it is today', "Three little girls! They're lighter than your shopping.", 'How much is it today?', /\bhow\s+much\s+is\s+it\b/i, "Nothing. I'm not working today. I'm just going the same way.", ['How much it is today?', 'How many is it today?', 'How much does it today?']),
      thanks('Ah Fu', 'Here we are! Only one short cut!', 'My legs say thank you, too.'),
      bye('Ah Fu', "I'm here every day. Look for the red one!", 'Bye, miss! Walk slowly! Walking is bad for my business!')],
    sun: [hi('Mr Ma', 'Good morning, miss. Stand up straight. Good.', 'And smile. Lost people like a smile.'),
      t('lift', 'nextto', 'Tell a lady where the lift is', 'This lady is looking for the lift, miss.', "It's next to the stairs.", /\b(it's|it\s+is|the\s+lift\s+is)\s+next\s+to\s+the\s+stairs\b/i, 'Very good. Short and kind.', ["It's next the stairs.", 'It next to the stairs.', "It's next to stairs the."]),
      t('hats', 'floor', 'Say which floor the hats are on', 'And this gentleman is looking for the hats.', "They're on the third floor.", /\bon\s+the\s+third\s+floor\b/i, 'The third floor. He needs two. He has a big head.', ["They're in the third floor.", "They're on the three floor.", "They're on third the floor."]),
      t('soap', 'soap', 'Ask if there is any soap', 'You work here, miss. You can shop here, too.', 'Do you have any soap?', /\bdo\s+you\s+have\s+(any|some)\s+soap\b(?!s)/i, 'Nine kinds. Take the round one. It smells like tea.', ['You have any soap?', 'Do you has any soap?', 'Do you have any soaps?']),
      t('desk', 6, 'Ask where you sit', "People don't come to this desk to buy. They come because they are lost. Be kind.", 'Where do I sit?', /\bwhere\s+(do|can)\s+i\s+sit\b/i, 'Behind the desk, miss. You are the answer now.', ['Where I sit?', 'Where do I sitting?', 'Where does I sit?']),
      t('payday', 27, 'Tell Mr Ma who can do your job', 'Here is your pay, miss, to the last day. Who will sit here now?', 'Pearl can do it!', /\bpearl\s+can\s+(do\s+it|sit\s+here|help)\b/i, 'Pearl! Of course. ...I will miss you, miss. That sounds funny.', ['Pearl can does it!', 'Pearl cans do it!', 'Pearl can to do it!']),
      thanks('Mr Ma', 'You did well today, miss.', 'Thank you, miss. Have a sweet.'),
      bye('Mr Ma', 'Same time tomorrow. Not one minute late.', 'Goodbye, miss.')],
    sunlift: [hi('Pearl', 'Going up! Oh, hi! Come in, come in!', 'Tell me everything. We have five floors.'),
      t('fifth', 'floor', 'Tell Pearl which floor you want', 'Which floor, please?', 'The fifth floor, please.', /\bfifth\s+floor\b/i, 'Fifth floor! Ice and music!', ['The five floor, please.', 'The floor fifth, please.', 'Fifth the floor, please.']),
      t('what', 'what', 'Ask what is on the fifth floor', 'Everybody goes to the fifth floor. Everybody!', "What's on the fifth floor?", /\bwhat('s|\s+is)\s+on\s+the\s+fifth\s+floor\b/i, "An ice rink and a dance hall. Ice! In June! I love it here.", ['What on the fifth floor is?', "What's in the fifth floor?", "What's on fifth the floor?"]),
      t('toilet', 'toilet', 'Ask where the toilet is', 'You have a question. I can see it in your face.', 'Where is the toilet?', /\bwhere('s|\s+is)\s+the\s+toilet\b/i, 'Second floor, behind the shoes. Everybody asks me that!', ['Where the toilet is?', 'Where is toilet the?', 'Where the toilet?']),
      t('work', 16, 'Ask who the boy works for', 'The boy with the cap? He carries flowers. Big, expensive ones!', 'Who does he work for?', /\bwho\s+does\s+(he|the\s+boy)\s+work\s+for\b/i, "A singer! Miss Bai, at the Paramount. I didn't tell you that.", ['Who he works for?', 'Who does he works for?', 'Who do he work for?']),
      thanks('Pearl', 'Here we are! Mind the step.', "You're welcome! Come and ride with me again!"),
      bye('Pearl', 'Going down! Are you coming?', 'Bye! Take the stairs, you look so strong!')],
    gpo: [hi('the post clerk', 'Good morning. Please stand in line.', "Oh, you are the line. What do you need?"),
      t('stamp', '', 'Ask for a stamp', 'Letters or stamps?', 'Can I have a stamp, please?', /\bcan\s+i\s+have\s+a\s+stamp\b(?!s)/i, 'The one with the boat? Everyone wants the boat.', ['I can have a stamp, please?', 'Can I have stamp, please?', 'Can I has a stamp, please?']),
      t('pen', 'pen', 'Ask for a pen', 'Please write the name here.', 'Do you have a pen?', /\bdo\s+you\s+have\s+a\s+pen\b(?!s)/i, 'Here. Please give it back. Nobody gives it back.', ['You have a pen?', 'Do you has a pen?', 'Do you have pen?']),
      t('where', 'address', 'Ask where to write the address', "It's a lovely letter. But who is it for?", 'Where do I write the address?', /\bwhere\s+(do|can)\s+i\s+write\s+(the|an)\s+address\b/i, 'In the middle. The stamp goes in the corner.', ['Where I write the address?', 'Where does I write the address?', 'Where do I writing the address?']),
      t('police', 7, 'Ask where the police station is', 'The police? No, miss. We only have letters here.', 'Where is the police station?', /\bwhere('s|\s+is)\s+the\s+police\s+station\b/i, "Across the road. People make that mistake every day. It's our big doors.", ['Where the police station is?', 'Where is police station the?', 'Where the police station?']),
      thanks('the post clerk', 'All done. It goes out at four.', "You're welcome. Next! ...Oh. Nobody."),
      bye('the post clerk', 'Is that everything?', 'Goodbye. Write to your mother!')],
    lane: [hi('Mrs Zhou', 'There you are! I heard you on the stairs.', 'I hear everything on those stairs.'),
      t('help', '', 'Ask if you can help', 'So much to wash, and only two hands!', 'Can I help you?', /\bcan\s+i\s+help(\s+you)?\b/i, 'You can sit down and eat. That helps me.', ['I can help you?', 'Can I to help you?', 'Can I helping you?']),
      t('tea', 'some', 'Ask for some tea', 'You look tired. Sit, sit.', 'Can I have some tea, please?', /\bcan\s+i\s+have\s+some\s+tea\b(?!s)/i, 'Tea? In this house you get tea and soup.', ['Can I have some teas, please?', 'I can have some tea, please?', 'Can I has some tea, please?']),
      t('key', 'which', 'Ask which key is yours', 'Keys, keys! Front door, back door, your door.', 'Which key is mine?', /\bwhich\s+(key|one)\s+is\s+mine\b/i, 'The small one. The big one is for my rice. Nobody touches my rice.', ['Which key mine is?', 'Which key is my?', 'Which is mine key?']),
      t('room', 2, 'Ask Mrs Zhou for a room', "Yes? You're standing on my clean step.", 'Do you have a room for two?', /\bdo\s+you\s+have\s+(a|any)\s+rooms?\b/i, 'Upstairs, at the back. You have a room now. Is he always lost?', ['You have a room for two?', 'Do you has a room for two?', 'Do you have room a for two?']),
      t('bowls', 13, 'Tell Mrs Zhou where he is', 'Two bowls, and only one of you. Where is he?', "He's at the wharf.", /\bat\s+the\s+wharf\b/i, 'My husband was lost for forty years. "It\'s a short cut!" ...Eat, my girl.', ["He's in the wharf at.", "He's at wharf the.", 'He at wharf.']),
      t('sister', 23, 'Ask her to visit her sister', 'My sister writes to me every week. The country is so quiet, she says!', 'Can you visit your sister?', /\bcan\s+you\s+visit\s+(your\s+sister|her)\b/i, "This summer? Why? It's hot there, too.", ['You can visit your sister?', 'Can you visits your sister?', 'Can you visit you sister?']),
      t('promise', 30, 'Ask her one more time', "I'm not crying. It's the onions.", 'Please visit your sister.', /^\W*(please,?\s+)?(can\s+you\s+)?visit\s+your\s+sister\b/i, 'Such a fuss! All right, all right. I promise.', ['Please visits your sister.', 'Please to visit your sister.', 'Please visit you sister.']),
      thanks('Mrs Zhou', 'Take some buns upstairs with you.', "Eat them hot. That's all I ask."),
      bye('Mrs Zhou', 'Go on, go on. I have work to do.', 'Bye! Shut the door! The cat gets out!')],
    water: [hi('Mrs Tang', 'Hot water! Hot water! Hello, dear.', 'Stand back a little. The steam!'),
      t('hot', 'some', 'Ask for some hot water', 'What can I do for you, dear?', 'Can I have some hot water, please?', /\bcan\s+i\s+have\s+some\s+hot\s+water\b(?!s)/i, 'Careful. It bites.', ['Can I have some hot waters, please?', 'Can I have some water hot, please?', 'I can have some hot water, please?']),
      price('One big bottle, full to the top.', "Almost nothing. The water is free. You pay for the hot.", 'cost'),
      t('tailor', 'corner', 'Ask if the tailor is on the corner', 'Everybody stops here to ask the way. I should sell maps.', 'Is the tailor on the corner?', /\bis\s+the\s+tailor\s+on\s+the\s+corner\b/i, "Next door, dear. Listen! That's his machine.", ['The tailor is on the corner?', 'Is the tailor in corner?', 'Does the tailor on the corner?']),
      t('live', 19, 'Ask where the boy lives', 'The little one with the flowers? He buys hot water for five.', 'Where does he live?', /\bwhere\s+does\s+(he|the\s+boy)\s+live\b(?!s)/i, 'Top of the stairs, behind my shop. Knock hard. They hide.', ['Where he lives?', 'Where does he lives?', 'Where do he live?']),
      t('children', 26, 'Ask how the children are', 'I took some soup up there last night.', 'How are the children?', /\bhow\s+are\s+(the\s+children|they)\b/i, 'Clean! All five of them! Somebody gave them soap.', ['How the children are?', 'How is the children?', 'How are the childrens?']),
      thanks('Mrs Tang', 'Two hands, dear. Two hands!', "You're welcome."),
      bye('Mrs Tang', 'Come back when it gets cold.', 'Bye, dear! Walk slowly!')],
    wonton: [hi('Uncle Wen', 'Sit anywhere! All my chairs are bad.', 'That one is the best of the bad ones.'),
      t('two', 'of', 'Ask for two bowls of wontons', 'What will it be?', 'Two bowls of wontons, please.', /\btwo\s+bowls\s+of\s+wontons\b/i, 'Two bowls! Hot, hot, hot!', ['Two bowl of wontons, please.', 'Two bowls wontons, please.', 'Two of bowls wontons, please.']),
      t('in', 'what', 'Ask what is in the soup', 'My soup! Everybody asks about my soup!', "What's in it?", /\bwhat('s|\s+is)\s+in\s+(it|the\s+soup)\b/i, 'A secret. And onions.', ['What in it is?', 'What are in it?', 'What does in it?']),
      t('more', 'another', 'Ask for another bowl', 'Empty already? Good girl!', 'Can I have another bowl, please?', /\bcan\s+i\s+have\s+another\s+(bowl|one)\b(?!s)/i, "That's the best question I hear all day!", ['Can I have other bowl, please?', 'Can I have another bowls, please?', 'Can I have a another bowl, please?']),
      t('eating', 16, 'Ask if Daniel is eating', 'He was here again. Two bowls. There is only one of him.', 'Is he eating?', /\bis\s+(he|daniel)\s+eating\b/i, 'He eats one. He looks at the other one.', ['He is eating?', 'Is he eat?', 'Does he eating?']),
      t('seven', 21, 'Ask for seven bowls', 'The same as always? Two?', 'Seven bowls, please!', /\bseven\s+bowls\b/i, "Seven! Now that's a family.", ['Seven bowl, please!', 'Seventh bowls, please!', 'Bowls seven, please!']),
      thanks('Uncle Wen', 'I put in one extra. Shh.', 'Eat, eat! Talk later!'),
      bye('Uncle Wen', 'You ate all of it. I like that.', 'Bye! Come back hungry!')],
    attic: [hi('Little Six', "Who is it? We're not here.", "...It's the lady from the shop."),
      t('names', 'what', "Ask the girls' names", 'These are my sisters. They never talk. ...They never stop talking.', 'What are your names?', /\bwhat\s+are\s+(your|their)\s+names\b/i, 'Big, Second, Third and Little. Little bites.', ['What your names are?', 'What is your names?', 'What are you names?']),
      t('snack', 'snack', 'Ask if they want a snack', "They're looking at your bag. Sorry.", 'Do you want a snack?', /\bdo\s+you\s+want\s+(a|some)\s+snacks?\b/i, 'One each! ...She took three. She always takes three.', ['Are you want a snack?', 'Do you wants a snack?', 'Do you want snack a?']),
      t('photo', 20, 'Ask why he has your photo', "I don't have your bag. I sold it. I have this.", 'Why do you have this photo?', /\bwhy\s+do\s+you\s+have\s+((my|this|that)\s+photo|it|this)\b/i, "The man didn't want it. We do. He looks like a dad.", ['Why you have this photo?', 'Why do you has this photo?', 'Why you do have this photo?']),
      t('come', 28, 'Ask them to come with you', 'Why are you here? We gave you the photo.', 'Can you come with us?', /\bcan\s+you\s+come\s+with\s+us\b/i, "Why? ...You're scared. All right. But children don't sail alone.", ['You can come with us?', 'Can you coming with us?', 'Can you come with we?']),
      thanks('Little Six', "Here. I didn't bend it.", "It's nothing."),
      bye('Little Six', 'You can come back. But knock first.', 'Bye. Mind the third step. It bites.')],
    paramount: [hi('Miss Bai', 'Is the door open again? Nobody shuts doors here.', 'Sit down, if you like. Not on the dress.'),
      t('sing', 'what', 'Ask what she sings', 'I sing at nine, at ten and at eleven.', 'What do you sing?', /\bwhat\s+do\s+you\s+sing\b/i, 'Sad songs. People love to dance to sad songs.', ['What you sing?', 'What does you sing?', 'What do you sings?']),
      t('bag', 17, 'Say why you want the boy', 'Little Six? Why do you want him?', 'Because he has my bag.', /^(?!.*because\s+of).*\bhe\s+has\s+my\s+(bag|photo)\b/i, 'Then the bag is sold. He has four sisters.', ['Because he have my bag.', 'Because he has me bag.', 'Because of he has my bag.']),
      t('photo', 17, 'Tell her what you want', 'And now? Do you want to tell the police?', 'No. I want my photo.', /\bi\s+want\s+(my|the|a)\s+photo\b/i, '...A photo. Nobody ever comes here for a photo.', ['No. I wants my photo.', 'No. I want me photo.', 'No. I am want my photo.']),
      t('flowers', 19, 'Ask when the flowers come', "You again! No, I can't tell you where he lives.", 'When do the flowers come?', /\bwhen\s+do\s+the\s+flowers\s+come\b(?!s)/i, 'At six. And then a boy walks home. I said nothing.', ['When the flowers come?', 'When does the flowers come?', 'When do the flowers comes?']),
      t('ring', 25, 'Ask where her ring is', "You're looking at my hand.", 'Where is your ring?', /\bwhere('s|\s+is)\s+your\s+ring\b/i, 'It is sending my mother and father to the sea for the summer.', ['Where your ring is?', 'Where is you ring?', 'Where are your ring?']),
      t('girls', 29, 'Ask her to take the four girls', "My parents are leaving tomorrow. I'm staying here.", 'Can you take four girls?', /\bcan\s+you\s+take\s+(the\s+)?four\s+girls\b/i, "And you can't tell me why. ...All right. I have four nieces now.", ['You can take four girls?', 'Can you take four girl?', 'Can you to take four girls?']),
      thanks('Miss Bai', 'Take a flower. I have too many.', "You're welcome, my dear."),
      bye('Miss Bai', 'That is my song. I have to go.', 'Goodbye. And shut the door!')],
    wharf: [hi('Mr Ho', 'Next! Good morning. The answer is no.', 'Oh, you only said hello. Hello.'),
      t('when', 'ship', 'Ask when the ship leaves', 'The Morning Star is a very good ship. Very white.', 'When does the ship leave?', /\bwhen\s+does\s+(the\s+ship|it)\s+leave\b(?!s)/i, "On the thirtieth, at night. It doesn't wait for anybody.", ['When the ship leaves?', 'When does the ship leaves?', 'When do the ship leave?']),
      t('which', 'which', 'Ask which ship it is', 'No, no, not that one! That one is full of fish.', 'Which ship is it?', /\bwhich\s+(ship|one)\s+is\s+it\b/i, "The white one. The one that doesn't smell.", ['Which ship it is?', 'Which the ship is it?', 'Which ship does it?']),
      t('safe', 'safe', 'Ask if the ship is safe', 'I sleep on that ship myself.', 'Is it safe?', /\bis\s+(it|the\s+ship)\s+safe\b/i, "The ship is very safe. The soup is not.", ['It is safe?', 'Is safe it?', 'Does it safe?']),
      t('daniel', 18, 'Ask where Daniel is', "Lunch? For me? No. It's never for me.", 'Where is Daniel?', /\bwhere('s|\s+is)\s+(daniel|he)\b/i, 'The young man with the wrong box? By the gate.', ['Where Daniel is?', 'Where does Daniel?', 'Where are Daniel?']),
      t('cost', 23, 'Ask the price of two tickets', 'Two people, going south? Look at the board, please.', 'How much do two tickets cost?', /\bhow\s+much\s+(do\s+(two\s+|the\s+)?tickets\s+cost|does\s+(a|one)\s+ticket\s+cost|are\s+(two\s+|the\s+)?tickets|is\s+(a|one)\s+ticket)\b(?!s)/i, 'Three hundred each. No, not two hundred. No.', ['How much two tickets cost?', 'How much does two tickets cost?', 'How much do two ticket cost?']),
      t('five', 25, 'Ask if five children can go', 'Tickets for children? How many children?', 'Can five children go?', /\bcan\s+(five|the)\s+children\s+(go|come)\b(?!e?s)/i, 'With a mother or a father, yes. Alone? No. No, no, no.', ['Five children can go?', 'Can five childs go?', 'Can five children goes?']),
      t('tickets', 27, 'Ask for two tickets', 'The next boat south is in August. So? How many for this one?', 'Can I have two tickets, please?', /\bcan\s+(i|we)\s+have\s+two\s+tickets\b/i, 'Yes. ...I said yes. Please tell nobody.', ['I can have two tickets, please?', 'Can I have two ticket, please?', 'Can I has two tickets, please?']),
      t('us', 30, 'Tell Mr Ho who the children are with', 'All these children! Who are they with?', "They're with us!", /\b(they're|they\s+are)\s+with\s+(us|me)\b/i, 'With you, with the singer, with the cook... Fine! Get on! All of you!', ['They with us!', "They're with we!", "They're with our!"]),
      thanks('Mr Ho', 'I wrote it all down. In my best pen.', 'No. I mean, yes. You are welcome.'),
      bye('Mr Ho', 'Next! ...There is nobody next.', 'Goodbye, goodbye.')],
    pawn: [hi('Mr Qian', 'Up here. Look up. Good afternoon.', 'People always look down first.'),
      t('window', '', 'Ask what that is in the window', "You're looking at my window. Not at the clock, I think.", "What's that in the window?", /\bwhat('s|\s+is)\s+(that|this)\s+in\s+the\s+window\b/i, 'Old jade. The lady has thirty days to come back for it. They never come back.', ['What that is in the window?', 'What does that in the window?', "What's that on in the window?"]),
      t('see', 'inside', 'Ask to see the ring', 'There is a small mark inside it. Two little bowls, I think.', 'Can I see it, please?', /\bcan\s+i\s+see\s+(it|the\s+ring)\b/i, 'With clean hands, miss. ...You know this ring? How strange.', ['I can see it, please?', 'Can I to see it, please?', 'Can I sees it, please?']),
      price('Everything here has a price, miss.', 'More than two tickets on a ship.', 'cost'),
      thanks('Mr Qian', 'I will keep it in the window. The cat likes it.', "You're welcome."),
      bye('Mr Qian', 'All my clocks are wrong, but I close at six.', 'Goodbye, miss. Remember, look up!')]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // Real-life missions: the line of the day (the final list: plans/06-june/english-check.md, section 2). She also builds it, or
  // a part of it, that day: in the day's own row at a place, or in her answer to him in the evening.
  var MISSIONS = [
    "I lost my bag. Can you help me, please?", "Do you have a room for two? We're very tired.", "What is in my bag? A photo of my dad.",
    "I need a towel. Can you take me to the shop?", "Do you have any soap? I need a toothbrush, too.", "Which floor do you want, madam? The lift is opposite.",
    "Where is the police station? This is the post office!", "What is in it? Some soap, a towel and a photo.", "Where is the bench? It's next to the exit.",
    "Who is that boy? I don't know his name.", "When does the boy come? At twelve, with the train.", "Where is Daniel? I'm at the bench, and he isn't here.",
    "Which boy is it? The small one with the grey cap.", "How does he get to Nanjing Road? He takes the tram.", "Is he on the fifth floor? I can see his cap!",
    "Who does he work for? He takes flowers to a singer.", "I need him because he has my photo. Where is he?", "Excuse me. Which ship is this for? The one on the left?",
    "What is his address? It's behind this shop, up the stairs.", "Why do you have this photo? It's mine. He's my dad.", "Why does he take things? Because he has four small sisters.",
    "Do I want the police? No, because he's a good brother.", "How much do two tickets cost? We don't have a lot of money.", "Why am I sad? Don't ask me, because I can't tell you.",
    "Your song is beautiful. But where is your ring, Miss Bai?", "What is that in the window? Is it Miss Bai's ring?", "Can I have two tickets, please? When does the ship go?",
    "Can you come with us? Please say yes, and don't ask why.", "Can you take five children? Why not? Who can I ask?", "Where does this ship go? I don't know, but I can ask."];
  // June has no phone: his morning text is a note on the pillow (on the cold days, under the door). The notes are the
  // text-m6-d<day> rows of curriculum/lines/06-june.csv; the short form the level needs is read from them.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 6 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, r.answer.split('|').join(' '), 'ask']; });

  // Where he waits each evening (ui/parts/pickup.js; the spots are the `wait` map in places/shanghai.js; the nights are in
  // story.md, "His evening", and the lines are pickup-m6-d<day>). Cold and alone 12 to 16; 25 and 28 he works on for the
  // children, and she knows where he is. with: who stands beside him; the keepers go home at night, so they are named here (18: the stranger he asks). hold: napkin is his map (3, 6) and Mr Ding's newspaper (22), letter is the
  // stamp (7), his pay (16) and the tickets (27); 17 is the black umbrella he bought that afternoon (November's damaged one).
  // wear 'shhim': straight from the wharf, in his work shirt, braces and cap (places/shanghai-cast.js)
  var PICKUP = {
    1: { at: 'board' }, 2: { at: 'wronglane' }, 3: { at: 'tramstop', hold: 'napkin' }, 4: { at: 'sun' }, 5: { at: 'bridge' },
    6: { at: 'news', with: 'shding', hold: 'napkin' }, 7: { at: 'gpo', hold: 'letter' }, 8: { at: 'water', with: 'shtang' }, 9: { at: 'wharfgate', with: 'shboss', wear: 'shhim' }, 10: { at: 'wonton', with: 'shwen' },
    11: { at: 'bench' }, 12: { at: 'bridge', alone: true, sad: true }, 13: { at: 'creek', alone: true, sad: true },
    14: { at: 'wonton', with: 'shwen', prop: 'bowls', alone: true, sad: true }, 15: { at: 'wharfgate', with: 'shboss', wear: 'shhim', sleep: true, alone: true, sad: true },
    16: { at: 'window', hold: 'letter', alone: true, sad: true }, 17: { at: 'paramount', hold: 'umbrella' }, 18: { at: 'tramstop', with: 'shman1' }, 19: { at: 'waterback' },
    20: { at: 'atticstairs', with: 'shsix' }, 21: { at: 'wonton', with: 'shwen', prop: 'bowls' }, 22: { at: 'news', with: 'shding', hold: 'napkin' }, 23: { at: 'steamerline', with: 'shho', wear: 'shhim' },
    24: { at: 'customs' }, 25: { at: 'wharfgate', with: 'shboss', wear: 'shhim', alone: true }, 26: { at: 'pawn' }, 27: { at: 'steamerline', with: 'shho', wear: 'shhim', hold: 'letter' },
    28: { at: 'wharfside', wear: 'shhim', alone: true }, 29: { at: 'galley', with: 'shcook', hold: 'rice' }, 30: { at: 'rail' }
  };
  Object.keys(PICKUP).forEach(function (d) { PICKUP[d].place = 'shanghai'; });

  // The weather (js/alive.js and js/core/light.js read DATA.TOWN.days, January's list of twelve): June is hazy and dry until the
  // first plum rain on the evening of day 17. Then it rains on day 19 as well, and on day 26, when the ring is in the window.
  function wet() { var S = window.ET && ET.S && ET.S(); return !!S && (S.day === 17 ? S.phase === 'nap' : S.day === 19 || S.day === 26); }
  var use = Levels.use, dryDays = D.TOWN && D.TOWN.days;
  if (dryDays) {
    var wetDays = dryDays.map(function (d) { return Object.defineProperty(Object.assign({}, d), 'rain', { enumerable: true, get: wet }); });
    Levels.use = function () { var n = use.apply(Levels, arguments); D.TOWN.days = n === 6 ? wetDays : dryDays; return n; };   // (another month gets its own list back)
  }

  // Snippets (plans/06-june/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  var SNIPPETS = [
    { id: 'snip-m6-station', at: 'station' },
    { id: 'snip-m6-lane', at: 'lane' },
    { id: 'snip-m6-taxi', at: 'taxi' },
    { id: 'snip-m6-sun', at: 'sun', from: 6 },
    { id: 'snip-m6-gpo', at: 'gpo' },
    { id: 'snip-m6-home', at: 'home' },
    { id: 'snip-m6-eve-12', night: 12 },
    { id: 'snip-m6-lane-2', at: 'lane', from: 13, to: 13 },
    { id: 'snip-m6-sunlift', at: 'sunlift' },
    { id: 'snip-m6-paramount', at: 'paramount' },
    { id: 'snip-m6-wharf', at: 'wharf', from: 18 },
    { id: 'snip-m6-attic', at: 'attic' },
    { id: 'snip-m6-eve-21', night: 21 },
    { id: 'snip-m6-eve-24', night: 24 },
    { id: 'snip-m6-pawn', at: 'pawn' },
    { id: 'snip-m6-eve-30', night: 30 }
  ];

  Levels.add(6, {
    name: 'June', story: 'June', place: 'shanghai', home: 'shanghai', weekday1: 'Tuesday',
    // objectiveLang is '' on purpose: January's 'zh' would carry over (Levels.apply), and June's goals are English.
    // help 'off': from May on no Chinese help line (plans/subtitle-fade-plan.md).
    level: {
      help: 'off',
      places: ['shanghai'], costume: window.SH && SH.costume, heads: window.SH && SH.heads, looks: window.SH && SH.looks, objectiveLang: '',   // her 1937 clothes: places/shanghai-cast.js
      notes: true,                                   // no phone here: his morning text is a paper note (formats/text.js)
      late: ['paramount', 'wonton'],                 // these two stay open in the evening (js/main.js, Town.isOpen)
      rent: { landlord: 'Mrs Zhou' },                // the back room, every ten days (game/life/rent.js, plans/economy.md)
      // The bag (plans/inventory.md, "June: the bag is gone"). Stolen on day 1; the new one comes from the Sun on day 11. Dad's
      // photo is away from its pocket until day 20. The marble of day 30 is the keepsake, so it is in the bag's own file.
      // Two tickets for the Morning Star, 25 coins after each day's work from day 6, and Mr Ma's last pay on day 27 makes it 600:
      // "Two tickets: 175 of 600 coins" under Today's mission and in her bag (ui/parts/mission.js). On the other days it is the rent.
      saving: { name: 'Two tickets', total: 600, step: 25, from: 6, by: 27 },
      noBag: [1, 10], noPhoto: [1, 19],
      bag: [
        { id: 'soap6', from: 5, out: 21, word: 'soap', name: 'a bar of soap', line: 'It smells like tea.' },
        { id: 'brush6', from: 5, word: 'toothbrush', name: 'my new toothbrush', line: 'I asked for it. It works!' },
        { id: 'pen6', from: 7, word: 'pen', name: 'a pen', line: 'For all my questions.' },
        { id: 'paper6', from: 7, out: 9, word: 'paper', name: 'some paper', line: 'Seven sheets. One for every question.' },
        { id: 'list6', from: 8, out: 21, pic: 'list', name: 'my list', line: 'What is in my bag? A photo of my dad.' },
        { id: 'towel6', from: 8, word: 'towel', name: 'a new towel', line: 'Not the green one.' },
        { id: 'tickets6', from: 27, out: 30, pic: 'tickets', name: 'two tickets', line: 'The Morning Star. Day thirty, at night.' }
      ]
    },
    shops: SHOPS, people: {}, plan: PLAN, gift: { day: 30, shop: 'wharf' },   // the brass sun from her uniform: Mr Ma left it for her with Mr Ho (dress/looks.js)
    newWords: newWords,
    missions: MISSIONS, texts: TEXTS, pickup: PICKUP, snippets: SNIPPETS, ready: false
  });
})();

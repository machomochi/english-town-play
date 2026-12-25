/* July: "Soon" (plans/07-july/story.md). Sunny Island, an island outside time where it rains every day at three and the
   ferry is coming "soon". 30 days. Closed (ready: false); open it for building with ?month=7. Loaded with July's other files
   by levels/later.js, last. The blocks were written in plans/07-july/lesson-blocks.md and level-blocks.md; this file is now
   the one to change. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  // The new words, by the day and the place that teach them, in the order the story needs them and the heavy days first (a, the
  // and soon on the pier on day 1; broken and screen at the café on day 6, just before the rain). The curriculum files all 58
  // under three places (cafe, phone, ferry); here every person teaches the words that belong to them, each in an intro line.
  var TEACH = [[1, 'ferry', 'a the soon island captain'], [1, 'home', 'storm only'], [1, 'cafe', 'seat sure'],
    [2, 'noodlehut', 'ofcourse share'], [2, 'lighthouse', 'lighthouse harbour'], [2, 'kenhut', 'beach yeah'],
    [3, 'phone', 'wifi password call message doing'], [3, 'shellstall', 'shell these those'],
    [4, 'ferry', 'weather now'], [4, 'cafe', 'something also'], [4, 'bandstand', 'all well'],
    [5, 'kenhut', 'holiday sand wave'], [5, 'moonrock', 'poem alittle'],
    [6, 'noodlehut', 'many much'], [6, 'lighthouse', 'wet dry fix'], [6, 'cafe', 'problem broken screen'],
    [7, 'phone', 'battery off discount'], [7, 'ferry', 'later still'], [8, 'cafe', 'else total'], [8, 'home', 'nothing'],
    [9, 'ferry', 'write'], [10, 'cafe', 'everything wrong forget'], [12, 'kenhut', 'pack'], [13, 'phone', 'voice simcard'], [14, 'moonrock', 'remember']];
  var MW = (D.MONTH_WORDS || {})[7], DAY = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { if (!DAY[w]) { DAY[w] = 1; (ORDER[s] = ORDER[s] || []).push(w); } }); });
    MW.order = ORDER;
  }
  // what a visit teaches: the place's words due by today that she doesn't know yet, five at most (a word with no card waits)
  function newWords(shop, S, day) {
    return (ORDER[shop] || []).filter(function (w) { var W = D.WORDS[w]; return W && W.pic !== false && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 5);
  }

  var G = ['listen', 'match', 'catch', 'spell'];
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [], goPic: '' }, o); }
  // own: true on home: the inn has its own keeper, so Auntie Pearl speaks there and asks the morning questions, not Daniel
  // (formats/lessons.js, homeHost). own: true on cafe too: Mimi, not the café of January.
  var SHOPS = {
    ferry:      place({ name: 'FERRY PIER', title: 'The ferry pier', npc: 'Captain Joe', voice: 'joe', art: 'si-joe', go: 'Go to the ferry pier. Find Captain Joe.', goWord: 'boat' }),
    cafe:       place({ name: "MIMI'S CAFÉ", title: "Mimi's beach café", own: true, npc: 'Mimi', voice: 'mimi', art: 'si-mimi', go: "Go to Mimi's café on the main beach.", goWord: 'coffee' }),
    phone:      place({ name: "DEV'S PHONES", title: "Dev's phone shop", npc: 'Dev', voice: 'dev', art: 'si-dev', go: "Go to Dev's phone shop on Harbour Street.", goWord: 'phone' }),
    home:       place({ name: 'ONE NIGHT INN', title: 'The One Night Inn', icon: 'house', own: true, npc: 'Auntie Pearl', voice: 'pearl', art: 'si-pearl', stand: { x: 222, y: 134, who: 'si-pearl' }, go: 'Go to the One Night Inn, in the village.', goWord: 'bed' }),
    noodlehut:  place({ name: 'NOODLE HUT', title: "Cook Su's noodle hut", npc: 'Cook Su', voice: 'su', art: 'si-su', go: "Go to Cook Su's noodle hut, in the village.", goWord: 'noodles' }),
    lighthouse: place({ name: 'LIGHTHOUSE', title: 'The lighthouse', icon: 'house', npc: 'The lighthouse keeper', voice: 'keeper', art: 'si-keeper', go: 'Go up to the lighthouse.', goWord: 'light' }),
    shellstall: place({ name: 'SHELL STALL', title: "Auntie Conch's shell stall", npc: 'Auntie Conch', voice: 'conch', art: 'si-conch', go: 'Go to the shell stall on Harbour Street.', goWord: 'necklace' }),
    kenhut:     place({ name: "KEN'S PHOTOS", title: "Ken's photo hut", npc: 'Ken', voice: 'ken', art: 'si-ken', go: "Go to Ken's hut on the main beach.", goWord: 'camera' }),
    bandstand:  place({ name: 'BANDSTAND', title: 'The bandstand', npc: 'Mr Bao', voice: 'bao', art: 'si-bao', go: 'Go to the bandstand on the beach.', goWord: 'music' }),
    moonrock:   place({ name: 'MOON ROCK', title: 'The moon rock', npc: 'Old Li', voice: 'li', art: 'si-li', go: 'Go to the quiet cove, behind the cave.', goWord: 'moon' })
  };
  // The café shares its id with January's, and an older month's undated lines still play at a shared id (formats/lessons.js,
  // shopRows): Mimi said Ben's lines and played his barista game on every visit. In July the café keeps only July's rows.
  if (window.Formats && Formats.rows) {
    var allRows = Formats.rows;
    Formats.rows = function (f) {
      var list = allRows(f);
      return (D.LEVEL || {}).month === 7 ? list.filter(function (r) { return r.shop !== 'cafe' || r.month === 7; }) : list;
    };
  }
  // Lao Wu is only a voice (day 3, on the phone in Dev's shop): a name on the talk screen and no picture
  if (window.Speaker && Speaker.CAST && !Speaker.CAST.laowu) { Speaker.CAST.laowu = { name: 'Lao Wu' }; }

  // Three places a day, none two days running (checks/months.js). The third place matters: the evening conversation happens only
  // there, so every task with a `day` sits at that day's third place. Day 6 ends at the café, where the rain catches her; day 30
  // ends on the pier, with the bell.
  var PLAN = [
    ['ferry', 'cafe', 'home'], ['lighthouse', 'kenhut', 'noodlehut'], ['home', 'shellstall', 'phone'], ['cafe', 'bandstand', 'ferry'], ['home', 'kenhut', 'moonrock'],
    ['noodlehut', 'lighthouse', 'cafe'], ['ferry', 'shellstall', 'phone'], ['home', 'noodlehut', 'cafe'], ['lighthouse', 'bandstand', 'ferry'], ['cafe', 'shellstall', 'moonrock'],
    ['noodlehut', 'lighthouse', 'home'], ['cafe', 'ferry', 'kenhut'], ['phone', 'bandstand', 'shellstall'], ['cafe', 'lighthouse', 'moonrock'], ['ferry', 'home', 'noodlehut'],
    ['cafe', 'moonrock', 'bandstand'], ['noodlehut', 'shellstall', 'kenhut'], ['phone', 'cafe', 'ferry'], ['lighthouse', 'shellstall', 'bandstand'], ['noodlehut', 'moonrock', 'home'],
    ['cafe', 'ferry', 'shellstall'], ['noodlehut', 'home', 'phone'], ['cafe', 'kenhut', 'ferry'], ['moonrock', 'shellstall', 'lighthouse'], ['home', 'phone', 'cafe'],
    ['kenhut', 'bandstand', 'noodlehut'], ['ferry', 'home', 'moonrock'], ['noodlehut', 'shellstall', 'lighthouse'], ['cafe', 'kenhut', 'bandstand'], ['home', 'phone', 'ferry']
  ];

  // The evening conversation at each place (as June's): a task shows once she knows the word in `needs`; a task with a `day` is
  // asked only that day, and always then (its place is third in PLAN that day). `no`: near misses that teach July's slips ("Here have a problem", "The screen broken",
  // "He playing music", a missing a or the). What she asks herself is `hint`; the person answers with `ok`.
  var HI = /\b(hello|hi|good\s+(morning|afternoon|evening))\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye)\b/i;
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '🙋', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '😊', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '👋', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: ['Hello!', 'Good morning!'] }; }
  function t(id, needs, label, ask, hint, re, ok, no) { var o = { id: id, label: label, pic: '', re: re, ask: ask, ok: ok, hint: hint, no: no }; if (typeof needs === 'number') { o.day = needs; } else if (needs) { o.needs = needs; } return o; }
  var TALK = {
    ferry: [hi('Captain Joe', 'Evening, miss. Sit down. The tea is still hot.', 'Mind the third plank. It moves.'),
      t('making', 'doing', 'Ask what Captain Joe is doing', 'Don\'t look at my hands, miss. They are blue.', 'What are you doing?', /\bwhat\s+are\s+you\s+(doing|painting|making)\b/i, "I'm painting my boat. The boat is small, and the paint is everywhere.", ['What you doing?', 'What are you do?', 'What do you doing?']),
      t('weather', 'weather', 'Tell him about the weather', 'I closed my eyes for a minute, miss. How is the weather now?', "It's warm, and there is a little wind.", /\bthere('s|\s+is)\s+(a\s+(little|lot\s+of)|some)\s+(wind|rain|sun)\b/i, 'A little wind. Good. Then my hat can stay on.', ["It's warm, and have a little wind.", "It's warm, and there a little wind.", "It's warm, and there are a little wind."]),
      t('sure', 4, 'Ask him if he is sure', "The ferry is coming soon, miss. It's a very good ferry.", 'Are you sure?', /\bare\s+you\s+sure\b/i, "I'm the captain. I'm always sure. I'm not always right.", ['You sure?', 'Do you sure?', 'Is you sure?']),
      t('board', 9, 'Read him your weather board', 'My glasses are on the boat, miss. What does my board say?', "It's dry now. Later, it's wet.", /\bit('s|\s+is)\s+dry\s+now\b[^a-z]+(and\s+|but\s+)?(later,?\s+it('s|\s+is)|it('s|\s+is))\s+wet\b/i, "That's the best board on this island. It's also the only one.", ["It dry now. Later, it's wet.", "It's dry now. Later, it wet.", "It's dry now. Later, is wet."]),
      t('last', 18, 'Ask what the ferry needs', "Don't be angry with the ferry, miss. It's waiting, too.", 'What does the ferry need?', /\bwhat\s+does\s+(the\s+ferry|it)\s+need\b(?!s)/i, 'A dry day. One dry day, from morning to night.', ['What the ferry needs?', 'What does the ferry needs?', 'What do the ferry need?']),
      t('time', 23, 'Ask what time the ferry is coming', 'I looked in my book, miss. The page for the ferry is empty.', 'What time is it coming?', /\bwhat\s+time\s+is\s+(it|the\s+ferry)\s+coming\b/i, '...What time. I have to write that down. What time.', ['What time it is coming?', 'What time is it come?', 'What time does it coming?']),
      t('two', 30, 'Tell him there are two of you', 'All aboard! ...Wait. One seat. Only one.', 'But there are two of us!', /\bthere\s+are\s+two\s+of\s+us\b/i, "I know, miss. I'm sorry. I counted it three times.", ['But there is two of us!', 'But have two of us!', 'But there are two of we!']),
      thanks('Captain Joe', 'Take this cup with you. It likes you.', "You're welcome. Bring it back soon. ...I mean tomorrow."),
      bye('Captain Joe', "The tide is going out. It's coming back, too. It always does.", 'Good night, miss. Walk with the sea on your left.')],
    cafe: [hi('Mimi', 'You! Good! Sit! No, stand! Hold this!', "Hi, hi, hi. Now, where's my pen? It's in my hair."),
      t('two', 'only', 'Ask for a table for two', 'Look at this place. Full! Everybody loves the evening.', 'Is there a table for two?', /\bis\s+there\s+a\s+(small\s+)?table\s+for\s+two\b/i, "There is now. The cat is moving.", ['Have a table for two?', 'Is there table for two?', 'There is a table for two?']),
      t('else', 'else', 'Ask the man if he wants more', "Table one has three plates in front of him. Ask him. He's looking at you.", 'Do you want anything else?', /\banything\s+else\b/i, 'He says one more. He always says one more.', ['Do you want any else?', 'Do you want else anything?', 'Do you want other anything?']),
      t('wrong', 'wrong', 'Tell Mimi the bill is wrong', 'The total is ninety. For two coffees? Hm.', 'Something is wrong here.', /\b(something('s|\s+is)|this\s+(bill\s+)?is|it('s|\s+is)|there('s|\s+is)\s+something)\s+wrong\b/i, "Nine. It's nine. My pen likes zeros.", ['Something wrong here.', 'Something are wrong here.', 'Here have something wrong.']),
      t('tea', null, 'Ask for some hot tea', "You look cold. What can I get you? Quick, quick!", 'Can I have some hot tea, please?', /\bcan\s+(i|we)\s+have\s+(some|two)\s+hot\s+teas?\b/i, "Two sugars in that. Don't argue. You're blue.", ['Can I have some tea hot, please?', 'I can have some hot tea, please?', 'Can I has some hot tea, please?']),
      t('job', 8, 'Say you work here now', 'Excuse me, miss, customers sit over there. ...Oh! Chloe! The apron looks good!', "I'm working here now!", /\b(i'm|i\s+am)\s+working\s+here\b/i, 'Yes, you are! And you have cake on your ear.', ["I working here now!", "I'm work here now!", "I'm works here now!"]),
      t('names', 'forget', 'Tell Mimi you are writing it down', "You're writing on my order slips again. Is that table six?", "No, I'm writing my sisters' names.", /\b(i'm|i\s+am)\s+writing\b/i, "Then take the whole box. Names are important. ...What's yours again?", ["No, I writing my sisters' names.", "No, I'm write my sisters' names.", "No, I writing down my sisters' names."]),
      t('home', 25, 'Tell Mimi there are only two bags', "You're really packing. How many bags? Ten? Nobody can carry ten.", 'There are only two bags.', /\bthere\s+are\s+only\s+two\s+bags\b/i, 'Two. ...So it\'s real. Come here. No, I\'m not crying. There\'s sand in my eye.', ['There is only two bags.', 'Have only two bags.', 'There are only two bag.']),
      thanks('Mimi', "Here, eat this. It fell on the floor. No! I'm joking!", 'Any time! Except lunchtime!'),
      bye('Mimi', 'Go, go, before table six wakes up.', 'Bye, Chloe! Sleep fast!')],
    phone: [hi('Dev', "We're closed. ...No, come in. You're quiet. I like quiet.", 'Hello. You found the quiet place.'),
      t('wifi', 'wifi', 'Ask if there is wifi today', "Everybody is holding up their phones out there. It looks like a dance.", 'Is there any wifi today?', /\bis\s+there\s+(any\s+)?wi-?fi\b/i, 'There is. Stand on that chair. Now you have a lot of it.', ['Have any wifi today?', 'There is any wifi today?', 'Is there any wifis today?']),
      t('password', 'password', 'Say you always forget the password', 'You\'re writing "please". That\'s very polite, but no.', 'Sorry! I always forget the password.', /\bi\s+(always\s+)?forget\s+(the|my|your)\s+password\b/i, 'Everybody does. One man here tries his mother\'s name every day.', ['Sorry! I always forgets the password.', 'Sorry! I am always forget the password.', 'Sorry! I forget always the password.']),
      t('busy', 'fix', 'Ask Dev what he is fixing', "Hold your breath, please. This part is very, very small.", 'What are you fixing?', /\bwhat\s+are\s+you\s+(fixing|doing)\b/i, "A camera. It has twenty-four photos in it. I didn't look. I looked.", ['What you fixing?', 'What are you fix?', 'What do you fixing?']),
      t('brother', 3, 'Tell Dev about your brother', "I can hear him from here. My cat can, too. Who is that?", "It's my little brother.", /\b(it's|it\s+is|that's|that\s+is|he's|he\s+is)\s+my\s+(little\s+|small\s+)?brother\b/i, 'He can sell fish with that voice.', ["It's me little brother.", "It my little brother.", "Is my little brother."]),
      t('price', 7, 'Say it is too expensive', "I'm writing the price very small. Is that okay?", "It's still too expensive!", /\b(it('s|\s+is)\s+)?(still\s+)?too\s+expensive\b/i, "I know. I don't like it either. You have time. The phone isn't going anywhere.", ["It's still too much expensive!", "It still expensive too!", "It's still too very expensive!"]),
      t('voice', 22, 'Tell Dev the messages are from Lao Wu', "Fourteen. I counted the beeps. I didn't listen. Who are they from?", "They're all from Lao Wu.", /\b(they're|they\s+are)\s+(all\s+)?from\s+(lao\s+wu|my\s+(little\s+)?brother)\b/i, "The loud one! Good. I missed him a little.", ["They all from Lao Wu.", "They're all of from Lao Wu.", "They is all from Lao Wu."]),
      thanks('Dev', "There. It works. Don't sit on it, don't cook it.", "You're welcome. Tell your phone I said goodbye."),
      bye('Dev', "I'm turning the big light off now. The small lights stay on. They're shy.", 'Good night. Watch the step.')],
    home: [hi('Auntie Pearl', 'Shoes! Shoes! ...Oh, good evening, dear.', 'You look thin. Everyone looks thin at this time.'),
      t('dinner', 'only', 'Ask if there is any dinner', "I can hear your stomach from the kitchen, dear.", 'Is there any dinner?', /\bis\s+there\s+(any|some)\s+(dinner|soup|food|rice)\b/i, 'There is always dinner. There is not always a choice.', ['Have any dinner?', 'There is any dinner?', 'Is there any dinners?']),
      t('nothing', 'nothing', 'Say nothing is wrong', "You have a long face. What is it, dear? Is it the bed?", "It's nothing. I'm only tired.", /\b(it('s|\s+is)\s+nothing|nothing('s|\s+is)\s+wrong)\b/i, "\"Nothing\" is never nothing, dear. Sit. Eat. Then tell me.", ["It nothing. I'm only tired.", "It nothing, really.", "Is nothing. I'm only tired."]),
      t('towel', 'still', 'Say your towel is still wet', "Two clean towels, folded, on your bed. What's the matter?", 'My towel is still wet.', /\btowel('s|\s+is)\s+still\s+wet\b/i, 'Everything here is still wet, dear. That is what "island" means.', ['My towel still wet.', 'My towel is still water.', 'My towel are still wet.']),
      t('room', 1, 'Ask how much the room is', 'Two people, one night, and a very wet floor.', 'How much is the room?', /\bhow\s+much\s+is\s+(the|a|this)\s+room\b/i, 'Pay me when you leave, dear. Ha! They all like that one.', ['How much the room is?', 'How many is the room?', 'How much does the room?']),
      t('roof', 11, 'Tell her about the roof again', 'There\'s a cup under it, dear. So? Is it dry now?', "No. There are two holes now.", /\bthere\s+are\s+(now\s+)?two\s+holes\b/i, 'Two! Is your young man helping me again? I say nothing. I say it loudly.', ['No. There is two holes now.', 'No. Have two holes now.', 'No. There are two hole now.']),
      t('dad', 20, 'Tell her who is in the photo', "I'm turning his face to the window, dear. Now he can see the sea.", "Thank you. He's my dad.", /\b(he's|he\s+is|this\s+is|that's|that\s+is)\s+my\s+(dad|father)\b/i, "Then he's a guest, too. No charge for dads.", ["Thank you. He's me dad.", "Thank you. He my dad.", "Thank you. He's my a dad."]),
      thanks('Auntie Pearl', "There's an extra blanket on your bed. I know nothing about it.", 'Hm. Go to bed, dear.'),
      bye('Auntie Pearl', "I lock the door at ten. Then I open it again. Somebody always forgets.", 'Good night, dear. Two on the stairs, not four!')],
    noodlehut: [hi('Cook Su', 'Good evening, miss. The soup knows your steps.', 'Please, sit where the steam is. It is warm there.'),
      t('order', 'ofcourse', 'Ask for two bowls of noodles', 'The usual, miss? Please tell me. I like to hear it.', "I'd like two bowls of noodles, please.", /\btwo\s+bowls\s+of\s+noodles\b/i, 'Two bowls. Those are the two best words in English.', ["I like two bowl of noodles, please.", "I'd like two bowls noodles, please.", "I'd like two of bowls noodles, please."]),
      t('how', 'many', 'Ask how many eggs there are', "My chicken is very busy today. She's making me proud.", 'How many eggs are there?', /\bhow\s+many\s+eggs\s+(are\s+there|do\s+you\s+have)\b/i, 'Three. She is sleeping now. Please speak softly.', ['How much eggs are there?', 'How many eggs there are?', 'How many egg are there?']),
      t('share', 'share', 'Ask if you two can share', 'This is the last bowl of the night, miss. The last one.', 'Can we share it?', /\bcan\s+we\s+share\s+(it|this|one|that)\b/i, 'Of course. In my city, people get married over one bowl.', ['We can share it?', 'Can we sharing it?', 'Can we to share it?']),
      t('fish', null, 'Ask if there is any more fish', "Your Daniel said that word again. \"More.\" What is it that he wants?", 'Is there any more fish?', /\b(is|are)\s+there\s+any\s+more\s+fish\b/i, "For him? There is a whole sea. He's halfway through it.", ['Have any more fish?', 'There is any more fish?', 'Is there any more fishes?']),
      t('town', 15, 'Tell him about your street at home', 'You never speak of home, miss. Is there good food there?', "There's a noodle shop on our street.", /\bthere('s|\s+is)\s+a\s+(small\s+|good\s+)?noodle\s+shop\b/i, "Then why doesn't he remember it? A man remembers noodles.", ["There noodle shop on our street.", "Have a noodle shop on our street.", "There's noodle shop on our street."]),
      t('two', null, 'Tell him who the other bowl is for', 'Two bowls? Of course. ...Who is the other one for?', "It's for Daniel. He always orders two.", /\bhe\s+always\s+(orders|has|wants|eats)\s+two\b/i, "Ah. Then I'm putting in the good egg.", ["It's for Daniel. He always order two.", "It's for Daniel. He is always orders two.", "It's for Daniel. Always he order two."]),
      thanks('Cook Su', 'I gave you the bowl with no crack in it. I only have one.', 'It is my honour, miss.'),
      bye('Cook Su', "I'm washing the big pot now. It takes one song.", 'Good night, miss. Come back hungry.')],
    lighthouse: [hi('the keeper', "...Oh. A person. Good evening.", "Hello. I said that to the lamp today, too."),
      t('stairs', 'lighthouse', 'Ask how many stairs there are', "You're holding the wall. The wall doesn't mind.", 'How many stairs are there?', /\bhow\s+many\s+stairs\s+(are\s+there|do\s+you\s+have)\b/i, "Ninety up. Down, it feels like fifty.", ['How much stairs are there?', 'How many stairs there are?', 'How many stair are there?']),
      t('see', 'harbour', 'Ask what the keeper can see', 'Look at the lights down there. Like small fish.', 'What can you see from here?', /\bwhat\s+can\s+(you|i|we)\s+see\b/i, 'Everything. I know who takes the last bun at the inn. I say nothing.', ['What you can see from here?', 'What can you sees from here?', 'What do you can see from here?']),
      t('fix', 'fix', 'Ask if the lamp is broken', "Don't touch that, please. I clean it for two hours every day.", 'Is the lamp broken?', /\bis\s+(the\s+lamp|it|the\s+light)\s+broken\b/i, "No. It's only waiting. It's good at that.", ['The lamp is broken?', 'Is the lamp broke?', 'Does the lamp broken?']),
      t('boat', 24, 'Say there is no boat out there', "It's dark now. My eyes are old. Is there a boat?", 'No. There is nothing on the sea.', /\bthere('s|\s+is)\s+(nothing|no\s+(boat|ferry))\b/i, "Then we look again tomorrow. That's the whole job.", ['No. Have nothing on the sea.', 'No. There nothing on the sea.', 'No. There are nothing on the sea.']),
      t('lamp', 28, 'Say the light is beautiful', "I'm not crying. It's the lamp. It's very bright.", "It's a beautiful light!", /\b(it('s|\s+is)|what)\s+a\s+(very\s+)?beautiful\s+light\b/i, 'Every boat on this sea can see it now. Every one.', ["It's beautiful light!", 'It a beautiful light!', "It's a beautiful lights!"]),
      thanks('the keeper', 'Take my small lantern. The stairs are dark.', "You're welcome. It was nice. The talking."),
      bye('the keeper', "I sit here until morning. The lamp doesn't like to be alone.", "Good night. I watch everybody go home. You, too.")],
    shellstall: [hi('Auntie Conch', "Come here, dear, let me look at you! Oh, that face needs a necklace.", "Hello, hello! Mind the crab, he's new."),
      t('these', 'these', 'Ask the price of the near ones', 'Pink ones, white ones, one with a tooth in it. All fresh!', 'How much are these?', /\bhow\s+much\s+are\s+these\b/i, 'For you, three coins. For Ken, thirty. He enjoys it.', ['How much is these?', 'How much these are?', 'How many are this?']),
      t('those', 'those', 'Say you like the ones over there', "You're looking over my shoulder, dear. What do you see?", 'I like those blue ones.', /\bi\s+(really\s+)?(like|love|want)\s+those(\s+\w+)?\s+(ones|shells)\b/i, "Those? They were blue this morning, too. Good shells.", ['I like that blue ones.', 'I like those blue one.', 'I am like those blue ones.']),
      t('cheap', 'discount', 'Ask for a small discount', "Buy three, dear, and I tell you a secret about Mimi.", 'Is there a small discount?', /\bis\s+there\s+a\s+(small\s+|little\s+)?discount\b/i, 'There is! You smile, I smile, and the price stays the same.', ['Have a small discount?', 'Is there small discount?', 'There is a small discount?']),
      t('brother', null, 'Say who the shell is for', "I put it in paper for you. Is it for your young man?", "No, it's for my brother.", /(\b(it('s|\s+is))\s+|^\W*(no,?\s+)?)for\s+my\s+(little\s+)?brother\b/i, "Then I'm adding a small one for his pocket. Boys lose things.", ["No, it for my brother.", "No, it's for me brother.", "No, it's my brother for."]),
      t('cheapones', 13, 'Say you only need the cheap ones', 'The big ones sing better, dear. Fifty coins, and it sings all night.', 'No, thanks. These are cheap.', /\bthese\s+(ones\s+)?are\s+(very\s+)?cheap\b/i, "You're saving for something. I know that look. I had it once.", ['No, thanks. These is cheap.', 'No, thanks. This are cheap.', 'No, thanks. These cheap.']),
      thanks('Auntie Conch', "Here, one more. It's small, but it's loud.", 'Any time, dear. Tell Mimi to visit me!'),
      bye('Auntie Conch', "I'm putting them all to bed now. Four hundred good nights.", 'Bye-bye, dear! Shh, not so loud, they are asleep.')],
    kenhut: [hi('Ken', 'Hey, hey! Perfect! Stand there! Click!', "Hi! That was number eleven. You blinked, but it's art."),
      t('see', 'beach', 'Ask to see his photos', "Twenty-four photos, and nobody asks. Not one person!", 'Can I see your photos?', /\bcan\s+(i|we)\s+(see|look\s+at)\s+(your|the|them|these|those)\b/i, 'Yeah! Okay, this one is a beach. Next one. ...Also a beach.', ['I can see your photos?', 'Can I to see your photos?', 'Can I see you photos?']),
      t('shirt', 'yeah', 'Ask Ken where his shirt is from', "Yellow, orange AND green. Where I live, that's a quiet shirt.", 'Where is your shirt from?', /\bwhere('s|\s+is)\s+(your|that|this)\s+shirt\s+from\b/i, "My mum's sofa! No, really. There was some left over.", ['Where your shirt is from?', 'Where is your shirt of?', 'Where does your shirt from?']),
      t('doing', 'pack', 'Ask why Ken is packing', "Socks, camera, toothbrush. Same bag, same Sunday, you know.", 'Why are you packing?', /\bwhy\s+are\s+you\s+packing\b/i, "I have work on Monday! I'm never late. I'm just not there yet.", ['Why you are packing?', 'Why are you pack?', 'Why do you packing?']),
      t('man', 12, 'Tell Ken what the man is doing', "Is that man in my photo sleeping? Tell me he isn't sleeping!", "He isn't sleeping. He's reading.", /\b(he's|he\s+is)\s+(still\s+)?reading\b/i, "Phew! A clever photo, then. My boss likes clever.", ["He isn't sleeping. He reading.", "He isn't sleeping. He's read.", "He isn't sleeping. He is reads."]),
      t('count', 17, 'Tell Ken there is only one beach', 'I put them in a line, by day. Funny. They match very well, right?', 'Ken, there is only one beach.', /\bthere('s|\s+is)\s+only\s+one\s+beach\b/i, "...But my tan is different. Look. Look at my nose.", ['Ken, there are only one beach.', 'Ken, have only one beach.', 'Ken, there only one beach.']),
      thanks('Ken', "Here, take this one. It's you, and it's a beach!", "No problem! I've got twenty-three more!"),
      bye('Ken', "I'm off on Monday, so this is goodbye, you know. Again.", 'Bye! See you tomorrow!')],
    bandstand: [hi('Mr Bao', 'Good evening, good evening! The best ears on the island are here!', 'Sit in the front, my friend. The drum is very loud at the back.'),
      t('playing', 'all', 'Ask what they are playing', 'La, la, no. Ta, ta, no! Ah, we have it!', 'What are you all playing?', /\bwhat\s+are\s+(you|they)\s+(all\s+)?playing\b/i, 'Nobody knows yet! It started without us.', ['What you all playing?', 'What are you all play?', 'What do you all playing?']),
      t('well', 'well', 'Say the drummer plays well', "My drummer is sad tonight. Nobody ever looks at the drummer.", 'He plays very well!', /\bhe\s+plays\s+(very\s+|really\s+|so\s+)?well\b/i, "Look at him! He's smiling! He dropped a stick!", ['He play very well!', 'He plays very good!', 'He very well plays!']),
      t('again', 'something', 'Ask for something slow', "My boys have two songs left in them. What do you want to hear?", 'Can you play something slow?', /\bcan\s+you\s+play\s+(something|a)\s+(very\s+)?slow\b/i, 'Something slow. For the ladies, the lanterns and my poor back.', ['You can play something slow?', 'Can you play slow something?', 'Can you playing something slow?']),
      t('triangle', 16, 'Say your feet hurt', "Did you see him? He hits it once in every song. Once! What an artist! Dance!", "I can't. My feet hurt.", /\bmy\s+feet\s+hurt\b(?!s)/i, "Then sit, my friend. You work all day. ...And he plays all day. Hm.", ["I can't. My feet hurts.", "I can't. My feets hurt.", "I can't. Me feet hurt."]),
      t('daniel', 19, 'Say he likes your song', "Your man sings with his eyes closed. Is he sick?", 'No, he loves your songs.', /\bhe\s+(really\s+)?(loves|likes)\s+(your|the|this|these)\s+(songs?|music)\b/i, 'Then he has very good taste. And very bad timing.', ['No, he love your songs.', 'No, he loves you songs.', 'No, he is love your songs.']),
      t('dance', 29, 'Say yes to a dance', "Everybody is dancing tonight. Even the fish seller. Even the crab! And you?", "Yes! We're dancing, too!", /\b(we're|we\s+are|i'm|i\s+am)\s+dancing\b/i, "Then this is the last song, and it's a long one. I'm making it long.", ["Yes! We dancing, too!", "Yes! We're dance, too!", "Yes! We're dances, too!"]),
      thanks('Mr Bao', "That song was for you. I changed one word. It's your name.", 'No, no, thank YOU, dear lady!'),
      bye('Mr Bao', 'Boys! Bow! No, together! Bow together!', 'Good night, my friend! Hum it on the way home!')],
    moonrock: [hi('Old Li', 'Sit down, sit down. The rock is still warm.', "Good evening. The moon isn't up yet. It's always late."),
      t('writing', 'poem', 'Ask what Old Li is writing', "Hm. \"Wet\" and \"net\". \"Moon\" and \"soon\". Hm, hm.", 'What are you writing?', /\bwhat\s+are\s+you\s+writing\b/i, "A poem about soup. It's about the rain, but it's really about soup.", ['What you writing?', 'What are you write?', 'What do you writing?']),
      t('tea', 'alittle', 'Say yes to a little tea', 'There is one cup left in this pot. It has your name on it.', 'Yes, please. Only a little.', /\b(only|just)\s+a\s+little\b|\ba\s+little,?\s+please\b/i, '"Only a little." That\'s also how people drink wine.', ['Yes, please. Only little.', 'Yes, please. Only a few.', 'Yes, please. Only a littles.']),
      t('remember', 'remember', 'Ask if he remembers his home', 'A hundred rains, a thousand rains. They all sound the same.', 'Do you remember your home?', /\bdo\s+you\s+(still\s+)?remember\s+your\s+(home|house|street|city|family)\b/i, "I remember a door. And a dog behind it. It's a good thing to keep.", ['You remember your home?', 'Are you remember your home?', 'Do you remembers your home?']),
      t('race', 5, 'Ask if he is winning', "This is cup number two. He's still on cup number one. He's snoring.", 'Are you winning?', /\bare\s+you\s+winning\b/i, "Slowly. That's how you win at tea.", ['You winning?', 'Are you win?', 'Do you winning?']),
      t('ring', 14, 'Ask Old Li to read the ring poem', "It's an old poem, and nobody knows it. It's about something small.", 'Can you read it to me?', /\bcan\s+you\s+read\s+(it|that|this|the\s+poem)\s+to\s+me\b/i, '"Two small bowls in a ring of green. One is full. One is waiting." ...That\'s it.', ['You can read it to me?', 'Can you read it me to?', 'Can you reads it to me?']),
      t('now', 27, 'Tell him what the board says now', "There's chalk on your nose, miss. What does the board say?", 'It says "now"!', /\bit\s+says\b[^a-z]*now\b/i, "Now. Ha! ...Look at my hand. It's shaking. A thousand years, and it's shaking.", ['It say "now"!', 'It is says "now"!', 'It saying "now"!']),
      thanks('Old Li', "Take this. It's half a poem. The other half is still in the sea.", 'No, no. Thank the moon. It paid for the tea.'),
      bye('Old Li', "The moon and I have to talk now. It's about money.", 'Go well, miss. Walk slowly. The sand is sleeping.')]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // The line of the day (the final list: english-check.md, section 2).
  var MISSIONS = [
    "There is a storm. It's raining again. Do you have a room?",
    "There is a ship. It isn't for us. There is no seat.",
    "What are you doing? I'm on an island. I'm calling you!",
    "The ferry is coming soon. Captain Joe is sure. I'm not.",
    "It's warm today. There is a little wind. I like holidays!",
    "My phone is broken. The screen is wet. Can you fix it?",
    "It's too expensive. I still need it. Is there a discount?",
    "I'm working at the café now. Anything else? There is also cake.",
    "It's dry now. Later, it's wet. That is the weather here.",
    "How old is Lao Si? I forget! I'm writing everything now.",
    "There is a problem. The roof is broken. The bed is wet.",
    "What is Ken doing? He's still waiting for Monday. It isn't coming!",
    "These are cheap. Those are too expensive. I only have two hundred.",
    "He has a poem. It's about a ring. I remember that ring!",
    "Are you coming to the pier? He says later. It's later now!",
    "He is playing. I am still working. There is something wrong here.",
    "There are many photos. There is only one beach. Nobody goes home.",
    "The ferry needs a dry day. It's raining again. That's the problem!",
    "I'm reading this for you. Are you listening? Do you still remember?",
    "Who is this? This is my dad. I still know his face.",
    "I'm working all day. My feet hurt. I only need a little more!",
    "Lao Wu, I hear you! We're not on holiday now. We're coming home.",
    "Everyone says soon. Soon is not a time. What time is it coming?",
    "I can see the island. I can see the sea. There is nothing on it.",
    "There are only two bags. We're packing them now. Yes, Mimi, really now!",
    "It's raining again. We're all wet. But we're still waiting, and that's okay.",
    "There is a new word on the board. Not later. Not soon. Now!",
    "It's three o'clock, and it isn't raining! Look up! There are no clouds.",
    "Thank you for everything. There is sand in all my shoes. I'm happy!",
    "I'm on the ferry. There is only one seat. Daniel isn't coming with me."
  ];
  // The morning texts are the rows text-m7-d<day> of 07-lessons.csv; the short form the level needs is read from them, as June's.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 7 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, r.answer.split('|').join(' '), 'ask']; });

  // Where he waits each evening (ui/parts/pickup.js; the spots are the `wait` map in places/sunny-island.js; the lines are
  // pickup-m7-d<day>). On days 16 to 18 she goes home alone. Day 30 is on the ferry: no walk home.
  var PICKUP = {
    1: { at: 'pier', with: 'joe', hold: 'tea' },
    2: { at: 'sandbar', with: 'shho' },
    3: { at: 'phoneshop', hold: 'phone' },
    4: { at: 'noodlehut', with: 'su', prop: 'bowls' },
    5: { at: 'moonrock', with: 'li', sleep: true },
    6: { at: 'inn' },
    7: { at: 'fishfarm', with: 'joe' },
    8: { at: 'noodlehut', with: 'su' },
    9: { at: 'beach' },
    10: { at: 'bandstand', with: 'bao' },
    11: { at: 'innstairs', with: 'pearl' },
    12: { at: 'kenhut', with: 'ken' },
    13: { at: 'harbour', hold: 'letter' },
    14: { at: 'bandstand', with: 'bao', sleep: true },
    15: { at: 'beach' },
    16: { at: 'bandstand', with: 'bao', alone: true, sad: true },
    17: { at: 'surfshack', with: 'surfer', alone: true, sad: true },
    18: { at: 'moonrock', with: 'li', hold: 'tea', alone: true, sad: true },
    19: { at: 'innstep' },
    20: { at: 'beach' },
    21: { at: 'pier' },
    22: { at: 'noodlehut', with: 'su', prop: 'bowls' },
    23: { at: 'pier', with: 'joe' },
    24: { at: 'lighthouse', with: 'keeper' },
    25: { at: 'inn', with: 'mimi', hold: 'bag' },
    26: { at: 'pier', with: 'pearl' },
    27: { at: 'weatherboard', with: 'joe' },
    28: { at: 'beach', with: 'li' },
    29: { at: 'bandstand', with: 'bao' },
    30: { at: 'pierend', with: 'joe', alone: true, boat: true }
  };
  Object.keys(PICKUP).forEach(function (d) { PICKUP[d].place = 'sunny-island'; });

  // Snippets (plans/07-july/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // Four are painted; a row with `soon` waits for a picture and is skipped.
  var SNIPPETS = [
    { id: 'snip-m7-home', at: 'home', soon: 1 },
    { id: 'snip-m7-ferry', at: 'ferry', from: 2, soon: 1 },
    { id: 'snip-m7-phone', at: 'phone', soon: 1 },
    { id: 'snip-m7-eve-5', night: 5 },
    { id: 'snip-m7-rain', at: 'cafe', from: 6, to: 6, soon: 1 },
    { id: 'snip-m7-cafe', at: 'cafe', from: 8, soon: 1 },
    { id: 'snip-m7-eve-9', night: 9, soon: 1 },
    { id: 'snip-m7-slips', night: 10, soon: 1 },
    { id: 'snip-m7-eve-14', night: 14, soon: 1 },
    { id: 'snip-m7-eve-16', night: 16, soon: 1 },
    { id: 'snip-m7-eve-20', night: 20, soon: 1 },
    { id: 'snip-m7-eve-22', night: 22 },
    { id: 'snip-m7-eve-26', night: 26 },
    { id: 'snip-m7-eve-30', night: 30 }
  ];

  // Lao Wu's voice messages, on her phone from day 22, when Dev hands it back. `day` is the day he sent it; none on day 19.
  var MESSAGES = [
    { id: 'msg-m7-1', day: 7, text: 'Sister, it\'s me. Where is the ferry?' },
    { id: 'msg-m7-2', day: 8, text: 'Sister, Lao San ate my dumplings. Tell her.' },
    { id: 'msg-m7-3', day: 9, text: 'She says they were her dumplings. They had my NAME on them!' },
    { id: 'msg-m7-4', day: 10, text: 'Is Daniel there? Tell him I can do ten kick-ups now.' },
    { id: 'msg-m7-5', day: 11, text: 'Okay, nine. But the wind was very strong.' },
    { id: 'msg-m7-6', day: 12, text: 'Are you swimming? Is that it? You\'re swimming, and I have homework.' },
    { id: 'msg-m7-7', day: 13, text: 'Mum is worried. I\'m still not worried. I\'m just asking.' },
    { id: 'msg-m7-8', day: 14, text: 'You said soon. It\'s not soon.' },
    { id: 'msg-m7-9', day: 15, text: 'I looked for your island on the map. It isn\'t there.' },
    { id: 'msg-m7-10', day: 16, text: 'I\'m not talking to you today. Bye.' },
    { id: 'msg-m7-11', day: 17, text: 'That was a joke. You can still call.' },
    { id: 'msg-m7-12', day: 18, text: 'Lao Si asks where you are every night. I tell her, soon.' },
    { id: 'msg-m7-13', day: 20, text: 'I\'m not angry now. Are you okay?' },
    { id: 'msg-m7-14', day: 21, text: 'Good night, sister. I said it yesterday too. You didn\'t hear.' }
  ];

  // Her phone (life/bag-things.js): dead until Dev charges it on day 3, wet from three o'clock on day 6 until Dev hands it back
  // on day 22. On those mornings his message is a paper note (formats/text.js); on the others it is on the phone. Levels.use
  // copies the settings, so the day is read here, after it.
  function noPhone() { var S = window.ET && ET.S && ET.S(), d = S ? +S.day || 1 : 1; return d <= 3 || (d > 6 && d <= 22); }
  var use = Levels.use;
  Levels.use = function () {
    var n = use.apply(Levels, arguments);
    if (n === 7 && D.LEVEL) { Object.defineProperty(D.LEVEL, 'notes', { enumerable: true, configurable: true, get: noPhone }); }
    return n;
  };
  // Lao Wu's messages can be opened and heard in her bag from day 22 (life/bag.js)
  if (window.Bag && Bag.reads) {
    Bag.reads('phone', function () {
      var S = window.ET && ET.S && ET.S();
      return (D.LEVEL || {}).month === 7 && S && S.day >= 22 ? MESSAGES.map(function (m) { return ['laowu', m.text]; }) : [];
    });
  }

  // rent: false, she works for the room. saving: 40 a day from day 8 makes 200 on the evening of day 12 (she pays on 13), 400 on 17 (pays on 18), 600 on 22.
  Levels.add(7, {
    name: 'July', story: 'Soon', place: 'sunny-island', home: 'sunny-island', weekday1: 6,   // day 1 is a Saturday, so August's day 1 is its Tuesday, and Ken's next Monday is day 24
    level: {
      help: 'off', objectiveLang: '',
      places: ['sunny-island'], costume: window.SI && SI.costume, heads: window.SI && SI.heads, looks: window.SI && SI.looks,
      rent: false,   // notes: by the day, above
      late: ['noodlehut', 'bandstand', 'moonrock'],
      saving: { name: 'Phone repair', total: 600, step: 40, from: 8, by: 22 }
    },
    shops: SHOPS, people: {}, plan: PLAN, gift: { day: 30, shop: 'ferry' },   // a little shell clip that Mimi sent with Captain Joe (dress/looks.js); her keepsake is the shell with the poem, from day 29 (life/bag-things.js)
    newWords: newWords,
    missions: MISSIONS, texts: TEXTS, pickup: PICKUP, snippets: SNIPPETS, ready: false
  });
})();

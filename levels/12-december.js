/* December: "One more secret" (plans/12-december/story.md, build-notes.md). They are home: Old Street under the snow, eight
   months later. 30 days, three visits a day; she just talks (level.freeTalk: formats/talk.js and minigames/longtalk.js).
   Closed (ready: false) until its month is built; open it for building with ?month=12.
   It only registers the month (Levels.add): nothing here changes DATA until December is the live month.
   What is where:
     the words' sentences, one small practice turn a day and his 30 morning texts   curriculum/lines/12-words.csv
     the days: why she goes there (go-m12-d<day>-<shop>) and what people ask        curriculum/lines/12-daysa.csv, daysb, daysc
     his evenings                                                                   levels/12-december-evenings.js (DATA.DEC_PICKUP), 12-evening.csv
     the street                                                                     places/old-street-snow.js, snow.js
   Everything another file brings is asked for when it is needed, so a missing one is only quiet. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var M = 12, PLACE = 'old-street-snow', page = !!window.document;   // (the voice list reads this file without a page: tools/month-lines.js)
  function live() { return Levels.live() === M; }
  function save() { return (window.ET && ET.S && ET.S()) || null; }
  function today() { var S = save(); return Math.max(1, Math.min(30, (S && S.day | 0) || 1)); }
  function evening() { var S = save(); return !!S && S.phase !== 'tasks' && S.phase !== 'new'; }
  function indoors() { return !!(window.ET && ET.G && ET.G.scene === 'home'); }

  /* ---------- the 30 days (build-notes.md, section 4). The office is her job, so it comes back every day ---------- */
  var PLAN = ['bus office cafe', 'office home bakery', 'office mart lau', 'office tailor lumi', 'office noodles clinic', 'office home barber', 'office fong bus', 'office mart street', 'office fong tailor', 'office xmas cafe',
    'office cafe fong', 'home office bus', 'office bakery lumi', 'office home noodles', 'office xmas clinic', 'office lumi barber', 'office lumi lau', 'office street fong', 'office bus cafe', 'office mart tailor',
    'office home bakery', 'office clinic fong', 'office home noodles', 'bus home xmas', 'xmas home cafe', 'mart noodles home', 'office street lumi', 'home farmhouse hill', 'xmas home street', 'cafe lumi fong'].map(function (d) { return d.split(' '); });
  var FIRST = {}; PLAN.forEach(function (d, i) { d.forEach(function (s) { FIRST[s] = FIRST[s] || i + 1; }); });

  // The day's own goal (english-check.md, section 3: eight words at most), and the visit that carries it.
  var GOALS = [['office', 'Start your new job, and help Mei'], ['bakery', 'Help Mei buy bread, and visit Mrs Lee'], ['lau', 'Tell Grandpa Lau about the king'], ['lumi', 'Take Mei to Coco for a warm coat'], ['noodles', 'Order for Mei, and talk to Amy'],
    ['office', 'Speak in your first meeting'], ['bus', 'Teach Mei the words for the bus'], ['street', 'Help Mei write her first wish'], ['tailor', 'Tell Mrs Yip about the hotel'], ['xmas', 'Help build the Christmas market'],
    ['fong', 'Tell Auntie Fong about your worries'], ['home', 'Find the keys, and go to work'], ['lumi', 'Talk to Coco, but keep the secret'], ['office', 'Help Mei with her first test'], ['xmas', 'Buy a gift for each sister'],
    ['barber', "Ask Mr Kwok about Daniel's hair"], ['lau', 'Ask Grandpa Lau about old things'], ['fong', 'Ask Auntie Fong about Uncle Fong'], ['cafe', 'Take Mei to her first shift'], ['tailor', 'Pick Daniel up early, as a surprise'],
    ['home', "Don't ask Daniel the question"], ['fong', 'Tell someone the truth'], ['home', 'Tell Daniel he can keep his secret'], ['bus', 'Meet your family at the bus stop'], ['xmas', 'Give everyone a gift, and say why'],
    ['home', 'Make dumplings, and tell Mum about the ring'], ['office', 'Go to the school party, then find Daniel'], ['hill', "Fly Dad's red kite with Lao Wu"], ['street', 'Write your own wish'], ['cafe', 'Thank everyone, and pick Daniel up at midnight']];
  // Today's mission says why she goes there: the go-m12-d<day>-<shop> rows. Until a day has them, its goal or the place's own line.
  var why = Levels.why;
  Levels.why = function (shop, day) { var r = why(shop, day), g; if (r || !live()) { return r; } g = GOALS[(day | 0) - 1]; return g && g[0] === shop ? g[1] + '.' : (GO[shop] || ''); };
  var GO = { bus: 'Go to the bus stop. Uncle Wong is sweeping the snow.', office: 'Go to the English school. Miss Chen is waiting for you.', cafe: 'Go to the café. Ben has a table for you.', home: 'Go home for a while, and get warm.',
    bakery: 'Go to the bakery. Mrs Lee wants to talk to you.', mart: 'Go to the corner shop. May has what you need.', lau: 'Go and sit with Grandpa Lau in the square.', tailor: 'Go to Mrs Yip, the tailor.', lumi: 'Go to Lumi. Coco wants to see you.',
    noodles: "Go to Uncle Bo's for something hot.", clinic: 'Go and see Amy at the clinic.', barber: 'Go to the barber. Mr Kwok always has news.', fong: 'Go next door. Auntie Fong is on her stool.', street: 'Find Lily outside. She has paper for the wish tree.',
    xmas: 'Go to the Christmas market in Banyan Square.', farmhouse: 'Go up Hill Road to the farm.', hill: 'Go up to the lookout. Lao Wu is waiting with the kite.' };

  /* ---------- the 45 words, by the day and the place that teach them ----------
     Each one is in an intro row of 12-words.csv (<shop>-m12-i<n>), said by that place's own person; never more than four in a visit, the last on day 24. */
  var TEACH = [[1, 'bus', 'snow dream'], [1, 'office', 'office desk computer'], [1, 'cafe', 'talk'], [2, 'office', 'language word'], [2, 'home', 'autumn winter'], [2, 'bakery', 'believe true about'],
    [3, 'office', 'colleague'], [3, 'mart', 'summer'], [3, 'lau', 'agree world'], [4, 'office', 'company'], [5, 'office', 'sentence'], [5, 'clinic', 'finally'], [6, 'office', 'meeting opinion idea'], [6, 'home', 'pocket'],
    [7, 'fong', 'guess'], [7, 'bus', 'laugh'], [8, 'street', 'wish'], [9, 'fong', 'worry'], [10, 'xmas', 'christmas candle'], [10, 'cafe', 'memory'], [11, 'cafe', 'news surprise'], [13, 'bakery', 'life'],
    [15, 'xmas', 'wrap'], [15, 'clinic', 'cry'], [16, 'office', 'congratulations'], [17, 'lau', 'spring'], [18, 'street', 'future'], [22, 'fong', 'trust'], [23, 'office', 'celebrate'], [24, 'bus', 'hug'], [24, 'xmas', 'countdown midnight fireworks']];
  var MW = (D.MONTH_WORDS || {})[M], DAY = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { if (!DAY[w]) { DAY[w] = 1; (ORDER[s] = ORDER[s] || []).push(w); } }); });
    MW.order = ORDER;
    // a word with no picture card yet is taught by its sentence alone (no empty card on screen)
    var N = window.Speaker && Speaker.NOPIC; if (N) { Object.keys(MW.words).forEach(function (w) { if (MW.words[w].pic === false) { N[w] = 1; } }); }
  }
  function newWords(shop, S, day) { return (ORDER[shop] || []).filter(function (w) { return D.WORDS[w] && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 4); }

  /* ---------- the first thing each person says when she comes in (js/alive.js, greet) ----------
     first: her first visit this month; on: the days when the story wants its own line; else one of the usual ones. After day 12 nobody says "ring". */
  function hello(id, first, usual, on) {
    on = Object.assign({}, on); on[FIRST[id]] = first;
    return Object.defineProperty({ first: first }, 'daily', { enumerable: true, get: function () {
      if (!window.ET) { return usual.concat(Object.keys(on).map(function (d) { return on[d]; })); }   // the voice tool wants every line
      var l = on[today()]; return l ? [l] : usual; } });
  }
  var HELLO = {
    bus: hello('bus', "Well, well! Look who's standing in my snow!", ['Mind the ice! I found it first.', 'There she is! Get in before your nose freezes.'],
      { 7: 'Hop on, Chloe! The heater works today. Well, half of it.', 12: "You're running! Nobody runs in this snow.", 19: "Good news, the road is open. Bad news, I'm driving.", 24: 'Chloe! There are six people on my bus, and they all know your name!' }),
    office: hello('office', 'Come in, come in! Hang up your coat. That hook is yours now.', ['Good morning, Chloe. The heater is on, and so is Eric.', 'There you are. I saved you the good chair.', 'Good morning! Tea first, then students.', 'Come in, Chloe. Mei was here before me again.', 'Hello, Chloe. Shake the snow off, please. Not on Eric.'],
      { 2: "Good morning! You came back. That's a good start.", 6: "You're on time. Good! Today everybody has to say something.", 9: 'Come in, and look at our wall. I bought us a picture.', 12: "There you are! That's not like you.", 13: 'Sophie, stop smiling. Good morning, Chloe.',
        14: "Shh, come in. It's test day. Everybody is nervous, and so am I.", 16: "Good morning, Chloe. Don't look at Sophie. She can't stop smiling.", 20: 'Good morning! You look happy today.', 21: 'Good morning, Chloe. The tea is hot.', 22: 'Come in, Chloe. Take your time.', 23: 'Good morning. Sit down for a minute first.',
        27: 'Come in, come in! No work today. Only cake!' }),
    cafe: hello('cafe', "Chloe? Is that really you? Sit down! Your tea is on the house.", ['Hey, you! Shut the door, the snow wants to come in too.', 'The usual? One tea, very hot, too much sugar.'],
      { 10: 'Ah, my film star! The usual table?', 11: "Hey, Chloe! No, I don't know anything. Hi!", 19: 'You brought my new waitress! Come in, both of you.', 25: 'Merry Christmas! Today everything is free. Well, the tea is.', 30: 'Last day of the year! Come in, your ears are red.' }),
    home: hello('home', "You're back! Careful, I'm fighting with the heater.", ["You're back! How's the snow?", 'Hey, you. Come here and get warm.'],
      { 6: "Oh! You're early. I wasn't doing anything. Hello!", 12: 'Mmm. Five more minutes.', 14: 'Hi! I was just hanging up my coat. Very normal.', 21: 'Hello. Did you eat?', 23: "Hi. You're home early.", 24: 'Do we have enough cups? There are eight of us now!',
        25: 'Merry Christmas! Everybody is awake, and nobody has shoes on.', 26: 'Wash your hands! Your mum is the boss of this kitchen.', 28: 'Six hats, one kite, no sandwiches. Are we ready?', 29: "Hello! I'm not cold. I just like this coat." }),
    bakery: hello('bakery', "So. You're alive. Come in, I'm not angry. Much.", ["There's my girl! The bread is still warm.", "Come in, dear. You're thin again."], { 13: "Chloe, dear! Come and smell this. No, don't touch!", 21: 'Come in, dear. Sit by the oven.' }),
    mart: hello('mart', "Look who's back! I kept your basket.", ["Hi, Chloe! It's warmer next to the noodles.", 'Come in! Everything with wool is on the left.'], { 8: 'Hi! Everybody wants paper today. What are you all writing?', 20: "Hi, Chloe! You're in a good mood!", 26: 'Careful, the floor is all flour! We sold out twice today.' }),
    lau: hello('lau', 'Ah, our traveller. Sit down, and start from the beginning.', ['Sit with me. The snow is good company.'], { 17: 'Come and sit, young lady. This bench is old, too.' }),
    tailor: hello('tailor', "Come in, come in! And who's this poor frozen girl?", ['Hello, dear! Turn around. Yes, that coat is fine.'], { 9: 'There you are! I have tea, and I have questions.', 20: 'Hello, dear. What a lovely smile today!' }),
    lumi: hello('lumi', 'Chloe! Eight months! Stand there and let me look at you!', ['Chloe! I was just talking about you. No, I wasn\'t.', 'Hi, hi! Feet on the mat, please.'],
      { 13: 'Chloe! Hi! What a normal day! How are you?', 16: "Oh! It's you! Nothing is happening in here!", 17: "Hi, hi! Don't look at the window. Look at me!", 27: "Come in! I'm in a very good mood, and I can't say why.", 30: "Don't make me cry before midnight! Come in." }),
    noodles: hello('noodles', "Chloe! The table by the stove. It's still yours.", ['Sit down, sit down! Big bowl, or very big bowl?'], { 14: 'Come in, come in! Look up. Look at my wall!', 23: 'Sit, sit. One bowl today? Okay. One bowl.', 26: 'You again! Good. Taste this.' }),
    clinic: hello('clinic', "Chloe! You're back, and you're standing up. I'm happy already.", ["Hi! Let me see that face. Good, it's pink."], { 15: 'Hi! Are you sick, or are you hiding from the shops?', 22: 'Hello, Chloe. Come in. Take your time.' }),
    barber: hello('barber', 'Sit down, sit down! You owe me eight months of news.', ["Come in! Mind the hair. It's all Mr Wu's."], { 16: 'Chloe! I know nothing. Sit down!' }),
    fong: hello('fong', "There she is. Thin as a broom. Sit down.", ['Have you eaten yet? Sit down.'], { 9: "Sit, dear. I've got tea, and I've got eyes.", 11: 'Come here, dear. I know that face.', 18: 'Have you eaten? Good. Sit. I was thinking about my husband.', 22: 'I was waiting for you, dear. Sit down.', 30: "Look at us! You're dressed up, and I washed my good scarf." }),
    street: hello('street', 'Hi, Chloe! I have paper in every colour. The red ones always go first.', ['Hi, neighbour! Nice snow, right?'], { 18: 'Hi! I knew you would come back to the tree.', 27: 'Hi, Chloe! You have cake on your coat.', 29: 'Quick, quick! The tree is nearly full!' }),
    xmas: hello('xmas', 'Hello, hello! The first customer gets the best apple!', ['Hello there! Warm your hands on the potatoes.'], { 15: "Five gifts? Come here. I'm a farmer, but I can count to five.", 24: 'Look at all these people! Are they all yours?', 25: "Merry Christmas! The star fell down twice, but we're open!", 29: 'Everything is half price today! Except me.' }),
    farmhouse: hello('farmhouse', 'You came all the way up in this snow? Come in, the hens want to meet everybody.', ['Hello there! Mind the hens.']),
    hill: hello('hill', 'Hurry up! The wind is perfect, and Daniel is so slow!', ['Up here! Look, you can see our house!'])
  };

  /* ---------- places: three new ones; every other place is January's, with the same people ---------- */
  function task(id, label, ask, hint, re, ok, no) { return { id: id, label: label, pic: '', re: re, ask: ask, ok: ok, hint: hint, no: no }; }
  function end(who) { return [task('thanks', 'Thank ' + who, 'Is there anything else?', 'No, thank you!', /\bthank/i, 'Any time.', ['No, thanks you!', 'No, thank for you!']), task('bye', 'Say goodbye to ' + who, 'Mind the ice on the way out!', 'Bye! See you soon!', /\b(bye|goodbye|see you)\b/i, 'Bye, Chloe!', ['Hello! See you soon!', 'Good morning!'])]; }
  // (the old talk with three answers: only if The Long Talk isn't there)
  var SHOPS = {
    office: { name: 'ENGLISH SCHOOL', title: 'The English school', icon: 'book', npc: 'Miss Chen', voice: 'chen', go: GO.office, goPic: '', goWord: 'desk', words: [], games: ['listen', 'match', 'catch', 'spell'], hello: HELLO.office,
      talk: [task('job', 'Tell Miss Chen about your job', 'So, do you like it here?', 'Yes, I really like my job.', /\blike\b/i, 'Good. Then stay a long time.', ['Yes, I very like my job.', 'Yes, I like very my job.'])].concat(end('Miss Chen')) },
    xmas: { name: 'CHRISTMAS MARKET', title: 'The Christmas market', icon: 'shop', npc: 'Farmer Jo', voice: 'jo', go: GO.xmas, goPic: '', goWord: 'candle', words: [], games: ['listen', 'match', 'catch', 'spell'], hello: HELLO.xmas,
      talk: [task('buy', 'Tell Farmer Jo what you want', 'What can I get you?', "I'm looking for a gift.", /\b(gift|present|looking)\b/i, 'You came to the right table.', ["I looking for a gift.", "I'm look for a gift."])].concat(end('Farmer Jo')) },
    hill: { name: 'THE LOOKOUT', title: 'The lookout', icon: 'house', npc: 'Lao Wu', voice: 'laowu', go: GO.hill, goPic: '', goWord: 'kite', words: [], games: ['listen', 'match', 'catch', 'spell'], hello: HELLO.hill,
      talk: [task('kite', 'Tell Lao Wu about the kite', 'Is it really the same kite?', "Yes, it's Dad's kite.", /\b(yes|same|dad)\b/i, "Then I'll hold it with two hands.", ["Yes, it Dad's kite.", "Yes, it's Dad kite."])].concat(end('Lao Wu')) }
  };
  Object.keys(HELLO).forEach(function (id) {
    var sh = D.SHOPS[id]; if (!sh) { return; }
    if (page) { var was = sh.hello; Object.defineProperty(sh, 'hello', { configurable: true, enumerable: true, get: function () { return live() ? HELLO[id] : was; }, set: function (v) { was = v; } }); }   // January's own words come back in January
    else if (!SHOPS[id]) { SHOPS[id] = Object.assign({}, sh, { hello: HELLO[id] }); }   // for the voice list only: Levels leaves January's place as it is
  });

  /* ---------- people who are new here (build-notes.md, section 2) ----------
     art: the sheet indoors; coat: the one for the street; up: how many rows lower the head starts on a small person's sheet. */
  var PEOPLE = {
    mei:    { name: 'Mei', art: 'mei', role: 'the newcomer, one suitcase; every day she reads one more sign', kokoro: 'af_aoede' },
    eric:   { name: 'Eric', art: 'eric', role: 'a colleague; talks too much in meetings', kokoro: 'am_liam' },
    sophie: { name: 'Sophie', art: 'sophie', role: "the front desk; can't keep a secret", kokoro: 'af_river' },
    mother: { name: 'Mum', art: 'mum', coat: 'mum-winter', up: 5, role: 'comes on day 24 with the red kite', kokoro: 'bf_lily' },
    laoyi:  { name: 'Lao Yi', art: 'lao-yi', coat: 'lao-yi-winter', role: '27; notices everything', kokoro: 'af_alloy' },
    laoer:  { name: 'Lao Er', art: 'lao-er', coat: 'lao-er-winter', role: '22; falls for Old Street', kokoro: 'af_nicole' },
    laosan: { name: 'Lao San', art: 'lao-san', coat: 'lao-san-winter', up: 3, role: '16; films it', kokoro: 'af_sarah' },
    laosi:  { name: 'Lao Si', art: 'lao-si', coat: 'lao-si-winter', up: 5, role: '12; eats', kokoro: 'af_sky' },
    laowu:  { name: 'Lao Wu', art: 'lao-wu', coat: 'lao-wu-winter', up: 9, role: '10; her brother, kept every message', kokoro: 'af_kore' }
  };
  var A = window.Actors, V = window.View;
  function there(id) { return !(V && V.imgBad && V.imgBad('assets/characters/char-' + id + '-walk.png')); }   // (a sheet that isn't made yet: the next best one)
  if (A && A.world) {
    var sheets = ['cx-her', 'him-winter', 'him-winter-buttoned'];
    Object.keys(PEOPLE).forEach(function (id) { var p = PEOPLE[id]; sheets.push(p.art); if (p.coat) { sheets.push(p.coat); } });
    A.world(M, sheets);
    Object.keys(PEOPLE).forEach(function (id) { var p = PEOPLE[id]; [p.art, p.coat].forEach(function (s) { if (s && p.up && A.WHO[s]) { A.WHO[s].up = p.up; } }); });
  }
  // on the talk screen, only while it is December: "mother" is Daniel's mother in February
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) {
    Object.keys(PEOPLE).forEach(function (id) {
      var p = PEOPLE[id], was = CAST[id], me = { name: p.name };
      Object.defineProperty(me, 'art', { enumerable: true, get: function () { return p.coat && there(p.coat) && window.ET && ET.G && ET.G.scene === 'out' ? p.coat : p.art; } });
      Object.defineProperty(CAST, id, { configurable: true, enumerable: true, get: function () { return live() ? me : was; }, set: function (v) { was = v; } });
    });
  }

  /* ---------- what the two of them wear: their winter coats outside, their own clothes at home ----------
     Daniel's coat is the one with the big pocket; from day 29 it is buttoned to the neck and stays on in the house. */
  var costume = {}, heads = {}, painted = {};
  function get(o, k, f) { Object.defineProperty(o, k, { enumerable: true, get: f }); }
  if (page) { ['cx-her', 'cx-him', 'him-winter', 'him-winter-buttoned'].forEach(function (n) { var im = new Image(); im.onload = function () { painted[n] = 1; }; im.src = 'assets/characters/soft-' + n + '.png'; }); }   // a painted face in all its looks, when there is one
  get(costume, 'her', function () { return indoors() ? '' : 'cx-her'; });
  get(costume, 'him', function () { return today() > 28 && there('him-winter-buttoned') ? 'him-winter-buttoned' : indoors() ? '' : 'him-winter'; });
  function herHead() { return !indoors() && painted['cx-her'] ? 'cx-her' : ''; }
  get(heads, 'her', herHead); get(heads, 'nar', herHead);
  get(heads, 'bf', function () { var h = today() > 28 ? 'him-winter-buttoned' : indoors() ? 'cx-him' : 'him-winter'; return painted[h] ? h : painted['cx-him'] ? 'cx-him' : ''; });   // (the coats: tools/draft/dec/people/moods.py)

  /* ---------- the line of the day (english-check.md, section 2: the final wording) ---------- */
  var MISSIONS = [
    "We're home, and it isn't a dream! This year I learned English. Now I have a job in an office, with a desk and a computer.",
    "Mrs Lee thinks we had a secret wedding. I told her about the boats and the king. No one believes me, but it's all true!",
    'Grandpa Lau believes me! He has a book about the king, and he asked me a hundred questions. I agree with him: it was all real.',
    'Mei had no warm coat, so we bought her one today. I like winter here more than summer. What do you think about snow, Lao Wu?',
    'Amy asked me about the scar on my knee. I fell when I was six, and a kind woman carried me. I finally know her name.',
    'Our company is small, but our first meeting was very long. Eric has an opinion about everything! Then I had an idea, and my boss agreed.',
    'I told Uncle Wong about our train, and he laughed. He says he only drives the bus. Well, I guess he has a secret too.',
    "Mei wrote a wish in her new language. Daniel has a wish too, but he won't tell me. What is your wish for next year, Lao Wu?",
    "I'm worried about Daniel. He came home at two last night, and he's always tired. He says it's only work, and I hope that's true.",
    "The Christmas market is open, and it's full of candles. I said one line for Ben, but I still know all ten. My memory is great!",
    'I finally told Auntie Fong about my worries. Daniel is out late every night, and I think he has a secret. What would you do, Lao Wu?',
    "Today I found something, and it was a very big surprise. I can't tell you about it yet. Then I walked to the sea and thought about us.",
    "Well, now I have a secret too, and it's a very good one. I talked to Coco about glasses, snow and cats. I didn't say one word about it!",
    'Mei was really nervous at school today, and she forgot every sentence. So I told her: say it out loud with someone first. It always helps me.',
    "I bought gifts for our sisters, and yours is a surprise. Amy says I'm not sick. Can you be happy and worried at the same time? I am!",
    "Mr Kwok cut Daniel's hair for the big day, and my colleague said congratulations. They mean Christmas, of course! I'm trying not to laugh, but it's really hard.",
    "Grandpa Lau says the best things always arrive late. He's old, so I guess he knows! Do you believe old things can come back to us? I do.",
    "Uncle Fong never asked Auntie Fong a real question. He only asked about Saturday! Well, I'm getting my answer ready now, and it's a very short word.",
    "Good news! Mei had her first shift at Ben's café today, and she was great. Daniel was very tired, so he didn't say anything special. Maybe he will tomorrow.",
    "I wanted to surprise Daniel, so I was early. I saw something in Coco's shop, and I don't understand it. We walked home together, but we didn't talk.",
    "I'm fine, Lao Wu, only a little tired. Daniel made tea for me, and I drank it, and we were very polite. Tell me about your day instead. Good night.",
    "I told Dad's photo everything today, and I said it in English. I'm worried Daniel changed his mind. I hope I'm wrong, because I was so happy last week.",
    "Daniel has a secret, and tonight I told him to keep it. I don't know what happens next, but I know him. I trust him, so I can wait.",
    "You kept every message, Lao Wu! The first ones were so short, and now I talk all day. You're the best brother in the world, so give me a hug.",
    "Merry Christmas, Lao Wu! I chose this ball because you run faster than all of us. Daniel wrapped it, so I'm sorry about the paper! Do you like it?",
    'We made dumplings, and Mum told me a new story about Dad. Life was hard, but one autumn he worked a whole month to buy her a present. I cried a little.',
    "We celebrated at school today, and my boss said she's proud of me. I'm proud of me too! Mum and Daniel say they talked about the weather. I don't believe them.",
    "This year I flew Dad's kite again, and it still flies. You never got tired! I think today was the best part of my year. Let's do it again in the spring.",
    "I wrote my wish today, but I can't tell you about it. That's the rule! Why is Daniel still wearing his coat in the house? Tomorrow we'll watch the fireworks together.",
    "It's almost midnight, and everyone is ready for the countdown. This year I learned English, and I learned to wait. I'm not worried about the future. Next year, I'm going to ..."];

  // His texts are written once, in 12-words.csv (format text); this is only the plain form of them.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === M && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, String(r.answer || '').replace(/\|/g, ' '), '']; });
  if (!TEXTS.length) { TEXTS = PLAN.map(function () { return ['Good morning! It is snowing again.', 'Good morning!', 'goodmorning']; }); }

  /* ---------- his evening (story.md, "His evening"): the spots are the `wait` map of the place file ----------
     levels/12-december-evenings.js has the real table (DATA.DEC_PICKUP); a day it leaves out, or all of them, uses this one. */
  var PICKUP = { place: PLACE,
    1: { at: 'cafe', hold: 'tea' }, 2: { at: 'mailbox', hold: 'letter' }, 3: { at: 'bus-stop' }, 4: { at: 'lumi' }, 5: { at: 'noodles' }, 6: { at: 'sea-view' }, 7: { at: 'barber', hold: 'phone' }, 8: { at: 'wish-tree' }, 9: { at: 'fong', hold: 'rice' }, 10: { at: 'chess', prop: 'chess' },
    11: { at: 'cafe', 'with': 'ben' }, 12: { at: 'pier' }, 13: { at: 'bus-stop', alone: true }, 14: { at: 'home', alone: true }, 15: { at: 'noodles', prop: 'bowls' }, 16: { at: 'lumi', 'with': 'coco' }, 17: { at: 'bakery' }, 18: { at: 'bus-stop' }, 19: { at: 'bench', alone: true, sleep: true }, 20: { at: 'lumi' },
    21: { at: 'mailbox', hold: 'letter' }, 22: { at: 'pier', alone: true, sad: true }, 23: { at: 'home' }, 24: { at: 'bus-stop' }, 25: { at: 'market' }, 26: { at: 'noodles' }, 27: { at: 'sea-bench' }, 28: { at: 'lookout' }, 29: { at: 'home' }, 30: { at: 'wish-tree' } };
  Object.assign(PICKUP, D.DEC_PICKUP || {});

  // Snippets (plans/12-december/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: 1 = its painting is not made yet, so the game skips it.
  var SNIPPETS = [
    { id: 'snip-m12-bus', at: 'bus' },
    { id: 'snip-m12-office', at: 'office', soon: 1 },
    { id: 'snip-m12-cafe', at: 'cafe', soon: 1 },
    { id: 'snip-m12-lau', at: 'lau', soon: 1 },
    { id: 'snip-m12-scroll', at: 'office', from: 9, to: 9, soon: 1 },
    { id: 'snip-m12-xmas', at: 'xmas', soon: 1 },
    { id: 'snip-m12-ring', at: 'home', from: 12, to: 12 },
    { id: 'snip-m12-eve-12', night: 12, soon: 1 },
    { id: 'snip-m12-eve-20', night: 20, soon: 1 },
    { id: 'snip-m12-eve-23', night: 23 },
    { id: 'snip-m12-family', at: 'bus', from: 24, to: 24, soon: 1 },
    { id: 'snip-m12-eve-24', night: 24, soon: 1 },
    { id: 'snip-m12-mum', at: 'home', from: 26, to: 26, soon: 1 },
    { id: 'snip-m12-hill', at: 'hill' }
  ];

  /* ---------- which rows play, only while December is live (formats/lessons.js reads every row through Formats.rows) ----------
     - a visit is its new words, then the day's small practice turn, then the day's own rows (talk, reply), in the order of the files;
     - a practice row with a day gets its word here: the first of its slot is the right one, the second the wrong thing somebody says;
     - a visit with no rows of its own yet falls back to January's drills there, never to another month's keeper of the same place. */
  var F = window.Formats, rowsOf = F && F.rows, DRILL = { line: 1, order: 1, oops: 1, listen: 1 };
  if (rowsOf) {
    F.rows = function (fit) {
      if (!live() || !window.LINES) { return rowsOf(fit); }
      var out = rowsOf(function (r) { return (r.month === M || r.month === 1 || r.format === 'teach' || r.month === 2 || !D.SHOPS[r.shop]) && fit(r); });
      if (!out.some(function (r) { return r.month === M && r.day && DRILL[r.format]; })) { return out; }
      out = out.map(function (r) { return r.month === M && r.day && DRILL[r.format] && r.slot && !r.w ? Object.assign({}, r, { w: r.slot[0], give: r.slot.slice(1).filter(function (x) { return !!D.WORDS[x]; })[0] }) : r; });
      return out.filter(function (r) { return DRILL[r.format]; }).concat(out.filter(function (r) { return !DRILL[r.format]; }));
    };
  }

  /* ---------- a thing she has to look at while she answers: a picture between the goal and the answer strip ---------- */
  var SEE = { 'office-m12-d9-1': 'closeup-dec-scroll', 'office-m12-d9-2': 'closeup-dec-scroll', 'office-m12-d9-3': 'closeup-dec-scroll', 'lumi-m12-d17-1': 'closeup-dec-tray-gap' };   // row: the picture (assets/world)
  if (F) { (F.linePics = F.linePics || {})['office-m12-d2-3'] = 'assets/world/closeup-dec-mei-bread.png'; }   // Mei's drawing, beside the words (formats/reply.js)
  if (F && F.run && page) {
    var run = F.run, early = 0;
    F.run = function (t) {
      if (!early && live()) { early = Object.keys(SEE).map(function (k) { var im = new Image(); im.src = 'assets/world/' + SEE[k] + '.png'; return im; }); }   // loaded before she needs them
      var p = run.apply(this, arguments), pic = live() && t && SEE[t.id], box = document.getElementById('box'); if (!pic || !box) { return p; }
      var im = document.createElement('img'), iv; im.className = 'dec-see'; im.alt = ''; im.src = 'assets/world/' + pic + '.png';
      im.style.cssText = 'position:absolute;width:0;height:0;z-index:1;pointer-events:none;image-rendering:pixelated;border:2px solid #2b161b;border-radius:4px;box-shadow:0 3px 0 rgba(43,22,27,.55);visibility:hidden';
      function sit() {   // as big as the room between the two, whatever the screen
        var g = box.querySelector('.ls-goal'), s = box.querySelector('.ft-strip:not(.up)') || box.querySelector('.ls-talk') || box.querySelector('.ls-panel'), b = box.getBoundingClientRect(), z = (box.offsetWidth && b.width / box.offsetWidth) || 1;
        if (!im.isConnected) { clearInterval(iv); return; } if (!s) { return; }
        var q = s.getBoundingClientRect(), top = g ? g.getBoundingClientRect().bottom : b.top + 40, h = Math.min(300 * z, q.top - top - 14 * z), w = h * 4 / 3; if (h < 60 || !im.naturalWidth) { im.style.visibility = 'hidden'; return; }
        im.style.height = h / z + 'px'; im.style.width = w / z + 'px'; im.style.top = (top - b.top) / z + 6 - box.clientTop + 'px'; im.style.left = (q.left + Math.max(0, (q.width - w) / 2) - b.left) / z - box.clientLeft + 'px'; im.style.visibility = '';
      }
      box.appendChild(im); iv = setInterval(sit, 120); sit();
      var gone = function () { clearInterval(iv); im.remove(); }; Promise.resolve(p).then(gone, gone); return p;
    };
  }

  /* ---------- the month's present: a name plate for her desk, from Miss Chen at the school party (day 27) ---------- */
  var PRIZE = { id: 'nameplate', name: 'Desk name plate', pic: '', icon: 'assets/outfits/icon-nameplate.png', price: 0, prize: 'December', old: true, furniture: 'shelf', gift: "It's for your desk. Look, it has your name on it!" };
  if (page && D.ITEMS && !D.ITEMS.some(function (i) { return i.id === PRIZE.id; })) { D.ITEMS.push(PRIZE); }
  function line(id) { var r = ((window.LINES || {}).lines || []).filter(function (x) { return x.id === id; })[0]; return r ? r.line : ''; }
  async function plate() {
    var S = save(), l1 = line('office-m12-plate1') || 'I have something for you, Chloe.', l2 = line('office-m12-plate2') || PRIZE.gift;
    var go = async function (sc, label) { await sc.cont(label); sc.foot.querySelectorAll('.ls-go').forEach(function (x) { x.remove(); }); };
    try {
      if (window.View && View.img) { View.img(PRIZE.icon); }   // loaded by the time she asks what it is
      var sc = F.screen({ who: 'chen', voice: 'chen', title: 'English School', icon: 'book' });
      await sc.say(l1); await go(sc, "What is it?");
      if (S.owned.indexOf(PRIZE.id) < 0) { S.owned.push(PRIZE.id); } if (ET.save) { ET.save(); }
      if (window.Snd) { Snd.beep('star'); }
      if (window.Belongings && Belongings.drawItem && sc.picbox) {
        var cv = document.createElement('canvas'); cv.width = cv.height = 96; sc.picbox.textContent = ''; sc.picbox.appendChild(cv); sc.picbox.style.display = '';
        var paint = function () { cv.getContext('2d').clearRect(0, 0, 96, 96); Belongings.drawItem(cv.getContext('2d'), PRIZE, 0, 0, 96, true); }; paint(); [120, 400, 1200].forEach(function (t) { setTimeout(paint, t); });
      }
      await sc.say(l2); await go(sc, 'Thank you! I love it.');
    } finally { try { UI.close(); } catch (e) { /* already closed */ } }
    return true;
  }

  // the house at each stop with its snow on (assets/world/dec-look-<place>.png: January's picture and its snow in one)
  var LOOK = {};
  'bus office cafe home bakery mart lau tailor lumi noodles clinic barber fong street xmas farmhouse hill'.split(' ').forEach(function (id) { LOOK[id] = 'assets/world/dec-look-' + id + '.png'; });

  /* ---------- small hooks: where day 1 begins, and Miss Chen's present ---------- */
  function hook() {
    var T = window.Story, P = window.Surprise;
    if (T && T.open && !T.open.december) {   // the train leaves them at the bus stop, not in her room
      var open = T.open; T.open = function () {
        return Promise.resolve(open.apply(T, arguments)).then(function (r) {
          var S = save(), E = window.ET, pl = window.Places && Places.get && Places.get(PLACE);
          if (live() && S && S.day === 1 && S.phase === 'new' && E && E.G.scene === 'home' && pl) { E.G.scene = 'out'; E.P.x = 63 * 16 + 8; E.P.y = 23 * 16 + 12; E.P.dir = 'down'; if (E.hud) { E.hud(); } }
          return r;
        });
      }; T.open.december = true;
    }
    if (P && P.after && !P.after.december) {
      var after = P.after; P.after = function (sh, id) { var S = save(); return live() && id === 'office' && S && S.day >= 27 && S.owned.indexOf(PRIZE.id) < 0 && F && F.screen ? plate() : after.apply(P, arguments); }; P.after.december = true;
    }
  }
  if (page && window.addEventListener) { hook(); document.addEventListener('DOMContentLoaded', hook); window.addEventListener('load', hook); }

  Levels.add(M, {
    name: 'December',
    story: 'One more secret',
    place: PLACE,
    home: PLACE,                   // the old house on Old Street, theirs again
    weekday1: 2,                   // day 1 is a Tuesday: Christmas is a Friday, the school party (27) a Sunday
    shops: SHOPS,
    people: PEOPLE,
    newWords: newWords,
    goals: GOALS,
    plan: PLAN,
    repeats: true, shortDays: true,   // her job: the office almost every day, and first (checks/months.js); every day has its three visits
    gift: { day: 27, shop: 'office', story: true },   // her name plate, after the party's lesson (plate, above)
    level: {
      places: [PLACE],
      noBye: { 12: 'home', 14: 'home' },   // she is alone at home (he's asleep), so nobody says goodbye
      sayTo: { name: 'Lao Wu', face: 'face-lao-wu' },   // the line of the day is for her brother: on the phone, and from day 24 in the house (ui/parts/diary.js)
      freeTalk: true,              // she just talks: no drills, and the day's last visit ends with The Long Talk
      look: LOOK,                  // the snowy houses on Today's mission
      recall: { from: 1 },   // eleven months in, she answers from memory from the first morning
      help: 'off', objectiveLang: '',   // no Chinese help line from May on (plans/subtitle-fade-plan.md); the goals are English
      rent: false,                 // the old house is free
      costume: costume, heads: heads, looks: ['her', 'nar', 'bf'],
      low: function () { var S = save(), d = S ? S.day | 0 : 0; return d === 21 || d === 22 || (d === 23 && S.phase !== 'asleep' && S.pickDone !== 23) || (d === 20 && S.pickDone === 20); },   // the quiet days: they start from a sad face
      aim: function (S) { var g = GOALS[((S && S.day) | 0) - 1]; return g ? g[1] + '.' : ''; }   // the day's own goal, under Today's mission and in her bag
    },
    missions: MISSIONS,
    texts: TEXTS,
    snippets: SNIPPETS,
    pickup: PICKUP,
    ready: false
  });
})();

/* August: "Seven o'clock" (plans/08-august/story.md). Stillwater, the lake town where the tower clock stopped at seven in
   the evening forty years ago. Chloe is here alone; Daniel is out at sea and she calls him every evening. 30 days: one
   of her days is one week for him. Who is who, the place ids and the sprites: the same as in game/places/stillwater.js.
   Closed (ready: false) until its month is built; open it for building with ?month=8.
   It only registers the month (Levels.add): nothing here changes DATA until August is the live month.
   The words each place teaches come only from curriculum/words.csv (game/levels/words-08.js); why she goes there each
   day, the morning notes and the two story screens are curriculum/lines/08-story.csv. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // The new words, by the day and the place that teach them (as June does): all 68, each in an intro line of
  // curriculum/lines/08-lessons.csv, and never asked before that visit. The six months of Miss Ho's half calendar come on
  // day 5, the other six on day 9; the clock words before Mr Song's clocks (day 7) and Mr Tan's board (day 13).
  var TEACH = [[1, 'dock', 'evening lake wedding'], [1, 'teahouse', 'tonight always'], [1, 'phone', 'alone will'],
    [2, 'home', 'wakeup getup'], [2, 'clocks', 'morning afternoon day'], [2, 'station', 'timetable until'],
    [3, 'teahouse', 'every never'], [3, 'classroom', 'calendar date month year'],
    [4, 'station', 'before after'], [4, 'home', 'shower brush'], [4, 'phone', 'start finish plan goingto'],
    [5, 'classroom', 'january february march april may june'], [5, 'clocks', 'half past'], [5, 'tower', 'tower bell'],
    [6, 'dock', 'leave arrive'], [6, 'phone', 'pickup once twice'], [7, 'home', 'gotobed'], [7, 'clocks', 'quarter night'],
    [8, 'tower', 'end dark'], [8, 'phone', 'learn study'], [8, 'teahouse', 'usually sometimes'],
    [9, 'station', 'first last'], [9, 'classroom', 'july august september october november december'],
    [10, 'teahouse', 'each'], [10, 'phone', 'lets travel maybe'], [11, 'station', 'thousand'], [12, 'tower', 'second third'], [13, 'home', 'lamp']];
  var MW = (D.MONTH_WORDS || {})[8], DAY = {}, AT = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; AT[w] = t[1]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { if (!DAY[w]) { DAY[w] = 1; AT[w] = s; (ORDER[s] = ORDER[s] || []).push(w); } }); });
    MW.order = ORDER;
  }
  // what a visit teaches: the place's words due by today that she doesn't know yet (a word with no card waits). Six at most,
  // because the months come six at a time, three to a line.
  function newWords(shop, S, day) {
    return (ORDER[shop] || []).filter(function (w) { var W = D.WORDS[w]; return W && W.pic !== false && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 6);
  }
  // kokoro: the proposed Kokoro voice (game/tools/make_voices.py); art: the person's sprite (char-sw-<id>-walk.png)
  // own: each place has its own keeper here, so only August's lines play in it (formats/lessons.js, ownKeeper)
  function place(o) { return Object.assign({ own: true, icon: 'shop', words: [], games: G.slice(), talk: [], goPic: '' }, o); }
  var SHOPS = {
    dock:      place({ name: 'THE DOCK', title: 'The dock', icon: 'house', npc: 'Iris', voice: 'iris', kokoro: 'af_bella', art: 'sw-iris',
                       go: 'Go to the dock. Iris is on her bench.', goWord: 'lake' }),
    station:   place({ name: 'STILLWATER STATION', title: 'Stillwater Station', npc: 'Mr Tan', voice: 'tan', kokoro: 'bm_lewis', art: 'sw-tan',
                       go: 'Go to Stillwater Station. Mr Tan is at the board.', goWord: 'timetable' }),
    clocks:    place({ name: 'CLOCK SHOP', title: "Mr Song's clock shop", npc: 'Mr Song', voice: 'song', kokoro: 'bm_george', art: 'sw-song',
                       go: "Go to Mr Song's clock shop on Clock Square.", goWord: 'clock' }),
    tower:     place({ name: 'THE CLOCK TOWER', title: 'The clock tower', icon: 'house', npc: 'Mr Song', voice: 'song', kokoro: 'bm_george', art: 'sw-song',
                       go: 'Go up the clock tower. Mr Song is there.', goWord: 'tower' }),
    classroom: place({ name: 'THE CLASSROOM', title: 'The classroom', icon: 'house', npc: 'Miss Ho', voice: 'missho', kokoro: 'af_sarah', art: 'sw-ho',
                       go: 'Go to the school on Clock Square.', goWord: 'calendar' }),
    phone:     place({ name: 'TELEPHONE EXCHANGE', title: 'The telephone exchange', npc: 'Dot', voice: 'dot', kokoro: 'bf_alice', art: 'sw-dot',
                       go: 'Go to the telephone exchange in the post office.', goWord: 'phone' }),
    teahouse:  place({ name: 'EVENING TEA HOUSE', title: 'The Evening Tea House', npc: 'Master Lin', voice: 'lin', kokoro: 'bm_fable', art: 'sw-lin',
                       go: 'Go to the Evening Tea House. Master Lin needs you.', goWord: 'tea' }),
    // her room over the tea house: this month nobody is there, so it takes the place of January's home (Levels.apply, own)
    home:      place({ name: 'YOUR ROOM', title: 'Your room', icon: 'house', npc: 'Your room', voice: 'nar', art: '',
                       go: 'Go up to your room over the tea house.', goWord: 'bed',
                       stand: { x: 206, y: 86, who: 'sw-nobody' } })   // nobody stands there: the arrow is over her desk (js/main.js, keeperHome)
  };

  // The first thing each person says when she comes in (js/alive.js, greet): `first` on her first visit, then the usual ones in
  // turn, and on the days in `on` the line that fits that day. A place's own row of the day comes last in the visit.
  function today() { var S = window.ET && ET.S && ET.S(); return (S && S.day | 0) || 1; }
  function hello(first, usual, on) { return Object.defineProperty({ first: first }, 'daily', { enumerable: true, get: function () {
    if (!window.ET) { return usual.concat(Object.keys(on || {}).map(function (d) { return on[d]; })); }   // the voice tool wants every line
    var l = (on || {})[today()]; return l ? [l] : usual;
  } }); }
  var HELLO = {
    dock: hello('Oh! Hello! A new face! Come and sit with me.', ['There you are! Shoes off, please.', 'Hi, Chloe! Sit with me.', "You're back! Look, the lake is still here."],
      { 16: 'Chloe? Come here. Sit down.', 22: 'Chloe! Why are you running?', 26: 'Chloe! Chloe! Come and look at this!', 28: 'Hi, Chloe! Only two more sleeps!', 30: 'Good morning! Good MORNING, Chloe!' }),
    station: hello('A passenger! A real passenger! Come in, miss!', ['Good evening, miss! No trains yet.', "Ah, miss! Come in. I'm not busy.", 'Good evening, miss! The platform is very clean today.'],
      { 17: 'Good evening, miss. Sit here, next to me.', 30: 'Good morning, miss! Listen! Do you hear that?' }),
    clocks: hello('Good evening, my dear. Come in. Every clock says hello.', ['Good evening, my dear. Come in.', "Ah, it's you. My clocks like you.", 'Come in, my dear. Mind the small ones.'],
      { 16: "Come in, my dear. It's very quiet today.", 30: 'Good afternoon, my dear! Listen to that word. Afternoon!' }),
    tower: hello('Oh! A visitor! Nobody comes up all these stairs.', ['Good evening, my dear. All those stairs again!', "Ah, it's you. Come and look at the lake.", "Slowly, my dear. The clock isn't going anywhere."],
      { 16: 'Come in, my dear. You can see very far from here.', 29: 'Here you are, my dear. And the whole town, too!' }),
    classroom: hello('Shh, children! We have a guest. Come in, dear!', ["Children, look who's here!", "Come in, dear. They're very loud today.", 'Hello, dear! Ming, sit down!'],
      { 24: "Come in, dear. They're very quiet today." }),
    phone: hello('Come in, love, come in! Mind the wires.', ['Hello, love! Sit, sit.', 'There you are, love!', 'Shh! Somebody is on the line. ...Okay. Hello, love!'],
      { 17: 'Oh, love. Come in. Sit with me.', 19: "There she is! Look at that smile!", 28: "What's in that jar, love? It looks heavy." }),
    teahouse: hello('Come in, come in. You look tired. Sit down.', ['Ah, Chloe. The tea is hot.', 'There you are. Table four is waiting.', 'Come in, come in. No hurry.'],
      { 15: 'Come in, Chloe. Sit down. The tea is hot.', 18: 'Sit down, Chloe. Eat something first.', 29: 'Look at them, Chloe! Nobody is sitting down!' }),
    home: hello("This is your room now. You have a bed, a desk, a window, and Dad's photo.", ["It's quiet here. You can hear the lake.", 'The window is open, and the light is gold.', 'Your room smells like tea today.'],
      { 17: 'Your room is very quiet tonight.', 29: 'Everybody is outside today. You can hear them.' })
  };
  Object.keys(HELLO).forEach(function (id) { SHOPS[id].hello = HELLO[id]; });

  // How a day opens here. "Good morning!" is kept for the one real morning, day 30: until then the bell rings and it is still
  // seven in the evening (rows go-m8-wake1 to 7, curriculum/lines/08-story.csv). On day 1 she isn't in her room yet: after the
  // story screen she stands on the dock, where the ferry has left her. And nobody hands her a present in her empty room, or a
  // clock or a vase for January's shelf. (These parts load after this file, so they are looked for again when the page is ready.)
  // Day 23: she puts her red scarf on again in her room, and it stays on until she has called him (places/stillwater-cast.js has it on days 1 and 30)
  function scarf(from) {
    var o = {}; [].slice.call(arguments, 1).forEach(function (k) {
      Object.defineProperty(o, k, { enumerable: true, get: function () {
        var S = window.ET && ET.S && ET.S(), v = from[k]; if (k !== 'her' || v !== 'sw-her' || !S || S.day !== 23 || S.phase === 'asleep' || S.pickDone === 23) { return v; }
        return S.phase !== 'tasks' || S.visit > PLAN[22].indexOf('home') ? 'sw-her-scarf' : v;
      } });
    }); return o;
  }
  function wake(d) { var id = 'go-m8-wake' + (d === 1 ? 1 : d === 30 ? 7 : d === 17 || d === 18 ? 6 : 2 + d % 4), r = ((window.LINES || {}).lines || []).filter(function (x) { return x.id === id; })[0]; return r ? r.line : ''; }
  function hook() {
    var U = window.UI, T = window.Story, P = window.Surprise, on = function () { return Levels.live() === 8; };
    if (U && U.say && !U.say.august) {
      var say = U.say; U.say = function (name, text, voice, pic) {
        var l = on() && /^Day \d+$/.test(name) && /^Good morning/.test(text) ? wake(today()) : ''; return l ? say.call(U, name, l, voice, today() === 30 ? pic : '') : say.apply(U, arguments);
      }; U.say.august = true;
    }
    if (T && T.open && !T.open.august) {
      var open = T.open; T.open = function () {
        return Promise.resolve(open.apply(T, arguments)).then(function (r) {
          var S = window.ET && ET.S && ET.S(), pl = Places.get && Places.get('stillwater');
          if (on() && S && S.day === 1 && S.phase === 'new' && ET.G.scene === 'home' && pl) { ET.G.scene = 'out'; ET.P.x = pl.start.tx * 16 + 8; ET.P.y = pl.start.ty * 16 + 8; ET.P.dir = 'up'; if (ET.hud) { ET.hud(); } }
          return r;
        });
      }; T.open.august = true;
    }
    if (P && P.after && !P.after.august) {
      var after = P.after, give = P.give;
      P.after = function (sh, id) { return on() && id === 'home' ? Promise.resolve(false) : after.apply(P, arguments); }; P.after.august = true;
      P.give = function (o) { return give.call(P, on() && !(o && o.kinds) ? Object.assign({}, o, { kinds: ['toy', 'snack', 'coins'] }) : o); };
    }
  }
  if (window.document) {   // the voice list reads this file without a page (tools/month-lines.js)
    hook(); document.addEventListener('DOMContentLoaded', hook); window.addEventListener('load', hook);
    window.addEventListener('load', function () { if (window.View && View.img) { View.img('assets/outfits/icon-cog.png'); } });   // the year page draws the prize once: its picture is ready before that
  }

  // ---------- the evening talk at each place ----------
  // A right answer is the hint itself, however she writes the short forms (I'm / I am). `no`: near misses, the month's own
  // slips (at, on and in for time; "I going to"; "seven past half"), never a sentence that could also be right.
  // `day`: asked only that day, when the story needs it (js/main.js talkTasks); that day the place is the last stop.
  var SHORT = { "i'm": "i(?:'?m| am)", "it's": "it(?:'?s| is)", "he's": "he(?:'?s| is)", "she's": "she(?:'?s| is)", "we're": "we(?:'?re| are)", "i'll": "i(?:'?ll| will)", "let's": "let(?:'?s| us)" };
  function said(t) {
    return new RegExp('^\\W*' + t.toLowerCase().replace(/[^a-z' ]+/g, ' ').trim().split(/\s+/).map(function (w) { return SHORT[w] || w; }).join('\\W+') + '\\W*$', 'i');
  }
  function task(id, label, ask, hint, ok, no, o) { return Object.assign({ id: id, label: label, pic: '', re: said(hint), ask: ask, ok: ok, hint: hint, no: no }, o); }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '', re: /\b(bye|goodbye|good\s+evening|good\s*night)\b/i, ask: ask, ok: ok, hint: 'Bye, ' + who + '!', no: ['Hello, ' + who + '!', 'Good morning, ' + who + '!'] }; }

  var TALK = {
    dock: [
      task('do', "Tell Iris what you're going to do", "I'm getting married tomorrow! And you? What are you going to do?", "I'm going to work at the tea house.", 'On my wedding day? Come after work, then!',
        ['I going to work at the tea house.', "I'm going work at the tea house.", "I'm going to working at the tea house."], { needs: 'goingto' }),
      task('call', 'Tell Iris when you call Daniel', 'When do you talk to your Daniel?', 'I call him every evening at seven.', "Every evening? Oh, he's lucky.",
        ['I call him every evening in seven.', 'I call him every evening on seven.', 'I every evening call him at seven.'], { needs: 'every' }),
      task('lake', 'Say what you think of the lake', "I look at this lake all day. Isn't it pretty?", "Yes, it's beautiful in the evening.", "Then you're lucky. It's always evening here!",
        ["Yes, it's beautiful at the evening.", "Yes, it's beautiful on the evening.", 'Yes, it beautiful in the evening.'], { needs: 'lake' }),
      task('saturday', 'Pick a day for the wedding', 'Tomorrow never works for me. Which day is good for a wedding?', "Let's say Saturday.", 'Saturday! A real day, with a name. I love it!',
        ["Let's to say Saturday.", 'Let say Saturday.', "Let's saying Saturday."], { day: 11 }),
      task('later', 'Answer Iris about Daniel', "There's a big storm out there. Is he going to call tonight?", "Maybe he's going to call later.", 'Of course he is. Come and sit with me.',
        ['Maybe he going to call later.', "Maybe he's going call later.", "Maybe he's going to calls later."], { day: 16 }),
      task('arrive', 'Tell Iris the big news', "You're smiling! What is it? Tell me!", "He's going to arrive tomorrow!", "Tomorrow? Hey, that's my word!",
        ['He going to arrive tomorrow!', "He's going arrive tomorrow!", "He's going to arrives tomorrow!"], { day: 22 }),
      task('date', "Say the full date of Iris's wedding", 'Now say it all, please. Which day, which month, what time?', 'Saturday the thirtieth of August, at ten in the morning.', "That's my wedding day. It has a number!",
        ['Saturday the thirty of August, at ten in the morning.', 'Saturday the thirtieth of August, in ten at the morning.', 'Saturday the thirteenth of August, at ten in the morning.'], { day: 26 }),
      bye('Iris', 'My feet are cold, but I like it here.', 'Bye, Chloe! See you at the wedding!')],
    station: [
      task('tea', 'Tell Mr Tan when you have tea', 'I have my tea after work. And you?', 'I always have tea before work.', 'Very wise. Tea first, trains later.',
        ['I always have tea before to work.', 'I always having tea before work.', 'I always has tea before work.'], { needs: 'before' }),
      task('first', 'Say who gets on the train first', 'One day a train is going to stop here. Who gets on first?', "Me! I'm going to be first.", "Ha! Then I'm going to be second.",
        ['Me! I going to be first.', "Me! I'm going be first.", "Me! I'm going to first."], { needs: 'first' }),
      task('every', 'Tell Mr Tan what you do every day', 'I clean this platform every day. What do you do every day?', 'I work at the tea house every day.', 'Every day! Good. A station likes that.',
        ['I works at the tea house every day.', "I'm work at the tea house every day.", 'I work at the tea house every days.'], { needs: 'every' }),
      task('next', 'Ask Mr Tan about the next train', 'Good evening, miss! How can I help you?', 'When is the next train?', "That's a very good question. Nobody asks me that.",
        ['When the next train is?', 'When is next train?', 'When does the next train?'], { day: 2 }),
      task('monday', 'Tell Mr Tan what day it is', 'So, teacher. What day is it today?', 'Today is Monday. I say so.', "Monday! I'm going to write that on the board.",
        ['Today is on Monday. I say so.', 'Today Monday. I say so.', 'Today is the Monday. I say so.'], { day: 7 }),
      task('train', 'Say when the first train leaves', 'The first line! When does the first train leave?', 'The first train leaves at half past six in the morning.', 'Half past six in the morning. What a beautiful time!',
        ['The first train leaves in half past six at the morning.', 'The first train leave at half past six in the morning.', 'The first train leaves at six past half in the morning.'], { day: 13 }),
      task('boat', 'Say when the last boat leaves', 'Now the dock. When does the last boat leave?', 'The last boat leaves at seven in the evening.', "At seven. And I'm going to blow my whistle!",
        ['The last boat leaves on seven in the evening.', 'The last boat leave at seven in the evening.', 'The boat last leaves at seven in the evening.'], { day: 21 }),
      thanks('Mr Tan', "Please come back soon. I'm always here.", 'Any time, miss. Any time at all.')],
    clocks: [
      task('tea', 'Tell Mr Song when you drink tea', 'I have a cup of tea at quarter past four. When do you drink tea?', 'I drink tea in the afternoon.', 'In the afternoon. Very sensible, my dear.',
        ['I drink tea at the afternoon.', 'I drink tea on the afternoon.', "I'm drink tea in the afternoon."], { needs: 'afternoon' }),
      task('quarter', 'Say the time back to Mr Song', 'This little clock says quarter past six. Say it back to me, please.', "It's quarter past six.", 'Good. A clock likes a clear voice.',
        ["It's six past quarter.", "It's quarter six past.", "It's past quarter six."], { needs: 'quarter' }),
      task('night', 'Tell Mr Song how you sleep', 'Do you sleep well over the tea house?', 'Yes, I sleep well at night.', "At night! That's an old word here.",
        ['Yes, I sleep well in night.', 'Yes, I sleep well on night.', "Yes, I'm sleep well at night."], { needs: 'night' }),
      task('half', 'Read the clock for Mr Song', 'And this one with the bird? What time is it on this one?', "It's half past seven on this one.", 'Half past seven. Exactly right, my dear.',
        ["It's seven past half on this one.", "It's half seven past on this one.", "It's half past seven of this one."], { day: 14 }),
      task('far', "Tell Mr Song about Daniel's boat", 'You look sad today, my dear. Where is his boat now?', 'He rows every day, but the tower is always far.', 'Always far. Yes. I know that feeling.',
        ['He row every day, but the tower is always far.', 'He rows every days, but the tower is always far.', 'He rows every day, but the tower always far.'], { day: 23 }),
      task('three', 'Tell Mr Song the time', 'My wife is home, and the clock is right. What time is it, my dear?', "It's three o'clock in the afternoon.", "Three o'clock. And soon it's going to be four! I have something for you.",
        ["It's three o'clock at the afternoon.", "It's three o'clock on the afternoon.", "It's o'clock three in the afternoon."], { day: 30 }),
      thanks('Mr Song', 'The door is heavy. Let me help you.', "You're welcome, my dear.")],
    tower: [
      task('bell', 'Tell Mr Song when the children wake up', 'My big clock is resting. So when do the children wake up?', 'They wake up when the bell rings.', 'Ah, yes. The bell. A clock is better.',
        ['They wake up when the bell ring.', 'They waking up when the bell rings.', 'They wakes up when the bell rings.'], { needs: 'bell' }),
      task('start', 'Ask Mr Song to start the big clock', 'You climbed all those stairs! What can I do for you?', 'Can you start the big clock, please?', "It isn't broken. I stopped it. Good evening, my dear.",
        ['Can you to start the big clock, please?', 'Can you starting the big clock, please?', 'Can you starts the big clock, please?'], { day: 5 }),
      task('months', 'Tell Mr Song the first and the last month', 'So many small voices! Which month is first, and which is last?', 'January is first, and December is last.', 'Very good. And which one is she coming back in?',
        ['January is one, and December is last.', 'January first, and December last is.', 'January is the first month, and December is the late month.'], { day: 12 }),
      task('father', 'Tell Mr Song about your father', "It's always evening here. Isn't that enough?", 'My father is gone, but the morning always comes.', 'Good evening, my dear. Please close the door.',
        ['My father is gone, but the morning always come.', 'My father gone, but the morning always comes.', 'My father is gone, but the morning is always comes.'], { day: 19 }),
      task('window', 'Show Mr Song your window', "There's a new light down there. Is that your window?", "Yes, it's the third window above the tea house.", 'I see it. A small light goes a long way.',
        ["Yes, it's the three window above the tea house.", "Yes, it's the window third above the tea house.", "Yes, it's third window above the tea house."], { day: 25 }),
      task('wife', "Tell Mr Song who is on Daniel's boat", 'An old woman, with a suitcase? What are you telling me?', "It's your wife. She's going to come home.", "Maybe tomorrow comes, and she isn't on the boat. Tonight, she's only late.",
        ["It's your wife. She going to come home.", "It's your wife. She's going come home.", "It's your wife. She's going to comes home."], { day: 27 }),
      task('eight', 'Set the hands of the big clock', 'The key is turning! You set the hands. What time is it going to be?', "It's going to be eight o'clock.", "Eight o'clock. After forty years. Go and call him, my dear!",
        ["It going to be eight o'clock.", "It's going be eight o'clock.", "It's going to eight o'clock."], { day: 29 }),
      bye('Mr Song', 'The stairs are old. Go down slowly.', 'Good evening, my dear.')],
    classroom: [
      task('year', "Answer the children's question", 'The children want to know. How many months are there in a year?', 'There are twelve months in a year.', 'Twelve! And we only have one long evening.',
        ['There is twelve months in a year.', 'There are twelve month in a year.', 'There are twelve months on a year.'], { needs: 'year' }),
      task('newyear', 'Tell the class about Chinese New Year', 'When is Chinese New Year? They want to hear about the lanterns.', "It's in January or February.", 'Two months for one party? How nice!',
        ["It's on January or February.", "It's at January or February.", "It's in the January or February."], { needs: 'february' }),
      task('holiday', 'Tell Miss Ho about school holidays', 'When do children have a holiday where you come from?', 'They have a holiday in July and August.', "Two months? Shh! Don't tell them that.",
        ['They have a holiday on July and August.', 'They has a holiday in July and August.', 'They have a holiday at July and August.'], { needs: 'august' }),
      task('whatday', 'Ask Miss Ho what day it is', 'Children, this is Chloe. She has a question for us.', 'What day is it today?', "Day? It's evening, dear. It's always evening.",
        ['What day it is today?', 'What is day today?', 'What day is today it?'], { day: 3 }),
      task('august', 'Tell the class which month it is', 'All right, teacher. Which month is it now?', "It's August. I'm sure it's August.", 'August! Children, write it on the board.',
        ["It's on August. I'm sure it's August.", "It's August. I sure it's August.", "It August. I'm sure it August."], { day: 9 }),
      thanks('Miss Ho', "You're a good teacher, Chloe. They listen to you.", 'Any time, dear. We never go home!')],
    phone: [
      task('once', 'Tell Dot how often you call', 'You call him all the time, love. How often is it?', 'I call him once a day.', 'Only once? He wants twice, I can tell.',
        ['I call him one time day.', 'I call him once day.', 'I call him once in day.'], { needs: 'once' }),
      task('finish', 'Tell Dot when you finish work', 'When do you finish work, love?', 'I finish at half past six.', "Half past six? It's always seven here, love!",
        ['I finish in half past six.', 'I finish at six past half.', 'I finish on half past six.'], { needs: 'finish' }),
      task('plan', 'Tell Dot your plan with Daniel', "And when he gets here? What's the plan?", "We're going to have dinner together.", 'Lovely. Two bowls, love, not one.',
        ['We going to have dinner together.', "We're going have dinner together.", "We're going to having dinner together."], { needs: 'plan' }),
      task('want', 'Tell Dot who you want to call', 'Telephone exchange! Who do you want to call, love?', 'I want to call Daniel, please.', "Booth two, love. And when you sleep, I'll write down what he says.",
        ['I want call Daniel, please.', 'I want to calling Daniel, please.', 'I want to call to Daniel, please.'], { day: 1 }),
      task('weeks', 'Do the sum with Dot', 'One day here is one week for him. So how long is thirty days?', 'Thirty days is thirty weeks.', "Oh, love. That's more than half a year.",
        ['Thirty days is thirteen weeks.', 'Thirty day is thirty week.', 'Thirty days is thirty week.'], { day: 4 }),
      task('usually', 'Tell Dot about your morning', "He's going to ask about your day. When do you get up, love?", 'I usually get up when the bell rings.', "Tell him that. He's going to love it.",
        ['I usually gets up when the bell rings.', "I'm usually get up when the bell rings.", 'I usually get up when the bell ring.'], { day: 10 }),
      task('wait', "Tell Dot what you're going to do", 'He sounds so tired, love. What are you going to do?', "I'm going to wait for him.", 'Good. Now go and tell him, not me.',
        ['I going to wait for him.', "I'm going to wait him.", "I'm going wait for him."], { day: 15 }),
      task('again', 'Ask Dot to try the line again', "The line's open, love, but nobody's picking up. Do we try again?", 'Yes, please. I always call at seven.', "Then we're going to call at seven. I'm not going home.",
        ['Yes, please. I always call in seven.', 'Yes, please. I always calls at seven.', 'Yes, please. I always call on seven.'], { day: 17 }),
      task('tower', 'Tell Dot where the phone is going', "That's a very long wire, love! Where are you going to take my phone?", "I'm going to take it up the tower.", "Up the tower? Then I'm coming too. Mind the wire!",
        ['I going to take it up the tower.', "I'm going take it up the tower.", "I'm going to takes it up the tower."], { day: 28 }),
      thanks('Dot', "Booth two is free, love. It's always free.", 'Any time, love.')],
    teahouse: [
      task('usually', 'Tell Master Lin what you drink', 'What do you usually drink in the evening?', 'I usually drink green tea in the evening.', "Good. It's always evening, so it's always tea.",
        ['I usually drink green tea at the evening.', 'I usually drinks green tea in the evening.', "I'm usually drink green tea in the evening."], { needs: 'usually' }),
      task('never', 'Tell Master Lin about coffee', 'Do you ever drink coffee?', 'Sometimes, but never at night.', "Coffee! Please, don't say that word in here.",
        ['Sometimes, but never in night.', 'Sometimes, but never on night.', 'Sometime, but never at the night.'], { needs: 'never' }),
      task('tray', 'Help Master Lin with the tray', 'Can you take this tray to table five?', "Of course. I'll take it now.", "Thank you. Slowly! Nobody's in a hurry here.",
        ['Of course. I will to take it now.', "Of course. I'll taking it now.", "Of course. I'll takes it now."], { needs: 'will' }),
      task('boat', "Say when Mrs Song's boat leaves", 'So now you know the old story. When does her boat leave?', 'It leaves in the evening, at seven.', "The seven o'clock boat. Yes. More tea?",
        ['It leaves at the evening, in seven.', 'It leaves in the evening, on seven.', 'It leave in the evening, at seven.'], { day: 6 }),
      task('days', "Say what you're teaching the children", 'The children are so loud today! What are you teaching them?', "I'm teaching them the days, from Monday to Sunday.", 'Monday? What a nice word. Is it a kind of tea?',
        ['I teaching them the days, from Monday to Sunday.', "I'm teach them the days, from Monday to Sunday.", "I'm teaching they the days, from Monday to Sunday."], { day: 8 }),
      task('eat', "Tell Master Lin what you're going to do", "You don't eat. You don't sleep. What are you going to do tonight?", "I'm going to call him again tonight.", 'Good. But first, noodles. You can pay me never.',
        ['I going to call him again tonight.', "I'm going call him again tonight.", "I'm going to calling him again tonight."], { day: 18 }),
      task('ask', 'Ask Master Lin about tomorrow', "Everybody is talking about tomorrow. Go on, then. Ask me too!", 'What are you going to do tomorrow?', "Me? I'm going to drink tea. The same tea... Oh.",
        ['What you are going to do tomorrow?', 'What are you going do tomorrow?', 'What do you going to do tomorrow?'], { day: 20 }),
      task('arrive', 'Tell the tea house about the boats', 'Forty years, and not one boat? Why?', 'No boat can arrive before tomorrow.', "Then this tea is forty years old! I'm going to make a new pot.",
        ['No boat can arrives before tomorrow.', 'No boat can to arrive before tomorrow.', 'No boat can arrive before the tomorrow.'], { day: 24 }),
      thanks('Master Lin', "Here's your pay. You work hard.", 'Thank you, Chloe. Now sit down and rest.')],
    // never the last stop of a day (nobody is there to talk to); she talks to herself if the talk is ever opened
    home: [
      task('up', 'Say what you do first', 'The bell is ringing. What do you do first?', 'First I get up, and then I open the window.', 'The light is gold again.',
        ['First I get up, and then I opens the window.', 'First I getting up, and then I open the window.', 'First I up get, and then I open the window.'], { needs: 'getup' }),
      task('marks', 'Say what the marks on the wall are', 'There are chalk marks on your wall. What are they?', 'One mark for every day.', 'You count them again, twice.',
        ['One mark for every days.', 'One marks for every day.', 'One mark for all day.'], { needs: 'every' }),
      task('sleep', "Say what you're going to do now", "You're tired. What are you going to do now?", "I'm going to go to bed.", 'Good night, Chloe.',
        ['I going to go to bed.', "I'm going to go to the bed.", "I'm going go to bed."], { needs: 'gotobed' })]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // People in the story who teach no lesson (plans/08-august/story.md, section 4).
  var PEOPLE = {
    paul:      { name: 'Paul', voice: 'paul', role: 'the groom; his boat always comes back to the dock it left', art: 'sw-paul', kokoro: 'am_liam' },
    fan:       { name: 'Auntie Fan', voice: 'fan', role: "sits in the tea house and knows everything; tells the story of the seven o'clock boat (day 6)", art: 'sw-fan', kokoro: 'bf_isabella' },
    ling:      { name: 'Mrs Song', voice: 'ling', role: "Mr Song's wife; on Daniel's boat from day 19, on the telephone on day 28, home on day 30", art: 'sw-ling', kokoro: 'bf_emma' },
    kidboy:    { name: 'Ming', voice: 'kidboy', role: "in Miss Ho's class; rings the bell at the end of each day", art: 'sw-boy', kokoro: 'af_kore' },
    kidgirl:   { name: 'Mei', voice: 'kidgirl', role: "in Miss Ho's class; asks what comes after days (day 9)", art: 'sw-girl', kokoro: 'af_sky' },
    conductor: { name: 'The Conductor', voice: 'conductor', role: 'steps off the first train on day 30: "Luggage travels free." With them until November', art: 'sw-conductor', kokoro: 'am_eric' }
  };

  // The 30 days (story.md, section 6). Three visits a day; the third ends with the talk. Rules (checks/months.js): three
  // different places a day, none two days running, no same first place two days running, every place that has words visited.
  // The story's key place keeps its day; the telephone is hers every evening anyway (Call Daniel), so it needn't be a
  // visit each day. Her room is never last: nobody is there to talk to.
  var PLAN = [
    ['dock', 'teahouse', 'phone'], ['home', 'clocks', 'station'], ['teahouse', 'dock', 'classroom'], ['station', 'home', 'phone'], ['classroom', 'clocks', 'tower'],
    ['dock', 'phone', 'teahouse'], ['home', 'clocks', 'station'], ['tower', 'phone', 'teahouse'], ['dock', 'station', 'classroom'], ['home', 'teahouse', 'phone'],
    ['station', 'clocks', 'dock'], ['classroom', 'phone', 'tower'], ['home', 'teahouse', 'station'], ['dock', 'classroom', 'clocks'], ['teahouse', 'home', 'phone'],
    ['clocks', 'tower', 'dock'], ['station', 'home', 'phone'], ['classroom', 'clocks', 'teahouse'], ['home', 'phone', 'tower'], ['dock', 'classroom', 'teahouse'],
    ['clocks', 'phone', 'station'], ['teahouse', 'tower', 'dock'], ['phone', 'home', 'clocks'], ['station', 'classroom', 'teahouse'], ['home', 'phone', 'tower'],
    ['classroom', 'clocks', 'dock'], ['station', 'teahouse', 'tower'], ['classroom', 'dock', 'phone'], ['teahouse', 'home', 'tower'], ['dock', 'station', 'clocks']];

  // The line of the day (english-check.md, section 2: the final wording).
  var MISSIONS = [
    "It's seven o'clock in the evening here. I'm alone, but I'll call you tomorrow.",
    "When is the next train? Is there a boat? I'll wait here until morning.",
    "What day is it today? It's always evening here, and nobody has a calendar.",
    "One day here is one week for you. Thirty days is thirty weeks, Daniel!",
    "The big clock is going to start soon. I have a plan for tonight.",
    "The clock always says seven. Before eight, she isn't late! He's still waiting.",
    "Today is Monday, because I say so! Tomorrow is going to be Tuesday.",
    "We learn a new day every hour. On Saturday, there is no school!",
    "I learn the months before class. After class, I know all twelve of them!",
    "I usually get up at the first bell. I never see the morning.",
    "Let's pick a day for your wedding. Is Saturday okay, at ten in the morning?",
    "January is the first month. December is the last. Please start the clock, Mr Song!",
    "The first train leaves at half past six. It's going to be in the morning!",
    "This clock says half past seven. That one says quarter past. Which one is right?",
    "I'm going to wait for you. Every evening at seven, I'll be at the phone.",
    "He isn't picking up. Maybe he's busy. I'll call again before I go to bed.",
    "I always call at seven, and he always picks up. Can you try once more?",
    "You're late! Never do that again. I'm going to call you twice every day now.",
    "After every night, there is a morning. My dad isn't here, but it still comes.",
    "What are you going to do tomorrow? I'm going to see the morning sun!",
    "The first boat arrives at nine in the morning. The last one leaves at seven.",
    "Daniel can see our tower! He's going to arrive tomorrow. I'm not going to sleep tonight.",
    "He starts every morning, but he never arrives. The tower is always there, far away.",
    "No boat can arrive before tomorrow, and tomorrow never comes. That's why she isn't here!",
    "Every evening, I put a lamp in my window. It's on until I go to bed.",
    "Your wedding is on Saturday, the thirtieth of August. It starts at ten in the morning.",
    "Mr Song, your wife is on his boat. She's going to come home. Please start the clock.",
    "Your seven o'clock is half a year for him. Listen to her. Let's start the clock.",
    "It's eight o'clock! Listen to the bell. It's dark now, and I'll see you in the morning.",
    "Good morning, Daniel! You're half a year late. Let's go to the wedding at ten."];

  // His word in the morning. Her mobile has no signal in Stillwater: Dot writes down what he says while Chloe sleeps and
  // sends the note over. Written once, in curriculum/lines/08-story.csv (format text); this is only the plain form of it.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 8 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, String(r.answer || '').replace(/\|/g, ' '), '']; });

  // Until those rows are written, one plain line, so the month opens for building (?month=8).
  if (!TEXTS.length) { TEXTS = PLAN.map(function () { return ["Good morning, love. I'm on my way.", 'Okay!', 'okay']; }); }

  // Snippets (plans/08-august/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: 1 = its painting is not made yet, so the game skips it.
  var SNIPPETS = [
    { id: 'snip-m8-dock', at: 'dock' },
    { id: 'snip-m8-phone', night: 2, soon: 1 },
    { id: 'snip-m8-station', at: 'station', from: 7, to: 7, soon: 1 },
    { id: 'snip-m8-classroom', at: 'classroom', from: 9, soon: 1 },
    { id: 'snip-m8-home', at: 'home', from: 4, soon: 1 },
    { id: 'snip-m8-dock-2', at: 'dock', from: 11, to: 25, soon: 1 },
    { id: 'snip-m8-phone-2', night: 16 },
    { id: 'snip-m8-home-2', night: 25 },
    { id: 'snip-m8-tower', night: 28, soon: 1 },   // the call on the tower is that evening's call
    { id: 'snip-m8-dock-3', at: 'dock', from: 30 }   // right after his boat comes in (ui/parts/calldaniel.js)
  ];

  // Which lesson rows may play, only while August is the live month (formats/lessons.js reads every row through Formats.rows):
  // - June's North Station, May's tea house and July's phone have the same place ids as ours: their rows stay out;
  // - a row whose answer has one of August's words waits until that word has been taught;
  // - some rows only fit later in the story (FROM: the first day): nobody in town knows a day by its name before she teaches them;
  // - a Help out row belongs to its day (setclock from day 7, the timetable from day 13, the big clock on day 29). Lessons
  //   only opens Help out for a row with no day, so today's row is handed over without its day, and the others stay out.
  var F = window.Formats, rowsOf = F && F.rows;
  var FROM = { 'sw-dock-x3': 11, 'sw-classroom-r1': 5, 'sw-classroom-r4': 5, 'sw-clocks-l1': 5, 'sw-clocks-li1': 5, 'sw-clocks-l4': 7, 'sw-station-l4': 7,   // (half past: day 5, quarter: day 7)
    'sw-phone-l1': 2, 'sw-phone-r3': 2, 'sw-phone-r6': 2, 'sw-phone-l4': 16 };   // after her first call
  // and some rows are wrong on some days [first, last]: he left the harbour on day 12, he doesn't answer from day 16 to 18, and on day 30 the lake is not the same
  var SKIP = { 'sw-phone-x1': [13, 30], 'sw-phone-l1': [16, 18], 'sw-phone-l3': [16, 18], 'sw-phone-l4': [19, 30], 'sw-phone-r3': [16, 18], 'sw-phone-r5': [16, 18], 'sw-phone-r6': [16, 18], 'sw-dock-r2': [30, 30] };
  function taught(w, day, visit) { return !DAY[w] || DAY[w] < day || (DAY[w] === day && PLAN[day - 1].indexOf(AT[w]) <= visit); }
  if (rowsOf) {
    F.rows = function (fit) {
      if (Levels.live() !== 8 || !window.LINES) { return rowsOf(fit); }
      var S = window.ET && ET.S && ET.S(), day = Math.min(30, (S && S.day) || 1), visit = S && S.phase !== 'tasks' ? 9 : (S && S.visit) || 0;
      return LINES.lines.map(function (r) {
        if (!SHOPS[r.shop] || r.format === 'text' || r.format === 'intro') { return r; }
        if (r.month !== 8) { return r.shop === 'home' ? r : null; }
        if (r.format === 'help') { return r.day === day ? Object.assign({}, r, { day: 0 }) : null; }
        if (day < (FROM[r.id] || 0) || (SKIP[r.id] && day >= SKIP[r.id][0] && day <= SKIP[r.id][1])) { return null; }
        return r.day || !r.answer || F.wordsIn(r.answer.replace(/\{\w+\}/g, ' ')).every(function (w) { return taught(w, day, visit); }) ? r : null;
      }).filter(function (r) { return r && fit(r); });
    };
  }

  if (window.SW && SW.dress && window.Places) { SW.dress(Places.get('stillwater')); }   // the street's people in this town's clothes (places/stillwater-cast.js)

  Levels.add(8, {
    name: 'August',
    story: "Seven o'clock",
    place: 'stillwater',
    home: 'stillwater',            // her room is the building 'home' in game/places/stillwater.js
    weekday1: 2,                   // day 1 is a Tuesday, so day 7 is the Monday she gives Mr Tan, and day 21 is Monday again
    shops: SHOPS,
    people: PEOPLE,
    newWords: newWords,
    plan: PLAN,
    gift: { day: 30, shop: 'clocks' },   // the brass cog from the tower clock
    level: {
      places: ['stillwater'], away: [1, 30], alone: true,   // nobody is with her in the morning, all month, nor in her room (formats/lessons.js)
      // her blue cotton dress and what else is in her wardrobe here (closet: the slot in dress/looks.js); Daniel on day 30; their faces in the talk box
      costume: window.SW && scarf(SW.costume, 'her', 'him'), closet: 'sw', heads: window.SW && scarf(SW.heads, 'her', 'bf'), looks: window.SW && SW.looks,
      help: 'off', objectiveLang: '',                // no Chinese help line from May on (plans/subtitle-fade-plan.md); the goals are English
      notes: true,                                   // her mobile has no signal here: Dot writes down what he says, on paper (formats/text.js)
      rent: false,                                   // she carries trays for Master Lin, and sleeps over the tea house for it
      // One call is five coins. Dot tells her on day 4 what a long one costs, a whole night; on day 28 she gives it to Mr Song and his wife.
      saving: { name: 'A long call', total: 500, step: 20, from: 5, by: 28 },
      // The bag (plans/inventory.md). The ticket "One seat", the clock key, the tin of tea and the brass cog are in the bag's
      // own file (life/bag-things.js), because they stay with her after August.
      bag: [
        { id: 'notes8', from: 1, morning: true, word: 'paper', name: "Daniel's little notes", line: 'He hides them in my things. This one was in my sock!' },
        { id: 'calendar8', from: 5, out: 9, word: 'calendar', name: 'half a calendar', line: 'January to June. I have to find the other half!' },
        { id: 'ring8', from: 29, out: 30, word: 'ring', name: "Iris's ring", line: "It's from an old clock. I'm only keeping it until ten." }
      ]
    },
    missions: MISSIONS,
    texts: TEXTS,
    snippets: SNIPPETS,
    pickup: window.AUGUST_PICKUP,  // her evening call (game/ui/parts/calldaniel.js); none loaded: the old evening
    ready: false
  });
})();

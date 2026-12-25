/* March: "Ten lines" (plans/03-march/story.md). Central Square, the downtown of the new city, the month a film crew
   shoots The Jade Ring there. They still live in the flat by Market Lane (home), and Fai's tea restaurant (chaa) is
   still there; everything else is on the square. Old Town stays closed. The ids, the days and who built what:
   plans/03-march/march-build.md; the film on the square: places/film-set.js; the thirty lines of the day:
   plans/03-march/english-check.md.
   Loads after levels/levels.js and levels/words-03.js. It only registers the month (Levels.add): nothing here changes
   DATA until March is the live month, so January and February play exactly as before.

   Open since 25 December 2026 (Daniel: "you can open frb to april yes"): ready is true, so it starts when February is clear.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-03.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // kokoro: its Kokoro voice (game/tools/make_voices.py); art: the character the person is drawn from.
  // goWord: the card on the mission note.
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [] }, o); }
  var SHOPS = {
    terrace:  place({ name: 'TERRACE CAFE', title: 'Terrace Café', npc: 'Ms Grace', voice: 'grace', kokoro: 'bf_emma', art: 'boutique-owner',
                      go: 'Go to the Terrace Café at the Grand Hotel.', goPic: '', goWord: 'tray' }),
    staff:    place({ name: 'STAFF ROOM', title: 'Staff room', npc: 'Nora', voice: 'nora', kokoro: 'af_river', art: 'student',
                      go: 'Go to the staff room. The door is round the side of the hotel.', goPic: '', goWord: 'uniform' }),
    lobby:    place({ name: 'FRONT DESK', title: 'Hotel front desk', npc: 'Mr Hugo', voice: 'hugo', kokoro: 'bm_george', art: 'office-man',
                      go: 'Go to the front desk of the Grand Hotel.', goPic: '', goWord: 'guest' }),
    library:  place({ name: 'ENGLISH CORNER', title: 'English Corner', icon: 'house', npc: 'Miss Bell', voice: 'bell', kokoro: 'bf_isabella', art: 'may',
                      go: 'Go to English Corner at the library.', goPic: '', goWord: 'teacher' }),
    terminus: place({ name: 'MINIBUS TERMINUS', title: 'Minibus Terminus', npc: 'Mr Shum', voice: 'shum', kokoro: 'am_eric', art: 'driver',
                      go: 'Go to the ticket booth at the Minibus Terminus.', goPic: '', goWord: 'minibus' }),
    bank:     place({ name: 'BANK', title: 'Bank', npc: 'Victor', voice: 'victor', kokoro: 'am_adam', art: 'passer-lee',
                      go: 'Go to the bank on Bank Street.', goPic: '', goWord: 'card' }),
    post:     place({ name: 'POST OFFICE', title: 'Post office', npc: 'Rose', voice: 'rose', kokoro: 'af_sarah', art: 'grandma',
                      go: 'Go to the post office on Bank Street.', goPic: '', goWord: 'postcard' }),
    fountain: place({ name: 'THE FOUNTAIN', title: 'The fountain', icon: 'house', npc: 'Finn', voice: 'finn', kokoro: 'am_liam', art: 'passer-bo',
                      go: 'Go to the fountain. Finn is singing.', goPic: '', goWord: 'fountain' }),
    // February's tea restaurant in Market Lane: in March she comes as a customer (plans/03-march/march-plan.md, section 3)
    chaa:     place({ name: 'TEA RESTAURANT', title: 'Tea restaurant', npc: 'Fai', voice: 'fai', kokoro: 'bm_lewis', art: 'waiter',
                      go: "Take the minibus back to Market Lane. Fai's tea restaurant.", goPic: '', goWord: 'bill' }),
    // the film's two places: the Tang gate (outdoors, Kit teaches; Mr Fang, Vivian and Leo talk there too) and the costume tent
    set:      place({ name: 'THE SET', title: 'The set', icon: 'house', npc: 'Kit', voice: 'kit', kokoro: 'af_sky', art: 'passer-lily',
                      go: 'Go to the Tang gate. The film crew is there.', goPic: '', goWord: 'camera' }),
    tent:     place({ name: 'COSTUME TENT', title: 'Costume tent', icon: 'bag', npc: 'Mrs Poon', voice: 'poon', kokoro: 'bf_alice', art: 'boutique-owner',
                      go: 'Go to the costume tent.', goPic: '', goWord: 'costume' })
  };

  // ---------- the days of the week (day 1 is a Monday: 1 March 2027 really is one) ----------
  function S() { return window.ET && ET.S ? ET.S() : {}; }
  function today() { return Levels.weekday ? Levels.weekday(S().day || 1) : 'Monday'; }
  // Tuesday and Thursday are always offered together (plans/03-march/march-plan.md, section 5)
  var PAIR = { Monday: 'Sunday', Tuesday: 'Thursday', Wednesday: 'Monday', Thursday: 'Tuesday', Friday: 'Saturday', Saturday: 'Sunday', Sunday: 'Saturday' };
  function her() { var n = String(S().name || 'Chloe').trim().split(/\s+/)[0] || 'Chloe'; return n.charAt(0).toUpperCase() + n.slice(1); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // Letters that sound alike (spelling by ear): the wrong choices for "Spell your name".
  var LOOK = { C: 'G', G: 'J', E: 'I', I: 'E', M: 'N', N: 'M', B: 'P', P: 'B', D: 'T', T: 'D', V: 'W', W: 'V', A: 'E', O: 'U', U: 'O', S: 'X', L: 'R', R: 'L', K: 'Q', Y: 'I' };
  function spelt(n) { return n.toUpperCase().replace(/[^A-Z]/g, '').split('').join('-'); }
  function swapLetter(n, k) {
    var L = n.toUpperCase().replace(/[^A-Z]/g, '').split(''), idx = [];
    L.forEach(function (c, i) { if (LOOK[c]) { idx.push(i); } });
    if (!idx.length) { return spelt(n) + '-E'; }
    var i = idx[k % idx.length]; L[i] = LOOK[L[i]]; return L.join('-');
  }
  // A talk task whose words change with the day or her name: the fields are read when the talk starts (js/main.js talk()).
  function live(o, f) { Object.keys(f).forEach(function (k) { Object.defineProperty(o, k, { enumerable: true, configurable: true, get: f[k] }); }); return o; }

  // ---------- the talk that ends a visit at each place (wrong choices from plans/03-march/march-plan.md section 5) ----------
  // A task shows once she knows the word in `needs`. `day`: only on that day of the story. `no`: near misses that teach
  // (two grammar slips with the right words, at most one wrong meaning, never a random word).
  var HI = /\b(hello|hi|hey)\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye)\b/i;
  var HOW = /^\W*how\s+much(\s+is\s+(it|this|that))?\W*$/i;
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '🙋', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '😊', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '👋', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: ['Hello!', 'Good morning!'] }; }
  function myName(ask, ok) {
    return live({ id: 'name', label: 'Say your name', pic: '', ask: ask, ok: ok, needs: 'my' }, {
      re: function () { return new RegExp('\\bmy\\s+name\\s+is\\s+' + esc(her()) + '\\b|\\bi\'?m\\s+' + esc(her()) + '\\b', 'i'); },
      hint: function () { return 'My name is ' + her() + '.'; },
      no: function () { return ['My name ' + her() + '.', 'I name is ' + her() + '.', 'Me name is ' + her() + '.']; } });
  }
  function meet(ask, ok) {
    return { id: 'meet', label: 'Say "Nice to meet you."', pic: '', re: /\bnice\s+to\s+meet\s+you\b/i, ask: ask, ok: ok, hint: 'Nice to meet you.', needs: 'meet',
      no: ['Nice meet you.', 'Nice to meet to you.', 'Nice to see you.'] };
  }
  var TALK = {
    // The Terrace: Ms Grace sits down as a guest and she serves her
    terrace: [
      { id: 'hi', label: 'Say good evening to the guest', pic: '🙋', re: /\b(good\s+evening|hello|hi)\b/i, ask: "My turn to sit. I'm your guest tonight. Begin.", ok: 'Good evening. A table for one.', hint: 'Good evening!',
        no: ['Good night!', 'Good morning!', 'Bye!'] },
      { id: 'size', label: 'Ask "Large or medium?"', pic: '', re: /\blarge\s+or\s+medium\b|\bmedium\s+or\s+large\b/i, ask: 'A coffee, please. With milk.', ok: 'Medium. Like Mr Fang.', hint: 'Large or medium?', needs: 'medium',
        no: ['Large and medium?', 'Large or middle?', 'Large medium or?'] },
      { id: 'ready', label: 'Bring the dinner', pic: '', re: /\benjoy\s+your\s+dinner\b/i, ask: 'Is my dinner ready?', ok: 'Hm. It even looks hot.', hint: 'Yes! Enjoy your dinner!', needs: 'enjoy',
        no: ['Yes! Enjoy you dinner!', 'Yes! Enjoy dinner your!', 'Yes! Enjoys your dinner!'] },
      { id: 'line3', day: 12, label: 'Say line three', pic: '', re: /\bhere('?s|\s+is)\s+your\s+tea\b[\s\S]*\benjoy\b(?!\s+you\b)/i, ask: "One more time. 'I am not hungry.'", ok: 'Now I would like tea, too.', hint: 'Here is your tea. Enjoy.', needs: 'enjoy',
        no: ['Here your tea. Enjoy.', 'Here is you tea. Enjoy.', 'Here are your tea. Enjoy.'] },
      { id: 'sunday', day: 24, label: 'Ask for Sunday off', pic: '', re: /\bcan\s+i\s+have\s+sunday\s+off\b/i, ask: 'Somebody took my pen this morning. Which day was it again?', ok: 'Sunday. Now it is on paper. Now it is real.', hint: 'Can I have Sunday off, please?', needs: 'sunday',
        no: ['I can have Sunday off, please?', 'Can I have off Sunday, please?', 'Can I have Saturday off, please?'] },
      { id: 'pay', label: 'Ask "Card or cash?"', pic: '', re: /\bcard\s+or\s+cash\b|\bcash\s+or\s+card\b/i, ask: 'Can I have the bill, please?', ok: 'Cash. And a tip. Do not tell Nora.', hint: 'Card or cash?', needs: 'cash',
        no: ['Card and cash?', 'Cards or cashes?', 'Money or card?'] },
      { id: 'bye', label: 'Say good night to the guest', pic: '👋', re: /\b(good\s*night|bye|goodbye)\b/i, ask: 'Thank you. That was not bad.', ok: 'Good night. Now wash my cup.', hint: 'Good night!',
        no: ['Good evening!', 'Good morning!', 'Hello!'] }],
    staff: [hi('Nora', "Hey! Come in, sit, take your shoes off!", "Okay. Let's look at the board."),
      live({ id: 'today', label: 'Say what day it is', pic: '', ask: 'Quick! What day is it today?', ok: "Right. And I'm already tired.", needs: 'today' }, {
        re: function () { return new RegExp('\\btoday\\s+is\\s+' + today() + '\\b|^\\W*(it\'?s\\s+)?' + today() + '\\W*$', 'i'); },
        hint: function () { return 'Today is ' + today() + '.'; },
        no: function () { return ['Today ' + today() + '.', 'Today is on ' + today() + '.', 'Today is ' + PAIR[today()] + '.']; } }),
      { id: 'work', label: 'Say when you work', pic: '', re: /\bi\s+work\s+on\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, ask: 'And you? When do you work this week?', ok: 'Okay! I wrote it down. In pen!', hint: 'I work on Monday.', needs: 'work',
        no: ['I work in Monday.', 'I work at Monday.', 'I working on Monday.'] },
      { id: 'dayoff', label: 'Ask for Tuesday off', pic: '', re: /\bcan\s+i\s+have\s+tuesday\s+off\b/i, ask: 'Do you want a day off?', ok: 'Tuesday! I have it, too. Cake?', hint: 'Can I have Tuesday off, please?', needs: 'tuesday',
        no: ['I can have Tuesday off, please?', 'Can I have off Tuesday, please?', 'Can I have Thursday off, please?'] },
      { id: 'line10', day: 18, label: 'Say line ten', pic: '', re: /\bthank\s+you,?\s+my\s+lady\b[\s\S]*\bsee\s+you\s+tomorrow\b/i, ask: "Wait, wait, I'm the lady! 'Go to bed, A-Luo.'", ok: "I'd be such a good lady.", hint: 'Thank you, my lady. See you tomorrow.', needs: 'tomorrow',
        no: ['Thanks you, my lady. See you tomorrow.', 'Thank you, my lady. Tomorrow see you.', 'Thank you, me lady. See you tomorrow.'] },
      { id: 'bye', label: 'Say "See you tomorrow!"', pic: '👋', re: /\bsee\s+you\s+tomorrow\b/i, ask: 'Oh no, the bell! My break is over!', ok: 'See you! Save me a chair!', hint: 'See you tomorrow!', needs: 'tomorrow',
        no: ['Tomorrow see you!', 'See you on tomorrow!', 'See you in tomorrow!'] }],
    lobby: [
      { id: 'hi', label: 'Say good afternoon to Mr Hugo', pic: '🙋', re: /\b(good\s+afternoon|hello|hi)\b/i, ask: 'Good afternoon, miss. Welcome to the Grand Hotel.', ok: 'You are always welcome at this desk.', hint: 'Good afternoon!',
        no: ['Good night!', 'Good morning!', 'Bye!'] },
      { id: 'fine', label: 'Answer "How are you?"', pic: '', re: /\bi'?m\s+fine\b|\bi\s+am\s+fine\b/i, ask: 'And how are you today?', ok: 'I am glad to hear it, miss.', hint: "I'm fine, thank you.", needs: 'fine',
        no: ['I fine, thank you.', "I'm find, thank you.", 'Yes, thank you.'] },
      { id: 'what', label: "Say you don't understand", pic: '', re: /\b(don'?t|do\s+not)\s+understand\b/i, ask: 'Room-twelve-would-like-a-taxi-at-seven-tomorrow-morning!', ok: 'Ah. I beg your pardon, miss.', hint: "Sorry, I don't understand.", needs: 'understand',
        no: ['Sorry, I no understand.', "Sorry, I'm not understand.", "Sorry, I don't understands."] },
      { id: 'again', label: 'Ask him to say it again, slowly', pic: '', re: /\bagain\b[\s\S]*\bslowly\b|\bslowly\b[\s\S]*\bagain\b/i, ask: 'What must I do, miss?', ok: 'A taxi... at seven... for room twelve.', hint: 'Again, please. Slowly, please.', needs: 'slowly',
        no: ['Again, please. Slow, please.', 'Please slowly speak.', 'Again one time, please. Slow, please.'] },
      { id: 'way', label: 'Show a guest the way', pic: '', re: /\bthis\s+way,?\s+please\b/i, ask: 'A guest is looking for the lift, miss. Would you?', ok: 'Beautiful. He smiled, and he never smiles.', hint: 'This way, please.', needs: 'way',
        no: ['The way, please.', 'This ways, please.', 'Way this, please.'] },
      thanks('Mr Hugo', 'Here are the biscuits for room nine. Room nine is out.', 'You are most welcome, miss.')],
    library: [myName("Before you go! One more time: what's your name?", 'Lovely! Everybody heard that.'),
      { id: 'from', label: 'Say where you are from', pic: '', re: /\bi'?m\s+from\b|\bi\s+am\s+from\b/i, ask: 'And where are you from?', ok: 'Lovely. Show us on the map!', hint: "I'm from China.", needs: 'from',
        no: ['I from China.', "I'm come from China.", 'I from in China.'] },
      { id: 'live', label: 'Say where you live', pic: '', re: /\bi\s+live\s+in\b/i, ask: 'Where do you live now?', ok: 'Then we are neighbours!', hint: 'I live in the city.', needs: 'live',
        no: ['I live the city.', "I'm live in the city.", 'I living in the city.'] },
      { id: 'speak', label: 'Say what you speak', pic: '', re: /\bi\s+speak\b[\s\S]*\bchinese\b/i, ask: 'What languages do you speak?', ok: 'Lovely! Can you teach me one word?', hint: 'I speak Chinese and English.', needs: 'speak',
        no: ['I speak China and English.', 'I say Chinese and English.', 'I speaking Chinese and English.'] },
      { id: 'line9', day: 19, label: 'Say line nine', pic: '', re: /\bi('?m|\s+am)\s+from\s+a\s+small\s+town,?\s+far\s+from\s+here\b/i, ask: "One last time, for the plants. 'Where are you from, A-Luo?'", ok: 'The plants loved it. So did I.', hint: 'I am from a small town, far from here.', needs: 'town',
        no: ['I from a small town, far from here.', 'I am from small town, far from here.', 'I am from a small town, far to here.'] },
      bye('Miss Bell', 'Same room, same tea, next class! Bye, Chloe!', 'Bye! Speak English to somebody today!')],
    terminus: [hi('Mr Shum', 'Hello, hello! Where to? Quick, quick!', 'Ha! Not a passenger? Then sit, sit.'),
      { id: 'where', label: 'Ask where the bank is', pic: '', re: /\bwhere('?s|\s+is)\s+the\s+bank\b/i, ask: 'You look lost, miss. What are you looking for?', ok: 'The bank? Easy.', hint: 'Where is the bank?', needs: 'where',
        no: ['Where the bank?', 'The bank is where?', 'Where is bank?'] },
      { id: 'way', label: 'Say the way back to him', pic: '', re: /\bgo\s+straight\b[\s\S]*\bturn\s+left\b/i, ask: 'Go straight, and turn left. Say it back to me!', ok: "That's the one!", hint: 'Go straight, and turn left.', needs: 'turn',
        no: ['Straight go, and left turn.', 'Go straight, and turn the left.', 'Go straight, and turn right.'] },
      { id: 'near', label: 'Ask if it is near', pic: '', re: /\bis\s+it\s+(near|far)\b/i, ask: 'The bank is past the fountain.', ok: 'Two minutes! One, if you run.', hint: 'Is it near?', needs: 'near',
        no: ['It is near?', 'Is near?', 'Is it nearly?'] },
      { id: 'line8', day: 17, label: 'Say line eight', pic: '', re: /\bhe('?s|\s+is)\s+near\s+the\s+east\s+gate\b[\s\S]*\bgo\s+straight\b[\s\S]*\bturn\s+left\b/i, ask: 'Forty soldiers, and nobody lost! One more time, for me: where is the General?', ok: 'I could listen to that all day.', hint: 'He is near the east gate. Go straight, and turn left.', needs: 'turn',
        no: ['He near the east gate. Go straight, and turn left.', 'He is near the east gate. Go straight, and turn the left.', 'He is far the east gate. Go straight, and turn left.'] },
      bye('Mr Shum', 'My minibus is leaving! Mind the step!', 'Bye, miss! Bye, bye!')],
    bank: [hi('Victor', 'Hello. Please take a seat.', 'How can I help you today?'),
      myName('Your name, please?', 'Thank you. One moment.'),
      live({ id: 'spell', label: 'Spell your name', pic: '', ask: 'How do you spell that?', ok: 'Thank you. Sign here.', needs: 'spell' }, {
        re: function () { return new RegExp('^\\W*' + her().toUpperCase().replace(/[^A-Z]/g, '').split('').join('[\\s.,-]*') + '\\W*$', 'i'); },
        hint: function () { return spelt(her()) + '.'; },
        no: function () { return [swapLetter(her(), 0) + '.', swapLetter(her(), 1) + '.', swapLetter(her(), 2) + '.']; } }),
      { id: 'card', day: 9, label: 'Ask for a card, politely', pic: '', re: /\bi'?d\s+like\s+a\s+card\b|\bi\s+would\s+like\s+a\s+card\b|\bcan\s+i\s+have\s+a\s+card\b/i, ask: 'Your account is open. Would you like anything else?', ok: 'A card, for a film star. Certainly.', hint: "I'd like a card, please.", needs: 'card',
        no: ['I like a card, please.', "I'd like card, please.", "I'd like a cards, please."] },
      { id: 'change', label: 'Ask for change', pic: '', re: /\bcan\s+i\s+have\s+(some\s+)?change\b/i, ask: 'One hundred yuan. Here you are. Is that all right?', ok: 'Of course. Ten tens.', hint: 'Can I have change, please?', needs: 'change',
        no: ['I can have change, please?', 'Can have change, please?', 'Can I have changes, please?'] },
      bye('Victor', 'Thank you. Have a nice day.', 'Goodbye, miss.')],
    post: [hi('Rose', 'Hello, love! Writing home?', 'Lovely.'),
      { id: 'stamp', label: 'Ask for a stamp', pic: '', re: /\bcan\s+i\s+have\s+a\s+stamp\b|\bi'?d\s+like\s+a\s+stamp\b/i, ask: 'What can I do for you, love?', ok: 'A stamp. Where is it going?', hint: 'Can I have a stamp, please?', needs: 'stamp',
        no: ['I can have a stamp, please?', 'Can have a stamp, please?', 'Can I have a stamps, please?'] },
      { id: 'china', label: 'Say where it is going', pic: '', re: /\bto\s+china\b/i, ask: 'And where is it going, love?', ok: 'China! How lovely.', hint: 'To China, please.', needs: 'china',
        no: ['To Chinese, please.', 'From China, please.', 'In China, please.'] },
      { id: 'price', label: 'Ask how much it is', pic: '', re: HOW, ask: 'One stamp for China. There you go.', ok: 'Five yuan, love.', hint: 'How much is it?', needs: 'stamp',
        no: ['How much it is?', 'It is how much?', 'How much is?'] },
      thanks('Rose', "There you go. It'll be there next week.", 'Say hello to your mum!')],
    fountain: [hi('Finn', "Hey! It's the girl from the Terrace!", 'Ha! Hello!'),
      myName("What's your name? I need it for my song.", 'Lovely name. That goes in the song.'),
      { id: 'boyfriend', label: 'Introduce Daniel to Finn', pic: '', re: /\bthis\s+is\s+(daniel,?\s+)?my\s+boyfriend\b/i, ask: 'And who is this?', ok: 'Ah! The boyfriend! Hello, mate.', hint: 'This is my boyfriend.', needs: 'boyfriend',
        no: ['This is me boyfriend.', 'He is I boyfriend.', 'This my boyfriend.'] },
      { id: 'line5', day: 19, label: 'Sing line five', pic: '', re: /\bthis\s+way,?\s+please\b/i, ask: "Okay, I'm the General. 'Take me to your laaady!'", ok: 'One more time, everybody!', hint: 'This way, please.', needs: 'way',
        no: ['The way, please.', 'This ways, please.', 'Way this, please.'] },
      { id: 'seats', day: 30, label: 'Ask for two seats', pic: '', re: /\bcan\s+(i|we)\s+have\s+two\s+seats\b|^\W*two\s+seats\b/i, ask: 'The film starts in ten minutes! What do you need?', ok: 'Row twelve. Go, go! And no talking!', hint: 'Can I have two seats, please?',
        no: ['Can I have two seat, please?', 'I can have two seats, please?', 'Can I have seats two, please?'] },
      meet("I'm Finn. I sing here every day.", 'Nice to meet you too!'),
      bye('Finn', 'This one is for you!', 'Bye! Come back tomorrow!')],
    chaa: [{ id: 'hi', label: 'Say good evening to Fai', pic: '🙋', re: /\b(good\s+evening|hello|hi)\b/i, ask: "Good evening. Tonight you're the customer. Sit.", ok: "Here's the menu.", hint: 'Good evening!',
        no: ['Good morning!', 'Good night!', 'Bye!'] },
      { id: 'order', label: 'Order politely', pic: '', re: /\b(i'?d|i\s+would)\s+like\b(?!\s+one\s+bowl\s+soup)/i, ask: 'So, what do you want?', ok: 'Very polite. Grace taught you that.', hint: "I'd like a soup, please.", needs: 'want',
        no: ['I like a soup, please.', "I'd like one bowl soup, please.", 'Give me soup.'] },
      { id: 'good', label: 'Say it is delicious', pic: '', re: /\bit'?s\s+(so\s+|very\s+)?delicious\b|\bit\s+is\s+(so\s+|very\s+)?delicious\b|^\W*delicious\W*$/i, ask: 'How is it?', ok: "Hm. I'll tell my mother.", hint: "It's delicious!", needs: 'delicious',
        no: ['It delicious!', 'Is delicious!', "It's full!"] },
      { id: 'full', label: "Say you're full", pic: '', re: /\bi'?m\s+(so\s+|very\s+)?full\b|\bi\s+am\s+(so\s+|very\s+)?full\b/i, ask: 'One more bowl?', ok: 'Full. Okay. Good.', hint: "No, thank you. I'm full.", needs: 'full',
        no: ['No, thank you. I full.', "No, thank you. I'm fulls.", "No, thank you. I'm bill."] },
      { id: 'bill', label: 'Ask for the bill', pic: '', re: /\bcan\s+(i|we)\s+have\s+the\s+bill\b|^\W*(no,?\s+thank\s+you\W+)?the\s+bill\b(?!s)/i, ask: 'More tea?', ok: 'Okay. One minute.', hint: 'Can I have the bill, please?', needs: 'bill',
        no: ['I want pay.', 'Can I have the bills, please?', 'I can have the bill, please?'] },
      { id: 'pay', label: 'Pay in cash', pic: '', re: /^\W*(in\s+)?cash(,?\s+please)?\W*$/i, ask: 'Card or cash?', ok: 'Cash. Good. My machine is asleep.', hint: 'Cash, please.', needs: 'cash',
        no: ['Yes.', 'Moneys, please.', 'Cashes, please.'] }],
    set: [hi('Kit', "Hey! You're here! Don't step on the horse. I mean, the rope.", 'Hi! Stay right there.'),
      { id: 'lines', day: 11, label: 'Say how many lines you have', pic: '', re: /\bi\s+have\s+ten\s+lines\b|^\W*ten(\s+lines)?\W*$/i, ask: 'My list is wet. How many lines do you have?', ok: 'Ten! Good. I can read that now.', hint: 'I have ten lines.', needs: 'line',
        no: ['I have ten line.', 'I has ten lines.', 'I have lines ten.'] },
      { id: 'what', label: "Say you don't understand", pic: '', re: /\b(don'?t|do\s+not)\s+understand\b/i, ask: 'Tomorrow-is-scene-thirty-but-only-if-the-rain-stops-okay?', ok: 'Sorry! I talk too fast. Everybody says so.', hint: "Sorry, I don't understand.",
        no: ['Sorry, I no understand.', "Sorry, I'm not understand.", "Sorry, I don't understanding."] },
      { id: 'film', label: 'Say you love this film', pic: '', re: /\bi\s+(love|like)\s+(this|the|your)\s+film\b|\bi\s+(love|like)\s+it\b/i, ask: 'So? Do you like our film?', ok: "Me too! Even at five in the morning.", hint: 'I love this film!', needs: 'film',
        no: ['I love this films!', "I'm love this film!", 'I loves this film!'] },
      { id: 'again', day: 14, label: 'Ask her to say it again, slowly', pic: '', re: /\bagain,?\s+please\b[\s\S]*\bslowly,?\s+please\b|\bslowly,?\s+please\b[\s\S]*\bagain,?\s+please\b/i, ask: 'Mr Fang moved you to the twenty-eighth! All three scenes!', ok: 'Sunday... the twenty-eighth. Two weeks. You can do it!', hint: 'Again, please. Slowly, please.',
        no: ['Again, please. Slow, please.', 'Again one time, please. Slowly, please.', 'Please slowly speak.'] },
      { id: 'line5', day: 15, label: 'Say line five', pic: '', re: /\bthis\s+way,?\s+please\b/i, ask: "Leo loved it! One more time, for me. 'Take me to your lady.'", ok: 'Yes! Hand up, eyes up. Perfect.', hint: 'This way, please.',
        no: ['The way, please.', 'This ways, please.', 'Way this, please.'] },
      { id: 'line10', day: 28, label: 'Say line ten, for Kit', pic: '', re: /\bthank\s+you,?\s+my\s+lady\b[\s\S]*\bsee\s+you\s+tomorrow\b/i, ask: "It's over! I'm not ready! Say the last one again, just for me!", ok: "See you tomorrow, A-Luo. ...I'm not crying. It's the wind.", hint: 'Thank you, my lady. See you tomorrow.',
        no: ['Thanks you, my lady. See you tomorrow.', 'Thank you, my lady. Tomorrow see you.', 'Thank you, me lady. See you tomorrow.'] },
      thanks('Kit', "Okay, that's all for today! Good work!", 'Thank YOU! Bye! Mind the horse!')],
    tent: [hi('Mrs Poon', 'Close the door. There is no door. Hello.', 'Hello. Clean hands?'),
      { id: 'name', day: 6, label: 'Say your name in the film', pic: '', re: /\bmy\s+name('?s|\s+is)\s+a[\s-]*lu?o\b|\bi'?m\s+a[\s-]*lu?o\b/i, ask: 'In this robe you are not Chloe. What is your name?', ok: 'A-Luo. The robe believes you.', hint: 'My name is A-Luo.', needs: 'maid',
        no: ['My name A-Luo.', 'I name is A-Luo.', 'Me name is A-Luo.'] },
      { id: 'costume', label: 'Ask for a costume', pic: '', re: /\bcan\s+i\s+have\s+(a|my)\s+costume\b|\bi'?d\s+like\s+(a|my)\s+costume\b/i, ask: 'So. What do you need from me?', ok: 'Number twelve. Arms up.', hint: 'Can I have a costume, please?', needs: 'costume',
        no: ['I can have a costume, please?', 'Can I have costume, please?', 'Can I have a costumes, please?'] },
      { id: 'sir', label: 'Greet a gentleman in the evening', pic: '', re: /\bgood\s+evening,?\s+sir\b/i, ask: 'The General walks in. It is evening. What does the maid say?', ok: 'Good. Eyes up, voice down.', hint: 'Good evening, sir.', needs: 'sir',
        no: ['Good night, sir.', 'Good evening, lady.', 'Good evening, sirs.'] },
      { id: 'lady', label: 'Say line one', pic: '', re: /\bgood\s+morning,?\s+my\s+lady\b/i, ask: 'And in the morning, to her?', ok: 'Yes. Now go, before you spill something.', hint: 'Good morning, my lady.', needs: 'lady',
        no: ['Good morning, me lady.', 'Good evening, my lady.', 'Good morning, sir lady.'] },
      thanks('Mrs Poon', 'I fixed your sleeve. Do not touch it.', 'Hm. You are welcome.')]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // People in the story who teach no lesson (plans/03-march/story.md section 3). Mr Fang, Kit, Mrs Poon, Vivian and Leo
  // get their painted faces from places/film-people.js. The film star Leo is `leolin`: `leo` is February's ice cream seller.
  var PEOPLE = {
    fang:   { name: 'Mr Fang', voice: 'fang', role: 'the director: "Can you speak English?"', art: 'office-man', kokoro: 'bm_daniel' },
    vivian: { name: 'Vivian', voice: 'vivian', role: 'Vivian Lin, the star, Lady Wei in the film', art: 'passer-lily', kokoro: 'af_aoede' },
    leolin: { name: 'Leo', voice: 'leolin', role: 'the other star, General Li in the film', art: 'barista', kokoro: 'am_fenrir' },
    tom:    { name: 'Tom', voice: 'tom', role: 'a tourist at the hotel, lost all month, looking for the film', art: 'look-3', kokoro: 'am_michael' },
    anna:   { name: 'Anna', voice: 'anna', role: 'a tourist at the hotel, with Tom', art: 'look-7', kokoro: 'af_nova' },
    jin:    { name: 'Old Mr Jin', voice: 'jin', role: 'plays five in a row in the City Garden; was an extra in 1975', art: 'passer-lee', kokoro: 'bm_fable' },
    lau:    { name: 'Mr Lau', voice: 'mrlau', role: 'the landlord, downstairs (rent on days 10, 20 and 30)', art: 'clerk', kokoro: 'am_onyx' },
    mother: { name: "Daniel's mother", voice: 'mother', role: 'got her the trial with one phone call; comes to the shoot on day 28', art: 'grandma', kokoro: 'bf_lily' }
  };

  // The 30 days (plans/03-march/march-build.md, "The 30 days"). Three visits a day, in any order; the third ends with
  // the talk. Day 1 is a Monday. Her job is at the Terrace, so places come back on two days running (`repeats` below).
  var PLAN = [
    ['terrace', 'staff', 'fountain'], ['lobby', 'terminus', 'terrace'], ['terminus', 'post', 'terrace'],
    ['staff', 'terrace', 'library'], ['terrace', 'lobby', 'set'], ['library', 'home', 'tent'],
    ['home', 'fountain', 'chaa'], ['terrace', 'staff', 'set'], ['library', 'terrace', 'bank'],
    ['post', 'home', 'terrace'], ['tent', 'fountain', 'set'], ['terrace', 'fountain', 'set'],
    ['staff', 'library', 'terrace'], ['terminus', 'chaa', 'set'], ['terrace', 'lobby', 'set'],
    ['post', 'fountain', 'library'], ['tent', 'terrace', 'terminus'], ['staff', 'bank', 'set'],
    ['terrace', 'library', 'fountain'], ['lobby', 'terrace', 'chaa'], ['terrace', 'fountain', 'set'],
    ['terminus', 'terrace', 'library'], ['staff', 'tent', 'set'], ['bank', 'post', 'terrace'],
    ['home', 'fountain', 'library'], ['tent', 'terminus', 'set'], ['lobby', 'terrace', 'fountain'],
    ['tent', 'fountain', 'set'], ['bank', 'post', 'terrace'], ['terrace', 'lobby', 'fountain']];

  // The line of the day she says to him, for real (plans/03-march/english-check.md, section 2).
  var MISSIONS = [
    "I work at the hotel. I'm fine, thank you.", 'Good morning. Large or medium?', 'This is my boyfriend. He is Soldier Number Three.',
    "My name is Chloe. I'm from China.", "Yes! Yes to what? Sorry, I don't understand.", 'My name is A-Luo. Nice to meet you.',
    'I have a job. I have ten lines.', 'Quiet on set, please! Scene thirty, take two.', 'Cash, please. Can I have a receipt?',
    'How much is it? Here you are.', 'Good morning, my lady. Breakfast is ready.', "Sorry. I'm so sorry.",
    "I'm fine, thank you.", "Sorry, I don't understand. Again, please. Slowly, please.", 'Good evening, sir. This way, please.',
    'This way, please. Again! This way, please.', 'Go straight, and turn left at the fountain.', 'Not today, sorry. I work on Friday.',
    'He is near the east gate.', 'Thank you. See you tomorrow.', 'I am from a small town, far from here.',
    'I speak Chinese and English. Nice to meet you.', "Sorry, I don't understand. Again, please!", 'Can I have Sunday off, please?',
    "How are you today? I'm fine, thank you.", 'Where is he? He is near the east gate.', "Ten lines, and I'm ready. See you tomorrow.",
    'Thank you, my lady. See you tomorrow.', 'I live in the city. I work here.', 'Nice to meet you. This is my boyfriend.'];

  // His morning text: [what he says, her reply, word id]. She hears it, then picks her reply. When he offers a choice,
  // both words are in his text, so neither turns up as a wrong button (main.js phoneText).
  var TEXTS = [
    ['First day! Your lunch is in your bag. You can do it!', 'Thank you!', 'thankyou'],
    ['I want one of your coffees tonight. The good one!', 'Hot or cold?', 'hot'],
    ["I have a surprise. Come to the terminus. Don't laugh!", 'Okay!', 'okay'],
    ['Soldier Number Three says good morning!', 'Good morning!', 'goodmorning'],
    ["I'm near the hotel at lunch. Can I bring you a bun?", 'Yes, please!', 'yes'],
    ['I asked Mr Hugo. You said yes to a film! A film!', 'Sorry?', 'sorry'],
    ['Good morning, A-Luo! Would my lady like some tea?', 'Yes, please!', 'yes'],
    ["They gave me a spear. It's very long. Don't tell Mum!", 'Okay!', 'okay'],
    ['Can I read your script today? I want to know who dies.', 'Okay!', 'okay'],
    ['Rent tonight! How much do we need?', 'Three hundred and fifty yuan!', 'yuan'],
    ['One more day! How are your three lines?', 'Very good!', 'good'],
    ['Big day! You know all three lines. I love you.', 'I love you too!', 'love'],
    ["Stay in bed. I'm making noodles. Egg or chicken?", 'Egg, please.', 'egg'],
    ["It's windy today. Take my jacket. It's by the door.", 'Thank you.', 'thankyou'],
    ['Leo the film star is at your café? Is he nice?', 'Very nice!', 'nice'],
    ['I cleaned my broom. I mean, my sword. See you tonight, A-Luo!', 'Good evening, sir!', 'goodevening'],
    ['Soldiers start at six in the morning. Six! I need a coffee.', 'Milk and sugar?', 'milk'],
    ['We march today! Is it left foot first, or right foot?', 'Left foot!', 'left'],
    ['A man on the street is singing your lines! All ten!', 'Oh no!', 'no'],
    ["Rent day. Don't worry, okay? Noodles or rice tonight?", 'Noodles, please.', 'noodles'],
    ["It's Sunday! Do you want to see the roof tonight?", 'Yes, please!', 'yes'],
    ['No work for me today. Can I come to your class?', 'Yes, come!', 'come'],
    ["I can't find my helmet. Is it in your bag?", "Yes! It's here!", 'here'],
    ['Try it on me. How do you ask Ms Grace for Sunday?', 'Can I have Sunday, please?', 'sunday'],
    ['Three more days! I can cook tonight. You just sit.', 'Thank you!', 'thankyou'],
    ["Mum is coming on Sunday! I'm buying her a scarf. Red or blue?", 'Red, please.', 'red'],
    ['No lines this morning. Just work, and lunch, and pigeons. Okay?', 'Okay!', 'okay'],
    ["Good morning, film star. Eat your breakfast. I'm right here.", 'Good morning, Soldier Three!', 'goodmorning'],
    ['Ten lines! You did it! How is my film star today?', "I'm fine, thank you!", 'fine'],
    ["Tonight it's you, me and the film. Don't be late!", 'Okay! I love you!', 'love']];

  // Where he waits each evening (plans/03-march/march-build.md, "His evening"): `at` is a `wait` id of the place file.
  // `with`: who stands beside him; `hold`: what is in his hand (page, script, coin, spear, broom and sandwich are
  // new, see the bottom); `prop: 'bowls'`: the low table with two bowls; `wear`: his sprite that night (needs the small hook).
  var CS = 'central-square', ML = 'market-lane';
  var PICKUP = {
    1: { at: 'terminus', place: CS },
    2: { at: 'steps', place: CS, hold: 'coin' },   // "I found a coin!" on the fountain steps: December answers it (plans/the-year.md)
    3: { at: 'line', place: CS, hold: 'page' },
    4: { at: 'library', place: CS },
    5: { at: 'sidedoor', place: CS },
    6: { at: 'tent', place: CS },
    7: { at: 'tea', place: ML, prop: 'bowls', hold: 'phone' },
    8: { at: 'bench', place: CS, hold: 'spear', wear: 'him-soldier' },
    9: { at: 'bank', place: CS, hold: 'script' },
    10: { at: 'flat', place: ML, hold: 'letter' },
    11: { at: 'steps', place: CS, hold: 'script' },
    12: { at: 'steps', place: CS, hold: 'coin' },
    13: { at: 'minibus', place: CS, hold: 'script' },
    14: { at: 'gate', place: CS },
    15: { at: 'steps', place: CS, hold: 'broom' },
    16: { at: 'minibus', place: CS, hold: 'page' },
    17: { at: 'cart', place: CS, hold: 'sandwich' },
    18: { at: 'bench', place: CS, with: 'kit', wear: 'him-soldier' },
    19: { at: 'fountain', place: CS, with: 'finn' },
    20: { at: 'tea', place: ML, prop: 'bowls' },
    21: { at: 'stairs', place: ML },
    22: { at: 'library', place: CS, hold: 'page' },
    23: { at: 'gate', place: CS, wear: 'him-soldier' },
    24: { at: 'bank', place: CS },
    25: { at: 'minibus', place: CS },
    26: { at: 'terminus', place: CS, hold: 'phone' },
    27: { at: 'steps', place: CS },
    28: { at: 'gate', place: CS, with: 'mother', wear: 'him-soldier' },
    29: { at: 'fountain', place: CS, hold: 'coin' },
    30: { at: 'seats', place: CS }
  };

  // March's snippets (plans/03-march/snippets.md). soon: 1 = its painting is not made yet, so the game skips it; take it off when the .jpg is in.
  var SNIPPETS = [
    { id: 'snip-m3-terrace', at: 'terrace', to: 9 },
    { id: 'snip-m3-staff', at: 'staff', to: 12 },
    { id: 'snip-m3-fountain', at: 'fountain' },
    { id: 'snip-m3-lobby', at: 'lobby' },
    { id: 'snip-m3-terminus', at: 'terminus', to: 16 },
    { id: 'snip-m3-post', at: 'post', to: 28 },
    { id: 'snip-m3-library', at: 'library', to: 15 },
    { id: 'snip-m3-set', at: 'set', to: 11 },
    { id: 'snip-m3-home', at: 'home', to: 6 },
    { id: 'snip-m3-tent', at: 'tent', to: 11 },
    { id: 'snip-m3-chaa', at: 'chaa', to: 19 },
    { id: 'snip-m3-bank', at: 'bank' },
    { id: 'snip-m3-home-2', at: 'home', from: 7, to: 11 },
    { id: 'snip-m3-set-2', at: 'set', from: 12, to: 12 },
    { id: 'snip-m3-library-2', at: 'library', from: 16 },
    { id: 'snip-m3-terminus-2', at: 'terminus', from: 17 },
    { id: 'snip-m3-set-3', at: 'set', from: 21, to: 27 },
    { id: 'snip-m3-set-4', at: 'set', from: 28 },
    { id: 'snip-m3-terrace-2', at: 'terrace', from: 29 },
    { id: 'snip-m3-post-2', at: 'post', from: 29 },
    { id: 'snip-m3-eve-2', night: 2 },
    { id: 'snip-m3-eve-3', night: 3 },
    { id: 'snip-m3-eve-12', night: 12 },
    { id: 'snip-m3-eve-15', night: 15 },
    { id: 'snip-m3-eve-20', night: 20 },
    { id: 'snip-m3-eve-21', night: 21 },
    { id: 'snip-m3-eve-28', night: 28 },
    { id: 'snip-m3-eve-30', night: 30 }
  ];

  Levels.add(3, {
    name: 'March',
    story: 'Ten lines',
    place: 'central-square',       // where the month happens (game/places/central-square.js); home and Fai's stay in Market Lane
    home: 'market-lane',           // where the flat is: each day starts there (Places.first)
    weekday1: 1,                   // day 1 is a Monday (Levels.weekday)
    shops: SHOPS,
    people: PEOPLE,
    plan: PLAN,
    repeats: true,                 // the same place on two days running is meant (checks/months.js)
    gift: { day: 29, shop: 'terrace' },   // the gold badge CHLOE from Ms Grace, the day after the shoot
    // Rent (game/life/rent.js): ¥350 every ten days, no two more days (plans/economy.md); she pays on time every time.
    // she carries him home in the evening with his whole face above hers (places/film-people.js names the sheet; tools/cut_piggyback.py; Daniel, 25 Dec: "it looks wierd right now")
    level: { costume: { 'her-carry': 'mar-her-carry' }, objectiveLang: 'zh', money: 'yuan', moneySign: '¥', rent: { every: 10, amount: 350, landlord: 'Mr Lau' }, dry: [28, 30],
      // her bag (plans/inventory.md). The keepsake, the script page of day 30, is listed in the bag's own file
      bag: [
        { id: 'script', from: 6, out: 30, pic: 'script', name: 'my script', line: 'Ten lines. They are all mine.' },
        { id: 'postcard3', from: 29, out: 30, morning: true, word: 'postcard', name: 'a postcard', line: 'For home. I am in a film!' }
      ] },   // dry: no rain on the shoot and the first showing (js/alive.js)
    missions: MISSIONS,
    texts: TEXTS,
    pickup: PICKUP,
    snippets: SNIPPETS,
    stands: ['set', 'tent'],   // the film's own places: places/film-set.js puts them on the square when March is live
    ready: true
  });
})();

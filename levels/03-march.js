/* March: "Yes, yes, yes" (plans/story.md, March; Daniel likes it, 17 December). Central Square, the downtown of the new
   city, one minibus stop east of Market Lane. They still live in the flat by Market Lane (home), and Fai's tea
   restaurant (chaa) is still there; everything else is on the square. Old Town stays closed.
   81 words over 30 days (plans/03-march/march-plan.md); days and places: plans/levels.md, "March"; build list: plans/03-march/march-plan.md
   section 11 and what is built: plans/03-march/march-build.md.
   Loads after levels/levels.js and levels/words-03.js. It only registers the month (Levels.add): nothing here changes
   DATA until March is the live month, so January and February play exactly as before.

   Still closed: ready is false, and Levels.missing(3) lists what is left. Open it for building with ?month=3.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-03.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // kokoro: proposed Kokoro voice (the voices thread checks them against game/tools/make_voices.py); art: the stand-in
  // character the person is drawn from until their own art exists. goWord: the card on the mission note (once it exists).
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
                      go: "Take the minibus back to Market Lane. Fai's tea restaurant.", goPic: '', goWord: 'bill' })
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

  // ---------- the evening talk at each place (plans/03-march/march-plan.md, "Talk tasks"; wrong choices from its section 5) ----------
  // A task shows once she knows the word in `needs`. `no`: near misses that teach (two grammar slips with the right words,
  // at most one wrong meaning, never a random word). "Give me coffee." is the one correct-but-rude wrong choice (section 5).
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
    // The Terrace: Ms Grace sits down as a guest and she serves her (the checks on days 10, 20 and 30 are this, in the story)
    terrace: [
      { id: 'hi', label: 'Say good evening to the guest', pic: '🙋', re: /\b(good\s+evening|hello|hi)\b/i, ask: 'I am your guest tonight. Begin.', ok: 'Good evening. A table for one.', hint: 'Good evening!',
        no: ['Good night!', 'Good morning!', 'Bye!'] },
      { id: 'size', label: 'Ask "Large or medium?"', pic: '', re: /\blarge\s+or\s+medium\b|\bmedium\s+or\s+large\b/i, ask: 'A coffee, please. With milk.', ok: 'Medium, please.', hint: 'Large or medium?', needs: 'medium',
        no: ['Large and medium?', 'Large or middle?', 'Big or middle?'] },
      { id: 'ready', label: 'Bring the dinner', pic: '', re: /\benjoy\s+your\s+dinner\b/i, ask: 'Is my dinner ready?', ok: 'Thank you. It looks good.', hint: 'Yes! Enjoy your dinner!', needs: 'enjoy',
        no: ['Yes! Enjoy you dinner!', 'Yes! Enjoy dinner your!', 'Yes! Eat your dinner!'] },
      { id: 'pay', label: 'Ask "Card or cash?"', pic: '', re: /\bcard\s+or\s+cash\b|\bcash\s+or\s+card\b/i, ask: 'Can I have the bill, please?', ok: 'Card, please.', hint: 'Card or cash?', needs: 'cash',
        no: ['Card and cash?', 'Cards or cashes?', 'Money or card?'] },
      { id: 'bye', label: 'Say good night to the guest', pic: '👋', re: /\b(good\s*night|bye|goodbye)\b/i, ask: 'Thank you. That was very good.', ok: 'Good. Tomorrow. Early.', hint: 'Good night!',
        no: ['Good evening!', 'Good morning!', 'Hello!'] }],
    staff: [hi('Nora', 'Hey! You made it. Coffee first, then the roster.', 'Okay. Look at the board.'),
      live({ id: 'today', label: 'Say what day it is', pic: '', ask: 'Quick! What day is it today?', ok: "Right. And I'm already tired.", needs: 'today' }, {
        re: function () { return new RegExp('\\btoday\\s+is\\s+' + today() + '\\b|^\\W*(it\'?s\\s+)?' + today() + '\\W*$', 'i'); },
        hint: function () { return 'Today is ' + today() + '.'; },
        no: function () { return ['Today ' + today() + '.', 'Today is on ' + today() + '.', 'Today is ' + PAIR[today()] + '.']; } }),
      { id: 'work', label: 'Say when you work', pic: '', re: /\bi\s+work\s+on\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, ask: 'And you? When do you work this week?', ok: 'Okay. I wrote it on the board.', hint: 'I work on Monday.', needs: 'work',
        no: ['I work in Monday.', 'I work at Monday.', 'I work Monday day.'] },
      { id: 'dayoff', label: 'Ask for Tuesday', pic: '', re: /\bcan\s+i\s+have\s+tuesday\b/i, ask: 'Do you want a day off this week?', ok: 'Tuesday? Okay. You take my Sunday.', hint: 'Can I have Tuesday, please?', needs: 'tuesday',
        no: ['I can have Tuesday, please?', 'Can have Tuesday, please?', 'Can I have Thursday, please?'] },
      { id: 'bye', label: 'Say "See you tomorrow!"', pic: '👋', re: /\bsee\s+you\s+tomorrow\b/i, ask: 'Okay, my break is over.', ok: 'See you on shift!', hint: 'See you tomorrow!', needs: 'tomorrow',
        no: ['Tomorrow see!', 'See you on tomorrow!', 'See you today!'] }],
    lobby: [
      { id: 'hi', label: 'Say good afternoon to Mr Hugo', pic: '🙋', re: /\b(good\s+afternoon|hello|hi)\b/i, ask: 'Good afternoon, miss. Welcome to the Grand Hotel.', ok: 'How may I help you?', hint: 'Good afternoon!',
        no: ['Good night!', 'Good morning!', 'Bye!'] },
      { id: 'fine', label: 'Answer "How are you?"', pic: '', re: /\bi'?m\s+fine\b|\bi\s+am\s+fine\b/i, ask: 'And how are you today?', ok: 'Very good, miss.', hint: "I'm fine, thank you.", needs: 'fine',
        no: ['I fine, thank you.', "I'm fine, thank.", 'Yes, thank you.'] },
      { id: 'what', label: "Say you don't understand", pic: '', re: /\b(don'?t|do\s+not)\s+understand\b/i, ask: 'The guest in room twelve would like a late check-out and a taxi at seven forty-five.', ok: 'Ah. I beg your pardon, miss.', hint: "Sorry, I don't understand.", needs: 'understand',
        no: ['Sorry, I no understand.', "Sorry, I'm not understand.", "Sorry, I don't know."] },
      { id: 'again', label: 'Ask him to say it again, slowly', pic: '', re: /\bagain\b[\s\S]*\bslowly\b|\bslowly\b[\s\S]*\bagain\b/i, ask: 'Of course. Shall I say it again?', ok: 'A taxi... at seven... for room twelve.', hint: 'Again, please. Slowly, please.', needs: 'slowly',
        no: ['Again one time, please. Slow, please.', 'Please slowly speak.', 'Again, please. Fast, please.'] },
      thanks('Mr Hugo', 'A taxi at seven, for room twelve. Now you know.', 'You are most welcome, miss.')],
    library: [myName("Hello! You're new. What's your name?", 'Lovely! Welcome to the class.'),
      { id: 'from', label: 'Say where you are from', pic: '', re: /\bi'?m\s+from\b|\bi\s+am\s+from\b/i, ask: 'And where are you from?', ok: 'China! Lovely. Omar is from Egypt.', hint: "I'm from China.", needs: 'from',
        no: ['I from China.', "I'm come from China.", "I'm from Chinese."] },
      { id: 'live', label: 'Say where you live', pic: '', re: /\bi\s+live\s+in\b/i, ask: 'Where do you live now?', ok: 'In the city. Me too!', hint: 'I live in the city.', needs: 'live',
        no: ['I live the city.', "I'm live in the city.", 'I live at the city.'] },
      { id: 'speak', label: 'Say what you speak', pic: '', re: /\bi\s+speak\b[\s\S]*\bchinese\b/i, ask: 'What do you speak?', ok: 'Two languages! Lovely.', hint: 'I speak Chinese and English.', needs: 'speak',
        no: ['I speak China and English.', 'I say Chinese and English.', 'I speaking Chinese and English.'] },
      meet("I'm Miss Bell, your teacher.", 'Lovely! See you next class!')],
    terminus: [hi('Mr Shum', 'Hello! Where to? Quick, quick!', 'Ha! Not a passenger? Okay.'),
      { id: 'where', label: 'Ask where the bank is', pic: '', re: /\bwhere\s+is\s+the\s+bank\b/i, ask: 'Lost? What are you looking for?', ok: 'The bank? Easy.', hint: 'Where is the bank?', needs: 'where',
        no: ['Where the bank?', 'The bank is where?', 'Where is bank?'] },
      { id: 'way', label: 'Say the way back to him', pic: '', re: /\bgo\s+straight\b[\s\S]*\bturn\s+left\b/i, ask: 'Go straight, then turn left. Say it back to me!', ok: "That's the one!", hint: 'Go straight. Turn left.', needs: 'turn',
        no: ['Straight go. Left turn.', 'Go straight. Turn the left.', 'Go straight. Turn right.'] },
      { id: 'near', label: 'Ask if it is near', pic: '', re: /\bis\s+it\s+(near|far)\b/i, ask: 'The bank is past the fountain.', ok: 'Very near! Two minutes.', hint: 'Is it near?', needs: 'near',
        no: ['It is near?', 'Is near?', 'Is it nearly?'] },
      thanks('Mr Shum', 'Off you go! Mind the step!', 'Ha! Any time!')],
    bank: [hi('Victor', 'Hello. Please take a seat.', 'How can I help you today?'),
      myName('Your name, please?', 'Thank you. One moment.'),
      live({ id: 'spell', label: 'Spell your name', pic: '', ask: 'How do you spell that?', ok: 'Thank you. Sign here.', needs: 'spell' }, {
        re: function () { return new RegExp('^\\W*' + her().toUpperCase().replace(/[^A-Z]/g, '').split('').join('[\\s.,-]*') + '\\W*$', 'i'); },
        hint: function () { return spelt(her()) + '.'; },
        no: function () { return [swapLetter(her(), 0) + '.', swapLetter(her(), 1) + '.', swapLetter(her(), 2) + '.']; } }),
      { id: 'change', label: 'Ask for change', pic: '', re: /\bcan\s+i\s+have\s+(some\s+)?change\b/i, ask: "Here's your card. Anything else?", ok: 'Of course. Five tens.', hint: 'Can I have change, please?', needs: 'change',
        no: ['I can have change, please?', 'Can have change, please?', 'Can I have changes, please?'] },
      bye('Victor', 'Thank you. Have a nice day.', 'Goodbye.')],
    post: [hi('Rose', 'Hello, love! Writing home?', 'Lovely.'),
      { id: 'stamp', label: 'Ask for a stamp', pic: '', re: /\bcan\s+i\s+have\s+a\s+stamp\b/i, ask: 'What can I do for you, love?', ok: 'A stamp. Where is it going?', hint: 'Can I have a stamp, please?', needs: 'stamp',
        no: ['I can have a stamp, please?', 'Can have a stamp, please?', 'Can I have a stamps, please?'] },
      { id: 'china', label: 'Say where it is going', pic: '', re: /\bto\s+china\b/i, ask: 'And where is it going, love?', ok: 'China! How lovely.', hint: 'To China, please.', needs: 'china',
        no: ['To Chinese, please.', 'From China, please.', 'In China, please.'] },
      { id: 'price', label: 'Ask how much it is', pic: '', re: HOW, ask: 'One stamp for China. There you go.', ok: 'Five yuan, love.', hint: 'How much is it?', needs: 'stamp',
        no: ['How much it is?', 'It is how much?', 'How much is?'] },
      thanks('Rose', "There you go. It'll be there next week.", 'Say hello to your mum!')],
    fountain: [hi('Finn', 'Hey! The new girl from the hotel!', 'Ha! Hello!'),
      myName("What's your name? I need it for my song.", 'Lovely name. That goes in the song.'),
      // day 8: she walks Daniel to the fountain (plans/story.md)
      { id: 'boyfriend', day: 8, label: 'Introduce Daniel to Finn', pic: '', re: /\bthis\s+is\s+my\s+boyfriend\b/i, ask: 'And who is this?', ok: 'Ah! The boyfriend! Hello, mate.', hint: 'This is my boyfriend.', needs: 'boyfriend',
        no: ['This is me boyfriend.', 'He is I boyfriend.', 'This my boyfriend.'] },
      meet("I'm Finn. I sing here every day.", 'Nice to meet you too!'),
      bye('Finn', 'This one is for you!', 'Bye! Come back tomorrow!')],
    chaa: [{ id: 'hi', label: 'Say good evening to Fai', pic: '🙋', re: /\b(good\s+evening|hello|hi)\b/i, ask: 'Good evening! Tonight you\'re the customer. Sit!', ok: "Here's the menu.", hint: 'Good evening!',
        no: ['Good morning!', 'Good night!', 'Bye!'] },
      { id: 'order', label: 'Order politely', pic: '', re: /\bi'?d\s+like\b|\bi\s+would\s+like\b/i, ask: 'What would you like?', ok: 'Very polite! Ms Grace taught you that.', hint: "I'd like a soup, please.", needs: 'want',
        no: ['I like a soup, please.', "I'd like one bowl soup, please.", 'Give me soup.'] },
      { id: 'good', label: 'Say it is delicious', pic: '', re: /\bit'?s\s+delicious\b|\bit\s+is\s+delicious\b|^\W*delicious\W*$/i, ask: 'How is it?', ok: 'Of course it is. My mother cooks.', hint: "It's delicious!", needs: 'delicious',
        no: ['It delicious!', 'Is delicious!', "It's full!"] },
      { id: 'bill', label: 'Ask for the bill', pic: '', re: /\bcan\s+i\s+have\s+the\s+bill\b/i, ask: 'More tea?', ok: 'Okay. One minute.', hint: 'Can I have the bill, please?', needs: 'bill',
        no: ['I want pay.', 'Can I have the bills, please?', 'How much money?'] },
      { id: 'pay', label: 'Pay in cash', pic: '', re: /^\W*cash(,?\s+please)?\W*$/i, ask: 'Card or cash?', ok: 'Cash. Good. No machine here!', hint: 'Cash, please.', needs: 'cash',
        no: ['Yes.', 'Money, please.', 'Cashes, please.'] }]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // People in the story who teach no lesson (plans/story.md, March, "The people"): stand-ins until their art and voices exist.
  var PEOPLE = {
    tom:    { name: 'Tom', voice: 'tom', role: 'a tourist at the hotel, lost all month (days 4, 6, 20, 29)', art: 'look-3', kokoro: 'am_michael' },
    anna:   { name: 'Anna', voice: 'anna', role: 'a tourist at the hotel, with Tom', art: 'passer-lily', kokoro: 'af_nova' },
    jin:    { name: 'Old Mr Jin', voice: 'jin', role: 'plays five in a row at the City Garden chess tables (fun break, day 5)', art: 'passer-lee', kokoro: 'bm_fable' },
    lau:    { name: 'Mr Lau', voice: 'mrlau', role: 'the landlord, downstairs (rent on days 10, 20 and 30)', art: 'clerk', kokoro: 'am_onyx' },
    mother: { name: "Daniel's mother", voice: 'mother', role: 'got her the trial with one phone call (the opening screen)', art: 'grandma', kokoro: 'bf_lily' }
  };

  // The 30 days (plans/levels.md, "March"). Three visits a day; the third ends with the talk. Day 1 is a Monday.
  // Rules (checked by checks/months.js): three different places a day, no place two days running, no place first two
  // days running; the bank and the post office are never visited on a Sunday (days 7, 14, 21, 28).
  var PLAN = [
    ['terminus', 'lobby', 'terrace'], ['home', 'chaa', 'library'], ['staff', 'lobby', 'bank'], ['terrace', 'home', 'terminus'],
    ['library', 'staff', 'lobby'], ['terrace', 'terminus', 'fountain'], ['library', 'staff', 'home'], ['terrace', 'terminus', 'fountain'],
    ['library', 'staff', 'lobby'], ['terrace', 'chaa', 'home'], ['bank', 'terminus', 'library'], ['terrace', 'lobby', 'post'],
    ['staff', 'library', 'home'], ['terrace', 'chaa', 'terminus'], ['home', 'library', 'lobby'], ['terrace', 'staff', 'terminus'],
    ['home', 'chaa', 'post'], ['library', 'staff', 'terrace'], ['lobby', 'bank', 'fountain'], ['terrace', 'terminus', 'home'],
    ['chaa', 'staff', 'library'], ['home', 'fountain', 'post'], ['bank', 'terrace', 'lobby'], ['home', 'post', 'chaa'],
    ['bank', 'terminus', 'terrace'], ['staff', 'library', 'lobby'], ['post', 'fountain', 'home'], ['terminus', 'chaa', 'staff'],
    ['lobby', 'library', 'home'], ['bank', 'fountain', 'terrace']];

  // The line of the day she says to him (plans/story.md, March, "His texts and the line of the day").
  var MISSIONS = ['Good evening!', 'My name is Chloe.', "I'd like a coffee, please.", 'Where is the station?', "Sorry, I don't understand.",
    'Go straight. Turn left.', "I'm fine, thank you.", 'This is my boyfriend.', 'Large or medium?', 'Can I have the bill, please?',
    'Card or cash?', 'Today is Friday.', 'I work on Tuesday.', 'See you tomorrow!', 'Tomorrow is Tuesday.',
    'Enjoy your dinner!', 'Again, please.', 'Slowly, please.', "Here's your change.", 'Cash, please.',
    'Where are you from?', "I'm from China.", 'A table for two, please.', "It's delicious!", 'Can I have Tuesday, please?',
    'I speak Chinese and English.', "I don't know.", 'See you on Tuesday.', 'I live in the city.', 'Card, please.'];
  // His morning text (lines.csv rows of format text, month 3, win over these): [what he says, her reply, word id].
  // Replies use only words she has by then. Changed from the story's drafts so she only answers with words she knows:
  // "Me too!" (12) and "I love you." (30) stay, "I don't know." (13) became "Sorry!" (noted in plans/03-march/march-build.md).
  var TEXTS = [
    ['Big day! Mum says Ms Grace is strict but fair. Smile!', 'Okay!', 'okay'],
    ['How was the hotel? Tell me tonight.', 'Okay!', 'okay'],
    ["Tonight I'm your customer. Be nice to me.", 'Okay!', 'okay'],
    ['I saw your tourists. At the ferry.', 'Sorry!', 'sorry'],
    ["Dinner at the fountain? I'll bring it.", 'Yes, please!', 'yes'],
    ["Finn has a new song. It's about you.", 'No!', 'no'],
    ['Are you free on Tuesday the 16th? Say yes.', 'Yes!', 'yes'],
    ["I'm choosing our table. By the lamp?", 'Yes, please!', 'yes'],
    ['Test tomorrow. Large or medium?', 'Large!', 'large'],
    ['Test day, and rent night. You can do it.', 'Thank you!', 'thankyou'],
    ['You got the uniform! Wear it home.', 'No!', 'no'],
    ["Four days to our dinner. I'm counting.", 'Me too!', 'yes'],
    ['The new roster is up today. Tuesday is ours, right?', 'Sorry!', 'sorry'],
    ["It's okay. Really. Can you ask her?", 'Sorry!', 'sorry'],
    ["I kept the booking. I'm coming anyway.", 'Thank you.', 'thankyou'],
    ["Twelve people tonight. You can do it. I'm at the lamp.", 'Okay.', 'okay'],
    ['New game tonight. I talk fast. You stop me.', 'Okay!', 'okay'],
    ['Say it to one guest today. Just one.', 'Okay.', 'okay'],
    ['Your bank card is here!', 'Yes!', 'yes'],
    ['She will talk fast today. You know what to say.', 'Thank you!', 'thankyou'],
    ['Rent paid, and she said "Good". Who are we?', 'Good!', 'good'],
    ['Write to your mum. Tell her about the job.', 'Okay!', 'okay'],
    ['You booked a table? You? In English?', 'Yes!', 'yes'],
    ["Dinner at Fai's tonight. He wants to hear everything.", 'Yes, please!', 'yes'],
    ['You work on Tuesday evening again. Ask Nora?', 'Okay!', 'okay'],
    ['Did you ask her?', 'Yes!', 'yes'],
    ['A letter came. From your mum. Call me.', 'Okay!', 'okay'],
    ['You said no to Ms Grace?!', 'Yes!', 'yes'],
    ['Tomorrow. Seven. Wear the glasses.', 'Okay!', 'glasses'],
    ["Table for two. Tonight. I won't be late.", 'I love you.', 'love']];

  // Where he waits each evening (ui/parts/pickup.js reads it as D.PICKUP; the spots are the `wait` maps in
  // places/central-square.js and places/market-lane.js; the nights are in plans/story.md, "His evening in March", and
  // their lines in curriculum/lines.csv, pickup-m3-d<day>). He is there every night. `with`: who stands beside him.
  var CS = 'central-square', ML = 'market-lane';
  var PICKUP = {
    1: { at: 'terminus', place: CS },
    2: { at: 'library', place: CS, hold: 'book' },
    3: { at: 'flat', place: ML, hold: 'napkin' },
    4: { at: 'ferry', place: CS, with: 'tom' },
    5: { at: 'fountain', place: CS, hold: 'takeaway' },
    6: { at: 'fountain', place: CS, with: 'finn' },
    7: { at: 'flat', place: ML, hold: 'letter' },
    8: { at: 'hotel', place: CS },
    9: { at: 'flat', place: ML, prop: 'bowls' },
    10: { at: 'laudoor', place: ML, hold: 'letter' },
    11: { at: 'bank', place: CS },
    12: { at: 'kiosk', place: CS, hold: 'book' },
    13: { at: 'flat', place: ML, hold: 'paper' },
    14: { at: 'staffdoor', place: CS },
    15: { at: 'flat', place: ML },
    16: { at: 'lamp', place: CS, prop: 'bowls' },
    17: { at: 'flat', place: ML },
    18: { at: 'terminus', place: CS },
    19: { at: 'cashmachine', place: CS },
    20: { at: 'laudoor', place: ML, hold: 'letter' },
    21: { at: 'garden', place: CS },
    22: { at: 'post', place: CS, hold: 'letter' },
    23: { at: 'desk', place: CS },
    24: { at: 'tea', place: ML, with: 'fai' },
    25: { at: 'lamp', place: CS },
    26: { at: 'fountain', place: CS, with: 'finn' },
    27: { at: 'stairs', place: ML, hold: 'letter' },
    28: { at: 'flat', place: ML, hold: 'paper' },
    29: { at: 'arcade', place: CS },
    30: { at: 'lamp', place: CS, prop: 'bowls' }
  };

  Levels.add(3, {
    name: 'March',
    story: 'Yes, yes, yes',
    place: 'central-square',       // where the month happens (game/places/central-square.js); home and Fai's stay in Market Lane
    home: 'market-lane',           // where the flat is: each day starts there (Places.first)
    weekday1: 1,                   // day 1 is a Monday (Levels.weekday)
    shops: SHOPS,
    people: PEOPLE,
    plan: PLAN,
    gift: { day: 30, shop: 'terrace' },   // the gold name badge from Ms Grace (plans/story.md); the uniform is hers on day 10
    // Rent (game/life/rent.js): ¥350 every ten days, no two more days (plans/economy.md); she pays on time every time.
    level: { objectiveLang: 'zh', money: 'yuan', moneySign: '¥', rent: { every: 10, amount: 350, landlord: 'Mr Lau' } },
    missions: MISSIONS,
    texts: TEXTS,
    pickup: PICKUP,
    ready: false
  });
})();

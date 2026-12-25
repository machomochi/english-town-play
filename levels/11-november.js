/* November: "A room for two" (plans/11-november/story.md, november-build.md). The Crossing, a grand station hotel in the snow where
   everybody changes trains. Daniel still has his label on, so the hotel checks him in as luggage. She has thirty days to fill a form
   with four stamps (bank, room, returns, the Manager), and everything she asks for must be polite. 30 days, one to three visits a day.
   Closed (ready: false) until its month is finished; open it for building with ?month=11.
   It only registers the month (Levels.add): nothing here changes DATA until November is the live month.
   What is where:
     the lessons                                       curriculum/lines/11-hotelbank.csv, 11-returns.csv, 11-places.csv
     why she goes there each day (go-m11-d<day>-<id>)  11-places.csv
     the evenings, nights, morning notes, Sunday calls 11-evening.csv
     the hotel, its people, her room                   places/the-crossing*.js
     the pop-ups and the Lobby telephone               life/the-crossing.js
     the jobs and fun breaks                           jobs/the-crossing.js
     what is in her bag, stamp by stamp                life/bag-things.js (its November rows; so no `bag` list here) */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var M = 11, PLACE = 'the-crossing', page = !!window.document;   // (the voice list reads this file without a page: tools/month-lines.js)
  function live() { return Levels.live() === M; }
  function save() { return (window.ET && ET.S && ET.S()) || null; }
  function today() { var S = save(); return Math.max(1, Math.min(30, (S && S.day | 0) || 1)); }

  /* ---------- the 30 days (november-build.md, section 3): day 1 is a Monday, the Fridays are 5, 12, 19 and 26 ----------
     The last place of a day ends with its talk. The same desk on two days running is on purpose: that is what forms are like. */
  var PLAN = ['cxplatform hotel', 'cxluggage cxhouse', 'cxhome hotel', 'cxdining hotel', 'cxoffice clinic', 'cxsquare hotel', 'cxswitch hotel', 'hotel bank', 'bank', 'bank hotel',
    'bank cxdining', 'clinic cxluggage', 'bank cxhome', 'hotel', 'clinic cxluggage', 'clinic cxhouse', 'cxhouse cxluggage', 'cxswitch clinic', 'cxoffice lumi', 'cxdining cxsquare',
    'lumi', 'lumi cxdining', 'lumi cxhome', 'lumi bank', 'lumi cxluggage', 'clinic cxswitch', 'cxhouse cxdining clinic', 'cxdining hotel cxluggage', 'cxoffice hotel bank', 'hotel cxluggage cxplatform']
    .map(function (d) { return d.split(' '); });
  var FIRST = {}; PLAN.forEach(function (d, i) { d.forEach(function (s) { FIRST[s] = FIRST[s] || i + 1; }); });

  // The new words, by the day and the place that teach them: all 64, each in an intro line of that place, never asked before that visit.
  var TEACH = [[1, 'hotel', 'reservation single checkin luggage blanket pillow could would'], [3, 'hotel', 'reception lobby checkout platform'], [4, 'hotel', 'included view airconditioner'],
    [5, 'cxoffice', 'available'], [5, 'clinic', 'appointment'], [6, 'hotel', 'porter suitcase passport'], [7, 'hotel', 'heating mind'], [8, 'hotel', 'double reserve'],
    [8, 'bank', 'fillin form account dollar information'], [9, 'bank', 'sign signature id email relationship'], [10, 'bank', 'copy'], [11, 'bank', 'exchange'],
    [12, 'clinic', 'cancel confirm possible'], [13, 'bank', 'deposit'], [15, 'clinic', 'hold'], [18, 'clinic', 'might'], [19, 'cxoffice', 'mean repeat explain'],
    [19, 'lumi', 'return keep refund'], [21, 'lumi', 'belong reason bring fit'], [22, 'lumi', 'if instead should'], [23, 'lumi', 'damaged missing turnon turnoff check'],
    [24, 'lumi', 'must send label'], [25, 'lumi', 'decide']];
  var MW = (D.MONTH_WORDS || {})[M], DAY = {}, AT = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; AT[w] = t[1]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { if (!DAY[w]) { DAY[w] = 1; AT[w] = s; (ORDER[s] = ORDER[s] || []).push(w); } }); });
    MW.order = ORDER;
    // a word with no picture card yet is taught by its sentence alone (no empty card on screen); as December does it
    var N = window.Speaker && Speaker.NOPIC; if (N) { Object.keys(MW.words).forEach(function (w) { if (MW.words[w].pic === false) { N[w] = 1; } }); }
  }
  // what a visit teaches: the place's words due by today that she doesn't know yet, eight at most (day 1 at the desk)
  function newWords(shop, S, day) { return (ORDER[shop] || []).filter(function (w) { return D.WORDS[w] && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 8); }
  function taught(w, day, visit) { return !DAY[w] || DAY[w] < day || (DAY[w] === day && PLAN[day - 1].indexOf(AT[w]) <= visit); }

  /* ---------- the first thing each person says when she comes in (js/alive.js, greet) ----------
     first: her first visit; on: the days when the story wants its own line; else one of the usual ones in turn. */
  function hello(id, first, usual, on) {
    on = Object.assign({}, on); on[FIRST[id]] = first;
    return Object.defineProperty({ first: first }, 'daily', { enumerable: true, get: function () {
      if (!window.ET) { return usual.concat(Object.keys(on).map(function (d) { return on[d]; })); }   // the voice tool wants every line
      var l = on[today()]; return l ? [l] : usual; } });
  }

  /* ---------- the evening talk at each place (only at the day's last one) ----------
     task(id, label, ask, [the answer on the button, other ways that count], ok, [near misses], when)
     when: { needs: word } waits for that word; { day: n } is asked on that day only; { on: [days] } is asked on those evenings only, so
     two evenings close together never ask the same thing. The near misses are the month's own slips. */
  var SHORT = { "i'm": "i(?:'?m| am)", "it's": "it(?:'?s| is)", "he's": "he(?:'?s| is)", "she's": "she(?:'?s| is)", "that's": "that(?:'?s| is)", "what's": "what(?:'?s| is)", "you're": "you(?:'?re| are)", "we're": "we(?:'?re| are)",
    "i'll": "i(?:'?ll| will)", "i'd": "i(?:'?d| would)", "don't": "do(?:n'?t| not)", "isn't": "is(?:n'?t| not)", "can't": "can(?:'?t|not| not)", "aren't": "are(?:n'?t| not)" };
  function said(list) {
    return new RegExp('^\\W*(?:' + list.map(function (t) {
      return t.toLowerCase().replace(/[^a-z' ]+/g, ' ').trim().split(/\s+/).map(function (w) { return SHORT[w] || w; }).join('\\W+');
    }).join('|') + ')\\W*$', 'i');
  }
  function task(id, label, ask, ways, ok, no, when) {
    var t = Object.assign({ id: id, label: label, pic: '', re: said(ways), ask: ask, ok: ok, hint: ways[0], no: no, say: ways.slice(1) }, when);
    if (t.on) { Object.defineProperty(t, 'day', { enumerable: true, get: function () { var d = today(); return t.on.indexOf(d) >= 0 ? d : t.on[0]; } }); }
    return t;
  }
  // yes: he offers her something and she takes it
  function thanks(who, ask, ok, yes) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, ask: ask, ok: ok, hint: yes ? 'Thank you!' : 'No, thank you!', no: yes ? ['Thanks you!', 'Thank for you!'] : ['No, thanks you!', 'No, thank for you!'] }; }
  function bye(who, ask, hint, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '', re: /\b(bye|goodbye|good\s*night|see\s+you)\b(?!\s*s)/i, ask: ask, ok: ok, hint: hint, no: ['Good morning!', 'Nice to meet you!'] }; }

  var TALK = {
    hotel: [
      task('room', 'Say what you think of your room', "And how do you like your room, madam? Be honest. It can't hear you.", ["It's small, but the view is lovely.", 'The view is lovely.', "It's small.", "It's lovely."], "I'll tell the view, madam. It works very hard.",
        ["It small, but the view is lovely.", "It's small, but the view very lovely."], { needs: 'view', on: [4] }),
      task('wake', 'Ask Ms Carter to wake you up', 'When should we wake you tomorrow, madam? We have a bell, and a man with a trumpet.', ['Could you wake me up at seven, please?', 'Could you wake me at seven, please?', 'At seven, please.', 'Seven, please.'], 'At seven. I\'ll send the bell. The man with the trumpet needs to practise.',
        ['Could you wake up me at seven, please?', 'Could you to wake me up at seven, please?'], { needs: 'could', on: [3, 10] }),
      task('wedding', "Say you don't mind the noise", "There's a small wedding under your window tonight. Do you mind the noise?", ["No, I don't mind. I like weddings.", "No, I don't mind.", "I don't mind.", 'Not at all.'], "How kind, madam. He's from 1102, and she's from 1937. The mothers are very confused.",
        ["Yes, I don't mind. I like weddings.", "No, I'm not mind. I like weddings."], { needs: 'mind', on: [7] }),
      task('table', 'Say which table you would like', 'Dinner is at eight, madam. Would you like a table by the fire?', ["I'd like a table by the window, please.", 'A table by the window, please.', 'By the window, please.'], 'By the window. The snow is very good tonight. It never repeats itself.',
        ['I very like a table by the window, please.', "I'd like to a table by the window, please."], { needs: 'would', on: [1, 6, 14] }),
      task('way', 'Ask the way to the luggage room', 'You look lost already, madam. Where would you like to go?', ['How do I get to the luggage room, please?', 'How do I get to the luggage room?', 'Where is the luggage room, please?', 'Where is the luggage room?', 'Which way is the luggage room?', 'Could you tell me where the luggage room is?'], 'Down the stairs, madam. When you hear a harp, stop.',
        ['How I get to the luggage room, please?', 'How do I get the luggage room, please?'], { day: 1 }),
      task('stamps', 'Tell Ms Carter about your stamps', 'How many stamps do you have now, madam?', ["None yet, but I'm going to get all four.", "None, but I'm going to get all four.", 'None yet.', "I'm going to get all four."], "That's what the king said, madam. He's still in room nine.",
        ['None yet, but I going to get all four.', "None yet, but I'm going to get all the four."], { day: 3 }),
      task('start', 'Say when you start work', 'The cook told everybody about his new waitress. When do you start, madam?', ['I start tomorrow at six in the morning.', 'I start tomorrow at six.', 'Tomorrow at six.', 'Tomorrow morning at six.', 'At six in the morning.'], 'At six! Then please walk softly, madam. The duke sleeps until four.',
        ['I start tomorrow in six at the morning.', 'I starting tomorrow at six in the morning.'], { day: 4 }),
      task('forms', 'Say how many forms are finished', 'Eleven guests, madam! How many forms are finished?', ['Ten. The horse ate the last one.', 'Ten.', 'Ten of them.', 'The horse ate the last one.'], "Again! ...I'll give him the one with the hay on it.",
        ['Ten. The horse eated the last one.', 'Ten. The horse was ate the last one.'], { day: 6 }),
      task('mum', 'Tell Ms Carter about your mum', "I couldn't hear your mother, madam. I was standing very near, but I couldn't. Is she well?", ["She's fine, but she worries about me.", "She's fine.", "Yes, she's fine.", 'She worries about me.'], "Mothers do, madam. Mine still sends me socks.",
        ["She's fine, but she worry about me.", "She fine, but she worries about me."], { day: 7 }),
      task('copies', 'Say where the copy is going', 'Two copies, madam, and still warm. What are you going to do with them?', ["I'm going to take one to the bank tomorrow.", "I'm going to take one to the bank.", "I'll take one to the bank tomorrow.", 'One is for the bank.'], "Keep it flat, madam. The bank doesn't like corners.",
        ['I going to take one to the bank tomorrow.', "I'm going to take one to bank tomorrow."], { day: 10 }),
      task('second', 'Ask for a second key', "Here's your new key, madam. It's the same number, but it's a much wider door.", ['Could I have a second key, please?', 'Could I have a second key?', 'Could I have another key, please?', 'Could I have two keys, please?'], "For the luggage, madam? ...I'll put it in the small lift. I didn't see anything.",
        ['Could I have second key, please?', 'Could I to have a second key, please?'], { day: 14 }),
      thanks('Ms Carter', 'Is there anything else I can do for you, madam?', "You're very welcome, madam. I practise that sentence every morning."),
      bye('Ms Carter', "Then I'll go back to my keys, madam. They get lonely.", 'Goodbye, Ms Carter!', 'Goodbye, madam. The lift is awake again.')],
    bank: [
      task('pen', "Tell Mr Penny about his pen", 'Is the pen all right, madam? It\'s older than the bank.', ["It's beautiful, but it's very heavy.", "It's beautiful.", "It's very heavy.", "It's heavy."], "Yes. It's full of history, and a little ink.",
        ["It beautiful, but it's very heavy.", "It's beautiful, but it very heavy."], { on: [8, 29] }),
      task('close', 'Ask Mr Penny when he closes', 'I can see a question on your face, madam. Is it a small one?', ['What time do you close today?', 'What time do you close?', 'When do you close today?', 'When do you close?'], 'At five, madam. Then I count until six, and I leave the door open. I like visitors.',
        ['What time you close today?', 'What time are you close today?'], { on: [8, 24] }),
      task('count', 'Ask Mr Penny to start again', 'I counted to nine thousand this morning, madam. And then somebody said hello.', ["I'm sorry. Could you start again?", "Sorry. Could you start again?", 'Could you start again?', 'Could you count them again?'], 'With pleasure, madam. One. Two. Three. ...I love this part.',
        ["I'm sorry. Could you to start again?", 'I sorry. Could you start again?'], { needs: 'could', on: [9, 29] }),
      task('stop', "Say you'll come back tomorrow", 'Page three took us the whole morning, madam. Shall we stop here?', ["Yes. I'll come back tomorrow.", "I'll come back tomorrow.", 'Yes, please.', "Yes. I'll be back tomorrow."], 'Bring your passport, madam, and a sandwich. Tomorrow is the long part.',
        ["Yes. I'll coming back tomorrow.", "Yes. I'll come back in tomorrow."], { day: 8 }),
      task('for', 'Say what the money is for', 'And what is it all for, madam? A castle? A camel?', ["It's for a bigger room.", 'For a bigger room.', 'A bigger room.', "It's for a double room."], "How sensible. A room never runs away. I can't say that about camels.",
        ['It for a bigger room.', "It's for a more bigger room."], { day: 9 }),
      task('king', 'Tell Mr Penny about the king', 'A parcel for a king! What was he like, madam?', ['He was kind, but he talked too much.', 'He was kind.', 'He talked too much.'], "Kings do, madam. Nobody ever tells them to stop.",
        ['He was kind, but he talked too many.', 'He is was kind, but he talked too much.'], { day: 24 }),
      task('dollar', 'Tell Mr Penny about the last dollar', "One dollar, all alone in there. Shall I tell it anything from you, madam?", ["Tell it I'll come back.", "Please tell it I'll come back.", "I'll come back."], "I'll tell it tonight, madam, when the others are asleep.",
        ["Say it I'll come back.", "Tell to it I'll come back."], { day: 29 }),
      thanks('Mr Penny', 'Was there anything else, madam? Take your time. I have all of it.', 'Thank you, madam. You have very honest coins.'),
      bye('Mr Penny', "I'll walk you to the door. It's only nine steps. I counted.", 'Goodbye, Mr Penny!', 'Goodbye, madam. Nine. I was right.')],
    lumi: [
      task('tea', 'Take a little tea', "There's tea in the pot, dear. It's been there since Monday. How much would you like?", ['Just a little, please.', 'A little, please.', 'Only a little, please.', 'Just a little.'], "Brave girl. The last one asked for a lot, and we had to call the doctor.",
        ['Just a few, please.', 'Just little, please.'], { on: [19] }),
      task('job', 'Ask Pat about her job', 'Nobody asks about me, dear. They only ask about their umbrellas.', ['Do you like your job, Pat?', 'Do you like your job?', 'How are you, Pat?', 'How are you?'], "I love it, dear. Don't tell the umbrellas.",
        ['Are you like your job, Pat?', 'Do you like you job, Pat?'], { on: [21] }),
      task('eleven', "Ask if eleven is all right", "So I'll keep Sunday for you. What time is good, dear?", ["Is eleven o'clock all right?", "Eleven o'clock, please.", 'Is eleven all right?', 'At eleven, please.'], "Eleven is perfect. The 1851 people come at ten, and they cry until quarter to.",
        ["Is eleven o'clock is all right?", "Does eleven o'clock all right?"], { day: 19 }),
      task('lighter', 'Say how you feel now', 'One world is home again. Does your bag feel lighter, dear?', ['Yes, and I feel lighter, too.', 'Yes, it does.', 'I feel lighter, too.', 'Yes, and I feel better, too.'], "It's always like that. They come in with bags, and they go out dancing.",
        ['Yes, and I feel more lighter, too.', "Yes, and I'm feel lighter, too."], { day: 21 }),
      thanks('Pat', 'Is there anything else in there, dear? A clock? A cow?', 'That\'s two thank yous this week. I\'ll need a bigger book.'),
      bye('Pat', 'Mind the crown on your way out, dear. It rolls.', 'Bye, Pat! See you soon!', "Bye, dear. If you find a left shoe, it's mine.")],
    clinic: [
      task('book', 'Ask to look inside the book', 'You\'re looking at my book, madam. Everybody looks. Nobody asks.', ['Could I look inside, please?', 'Could I look inside?', 'Could I see it, please?', 'Can I look inside, please?'], 'Inside? ...One page, madam. With clean hands, and no breathing.',
        ['Could I to look inside, please?', 'Could I looking inside, please?'], { on: [5] }),
      task('cookie', 'Offer the secretary a cookie', "I haven't eaten since Wednesday, madam. Lunch didn't have an appointment.", ['Would you like a cookie?', 'Would you like some cookies?', 'Would you like my cookie?', 'Do you want a cookie?'], 'Now? Just like that? ...Yes. Quickly.',
        ['Would you like to a cookie?', 'Are you like a cookie?'], { on: [27] }),
      task('stand', "Say you don't need a chair", 'The chairs all have appointments, madam. I can only offer you the floor.', ["That's fine. I can stand.", "That's fine.", 'I can stand.', "It's fine. I can stand."], "You're so easy, madam. The duke sat on the pirate.",
        ["That's fine. I can to stand.", 'That fine. I can stand.'], { on: [5] }),
      task('write', 'Ask him to write it down', 'So, Friday the twelfth, madam. Would you like me to write that down for you?', ["Yes, please. I don't want to forget it.", 'Yes, please.', "I don't want to forget it."], 'Here. I wrote "Friday" three times. It helps.',
        ["Yes, please. I don't want forget it.", "Yes, please. I'm don't want to forget it."], { day: 5 }),
      task('happy', "Say why you're smiling", "I can hear you smiling, madam. Nobody smiles on this line. What happened?", ["I'm going to meet her tomorrow!", "I'm going to see her tomorrow!", "I'm going to meet the Manager tomorrow!"], "Tomorrow, at three. I'm nervous for you, madam. I'm going to wear my other tie.",
        ['I going to meet her tomorrow!', "I'm going to meet she tomorrow!"], { day: 18 }),
      task('tonight', 'Tell him your plan for tonight', "It's very quiet on a Saturday. What are you going to do tonight, madam?", ["I'm going to visit my boyfriend.", "I'll visit my boyfriend.", 'Visit my boyfriend.', "I'm going to see my boyfriend."], 'Every evening, and never with an appointment. I think that\'s very brave, madam.',
        ["I'm going to visit to my boyfriend.", 'I going to visit my boyfriend.'], { day: 27 }),
      thanks('the secretary', 'Is there anything else, madam? I have a very small box here for "anything else".', "No? ...I'll write that down. It's the nicest thing in there."),
      bye('the secretary', "The phone is going to ring now, madam. It always knows.", 'Goodbye! Good luck!', 'Goodbye, madam. ...You see? It rang.')],
    cxhouse: [
      task('fold', 'Ask Mrs Fong to show you', 'Take that end of the sheet, dear. No, the other end. Do you know how to fold it?', ['Could you show me, please?', 'Could you show me?', 'No. Could you show me, please?', 'Can you show me, please?'], 'Corner to corner, dear. Like a letter, but for a giant.',
        ['Could you show to me, please?', 'Could you to show me, please?'], { on: [2] }),
      task('biscuit', 'Take a biscuit from the towel box', 'I keep my biscuits in the towel box, dear. Nobody looks there. Would you like one?', ['Yes, please. They smell so good.', 'Yes, please.', 'They smell so good.'], "That's the towels, dear. The biscuits don't smell of anything.",
        ['Yes, please. They smells so good.', "Yes, please. They're smell so good."], { on: [16] }),
      task('message', 'Send Daniel a message', "I'm taking the pillow down now. Shall I tell him anything, dear?", ['Please tell him I miss him.', 'Tell him I miss him.', 'I miss him.', 'Yes. Please tell him I miss him.'], "I'm not crying, dear. I'm only washing my eyes.",
        ["Please say him I miss him.", "Please tell him I'm miss him."], { day: 2 }),
      task('you', 'Tell Mrs Fong who looks after you', 'You look after him, and the doctor looks after him. But who looks after you, dear?', ['You do, Mrs Fong.', 'You do.', 'You look after me.', 'You, Mrs Fong.'], "Don't say things like that near clean sheets, dear.",
        ['You are, Mrs Fong.', 'You does, Mrs Fong.'], { day: 16 }),
      thanks('Mrs Fong', "Do you need anything else, dear? A towel? A duke? I've got one of each.", 'Listen to her! So polite. I\'m going to tell the fifth floor.'),
      bye('Mrs Fong', 'Off you go, dear, before I start another story.', 'Bye, Mrs Fong! Sleep well!', 'Sleep? In a hotel? What an idea, dear.')],
    cxdining: [
      task('soup', "Ask what's in the soup", "Everybody asks me one question about the soup, miss. Everybody. Go on.", ["What's in the soup today?", "What's in the soup?", "What's in it?", "What's in it today?"], "I can't tell you. ...Cabbage. It's only cabbage.",
        ['What in the soup today?', "What's in the soup is today?"], { on: [11] }),
      task('full', "Say you're full", "One more dumpling, miss? It's very small. It's nearly sad.", ["No, thank you. I'm really full.", "No, thank you. I'm full.", "I'm full.", "I'm really full."], 'Full! Then put it in your pocket. It likes pockets.',
        ['No, thank you. I really full.', "Yes, thank you. I'm not hungry really."], { on: [22] }),
      task('shifts', 'Tell the cook when you will be here', "Breakfast and lunch, miss. That's a long day for two short legs. Can you do it?", ["Yes. I'll be here at six.", "I'll be here at six.", 'Yes, I can.', 'Yes. I can do it.'], "At six! Bring both feet, miss. You're going to need them.",
        ["Yes. I'll here at six.", "Yes. I'll be here in six."], { day: 11 }),
      task('potatoes', 'Say how many potatoes', "So how many potatoes, miss? I trust you with my soup. I don't trust the soup.", ['You should put in two big ones.', 'Two big ones.', 'Two.', 'You should put in two.'], 'Two big ones! One for the salt, and one for my grandmother.',
        ['You should to put in two big ones.', 'You should put in two big one.'], { day: 22 }),
      thanks('the cook', 'Anything else, miss? Bread? A spoon? Advice?', "No? Good. I only had one spoon."),
      bye('the cook', 'Go, go! Your noodles are getting cold, and so is your luggage.', 'Bye! See you in the morning!', "See you at six, miss! Wake the eggs up when you come in.")],
    cxluggage: [
      task('box', "Ask what's in the box", 'That box over there sneezed this morning, miss. I said bless you.', ["What's in that box?", "What's in it?", "What's in the box?"], 'It says "books", miss. I\'m not going to open it. Would you?',
        ["What's in that box is?", 'What in that box?'], { on: [15] }),
      task('help', 'Offer Hal some help', 'Twelve trunks to the third floor, miss, and the lift only speaks French today.', ['Could I help you with them?', 'Could I help you?', 'Can I help you with them?', 'Can I help you?', 'Do you need some help?', 'Do you need any help?', 'Would you like some help?'], "You're a guest, miss. ...But you could say something nice to the lift.",
        ['Could I to help you with them?', 'Could I help you with they?'], { on: [12, 25] }),
      task('best', "Ask about Hal's favourite", 'I know every bag in this room by name, miss.', ['Which one do you like best?', 'Which one is your favourite?', 'Which one do you like?'], "The small brown one, miss. It never complains. Please don't tell the others.",
        ['Which one you like best?', 'Which one do you like more best?'], { on: [17] }),
      task('porter', 'Say something nice to Hal', "My mother wanted a dentist, miss. I carried her bags to the train, and I never went home.", ["You're a very good porter.", "You're a good porter.", "You're a great porter.", "You're the best porter."], "Thank you, miss. ...I'm going to walk up the stairs a little taller now.",
        ["You're very good porter.", 'You a very good porter.'], { needs: 'porter', on: [28] }),
      task('friday', 'Send Daniel the news', "He's going to ask about your appointment, miss. What should I tell him?", ['Tell him I have a new one on Friday.', 'I have a new one on Friday.', 'Please tell him I have a new one on Friday.'], "Another Friday. I'll tell him slowly, miss, and I'll bring a cookie.",
        ['Say him I have a new one on Friday.', 'Tell him I have a new one in Friday.'], { day: 12 }),
      task('eight', 'Ask Hal to wake Daniel', 'The doctor is at nine, miss. Should I wake him up?', ['Yes, please. Wake him up at eight.', 'Yes, please. Could you wake him up at eight?', 'Yes, please.', 'At eight, please.', 'Wake him up at eight, please.'], "At eight, miss. I'll ask the harp for something soft.",
        ['Yes, please. Wake up him at eight.', 'Yes, please. Wake him up in eight.'], { day: 15 }),
      task('secret', 'Keep the secret', 'The rule book wants a name, miss. It says, "Who touched the red wheel?" What should I write?', ['Could you write "nobody", please?', 'Write "nobody", please.', 'Could you write nobody?', 'Nobody.', 'Write nobody.'], '"Nobody." Good. Nobody has very kind hands, miss.',
        ['Could you to write "nobody", please?', 'Could you write "anybody", please?'], { day: 17 }),
      task('sad', 'Tell Hal how you feel', "It's in my hat now, miss, and I'm walking very straight. Are you all right?", ["I'm a little sad, but it was right.", "I'm a little sad.", "I'm all right.", 'It was right.'], 'The right things are always the heavy ones, miss. I carry them every day.',
        ["I'm a little sad, but it right.", "I'm little sad, but it was right."], { day: 25 }),
      task('angry', "Tell Hal you aren't angry", "I have to go and get my cart now. You're not angry with me, miss?", ["No, I'm not. It's your job.", "No, I'm not.", "I'm not angry.", "No, I'm not angry."], "I wish it wasn't, miss. I'll push it very, very slowly.",
        ["Yes, I'm not. It's your job.", "No, I don't. It's your job."], { day: 28 }),
      thanks('Hal', 'Can I carry anything for you, miss? Anything at all?', "It's a pleasure, miss. It's nice to hold nothing for a minute."),
      bye('Hal', 'Mind the third stair, miss. It moves.', 'Bye, Hal! See you later!', "Goodbye, miss. I'll tell him you were smiling.")],
    cxhome: [
      task('quiet', "Ask if it's always quiet", "You're first in line, madam. You're also last.", ['Is it always so quiet here?', 'Is it always quiet here?', 'Is it always so quiet?', 'Is it always this quiet?'], 'Only on weekdays, madam. At weekends nobody comes at all.',
        ['Is always it so quiet here?', 'Is it always so quietly here?'], { on: [23] }),
      task('hold', 'Ask to hold the stamp', "Most people just look at the stamp, madam. It's a handsome stamp, isn't it?", ['Yes, it is. Could I hold it?', 'It is. Could I hold it?', 'Yes, it is.', 'Could I hold it?', 'Could I hold it, please?'], "Hold it? ...With two hands, madam. And please don't press. It gets excited.",
        ['Yes, it is. Could I holding it?', 'Yes, it does. Could I hold it?'], { on: [13] }),
      task('cat', "Say it isn't your cat", 'Three empty boxes, one stamp and a cat. Is this your cat on my form, madam?', ["No, it isn't mine.", "No, it isn't.", "No, it's not mine.", "It isn't mine."], "It isn't mine, either. It's here every day, and it never has a form.",
        ["No, it isn't my.", "Yes, it isn't mine."], { day: 13 }),
      task('stay', 'Say you still want to go home', "Some guests get all four stamps, and then they don't want to leave. Do you still want to go home?", ['Yes, I do. I miss my street.', 'Yes, I do.', 'Yes, I do. I miss my home.', 'I miss my street.'], "Good. That's what a window likes to hear, madam.",
        ['Yes, I want. I miss my street.', "Yes, I do. I'm miss my street."], { day: 23 }),
      thanks('the clerk', 'Is there anything else, madam? I have forms for almost everything.', "You're welcome, madam. There's a form for that, too, but I'll let you go."),
      bye('the clerk', "The window is going to close for lunch, madam. It's very strict.", 'Goodbye! See you again!', 'Goodbye, madam. Next, please! ...Nobody. Lovely.')],
    cxsquare: [
      task('poem', "Ask about Old Li's new poem", "I finished a poem, miss. It's about a train. They're all about a train.", ['Is it a happy one?', 'Is it a happy poem?', 'Is it happy?', 'Is it a sad one?'], 'It was, miss. Then I read it again.',
        ['Is it happy one?', 'Does it a happy one?']),
      task('umbrella', 'Offer Old Li your umbrella', 'My hat is full of snow, miss. I think somebody is building a snowman, and I think it\'s me.', ['Would you like my umbrella?', 'Do you want my umbrella?', 'You can have my umbrella.', 'Would you like an umbrella?'], 'No, thank you, miss. The snow and I are having a conversation.',
        ['Would you like to my umbrella?', 'Are you like my umbrella?']),
      task('dance', "Say if you're nervous", 'The music starts at seven, miss. Are you nervous?', ['A little. He might step on my feet.', 'A little.', 'He might step on my feet.', 'Yes, a little.'], 'Good. A dance with no accidents is only walking.',
        ['A little. He might to step on my feet.', 'A little. He might steps on my feet.'], { day: 20 }),
      thanks('Old Li', "You can have half of my bench, miss. It's the dry half.", "You're welcome, miss. The bench is happy, too. It told me.", true),
      bye('Old Li', 'Go in, miss. Your ears are the colour of wine.', 'Bye, Old Li! Stay warm!', "Goodbye, miss. If you see my train, don't tell it I'm here.")],
    cxswitch: [
      task('learned', 'Tell Lily where you learned it', 'You sit so nicely at my board now, Chloe. Where did you learn that?', ['I learned it from you.', 'From you.', 'From you, Lily.', 'I learned from you.'], 'From me? ...People usually only learn phone numbers from me.',
        ['I learned it of you.', 'I was learned it from you.']),
      task('line', 'Ask Lily to call Daniel', 'I have one free line. Would you like to say good night to somebody?', ['Yes. Could you call the luggage room?', 'Could you call the luggage room?', 'Yes, please.', 'Could you call Daniel, please?', 'Yes. Could you call the luggage room, please?'], "I already did, Chloe. He's on line four, and he's humming.",
        ['Yes. Could you call to the luggage room?', 'Yes. Could you calling the luggage room?']),
      task('fast', 'Say why you missed her', 'Did we really try every century, Chloe? My fingers are asleep.', ["Yes, but she's faster than us.", "She's faster than us.", "Yes. She's faster than us.", 'Yes, we did.'], 'Faster than my cables! But everybody sits down somewhere, Chloe. Even her.',
        ["Yes, but she's more faster than us.", 'Yes, but she faster than us.'], { day: 26 }),
      thanks('Lily', 'Anything else, Chloe? I could try the moon. Somebody always picks up.', 'Any time! Well, not at noon. At noon everybody calls everybody.'),
      bye('Lily', "That's 1862 again. I have to take this, he's so happy.", 'Bye, Lily! Talk to you soon!', "Bye, Chloe! ...Hello, 1862! No, you hang up!")],
    cxplatform: [
      task('best', 'Say what you liked best here', 'Thirty nights, miss. What did you like best?', ['The people. Everybody was so kind.', 'The people.', 'Everybody was so kind.', 'I liked the people.'], "Everybody says the soup, miss. You're the first one who says the people.",
        ['The people. Everybody were so kind.', 'The peoples. Everybody was so kind.']),
      task('seats', "Say you don't mind the seats", "I'm afraid the seats look back, miss, not forward. Do you mind?", ["No, we don't mind at all.", "No, we don't mind.", "We don't mind at all.", "No, I don't mind.", 'Not at all.'], 'Good. You can wave for longer that way.',
        ["Yes, we don't mind at all.", 'No, we not mind at all.']),
      task('ready', "Say you're ready", "That's everything, miss. Are you two ready?", ["Yes. We're ready to go home.", "We're ready to go home.", "Yes, we're ready.", "Yes. We're ready."], "Then I only have two words left, miss. And I say them very loudly.",
        ['Yes. We ready to go home.', "Yes. We're ready go home."], { day: 30 }),
      thanks('the Conductor', 'Is anybody carrying anything for you, miss?', 'My pleasure, miss. No label on you, and none on him. I checked twice.'),
      bye('the Conductor', "Go and say goodbye to the snow, miss. It came every day for you.", 'Goodbye! And thank you!', "I don't say goodbye, miss. I say all aboard.")],
    // never the last stop of a day (she leaves before you can say goodbye); this is only for the day the plan changes
    cxoffice: [
      task('again', 'Ask the Manager to say it again', "Thirty seconds, and then I have a king. What is it?", ['Could you say that again, please?', 'Could you repeat that, please?', 'Could you say that again?'], 'Thirty seconds. Twenty now. You see how it works.',
        ['Could you say again that, please?', 'Could you to say that again, please?'], { needs: 'could' }),
      thanks('the Manager', 'Is that all? Nobody ever says that is all.', "Hm. That was only two words. I like two words."),
      bye('the Manager', "I'm late, and it's your fault. No, it's Friday's fault.", 'Goodbye! Have a good trip!', 'Goodbye. ...Nobody ever says "have a good trip".')]
  };

  /* ---------- the places: every one has its own keeper this month, so only November's lines play there (formats/lessons.js, ownKeeper) ---------- */
  // art: the person's walking sheet; who they are and how they look: places/the-crossing-people.js. goWord: the small picture on Today's list
  function place(id, o) { return Object.assign({ own: true, icon: 'house', words: [], games: ['listen', 'match', 'catch', 'spell'], talk: TALK[id], goPic: '' }, o); }
  var SHOPS = {
    hotel:      place('hotel', { name: 'RECEPTION', title: 'Reception', npc: 'Ms Carter', voice: 'cxcarter', art: 'cxcarter', go: 'Go to reception. Ms Carter is at the desk.', goWord: 'key',
      hello: hello('hotel', 'Good evening, madam. Every train stops here, and nobody means to stay.', ['Good morning, madam. How can I help you?', 'Good morning, madam. Mind the suit of armour.', 'Good morning, madam. The clocks say hello. All five of them.'],
        { 3: 'Good morning, madam. You look like a person with a new form.', 6: "Good morning, madam! I'm so glad it's you. The lobby is full of knights.", 7: 'Good morning, madam. It was a cold night, I think.', 10: 'Come in, madam. Is that snow on you, or is it paper?',
          14: "Good morning, madam! It's the fourteenth. I put on my good shoes.", 28: 'Good morning, madam. I was hoping to see you first.', 29: 'Good morning, madam. Make way, everybody, please!', 30: "Good evening, madam. I practised this one, because it's the last." }) }),
    bank:       place('bank', { name: 'BANK OF ALL TIMES', title: 'The Bank of All Times', icon: 'shop', npc: 'Mr Penny', voice: 'cxpenny', art: 'cxpenny', go: 'Go to the Bank of All Times. Mr Penny is counting.', goWord: 'coin',
      hello: hello('bank', 'Please come in, madam. Quietly. The money is resting.', ['Good morning, madam. I just finished counting. I think.', 'Ah, madam. Come in, and bring the sun with you.'],
        { 9: "Good morning, madam. Eleven thousand and two. Now, where was I?", 10: 'Ah, madam. Please sit down. I have something small and sad to tell you.', 11: 'Good morning, madam! Is that a nice flat piece of paper? Is it for me?', 13: 'Good morning, madam. I heard you from the door.', 24: 'Good morning, madam. The post desk is in here today. It was cold outside.', 29: 'Come in, madam. I polished the little bird for you.' }) }),
    lumi:       place('lumi', { name: 'RETURNS', title: 'The Returns Desk', icon: 'shop', npc: 'Pat', voice: 'cxpat', art: 'cxpat', go: 'Go to the Returns Desk. Pat has a very big book.', goWord: 'return',
      hello: hello('lumi', "Come in, dear. Whatever it is, I've seen a bigger one.", ['There you are, dear. What have you got for me today?', 'Come in, dear. Put your bag here, and breathe.'],
        { 23: "Come in, dear. You're dripping. No, that's the umbrella.", 24: 'Come in, dear. That bag looks heavy today.', 25: 'Come in, dear. I put the kettle on. I had a feeling.' }) }),
    clinic:     place('clinic', { name: 'APPOINTMENTS', title: 'The appointment desk', icon: 'book', npc: 'The secretary', voice: 'cxsec', art: 'cxsec', go: 'Go to the appointment desk. The secretary has the book.', goWord: 'appointment',
      hello: hello('clinic', 'Good morning, madam. Do you have an appointment to make an appointment?', ['Good morning, madam. Please sit. Not on that one.', 'Good morning, madam. The book is listening.'],
        { 12: 'Oh. Madam. Oh dear. It really is Friday, isn\'t it?', 15: 'Good morning, madam. You look worried. Is it Friday again?', 16: 'Good morning, madam. The doctor is ready, and so is her cold spoon.', 18: 'Good morning. Please speak clearly. This phone is very old.', 26: "Madam. Please don't look at me like that.", 27: "Madam? It's Saturday. I'm not even here." }) }),
    cxoffice:   place('cxoffice', { name: "THE MANAGER'S OFFICE", title: "The Manager's office", npc: 'The Manager', voice: 'cxmanager', art: 'cxmanager', go: "Go to the Manager's office, on the top floor.", goWord: 'clock',
      hello: hello('cxoffice', 'No. Yes. Later. And who are you?', ['Walk with me. Faster.'], { 19: 'Two minutes. The clock started when you knocked.', 29: 'This egg is perfect. Four minutes, exactly. Who brought it?' }) }),
    cxplatform: place('cxplatform', { name: 'PLATFORM 2', title: 'Platform 2', npc: 'The Conductor', voice: 'cxwong', art: 'sw-conductor', go: 'Go to platform two. The Conductor is there.', goWord: 'platform',
      hello: hello('cxplatform', 'Mind the gap, miss. It goes all the way down to 1102.', ['Good evening, miss. Nothing is on time, and everything is beautiful.'], { 30: 'Good evening, miss! Your train is early. It never does that.' }) }),
    cxhome:     place('cxhome', { name: 'GOING HOME', title: 'The Going Home window', npc: 'The clerk', voice: 'cxclerk', art: 'cxclerk', go: 'Go to the Going Home window in the lobby.', goWord: 'window',
      hello: hello('cxhome', 'Number forty, please! ...Is anybody number forty?', ['Good morning, madam. Do you have a number?'], { 13: "Come closer, madam. I think I can smell ink.", 23: 'Good morning, madam. I opened the window early today. I had a feeling.' }) }),
    cxluggage:  place('cxluggage', { name: 'LUGGAGE ROOM', title: 'The luggage room', icon: 'bag', npc: 'Hal', voice: 'cxhal', art: 'cxhal', go: 'Go down to the luggage room. Hal is there.', goWord: 'bag',
      hello: hello('cxluggage', "Hello, miss. You're the first guest who came down here on purpose.", ['Good afternoon, miss. Mind the harp.', 'There you are, miss. He combed his hair.'],
        { 12: 'Miss! I was just coming up to find you.', 15: 'Come in, miss, and close the door quickly, please.', 17: 'Miss, touch that wall! Go on, touch it!', 25: 'Good afternoon, miss. I polished my best box for today.', 28: 'Miss. ...I was counting the stairs again.', 30: 'Good evening, miss! Look at all this nothing!' }) }),
    cxhouse:    place('cxhouse', { name: 'THE LINEN ROOM', title: 'The linen room', npc: 'Mrs Fong', voice: 'cxfong', art: 'cxfong', go: 'Go to the linen room. Mrs Fong is with her pillows.', goWord: 'bed',
      hello: hello('cxhouse', "Who's that? Don't stand on the duke's pyjamas!", ['There she is! Sit on the pillows, dear. Not on those.'], { 16: "Come in, dear. I know everything. Now tell me again.", 17: 'There you are, dear. Catch!', 27: 'Dear! Slow down! You frightened the towels.' }) }),
    cxdining:   place('cxdining', { name: 'THE DINING ROOM', title: 'The dining room', icon: 'shop', npc: 'The cook', voice: 'cxcook', art: 'cxcook', go: 'Go to the dining room. The cook is shouting.', goWord: 'soup',
      hello: hello('cxdining', "Who opened that door? My soup is catching a cold!", ["Miss! Good! Take this, and this, and don't breathe.", "Miss! You're here! Table four wants a song."],
        { 20: "Miss! Today I'm an artist. Don't touch anything.", 22: 'Miss! Come here. I have a question, and it has salt in it.', 27: 'Miss? On a Saturday? Is something burning?', 28: 'Good morning, miss. Give me that apron.' }) }),
    cxswitch:   place('cxswitch', { name: 'THE SWITCHBOARD', title: 'The switchboard', npc: 'Lily', voice: 'cxlily', art: 'cxlily', go: 'Go up to the switchboard. Lily is on the line.', goWord: 'phone',
      hello: hello('cxswitch', 'Hello, hello! One moment! ...Oh! A real face!', ['Chloe! Sit down, quick. Line six is crying.'], { 18: 'Chloe! Everybody is calling everybody today, and nobody knows why.', 26: "Chloe, you have that look. Who are we calling?" }) }),
    cxsquare:   place('cxsquare', { name: 'THE SQUARE', title: 'The square', npc: 'Old Li', voice: 'cxli', art: 'cxli', go: 'Go out to the square. Old Li is on his bench.', goWord: 'moon',
      hello: hello('cxsquare', 'Shh, miss. The moon and I are being quiet together.', ['Ah, miss. You brought your own footprints. How nice.'], { 20: 'Miss! Somebody hung lamps all over my snow!' }) })
  };
  // Monday the 29th the meeting is at her breakfast table, so Today's list says so too
  Object.defineProperty(SHOPS.cxoffice, 'name', { enumerable: true, configurable: true, get: function () { return today() === 29 ? 'THE DINING ROOM' : "THE MANAGER'S OFFICE"; } });

  // People in the story who have no lesson of their own (november-build.md, section 2).
  var PEOPLE = {
    hale:    { name: 'Dr Hale', voice: 'cxhale', art: 'cxhale', role: 'the doctor: "I treat people. If he coughs, he\'s people." Days 15 and 16, and evening 16' },
    hugh:    { name: 'Sir Hugh', voice: 'cxhugh', art: 'cxhugh', role: 'a knight who only knows the season he was born in' },
    vega:    { name: 'Captain Vega', voice: 'cxvega', art: 'cxvega', role: 'an astronaut from 2126 with one helmet to return' },
    pirate:  { name: 'A pirate', voice: 'cxpirate', art: 'cxpirate', role: 'visits his sea chest in the luggage room; one towel' },
    teller:  { name: 'The junior teller', voice: 'cxteller', art: 'cxteller', role: 'the copy room on day 10, the post desk on day 24' },
    lee:     { name: 'The chestnut seller', voice: 'cxlee', art: 'cxlee', role: 'on the square with her warm cart' },
    mum:     { name: 'Mum', voice: 'cxmum', role: "her mother, on the lobby telephone" }
  };

  /* ---------- the line of the day (english-check.md, section 2: the final wording) ---------- */
  var MISSIONS = [
    "I'd like to check in, please, for two people. Could you tell me where you took my boyfriend? He isn't luggage!",
    'Could you bring a blanket and a pillow to the luggage room, please? My boyfriend has to sleep on a box.',
    "I need four stamps before midnight on the thirtieth. If I don't get them, you'll go to Lost Property for ever.",
    "Is breakfast included in the price of the room? If it isn't, I'd like to work for it in the mornings.",
    "I'd like to make an appointment for next Friday, please. Today is Friday too, but I think you mean another one.",
    'Could I help you with your form? If you don\'t know your date of birth, you could write "one day in spring".',
    'Mum, I\'m going to come home on the thirtieth, at midnight. I won\'t say "soon" any more, because "soon" isn\'t a time.',
    "I'd like to change my single room to a double, please. If it costs more, could you tell me how much?",
    "I'd like to open an account, please. My name is Chloe: C, H, L, O, E. Which date should I write?",
    "Could you copy my passport, please? The bank sent my form back, because one paper was missing. I'm tired of stamps!",
    "I'd like to exchange these old coins, but I'd like to keep one. Would that be possible? They're from April and May.",
    "They cancelled my appointment, so I'd like to make a new one. Is next Friday possible? Could you confirm it, please?",
    'I have an account now, so I can pay all my bills. Sunny Island wants money for a month of noodles!',
    "The room is a double now, so there's a bed for you. But if you're still luggage, you can't use it.",
    "I'd like to make an appointment with the doctor, because my boyfriend has a cough. Could he come with me this morning?",
    "If you rest and keep warm, you'll be better by Friday. You should listen to the doctor, not to the pirate.",
    "Could you turn on the heating in the luggage room, please? It's very cold at night, and Daniel might get worse.",
    "I'd like to change my appointment to three o'clock, because I work in the mornings. Could you confirm that for me, please?",
    'Sorry, could you repeat that, please? I understood the first half, but the second half was as fast as a train.',
    "Would you like to dance with me? If anyone asks, you're only luggage, and I'm taking you out for some air.",
    "I'd like to return this dress, because it belongs to the film. I'd like to keep this pin, because Lady Wei gave it to me.",
    "I'd like to return this robe, because I don't like the colour. It's my real reason, and in May I couldn't say it.",
    "I'd like to return this umbrella. It's damaged, because we took it to the island in a storm. I don't need a refund.",
    'I must send this key back, because the clock needs it more than I do. Could you be very careful with it, please?',
    "I'd like to return this ring, because it has a long way to go. If I keep it, my mother will never get it.",
    'Friday is too late for us, because we have to leave on Tuesday. Could I see her tomorrow, if she has five minutes?',
    "If I can't get an appointment, I should talk to her at breakfast. She might be angry with me, but she has to eat!",
    "He is not luggage. He is with me. If you take him, you must take me too, because I'm not leaving without him.",
    'I\'d like to write my own answer, because "husband" and "luggage" are both wrong. He isn\'t on your list. He is my home.',
    "I'd like to check out now, please. I have four stamps, one key and one boyfriend, and we'd like to go home together."];

  // The day's goal, eight words at most (english-check.md, section 3): under Today's mission and in her bag while she works.
  var GOALS = ['Check in, and ask about Daniel', 'Ask Mrs Fong for a blanket and pillow', 'Get a Going Home form', 'Work at breakfast, and ask about the price', 'Ask to see the Manager',
    'Help the guests with their forms', "Tell Mum the day you're coming home", 'Change the single room to a double', 'Open an account at the bank', 'Get a copy of your passport',
    "Exchange the coins from Chang'an and Bianjing", 'Go to your Friday appointment', 'Exchange the last coins, and pay the bill', 'Pay, and move to the double room', "Make a doctor's appointment for Daniel",
    'Take Daniel to Dr Hale', 'Get the heating on in the luggage room', 'Change your appointment to the afternoon', 'Meet the Manager. Ask her to repeat!', 'Go to Guest Night, and take Daniel',
    'Return the costume, and keep one gift', 'Return the green robe, and say why', 'Return the damaged umbrella', 'Send back the clock key and the robes', 'Decide about the ring',
    'Go to your Friday appointment', 'Find another way to see the Manager', "Stop the porter's cart", 'Answer the Manager, and finish the form', 'Check out, and catch the midnight train'];
  // In the evening the same line counts: the money for the double room (days 8 to 13), else the four stamps.
  function aim(S) {
    var d = S ? S.day | 0 : 0, g = GOALS[d - 1]; if (!g) { return ''; }
    if (S.phase === 'tasks' || S.phase === 'new' || d < 3) { return /[.!]$/.test(g) ? g : g + '.'; }
    if (d > 7 && d < 13) { return 'Double room: ' + (d > 10 ? 80 : 0) + ' of 160 dollars'; }
    return 'Stamps: ' + (d > 28 ? 4 : d > 24 ? 3 : d > 13 ? 2 : d > 12 ? 1 : 0) + ' of 4';
  }

  // The mornings: a note from the luggage room, up in the small lift. Written once, in 11-evening.csv (format text); this is only the plain form.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === M && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, String(r.answer || '').split('|').join(' '), 'ask']; });

  // Every evening she fetches him where he waits (visiting hours, seven to eight) and they walk to her door. Luggage can't go in.
  // Day 27 he is asleep and she goes up alone. Day 30 they get straight on the train (boat: true).
  var PICKUP = {
    1: { at: 'lugdoor' }, 2: { at: 'seachest' }, 3: { at: 'harp' }, 4: { at: 'cookstool', prop: 'bowls' }, 5: { at: 'haldesk', with: 'cxhal', hold: 'lantern' },
    6: { at: 'pirate', by: 'cxpirate', with: 'cxpirate' }, 7: { at: 'smallwindow', hold: 'tea' }, 8: { at: 'cart' }, 9: { at: 'armour' }, 10: { at: 'luglift' },
    11: { at: 'cookstool', by: 'cxcook', with: 'cxcook', prop: 'bowls' }, 12: { at: 'coats' }, 13: { at: 'poetcorner', with: 'cxli' }, 14: { at: 'lookup' }, 15: { at: 'seachest' },
    16: { at: 'clinicbed', by: 'cxhale', with: 'cxhale' }, 17: { at: 'pipes' }, 18: { at: 'lugphone', with: 'cxlily' }, 19: { at: 'haldesk', with: 'cxhal' }, 20: { at: 'dancefloor' },
    21: { at: 'seachest' }, 22: { at: 'cage' }, 23: { at: 'smallwindow' }, 24: { at: 'writingtrunk', hold: 'page' }, 25: { at: 'lugdoor' },
    26: { at: 'haldesk', with: 'cxhal' }, 27: { at: 'seachest', by: 'cxhal', sleep: true, alone: true }, 28: { at: 'lobbycart', by: 'cxhal', with: 'cxhal' }, 29: { at: 'manstairs' }, 30: { at: 'platform2', hold: 'bowls', boat: true }
  };
  Object.keys(PICKUP).forEach(function (d) { PICKUP[d].place = PLACE; });

  // Snippets (plans/11-november/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: 1 = its painting is not in the game yet, so the game skips it.
  var SNIPPETS = [
    { id: 'snip-m11-platform', at: 'cxplatform' },
    { id: 'snip-m11-hotel', at: 'hotel' },
    { id: 'snip-m11-house', at: 'cxhouse', soon: 1 },
    { id: 'snip-m11-form', at: 'cxhome', soon: 1 },
    { id: 'snip-m11-eve-4', night: 4, soon: 1 },
    { id: 'snip-m11-friday', at: 'clinic', from: 5, to: 5, soon: 1 },
    { id: 'snip-m11-square', at: 'cxsquare', soon: 1 },
    { id: 'snip-m11-phone', at: 'hotel', from: 7, to: 7, soon: 1 },
    { id: 'snip-m11-bank', at: 'bank', soon: 1 },
    { id: 'snip-m11-eve-14', night: 14, soon: 1 },
    { id: 'snip-m11-repeat', at: 'cxoffice', from: 19, to: 19, soon: 1 },
    { id: 'snip-m11-eve-20', night: 20 },
    { id: 'snip-m11-ring', at: 'lumi', from: 25, soon: 1 },
    { id: 'snip-m11-eve-28', night: 28 },
    { id: 'snip-m11-answer', at: 'hotel', from: 29, to: 29, soon: 1 }
  ];

  /* ---------- which rows play, only while November is live (formats/lessons.js reads every row through Formats.rows) ----------
     ONLY: on these days the place plays the day's own rows, no practice (a job that is new, or a day that is all story);
     HELP: the first day a place offers its counter as the help game, and REST the days it doesn't (Daniel at the doctor's, the ring);
     a practice row whose answer has one of November's words waits until that word has been taught;
     and one she had in the last four days stays away, so two visits close together never ask the same (S.row11: row -> day). */
  var ONLY = { 1: 'cxplatform hotel', 2: 'cxluggage cxhouse', 3: 'cxhome', 4: 'cxdining', 6: 'cxsquare', 7: 'cxswitch', 12: 'cxluggage', 16: 'clinic cxhouse', 17: 'cxluggage', 22: 'cxdining', 25: 'lumi', 26: 'clinic', 27: 'cxhouse',
    28: 'cxdining hotel cxluggage', 29: 'cxoffice', 30: 'hotel cxluggage cxplatform' };
  var HELP = { clinic: 12, lumi: 21 }, REST = { 16: 'clinic', 25: 'lumi' };
  // practice that talks about her own appointment only plays on the days when it is true (every real one is on a Friday)
  var WHEN = { o1: [5], o2: [5], o3: [5, 15], o5: [5], o6: [5, 15], x1: [5], x2: [18], x3: [5], x5: [15], x6: [5, 12], r2: [5], r3: [5, 27],
    r1: [5, 12, 15, 27], r4: [5, 12, 15, 27], r5: [5, 12, 15, 27], r6: [5, 12, 15, 27] };   // (and on the 18th he is on the phone)
  function wrongDay(id, day) { var m = /^clinic-m11-(\w+)$/.exec(id), d = m ? WHEN[m[1]] : id === 'cxoffice-m11-x2' ? [] : null; return !!d && d.indexOf(day) < 0; }
  // Day 29: breakfast with the Manager ends on "There's a phone in the lobby", and the last box is filled in at reception, after Mum.
  // These four ask for that box a second time, an hour too early.
  var OUT = /^cxoffice-m11-d29-(7|8|9|10)$/;
  function on(list, day, shop) { return (list[day] || '').split(' ').indexOf(shop) >= 0; }
  var F = window.Formats, rowsOf = F && F.rows, runOf = F && F.run;
  function hadIt(S, r, day) { var d = S && S.row11 && S.row11[r.id] | 0; return !!d && d < day && day - d < 5; }
  if (rowsOf && runOf) {
    F.run = function (t, ctx) {
      var S = live() && save(), sh = live() && ctx && ctx.screen && SHOPS[ctx.shop];
      if (sh) { ctx.screen.title = ctx.shop === 'cxoffice' && today() === 29 ? SHOPS.cxdining.title : sh.title; }   // the shared list of titles knows two desks as "Clinic" and "Lumi"; the meeting is at breakfast
      if (S && S.phase === 'tasks' && t && t.month === M && !t.day && t.format !== 'intro' && t.format !== 'help') { S.row11 = S.row11 && typeof S.row11 === 'object' ? S.row11 : {}; S.row11[t.id] = today(); }
      return runOf.apply(F, arguments);
    };
    F.rows = function (fit) {
      if (!live() || !window.LINES) { return rowsOf(fit); }
      var S = save(), day = today(), visit = S && S.phase !== 'tasks' ? 9 : (S && S.visit) || 0;
      return rowsOf(fit).filter(function (r) {
        if (r.month !== M || !SHOPS[r.shop]) { return true; }
        if (OUT.test(r.id)) { return false; }
        if (r.format === 'help') { return day >= (HELP[r.shop] || 1) && !on(REST, day, r.shop) && (!!r.day || !on(ONLY, day, r.shop)); }
        if (r.day || r.format === 'intro' || r.format === 'text') { return true; }
        if (on(ONLY, day, r.shop) || (visit < 9 && (hadIt(S, r, day) || wrongDay(r.id, day)))) { return false; }
        return !r.answer || F.wordsIn(r.answer.replace(/\{\w+\}/g, ' ')).every(function (w) { return taught(w, day, visit); });
      });
    };
  }

  /* ---------- the month's present: the brass key tag, "Room for two", from Ms Carter when they check out (day 30) ---------- */
  var PRIZE = { id: 'roomtag', name: 'Room key tag', pic: '', icon: 'assets/bag/keytag.png', price: 0, prize: 'November', old: true, furniture: 'shelf', gift: "Here you are, madam. The room has to stay, but the number can go home with you." };
  if (page && D.ITEMS && !D.ITEMS.some(function (i) { return i.prize === PRIZE.prize; })) { D.ITEMS.push(PRIZE); }
  function prize() { return (D.ITEMS || []).filter(function (i) { return i.prize === PRIZE.prize; })[0] || PRIZE; }
  async function tag() {
    var S = save(), it = prize();
    if (S.owned.indexOf(it.id) < 0) { S.owned.push(it.id); if (ET.save) { ET.save(); } }
    try {
      if (window.View && View.img) { View.img(it.icon); }
      var sc = F.screen({ who: 'cxcarter', voice: 'cxcarter', name: 'Ms Carter', title: 'Reception', icon: 'bag' }); if (window.Snd) { Snd.beep('star'); }
      if (window.Belongings && Belongings.drawItem && sc.picbox) {
        var cv = document.createElement('canvas'); cv.width = cv.height = 96; sc.picbox.textContent = ''; sc.picbox.appendChild(cv); sc.picbox.style.display = '';
        var paint = function () { cv.getContext('2d').clearRect(0, 0, 96, 96); Belongings.drawItem(cv.getContext('2d'), it, 0, 0, 96, true); }; paint(); [120, 400, 1200].forEach(function (t) { setTimeout(paint, t); });
      }
      await sc.say(it.gift); await sc.cont("Thank you, Ms Carter. I'll never lose it.");
    } finally { try { UI.close(); } catch (e) { /* already closed */ } }
    return true;
  }

  /* ---------- small hooks: where day 1 begins, when its note comes, and Ms Carter's present ----------
     Day 1's note is written in the luggage room, so it can't come in the morning (he is standing beside her): it comes after the
     check-in, when the cart has taken him away. */
  function hook() {
    var T = window.Story, P = window.Surprise;
    if (T && T.open && !T.open.november) {   // the train leaves them on the platform, not in her room
      var open = T.open; T.open = function () {
        return Promise.resolve(open.apply(T, arguments)).then(function (r) {
          var S = save(), E = window.ET, pl = window.Places && Places.get && Places.get(PLACE);
          if (live() && S && S.day === 1 && S.phase === 'new' && E && E.G.scene === 'home' && pl && pl.start) { E.G.scene = 'out'; E.P.x = pl.start.tx * 16 + 8; E.P.y = pl.start.ty * 16 + 8; E.P.dir = 'down'; if (E.hud) { E.hud(); } }
          if (live() && S && S.day === 1 && S.phase === 'new' && (S.textDone | 0) < 1) { S.textDone = 1; }
          return r;
        });
      }; T.open.november = true;
    }
    if (P && P.after && !P.after.november) {
      var after = P.after; P.after = function (sh, id) {
        var S = save(); if (live() && S && S.day === 1 && id === 'hotel') { S.textDone = 0; }
        return live() && id === 'hotel' && S && S.day === 30 && S.owned.indexOf(prize().id) < 0 && F && F.screen ? tag() : after.apply(P, arguments);
      }; P.after.november = true;
    }
  }
  if (page && window.addEventListener) { hook(); document.addEventListener('DOMContentLoaded', hook); window.addEventListener('load', hook); }

  Levels.add(M, {
    name: 'November',
    story: 'A room for two',
    place: PLACE,
    home: PLACE,                   // her room is upstairs in the same hotel: a single, and from day 14 a double (places/the-crossing-rooms.js)
    weekday1: 1,                   // day 1 is a Monday: the Fridays are 5, 12, 19 and 26, the last day a Tuesday
    shops: SHOPS,
    people: PEOPLE,
    newWords: newWords,
    goals: GOALS,
    plan: PLAN,
    repeats: true, shortDays: true,   // the same desk two days running, and days with one or two places: on purpose (checks/months.js)
    gift: { day: 30, shop: 'hotel', story: true },   // the key tag, after that day's check-out (tag, above)
    level: {
      places: [PLACE],
      away: [1, 30],               // he sleeps in the luggage room, so she does the morning's questions by herself (formats/lessons.js)
      costume: window.CX_PEOPLE && CX_PEOPLE.costume, heads: window.CX_PEOPLE && CX_PEOPLE.heads, looks: ['her', 'nar', 'bf'],
      help: 'off', objectiveLang: '',   // no Chinese help line from May on (plans/subtitle-fade-plan.md); the goals are English
      inOrder: true, evening: { 20: 1, 30: 0 },               // every day is a story in two or three steps: a later stop waits for its turn (js/main.js, due)
      late: ['clockroom'], noReview: true, nights: true,                // one line in bed every night: the wall between them is one floor thick (ui/parts/pickup.js)
      notes: 'Send it down',       // no phone: his note comes up in the small lift, and her answer goes down in it (formats/text.js)
      noBye: { 30: 'cxplatform' },   // he says "all aboard" instead
      surprises: false,            // the hotel has its own pop-ups (life/the-crossing.js)
      rent: false,                 // the room is paid in the story
      low: function () { var S = save(); return !!S && S.day === 28 && S.phase !== 'asleep' && S.pickDone !== 28; },   // the day of the cart starts from a sad face
      aim: aim
    },
    missions: MISSIONS,
    texts: TEXTS,
    snippets: SNIPPETS,
    pickup: PICKUP,
    ready: false
  });
})();

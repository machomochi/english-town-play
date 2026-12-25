/* September: "Yesterday" (plans/09-september/story.md). Kite Hill, 2003: the town Chloe comes from, when she was six.
   30 days. Who is who, ids and file names:
   plans/09-september/build-notes.md. Closed (ready: false) until its month is built; open it for building with ?month=9.
   It only registers the month (Levels.add): nothing here changes DATA until September is the live month. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [] }, o); }
  var SHOPS = {
    // Granny Tao is the host of their room (own: true): without her Daniel answers there
    // she stands in the room for the day's talk; on day 23 it is Daniel, who stays with Chloe all day (js/main.js, keeperHome)
    home:      place({ own: true, name: "GRANNY TAO'S INN", title: "Granny Tao's inn", icon: 'house', npc: 'Granny Tao', voice: 'khtao', art: 'kh-tao', stand: function (d) { return d === 23 ? null : { x: 208, y: 132, who: 'kh-tao' }; }, go: "Go to Granny Tao's inn.", goPic: '', goWord: 'bed' }),
    market:    place({ own: true, name: 'THE STALL', title: "Dad and Mum's stall", npc: 'Mum', voice: 'khmum', art: 'kh-mum', go: "Go to Dad and Mum's stall on Market Street.", goPic: '', goWord: 'market' }),
    clinic:    place({ own: true, name: 'CLINIC', title: 'The clinic', npc: 'Nurse Fang', voice: 'khfang', art: 'kh-fang', go: 'Go to the clinic, past the tofu shop.', goPic: '', goWord: 'doctor' }),
    khhalt:    place({ name: 'THE HALT', title: 'The train stop', icon: 'house', npc: 'The Conductor', voice: 'khcond', art: 'kh-cond', go: 'Go to the halt, at the end of the line.', goPic: '', goWord: 'train' }),
    khnoodle:  place({ name: 'NOODLE SHOP', title: 'The noodle shop', npc: 'Noodle man', voice: 'khnoodle', art: 'kh-noodle', go: 'Go to the noodle shop by the square.', goPic: '', goWord: 'noodles' }),
    khhill:    place({ name: 'THE HILL', title: 'The hill', icon: 'house', npc: 'Dad', voice: 'khdad', art: 'kh-dad', go: 'Go up the hill behind the orange trees.', goPic: '', goWord: 'kite' }),
    khstep:    place({ name: 'THE STEP', title: 'The step', icon: 'house', npc: 'Dad', voice: 'khdad', art: 'kh-dad', go: 'Go to the step on Family Lane. It is story time.', goPic: '', goWord: 'story' }),
    khorchard: place({ name: 'ORANGE ORCHARD', title: 'The orange orchard', icon: 'house', npc: 'Orange farmer', voice: 'khfarmer', art: 'jo', go: 'Go to the orange orchard. Turn left at the school.', goPic: '', goWord: 'orange' }),
    khschool:  place({ name: 'THE SCHOOL', title: 'The school', icon: 'house', npc: 'Teacher Chen', voice: 'khchen', art: 'kh-chen', go: 'Go to the school by the stream.', goPic: '', goWord: 'teacher' }),
    khsquare:  place({ name: 'THE SQUARE', title: 'The old square', icon: 'house', npc: 'Auntie Egg', voice: 'khegg', art: 'kh-egg', go: 'Go to the square with the big tree.', goPic: '', goWord: 'party' })
  };
  // Granny Tao's inn is home this month (a building with the id 'home' in game/places/kite-hill.js)
  var PLAN = ('khhalt home khnoodle/home clinic khnoodle/market home/market clinic/market khhill/market khstep home/market home/market clinic khstep/khorchard market/home market khhill/' +
    'khschool market khstep/market khsquare home/market clinic/market khhill khstep/market khnoodle home/market khsquare khstep/khorchard market home/khhill clinic/home market khstep/home market clinic/' +
    'market khnoodle home/khhill home/home/market khhill khstep/market khstep home/khsquare market home/market clinic home/market khstep/khhill khorchard khnoodle/home market khhalt').split('/').map(function (d) { return d.split(' '); });
  // ---------- the new words: which day and which place teaches them ----------
  // At most five on a visit. A word waits (and comes again on the next visit there) until its card is made.
  var TEACH = [[1, 'khhalt', 'yesterday saw'], [1, 'home', 'was had'], [1, 'khnoodle', 'hill dad'], [2, 'khnoodle', 'were ate'],
    [2, 'home', 'slept diary'], [2, 'clinic', 'did pill'],
    [3, 'market', 'mum bought'], [3, 'home', 'went came knew just'],
    [4, 'market', 'carry drop'], [4, 'clinic', 'pain worse accident careful'],
    [5, 'market', 'made said'], [5, 'khhill', 'string flew'],
    [6, 'market', 'took'], [6, 'khstep', 'told story heard'], [6, 'home', 'already'],
    [7, 'market', 'got use'], [7, 'home', 'paid'],
    [8, 'market', 'happen fall'], [8, 'clinic', 'blood bandage'], [8, 'khstep', 'sat yet'],
    [9, 'khorchard', 'fell found'], [9, 'market', 'gave cut'],
    [10, 'home', 'ago then'], [10, 'market', 'think hope'], [10, 'khhill', 'ran'],
    [11, 'khschool', 'wrote forgot'], [11, 'market', 'brought'], [11, 'khstep', 'thought'],
    [12, 'khsquare', 'cinema'], [12, 'home', 'sang'], [13, 'market', 'met'], [13, 'clinic', 'born'],
    [14, 'khhill', 'held'], [14, 'khstep', 'drank'], [15, 'khnoodle', 'restaurant'], [15, 'home', 'felt'],
    [16, 'khsquare', 'party'], [19, 'khstep', 'growup'], [20, 'clinic', 'scar'], [28, 'market', 'trip']];
  var MW = (D.MONTH_WORDS || {})[9], DAY = {}, AT = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; AT[w] = t[1]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  function newWords(shop, S, day) {
    var known = S.known || {};
    return (ORDER[shop] || []).filter(function (w) { return DAY[w] <= day && !known[w] && D.WORDS[w] && D.WORDS[w].pic !== false; }).slice(0, 5);
  }

  // ---------- which lesson lines may play ----------
  // Only while September is the live month. A line with a new past form in her answer waits until that word was taught, and
  // on the days below the place says only its own lines of the day: Dad speaks to her for the first time on day 5, he is
  // away on day 18, when nobody at the clinic talks about anything but the knee, and days 22 and 23 are quiet.
  var ONLY = { 1: 'khhalt home khnoodle', 3: 'market', 4: 'market', 5: 'market khhill', 6: 'market', 18: 'khhill clinic', 22: 'khhill home', 23: 'home', 30: 'khhalt' };
  var F = window.Formats, rowsOf = F && F.rows;
  function taught(w, day, visit) { return !DAY[w] || DAY[w] < day || (DAY[w] === day && PLAN[day - 1].indexOf(AT[w]) <= visit); }
  // Her help is asked for from the day a stranger could be asked: she only watches at first (story.md, part 1), and nobody puts the
  // kite's string in her hand before her father does on day 22. Never on the day of the knee, and not on the hill on day 22.
  var HELP = { market: 7, clinic: 4, home: 2, khstep: 6, khorchard: 9, khschool: 11, khsquare: 12, khhill: 24 }, REST = { 18: 'khhill clinic', 22: 'khhill home', 30: 'market khhalt' };
  if (rowsOf) {
    F.rows = function (fit) {
      if (Levels.live() !== 9) { return rowsOf(fit); }
      var S = window.ET && ET.S && ET.S(), day = Math.min(30, (S && S.day) || 1), visit = S && S.phase !== 'tasks' ? 9 : (S && S.visit) || 0;
      return rowsOf(fit).filter(function (r) {
        if (r.month === 9 && r.format === 'help') { return day >= (HELP[r.shop] || 1) && !((REST[day] || '').split(' ').indexOf(r.shop) >= 0) && (r.day || (ONLY[day] || '').split(' ').indexOf(r.shop) < 0); }
        if (r.month !== 9 || r.day || r.format === 'intro' || r.format === 'text' || !SHOPS[r.shop]) { return true; }
        if ((ONLY[day] || '').split(' ').indexOf(r.shop) >= 0) { return false; }
        return !r.answer || F.wordsIn(r.answer.replace(/\{\w+\}/g, ' ')).every(function (w) { return taught(w, day, visit); });
      });
    };
  }

  // ---------- the evening talk at each place ----------
  // task(id, label, ask, [the answer on the button, other ways that count], ok, [near misses], when)
  // when: { needs: word } waits for that word; { day: n } is asked on that day only, and only at the last place of the day.
  var SHORT = { "i'm": "i(?:'?m| am)", "it's": "it(?:'?s| is)", "he's": "he(?:'?s| is)", "we're": "we(?:'?re| are)", "there's": "there(?:'?s| is)", "didn't": "did(?:n'?t| not)", "can't": "can(?:'?t|not| not)" };
  function said(list) {
    return new RegExp('^\\W*(?:' + list.map(function (t) {
      return t.toLowerCase().replace(/[^a-z' ]+/g, ' ').trim().split(/\s+/).map(function (w) { return SHORT[w] || w; }).join('\\W+');
    }).join('|') + ')\\W*$', 'i');
  }
  function task(id, label, ask, ways, ok, no, when) { return Object.assign({ id: id, label: label, pic: '', re: said(ways), ask: ask, ok: ok, hint: ways[0], no: no, say: ways.slice(1) }, when); }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(label, ask, hint, ok, no) { return { id: 'bye', label: label, pic: '', re: /\b(bye|goodbye|good\s*night)\b(?!\s*s)/i, ask: ask, ok: ok, hint: hint, no: no }; }

  var TALK = {
    market: [
      task('bought', 'Tell Mum what you bought', "You have a bag, miss, and it isn't from my stall. What's in it?", ['I bought some tea.', 'I bought tea.', 'Some tea.', 'Tea.', "It's tea."], "Tea. How much was it? ...Don't tell me. I have to sleep tonight.",
        ['I buyed some tea.', 'I was bought some tea.', 'I did bought some tea.'], { needs: 'bought' }),
      task('ate', 'Tell Mum what you ate', "Did you eat today? And don't say an orange. An orange isn't lunch.", ['I ate some noodles.', 'I ate noodles.', 'Yes, I ate some noodles.', 'Some noodles.', 'Noodles.'], "How many? ...I'm joking, miss. I'm not joking. Eat more.",
        ['I eated some noodles.', 'I was ate some noodles.', 'I ate some noodle.'], { needs: 'ate' }),
      task('carry', 'Take the box for Mum', 'This box goes in the shed. My husband goes up the hill. Every evening!', ['I can carry it.', 'I can carry that.', 'I can carry the box.', "I'll carry it.", 'Let me carry it.'], 'Slowly. ...Look at that. It arrived. All of it.',
        ['I can to carry it.', 'I can carrying it.', 'I can carries it.'], { needs: 'carry' }),
      task('eggs', 'Tell Mum how many eggs you sold', "How many eggs did you sell today? I'm not asking. It's for my book.", ['I sold thirty eggs.', 'I sold thirty.', 'Thirty.', 'Thirty eggs.'], 'Thirty. And the hen made thirty one. Good.',
        ['I selled thirty eggs.', 'I did sold thirty eggs.', 'I was sold thirty eggs.'], { needs: 'got' }),
      task('hope', 'Tell Mum you hope so', 'The sky is grey. Is the sun going to come out tomorrow?', ['I hope so.', 'Yes, I hope so.', 'I hope it is.'], 'My husband hopes so, too. I just close the roof.',
        ['I hope yes.', "I'm hope so.", 'I hopes so.'], { needs: 'hope' }),
      task('three', "Say sorry for Mum's three oranges", 'Eighty seven, miss. I counted again. Where are the other three?', ['Sorry, I ate them.', 'I ate them.', "I'm sorry, I ate them.", 'I ate them. Sorry.', 'I ate three.'], 'Good. Now I can close the book. ...Were they the top ones?',
        ['Sorry, I eated them.', 'Sorry, I was ate them.', 'Sorry, I ate they.'], { day: 9 }),
      thanks('Mum', "Here. One orange. It isn't ugly. It's just different.", 'You say that very nicely. My girls say, "Give me."')],
    home: [
      task('slept', 'Tell Granny Tao how you slept', "How did you sleep last night? And don't talk about the bed.", ['I slept very well.', 'I slept well.', 'Very well.', 'I slept well, thank you.'], 'Of course you did. I told the cat to be quiet.',
        ['I sleeped very well.', 'I was slept very well.', 'I slept very good.'], { needs: 'slept' }),
      task('soup', 'Tell Granny Tao what you ate', 'You smell like the noodle shop, child. What did you eat there?', ['I ate some soup.', 'I ate soup.', 'Some soup.', 'Soup.', 'I had some soup.'], "HIS soup? And was it good? ...Don't answer that. Think of me.",
        ['I eated some soup.', 'I was ate some soup.', 'I did ate some soup.'], { needs: 'ate' }),
      task('went', 'Tell Granny Tao where you went', 'You were out all day. Where did you go?', ['I went to the market.', 'To the market.', 'The market.', 'I was at the market.'], 'Everybody goes to the market. Nobody brings me anything.',
        ['I goed to the market.', 'I was went to the market.', 'I did went to the market.'], { needs: 'went' }),
      task('saw', 'Tell Granny Tao who you saw', 'The whole town walks past that stall. Who did you see today?', ['I saw the barber.', 'The barber.', 'I saw the barber today.'], "With an egg? ...I knew it. I don't know what I knew, but I knew it.",
        ['I seed the barber.', 'I was saw the barber.', 'I did saw the barber.'], { needs: 'saw' }),
      task('paid', 'Tell Granny Tao you paid', 'And the hot water? Did somebody pay for the hot water?', ['I already paid for it.', 'I paid for it.', 'Yes, I paid for it.', 'Yes, I already paid.', 'I already paid.'], "You did. I wrote it down, and I lost the paper. Don't get old, child.",
        ['I already payed for it.', 'I was already paid for it.', 'I already did paid for it.'], { needs: 'paid' }),
      task('duck', 'Ask Granny Tao about the door', "The duck is in the kitchen, and nobody let her in. I'm not angry. I'm only asking.", ['Did you close the door?', 'Did you close it?', 'Was the door open?'], "...I'm going to say it was the wind.",
        ['Did you closed the door?', 'Do you closed the door?', 'Did you to close the door?'], { needs: 'happen' }),
      task('heard', 'Tell Granny Tao about the step', 'You were in that lane again. What did you do there in the dark?', ['I heard a good story.', 'I heard a story.', 'We heard a story.', 'We heard a good story.'], "There's only one good story. The rice didn't burn, and everybody went to bed.",
        ['I heared a good story.', 'I was heard a good story.', 'I did heard a good story.'], { needs: 'yet' }),
      task('forgot', 'Say sorry to Granny Tao', 'Your umbrella is on my chair. Why is your umbrella on my chair?', ['Sorry, I forgot it.', 'I forgot it.', "I'm sorry, I forgot it.", 'I forgot it. Sorry.'], "I sat on it. Now it's a short umbrella.",
        ['Sorry, I forgetted it.', 'Sorry, I was forgot it.', 'Sorry, I did forgot it.'], { needs: 'forgot' }),
      task('orange', 'You want to look at the orange', "You're holding that orange like an egg, child. Are you going to eat it?", ['I want to look at it.', 'No, I want to look at it.', 'I just want to look at it.', "No, I'm just looking at it."], "Then look. It doesn't do much. ...Eat it on Friday.",
        ['I want look at it.', 'I wants to look at it.', 'I want to looking at it.'], { day: 3 }),
      task('coat', 'You know that story! Tell Granny Tao', 'So? Did he tell the one with the coat and the kite?', ['Yes, I already knew it.', 'I already knew it.', 'Yes, I knew it.', 'I knew it already.', 'Yes, I knew it already.'], 'Everybody knows it. He tells it to the cabbages.',
        ['Yes, I already knowed it.', 'Yes, I was already knew it.', 'Yes, I did already knew it.'], { day: 6 }),
      task('forty', 'Tell Granny Tao how many eggs you sold', 'My guest has a job! I told the whole street. So how many eggs was it?', ['I sold forty eggs.', 'I sold forty.', 'Forty eggs.', 'Forty.', 'It was forty.'], "Forty! We have to write that on the wall. ...Not ON the wall, child!",
        ['I selled forty eggs.', 'I did sold forty eggs.', 'I was sold forty eggs.'], { day: 7 }),
      task('dog', 'Tell Granny Tao about the dog', 'I closed my eyes for one minute. One! What happened to the dog?', ['He came home.', 'The dog came home.', 'He came back.', 'He came back home.'], 'Good. I knew it. He does that every year.',
        ['He comed home.', 'He was came home.', 'He did came home.'], { day: 12 }),
      task('ring', 'Tell Granny Tao about the ring', 'Now once more. He had the ring in his hand. What did he do?', ['He gave it to her.', 'He gave it to his wife.', 'He gave her the ring.', 'He gave the ring to her.', 'He gave the ring to his wife.'], 'He gave it to her. ...Say it again. I like that part.',
        ['He gived it to her.', 'He was gave it to her.', 'He gave it to she.'], { day: 15 }),
      task('feet', 'Tell Granny Tao about your feet', 'Two stalls, and now three stairs. Can you stand up, child?', ["No, I can't feel my feet.", "I can't feel my feet.", 'No. My feet hurt.', 'No, my feet hurt.'], "They're still there. I can see two. Sit.",
        ["No, I can't feels my feet.", "No, I can't feel my foots.", "No, I don't can feel my feet."], { day: 17 }),
      task('thinking', "Tell Granny Tao what you're doing", "You're not writing, and you're not eating. What are you doing?", ["I'm just thinking.", "I'm thinking.", 'Just thinking.'], "Then think here, by the soup. It's warm.",
        ["I'm just think.", 'I just thinking.', "I'm just to thinking."], { day: 21 }),
      task('cold', 'A little cold. Tell her.', 'I put two blankets on your bed. Are you cold?', ['A little. Thank you.', 'A little.', 'Yes, a little.', 'Yes, a little. Thank you.', "No. I'm okay."], '...Good night, child.',
        ['A few. Thank you.', 'A little. Thanks you.'], { day: 22 }),
      task('soupagain', 'Yes to the soup.', "I'm not coming in. Is the bowl empty?", ['Yes. Thank you.', 'Yes, thank you.', 'Yes.', "Yes, it's empty."], "I'm putting another one by the door. I didn't make it for anybody.",
        ['Yes. Thanks you.', 'Yes. Thank.'], { day: 23 }),
      task('soap', 'Say sorry for the soap', "My soap is orange. It was white this morning. I'm not asking who.", ['Sorry, I washed my hands.', 'I washed my hands.', 'Sorry. I washed my hands.', "I'm sorry, I washed my hands."], 'Orange soap. ...The neighbours are going to want one. Leave it there.',
        ['Sorry, I washed me hands.', 'Sorry, I was washed my hands.', 'Sorry, I did washed my hands.'], { day: 25 }),
      task('photo', 'Tell Granny Tao where the photo is', "The coins are gone, and your hands are empty. Where's this photo?", ['I gave it to a friend.', 'I gave it to friends.', 'I gave it to some friends.', 'I gave it to them.', 'I gave it away.'], 'A month of coins! ...I hope he puts it on a wall.',
        ['I gived it to a friend.', 'I was gave it to a friend.', 'I gave to a friend it.'], { day: 26 }),
      task('bag', 'Tell Granny Tao what they gave you', 'That bag was empty on the first day. What did they all give you?', ['They gave me some eggs.', 'They gave me eggs.', 'Some eggs.', 'Eggs.'], 'Eggs! On a train! ...Here. Put mine in, too.',
        ['They gived me some eggs.', 'They gave I some eggs.', 'They was gave me some eggs.'], { day: 27 }),
      thanks('Granny Tao', "There's a hot brick in your bed. Don't say anything.", "I said, don't say anything.")],
    clinic: [
      task('slept', 'Tell Nurse Fang how you slept', 'Did you sleep? Look at me. Did you sleep?', ['Yes, I slept eight hours.', 'I slept eight hours.', 'Yes, I slept for eight hours.', 'Yes, I slept well.', 'Eight hours.'], 'Eight! Who gave you eight? Nobody in this town gets eight.',
        ['Yes, I sleeped eight hours.', 'Yes, I slept eight hour.', 'Yes, I did slept eight hours.'], { needs: 'slept' }),
      task('pain', "Tell Nurse Fang you're fine", 'I close in one minute. Where is the pain?', ["There's no pain.", 'No pain.', "I'm fine.", "There's no pain today."], 'Then why are you here? ...Sit. Drink your tea.',
        ['There no pain.', 'There are no pain.', "There isn't no pain."], { needs: 'pain' }),
      task('careful', 'Say it with Nurse Fang', 'A man, two boxes and a wet floor. What do we say to him?', ['Be careful!', 'Careful!', 'Please be careful!', 'Be careful, please!'], "Good. But louder. He's a man.",
        ['Be care!', 'Do careful!', 'Careful be!'], { needs: 'careful' }),
      task('bandage', 'Tell Nurse Fang about the bandage', 'I gave the kite man a good bandage. An hour later, no bandage! What did he do with it?', ['He made a kite tail.', 'He made a tail.', 'He made a kite.', 'He made a tail for a kite.'], 'My good bandage! ...Did it fly?',
        ['He maked a kite tail.', 'He was made a kite tail.', 'He did made a kite tail.'], { needs: 'bandage' }),
      task('wash', 'Tell Nurse Fang what you do first', 'You cut your finger. What do you do first? Nobody ever knows this.', ['I wash it first.', 'I wash it.', 'First, I wash it.', 'Wash it.'], 'YES. Write that on a wall. Write it on every wall.',
        ['I washing it first.', 'I washes it first.', 'I wash first it.'], { needs: 'cut' }),
      task('gave', 'Tell Nurse Fang what she gave you', 'You had a bad head last week. What did I give you for it?', ['You gave me a pill.', 'A pill.', 'One pill.', 'You gave me one pill.', 'You gave me a white pill.'], "One pill. And you took it. Good. Don't look so proud.",
        ['You gived me a pill.', 'You gave I a pill.', 'You was gave me a pill.'], { needs: 'gave' }),
      task('bed', 'Tell Nurse Fang what he does tomorrow', "Your friend can go now. And tomorrow? What does he do tomorrow?", ['He stays in bed.', 'He stays at home.', "He's going to stay in bed.", 'He sleeps.', 'Nothing.'], 'And the day after tomorrow? ...Also that.',
        ['He stay in bed.', 'He staying in bed.', 'He is stays in bed.'], { day: 4 }),
      task('happy', "Tell Nurse Fang you're just happy", 'I saw your face today, miss. Your hand was on that baby. Are you all right?', ["Yes. I'm just happy.", "I'm just happy.", "Yes, I'm just happy.", "I'm happy.", "Yes. I'm very happy."], "Happy again. ...It isn't in my book. I'm writing it in.",
        ['Yes. I just happy.', "Yes. I'm just happily.", "Yes. I'm be happy."], { day: 13 }),
      task('hers', "It's her blood. Tell Nurse Fang", "The little one is fine. Now you. There's blood on your shirt. Is it yours?", ["No, it isn't mine.", "It isn't mine.", "No. It's hers.", "No, it's hers.", "It's hers."], "You carried her a very long way. Sit down. That wasn't a question.",
        ["No, it isn't my.", 'No, it not mine.', "No, it isn't me."], { day: 18 }),
      task('old', 'Tell Nurse Fang about your knee', "I looked at her knee, and you looked at yours. What happened to that one?", ['It was an old accident.', 'An old accident.', 'It was an accident.', "It's very old.", 'I fell, a long time ago.'], 'Everybody has one. Mine was a goat.',
        ['It were an old accident.', 'It was a old accident.', 'It did an old accident.'], { day: 20 }),
      thanks('Nurse Fang', "You can go. Don't run, don't carry, and don't sing on my stairs.", 'Nobody ever says that. They just get well and leave.')],
    khstep: [
      task('story', 'You want a story! Whisper it', 'Is everybody sitting? Good. Who wants a story?', ['I want a story!', 'I do!', 'Me!', 'We want a story!', 'We do!'], "One, two, three voices. I only have two girls. ...It's a good lane for voices.",
        ['I wants a story!', 'I want story!', "I'm want a story!"], { needs: 'story' }),
      task('told', "Whisper last night's story", 'Which one did I tell you last night? They all go out with the lamp.', ['You told us about the king.', 'You told the one about the king.', 'The one about the king.', 'About the king.', 'The king.'], "The king! Lao Yi, you were asleep, and you still know it. That's my girl.",
        ['You telled us about the king.', 'You told we about the king.', 'You was told us about the king.'], { needs: 'told' }),
      task('hat', 'It was the cat! Whisper it', 'Who sat on my hat? It was round this morning.', ['The cat sat on it.', 'The cat.', 'It was the cat.', 'The cat did.'], "We don't have a cat. ...Then who says miaow out there every night?",
        ['The cat sitted on it.', 'The cat was sat on it.', 'The cat did sat on it.'], { needs: 'sat' }),
      task('fine', "You're not cold. Whisper it", "Is anybody cold? ...I'm asking the lane. Nobody else ever asks it.", ["No, we're fine.", "We're fine.", "No, I'm fine.", 'No.'], 'The lane is fine. Good. It has no coat.',
        ['No, we fine.', 'No, we is fine.', "No, we're fines."], { needs: 'heard' }),
      task('nothing', "You didn't hear anything! Whisper it", 'Ssh! Did you hear that? Somebody laughed.', ["No, I didn't hear anything.", "I didn't hear anything.", "No, I didn't.", "I didn't hear it."], "She didn't hear anything. ...WHO didn't hear anything?",
        ["No, I didn't heard anything.", 'No, I not hear anything.', "No, I didn't hears anything."], { needs: 'heard' }),
      task('home', 'Help him with the story', 'And what did the girl think about, all night long? I always forget this part.', ['She thought about home.', 'About home.', 'Home.', 'She thought about her home.'], "About home. Yes. That's the part I always forget.",
        ['She thinked about home.', 'She was thought about home.', 'She did thought about home.'], { needs: 'thought' }),
      task('painter', 'You loved that one! Whisper it', 'So the painter was happy, and the boats went home. Who liked that one?', ['I loved it!', 'I liked it!', 'Me!', 'I did!', 'We loved it!'], "Good. That's one. The other two are asleep.",
        ['I loves it!', 'I was loved it!', 'I did loved it!'], { day: 8 }),
      task('ateall', "Tell him how much you ate", 'What a moon! Nobody fell in the well this year. Did everybody eat?', ['Yes, we ate everything.', 'We ate everything.', 'Yes, we did.', 'Yes, we ate a lot.', 'Yes!'], 'Everything! ...Lao Yi, you have a very big voice tonight.',
        ['Yes, we eated everything.', 'Yes, we was ate everything.', 'Yes, we did ate everything.'], { day: 16 }),
      task('stairs', "You're all going to see it! Whisper it", "Stairs that walk! Who's going to see that city one day?", ["We're going to see it!", "I'm going to see it!", 'Me!', 'We are!', 'I am!'], "All of you? Good. Take your mother. She doesn't like stairs.",
        ['We going to see it!', "We're going see it!", "We're going to seeing it!"], { day: 19 }),
      task('thankstories', 'Thank him for the stories. Quietly', 'So that was the end. The very end. ...Was it all right?', ['Thank you for the stories.', 'Thank you for all the stories.', 'It was very good. Thank you.', 'Thank you.', 'It was very good.'], '...Any time, wind. Any time.',
        ['Thanks you for the stories.', 'Thank you of the stories.', 'Thank for you the stories.'], { day: 28 }),
      bye('Say good night to the step', 'Lamp out. Good night, step. Good night, lane.', 'Good night!', '...Good night, wind. You have very nice manners.', ['Good nights!', 'Good morning!', 'Good evenings!'])],
    khhill: [
      task('bird', 'Tell Dad about his kite', 'It went up, and I closed my eyes. I always do. What did it do, Miss?', ['It flew like a bird.', 'Like a bird.', 'It flew.', 'It flew very well.', 'It flew over the trees.'], 'Like a bird! It IS a bird, Miss! My wife said fish!',
        ['It flied like a bird.', 'It was flew like a bird.', 'It did flew like a bird.'], { needs: 'flew' }),
      task('songs', 'Tell Dad what you like', "You never buy a kite, Miss, and you never go home. What do you like up here?", ['I like your songs.', 'Your songs.', 'I like the songs.', 'I like the kites.', 'I like the wind.'], 'My songs! Nobody ever says that! Say it in front of my wife.',
        ['I likes your songs.', "I'm like your songs.", 'I like you songs.']),
      task('ran', 'Tell Dad about Box Man', 'Where is Box Man? I heard a tree. What did he do?', ['He ran into a tree.', 'He ran into it.', 'He ran into the tree.'], "The same tree! It's afraid of him now.",
        ['He runned into a tree.', 'He was ran into a tree.', 'He did ran into a tree.'], { needs: 'ran' }),
      task('goodday', 'It was a very good day. Tell Dad', 'The light is going, Miss. Was it a good day?', ['Yes, it was a very good day.', 'It was a very good day.', 'Yes, it was.', 'Yes, it was a good day.', 'Yes. A very good day.'], 'Mine, too. It had wind in it.',
        ['Yes, it were a very good day.', 'Yes, it did a very good day.', 'Yes, it was very a good day.'], { day: 5 }),
      thanks('Dad', 'Here, Miss. An orange, for the way down. It\'s a long hill, for an orange.', 'No, no. Thank the tree.')],
    khnoodle: [
      task('order', 'Ask for noodles', 'You again. Good. What do you want tonight?', ['Noodles, please.', 'Some noodles, please.', 'Can I have some noodles, please?', 'Can I have noodles, please?', 'Two bowls, please.'], 'Noodles. In a noodle shop. You always surprise me.',
        ['Noodle, please.', 'A noodles, please.', 'Noodles, pleases.']),
      task('good', "It's good. Tell him", "Careful, it's hot. It's always hot. So? How is it?", ["It's very good.", 'Very good.', "It's good.", "It's delicious.", 'Delicious!'], 'Of course it is. I only asked.',
        ['It very good.', "It's very well.", "It's very goods."]),
      task('two', 'Tell him how many you had', 'The kite man had nine bowls once. NINE. How many did you have?', ['I ate two bowls.', 'I had two bowls.', 'Two bowls.', 'Two.', 'I ate two.'], "Two. That's a start.",
        ['I eated two bowls.', 'I ate two bowl.', 'I was ate two bowls.'], { needs: 'ate' }),
      task('tired', 'Tired, but happy. Tell him', 'You came on the night train? Two bowls for you. Are you tired?', ["Yes, but I'm happy.", "Yes, but I'm very happy.", "I'm tired, but I'm happy.", "I'm happy."], "Tired and happy. That's a wedding.",
        ['Yes, but I happy.', "Yes, but I'm happily.", "Yes, but I'm be happy."], { day: 1 }),
      task('pot', 'Tell him who can carry it', 'Thirty dumplings and my big pot. Can you two carry all that?', ['Daniel can carry the pot.', 'Daniel can carry it.', 'Yes, Daniel can carry it.', 'Yes, we can.', 'We can carry it.'], 'Box Man? My POT? ...Walk behind him. Both hands out.',
        ['Daniel can carries the pot.', 'Daniel can to carry the pot.', 'Daniel can carrying the pot.'], { day: 29 }),
      thanks('the noodle man', "Close your coat. And close the door. The soup doesn't like the cold.", 'Thank the soup. I only stand next to it.')],
    khhalt: [
      task('leave', 'Ask when the train leaves', "The evening train is here, and it isn't leaving. It isn't broken. It's resting.", ['When does it leave?', 'What time does it leave?', 'When does the train leave?', 'What time does the train leave?'], "When it's ready, miss. It's a very old train.",
        ['When it leaves?', 'When does it leaves?', 'When is it leave?']),
      task('window', 'Tell him what you saw', "Everybody looks out of the window here. Nobody tells me what they saw.", ['I saw a red kite.', 'A red kite.', 'I saw the hill.', 'I saw a kite.', 'I saw the red kite.'], 'Everybody sees the kite. Nobody sees the new bench.',
        ['I seed a red kite.', 'I was saw a red kite.', 'I did saw a red kite.'], { needs: 'saw' }),
      task('found', 'You found it. Tell him', 'People come here and look for something, miss. Did you find it?', ['Yes, I found it.', 'I found it.', 'Yes. I found it.', 'Yes, I did.', 'Yes.'], "Good. That doesn't need a ticket.",
        ['Yes, I finded it.', 'Yes, I was found it.', 'Yes, I did found it.'], { day: 30 }),
      task('ready', "You aren't ready. Tell him", 'Thirty days. Are you ready, miss?', ["No, but I'm coming.", "No. I'm coming.", 'No.', 'Not yet.', "No, I'm not.", "No, but I'm coming now."], "That's what everybody says. Mind the step.",
        ['No, but I coming.', "No, but I'm come.", 'No, but I comes.'], { day: 30 }),
      bye('Say goodbye to the Conductor', "I'll be on my bench. All month. All year.", 'Goodbye!', 'Goodbye, miss. Mind the step.', ['Hello!', 'Good morning!', "You're welcome!"])],
    khorchard: [
      task('found', 'Tell the farmer where you found it', "What's in your pocket, miss? It's round, and it's orange.", ['I found it on the ground.', 'It was on the ground.', 'I found it.', 'I found it under the tree.', "It's an orange."], "Then it's yours. That's the law here.",
        ['I finded it on the ground.', 'I was found it on the ground.', 'I did found it on the ground.'], { needs: 'found' }),
      task('sweet', "It's sweet. Tell the farmer", 'Eat it slowly. Close your eyes. Well?', ["It's very sweet.", 'Very sweet.', "It's sweet.", "It's delicious.", "It's so sweet."], 'I sang to that one.',
        ['It very sweet.', "It's very sweets.", 'It does very sweet.']),
      task('ladder', "Tell the farmer what you think", 'My wife says this ladder is too old. What do you think?', ["I think it's fine.", "It's fine.", "I think it's okay.", "I think it's old, too.", "I think it's too old."], 'Good. Tell her that. From far away.',
        ['I thinks it\'s fine.', "I'm think it's fine.", 'I think it fine.'], { needs: 'think' }),
      thanks('the farmer', "Take two more. The tree isn't looking.", "You're welcome. Bring back the bag. My hat is in it.")],
    khschool: [
      task('wrote', 'Tell Teacher Chen who wrote it', 'Somebody wrote "WHY" on my board. Very big. Who was it?', ['The little one wrote it.', 'The little one.', 'It was the little one.', 'The little one did.', 'She wrote it.'], 'Of course. And she wants the answer by Monday.',
        ['The little one writed it.', 'The little one was wrote it.', 'The little one did wrote it.'], { needs: 'wrote' }),
      task('time', 'Tell Teacher Chen the time', 'What time is it, miss? My watch is in the fish.', ["It's three o'clock.", "Three o'clock.", "It's three.", 'Three.'], 'Three! I can go home! ...THEY can go home. I have to look for the fish.',
        ["It three o'clock.", "It's o'clock three.", "It's three clock."]),
      task('eggs', 'Tell Teacher Chen what you do', "You're good with them, miss. They're quiet! Are you a teacher?", ['No, I sell eggs.', 'I sell eggs.', 'No, I work at the market.', "No, I'm not."], 'Eggs! They sit still, and they never ask why.',
        ['No, I sells eggs.', "No, I'm sell eggs.", 'No, I selling eggs.']),
      bye('Say goodbye to Teacher Chen', "Go now, miss. Slowly. Don't look back. They can smell it.", 'Goodbye!', 'Goodbye! ...Now RUN.', ['Hello!', 'Good morning!', "You're welcome!"])],
    khsquare: [
      task('asleep', 'You slept. Tell Auntie Egg', 'Every year the same film, dear, and every year I cry. And you?', ['I fell asleep.', 'I slept.', 'I was asleep.', 'I cried, too.', 'Me, too.'], "With THAT dog? ...Then you didn't see the barber's hat.",
        ['I falled asleep.', 'I was fell asleep.', 'I did fell asleep.'], { needs: 'cinema' }),
      task('tea', 'Tell Auntie Egg who drank it', 'Somebody drank my tea, dear! Right out of my cup!', ['The barber drank it.', 'The barber.', 'It was the barber.', 'The barber did.'], "Did he? Out of MY cup? ...Don't wash it.",
        ['The barber drinked it.', 'The barber was drank it.', 'The barber did drank it.'], { needs: 'drank' }),
      task('moon', 'Tell Auntie Egg what you liked', 'Ten tables, dear! What did you like?', ['I liked the moon.', 'The moon.', 'I liked the food.', 'I liked everything.', 'Everything.'], 'I cooked for two days, dear, and she liked the MOON.',
        ['I liking the moon.', 'I was liked the moon.', 'I did liked the moon.'], { needs: 'party' }),
      thanks('Auntie Egg', 'Take an egg home, dear. Take two! He only ever takes one.', "You're welcome, dear. Say good night to the hen.")]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });
  // Days 22 and 23 have one small question in the evening, and day 30 has two; everything else waits. (ui/parts/again.js
  // is where the talk asks for its list.)
  if (window.Again && Again.tasks) {
    var againTasks = Again.tasks, QUIET = { 22: 1, 23: 1, 30: 1 };
    Again.tasks = function (sh, list) {
      var S = window.ET && ET.S && ET.S(), few = S && QUIET[S.day] && Levels.live() === 9 ? list.filter(function (t) { return t.day; }) : [];
      return few.length ? few : againTasks(sh, list);
    };
  }

  // The line of the day: what she says to the real Daniel at bedtime (plans/09-september/english-check.md, section 2)
  var MISSIONS = [
    'Today I saw my father. He had a red kite. I didn\'t say a word.',
    'I didn\'t sleep last night. I was tired, but I was happy. I told the nurse.',
    'I bought six oranges from my mother. She counted my coins. She didn\'t know me.',
    'Daniel carried boxes all day. He dropped two, and his back hurt. We saw the nurse.',
    'My dad talked to me today. He asked about my father. "A clever man," he said.',
    'I heard his story tonight. I already knew every word. When did I forget it?',
    'I got a job! I sold forty eggs. My father was next to me all day.',
    'My sister bit Daniel. She was four years old, and she was angry. I laughed.',
    'I picked oranges today. The sweet ones were at the top. I ate three of them.',
    'Ten days ago, we came here with two bags. Today we paid, and we stayed.',
    'She forgot her lunch, and I took it to school. The teacher asked me to stay!',
    'We went to the cinema in the square. She slept before the end. I slept in March, too.',
    'I carried my mother\'s basket to the clinic. The nurse said, "The baby is fine." That was my sister!',
    'He saved his coins all month. I asked why, but he only laughed. What did he want?',
    'My father bought a ring today. He gave it to my mother. Then he "forgot" the price!',
    'We had dinner with my parents. The moon was big. They didn\'t know, and I didn\'t say it.',
    'I worked at two stalls all day. I was tired. It was a very good day.',
    'She ran, she fell, and she cut her knee. I carried her. I remembered that day.',
    'He came to say thank you, with a bag of oranges. He didn\'t know my name.',
    'Her knee was better today. I looked at my old scar. It was the same knee.',
    'I told Daniel my plan. He didn\'t stop me. He said, "I\'ll be at the bottom of the hill."',
    'I climbed the hill, but I didn\'t tell him. He gave me the string, and I held the kite.',
    'Today she was sad. I was here.',
    'Daniel\'s kite flew today! They talked for an hour on the hill. What did they say about me?',
    'She painted an orange on the red kite. I remembered it. When I was six, I painted that!',
    'My father didn\'t have the money, because he bought the ring. I paid for the photo. Nobody saw.',
    'Today was my last day at work. My mother gave me a gift, and I wanted to say "Mum".',
    'He told the last story tonight. Then he looked at us and waved. He always knew we were there!',
    'We all went up the hill with one basket. We ate, we flew the kite, and nobody was sad.',
    'I said thank you, and he didn\'t ask why. The train came, and then we left. He was happy.'
  ];

  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 9 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, r.answer.split('|').join(' '), 'ask']; });

  // Where he waits each evening (the `wait` map of places/kite-hill.js; the lines are pickup-m9-d<day>). They go home together
  // every night. No `wear`: his borrowed work shirt is the month's own costume (char-kh-him). Day 30 ends on the train (boat: no walk, no bed).
  var PICKUP = {
    1: { at: 'noodle', with: 'khnoodle', prop: 'bowls' },
    2: { at: 'stall', hold: 'box' },
    3: { at: 'halt', with: 'khcond' },
    4: { at: 'clinic', with: 'khfang' },
    5: { at: 'hillfoot' },
    6: { at: 'lane' },
    7: { at: 'stall', with: 'khdad', hold: 'box' },
    8: { at: 'clinic', with: 'khfang' },
    9: { at: 'hill', with: 'khdad', hold: 'kite' },
    10: { at: 'inndesk', with: 'khtao', hold: 'coin' },
    11: { at: 'schoolgate', with: 'khgirl', hold: 'bag' },
    12: { at: 'square', with: 'khfilm' },
    13: { at: 'stall', with: 'khdad', hold: 'orange' },
    14: { at: 'lane' },
    15: { at: 'noodle', with: 'khdad' },
    16: { at: 'table', with: 'khmum' },
    17: { at: 'orchardtrack', with: 'khdad' },
    18: { at: 'clinic', with: 'khgirl' },
    19: { at: 'innstep', hold: 'orange' },
    20: { at: 'hill', with: 'khdad', hold: 'kite' },
    21: { at: 'noodle', with: 'khnoodle', prop: 'bowls' },
    22: { at: 'hillfoot' },
    23: { at: 'innroom', hold: 'book' },
    24: { at: 'hill', with: 'khdad', hold: 'kite' },
    25: { at: 'yard', with: 'khgirl' },
    26: { at: 'square', with: 'khphoto' },
    27: { at: 'stall', with: 'khmum', hold: 'box' },
    28: { at: 'lane' },
    29: { at: 'hilltop', with: 'khdad', hold: 'kite' },
    30: { at: 'halt', with: 'khdad', boat: true }
  };
  Object.keys(PICKUP).forEach(function (d) { PICKUP[d].place = 'kite-hill'; });

  // Four are painted this month; a row with `soon` waits for its picture and is skipped.
  var SNIPPETS = [
    { id: 'snip-m9-train', at: 'khhalt', soon: 1 },
    { id: 'snip-m9-home', at: 'home', soon: 1 },
    { id: 'snip-m9-noodle', at: 'khnoodle', soon: 1 },
    { id: 'snip-m9-clinic', at: 'clinic', soon: 1 },
    { id: 'snip-m9-market', at: 'market', soon: 1 },
    { id: 'snip-m9-hill', at: 'khhill' },
    { id: 'snip-m9-step', at: 'khstep', soon: 1 },
    { id: 'snip-m9-orchard', at: 'khorchard', soon: 1 },
    { id: 'snip-m9-wrongway', night: 9, soon: 1 },
    { id: 'snip-m9-school', at: 'khschool', soon: 1 },
    { id: 'snip-m9-square', at: 'khsquare', soon: 1 },
    { id: 'snip-m9-ring', at: 'market', from: 15, soon: 1 },
    { id: 'snip-m9-moon', at: 'khsquare', from: 16, soon: 1 },
    { id: 'snip-m9-knee', at: 'clinic', from: 18 },
    { id: 'snip-m9-string', at: 'khhill', from: 22, soon: 1 },
    { id: 'snip-m9-page', night: 23, soon: 1 },
    { id: 'snip-m9-photo', at: 'khsquare', from: 26 },
    { id: 'snip-m9-goodbye', at: 'khhalt', from: 30 }
  ];

  // The houses of Kite Hill on Today's mission (ui/parts/mission.js)
  var LOOK = { home: 'kh-bld-inn', market: 'kh-bld-stall', clinic: 'kh-bld-clinic', khnoodle: 'kh-bld-noodles', khschool: 'kh-bld-school', khhalt: 'kh-bld-halt', khstep: 'kh-bld-family', khorchard: 'kh-bld-shed' };

  Levels.add(9, {
    name: 'September', story: 'Yesterday', place: 'kite-hill', home: 'kite-hill', weekday1: 1,   // day 1 is a Monday, so the school visit on day 11 is a Thursday
    shops: SHOPS, plan: PLAN, gift: { day: 30, shop: 'khhalt' },
    level: {
      help: 'off', objectiveLang: '', notes: true,   // English only by day; no phones in 2003, so his morning message is a paper note
      places: ['kite-hill'], costume: (window.KH && KH.costume) || { her: 'kh-her', him: 'kh-him' }, closet: 'kh', heads: window.KH && KH.heads, looks: window.KH && KH.looks,
      look: LOOK,
      rent: { landlord: 'Granny Tao' },   // the room at the inn, every ten days (life/rent.js)
      saving: { name: 'A photograph', total: 120, step: 10, from: 15, by: 26 }   // she pays the photographer on day 26, and nobody sees
    },
    repeats: true, shortDays: true,   // her work is at the stall most days; some days have one or two places, and day 23 only the inn
    newWords: newWords,
    missions: MISSIONS, texts: TEXTS, pickup: PICKUP, snippets: SNIPPETS,
    ready: false
  });
})();

/* May: "Anything" (plans/05-may/story.md). Bianjing, the Song capital, in the spring of 1102. She pours wine at Madam Sun's
   restaurant, he carries water, and all of the month happens in one place (game/places/bianjing.js). She says "I like it" to
   three presents she does not like, and then she goes out and finds what she does like.
   Every English line follows plans/05-may/english-check.md. Loaded last of May's files by levels/later.js, only for ?month=5,
   the practice page and saves in April and May, so January to March never see it.

   Still closed: ready is false, and Levels.missing(5) lists what is left. Open it for building with ?month=5.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-05.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'], BJ = 'bianjing';
  // art: the person's Song sheet (char-song-<id>-walk.png); like: the April sheet or townsperson to draw with if it is not
  // there. voice: the key of the recorded lines, the same people as in January. goWord: the card on the mission note.
  function place(id, o) {
    var p = window.BIANJING_CAST && BIANJING_CAST.people && BIANJING_CAST.people[id];
    return Object.assign({ icon: 'house', words: [], games: G.slice(), talk: [], goPic: '', art: 'song-' + id, like: (p && p.like) || 'clerk' }, o);
  }
  var SHOPS = {
    home:      place('him', { own: true, name: 'YOUR ROOM', title: 'Your room', npc: 'Daniel', voice: 'bf', like: 'him',
                 go: "Go up to your room, over Sun's restaurant.", goWord: 'stairs' }),
    suns:      place('sun', { icon: 'shop', name: "SUN'S RESTAURANT", title: "Sun's restaurant", npc: 'Madam Sun', voice: 'fong', go: "Go to Sun's restaurant, by the bridge.", goWord: 'bowl' }),
    bjkitchen: place('oldbo', { icon: 'shop', name: "OLD BO'S KITCHEN", title: "Old Bo's kitchen", npc: 'Old Bo', voice: 'unclebo', go: "Go to the kitchen. It's behind the restaurant.", goWord: 'cook' }),
    nightmkt:  place('fai', { icon: 'shop', name: "FAI'S STALL", title: "Fai's stall", npc: 'Fai', voice: 'fai', go: 'Go to the night market. Fai is at his stall.', goWord: 'noodles' }),
    teahouse:  place('ben', { icon: 'shop', name: "BEN'S TEA HOUSE", title: "Ben's tea house", npc: 'Young Ben', voice: 'ben', go: "Go to Ben's tea house, across the lane.", goWord: 'tea' }),
    incense:   place('mei', { icon: 'shop', name: 'INCENSE SHOP', title: 'The incense shop', npc: 'Mrs Mei', voice: 'may', go: "Go next door, to Mrs Mei's incense shop.", goWord: 'flower' }),
    robes:     place('ye', { icon: 'shop', name: 'MISTRESS YE, TAILOR', title: "Mistress Ye's shop", npc: 'Mistress Ye', voice: 'yip', go: "Go to Mistress Ye's shop. Look for the robes.", goWord: 'robe' }),
    jeweller:  place('guo', { icon: 'shop', name: 'JEWELLER', title: "Mr Guo's window", npc: 'Mr Guo', voice: 'kwok', go: 'Go to Mr Guo, the jeweller on the bridge.', goWord: 'ring' }),
    sangsyard: place('lily', { icon: 'tune', name: "SANG'S YARD", title: "Sang's Yard", npc: 'Lily', voice: 'lily', go: "Go to Sang's Yard. Lily sings there.", goWord: 'drum' }),
    shadow:    place('liu', { icon: 'tune', name: 'SHADOW THEATRE', title: 'The shadow theatre', npc: 'Grandpa Liu', voice: 'lau', go: "Go to the shadow theatre, in Sang's Yard.", goWord: 'film' }),
    templemkt: place('jay', { icon: 'shop', name: 'TEMPLE MARKET', title: 'The temple market', npc: 'Jay', voice: 'tam', go: 'Go to the market at the temple gate.', goWord: 'bird' }),
    wharf:     place('qiao', { icon: 'map', name: 'THE WHARF', title: 'The wharf', npc: 'Old Qiao', voice: 'chan', go: 'Go down to the wharf. Old Qiao is there.', goWord: 'row' }),
    drhu:      place('hu', { icon: 'heart', name: 'DOCTOR HU', title: "Dr Hu's clinic", npc: 'Dr Hu', voice: 'amy', go: 'Go to Dr Hu. Her door is by the restaurant.', goWord: 'doctor' }),
    goldenpool: place('him-hat', { icon: 'map', name: 'THE GOLDEN POOL', title: 'The Golden Pool', npc: 'Daniel', voice: 'bf', like: 'him', go: 'Go to the Golden Pool, outside the west gate.', goWord: 'row' })
  };

  // The first thing each person says when she comes in (js/alive.js, greet): `first` on her first visit where "Hello! Welcome!" is
  // wrong (Daniel does not welcome her to a picnic), then these take turns. Home starts with the quiet one: days 13 and 18 use it.
  var HELLO = {
    home: { first: 'Hey! Come up, come up!', daily: ["Oh, hi. You're back.", 'Hey, you! Come and sit down.', 'Hi, you! You smell like soup.'] },
    goldenpool: { first: "Here! I'm here, by the water!" }, drhu: { first: 'Come in. Sit here, please.' },
    suns: { daily: ["You're here! Good. Table two is hungry.", "Quick, quick! It's a busy day!", 'Ah, my quick girl! Come in!'] },
    bjkitchen: { daily: ['You! Good. Hold this onion.', "Come in, come in! Don't touch the soup.", 'Shh! The soup is thinking.'] },
    nightmkt: { daily: ['Hey, friend! Sit, sit!', 'You again! Are you hungry?', 'Hello, hello! Hot noodles here!'] },
    teahouse: { daily: ["Hey! It's you! Tea?", 'Good, a guest! Sit anywhere.', 'Shh! My mother is asleep.'] },
    incense: { daily: ['Come in, dear! It smells good today.', "Oh, it's you, dear! Sit, sit."] },
    robes: { daily: ['There you are! Stand up. Let me look.', "Come in, come in! Don't sit on the robes."] },
    jeweller: { daily: ['Ah, young lady! Look, look!', "Hello, miss. Don't be shy. Looking is free!"] },
    sangsyard: { daily: ["Hey! You're here! Listen to this.", 'Come, come! Sit in front!'] },
    shadow: { daily: ['Come in, come in. Quiet, please.', "Ah, it's you! The lamp is on."] },
    templemkt: { daily: ['Hey, my friend! Everything is cheap today!', "Look who's here! Birds? Hats? Fish?"] },
    wharf: { daily: ['Hey! Careful on the boards!', 'Hello, hello! A good wind today!'] }
  };
  Object.keys(HELLO).forEach(function (id) { SHOPS[id].hello = HELLO[id]; });

  // ---------- the evening talk at each place ----------
  // A task shows once she knows the word in `needs` (day: only that day). Nobody marks a taste right or wrong: the label tells
  // her what to say, and `no` holds the slips a Mandarin speaker really makes ("I very like it", "He like", "He doesn't likes",
  // "Yes, I like"), never another natural way to say the same thing (plans/05-may/english-check.md, section 7).
  var HI = /\b(hello|hi|hey)\b/i, EVE = /\b(good\s+evening|hello|hi)\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye|see\s+you)\b/i;
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function eve(who, ask, ok) { return { id: 'hi', label: 'Say good evening to ' + who, pic: '', re: EVE, ask: ask, ok: ok, hint: 'Good evening!', no: ['Good night!', 'Good morning!', 'Bye!'] }; }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: ['Hello!', 'Good morning!'] }; }
  // The right answer may be typed or said with or without Yes/No, and with the short or the full form (it's, it is).
  var FULL = { "it's": 'it\\W?s|it\\W+is', "he's": 'he\\W?s|he\\W+is', "they're": 'they\\W?re|they\\W+are', "i'm": 'i\\W?m|i\\W+am', "don't": 'don\\W?t|do\\W+not', "doesn't": 'doesn\\W?t|does\\W+not', "can't": 'can\\W?t|can\\W?not' };
  function words(core) { return core.replace(/[^A-Za-z0-9' ]+/g, ' ').trim().split(/\s+/).map(function (w) { var f = FULL[w.toLowerCase()]; return f ? '(' + f + ')' : w; }).join('\\W+'); }
  // Her task's own words count too: "Say you like this work" is answered "I like it." and just as well "I like this work." (known-bugs 16).
  function own(label) { var m = /^Say (?!what )(.+)$/.exec(label); return m ? m[1].replace(/\byou two are\b/g, 'we are').replace(/\byou two\b/g, 'we').replace(/\byou are\b/g, "I'm").replace(/\byou\b/g, 'I').replace(/\byour\b/g, 'my').replace(/\b(he|it|they) (is|are)\b/gi, function (x, a, b) { return a + (b === 'is' ? "'s" : "'re"); }) : ''; }
  function t(id, label, needs, ask, say, ok, no, more) {
    var core = say.replace(/^(Yes|No)[.,]\s*/, '').replace(/[.!?]+$/, ''), mine = own(label);
    var re = new RegExp('^\\W*((yes|no|oh)\\W+)?(' + words(core) + (mine ? '|' + words(mine) : '') + ')\\W*$', 'i');
    return Object.assign({ id: id, label: label, pic: '', re: re, ask: ask, ok: ok, hint: say, needs: needs, no: no }, more || {});
  }
  // days(a, b, task): only from day a to day b. The runner knows only "this one day" (task.day), so the task has no day inside
  // its days, like any other, and a day that never comes outside them (as in 04-april.js).
  function days(a, b, task) {
    return Object.defineProperty(task, 'day', { enumerable: true, get: function () {
      var s = window.ET && window.ET.S && window.ET.S(), d = s ? s.day : a; return d >= a && d <= b ? 0 : -1; } });
  }
  var TALK = {
    // He comes up between two lanes of water buckets. On days 13 and 18 they are polite, which is worse: nothing here is loud.
    home: [hi('Daniel', 'Hi. I have ten minutes.', 'Sit with me for a bit.'),
      t('save', 'Say you two need to save the coins', 'save', 'Are these coins for the boat?', 'Yes. We need to save them.', 'Into the jar, then. I like that sound.',
        ['Yes. We need save them.', 'Yes. We need to saves them.', 'Yes. We are need to save them.']),
      t('sleep', 'Say you need to sleep', 'need', 'Your eyes are red. Are you okay?', 'Yes. I need to sleep.', 'Me too. It is a long day.',
        ['Yes. I need sleep to.', 'Yes. I need to sleeping.', 'Yes. I am need to sleep.']),
      t('often', 'Say Old Bo often makes noodles', 'often', 'Noodles again! Does Old Bo often make them?', 'Yes. He often makes them.', 'Good. I like his noodles.',
        ['Yes. He often make them.', 'Yes. He is often make them.', 'Yes. He makes often them.']),
      t('ginger13', 'Say you like the ginger', '', 'You smell like the kitchen. Is the food good?', 'Yes. I like the ginger.', 'Ginger. Okay.',
        ['Yes. I very like the ginger.', 'Yes. I like the ginger very.', 'Yes. I am like the ginger.'], { day: 13 }),
      t('pizza18', 'Say you can make pizza', '', 'The whole lane smells good. Is that your food?', 'Yes. I can make pizza.', 'Pizza? Here? In this city?',
        ['Yes. I can to make pizza.', 'Yes. I can makes pizza.', 'Yes. I am can make pizza.'], { day: 18 }),
      t('jar28', "Say you don't need the jar now", '', 'Look at our jar. It is empty!', "Yes. We don't need it now.", 'I like that jar. Put a flower in it.',
        ['Yes. We not need it now.', "Yes. We doesn't need it now.", "Yes. We don't need to it now."], { day: 28 }),
      bye('Daniel', 'One more street, and then I am free.', 'Bye! See you tonight.')],
    suns: [eve('Madam Sun', 'There you are! Table six is hungry.', 'Good. Now smile. Guests like a smile.'),
      t('wine', "Say the old man doesn't want wine", 'wine', 'Does the old man want more wine?', "No. He doesn't want wine.", 'Tea, then. Go, go!',
        ["No. He don't want wine.", "No. He doesn't wants wine.", 'No. He not want wine.']),
      t('everyone', 'Say everyone likes the dumplings', 'everyone', 'The dumplings are all gone! Do they like them?', 'Yes. Everyone likes them.', 'Of course! They are from my kitchen.',
        ['Yes. Everyone like them.', 'Yes. Everyone are like them.', 'Yes. Everyone likes they.']),
      t('work', 'Say you like this work', 'like', 'You carry ten bowls now! Do you like this work?', 'Yes. I like it.', "Good. I like it too. Don't drop them!",
        ['Yes. I like.', 'Yes. I very like it.', 'Yes. I am like it.']),
      t('soup15', 'Say the soup is too salty', '', 'My new soup! Do you like it?', "No. It's too salty.", 'Ha! At last! Old Bo, more water!',
        ["No. It's too salt.", 'No. It too salty.', "No. It's salty too much."], { day: 15 }),
      bye('Madam Sun', 'The lamps are out. Go to bed, you two.', 'Bye! Six in the morning. Not seven!')],
    bjkitchen: [hi('Old Bo', 'You! Wash your hands. Then taste this.', 'Good. Now open your mouth.'),
      t('spicy', 'Say it is too spicy', 'spicy', 'This is my new sauce. Is it spicy?', "Yes. It's too spicy!", 'Good! It wakes people up.',
        ['Yes. It too spicy!', "Yes. It's too spice!", "Yes. It's spicy too much!"]),
      t('bitter', 'Say it is very bitter', 'bitter', 'Now this green one. Is it sweet?', "No. It's very bitter.", "It's good for you. Drink it all!",
        ['No. It very bitter.', "No. It's very a bitter.", "No. It's bitter very."]),
      t('cook', 'Say you can cook his soup', 'cook', 'My feet hurt. Can you cook my soup now?', 'Yes. I can cook it.', 'Then I can sit down. Good!',
        ['Yes. I can to cook it.', 'Yes. I can cooking it.', 'Yes. I am can cook it.']),
      days(13, 30, t('hate', 'Say you hate fish', 'hate', 'Look at your face! Is it the fish?', 'Yes. I hate fish!', 'Good! Now tell me why.',
        ['Yes. I am hate fish!', 'Yes. I hates fish!', 'Yes. I very hate fish!'])),
      t('stomach11', 'Say your stomach hurts a lot', '', 'No dinner? Is it your stomach?', 'Yes. It hurts a lot.', 'Too many plums. I can smell them!',
        ['Yes. It hurt a lot.', "Yes. It's hurts a lot.", 'Yes. It hurts very.'], { day: 11 }),
      t('last29', 'Say you like his food a lot', '', 'Your last night in my kitchen. Is my food okay?', 'I like it a lot.', "It's the ginger. The ginger is in my eyes.",
        ['I very like it.', 'I like a lot it.', 'I am like it a lot.'], { day: 29 }),
      thanks('Old Bo', 'One hot dumpling for the stairs. Take it!', 'Eat! Thin people make me sad.')],
    nightmkt: [eve('Fai', 'Good evening! Everything is hot. Sit, sit!', 'Careful. That bowl is very hot.'),
      t('two', 'Ask for two bowls', '', 'One bowl or two?', 'Two bowls, please.', 'Two! Coming, coming!',
        ['Two bowl, please.', 'Two of bowls, please.', 'Two the bowls, please.']),
      t('noisy', 'Say the market is very noisy', '', 'Listen to all these people! Is it noisy?', "Yes. It's very noisy.", 'What? I can hear nothing!',
        ['Yes. It very noisy.', "Yes. It's noisy very.", "Yes. It's very noise."]),
      days(14, 30, t('lamb', 'Say you like the lamb a lot', 'lamb', 'My best lamb. Do you like it?', 'Yes. I like it a lot.', 'I know! Look, no lamb on your plate.',
        ['Yes. I like a lot it.', 'Yes. I very like it.', 'Yes. I like it very.'])),
      days(14, 30, t('fish', "Say it is fresh, but you don't like fish", 'but', 'And this fish? It is very fresh!', "Yes, but I don't like fish.", 'Ha! More for me.',
        ['Yes, but I not like fish.', 'Yes, but I no like fish.', "Yes, but I don't likes fish."])),
      t('him21', 'Say the bowl is for Daniel', '', 'Two hot bowls. Who is the big one for?', "It's for Daniel.", 'Good. Take it to him. He is at table four.',
        ['It for Daniel.', "It's to for Daniel.", "It's for Daniel's."], { day: 21 }),
      t('noodles23', 'Say he likes noodles', '', 'Your Daniel eats fast! Does he like noodles?', 'Yes. He likes noodles.', "But he doesn't like beer. Look at his face!",
        ['Yes. He like noodles.', 'Yes. He is like noodles.', 'Yes. He likes a noodles.'], { day: 23 }),
      thanks('Fai', 'One sweet cake for you. No coins!', 'Come again! Bring him too.')],
    teahouse: [hi('Young Ben', 'Hi! Sit, sit. I have a new picture for you.', "It's a cat. Don't drink it yet!"),
      t('time', 'Ask what time it is', 'time', "Drink slowly. You're always in a hurry!", 'Yes. What time is it?', "It's five o'clock. You're fine.",
        ['Yes. What time it is?', 'Yes. What time is?', 'Yes. What is time it?']),
      t('oclock', "Say it is six o'clock", 'oclock', 'Listen, the drum tower! Six beats. What time is it?', "It's six o'clock.", 'Oh! Madam Sun is looking for you!',
        ["It's six o'clocks.", "It six o'clock.", "It's a six o'clock."]),
      t('hour', 'Say you have one hour', 'hour', 'Do you have time for a game?', 'Yes. I have one hour.', 'One hour! I can win three times.',
        ['Yes. I have one hours.', 'Yes. I am one hour.', 'Yes. I has one hour.']),
      t('hot26', 'Say you like your tea hot', '', 'Daniel likes his tea cold. Do you?', 'No. I like it hot.', "Good! He's the only one in this city.",
        ['No. I like hot it.', 'No. I like it is hot.', 'No. I very like it hot.'], { day: 26 }),
      thanks('Young Ben', 'No coins today. You look tired.', 'Any time. Tomorrow I can draw a fish!')],
    incense: [eve('Mrs Mei', 'Good evening, dear. Shh! The parrot is asleep.', 'Ten quiet minutes. I need them.'),
      t('parrot', 'Say he is cute but very noisy', 'parrot', 'Oh no, he is awake! Do you like him now?', "Yes, but he's very noisy.", 'I know. My husband is very quiet.',
        ['Yes, but he very noisy.', "Yes, but he's very noise.", "Yes, but he's noisy very."]),
      t('feel', 'Say you feel better', 'feel', 'Smell this one. How do you feel now?', 'I feel better.', "It's my best one. It's for sad days.",
        ['I am feel better.', 'I feels better.', 'I feel more better.']),
      t('animals', 'Say you like animals', 'animal', 'This old cat is mine too. Do you like animals?', 'Yes. I like animals.', "He doesn't like the parrot. Look at his eyes!",
        ['Yes. I like animal.', 'Yes. I very like animals.', 'Yes. I am like animals.']),
      thanks('Mrs Mei', "Take this home. It's good for sleep.", 'Sleep well, dear. Both of you.')],
    robes: [eve('Mistress Ye', "Good evening. Look, but don't touch that silk!", 'Good. Clean hands.'),
      t('for', 'Say the ribbon is for Daniel', 'for', 'A blue ribbon! Is it for you?', "No. It's for Daniel.", 'For his new hat? He is a lucky man.',
        ['No. It for Daniel.', "No. It's to for Daniel.", "No. It's for he."]),
      t('wear', 'Say you wear it every day', 'wear', 'And your blue robe? Do you wear it?', 'Yes. I wear it every day.', 'Good. I can see that. Blue is yours.',
        ['Yes. I wearing it every day.', 'Yes. I wear it every days.', 'Yes. I wears it every day.']),
      t('try', 'Ask to try the red one', 'try', 'This red one is new. Look at it!', 'Can I try it?', "It's too big for you. But yes!",
        ['Can I to try it?', 'Can I tries it?', 'Can I trying it?']),
      thanks('Mistress Ye', 'Put your coins away. This one is from me.', 'Go, go. He is waiting for you.')],
    jeweller: [hi('Mr Guo', 'Look, look! Looking is free.', 'Take your time. The bridge is not going away.'),
      t('looking', 'Say you are only looking', '', 'Do you want to buy something?', "No. I'm only looking.", 'Good. I like people with good eyes.',
        ['No. I only looking.', "No. I'm only look.", "No. I'm looking only at."]),
      t('green9', 'Say the green robe is fine', '', 'So much green! Is it your colour?', "It's fine. I like it.", "You say 'fine' a lot, miss.",
        ['It fine. I like it.', "It's fine. I like.", "It's fine. I very like it."], { day: 9 }),
      t('go12', 'Say you need to go now', '', 'Not one thing for you? Really?', 'No, thank you. I need to go.', 'Go, go! Love first, then gold.',
        ['No, thank you. I need go.', 'No, thank you. I needs to go.', 'No, thank you. I need to going.'], { day: 12 }),
      t('necklace', 'Say the necklace is beautiful', 'beautiful', 'Look at this necklace. It is from the south.', "It's beautiful!", 'Yes. And it is very, very old.',
        ['It beautiful!', "It's a beautiful!", "It's very beauty!"]),
      t('cute', 'Say the little cat is so cute', 'cute', 'And this one? A little silver cat.', "It's so cute!", 'It has one blue eye. Can you see it?',
        ['It so cute!', "It's so a cute!", "It's a so cute!"]),
      days(20, 30, t('ugly', 'Say the gold fish is really ugly', 'ugly', 'And my gold fish? With the red eyes?', "It's really ugly!", 'Ha! It is. Nobody wants it.',
        ["It's really an ugly!", 'It really ugly!', "It's ugly really!"])),
      days(5, 30, t('painter', 'Say what the old painter does', 'painter', 'See that old man with the paper? Every day!', 'He paints the city.', 'All month! And it is still not ready.',
        ['He paint the city.', 'He is paint the city.', 'He paints city the.'])),
      thanks('Mr Guo', 'Here. A red string for your hair.', 'Come back and look again!')],
    sangsyard: [hi('Lily', 'Hello! Sit here, at the front.', 'You can see everything from there.'),
      t('sing', 'Ask Lily to sing it again', 'sing', 'That is my last song. Do you want more?', 'Yes. Can you sing it again?', 'For you? Of course!',
        ['Yes. Can you to sing it again?', 'Yes. Can you singing it again?', 'Yes. Can you sings it again?']),
      t('dance', "Say you can't dance", 'dance', 'Come up here! Can you dance?', "No. I can't dance.", 'Everyone can dance! One, two, three!',
        ["No. I can't to dance.", "No. I don't can dance.", 'No. I not can dance.']),
      t('music', 'Say you like music', 'music', 'You always come back. Do you like music?', 'Yes. I like music.', 'Then come every day. I sing every day!',
        ['Yes. I very like music.', 'Yes. I am like music.', 'Yes. I like the musics.']),
      days(15, 30, t('favourite', 'Say the drum song is your favourite', 'favourite', 'Sad song, funny song, drum song. Say one!', 'The drum song is my favourite.', 'I know. Your foot tells me.',
        ['The drum song my favourite.', 'The drum song are my favourite.', 'The drum song is me favourite.'])),
      bye('Lily', 'My drum is tired now. Me too!', 'Bye! Come back tomorrow!')],
    shadow: [hi('Grandpa Liu', 'Hello, hello. Sit down and be quiet.', 'Good. The horse comes out first.'),
      t('movie', 'Say you like movies', 'movie', 'You talk about movies. Do you like them?', 'Yes. I like movies.', 'Me too! What is a movie?',
        ['Yes. I very like movies.', 'Yes. I like movie.', 'Yes. I am like movies.']),
      t('watch', 'Say you can watch them for hours', 'watch', 'My puppets are not tired. Are you?', 'No. I can watch them for hours.', 'Good! This story is four hours long.',
        ['No. I can watching them for hours.', 'No. I can to watch them for hours.', 'No. I can watch they for hours.']),
      bye('Grandpa Liu', 'And then? Come back tomorrow, and bring a coin.', 'Bye! The horse says bye too.')],
    templemkt: [hi('Jay', 'Hello! Birds, cats, dogs! All very good!', "Don't put your hand in there."),
      t('shopping', 'Say you like shopping', 'shopping', 'You again! Do you like shopping?', 'Yes. I like shopping.', 'Good! I have forty more birds.',
        ['Yes. I like shop.', 'Yes. I very like shopping.', 'Yes. I am like shopping.']),
      t('hat24', 'Say it is a present for him', '', 'That hat is very big. Is it for you?', "No. It's a present for him.", 'A hat! Good. A hat is quiet.',
        ["No. It's present for him.", "No. It's a present for he.", 'No. It a present for him.'], { day: 24 }),
      bye('Jay', "It's late. The birds are tired.", 'Bye! Say bye, bird. BYE!')],
    wharf: [hi('Old Qiao', 'There you are. Mind the wet steps.', 'Good. Dry feet. That is a good start.'),
      t('swim', "Say you can't swim", 'swim', 'The sea is big. Can you swim?', "No. I can't swim.", 'Then sit in the middle.',
        ["No. I can't to swim.", "No. I don't can swim.", "No. I can't swimming."]),
      t('row', 'Say you can row', 'row', 'My arms are old. Can you row?', 'Yes. I can row.', 'Good. The river likes strong hands.',
        ['Yes. I can to row.', 'Yes. I can rowing.', 'Yes. I am can row.']),
      t('city30', 'Say you really like this city', '', 'Look back one time. Do you like this city?', 'Yes. I really like it.', 'Everyone does. But the river is waiting.',
        ['Yes. I really very like it.', 'Yes. I really like.', 'Yes. I like really it.'], { day: 30 }),
      thanks('Old Qiao', 'Your two seats are by the lamp. They are dry.', 'Good. Now go and get your young man.')],
    drhu: [hi('Dr Hu', 'Come in. Sit down, please.', 'Let me see your face. It is green.'),
      t('plums11', 'Say the plums are too sour', '', 'Nine plums! Do you like them?', "No. They're too sour.", 'Then tell him that. It is good medicine.',
        ['No. They too sour.', "No. They're too sours.", 'No. They is too sour.'], { day: 11 }),
      thanks('Dr Hu', "Drink this. It's bitter, sorry.", 'Drink it all. And tell him the truth.')],
    goldenpool: [hi('Daniel', "Come here, quick! It's starting!", 'The red boat is mine. I mean, I like it.'),
      t('sweet25', 'Say you like the sweet ones', '', 'Rice dumplings! Do you like the salty ones?', 'No. I like the sweet ones.', 'Sweet? Really? Then all the salty ones are mine!',
        ['No. I very like the sweet ones.', 'No. I like the sweets ones.', 'No. I am like the sweet ones.'], { day: 25 }),
      thanks('Daniel', 'This red string is for your arm.', "It's good luck. Don't lose it.")]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // People in the story who teach no lesson (plans/05-may/story.md, "People"), and the voices of the street.
  function person(id, voice, name, role, kokoro) { var p = window.BIANJING_CAST && BIANJING_CAST.people[id]; return Object.assign({ name: name, voice: voice, role: role, art: 'song-' + id, like: (p && p.like) || 'clerk' }, kokoro ? { kokoro: kokoro } : {}); }
  var PEOPLE = {
    qing:    person('qing', 'coco', 'Qingzhao', 'a young wife of nineteen who always says what she likes (the poet Li Qingzhao, before anyone knew her name)'),
    ming:    person('ming', 'bjming', 'Mingcheng', 'her husband, a student; pawns his coat to buy old rubbings'),
    zhang:   person('zhang', 'ho', 'Master Zhang', 'the painter on the bridge; his long picture has no name yet'),
    wang:    person('wang', 'wu', 'Old Wang', 'the water carrier who lends Daniel two of his lanes'),
    clerk:   person('clerk', 'wong', 'The boat clerk', 'sells the seats at the wharf'),
    monk:    person('monk', 'bjmonk', 'The monk', 'sweeps the temple gate', 'bm_fable'),
    guard:   person('guard', 'bjguard', 'A guard', 'stands at the city gate', 'am_adam'),
    player:  person('player', 'bjplayer', 'An opera player', "stands on a pole in Sang's Yard", 'am_fenrir'),
    kid:     person('kid', 'bjkid', 'A child', 'runs after the parrot', 'af_kore'),
    kid2:    person('kid2', 'bjkid2', 'A little girl', 'has a coloured cord on her arm', 'af_river'),
    w1:      person('w1', 'bjw1', 'A woman', 'in the street', 'bf_emma'),
    w2:      person('w2', 'bjw2', 'A shopper', 'in the street', 'af_aoede'),
    w3:      person('w3', 'bjw3', 'A neighbour', 'in the lane', 'af_alloy'),
    m1:      person('m1', 'bjm1', 'A merchant', 'a guest from far away', 'am_eric'),
    m2:      person('m2', 'bjm2', 'A porter', 'on the bridge', 'am_echo'),
    m3:      person('m3', 'bjm3', 'A scholar', 'at the temple market', 'bm_george'),
    m4:      person('m4', 'bjm4', 'A boatman', 'on the river', 'bm_lewis')
  };

  // The 30 days (plans/05-may/build.md). The third place of a day has the talk, so it is never the temple market, the shadow
  // theatre, Dr Hu or the Golden Pool, which are open for one or two days of the month.
  var PLAN = [
    ['wharf', 'suns', 'home'], ['bjkitchen', 'incense', 'nightmkt'], ['suns', 'teahouse', 'home'], ['bjkitchen', 'wharf', 'jeweller'], ['suns', 'templemkt', 'home'],
    ['bjkitchen', 'incense', 'teahouse'], ['suns', 'shadow', 'sangsyard'], ['robes', 'bjkitchen', 'home'], ['incense', 'suns', 'jeweller'], ['home', 'templemkt', 'nightmkt'],
    ['drhu', 'teahouse', 'bjkitchen'], ['suns', 'incense', 'jeweller'], ['bjkitchen', 'teahouse', 'home'], ['nightmkt', 'wharf', 'jeweller'], ['sangsyard', 'templemkt', 'suns'],
    ['shadow', 'teahouse', 'bjkitchen'], ['wharf', 'nightmkt', 'incense'], ['suns', 'bjkitchen', 'home'], ['robes', 'teahouse', 'sangsyard'], ['templemkt', 'suns', 'jeweller'],
    ['bjkitchen', 'shadow', 'nightmkt'], ['teahouse', 'suns', 'incense'], ['bjkitchen', 'wharf', 'nightmkt'], ['suns', 'templemkt', 'robes'], ['goldenpool', 'nightmkt', 'home'],
    ['suns', 'bjkitchen', 'teahouse'], ['sangsyard', 'shadow', 'jeweller'], ['suns', 'wharf', 'home'], ['incense', 'teahouse', 'bjkitchen'], ['suns', 'jeweller', 'wharf']];

  // The line of the day (the final list: plans/05-may/english-check.md, section 2).
  var MISSIONS = [
    "I like this city. We're in my history book!", "It's too salty. And this one is dirty water!", 'Do you like tea? Ben makes pictures in it!',
    "I don't need a present. Anything is fine.", 'Thank you for the parrot. I like it.', "Do you like birds? Our parrot says 'More wine!'",
    'I like this song. Can you sing it?', "It's fine, really. I like this green robe.", "Mrs Mei likes the parrot a lot. It's our secret.",
    'The plums taste really sour. I like them.', "I wear green, but I hate it. Daniel doesn't know.", "Daniel is very angry. I don't know what I like.",
    "I like ginger and pepper. I don't like bitter food.", "Everyone likes the fish, but I don't. I like lamb!", 'The drum song is my favourite. I want to listen again!',
    'I miss movies. I can watch the puppets for hours!', "I can't swim, but I can row. I feel strong!", 'I can cook pizza! And Daniel knows what I like.',
    "I don't like green. I want to try the blue one.", 'This necklace is beautiful. That gold fish is very ugly!', "I don't like the parrot. I really like you, and I'm sorry.",
    "He likes cold tea. He can drive, but he can't sing!", "Daniel doesn't like beer. He's too kind, and he drinks it!", 'This hat is for you. You look really cute in it!',
    'I really like the sweet ones. He likes the salty ones!', 'My favourite food is pizza. Now everyone wants to try it!', "I can sing, but it's not beautiful. Daniel likes it a lot!",
    "What time is it now? It's one o'clock, and I can't sleep!", "I really like it here. I want to stay, but we can't.", "I like this ring. We can't buy it, and that's fine."];

  // There is no phone in 1102: his morning text is a paper note by the bed. The notes are the text-m5-d<day> rows of
  // curriculum/lines/05-story.csv; the short form the level needs is read from them.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 5 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, String(r.answer || '').split('|').join(' '), 'like']; });

  // Where he waits each evening (ui/parts/pickup.js; the spots are the `wait` map of places/bianjing.js; the nights are in
  // story.md, "His evening", and the lines are the pickup-m5-d<day> rows). Days 12 to 19 she goes up alone: they share the room,
  // and they are polite. sad: the sad picture (12, the fight; 15, two bowls and one of them cold). with: who stands beside him.
  // hold: his first wages (4), the lantern he looks for the parrot with (9), a cup of something cold (10, 22), and his list (17, 18). secret: tonight's line in the diary is not for
  // him (9, 11), so the diary asks her to say it out loud, not to him.
  var PICKUP = {
    1: { at: 'wharf' }, 2: { at: 'well' }, 3: { at: 'bridge' }, 4: { at: 'bridge', hold: 'coin' }, 5: { at: 'templegate' },
    6: { at: 'well', sleep: true }, 7: { at: 'storyfence' }, 8: { at: 'tailor', with: 'song-ye' }, 9: { at: 'lantern', hold: 'lantern', secret: true }, 10: { at: 'noodles', with: 'song-fai', hold: 'tea' },
    11: { at: 'clinic', secret: true }, 12: { at: 'incense', with: 'song-mei', alone: true, sad: true }, 13: { at: 'noodles', alone: true }, 14: { at: 'well', alone: true },
    15: { at: 'noodles', with: 'song-fai', prop: 'bowls', alone: true, sad: true }, 16: { at: 'oxyard', alone: true }, 17: { at: 'wharf', with: 'song-qiao', hold: 'page', alone: true },
    18: { at: 'kitchen', with: 'song-oldbo', hold: 'page', alone: true }, 19: { at: 'tailorwindow', alone: true }, 20: { at: 'bridgerail' }, 21: { at: 'noodles', with: 'song-fai', prop: 'bowls' },
    22: { at: 'teahouse', with: 'song-ben', hold: 'tea' }, 23: { at: 'wineshop', with: 'song-m1' }, 24: { at: 'templegate' }, 25: { at: 'pool' }, 26: { at: 'kitchen', with: 'song-oldbo' },
    27: { at: 'sangsyard', with: 'song-lily' }, 28: { at: 'wharf', with: 'song-qiao' }, 29: { at: 'incensewindow', with: 'song-mei' }, 30: { at: 'bridge' }
  };
  Object.keys(PICKUP).forEach(function (d) { PICKUP[d].place = BJ; });

  // Snippets (plans/05-may/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: its painting is not made yet, so the game skips it. Most end on their own day: her clothes change with the days.
  var SNIPPETS = [
    { id: 'snip-m5-boat', at: 'wharf', from: 1, to: 1 }, { id: 'snip-m5-spoon', at: 'bjkitchen', from: 2, to: 6 }, { id: 'snip-m5-parrot', night: 5 },
    { id: 'snip-m5-green', at: 'suns', from: 9, to: 9 }, { id: 'snip-m5-quarrel', night: 12 }, { id: 'snip-m5-drum', at: 'sangsyard', from: 15, to: 15 },
    { id: 'snip-m5-list', at: 'home', from: 18, to: 18 }, { id: 'snip-m5-blue', at: 'robes', from: 19, to: 19 }, { id: 'snip-m5-bowls', night: 21 },
    { id: 'snip-m5-hat', night: 24 }, { id: 'snip-m5-pizza', at: 'suns', from: 26, to: 26 }, { id: 'snip-m5-sing', at: 'sangsyard', from: 27 },
    { id: 'snip-m5-ring', at: 'jeweller', from: 30, to: 30 }, { id: 'snip-m5-bridge', night: 30 }];

  // ---------- what they wear, and it changes in the story ----------
  // Actors.costume reads this every time it draws, so it can follow the day. The green robe comes from Mistress Ye on day 8 and
  // she wears it for four days (story.md); on day 12 it is her work clothes again, and on day 19 she chooses the blue one herself; his straw hat is her present on the evening
  // of day 24. The morning of a day still has yesterday's clothes: the change comes after that day's first job.
  var GREEN = 8, WORK = 12, BLUE = 19, HAT = 24;
  function save() { return (window.ET && window.ET.S && window.ET.S()) || null; }
  function after(s, day) { return s.day > day || (s.day === day && (s.phase === 'nap' || s.phase === 'asleep' || (s.phase === 'tasks' && s.visit >= 1))); }
  var COSTUME = {
    get her() { var s = save(); return !s || !after(s, GREEN) ? 'song-her' : after(s, BLUE) ? 'song-her-blue' : s.day < WORK ? 'song-her-green' : 'song-her'; },
    get him() { var s = save(), g = window.ET && window.ET.G; if (!s || s.day < HAT) { return 'song-him'; } return s.day > HAT || s.phase === 'asleep' || s.carry || s.pickDone === HAT || (s.phase === 'nap' && g && g.busy) ? 'song-him-hat' : 'song-him'; },
    // the walk home with him on her back: one sheet of the two of them (tools/draft/bianjing/carry.py), in what they wear that evening
    get 'her-carry'() { return 'song-her-carry' + (COSTUME.him === 'song-him-hat' ? '-hat' : COSTUME.her.slice(8)); }
  };

  if (window.Actors) { ['', '-green', '-blue', '-hat'].forEach(function (k) { Actors.WHO['song-her-carry' + k] = { walk: 1, fh: 72, world: 5 }; }); }

  // The night market shuts for two hours before dawn, so its stalls and Sang's Yard are open while she looks for him.
  var CITY = window.Places && Places.get && Places.get(BJ);
  var LATE = ((CITY && CITY.B) || []).filter(function (b) { return b.late && b.open; }).map(function (b) { return b.id; });
  ['nightmkt', 'sangsyard', 'jeweller'].forEach(function (id) { if (LATE.indexOf(id) < 0) { LATE.push(id); } });

  // Pictures of the places and faces of the people, for Today's mission and the word book (ui/parts/mission.js, speaker.js head).
  var LOOK = {}, HEADS = { get bf() { return COSTUME.him === 'song-him-hat' ? 'bj-him-hat' : 'bj-him'; }, get her() { return 'bj-' + COSTUME.her.slice(5); }, unclebo: 'bj-oldbo', fong: 'bj-sun', ben: 'bj-ben', yip: 'bj-ye', may: 'bj-mei', kwok: 'bj-guo', lau: 'bj-liu', lily: 'bj-lily',
    tam: 'bj-jay', fai: 'bj-fai', amy: 'bj-hu', ho: 'bj-zhang', coco: 'bj-qing', bjming: 'bj-ming', chan: 'bj-qiao', wu: 'bj-wang', wong: 'bj-clerk' };
  Object.keys(SHOPS).forEach(function (id) { LOOK[id] = 'assets/may/bld-' + id + '.png'; });

  Levels.add(5, {
    name: 'May',
    story: 'Anything',
    place: BJ,
    home: BJ,                        // the room over Sun's restaurant: each day starts at its door
    shops: SHOPS,
    people: PEOPLE,
    plan: PLAN,
    gift: { day: 24, shop: 'robes' },   // the blue ribbon for his hat: Mistress Ye takes no coins for it
    // Coins, no rent. objectiveLang is '' on purpose: January's 'zh' would carry over (Levels.apply), and May's goals are English.
    level: {
      places: [BJ], costume: COSTUME, objectiveLang: '',
      walks: { 'pickup-m5-d12-a4': 'bridgerail' },   // day 12: from Mrs Mei's shop out onto the bridge, where they fight (ui/parts/pickup.js)
      look: LOOK, heads: HEADS,      // the houses and faces of Bianjing on Today's mission, in the word book, the bag and the diary
      // Chloe and Daniel talk, blink and change their look (ui/parts/speaker.js); low: from the fight on the bridge (the evening of
      // day 12) to the two bowls (15) both start from a sad face, and a right answer gets a small smile, no laugh
      looks: ['bf', 'her'], low: function () { var s = save(), d = s ? s.day : 0; return d > 12 && d < 16 || d === 12 && s.phase === 'nap'; },
      help: 'off',                   // no Chinese help lines from May on (plans/subtitle-fade-plan.md); evenings, story screens and snippets keep theirs
      notes: true,                   // no phone here: his morning text is a paper note (formats/text.js)
      late: LATE,                    // open in the evening (js/main.js, Town.isOpen)
      nights: true,                  // every night has its caption in bed, the nights with him too (js/main.js, nap)
      // Two seats on Old Qiao's boat: the jar is empty until the first pay day (day 4), then 20 coins go in after each day's
      // work, and it is full when Madam Sun pays her on the morning of day 28. Shown at the bottom of Today's mission and in her
      // bag ("Boat: 240 of 600 coins", ui/parts/mission.js).
      boat: 30,   // the last evening ends on Old Qiao's boat: no walk home and no bed (ui/parts/pickup.js, away)
      saving: { name: 'Boat', total: 600, step: 20, first: 4, by: 28 },
      rent: false,                   // Madam Sun gives them the room
      // The bag (plans/inventory.md). Master Zhang's sketch is the keepsake, so it is in the bag's own file, not here.
      bag: [
        { id: 'cage5', from: 5, out: 9, pic: 'parrot', name: "Daniel's parrot", line: 'It says one thing. It says it at four in the morning.' },
        { id: 'plums5', from: 10, out: 10, pic: 'plums', name: 'sour plums with ginger', line: 'They are really sour. He is watching me.' },
        // hers from the temple market (her second place that day) until he puts it on; Mistress Ye ties the blue ribbon at the third
        { id: 'hat5', from: 24, name: 'a straw hat', line: "It's a present for him. Don't tell him!",
          get morning() { var s = save(); return !!s && (s.phase === 'nap' || (s.phase === 'tasks' && s.visit >= 2)); },
          get out() { var s = save(); return s && (s.carry || s.pickDone === HAT) ? 23 : 24; },
          get pic() { var s = save(); return s && s.phase === 'tasks' ? 'strawhat' : 'strawhat-ribbon'; } }
      ]
    },
    missions: MISSIONS,
    texts: TEXTS,
    pickup: PICKUP,
    snippets: SNIPPETS,
    ready: false
  });
})();

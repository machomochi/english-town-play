/* April: "Soldier Number Three" (plans/04-april/story.md). Chang'an, the Tang capital, in the spring of 751. Everybody calls
   her A-Luo at first, Daniel is one of forty soldiers, and all of the month happens in one place (game/places/changan.js).
   Ids, names, sheets, the plan of days and the spots where he waits: plans/04-april/build-notes.md. Loaded last of April's
   files by levels/later.js, for ?month=4, the practice page and a save in March or later, so January and February never see it.

   Open since 25 December 2026 (Daniel: "you can open frb to april yes"): ready is true, so it starts when March is clear.
   The words each place teaches, and their order, come only from curriculum/words.csv (game/levels/words-04.js). */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  // art: the person's Tang sheet (char-<art>-walk.png); like: the townsperson it is made from (tools/costume.py), to draw
  // with if the sheet is not there. kokoro: the voice. goWord: the card on the mission note.
  function place(o) { return Object.assign({ icon: 'house', words: [], games: G.slice(), talk: [], goPic: '' }, o); }
  var SHOPS = {
    home:       place({ own: true, name: "THE GENERAL'S HOUSE", title: "The General's house", npc: 'Auntie Feng', voice: 'feng', kokoro: 'bf_isabella', art: 'tang-feng', like: 'look-5',
                        go: 'Go to the kitchen door. Auntie Feng is there.', goWord: 'kitchen' }),
    parkclinic: place({ name: 'MEDICINE HALL', title: 'The Medicine Hall', npc: 'Doctor An', voice: 'dran', kokoro: 'af_bella', art: 'tang-dran', like: 'nurse',
                        go: 'Go to the Medicine Hall in the West Market.', goWord: 'medicine' }),
    fruit:      place({ icon: 'shop', name: 'FRUIT STALL', title: 'The fruit stall', npc: 'Old Zhou', voice: 'zhou', kokoro: 'am_echo', art: 'tang-zhou', like: 'jo',
                        go: "Go to Old Zhou's fruit stall in the West Market.", goWord: 'fruit' }),
    picnic:     place({ name: 'KITE CORNER', title: 'The kite corner', npc: 'Auntie Yu', voice: 'kiteyu', kokoro: 'af_sarah', art: 'tang-kiteyu', like: 'may',
                        go: 'Go to the kite corner on the lawn, by the pool.', goWord: 'kite' }),
    pond:       place({ name: 'TEA STALL', title: 'The tea stall', npc: 'Jay', voice: 'jay', kokoro: 'bm_lewis', art: 'tang-jay', like: 'waiter',
                        go: 'Go to the tea stall by the boats.', goWord: 'tea' }),
    pavilion:   place({ name: 'THE PAVILION', title: 'The pavilion', npc: 'Lady Wei', voice: 'ladywei', kokoro: 'af_aoede', art: 'tang-ladywei', like: 'passer-lily',
                        go: "Go to Lady Wei's pavilion in the garden.", goWord: 'garden' }),
    dogs:       place({ name: 'THE BARRACKS', title: 'The barracks gate', npc: 'Sergeant Guo', voice: 'guo', kokoro: 'bm_daniel', art: 'tang-guo', like: 'office-man',
                        go: 'Go to the barracks gate. Ask for Sergeant Guo.', goWord: 'horse' }),
    photo:      place({ icon: 'shop', name: 'PAINTING SHOP', title: 'The painting shop', npc: 'Master Liu', voice: 'liu', kokoro: 'bm_fable', art: 'tang-liu', like: 'wu',
                        go: "Go to Master Liu's painting shop in the East Market.", goWord: 'photo' })
  };

  // ---------- the evening talk at each place ----------
  // A task shows once she knows the word in `needs` (day: only that day). `no`: slips a Mandarin speaker really makes (he for
  // she, a missing "is", the wrong verb, not and no), never another natural way to say the right thing. What she says uses
  // the full forms am, is, are, not. She never says a true "You are ..." here: that is the story's blink (story.md).
  var HI = /\b(hello|hi|hey)\b/i, EVE = /\b(good\s+evening|hello|hi)\b/i, TH = /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, BYE = /\b(bye|goodbye)\b/i;
  function hi(who, ask, ok) { return { id: 'hi', label: 'Say hello to ' + who, pic: '', re: HI, ask: ask, ok: ok, hint: 'Hello!', no: ['Bye!', 'Good night!', 'Thank you!'] }; }
  function eve(who, ask, ok) { return { id: 'hi', label: 'Say good evening to ' + who, pic: '', re: EVE, ask: ask, ok: ok, hint: 'Good evening!', no: ['Good night!', 'Good morning!', 'Bye!'] }; }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: TH, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok) { return { id: 'bye', label: 'Say goodbye to ' + who, pic: '', re: BYE, ask: ask, ok: ok, hint: 'Bye!', no: ['Hello!', 'Good morning!'] }; }
  // t(id, label, needs, ask, right answer, ok, three wrong ones): the right answer may be typed or said with or without Yes/No
  function t(id, label, needs, ask, say, ok, no, more) {
    var core = say.replace(/^(Yes|No)[.,]\s*/, '').replace(/[.!?]+$/, '');
    var re = new RegExp('^\\W*((yes|no|oh)\\W+)?' + core.replace(/[^A-Za-z0-9' ]+/g, ' ').trim().split(/\s+/).join('\\W+') + '\\W*$', 'i');
    return Object.assign({ id: id, label: label, pic: '', re: re, ask: ask, ok: ok, hint: say, needs: needs, no: no }, more || {});
  }
  // days(a, b, task): only from day a to day b (Little Five is ten, and eleven from his birthday on day 28). The runner knows
  // only "this one day" (task.day), so the task has no day inside its days, like any other, and a day that never comes outside them.
  function days(a, b, task) {
    return Object.defineProperty(task, 'day', { enumerable: true, get: function () {
      var s = window.ET && window.ET.S && window.ET.S(), d = s ? s.day : a; return d >= a && d <= b ? 0 : -1; } });
  }
  var TALK = {
    home: [eve('Auntie Feng', 'There you are! You are always late.', 'Good. Sit down and eat.'),
      t('mine', 'Say the sock is not yours', 'mine', 'Look at this old sock. Is it yours?', 'No. It is not mine.', 'A soldier, then. I knew it.',
        ['No. It not mine.', 'No. It is not my.', 'No. It is not me.']),
      t('clean', 'Say the dress is clean', 'clean', "Is the Lady's dress clean?", 'Yes. It is clean.', 'Good. Hang it by the window.',
        ['Yes. It clean.', 'Yes. It are clean.', 'Yes. She is clean.']),
      t('they', 'Say where the two maids are', 'they', 'Where are the two new maids?', 'They are in the kitchen.', 'In my kitchen? Oh no.',
        ['They is in the kitchen.', 'They in the kitchen.', 'She is in the kitchen.']),
      t('ready', 'Say you two are ready', 'we', 'So many cups to wash! Are you and the new girl ready?', 'Yes. We are ready.', 'Good girls. Start with the big bowls.',
        ['Yes. We is ready.', 'Yes. We ready.', 'Yes. Us are ready.']),
      thanks('Auntie Feng', 'Here. The last bun is for you.', 'Eat it slowly. Now, bed!')],
    parkclinic: [eve('Doctor An', 'Good evening. Come in, come in.', 'Sit down, please.'),
      t('sick', 'Say your soldier is sick', 'sick', 'Is it your soldier again? Is he sick?', 'Yes. He is sick.', 'Soldiers are never sick. But okay.',
        ['Yes. She is sick.', 'Yes. He sick.', 'Yes. He are sick.']),
      t('stomach', 'Say what hurts him', 'hurt', 'Is it his head?', 'No. His stomach hurts.', 'Ah. Too much bread.',
        ['No. Her stomach hurts.', 'No. He stomach hurts.', 'No. His stomach hurt.']),
      t('better', 'Say his headache is better', 'better', 'And his headache? Is it better today?', 'Yes. It is better.', 'Good. My tea works.',
        ['Yes. It better.', 'Yes. It is gooder.', 'Yes. It are better.']),
      thanks('Doctor An', 'This medicine is for him. It is very bitter.', 'Now he can rest. You too.')],
    fruit: [hi('Old Zhou', 'Hello, hello! Look at my pears!', 'This one is ripe. That one is only pretty.'),
      t('ripe', 'Say the pears are ripe', 'ripe', 'Take these two pears. Are they okay?', 'Yes. They are ripe.', 'Ha! You have good hands.',
        ['Yes. They is ripe.', 'Yes. They ripe.', 'Yes. They are ripes.']),
      t('sour', 'Say the plum is very sour', 'very', 'Now this little green one. Eat it!', 'It is very sour!', 'Ha ha! Look at your face!',
        ['It very sour!', 'It is sour very!', 'It is a very sour!']),
      t('heavy', 'Say the basket is not heavy', 'heavy', 'Careful with that basket! Is it heavy?', 'No. It is not heavy.', 'Strong girl! You can work here.',
        ['No. It not heavy.', 'No. It is no heavy.', 'No. It no heavy.']),
      t('melon', 'Say what you miss from home', 'miss', 'Tell me about the fruit at your home.', 'I miss watermelon.', 'Water... melon? What is that?',
        ['I am miss watermelon.', 'I missing watermelon.', 'I am watermelon.']),
      thanks('Old Zhou', 'One pear for you. No coins!', 'Come back tomorrow!')],
    picnic: [hi('Auntie Yu', 'Hello, dear! Come and sit on the grass.', 'My kites are happy to see you.'),
      t('windy', 'Say it is windy', 'windy', 'Look at the trees! Is it good for a kite?', 'Yes. It is windy.', 'Then hold this one. Hold it well!',
        ['Yes. It windy.', 'Yes. It is wind.', 'Yes. It are windy.']),
      t('hungry', 'Say you are hungry', 'hungry', 'I have warm bread here. Are you hungry?', 'Yes. I am hungry.', 'Eat, eat. There is more.',
        ['Yes. I hungry.', 'Yes. I is hungry.', 'Yes. I am hunger.']),
      t('them', 'Say the kite is for the children', 'them', 'Is this kite for those children?', 'Yes. It is for them.', 'How nice! Look at them run.',
        ['Yes. It is for they.', 'Yes. It for them.', 'Yes. It is for their.']),
      t('together', 'Say you and Daniel are together', 'together', 'And that young soldier? Are you two together?', 'Yes. We are together.', 'I knew it! He looks at you all day.',
        ['Yes. We together.', 'Yes. We is together.', 'Yes. Us are together.']),
      bye('Auntie Yu', 'The drum! Go home, dear, quick!', 'Bye, dear! Run!')],
    pond: [hi('Jay', 'Hello! Tea, or a boat?', 'Sit, sit. The tea is hot.'),
      t('quiet', 'Say this corner is quiet', 'quiet', 'I love this little corner. Is it quiet?', 'Yes. It is quiet.', 'Only me and the ducks.',
        ['Yes. It quiet.', 'Yes. It is quite.', 'Yes. It is a quiet.']),
      t('cool', 'Say the water is cool', 'cool', 'Put your hand in. Is the water warm?', 'No. It is cool.', 'The ducks love it.',
        ['No. It cool.', 'No. It are cool.', 'No. He is cool.']),
      t('away', 'Say your home is far away', 'away', 'Is your home near here?', 'No. It is far away.', 'Then have more tea.',
        ['No. It far away.', 'No. It is away far.', 'No. It is far way.']),
      t('canal', 'Ask if the canal is far', 'canal', 'Where to? The canal?', 'Yes. Is it far?', 'Not far. Under the bridge and out.',
        ['Yes. It is far?', 'Yes. Is far?', 'Yes. Are it far?']),
      t('boat', 'Say it is your boat', 'boat', 'A boat is waiting under the bridge. Whose is it?', 'It is our boat.', 'Then sit down and hold on!',
        ['It is we boat.', 'It is ours boat.', 'It our boat.'], { day: 30 }),
      thanks('Jay', 'Here is your tea. And one for him.', 'Any time!')],
    pavilion: [eve('Lady Wei', 'Who is there?', 'Come in. The door is open.'),
      t('tea', 'Give Lady Wei her tea', '', 'It is a fine day. I am very happy.', 'Here is your tea, my lady.', 'It is very good tea.',
        ['Here your tea, my lady.', 'Here is you tea, my lady.', 'Here is her tea, my lady.'], { day: 1 }),
      t('sisters', 'Tell her about your sisters', 'daughter', 'I am an only daughter. And your family? Is it big?', 'Yes. I have four sisters.', 'Four! Is your house very noisy?',
        ['Yes. I have four sister.', 'Yes. I am four sisters.', 'Yes. I has four sisters.']),
      days(1, 27, t('years', 'Say how old your brother is', 'years', 'And your little brother? How old is he?', 'He is ten years old.', 'Ten! A good age for kites.',
        ['He has ten years old.', 'He is ten year old.', 'His is ten years old.'])),
      days(28, 30, t('years2', 'Say how old your brother is', 'years', 'And your little brother? How old is he now?', 'He is eleven years old.', 'Eleven! Is he too big for a kite?',
        ['He has eleven years old.', 'He is eleven year old.', 'His is eleven years old.'])),
      t('secret', 'Say it is your secret, together', 'secret', 'I have a letter here. Nobody knows. Is it our secret?', 'Yes. It is our secret.', 'Good. Now I can sleep.',
        ['Yes. It is we secret.', 'Yes. It is us secret.', 'Yes. It our secret.']),
      t('pin', 'Say the pin is yours now', 'mine', 'This pin is from my hair. It is for you.', 'Now it is mine!', 'A gift from a friend.',
        ['Now it is my!', 'Now it mine!', 'Now it is me!'], { day: 27 }),
      { id: 'bye', label: 'Say good night to Lady Wei', pic: '', re: /\b(good\s*night|bye|goodbye)\b/i, ask: 'It is late. The garden is dark.', ok: 'Good night. Sleep well.', hint: 'Good night!', no: ['Good evening!', 'Good morning!', 'Hello!'] }],
    dogs: [eve('Sergeant Guo', 'Stop! Who is there?', 'Oh. The maid. Be quick.'),
      t('thin', 'Say which soldier is yours', 'thin', 'I have forty soldiers. Which one is yours?', 'He is tall and thin.', 'They are all tall and thin!',
        ['He tall and thin.', 'She is tall and thin.', 'He are tall and thin.']),
      t('strong', 'Say he is not strong', 'strong', 'Number Three? Is he strong?', 'No. He is not strong.', 'I know. The bucket is stronger.',
        ['No. He not strong.', 'No. He is no strong.', 'No. She is not strong.']),
      t('funny', 'Say he is very funny', 'funny', 'Then what is good about him?', 'He is very funny.', 'Funny? Soldiers are not funny.',
        ['He is very funny man.', 'He very funny.', 'He is funny very.']),
      t('him', 'Say the bread is for him', 'him', 'That bread smells good. Is it for me?', 'No. It is for him.', 'Hm. Go in. One minute!',
        ['No. It is for he.', 'No. It is for his.', 'No. It for him.']),
      bye('Sergeant Guo', 'That is the drum. Go home!', 'Walk fast!')],
    photo: [hi('Master Liu', "Come in, come in! Don't touch the paint.", 'Sit still, please. You are not a fish.'),
      t('sad', 'Say the lady in the picture is sad', 'sad', 'Look at this lady. Is she happy?', 'No. She is sad.', 'Yes. It is in her eyes.',
        ['No. He is sad.', 'No. She sad.', 'No. She is sadly.']),
      t('angry', 'Say how the man looks', 'angry', 'Now this old man. Look at his face!', 'He is angry.', 'He is always angry. He is my brother.',
        ['She is angry.', 'He angry.', 'He is anger.']),
      t('busy', 'Say the two maids are busy', 'busy', 'And these two maids, with all the boxes?', 'They are busy.', 'Right. I never see them sit.',
        ['They is busy.', 'They busy.', 'She is busy.']),
      t('miss', 'Say you miss your family', 'miss', 'Is your family here, in this city?', 'No. I miss them.', 'Tell me their faces. I can paint them.',
        ['No. I miss they.', 'No. I am miss them.', 'No. I miss their.']),
      thanks('Master Liu', 'This little picture is for you.', 'Careful! It is still wet.')]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });
  delete SHOPS.pavilion.talk[1].needs;   // day 1's tea needs no new word

  // People in the story who teach no lesson (plans/04-april/story.md, "The people").
  var PEOPLE = {
    generalli: { name: 'General Li', voice: 'generalli', role: 'the hero of the film; marries Lady Wei by order', art: 'tang-generalli', like: 'barista', kokoro: 'am_michael' },
    motherluo: { name: 'Mother Luo', voice: 'motherluo', role: "the maid's mother; sells flatbread", art: 'tang-motherluo', like: 'grandma', kokoro: 'bf_emma' },
    sis1:      { name: 'Sister One', voice: 'sis1', role: "the maid's eldest sister; plays chess in Bread Lane", art: 'tang-sis1', like: 'student', kokoro: 'af_nicole' },
    sis2:      { name: 'Sister Two', voice: 'sis2', role: "the maid's sister", art: 'tang-sis2', like: 'look-7', kokoro: 'af_river' },
    sis3:      { name: 'Sister Three', voice: 'sis3', role: "the maid's sister", art: 'tang-sis3', like: 'look-1', kokoro: 'af_jessica' },
    sis4:      { name: 'Sister Four', voice: 'sis4', role: "the maid's sister", art: 'tang-sis4', like: 'look-8', kokoro: 'af_sky' },
    five:      { name: 'Little Five', voice: 'five', role: "the maid's brother, ten years old (eleven on day 28); the first to see she is someone new", art: 'tang-five', like: 'passer-bo', kokoro: 'af_kore' },
    silkcoco:  { name: 'Coco', voice: 'silkcoco', role: 'the silk shop in the East Market', art: 'tang-coco', like: 'boutique-owner', kokoro: 'af_nova' },
    gongsun:   { name: 'Madam Gongsun', voice: 'gongsun', role: 'teaches the sword dance in the garden', art: 'tang-gongsun', like: 'look-6', kokoro: 'bf_lily' },
    gatelau:   { name: 'The gatekeeper', voice: 'gatelau', role: 'shuts the ward gate at the evening drum', art: 'tang-gatelau', like: 'clerk', kokoro: 'am_eric' },
    qiao:      { name: 'Old Qiao', voice: 'qiao', role: 'the boatman from Bian; his boat waits under the canal bridge on day 30', art: 'tang-qiao', like: 'driver', kokoro: 'am_onyx' },
    guard:     { name: 'A guard', voice: 'guard', role: 'a soldier at the gates', art: 'tang-soldier', like: 'office-man', kokoro: 'am_adam' }
  };

  // The 30 days (plans/04-april/build-notes.md, section 4). The West Market (fruit, parkclinic) opens at noon: never first.
  var PLAN = [
    ['home', 'photo', 'pavilion'], ['pond', 'parkclinic', 'dogs'], ['photo', 'pavilion', 'fruit'], ['dogs', 'parkclinic', 'home'], ['pavilion', 'fruit', 'photo'],
    ['picnic', 'parkclinic', 'dogs'], ['home', 'photo', 'pavilion'], ['dogs', 'parkclinic', 'fruit'], ['pavilion', 'pond', 'photo'], ['home', 'picnic', 'fruit'],
    ['pavilion', 'parkclinic', 'dogs'], ['photo', 'fruit', 'picnic'], ['dogs', 'parkclinic', 'home'], ['pavilion', 'fruit', 'photo'], ['home', 'dogs', 'parkclinic'],
    ['photo', 'picnic', 'pond'], ['home', 'parkclinic', 'pavilion'], ['dogs', 'fruit', 'photo'], ['picnic', 'parkclinic', 'pavilion'], ['photo', 'fruit', 'home'],
    ['dogs', 'picnic', 'parkclinic'], ['pavilion', 'photo', 'fruit'], ['picnic', 'parkclinic', 'dogs'], ['photo', 'fruit', 'home'], ['pavilion', 'parkclinic', 'dogs'],
    ['picnic', 'fruit', 'pond'], ['home', 'photo', 'pavilion'], ['pond', 'parkclinic', 'picnic'], ['home', 'fruit', 'dogs'], ['pavilion', 'photo', 'pond']];

  // The line of the day (the final list: plans/04-april/english-check.md, section 2).
  var MISSIONS = [
    'I am far away. I am fine.', 'He is a soldier. It is very funny.', 'I have four sisters and one brother.', 'This is his. That is hers. It is not mine.', 'We are in the film. It is not a dream.',
    'No more secrets. It is very bad.', 'I am not A-Luo. I am Chloe.', 'He is not a soldier. He is my boyfriend.', 'The gate is closed. He is not with me.', 'He is ten. I am his sister this month.',
    'My soldier is sick. His stomach hurts.', 'You are not a number. You are Daniel.', 'Auntie Feng is tired. She is very kind.', 'You are very busy. Are you happy today?', 'I miss him. We are not together tonight.',
    'It is sunny. She is not happy.', 'Her dog is very small. It is not shy!', 'My lady is sad. Her smile is not real.', 'She is my friend. Her name is Lady Wei.', 'It is a small green ring. It is his gift.',
    'They are not my family. They are very kind.', 'The boat is old. It is our boat.', 'He is not strong. He is thin and funny.', "He is somebody's son. His mother is far away.", 'He is better on a horse. We are ready.',
    'The water is cool. The bridge is not far.', 'This is her gift. Now it is mine.', 'Happy birthday! He is eleven years old.', 'We are nervous. We are ready. We are together.', 'We are on the boat. He is not dead!'];

  // His morning note, passed over the yard wall (there are no phones in Chang'an): [what he writes, her reply, word id].
  // Only a fallback: lines.csv rows of format text, month 4, win over these.
  var TEXTS = [
    ['Are you here too? I am a soldier. One of forty.', 'Yes!', 'yes'],
    ['They call me Three. I am at the barracks gate.', 'Okay!', 'okay'],
    ['I carry water all day. Is the bread good?', 'Yes!', 'yes'],
    ["My socks are on your wall. They are mine! Don't lose them.", 'Sorry!', 'sorry'],
    ['Can we talk at the ward gate? Before the drum.', 'Yes, please!', 'yes'],
    ['Bring the script tonight. We can read it together.', 'Okay!', 'okay'],
    ['Say your real name today. You can do it.', 'Thank you!', 'thankyou'],
    ['I have soldier money now! Are you hungry?', 'Yes, please!', 'yes'],
    ['I have a plan. Meet me at the West Gate.', 'Okay!', 'okay'],
    ['I am in the stables all week. The horses are kind.', 'Sorry!', 'sorry'],
    ['My stomach is bad today. The soup is very old.', 'Sorry!', 'sorry'],
    ['I am free this afternoon! Are you?', 'Yes!', 'yes'],
    ['Is Auntie Feng okay? Ask her today.', 'Okay!', 'okay'],
    ["I am at the silk shop today. The General's boxes are heavy.", 'Okay!', 'okay'],
    ['Dinner tonight? One table, two bowls.', 'Yes, please!', 'yes'],
    ['It is sunny. I stand by the pool all day.', 'Smile!', 'smile'],
    ['A small white dog is here. Is she yours?', 'No!', 'no'],
    ['A picture day! Can Pearl sit still?', 'No!', 'no'],
    ['You have a friend in the house now. I am happy.', 'Thank you!', 'thankyou'],
    ['I am at the hall door tonight. Look for me.', 'Okay!', 'okay'],
    ['Is there bread for dinner? I am very hungry.', 'Yes!', 'yes'],
    ['Six hundred coins! We can do it.', 'Yes!', 'yes'],
    ['Today it is me and a horse. Come and look!', 'Okay!', 'okay'],
    ['Are you nervous? The General is only a man.', 'Thank you!', 'thankyou'],
    ['I have a new job. I fall off a horse.', 'No!', 'no'],
    ['Meet me on the bridge. It is not far.', 'Okay!', 'okay'],
    ['I am at the ward gate tonight. It is a pretty evening.', 'Yes!', 'yes'],
    ['It is his birthday! Is the kite ready?', 'Yes!', 'yes'],
    ['I am nervous. And I am happy.', 'Me too!', 'yes'],
    ['Look for me in the water. I love you.', 'I love you.', 'love']];

  // Where he waits in the hour before the drum (spots: the `wait` map of places/changan.js; the nights: story.md, "His
  // evening"). alone: they don't get their hour. sad: the sad picture too. with: who stands beside him.
  // wear 'tang-him-bare': his helmet is off (off duty, or the scene takes it from him); on day 30 it is in the river.
  var CH = 'changan';
  var PICKUP = {
    1: { at: 'polo', place: CH, alone: true },
    2: { at: 'barracksgate', place: CH },
    3: { at: 'well', place: CH },
    4: { at: 'yardwall', place: CH },
    5: { at: 'wardgate', place: CH },
    6: { at: 'wardgate', place: CH, hold: 'letter' },
    7: { at: 'polo', place: CH, with: 'guo' },
    8: { at: 'fruitstall', place: CH, with: 'zhou', wear: 'tang-him-bare' },
    9: { at: 'westgate', place: CH, with: 'guard', alone: true },
    10: { at: 'stables', place: CH, alone: true },
    11: { at: 'stables', place: CH, alone: true, wear: 'tang-him-bare' },
    12: { at: 'pagoda', place: CH, wear: 'tang-him-bare' },
    13: { at: 'wardgate', place: CH },
    14: { at: 'silkshop', place: CH },
    15: { at: 'noodles', place: CH, prop: 'bowls', alone: true, sad: true },
    16: { at: 'pool', place: CH },
    17: { at: 'gardenwall', place: CH, wear: 'tang-him-bare' },
    18: { at: 'wardgate', place: CH },
    19: { at: 'barracksgate', place: CH, wear: 'tang-him-bare' },
    20: { at: 'halldoor', place: CH },
    21: { at: 'breadstall', place: CH, with: 'motherluo', wear: 'tang-him-bare' },
    22: { at: 'chunming', place: CH },
    23: { at: 'polo', place: CH, with: 'ladywei' },
    24: { at: 'barracksgate', place: CH },
    25: { at: 'stables', place: CH },
    26: { at: 'bridge', place: CH, wear: 'tang-him-bare' },
    27: { at: 'wardgate', place: CH, wear: 'tang-him-bare' },
    28: { at: 'lawn', place: CH, with: 'five', wear: 'tang-him-bare' },
    29: { at: 'barracksgate', place: CH },
    30: { at: 'canal', place: CH, wear: 'tang-him-bare' }
  };

  // Snippets (plans/04-april/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // All 24 are painted (plans/04-april/snippets.md). A row with soon: 1 would wait for its painting, and the game skips it.
  var SNIPPETS = [
    { id: 'snip-m4-home', at: 'home' }, { id: 'snip-m4-photo', at: 'photo' }, { id: 'snip-m4-pavilion', at: 'pavilion' },
    { id: 'snip-m4-pond', at: 'pond' }, { id: 'snip-m4-parkclinic', at: 'parkclinic' }, { id: 'snip-m4-dogs', at: 'dogs' },
    { id: 'snip-m4-fruit', at: 'fruit' }, { id: 'snip-m4-picnic', at: 'picnic' }, { id: 'snip-m4-fruit-2', at: 'fruit', from: 8, to: 8 },
    { id: 'snip-m4-home-2', at: 'home', from: 10, to: 10 }, { id: 'snip-m4-home-3', at: 'home', from: 13, to: 13 }, { id: 'snip-m4-picnic-2', at: 'picnic', from: 16, to: 16 },
    { id: 'snip-m4-photo-2', at: 'photo', from: 18, to: 18 }, { id: 'snip-m4-home-4', at: 'home', from: 20, to: 20 }, { id: 'snip-m4-home-5', at: 'home', from: 24, to: 24 },
    { id: 'snip-m4-dogs-2', at: 'dogs', from: 25, to: 25 }, { id: 'snip-m4-eve-6', night: 6 }, { id: 'snip-m4-eve-12', night: 12 },
    { id: 'snip-m4-eve-15', night: 15 }, { id: 'snip-m4-eve-18', night: 18 }, { id: 'snip-m4-eve-20', night: 20 },
    { id: 'snip-m4-eve-27', night: 27 }, { id: 'snip-m4-eve-29', night: 29 }, { id: 'snip-m4-eve-30', night: 30 }
  ];

  Levels.add(4, {
    name: 'April',
    story: 'Soldier Number Three',
    place: CH,
    home: CH,                      // the servants' room of the General's house: each day starts there
    shops: SHOPS,
    people: PEOPLE,
    plan: PLAN,
    gift: { day: 27, shop: 'pavilion' },   // Lady Wei's hairpin, from her own hair
    // Coins, no rent. objectiveLang is '' on purpose: January's 'zh' would carry over (Levels.apply), and April's goals are English.
    level: {
      places: [CH], objectiveLang: '',
      // what they wear: Daniel's armour, and the clothes she picks in her wardrobe (closet: their slot in dress/looks.js; Coco sells them at the silk shop)
      // the small faces in the word book, the bag and the texts (the tea man Jay is the waiter of Old Street under his cap)
      heads: (function () { var h = { jay: 'portrait-waiter' }; ['feng', 'dran', 'zhou', 'kiteyu', 'ladywei', 'guo', 'liu', 'generalli', 'gongsun', 'qiao'].forEach(function (n) { h[n] = '../april/face-' + n; }); return h; })(),
      closet: 'tang', costume: { get her() { var s = window.ET && window.ET.S && window.ET.S(); return window.Looks ? window.Looks.costume(s, 'tang') : 'tang-her'; }, him: 'tang-him' },
      notes: 'Give it to the water boy',   // no phone here: his morning text is a paper note, and the water boy carries her answer (formats/text.js)
      apart: { boat: 30 },         // she sleeps in the maids' room, he in the barracks: goodbyes, no carrying; day 30 ends on the boat (ui/parts/pickup.js)
      // The bag (plans/inventory.md). Lady Wei's hairpin is the keepsake, so it is in the bag's own file, not here.
      rent: false,                 // she sleeps in the General's house
      saving: { name: 'Boat', total: 600, step: 75, from: 22, by: 30 },   // Old Qiao's flour boat: "Boat: 225 of 600 coins" under Today's mission and in her bag (ui/parts/mission.js)
      bag: [
        { id: 'pass', from: 22, pic: 'pass', name: 'my gate pass', line: 'My real name is on it.' },
        { id: 'kite5', from: 28, out: 28, morning: true, word: 'kite', pic: 'kite', name: "Little Five's kite", line: 'It is his birthday today.' },
        { id: 'roadbread', from: 29, word: 'bread', pic: 'loaf', name: 'bread for the road', line: "It is Auntie Feng's bread. It is still warm." }
      ]
    },
    missions: MISSIONS,
    texts: TEXTS,
    pickup: PICKUP,
    snippets: SNIPPETS,
    ready: true
  });
  // day 30: "Look at his picture." Master Liu's ink picture of the two of them, beside his words (formats/reply.js; tools/draft/april/liugate.py)
  if (window.Formats) { (Formats.linePics = Formats.linePics || {})['scene-m4-d30-photo-1'] = 'assets/world/closeup-april-liu-gate.png'; }
})();

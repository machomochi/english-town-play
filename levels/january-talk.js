/* January's closing talks: any natural answer counts (Daniel, 18 Dec: "What colour do you like?" refused "I like red"
   and "My favourite colour is red"; "Was it good?" wanted "Thank you!").

   The talks themselves stay where they are (js/data.js: café, Lumi, clinic, bus, shop; levels/01-january.js: the rest).
   This file adds to their tasks, by shop and task id, what js/main.js talk() reads:
     re     what counts as doing the task, typed or said (wider than before: more words, more ways to say it)
     alts   [{re, ok}]  a reply that fits that kind of answer ("No, it still hurts." is not answered "Good! I'm glad.")
     more   [{re, say}] a natural answer that doesn't do the task yet ("Yes, please." to "Something to eat?"): the
            person answers it for real instead of "Sorry?", and it is no miss
     say    other ways to say it, for the mic to listen for; {w}, {W} or {aw} stands for each word in ws
     ws     the words the task takes (her known ones are used, the task's own word first)
   and, where the model answer did not fit the question, a new ask, hint or wrong choices (no).
   Every new line a person says is recorded by tools/lines.js like the others. Loads after 01-january.js.
   Plain script: registers nothing new, only fills window.DATA.SHOPS. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !D.SHOPS) { return; }
  var THING = "(?![a-z])";
  // how she is, said honestly, is a hello too ("I'm tired." / "So-so."): the person answers it (LOW)
  var FEEL = /\b(i'?m|i am|i feel) (so |very |a little |not so |not very )?(tired|okay|ok|fine|good|great|happy|sad|well|here|back|home)\b|\bso-?so\b|\bnot (so |very )?(good|well)\b|\bhello again\b|\bi missed you\b/;
  var HI = any(/\b(hello|hi|hey|hiya|good (morning|afternoon|evening)|morning|nice to see you|how are you)\b/, FEEL);
  var HIW = any(HI, /thank|^\W*(okay|ok)\b|\bi'?ll be careful\b|^\W*(yes|yeah)\b.*\b(did|walked|tired|am)\b/);   // after "Come on in!" a thank-you is a greeting too
  var TH = /thank|\bcheers\b|appreciate|\bso (kind|nice|sweet|pretty|cute)\b|\bi love it\b|\bvery kind\b/i;
  var BYE = /\b(bye|goodbye|see you|see ya|take care|good night|have a (nice|good|great|lovely) (day|night|evening))\b/i;
  var LOW = /\b(tired|sad)\b|\bso-?so\b|\bnot (so |very )?(good|well)\b/i;
  var HOW = { re: /how are you/i, ok: "I'm good, thank you!" };
  function hello(low) { return [{ re: LOW, ok: low }, HOW]; }
  var ASK = ["I'd like {aw}, please.", 'Can I have {aw}, please?', 'I want {aw}.'];
  function any() { return new RegExp([].slice.call(arguments).map(function (r) { return r.source; }).join('|'), 'i'); }
  function words(list) { return new RegExp('\\b(' + list + ')(s|es)?' + THING, 'i'); }
  function set(shop, id, more) {
    var t = ((D.SHOPS[shop] || {}).talk || []).filter(function (x) { return x.id === id; })[0];
    if (t) { Object.keys(more).forEach(function (k) { t[k] = more[k]; }); }
  }

  // Everyone: hello, thank you and goodbye in their everyday forms.
  Object.keys(D.SHOPS).forEach(function (k) {
    (D.SHOPS[k].talk || []).forEach(function (t) {
      if (t.id === 'hi') {
        t.re = /welcome|come (on )?in|sit down|hop on|sit with me|all the way/i.test(t.ask) ? HIW : HI;
        t.alts = hello(k === 'cafe' ? "Oh no. Sit down, I'll make you a coffee." : k === 'home' ? 'Oh no. Come and sit down.' : 'Oh no. Take it easy today!');
        t.say = ['Hi!', 'Hello! How are you?', 'Good morning!', "Hello! I'm tired today."];
      }
      if (t.id === 'thanks') { t.re = TH; t.say = ['Thank you so much!', 'Thanks a lot!', 'Oh, thank you!', 'Great, thank you!']; }
      if (t.id === 'bye') { t.re = BYE; t.say = ['See you!', 'Goodbye!', 'Bye! See you!', 'See you later!']; }
    });
  });

  /* ---------- the café (Ben) ---------- */
  set('cafe', 'drink', { say: ASK, ws: ['coffee', 'tea', 'milk', 'water', 'juice'] });
  var FOOD = 'cake|bread|egg|cookie|sandwich|toast';
  set('cafe', 'food', {
    re: any(words(FOOD), /\bnot hungry\b|^\W*no\b|\bi'?m (full|okay|ok|fine|good)\b/),
    alts: [{ re: new RegExp('^(?!.*\\b(' + FOOD + ')).*$', 'i'), ok: 'No problem. Maybe next time!' }],
    more: [{ re: /what do you have|what'?s (good|there)|what is there/i, say: 'Cake, bread and eggs!' }, { re: /^\W*(yes|yeah|sure|okay|ok|a little)\b/i, say: 'Great! What would you like?' }],
    say: ASK.concat(['No, thank you.', "No, thank you. I'm not hungry."]), ws: ['cake', 'bread', 'egg']
  });

  /* ---------- Lumi (Coco) ---------- */
  set('lumi', 'want', {
    re: any(words('hat|bag|shoe|dress|shirt|coat|skirt|jacket|scarf|cap|ring|umbrella|sock|glasses'), /just looking|look(ing)? around/),
    alts: [{ re: /just looking|look(ing)? around/i, ok: 'Of course! Take your time.' }],
    say: ["I'm looking for {aw}.", "I'd like {aw}, please.", 'Do you have {aw}?', "I'm just looking, thank you."], ws: ['bag', 'hat', 'dress', 'shirt', 'shoes']
  });
  // "What colour do you like?" is answered "I like red.", not ordered ("Red, please.")
  set('lumi', 'col', {
    re: words('red|blue|green|yellow|black|white|pink|purple|brown|grey|gray|orange'),
    hint: 'I like red.', no: ['I like a red.', 'I likes red.', 'Me like red.'],
    more: [{ re: /don'?t know|not sure|all (the |of the )?colou?rs|every colou?r/i, say: "That's okay! Do you like red or blue?" }],
    say: ['{W}, please.', 'My favourite colour is {w}.', '{W} is my favourite colour.', '{W}.'], ws: ['red', 'blue', 'green', 'yellow', 'black', 'white']
  });

  /* ---------- the clinic (Amy) ---------- */
  set('clinic', 'body', {
    re: any(words('eye|ear|nose|mouth|hand|foot|feet|head|arm|leg|tooth|teeth|finger|back|neck|knee|shoulder|face|stomach|tummy|throat'), /\b(headache|toothache|backache|stomach ?ache)\b/),
    say: ['My {w} hurts.', "It's my {w}.", 'I hurt my {w}.'], ws: ['nose', 'eye', 'ear', 'mouth', 'hand', 'foot']
  });
  set('clinic', 'yes', {
    re: /\b(yes|yeah|no|not|okay|ok|better|good|fine|great|little|much|still|hurts?|thank you|thanks)\b/i,
    alts: [{ re: /^\W*(no|not)\b|\bstill\b|\bnot (better|good|okay|ok|really)\b|\bit hurts\b|\ba little\b.*\bhurts?\b/i, ok: 'Oh no. Let me look again.' }],
    say: ['Yes, much better!', "It's better now.", 'Yes, thank you.', 'A little better.', 'No, it still hurts.']
  });

  /* ---------- the bus (Uncle Wong) ---------- */
  set('bus', 'where', {
    re: words('home|shop|clinic|street|cafe|café|park|station|hotel|market|bank|bridge|school|farm|bakery|sea|beach'),
    say: ["I'm going home.", 'I want to go home.', 'Take me home, please.', 'To the shop, please.', "I'm going to the shop."]
  });
  set('bus', 'dir', { say: ['Turn {w}, please.', 'Go {w}, please.', '{W}.', 'To the {w}.'], ws: ['left', 'right'] });
  set('bus', 'stop', {
    re: /\bstop(?![a-z])|^\W*(yes|yeah)\b|\bhere\b/i,
    say: ['Yes, this is my stop.', 'Yes, stop here, please.', 'Yes, it is.', 'Here, please.', 'Stop here, please.']
  });

  /* ---------- the shop (May) ---------- */
  set('mart', 'fruit', {
    re: words('apple|banana|orange|rice|noodle|grape|pear|peach|lemon|mango|strawberry|strawberries|tomato|potato|onion|carrot|chicken|fish|meat|corn|egg|bread|milk|water'),
    say: ASK, ws: ['apple', 'banana', 'orange', 'rice', 'noodles']
  });

  /* ---------- home (him) ---------- */
  // "How was your day?" was answered "Hello!". The hello keeps a hello; the question is its own task now.
  set('home', 'hi', { ask: "Hey, you're back!" });
  (function () {
    var talk = (D.SHOPS.home || {}).talk || [];
    if (talk.length && !talk.some(function (t) { return t.id === 'day'; })) {
      talk.splice(1, 0, {
        id: 'day', label: 'Tell him about your day', pic: '😊', needs: 'good',
        re: /\b(good|great|fine|okay|ok|nice|tired|busy|long|hard|not bad|fun|happy|lovely|bad|so-so)\b/i,
        ask: 'How was your day?', ok: "I'm glad! I missed you.", hint: 'It was good!', no: ['It was goods!', 'It good!', 'It was well!'],
        alts: [{ re: /\b(tired|busy|long|hard|so-so)\b|(^|[^t] )bad\b/i, ok: 'Oh no. Come and sit down.' }],
        say: ['Good!', 'It was good. And you?', 'It was great!', 'It was okay.', "I'm tired.", 'It was a long day.', 'Very good, thank you!']
      });
    }
  })();
  set('home', 'want', { say: ["I'm looking for my {w}.", 'Where is my {w}?', 'My {w}.'], ws: ['phone', 'book', 'key', 'photo', 'clock'] });
  set('home', 'love', {
    re: /\blove\b|\bmiss(ed)?\b/i, no: ['I loves you!', 'Me love you!'],   // "I love you too!" was a wrong choice here; it is a fine thing to say
    alts: [{ re: /^(?!.*\blove\b).*\bmiss/i, ok: 'Come here, you. I love you!' }],
    say: ['I love you so much!', 'I missed you too!', 'I love you too!', 'I missed you too. I love you!']
  });
  set('home', 'thanks', {
    re: any(TH, /\b(nice|sweet|great|wow|lovely)\b|\bi love tea\b/),
    alts: [{ re: /^(?!.*thank).*$/i, ok: 'Anything for you!' }],
    say: ['Oh, thank you!', "Thank you! That's so nice.", 'Wow, thank you!', "You're so sweet!"]
  });
  set('home', 'bye', {
    re: any(BYE, /\b(okay|ok|careful|soon|later|come back|be late)\b|where are you going/),
    alts: [{ re: /where are you going|where to\b/i, ok: 'Just to the shop. Back soon!' }],
    say: ['Okay! See you soon!', 'See you later!', 'Okay, bye!', 'Come back soon!', 'Be careful!', 'Where are you going?']
  });

  /* ---------- the street (Lily) ---------- */
  set('street', 'see', {
    re: words('cat|dog|bird|flower|tree|ball|bike|sun|moon|star|sky|sea|cloud|people|car|bus|taxi|boy|girl|man|woman|baby|house|shop|bridge|boat|fish|butterfly|grass|park'),
    more: [{ re: /don'?t see|can'?t see|nothing|^\W*(what|where)\b/i, say: 'Look again! Over there, by the tree.' }],
    say: ['I see {aw}.', 'I can see {aw}.', 'Look, {aw}!', "It's {aw}."], ws: ['cat', 'dog', 'bird', 'flower', 'tree', 'ball', 'bike']
  });
  // "What's the weather like today?" was answered "Sun!"
  set('street', 'sky', {
    re: /\b(sun|rain|wind|cloud|snow)(s|ing)?(?![a-z])|\b(sunny|rainy|windy|cloudy|snowy|hot|cold|warm|cool|nice|good|fine|beautiful|lovely|bad)\b/i,
    hint: "It's sunny!", no: ['It sunny!', "It's sun!"],
    say: ["It's sunny today.", "It's hot!", "It's cold!", "It's raining.", "It's nice today.", "It's windy.", "It's cloudy.", 'The sun is out!']
  });

  /* ---------- the bakery, the noodle shop, the farm ---------- */
  set('bakery', 'want', { say: ASK, ws: ['bread', 'cake', 'cookie', 'sandwich', 'toast'] });
  set('bakery', 'bye', { re: any(BYE, /\bi will\b|\bi'?ll come back\b/), say: ['I will! Bye!', 'See you tomorrow!', 'Bye! See you!', "Okay, I'll come back!"] });
  set('noodles', 'eat', { say: ASK, ws: ['noodles', 'rice', 'soup', 'chicken', 'fish'] });
  set('noodles', 'spoon', {
    more: [{ re: /thank|\b(okay|ok|wow)\b|looks? (so )?good/i, say: 'Enjoy! Do you need anything?' }],
    say: ['Can I have a spoon, please?', 'I need a spoon, please.', 'Excuse me, a spoon, please.']
  });
  // "Was it good?" was answered "Thank you!"
  set('noodles', 'thanks', {
    re: any(TH, /\b(yes|yeah|good|great|nice|delicious|yummy|tasty|loved?|liked?|best|perfect|okay|ok|fine|full|not bad|salty|noodles|soup)\b/),
    hint: 'Yes, thank you!', no: ['Yes, thanks you!', 'Yes, thank for you!', "You're welcome!"],
    alts: [{ re: /\bsalty\b|too much salt/i, ok: 'Oh, sorry! Less salt next time.' }, { re: /^(?!.*thank).*$/i, ok: "I'm so glad! Come again." }],
    say: ['Yes, very good!', 'It was so good!', 'Yes! Delicious!', 'It was great, thank you!', 'It was not bad.', 'It was a little salty.']
  });
  set('farmhouse', 'fruit', { say: ASK, ws: ['apple', 'banana', 'orange', 'pear', 'peach', 'mango', 'lemon'] });
  set('farmhouse', 'bye', { re: any(BYE, /\bi will\b|\b(okay|ok)\b|\bi'?ll be careful\b/), say: ['I will! Bye!', 'Okay! Bye!', 'I will, thank you! Bye!', 'Okay, see you!'] });

  /* ---------- the tailor, the barber ---------- */
  set('tailor', 'fix', { say: ['My {w}, please.', 'Can you fix my {w}?', 'My {w} is too big.', 'I need my {w} fixed.'], ws: ['coat', 'jacket', 'skirt', 'pants', 'scarf'] });
  // "Too small!" was answered "I'll make it a little smaller."
  set('tailor', 'size', {
    re: /\b(big|small|long|short|tight|loose)(?![a-z])/i,
    alts: [{ re: /\b(small|short|tight)(?![a-z])/i, ok: "Okay, I'll make it a little bigger." }],
    say: ["It's too big.", "It's a little big.", 'Too big for me!', "It's very big."]
  });
  set('tailor', 'bye', { re: any(BYE, /\bi will\b/), say: ['I will! Bye!', 'Thank you! Bye!', 'See you!', 'Bye! See you soon!'] });
  set('barber', 'wash', {
    re: /\b(wash|hair|haircut|cut|trim|shorter)(?![a-z])/i,
    alts: [{ re: /^(?!.*\bwash).*\b(cut|haircut|trim|shorter)\b/i, ok: 'Sure. Just a little off the top.' }],
    say: ['Can you wash my hair, please?', 'A wash, please.', "I'd like a wash, please.", 'A haircut, please.']
  });

  /* ---------- the school, Grandpa Lau, Auntie Fong ---------- */
  set('school', 'kids', {
    re: /\b(walk|wait|stop)(?![a-z])|don'?t run|no running|slow down|slowly|be careful/i,
    say: ['Walk, please, children!', "Don't run!", 'Stop! Walk, please!', 'No running, please!', 'Slow down, please!']
  });
  // "Where do you need to go?" was answered with a question ("Where is the bank?")
  set('lau', 'way', {
    ask: 'You look lost. Can I help you?',
    more: [{ re: /^\W*(yes|yeah)\b|\bi'?m lost\b|\bplease\b|\bhelp\b/i, say: 'Where do you need to go?' }],
    say: ['Excuse me, where is the bank?', 'How do I get to the bank?', "I'm looking for the bank.", 'Where is the bank, please?', 'To the bank, please.']
  });
  set('lau', 'bye', { re: any(BYE, /you'?re welcome|no problem|my pleasure|any ?time/), say: ["You're welcome! Bye!", 'No problem! See you!', 'Bye! See you tomorrow!'] });
  set('fong', 'family', {
    re: words('mother|father|sister|brother|baby|family|mum|mom|dad|parent|grandmother|grandfather|grandma|grandpa|husband|boyfriend'),
    // her father has died in the story (she visits his stone before she flies), so the model answer is the two of them (Daniel, 19 Dec)
    hint: 'My mother and me.', no: ['I mother and me.', 'Me mother and me.', 'My mother and my.'],
    say: ['My mother and my father.', 'My mother, my father and me.', 'My mother and father.', 'I have a sister.', 'I have a brother.', 'My mum and me.']
  });
  set('fong', 'bye', { re: any(BYE, /\bi will\b|\b(okay|ok)\b/), say: ['I will! Bye!', 'Okay! Bye!', 'See you later!', 'Bye, Auntie Fong!'] });
})();

/* EnglishTown: free answers (window.FreeTalk). December: she answers in her own words, typed or spoken, and there are never
   answers to pick from. Every December game and the lesson format `talk` use only this file.
   The rule (plans/12-december/english-check.md, section 4): four words or more, one right verb, one word from the list.
   A doubtful answer passes, and a slip never fails her: "I go to China" is right, and the neighbour says it back right
   ("You went to China?"). Plain script, offline, no AI needed; its test is checks/freetalk.js (node, no browser).

   FreeTalk.judge(text, spec) -> { ok, why, hits, said, verb, n, slip, asks, askN, dodge }
     spec: { verb, words, need (1), min (4), ban, reason, noDodge }
       verb   one kind or a list (any of them): past going think like now because compare polite any
       words  what a good answer could hold. A word matches its plural, its other verb forms and one typing slip in a long
              word; "old street" is a phrase; "#number" "#time" "#day" "#month" match any of those, and "#food" (any group
              name of curriculum/words.csv) any word of that group
       noDodge: "I don't know" is no answer here (Keep the Secret)
     why: ok empty short noverb offtopic noreason banned (the first thing wrong; banned before all of them)
     hits: the listed words she used, as they stand in the list; said: { listed word: the word she really used }
     askN: 0 no question back, 1 "And you?", 2 a whole question; asks: askN > 0. A question back is not counted in n
     dodge: null, or 'idk' ("I don't know"), 'private' ("I don't want to say"), 'secret' ("It's a secret"): a real answer (ok)
     slip: null or { id, was, should, say }: one famous slip; say is the neighbour's way to give it back right, or ''
   FreeTalk.asks(text) -> true when it holds a question to the other person; FreeTalk.askKind(text) -> 0, 1 or 2;
   FreeTalk.question(text) -> only that question. FreeTalk.has(text, words) -> true when it holds one of the words
   FreeTalk.sample(spec) -> one of spec.sample (or spec.samples); FreeTalk.half(line) -> its first half, "I fell on a ..."
   FreeTalk.ask(o) -> Promise { text, how: 'type'|'voice'|'auto'|'closed'|'time', ms, r (the judge's answer when o.spec is given) }
     o: { parent, question, spec, samples, starters, placeholder, keep, onText(partial), onHint(), limit (ms), auto, speed, top,
          onHear() (the question on the strip can be tapped to hear it again) }
   FreeTalk.hint()   shows how to begin: the first half of a sample, to finish. FreeTalk.pause(on) hides the strip for a moment
   FreeTalk.close()  closes the strip (time up, leaving): the promise ends with how 'closed'. FreeTalk.isOpen(), FreeTalk.isUp(), FreeTalk.text()
   FreeTalk.reply(text, o) -> Promise of the line the person answers with
     o: { who, name, ask, spec, r, say: { knee: '...', 'six|child': '...' }, other: [...], dodge: { idk, private, secret }, recast (true;
          false: the caller says r.slip.say first, in a bubble of its own, so the recorded reply still plays) } */
(function (global) {
  'use strict';
  var F = global.FreeTalk = {};

  /* ================= the words ================= */
  // base, past, and the other forms that are not made with -s, -ed or -ing
  var IRR = ('be was were been being am is are|have had has|do did done does|go went gone goes|come came|take took taken|make made|say said|get got gotten|give gave given|' +
    'see saw seen|eat ate eaten|drink drank drunk|buy bought|find found|tell told|forget forgot forgotten|feel felt|meet met|sleep slept|leave left|lose lost|hear heard|' +
    'know knew known|think thought|bring brought|sing sang sung|sit sat|hold held|write wrote written|run ran|swim swam swum|fly flew flown flies|fall fell fallen|grow grew grown|' +
    'drive drove driven|ride rode ridden|speak spoke spoken|wear wore worn|win won|send sent|spend spent|build built|teach taught|catch caught|fight fought|keep kept|pay paid|' +
    'sell sold|stand stood|understand understood|wake woke woken|choose chose chosen|break broke broken|steal stole stolen|hide hid hidden|begin began begun|become became|' +
    'draw drew drawn|throw threw thrown|mean meant|lie lay lain|light lit|dig dug|hang hung|stick stuck|sweep swept|bite bit bitten|blow blew blown|shake shook shaken|' +
    'feed fed|lead led|lend lent|tear tore torn|learn learnt|dream dreamt|burn burnt|smell smelt|shine shone|show showed shown|bend bent|wake woke|' +
    'read read|put put|cut cut|hurt hurt|let let|hit hit|cost cost|shut shut|set set|quit quit').split('|');
  var REG = ('work live like love want need help look talk walk wait play stay study learn watch cook clean wash carry call ask answer visit travel start finish open close move dance laugh cry ' +
    'smile worry wish hope believe agree guess decide explain repeat check change share use try turn stop drop pick pack plan enjoy remember miss thank kiss hug wrap celebrate surprise trust promise ' +
    'save paint jump climb point pull push fix mend return cancel book order serve pour mix borrow collect practise practice improve chat type translate discover explore rain snow happen seem belong ' +
    'hate prefer marry die kill arrive land sail row dry press knock sew fold iron shout whisper listen chase disappear notice care shop relax rest touch lift pass end matter invite join welcome ' +
    'follow search act film warm fill sound taste brush shower escape hire earn count spell pretend borrow gossip bow kneel raise lock knit bake mop peel boil fry float splash hurry copy post mail').split(' ');
  // a verb and also a thing or a describing word: it counts as the verb only where a verb can stand
  var BOTH = set('work film book rain snow play call visit travel start walk talk help love hope wish dream promise surprise plan wrap paint point shop order answer watch drink cook clean open close dry ' +
    'warm end rest touch light sound smell taste look care land row iron shower brush copy post mail land smile laugh kiss hug cut hit cost change use check guess worry trust stop turn move dance run read study ' +
    'swim fall fly sleep ride drive show set wake stand fold press lock count search act type lift pass matter welcome like left lost found felt set saw lay lit bit led hurry mix sew bow set point fight mean lie bend stick');
  var PAST = {}, BASE = {}, PASTOF = {}, FORMS = {};
  IRR.forEach(function (l) {
    var f = l.split(' '), b = f[0];
    f.forEach(function (x) { if (!BASE[x]) { BASE[x] = b; } });
    if (b === 'be') { PAST.was = PAST.were = 1; PASTOF.be = 'was'; } else { PAST[f[1]] = 1; PASTOF[b] = f[1]; }
    [b + 's', ing(b)].forEach(function (x) { BASE[x] = BASE[x] || b; });
  });
  delete PAST.lay; delete PAST.bit; delete PAST.lit;
  ['learned', 'dreamed', 'burned', 'smelled', 'showed'].forEach(function (x) { PAST[x] = 1; BASE[x] = x.replace(/ed$/, ''); });
  PASTOF.learn = 'learned'; PASTOF.dream = 'dreamed'; PASTOF.burn = 'burned'; PASTOF.smell = 'smelled';
  REG.forEach(function (b) {
    var p = ed(b); if (!PASTOF[b]) { PASTOF[b] = p; } PAST[p] = 1; BASE[p] = b; BASE[b] = b; BASE[sform(b)] = b; BASE[ing(b)] = b;
  });
  function sform(b) { return /(s|x|z|ch|sh|o)$/.test(b) ? b + 'es' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ies' : b === 'have' ? 'has' : b === 'be' ? 'is' : b + 's'; }
  function twice(b) { return /^[^aeiou]*[aeiou][bdgklmnprt]$/.test(b) && !/[wxy]$/.test(b) || /^(prefer|travel|cancel|begin|forget)$/.test(b); }
  function ed(b) { return /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : twice(b) ? b + b.slice(-1) + 'ed' : b + 'ed'; }
  function ing(b) { return /ie$/.test(b) ? b.slice(0, -2) + 'ying' : /[^e]e$/.test(b) && b !== 'be' ? b.slice(0, -1) + 'ing' : twice(b) ? b + b.slice(-1) + 'ing' : b + 'ing'; }
  function set(s) { var o = {}; s.split(' ').forEach(function (w) { if (w) { o[w] = 1; } }); return o; }

  var ED_ADJ = set('tired bored excited scared worried surprised interested crowded married red bed need feed seed speed hundred used frightened confused relaxed pleased wicked naked sacred');
  var ADJ = set('tall short big small long little old young new hot cold warm cool good bad great nice happy sad angry tired sick hungry thirsty nervous proud busy shy funny strong thin fat kind smart clever wise ' +
    'beautiful ugly pretty cute quiet noisy clean dirty dark bright soft hard loud high low weak round wide narrow simple special perfect empty full easy difficult fast slow early late expensive cheap rich poor boring ' +
    'interesting dangerous famous popular modern terrible wrong true safe wet dry windy sunny cloudy rainy alone afraid scared excited bored worried surprised lucky lonely polite rude friendly lazy real crazy ' +
    'delicious sweet sour salty spicy bitter fresh ready okay fine better worse best worst taller shorter older younger bigger smaller comfortable careful heavy homesick sorry free different same scary amazing');
  var ADV = set('very so really too also always still not never just all quite a bit little often sometimes usually much more most even only now then maybe already both');
  var DET = set('my his her our their your the this that these those its a an some any no every each');
  var SUBJ = set('i he she it we they you this that there everyone everybody nobody someone somebody people who daniel mum dad mother father');
  var AUX = set('to not will would can could should must may might did do does let please never always really also just still often sometimes usually and but because so when then if or if');
  var NAMES = {};
  ('China Chinese Shanghai English Daniel Dad Mum Ben Coco Amy Lily Mei Lau Lee Fong Wong Yip Kwok Bo Jo Chen Eric Sophie Leo Chloe Lao Wu Yi Er San Si Christmas Monday Tuesday Wednesday Thursday Friday Saturday Sunday January ' +
    'February April June July August September October November December Bianjing Taiwan I').split(' ').forEach(function (w) { NAMES[w.toLowerCase()] = w; });
  var NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  var TENS = { 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'hundred' };
  var NUMSET = set(NUM.join(' ') + ' thirty forty fifty sixty seventy eighty ninety hundred thousand half first once twice');
  var DAYS = set('monday tuesday wednesday thursday friday saturday sunday today yesterday tomorrow'), MONTHS = set('january february march april may june july august september october november december');
  var TIMES = set("o'clock oclock half quarter past morning afternoon evening night noon midnight early late hour minute second tonight clock dawn");
  var THINGS = { year: 'years', month: 'months', week: 'weeks', day: 'days', hour: 'hours', minute: 'minutes', student: 'students', friend: 'friends', sister: 'sisters', brother: 'brothers', book: 'books', letter: 'letters',
    photo: 'photos', picture: 'pictures', message: 'messages', city: 'cities', boat: 'boats', line: 'lines', word: 'words', question: 'questions', child: 'children', person: 'people', time: 'times', thing: 'things', cat: 'cats',
    dog: 'dogs', girl: 'girls', boy: 'boys', cup: 'cups', room: 'rooms', soldier: 'soldiers', guest: 'guests', bag: 'bags', coat: 'coats', candle: 'candles', dumpling: 'dumplings', gift: 'gifts', key: 'keys', dream: 'dreams', wish: 'wishes' };
  var ER = { tall: 'taller', short: 'shorter', big: 'bigger', small: 'smaller', old: 'older', young: 'younger', cold: 'colder', hot: 'hotter', warm: 'warmer', smart: 'smarter', kind: 'kinder', strong: 'stronger', nice: 'nicer',
    fast: 'faster', slow: 'slower', long: 'longer', high: 'higher', low: 'lower', happy: 'happier', easy: 'easier', busy: 'busier', funny: 'funnier', pretty: 'prettier', quiet: 'quieter', cheap: 'cheaper', good: 'better', bad: 'worse', wise: 'wiser', clean: 'cleaner', heavy: 'heavier', hard: 'harder' };

  /* ================= what she wrote, made comparable ================= */
  var BARE = { dont: "don't", didnt: "didn't", doesnt: "doesn't", cant: "can't", couldnt: "couldn't", wasnt: "wasn't", werent: "weren't", isnt: "isn't", arent: "aren't", wont: "won't", wouldnt: "wouldn't", im: "i'm", ive: "i've",
    thats: "that's", whats: "what's", cafes: 'cafe', cannot: "can't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't", theres: "there's", hes: "he's", shes: "she's", gonna: 'going to', wanna: 'want to', cuz: 'because', coz: 'because' };
  function flat(s) {
    s = String(s == null ? '' : s).toLowerCase().replace(/[’‘`´]/g, "'");
    if (s.normalize) { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    return s.replace(/'cause\b/g, 'because').replace(/[\uff0c\u3001]/g, ',').replace(/[\u3002]/g, '.').replace(/\uff1f/g, '?').replace(/\uff01/g, '!');
  }
  function number(d) { d = +d; return d <= 20 ? NUM[d] : TENS[d] ? TENS[d] : d < 100 ? TENS[d - d % 10] + ' ' + NUM[d % 10] : String(d); }
  // the words as she typed them: "didn't" is one
  function raws(s) { return (flat(s).match(/\d{1,2}[:.]\d{2}|\d+|[a-z]+(?:'[a-z]+)*/g) || []); }
  // the same with short forms opened up: did not, i am, it is
  function open(w) {
    w = BARE[w] || w;
    if (/^\d/.test(w)) { return /[:.]/.test(w) ? w.split(/[:.]/).map(function (d) { return number(d); }) : number(w).split(' '); }
    if (w.indexOf(' ') > 0) { return w.split(' '); }
    if (w === "can't") { return ['can', 'not']; } if (w === "won't") { return ['will', 'not']; } if (w === "let's") { return ['let', 'us']; } if (w === "o'clock") { return [w]; }
    var m;
    if ((m = /^(.+)n't$/.exec(w))) { return [m[1], 'not']; }
    if ((m = /^(i)'m$/.exec(w))) { return ['i', 'am']; }
    if ((m = /^(.+)'(re|ve|ll|d)$/.exec(w))) { return [m[1], { re: 'are', ve: 'have', ll: 'will', d: 'would' }[m[2]]]; }
    if ((m = /^(.+)'s$/.exec(w))) { return /^(it|he|she|that|this|there|here|what|where|who|when|how|everyone|everything|daniel)$/.test(m[1]) ? [m[1], 'is'] : [m[1]]; }
    return [w.replace(/'/g, '')];
  }
  function toks(s) { var out = []; raws(s).forEach(function (w) { out.push.apply(out, open(w)); }); return out; }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev, row = [];
    for (j = 0; j <= n; j++) { row[j] = j; }
    for (i = 1; i <= m; i++) { prev = row[0]; row[0] = i; for (j = 1; j <= n; j++) { var t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
    return row[n];
  }
  var ODD = { children: 'child', people: 'person', feet: 'foot', teeth: 'tooth', men: 'man', women: 'woman', wives: 'wife', knives: 'knife', mice: 'mouse', pictures: 'picture', father: 'dad', daddy: 'dad', mother: 'mum', mom: 'mum', favorite: 'favourite', color: 'colour', gray: 'grey', tv: 'television', movie: 'film', shorter: 'short', taller: 'tall' };
  function one(w) {   // a thing without its plural
    if (ODD[w]) { return ODD[w]; }
    return w.length < 4 || /(ss|us|is)$/.test(w) ? w : /ies$/.test(w) ? w.slice(0, -3) + 'y' : /(x|ch|sh|s|z)es$/.test(w) ? w.slice(0, -2) : /s$/.test(w) ? w.slice(0, -1) : w;
  }
  function kin(a, b, exact) {   // the same word: plural, another form of the verb, one slip in a long word
    if (a === b) { return true; }
    if (exact) { return one(a) === one(b); }
    if (one(a) === one(b) || (BASE[a] && BASE[a] === BASE[b])) { return true; }
    return a.length >= 5 && b.length >= 5 && a[0] === b[0] && !BASE[a] && !ADJ[a] && !/^(better|bitter|small|smell|there|three|quite|quiet|house|horse|where|were)$/.test(a) && lev(a, b) <= 1;
  }
  function group(name) {   // every word of a group of curriculum/words.csv: "#food"
    if (group[name]) { return group[name]; }
    var o = {}, D = global.DATA || {}, add = function (ws) { for (var id in ws || {}) { if (ws[id] && ws[id].group === name) { o[flat(ws[id].t || id)] = 1; } } };
    add(D.WORDS); for (var m in D.MONTH_WORDS || {}) { add(D.MONTH_WORDS[m].words); }
    if (D.WORDS) { group[name] = o; } return o;
  }
  // where a listed word is in what she said: the word she used, or ''
  function find(t, entry, exact) {
    var e = String(entry), i, j;
    if (e[0] === '#') {
      var k = e.slice(1), s = k === 'number' ? NUMSET : k === 'day' ? DAYS : k === 'month' ? MONTHS : k === 'time' ? TIMES : group(k);
      for (i = 0; i < t.length; i++) { if (s[t[i]] || s[one(t[i])] || (k === 'time' && NUMSET[t[i]] && t[i] !== 'one' && t[i] !== 'first' && t[i] !== 'once')) { return t[i]; } }
      for (var w in s) { if (w.indexOf(' ') > 0 && (' ' + t.join(' ') + ' ').indexOf(' ' + w + ' ') >= 0) { return w; } }
      return '';
    }
    var p = toks(e); if (!p.length) { return ''; }
    for (i = 0; i + p.length <= t.length; i++) { for (j = 0; j < p.length && kin(t[i + j], p[j], exact); j++) { /* next */ } if (j === p.length) { return t.slice(i, i + j).join(' '); } }
    return '';
  }

  /* ================= a question back ================= */
  var Q1 = /(?:^|\b(?:and|but|so)\s+|\b)(?:and\s+(?:you|yours|yourself)(?:\s+too)?|(?:how about|what about)\s+[a-z' ]+|and\s+(?:your|daniel|everyone|coco|ben)\b[a-z' ]*\?)\s*\??$/;
  var DO = "(?:do|did|does|are|were|was|is|have|has|can|will|would|could|should|don't|didn't|aren't|isn't|weren't|wasn't)";
  var Q2 = new RegExp('\\b(?:(?:what|where|when|why|who|how|which)(?:\\s+(?:many|much|long|old|far|often|big|tall|time|kind of|colour|color|year|day|month|other))?(?:\\s+[a-z]+)?\\s+' + DO + "\\s+(?:you|your|he|she|it|they|we|the|i|daniel|that|this|everyone|there)\\b|(?:^|\\band\\s+|\\bbut\\s+|\\bso\\s+)?(?:do|did|does|are|were|have|can|will|would|could|don't|didn't|aren't|weren't)\\s+(?:you|your|they)\\b|(?:who|what)\\s+(?:happened|is|was|did)\\b)[a-z0-9' ]*\\??$");
  // { rest: her answer without the question back, n: 0, 1 or 2 }
  function split(text) {
    var s = flat(text).replace(/[^a-z0-9'?.!,:\s]/g, ' '), parts = s.match(/[^.!?]+[.!?]*/g) || [], keep = [], back = [], n = 0;
    parts.forEach(function (p, i) {
      var q = /\?/.test(p), b = p.replace(/[.!?]+/g, '').replace(/,/g, ' , ').replace(/\s+/g, ' ').trim(), m, w = b.split(' ').length;
      if (!/[a-z0-9]/.test(b)) { return; }
      if ((m = Q1.exec(b.replace(/ , /g, ' ') + (q ? '?' : '')))) { n = Math.max(n, m[0].trim().split(' ').length > 4 && q ? 2 : 1); back.push(m[0]); b = b.replace(/ , /g, ' ').slice(0, m.index); if (b.trim()) { keep.push(b); } return; }
      var plain = b.replace(/ , /g, ' '); m = Q2.exec(plain);
      // "I asked what do you want" and "I don't know what he did" are not questions to the neighbour
      if (m && (q || m.index === 0 || !/\b(know|asked|ask|remember|forgot|see|knew|tell|told|understand|think|when|if|because|that)(?: (?:me|him|her|them|the|my|king|lady|daniel|us)){0,2}\s*$/.test(plain.slice(0, m.index))) && (q || !/^(what|who) (is|was|did|happened)\b/.test(m[0]) || i > 0 || m.index === 0)) {
        n = 2; back.push(plain.slice(m.index)); b = plain.slice(0, m.index).replace(/\b(and|but|so)\s*$/, ''); if (b.trim()) { keep.push(b); } return; }
      if (q) {
        if (w <= 2) { n = Math.max(n, 1); back.push(b); return; }
        // "I fell on a hill?" said with a question mark by mistake is still her answer
        if (/^(i|my|we|it|he|she|yes|no)\b/.test(b)) { keep.push(b); return; }
        // "Can I have two, please?" asks for something: it is her answer, not a question about them
        if (/^(?:(?:yes|okay|well|hi|hello|sorry|excuse me|please)[ ,]+)*(can|could|may) (i|we)\b/.test(b)) { keep.push(b); return; }
        n = 2; back.push(b); return;
      }
      keep.push(b);
    });
    return { rest: keep.join('. ').replace(/ , /g, ', '), n: n, back: back.join(' ').replace(/ , /g, ' ') };
  }
  F.askKind = function (text) { return split(text).n; };
  F.asks = function (text) { return split(text).n > 0; };
  F.question = function (text) { return split(text).back; };   // only the question back: "how was your year"
  // is one of these words (a list, with "a|b" and "#food" allowed) in what she said?
  F.has = function (text, words) { var t = toks(text); return [].concat(words || []).some(function (k) { return String(k).split('|').some(function (w) { return !!find(t, w); }); }); };

  /* ================= the verb ================= */
  function isPast(t, i) {
    var w = t[i];
    if (PAST[w]) {
      if (w === 'left' && /^(turn|on|the|my|go)$/.test(t[i - 1] || '')) { return false; }
      if (/^(read|put|cut|hurt|let|hit|cost|shut|set|quit)$/.test(w)) { return verbAt(t, i) && !/^(to|will|can|not|do|does|would|could|should)$/.test(t[i - 1] || ''); }
      return true;
    }
    if (w === 'could') { return true; }
    if (w === 'used' && t[i + 1] === 'to') { return true; }
    if (ED_ADJ[w]) { return /^(worried|used|surprised|married|scared)$/.test(w) && SUBJ[t[i - 1]] === 1 && /^(about|me|him|her|it|the|my|a)$/.test(t[i + 1] || ''); }
    return /[a-z]{2,}ed$/.test(w);
  }
  function verbAt(t, i) {   // a word that is also a thing ("film"): is it the verb here?
    var w = t[i]; if (!BASE[w]) { return false; }
    if (!BOTH[w] && !BOTH[BASE[w]]) { return true; }
    if (PAST[w] && !/^(left|lost|found|saw|cut|set|hurt|felt|hit|cost)$/.test(w)) { return true; }
    var p = t[i - 1]; return p === undefined || !!SUBJ[p] || !!NAMES[p] || !!AUX[p] || !!ADV[p] && !DET[p] || BASE[p] === 'be' && /ing$/.test(w) || BASE[p] === 'go' || /ing$/.test(w);
  }
  function anyVerb(t) { for (var i = 0; i < t.length; i++) { if (verbAt(t, i) || isPast(t, i)) { return t[i]; } } for (i = 0; i < t.length; i++) { if (/^(can|will|would|must|should|may|could)$/.test(t[i])) { return t[i]; } } return ''; }
  var KIND = {
    past: function (t) { for (var i = 0; i < t.length; i++) { if (isPast(t, i)) { return t[i]; } } return ''; },
    going: function (t) { var s = ' ' + t.join(' ') + ' ', m = / (will|going to|plan|want to|would like|hope to|hope|dream|wish|maybe|might|want) /.exec(s); return m ? m[1] : ''; },
    think: function (t) { return word(t, 'think thought thinks believe believed guess guessed hope agree know knew opinion maybe sure probably feel mind remember seem seems understand say') || pair(t, 'of course'); },
    like: function (t) { return word(t, 'like likes liked love loves loved prefer prefers hate hates hated enjoy enjoyed want wants wanted need miss favourite favorite dislike') ; },
    now: function (t) { for (var i = 0; i < t.length; i++) { if (verbAt(t, i) && !PAST[t[i]] || /^(can|will|must|have|has|do|does)$/.test(t[i])) { return t[i]; } } return ''; },
    because: function (t) { return word(t, 'because since so why reason'); },
    compare: function (t) { return word(t, 'than more most better best worse worst less same different as like taller shorter bigger smaller older younger') || t.filter(function (w) { return /^[a-z]{3,}(er|est)$/.test(w) && ER[w.replace(/(i?er|i?est)$/, function (e) { return e[0] === 'i' ? 'y' : ''; })]; })[0] || t.filter(function (w) { for (var k in ER) { if (ER[k] === w || ER[k].replace(/r$/, 'st') === w) { return true; } } return false; })[0] || ''; },
    polite: function (t) { return word(t, 'could would can may please sorry thank thanks excuse mind'); },
    any: anyVerb
  };
  function word(t, list) { var s = set(list); return t.filter(function (w) { return s[w]; })[0] || ''; }
  function pair(t, p) { return (' ' + t.join(' ') + ' ').indexOf(' ' + p + ' ') >= 0 ? p : ''; }
  // "My room very small", "I very happy", "We in Shanghai": where the missing am, is or was goes, or -1
  function noBe(t) {
    for (var i = 0; i < t.length; i++) {
      var j = -1;
      if (/^(i|he|she|it|we|they)$/.test(t[i]) && !(BASE[t[i - 1]] === 'be' && i > 0)) { j = i + 1; }
      else if (DET[t[i]] && t[i] !== 'a' && t[i] !== 'an' && t[i + 1] && !ADJ[t[i + 1]] && !ADV[t[i + 1]] && !BASE[t[i + 1]] && !DET[t[i + 1]]) { if (/^(make|made|keep|kept|find|found|have|had|has|with|like|want|paint|painted|in|on|at|of|for|to|and)$/.test(t[i - 1] || '')) { continue; } j = i + 2; }
      if (j < 0) { continue; }
      var a = j; while (ADV[t[a]]) { a++; }
      if (t[a] && ADJ[t[a]] && /^(clean|open|close|dry|warm|cool|empty|slow)$/.test(t[a]) && /^(the|my|our|his|her|a|an|it|them|up|down|every)$/.test(t[a + 1] || '')) { continue; }   // "I clean the house"
      if (t[a] && ADJ[t[a]]) { return j; }
      if (a === j && /^(in|at|from)$/.test(t[a] || '') && /^(i|he|she|we|they)$/.test(t[i]) && !anyVerb(t.slice(a + 1, a + 6))) { return j; }
    }
    return -1;
  }

  /* ================= one famous slip ================= */
  var ACT = 'like love think know want have need believe hope hate prefer understand agree remember seem mean belong care feel see guess';
  var STATIVE = set(ACT), NOW = /\b(now|today|still|these days|next|tomorrow|will)\b/;
  function join(ts) {   // tokens back to a sentence: did not -> didn't, i -> I, names with a capital
    return ts.map(function (w) { return w === 'may' ? 'May' : w === 'oclock' ? "o'clock" : NAMES[w] || w; }).join(' ').replace(/\b(did|do|does|is|are|was|were|could|would|should|has|have|had) not\b/g, "$1n't").replace(/\bcan not\b/g, "can't").replace(/\bwill not\b/g, "won't")
      .replace(/\bI am\b/g, "I'm").replace(/\b(it|he|she|that|there) is\b/g, "$1's").replace(/\b(you|we|they) are\b/g, "$1're");
  }
  var STOPS = set('and but because when so if then that');
  // the piece of the sentence round the slip, put right and turned to "you"
  function giveBack(t, from, len, right) {
    var a = from, b = from + len; while (a > 0 && !STOPS[t[a - 1]] && t[a - 1] !== '.') { a--; } while (b < t.length && !STOPS[t[b]] && t[b] !== '.') { b++; }
    var left = t.slice(a, from), rest = t.slice(from + len, b);
    var all = left.concat(right, rest), h = -1;
    // it begins with who: "Next year I ..." is given back as "You ..."
    all.slice(0, left.length + 1).some(function (w, i) { if (SUBJ[w]) { h = i; } return h >= 0; });
    if (h < 0) { all.slice(0, left.length + 1).some(function (w, i) { if (DET[w] || NAMES[w]) { h = i; } return h >= 0; }); }
    if (h > 0) { all = all.slice(h); }
    if (all.length < 3 || all.length > 9 || all.some(function (w) { return /^(you|your|yours)$/.test(w); })) { return ''; }
    if (!SUBJ[all[0]] && !DET[all[0]] && !NAMES[all[0]]) { return ''; }
    var out = [], TURN = { i: 'you', we: 'you', me: 'you', us: 'you', my: 'your', our: 'your', mine: 'yours', ours: 'yours', myself: 'yourself' };
    all.forEach(function (w, i) { var p = all[i - 1]; out.push(TURN[w] || ((w === 'am' || w === 'was' && /^(i|we)$/.test(p || '')) ? (w === 'am' ? 'are' : 'were') : w === 'is' && /^(i|we)$/.test(p || '') ? 'are' : w)); });
    var s = join(out); return s.charAt(0).toUpperCase() + s.slice(1) + '?';
  }
  function slipOf(t, kinds, told) {   // one piece between commas and stops; told: the past is somewhere in the answer
    var i, j, b, w, past = kinds.indexOf('past') >= 0 && !kinds.some(function (k) { return k !== 'past' && KIND[k] && !!KIND[k](t); }), S = function (id, from, len, right) { return { id: id, was: join(t.slice(from, from + len)), should: join(right), say: giveBack(t, from, len, right) }; };
    var s = t.join(' ');
    for (i = 0; i < t.length; i++) {   // "I was learn English", "I am agree"
      w = t[i]; b = t[i + 1];
      if (BASE[w] === 'be' && w !== 'be' && b && BASE[b] === b && b !== 'be' && !BOTH[b] && !ADJ[b] && !/^(have|do)$/.test(b)) {
        return PAST[w] ? S('wasverb', i, 2, [PASTOF[b]]) : S('beverb', i, 2, [/^(he|she|it)$/.test(t[i - 1] || '') ? sform(b) : b]); }
    }
    for (i = 0; i < t.length; i++) {   // "I didn't went"
      if (t[i] === 'did' && t[i + 1] === 'not' && t[i + 2] && PAST[t[i + 2]] && BASE[t[i + 2]] !== t[i + 2]) { return S('didpast', i, 3, ['did', 'not', BASE[t[i + 2]]]); }
    }
    for (i = 0; i < t.length; i++) {   // "I very like it", "I like very much it"
      if (t[i] === 'very' && /^(like|love|want|enjoy|hate|miss|need|liked|loved|wanted|enjoyed|missed)$/.test(t[i + 1] || '')) { j = i; while (t[j - 1] === 'very') { j--; } return S('very', j, i + 2 - j, ['really', t[i + 1]]); }
      if (/^(like|love|enjoy|liked|loved|enjoyed)$/.test(t[i]) && t[i + 1] === 'very' && t[i + 2] === 'much' && t[i + 3]) { return S('very', i, 3, ['really', t[i]].slice(0, 2)); }
    }
    for (i = 0; i < t.length; i++) {   // "I going to learn"
      if (/^(i|we|he|she|they|it)$/.test(t[i]) && t[i + 1] === 'going') { return S('going', i, 2, [t[i], beFor(t[i], false), 'going']); }
    }
    i = noBe(t); if (i >= 0) { w = subj(t, i); return S('be', i - 1, 1, [t[i - 1], beFor(w, past)]); }
    if (past && !told || past && /\b(last (year|month|week|night|summer|spring|winter)|yesterday|ago)\b/.test(s)) {   // "I go to China"
      for (i = 0; i < t.length; i++) {
        w = t[i]; if (isPast(t, i) || !verbAt(t, i)) { continue; }
        b = BASE[w]; if (STATIVE[b] || w === 'be' || /ing$/.test(w) || NOW.test(s) || b === 'do' && t[i + 1] === 'not') { continue; }
        if (i > 1 && BASE[t[i - 2]] && !STOPS[t[i - 2]] && !/^(think|say|said|know|guess|believe|hope)$/.test(t[i - 2])) { continue; }   // "I want to help Mei learn"
        if (/^(to|not|did|will|can|could|would|should|must|do|does|let|may|might)$/.test(t[i - 1] || '')) { continue; }
        if (!SUBJ[t[i - 1]] && !ADV[t[i - 1]] && !NAMES[t[i - 1]] && !(b === 'be' && i > 0) && !(t[i - 1] === 'and')) { continue; }
        return S('past', i, 1, [b === 'be' ? (/^(we|they|you)$/.test(t[i - 1] || '') || w === 'are' ? 'were' : 'was') : PASTOF[b] || ed(b)]);
      }
    }
    for (i = 0; i < t.length; i++) {   // "I want go home", "I like eat noodles"
      if (/^(want|wants|wanted|need|hope|like|love|likes)$/.test(t[i]) && t[i + 1] && BASE[t[i + 1]] === t[i + 1] && t[i + 1] !== 'be' && (!BOTH[t[i + 1]] || /^(want|wants|wanted|need)$/.test(t[i]) && (NAMES[t[i + 2]] || DET[t[i + 2]] || /^(me|him|them|us|people)$/.test(t[i + 2] || ''))) && !/^(want|like|love|need|have)$/.test(t[i + 1])) { return S('to', i, 2, [t[i], 'to', t[i + 1]]); }
      if (t[i] === 'more' && t[i + 1]) { for (w in ER) { if (ER[w] === t[i + 1] || w === t[i + 1] && t[i + 2] === 'than') { return S('more', i, 2, [ER[w]]); } } }
      if (/^(go|went|goes|come|came|get|got)$/.test(t[i]) && t[i + 1] === 'to' && /^(home|there|here)$/.test(t[i + 2] || '')) { return S('home', i, 3, [t[i], t[i + 2]]); }
      if (t[i] === 'there' && /^(have|has|had)$/.test(t[i + 1] || '') && t[i + 2] !== 'to') { return S('there', i, 2, ['there', past || t[i + 1] === 'had' ? 'was' : 'is']); }
      if ((NUMSET[t[i]] && !/^(zero|one|half|first|once|twice|hundred|thousand)$/.test(t[i]) || t[i] === 'many') && THINGS[t[i + 1]]) { return S('plural', i, 2, [t[i], THINGS[t[i + 1]]]); }
      if (/^(he|she|it)$/.test(t[i]) && t[i + 1] && BASE[t[i + 1]] === t[i + 1] && !PAST[t[i + 1]] && t[i + 1] !== 'be' && !past && !/^(did|does|do|will|would|can|could|should|must|may|let|make|help|see|made|if|and|to|like|than|as)$/.test(t[i - 1] || '')) { return S('s', i + 1, 1, [sform(t[i + 1])]); }
    }
    var m = /\bi think (it|he|she|this|that|they|we) (is|are|was|were|can|will|do|does|did) not\b/.exec(s);   // the better way round, never a fault
    if (m) { i = s.slice(0, m.index).split(' ').filter(Boolean).length; return S('thinknot', i, 5, ['i', 'do', 'not', 'think', m[1]].concat(/^(do|does|did)$/.test(m[2]) ? [] : [m[2]])); }
    return null;
  }
  function subj(t, i) { return t[i - 1]; }
  function beFor(w, past) { return past ? (/^(we|they|you)$/.test(w) || (/s$/.test(w) && THINGS[one(w)]) ? 'were' : 'was') : w === 'i' ? 'am' : /^(we|they|you)$/.test(w) || (/s$/.test(w) && THINGS[one(w)]) ? 'are' : 'is'; }

  /* ================= is it an answer? ================= */
  var IDK = /\b(i do not (really )?(know|remember)|i (forget|forgot)( it| that| everything)?$|no idea|i am not sure|i can not remember|i can not (say|tell) for sure|not sure)\b/,
    PRIV = /\b(do not want to (say|talk|tell|answer)|(would|will) not (say|tell|talk)|can not (say|tell|talk)|rather not|not (going to )?tell(ing)? you|(can|let) (we|us) (not )?talk about (something|another))\b/,
    SECR = /\b(secret|surprise)\b/;
  F.judge = function (text, spec) {
    spec = spec || {};
    var kinds = [].concat(spec.verb || 'any'), min = spec.min == null ? 4 : spec.min, need = spec.need == null ? 1 : spec.need, words = spec.words || [];
    var sp = split(text), rest = sp.rest, all = toks(text), t = toks(rest), n = raws(rest).length, s = t.join(' ');
    var r = { ok: false, why: 'ok', hits: [], said: {}, verb: '', n: n, slip: null, asks: sp.n > 0, askN: sp.n, dodge: null };
    words.forEach(function (w) { var f = find(t, w); if (f) { r.hits.push(w); r.said[w] = f; } });
    kinds.some(function (k) { r.verb = (KIND[k] || anyVerb)(t); return !!r.verb; });
    var kindOk = !!r.verb; if (!r.verb) { r.verb = anyVerb(t); }
    var told = !!KIND.past(t); rest.split(/[.!,]+/).some(function (p) { var q = toks(p); r.slip = q.length > 2 ? slipOf(q, kinds, told) : null; return !!r.slip; });
    var ban = (spec.ban || []).filter(function (w) { return !!find(all, w, true); });
    if (ban.length) { r.why = 'banned'; r.ban = ban; return r; }
    if (!raws(text).length) { r.why = 'empty'; return r; }
    var good = n >= min && (r.verb || noBe(t) >= 0) && (r.hits.length >= need || !words.length);
    if (!good && !spec.noDodge) {
      r.dodge = IDK.test(s) ? 'idk' : PRIV.test(s) ? 'private' : SECR.test(s) && (n <= 7 || /\b(is|a) (a )?secret\b/.test(s)) ? 'secret' : null;
      if (r.dodge) { r.ok = true; r.slip = null; return r; }
    }
    if (n < min) { r.why = 'short'; return r; }
    // a listed word and any verb at all, even the wrong one or a dropped "was", is a good answer with a slip in it
    var some = !!r.verb || noBe(t) >= 0, hit = r.hits.length >= need;
    if (!some || (!kindOk && !hit && !(kinds.indexOf('past') >= 0 && noBe(t) >= 0))) { r.why = 'noverb'; return r; }
    if (words.length && !hit) { r.why = 'offtopic'; return r; }
    if (spec.reason && !/\b(because|so|since|reason|why)\b/.test(s) && rest.split(/[.!]+/).filter(function (x) { return raws(x).length > 1; }).length < 2) { r.why = 'noreason'; return r; }
    r.ok = true; return r;
  };
  F.sample = function (spec) { var l = spec && (spec.sample || spec.samples); l = [].concat(l || []); return l.length ? l[Math.floor(Math.random() * l.length)] : 'I had a very good time there.'; };
  // the first half of a good answer, for her to finish: never the listed word itself when it can be helped
  F.half = function (line) { var w = String(line || '').split(/[.!?]/)[0].trim().split(/\s+/), k = Math.max(2, Math.min(w.length - 1, Math.ceil(w.length / 2))); return w.slice(0, k).join(' ').replace(/,$/, '') + ' ...'; };
  F._ = { toks: toks, split: split, flat: flat };
  /* ================= the strip: one line to type on, the mic, Hint and Send =================
     At rest it lies along the bottom of the picture. On a phone or tablet a tap on the line moves it to the top with the
     question on it, as formats/recall.js does, because the keyboard takes the bottom half; then the keyboard opens. */
  var cur = null, kept = null;
  var CSS = '.ft-strip{position:absolute;z-index:40;left:50%;bottom:calc(6px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);box-sizing:border-box;width:min(calc(100% - 20px),720px);padding:7px;' +
    'background:var(--et-paper,#fbf0d6);box-shadow:0 0 0 2px var(--et-ink,#2a1a12),0 0 0 5px var(--et-wood,#54301c),0 0 0 7px var(--et-ink,#2a1a12);font-family:var(--et-f-read,Andika,sans-serif);color:var(--et-ink,#2a1a12);text-align:left;animation:ft-in .16s steps(4,end) 1}' +
    '.ft-strip.up{bottom:auto;top:8px}.ft-strip.off{display:none}.ft-q{display:none;font-size:15px;line-height:1.25;margin:0 2px 6px;font-weight:700}.ft-strip.up .ft-q{display:block}.ft-q.hear{cursor:pointer}.ft-strip .ft-q canvas{display:inline-block;vertical-align:-4px;margin:0 7px 0 0}' +
    '.ft-row{display:flex;gap:7px;align-items:stretch}.ft-row>button{flex:none;min-width:46px;height:46px;margin:0;border:0;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;' +
    'font:400 22px/1 var(--et-f-px,monospace);background:var(--b1,#fff4dc);color:var(--b3,#2a1a12);box-shadow:0 0 0 2px var(--et-ink,#2a1a12),inset 0 -4px 0 var(--b2,#e2c48f);touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.ft-row>button:active{transform:translateY(2px)}.ft-mic{--b1:#b8382f;--b2:#7f2220;--b3:#fffaf0}.ft-mic.on{animation:ft-pulse .7s steps(4,end) infinite}.ft-send{--b1:#2f8f73;--b2:#1f6350;--b3:#fffaf0;padding:0 16px!important}' +
    '.ft-send.glow{outline:3px solid var(--et-gold,#f2b632);outline-offset:3px}.ft-send:disabled{--b1:#c9b893;--b2:#ab9a76;--b3:#fff8e6;cursor:default}.ft-hint{--b1:#f2b632;--b2:#c9861a}' +
    '.ft-line{position:relative;flex:1;min-width:0;height:46px;background:#fffaf0;box-shadow:0 0 0 2px var(--et-ink,#2a1a12);cursor:text}.ft-line.on{box-shadow:0 0 0 2px var(--et-teal,#2f8f73),0 0 0 4px var(--et-ink,#2a1a12)}' +
    '.ft-line input{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;border:0;outline:0;background:transparent;margin:0;padding:0 10px;font:700 18px/1.2 var(--et-f-read,Andika,sans-serif);color:var(--et-ink,#2a1a12);caret-color:#2f8f73;border-radius:0}' +
    '.ft-line input::placeholder{color:#8a7a63;font-weight:400;opacity:1}.ft-strip.touch:not(.up) .ft-line input{pointer-events:none}.ft-note{font-size:14px;line-height:1.25;margin:6px 2px 0}.ft-note:empty{display:none}.ft-note b{color:#1f6350}' +
    '.ft-time{height:5px;margin:0 0 6px;background:#d8c49a}.ft-time i{display:block;height:100%;background:#2f8f73}.ft-strip.no{animation:ft-no .36s steps(6,end) 1}' +
    '@keyframes ft-in{from{opacity:0;transform:translate(-50%,14px)}}@keyframes ft-no{25%{transform:translateX(calc(-50% - 8px))}75%{transform:translateX(calc(-50% + 8px))}}@keyframes ft-pulse{50%{--b1:#ec4c4c}}' +
    '@media (min-width:1000px) and (min-height:600px){.ft-strip{width:min(calc(100% - 20px),900px);padding:9px}.ft-row>button{height:56px;min-width:58px;font-size:27px}.ft-line{height:56px}.ft-line input{font-size:23px}.ft-note,.ft-q{font-size:18px}}' +
    '@media (prefers-reduced-motion:reduce){.ft-strip,.ft-strip.no,.ft-mic.on{animation:none}}@media (max-height:340px){.ft-strip{padding:5px}.ft-row>button,.ft-line{height:44px}}';
  var PIX = { mic: ['..####..', '..####..', '..####..', '..####..', '#.####.#', '#.####.#', '.#....#.', '..####..', '...##...', '..####..'], ear: ['...#....', '..##..#.', '####...#', '####.#.#', '####.#.#', '####...#', '..##..#.', '...#....'], bulb: ['..####..', '.#....#.', '#......#', '#......#', '#......#', '.#....#.', '..####..', '..####..', '...##...'] };
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (to) { to.appendChild(e); } return e; }
  function pix(name, col) {
    var m = PIX[name], cv = el('canvas'); cv.width = 8; cv.height = m.length; cv.style.cssText = 'width:20px;height:' + m.length * 2.5 + 'px;image-rendering:pixelated';
    var c = cv.getContext('2d'); c.fillStyle = col; m.forEach(function (r, y) { for (var x = 0; x < 8; x++) { if (r[x] === '#') { c.fillRect(x, y, 1, 1); } } }); return cv;
  }
  function touchy() { return !!(global.PHONE || (document.body && document.body.classList.contains('phone')) || (global.matchMedia && global.matchMedia('(pointer: coarse)').matches)); }
  function runner() { return global.MiniGames && global.MiniGames.active ? global.MiniGames.active() : null; }

  F.isOpen = function () { return !!cur; };
  F.isUp = function () { return !!cur && cur.root.classList.contains('up') && !cur.root.classList.contains('off'); };   // at the top, with the question on it, above the phone's keyboard
  F.text = function () { return cur ? cur.inp.value : ''; };
  F.pause = function (on) { if (cur) { cur.held = !!on; cur.show(); } };
  F.close = function () { if (cur) { cur.end({ text: cur.inp.value.trim(), how: 'closed' }); } };
  F.hint = function (line) { return cur ? cur.hint(line) : ''; };
  F.ask = function (o) {
    o = o || {}; F.close();
    if (!document.getElementById('ft-css')) { var st = el('style'); st.id = 'ft-css'; st.textContent = CSS; document.head.appendChild(st); }
    var parent = o.parent || document.getElementById('box') || document.body, touch = touchy(), rt0 = runner(), t0 = performance.now(), spoken = false, micApi = null, over = false, left = o.limit || 0, last = t0;
    return new Promise(function (res) {
      var root = el('div', 'ft-strip' + (touch ? ' touch' : '')); root.dataset.freetalk = 1; if (o.top) { root.classList.add('up'); }
      var bar = o.limit ? el('i', '', null, el('div', 'ft-time', null, root)) : null;
      // over a phone's keyboard the question stands on the strip; a tap on it says it again (o.onHear)
      var q = el('div', 'ft-q', o.question || (o.onHear ? 'Hear it again' : ''), root);
      if (o.onHear) { q.classList.add('hear'); q.insertBefore(pix('ear', '#2f8f73'), q.firstChild); q.addEventListener('click', function () { try { o.onHear(); } catch (e) { console.error(e); } }); }
      var row = el('div', 'ft-row', null, root), mic = null, line, inp, note;
      if (!o.auto && global.Hear && global.Hear.can && global.Hear.can()) { mic = el('button', 'ft-mic', null, row); mic.type = 'button'; mic.title = 'Say it'; mic.setAttribute('aria-label', 'Say it'); mic.appendChild(pix('mic', '#fffaf0')); }
      line = el('div', 'ft-line', null, row); inp = el('input', '', null, line); inp.type = 'text'; inp.maxLength = 160; inp.dataset.write = 1; inp.placeholder = o.placeholder || (mic ? 'Say it, or write it here' : 'Write your answer here');
      [['autocomplete', 'off'], ['autocorrect', 'off'], ['autocapitalize', 'sentences'], ['spellcheck', 'false'], ['enterkeyhint', 'send'], ['aria-label', 'Your answer']].forEach(function (a) { inp.setAttribute(a[0], a[1]); });
      var samples = [].concat(o.samples || (o.spec && (o.spec.sample || o.spec.samples)) || []), hb = null;
      if (samples.length || (o.starters || []).length) { hb = el('button', 'ft-hint', null, row); hb.type = 'button'; hb.title = 'Hint'; hb.setAttribute('aria-label', 'Hint'); hb.dataset.hint = 1; hb.appendChild(pix('bulb', '#2a1a12')); }
      var send = el('button', 'ft-send', 'Send', row); send.type = 'button'; send.dataset.send = 1;
      note = el('div', 'ft-note', null, root); note.setAttribute('aria-live', 'polite');
      if (o.keep !== false && kept && (o.keep || kept.q === (o.question || o.spec))) { inp.value = kept.text; }
      kept = null;
      if (o.auto) { inp.readOnly = true; inp.tabIndex = -1; }
      parent.appendChild(root);
      var me = cur = { inp: inp, held: false, root: root };
      function fresh() { send.disabled = !inp.value.trim(); }
      fresh();
      // nothing under the strip hears a tap on it; a tap on a button keeps the keyboard as it is
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
      [mic, hb, send, q].forEach(function (b) { if (b) { b.addEventListener('mousedown', function (e) { e.preventDefault(); }); } });
      me.show = function () {
        var rt = runner(), hide = me.held || !!(rt && rt === rt0 && (rt.paused || rt.state !== 'play'));
        if (root.classList.contains('off') !== hide) { root.classList.toggle('off', hide); if (hide) { try { inp.blur(); } catch (e) {} stopMic(true); } else if (!touch && !o.auto) { focus(); } }
        return hide;
      };
      function place() {   // above the phone's keyboard: at the top of what can be seen
        if (!root.classList.contains('up')) { root.style.top = ''; return; }
        var v = global.visualViewport, b = parent.getBoundingClientRect(), k = parent.offsetHeight ? b.height / parent.offsetHeight : 1;
        root.style.top = Math.round(Math.max(0, (v ? v.offsetTop : 0) - b.top) / (k || 1) + 9) + 'px';
      }
      function focus() { try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} } }
      function up(on) { if (o.top) { on = true; } root.classList.toggle('up', !!on); place(); }
      if (global.visualViewport) { global.visualViewport.addEventListener('resize', place); global.visualViewport.addEventListener('scroll', place); }
      if (o.top) { place(); }
      line.addEventListener('click', function () { if (o.auto) { return; } if (touch) { up(true); } focus(); });
      inp.addEventListener('focus', function () { line.classList.add('on'); });
      inp.addEventListener('blur', function () {
        line.classList.remove('on');
        setTimeout(function () {
          if (over || document.activeElement === inp) { return; }
          if (touch) { up(false); } else if (rt0 && !o.auto && !micApi && !me.show() && document.activeElement === document.body) { focus(); }   // a click on the picture: she goes on writing
        }, 160);
      });
      inp.addEventListener('input', function () { spoken = false; note.textContent = ''; fresh(); send.classList.remove('glow'); if (o.onText) { try { o.onText(inp.value); } catch (e) { console.error(e); } } });
      // the letters she types are hers: a game's own keys (W A S D, E, P, H) never see them
      me.key = function (e) {
        if (e.target !== inp) { return; }
        if (e.key === 'Escape' && rt0) { inp.blur(); return; }   // over a game Escape pauses it, as in every typing game
        e.stopImmediatePropagation();
        if (e.type === 'keydown') { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } else if (e.key === 'Escape') { e.preventDefault(); inp.blur(); } }
      };
      function go() { var s = inp.value.trim(); if (!s) { root.classList.remove('no'); void root.offsetWidth; root.classList.add('no'); return; } end({ text: s, how: o.auto ? 'auto' : spoken ? 'voice' : 'type' }); }
      send.addEventListener('click', go);

      /* ---------- the mic: only from her press ---------- */
      function stopMic(quiet) { if (micApi) { var m = micApi; micApi = null; try { m.stop(quiet); } catch (e) {} } if (mic) { mic.classList.remove('on'); } }
      if (mic) { mic.addEventListener('click', function () {
        if (micApi) { stopMic(false); return; }
        var before = inp.value; note.textContent = ''; try { inp.blur(); } catch (e) {}
        mic.classList.add('on');
        micApi = global.Hear.listen({
          fits: function (g, final) { return !!final; },
          listening: function () { if (!over) { note.textContent = 'Listening ...'; } }, thinking: function () { if (!over) { note.textContent = '...'; } },
          heard: function (t) { if (!over) { inp.value = t.charAt(0).toUpperCase() + t.slice(1); if (o.onText) { o.onText(inp.value); } fresh(); } },
          done: function (r) {
            micApi = null; if (over) { return; } mic.classList.remove('on');
            var t = String(r.text || '').trim();
            if (t) { inp.value = (t.charAt(0).toUpperCase() + t.slice(1)).replace(/\bi\b/g, 'I'); spoken = true; note.textContent = 'Is this right? Then send it.'; send.classList.add('glow'); if (o.onText) { o.onText(inp.value); } }
            else { inp.value = before; note.textContent = global.Hear.why ? global.Hear.why(r.error, 'You can write it.') : 'You can write it.'; }
            fresh();
          }
        });
      }); }

      /* ---------- Hint: how it begins, for her to finish ---------- */
      me.hint = function (l) {
        var half = l || (samples.length ? F.half(samples[0]) : o.starters[0]); samples.push(samples.shift());
        note.textContent = 'You can begin like this:  '; el('b', '', half, note);
        if (!inp.value.trim() && !o.auto) { inp.value = half.replace(/\s*\.\.\.$/, '') + ' '; fresh(); }
        return half;
      };
      if (hb) { hb.addEventListener('click', function () { if (!note.querySelector('b') && o.onHint) { try { o.onHint(); } catch (e) { console.error(e); } } me.hint(); if (!touch || root.classList.contains('up')) { focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; } }); }

      /* ---------- the end ---------- */
      function end(r) {
        if (over) { return; } over = true; stopMic(true); clearInterval(tick);
        if (global.visualViewport) { global.visualViewport.removeEventListener('resize', place); global.visualViewport.removeEventListener('scroll', place); }
        try { inp.blur(); } catch (e) {} root.remove(); if (cur === me) { cur = null; }
        r.ms = Math.round(performance.now() - t0); if (o.spec) { r.r = F.judge(r.text, o.spec); }
        // a miss keeps what she wrote for the next try at the same question
        if (r.how === 'type' || r.how === 'voice') { if (r.r && !r.r.ok) { kept = { q: o.question || o.spec, text: r.text }; } }
        res(r);
      }
      me.end = end;
      var tick = setInterval(function () {
        if (!root.isConnected || (rt0 && runner() !== rt0)) { end({ text: inp.value.trim(), how: 'closed' }); return; }
        var now = performance.now(), hid = me.show(); if (o.limit && !hid && !micApi) { left -= now - last; bar.style.width = Math.max(0, left / o.limit * 100) + '%'; if (left <= 0) { end({ text: inp.value.trim(), how: 'time' }); return; } } last = now;
      }, 100);

      /* ---------- self-play: the letters come one by one, and no keyboard opens ---------- */
      if (o.auto) {
        var s = typeof o.auto === 'string' ? o.auto : F.sample(o.spec || { sample: samples }), i = 0, sp = Math.max(0.5, o.speed || 1), wait = 34 / sp, per = Math.max(1, Math.round(4 / wait));
        (function type() {
          if (over) { return; } if (root.classList.contains('off')) { setTimeout(type, 200); return; }
          i = Math.min(s.length, i + per); inp.value = s.slice(0, i); if (o.onText) { o.onText(inp.value); } if (over) { return; } fresh();
          setTimeout(i < s.length ? type : go, i < s.length ? wait : 420 / sp);
        })();
      } else if (!touch) { setTimeout(function () { if (!over && !root.classList.contains('off')) { focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; } }, 30); }
    });
  };
  if (typeof document !== 'undefined') { ['keydown', 'keyup', 'keypress'].forEach(function (n) { global.addEventListener(n, function (e) { if (cur) { cur.key(e); } }, true); }); }

  /* ================= what the other person says to it ================= */
  var DODGE = { idk: ["That's okay. I forget things too.", "Never mind. It'll come back to you."], private: ["That's all right. Let's talk about something else."], secret: ['A secret! All right, I won\'t ask.'] };
  var recent = [];
  function fresh1(list) { list = [].concat(list || []); if (!list.length) { return ''; } var l = list.filter(function (x) { return recent.indexOf(x) < 0; }); l = l.length ? l : list; var x = l[Math.floor(Math.random() * l.length)]; recent.push(x); if (recent.length > 12) { recent.shift(); } return x; }
  // the built-in line: her slip given back right, then the line that fits what she said
  F.line = function (text, o) {
    o = o || {}; var say = o.say || {}, keys = Object.keys(say), r = o.r || F.judge(text, Object.assign({ words: [] }, o.spec)), t = toks(split(text).rest), out = '';
    if (r.dodge) { out = fresh1((o.dodge || {})[r.dodge] || DODGE[r.dodge]); }
    else { keys.some(function (k) { if (k.split('|').some(function (w) { return !!find(t, w); })) { out = fresh1(say[k]); } return !!out; }); }
    if (!out) { out = fresh1(o.other) || 'Really? Tell me more one day.'; }
    if (o.recast !== false && r.slip && r.slip.say && !r.dodge) { out = r.slip.say + ' ' + out; }
    return out;
  };
  F.DODGE = DODGE;
  F.reply = function (text, o) {
    o = o || {}; var line = F.line(text, o), A = global.AI;
    if (o.ai === false || !A || !A.on || !A.chat || !A.on()) { return Promise.resolve(line); }
    // the same helper, the same settings and the same clean lines as every other talk (js/ai.js); nothing here touches a key
    var who = o.name || o.who || 'a neighbour';
    var sys = 'You are ' + who + ', a warm neighbour in a small seaside town, talking with your friend Chloe, who is learning English. ' + (o.story ? o.story + ' ' : '') +
      'Answer what she just said in ONE short natural English sentence of at most 9 words. English only. React to what she said. Do not ask a question. Never mention a ring, a proposal or a wedding. ' + (o.recast === false ? 'Never talk about her mistakes.' : 'If she made a mistake, say it right in a natural way and never explain it.');
    return new Promise(function (res) {
      var done = false, fin = function (l) { if (!done) { done = true; res(l || line); } };
      setTimeout(fin, 4000);
      try { A.chat([{ role: 'system', content: sys }, { role: 'assistant', content: String(o.ask || '') }, { role: 'user', content: String(text).slice(0, 200) }], 40).then(function (l) { fin(l && !/\b(ring|propos\w*|marry|wedding)\b/i.test(l) ? l : ''); }, function () { fin(''); }); } catch (e) { fin(''); }
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);

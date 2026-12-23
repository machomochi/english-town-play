/* EnglishTown: the jobs and the fun breaks in Bianjing (May; plans/05-may/mini-games.md, and the table "Games" in build.md). Data
   and one small gate; the shift engine is jobs.js, the fun breaks' is breaks.js (May's rows are added to its list here), and the
   model is jobs/changan.js. Loaded with May's own files (levels/later.js), after places/bianjing.js and the games.
     Paid shifts (the boat to the sea): Madam Sun's tables, Old Bo's sauces, Grandpa Liu's story, Mistress Ye's mirror, Lily's songs,
     Old Qiao's boat, Mr Guo's window and the hats at the temple gate.
     Fun breaks, no wage: Ben's tea foam (at his counter), Lily's drum, the poles, the dragon boats.
   at: the building or spot ids of the place. day: the day of May the work opens; before that the building or spot does not know
   about it (the gate below), and a game whose file is not in the folder yet never opens at all. words: what a shift reviews first
   when she got them wrong. English: May's grammar, two short sentences at most (plans/05-may/english-check.md). */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'bianjing', M = 5;
  var LIST = [
    { id: 'bj-tongue', day: 2, at: { building: 'bjkitchen' }, title: 'The Honest Tongue', boss: 'Old Bo', voice: 'unclebo', game: 'tongue', unit: ['dish', 'dishes'],
      words: ['taste', 'too', 'salty', 'sweet', 'sour', 'spicy', 'bitter', 'ginger', 'pepper', 'food'],
      offer: 'I have ten pots and only one tongue! Can you taste for me?', later: 'Okay. My pots can wait. My guests can not!' },
    { id: 'bj-tabletalk', day: 3, at: { building: 'suns' }, title: 'Table Talk', boss: 'Madam Sun', voice: 'fong', game: 'tabletalk', unit: ['guest', 'guests'],
      words: ['like', 'do', 'does', 'not', 'wine', 'beer', 'food', 'for', 'everyone'],
      offer: 'Every table is full, and everyone wants tea! Can you help me?', later: 'All right. Rest your feet for ten minutes.' },
    { id: 'bj-andthen', day: 7, at: { building: 'storyshed' }, title: 'And Then?', boss: 'Grandpa Liu', voice: 'lau', game: 'andthen', unit: ['story', 'stories'],
      words: ['movie', 'watch', 'puppet', 'and', 'but', 'history'],
      offer: 'I tell a story, and you answer my questions. Do you want to try?', later: 'Then sit down and listen. The horse is coming!' },
    { id: 'bj-mirror', day: 8, at: { building: 'robes' }, title: 'The Mirror', boss: 'Mistress Ye', voice: 'yip', game: 'bronzemirror', unit: ['guest', 'guests'],
      words: ['robe', 'wear', 'try', 'really', 'green', 'blue', 'beautiful', 'too'],
      offer: 'Six ladies are here, and I have one mirror! Can you help them?', later: 'Later, then. They all want blue today.' },
    { id: 'bj-threesongs', day: 15, at: { building: 'sangsyard' }, title: 'Three Songs', boss: 'Lily', voice: 'lily', game: 'threesongs', unit: ['song', 'songs'],
      words: ['song', 'sing', 'listen', 'favourite', 'music', 'play', 'dance'],
      offer: 'I have three songs for tonight. Can you listen and help me?', later: 'Okay! I can sing to the ducks.' },
    { id: 'bj-canyou', day: 17, at: { building: 'wharf' }, title: 'Can You?', boss: 'Old Qiao', own: true, voice: 'chan', game: 'canyou', unit: ['job', 'jobs'],
      words: ['can', 'cant', 'swim', 'row', 'drive', 'river', 'cook'],
      offer: 'I have a big boat and a lot of jobs. What can you do?', later: 'The river is slow today. Come back any time.' },
    { id: 'bj-oneword', day: 20, at: { building: 'jeweller' }, title: 'Beautiful or Ugly', boss: 'Mr Guo', voice: 'kwok', game: 'oneword', unit: ['thing', 'things'],
      words: ['beautiful', 'ugly', 'cute', 'necklace', 'painting', 'painter', 'paint', 'present', 'anything'],
      offer: 'My window is full of old things. Can you find the right one for everybody?', later: 'Look, look! Looking is still free.' },
    { id: 'bj-forhim', day: 24, at: { building: 'templemkt' }, title: 'A Present for Him', boss: 'Jay', voice: 'tam', game: 'forhim', unit: ['present', 'presents'],
      words: ['present', 'for', 'like', 'does', 'shopping', 'animal', 'read'],
      offer: 'Everyone wants a present for somebody today. Can you help them?', later: 'No problem. The birds can help me.' },
    // just for fun, but at Ben's counter, so it is asked for like a job (no wage)
    { id: 'bj-teafoam', day: 3, at: { building: 'teahouse' }, pay: false, title: 'Tea Foam', boss: 'Young Ben', voice: 'ben', game: 'teafoam', words: ['picture', 'time'],
      offer: 'I can draw a cat in the tea. Can you?', yes: 'Yes! Give me the whisk!', no: 'Not now, thanks.', later: "Okay. I'll drink the cat." }];

  function S() { return window.ET && ET.S && ET.S(); }
  function has(j) { return !!(window.MiniGames && MiniGames.has && MiniGames.has(j.game)); }
  // open from its day of May, and in every later month; never without its game
  function open(j) { var s = S(); if (!s || !has(j)) { return false; } var m = (s.month | 0) || 1; return m > M || (m === M && (s.day | 0) >= j.day); }
  // jobs.js has marked the building or spot with this job: from now on it answers only when the job is open (as in changan.js)
  function gate(j) {
    var pl = window.Places && Places.get && Places.get(P); if (!pl) { return; }
    function hide(x, key, val) { if (x) { try { Object.defineProperty(x, key, { configurable: true, enumerable: true, get: function () { return open(j) ? val : null; }, set: function () {} }); } catch (e) {} } }
    [].concat(j.at || []).forEach(function (a) {
      if (a.building) { hide((pl.B || []).find(function (b) { return b.id === a.building; }), 'job', j.id); }
      if (a.spot) { var s = (pl.spots || []).find(function (q) { return q.id === a.spot; }); hide(s, 'job', j.id); hide(s, 'act', function () { return Jobs.offer(j.id); }); }
    });
  }
  LIST.forEach(function (j) { Jobs.add(Object.assign({ place: P, month: M }, j)); gate(j); });

  // The fun breaks: no English in the way, a stamp and a best score. breaks.js leaves out a game that is not here yet, and shows
  // the offer only from its day on; until then the spot keeps its own small line (places/bianjing.js).
  if (window.Breaks && Breaks.list) {
    [{ id: 'bj-drumsong', game: 'drumsong', day: 7, spot: { id: 'drum-corner' }, title: 'Drum Song', boss: 'Lily', voice: 'lily',
        offer: 'This drum is for you. I sing, and you play!', yes: 'Yes! One, two, three!', later: 'Next time! My drum likes you.' },
      { id: 'bj-pole', game: 'polebalance', day: 16, spot: { id: 'acrobats' }, title: 'Pole Balance', boss: 'The acrobat', voice: 'bjplayer',
        offer: "I stand on the pole, and you hold it. It's easy! Do you want to try?", yes: 'Yes! Give me the pole!', later: "Okay. My sister can hold it. She's six!" },
      { id: 'bj-dragonboat', game: 'dragonboat', day: 25, spot: { id: 'boat-race' }, title: 'Dragon Boat Race', boss: 'Daniel', voice: 'bf',
        offer: 'They need one more drummer on the red boat! Can you do it?', yes: 'Yes, I can!', later: 'Okay. We can shout from here!' }
    ].forEach(function (r) { if (!Breaks.list.some(function (x) { return x.id === r.id; })) { Breaks.list.push(Object.assign({ place: P, month: M }, r)); } });
    if (Breaks.attach) { Breaks.attach(); }
  }
  window.BianjingJobs = { list: LIST, open: open, today: function () { var s = S(); return s && ((s.month | 0) || 1) === M ? LIST.filter(function (j) { return has(j) && j.day === (s.day | 0); }) : []; } };
})();

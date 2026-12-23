/* EnglishTown: July's jobs and fun breaks (Sunny Island; plans/07-july/mini-games.md, first days in july-build.md).
   Each one opens on its own day and only when its game is loaded: until then the place, person or spot is as if it had no job
   (a getter, as jobs/breaks.js does it for spots). Two jobs at one door take turns: the one she did less today asks first.
   Paid: the café, the tray check, Dev's bench, the weather board and Ken's camera (toward the phone repair, jobs.js pays double
   here). For herself, no pay: the slips, Daniel's questions and the shell stall. The four fun breaks join breaks.js.
   Pier Fishing and Band Night are January's and March's own games with July's people: dress() below gives them their host.
   Data and small wiring only. */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'sunny-island', M = 7, FROM = {};
  function S() { return window.ET && ET.S && ET.S(); }
  function has(g) { return !!(window.MiniGames && MiniGames.has && MiniGames.has(g)); }
  function open(j) {
    var s = S(), m = s ? (s.month | 0) || 1 : 0;
    if (window.Levels && Levels.live && s) { m = Levels.live(); }
    return !!s && has(j.game) && (m > M || (m === M && (s.day | 0) >= FROM[j.id]));
  }
  // the thing in the place file that offers the work: its job is asked for by the day
  function gate(kind, id, jobs) {
    var pl = window.Places && Places.get(P); if (!pl) { return; }
    var list = kind === 'building' ? pl.B : kind === 'person' ? pl.people : pl.spots, q = list.filter(function (x) { return x.id === id; })[0];
    if (!q) { return; }
    function now() {
      var o = jobs.filter(open); if (!o.length) { return undefined; }
      return o.slice().sort(function (a, b) { return Jobs.state(a.id).today - Jobs.state(b.id).today; })[0].id;
    }
    try {
      delete q.job; Object.defineProperty(q, 'job', { configurable: true, enumerable: true, get: now, set: function () {} });
      if (kind === 'spot') {
        var act = function () { return Jobs.offer(now()); };
        var was = typeof q.act === 'function' ? 1 : q.act;   // until its day the spot keeps its own small line
        delete q.act; Object.defineProperty(q, 'act', { configurable: true, enumerable: true, get: function () { return now() ? act : was; }, set: function () {} });
      }
    } catch (e) { /* the place stays without the job */ }
  }
  var AT = {};
  function job(day, at, o) {
    o = Object.assign({ place: P, month: M, day: day }, o); FROM[o.id] = day; o.at = at;
    Jobs.add(o);
    [].concat(at).forEach(function (a) { var k = Object.keys(a)[0], key = k + ':' + a[k]; (AT[key] = AT[key] || []).push(o); });
  }

  // ---------- paid shifts ----------
  job(4, { building: 'cafe' }, { id: 'si-anything', title: 'Lunch at Mimi\'s', boss: 'Mimi', voice: 'mimi', game: 'anything', unit: ['table', 'tables'],
    words: ['something', 'anything', 'nothing', 'else', 'also', 'only', 'sure', 'ofcourse', 'total', 'seat', 'a', 'the'],
    offer: "Twelve tables, and only two hands! Can you take the orders? Ask everybody: anything else?", later: "Okay! Go! Sit in the sun! I'm fine. I'm always fine." });
  job(8, { building: 'cafe' }, { id: 'si-traycheck', title: 'Check the Tray', boss: 'Mimi', voice: 'mimi', game: 'traycheck', unit: ['tray', 'trays'],
    words: ['problem', 'wrong', 'nothing', 'many', 'much', 'alittle', 'these', 'those', 'a', 'the'],
    offer: "Cook Su's trays are here, and one of them is always wrong! Can you check them before they go out?", later: 'All right. If somebody gets three soups, I know why.' });
  job(7, { building: 'phone' }, { id: 'si-devbench', title: "Dev's bench", boss: 'Dev', voice: 'dev', game: 'devbench', unit: ['repair', 'repairs'],
    words: ['broken', 'fix', 'screen', 'battery', 'simcard', 'wifi', 'password', 'call', 'message', 'a', 'the'],
    offer: "You're careful with small things. I like that. Can you sit at the bench with me for a bit?", later: "No problem. The phones aren't going anywhere." });
  job(9, { spot: 'weatherboard' }, { id: 'si-weatherboard', title: 'The Weather Board', boss: 'Captain Joe', voice: 'joe', game: 'weatherboard', unit: ['board', 'boards'],
    words: ['weather', 'wet', 'dry', 'now', 'later', 'soon', 'storm', 'also'],
    offer: "My eyes are old, miss, and that board says the same thing every day. Can you look up and write what you see?", later: 'Later, then. The sky is not in a hurry, and neither am I.' });
  job(12, { person: 'ken' }, { id: 'si-kencam', title: "Ken's Camera", boss: 'Ken', voice: 'ken', game: 'kencam', unit: ['photo', 'photos'],
    words: ['doing', 'write', 'call', 'beach', 'still', 'now'],
    offer: "Hey, hey! I want one good photo of everybody before I go. Can you hold the camera and tell me what they're doing?", later: "No worries. I'm here until Monday." });

  // ---------- for herself, and with him: no pay ----------
  job(6, { building: 'home' }, { id: 'si-slipwall', pay: false, title: 'The Slip Wall', boss: 'Chloe', voice: 'nar', game: 'slipwall',
    words: ['forget', 'remember', 'write', 'wet', 'still'], offer: 'Oh no, my slips are wet again. Can I still read them?', yes: 'Yes, let me try.', no: 'Not now.', later: "I'll do it before bed." });
  job(19, { building: 'home' }, { id: 'si-remember', pay: false, title: 'Remember With Me', boss: 'Daniel', voice: 'bf', game: 'remember',
    words: ['remember', 'forget', 'still', 'everything'], offer: 'Sit on the step with me. Can you tell me about home?', yes: 'Yes. Come here.', no: 'A little later.', later: "Okay. I'm here on the step." });
  job(13, [{ building: 'shellstall' }, { person: 'conch' }], { id: 'si-shells', pay: false, title: 'Those Ones, Please', boss: 'Auntie Conch', voice: 'conch', game: 'shells',
    words: ['these', 'those', 'shell', 'total', 'discount', 'only', 'all', 'many', 'much', 'alittle'],
    offer: 'Are you buying for Mimi again? Come, come! These ones here, or those ones at the back?', yes: 'Yes, let me look!', no: 'Just looking, thank you.', later: 'Looking is free, dear. Touching is five coins. I\'m joking!' });

  // ---------- fun breaks: no English in the way, a stamp and a best score ----------
  if (window.Breaks && Breaks.list) {
    [{ id: 'si-fishing', game: 'fishing', day: 4, spot: { id: 'fishjetty' }, title: 'Pier Fishing', boss: 'Captain Joe', voice: 'joe',
        offer: "The fish are awake, and I have two rods. Do you want to sit down and try?", yes: 'Yes, please!', later: 'Sit down anyway. The tea is hot.' },
      { id: 'si-sandcastle', game: 'sandcastle', day: 5, spot: { id: 'sandcastle' }, title: 'Sandcastle Before Three', boss: 'An island boy', voice: 'nar',
        offer: "It's raining at three! We have one bucket and no king. Can you build with us?" },
      { id: 'si-crabs', game: 'crabs', day: 9, spot: { id: 'crabrocks' }, title: 'Crab Catch', boss: 'An island girl', voice: 'nar',
        offer: 'Shh! They\'re under the rocks. Are you faster than a crab?' },
      { id: 'si-band', game: 'beat', day: 10, spot: { id: 'bandstand' }, title: 'Band Night', boss: 'Mr Bao', voice: 'bao',
        offer: "The band is warm, and the front row is empty! Do you want to play one song with us?", yes: 'Yes, one song!', later: 'Then sit and listen, my friend. That is also music.' }
    ].forEach(function (r) { if (!Breaks.list.some(function (x) { return x.id === r.id; })) { Breaks.list.push(Object.assign({ place: P, month: M, early: true }, r)); } });
    if (Breaks.attach) { Breaks.attach(); }
  }
  // the same two breaks at a second spot: the big fish by the moon rock, and the pools at the lighthouse
  function again(id, spot) { var j = Jobs.list[id], b = window.Breaks && Breaks.list.filter(function (x) { return x.id === id; })[0]; if (j && b) { FROM[id] = b.day; AT['spot:' + spot] = [j]; } }
  again('si-fishing', 'fishrock'); again('si-crabs', 'rockpools');
  Object.keys(AT).forEach(function (k) { var i = k.indexOf(':'); gate(k.slice(0, i), k.slice(i + 1), AT[k]); });

  /* ---------- the two older games, with July's people ----------
     fishing.js draws Uncle Chan and beat.js Finn in Central Square unless told otherwise. When July starts one of them, its host,
     name and voice change here, and Band Night gets the bandstand in the evening round its strings. */
  var PIC = null;
  function dress(r) {
    var g = r && r.game, v = r && r.ctx && r.ctx.voice; if (!g || (v !== 'joe' && v !== 'bao')) { return r; }
    if (r.name === 'fishing' && v === 'joe') {
      g.voice = r.voice = 'joe'; g.host = { k: '#241a14', h: '#cfcfcf', s: '#d9a066', p: '#3c5687', b: '#333', sheet: 'si-joe' };
      g.card = Object.assign({}, g.card, { host: 'Captain Joe' });
    }
    if (r.name === 'beat' && v === 'bao') {
      g.voice = r.voice = 'bao'; g.title = 'BAND NIGHT'; g.card = Object.assign({}, g.card, { host: 'Mr Bao', goal: 'Play each note as it reaches the line.' });
      if (!PIC) { PIC = new Image(); PIC.src = 'assets/world/july-story-band.png'; }
      var draw = g.draw;
      g.draw = function (c, t) {
        draw.call(this, c, t);
        if (!PIC.complete || !PIC.naturalWidth) { return; }
        c.save(); c.beginPath(); c.rect(0, 0, 320, 180); c.rect(67, 19, 188, 104); c.clip('evenodd');   // the strings stay as beat.js drew them
        c.imageSmoothingEnabled = false; c.drawImage(PIC, 0, 0, 320, 180); band(c, t, this.done); c.restore();
      };
    }
    return r;
  }
  var SHEET = {};
  function man(c, id, x, feet, hop) {
    var im = SHEET[id]; if (!im) { im = SHEET[id] = new Image(); im.src = 'assets/characters/char-si-' + id + '-walk.png'; }
    if (im.complete && im.naturalWidth) { c.drawImage(im, 0, 0, 48, 64, x - 12, feet - 32 - hop, 24, 32); }
  }
  function band(c, t, done) {
    [['band1', 112, 160], ['band2', 208, 160], ['bao', 160, 165], ['band3', 186, 168]].forEach(function (q, i) {
      c.fillStyle = 'rgba(20,16,40,0.35)'; c.fillRect(q[1] - 7, q[2] - 2, 14, 2);
      man(c, q[0], q[1], q[2], done ? 0 : Math.abs(Math.sin(t * 4.2 + i * 1.1)) > 0.8 ? 1 : 0);
    });
  }
  if (window.MiniGames && MiniGames.start && !MiniGames.start.july) {
    var start = MiniGames.start;
    MiniGames.start = function () { return dress(start.apply(this, arguments)); };
    MiniGames.start.july = 1;
  }
})();

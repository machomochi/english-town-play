/* EnglishTown: November's jobs and fun breaks (The Crossing; plans/11-november/mini-games.md, first days in november-build.md, 5).
   Each one opens on its own day and only when its game is loaded: until then its spot keeps its own small line, as if it had no job
   (a getter, as jobs/breaks.js does it).
   Paid, seven counters of the hotel: the guests' forms, the coins, the appointment book, Pat's desk, the trunks, the switchboard and
   the linen trolley. She worked in front of most of them first; from the day a job opens she sits behind it.
   Fun breaks, no pay: snowballs at the lamps, the brass cart, the dance floor and Old Li's Go board. They join breaks.js.
   Every boss thanks her after a shift, once the payslip is closed (thanks, below).
   Data and small wiring only. */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'the-crossing', M = 11, FROM = {}, OWN = {}, AT = {};
  function S() { return window.ET && ET.S && ET.S(); }
  function has(g) { return !!(window.MiniGames && MiniGames.has && MiniGames.has(g)); }
  var NEAR = { greencloth: 'cxpenny', returnsdesk: 'cxpat', switchboard: 'cxlily' };
  function open(j) {
    var s = S(), m = s ? (s.month | 0) || 1 : 0;
    if (window.Levels && Levels.live && s) { m = Levels.live(); }
    return !!s && has(j.game) && (m > M || (m === M && (s.day | 0) >= FROM[j.id]));
  }
  // the spot in the place file that offers the work: its job is asked for by the day
  function gate(id, jobs) {
    var pl = window.Places && Places.get(P), q = pl && pl.spots.filter(function (x) { return x.id === id; })[0]; if (!q) { return; }
    function now() {
      var o = jobs.filter(open); if (!o.length) { return undefined; }
      return o.slice().sort(function (a, b) { return Jobs.state(a.id).today - Jobs.state(b.id).today; })[0].id;
    }
    try {
      delete q.job; Object.defineProperty(q, 'job', { configurable: true, enumerable: true, get: now, set: function () {} });
      var act = function () { return Jobs.offer(now()); }, was = typeof q.act === 'function' ? 1 : q.act;
      delete q.act; Object.defineProperty(q, 'act', { configurable: true, enumerable: true, get: function () { return now() ? act : was; }, set: function () {} });
    } catch (e) { /* the spot stays without the job */ }
    // whoever stands right behind that counter is always nearer than the counter itself, so asking them gives the same work
    var who = NEAR[id] && pl.people.filter(function (x) { return x.id === NEAR[id]; })[0];
    if (who) { Object.defineProperty(who, 'job', { configurable: true, enumerable: true, get: now, set: function () {} }); }
  }
  function job(day, spot, o) {
    o = Object.assign({ place: P, month: M, day: day }, o); FROM[o.id] = day; OWN[o.id] = o; o.at = { spot: spot };
    Jobs.add(o); (AT[spot] = AT[spot] || []).push(o);
  }

  // ---------- paid shifts ----------
  job(6, 'writingtable', { id: 'cx-guestform', title: "The Guest's Form", boss: 'Ms Carter', voice: 'cxcarter', game: 'guestform', unit: ['form', 'forms'],
    words: ['form', 'fillin', 'sign', 'signature', 'reservation', 'single', 'double', 'passport', 'luggage', 'checkin', 'checkout', 'could', 'would'],
    offer: 'The queue is out of the door again, madam. Could you sit here for a while, and help them with their forms?', later: "Of course, madam. I'll bring them more tea. They're used to tea.",
    thanks: ['Every box is full, madam, and nobody is under the table. Thank you.', 'Thank you, madam. The knight asked for you by name.'] });
  job(11, 'greencloth', { id: 'cx-exchange', title: 'The Exchange Counter', boss: 'Mr Penny', voice: 'cxpenny', game: 'exchange', unit: ['guest', 'guests'],
    words: ['exchange', 'dollar', 'deposit', 'copy', 'account', 'information', 'could', 'would'],
    offer: 'The 1102 train is in, madam, and everybody has very full pockets. Would you stand at the green cloth with me?', later: "Quite right, madam. Coins can wait. It's what they do best.",
    thanks: ["Thank you, madam. The coins and I had a wonderful time.", "Not one coin on the floor, madam. I looked twice, and I was a little sad."] });
  job(17, 'trolley', { id: 'cx-roomservice', title: 'Room Service Round', boss: 'Mrs Fong', voice: 'cxfong', game: 'roomservice', unit: ['room', 'rooms'],
    words: ['blanket', 'pillow', 'heating', 'turnon', 'turnoff', 'bring', 'airconditioner', 'could', 'would', 'mind'],
    offer: 'Nine floors of bells, dear, and they all want pillows. Could you take the trolley for a while?', later: "Then sit with me, dear. I'll tell you who asked for the pillows.",
    thanks: ["Look at that, an empty trolley! Now tell me what you saw, dear.", "You're quicker than I am, dear, but do you listen at the doors?"] });
  job(18, 'secdesk', { id: 'cx-apptbook', title: 'The Appointment Book', boss: 'The secretary', voice: 'cxsec', game: 'apptbook', unit: ['call', 'calls'],
    words: ['appointment', 'available', 'cancel', 'confirm', 'possible', 'hold', 'might', 'instead', 'if'],
    offer: 'There are nine people on the line, madam, and one of them is a horse. Could you sit with the book?', later: "I understand, madam. I'd say no, too, if I knew how.",
    thanks: ['The page is full, madam, and nobody is crying. Not even me. Thank you.', 'You have a very kind way of saying no, madam. I wrote some of it down.'] });
  job(18, 'switchboard', { id: 'cx-switchboard', title: 'The Switchboard', boss: 'Lily', voice: 'cxlily', game: 'switchboard', unit: ['call', 'calls'],
    words: ['hold', 'available', 'repeat', 'could', 'would', 'mind', 'reception', 'platform'],
    offer: "I have ten fingers, Chloe, and today I need twenty. Could you take half of my board?", later: "No problem! I'll use my elbows. They have lovely voices.",
    thanks: ["You're a star, Chloe! 1937 asked me who the nice new voice was.", 'Thank you! Nobody got the goat today.'] });
  job(25, 'returnsdesk', { id: 'cx-patscounter', title: "Pat's Counter", boss: 'Pat', voice: 'cxpat', game: 'patscounter', unit: ['return', 'returns'],
    words: ['return', 'refund', 'keep', 'fit', 'damaged', 'missing', 'belong', 'reason', 'if', 'explain', 'must', 'should', 'label'],
    offer: "My feet want to sit down, dear, and the queue doesn't. Could you take the counter for a bit?", later: "Then I'll sit down tomorrow, dear. My feet have heard that before.",
    thanks: ["Good reasons, good stamps. I couldn't do it better, dear, and I tried for a hundred years.", 'Thank you, dear. My feet send you their love.'] });
  job(26, 'trunkroom', { id: 'cx-whosetrunk', title: 'Whose Trunk?', boss: 'Hal', voice: 'cxhal', game: 'whosetrunk', unit: ['trunk', 'trunks'],
    words: ['belong', 'label', 'luggage', 'suitcase', 'missing', 'damaged', 'check', 'send', 'if', 'might', 'must', 'porter'],
    offer: 'Everybody is going home, miss, and nobody knows which trunk is theirs. Could you help me find the owners?', later: "That's all right, miss. The trunks are very good at waiting.",
    thanks: ['Every trunk we sent home is one less for that door, miss. Thank you.', "They waved, miss. Did you see? One of them waved at me."] });

  // ---------- fun breaks: no English in the way, a stamp and a best score ----------
  if (window.Breaks && Breaks.list) {
    [{ id: 'cx-snowtargets', game: 'snowtargets', day: 1, spot: { id: 'snowlamps' }, title: 'Snowball Targets', boss: 'Chloe', voice: 'nar',
        offer: 'Two lamps, a lot of snow, and nobody is looking. Can I hit one?', yes: 'Just one!', no: 'Not now.', later: "The snow isn't going anywhere." },
      { id: 'cx-cartdash', game: 'cartdash', day: 1, spot: { id: 'cartrun' }, title: 'Brass Cart Dash', boss: 'Chloe', voice: 'nar',
        offer: 'The brass cart is empty, the hall is long, and Hal is having his tea. Shall I?', yes: 'One quick ride!', no: 'Better not.', later: "I'll be good today." },
      { id: 'cx-nightdance', game: 'nightdance', day: 20, spot: { id: 'dancefloor' }, title: 'Guest Night Dance', boss: 'Chloe', voice: 'nar',
        offer: 'The harp is playing, and the floor is empty. One dance?', yes: 'Yes, one dance!', no: 'Not now.', later: "I'll save it for tonight." },
      { id: 'cx-poetboard', game: 'poetboard', day: 1, spot: { id: 'poetbar' }, title: "The Poet's Go Board", boss: 'Old Li', voice: 'cxli',
        offer: 'I left my last game here in 762, miss, and nobody finished it. Will you play the black stones?', yes: 'Yes, sit down!', no: 'Not now, sorry.', later: 'Then the stones and I will look at the snow.' }
    ].forEach(function (r) { if (!Breaks.list.some(function (x) { return x.id === r.id; })) { Breaks.list.push(Object.assign({ place: P, month: M, early: true }, r)); } });
    if (Breaks.attach) { Breaks.attach(); }
    FROM['cx-nightdance'] = 20; AT.dancefloor = [{ id: 'cx-nightdance', game: 'nightdance' }];   // before Guest Night the floor only tells its own small line
  }
  Object.keys(AT).forEach(function (id) { gate(id, AT[id]); });

  /* ---------- a thank you from the boss, after a finished shift ---------- */
  if (Jobs.offer && !Jobs.offer.november) {
    var offer = Jobs.offer;
    Jobs.offer = async function (id) {
      var j = OWN[id]; if (!j) { return offer.apply(this, arguments); }
      var before = Jobs.state(id).n, r = await offer.apply(this, arguments), n = Jobs.state(id).n;
      if (n > before && j.thanks && window.UI && UI.say) { try { await UI.say(j.boss, j.thanks[(n - 1) % j.thanks.length], j.voice); } finally { if (UI.isOpen) { UI.close(); } } }
      return r;
    };
    Jobs.offer.november = 1;
  }
})();

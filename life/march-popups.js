/* EnglishTown: March's pop-ups, the small surprises on Central Square (plans/03-march/pop-ups.md; plans/03-march/story.md, 11).
   She stumbles on them between jobs: a soldier asleep on a bench, Mrs Poon after her hat. Nothing stops her, nothing is on
   Today's list; a tap plays a short talk with no wrong answers.
   Runs only while the month is March and she is on the square; otherwise it costs one comparison a frame.

   To change one: AT says where each one is, ROWS says who, which days and what they say. Nothing else needs a change.
     AT[id]    {as, exact, spot, b, thing, tile, dx, dy}: as: the place of that person of the film set (places/film-set.js),
               who steps out; exact: on that tile, even beside a thing she can look at; a spot id of game/places/central-square.js (or a building id b, its door), moved
               by dx, dy; tile [x, y] is used when the map has no such spot. If something stands there, the group moves
               together to the nearest free tiles (place() below); with no room it stays away that day.
     ROWS[]    {id, days, when, cast, talk, again, coin, out: people of the street list, by id, who step out meanwhile}
        days   the days it is there        when  'day' (default), 'visit1' (after the day's first visit) or 'evening'
        cast   {who: sprite or a list, the first one that exists; name, voice, dx, dy, dir, pace: tiles to walk up and down, hold: a
               card picture in the hands, gets: one from the talk on, hop: jumps up to be seen}
        talk   one list of lines, or several that take turns; talkFrom {day: list} replaces it from that day on
               a line is [who, text]: the number of the cast member, or 'her'
        again  what they say when she taps once more the same day        coin  one coin, the first time only
   How: the people go into the place's own list (Town.people), so walking up to them, tapping them and the E button work like for
   anyone in the street (js/main.js, ui/parts/thumbs.js); Visits.person plays the talk. In the evening the street list is
   off, so a spot does it. World.draw is wrapped (like life/festival.js) for the ones that move, lie down or fly.
   Pictures: people and things the game already has; the pigeon and the tape are small drawings here. Nothing moves under reduced motion or ?test=1.
   Saves: S.m3pops = {n: {id: times talked}, day: {id: last day}, coin: {id: 1}}, added when missing.
   Lines: March pop-ups' lines are read from MarchPops.lines() -> [[voice, text], ...]. Offline, plain script, window.MarchPops. */
(function () {
  'use strict';
  if (!window.World || !World.draw || !window.View || !window.Places) { return; }
  var PLACE = 'central-square', MONTH = 3, T = 16;
  var STILL = !!window.TEST || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- where (tiles) ---------- */
  var AT = {
    trucks:     { spot: 'trucks', dx: 7, dy: 0, exact: 1, tile: [12, 36] },
    icecream:   { as: 'soldier-a', spot: 'cart', dx: -2, dy: 1, tile: [57, 39] },
    ownclothes: { as: 'soldier-a', spot: 'cart', dx: -2, dy: 1, tile: [57, 39] },
    accountant: { b: 'bank', dx: 6, dy: 1, tile: [69, 9] },
    fans:       { as: 'fan-2', spot: 'trailer', dx: 1, dy: 2, tile: [16, 38] },
    ringbox:    { as: 'propsman', spot: 'props-table', dx: 3, dy: -1, tile: [48, 16] },
    pigeon:     { spot: 'camera', dx: 0, dy: 1, exact: 1, tile: [28, 17] },
    hat:        { tile: [50, 28] },
    asleep:     { thing: 'bench', tile: [49, 25] },
    salute:     { spot: 'chess-tables', dx: 0, dy: 4, tile: [31, 7] },
    daniel:     { spot: 'gate', dx: -8, dy: 3, tile: [36, 15] },
    general:    { spot: 'catering', dx: 1, dy: 1, tile: [66, 38] },
    minibus:    { spot: 'bus-stop', dx: 3, dy: 1, tile: [12, 26] },
    mark:       { spot: 'gate', dx: 4, dy: 1, exact: 1, tile: [42, 15] },
    clock:      { thing: 'clock-post', dx: 1, dy: 1, tile: [28, 16] }
  };
  // where the pigeon sits: the first of these things the square has; dx, up: map units from the middle of its tile, from its foot
  var PERCH = [{ thing: 'film-camera', dx: 5, up: 43 }, { thing: 'clock-post', dx: 0, up: 33 }];

  /* ---------- who, when and what ---------- */
  var S1 = ['soldier', 'look-4'], S2 = ['soldier-2', 'look-11'], S3 = ['soldier-3', 'look-3'];
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) { r.push(i); } return r; }
  var ROWS = [
    { id: 'trucks', days: [1, 2, 3], cast: [{ who: 'look-2', name: 'Girl', voice: 'girl', dir: 'left', pace: 2 }],
      talk: [[0, 'Nine, ten, eleven. Eleven trucks!'], ['her', 'So many! Is it a film?'], [0, 'Yes! A big one, with soldiers!']],
      again: [0, 'Eleven! I know all the numbers.'] },
    { id: 'icecream', days: [4, 10, 16, 22], coin: 1, out: ['soldier-a', 'soldier-b'],
      cast: [{ who: S1, name: 'Soldier', voice: 'tony', dir: 'left', gets: 'icecream' }, { who: S2, name: 'Soldier Number Two', voice: 'luk', dx: 1, dir: 'left', gets: 'icecream' }],
      talk: [[0, 'Hi! This hat is so hot.'], ['her', 'Hi! Medium or large?'], [0, 'Large, please.'], [1, "Medium, please. I'm a small soldier."], [0, 'Good job! This is for you.']],
      again: [0, 'Large, please. Again, please!'] },
    { id: 'ownclothes', days: [29, 30], out: ['soldier-a', 'soldier-b'],
      cast: [{ who: 'look-3', name: 'Man', voice: 'tony', dir: 'left' }, { who: 'look-11', name: 'Man', voice: 'luk', dx: 1, dir: 'left' }],
      talk: [[1, 'Hello, A-Luo!'], ['her', 'Sorry, who are you?'], [1, "It's me! Soldier Number Two!"], [0, 'No hats today. Large, please!']],
      again: [1, 'See you at the film!'] },
    { id: 'accountant', days: [5, 19],
      cast: [{ who: S3, name: 'Man', voice: 'yuen', dir: 'left' }, { who: 'look-3', name: 'Tom', voice: 'tom', dx: -2, dir: 'right' }, { who: 'look-7', name: 'Anna', voice: 'anna', dx: -3, dir: 'right' }],
      talk: [[1, 'Excuse me, sir. Where is the bank?'], [0, 'Go straight, and turn left.'], [2, 'Thank you! Left, Tom. Left!'], ['her', 'Your English is very good, sir.'], [0, "Thank you. I'm an accountant. It's lunch time."]],
      again: [1, 'Left. Is this left?'] },
    { id: 'fans', days: [6, 13, 23, 27, 29], out: ['fan-1', 'fan-2'],
      cast: [{ who: ['student', 'look-1'], name: 'Fan', voice: 'mui', dir: 'up' }, { who: ['passer-lily', 'look-8'], name: 'Fan', voice: 'kam', dx: -1, dir: 'up' }],
      talk: [[0, 'Is Leo here? We love Leo!'], [1, 'Sorry, who are you?'], ['her', 'My name is A-Luo.'], [0, 'Nice to meet you, A-Luo!']],
      talkFrom: { 22: [[0, "Look! It's A-Luo!"], [1, 'Hello, A-Luo! How are you?'], ['her', "I'm fine, thank you."], [0, 'She is so nice!']] },
      again: [1, 'See you tomorrow, A-Luo!'] },
    { id: 'ringbox', days: range(5, 27), out: ['propsman'], cast: [{ who: 'look-9', name: 'Props man', voice: 'sam', dir: 'down' }],
      talk: [['her', 'Can I see it, please?'], [0, 'Yes. Slowly, please.'], ['ring', 0, "It's only glass. But it's pretty."]],
      again: ['ring', 0, "It's only glass. But it's pretty."] },
    // Kit teaches at the gate on the other days, so then the pigeon sits there alone
    { id: 'pigeon', days: [9, 10, 13, 16, 17, 19, 20, 22, 24, 25, 27], when: 'visit1',
      cast: [{ who: ['kit', 'passer-lily'], name: 'Kit', voice: 'kit', dir: 'up', pace: 4 }],
      talk: [[[0, 'Go away, bird! That is my camera!'], ['her', 'Good morning, bird.'], [0, 'Every day! At the same time!']],
             [[0, "It's here again! Look at it!"], ['her', 'Is it a film star?'], [0, 'No! Two stars are enough.']],
             [[0, 'Quiet, please, bird. Good bird.'], ['her', 'Slowly, please.'], [0, 'Okay. Slowly, slowly. Oh, no!']]],
      again: [0, 'See you tomorrow, bird.'] },
    { id: 'hat', days: [9, 20], coin: 1, cast: [{ who: ['poon', 'look-5'], name: 'Mrs Poon', voice: 'poon', dir: 'right', pace: 9, fast: 1 }],
      talk: [[0, 'My hat! Stop that hat!'], ['her', 'Here you are.'], [0, 'Thank you, dear. A lady never runs.'], [0, "It's our secret. This is for you."]],
      again: [0, 'My hat and I are fine now.'] },
    { id: 'asleep', days: [13, 21], cast: [{ who: S1, name: 'Soldier', voice: 'tony', lie: 1 }],
      talk: [[0, 'Is it my scene? Am I late?'], ['her', 'No. You are early.'], [0, 'Oh, good. Goodnight.']],
      again: [0, 'Five more minutes, please.'] },
    { id: 'salute', days: [11, 18],
      cast: [{ who: 'passer-lee', name: 'Old Mr Jin', voice: 'jin', dir: 'right' }, { who: S1, name: 'Soldier', voice: 'tony', dx: 2, dir: 'left' }, { who: S2, name: 'Soldier Number Two', voice: 'luk', dx: 3, dir: 'left' }],
      talk: [[0, 'Stand up straight, soldier!'], [1, 'Yes, sir!'], ['her', 'Good morning, sir.'], [0, 'Good morning! I was a dead soldier once.'], [0, 'It is harder than it looks.']],
      again: [0, 'Stand up straight! You too, Number Two!'] },
    { id: 'daniel', days: [8, 17], noBF: 1, out: ['soldier-d'],
      cast: [{ who: ['him-soldier', 'him'], name: '', voice: 'bf', dx: 2, dir: 'down', hop: 1 }, { who: S1, name: 'Soldier', voice: 'tony', dir: 'down' }, { who: S2, name: 'Soldier Number Two', voice: 'luk', dx: 1, dir: 'down' }, { who: S3, name: 'Soldier', voice: 'yuen', dx: 3, dir: 'down' }],
      talk: [[0, 'Hey! Over here!'], [1, 'Quiet, Number Three!'], [0, 'Sorry, sir!'], ['her', 'Good morning, soldier.'], [0, "I'm working. See you tonight!"]],
      again: [0, "I can't talk. I'm a soldier."] },
    { id: 'general', days: [16, 24], cast: [{ who: ['general', 'barista'], name: 'Leo', voice: 'leolin', dir: 'down', hold: 'cup' }],
      talk: [[0, "I can't drink. My arm is too short!"], ['her', 'Here is your tea. Enjoy.'], [0, "That's your line! And it was perfect."]],
      again: [0, 'More tea, please, A-Luo.'] },
    { id: 'minibus', days: [9, 18], when: 'evening', cast: [{ who: S2, name: 'Soldier Number Two', voice: 'luk', dir: 'left' }],
      talk: [[0, 'Good evening! How are you?'], ['her', "I'm fine, thank you."], [0, "I'm fine. My feet are not."], ['her', 'See you tomorrow!']],
      again: [0, 'Where is that minibus?'] },
    { id: 'mark', days: [26], cast: [{ who: S1, name: 'Soldier', voice: 'tony', dir: 'down', aside: 2 }],
      talk: [['her', 'Excuse me. Is this my place?'], [0, 'Oh! Sorry, A-Luo. This is your place.'], ['her', 'Thank you.']],
      again: [0, 'My place is here. I know now.'] },
    { id: 'clock', days: [28], cast: [{ who: 'look-10', name: 'Crew man', voice: 'sam', dir: 'down' }],
      talk: [['her', 'Excuse me. Is the clock okay?'], [0, "Yes. Today it's always morning."], [0, "It's for the film. You are not late."]],
      again: [0, "It's still morning."] }
  ];
  var PIGEON_DAYS = [8, 27];

  /* ---------- small helpers ---------- */
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mem() { var s = S(); if (!s) { return { n: {}, day: {}, coin: {} }; } if (!obj(s.m3pops)) { s.m3pops = {}; } ['n', 'day', 'coin'].forEach(function (k) { if (!obj(s.m3pops[k])) { s.m3pops[k] = {}; } }); return s.m3pops; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function sprite(who) { var W = window.Actors && Actors.WHO, l = [].concat(who); for (var i = 0; i < l.length; i++) { if (W && W[l[i]] && W[l[i]].walk) { return l[i]; } } return l[l.length - 1]; }
  function panel() { return !!(window.UI && UI.isOpen) || !!(window.ET && ET.G && ET.G.busy); }
  function feetX(q) { return q.x * T + 8; }
  function feetY(q) { return q.y * T + 14; }

  /* ---------- where the group can stand ---------- */
  function anchor(id, pl) {
    var a = AT[id], dx = a.dx || 0, dy = a.dy || 0, s = a.spot && pl.spots.filter(function (x) { return x.id === a.spot; })[0], b = a.b && pl.B.filter(function (x) { return x.id === a.b; })[0], th;
    if (s) { if (a.thing) { th = nearest(pl, a.thing, s.x, s.y); if (th && Math.abs(th.x - s.x) + Math.abs(th.y - s.y) < 6) { return [th.x, th.y]; } } return [s.x + dx, s.y + dy]; }
    if (b) { return [b.dx + dx, b.dy + dy]; }
    if (a.thing) { th = nearest(pl, a.thing, a.tile[0], a.tile[1]); if (th) { return [th.x + dx, th.y + dy]; } }
    return a.tile.slice();
  }
  function nearest(pl, p, x, y) { var best = null, bd = 1e9; pl.things.forEach(function (t) { if (t.p !== p || t.hidden) { return; } var d = Math.abs(t.x - x) + Math.abs(t.y - y); if (d < bd) { bd = d; best = t; } }); return best; }
  // Free floor, with room to walk round, away from doors, ways out, lessons, jobs and the places he waits.
  function okTile(pl, x, y, me) {
    if (Town.blocked(x, y) || Town.blocked(x, y + 1) || (Town.tile && Town.tile(x, y) === '=')) { return false; }   // never on a road
    var i, q, open = 0;
    for (i = 0; i < 9; i++) { if (i !== 4 && !Town.blocked(x + i % 3 - 1, y + (i / 3 | 0) - 1)) { open++; } }
    if (open < 5) { return false; }
    for (i = 0; i < pl.B.length; i++) { q = pl.B[i]; if (Math.abs(q.dx - x) <= 1 && y >= q.dy && y <= q.dy + 1) { return false; } if (x >= q.x - 0 && x < q.x + q.w && y < q.y && y >= q.y - 3) { return false; } /* hidden behind a roof */ }
    for (i = 0; i < pl.exits.length; i++) { q = pl.exits[i]; if (x >= q.x - 2 && x <= q.x + q.w + 1 && y >= q.y - 2 && y <= q.y + q.h + 1) { return false; } }
    for (i = 0; i < pl.spots.length; i++) { q = pl.spots[i]; if (!q.pop && (q.act || q.job) && x >= q.x - 1 && x <= q.x + (q.w || 1) && y >= q.y - 1 && y <= q.y + (q.h || 1)) { return false; } }
    for (i = 0; i < pl.people.length; i++) { q = pl.people[i]; if (me.indexOf(q) < 0 && Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) < (q.shop ? 3 : 2)) { return false; } }
    for (i in pl.wait || {}) { q = pl.wait[i]; if (Math.max(Math.abs(q.tx - x), Math.abs(q.ty - y)) < 1) { return false; } }
    q = [pl.start, pl.busStop, pl.DRIVER, pl.BF];
    for (i = 0; i < q.length; i++) { if (q[i] && Math.max(Math.abs(q[i].tx - x), Math.abs(q[i].ty - y)) < 2) { return false; } }
    return true;
  }
  // The whole group moves together to the nearest place where everyone fits; null when there is none.
  function place(row, pl) {
    var a = anchor(row.id, pl), P = ET.P, hx = P.x / T, hy = P.y / T, r, x, y;
    if (row.cast[0].lie) { return a; }
    if (AT[row.id].exact && !Town.blocked(a[0], a[1]) && Math.max(Math.abs(a[0] + .5 - hx), Math.abs(a[1] + .7 - hy)) > 1) { return a; }
    function fits(ax, ay) {
      return row.cast.every(function (c) { var X = ax + (c.dx || 0), Y = ay + (c.dy || 0); return okTile(pl, X, Y, []) && Math.max(Math.abs(X + .5 - hx), Math.abs(Y + .7 - hy)) > 1.4; });
    }
    for (r = 0; r <= 6; r++) { for (y = -r; y <= r; y++) { for (x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) === r && fits(a[0] + x, a[1] + y)) { return [a[0] + x, a[1] + y]; } } } }
    return null;
  }

  /* ---------- what is on now ---------- */
  var on = [], key = '', gone = [], bfHid = false;
  function wanted(row, s) {
    if (row.days.indexOf(s.day | 0) < 0) { return false; }
    if (row.when === 'evening') { return s.phase === 'nap'; }
    if (s.phase !== 'tasks') { return false; }
    return row.when !== 'visit1' || (s.visit | 0) === 1;
  }
  function start(row, pl) {
    // the same person never stands in two places: the one in the street list steps out while the pop-up is on
    var out = row.out || [], seat = AT[row.id].as && pl.people.filter(function (q) { return q.id === AT[row.id].as; })[0], names = row.cast.map(function (c) { return c.name; }).filter(function (n) { return /^(Tom|Anna|Kit|Leo|Old Mr Jin|Mrs Poon|Props man)$/.test(n); }), hid = [];
    pl.people.slice().forEach(function (q) { if (!q._pop && (names.indexOf(q.name) >= 0 || out.indexOf(q.id) >= 0)) { hid.push(q); pl.people.splice(pl.people.indexOf(q), 1); } });
    var at = seat ? [seat.x, seat.y] : place(row, pl), it = { row: row, q: [], hid: hid, t: 0 };
    if (!at) { hid.forEach(function (q) { pl.people.push(q); }); return; }
    it.at = at;
    row.cast.forEach(function (c, i) {
      var q = { id: 'pop-' + row.id + (i || ''), who: sprite(c.who), name: c.name || (window.Speaker && Speaker.name ? Speaker.name('bf') : ''), voice: c.voice, x: at[0] + (c.dx || 0) + (c.lie ? .5 : 0), y: at[1] + (c.dy || 0), dir: c.dir || 'down', say: ['Hello!'], _pop: it, c: c };
      q.x0 = q.x; q.go = 1; q.step = 0; q.rest = 0;
      it.q.push(q);
    });
    var lead = it.q[0];
    if (lead.c.pace) { run(pl, it, lead); }
    if (row.when === 'evening') { it.spot = spotOf(it, lead.x - .4, lead.y - .2, 1.8, 1.2, 'Talk'); pl.spots.push(it.spot); }
    else { it.q.forEach(function (q) { pl.people.push(q); }); }
    if (row.noBF && Town.BF && Town.BF.tx > -50) { bfHid = { tx: Town.BF.tx, ty: Town.BF.ty }; Town.BF.tx = -99; Town.BF.ty = -99; }
    on.push(it);
  }
  function spotOf(it, x, y, w, h, label) { return { id: 'pop-' + it.row.id, pop: 1, x: x, y: y, w: w, h: h, label: label, act: function () { return talk(it, it.q[0]); } }; }
  // how far a walker can go left and right on free floor
  function run(pl, it, q) {
    var n = q.c.pace, l = 0, r = 0, ex = AT[it.row.id].exact;
    function ok(x) { return ex ? !Town.blocked(x, q.y) : okTile(pl, x, q.y, it.q); }
    while (r < n && ok(q.x + r + 1)) { r++; }
    while (l + r < n && ok(q.x - l - 1)) { l++; }
    q.min = q.x - l; q.max = q.x + r; q.go = r >= l ? 1 : -1;
    if (r + l < 1) { q.c = Object.assign({}, q.c, { pace: 0 }); }
  }
  function clear() {
    var pl = Places.get(PLACE);
    on.forEach(function (it) {
      it.q.forEach(function (q) { var i = pl.people.indexOf(q); if (i >= 0) { pl.people.splice(i, 1); } });
      it.hid.forEach(function (q) { if (!pl.people.some(function (o) { return o === q || (o.id && o.id === q.id); })) { pl.people.push(q); } });
      if (it.spot) { var i = pl.spots.indexOf(it.spot); if (i >= 0) { pl.spots.splice(i, 1); } }
    });
    if (bfHid && window.Town && Town.place === PLACE && Town.BF && Town.BF.tx === -99) { Town.BF.tx = bfHid.tx; Town.BF.ty = bfHid.ty; }
    bfHid = false; on = []; key = '';
  }
  function hasSpot(pl, id) { for (var i = 0; i < pl.spots.length; i++) { if (pl.spots[i].id === id) { return true; } } return false; }
  function update(s) {
    var pl = Places.get(PLACE), k = s.day + '|' + ROWS.map(function (r) { return wanted(r, s) ? (AT[r.id].spot && !hasSpot(pl, AT[r.id].spot) ? 2 : 1) : 0; }).join('');
    // the film set (places/film-set.js) builds the street's lists again when the day changes: then the pop-ups start again too
    var lost = on.some(function (it) { return it.spot ? pl.spots.indexOf(it.spot) < 0 : pl.people.indexOf(it.q[0]) < 0; });
    if (k === key && !lost) { return; }
    if (panel()) { return; }   // never comes or goes while a panel is open
    clear(); key = k; hook();
    ROWS.forEach(function (r) { if (wanted(r, s)) { try { start(r, pl); } catch (e) { console.error('March pop-up', r.id, e); } } });
  }

  /* ---------- the talk ---------- */
  var mine = null;
  function hook() {
    if (!window.Visits || !Visits.person || (mine && Visits.person === mine)) { return; }
    var orig = Visits.person;
    mine = Visits.person = function (q) { return q && q._pop ? talk(q._pop, q) : orig.apply(this, arguments); };
  }
  function herName() { var s = S(); return (window.Speaker && Speaker.name && Speaker.name('her')) || (s && s.name) || 'Chloe'; }
  function saying(it, l) {
    if (l[0] === 'ring') { return ring(it.q[l[1]], l[2]); }
    if (l[0] === 'her') {   // her own lines stay English only (the help language never goes under what she says)
      var H = window.HelpLang, old = H && H.text, p;
      if (H) { H.text = function () { return ''; }; }
      try { p = UI.say(herName(), l[1], 'nar'); } finally { if (H) { H.text = old; } }
      return p;
    }
    var q = it.q[l[0]], said = UI.say(q.name, l[1], q.voice);
    // Tom has no painted portrait yet: then the talk box shows his name only, never a broken picture
    [].forEach.call(document.querySelectorAll('.sp-stand img'), function (im) { im.onerror = function () { var st = im.closest('.sp-stand'); if (st) { st.remove(); } }; });
    return said;
  }
  function lines(row, s, m) {
    var t = row.talk, f = row.talkFrom, n = m.n[row.id] | 0;
    if (f) { Object.keys(f).forEach(function (d) { if (s.day >= +d) { t = f[d]; } }); }
    return Array.isArray(t[0][0]) ? t[n % t.length] : t;
  }
  async function talk(it, who) {
    var s = S(), row = it.row, m = mem(), l; if (!s) { return; }
    it.q.forEach(function (q) { if (!q.c.lie && !q.c.dx) { face(q); } });
    if (m.day[row.id] === s.day) { await saying(it, row.again); return; }
    l = lines(row, s, m); it.talking = 1;
    try { for (var i = 0; i < l.length; i++) { await saying(it, l[i]); } } finally { it.talking = 0; }
    m.day[row.id] = s.day; m.n[row.id] = (m.n[row.id] | 0) + 1;
    if (row.coin && !m.coin[row.id]) { m.coin[row.id] = 1; s.coins = (s.coins | 0) + 1; }
    save(); if (window.ET && ET.hud) { ET.hud(); }
  }
  function face(q) { var P = ET.P, dx = P.x - feetX(q), dy = P.y - feetY(q); q.dir = Math.abs(dx) > Math.abs(dy) + 4 ? (dx > 0 ? 'right' : 'left') : dy < -4 ? 'up' : 'down'; }

  /* ---------- the velvet box, open: tap the ring and it catches the light ---------- */
  function ring(q, text) {
    var st = document.getElementById('stage'); if (!st) { return Promise.resolve(); }
    return new Promise(function (res) {
      var o = document.createElement('div'), card = document.createElement('div'), cv = document.createElement('canvas'), cap = document.createElement('div'), done = false, t0 = performance.now(), hit = -9, raf = 0;
      o.className = 'alive-moment'; card.className = 'alive-moment-card'; cap.className = 'alive-moment-say'; cap.textContent = text;
      cv.width = 96; cv.height = 72; cv.style.cssText = 'display:block;height:min(48vh,calc(var(--u,2px)*150));width:auto;image-rendering:pixelated;border-radius:6px;background:#5a1420';
      card.appendChild(cv); card.appendChild(cap); o.appendChild(card); st.appendChild(o);
      if (window.HelpLang && HelpLang.under) { HelpLang.under(cap, text); }
      if (window.Alive && Alive.lockBook) { Alive.lockBook(true); }
      function draw() {
        var c = cv.getContext('2d'), im = View.img('assets/cards/card-ring.png'), t = performance.now() / 1000, a = t - hit, i;
        c.imageSmoothingEnabled = false; c.fillStyle = '#5a1420'; c.fillRect(0, 0, 96, 72); c.fillStyle = '#7a1e2c'; c.fillRect(5, 5, 86, 62); c.fillStyle = '#8e2836'; c.fillRect(8, 8, 80, 56);
        c.fillStyle = '#6a1826'; c.fillRect(20, 55, 56, 4);
        if (im) { c.drawImage(green(im), 24, 9); }
        if (a >= 0 && a < 1 && !STILL) { c.save(); c.globalAlpha = .75 * (1 - a); c.fillStyle = '#f2fff0'; i = 34 + Math.round(a * 26); c.fillRect(i, 18, 2, 9); c.fillRect(i - 3, 21, 9, 2); c.restore(); }
        if (!done && !STILL) { raf = requestAnimationFrame(draw); } else if (!im) { setTimeout(draw, 60); }
      }
      function shine() { hit = performance.now() / 1000; if (window.Alive && Alive.sfx) { Alive.sfx('sparkle'); } }
      function end() { if (done || performance.now() - t0 < 700) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', k, true); if (window.Alive && Alive.lockBook) { Alive.lockBook(false); } o.remove(); res(); }
      function k(ev) { ev.preventDefault(); ev.stopPropagation(); end(); }
      window.addEventListener('keydown', k, true);
      o.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); if (ev.target === cv) { shine(); } else { end(); } });
      draw(); shine(); if (window.Snd && Snd.say) { Snd.say(text, q.voice); }
      if (window.TEST && !MarchPops.hold) { setTimeout(end, 720); }
    });
  }
  // the ring card in glass green: the game's own picture, tinted
  var tint = null;
  function green(im) {
    if (tint) { return tint; }
    var cv = document.createElement('canvas'), x; cv.width = im.naturalWidth; cv.height = im.naturalHeight; x = cv.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8fe0a0'; x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    return (tint = cv);
  }

  /* ---------- moving ---------- */
  function tick(dt) {
    var P = ET.P, stop = STILL || panel();
    on.forEach(function (it) {
      it.t += dt;
      var q = it.q[0], near = Math.hypot(P.x - feetX(q), P.y - feetY(q)) < 44, said = mem().day[it.row.id] === S().day;
      if (it.row.id === 'mark' && said && !stop && !q.moved) { walkTo(q, q.x0 + q.c.aside, dt); return; }
      q.moving = false;
      if (!q.c.pace || stop) { return; }
      if (it.row.id === 'hat' && said) { return; }
      if (near) { face(q); return; }
      if (q.rest > 0) { q.rest -= dt; if (it.row.id === 'pigeon') { q.dir = 'up'; } return; }
      var goal = q.go > 0 ? q.max : q.min;
      if (walkTo(q, goal, dt)) { q.go *= -1; q.rest = q.c.fast ? .4 : 1.6; }
    });
  }
  // a step along the row; true when there. A half tile is added while walking, so nobody walking ever blocks a tile.
  function walkTo(q, x, dt) {
    var pl = Places.get(PLACE), d = x - q.x, st = (q.c.fast ? 62 : 34) / T * dt, nx = q.x + Math.sign(d) * Math.min(Math.abs(d), st);
    if (Math.hypot(ET.P.x - (nx * T + 8), ET.P.y - feetY(q)) < 14) { q.moving = false; return false; }   // never walks into her
    if (Math.abs(d) <= st) { q.x = x; q.moving = false; q.moved = 1; q.dir = 'down'; return !!pl; }
    q.x = nx; q.dir = d > 0 ? 'right' : 'left'; q.moving = true; q.step += st * T / 6; return false;
  }

  /* ---------- drawing (only pictures the game has) ---------- */
  // the pigeon, in the size of the people's pixels: pale, so it shows against the black camera
  var BIRD = [
    '................KKKK....',
    '...............KhhhhK...',
    '..............KhhehhKYY.',
    '..............KhhhhhKK..',
    '..............KggpgK....',
    '.............KgppggK....',
    '............KwgggpwK....',
    '.........KKKwwwwwwwK....',
    '......KKKlllwwwwwwwK....',
    '....KKlllllllwwwwwwK....',
    '..KKlllDllllDlwwwwK.....',
    'KKDDlllDDlllDDlwwwK.....',
    'KDDDKKllDDlllDllwK......',
    '.KKK..KKKlllllwKK.......',
    '.........KKKKKK.........',
    '..........o..o..........',
    '.........oo.oo..........'];
  var FLY = [[
    'K..................K....',
    'KwK..............KwK....',
    '.KwwK..........KwwK.....',
    '..KDwwK......KwwDK......',
    '...KDDwwKKKKwwDDK.......',
    '....KKDllwwwlDKKKKK.....',
    '..KKKlllwwwwwlwghheKY...',
    '.KDDKKKKwwwwwwKKhhK.....',
    '..KKK...KKKKKK..KK......'], [
    '..KKKK..KKKKKK..KKK.....',
    '.KDDKKKKwwwwwwKKhhhK....',
    '..KKKlllwwwwwlwghehKY...',
    '....KKDllwwwlDKKKKK.....',
    '...KDDwwKKKKwwDDK.......',
    '..KDwwK......KwwDK......',
    '.KwwK..........KwwK.....',
    'KwK..............KwK....',
    'K..................K....']];
  var GREY = { K: '#2e2c3a', w: '#f2f0ec', l: '#cfd3de', D: '#6b7188', h: '#7d86a4', g: '#4f9a84', p: '#a878b4', e: '#ff8a1c', Y: '#e8b040', o: '#e0685c' };
  function pix(c, rows, x0, y0, flip) { var w = rows[0].length, y, x, ch; for (y = 0; y < rows.length; y++) { for (x = 0; x < w; x++) { ch = rows[y][x]; if (ch !== '.' && GREY[ch]) { c.fillStyle = GREY[ch]; c.fillRect(x0 + (flip ? w - 1 - x : x), y0 + y, 1, 1); } } } }
  var perch = null, perchKey = '';
  function perchAt(pl, s) {
    if (perchKey === s.day + '|' + pl.things.length) { return perch; }
    perchKey = s.day + '|' + pl.things.length;
    perch = null;
    PERCH.forEach(function (p) { var th = !perch && nearest(pl, p.thing, 46, 19); if (th) { perch = { x: (th.x + .5) * T + p.dx, y: (th.y + 1) * T + 2, up: p.up + 2 }; } });
    return perch;
  }
  function pigeon(pl, s, t) {
    var p = perchAt(pl, s); if (!p) { return; }
    var it = on.filter(function (o) { return o.row.id === 'pigeon'; })[0], q = it && it.q[0], up = 0, dx = 0, cyc;
    // when Kit runs by underneath it flies a small round and comes back
    if (!STILL && q && q.moving && Math.abs(feetX(q) - p.x) < 26 && !pigeon.t0) { pigeon.t0 = t; }
    if (pigeon.t0) { cyc = (t - pigeon.t0) / 2.6; if (cyc >= 1) { pigeon.t0 = 0; } else { up = Math.sin(cyc * Math.PI) * 14; dx = Math.sin(cyc * Math.PI * 2) * 30; } }
    View.queue(p.y + 1, function (c) {
      View.at(c, p.x + dx, p.y - p.up - up);
      if (up > .5) { pix(c, FLY[Math.floor(t * 9) % 2], -11, -14, Math.cos((t - pigeon.t0) / 2.6 * Math.PI * 2) < 0); }
      else { pix(c, BIRD, -12, -17 + (!STILL && (t % 3.1) < .25 ? 2 : 0), Math.floor(t / 4.3) % 2 === 1 && !STILL); }
      View.world(c);
    });
  }
  function hat(it, t) {
    var q = it.q[0], im = View.img('assets/cards/card-hat.png'), said = mem().day.hat === S().day, x = feetX(q), y = feetY(q), run = q.moving; if (!im) { return; }
    var ahead = q.go > 0 || STILL ? 1 : -1;
    if (said) { View.queue(y + 1, function (c) { View.at(c, x + 7, y - 11); c.imageSmoothingEnabled = false; c.drawImage(im, -12, -12, 24, 24); View.world(c); }); return; }
    var hx = Math.min((q.max + 1.6) * T, Math.max((q.min - .6) * T, x + ahead * 30)), hop = run ? Math.abs(Math.sin(t * 7)) * 7 : 0, a = run ? Math.floor(t * 9) % 8 * Math.PI / 4 * ahead : 0;
    View.queue(y + 1, function (c) { View.at(c, hx, y - 1); View.oval(c, 0, 0, 9, 3, .3); c.translate(0, -8 - Math.round(hop)); c.rotate(a); c.imageSmoothingEnabled = false; c.drawImage(im, -12, -12, 24, 24); View.world(c); });
  }
  // a cup or an ice cream in the hands: the word's own card, small
  function held(it) {
    var said = mem().day[it.row.id] === S().day;
    it.q.forEach(function (q) {
      var k = q.c.hold || (said && q.c.gets), im = k && View.img('assets/cards/card-' + k + '.png'), side = q.dir === 'right' ? 1 : q.dir === 'left' ? -1 : 0;
      if (!im || q.dir === 'up') { return; }
      View.queue(feetY(q) + 1, function (c) { View.at(c, feetX(q) + side * 5, feetY(q) - 12); c.imageSmoothingEnabled = false; c.drawImage(im, -12, -12, 24, 24); View.world(c); });
    });
  }
  // day 26: her place, a cross of yellow tape on the ground
  function tape(it) {
    var q = it.q[0], x = (q.x0 + .5) * T, y = (q.y + 1) * T;
    View.queue(y - T, function (c) { View.at(c, x, y - 3); c.fillStyle = '#b98a1c'; c.fillRect(-13, -1, 26, 5); c.fillRect(-3, -8, 6, 18); c.fillStyle = '#f1d04a'; c.fillRect(-13, -2, 26, 4); c.fillRect(-3, -9, 6, 17); c.fillStyle = '#faeb9a'; c.fillRect(-13, -2, 26, 1); c.fillRect(-3, -9, 1, 17); View.world(c); });
  }
  // flat on his back on the bench: his own talk picture (eyes shut), turned on its side
  function lying(it, t) {
    var q = it.q[0], im = View.img('assets/characters/char-' + q.who + '-talk.png'), x = (q.x + .5) * T, y = (q.y + 1) * T; if (!im) { return; }
    View.queue(y + 1, function (c) {
      View.at(c, x, y - 7); c.rotate(-Math.PI / 2); c.drawImage(im, it.talking ? 0 : 48, 0, 48, 64, -24, -32, 48, 64); View.world(c);
      if (!it.talking) { var k = STILL ? .3 : t % 1.6 / 1.6; View.at(c, x - 24, y - 26 - k * 10); c.globalAlpha = STILL ? .9 : .95 * (1 - k); c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.fillText('z', 0, 0); c.fillText('z', 7, -7); c.globalAlpha = 1; View.world(c); }
    });
  }

  function hopOf(q, t) { if (!q.c.hop || STILL || panel() || mem().day[q._pop.row.id] === S().day) { return 0; } var k = t % 2.4; return k < .7 ? Math.abs(Math.sin(k / .35 * Math.PI)) * 5 : 0; }

  /* ---------- into the frame ---------- */
  var base = World.draw, last = 0;
  World.draw = function (c, o) {
    var s = S();
    if (!s || (s.month | 0) !== MONTH || !window.Town || Town.place !== PLACE) { if (on.length) { clear(); } return base.call(this, c, o); }
    if (!o || o.scene !== 'out') { return base.call(this, c, o); }
    var o2 = o;
    try {
      update(s);
      var t = o.t || performance.now() / 1000, dt = Math.min(.05, Math.max(0, t - (last || t))), bird = s.day >= PIGEON_DAYS[0] && s.day <= PIGEON_DAYS[1] && s.phase === 'tasks' && (s.visit | 0) === 1; last = t;
      if (on.length || bird) {
        tick(dt);
        var all = []; on.forEach(function (it) { it.q.forEach(function (q) { all.push(q); }); });
        var ppl = (o.people || []).filter(function (p) { return !all.some(function (q) { return q.who === p.who && Math.abs(feetX(q) - p.x) < 4 && Math.abs(feetY(q) - p.y) < 1; }); });
        all.forEach(function (q, i) { if (!q.c.lie) { ppl.push({ who: q.who, x: feetX(q), y: feetY(q) - hopOf(q, t), dir: q.dir, moving: !!q.moving, step: q.step, seed: 21 + i }); } });
        o2 = Object.assign({}, o, { people: ppl, under: function (cc) {
          if (o.under) { o.under(cc); }
          on.forEach(function (it) { if (it.row.id === 'hat') { hat(it, t); } else if (it.q[0].c.lie) { lying(it, t); } else { if (it.row.id === 'mark') { tape(it); } held(it); } });
          if (bird) { pigeon(Places.get(PLACE), s, t); }
          View.world(cc); } });
      }
    } catch (e) { if (!MarchPops.err) { MarchPops.err = e; console.error('March pop-ups', e); } }
    return base.call(this, c, o2);
  };

  var MarchPops = window.MarchPops = {
    ROWS: ROWS, AT: AT,
    on: function () { return on.map(function (it) { return { id: it.row.id, at: it.q.map(function (q) { return [q.x, q.y]; }) }; }); },
    // every spoken line once, [voice, text], for the voice list
    lines: function () {
      var out = [], seen = {};
      function add(r, l) { var v = l[0] === 'her' ? 'nar' : r.cast[l[0] === 'ring' ? l[1] : l[0]].voice, x = l[l.length - 1]; if (!seen[v + x]) { seen[v + x] = 1; out.push([v, x]); } }
      ROWS.forEach(function (r) { (Array.isArray(r.talk[0][0]) ? [].concat.apply([], r.talk) : r.talk).forEach(function (l) { add(r, l); }); for (var d in r.talkFrom || {}) { r.talkFrom[d].forEach(function (l) { add(r, l); }); } add(r, r.again); });
      return out;
    }
  };
})();

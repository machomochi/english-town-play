/* EnglishTown: December's jobs and fun breaks (the snowy Old Street; plans/12-december/mini-games.md, build-notes.md section 8).
   Each one opens on its own day and only when its game is loaded: until then the door, person or spot is as it was
   (getters, as in jobs/sunny-island.js), so a game that lands later appears by itself. Two jobs at one door take turns: the one
   she did less today asks first. January's own jobs that stand on this street (the bakery, the fish stall...) stay in the turn;
   the Spelling Bee waits for spring.
   Paid: Mei's First Day and Message for Miss Chen, her work at the English school. The rest is for herself.
   ctx.place: the visit id of the place she plays it at ('lumi', 'barber', 'office'...): The Long Talk picks its neighbour by it,
   Keep the Secret who asks.
   quiet: closed from day 20 to 23, when nobody feels like playing. No line in this file says what the secret is.
   Data and small wiring only. */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'old-street-snow', M = 12, LIST = [], AT = {};
  function S() { return window.ET && ET.S && ET.S(); }
  function live() { return !!(window.Levels && Levels.live && Levels.live() === M); }
  function has(g) { return !!(window.MiniGames && MiniGames.has && MiniGames.has(g)); }
  function day() { var s = S(); return s ? s.day | 0 : 0; }
  function open(j) {
    var d = day(); if (!d || !live() || !has(j.game)) { return false; }
    if (j.days && !j.days.some(function (q) { return typeof q === 'number' ? q === d : d >= q[0]; })) { return false; }
    if (d < (j.day || 1) || (j.until && d > j.until) || (j.quiet && d >= 20 && d <= 23)) { return false; }
    return j.game !== 'longtalk' || !!(window.LONGTALK && LONGTALK[j.ctx.place]);
  }
  function now(list, old) {   // whose turn it is; old: January's own job at the same door
    var o = list.filter(open).map(function (j) { return j.id; }); if (old && Jobs.list[old]) { o.push(old); }
    if (!o.length) { return undefined; }
    // the job that opens today goes first ("Keep the Secret" at school on day 14, not Mei's first day again), then the others in turn
    return o.map(function (id, i) { var j = Jobs.list[id] || {}, d = day(); return { id: id, n: Jobs.state(id).today, now: (j.month === M && (j.days ? j.days.indexOf(d) >= 0 : j.day === d)) ? 0 : 1, i: i }; }).sort(function (a, b) { return a.n - b.n || a.now - b.now || a.i - b.i; })[0].id;
  }
  var SPRING = { 'bee-fun': 1 };   // no bees and no lessons outdoors in the snow
  function gate(kind, id, jobs) {
    var pl = window.Places && Places.get(P); if (!pl) { return; }
    var q = (kind === 'building' ? pl.B : kind === 'person' ? pl.people : pl.spots).filter(function (x) { return x.id === id; })[0]; if (!q) { return; }
    var old = SPRING[q.job] ? undefined : q.job, was = SPRING[q.job] || typeof q.act === 'function' && q.job ? (old ? q.act : 1) : q.act;
    function turn() { return now(jobs, old); }
    try {
      delete q.job; Object.defineProperty(q, 'job', { configurable: true, enumerable: true, get: turn, set: function () {} });
      if (kind === 'spot') { delete q.act; Object.defineProperty(q, 'act', { configurable: true, enumerable: true, get: function () { var id = turn(); return id ? function () { return Jobs.offer(id); } : was; }, set: function () {} }); }
    } catch (e) { /* the place stays without the job */ }
  }
  function job(at, o) {
    o = Object.assign({ place: P, month: M, day: 1, at: at }, o); LIST.push(o);
    if (Jobs.list) { Jobs.list[o.id] = o; } else { Jobs.add(o); }   // not Jobs.add in the game: that would write over January's job at the same door (the voice tool only has add)
    [].concat(at).forEach(function (a) { var k = Object.keys(a)[0], key = k + ':' + a[k]; (AT[key] = AT[key] || []).push(o); });
  }

  // ---------- her work at the English school ----------
  job({ building: 'office' }, { id: 'dec-meiday', day: 2, title: "Mei's First Day", boss: 'Miss Chen', voice: 'chen', game: 'meiday', unit: ['word', 'words'], ctx: { place: 'office' },
    words: ['word', 'sentence', 'language', 'talk'],
    offer: "Mei wants to go down the street and read every sign. Can you go with her?", later: 'All right. She can start with the kettle.' });
  job({ building: 'office' }, { id: 'dec-message', day: 3, title: 'Message for Miss Chen', boss: 'Sophie', voice: 'sophie', own: true, game: 'message', unit: ['message', 'messages'], ctx: { place: 'office' },
    words: ['office', 'meeting', 'colleague', 'desk'],
    offer: "The phone won't stop, and I've got two hands and one pen. Can you take some messages for Miss Chen?", later: "Okay! I'll write them on my arm." });

  // ---------- for herself, and with the street: no pay ----------
  job({ shop: 'lumi' }, { id: 'dec-secret-lumi', day: 13, quiet: true, pay: false, title: 'Keep the Secret', boss: 'Coco', voice: 'coco', game: 'secret', ctx: { place: 'lumi' }, words: ['trust', 'surprise', 'talk', 'true'],
    offer: "Sit with me! Let's just talk. About normal things. Very normal things!", yes: 'Okay, normal things.', no: 'Not now, Coco.', later: 'Okay! Good! Phew. I mean, see you!' });
  job({ building: 'barber' }, { id: 'dec-secret-barber', day: 13, quiet: true, pay: false, title: 'Keep the Secret', boss: 'Mr Kwok', voice: 'kwok', game: 'secret', ctx: { place: 'barber' }, words: ['trust', 'surprise', 'talk', 'true'],
    offer: "Sit down, sit down. I cut hair and I ask questions. You don't have to answer them all.", yes: "Okay. Ask me anything.", no: 'Maybe later.', later: "Good. Then I don't have to be careful either." });
  job({ building: 'office' }, { id: 'dec-secret-office', day: 14, quiet: true, pay: false, title: 'Keep the Secret', boss: 'Sophie', voice: 'sophie', own: true, game: 'secret', ctx: { place: 'office' }, words: ['trust', 'surprise', 'talk', 'true'],
    offer: "It's break time! Tea, two biscuits, and I promise I won't ask you anything strange.", yes: 'Tea sounds good.', no: "Sorry, I'm busy.", later: 'Okay. More biscuits for me.' });
  job({ person: 'jo-xmas' }, { id: 'dec-wrapit', day: 15, pay: false, title: 'Wrap It Right', boss: 'Farmer Jo', voice: 'jo', game: 'wrapit', ctx: { place: 'xmas' }, words: ['wrap', 'surprise', 'candle', 'christmas'],
    offer: "Everybody wants a gift, and nobody can wrap one. You've got good hands. Want to try?", yes: "Yes, I'd love to!", no: 'Not today, sorry.', later: "That's all right. I'll use more tape." });
  job({ shop: 'home' }, { id: 'dec-album', day: 24, pay: false, title: 'The Year Album', boss: 'Lao Wu', voice: 'laowu', game: 'album', ctx: { place: 'home' }, words: ['memory', 'finally', 'spring', 'summer', 'autumn', 'winter'],
    offer: "I've got all your messages, but I don't know which picture goes first. Can you show me?", yes: "Yes. Let's sit on the floor.", no: 'After dinner, okay?', later: "Okay, but I'm not going to sleep until you do." });
  job({ spot: 'wish-tree' }, { id: 'dec-fixwish', days: [8, 18, [29]], pay: false, title: 'Fix the Wish', boss: 'Lily', voice: 'lily', game: 'fixwish', ctx: { place: 'street' }, words: ['wish', 'dream', 'future', 'sentence'],
    offer: "Half the street wants to know if their English is right before it goes on the tree. Can you check it?", yes: 'Of course! Give me a pen.', no: 'Sorry, not now.', later: 'No problem. The tree can wait.' });

  job([{ person: 'laowu-hill' }, { spot: 'lookout' }], { id: 'dec-dadskite', day: 28, pay: false, title: "Dad's Kite", boss: 'Lao Wu', voice: 'laowu', game: 'dadskite',
    offer: "There's wind again! Can we fly it one more time? Please?", yes: 'Yes! Give me the string.', no: 'Not now, Wu.', later: "Okay. I'll hold it till you're ready." });

  // ---------- a cup of tea with each neighbour: The Long Talk, any time ----------
  [[{ shop: 'cafe' }, 'cafe', 'Ben', 'ben', "It's too cold to walk anywhere. Have you got time for a coffee and a chat?"],
    [{ shop: 'lumi' }, 'lumi', 'Coco', 'coco', "Nobody comes in when it snows. Sit down and tell me everything!"],
    [{ building: 'bakery' }, 'bakery', 'Mrs Lee', 'mrslee', "The bread needs twenty minutes. Do you want to sit with me while it bakes?"],
    [{ building: 'noodles' }, 'noodles', 'Uncle Bo', 'unclebo', "Lunch is over and my feet hurt. Sit down, have some soup, talk to me."],
    [{ building: 'barber' }, 'barber', 'Mr Kwok', 'kwok', "The chair is free and the tea is hot. Shall we have a chat?"],
    [{ shop: 'bus' }, 'bus', 'Uncle Wong', 'wong', "I don't leave for ten minutes. Come in out of the snow and talk to me!"],
    [[{ person: 'lau' }, { building: 'lau' }], 'lau', 'Grandpa Lau', 'lau', "Ah, good. Somebody to talk to. Do you have time for an old man?"],
    [{ building: 'tailor' }, 'tailor', 'Mrs Yip', 'yip', "I can sew and talk at the same time. Will you keep me company?"],
    [[{ person: 'fong' }, { building: 'fong' }], 'fong', 'Auntie Fong', 'fong', "I made too much tea again. Sit down, dear. How are you, really?"],
    [{ shop: 'mart' }, 'mart', 'May', 'may', "It's so quiet today. Can you stay and talk for a bit?"],
    [{ person: 'jo-xmas' }, 'xmas', 'Farmer Jo', 'jo', "My potatoes need ten more minutes. Stand here by the fire and talk to me!"],
    [{ person: 'laowu-hill' }, 'hill', 'Lao Wu', 'laowu', "Can I ask you some things? I've got a list."]
  ].forEach(function (q) {
    job(q[0], { id: 'dec-talk-' + q[1], day: 2, pay: false, title: 'The Long Talk', boss: q[2], voice: q[3], game: 'longtalk', ctx: { place: q[1] }, words: [], offer: q[4], yes: 'Yes, I have time.', no: 'Sorry, I have to go.', later: 'Another time, then. Keep warm!' });
  });

  // ---------- fun breaks: no English in the way, a stamp and a best score ----------
  job({ spot: 'playground' }, { id: 'dec-snowball', day: 4, quiet: true, pay: false, title: 'Snowball Fight', boss: 'A boy from the school', voice: 'kid1', game: 'snowball',
    offer: "Mr Kwok started it! We need one more on our side. Are you in?", yes: "I'm in!", no: 'No, I just washed my hair.', later: 'Okay, but keep your head down when you walk past!' });
  job([{ spot: 'snowman' }, { person: 'snowkid' }], { id: 'dec-snowman', day: 2, until: 23, quiet: true, pay: false, title: 'Build a Snowman', boss: 'Bo', voice: 'kid1', own: true, game: 'snowman',
    offer: "This one's lonely. Can you help me make him a friend?", yes: "Yes! Let's roll!", no: 'My hands are too cold.', later: "Okay. I'll talk to him till you come back." });
  job({ person: 'san-out' }, { id: 'dec-snowman-san', day: 24, pay: false, title: 'Build a Snowman', boss: 'Lao San', voice: 'laosan', own: true, game: 'snowman', ctx: { film: true },
    offer: "Wait, wait, I'm filming! Build one, and don't look at the camera!", yes: "Okay! I'm not looking!", no: 'Later. I look terrible.', later: "Fine. I'll film the cat." });
  job({ spot: 'pier' }, { id: 'dec-fireworks', day: 29, pay: false, title: 'New Year Fireworks', boss: 'Uncle Wong', voice: 'wong', game: 'fireworks',
    offer: "The barge is ready, and I need somebody with good hands. Listen to the drum and light them on the beat!", yes: "I'm ready!", no: 'Not yet, Uncle Wong.', later: "No hurry! They're not going anywhere. I hope." });

  AT['spot:playground'] = AT['spot:playground'] || [];
  Object.keys(AT).forEach(function (k) { var i = k.indexOf(':'); if (k.slice(0, i) !== 'shop') { gate(k.slice(0, i), k.slice(i + 1), AT[k]); } });
  // the doors with a counter of their own (café, Lumi, the bus, the mart) ask by shop: only in the snowy town, only an open one
  var forShop = Jobs.forShop;
  Jobs.forShop = function (id) { return window.Town && Town.place === P ? now(AT['shop:' + id] || []) || null : forShop.apply(this, arguments); };

  /* ---------- the family in her room, from the visit after the bus came in: Lao Wu by the shelf (that is where the album is), the others round the room ----------
     Who is in on which day, one group for each part of the day (visit 0, 1, 2); nobody stands here while they are somewhere else in the story. */
  var WU = { who: 'lao-wu', x: 134, y: 106, dir: 'down', turn: 'left', seed: 7 }, MUM = { who: 'mum', x: 244, y: 118, dir: 'left', turn: 'down', seed: 3 };
  var KIN = { wu: WU, mum: MUM, si: { who: 'lao-si', x: 272, y: 142, dir: 'left', turn: 'up', seed: 12 }, san: { who: 'lao-san', x: 296, y: 116, dir: 'left', turn: 'down', seed: 9 }, yi: { who: 'lao-yi', x: 296, y: 116, dir: 'left', turn: 'down', seed: 5 } };
  var IN = { 24: ['', 'mum si san wu', ''], 25: ['mum si wu', 'mum si wu', 'mum si'], 26: ['mum wu', 'san wu', 'mum'], 27: ['si wu', 'si wu', 'si wu'], 28: ['mum si san wu', 'mum', 'mum'], 29: ['yi wu', 'mum yi wu', 'mum wu'], 30: ['mum wu', 'mum si wu', 'mum si wu', 'mum si wu'] };
  var salt = false, was = '', group = [];   // salt: day 26, Daniel has gone out for salt, and Mum is alone with her
  function kin() {   // in the daytime only: they sleep next door, at Auntie Fong's
    if (!live() || !window.Town || Town.place !== P || day() < 24 || S().phase !== 'tasks') { return []; }
    var v = Math.min(3, S().visit | 0), l = IN[day()] || [], alone = salt && day() === 26, key = day() + '|' + v + '|' + alone; if (key === was) { return group; }
    was = key; return (group = (l[v] == null ? l[2] || '' : l[v]).split(' ').filter(Boolean).map(function (k) { return KIN[k]; }).filter(function (p) { return !(alone && p === MUM); }));
  }
  function wu() { return kin().indexOf(WU) >= 0; }
  var home = window.Rooms && Rooms.ROOM && Rooms.ROOM.home;
  if (home) {
    var had = home.people;
    try { Object.defineProperty(home, 'people', { configurable: true, enumerable: true, get: function () { var k = kin(); return k.length ? (had || []).concat(k) : had; }, set: function (v) { had = v; } }); } catch (e) { /* the room stays as it is */ }
  }
  var F = window.Formats || window.F;
  if (F && F.run) {   // the ring is for Mum's ears only: while they talk about it, she stands where Daniel stood (main.js, keeperHome)
    var run = F.run;
    F.run = function (t) {
      if (live() && t && /^home-m12-d26-\d/.test(t.id || '')) { salt = true; var h = DATA.SHOPS.home; if (h && !h._salt) { var st = h.stand; Object.defineProperty(h, '_salt', { value: 1 }); Object.defineProperty(h, 'stand', { configurable: true, enumerable: true, get: function () { return salt && live() && day() === 26 && S().phase === 'tasks' ? { x: 196, y: 130, who: 'mum' } : st; }, set: function (v) { st = v; } }); } }
      return run.apply(this, arguments);
    };
  }
  var LINES = ["Your bed is really soft. I'm just saying.", 'Is this really where you sent the messages from?', 'The sea is right there! You can see it from the bed!'], n = 0;
  function hook() {
    var A = window.Alive; if (!A || !A.target || A.december) { return; }
    var target = A.target; A.december = 1;
    A.target = function (scene) {
      if (scene === 'home' && wu() && ET.P && Math.hypot(ET.P.x - WU.x, ET.P.y - WU.y) < 26) {
        return { label: 'Lao Wu', act: function () { return ET.run(function () { var id = now(AT['shop:home']); return id ? Jobs.offer(id) : UI.say('Lao Wu', LINES[n++ % LINES.length], 'laowu'); }); } };
      }
      return target.apply(this, arguments);
    };
  }
  hook(); if (window.addEventListener) { window.addEventListener('load', hook); }
  window.DecemberJobs = { list: LIST, open: open, today: function () { return LIST.filter(open); } };
})();

/* Lessons: turns a shop visit into one scene of 5 to 13 turns with the shopkeeper (plans/lessons-plan.md).
   The lines are in game/levels/lines.js (made from curriculum/lines.csv); the formats in game/formats/*.js.

   window.Lessons
     scene(shop, info)   a visit: Your pick for the new words, then 3 to 4 turns of other formats
     practice(shop, o)   a short replay at a shop outside the day's mission
     morning(words, o)   the morning chat with him at home (from day 2): What do you say? and Finish the line
     text(day)           his text in the morning: she builds her reply from tiles
     review(words, o)    the clinic: Amy says a word, she picks its picture (each right one heals a heart)
     find(word, o)       a lost thing in town: she sees it and picks its word

   Mixing rules (lessons plan): never the same format twice in a row; a shop does not open its practice
   with the same format two visits running; at most one Help out and one Listen in a day, on different
   shops; old words come back as the wrong choices and inside the lines. The choice is worked out from
   the day number and the shop's visit count, so it is the same after a reload and needs no saved state. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  function D() { return window.DATA; }
  var PLACE = { cafe: ['Café', 'shop'], lumi: ['Lumi', 'bag'], clinic: ['Clinic', 'heart'], bus: ['Bus', 'map'], mart: ['Shop', 'shop'], home: ['Home', 'house'], street: ['Street', 'map'] };
  var ORDER = ['order', 'line', 'reply', 'oops'];
  // Session size (Daniel, 15 Dec): the words a visit works with grow from about 10 on the first, easy day
  // to about 50 on the hardest, last day of the year. New words keep the curriculum's pace; the rest of
  // the set is review of words she knows. Bigger sets mean more practice turns. Change the curve here.
  var SESSION = { easy: 10, hard: 50, days: 144, turnsMin: 3, turnsMax: 10 };
  function sessionSize(day) {
    var g = (month() - 1) * 12 + (day || 1);
    return Math.round(SESSION.easy + (SESSION.hard - SESSION.easy) * Math.min(1, (g - 1) / (SESSION.days - 1)));
  }
  function sessionTurns(size) {
    var k = (size - SESSION.easy) / (SESSION.hard - SESSION.easy);
    return Math.round(SESSION.turnsMin + (SESSION.turnsMax - SESSION.turnsMin) * Math.max(0, Math.min(1, k)));
  }
  // The visit's word set: today's new words, then her mistakes, then this shop's words, then the newest
  // other known words, up to the session size.
  function sessionWords(shop, info) {
    var out = [], size = sessionSize(info.day);
    function add(w) { if (out.length < size && has(info.known, w) && !has(out, w)) { out.push(w); } }
    (info.newW || []).forEach(add);
    (info.mistakes || []).forEach(add);
    ((D().SHOPS[shop] || {}).words || []).forEach(add);
    (info.known || []).slice().reverse().forEach(add);
    return out;
  }

  function has(list, x) { return (list || []).indexOf(x) >= 0; }
  // Rows with a day (callbacks between people: Ben sends her for bread, Mrs Lee knows) play only on that day, first
  // in the practice (dayRows); his texts keep their own day lookup.
  function shopRows(shop, format) { var own = format !== 'teach' && (shop === 'home' ? homeHost() : ownKeeper(shop)); return F.rows(function (r) { return r.shop === shop && r.format === format && (own ? r.month === month() : r.month <= month()) && (!r.day || (format === 'text' && r.month === month())); }); }
  function dayRows(shop, day) { return F.rows(function (r) { return r.shop === shop && r.day === day && r.format !== 'text' && r.format !== 'help' && r.month === month(); }); }
  // A month whose home has its own keeper (own: true in the level file; April: Auntie Feng's kitchen) plays only its own rows
  // there, in that keeper's voice; everywhere else home is Daniel, as before.
  // the same for any other place with another keeper that month (own: true): July's café is Mimi's, so none of Ben's lines or his game
  // (from July on: the older months are built and checked with the old rows)
  function ownKeeper(shop) { var h = (D().SHOPS || {})[shop]; return month() >= 7 && !!(h && h.own); }
  function homeHost() { var h = (D().SHOPS || {}).home; return month() >= 4 && h && h.own && h.voice ? h.voice : null; }
  function month() { return (D().LEVEL && D().LEVEL.month) || 1; }
  function pickFrom(list, seed) { return list.length ? list[Math.abs(seed | 0) % list.length] : null; }
  function screenFor(shop, step, total, extra) {
    // Old Town's other stores (levels/january-stores.js) have their person's voice, name and icon there
    var sh = D().SHOPS[shop] || (D().STORES || {})[shop], p = PLACE[shop] || (sh && sh.title ? [sh.title, sh.icon || 'shop'] : [shop, 'shop']);
    var voice = shop === 'home' ? homeHost() || 'bf' : (sh && sh.voice);
    return Object.assign({ who: voice, voice: voice, title: p[0], icon: p[1], step: step, total: total }, extra || {});
  }

  /* ---------- the objective on screen (Daniel: "Objective: Ask the doctor about your mouth") ---------- */
  // A row's goal column; a goal that ends with ":" shows the picture of the turn's word (or what she asked
  // for in Oops!). {name} is the character. Formats without a goal in the row get a plain default.
  var GOALS = { line: 'Listen. Finish what {name} said.', reply: 'Answer {name}.', oops: 'You asked for this:', listen: 'Listen. What does the customer want?',
    help: 'Help {name} out.', intro: 'Meet the new words.', teach: 'Answer {name}.', text: 'Write back to {name}.', order: 'Ask for this:' };
  // A story row spoken by somebody else at this place (Slick Sam on Tony's street, February day 15): they stand there and talk.
  function guest(t, shop) {
    if (t.who === 'nar' && t.day && month() === 12) { return { who: '', voice: 'nar' }; }   // December: alone at home, she thinks (days 12 and 14)
    var sh = D().SHOPS[shop];
    return t.format === 'reply' && t.day && t.who && sh && t.who !== sh.voice && window.Speaker && Speaker.CAST[t.who] ? { who: t.who, voice: t.who, title: Speaker.name(t.who) || t.who } : {};
  }
  function goalFor(t, shop) {
    var g = t.goal || GOALS[t.format] || '';
    if (!g) { return {}; }
    var who = t.format === 'text' ? 'bf' : shop === 'home' ? homeHost() || 'bf' : ((D().SHOPS[shop] || {}).voice);
    var name = (window.Speaker && Speaker.name(who)) || 'them';
    var text = F.fill(g.replace(/\{name\}/g, name), { w: t.w, give: t.give });
    return { goal: text, goalPic: /:\s*$/.test(text) ? t.w : null };
  }

  /* ---------- building one practice turn of a format ---------- */
  // known: words she can be asked about. focus: words to prefer (new today, mistakes). seed: varies the choice.
  // From the recall day every turn is answered from memory (formats/recall.js, plans/lessons-plan.md Pass 3), so the old
  // word ladder that turned a well-known word into a 'say' turn is gone; Memory.mode is left for the mini-games.

  function build(format, shop, known, focus, seed, used, all, n) {
    // From April the answers are whole sentences full of small words (he, is, not), more than a visit's word set holds: the
    // month's own rows may use every word she knows (all), not only the visit's set. The visit's set still comes first (focus).
    var mine = !!all && month() >= 4;   // and its rows take turns by the visit (n), so each line is heard before one comes back
    var can = function (r, w) { return has(known, w) || (mine && r.month === month() && (has(all, w) || !!(window.Memory && Memory.mastered(w)))); };   // a word she has mastered is not asked about any more, but she still knows it
    var rows = shopRows(shop, format).filter(function (r) { return !used[r.id]; });
    if (!rows.length) { rows = shopRows(shop, format); }
    // rows with a fixed answer (reply, and order rows without a slot): the words in her answer must be known
    var fixed = rows.filter(function (r) { return !r.slot && r.answer && F.wordsIn(r.answer).every(function (w) { return can(r, w); }); });
    if (format === 'reply' || (format === 'order' && fixed.length && seed % 3 === 0)) {
      var r1 = pickFrom(fixed, mine ? n : seed); return r1 ? Object.assign({}, r1) : null;
    }
    if (format === 'help') { var r2 = rows[0]; return r2 ? Object.assign({}, r2) : null; }
    // slot formats: line, oops, listen
    var cands = [];
    var done = function (w) { return !!(window.Memory && Memory.mastered(w)); };   // in a gap she is asked for the word itself: never one she has mastered
    rows.forEach(function (r) { (r.slot || []).forEach(function (w) { if (can(r, w) && !done(w)) { cands.push({ r: r, w: w, f: has(focus, w) }); } }); });
    if (format === 'oops' || format === 'listen' || format === 'order') { cands = cands.filter(function (c) { return c.r.slot.length > 1; }); }
    if (!cands.length) { var r3 = format === 'order' ? pickFrom(fixed, seed) : null; return r3 ? Object.assign({}, r3) : null; }
    // prefer words not practised yet this visit, then today's focus words
    var fresh = cands.filter(function (c) { return !used['w:' + c.w]; });
    if (fresh.length) { cands = fresh; }
    var pref = cands.filter(function (c) { return c.f; });
    var pool = pref.length ? pref : cands;
    if (mine) { var ids = []; pool.forEach(function (x) { if (ids.indexOf(x.r.id) < 0) { ids.push(x.r.id); } }); var turn = pickFrom(ids, n); pool = pool.filter(function (x) { return x.r.id === turn; }); }
    var c = pickFrom(pool, seed);
    var t = Object.assign({}, c.r, { w: c.w });
    // Oops! brings the wrong thing; a Listen in chat with {give} names a second thing (the VOA-style wrong picture)
    if (format === 'oops' || (format === 'listen' && /\{a?(give|Give)\}/.test(c.r.line || ''))) {
      var gives = c.r.slot.filter(function (x) { return x !== c.w; });
      var kg = gives.filter(function (x) { return has(known, x); });
      t.give = pickFrom(kg.length ? kg : gives, seed + 1);
    }
    return t;
  }

  // The day's plan: which visits get Help out and which gets Listen in (plans/01-january/january-polish.md, item 2).
  // One Help out a day until day 7, two from day 8 (with two different games), and never a game that was
  // Help out the day before. helps: visit indexes (0..2); games: the game each of them plays; help: the first one.
  var planCache = {};
  // The game a place's Help out plays on its n-th visit: its action mini-games in turn; Order and Do it (quiz screens like
  // the rest of the lesson) only where a place has no action game. dayPlan and help.js both ask this, so the plan knows
  // the game that really plays (16 Dec audit: the café's Order and the bus's Do it came up instead, Order twice on day 20,
  // and Storeroom Stack never at all).
  function helpGame(shop, n) {
    var r = shopRows(shop, 'help')[0]; if (!r) { return null; }
    var act = (r.options || []).filter(function (g) { return window.MiniGames && MiniGames.has && MiniGames.has(g); });
    var list = act.length ? act : (r.options || []).filter(function (g) { return window.Games && Games[g]; });
    return list.length ? list[Math.abs(n | 0) % list.length] : null;
  }
  // her earlier visits to a place, counted the way main.js counts them (S.vis: one for each of the day's stops)
  function visitsBefore(shop, day, visit) {
    var n = 0;
    (D().DAYS || []).forEach(function (d, i) { d.forEach(function (s, j) { if (s === shop && (i + 1 < day || (i + 1 === day && j < visit))) { n++; } }); });
    return n;
  }
  function dayPlan(day) {
    var key = day + ':' + ((D().DAYS || []).length);
    if (planCache[key]) { return planCache[key]; }
    var shops = (D().DAYS || [])[day - 1] || [];
    var helpC = [], listenC = [];
    shops.forEach(function (s, i) { if (shopRows(s, 'help').length && helpAvailable(s)) { helpC.push(i); } if (shopRows(s, 'listen').length) { listenC.push(i); } });
    var game = function (i) { return helpGame(shops[i], visitsBefore(shops[i], day, i)); };
    var before = day > 1 ? dayPlan(day - 1).games : [];
    var fresh = helpC.filter(function (i) { return before.indexOf(game(i)) < 0; });
    var cands = fresh.length ? fresh : helpC, want = day >= 8 ? 2 : 1, helps = [], games = [];
    // the game she has played least in the last three days comes first, then the one she has played least this month
    var seen = function (g) { var r = 0, all = 0; for (var d = 1; d < day; d++) { var n = dayPlan(d).games.filter(function (x) { return x === g; }).length; all += n; if (d >= day - 3) { r += n; } } return r * 100 + all; };
    cands = cands.map(function (i, k) { return { i: i, k: (k - day % cands.length + cands.length) % cands.length, s: seen(game(i)) }; })
      .sort(function (a, b) { return a.s - b.s || a.k - b.k; }).map(function (c) { return c.i; });
    for (var k = 0; k < cands.length && helps.length < want; k++) {
      var i = cands[k], g = game(i);
      if (helps.indexOf(i) >= 0 || games.indexOf(g) >= 0) { continue; }
      helps.push(i); games.push(g);
    }
    var lc = listenC.filter(function (i) { return helps.indexOf(i) < 0; });
    var listen = lc.length ? lc[(day + 1) % lc.length] : -1;
    return (planCache[key] = { help: helps.length ? helps[0] : -1, helps: helps, games: games, listen: listen });
  }
  function helpAvailable(shop) {
    var r = shopRows(shop, 'help')[0]; if (!r) { return false; }
    return (r.options || []).some(function (n) { return (window.MiniGames && MiniGames.has && MiniGames.has(n)) || (window.Games && Games[n]); });
  }

  // Runs a list of turns on one screen style. Counts first-try answers.
  function runTurns(turns, base, shop, extra) {
    var res = { score: 0, total: 0, missed: [], coins: 0, noHeart: false, perfect: true };
    var p = Promise.resolve();
    turns.forEach(function (t, i) {
      p = p.then(function () {
        var ctx = Object.assign({}, base, { screen: Object.assign(screenFor(shop, i, turns.length, extra), guest(t, shop), goalFor(t, shop)) });
        return F.run(t, ctx).then(function (r) {
          base.hints = (base.hints || 0) + (ctx.hints || 0);
          if (base.onHints) { base.onHints(ctx.hints || 0); }
          if (r.skipped || t.format === 'intro') { return; }
          if (r.game) { res.coins += Math.max(0, Math.min(10, r.coins | 0)); if (r.noHeart) { res.noHeart = true; } if (r.perfect === false) { res.perfect = false; } }
          res.total++;
          if (r.ok) { res.score++; }
          var m = (r.missed || []).concat(!r.ok && t.review ? [t.review] : []);
          m.forEach(function (w) { if (!has(res.missed, w)) { res.missed.push(w); } });
        });
      });
    });
    return p.then(function () { return res; });
  }

  /* ---------- a shop visit ---------- */
  // info: {n (earlier visits to this shop), newW, pool, known (with newW), day, visit (0..2), ctx (main's: hints)}
  function scene(shop, info) {
    var newW = info.newW || [], known = sessionWords(shop, info), focus = newW.concat(info.mistakes || []);
    var used = {}, turns = [];
    // 1. Your pick for the new words, in curriculum order.
    var covered = [];
    shopRows(shop, 'intro').forEach(function (r) {
      if ((r.new || []).length && r.new.every(function (w) { return has(newW, w); }) && !r.new.every(function (w) { return has(covered, w); })) { turns.push(Object.assign({}, r)); covered = covered.concat(r.new); }
    });
    newW.filter(function (w) { return !has(covered, w); }).forEach(function (w) {
      turns.push({ id: 'intro-' + w, format: 'intro', line: 'Oh, and one more word: *' + F.wt(w) + '*.', new: [w] });
    });
    // 2. Practice: opener rotates with the shop's visit count; Help out / Listen in come last ("on the way out").
    var plan = dayPlan(info.day || 1), n = info.n || 0;
    var extra = [];
    if (plan.helps.indexOf(info.visit) >= 0) { extra.push('help'); }
    if (plan.listen === info.visit) { extra.push('listen'); }
    var want = sessionTurns(sessionSize(info.day)) + (newW.length ? 0 : 1) - extra.length;
    var order = ORDER.slice(n % 3).concat(ORDER.slice(0, n % 3));
    var practice = [], last = 'intro', k = 0, tries = 0;
    // today's moment with this person, if there is one (each place is a stop at most once a day). It plays last in the
    // practice, so the visit ends on the story beat (the fight on day 12 ends with "I'm going out", plans/story.md)
    var story = [];
    dayRows(shop, info.day || 1).forEach(function (r) { if (!used[r.id]) { used[r.id] = 1; story.push(Object.assign({}, r)); } });
    // December (LEVEL.freeTalk): she just talks. A visit is its new words and the day's own rows, no drills and nothing to pick from
    var free = !!(D().LEVEL && D().LEVEL.freeTalk) && story.length > 0;
    if (free) { want = 0; extra = []; }
    while (practice.length + story.length < want && tries < want * 4) {
      var fmt = order[k % order.length]; k++; tries++;
      if (fmt === last) { continue; }
      var t = build(fmt, shop, known, focus, (info.day || 1) * 7 + n * 3 + k, used, info.known, n);
      if (!t) { continue; }
      used[t.id] = 1; if (t.w) { used['w:' + t.w] = 1; } practice.push(t); last = fmt;
    }
    if (story.length) { practice = practice.concat(story); last = story[story.length - 1].format; }
    extra.forEach(function (fmt) {
      var t = build(fmt, shop, known, focus, (info.day || 1) + n, used, info.known, n);
      if (t && fmt === 'help') {   // a help row with today's day on it asks in its own words (May, day 30)
        t = Object.assign({}, F.rows(function (r) { return r.shop === shop && r.format === 'help' && r.month === month() && !!r.day && r.day === info.day; })[0] || t); t.game = helpGame(shop, n);
      }
      if (t && fmt !== last) { practice.push(t); last = fmt; }
    });
    // About me (ui/parts/aboutme.js, formats/me.js): now and then a question about her own life opens the practice
    var me = !free && window.AboutMe && AboutMe.turn ? AboutMe.turn(shop, info) : null;
    if (me) { practice.unshift(me); }
    turns = turns.concat(practice);
    var base = { shop: shop, known: known, focus: focus, pool: known, shopWords: ((D().SHOPS[shop] || {}).words || []).filter(function (w) { return !(window.Memory && Memory.mastered(w)) && (D().WORDS[w] || {}).pic !== false; }), n: n, onHints: function (h) { if (info.ctx && h) { info.ctx.hints = (info.ctx.hints || 0) + h; } } };
    return runTurns(turns, base, shop);
  }

  function practiceVisit(shop, o) {
    o = o || {};
    var known = o.known || [], used = {}, turns = [], last = '';
    var seed = Math.floor(Math.random() * 1000);
    ORDER.forEach(function (fmt, i) {
      if (turns.length >= (o.turns || 2)) { return; }
      var t = build(fmt, shop, known, o.focus || [], seed + i, used);
      if (t && fmt !== last) { used[t.id] = 1; turns.push(t); last = fmt; }
    });
    // o.help: a store visit (levels/january-stores.js) ends with that place's Help out game when it has one
    if (o.help && helpAvailable(shop)) { var h = build('help', shop, known, o.focus || [], seed, used); if (h) { h.game = helpGame(shop, o.n || 0); turns.push(h); } }
    var sw = ((D().SHOPS[shop] || (D().STORES || {})[shop] || {}).words || []);
    return runTurns(turns, { shop: shop, known: known, focus: [], pool: known, shopWords: sw, n: o.n || 0 }, shop);
  }

  /* ---------- the morning chat with him (from day 2) ---------- */
  // The cold week (LEVEL.away = [first, last] day): he is out before she wakes, so she practises alone with the narrator.
  // Only questions that need nobody to answer: the pictures, and the little words asked without "I".
  function away(day) { var a = (D().LEVEL || {}).away; return !!(a && day >= a[0] && day <= a[1]); }
  function morning(words, o) {
    o = o || {};
    var known = o.known || [], turns = [], used = {}, W = D().WORDS, out = away(window.ET && ET.S ? ET.S().day : 0);
    (words || []).slice(0, 5).forEach(function (w) {
      // "What do you say when...?" for the little words; "How do you say this?" with a picture for the rest
      var phrase = shopRows('home', 'teach').filter(function (r) { return !r.slot && has(r.new, w) && !used[r.id] && !(out && /\b(I|I'm|me|my)\b/.test(r.line)); })[0];
      var pic = shopRows('home', 'teach').filter(function (r) { return r.slot && has(r.slot, w); })[0];
      var t = phrase ? Object.assign({}, phrase) : pic ? Object.assign({}, pic, { w: w, id: pic.id + '-' + w }) : null;
      if (t && W[w]) { used[t.id] = 1; t.review = w; if (out) { t.goal = 'Daniel is out. Practise by yourself.'; } else if ((homeHost() || 'bf') !== 'bf' && /^Daniel /.test(t.goal || '')) { t.goal = 'Answer {name}.'; } turns.push(t); }   // the General's house: Auntie Feng asks, not Daniel
    });
    if (out && !turns.length) { return Promise.resolve({ score: 0, total: 0, missed: [], coins: 0, none: true }); }
    return runTurns(turns, { known: known, focus: words, pool: known }, 'home', out ? { who: '', voice: 'nar' } : { cat: true });
  }

  /* ---------- his text ---------- */
  // A month whose lines.csv has no text rows (February, March) sends DATA.TEXTS: [his text, her reply, word]. The same
  // phone then builds her reply from its words, with one tile that doesn't belong (text check, 23 Dec: those months still
  // opened the old bare box with emoji).
  function textRow(day) {
    var r = F.rows(function (x) { return x.format === 'text' && x.day === day && x.month === month(); })[0]; if (r) { return r; }
    var t = (D().TEXTS || [])[day - 1]; if (!t) { return null; }
    var low = String(t[1]).toLowerCase(), ws = String(t[1]).split(' '), n = Math.ceil(ws.length / (low.length > 16 ? 2 : 3)), want = [];   // few tiles: a second row of them would push his words out of the phone
    while (ws.length) { want.unshift(ws.splice(-n).join(' ')); }
    var odd = [low.length > 20 ? 'No!' : 'Sorry!', 'Goodbye!'].filter(function (w) { return low.indexOf(w.replace(/\W/g, '').toLowerCase()) < 0; });
    return { id: 'text-' + month() + '-' + day, month: month(), day: day, format: 'text', line: t[0], answer: want.join('|'), options: odd.slice(0, 1) };
  }
  function hasText(day) { return !!textRow(day); }
  function text(day) {
    var t = textRow(day);
    if (!t) { return Promise.resolve(null); }
    // a world with no phone (DATA.LEVEL.notes, April) gets a paper note instead
    var paper = !!(D().LEVEL && D().LEVEL.notes);
    var ctx = { known: [], screen: paper ? { title: 'A note', icon: 'note' } : { title: 'Phone', icon: 'phone' } };
    return F.run(Object.assign({}, t), ctx);
  }

  /* ---------- the clinic: one quiz turn per word ---------- */
  function review(words, o) {
    o = o || {};
    var out = [], p = Promise.resolve();
    (words || []).forEach(function (w, i) {
      p = p.then(function () {
        // the answer gets harder as the word gets stronger: picture, then read the word, then hear it and pick the word
        // (before the recall day; from then on quiz.js asks "What's this?" and she answers from memory)
        var m = window.Memory && Memory.mode ? Memory.mode(w) : 'hear', mode = m === 'read' ? 'read' : m === 'type' ? 'word' : 'hear';
        return F.run({ format: 'quiz', w: w, mode: mode }, { known: o.known || [], screen: screenFor('clinic', i, words.length) })
          .then(function (r) { out.push({ w: w, ok: !!r.ok }); if (o.each) { o.each(w, !!r.ok); } });
      });
    });
    return p.then(function () { return out; });
  }

  function find(word, o) {
    o = o || {};
    return F.run({ format: 'quiz', w: word, mode: 'read', line: 'Oh! What\'s this?' }, { known: o.known || [], screen: { who: 'cat', voice: 'nar', title: 'Oh!', icon: 'hint' } });
  }

  window.Lessons = { SESSION: SESSION, sessionSize: sessionSize, sessionWords: sessionWords, hasText: hasText, scene: scene, practice: practiceVisit, morning: morning, away: away, text: text, review: review, find: find, dayPlan: dayPlan, helpGame: helpGame, build: build };
})();

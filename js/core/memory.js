/* Word memory (plans/vocabulary-plan.md): one record per word, shared by every lesson, quiz and mini-game.
   A word climbs 0 → 4 by right first-try answers on days it is due. At 4 it is mastered and no game asks it again;
   only the morning chat with him checks it 14, 30 and 60 days later.

   window.Memory
     attach(o)               main.js: {S: () => save, save: fn, day: () => today's day number}
     teach(ids)              words met today (step 0, asked again later today)
     result(id, right, o)    one answer. o: {ms (time to answer), check (morning check-up), helped (answered right only
                             after the choices were opened as a hint, formats/recall.js: asked again today, no climbing
                             today, but no step down either)}
     pool(n, o)              the words a game may ask now: due first (oldest), then today's new, then the weakest.
                             Never a mastered word. o: {from: place id or group, need: 'thing'|'col'|'key', known: [ids]}
     askable(known)          every known word that may still be asked (not mastered)
     wrong(id, n, o)         tricky wrong choices: same group, look-alike or sound-alike words she has met. o: {known, pool}
     mode(id)                how to answer it now: 'hear' (picture), 'read' (written word), 'type'
     state(id), counts()     for the word album, the diary and the month gate
     morning(n)              {words, checks}: due words for the morning chat, plus up to 3 check-ups
     mastered(id)            true once a word is retired from the games (from the day after it reached step 4)
     repair(mem)             a damaged save field becomes a clean one
     pace()                  how many fewer new words each visit teaches while reviews pile up: {due, cut}
                             (plans/research/words-per-day.md idea 1): up to 25 due 0, 26 to 40 one fewer, over 40 two fewer
     night()                 the calendar day she is on, counted from 4 a.m. (so a game at 1 a.m. is still yesterday)
     dayKey()                the same day as 'Y-M-D': main.js starts a new game day only when it changes

   The save field is S.mem = {id: {s: step, d: due day, l: last day it moved, w: day of the last wrong, f: fast answers,
   m: day it was mastered, c: check-ups passed, h: day it was last answered with help, n: the calendar night (night()) on
   which it last climbed}}. Old saves have none: a known word without a record starts at step 1.
   Sleep first (plans/research/sleep-and-time-of-day.md idea 1): a word never climbs twice without a night's sleep in
   between. Game days can come faster than real ones ("Start the next day now", or a new day after midnight), so a
   word met tonight counts its first review only on a later calendar day after 4 a.m.; until then it is not "due" and
   a right answer is practice, not a step up. With ?test=1 the night is the game day, so the checks play as before.
   Offline, no modules. Loaded after formats/ and before main.js; it records every lesson turn by wrapping Formats.run. */
(function () {
  'use strict';
  var STEP_DAYS = { 1: 1, 2: 3, 3: 7 };   // days until the next question after reaching a step
  var CHECKS = [14, 30, 60];              // check-ups after mastering, morning chat only
  var FAST_MS = 3500;                     // right this fast on the first two reviews: the word skips step 3
  var DAILY_REVIEWS = 25;                 // a missed day never turns into a wall
  var PACE = [[40, 2], [25, 1]];          // more than 40 due: two fewer new words a visit; more than 25: one fewer
  var NIGHT_HOUR = 4;                     // a calendar day starts at 4 a.m.: she has slept by then
  var hook = { S: function () { return null; }, save: function () {}, day: function () { return 1; } };
  var checkToday = {};

  function S() { return hook.S() || {}; }
  function today() { var d = +hook.day(); return Number.isFinite(d) && d > 0 ? Math.floor(d) : 1; }
  // Days since 1970 in her own time zone, turning over at 4 a.m. The checks (?test=1) play many days at once: there
  // the game day stands in for the night.
  function night() {
    if (window.TEST) { return today(); }
    var d = new Date(Date.now() - NIGHT_HOUR * 3600000);
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  // The game's own day turns at the same 4 a.m. (main.js today()), so a game day never starts in a night the memory
  // still counts as yesterday (break test 2, A2: a day finished at 23:50 and a new one at 00:10 asked no words).
  function dayKey() {
    var d = new Date(Date.now() - NIGHT_HOUR * 3600000);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  // Any other night counts as slept, an earlier one too: after her clock is set back, words must not freeze until the
  // real date catches up (break test 2, B9). One climb a game day still holds (r.l in result()).
  function slept(r) { return !r.n || night() !== r.n; }
  function W() { return (window.DATA && window.DATA.WORDS) || {}; }
  function mem() { var s = S(); if (!s.mem || typeof s.mem !== 'object' || Array.isArray(s.mem)) { s.mem = {}; } return s.mem; }
  function known(list) { return list || Object.keys(S().known || {}); }
  function rec(id) {
    var m = mem(), r = m[id];
    if (!r) {
      if (!(S().known || {})[id]) { return null; }
      r = m[id] = { s: 1, d: today(), l: 0, w: 0, f: 0, m: 0, c: 0 };   // a word from before memory existed
    }
    return r;
  }
  function has(a, x) { return (a || []).indexOf(x) >= 0; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function teach(ids) {
    var m = mem(), t = today();
    (ids || []).forEach(function (id) { if (W()[id] && !m[id]) { m[id] = { s: 0, d: t, l: 0, w: 0, f: 0, m: 0, c: 0, n: night() }; } });
    hook.save();
  }

  // A word mastered today can still come up again today in the same visit's later turns; from tomorrow it is retired.
  function mastered(id) { var r = rec(id); return !!r && r.s >= 4 && r.m < today(); }

  function result(id, right, o) {
    o = o || {};
    var r = rec(id), t = today();
    if (!r || !W()[id]) { return null; }
    if (r.s >= 4) {
      // a mastered word counts only as a morning check-up on its day
      if (!(o.check || checkToday[id]) || r.d > t || r.l === t) { return r; }
      r.l = t;
      if (right) { r.c++; r.d = r.c >= CHECKS.length ? 1e9 : r.m + CHECKS[r.c]; }
      else { r.s = 2; r.d = t + 1; r.w = t; r.c = 0; }
      delete checkToday[id]; hook.save(); return r;
    }
    if (!right && o.helped) { r.h = t; r.d = t; r.f = 0; hook.save(); return r; }   // helped: again today, stays where it is
    if (!right) {
      if (r.w !== t) { r.s = r.s > 1 ? r.s - 1 : r.s; }
      r.w = t; r.d = t; r.f = 0;                 // once more today, and no climbing again today
      hook.save(); return r;
    }
    if (r.d > t || r.l === t || r.w === t || r.h === t) { return r; }   // not due today, already moved, missed or helped today
    if (r.s >= 1 && !slept(r)) { return r; }    // no second step without a night's sleep (step 0 to 1 is the meeting itself)
    r.l = t; r.n = night();
    if (o.ms != null && o.ms < FAST_MS && r.s >= 1) { r.f++; }
    r.s++;
    if (r.s === 3 && r.f >= 2) { r.s = 4; }     // easy words go faster: "hello" is gone by day 5
    if (r.s >= 4) { r.s = 4; r.m = t; r.c = 0; r.d = t + CHECKS[0]; }
    else { r.d = t + STEP_DAYS[r.s]; }
    hook.save(); return r;
  }

  function fits(id, o) {
    var w = W()[id]; if (!w || w.pic === false) { return false; }
    if (o.from) {
      var sw = (window.DATA.SHOP_WORDS || {})[o.from] || ((window.DATA.SHOPS || {})[o.from] || {}).words;
      if (sw ? !has(sw, id) : w.group !== o.from) { return false; }
    }
    if (o.need === 'thing' && !w.thing) { return false; }
    if (o.need === 'col' && !w.col) { return false; }
    if (o.need === 'key' && !w.key) { return false; }
    if (o.need === 'spell' && !/^[a-z]+$/i.test(w.t)) { return false; }
    return true;
  }
  function askable(list) { return known(list).filter(function (id) { return W()[id] && !mastered(id); }); }
  // Today's reviews: the due words, oldest first, at most DAILY_REVIEWS of them.
  function dueToday() {
    var t = today();
    return askable().filter(function (id) { var r = rec(id); return r.s >= 1 && r.d <= t && slept(r); })
      .sort(function (a, b) { return rec(a).d - rec(b).d || (a < b ? -1 : 1); }).slice(0, DAILY_REVIEWS);
  }
  function pool(n, o) {
    o = o || {};
    var t = today(), base = askable(o.known).filter(function (id) { return fits(id, o); }), out = [];
    function add(id) { if (out.length < (n || 99) && !has(out, id) && has(base, id)) { out.push(id); } }
    dueToday().forEach(add);
    base.filter(function (id) { return rec(id).s === 0 || rec(id).w === t || rec(id).h === t; }).forEach(add);
    base.slice().sort(function (a, b) { return rec(a).s - rec(b).s || rec(a).d - rec(b).d; }).forEach(add);
    return out;
  }

  /* ---------- tricky wrong choices ---------- */
  function dist(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) { for (j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); } }
    return d[m][n];
  }
  // Look or sound alike: tea / eat, hat / hand, shirt / shoes / shop, walk / wait.
  function alike(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase();
    if (dist(a, b) <= (Math.min(a.length, b.length) <= 4 ? 2 : 3)) { return true; }
    if (a.split('').sort().join('') === b.split('').sort().join('')) { return true; }
    return a.length > 2 && b.length > 2 && (a.slice(0, 2) === b.slice(0, 2) || a.slice(-2) === b.slice(-2));
  }
  function wrong(id, n, o) {
    o = o || {};
    var Wd = W(), me = Wd[id]; if (!me) { return []; }
    var mine = me.t.toLowerCase(), met = known(o.known);
    var base = (o.pool && o.pool.length ? o.pool : met).filter(function (x) {
      var w = Wd[x]; if (!w || x === id || w.pic === false) { return false; }
      var t = w.t.toLowerCase();
      return t !== mine && (' ' + mine + ' ').indexOf(' ' + t + ' ') < 0 && (' ' + t + ' ').indexOf(' ' + mine + ' ') < 0;
    });
    var tiers = [[], [], [], [], []];
    base.forEach(function (x) {
      var g = Wd[x].group && Wd[x].group === me.group, l = alike(mine, Wd[x].t);
      tiers[g && l ? 0 : g ? 1 : l ? 2 : (!!Wd[x].thing === !!me.thing && !!Wd[x].col === !!me.col) ? 3 : 4].push(x);
    });
    var out = [];
    tiers.forEach(function (tier) { shuffle(tier).forEach(function (x) { if (out.length < n) { out.push(x); } }); });
    if (out.length < n && !o.pool) {   // too few met words: same group words she hasn't met yet, then anything with a picture
      shuffle(Object.keys(Wd)).sort(function (a, b) { return (Wd[b].group === me.group) - (Wd[a].group === me.group); })
        .forEach(function (x) { if (out.length < n && x !== id && !has(out, x) && Wd[x].pic !== false && Wd[x].t.toLowerCase() !== mine) { out.push(x); } });
    }
    return out;
  }

  function mode(id) { var r = rec(id); var s = r ? r.s : 0; return s <= 1 ? 'hear' : s === 2 ? 'read' : 'type'; }
  function state(id) { var r = rec(id); return r ? { step: r.s, due: r.d, mastered: r.s >= 4, checks: r.c } : { step: -1, due: 0, mastered: false, checks: 0 }; }
  function counts(ids) {
    ids = ids || Object.keys(W());
    var c = { total: ids.length, known: 0, mastered: 0, learning: 0, fresh: 0, atLeast2: 0 };
    ids.forEach(function (id) {
      var r = rec(id); if (!r) { return; }
      c.known++; if (r.s >= 4) { c.mastered++; } else if (r.s === 0) { c.fresh++; } else { c.learning++; }
      if (r.s >= 2) { c.atLeast2++; }
    });
    return c;
  }
  function morning(n) {
    var t = today(), checks = [];
    known().forEach(function (id) { var r = rec(id); if (r && r.s >= 4 && r.d <= t && r.l !== t && checks.length < 3) { checks.push(id); } });
    checkToday = {}; checks.forEach(function (id) { checkToday[id] = 1; });
    var words = pool(Math.max(0, (n || 5) - checks.length), {});
    return { words: words, checks: checks };
  }
  // How hard to slow the new words: every word due today, not just the 25 she will be asked (words-per-day.md idea 1).
  function pace() {
    var t = today(), due = askable().filter(function (id) { var r = rec(id); return r.s >= 1 && r.d <= t && slept(r); }).length, cut = 0;
    PACE.forEach(function (p) { if (!cut && due > p[0]) { cut = p[1]; } });
    return { due: due, cut: cut };
  }
  function repair(m) {
    var out = {}, Wd = W(), num = function (x, a, b, d) { return Number.isFinite(x) ? Math.max(a, Math.min(b, Math.floor(x))) : d; };
    if (!m || typeof m !== 'object' || Array.isArray(m)) { return out; }
    for (var id in m) {
      var r = m[id]; if (!Wd[id] || !r || typeof r !== 'object') { continue; }
      out[id] = { s: num(r.s, 0, 4, 1), d: num(r.d, 0, 1e9, 1), l: num(r.l, 0, 1e9, 0), w: num(r.w, 0, 1e9, 0), f: num(r.f, 0, 9, 0), m: num(r.m, 0, 1e9, 0), c: num(r.c, 0, 3, 0) };
      if (r.h != null) { out[id].h = num(r.h, 0, 1e9, 0); }
      if (r.n != null) { out[id].n = num(r.n, 0, 1e9, 0); }
    }
    return out;
  }

  /* ---------- every lesson turn feeds the memory (no format needs to know) ---------- */
  var lastPick = 0;
  document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#box [data-w]')) { if (!lastPick) { lastPick = performance.now(); } } }, true);
  function wrapFormats() {
    var F = window.Formats; if (!F || F._memory) { return; }
    var run = F.run; F._memory = true;
    F.run = function (turn, ctx) {
      var t0 = performance.now(); lastPick = 0;
      return run(turn, ctx).then(function (r) {
        try {
          if (r && !r.skipped && turn && turn.format !== 'intro' && turn.format !== 'text') {
            var ms = lastPick ? lastPick - t0 : null;
            if (turn.format === 'help') {
              (r.missed || []).forEach(function (id) { result(id, false); });
              (r.right || []).forEach(function (id) { result(id, true); });
            } else {
              var id = turn.w || turn.review, helped = !r.ok && !!(ctx && ctx.helped);   // ctx.helped: formats.js choose()
              if (id) { result(id, !!r.ok, { ms: ms, helped: helped }); }
              (r.missed || []).forEach(function (x) { if (x !== id) { result(x, false, { helped: helped }); } });
            }
          }
        } catch (e) { console.warn('Memory: could not record a turn', e); }
        return r;
      });
    };
  }
  wrapFormats();

  window.Memory = {
    attach: function (o) { Object.assign(hook, o || {}); }, teach: teach, result: result, pool: pool, askable: askable, wrong: wrong,
    mode: mode, state: state, counts: counts, morning: morning, mastered: mastered, repair: repair, dueToday: dueToday, alike: alike,
    wrapFormats: wrapFormats, today: today, pace: pace, night: night, dayKey: dayKey
  };
})();

/* Months: which level is live, and the switch to the next month (plans/02-february/february-build.md, tasks E1 to E4).
   Plain script, registers window.Levels. Loads after levels/01-january.js and levels/words.js, before the later
   month files (levels/02-february.js ...) and their words (levels/words-02.js ...).

   January's file writes straight into DATA, as it always did. This file keeps a copy of what it wrote as month 1.
   A later month registers itself and changes DATA only while it is the live month, so January never sees it:

   Levels.add(2, {
     name: 'February',
     shops: { veg: { name, title, icon, npc, voice, go, goPic, words: [], games, talk } },   // its new lesson places
     plan: [['home', 'mart', 'veg'], ...],      // one row per day: three places, the third ends with the talk
     gift: { shop: 'lumi' },                    // the month's prize visit (day defaults to the last day)
     level: { objectiveLang: 'zh' },            // DATA.LEVEL settings (month is filled in)
     missions: [...], texts: [[his text, her reply, word id], ...],   // one per day, as January's; lines may replace texts
     pickup: {...},                             // D.PICKUP for the month (ui/parts/pickup.js), if it has one
     snippets: [...],                           // D.SNIPPETS list for the month (ui/parts/snippets.js), if it has one
     stands: ['set'],                           // lesson places its own file builds only while the month is live (missing() doesn't ask for them)
     ready: false                               // true once its places, lines and cards exist (see Levels.missing)
   });

   Which month is live: the save's `month` (main.js), unless the page has ?month=N (checks and builders: opens that
   month even if it isn't ready). main.js calls Levels.use(save.month) before it repairs the save, and
   Levels.start(n) when she starts the next month. Days restart at 1 each month; word memory counts days across
   the year (Levels.yearDay), so a word learned on January 20 is still due on time in February.

   Levels.live()          the live month (1 = January)
   Levels.name(n)         'January' ...
   Levels.has(n)          a level file for month n is loaded
   Levels.ready(n)        month n can be played (registered, nothing missing, not held back by ready: false)
   Levels.missing(n)      what month n still needs, in plain words (the build list for whoever builds it)
   Levels.next()          the month after the live one if it is ready, else 0
   Levels.yearDay(day)    day of the year for word memory: the earlier months' days + day
   Levels.weekday(day)    'Monday' ...: the day of the week of a day of the live month (its weekday1; March starts on a Monday)
   Levels.money(n)        money as she reads it on screen: '¥12' in a yuan month (LEVEL.money 'yuan'), '12 shells' in October (LEVEL.money 'shells'), else '12 coins'.
                          Only for text she reads; spoken lines keep their words until their voices are recorded.
   Levels.newWords(shop, S, day, visit)   the new words a visit teaches (January's own rule, or the same rule for the month)
   Levels.why(shop, day)  why she goes there today: the live month's go-m<month>-d<day>-<shop> row of curriculum/lines.csv
                          (Today's mission and its list), or '' (the place's own `go` line shows)
   Levels.start(S, n)     moves the save to month n, day 1; keeps words, memory, coins and belongings; the month's
                          diary and log move to S.past[old month]. The caller saves and reloads the page. */
(function () {
  'use strict';
  var D = window.DATA; if (!D) { return; }
  var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYNAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var L = {};
  L[1] = { name: 'January', days: D.DAYS, gift: D.GIFT, level: D.LEVEL, missions: D.MISSIONS, texts: D.TEXTS,
    newWords: D.January && D.January.newWords, visitsLeft: D.January && D.January.visitsLeft, words: (D.SHOP_WORDS || {}), ready: true };
  var live = 1;

  function param() {
    try { var m = /[?&]month=(\d+)/.exec(location.search); return m ? +m[1] : 0; } catch (e) { return 0; }
  }
  function month(n) { n = Math.floor(+n); return n >= 1 && n <= 12 ? n : 1; }

  /* ---------- registering a month ---------- */
  function add(n, def) {
    n = month(n); def = def || {};
    def.name = def.name || NAMES[n - 1];
    var plan = def.plan || [];
    def.days = plan.map(function (d) { return d.slice(); });
    def.gift = Object.assign({ day: def.days.length, shop: 'lumi' }, def.gift || {});
    L[n] = def;
  }

  /* ---------- what a month still needs ---------- */
  function building(id) {
    if (id === 'home' || id === 'street') { return true; }
    var P = window.Places; if (!P || !P.all) { return false; }
    // a building, or a person outdoors who holds the lesson (March's fountain: Finn, {id, shop} in the place file's people)
    return Object.keys(P.all).some(function (k) { var p = P.all[k]; return (p.B || []).some(function (b) { return b.id === id; }) || (p.people || []).some(function (q) { return q.id === id || q.shop === id; }); });
  }
  function missing(n) {
    n = month(n); var def = L[n], out = [];
    if (!def) { return ['No level file for ' + NAMES[n - 1] + ' (game/levels/' + (n < 10 ? '0' : '') + n + '-' + NAMES[n - 1].toLowerCase() + '.js).']; }
    if (n === 1) { return out; }
    var places = {}; def.days.forEach(function (d) { d.forEach(function (p) { places[p] = 1; }); });
    var noShop = Object.keys(places).filter(function (p) { return !D.SHOPS[p] && !(def.shops || {})[p]; });
    if (noShop.length) { out.push('Lesson places with no DATA.SHOPS entry: ' + noShop.join(', ') + '.'); }
    var noTalk = Object.keys(places).filter(function (p) { var s = D.SHOPS[p] || (def.shops || {})[p]; return s && !(s.talk && s.talk.length); });
    if (noTalk.length) { out.push('Places with no talk tasks yet: ' + noTalk.join(', ') + '.'); }
    // stands: places that a month's own file puts up only while the month is live (March's film set and costume tent), so they can't be there yet
    var stands = def.stands || [];
    var noB = window.Places ? Object.keys(places).filter(function (p) { return stands.indexOf(p) < 0 && !building(p); }) : [];   // (the place files load in the page only)
    if (noB.length) { out.push('No building in any place file for: ' + noB.join(', ') + '.'); }
    var MW = (D.MONTH_WORDS || {})[n];
    if (!MW) { out.push('No word file (game/levels/words-' + (n < 10 ? '0' : '') + n + '.js; run node curriculum/build-words.js).'); }
    else {
      var nopic = Object.keys(MW.words).filter(function (id) { return !MW.words[id].pic; });
      if (nopic.length) { out.push(nopic.length + ' of ' + Object.keys(MW.words).length + ' words have no picture card yet (game/assets/cards/card-<id>.png): ' + nopic.join(', ') + '.'); }
    }
    var lines = window.LINES ? LINES.lines.filter(function (r) { return r.month === n; }) : [];
    if (!lines.length) { out.push('No lesson lines for month ' + n + ' in curriculum/lines.csv.'); }
    else {   // every lesson place needs its own intro, order and line rows (formats/lessons.js builds the visit from them)
      var thin = Object.keys(places).filter(function (p) { return p !== 'home' && ['intro', 'order', 'line'].some(function (f) { return !lines.some(function (r) { return r.shop === p && r.format === f; }); }); });
      if (thin.length) { out.push('Places with no intro, order or line rows yet: ' + thin.join(', ') + '.'); }
    }
    var noText = def.days.map(function (d, i) { return i + 1; }).filter(function (day) {
      return !(def.texts && def.texts[day - 1]) && !lines.some(function (r) { return r.format === 'text' && r.day === day; });
    });
    if (noText.length) { out.push('His morning text is missing on ' + noText.length + ' days (lines.csv format text, or texts in the level file).'); }
    if (!def.missions || def.missions.length < def.days.length) { out.push('Real-life missions: ' + ((def.missions || []).length) + ' of ' + def.days.length + ' days.'); }
    if (def.ready === false) { out.push(NAMES[n - 1] + '\'s level file says it is not ready yet (ready: false).'); }
    return out;
  }
  function ready(n) { n = month(n); return !!L[n] && missing(n).length === 0; }

  /* ---------- making a month live ---------- */
  function apply(n) {
    var def = L[n];
    if (n > 1) {
      var shops = def.shops || {};
      // (own: true in a month's shop = the place has another keeper this month, like September's clinic: Nurse Fang, not Amy;
      //  it stands in for the older entry while the month is live and keeps its older words)
      Object.keys(shops).forEach(function (id) { var was = D.SHOPS[id]; if (!was || shops[id].own) { D.SHOPS[id] = was ? Object.assign({}, shops[id], { words: (shops[id].words || []).concat(was.words || []) }) : shops[id]; } });
      // the month's keepers and people talk with their own name and picture (ui/parts/speaker.js, by voice id)
      var CAST = window.Speaker && Speaker.CAST, cast = function (o) { if (CAST && o && o.voice && o.art && !CAST[o.voice]) { CAST[o.voice] = { name: o.npc || o.name, art: o.art }; } };
      Object.keys(shops).forEach(function (id) { cast(shops[id]); });
      Object.keys(def.people || {}).forEach(function (id) { cast(def.people[id]); });
      // every month up to this one adds its words; a place's list is this month's words first, then its old ones
      for (var k = 2; k <= n; k++) {
        var MW = (D.MONTH_WORDS || {})[k]; if (!MW) { continue; }
        Object.keys(MW.words).forEach(function (id) { if (!D.WORDS[id]) { D.WORDS[id] = Object.assign({}, MW.words[id]); } });
        Object.keys(MW.order).forEach(function (s) {
          if (!D.SHOPS[s]) { return; }
          var old = (D.SHOPS[s].words || []).filter(function (w) { return MW.order[s].indexOf(w) < 0; });
          D.SHOPS[s].words = MW.order[s].concat(old);
        });
      }
      D.DAYS = def.days.map(function (d) { return d.slice(); });
      D.GIFT = Object.assign({}, def.gift);
      D.MISSIONS = (def.missions || []).slice();
      D.TEXTS = (def.texts || []).slice();
      if (def.pickup) { D.PICKUP = Object.assign({}, def.pickup, { month: n }); }   // his evening (ui/parts/pickup.js)
      D.SNIPPETS = { month: n, list: (def.snippets || []).slice() };   // painted moments (ui/parts/snippets.js)
    } else {
      D.DAYS = L[1].days; D.GIFT = L[1].gift; D.MISSIONS = L[1].missions; D.TEXTS = L[1].texts;
    }
    // January's own story settings (her friend's money, the cold week's mornings) stay in January
    D.LEVEL = Object.assign({}, L[1].level, { debt: null, away: null }, n === 1 ? L[1].level : def.level || {}, { month: n });
    // a month's day-numbered events, read from DATA.LEVEL: the cooking errand (jobs/cooking.js), the festival (life/festival.js)
    if (n > 1) { if (def.errand) { D.LEVEL.errand = def.errand; } if (def.festival) { D.LEVEL.festival = def.festival; } }
    // March on: home is in another place than the month's own (the flat stays in Market Lane; places/places.js Places.first)
    if (n > 1 && def.home) { D.LEVEL.home = def.home; }
    live = n;
  }
  // main.js: before the save is repaired. Returns the month that is live. A month that isn't ready stays closed
  // (the save keeps its month and she carries on in the last ready one), unless ?month=N asks for it.
  function use(saved) {
    var want = param() || month(saved || 1);
    if (!L[want] || (!param() && !ready(want))) {
      for (want = Math.min(want, 12); want > 1 && !(L[want] && ready(want)); want--) { /* the last ready month */ }
    }
    if (want !== live || want > 1) { apply(want); }
    return live;
  }

  function dayOffset(n) {
    var t = 0;
    for (var k = 1; k < n; k++) { t += L[k] ? L[k].days.length : 24; }
    return t;
  }

  /* ---------- why she goes there today (Daniel, 22 Dec: "I would really like it if the story connects") ---------- */
  var WHY = null;
  function why(shop, day) {
    if (!WHY) { WHY = {}; (window.LINES ? LINES.lines : []).forEach(function (r) { if (r.format === 'go') { WHY[r.id] = r.line; } }); }
    return WHY['go-m' + live + '-d' + (day | 0) + '-' + shop] || '';
  }

  /* ---------- the next month ---------- */
  function start(S, n) {
    n = month(n); var from = month(S.month || 1);
    S.past = S.past && typeof S.past === 'object' && !Array.isArray(S.past) ? S.past : {};
    S.past[from] = { diary: S.diary || {}, log: S.log || [], days: (L[from] ? L[from].days.length : 0), finished: !!S.finished };
    S.month = n; S.day = 1; S.phase = 'new'; S.visit = 0; S.finished = false; S.carry = false;
    S.testDone = 0; S.textDone = 0; S.missionDone = 0; S.pickDone = 0; S.napDate = '';
    S.diary = {}; S.log = []; S.todayWords = []; S.todayStars = 0; S.errand = null; S.at = null;
    return S;
  }

  /* ---------- the new words a visit teaches (later months) ---------- */
  // January's rule (levels/01-january.js), for the live month: 3, 3 and 2 new words for the day's visits, up to 5 when
  // a place is behind; words that come in one intro line come together; a word with no card waits.
  function visitsLeft(shop, day, visit) {
    var n = 0;
    D.DAYS.forEach(function (d, i) { d.forEach(function (s, j) { if (s === shop && (i + 1 > day || (i + 1 === day && j >= visit))) { n++; } }); });
    return Math.max(1, n);
  }
  function genericNew(shop, S, day, visit) {
    var W = D.WORDS, all = ((D.SHOPS[shop] || {}).words || []).filter(function (w) { return W[w] && !(S.known || {})[w]; });
    var ok = all.filter(function (w) { return W[w].pic !== false; });
    var cut = window.Memory && Memory.pace ? Memory.pace().cut : 0;   // fewer while reviews pile up (js/core/memory.js pace())
    var target = Math.min(5, Math.max(Math.max(1, (visit < 2 ? 3 : 2) - cut), Math.ceil(all.length / visitsLeft(shop, day, visit))));
    var rows = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === live && r.shop === shop && r.format === 'intro' && r.new; });
    var out = [];
    ok.forEach(function (w) {
      if (out.length >= target || out.indexOf(w) >= 0) { return; }
      var row = rows.filter(function (r) { return r.new.indexOf(w) >= 0 && r.new.every(function (x) { return ok.indexOf(x) >= 0; }); })[0];
      var group = row ? row.new : [w];
      if (out.length && out.length + group.length > target + 1) { return; }
      group.forEach(function (x) { if (out.indexOf(x) < 0) { out.push(x); } });
    });
    return out;
  }
  function newWords(shop, S, day, visit) {
    var f = (L[live] && L[live].newWords) || (live === 1 ? null : genericNew);
    return f ? f(shop, S, day, visit) : [];
  }

  window.Levels = {
    add: add, use: use, start: start, missing: missing, ready: ready, newWords: newWords, why: why,
    live: function () { return live; },
    has: function (n) { return !!L[month(n)]; },
    name: function (n) { return NAMES[month(n == null ? live : n) - 1]; },
    next: function () { return live < 12 && ready(live + 1) ? live + 1 : 0; },
    yearDay: function (day) { return dayOffset(live) + (Math.floor(+day) || 1); },
    // the day of the week of a day of the live month: 'Monday' ... (a month's weekday1: 0 Sunday, 1 Monday ...; March's day 1 is a Monday)
    weekday: function (day) { var w = (L[live] && L[live].weekday1) || 0; return DAYNAMES[((w + (Math.floor(+day) || 1) - 1) % 7 + 7) % 7]; },
    money: function (n) { var V = (window.DATA && DATA.LEVEL) || {}; return V.money === 'yuan' ? (V.moneySign || '¥') + n : n + ' ' + (V.money || 'coins'); },
    dayOffset: dayOffset,
    NAMES: NAMES
  };
})();

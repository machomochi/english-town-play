/* What is in her bag today, from March to December: the story's things, the nine keepsakes, each world's money.
   The list, with every day: life/bag-things.js. The screen: ui/parts/bag.js, which asks here when window.Bag exists.
   Loaded with the later months (levels/later.js, SHARED): January and February have no story things and never need it.

   Everything goes by the date, so a month works even if its scenes never call this file: a thing is there on its day once she
   has met Daniel that evening (so a surprise of his is never in the bag before he gives it), and gone the morning after its
   last. The stolen bag of June is gone as soon as that day's three places are done. A scene calls in only to make it happen
   at that very moment:
     Bag.give(id)        someone hands it to her: it is in the bag now, and its picture flies to the bag button once the screen closes
     Bag.take(id)        she gives it away: gone now
     Bag.change(id)      a thing that changes today shows its new look now (the phone, the ticket stub, the form's stamps)
     Bag.stamp(id, how)  November, Pat's counter: 'keep' on a keepsake, 'back' on a thing that goes back (gone the next morning)
     Bag.hide(on)        June: true when the bag is stolen, false when she has the new one
     Bag.unpack()        December: the keepsakes are on her shelf now
     Bag.reads(id, fn)   what she can open and hear: fn() -> lines, each a text or [voice, text] (her script, her diary, the messages)
   A month writes its own things in `bag` in its level block, as plans/inventory.md shows ({id, from, out, morning, word or pic,
   name, line}): March to June do. They take the place of this list's rows for that month. Its days without a bag or without
   the photo are there too, the first and the last one: noBag: [1, 10], noPhoto: [1, 19] (June).

   Asking:
     Bag.has(id)         in her bag now (things, keepsakes, 'photo')
     Bag.on()            from March: the screen has the tabs Things and Keepsakes
     Bag.list()          the things now, today's newest first: { id, name, line, pic, word, reads, stamp, key }
     Bag.keeps()         the nine keepsakes: the same, with month, place and got
     Bag.photo()         her dad's photo: 'paper' (its white border), 'gone', or 'bare' (the border stayed with the children)
     Bag.hidden() .home() .away() .purse() .old()    no bag; keepsakes on the shelf; not on Old Street (April to November); this month's
                         coin picture; November's kinds of old money
     Bag.fresh()         keys she has not seen yet (a red dot on the button); Bag.seen() after she looked
     Bag.lines()         every line, for the recordings (tools/life-lines.js)
   Saves: S.things = { id: { g: given, t: taken, c: [look, when], s: [stamp, when] } }, made when missing, each with its date (422 = 22 April),
   so a month that starts again doesn't find things in the bag too early. S.bag stays what it was: her presents.
   Plain script, offline, no network. */
(function () {
  'use strict';
  var T = window.BagThings; if (!T) { return; }
  var READ = {}, TEST = !!window.TEST;
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function month() { var L = window.DATA && DATA.LEVEL; return (window.Levels && Levels.live ? Levels.live() : L && L.month) || 1; }
  function num(d) { return d[0] * 100 + d[1]; }
  function now() { var s = S(); return month() * 100 + (s ? s.day | 0 : 1); }
  function over(d, sure) { return now() > num(d) || (now() === num(d) && !!sure); }   // that day is over, or it is that day and `sure`
  // her three places are done; and after that, she has met Daniel (or she is home alone, or asleep)
  function done() { var s = S(); return !!s && (s.phase === 'nap' || s.phase === 'asleep'); }
  function met() { var s = S(), P = window.PickUp; return done() && (s.phase === 'asleep' || !!s.carry || !!(P && P.done && P.done(s))); }
  // has that day's thing happened by itself? That evening; or already that morning, for a thing she wakes up with
  function past(d, early) { return over(d, early || met()); }

  /* ---------- what the save remembers: only what a scene did ---------- */
  function all(make) {
    var s = S(); if (!s) { return {}; }
    if (!s.things || typeof s.things !== 'object' || Array.isArray(s.things)) { if (!make) { return {}; } s.things = {}; }
    return s.things;
  }
  function mem(id, make) {
    var a = all(make), m = a[id];
    if (m && typeof m === 'object') { return m; }
    if (!make) { return {}; }
    return (a[id] = {});
  }

  function since(d) { return !!d && now() >= d; }
  // A month that starts again goes back to its first day: what the first try wrote down belongs to days that are still to come, so it goes.
  function forget() {
    var a = all(), n = now();
    Object.keys(a).forEach(function (id) {
      var m = a[id]; if (!m || typeof m !== 'object') { return; }
      if (id === '_seen') { Object.keys(m).forEach(function (k) { if (m[k] > n) { delete m[k]; } }); return; }
      if (m.g > n) { delete m.g; } if (m.t > n) { delete m.t; } if (m.c && m.c[1] > n) { delete m.c; } if (m.s && m.s[1] > n) { delete m.s; }
    });
  }

  /* ---------- the rows: the year's list, and this month's own ---------- */
  function rows() {
    var own = window.DATA && DATA.LEVEL && DATA.LEVEL.bag, m = month(), list = T.THINGS;
    if (!Array.isArray(own) || !own.length) { return list; }
    list = list.filter(function (x) { return !(x.at[0] === m && x.out && x.out[0] === m); });
    own.forEach(function (r) {
      if (!r || !r.id || T.KEEPS.some(function (k) { return k.id === r.id; })) { return; }   // (its keepsake is already below)
      var i = list.findIndex(function (x) { return x.id === r.id; }), x = Object.assign({ name: r.id, line: '' }, i < 0 ? {} : list[i], r);
      x.at = r.from ? [m, r.from] : x.at || [m, 1]; x.out = typeof r.out === 'number' ? [m, r.out] : Array.isArray(x.out) ? x.out : [m, 31];
      if (r.morning) { x.early = true; } if (r.word && !r.pic) { x.pic = ''; }
      if (i < 0) { list.push(x); } else { list[i] = x; }
    });
    return list;
  }
  function find(id) { return rows().concat(T.KEEPS).filter(function (x) { return x.id === id; })[0] || null; }
  function isIn(x) {
    var m = mem(x.id);
    if (since(m.t) || !(since(m.g) || past(x.at, x.early))) { return false; }
    return !x.out || now() <= num(x.out);
  }
  function stampOf(x) {
    var s = mem(x.id).s; if (month() !== 11) { return ''; }
    return s && since(s[1]) ? s[0] : x.kept && over(x.kept, done()) ? 'keep' : x.back && over(x.out, done()) ? 'back' : '';
  }
  // the thing as she sees it today: its latest look, its picture, what can be read from it
  function view(x) {
    var v = { id: x.id, name: x.name, line: x.line, pic: x.pic, word: x.word }, n = 0, c = mem(x.id).c;
    c = c && since(c[1]) ? c[0] : 0;
    (x.looks || []).forEach(function (l, i) {
      if (!(i < c || past(l.at, l.early))) { return; }
      n = i + 1; if (l.pic || l.word) { v.pic = l.pic; v.word = l.word; } v.name = l.name || v.name; v.line = l.line || v.line;
    });
    v.pic = v.word && !v.pic ? '' : 'assets/bag/' + (v.pic || x.id) + '.png';
    // the short word on its card: "Lady Wei's pass" -> "pass", "my script" -> "script"
    v.short = v.name.replace(/^(?:my|our|his|her|an?|the|two|three|(?:[A-Z]\S* )*[A-Z]\S*'s) /, '');
    v.key = x.id + (n ? '#' + n : ''); v.stamp = stampOf(x);
    v.reads = readsOf(x); if (x.month) { v.month = x.month; v.place = x.place; }
    return v;
  }
  function readsOf(x) {
    var r = Array.isArray(x.reads) ? x.reads : READ[typeof x.reads === 'string' ? x.reads : x.id];
    if (typeof r === 'function') { try { r = r(); } catch (e) { r = null; } }
    return Array.isArray(r) && r.length ? r : null;
  }

  /* ---------- asking ---------- */
  function list() {
    return rows().filter(isIn).map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
      return (b.x.first ? 1 : 0) - (a.x.first ? 1 : 0) || (a.x.first ? a.i - b.i : num(b.x.at) - num(a.x.at) || a.i - b.i);
    }).map(function (o) { return view(o.x); });
  }
  function home() { return month() === 12 && (since(mem('_home').g) || past(T.HOME)); }
  function keeps() { return T.KEEPS.map(function (x) { var v = view(x); v.got = !home() && isIn(x); return v; }); }
  // the day it goes and the day it is back: this month's own first and last day without it, or else the list's
  function span(key, d) { var a = ((window.DATA && DATA.LEVEL) || {})[key], m = month(); return Array.isArray(a) ? [[m, a[0]], [m, a[1] + 1]] : d; }
  function hidden() { var h = mem('_hide'), d = span('noBag', T.HIDE); return !since(h.t) && !over(d[1], done()) && (since(h.g) || over(d[0], done())); }
  function photo() {
    var d = span('noPhoto', T.PHOTO); if (now() >= num(T.HOME)) { return 'paper'; }
    if (since(mem('photo').g) || over(d[1], done())) { return 'bare'; }
    return since(mem('_hide').g) || over(d[0], done()) ? 'gone' : 'paper';
  }
  function has(id) {
    if (id === 'photo') { return photo() !== 'gone'; }
    var x = find(id); return !!x && isIn(x) && !(x.month && home());
  }
  function on() { return month() >= 3; }
  function away() { return month() >= 4 && month() <= 11; }
  function purse() { return T.PURSE[month()] || 'coin'; }
  function old() { return month() === 11 ? T.OLD.filter(function (o) { return now() <= num(o.out); }).map(function (o) { return o.icon; }) : []; }
  function keys() { return on() ? list().concat(keeps().filter(function (k) { return k.got; })).map(function (v) { return v.key; }) : []; }
  function fresh() { forget(); var s = mem('_seen'); return keys().filter(function (k) { return !s[k]; }); }
  function seen() { var k = fresh(); if (!k.length) { return; } var s = mem('_seen', true); k.forEach(function (x) { s[x] = now(); }); save(); }

  /* ---------- a scene does something ---------- */
  function drawn() { if (window.BagScreen && BagScreen.refresh) { BagScreen.refresh(); } }
  function give(id) {
    if (id === 'photo') { mem(id, true).g = now(); save(); drawn(); return true; }
    var x = find(id); if (!x) { return false; }
    var m = mem(id, true), was = isIn(x); m.g = now(); delete m.t; save(); if (!was) { fly(view(x)); } drawn(); return true;
  }
  function take(id) { var x = find(id); if (!x) { return false; } mem(id, true).t = now(); save(); drawn(); return true; }
  // the look that belongs to today, or else the next one that is still to come
  function change(id) {
    var x = find(id), L = x && x.looks; if (!L) { return false; }
    var i = 0; while (i < L.length && num(L[i].at) < now()) { i++; }
    if (i >= L.length) { return false; }
    mem(id, true).c = [i + 1, now()]; save(); drawn(); return true;
  }
  function stamp(id, how) { var x = find(id); if (!x) { return false; } mem(id, true).s = [how === 'keep' ? 'keep' : 'back', now()]; save(); return true; }
  function hide(on) { var m = mem('_hide', true); if (on) { m.g = now(); delete m.t; } else { m.t = now(); } save(); drawn(); }
  function unpack() { mem('_home', true).g = now(); save(); drawn(); }

  /* ---------- "you got it": the picture flies to the bag button, and the button hops ---------- */
  var queue = [], flying = false;
  function fly(v) { if (TEST) { return; } queue.push(v); if (!flying) { flying = true; setTimeout(next, 120); } }
  function next() {
    if (!queue.length) { flying = false; return; }
    var e = window.ET; if (window.UI && (UI.isOpen || (e && e.G && e.G.busy))) { setTimeout(next, 200); return; }   // after the talk
    var v = queue.shift(), stage = document.querySelector('.stage'), btn = document.getElementById('b-bag'), src = v.pic || 'assets/cards/card-' + v.word + '.png';
    if (!stage || !btn || !btn.animate) { next(); return; }
    var im = document.createElement('img'); im.className = 'bag-fly'; im.alt = ''; im.src = src; stage.appendChild(im);
    var a = stage.getBoundingClientRect(), b = btn.getBoundingClientRect(), k = a.width / (stage.offsetWidth || a.width) || 1;
    var dx = (b.left + b.width / 2 - a.left - a.width / 2) / k, dy = (b.top + b.height / 2 - a.top - a.height * .42) / k;
    if (window.Snd && Snd.beep) { Snd.beep('star'); }
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    im.animate(still ? [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }] : [
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0, easing: 'ease-out' },
      { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .24 },
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .6, easing: 'ease-in' },
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.22)', opacity: 1 }
    ], { duration: 1500 }).onfinish = function () {
      im.remove(); btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop'); drawn(); setTimeout(next, 260);
    };
  }

  /* ---------- the month's coin picture, everywhere the game draws a coin ---------- */
  function money() {
    var I = window.Icons; if (!I) { return; }
    Object.assign(I.colours, T.COLOURS); Object.keys(T.GRIDS).forEach(function (k) { if (!I.grids[k]) { I.grids[k] = T.GRIDS[k]; } });
    var p = purse(); if (p === 'coin') { return; }
    I.grids.coin = T.GRIDS[p];
    var c = document.querySelector('.hud .co .et-ic'); if (c) { c.replaceWith(I.el('coin', 2)); }
  }
  (function wait(n) {
    if (typeof document === 'undefined' || !document.documentElement) { return; }   // (the voice list tool reads this file without a page)
    if (window.ET && ET.loaded) { money(); drawn(); } else { setTimeout(function () { wait(n + 1); }, n < 600 ? 100 : 500); }   // (the download can take minutes)
  })(0);

  /* ---------- the recordings ---------- */
  function lines() {
    var out = []; function add(t) { if (t && out.indexOf(t) < 0) { out.push(t); } }
    Object.keys(T.SAY).forEach(function (k) { add(T.SAY[k]); });
    T.THINGS.concat(T.KEEPS).forEach(function (x) {
      add(x.name); add(x.line); (x.looks || []).forEach(function (l) { add(l.name); add(l.line); });
      if (Array.isArray(x.reads)) { x.reads.forEach(add); }
    });
    return out;
  }

  window.Bag = { on: on, list: list, keeps: keeps, has: has, give: give, take: take, change: change, stamp: stamp, hide: hide, hidden: hidden, photo: photo,
    unpack: unpack, home: home, away: away, SAY: T.SAY, reads: function (id, fn) { READ[id] = fn; }, purse: purse, old: old, fresh: fresh, seen: seen, lines: lines };
})();

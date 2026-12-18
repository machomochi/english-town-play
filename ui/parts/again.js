/* Say it again, quicker (plans/research/README.md idea 9; 17 Dec): the 4/3/2 idea. Saying the same thing again with
   less time makes talk come out faster and smoother, and the speed stays when the talk is new (finding F4).

   Each shop's closing talk (main.js talk()) is kept: the questions it asked and how long she took. Two or more days
   later the same shop asks the very same questions again, with a time to beat: four fifths of her first time, then
   two thirds (never under 12 seconds). Her time counts only her own turns, not the time voices are talking, so a
   slow voice never costs her. Beating the time gives 2 coins and "Faster!"; missing it costs nothing. After the
   third run the next talk at that shop starts a new set.

   window.Again
     tasks(sh, list)    the talk's tasks: the stored set on a repeat day, else the list as it came
     start(sh, right)   timing begins; on a repeat a small clock panel goes at the top of the talk's right column.
                        Returns {end()}: a promise, called when the last task is done (times, coins, the "I can" tick)
     rec(shop)          the saved record, for the diary ("First time 58 s, best 31 s")
   Save: S.again = {shop: {ids: [...task ids], first: s, best: s, last: s, runs: 1..3, day}}; checked here.
   Plain script, offline, textContent only. */
(function () {
  'use strict';
  var RATIO = [1, 0.8, 0.66], MIN = 12, WAIT = 2;   // the time to beat on run 2 and 3, and days between runs
  var cur = null;
  function S() { return (window.ET && ET.S && ET.S()) || null; }
  function D() { return window.DATA || { SHOPS: {} }; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function shopId(sh) { var SH = D().SHOPS || {}; return Object.keys(SH).filter(function (k) { return SH[k] === sh; })[0] || null; }
  function all() {
    var s = S(); if (!s) { return {}; }
    if (!s.again || typeof s.again !== 'object' || Array.isArray(s.again)) { s.again = {}; }
    Object.keys(s.again).forEach(function (k) {
      var r = s.again[k];
      if (!r || !Array.isArray(r.ids) || !(r.first > 0) || !(r.runs >= 1)) { delete s.again[k]; }
    });
    return s.again;
  }
  function rec(id) { return all()[id] || null; }
  function target(r) { return r ? Math.max(MIN, Math.round(r.first * (RATIO[Math.min(r.runs, RATIO.length - 1)]))) : 0; }

  function tasks(sh, list) {
    var s = S(), id = shopId(sh); cur = null;
    if (!s || !id || !list || !list.length) { return list; }
    var r = rec(id), hasDay = list.some(function (t) { return t.day; });
    if (r && r.runs < 3 && s.day - r.day >= WAIT && !hasDay) {
      var byId = {}; (sh.talk || []).forEach(function (t) { byId[t.id] = t; });
      var same = r.ids.map(function (k) { return byId[k]; });
      if (same.every(function (t) { return t && (!t.needs || (s.known || {})[t.needs]); })) {
        cur = { id: id, mode: 'again', r: r, goal: target(r) };
        return same;
      }
    }
    var fresh = !r || r.runs >= 3 || s.day - r.day > 9;   // a set left alone for over a week starts again too
    cur = { id: id, mode: fresh && !hasDay ? 'first' : 'none', ids: list.map(function (t) { return t.id; }) };
    return list;
  }

  // Her time: the clock runs, minus every moment a voice is talking (Snd.say is wrapped for the talk only).
  function start(sh, right) {
    var c = cur, t0 = now(), spoken = 0, open = 0, since = 0, timer = null, panel = null, fill = null, num = null;
    var Snd0 = window.Snd, say0 = Snd0 && Snd0.say;
    if (Snd0 && say0) {
      Snd0.say = function () {
        if (open++ === 0) { since = now(); }
        var done = function () { if (--open === 0) { spoken += now() - since; } };
        var p; try { p = say0.apply(Snd0, arguments); } catch (e) { done(); throw e; }
        if (p && p.then) { p.then(done, done); } else { done(); }
        return p;
      };
    }
    function secs() { return Math.max(1, Math.round((now() - t0 - spoken - (open ? now() - since : 0)) / 1000)); }
    if (c && c.mode === 'again' && right) {
      panel = h('div', 'ag-panel');
      var top = h('div', 'ag-top', null, panel);
      if (window.Icons && Icons.el) { top.appendChild(Icons.el('clock', 1)); }
      h('span', 'ag-say', 'Say it again, faster!', top);
      var bar = h('div', 'ag-bar', null, panel); fill = h('span', 'ag-fill', null, bar);
      var row = h('div', 'ag-row', null, panel);
      num = h('span', 'ag-now', '0 s', row);
      h('span', 'ag-goal', 'Beat ' + c.goal + ' s', row);
      right.insertBefore(panel, right.firstChild);
      timer = setInterval(function () {
        var t = secs(); num.textContent = t + ' s';
        fill.style.width = Math.min(100, 100 * t / c.goal) + '%';
        panel.classList.toggle('late', t > c.goal);
      }, 250);
    }
    function end() {
      if (timer) { clearInterval(timer); timer = null; }
      if (Snd0 && say0) { Snd0.say = say0; }
      var t = secs(), s = S(), out = Promise.resolve();
      if (c && s && window.ICan && ICan.tick) { ICan.tick(c.id); }
      if (!c || !s || c.mode === 'none') { save(); return out; }
      var A = all();
      if (c.mode === 'first') { A[c.id] = { ids: c.ids, first: t, best: t, last: t, runs: 1, day: s.day }; save(); return out; }
      var r = c.r, beat = t <= c.goal;
      r.runs++; r.day = s.day; r.last = t; if (t < r.best) { r.best = t; }
      if (beat) { s.coins = (s.coins || 0) + 2; if (window.Snd && Snd.beep) { Snd.beep('star'); } }
      save();
      if (panel) {
        panel.classList.remove('late'); panel.classList.add(beat ? 'won' : 'done');
        panel.querySelector('.ag-say').textContent = beat ? 'Faster! +2 coins' : 'Good! Next time, faster.';
        num.textContent = t + ' s';
        panel.querySelector('.ag-goal').textContent = 'First time ' + r.first + ' s';
        out = new Promise(function (res) { setTimeout(res, 1800); });
      }
      return out;
    }
    return { end: end, mode: c ? c.mode : 'none', goal: c && c.goal };
  }

  window.Again = { tasks: tasks, start: start, rec: rec, target: target };
})();

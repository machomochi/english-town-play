/* The "I can" list (plans/research/README.md idea 9; 17 Dec): what she can now do in English, in plain sentences
   ("I can order a drink and a cake."), ticked the day she first finishes that shop's closing talk. Seeing real
   progress as things she can do keeps adults going (finding F9). Sentences in curriculum/ican.csv ->
   game/levels/ican.js (window.I_CAN).

   window.ICan
     tick(shop)   called by ui/parts/again.js when a closing talk is done; the first time keeps the day
     done()       {shop: day}
   The diary gets an "I can" page (Diary.page): every ticked sentence with a speaker button that plays one line she
   says there ("Coffee, please."), and her times for "Say it again, faster" when she has them. Shown once one is ticked.
   Save: S.ican = {shop: day}; checked here. Plain script, offline, textContent only. */
(function () {
  'use strict';
  function S() { return (window.ET && ET.S && ET.S()) || null; }
  function list() { return Array.isArray(window.I_CAN) ? window.I_CAN : []; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function done() {
    var s = S(); if (!s) { return {}; }
    if (!s.ican || typeof s.ican !== 'object' || Array.isArray(s.ican)) { s.ican = {}; }
    Object.keys(s.ican).forEach(function (k) { if (!(s.ican[k] >= 1)) { delete s.ican[k]; } });
    return s.ican;
  }
  function tick(shop) {
    var s = S(); if (!s || !shop) { return; }
    var d = done(); if (!d[shop] && list().some(function (r) { return r.shop === shop; })) { d[shop] = s.day || 1; }
  }
  function say(t) { if (window.Snd && Snd.say) { Snd.say(t, 'nar'); } }
  function row(parent, r, d) {
    var w = h('div', 'ic-row', null, parent);
    var b = window.UIKit ? UIKit.button({ icon: 'speaker', kind: 'navy' }) : h('button', null, 'Listen');
    b.classList.add('ic-hear'); b.title = r.line; b.setAttribute('aria-label', 'Listen: ' + r.line);
    b.addEventListener('click', function () { say(r.can); });
    w.appendChild(b);
    var tx = h('div', 'ic-tx', null, w);
    h('div', 'ic-can', r.can, tx);
    var ex = h('button', 'ic-line', '"' + r.line + '"', tx); ex.type = 'button';
    ex.addEventListener('click', function () { say(r.line); });
    var ag = window.Again && Again.rec ? Again.rec(r.shop) : null;
    if (ag && ag.runs > 1) { h('div', 'ic-time', 'First time ' + ag.first + ' s, best ' + ag.best + ' s', tx); }
    return w;
  }
  function page(left, right) {
    var d = done(), s = S() || {}, rows = list().filter(function (r) { return d[r.shop]; });
    rows.sort(function (a, b) { return d[a.shop] - d[b.shop]; });
    var half = Math.ceil(rows.length / 2);
    h('div', 'dy-sub', 'I can · ' + rows.length + ' of ' + list().filter(function (r) { return r.month <= (s.month || 1); }).length, left);
    var L = h('div', 'ic-list', null, left), R = null;
    rows.forEach(function (r, i) {
      if (i === half && rows.length > 3) { h('div', 'dy-sub', '\u00a0', right); R = h('div', 'ic-list', null, right); }
      row(R || L, r, d);
    });
    if (rows.length <= 3) { h('div', 'dy-sub', 'Next', right); h('div', 'ic-next', 'Talk to people in town. Each new talk adds a line here.', right); }
  }
  function show(s) { var d = (s && s.ican) || {}; return Object.keys(d).length > 0; }
  if (window.Diary && Diary.page) { Diary.page({ id: 'ican', label: 'I can', icon: 'tick', draw: page, show: show }); }
  window.ICan = { tick: tick, done: done };
})();

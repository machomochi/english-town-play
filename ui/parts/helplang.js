/* EnglishTown help language (Daniel, 17-18 Dec: "Chinese is default"; more languages will come later).
   The help language puts a small line in that language under what people say to her (dialogue panel, lesson panel),
   under the objective and in the nightly pick-up. Her own answers stay English only: those are what she learns.
   Saved in the save as S.lang (an id below). A new save starts in Chinese; Settings has the switch.
   A month that sets `level: {help: 'off'}` shows no help lines at all (from May on: plans/subtitle-fade-plan.md).

   To add a language later: add an entry to LANGS (id, the name in its own words, the table of translations), make the
   table the same way as GOALS_ZH (curriculum/goals-zh.csv -> game/levels/goals-zh.js: English line -> translation,
   {name} filled the same way), and bundle a font that has its letters. Nothing else changes.

   HelpLang.lang()          the id in use ('zh' by default)
   HelpLang.set(id)         switch (saves S.lang, sets <html data-lang>)
   HelpLang.text(en)        the translation of an English line in the help language, or '' (none, or English only)
   HelpLang.under(el, en)   puts that translation in a .help-line right after el (or hides it); returns the element */
(function () {
  'use strict';
  var LANGS = [
    { id: 'zh', en: 'Chinese', font: 'zh', table: function () { return window.GOALS_ZH; } },
    { id: 'en', en: 'English only', table: function () { return null; } }
  ];
  // a language is named in its own words (Chinese only lives in curriculum/goals-zh.csv: the row "Chinese" gives its name)
  LANGS.forEach(function (l) { Object.defineProperty(l, 'name', { get: function () { var Z = window.GOALS_ZH; return (Z && Z[l.en] && l.id !== 'en') ? Z[l.en] : l.en; } }); });
  var DEF = 'zh', SAVE = 'englishtown.save.v1';
  function byId(id) { for (var i = 0; i < LANGS.length; i++) { if (LANGS[i].id === id) { return LANGS[i]; } } return null; }
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function lang() {
    var a = document.documentElement.getAttribute('data-lang'), s = S();
    if (byId(a)) { return a; }
    if (s && byId(s.lang)) { return s.lang; }
    return DEF;
  }
  function set(id) {
    if (!byId(id)) { return; }
    document.documentElement.setAttribute('data-lang', id);
    var s = S(); if (s) { s.lang = id; }
    try { var j = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (j && typeof j === 'object' && j.v === 1) { j.lang = id; localStorage.setItem(SAVE, JSON.stringify(j)); } } catch (e) {}
    zre = {};
  }
  function plain(t) { return String(t == null ? '' : t).replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  // keys with {name} match any name ("Answer {name}." matches "Answer Ben."); a row for the name itself gives its translation
  var zre = {};
  function text(en) {
    if (window.DATA && DATA.LEVEL && DATA.LEVEL.help === 'off') { return ''; }   // from May on: English only (plans/subtitle-fade-plan.md)
    var L = byId(lang()), Z = L && L.table();
    if (!Z || en == null || typeof en !== 'string') { return ''; }
    var t = plain(en);
    if (!t) { return ''; }
    if (Z[t]) { return Z[t]; }
    // the line with her name in it: the table keeps {name}
    var s = S(), nm = s && s.name;
    if (nm && t.indexOf(nm) >= 0) { var k = t.split(nm).join('{name}'); if (Z[k]) { return Z[k].replace(/\{name\}/g, nm); } }
    // a key with gaps ({name}, {w}, {give} ...) matches any words there; the translation gets the same words back (an English
    // word stays English inside the Chinese, so she sees it), or the table's own row for a name ("Uncle Wong" -> "Wong叔叔")
    if (!zre[L.id]) {
      zre[L.id] = Object.keys(Z).filter(function (k) { return /\{\w+\}/.test(k); }).map(function (k) {
        var names = [], re = k.split(/\{(\w+)\}/).map(function (p, i) { if (i % 2) { names.push(p); return '(.+?)'; } return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
        return { re: new RegExp('^' + re + '$'), names: names, tr: Z[k], fixed: k.replace(/\{\w+\}/g, '').length };
      }).sort(function (a, b) { return b.fixed - a.fixed; });   // the key with the most words of its own first: "Here's your {give}, love." before "Here's your {give}."
    }
    var list = zre[L.id];
    for (var i = 0; i < list.length; i++) {
      var m = t.match(list[i].re); if (!m) { continue; }
      var got = {}; list[i].names.forEach(function (n, j) { got[n] = m[j + 1]; });
      return list[i].tr.replace(/\{(\w+)\}/g, function (a, n) { var v = got[n]; return v == null ? a : (Z[v] || v); });
    }
    return '';
  }
  // the pixel font is drawn 12 px tall: a whole number of screen pixels per font pixel, near 90% of the English line and at least 16 px where the screen allows (text check, 18 Dec: 12 px was too small on phones),
  // never under 12 px (the same rule as the objective and the pick-up)
  function px(ref) {
    var dpr = window.devicePixelRatio || 1, f = ref ? parseFloat(getComputedStyle(ref).fontSize) || 16 : 16, want = Math.max(16, f * 0.9), best = 12, off = 9;
    for (var k = 1; k <= 8; k++) { var p = k * 12 / dpr, o = Math.abs(p - want) / want; if (p >= 11.9 && o < off) { off = o; best = p; } }
    return best;
  }
  function under(el, en) {
    if (!el || !el.parentNode) { return null; }
    var z = el.nextElementSibling && el.nextElementSibling.classList.contains('help-line') ? el.nextElementSibling : null;
    var t = text(en);
    if (!t) { if (z) { z.style.display = 'none'; z.textContent = ''; } return z; }
    if (!z) { z = document.createElement('div'); z.className = 'help-line'; el.parentNode.insertBefore(z, el.nextSibling); }
    var L = byId(lang());
    z.lang = L.id === 'zh' ? 'zh-Hans' : L.id;
    z.dataset.font = L.font || '';
    z.textContent = t; z.style.display = '';
    z.style.fontSize = px(el) + 'px';
    return z;
  }
  window.HelpLang = { LANGS: LANGS, DEFAULT: DEF, lang: lang, set: set, text: text, under: under, ids: function () { return LANGS.map(function (l) { return l.id; }); } };
})();

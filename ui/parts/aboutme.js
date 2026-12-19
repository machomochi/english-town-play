/* About me (plans/research/what-makes-it-great.md idea 4; research README idea 5; 17 Dec): her own life in the
   sentences. Her answers live in the save (S.me) and the people of the town ask about them: Ben asks her favourite
   drink, May her favourite fruit, Coco her favourite colour, Auntie Fong which animal she likes (curriculum/aboutme.csv
   -> game/levels/aboutme.js). The first time, any picture she picks becomes her answer; after that the question
   comes back on later days and she answers with her own sentence (formats/me.js).

   window.AboutMe
     turn(shop, info)  the About me turn for a visit, or null. formats/lessons.js asks once per visit. At most one a
                       visit, from day 2 (day 1 stays short and sure), and a slot at most once every 3 days.
     get(slot), set(slot, id), form(slot, id) ("apples" in "I like apples."), choices(slot, n), reply(slot, id)
   The diary gets a "Me" page (Diary.page): her name, where she is from, and every answer as a sentence she can
   hear, with Change to pick again (filled in once with Daniel beside her, as the research suggests).
   Save: S.me = {drink: 'tea', ..., city: '', at: {slot: day asked}}; checked here, so old or broken saves are fine.
   Plain script, offline, textContent only. Needs levels/aboutme.js; formats/me.js asks the questions. */
(function () {
  'use strict';
  var GAP = 3;   // days before the same slot is asked again
  function M() { return window.ABOUT_ME || { slots: {} }; }
  function D() { return window.DATA || { WORDS: {} }; }
  function S() { return (window.ET && ET.S && ET.S()) || null; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }

  function me() {
    var s = S(); if (!s) { return { at: {} }; }
    var m = s.me; if (!m || typeof m !== 'object' || Array.isArray(m)) { m = s.me = {}; }
    if (!m.at || typeof m.at !== 'object' || Array.isArray(m.at)) { m.at = {}; }
    Object.keys(M().slots).forEach(function (k) { if (m[k] != null && M().slots[k].words.indexOf(m[k]) < 0) { delete m[k]; } });
    m.city = typeof m.city === 'string' ? m.city.replace(/[<>]/g, '').trim().slice(0, 24) : '';
    return m;
  }
  function slotOf(k) { return M().slots[k] || null; }
  function get(k) { return slotOf(k) ? me()[k] || null : null; }
  function set(k, id) { var sl = slotOf(k); if (!sl || sl.words.indexOf(id) < 0) { return; } me()[k] = id; save(); }
  function form(k, id) { var sl = slotOf(k); return (sl && sl.like[id]) || ((D().WORDS[id] || {}).t) || id; }
  // the words to show: words she knows first, then the rest in the list's order; only words with a picture card
  function choices(k, n) {
    var sl = slotOf(k); if (!sl) { return []; }
    var W = D().WORDS, known = (S() || {}).known || {};
    var ok = sl.words.filter(function (id) { return W[id] && W[id].pic !== false; });
    return ok.filter(function (id) { return known[id]; }).concat(ok.filter(function (id) { return !known[id]; })).slice(0, n || 6);
  }
  var REPLIES = ['Me too!', 'Oh, nice!', 'Good choice!'];
  // she says "I don't know.": the person helps with two to choose from (Daniel, 19 Dec; formats/me.js)
  var DUNNO = { drink: "That's okay! Coffee or tea?", food: "That's okay! Noodles or rice?", fruit: "That's okay! Apples or bananas?", colour: "That's okay! Do you like red or blue?", animal: "That's okay! Cats or dogs?" };
  function dunno(k) { return DUNNO[k] || "That's okay! Take your time."; }
  function reply(k, id) { var n = 0; String(id).split('').forEach(function (c) { n += c.charCodeAt(0); }); return REPLIES[n % REPLIES.length]; }

  // One question a visit at most: the first of this place's slots not asked in the last GAP days.
  function turn(shop, info) {
    var s = S(); info = info || {};
    var day = +info.day || (s && s.day) || 1;
    if (!s || day < 2) { return null; }
    var m = me(), out = null;
    Object.keys(M().slots).some(function (k) {
      var sl = M().slots[k], ask = sl.asks[shop];
      if (!ask || (m.at[k] && day - m.at[k] < GAP) || choices(k, 2).length < 2) { return false; }
      out = { id: 'me-' + k, format: 'me', slot: k, ask: ask, goal: m[k] ? 'Tell {name} what you like.' : 'Tell {name} your favourite.' };
      // her own answer counts as a review of the word, unless the word is already mastered (mastered words leave the reviews)
      if (m[k] && !(window.Memory && Memory.mastered && Memory.mastered(m[k]))) { out.review = m[k]; }
      m.at[k] = day;
      return true;
    });
    return out;
  }

  /* ---------- the diary's "Me" page ---------- */
  function say(t) { if (window.Snd) { Snd.say(t, 'nar'); } }
  function line(parent, text, onChange) {
    var row = h('div', 'me-row', null, parent);
    var b = window.UIKit ? UIKit.button({ icon: 'speaker', kind: 'navy' }) : h('button', null, 'Listen');
    b.classList.add('me-hear'); b.addEventListener('click', function () { say(text); }); row.appendChild(b);
    h('span', 'me-line', text, row);
    if (onChange) { var c = window.UIKit ? UIKit.button({ label: 'Change' }) : h('button', null, 'Change'); c.classList.add('me-change'); c.addEventListener('click', onChange); row.appendChild(c); }
    return row;
  }
  function page(left, right) {
    var s = S() || {}, m = me(), W = D().WORDS;
    h('div', 'dy-sub', 'About me', left);
    if (s.name) { line(left, 'My name is ' + s.name + '.'); }
    var cityRow = h('div', 'me-row', null, left);
    h('span', 'me-line', "I'm from", cityRow);
    var inp = h('input', 'me-city', null, cityRow); inp.maxLength = 24; inp.autocomplete = 'off'; inp.spellcheck = false; inp.value = m.city; inp.placeholder = 'your city';
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { inp.blur(); } });
    inp.addEventListener('change', function () { me().city = inp.value.replace(/[<>]/g, '').trim().slice(0, 24); save(); });
    if (m.city) { var hb = window.UIKit ? UIKit.button({ icon: 'speaker', kind: 'navy' }) : h('button', null, 'Listen'); hb.classList.add('me-hear'); hb.addEventListener('click', function () { say("I'm from " + me().city + '.'); }); cityRow.insertBefore(hb, cityRow.firstChild); }
    h('div', 'dy-sub', 'I like', right);
    var list = h('div', 'me-list', null, right);
    var some = false;
    Object.keys(M().slots).forEach(function (k) {
      var id = m[k];
      if (!id) { return; }   // a slot she hasn't answered yet stays off the page until someone in town asks her
      some = true;
      line(list, 'I like ' + form(k, id) + '.', function () { pickAgain(k, left, right); });
    });
    if (!some) { h('div', 'me-row me-off', 'People in town will ask you.', list); }
    function pickAgain(k, l, r) {
      r.textContent = ''; h('div', 'dy-sub', 'What do you like best?', r);
      var wrap = h('div', 'me-pick', null, r);
      choices(k, 10).forEach(function (id) {
        var b = h('button', 'et-panel et-card me-card', null, wrap); b.type = 'button';
        if (window.Formats) { Formats.picInto(id, h('span', 'et-pic', null, b)); }
        h('span', 'et-word', W[id].t, b);
        b.addEventListener('click', function () { set(k, id); say('I like ' + form(k, id) + '.'); l.textContent = ''; r.textContent = ''; page(l, r); });
      });
    }
  }
  if (window.Diary && Diary.page) { Diary.page({ id: 'me', label: 'Me', icon: 'person', draw: page }); }

  // Every line this file and formats/me.js can say, for the voice builder (game/tools/research-lines.js).
  function lines() {
    var out = [], sl = M().slots;
    Object.keys(sl).forEach(function (k) {
      Object.keys(sl[k].asks).forEach(function (shop) {
        var v = ((D().SHOPS || {})[shop] || {}).voice; if (!v) { return; }
        out.push([v, sl[k].asks[shop]]); REPLIES.forEach(function (r) { out.push([v, r]); });
        out.push([v, dunno(k)]); out.push([v, "No, no, I'm not selling it! What do you like?"]); out.push([v, 'Really? Are you sure?']);
      });
      sl[k].words.forEach(function (id) { out.push(['nar', 'I like ' + form(k, id) + '.']); });
    });
    return out;
  }

  window.AboutMe = { turn: turn, get: get, set: set, form: form, choices: choices, reply: reply, dunno: dunno, lines: lines, state: me };
})();

/* Sound stickers (plans/research/reading-english-sounds.md, ideas 2 and 3; research README idea 10; 17 Dec).
   She reads pinyin, so she reads English letters with pinyin sounds. The few letter patterns where pinyin gives a
   wrong answer, or none (a_e in cake, ou in mouth, ai in rain, u in bus, x in six, th, kn, wh...), are coloured
   inside the new word's card, with a small sticker beside it. Tapping the sticker says the word (on the diary's Sounds
   page: three words that share the sound), so she hears it before she has to read it. Patterns pinyin already gets right (sh, b, m)
   get nothing. No phonics lessons: it all lives inside words she is learning anyway (idea 6).

   Hear first, then see (idea 3): on a new word's card the written word fades in a beat after the voice starts.

   window.Sounds
     word(el, id, o)   fills el with the word's text, its pattern letters marked, and the sticker. Returns false when
                       the word has no pattern (the caller writes the plain word). o: {late: fade the word in,
                       voice: who says the examples}
     play(sid, first)  says the word she is looking at (first), or without it the pattern's three example words
     met()             {patternId: day first met}, from the save (S.sounds)
   The diary gets a "Sounds" page (Diary.page): the stickers she has met, each with three words to tap, and the rest
   as outlines "still to find" (a small, finite collection).
   Content: curriculum/sounds.csv -> game/levels/sounds.js (curriculum/build-extras.js). Save: S.sounds = {id: day}.
   Plain script, offline, textContent only. Loads after ui/parts/diary.js and levels/sounds.js. */
(function () {
  'use strict';
  function L() { return window.SOUND_STICKERS || { list: [], byWord: {} }; }
  function D() { return window.DATA || { WORDS: {} }; }
  function S() { return (window.ET && ET.S && ET.S()) || null; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function pat(sid) { return L().list.filter(function (p) { return p.id === sid; })[0] || null; }

  function met() {
    var s = S(); if (!s) { return {}; }
    if (!s.sounds || typeof s.sounds !== 'object' || Array.isArray(s.sounds)) { s.sounds = {}; }
    for (var k in s.sounds) { if (!pat(k) || !Number.isFinite(s.sounds[k])) { delete s.sounds[k]; } }
    return s.sounds;
  }
  function meet(sid) { var s = S(), m = met(); if (!s || m[sid]) { return; } m[sid] = s.day | 0 || 1; try { if (ET.save) { ET.save(); } } catch (e) {} }

  // The example words: the one she is looking at, then words she knows, then any others of the pattern.
  function examples(sid, first, n) {
    var p = pat(sid); if (!p) { return []; }
    var known = (S() || {}).known || {}, W = D().WORDS;
    var ids = p.words.filter(function (id) { return W[id]; });
    var out = first && ids.indexOf(first) >= 0 ? [first] : [];
    ids.filter(function (id) { return known[id] && out.indexOf(id) < 0; }).forEach(function (id) { out.push(id); });
    ids.forEach(function (id) { if (out.indexOf(id) < 0) { out.push(id); } });
    return out.slice(0, n || 3);
  }
  // On a word's card the speaker says only that word (Daniel's playtest, 18 Dec: tapping it on "rice" said "rice...
  // white... five", which sounded like a mistake). The diary's Sounds page (no first word) still says three examples.
  function play(sid, first, voice) {
    var W = D().WORDS, list = (first && W[first] ? [first] : examples(sid, first, 3)).map(function (id) { return W[id].t; });
    meet(sid);
    if (!window.Snd || !list.length) { return Promise.resolve(); }
    return Snd.seq(list, voice || 'nar');
  }

  // The word's letters, with the pattern's letters in their own colour.
  function letters(el, id) {
    var w = D().WORDS[id], info = L().byWord[id]; if (!w) { return; }
    var t = w.t, marks = info ? info.marks : [], at = 0;
    marks.forEach(function (m) {
      if (m[0] > at) { h('span', null, t.slice(at, m[0]), el); }
      h('b', 'snd-mark', t.slice(m[0], m[1]), el);
      at = m[1];
    });
    if (at < t.length) { h('span', null, t.slice(at), el); }
  }
  function sticker(sid, id, voice, parent) {
    var p = pat(sid), st = h('span', 'snd-sticker', null, parent);
    st.setAttribute('role', 'button'); st.tabIndex = 0; st.title = 'Listen: ' + p.letters;
    if (window.Icons) { st.appendChild(Icons.el('speaker', 1)); }
    h('span', 'snd-let', p.letters, st);
    var go = function (e) { if (e) { e.stopPropagation(); e.preventDefault(); } st.classList.add('on'); play(sid, id, voice).then(function () { st.classList.remove('on'); }); };
    st.addEventListener('click', go);
    st.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { go(e); } });
    return st;
  }
  function word(el, id, o) {
    o = o || {};
    var info = L().byWord[id]; if (!info || !D().WORDS[id] || !pat(info.s)) { return false; }
    var span = h('span', 'snd-word' + (o.late ? ' snd-late' : ''), null, el);
    letters(span, id);
    sticker(info.s, id, o.voice, el);
    meet(info.s);
    return true;
  }

  /* ---------- the diary's "Sounds" page ---------- */
  function page(left, right) {
    var list = L().list, m = met(), W = D().WORDS, known = (S() || {}).known || {};
    var have = list.filter(function (p) { return m[p.id]; }), rest = list.filter(function (p) { return !m[p.id]; });
    h('div', 'dy-sub', 'Sounds · ' + have.length + ' of ' + list.length, left);
    var box = h('div', 'snd-list', null, left);
    if (!have.length) { h('div', 'dy-note', 'Your first sticker comes with a new word.', box); }
    have.forEach(function (p) {
      var row = h('div', 'snd-row', null, box);
      var st = sticker(p.id, null, 'nar', row); st.classList.add('big');
      var ex = h('span', 'snd-ex', null, row);
      examples(p.id, null, 3).forEach(function (id, k) {
        if (k) { ex.appendChild(document.createTextNode('  ')); }
        var w = h('span', 'snd-w' + (known[id] ? '' : ' new'), null, ex); letters(w, id);
        w.addEventListener('click', function () { if (window.Snd) { Snd.say(W[id].t, 'nar'); } });
      });
    });
    h('div', 'dy-sub', 'Still to find', right);
    var chips = h('div', 'snd-chips', null, right);
    rest.forEach(function (p) { h('span', 'snd-let big', p.letters, chips); });
  }
  if (window.Diary && Diary.page) { Diary.page({ id: 'sounds', label: 'Sounds', icon: 'speaker', draw: page }); }

  window.Sounds = { word: word, play: play, met: met, examples: examples };
})();

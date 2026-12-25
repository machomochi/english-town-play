/* Answer from memory (plans/lessons-plan.md, Pass 3; Daniel, 16 Dec: "do not give her the option of what the answer is
   unless she needs a hint"). One gate in front of every lesson question: Formats.choose() runs this first, from the
   level's recall day on (DATA.LEVEL.recall.from; January: day 2), and builds today's choices only when it says so.

   What she sees: no choices. Where her reply list or the picture cards would stand there is one paper strip,
   "Your turn", with Write it and Hint. The big red mic under the speaker (formats/mic.js) is the main way to answer.
     - right (said or written): her line as her own bubble with the tick; the format goes on as after a right pick;
     - wrong, or said and not understood: the speaker's head shake, "Sorry?" and the line again, slowly;
     - Hint, or two tries (one for a word she has never got right, the first time it is asked): the three choices,
       exactly as before. Right after that is "helped" (js/core/memory.js: the word does not climb, nor drop a step).
   What counts as right: the hidden choices are matched by voice the way the mic matches today; grammar-slip choices
   ("A apple, please.") are never judged by voice. Written: capitals, punctuation and spaces don't matter, one slip in a
   word of five letters or more is fine; a turn with a tested word is right when her line has that word and none of the
   turn's other words ("tea" for "Tea, please."); a fixed reply must be the reply, an everyday twin of it (TWINS) or one
   of the row's `accept` alternates (curriculum/lines.csv).

   Formats.recall(sc, opts, o) -> Promise<{ right, first, how: 'say'|'write'|'hint'|'misses', opened }>
   Formats.recall.on(o)       -> true when this question is asked from memory (o.any, o.recall === false, ?recall=0: no)
   o: as Formats.choose, plus word (the tested word id), one (a one-word answer: line, listen, quiz, teach),
      accept (the row's alternates), replayed (onWrong already plays the line again, slowly), name (the person).
   Playthrough contract (CLAUDE.md): Write it is [data-write-open], the write line [data-write], its OK [data-send],
   the Hint [data-hint]; UI.answer is the right choice's key and UI.write the text to write. ?test=1 keeps all of it.
   Plain script, no network, textContent only. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var h = F.h, TEST = !!window.TEST, box = document.getElementById('box');
  var asked = {};   // words asked from memory this session ("day:id"), for the one-miss rule of a brand-new word

  function today() { try { return (window.ET && ET.S && +ET.S().day) || 1; } catch (e) { return 1; } }
  function on(o) {
    o = o || {};
    if (o.any || o.recall === false) { return false; }
    if (/[?&]recall=0\b/.test(location.search)) { return false; }
    var L = (window.DATA && DATA.LEVEL) || {}, from = L.recall && +L.recall.from;
    return !!from && today() >= from;
  }

  /* ---------- what she wrote or said, made comparable ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\*/g, '').replace(/[’`]/g, "'")
      .replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // Everyday twins: the same reply said another common way. One small table, on both sides of the comparison.
  var TWINS = [
    [/\b(thank you very much|thank you so much|thanks a lot|thank you|thank u|thanks|thx)\b/g, 'thanks'],
    [/\b(hello|hiya|hey|hi)\b/g, 'hello'],
    [/\b(all right|alright|okay|o k|ok)\b/g, 'ok'],
    [/\b(yeah|yep|yup|yes)\b/g, 'yes'],
    [/\b(goodbye|good bye|bye bye|bye)\b/g, 'bye'],
    [/\bgoodnight\b/g, 'good night'], [/\bgoodmorning\b/g, 'good morning'],
    [/\bi'm\b/g, 'i am'], [/\bit's\b/g, 'it is'], [/\bi'd\b/g, 'i would'], [/\bdon't\b/g, 'do not'], [/\bthat's\b/g, 'that is'], [/\bwhat's\b/g, 'what is'],
    // every other short form is its long form too: "They are the same." for "They're the same." (October's reader, 24 Dec); don't and its family also without the '
    [/\b(he|she|there|here|who|where|how)'s\b/g, '$1 is'], [/\b(you|we|they)'re\b/g, '$1 are'], [/\b(i|you|he|she|it|we|they)'ll\b/g, '$1 will'],
    [/\b(i|you|we|they)'ve\b/g, '$1 have'], [/\b(you|he|she|we|they)'d\b/g, '$1 would'], [/\blet's\b/g, 'let us'],
    [/\bcan'?t\b|\bcannot\b/g, 'can not'], [/\bwon'?t\b/g, 'will not'], [/\bdont\b/g, 'do not'],
    [/\b(is|are|was|were|does|did|has|have|had|could|would|should|must)n'?t\b/g, '$1 not']
  ];
  function canon(s, name) {
    var t = norm(s);
    TWINS.forEach(function (p) { t = t.replace(p[0], p[1]); });
    t = t.replace(/'/g, '').replace(/\bim\b/g, 'i am').replace(/\bplease\b/g, ' ');
    norm(name).split(' ').forEach(function (n) { if (n.length > 1) { t = t.replace(new RegExp('\\b' + n + '\\b', 'g'), ' '); } });
    return t.replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev, row = [];
    if (!m || !n) { return Math.max(m, n); }
    for (j = 0; j <= n; j++) { row[j] = j; }
    for (i = 1; i <= m; i++) { prev = row[0]; row[0] = i; for (j = 1; j <= n; j++) { var t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
    return row[n];
  }
  // one slip is forgiven in a word of five letters or more (say.js's rule): "banan" is not "banana" ... "bananna" is
  function close(a, b) { return a === b || (b.length >= 5 && lev(a, b) <= 1); }
  // two sentences are the same when every word is, each with the one-slip rule
  function same(a, b) {
    var x = a.split(' '), y = b.split(' ');
    if (!a || !b || x.length !== y.length) { return false; }
    for (var i = 0; i < x.length; i++) { if (!close(x[i], y[i])) { return false; } }
    return true;
  }
  // a word (id) inside what she wrote: alone, in a sentence, plural, or with one slip when it is long
  function hasWord(text, id) {
    var t = norm(F.wt(id)), s = ' ' + norm(text) + ' ';
    if (!t) { return false; }
    if (s.indexOf(' ' + t + ' ') >= 0 || s.indexOf(' ' + t + 's ') >= 0 || s.indexOf(' ' + t + 'es ') >= 0) { return true; }
    if (t.indexOf(' ') >= 0) { return s.replace(/ /g, '').indexOf(t.replace(/ /g, '')) >= 0; }
    if (t.length < 5) { return false; }
    return s.trim().split(' ').some(function (w) { return close(w, t) || close(w.replace(/s$/, ''), t); });
  }
  F.recallMatch = { norm: norm, canon: canon, same: same, hasWord: hasWord };

  function recall(sc, opts, o) {
    o = o || {};
    var ctx = o.ctx || {};
    var right = opts.filter(function (x) { return x.ok; })[0] || opts[0];
    var textOf = function (op) { return F.plain(op.text || F.wt(op.word)); };
    var rightText = textOf(right);
    var word = o.word || right.word || null;
    var one = !!(o.one || o.kind === 'card') && !!word;
    var accept = F.alts(o.accept, { w: word, give: o.give });   // {w}, {aw}, {give}: a word-slot row's other ways ("Can I have {aw}, please?")
    // other: an honest answer of another kind that the person answers in their own way ([{a, then}], lines.csv "Not yet.=>Then come in and eat!")
    var honest = (o.other || []).map(function (x) { return { a: F.plain(x.a), then: x.then }; });
    function otherOf(s) { var c = canon(s, name); return honest.filter(function (x) { return same(c, canon(x.a, name)); })[0] || null; }
    var name = o.name || (window.Speaker && sc.o && sc.o.who ? Speaker.name(sc.o.who) : '') || '';
    // the turn's other words: the wrong choices' words that are not in the right answer ("tea" beside "Coffee, please.")
    var mine = word ? [word].concat(F.wordsIn(rightText)) : F.wordsIn(rightText), others = [];
    var SMALL = { i: 1, you: 1, no: 1, yes: 1, sorry: 1, look: 1, go: 1, please: 1, hello: 1 };
    // a word that is in one of the row's other right answers is hers to use ("I" in "Can I have a coffee, please?" beside the wrong "I like coffee, please.")
    accept.forEach(function (x) { F.wordsIn(x).forEach(function (id) { if (SMALL[id] && mine.indexOf(id) < 0) { mine.push(id); } }); });   // small words only: a thing, a colour or a number stays a different answer
    function other(id) { if (id && id !== word && mine.indexOf(id) < 0 && others.indexOf(id) < 0) { others.push(id); } }
    opts.forEach(function (op) { if (op !== right) { (op.word ? [op.word] : F.wordsIn(textOf(op))).forEach(other); } });
    if (word) { (o.slot || []).forEach(other); }
    var key = today() + ':' + (word || rightText);
    var fresh = !!(word && window.Memory && Memory.state && Memory.state(word).step === 0 && !asked[key]);
    asked[key] = 1;
    var limit = fresh ? 1 : 2;
    UI.answer = right.key;
    UI.write = one ? F.wt(word) : rightText;

    function writtenRight(s) {
      var c = canon(s, name);
      if (!c) { return false; }
      // one of the wrong choices, written out as it stands, is not a typing slip ("It leave in two days."): the one-slip rule must not let it through
      if (![rightText].concat(accept).some(function (r) { return c === canon(r, name); }) && opts.some(function (op) { return !op.ok && !op.word && c === canon(textOf(op), name); })) { return false; }
      if (word && hasWord(s, word) && !others.some(function (x) { return hasWord(s, x); })) { return true; }
      return [rightText].concat(accept).some(function (r) { return same(c, canon(r, name)); });
    }

    return new Promise(function (res) {
      var tries = 0, over = false, busy = false, mt = null, idle = 0;
      box.classList.add('ls-has-list');
      var wrap = h('div', 'ls-opts k-reply ls-list ls-recall', null, box);
      var head = h('div', 'ls-list-h', null, wrap);
      var hk = h('span', 'ls-list-k', null, head);
      var micOk = !!(sc.mic && F.mic && F.mic.avail && F.mic.avail());
      if (micOk) { var hm = h('span', 'ls-list-mic', null, hk); hm.appendChild(F.icon('mic', 2)); }
      h('span', null, 'Your turn', hk);
      var row = h('div', 'ls-recall-row', null, wrap);
      var wb = window.UIKit ? UIKit.button({ label: 'Write it', icon: 'note', kind: 'navy', key: 'W' }) : h('button', 'et-btn navy', 'Write it');
      wb.classList.add('ls-recall-w'); wb.dataset.writeOpen = 1; row.appendChild(wb);
      var hb = window.UIKit ? UIKit.button({ label: 'Hint', icon: 'hint', key: 'H' }) : h('button', 'et-btn', 'Hint');
      hb.classList.add('ls-recall-h'); hb.dataset.hint = 1; hb.title = 'Hint'; row.appendChild(hb);
      if (F.mic && F.mic.down && F.mic.down()) { wb.classList.add('main'); }
      var writer = null;
      F.placeList && F.placeList(wrap);

      function poke() {   // nothing for 8 seconds: the bulb wiggles once
        clearTimeout(idle);
        if (over || TEST) { return; }
        idle = setTimeout(function () { if (!over) { hb.classList.add('wiggle'); setTimeout(function () { hb.classList.remove('wiggle'); }, 900); } }, 8000);
      }
      function end() {
        over = true; clearTimeout(idle);
        if (mt) { mt.end(); } sc.micT = null; sc.onKey = null;
        if (writer && writer.top) { writer.top.remove(); wrap.style.display = ''; }
        UI.write = null;
      }
      // right: the strip becomes her line, one pale blue bubble with the tick
      function good(how, alt) {
        if (over) { return; }
        end();
        wrap.textContent = ''; wrap.classList.add('ls-recall-done');
        var me = h('div', 'ls-reply ok ls-recall-me', null, wrap);
        var bub = h('span', 'et-bub', null, me);
        var tx = h('span', null, null, bub);
        if (alt) { tx.textContent = alt.a; } else if (window.UIKit) { UIKit.rich(tx, right.text || F.wt(right.word)); } else { tx.textContent = rightText; }
        me.appendChild(F.icon('tick', 1, 'et-mark'));
        if (window.Snd) { Snd.beep('ok'); }
        res({ right: true, first: tries === 0, how: how, opened: false, alt: alt || null });
      }
      // Hint, or too many tries: today's choices open in place of the strip (Formats.choose builds them)
      function open(how) {
        if (over) { return; }
        end();
        ctx.hints = (ctx.hints || 0) + 1;   // counts like the bulb for the visit's no-hint star
        wrap.remove();
        // the strip is gone: give the picture cards their whole area back (a reply list sets it again). On phones the
        // squeezed area stacked the three cards over the objective and off the screen (text check, 17 Dec).
        box.classList.remove('ls-has-list');
        res({ right: false, first: false, how: how, opened: true });
      }
      function miss(how) {
        if (over || busy) { return; }
        tries++;
        busy = true;
        if (window.Snd) { Snd.beep('tap'); }
        if (writer) { writer.wrong(); }
        var w1 = o.onWrong ? o.onWrong(null, tries) : (sc.react('oops'), sc.say('Sorry?', { keep: true }));
        Promise.all([Promise.resolve(w1).then(function () { return o.replayed || tries >= limit ? null : sayAgain(); }), F.wait(700)]).then(function () {
          busy = false;
          if (tries >= limit) { open('misses'); return; }
          if (writer) { writer.clear(); }
          poke();
        });
      }
      function sayAgain() {   // the line again, slowly (never a buzzer)
        if (!sc.cur || !sc.cur.text || !window.Speaker) { return null; }
        return Speaker.say(sc.cur.fig, sc.cur.text, sc.cur.voice, true);
      }

      /* ---------- Write it ---------- */
      function send(s) {
        if (over || busy) { return; }
        s = String(s || '').trim();
        if (!s) { return; }
        poke();
        var alt = otherOf(s);
        if (alt) { good('write', alt); } else if (writtenRight(s)) { good('write'); } else { miss('write'); }
      }
      function openWrite() {
        if (over || writer) { if (writer) { writer.focus(); } return; }
        // the strip stays small: Hint moves up beside "Your turn" and the board takes the button row's place
        head.appendChild(hb); row.remove();
        writer = one ? letterBoard() : lineBar();
        poke();
      }
      function inputEl(cls) {
        var inp = h('input', cls);
        inp.type = 'text'; inp.dataset.write = 1;
        inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('autocapitalize', 'off');
        inp.setAttribute('spellcheck', 'false'); inp.setAttribute('enterkeyhint', 'done'); inp.setAttribute('aria-label', 'Write it');
        inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); send(inp.value); } else if (e.key === 'Escape') { inp.blur(); } });
        inp.addEventListener('input', function () { poke(); });
        return inp;
      }
      function okBtn(inp) {
        var ok = window.UIKit ? UIKit.button({ label: 'OK', icon: 'tick', kind: 'teal' }) : h('button', 'et-btn teal', 'OK');
        ok.dataset.send = 1; ok.classList.add('ls-recall-ok');
        ok.addEventListener('click', function () { send(inp.value); });
        return ok;
      }
      // One word: the letter board (formats/say.js): no slots, so the length is not given away
      function letterBoard() {
        var lb = F.letterBoard(wrap, F.wt(word), { input: inputEl, ok: okBtn, busy: function () { return over || busy; }, poke: poke });
        F.placeList && F.placeList(wrap);
        var key = lb.key;
        lb.key = function (k) { if (k === 'enter' && document.activeElement !== lb.inp) { send(lb.inp.value); return true; } return key(k); };
        return lb;
      }
      // A sentence: one text line across the top of the stage with OK, the question small above it, so both stay in
      // view above a phone's keyboard. The phone's own keyboard opens; it closes on OK.
      function lineBar() {
        var top = h('div', 'ls-recall-top et-panel', null, box);
        // just under the objective, which is the clue and must stay in view
        var place = function () {
          var g = sc.goalEl, b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1;
          if (g && g.style.display !== 'none' && g.offsetHeight) { top.style.top = Math.round((g.getBoundingClientRect().bottom - b.top) / k + 6) + 'px'; }
        };
        requestAnimationFrame(place);
        var q = F.plain(sc.lineEl && sc.lineEl.textContent || '');
        if (q) { h('div', 'ls-recall-q', q, top); }
        var r = h('div', 'ls-recall-tr', null, top);
        var inp = inputEl('ls-recall-in'); r.appendChild(inp);
        r.appendChild(okBtn(inp));
        // the strip would sit under this line: it steps aside, and Hint comes along beside OK (phones, 16 Dec check)
        r.appendChild(hb); wrap.style.display = 'none';
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 0);
        return {
          top: top,
          focus: function () { inp.focus(); },
          wrong: function () { top.classList.add('no'); setTimeout(function () { top.classList.remove('no'); }, 450); },
          clear: function () { inp.value = ''; },
          key: function () { return false; }
        };
      }

      wb.addEventListener('click', function () { openWrite(); });
      hb.addEventListener('click', function () { if (!busy) { open('hint'); } });
      sc.onKey = function (k) {
        if (over) { return false; }
        if (writer && writer.key(k)) { return true; }
        if (k === 'h') { hb.click(); return true; }
        if (k === 'w' && !writer) { openWrite(); return true; }
        return false;
      };

      /* ---------- Say it: the big mic, matched against the hidden choices ---------- */
      if (sc.mic) {
        // spoken choices: the right one (with its alternates and the bare word) and the wrong ones that are clearly a
        // different thing; grammar slips are left out, a recognizer cannot hear them reliably
        var sim = window.Hear && Hear.sim;
        var wrongs = opts.filter(function (op) { return op !== right && !(sim && !one && sim(textOf(op), rightText) >= 0.75); });
        // a picture turn's sentence ("This is an ear.", formats.js frame) is said first, so the recognizer hears a sentence
        var fs = function (id) { return o.frame && id ? [o.frame.said(id)] : []; };
        var labels = [one ? fs(word).concat([F.wt(word), rightText]) : [rightText].concat(accept, word ? [F.wt(word)] : [], honest.map(function (x) { return x.a; }))]
          .concat(wrongs.map(function (op) { return one ? fs(op.word).concat([F.wt(op.word || ''), textOf(op)]).filter(Boolean) : [textOf(op)]; }));
        mt = sc.mic.start({
          btns: [], labels: labels, say: true, right: 0,
          // one-word turns: the word alone or inside any sentence ("She orders tea.") is right
          match: one ? function (guesses, final) {
            for (var i = 0; i < guesses.length; i++) {
              var g = guesses[i];
              if (hasWord(g, word) && !others.some(function (x) { return hasWord(g, x); })) { return 0; }
              if (final) { for (var j = 0; j < wrongs.length; j++) { if (wrongs[j].word && hasWord(g, wrongs[j].word) && !hasWord(g, word)) { return j + 1; } } }
            }
            return -1;
          } : null,
          pick: function (i, heard) {
            poke(); if (i !== 0) { miss('say'); return; }
            // what she said is nearest an honest other answer: that one, with its own reply
            var alt = null, best = 0;
            if (heard && sim) { [rightText].concat(accept).forEach(function (l) { best = Math.max(best, sim(heard, l)); }); honest.forEach(function (x) { var s = sim(heard, x.a); if (s > best) { best = s; alt = x; } }); }
            good('say', alt);
          },
          miss: function (r) { if (r && r.text) { miss('say'); } else { poke(); } },
          down: function () { wb.classList.add('main'); }
        });
        sc.micT = mt;
      }
      poke();
    });
  }
  recall.on = on;
  F.recall = recall;
})();

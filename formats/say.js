/* Say it or write it: for a word she knows well (Memory.mode(word) === 'type'), the turn asks her to make the word
   herself instead of picking it from three (Daniel, 15 Dec: "in the future, more written or vocal based").
   The turn keeps its situation: the objective, the character's question and the sentence with a gap
   ("___, please."), so she knows what to say and why. Three ways to answer, all on one screen:
     - type it on the keyboard (laptop),
     - tap the letter tiles (phone, or mouse): the word's letters mixed with two extra letters,
     - press "Say it" and say it (speech recognition where the browser has it; on a failure it says why).
   A wrong word: "Sorry?" and the letters clear. The hint bulb fills in the next letter. After two misses the word
   is shown and she goes on. lessons.js turns an order, line or morning picture turn into this one (t.base keeps
   the old format). Not used in ?test=1, so the playthrough bot keeps its three choices. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var h = F.h, TEST = !!window.TEST;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Words she can make: letters only, 2 to 9 of them.
  function typeable(id) { var W = window.DATA && DATA.WORDS[id]; return !!(W && /^[a-z]{2,9}$/.test(W.t)); }
  F.typeable = typeable;

  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim(); }
  function close(a, b) {   // one slip is fine in a long word (spoken "shirts" for "shirt", typed "banan" is not)
    if (a === b) { return true; }
    if (b.length < 5) { return false; }
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) { for (j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); } }
    return d[m][n] <= 1;
  }

  F.register('say', function (t, ctx) {
    var w = t.w, W = DATA.WORDS[w], word = W.t, sc = F.screen(ctx.screen);
    var base = t.base || 'order';
    // the sentence with a gap: her answer for order and teach turns, the character's line for line turns
    var tmpl = base === 'line' ? t.line : (base === 'teach' ? '{w}' : (t.answer || '{w}'));
    var capFirst = /^\{(a?)W\}/.test(tmpl);
    function gapLine(done) {
      var frag = document.createDocumentFragment();
      var parts = String(tmpl).split(/\{a?[wW]\}/), marks = String(tmpl).match(/\{a?[wW]\}/g) || [];
      parts.forEach(function (p, i) {
        if (p) { frag.appendChild(document.createTextNode(F.fill(p, {}))); }
        if (i < parts.length - 1) {
          // "{aW}, please." -> "A ___, please.": the little word stays outside the gap
          var a = /^\{a/.test(marks[i]) ? F.art(w).slice(0, -word.length) : '';
          var first = capFirst && i === 0 && !p;
          if (a) { frag.appendChild(document.createTextNode(first ? F.cap(a) : a)); first = false; }
          var g = h('span', 'ls-gap ls-say-gap' + (done ? ' f' : ''));
          if (done) { h('span', 'et-new', first ? F.cap(word) : word, g); }
          frag.appendChild(g);
        }
      });
      return frag;
    }
    var full = F.fill(tmpl, { w: w });

    // the board: letter slots, the tiles, and the buttons
    var wrap = h('div', 'ls-say', null, sc.area);
    var slots = h('div', 'ls-say-slots', null, wrap);
    var cells = [];
    for (var i = 0; i < word.length; i++) { cells.push(h('span', 'ls-say-c', null, slots)); }
    var tiles = h('div', 'ls-say-tiles', null, wrap);
    var tools = h('div', 'ls-say-tools', null, wrap);
    var typed = '', given = 0, wrong = 0, over = false, busy = false;

    var extra = 'aeiourstnlmdhcbkpgwy'.split('').filter(function (c) { return word.indexOf(c) < 0; });
    var letters = F.shuffle(word.split('').concat(F.shuffle(extra).slice(0, 2)));
    var tileBtns = letters.map(function (c) {
      var b = h('button', 'ls-tile', c, tiles); b.type = 'button'; b.dataset.l = c;
      b.addEventListener('click', function () { add(c, b); });
      return b;
    });
    var back = h('button', 'et-btn ls-say-back', null, tools); back.type = 'button'; back.setAttribute('aria-label', 'Delete');
    back.appendChild(F.icon('back', 2));
    back.addEventListener('click', del);
    var hb = h('button', 'et-btn ls-hint', null, tools); hb.type = 'button'; hb.title = 'Hint'; hb.setAttribute('aria-label', 'Hint');
    hb.appendChild(F.icon('hint', 2));
    hb.addEventListener('click', hint);
    var micB = null, fb = h('div', 'ls-say-fb', null, wrap);
    if (SR) {
      micB = h('button', 'et-btn ls-say-mic', null, tools); micB.type = 'button';
      micB.appendChild(F.icon('mic', 2)); h('span', null, 'Say it', micB);
      micB.addEventListener('click', listen);
    }

    function draw() {
      cells.forEach(function (c, i) { c.textContent = typed.charAt(i) || ''; c.classList.toggle('given', i < given); c.classList.toggle('cur', i === typed.length && !over); });
    }
    function usedTile(c) {   // the first free tile with this letter, so tapping and typing stay in step
      for (var i = 0; i < tileBtns.length; i++) { var b = tileBtns[i]; if (!b.disabled && b.dataset.l === c) { return b; } }
      return null;
    }
    function add(c, b) {
      if (over || busy || typed.length >= word.length) { return; }
      b = b || usedTile(c);
      if (b) { b.disabled = true; b.dataset.at = typed.length; }
      typed += c;
      if (window.Snd) { Snd.beep('tap'); }
      draw();
      if (typed.length === word.length) { check(typed); }
    }
    function del() {
      if (over || busy || typed.length <= given) { return; }
      var at = typed.length - 1;
      tileBtns.forEach(function (b) { if (b.disabled && +b.dataset.at === at) { b.disabled = false; delete b.dataset.at; } });
      typed = typed.slice(0, -1);
      draw();
    }
    function clear() {
      typed = word.slice(0, given);
      tileBtns.forEach(function (b) { b.disabled = false; delete b.dataset.at; });
      for (var i = 0; i < given; i++) { var b = usedTile(word.charAt(i)); if (b) { b.disabled = true; b.dataset.at = i; } }
      draw();
    }
    function hint() {
      if (over || busy || given >= word.length - 1) { return; }
      ctx.hints = (ctx.hints || 0) + 1;
      given++;
      clear();
    }
    var done;
    var result = new Promise(function (res) { done = res; });
    function check(s) {
      var ok = close(norm(s), word);
      if (ok) { finish(true); return; }
      wrong++;
      busy = true;
      slots.classList.add('no');
      sc.react('oops');
      Promise.all([sc.say('Sorry?', { keep: true }), F.wait(900)]).then(function () {
        slots.classList.remove('no');
        busy = false;
        if (wrong >= 2) { finish(false); } else { clear(); }
      });
    }
    function finish(first) {
      over = true;
      typed = word; draw();
      slots.classList.add('ok');
      tileBtns.forEach(function (b) { b.disabled = true; });
      [back, hb, micB].forEach(function (b) { if (b) { b.disabled = true; } });
      if (window.Snd) { Snd.beep(first ? 'ok' : 'tap'); }
      done({ first: first && wrong === 0 });
    }

    // the keyboard: letters, Backspace; Space still plays the line again (formats.js)
    sc.onKey = function (k) {
      if (/^[a-z]$/.test(k)) { add(k); return true; }
      if (k === 'backspace') { del(); return true; }
      return false;
    };
    // say it: the browser's speech recognition; what she said counts if the word is in it
    function listen() {
      if (over || busy || !SR) { return; }
      var rec;
      try { rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 5; } catch (e) { fb.textContent = 'The mic is not working. Write it.'; return; }
      try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {}
      micB.classList.add('rec'); fb.textContent = 'Listening...';
      var got = false;
      rec.onresult = function (ev) {
        got = true;
        var r = ev.results[0], alts = [];
        for (var i = 0; i < r.length; i++) { alts.push(norm(r[i].transcript)); }
        var hit = alts.some(function (a) { return a.split(' ').some(function (x) { return close(x, word); }) || close(a.replace(/ /g, ''), word); });
        fb.textContent = '"' + (r[0] ? r[0].transcript : '') + '"';
        if (hit) { finish(true); } else { check(alts[0] || '?'); }
      };
      rec.onerror = function (ev) {
        var e = ev && ev.error;
        fb.textContent = e === 'not-allowed' || e === 'service-not-allowed' ? 'The mic is not allowed. Write it.' : e === 'network' ? 'The mic needs the internet. Write it.' : "I didn't hear you. Again!";
      };
      rec.onend = function () { micB.classList.remove('rec'); if (!got && fb.textContent === 'Listening...') { fb.textContent = "I didn't hear you. Again!"; } };
      try { rec.start(); } catch (e) { micB.classList.remove('rec'); fb.textContent = 'The mic is not working. Write it.'; }
    }

    draw();
    // the character's question in the panel, the sentence with its gap on the board; a line turn says the
    // whole line and shows it with the gap in the panel
    var line = h('div', 'ls-say-line', null, wrap);
    wrap.insertBefore(line, slots);
    if (base === 'teach') { sc.goal('Say this in English:', w); }   // the picture is the question
    var help = h('div', 'ls-say-help', SR ? 'Type it, tap the letters, or say it.' : 'Type it or tap the letters.', wrap);
    wrap.insertBefore(help, tiles);
    if (base === 'line' || base === 'teach') { line.style.display = 'none'; }
    if (base === 'line') { sc.say(full, { shown: gapLine(false) }); }
    else { if (base !== 'teach') { line.appendChild(gapLine(false)); } sc.say(F.fill(t.line, { w: w })); }
    if (TEST) { setTimeout(function () { finish(true); }, 15); }

    return result.then(function (r) {
      sc.onKey = null;
      if (base === 'line') { sc.show(gapLine(true)); } else if (base !== 'teach') { line.textContent = ''; line.appendChild(gapLine(true)); }
      var after = base === 'line' ? F.wait(650) : sc.her(full);
      return after.then(function () {
        sc.react('happy', r.first ? 'star' : null);
        return t.then ? sc.say(F.fill(t.then, { w: w })) : (base === 'teach' ? sc.say(r.first ? "That's right!" : 'Good. Remember that one!') : null);
      }).then(function () { return sc.cont(F.plain(full)); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

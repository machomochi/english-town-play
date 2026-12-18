/* Listen in: two people chat for three to five lines. She picks the picture of what one of them wanted,
   from three (curriculum/sources/question-types.md, "Hear a clip, answer about a detail": three or four choices, never two).
   The word stays hidden in the chat ("• • •") until she answers.
   Like VOA's wrong answers, one wrong picture is true of another moment in the same chat: a line may name a second
   thing with {give} ("Sorry, we're out of {give}."), and that thing is always one of the wrong pictures. The third is
   another slot or options word, then a word of the same kind. The question is spoken and shown: the row's goal
   without its "Listen." ("What does she get?"), as VOA asks it. A wrong pick plays the chat again, slowly. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  // The spoken question: the row's goal without "Listen." ("Listen. What does she get?" -> "What does she get?").
  function askOf(t, vb) {
    var q = String(t.goal || '').replace(/^\s*Listen\.\s*/, '').trim();
    return /\?$/.test(q) ? q : 'Which one for ' + (vb === 'lee' ? 'him' : 'her') + '?';
  }
  F.askOf = askOf;
  F.register('listen', function (t, ctx) {
    var voices = String(t.who || '').split('+'), va = voices[0], vb = voices[1] || 'lily';
    var sc = F.screen(Object.assign({}, ctx.screen, { who: va, voice: va }));
    var w = t.w, W = window.DATA.WORDS, known = ctx.known || [];
    var give = t.give && t.give !== w && W[t.give] ? t.give : null;
    var v = { w: w, give: give };
    // wrong pictures: the thing the chat also names, then things that fit the same chat (known first), then the same kind
    var fits = (t.slot || []).concat(t.options || []).filter(function (x) { return x !== w && x !== give && W[x]; });
    var others = (give ? [give] : []).concat(F.shuffle(fits.filter(function (x) { return known.indexOf(x) >= 0; })), F.shuffle(fits.filter(function (x) { return known.indexOf(x) < 0; })));
    if (others.length < 2) { F.similar(w, known, 3).forEach(function (x) { if (x !== w && others.indexOf(x) < 0) { others.push(x); } }); }
    var lines = String(t.line).split('|').map(function (s) { var m = /^\s*([AB]):\s*(.*)$/.exec(s); return { who: m ? m[1] : 'A', text: (m ? m[2] : s).trim() }; });
    var chat = F.h('div', 'ls-chat ls-listen et-chat', null, sc.area);
    var masks = [];
    function bubble(l) {
      var row = F.h('div', 'et-msg' + (l.who === 'B' ? ' them' : ''), null, chat);
      var port = F.h('span', 'et-port s', null, row);
      if (l.who === 'A' && window.Speaker && Speaker.CAST[va]) { var im = F.h('img', null, null, port); im.alt = ''; var cv = Speaker.CAST[va]; im.src = 'assets/characters/' + (cv.face ? 'face-' + cv.face : 'portrait-' + cv.art) + '.png'; }  // a town person's painted face when they have one (no portrait for their sprite)
      else { port.appendChild(F.icon('person', 2)); }
      var b = F.h('span', 'et-bub', null, row);
      var shown = F.fill(l.text, v);
      var mm = /\{(a?)(w|W|give|Give)\}/.exec(l.text);
      if (mm) {
        // the thing named is masked, the one she must catch and the second thing alike, so she has to listen;
        // the article stays ("I'm looking for a • • •"). One {..} per line (lines.csv rule).
        var id = /^[wW]$/.test(mm[2]) ? w : give, said = F.fill(mm[0], v), word = F.wt(id), art = said.slice(0, said.length - word.length);
        var before = l.text.slice(0, mm.index), after = l.text.slice(mm.index + mm[0].length);
        b.appendChild(document.createTextNode(F.fill(before, v) + art));
        var m = F.h('span', 'ls-mask', '• • •', b); m.dataset.word = art ? word : said; masks.push(m);
        b.appendChild(document.createTextNode(F.fill(after, v)));
      } else { b.textContent = shown; }
      return shown;
    }
    function play(slow) {
      var p = Promise.resolve();
      lines.forEach(function (l) {
        p = p.then(function () { return window.Speaker ? Speaker.say(l.who === 'A' ? sc.fig : null, F.fill(l.text, v), l.who === 'A' ? va : vb, slow) : null; })
          .then(function () { return F.wait(220); });
      });
      return p;
    }
    sc.show('Shh...');
    var p = Promise.resolve();
    lines.forEach(function (l) {
      p = p.then(function () { bubble(l); return window.Speaker ? Speaker.say(l.who === 'A' ? sc.fig : null, F.fill(l.text, v), l.who === 'A' ? va : vb) : null; })
        .then(function () { return F.wait(250); });
    });
    sc.cur = { text: '', voice: va };
    sc.replay = function (slow) { play(slow); };
    return p.then(function () {
      var ask = askOf(t, vb);
      sc.show(ask);
      if (window.Speaker) { Speaker.say(sc.fig, ask, va); }
      var opts = F.shuffle([w].concat(others.slice(0, 2))).map(function (id) { return { key: id, word: id, text: F.wt(id), ok: id === w }; });
      return F.choose(sc, opts, {
        kind: 'card', ctx: ctx, word: w, one: true, slot: t.slot, replayed: true, recall: !t.pick,
        onWrong: function () { sc.react('oops'); return play(true); }
      });
    }).then(function (r) {
      masks.forEach(function (m) { m.textContent = m.dataset.word; m.className = 'et-new'; });
      sc.react('happy', r.first ? 'star' : null);
      sc.show('Yes! *' + F.cap(F.wt(w)) + '*.');
      return F.wait(650)
        .then(function () { return sc.cont(F.cap(F.wt(w))); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

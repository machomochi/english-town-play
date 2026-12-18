/* The morning with him: he teaches her, like a person would. "How do you say this in English?" with a
   picture, and she picks the word from three that look alike; or "What do you say when I say thank you?"
   and she picks the reply. The answers are words only, no pictures. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('teach', function (t, ctx) {
    var w = t.w, sc = F.screen(ctx.screen), W = window.DATA.WORDS, opts, right;
    if (w) {
      var big = F.h('div', 'ls-big et-panel', null, sc.area); F.picInto(w, F.h('span', 'et-pic', null, big));
      // a sentence to say it in, under the picture ("This is ___."): the mic hears a sentence better than one short word
      var fr = F.frame ? F.frame(w) : null, frl = fr ? fr.show(big) : null;
      right = F.cap(W[w].t);
      opts = [{ key: right, text: right, ok: true, word: w }].concat(F.similar(w, ctx.known, 2).map(function (x) { return { key: F.cap(W[x].t), text: F.cap(W[x].t), ok: false, word: x }; }));
    } else {
      right = t.answer;
      opts = [{ key: F.plain(right), text: right, ok: true }].concat((t.options || []).slice(0, 2).map(function (s) { return { key: F.plain(s), text: s, ok: false }; }));
    }
    opts = F.shuffle(opts);
    sc.say(F.fill(t.line, {}));
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx, word: w || null, one: !!w, accept: t.accept, recall: !t.pick, frame: fr,
      onWrong: function () { sc.react('oops'); return sc.say('Hmm, not quite.', { keep: true }); }
    }).then(function (r) {
      if (frl) { frl.fill(w); }
      return sc.her(right).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return sc.say(t.then || (r.first ? "That's right!" : 'Good. Remember that one!'));
      }).then(function () { return sc.cont('OK!'); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : (w ? [w] : F.wordsIn(t.answer)) }; });
    });
  });
})();

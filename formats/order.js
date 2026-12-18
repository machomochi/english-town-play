/* Ask for it: the objective shows what she wants (a picture: "Order this:"), the character asks a normal
   question ("Hi! What can I get you?"), and she picks the right thing to say from three replies that look
   alike: the right one, the same sentence with an alike word ("Tea, please."), and the right word said with a
   grammar mistake from the row's options ("A apple, please.", "Me eye hurts."). The picture is the only clue, so she has to
   know the word. Rows without a slot word have a fixed answer and options ("Stop, please!"). */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('order', function (t, ctx) {
    var w = t.w, sc = F.screen(ctx.screen);
    var right = F.fill(t.answer, { w: w });
    var opts = [{ key: F.plain(right), text: right, ok: true }];
    function add(s) { if (opts.length < 3 && !opts.some(function (o) { return o.key === F.plain(s); })) { opts.push({ key: F.plain(s), text: s, ok: false }); } }
    // Grammar choices (Daniel, 16 Dec: every wrong answer should teach something): the row's options with {w} are
    // the right word said wrongly ("A apple, please.", "Me eye hurts.", "To shop, please."). One of them, picked at
    // random, plus one alike word in the right sentence ("Tea, please."), so she needs the word and the grammar.
    var gram = w ? F.shuffle((t.options || []).filter(function (s) { return /\{/.test(s) && (!/\{xa/.test(s) || F.hasArt(w)); })) : [];
    if (w) {
      var nWord = gram.length ? 1 : 2;
      var alike = (t.slot || []).filter(function (x) { return x !== w && (ctx.known || []).indexOf(x) >= 0; });
      alike = F.similar(w, ctx.known, nWord, alike.length ? alike : null);
      alike.slice(0, nWord).forEach(function (x) { add(F.fill(t.answer, { w: x })); });
      gram.forEach(function (g) { add(F.fill(g, { w: w })); });
      if (opts.length < 3) { F.similar(w, ctx.known, 3).forEach(function (x) { add(F.fill(t.answer, { w: x })); }); }
    }
    (t.options || []).forEach(function (s) { if (!/\{/.test(s)) { add(s); } });
    opts = F.shuffle(opts);
    sc.say(F.fill(t.line, { w: w }));
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx, word: w || null, slot: t.slot, accept: t.accept, recall: !t.pick,
      onWrong: function () { sc.react('oops'); return sc.say('Sorry?', { keep: true }); }
    }).then(function (r) {
      return sc.her(right).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return t.then ? sc.say(F.fill(t.then, { w: w })) : null;
      }).then(function () { return sc.cont(t.then ? 'OK!' : F.plain(right)); })
        .then(function () { return { ok: r.first, missed: r.first || !w ? [] : [w] }; });
    });
  });
})();

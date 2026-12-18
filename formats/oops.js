/* Oops!: the character gets it wrong and she puts it right. (The planned Fix It game lives here.)
   She asked for t.w; the character brings t.give. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('oops', function (t, ctx) {
    var w = t.w, give = t.give, sc = F.screen(ctx.screen);
    var line = F.fill(t.line, { give: give });
    sc.pic(give);
    var opts = F.shuffle([{ key: F.plain(F.fill(t.answer, { w: w, give: give })), text: F.fill(t.answer, { w: w, give: give }), word: w, ok: true }]
      .concat((t.options || []).slice(0, 2).map(function (s) { s = F.fill(s, { w: w, give: give }); return { key: F.plain(s), text: s, ok: false }; })));
    sc.say(line);
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx, word: w, slot: (t.slot || []).filter(function (x) { return x !== w; }), accept: t.accept, recall: !t.pick,
      onWrong: function () {
        sc.react('oops');
        return sc.say('Sorry?', { keep: true });
      }
    }).then(function (r) {
      return sc.her(F.fill(t.answer, { w: w, give: give })).then(function () {
        sc.react('oops');
        sc.pic(w);
        return sc.say(F.fill(t.then || 'Oh, sorry!', { w: w }));
      }).then(function () { sc.react('happy', 'heart'); return sc.cont(F.plain(F.fill(t.answer, { w: w, give: give }))); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

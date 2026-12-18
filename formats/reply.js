/* What do you say?: the character says something and waits. She picks her reply from three. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('reply', function (t, ctx) {
    var sc = F.screen(ctx.screen);
    var line = F.fill(t.line, {});
    var opts = F.shuffle([{ key: F.plain(t.answer), text: t.answer, ok: true }].concat((t.options || []).slice(0, 2).map(function (s) { return { key: F.plain(s), text: s, ok: false }; })));
    sc.say(line);
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx, accept: t.accept, recall: !t.pick,
      onWrong: function () {
        sc.react('oops');
        return sc.say('Sorry?', { keep: true });
      }
    // after his reply, the button answers him, not her own line again (player review, 18 Dec: "Sorry!" after "Tomorrow you'll know more")
    }).then(function (r) {
      return sc.her(t.answer).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return t.then ? sc.say(F.fill(t.then, {})) : null;
      }).then(function () { return sc.cont(t.then ? 'OK!' : F.plain(t.answer)); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : F.wordsIn(t.answer) }; });
    });
  });
})();

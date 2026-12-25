/* What do you say?: the character says something and waits. She picks her reply from three. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('reply', function (t, ctx) {
    var sc = F.screen(ctx.screen);
    var line = F.fill(t.line, {});
    var opts = F.shuffle([{ key: F.plain(t.answer), text: t.answer, ok: true }].concat((t.options || []).slice(0, 2).map(function (s) { return { key: F.plain(s), text: s, ok: false }; })));
    // a goal that says "look at the picture" shows it, beside the words: Formats.linePics[row id] = a file (known-bugs #30)
    var lp = F.linePics && F.linePics[t.id];
    if (lp && sc.picbox) { var im = F.h('img'); im.alt = ''; im.src = lp; sc.picbox.textContent = ''; sc.picbox.appendChild(im); sc.picbox.style.display = ''; }
    sc.say(line);
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx, accept: t.accept, other: t.other, recall: !t.pick,
      onWrong: function () {
        sc.react('oops');
        return sc.say('Sorry?', { keep: true });
      }
    // after his reply, the button answers him, not her own line again (player review, 18 Dec: "Sorry!" after "Tomorrow you'll know more")
    }).then(function (r) {
      // an honest answer of another kind (t.other, "Not yet."): her own words, and the person's reply to them
      var said = r.alt ? r.alt.a : t.answer, then = r.alt ? r.alt.then : t.then;
      return sc.her(said).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return then ? sc.say(F.fill(then, {})) : null;
      }).then(function () { return sc.cont(then ? 'OK!' : F.plain(said)); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : F.wordsIn(t.answer) }; });
    });
  });
})();

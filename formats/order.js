/* Ask for it: the objective shows what she wants (a picture: "Order this:"), the character asks a normal
   question ("Hi! What can I get you?"), and she picks the right thing to say from three replies that look
   alike ("Tea, please." / "Coffee, please." / "Milk, please."). The picture is the only clue, so she has to
   know the word. Rows without a slot word have a fixed answer and options ("Stop, please!"). */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('order', function (t, ctx) {
    var w = t.w, sc = F.screen(ctx.screen);
    var right = F.fill(t.answer, { w: w });
    var opts = [{ key: F.plain(right), text: right, ok: true }];
    if (w) {
      var alike = F.similar(w, ctx.known, 2, (t.slot || []).filter(function (x) { return (ctx.known || []).indexOf(x) >= 0; }));
      if (alike.length < 2) { alike = alike.concat(F.similar(w, ctx.known, 2 - alike.length).filter(function (x) { return alike.indexOf(x) < 0; })); }
      alike.slice(0, 2).forEach(function (x) { var s = F.fill(t.answer, { w: x }); opts.push({ key: F.plain(s), text: s, ok: false }); });
    }
    (t.options || []).forEach(function (s) { if (opts.length < 3) { opts.push({ key: F.plain(s), text: s, ok: false }); } });
    opts = F.shuffle(opts);
    sc.say(F.fill(t.line, { w: w }));
    return F.choose(sc, opts, {
      kind: 'reply', hint: true, ctx: ctx,
      onWrong: function () { sc.react('oops'); return sc.say('Sorry?', { keep: true }); }
    }).then(function (r) {
      return sc.her(right).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return t.then ? sc.say(F.fill(t.then, { w: w })) : null;
      }).then(function () { return sc.cont(F.plain(right)); })
        .then(function () { return { ok: r.first, missed: r.first || !w ? [] : [w] }; });
    });
  });
})();

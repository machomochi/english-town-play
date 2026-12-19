/* About me (plans/research/what-makes-it-great.md idea 4; research README idea 5; 17 Dec): a person asks about her
   own life ("What's your favourite drink?") and she answers with a true sentence about herself ("I like milk tea.").
   Adults who make sentences about themselves remember about twice as many new words (finding F23).

   Turn: {format: 'me', slot, ask, review}. The first time a slot comes up she has no answer yet: picture cards of the
   slot's words, three of them (phones fit three in a row), any pick is right and becomes her answer; the diary's Me page offers all of them (saved by ui/parts/aboutme.js), and she says "I like tea."
   After that the person asks again on another day and she answers from three replies, mic first: her own sentence,
   the same word as an order ("Tea, please.", right word, wrong kind of answer) and "I like" with another word.
   The word is recorded in her word memory like any other turn (t.review). Built by AboutMe.turn(), which
   formats/lessons.js asks once per visit. Lines are voiced through game/tools/research-lines.js. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  function W() { return window.DATA.WORDS; }
  F.register('me', function (t, ctx) {
    var A = window.AboutMe; if (!A) { return Promise.resolve({ skipped: true }); }
    var sc = F.screen(ctx.screen), slot = t.slot, fav = A.get(slot);
    var like = function (id) { return 'I like ' + A.form(slot, id) + '.'; };
    sc.say(t.ask);
    // "I don't know." is on no card: said aloud, the person helps with two to choose from, and the question stays open
    var extra = { labels: ["I don't know.", "I'm not sure.", "I don't know. What do you have?"], pick: function () { return sc.say(A.dunno ? A.dunno(slot) : "That's okay! Take your time.", { keep: true }); } };
    if (!fav) {
      var opts = A.choices(slot, 3).map(function (id) { return { key: W()[id].t, word: id, ok: true }; });
      return F.choose(sc, opts, { any: true, show: true, recall: false, ctx: ctx, extra: extra }).then(function (r) {
        var id = r.picked.word; A.set(slot, id);
        return sc.her(like(id)).then(function () {
          sc.show(like(id), 'You');
          sc.react('happy', 'heart');
          return sc.say(A.reply(slot, id));
        }).then(function () { return sc.cont('OK!'); })
          .then(function () { return { ok: true, missed: [] }; });
      });
    }
    var other = A.choices(slot, 6).filter(function (id) { return id !== fav; })[0];
    var order = F.cap(F.art(fav)) + ', please.';   // "Tea, please." / "An apple, please.": the order, not an answer
    var opts2 = F.shuffle([{ key: like(fav), text: like(fav), ok: true, word: fav }, { key: order, text: order, ok: false, word: fav }]
      .concat(other ? [{ key: like(other), text: like(other), ok: false, word: other }] : []));
    // other true ways to say it count when she says them (Daniel, 19 Dec: any natural answer)
    var fv = A.form(slot, fav), ways = ['I love ' + fv + '.', 'I really like ' + fv + '.', 'My favourite is ' + fv + '.', F.cap(fv) + ' is my favourite.',
      'I like ' + fv + ' best.', 'I like ' + fv + ' the most.', "It's " + fv + '.'];
    if (slot === 'drink') { ways.push('I like to drink ' + fv + '.'); } else if (slot === 'food' || slot === 'fruit') { ways.push('I like to eat ' + fv + '.'); }
    return F.choose(sc, opts2, {
      kind: 'reply', hint: true, ctx: ctx, recall: false, accept: ways, extra: extra,
      onWrong: function (op) {
        sc.react('oops');
        return sc.say(op.word === fav ? "No, no, I'm not selling it! What do you like?" : 'Really? Are you sure?', { keep: true });
      }
    }).then(function (r) {
      return sc.her(like(fav)).then(function () {
        sc.react('happy', r.first ? 'heart' : null);
        return sc.say(A.reply(slot, fav));
      }).then(function () { return sc.cont('OK!'); })
        .then(function () { return { ok: r.first, missed: r.first || !t.review ? [] : [fav] }; });
    });
  });
})();

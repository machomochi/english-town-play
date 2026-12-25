/* Finish the line: she hears a whole line, sees it with one gap, and picks the missing word (3 tiles with
   pictures in January). A wrong pick: "Sorry?" and the line again, slowly. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('line', function (t, ctx) {
    var w = t.w, sc = F.screen(ctx.screen);
    var full = F.fill(t.line, { w: w });
    // the line with a gap where {w} / {W} / {aw} / {aW} was. Daniel's playtest (18 Dec): "Here's {aw} for you." showed
    // its placeholder, because only {w} became a gap; {aw} is a gap too, filled with "a spoon" once she picks.
    function gapLine(word) {
      var frag = document.createDocumentFragment();
      var src = String(t.line), re = /\{(a?)([wW])\}/g, at = 0, m;
      var text = function (p) { if (p) { frag.appendChild(document.createTextNode(F.fill(p, { w: w }))); } };
      while ((m = re.exec(src))) {
        text(src.slice(at, m.index)); at = re.lastIndex;
        var g = F.h('span', 'ls-gap' + (word ? ' f' : ''));
        if (word) {
          var t1 = m[1] ? F.art(word) : F.wt(word);
          g.appendChild(F.h('span', 'et-new', m[2] === 'W' ? F.cap(t1) : t1));
        }
        frag.appendChild(g);
      }
      text(src.slice(at));
      return frag;
    }
    // Wrong words that fit the same sentence (Daniel, 16 Dec: never "fix your apple"): the row's other slot words,
    // then word ids in its options (words that also fit: "Please wash your mouth."), known ones first. Always three
    // tiles, as in the sources (curriculum/sources/question-types.md: three or four choices, never two); a row whose
    // slot and options give fewer than two is topped up with a word of the same kind.
    var W = window.DATA && window.DATA.WORDS || {}, known = ctx.known || [];
    var fits = (t.slot || []).concat((t.options || []).filter(function (x) { return (t.slot || []).indexOf(x) < 0; }))
      .filter(function (x) { return x !== w && W[x]; });
    var others = F.shuffle(fits.filter(function (x) { return known.indexOf(x) >= 0; }))
      .concat(F.shuffle(fits.filter(function (x) { return known.indexOf(x) < 0; })));
    if (others.length < 2) { F.similar(w, known, 3).forEach(function (x) { if (x !== w && others.indexOf(x) < 0) { others.push(x); } }); }
    var opts = F.shuffle([w].concat(others.slice(0, 2))).map(function (id) { return { key: id, word: id, text: F.wt(id), ok: id === w }; });
    sc.say(full, { shown: gapLine() });
    return F.choose(sc, opts, {
      kind: 'card', hint: true, ctx: ctx, word: w, one: true, slot: t.slot, accept: t.accept, recall: !t.pick,
      onWrong: function () {
        sc.react('oops');
        return sc.say('Sorry?', { keep: true });
      }
    }).then(function (r) {
      sc.show(gapLine(w));
      sc.react('happy', r.first ? 'star' : null);
      // the word is not said again after her pick (ui-spec "Sound and pace in games"); his reply carries on
      return F.wait(650).then(function () {
        return t.then ? sc.say(F.fill(t.then, { w: w })) : null;
      // the button repeats a short line; a long one (78 letters in July, 87 in September) would push the line itself into one letter a row
      }).then(function () { var p = F.plain(full); return sc.cont(t.then || p.length > 36 ? 'OK!' : p); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

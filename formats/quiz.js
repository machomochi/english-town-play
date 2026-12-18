/* Look and listen: the character says a word and she picks its picture (mode 'hear'), or she sees a
   picture and picks its word (mode 'read'), or hears it and picks the written word with no pictures (mode 'word', for
   words the memory says are nearly mastered: js/core/memory.js Memory.mode). Used for the clinic review and the lost things in town.
   From the level's recall day (formats/recall.js) "Which one is coffee?" can't be answered from memory, so every mode
   becomes "What's this?": the picture is shown and she says or writes the word; the three written words are its hint.
   Wrong: a small head shake and the word again, slowly. The picked card fades with a small cross. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('quiz', function (t, ctx) {
    var flip = !!(F.recall && F.recall.on({}));
    var w = t.w, sc = F.screen(ctx.screen), read = t.mode === 'read' || flip, word = t.mode === 'word' && !flip;
    // tricky wrong choices first (same group, look-alikes: F.similar asks the word memory), then any known word
    var alike = F.similar ? F.similar(w, ctx.known, 2, (ctx.known || []).filter(function (x) { return x !== w; })) : [];
    var pool = alike.concat(F.shuffle((ctx.known || []).filter(function (x) { return x !== w && alike.indexOf(x) < 0; })));
    if (pool.length < 2) { pool = pool.concat(F.shuffle(Object.keys((window.DATA && DATA.WORDS) || {}).filter(function (x) { return x !== w && pool.indexOf(x) < 0; }))); }
    var opts = F.shuffle([w].concat(pool.slice(0, 2))).map(function (id) { return { key: id, word: id, text: F.wt(id), ok: id === w }; });
    var voice = ctx.screen && ctx.screen.voice;
    if (read) {
      var big = F.h('div', 'ls-big et-panel', null, sc.area); F.picInto(w, F.h('span', 'et-pic', null, big));
      var fr = F.frame ? F.frame(w) : null, frl = fr ? fr.show(big) : null;   // "This is ___." to say it in (formats.js frame)
      sc.show(t.line || (flip ? 'What\'s this?' : 'Oh! What\'s this?'));
      sc.cur = { text: '', voice: voice };
    } else {
      // In character: "Which one is coffee?" is spoken; the word stays a gap on screen until she picks.
      var lead = word ? 'Which word is ' : 'Which one is ', ask = lead + F.wt(w) + '?';
      var q = F.h('span'); q.appendChild(document.createTextNode(lead)); F.h('span', 'ls-gap', null, q); q.appendChild(document.createTextNode('?'));
      sc.show(q);
      sc.cur = { text: ask, voice: voice, fig: sc.fig };
      if (window.Speaker) { Speaker.say(sc.fig, ask, voice); }
    }
    return F.choose(sc, opts, {
      kind: read || word ? 'reply' : 'card', say: read, nopic: read || word, hint: true, ctx: ctx, word: w, one: true, frame: read ? fr : null,
      onWrong: function () { sc.react('oops'); }
    }).then(function (r) {
      if (frl) { frl.fill(w); }
      sc.react('happy', r.first ? 'star' : null);
      sc.show('Yes! *' + F.cap(F.wt(w)) + '*.');
      return F.wait(650)
        .then(function () { return sc.cont(F.cap(F.wt(w))); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

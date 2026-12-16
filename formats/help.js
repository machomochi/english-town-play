/* Help out: she does a job while people call out real lines. These are the action mini-games
   (minigames/: barista, shelf, minibus, kitchen, boxes, eggs, flowers, hopscotch, pairs ...) or the built-in Order game.
   The game is told the place (ctx.place), so the clinic and the barber get their own Card Table and the tailor her shelf. The shopkeeper gives the
   instruction before and reacts after; the game itself keeps its own full-screen play. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  function start(name, pool, ctx) {
    var D = window.DATA, box = document.getElementById('box');
    if (window.MiniGames && MiniGames.has && MiniGames.has(name)) {
      return new Promise(function (res) {
        UI.open(true);
        try {
          MiniGames.start(name, { words: pool.map(function (id) { return D.WORDS[id]; }), ctx: { known: ctx.known, shopWords: ctx.shopWords, place: ctx.shop, voice: ctx.screen && ctx.screen.voice }, mount: box,
            autoplay: !!window.TEST, timeScale: window.TEST ? 4 : 1, silent: !!window.TEST,
            onDone: function (r) { res(Object.assign({ score: 1, total: 1, missed: [] }, r)); } });
        } catch (e) { console.warn('Help out: ' + name + ' could not start', e); res(null); }
      });
    }
    if (window.Games && Games[name]) { return Games[name](pool, ctx); }
    return Promise.resolve(null);
  }
  F.register('help', function (t, ctx) {
    var names = (t.options || []).filter(function (n) { return (window.MiniGames && MiniGames.has && MiniGames.has(n)) || (window.Games && Games[n]); });
    if (!names.length) { return { ok: true, missed: [], skipped: true }; }
    // the game the day's plan chose (Lessons.helpGame: action games first, Order and Do it only as a fallback)
    var name = names.indexOf(t.game) >= 0 ? t.game : names[(ctx.n || 0) % names.length];
    var sc = F.screen(ctx.screen);
    return sc.say(F.fill(t.line, {})).then(function () { return sc.cont("Let's go!", 'next'); })
      .then(function () { return start(name, ctx.pool || [], ctx); })
      .then(function (r) {
        if (!r) { return { ok: true, missed: [], skipped: true }; }
        var rate = r.score / Math.max(1, r.total), good = rate >= 0.7;
        var s2 = F.screen(ctx.screen);
        s2.react('happy', good ? 'star' : null);
        return s2.say(good ? (t.then || 'Very good!') : 'Good!').then(function () { return s2.cont('OK'); })
          .then(function () { return { ok: good, missed: r.missed || [], score: r.score, total: r.total, coins: r.coins, noHeart: !!r.noHeart, game: true, perfect: r.perfect }; });
      });
  });
})();

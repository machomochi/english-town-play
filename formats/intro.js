/* Meet the new words: the character brings them up in a normal sentence ("We have coffee, and we have tea.")
   while their picture cards sit on screen with the word under them; she can tap a card to hear it. Nothing to
   get wrong here: the practice turns after it test the words. Words where a picture adds nothing (hello,
   please, thank you, yes, no, bye, sorry) get no card. If the row has options, the first is her reply. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var NOPIC = (window.Speaker && Speaker.NOPIC) || { hello: 1, please: 1, thankyou: 1, yes: 1, no: 1, bye: 1, sorry: 1 };
  F.register('intro', function (t, ctx) {
    var sc = F.screen(ctx.screen), W = window.DATA.WORDS, voice = ctx.screen && ctx.screen.voice;
    var cards = (t.new || []).filter(function (id) { return W[id] && !NOPIC[id]; });
    if (cards.length) {
      var wrap = F.h('div', 'ls-opts k-card', null, sc.area);
      cards.forEach(function (id) {
        var b = F.h('button', 'et-panel et-card ls-card show', null, wrap); b.type = 'button';
        F.picInto(id, F.h('span', 'et-pic', null, b));
        // sound stickers (ui/parts/sounds.js): the letters pinyin reads wrongly are coloured, with a sticker that says
        // words sharing the sound; the written word comes a beat after the voice (hear first, then see)
        var wd = F.h('span', 'et-word', null, b);
        if (!(window.Sounds && Sounds.word(wd, id, { late: true, voice: voice }))) { F.h('span', null, W[id].t, wd); }
        b.addEventListener('click', function () { if (window.Snd) { Snd.say(W[id].t, voice); } });
      });
    }
    var mine = t.options && t.options[0];
    return sc.say(F.fill(t.line, {}))
      .then(function () { return sc.cont(mine ? F.plain(mine) : 'Okay!'); })
      .then(function () { return mine ? sc.her(mine) : null; })
      .then(function () { return t.then ? sc.say(F.fill(t.then, {})).then(function () { return F.wait(500); }) : null; })
      .then(function () { return { ok: true, missed: [] }; });
  });
})();

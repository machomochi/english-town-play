/* Listen in: two people chat for three lines. She picks the picture of what the second one wanted.
   The word stays hidden in the chat ("• • •") until she answers. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('listen', function (t, ctx) {
    var voices = String(t.who || '').split('+'), va = voices[0], vb = voices[1] || 'lily';
    var sc = F.screen(Object.assign({}, ctx.screen, { who: va, voice: va }));
    var w = t.w;
    // the other picture is something that fits the same chat (a slot or option word), else a word of the same kind
    var W = window.DATA.WORDS;
    var other = F.shuffle((t.slot || []).concat(t.options || []).filter(function (x) { return x !== w && W[x]; }))[0] || F.similar(w, ctx.known, 1)[0];
    var lines = String(t.line).split('|').map(function (s) { var m = /^\s*([AB]):\s*(.*)$/.exec(s); return { who: m ? m[1] : 'A', text: (m ? m[2] : s).trim() }; });
    var chat = F.h('div', 'ls-chat ls-listen et-chat', null, sc.area);
    var masks = [];
    function bubble(l) {
      var row = F.h('div', 'et-msg' + (l.who === 'B' ? ' them' : ''), null, chat);
      var port = F.h('span', 'et-port s', null, row);
      if (l.who === 'A' && window.Speaker && Speaker.CAST[va]) { var im = F.h('img', null, null, port); im.alt = ''; im.src = 'assets/characters/portrait-' + Speaker.CAST[va].art + '.png'; }
      else { port.appendChild(F.icon('person', 2)); }
      var b = F.h('span', 'et-bub', null, row);
      var shown = F.fill(l.text, { w: w });
      if (/\{[wW]\}/.test(l.text)) {
        var parts = l.text.split(/\{[wW]\}/);
        b.appendChild(document.createTextNode(F.fill(parts[0], {})));
        var m = F.h('span', 'ls-mask', '• • •', b); m.dataset.word = /^\{W\}/.test(l.text) ? F.cap(F.wt(w)) : F.wt(w); masks.push(m);
        b.appendChild(document.createTextNode(F.fill(parts.slice(1).join(''), {})));
      } else { b.textContent = shown; }
      return shown;
    }
    function play(slow) {
      var p = Promise.resolve();
      lines.forEach(function (l) {
        p = p.then(function () { return window.Speaker ? Speaker.say(l.who === 'A' ? sc.fig : null, F.fill(l.text, { w: w }), l.who === 'A' ? va : vb, slow) : null; })
          .then(function () { return F.wait(220); });
      });
      return p;
    }
    sc.show('Shh...');
    var p = Promise.resolve();
    lines.forEach(function (l) {
      p = p.then(function () { bubble(l); return window.Speaker ? Speaker.say(l.who === 'A' ? sc.fig : null, F.fill(l.text, { w: w }), l.who === 'A' ? va : vb) : null; })
        .then(function () { return F.wait(250); });
    });
    sc.cur = { text: '', voice: va };
    sc.replay = function (slow) { play(slow); };
    return p.then(function () {
      var ask = 'Which one for ' + (vb === 'lee' ? 'him' : 'her') + '?';
      sc.show(ask);
      if (window.Speaker) { Speaker.say(sc.fig, ask, va); }
      var opts = F.shuffle([w, other].filter(Boolean)).map(function (id) { return { key: id, word: id, text: F.wt(id), ok: id === w }; });
      return F.choose(sc, opts, {
        kind: 'card', ctx: ctx,
        onWrong: function () { sc.react('oops'); }
      });
    }).then(function (r) {
      masks.forEach(function (m) { m.textContent = m.dataset.word; m.className = 'et-new'; });
      sc.react('happy', r.first ? 'star' : null);
      sc.show('Yes! *' + F.cap(F.wt(w)) + '*.');
      return F.wait(650)
        .then(function () { return sc.cont(F.cap(F.wt(w))); })
        .then(function () { return { ok: r.first, missed: r.first ? [] : [w] }; });
    });
  });
})();

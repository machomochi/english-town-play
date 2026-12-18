/* EnglishTown first launch (Daniel, 16 Dec): after her name, two quick questions, then she plays.
   1. Language: no longer asked (18 Dec). S.lang starts as Chinese ('zh'), the help language (ui/parts/helplang.js);
      Settings switches it. 'zh' shows Chinese under the objective and under what people say.
   2. Voice pack: no longer asked (18 Dec). Every file, voices included, downloads on the start screen before Play
      (ui/parts/offline.js); FirstRun.pack() settles at once.
   0. Hello first (plans/research/first-ten-minutes.md idea 1, 17 Dec): before anything is asked, he greets her
      ("Hello!") and she answers from three replies. Her first right answer comes seconds after Play, not after the
      name, the story and the walk to the café (about 90 seconds when this was measured). Wrong picks wobble and stay
      until she finds it: day 1 can't be failed. Shown once, on a fresh save (no name yet); never with ?test=1.
   Window.FirstRun.hello(S), FirstRun.lang(S) and FirstRun.pack() each return a promise that settles when she has answered
   (at once when there is nothing to ask). main.js calls them in boot(), after the name box. */
(function () {
  'use strict';
  var SAVE = 'englishtown.save.v1';
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  // write one field into the stored save, leaving the rest of her progress exactly as it is
  function keep(field, value) {
    try { var j = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (j && typeof j === 'object' && j.v === 1) { j[field] = value; localStorage.setItem(SAVE, JSON.stringify(j)); } } catch (e) {}
  }
  function screen() { UI.open(false); var box = document.getElementById('box'); box.classList.add('fr'); var w = el('div', 'fr-wrap', null, box); return { box: box, w: w }; }
  function close(s) { s.box.classList.remove('fr'); UI.close(); }

  function hello(S) {
    var F = window.Formats;
    if (!S || S.name || window.TEST || !F || !F.screen || !F.choose) { return Promise.resolve(); }
    var sc = F.screen({ who: 'bf', voice: 'bf', title: 'Home', icon: 'house' });
    var opts = F.shuffle([{ key: 'Hello!', text: 'Hello!', ok: true, word: 'hello' }, { key: 'Bye!', text: 'Bye!', ok: false, word: 'bye' },
      { key: 'Sorry!', text: 'Sorry!', ok: false, word: 'sorry' }]);
    // no microphone yet: its permission question waits for her first speaking turn (first-ten-minutes.md idea 1)
    if (sc.mic && sc.mic.el) { sc.mic.el.style.display = 'none'; }
    sc.say('Hello!');
    return F.choose(sc, opts, { kind: 'reply', say: false, recall: false, ctx: {}, onWrong: function () { sc.react('oops'); return sc.say('Hello!', { keep: true }); } })
      .then(function () { return sc.her('Hello!'); })
      .then(function () { sc.react('happy', 'heart'); return new Promise(function (r) { setTimeout(r, 700); }); })
      .then(function () { UI.close(); }, function () { UI.close(); });
  }

  // The help language is no longer asked (Daniel, 18 Dec: "Chinese is default"): a new save starts in Chinese, and
  // Settings has the switch (ui/parts/helplang.js). A save that already chose keeps its choice.
  function lang(S) {
    var H = window.HelpLang, ok = H ? H.ids() : ['zh', 'en'], id = S && ok.indexOf(S.lang) >= 0 ? S.lang : (H ? H.DEFAULT : 'zh');
    if (S && S.lang !== id) { S.lang = id; keep('lang', id); }
    apply(id); return Promise.resolve();
  }
  function apply(l) { if (l) { document.documentElement.setAttribute('data-lang', l); } }

  // The voice pack is no longer asked (Daniel, 18 Dec: "make sure they're downloaded in the beginning"): everything
  // downloads on the start screen before Play (ui/parts/offline.js). Kept so main.js's call still works.
  function pack() { return Promise.resolve(); }

  window.FirstRun = { hello: hello, lang: lang, pack: pack, apply: apply };
})();

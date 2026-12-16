/* EnglishTown first launch (Daniel, 16 Dec): after her name, two quick questions, then she plays.
   1. Language: two big buttons, 中文 and English. Saved in the save as S.lang ('zh' or 'en'); 'zh' shows each
      objective's Chinese line under the English one (formats/formats.js, levels/goals-zh.js). Asked once.
   2. Voice pack (phone link only, ui/parts/offline.js): "Load the voice pack?" with a big green Yes and a small grey No.
      Yes starts the download in the background and the game starts at once; a small bar in the corner shows how far
      it got. No: the game plays online as before, and the question comes back next time she opens it.
   Window.FirstRun.lang(S) and FirstRun.pack() each return a promise that settles when she has answered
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

  function lang(S) {
    if (!S || S.lang === 'zh' || S.lang === 'en' || window.TEST) { apply(S && S.lang); return Promise.resolve(); }
    return new Promise(function (res) {
      var s = screen();
      el('div', 'fr-q', 'Language  ·  语言', s.w);
      var row = el('div', 'fr-row', null, s.w);
      [['zh', '中文'], ['en', 'English']].forEach(function (o) {
        var b = el('button', 'et-btn fr-big' + (o[0] === 'zh' ? ' fr-zh' : ''), o[1], row); b.type = 'button'; b.dataset.go = o[0] === 'zh' ? '1' : '';
        if (o[0] === 'zh') { b.lang = 'zh-Hans'; }
        b.onclick = function () { S.lang = o[0]; keep('lang', o[0]); apply(o[0]); close(s); res(); };
      });
      UI.onKey = function () { return true; };
    });
  }
  function apply(l) { if (l) { document.documentElement.setAttribute('data-lang', l); } }

  function pack() {
    var O = window.Offline;
    if (!O || !O.ready || window.TEST || O.state.done || O.wanted()) { return Promise.resolve(); }
    return O.ready.then(function (need) {
      if (!need || O.state.done) { return; }
      return new Promise(function (res) {
        var s = screen(), zh = document.documentElement.getAttribute('data-lang') === 'zh';
        var pic = el('div', 'fr-pic', null, s.w); if (window.Icons) { pic.appendChild(Icons.el('speaker', 4)); }
        el('div', 'fr-q', 'Load the voice pack?', s.w);
        if (zh) { var z = el('div', 'fr-zh-line', '下载语音包？', s.w); z.lang = 'zh-Hans'; }
        el('div', 'fr-note', 'Every voice in the game, about ' + O.megabytes() + ' MB. Then you can play without internet.', s.w);
        var row = el('div', 'fr-row', null, s.w);
        var yes = el('button', 'et-btn fr-big fr-yes', 'Yes', row); yes.type = 'button'; yes.dataset.go = '1';
        var no = el('button', 'et-btn fr-no', 'No', row); no.type = 'button';
        yes.onclick = function () { O.want(true); close(s); res(); };
        no.onclick = function () { O.want(false); close(s); res(); };
        UI.onKey = function () { return true; };
      });
    });
  }

  window.FirstRun = { lang: lang, pack: pack, apply: apply };
})();

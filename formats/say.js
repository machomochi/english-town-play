/* The letter board for writing one word (plans/lessons-plan.md, Pass 3, "Writing").
   Until 16 Dec this file was the "Say it or write it" format for words she knew well (Memory.mode 'type'). From the
   recall day every question is answered from memory (formats/recall.js), so that format is gone and only its board is
   left, used by recall's Write it on one-word turns (Finish the line, Listen in, What's this?, the morning pictures).

   Formats.letterBoard(parent, word, o) -> { el, inp, focus(), wrong(), clear(), key(k) -> true when used }
     No slots, so the length is not given away: an empty line that grows as she types or taps, the word's letters mixed
     with four extra letters as tiles (for thumbs; 40 by 40 px on phones), delete, and o.ok (the teal OK) beside it.
     A keyboard types straight in. On a phone the line asks for no phone keyboard (inputmode none): the tiles are it.
     o: { input(cls) -> the <input> to use (recall.js marks it [data-write]), ok(inp) -> the OK button, busy() -> true
     while a wrong answer is being shown, poke() on every change }.
   Formats.typeable(id) -> true for words of letters only, 2 to 9 of them.
   Plain script, no network, textContent only. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var h = F.h;

  function typeable(id) { var W = window.DATA && DATA.WORDS[id]; return !!(W && /^[a-z]{2,9}$/.test(W.t)); }
  F.typeable = typeable;

  function letterBoard(parent, word, o) {
    o = o || {};
    var busy = o.busy || function () { return false; }, poke = o.poke || function () {};
    var target = String(word || '').toLowerCase();
    var phone = document.body.classList.contains('phone');
    var bd = h('div', 'ls-recall-board', null, parent);
    var top = h('div', 'ls-recall-br', null, bd);   // the line, delete and OK in one row; the tiles under it
    var line = h('div', 'ls-recall-line', null, top);
    var inp = o.input ? o.input('ls-recall-in one') : h('input', 'ls-recall-in one');
    line.appendChild(inp);
    if (phone) { inp.setAttribute('inputmode', 'none'); }
    var tiles = h('div', 'ls-say-tiles', null, bd);
    var extra = F.shuffle('aeiourstnlmdhcbkpgwy'.split('').filter(function (c) { return target.indexOf(c) < 0; })).slice(0, Math.max(1, Math.min(4, 16 - target.replace(/[^a-z']/g, '').length)));   // a long answer (air conditioner) gets fewer spare letters, or its board lies on the sentence
    var letters = F.shuffle(target.split('').filter(function (c) { return /[a-z']/.test(c); }).concat(extra));
    if (/ /.test(target)) { letters.push(' '); }
    var tbs = letters.map(function (c) {
      var b = h('button', 'ls-tile' + (c === ' ' ? ' sp' : ''), c === ' ' ? 'space' : c, tiles); b.type = 'button'; b.dataset.l = c;
      b.addEventListener('click', function () { if (busy()) { return; } inp.value += c; sync(); poke(); });
      return b;
    });
    var tools = h('div', 'ls-say-tools', null, top);
    var back = h('button', 'et-btn ls-say-back', null, tools); back.type = 'button'; back.setAttribute('aria-label', 'Delete');
    back.appendChild(F.icon('back', 2));
    back.addEventListener('click', function () { if (busy()) { return; } inp.value = inp.value.slice(0, -1); sync(); poke(); });
    if (o.ok) { tools.appendChild(o.ok(inp)); }
    // the tiles follow the line, so tapping and typing stay in step
    function sync() {
      var need = {};
      inp.value.toLowerCase().split('').forEach(function (c) { need[c] = (need[c] || 0) + 1; });
      tbs.forEach(function (b) { var c = b.dataset.l; if (need[c] > 0) { need[c]--; b.disabled = true; } else { b.disabled = false; } });
      inp.style.width = Math.max(6, inp.value.length + 2) + 'ch';
    }
    inp.addEventListener('input', sync);
    sync();
    if (!phone) { setTimeout(function () { try { inp.focus(); } catch (e) {} }, 0); }
    return {
      el: bd, inp: inp,
      focus: function () { inp.focus(); },
      wrong: function () { line.classList.add('no'); setTimeout(function () { line.classList.remove('no'); }, 450); },
      clear: function () { inp.value = ''; sync(); },
      key: function (k) {   // keys that reach the game while the line is not focused
        if (document.activeElement === inp) { return false; }
        if (/^[a-z]$/.test(k)) { inp.value += k; sync(); poke(); return true; }
        if (k === 'backspace') { inp.value = inp.value.slice(0, -1); sync(); return true; }
        return false;
      }
    };
  }
  F.letterBoard = letterBoard;
})();

/* My bag from March on (ui/parts/bag.js): two tabs over the middle column.
     Things      the story's things she carries (life/bag.js Bag.list), today's newest first, then her presents
     Keepsakes   nine places, March to November, one keepsake each (Bag.keeps)
   A thing with lines to read (her film script, the shell's poem, her diary) opens them with Read: one tap says a line.
   June, from the evening of day 1 to day 11: the bag is stolen, so this is "My pockets", with the missing bag in the first place, and
   until day 20 Dad's photo is gone. November: a green KEEP or a red BACK on what Pat has stamped, and the six kinds of old money. December: the
   keepsakes stand on her shelf at home.
   Loaded with the later months (levels/later.js, SHARED). Needs ui/parts/bag.js and life/bag.js. Styles: ui/parts/bag.css.
   window.BagYear(kit) builds the middle; kit: ui/parts/bag.js. English only. Plain script, offline. */
(function () {
  'use strict';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var STAMP = { keep: 'KEEP', back: 'BACK' };

  // a story thing's picture: its own drawing, or the card of a word (also when its drawing isn't there yet), or a plain bag
  function pic(v, parent) {
    var word = v.word && DATA.WORDS[v.word] ? v.word : '';
    if (!v.pic && word) { return UI.pic(word, false, parent); }
    var e = UI.el('span', '', 'e pix', parent), im = document.createElement('img'); im.alt = ''; im.draggable = false;
    function none() { im.remove(); if (word) { UI.pic(word, false, e); } else { e.appendChild(k0('bag', 4)); } }
    if (!v.pic) { none(); return e; }
    im.onerror = none; im.src = v.pic; e.appendChild(im); return e;
  }
  function k0(n, size) { return window.Icons && Icons.el ? Icons.el(n, size) : document.createElement('i'); }

  window.BagYear = function (k) {
    var side = k.side, mid = k.mid, fresh = Bag.fresh(), lost = Bag.hidden(), SAY = Bag.SAY, tab = '', zone = '', body = null, B = {};
    Bag.seen();

    /* ---------- the side pocket ---------- */
    var ph = Bag.photo(); if (ph !== 'paper') { k.photo.classList.add(ph); }
    if (ph === 'gone') { k.photo.lastChild.textContent = '?'; k.photo.onclick = function () { mark(k.photo); photoGone(); k.speak([SAY.photo]); }; }
    if (lost) { k.name('My pockets'); k.title.querySelector('.et-ic').classList.add('lost'); }
    var old = Bag.old();
    if (old.length) {
      k.left.classList.add('two'); var o = UI.el('div', '', 'bag-note solo bag-old', k.left); UI.el('b', 'Old money', '', o); var oi = UI.el('span', '', '', o);
      old.forEach(function (n) { oi.appendChild(k.icon(n, 2)); });
    }

    /* ---------- the chosen thing, large ---------- */
    function mark(b) { [].forEach.call(document.querySelectorAll('.box.mybag .sel'), function (x) { x.classList.remove('sel'); }); if (b) { b.classList.add('sel'); } }
    function told(cls, art, line) { k.clear(cls); side.appendChild(art); UI.el('div', line, 'bag-line', side); k.ears([line]); }
    function photoGone() { var e = UI.el('span', '?', 'bag-print lost'); told('told', e, SAY.photo); }
    function show(v) {
      k.clear('thing' + (v.reads ? ' reads' : ''));
      // the picture with listen and slow beside it, so a long line still fits under it on the smallest phone
      var top = UI.el('div', '', 'bag-top', side), big = UI.el('div', '', 'bag-big', top); pic(v, big); if (v.stamp) { UI.el('b', STAMP[v.stamp], 'bag-stamp ' + v.stamp, big); }
      k.ears([v.name, v.line], top);
      if (v.month) { UI.el('div', v.place, 'bag-from', side); }
      UI.el('div', v.name, 'bag-word', side); UI.el('div', v.line, 'bag-line', side);
      if (v.reads) { var r = UI.el('button', 'Read', 'bag-open', side); r.onclick = function () { read(v); }; }
    }

    /* ---------- the middle ---------- */
    function card(v, grid, label) {
      var b = UI.el('button', '', 'bag-card', grid), p = UI.el('span', '', 'bag-pic', b); pic(v, p); UI.el('span', label, 'bag-w', b);
      if (v.stamp) { UI.el('b', STAMP[v.stamp], 'bag-stamp ' + v.stamp, p); }
      if (fresh.indexOf(v.key) >= 0) { UI.el('i', '', 'bag-dot', b); }
      k.cell(b, function () { show(v); }, [v.name, v.line]);
    }
    function things() {
      var list = Bag.list();
      if (!list.length && !lost && !Bag.away() && (k.have.length || k.shops.length)) { k.places3(); return k.have.length ? 0 : -1; }   // December: as in January
      var grid = UI.el('div', '', 'bag-grid many', body);
      if (lost) {
        var b = UI.el('button', '', 'bag-card bag-hole', grid); UI.el('span', '', 'bag-pic', b).appendChild(k.icon('bag', 4, 'lost')); UI.el('span', 'my bag', 'bag-w', b);
        k.cell(b, function () { told('told', k.icon('bag', 6, 'lost'), SAY.lost); }, [SAY.lost]);
      }
      list.forEach(function (v) { card(v, grid, v.short); }); k.have.forEach(function (w) { k.gift(w, grid); });
      while (grid.children.length < 8 || grid.children.length % 4) { k.hole(null, grid); }
      if (k.have.length && !Bag.away()) { k.people(); }
      return lost || list.length || k.have.length ? 0 : -1;
    }
    function keeps() {
      var grid = UI.el('div', '', 'bag-grid keeps', body), n = 0, last = -1;
      Bag.keeps().forEach(function (v) {
        var m = MONTHS[v.month - 1].slice(0, 3);
        if (v.got) { last = n++; card(v, grid, m); } else { UI.el('span', m, 'bag-hole', grid); }
      });
      return last;   // the newest one is open
    }
    function open(t, aloud) {
      tab = t; zone = ''; k.wipe(); mid.appendChild(bar); body = mid;
      for (var x in B) { B[x].classList.toggle('on', x === t); B[x].setAttribute('aria-pressed', x === t); }
      var i = t === 'keeps' ? keeps() : things();
      if (i >= 0) { k.choose(i); }
      else if (t === 'keeps') { told('told', k.icon(Bag.home() ? 'house' : 'heart', 5), Bag.home() ? SAY.shelf : SAY.keep); }
      else if (k.shops.length) { k.empty(); } else { told('told', k.icon('bag', 6), SAY.none); }
      if (aloud && window.Snd && Snd.beep) { Snd.beep('tap'); }
    }

    /* ---------- the lines of a thing: one tap says one ---------- */
    function read(v) {
      if (window.Snd && Snd.beep) { Snd.beep('page'); }
      k.wipe(); var top = UI.el('div', '', 'bag-ft bag-rt', mid), back = UI.el('button', 'Back', '', top); UI.el('b', v.name, '', top);
      back.onclick = function () { var t = tab; open(t, true); again(v.id); };
      var page = UI.el('div', '', 'bag-page', mid);
      v.reads.forEach(function (l, i) {
        var b = UI.el('button', '', 'bag-l', page); UI.el('span', String(i + 1), 'bag-no', b); UI.el('span', Array.isArray(l) ? l[1] : l, '', b);
        k.cell(b, function () {}, [l]);
      });
      var r = side.querySelector('.bag-open'); if (r) { r.remove(); }
      zone = 'read';
    }
    function again(id) { var l = tab === 'keeps' ? Bag.keeps().filter(function (v) { return v.got; }) : Bag.list(), i = l.findIndex(function (v) { return v.id === id; }); if (i >= 0) { k.choose(i + (lost && tab !== 'keeps' ? 1 : 0)); } }

    /* ---------- the tabs ---------- */
    var bar = UI.el('div', '', 'bag-tabs', mid), T = [['things', 'Things', 'bag'], ['keeps', 'Keepsakes', 'heart']];
    T.forEach(function (t) {
      var b = B[t[0]] = UI.el('button', '', 'bag-tab', bar); b.appendChild(k.icon(t[2], 2)); UI.el('span', t[1], '', b); b.onclick = function () { open(t[0], true); };
    });
    if (lost) { B.things.querySelector('.et-ic').classList.add('lost'); }   // no red bag anywhere while hers is gone
    var kept = Bag.keeps().filter(function (v) { return v.got; });
    if (kept.some(function (v) { return fresh.indexOf(v.key) >= 0; })) { UI.el('i', '', 'bag-dot', B.keeps); }
    // keys: up from the top row goes to the tabs, left and right change them, down goes back to the cards
    k.up = function () { if (zone === 'read') { return; } zone = 'tabs'; mark(B[tab]); };
    k.keys = function (key) {
      if (zone !== 'tabs') { return false; }
      if (/^(arrowleft|arrowright|a|d)$/.test(key)) { open(tab === 'things' ? 'keeps' : 'things', true); zone = 'tabs'; mark(B[tab]); return true; }
      if (/^(arrowdown|s|e| )$/.test(key)) { zone = ''; mark(null); k.choose(0); return true; }
      return /^(arrowup|w)$/.test(key);
    };
    open(!lost && !Bag.list().length && !k.have.length && (kept.length || Bag.home()) && !k.shops.length ? 'keeps' : 'things');
  };
})();

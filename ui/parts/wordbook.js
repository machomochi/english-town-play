/* My words (the book button, B): window.WordBook.open({album, save, sfx}) -> a promise.
   Left: the places, with how many of their words she has. Middle: only the words she has met, as big picture cards.
   Right: the chosen word, large, with listen and slow. Words she hasn't met are a count, never a wall of "?".
   album is the save's record of cards she has already looked at (js/alive.js). Styles: ui/parts/wordbook.css. */
(function () {
  'use strict';
  function open(o) {
    var UI = window.UI, S = ET.S(), W = DATA.WORDS;
    return new Promise(function (res) {
      UI.open(true); document.getElementById('box').classList.add('wbk');
      var known = Object.keys(S.known || {}).filter(function (w) { return W[w]; }), total = Object.keys(W).length;
      function gold(w) { return !!(window.Memory && Memory.mastered(w)); }
      function fresh(w) { return !o.album[w] && (S.todayWords || []).indexOf(w) >= 0; }
      var nGold = known.filter(gold).length;
      var h = UI.head('My words'), hr = UI.el('span', '', 'wbk-sum', h);
      var bar = UI.el('span', '', 'et-bar', hr); UI.el('i', '', '', bar).style.width = 100 * known.length / Math.max(1, total) + '%';
      UI.el('b', known.length + ' / ' + total, '', hr);
      if (nGold) { var ng = UI.el('b', '', 'wbk-ng', hr); ng.title = 'Mastered'; ng.appendChild(Icons.el('star', 1)); ng.appendChild(document.createTextNode(String(nGold))); }

      var body = UI.el('div', '', 'wbk-body'), rail = UI.el('div', '', 'wbk-rail', body), mid = UI.el('div', '', 'wbk-mid', body), col = UI.el('div', '', 'wbk-col', body), side = UI.el('div', '', 'wbk-side', col);
      var seen = {}, places = Object.keys(DATA.SHOPS).map(function (id) { var s = DATA.SHOPS[id]; s.words.forEach(function (w) { seen[w] = 1; }); return { id: id, name: id === 'cafe' ? 'Café' : UI.nice(s.name), voice: s.voice, all: s.words }; });
      var extra = known.filter(function (w) { return !seen[w]; });
      if (extra.length) { places.push({ id: 'more', name: 'More words', all: extra }); }
      places.forEach(function (p) { p.have = p.all.filter(function (w) { return S.known[w] && W[w]; }); });
      // places she has words from come first; the others wait below, quieter
      places = places.filter(function (p) { return p.have.length; }).concat(places.filter(function (p) { return !p.have.length; }));
      var at = 0, sel = 0, cards = [];

      function face(p, parent) {
        var c = window.Speaker && Speaker.CAST && Speaker.CAST[p.voice], f = UI.el('span', '', 'wbk-face', parent);
        if (!c) { f.appendChild(Icons.el('book', 2)); return; }
        var im = document.createElement('img'); im.alt = ''; im.draggable = false; im.src = 'assets/characters/' + Speaker.head(p.voice) + '.png';
        im.onerror = function () { im.remove(); f.appendChild(Icons.el('person', 2)); }; f.appendChild(im);
      }
      places.forEach(function (p, i) {
        var b = UI.el('button', '', 'wbk-place' + (p.have.length ? '' : ' none'), rail); p.b = b; face(p, b);
        var t = UI.el('span', '', 'wbk-pt', b), nm = UI.el('b', p.name, '', t); UI.el('span', p.have.length + ' / ' + p.all.length, '', t);
        if (p.have.some(fresh)) { UI.el('i', '', 'wbk-dot', b); }
        b.onclick = function () { o.sfx('pop'); show(i); };
        // one long word ("Appointments") steps down until it stays inside its button
        if (nm.scrollWidth > nm.clientWidth) { b.classList.add('long'); }
        for (var px = parseFloat(getComputedStyle(nm).fontSize) || 13; nm.scrollWidth > nm.clientWidth && px > 10; px -= 0.5) { nm.style.fontSize = px + 'px'; }
      });

      function big(w) {
        side.textContent = '';
        if (!w) { return; }
        UI.pic(w, false, UI.el('div', '', 'wbk-big', side)); UI.el('div', W[w].t, 'wbk-word', side);
        var r = UI.el('div', '', 'wbk-hear', side), a = UI.icon(UI.el('button', '', 'ico', r), 'speaker', '', 'Listen'), s = UI.icon(UI.el('button', '', 'ico', r), 'turtle', '', 'Slow');
        a.onclick = function () { Snd.say(W[w].t); }; s.onclick = function () { Snd.say(W[w].t, 'nar', true); };
        if (gold(w)) { var g = UI.el('div', '', 'wbk-gold', side); g.appendChild(Icons.el('star', 1)); UI.el('span', 'You know it well', '', g); }
      }
      function choose(i, speak) {
        if (!cards.length) { return; }
        sel = (i + cards.length) % cards.length;
        cards.forEach(function (c, j) { c.b.classList.toggle('sel', j === sel); });
        var c = cards[sel]; c.b.scrollIntoView({ block: 'nearest' }); big(c.w);
        if (speak) { o.sfx('pop'); Snd.say(W[c.w].t); o.album[c.w] = 1; c.b.classList.remove('fresh'); }
      }
      function show(i) {
        at = (i + places.length) % places.length; var p = places[at]; cards = []; mid.textContent = ''; mid.scrollTop = 0;
        places.forEach(function (x, j) { x.b.classList.toggle('on', j === at); }); p.b.scrollIntoView({ block: 'nearest' });
        if (p.have.length) {
          var grid = UI.el('div', '', 'wbk-grid', mid);
          p.have.forEach(function (w, j) {
            var b = UI.el('button', '', 'wbk-card' + (fresh(w) ? ' fresh' : '') + (gold(w) ? ' gold' : ''), grid);
            UI.pic(w, false, UI.el('span', '', 'wbk-pic', b)); UI.el('span', W[w].t, 'wbk-w', b);
            if (gold(w)) { b.appendChild(Icons.el('star', 1, 'wbk-star')); }
            b.onclick = function () { choose(j, true); }; cards.push({ b: b, w: w });
          });
        }
        var left = p.all.length - p.have.length;
        if (p.have.length) { if (left > 0) { UI.el('div', left + ' more to find here', 'wbk-left', mid); } }
        else {
          var e = UI.el('div', '', 'wbk-none', mid), who = window.Speaker && Speaker.name ? Speaker.name(p.voice) : ''; face(p, e);
          UI.el('div', 'Say hello to ' + (who || p.name) + ' to get your first word here.', 'wbk-left', e);
        }
        big(null); choose(0, false);
      }

      var x = UI.el('button', 'OK', '', col); x.dataset.go = 1;
      x.onclick = function () { known.forEach(function (w) { o.album[w] = 1; }); o.save(); res(); };
      function cols() { var t = cards[0] && cards[0].b.offsetTop, n = cards.filter(function (k) { return k.b.offsetTop === t; }).length; return n || 1; }
      UI.onKey = function (k) {
        if (k === 'escape' || k === 'b') { x.click(); return true; }
        if (k === 'tab') { show(at + 1); return true; }
        if (k === 'arrowright' || k === 'd') { choose(sel + 1); return true; }
        if (k === 'arrowleft' || k === 'a') { choose(sel - 1); return true; }
        // up and down past the last row go to the next place, so every place can be reached by keys
        if (k === 'arrowdown' || k === 's') { if (sel + cols() < cards.length) { choose(sel + cols()); } else { show(at + 1); } return true; }
        if (k === 'arrowup' || k === 'w') { if (sel - cols() >= 0) { choose(sel - cols()); } else { show(at - 1); } return true; }
        if ((k === 'e' || k === ' ') && cards.length) { choose(sel, true); return true; }
      };
      o.sfx('page'); show(0);
    });
  }
  window.WordBook = { open: open };
})();

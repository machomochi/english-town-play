/* My bag (the bag button at the top, or I): what she carries, what the month is for, and who she can give presents to.
   Which thing belongs to which month: plans/inventory.md. The look: plans/ui-spec.md, "My bag".

   Left, the side pocket: her dad's photo (a tap opens the close-up, ui/parts/photo.js), then what she is saving for:
   the same line as the bottom of Today's mission (Mission.aim), and her wish from the wish tree (jobs/wish.js; a tap
   opens the mirror with the thing on her).
   Middle: the presents she carries (life/presents.js, three at most). An empty place shows someone who sells presents.
   Under them, the neighbours she can give them to.
   Right: the one she taps, large. A present shows its word, listen and slow; a person shows where to find them.
   English only: no Chinese line on this screen.
   From March the middle has two tabs, the story's things and the keepsakes: ui/parts/bag-year.js (loaded with the later months).

   window.BagScreen
     open()      the screen -> a promise, resolved when she closes it
     count()     how many presents she carries (the number on the button)
     refresh()   draws that number again (by itself whenever a screen closes)
     LINES       every line it says, for the recordings (tools/life-lines.js)
   Nothing is saved here. Needs js/games.js (UI), ui/icons.js, js/main.js (ET), life/presents.js. Styles: ui/parts/bag.css.
   Plain script, offline. All text goes in with textContent. */
(function () {
  'use strict';
  var KEY = 'i';
  var L = {
    give: 'This is for you!',                                            // what she says when she gives it (life/presents.js)
    empty: "My bag is empty. Let's buy a present for a friend!",
    none: "There's nothing in here today. Let's go out!",                // no shop here sells presents (February)
    // who sells presents (jobs/buy.js Buy.SHOPS)
    sells: { bakery: 'Mrs Lee sells cake at the bakery.', noodles: 'Uncle Bo sells noodles at his shop.', flowers: 'Lily sells flowers at her stall.' },
    // where each neighbour stands (places/old-town.js people); from March on a month writes `where` on the person instead
    where: { lau: 'Grandpa Lau is by the big tree.', wu: 'Mr Wu is at the chess tables.', fong: 'Auntie Fong is outside her house.',
      chen: 'Miss Chen is outside the school.', jo: 'Farmer Jo is at the farm.', ho: 'Mr Ho is outside the shop.',
      // February, Market Lane (places/market-lane.js)
      mrlau: 'Mr Lau is at his door downstairs.', porter: 'Mr Ho is in the truck yard.', slicksam: 'Sam is on Bargain Street today.' }
  };
  var FACES = /^(lau|wu|fong|chen|jo|ho)$/;   // January's six neighbours have a face file of their own
  var TREE = 'Make a wish at the wish tree.', NOW = 'I can buy it now!';
  var $ = function (id) { return document.getElementById(id); };
  function S() { return window.ET && ET.S ? ET.S() : null; }
  function icon(name, s, cls) { return window.Icons ? Icons.el(name, s || 2, cls) : document.createElement('span'); }
  function nice(t) { return window.UI && UI.nice ? UI.nice(t) : String(t || ''); }
  function presents() { return window.Presents && Presents.bag ? Presents.bag() : []; }
  function count() { return presents().length; }
  function places() { return window.Places && Places.open ? Places.open().map(function (k) { return Places.get(k); }) : []; }

  /* ---------- the people ---------- */
  // A person's painted face: by voice (ui/parts/speaker.js), else January's face files, else a portrait.
  function faceOf(voice, id, who, cls, parent) {
    var c = window.Speaker && Speaker.CAST && Speaker.CAST[voice || id], w = UI.el('span', '', 'bag-face ' + (cls || ''), parent), im = document.createElement('img');
    var list = c ? [Speaker.head(voice || id)] : FACES.test(id) ? ['face-' + id] : ['portrait-' + who, 'face-' + id];
    im.alt = ''; im.draggable = false;
    im.onerror = function () { list.shift(); if (list.length) { im.src = 'assets/characters/' + list[0] + '.png'; } else { im.remove(); w.appendChild(icon('person', 2)); } };
    im.src = 'assets/characters/' + list[0] + '.png'; w.appendChild(im); return w;
  }
  // Everyone out in the street today who says hello, so takes a present (places/visits.js Visits.person).
  function neighbours() {
    return places().reduce(function (out, p) { return out.concat((p.people || []).filter(function (q) { return q.say && !q.shop && !(q.when && !q.when()); })); }, []);
  }
  // Who sells something to go this month (jobs/buy.js): the person, what they sell. First the ones with nothing in her bag yet.
  function sellers(have) {
    var M = (window.Buy && Buy.SHOPS) || {}, out = [];
    places().forEach(function (p) {
      (p.B || []).forEach(function (b) {
        if (M[b.id]) { out.push({ id: b.id, voice: M[b.id].voice, name: nice(b.who || b.name), goods: M[b.id].menu, line: L.sells[b.id] || '' }); }
      });
    });
    var got = function (x) { return x.goods.some(function (g) { return have.indexOf(g.id) >= 0; }) ? 1 : 0; };
    return out.filter(function (x) { return !got(x); }).concat(out.filter(got));
  }

  /* ---------- the side pocket's small notes: what she is saving for ---------- */
  // text: "For your friend: 15 of 740 coins" -> the goal, the amount (the word "coins" as a coin, so it stays on one line),
  // and a bar when it has a total. pic: a picture beside it. tap: makes the note a button.
  function note(parent, text, pic, tap) {
    var i = text.indexOf(': '), m = /(\d+) of \D?(\d+)/.exec(text), box = UI.el(tap ? 'button' : 'div', '', 'bag-note', parent);
    if (tap) { box.onclick = tap; }
    if (pic) { pic.classList.add('bag-np'); box.appendChild(pic); }
    var t = UI.el('span', '', 'bag-nt', box);
    if (i < 0) { UI.el('span', text, '', t); return; }
    UI.el('b', text.slice(0, i), '', t);
    var amt = text.slice(i + 2), coins = / (coins|shells)$/.test(amt), a = UI.el('span', '', coins ? 'bag-amt' : '', t);
    if (coins) { a.appendChild(icon('coin', 1)); a.title = amt; } UI.el('span', amt.replace(/ (coins|shells)$/, ''), '', a);
    if (m) { UI.el('i', '', '', UI.el('span', '', 'et-bar', t)).style.width = Math.min(100, 100 * m[1] / Math.max(1, m[2])) + '%'; }
  }
  // her wish: the thing itself; no wish yet: the tree that takes one, while it can be reached and there is something left to wish for
  function wishNote(parent, s, close) {
    if (window.Actors && Actors.costume && Actors.costume('her')) { return; }   // another world's clothes: her wish waits at home
    var it = window.Wish && Wish.item ? Wish.item() : null, W = window.Wardrobe;
    if (it) {
      var cv = document.createElement('canvas');
      note(parent, s.coins >= it.price ? it.name + ': ' + NOW : Wish.line(), W && W.thing ? cv : null, W ? function () { close('wish'); } : null);
      if (W && W.thing) { requestAnimationFrame(function () { W.thing(it.id, cv); }); }
    } else if (window.Wish && (DATA.ITEMS || []).some(function (x) { return x.price > 0 && (s.owned || []).indexOf(x.id) < 0; }) &&
      places().some(function (p) { return (p.spots || []).some(function (q) { return q.id === 'wish-tree'; }); })) {
      var im = document.createElement('img'); im.src = 'assets/world/prop-wish-tree.png'; im.alt = ''; im.draggable = false;
      note(parent, TREE, im);
    }
  }

  /* ---------- the screen ---------- */
  // t: a line of hers, or [voice, line]
  function say(t, slow) { var a = Array.isArray(t) ? t : ['nar', t]; return window.Snd ? Promise.resolve(Snd.say(a[1], a[0], slow)) : Promise.resolve(); }
  // Resolves 'photo' when she taps the photo, 'wish' when she taps her wish, else ''.
  function screen() {
    return new Promise(function (res) {
      var s = S(), W = DATA.WORDS, done = false;
      function close(r) { if (done) { return; } done = true; res(r || ''); }
      UI.open(true); $('box').classList.add('mybag');
      var head = UI.el('div', '', 'nm'), title = UI.el('span', '', '', head);
      title.appendChild(icon('bag', 2)); var titleText = document.createTextNode('My bag'); title.appendChild(titleText);
      var money = UI.el('span', '', 'bag-money', head); money.appendChild(icon('coin', 2)); UI.el('b', String(s.coins | 0), '', money);

      var body = UI.el('div', '', 'bag-body');
      // one picture pixel = a whole number of screen pixels, on every density (a card is 48 px)
      body.style.setProperty('--pp', 48 / (window.devicePixelRatio || 1) + 'px');
      var left = UI.el('div', '', 'bag-pocket', body), mid = UI.el('div', '', 'bag-mid', body), col = UI.el('div', '', 'bag-col', body), side = UI.el('div', '', 'bag-side', col);

      /* left: her dad's photo, and what she is saving for */
      var ph = UI.el('button', '', 'bag-photo', left); ph.title = 'Dad and me';
      UI.el('span', '', 'bag-print', ph); UI.el('span', 'Dad and me', '', ph);
      ph.onclick = function () { close('photo'); };
      var aim = window.Mission && Mission.aim ? Mission.aim(s) : '', far = window.Bag && Bag.away(); if (aim) { note(left, aim); }
      if (!far) { wishNote(left, s, close); }   // (the wish tree and the mirror are at home, not in another world)
      var alone = left.querySelectorAll('.bag-note'); if (alone.length === 1 && !alone[0].querySelector('.bag-np')) { alone[0].classList.add('solo'); alone[0].insertBefore(icon('coin', 4), alone[0].firstChild); }

      /* middle: the places in her bag, then the neighbours */
      var cells = [], sel = -1, have = presents(), max = (window.Presents && Presents.BAG) || 3, shops = sellers(have);
      function cell(b, show, words) { var i = cells.length; cells.push({ b: b, show: show, words: words }); b.onclick = function () { choose(i, true); }; }
      function gift(w, grid) {
        var b = UI.el('button', '', 'bag-card', grid); UI.pic(w, false, UI.el('span', '', 'bag-pic', b)); UI.el('span', W[w].t, 'bag-w', b);
        cell(b, function () { showPresent(w); }, [W[w].t, L.give]);
      }
      function hole(x, grid) {
        if (!x) { UI.el('span', '', 'bag-hole', grid); return; }
        var b = UI.el('button', '', 'bag-card bag-hole', grid); faceOf(x.voice, x.id, '', '', b); UI.el('b', x.name, '', b);
        var g = UI.el('span', '', 'bag-goods', b); x.goods.forEach(function (m) { UI.pic(m.id, false, g); });
        cell(b, function () { showSeller(x); }, x.line ? [x.line] : []);
      }
      function people() {
        var folk = neighbours(); if (!folk.length) { return; }
        var ft = UI.el('div', '', 'bag-ft', mid), friends = folk.filter(function (q) { return (s.friends || {})[q.id] > 0; }).length;
        UI.el('b', have.length ? 'Give it to a friend' : 'My friends', '', ft); UI.el('span', friends + ' of ' + folk.length, '', ft);
        var fr = UI.el('div', '', 'bag-folk', mid);
        folk.forEach(function (q) {
          var n = (s.friends || {})[q.id] | 0, name = nice(q.name), where = q.where || L.where[q.id] || '';
          var b = UI.el('button', '', 'bag-who' + (n ? '' : ' none'), fr); faceOf(q.voice, q.id, q.who, '', b); UI.el('b', name, '', b);
          if (n) { var hn = UI.el('span', '', 'bag-n', b); hn.appendChild(icon('heart', 1)); UI.el('span', String(n), '', hn); }
          cell(b, function () { showFriend(q, name, where, n); }, where ? [where] : []);
        });
      }
      // three big places for her presents, an empty one with someone who sells them, and the neighbours
      function places3() {
        var grid = UI.el('div', '', 'bag-grid', mid); have.forEach(function (w) { gift(w, grid); });
        for (var i = have.length; i < max; i++) { hole(shops[i - have.length], grid); }
        people();
      }

      /* right: what she chose, large */
      function clear(cls) { side.textContent = ''; side.className = 'bag-side' + (cls ? ' ' + cls : ''); side.scrollTop = 0; }
      function ears(words, parent) {
        var r = UI.el('div', '', 'bag-hear', parent || side), a = UI.icon(UI.el('button', '', 'ico', r), 'speaker', '', 'Listen'), b = UI.icon(UI.el('button', '', 'ico', r), 'turtle', '', 'Slow');
        a.onclick = function () { speak(words); }; b.onclick = function () { speak(words, true); };
      }
      var turn = 0;
      function speak(words, slow) { var me = ++turn; words.reduce(function (p, t) { return p.then(function () { return me === turn && !done ? say(t, slow) : null; }); }, Promise.resolve()); }
      function showPresent(w) {
        clear(); UI.pic(w, false, UI.el('div', '', 'bag-big', side)); UI.el('div', W[w].t, 'bag-word', side); ears([W[w].t, L.give]); UI.el('div', '“' + L.give + '”', 'bag-line', side);
      }
      // a face, and one sentence that starts with the name ("Uncle Bo sells noodles at his shop."), the name in bold
      function showPerson(face, name, line, cls) {
        clear(cls); faceOf(face[0], face[1], face[2], 'big', side);
        if (!line) { UI.el('div', name, 'bag-word', side); return; }
        var d = UI.el('div', '', 'bag-line', side), cut = line.indexOf(name) === 0 ? name.length : 0;
        UI.el('b', line.slice(0, cut), '', d); d.appendChild(document.createTextNode(line.slice(cut))); ears([line]);
      }
      function showFriend(q, name, where, n) {
        showPerson([q.voice, q.id, q.who], name, where);
        var g = UI.el('div', '', 'bag-got', side); if (n) { g.appendChild(icon('heart', 1)); } UI.el('span', n ? n + (n === 1 ? ' present from me' : ' presents from me') : 'No presents yet', '', g);
      }
      function showSeller(x) {
        showPerson([x.voice, x.id, ''], x.name, x.line, 'seller');
        var g = UI.el('div', '', 'bag-menu', side);
        x.goods.forEach(function (m) { var r = UI.el('span', '', '', g); UI.pic(m.id, false, r); var p = UI.el('span', '', 'bag-pr', r); p.appendChild(icon('coin', 1)); UI.el('span', String(m.price), '', p); });
      }
      function showEmpty() {
        var t = shops.length ? L.empty : L.none, cut = t.indexOf('. ') + 1;
        clear('empty'); side.appendChild(icon('bag', 6)); UI.el('div', t.slice(0, cut), 'bag-word', side); UI.el('div', t.slice(cut + 1), 'bag-line', side); ears([t]);
      }
      function choose(i, aloud) {
        if (i < 0 || i >= cells.length) { return; }
        sel = i; cells.forEach(function (c, j) { c.b.classList.toggle('sel', j === i); });
        var c = cells[i]; if (c.b.scrollIntoView) { c.b.scrollIntoView({ block: 'nearest' }); }
        c.show(); if (aloud) { if (window.Snd && Snd.beep) { Snd.beep('tap'); } speak(c.words); }
      }

      var ok = UI.el('button', 'OK', '', col); ok.dataset.go = 1; ok.onclick = function () { close(''); };
      // up and down go to the nearest card in the next row (true), left and right along the cards
      function row(dir) {
        var a = cells[sel]; if (!a) { choose(0); return true; }
        var r = a.b.getBoundingClientRect(), best = -1, score = 1e9;
        cells.forEach(function (c, j) {
          var q = c.b.getBoundingClientRect(), dy = (q.top - r.top) * dir; if (dy < r.height / 3) { return; }
          var d = dy * 4 + Math.abs(q.left + q.width / 2 - r.left - r.width / 2); if (d < score) { score = d; best = j; }
        });
        choose(best); return best >= 0;
      }
      // what ui/parts/bag-year.js works with; it may set keys(k) -> true when it used the key, and up() for "up" from the top row
      var kit = { s: s, have: have, shops: shops, left: left, mid: mid, side: side, photo: ph, icon: icon, cell: cell, gift: gift, hole: hole, people: people, places3: places3,
        clear: clear, ears: ears, empty: showEmpty, speak: speak, choose: choose, title: title, name: function (t) { titleText.nodeValue = t; },
        wipe: function () { cells.length = 0; sel = -1; mid.textContent = ''; mid.scrollTop = 0; } };
      UI.onKey = function (k) {
        if (k === 'escape' || k === KEY) { close(''); return true; }
        if (kit.keys && kit.keys(k)) { return true; }
        if (k === 'arrowright' || k === 'd') { choose(Math.min(cells.length - 1, sel + 1)); return true; }
        if (k === 'arrowleft' || k === 'a') { choose(Math.max(0, sel - 1)); return true; }
        if (k === 'arrowdown' || k === 's') { row(1); return true; }
        if (k === 'arrowup' || k === 'w') { if (!row(-1) && kit.up) { kit.up(); } return true; }
        if (k === 'e' || k === ' ') { if (sel >= 0) { choose(sel, true); } return true; }
      };
      if (window.BagYear && window.Bag && Bag.on()) { BagYear(kit); } else { places3(); if (have.length) { choose(0); } else { showEmpty(); } }
      if (window.Snd && Snd.beep) { Snd.beep('page'); }
    });
  }

  // the screen; her dad's photo or the mirror when she taps one, then the screen again
  function open() {
    if (!window.UI || !S() || !window.DATA) { return Promise.resolve(); }
    return screen().then(function (r) {
      var next = r === 'photo' && window.Story && Story.photo ? Story.photo() : r === 'wish' && window.Wardrobe ? Wardrobe.open({ tab: 'things', pick: (Wish.item() || {}).id }) : null;
      return next ? Promise.resolve(next).then(open) : null;
    });
  }

  /* ---------- the button: first in the top row, with the number of presents in the bag ---------- */
  var btn = null, num = null;
  function refresh() {
    if (!num || !window.ET || !ET.loaded) { return; }
    var n = count(), B = window.Bag && Bag.on() ? Bag : null, gone = !!B && B.hidden();
    num.textContent = n ? String(n) : ''; num.style.display = n ? '' : 'none';
    btn.setAttribute('aria-label', gone ? 'My pockets' : n ? 'My bag, ' + n : 'My bag');
    btn.classList.toggle('gone', gone); btn.classList.toggle('new', !!B && B.fresh().length > 0);   // June; a story thing she hasn't looked at yet
  }
  function press() { var e = window.ET; if (!e || !window.UI || UI.isOpen || (e.G && e.G.busy)) { return; } e.run(open); }
  function addButton() {
    var tools = document.querySelector('.stage > .tools'); if (!tools || $('b-bag')) { return; }
    btn = document.createElement('button'); btn.id = 'b-bag'; btn.className = 'et-btn sq'; btn.title = 'My bag (I)';
    btn.appendChild(icon('bag', 2)); num = document.createElement('span'); num.className = 'bag-num'; btn.appendChild(num);
    tools.insertBefore(btn, tools.firstChild);
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); press(); });
    // the bag changes only inside a screen (a shop counter, a neighbour), so the number is drawn again when one closes
    var shut = UI.close; UI.close = function () { var r = shut.apply(this, arguments); refresh(); return r; };
    refresh();
  }
  window.addEventListener('keydown', function (e) {
    // (defaultPrevented: the same press has just closed it, js/main.js)
    if (e.defaultPrevented || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.repeat || !e.key || e.key.toLowerCase() !== KEY) { return; }
    if (window.UI && !UI.isOpen) { e.preventDefault(); press(); }
  });

  window.BagScreen = { open: open, count: count, refresh: refresh, LINES: L };
  function boot() { if (window.UI) { addButton(); } }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); } else { setTimeout(boot, 0); }
})();

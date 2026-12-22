/* Today's mission: a paper note at the top right of the game. Click it or press T to open a popup
   that says what to do now, with the day's three shops and going home as a tick list.
   Needs ui/ui.css, ui/icons.js, ui/kit.js, js/games.js (window.UI) and js/main.js (window.ET, loaded after this file).
   All text goes in with textContent. Safe from file://. */
(function () {
  'use strict';
  var KEY = 't';
  var seen = '';           // the mission text she last opened
  var btn = null;

  function $(id) { return document.getElementById(id); }
  function D() { return window.DATA; }

  // Mission pictures come in as emoji from the game data. Show the pixel version instead:
  // the word card whose emoji matches (assets/cards/card-<id>.png), else a pixel icon, else the emoji.
  var ICON = { '❤️': 'heart', '❤': 'heart', '🌙': 'moon', '🏆': 'prize', '🌞': 'sun', '☀️': 'sun', '⭐': 'star', '📝': 'note', '📱': 'phone', '🛍️': 'bag' };
  function cardFor(emoji) {
    var W = (D() && D().WORDS) || {};
    for (var k in W) { if (W[k] && !W[k].col && W[k].p === emoji) { return k; } }
    return '';
  }
  // word: a word id whose card to show (a place's goWord, from February on); else the card whose emoji matches
  function pic(emoji, parent, cls, word) {
    var sp = document.createElement('span'); sp.className = 'ico mpic ' + (cls || '');
    var W = (D() && D().WORDS) || {}, id = (word && W[word] ? word : '') || (emoji && cardFor(emoji));
    if (id) {
      var im = document.createElement('img'); im.alt = ''; im.draggable = false;
      im.onerror = function () { sp.textContent = emoji; sp.classList.remove('mpix'); };
      im.src = 'assets/cards/card-' + id + '.png'; sp.classList.add('mpix'); sp.appendChild(im);
    } else if (emoji && window.Icons && ICON[emoji] && Icons.names.indexOf(ICON[emoji]) >= 0) {
      sp.classList.add('mpix'); sp.appendChild(Icons.el(ICON[emoji], 2));
    } else { sp.textContent = emoji || ''; }
    parent.appendChild(sp); return sp;
  }

  // The day's list: each shop, then go home and sleep. done / now come from the saved game.
  function dayList(S) {
    var shops = (D().DAYS || [])[S.day - 1] || [];
    var list = shops.map(function (id, i) {
      var sh = D().SHOPS[id] || {};
      var done = S.phase === 'tasks' ? i < S.visit : (S.phase === 'nap' || S.phase === 'asleep');
      return { label: (window.Levels && Levels.why && Levels.why(id, S.day)) || sh.go || id, pic: sh.goPic || '', word: sh.goWord || '', done: done };
    });
    // his evening (ui/parts/pickup.js): the pick-up line only once the visits are done, so she can't go early, with where he waits
    var pick = window.PickUp && PickUp.on() && (S.phase === 'nap' || S.phase === 'asleep');
    if (pick) { var who = window.UI && UI.nice ? UI.nice((window.CONFIG && CONFIG.boyfriendName) || 'him') : 'him', at = PickUp.where ? PickUp.where(S.day) : '';
      list.push({ label: 'Pick ' + who + ' up' + (at ? ' at ' + at : ''), pic: '❤️', done: S.phase === 'asleep' || !!S.carry || PickUp.done(S) }); }
    list.push({ label: 'Go home and sleep', pic: '🏠', done: S.phase === 'asleep' });
    var now = S.phase === 'tasks' ? S.visit : S.phase === 'nap' ? shops.length + (pick && (S.carry || PickUp.done(S)) ? 1 : 0) : -1;
    return { list: list, now: now };
  }

  // What the month is for, one short line beside the day: January's friend's money (LEVEL.debt: she puts a little aside
  // after every job, apart from the coins she spends), from February the next rent (life/rent.js).
  function aim(S) {
    var lv = (D() && D().LEVEL) || {}, d = lv.debt;
    if (d && d.total && d.each) {
      var jobs = (S.day - 1) * 3 + (S.phase === 'tasks' ? S.visit : S.phase === 'nap' || S.phase === 'asleep' ? 3 : 0);
      return 'For your friend: ' + Math.min(d.total, jobs * d.each) + ' of ' + d.total + ' coins';
    }
    var r = window.Rent && Rent.next ? Rent.next() : null;
    return r ? 'Rent: ' + r.amount + ' on day ' + r.day : '';
  }

  function open() {
    var ET = window.ET, UI = window.UI;
    if (!ET || !UI) { return Promise.resolve(); }
    return new Promise(function (res) {
      var S = ET.S(), q = ET.quest();
      seen = q.text || '';
      if (btn) { btn.classList.remove('new'); }
      UI.open(false);
      var box = $('box');
      box.classList.add('mission');
      var head = UI.el('div', '', 'nm');
      head.appendChild(window.Icons ? Icons.el('note', 2) : document.createTextNode('📝'));
      UI.el('span', "Today's mission", '', head);
      var sound = UI.icon(UI.el('button', '', 'ico', head), 'speaker', '🔊', 'Listen');
      sound.onclick = function () { if (window.Snd) { Snd.say(q.say || q.text); } };
      // what to do now, big
      var now = UI.el('div', '', 'now');
      pic(q.pic || '', now, 'big', q.word || (q.stop && (D().SHOPS[q.stop] || {}).goWord));
      // the help language under the mission, as under what people say (player review, 18 Dec: the list was English only)
      var nt = UI.el('div', '', 'now-t', now), ns = UI.el('span', q.text || '', '', nt);
      if (window.HelpLang) { HelpLang.under(ns, q.text || ''); }
      // the day's tick list
      if (S.phase === 'tasks' || S.phase === 'nap' || S.phase === 'asleep') {
        var d = dayList(S), ul = UI.el('div', '', 'list');
        d.list.forEach(function (t, i) {
          var row = UI.el('div', '', 'et-task' + (i === d.now ? ' now' : '') + (t.done ? ' done' : ''), ul);
          var pt = UI.el('span', '', 'et-pt', row);
          if (i === d.now && window.Icons) { pt.appendChild(Icons.el('cursor', 1, 'et-cur')); }
          var bx = UI.el('span', '', 'et-box', row);
          if (t.done) { if (window.Icons) { bx.appendChild(Icons.el('tick', 1)); } else { bx.textContent = '✓'; } }
          pic(t.pic, row, '', t.word);
          var rt = UI.el('div', '', 'et-task-t', row), rs = UI.el('span', t.label, '', rt);
          if (window.HelpLang) { HelpLang.under(rs, t.label); }
        });
      }
      var foot = UI.el('div', '', 'more');
      var pl = $('pl');
      var fl = UI.el('div', '', 'foot-t', foot), am = aim(S);
      var row = UI.el('div', '', 'foot-r', fl);
      UI.el('span', (pl && pl.textContent ? pl.textContent + '  ·  ' : '') + 'Day ' + S.day + '/' + ((D() && D().DAYS && D().DAYS.length) || 12), 'day', row);
      if (am) { UI.el('span', am, 'aim', row); if (window.HelpLang) { HelpLang.under(row, am); } }
      var ok = UI.el('button', 'OK', '', foot);
      ok.dataset.go = 1;
      var done = false;
      function close() { if (done) { return; } done = true; res(); }
      ok.onclick = close;
      UI.onKey = function (k) { if (k === 'e' || k === 'enter' || k === 'escape' || k === ' ' || k === KEY) { close(); return true; } return true; };
      if (window.Snd && !window.TEST) { Snd.say(q.say || q.text); }
    });
  }

  function show() {
    var ET = window.ET, UI = window.UI;
    if (!ET || !UI || UI.isOpen || (ET.G && ET.G.busy)) { return; }
    ET.run(open);
  }

  // The note button goes where index.html put .mission-note; it shows the current mission's picture.
  function init() {
    btn = document.querySelector('.mission-note');
    if (!btn) { return; }
    if (window.Icons) {
      var slot = btn.querySelector('.pin');
      if (slot) { slot.appendChild(Icons.el('note', 3)); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); show(); });
    // the note's corner picture: main.js writes an emoji into #quest-pic; draw the pixel card over it
    var qp = $('quest-pic'), last = null;
    if (qp && window.MutationObserver) {
      var paint = function () {
        var e = qp.textContent, id = cardFor(e); if (e === last) { return; } last = e;
        var ic = !id && window.Icons && ICON[e] && Icons.names.indexOf(ICON[e]) >= 0 ? ICON[e] : '';
        if (id) { qp.style.setProperty('--qpic', 'url("' + new URL('assets/cards/card-' + id + '.png', document.baseURI).href + '")'); qp.classList.add('mpix'); }
        // no word card (the morning sun, the moon): the kit's pixel icon, never the emoji (text check, 16 Dec)
        else if (ic) { qp.style.setProperty('--qpic', 'url("data:image/svg+xml,' + encodeURIComponent(Icons.svg(ic, 1).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" ').replace(/ style="[^"]*"/, '')) + '")'); qp.classList.add('mpix'); }
        else { qp.style.removeProperty('--qpic'); qp.classList.remove('mpix'); }
      };
      new MutationObserver(paint).observe(qp, { childList: true, characterData: true, subtree: true }); paint();
    }
    // gold dot when the mission changes and she hasn't opened it yet
    var q = $('quest');
    if (q && window.MutationObserver) {
      new MutationObserver(function () { if (q.textContent && q.textContent !== seen) { btn.classList.add('new'); } }).observe(q, { childList: true, characterData: true, subtree: true });
    }
  }

  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { return; }
    if (e.key && e.key.toLowerCase() === KEY && !(window.UI && UI.isOpen)) { e.preventDefault(); show(); }
  });
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
  window.Mission = { open: show };
})();

/* Today's mission: a paper note at the top right of the game. Click it or press T to open a popup
   that says what to do now, with the day's stops as a row of small pictures she can tap (css: ui/parts/mission.css).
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

  function placeName(id, sh) { return id === 'cafe' ? 'Café' : window.UI && UI.nice ? UI.nice(sh.name || id) : sh.name || id; }

  // The day's list: each shop, then go home and sleep. done / now come from the saved game.
  function dayList(S) {
    var shops = (D().DAYS || [])[S.day - 1] || [];
    var list = shops.map(function (id, i) {
      var sh = D().SHOPS[id] || {};
      var done = S.phase === 'tasks' ? i < S.visit : (S.phase === 'nap' || S.phase === 'asleep');
      return { label: (window.Levels && Levels.why && Levels.why(id, S.day)) || sh.go || id, pic: sh.goPic || '', word: sh.goWord || '', done: done,
        id: id, voice: sh.voice || '', name: placeName(id, sh) };
    });
    // his evening (ui/parts/pickup.js): the pick-up line only once the visits are done, so she can't go early, with where he waits
    var pick = window.PickUp && PickUp.on() && (S.phase === 'nap' || S.phase === 'asleep');
    if (pick) { var who = window.UI && UI.nice ? UI.nice((window.CONFIG && CONFIG.boyfriendName) || 'him') : 'him', at = PickUp.where ? PickUp.where(S.day) : '';
      list.push({ label: (PickUp.verb ? PickUp.verb() : 'Pick ' + who + ' up') + (at ? ' at ' + at : ''), pic: '❤️', id: 'pickup', voice: 'bf', name: who, done: S.phase === 'asleep' || !!S.carry || PickUp.done(S) }); }
    list.push({ label: 'Go home and sleep', pic: '🏠', id: 'sleep', voice: '', name: 'Sleep', done: S.phase === 'asleep' });
    var now = S.phase === 'tasks' ? S.visit : S.phase === 'nap' ? shops.length + (pick && (S.carry || PickUp.done(S)) ? 1 : 0) : -1;
    return { list: list, now: now };
  }

  // What the month is for, one short line beside the day: January's friend's money (LEVEL.debt: she puts a little aside
  // after every job, apart from the coins she spends), from February the next rent (life/rent.js). A month that saves for
  // something says it in its level block: saving: { name: 'Boat', total: 600, step: 20, first: 4, by: 28 } = 'Boat: 240 of 600
  // coins'. `step` goes in the jar after each day's work, for the first time on day `first`; on day `by`, the last day it
  // shows, her last pay fills it (as soon as that day's first place is done). from: the first day it shows, if not day 1 (then
  // that is also the first day coins go in). unit: 'shells' where money isn't coins. On the other days it is the rent.
  // For anything else: aim: function (S) { return 'One call is five coins'; } ('' for none).
  // My bag shows the same line under her dad's photo (ui/parts/bag.js), with the coins as a bar.
  function aim(S) {
    var lv = (D() && D().LEVEL) || {}, d = lv.debt;
    if (typeof lv.aim === 'function') { return lv.aim(S) || ''; }
    var v = lv.saving, evening = S.phase === 'nap' || S.phase === 'asleep';
    if (v && v.total && S.day >= (v.from || 1) && S.day <= (v.by || 30)) {
      var days = S.day - (v.first || v.from || 1) + (evening ? 1 : 0), full = S.day === (v.by || 30) && (evening || S.visit > 0);
      return v.name + ': ' + (full ? v.total : Math.min(v.total, Math.max(0, days) * v.step)) + ' of ' + v.total + ' ' + (v.unit || 'coins');
    }
    if (d && d.total && d.each) {
      var jobs = (S.day - 1) * 3 + (S.phase === 'tasks' ? S.visit : evening ? 3 : 0);
      return 'For your friend: ' + Math.min(d.total, jobs * d.each) + ' of ' + d.total + ' coins';
    }
    var r = window.Rent && Rent.next ? Rent.next() : null;
    return r ? 'Rent: ' + r.amount + ' on day ' + r.day : '';
  }

  /* ---------- pictures the game already has: the building and the person at each stop ---------- */
  // place id: its picture in assets/world. A place not listed (February's stalls) shows its word card instead.
  var BUILDING = { lumi: 'building-boutique', bus: 'building-stop', mart: 'building-shop', street: 'building-flowers', sleep: 'prop-bed' };
  'cafe clinic home bakery noodles farmhouse tailor barber school lau fong'.split(' ').forEach(function (k) { BUILDING[k] = 'building-' + k; });
  // DATA.LEVEL.look: { place id: picture file } for the houses of a month in another world (levels/05-may.js)
  function look(id) { var L = ((D() && D().LEVEL) || {}).look; return (L && L[id]) || ''; }
  function building(id, parent, cls, fallback) {
    var w = document.createElement('span'); w.className = 'ms-b ' + (cls || ''); parent.appendChild(w);
    function none() { w.textContent = ''; w.classList.add('nob'); fallback(w); }
    var own = ((D() && D().LEVEL) || {}).places ? look(id) : '';   // a month in another world: its own house, never January's
    if (!BUILDING[id] && !own || id !== 'sleep' && ((D() && D().LEVEL) || {}).places && !own) { none(); return w; }
    var im = document.createElement('img'); im.alt = ''; im.draggable = false; im.onerror = none;
    im.src = own || 'assets/world/' + BUILDING[id] + '.png';
    im.onload = function () { if (im.clientWidth > im.naturalWidth) { im.classList.add('small'); } };
    w.appendChild(im); return w;
  }
  // the person there, from their talk portrait (ui/parts/speaker.js)
  function person(voice, parent) {
    var sp = window.Speaker, c = sp && sp.CAST && sp.CAST[voice]; if (!c || !c.art) { return null; }
    var w = document.createElement('span'); w.className = 'ms-who';
    var im = document.createElement('img'); im.alt = ''; im.draggable = false;
    im.src = 'assets/characters/' + sp.head(voice) + '.png';
    im.onerror = function () { w.remove(); };
    w.appendChild(im); parent.appendChild(w);
    var n = sp.name ? sp.name(voice) : c.name;
    if (n) { var t = document.createElement('b'); t.textContent = n; if (n.length > 14) { t.className = 'long'; } w.appendChild(t); if (sp.colour) { t.style.background = sp.colour(voice); } }
    return w;
  }

  // One card: where she goes now, with the building, the person and the reason. Under it the day's way, stop by stop
  // (tap a stop to read why she goes there), then what the month is for and OK. Everything fits without scrolling.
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
      head.appendChild(window.Icons ? Icons.el('note', 2) : document.createTextNode(''));
      UI.el('span', "Today's mission", '', head);
      var over = !!S.free && S.phase === 'tasks' && S.visit > 2;   // the year is done (December, main.js newYear): no list, no "Go now", the street is hers
      if (!over) { UI.el('span', 'Day ' + S.day + ' of ' + ((D() && D().DAYS && D().DAYS.length) || 12), 'ms-day', head); }
      var listed = !over && S.phase === 'tasks' || S.phase === 'nap' || S.phase === 'asleep', d = listed ? dayList(S) : { list: [], now: -1 };
      var nowStop = d.list[d.now] || { label: q.text, pic: q.pic, word: q.word, id: q.stop || '', voice: (q.stop && (D().SHOPS[q.stop] || {}).voice) || '' };
      var card = UI.el('div', '', 'ms-now'), shown = null;
      function draw(t, i) {
        shown = i; card.textContent = '';
        var text = i === d.now || !listed ? (q.text || t.label) : t.label, spoken = i === d.now || !listed ? (q.say || q.text) : t.label;
        var pic0 = UI.el('div', '', 'ms-pic' + (t.id === 'sleep' || !(BUILDING[t.id] || look(t.id)) ? ' in' : ''), card);
        building(t.id, pic0, 'big', function (w) { pic(t.pic || q.pic || '', w, 'big', t.word); });
        if (t.voice) { person(t.voice, pic0); }
        var tx = UI.el('div', '', 'ms-t', card);
        UI.el('div', t.done ? 'Done' : over ? 'Every day' : i === d.now || !listed ? 'Go now' : 'Later today', 'ms-tag' + (t.done ? ' done' : i === d.now || !listed ? ' now' : ''), tx);
        var ln = UI.el('div', text || '', 'ms-line', tx);
        if (window.HelpLang) { HelpLang.under(ln, text || ''); }
        var sound = UI.icon(UI.el('button', '', 'ico', tx), 'speaker', '', 'Listen');
        sound.onclick = function () { if (window.Snd) { Snd.say(spoken); } };
        way.querySelectorAll('.ms-stop').forEach(function (b, j) { b.classList.toggle('sel', j === i); });
      }
      var way = UI.el('div', '', 'ms-way');
      d.list.forEach(function (t, i) {
        var b = UI.el('button', '', 'ms-stop' + (i === d.now ? ' now' : '') + (t.done ? ' done' : ''), way);
        building(t.id, b, '', function (w) { pic(t.pic, w, '', t.word); });
        UI.el('span', t.name, 'ms-n', b);
        if (t.done && window.Icons) { b.appendChild(Icons.el('tick', 1, 'ms-ok')); }
        b.onclick = function () { draw(t, i); };
      });
      draw(nowStop, d.now);
      var foot = UI.el('div', '', 'more');
      var fl = UI.el('div', '', 'foot-t', foot), am = over ? '' : aim(S);
      if (am) {
        var m = am.match(/(\d+) of (\d+)/), al = UI.el('div', am, 'aim', fl);
        if (window.HelpLang) { HelpLang.under(al, am); }
        if (m) { var bar = UI.el('div', '', 'et-bar', fl); UI.el('i', '', '', bar).style.width = Math.min(100, 100 * m[1] / m[2]) + '%'; }
      }
      var ok = UI.el('button', 'OK', '', foot);
      ok.dataset.go = 1;
      var done = false;
      function close() { if (done) { return; } done = true; res(); }
      ok.onclick = close;
      UI.onKey = function (k) {
        if (k === 'e' || k === 'enter' || k === 'escape' || k === ' ' || k === KEY) { close(); return true; }
        var step = k === 'arrowright' || k === 'd' ? 1 : k === 'arrowleft' || k === 'a' ? -1 : 0, n = d.list.length;
        if (step && n) { var i = ((shown < 0 ? 0 : shown) + step + n) % n; draw(d.list[i], i); }
        return true;
      };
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
  window.Mission = { open: show, aim: aim };   // aim: the same line in her bag (ui/parts/bag.js)
})();

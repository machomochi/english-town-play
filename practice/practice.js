/* EnglishTown practice page (Daniel, 18 Dec): every mini-game in one list, one tap to play it, no town, story or lessons.
   Open it as game/practice.html (it goes to index.html?practice=1) or add ?practice=1 to the game's address.
   Without ?practice=1 this file does nothing, so the real game is unchanged.

   In practice mode:
   - A separate save slot. Every localStorage key the game uses is read and written under "englishtown.practice:<key>"
     instead, so her real save (englishtown.save.v1), her shop and game levels are never read or touched. Device
     settings are shared on purpose: the voice pack, AI keys, the mic diary and Daniel's best runs (KEEP below).
     The save's second copy in IndexedDB (js/core/savecopy.js) is switched off, so it can't overwrite hers.
   - A fresh practice save is made the first time (a quiet day 3, name set), so no name box, story or first-run question.
   - The list (game/practice/practice.css) covers the town. A tap starts the game the way a job does (jobs/jobs.js play()),
     in the real runner with the real phone controls; the game's own pause card has "Leave", and the List button and Esc
     bring the list back. Level 1, 2 or 3 can be picked. Coins and stars stay in the practice save; nothing is paid.
   - No mini-game listens to the mic (they are played by keys, taps and the joystick), so the page never needs it.
   Pictures: game/practice/pics/<game>.png, made by checks/practice-pics.js; a game without one shows its name. */
(function () {
  'use strict';
  if (!/[?&]practice=1(&|$)/.test(location.search)) { return; }
  window.PRACTICE = true;

  /* ---------- 1. a separate save slot ---------- */
  var PRE = 'englishtown.practice:';
  var KEEP = /^(englishtown\.(pack|ai|miclog|speechtest)|et\.hisbest|englishtown\.practice:)/;
  try {
    var SP = Storage.prototype, get = SP.getItem, set = SP.setItem, rem = SP.removeItem, clr = SP.clear, key = SP.key;
    var mine = function (st) { try { return st === window.localStorage; } catch (e) { return false; } };
    var map = function (st, k) { k = String(k); return mine(st) && !KEEP.test(k) ? PRE + k : k; };
    SP.getItem = function (k) { return get.call(this, map(this, k)); };
    SP.setItem = function (k, v) { return set.call(this, map(this, k), v); };
    SP.removeItem = function (k) { return rem.call(this, map(this, k)); };
    // clear() empties only the practice slot, never her save
    SP.clear = function () {
      if (!mine(this)) { return clr.call(this); }
      var ks = []; for (var i = 0; i < this.length; i++) { var k = key.call(this, i); if (k && k.indexOf(PRE) === 0) { ks.push(k); } }
      ks.forEach(function (k) { rem.call(window.localStorage, k); });
    };
  } catch (e) {}
  var NOCOPY = { put: function () {}, restore: function () { return Promise.resolve(); }, get: function () { return Promise.resolve(null); }, erase: function () { return Promise.resolve(); } };
  try { Object.defineProperty(window, 'SaveCopy', { configurable: true, get: function () { return NOCOPY; }, set: function () {} }); } catch (e) {}

  var SAVE = 'englishtown.save.v1';
  function seed() {
    return { v: 1, name: 'Mei', lang: 'en', day: 3, phase: 'tasks', visit: 1,
      known: { hello: 1, bye: 1, coffee: 1, tea: 1, milk: 1, water: 1, egg: 1, apple: 1, banana: 1, one: 1, two: 1, three: 1 },
      vis: { cafe: 1 }, mistakes: [], lost: [], hp: 5, coins: 20, stars: 3, todayWords: [], todayStars: 0, owned: [], worn: [], napDate: '',
      finished: false, testDone: 3, textDone: 3, missionDone: 0, log: [], games: {} };
  }
  try {
    var have = null; try { have = JSON.parse(localStorage.getItem(SAVE) || 'null'); } catch (e) {}
    if (!have || typeof have !== 'object' || have.v !== 1) { localStorage.setItem(SAVE, JSON.stringify(seed())); }
  } catch (e) {}

  /* ---------- 2. the list ---------- */
  document.documentElement.classList.add('practice');
  var css = document.createElement('link'); css.rel = 'stylesheet';
  css.href = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^/]*$/, '') : 'practice/') + 'practice.css';
  document.head.appendChild(css);
  var PICS = css.href.replace(/practice\.css.*$/, 'pics/');
  var MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  function ET() { return window.ET || null; }
  function S() { var e = ET(); return e && e.S ? e.S() : null; }
  function jobFor(name) {
    var J = window.Jobs && Jobs.list ? Jobs.list : {}, best = null;
    Object.keys(J).forEach(function (k) { var j = J[k]; if (j && j.game === name && (!best || (best.pay === false && j.pay !== false))) { best = j; } });
    return best;
  }
  // a game with no job, only a place's Help out (curriculum/lines.csv), is listed under that row's month
  function helpFor(name) { return ((window.LINES && LINES.lines) || []).filter(function (r) { return r.format === 'help' && String(r.options || '').split('|').concat(r.options || []).indexOf(name) >= 0; })[0]; }
  function monthOf(j) {
    if (!j) { return 0; }
    var p = window.Places && Places.get ? Places.get(j.place) : null;
    return j.month || (p && p.month) || 0;   // the job's own month first: a place can open earlier (City Garden), or not be built yet (Green Park)
  }
  function placeName(j) {
    var p = j && window.Places && Places.get ? Places.get(j.place) : null;
    if (p && p.title) { return p.title; }
    return j && j.place ? String(j.place).replace(/-/g, ' ').replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }) : '';
  }

  var root, grid, lvl = 0, last = {}, playing = null, quietUntil = 0;   // quietUntil: the tap that closed a game must not open the tile under it
  function games() {
    var M = window.MiniGames; if (!M || !M.names) { return []; }
    return M.names.filter(function (n) { return M.has(n); }).map(function (n, i) {
      var j = jobFor(n), hl = j ? null : helpFor(n);
      return { name: n, i: i, title: (M.titles && M.titles[n]) || n, job: j, month: j ? monthOf(j) : hl ? hl.month : 0, place: placeName(j), fun: !!(j && j.pay === false) };
    });
  }
  function levelOf(name) { var s = S(), g = s && s.games && s.games[name]; return g && g.lv >= 1 ? g.lv : 1; }

  function build() {
    root = h('div', 'pr-root', null, document.body); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Mini-game practice');
    root.addEventListener('click', function (ev) { if (performance.now() < quietUntil) { ev.preventDefault(); ev.stopPropagation(); } }, true);
    var top = h('div', 'pr-top', null, root);
    h('div', 'pr-h', 'Mini-game practice', top);
    h('div', 'pr-sub', 'Tap a game to play it straight away. To come back here, pause the game and tap Stop. Practice has its own save, so her game is never touched.', top);
    var bar = h('div', 'pr-bar', null, top);
    h('span', 'pr-lab', 'Level', bar);
    [['Saved', 0], ['1', 1], ['2', 2], ['3', 3]].forEach(function (o) {
      var b = h('button', 'pr-lv' + (o[1] === lvl ? ' on' : ''), o[0], bar); b.type = 'button'; b.dataset.lv = o[1];
      b.onclick = function () { lvl = o[1]; [].forEach.call(bar.querySelectorAll('.pr-lv'), function (x) { x.classList.toggle('on', x === b); }); draw(); };
    });
    var full = h('a', 'pr-link', 'Full game', bar); full.href = location.pathname.replace(/[^/]*$/, '') + 'index.html';
    grid = h('div', 'pr-list', null, root);
    draw();
  }
  function draw() {
    grid.innerHTML = '';
    var list = games(), groups = {};
    list.forEach(function (g) { var k = g.month || 99; (groups[k] = groups[k] || []).push(g); });
    Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      var gs = groups[k], sec = h('section', 'pr-sec', null, grid);
      h('h2', 'pr-mon', k === 99 ? 'In lessons, or not in town yet' : MONTHS[k] + ' · ' + gs.map(function (g) { return g.place; }).filter(function (p, i, a) { return p && a.indexOf(p) === i; }).join(', '), sec);
      var row = h('div', 'pr-row', null, sec);
      gs.forEach(function (g) { tile(g, row); });
    });
    h('div', 'pr-foot', list.length + ' mini-games. Keys: W A S D or the arrows to move, E or Space to act, P to pause, Esc for the list.', grid);
  }
  function tile(g, row) {
    var b = h('button', 'pr-tile', null, row); b.type = 'button'; b.dataset.game = g.name;
    var pic = h('div', 'pr-pic', null, b);
    var im = new Image(); im.alt = ''; im.onerror = function () { im.remove(); pic.classList.add('none'); h('span', 'pr-none', g.title, pic); };
    im.src = PICS + g.name + '.png'; pic.appendChild(im);
    h('div', 'pr-name', g.title, b);
    var r = last[g.name];
    h('div', 'pr-meta', (g.fun ? 'Just for fun' : g.job ? 'Job' : 'Lesson game') + (g.job && !g.month && g.place ? ' · ' + g.place : '') + ' · level ' + (lvl || levelOf(g.name)) + (r ? ' · last: ' + (r.quit ? 'left' : r.failed ? 'lost' : r.stars + ' star' + (r.stars === 1 ? '' : 's')) : ''), b);
    b.onclick = function () { b.blur(); play(g); };
  }

  /* ---------- 3. play one game, the way a job starts it (jobs/jobs.js play()) ---------- */
  var back;
  function play(g) {
    var e = ET(), s = S(), M = window.MiniGames; if (!M || !e) { return; }
    if (M.active && M.active()) { M.stop(); }
    if (window.UI && UI.isOpen) { try { UI.close(); } catch (err) {} }
    if (window.Snd && Snd.stop) { try { Snd.stop(); } catch (err) {} }
    var j = g.job, box = document.getElementById('box');
    e.G.mini = true; UI.open(true);
    var words;
    try { words = j && j.words && j.words.length ? j.words.map(function (id) { return (window.DATA && DATA.WORDS && DATA.WORDS[id]) || id; }) : undefined; } catch (err) { words = undefined; }
    var known = s ? Object.keys(s.known || {}) : [];
    var opts = { words: words, ctx: { known: known, shopWords: (j && j.words) || [], voice: j && j.voice }, mount: box,
      onDone: function (r) { done(g, r); } };
    if (lvl) { opts.level = lvl; }
    playing = g.name;
    document.documentElement.classList.add('pr-playing');
    try { M.start(g.name, opts); } catch (err) { done(g, null, err); return; }
    var st = document.getElementById('stage'); if (st) { try { st.focus({ preventScroll: true }); } catch (err) {} }
    setTimeout(placeBack, 60);
  }
  // the List button goes beside the game, never over it: in the space left of the picture, or under it; with no room
  // (a small phone) it stays hidden, and the game's own pause card has Stop, which brings the list back too
  function placeBack() {
    var cv = document.querySelector('#box canvas'), r = cv ? cv.getBoundingClientRect() : null, bs = back.style;
    bs.left = bs.top = ''; back.classList.remove('pr-hide');
    if (!r) { return; }
    if (r.left >= 64) { bs.left = Math.max(6, r.left - 60) + 'px'; bs.top = Math.max(6, r.top) + 'px'; }
    else if (innerHeight - r.bottom >= 42) { bs.left = Math.max(6, r.left) + 'px'; bs.top = (r.bottom + 4) + 'px'; }
    else { back.classList.add('pr-hide'); }
  }
  function done(g, r, err) {
    var e = ET();
    if (e && e.G) { e.G.mini = false; }
    try { if (window.UI && UI.isOpen) { UI.close(); } } catch (x) {}
    playing = null; quietUntil = performance.now() + 600;
    document.documentElement.classList.remove('pr-playing');
    if (r) { last[g.name] = r; }
    try { if (r && e && e.save) { e.save(); } } catch (x) {}
    draw();
    if (err) { h('div', 'pr-err', g.title + ' could not start: ' + (err.message || err), grid.firstChild ? grid : grid); grid.insertBefore(grid.lastChild, grid.firstChild); }
    var t = grid.querySelector('[data-game="' + g.name + '"]'); if (t) { try { t.focus({ preventScroll: false }); } catch (x) {} }
  }
  function leave() { var M = window.MiniGames; if (playing && M && M.active && M.active()) { M.stop(); } }

  function start() {
    build();
    back = h('button', 'pr-back', 'List', document.body); back.type = 'button'; back.title = 'Back to the list (Esc)';
    back.onclick = function (ev) { ev.stopPropagation(); leave(); };
    // Esc in a game: back to the list (the runner's own pause card is on P and the pause button)
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && playing) { ev.preventDefault(); ev.stopImmediatePropagation(); leave(); return; }
      if (!playing && /^(w|a|s|d|e|m|t|arrow)/i.test(ev.key) && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(ev.target.tagName)) { ev.stopImmediatePropagation(); }
    }, true);
    window.addEventListener('resize', function () { if (playing) { setTimeout(placeBack, 60); } });
    window.PRACTICE_READY = true;
  }
  // after every script has run (the mini-games register themselves as they load), and after main.js has read the save
  if (document.readyState === 'complete') { setTimeout(start, 0); } else { window.addEventListener('load', function () { setTimeout(start, 0); }); }
})();

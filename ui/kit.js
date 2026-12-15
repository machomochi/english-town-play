/* EnglishTown interface kit: small builders for the parts in plans/ui-spec.md.
   Needs ui/ui.css and ui/icons.js loaded first. No network, no modules: safe from file://.

   All text goes in with textContent, never innerHTML, so lines from the AI or from data
   can never inject markup. The only markup in a line is *word*, which becomes a new word
   (bold with a gold underline).

   Key handling: builders that take keys return an object with key(k), where k is the
   lowercased KeyboardEvent.key. key(k) returns true when it used the key, so a game can do
       UI.onKey = function (k) { return menu.key(k) || otherThing(k); };                      */
(function () {
  'use strict';

  var config = {
    herName: 'Name',      // placeholder: her display name is still open (spec, "Open questions")
    jerseyGrid: 27        // Jersey 15 is drawn on a 50-unit grid with 1350 units per em: 27 font pixels per em
  };

  /* ---------- helpers ---------- */
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined && text !== null) { n.textContent = String(text); }
    return n;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) { continue; }
      parent.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return parent;
  }
  function icon(name, scale, cls) { return window.Icons.el(name, scale, cls); }
  function u(n) { return 'calc(var(--u) * ' + n + ')'; }

  /* "This is *coffee*." -> text with a new-word span. Safe: only textContent is used. */
  function rich(target, line) {
    var parts = String(line === undefined || line === null ? '' : line).split('*');
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) { continue; }
      target.appendChild(i % 2 ? h('span', 'et-new', parts[i]) : document.createTextNode(parts[i]));
    }
    return target;
  }

  /* ---------- scale ---------- */
  // Pick a Jersey 15 size near the spec's target where one font pixel is a whole number of
  // device pixels (sharp), else a half pixel, else the target itself.
  function jersey(targetCss, dpr) {
    var g = config.jerseyGrid, best = null, steps = [1, 0.5];
    for (var s = 0; s < steps.length && !best; s++) {
      var step = steps[s];
      for (var k = step; k <= 8; k += step) {
        var css = k * g / dpr;
        var off = Math.abs(css - targetCss) / targetCss;
        if (off <= 0.2 && (!best || off < best.off)) { best = { css: css, off: off }; }
      }
    }
    return best ? best.css : targetCss;
  }

  // Sets --u (and the Jersey sizes) on el from its width. Re-runs on resize.
  // opts.width: measure this element instead; opts.min: smallest unit (default 1).
  function fit(el, opts) {
    opts = opts || {};
    var src = opts.width || el;
    function run() {
      var w = src.clientWidth || window.innerWidth;
      // Whole units from 1280 wide up (2 at 1280, 3 at 1920). Below that, quarter steps, so a maximised
      // browser window on a 1366 by 768 laptop (stage about 1111 wide) gets 1.5, not half-size text.
      var unit = w >= 1280 ? Math.floor(w / 640) : Math.max(opts.min || 1, Math.floor(w / 160) / 4);
      var dpr = window.devicePixelRatio || 1;
      el.style.setProperty('--u', unit + 'px');
      el.style.setProperty('--et-px-key', jersey(unit * 13, dpr) + 'px');
      el.style.setProperty('--et-px-btn', jersey(unit * 16, dpr) + 'px');
      el.style.setProperty('--et-px-big', jersey(unit * 20, dpr) + 'px');
      el.style.setProperty('--et-px-title', jersey(unit * 20, dpr) + 'px');
      el.classList.add('et');
      api.unit = unit;
      return unit;
    }
    var unit = run();
    if (!el.__etFit) {
      el.__etFit = true;
      if (window.ResizeObserver) { new ResizeObserver(run).observe(src === el ? el : src); }
      else { window.addEventListener('resize', run); }
    }
    return unit;
  }

  /* ---------- small parts ---------- */
  function key(label) { return h('span', 'et-key', label); }

  function panel(cls) { return h('div', 'et-panel' + (cls ? ' ' + cls : '')); }

  // {label, icon, kind: 'red'|'teal'|'navy', key, sq, wide, off, onPress, title}
  function button(o) {
    o = o || {};
    var b = h('button', 'et-btn' + (o.kind ? ' ' + o.kind : '') + (o.sq ? ' sq' : '') + (o.wide ? ' wide' : '') + (o.off ? ' off' : ''));
    b.type = 'button';
    if (o.off) { b.disabled = true; }
    if (o.key) { add(b, key(o.key)); }
    if (o.icon) { add(b, icon(o.icon, o.iconScale || (o.label ? 1 : 2))); }
    if (o.label) { add(b, h('span', null, o.label)); }
    if (o.title || (!o.label && o.icon)) { b.setAttribute('aria-label', o.title || o.icon); }
    if (o.onPress) { b.addEventListener('click', function () { o.onPress(b); }); }
    return b;
  }

  // Flash the pressed look on a button (for key presses).
  function press(b) {
    if (!b) { return; }
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 120);
  }

  // Speaker and turtle (slow) buttons for replaying a line.
  function soundButtons(onSpeak, onSlow, size) {
    var row = h('span', 'et-row');
    var a = button({ icon: 'speaker', kind: 'navy', sq: true, title: 'Hear', onPress: onSpeak });
    var b = button({ icon: 'turtle', kind: 'navy', sq: true, title: 'Slow', onPress: onSlow });
    if (size) { [a, b].forEach(function (x) { x.style.minHeight = u(size); x.style.width = u(size); }); }
    return add(row, a, b);
  }

  function portrait(src, size) {
    var p = h('span', 'et-port' + (size ? ' ' + size : ''));
    if (src) { var img = h('img'); img.alt = ''; img.src = src; add(p, img); }
    else { add(p, icon('person', size === 's' ? 2 : size === 'l' ? 6 : 5)); }
    return p;
  }

  function progress(value, max) {
    var row = h('span', 'et-row');
    var bar = h('span', 'et-bar et-grow'), fill = h('i');
    var label = h('span', 'et-num');
    label.style.fontSize = 'var(--et-px-btn)';
    add(bar, fill);
    function set(v, m) {
      m = Math.max(1, m || max);
      fill.style.width = Math.max(0, Math.min(100, 100 * v / m)) + '%';
      label.textContent = v + ' / ' + m;
    }
    set(value, max);
    add(row, icon('star', 1), bar, label);
    return { el: row, set: set };
  }

  /* ---------- 1. walking: hearts, coins, stars (no words) ---------- */
  function hud(o) {
    var p = panel('et-row');
    p.style.padding = u(5) + ' ' + u(8);
    p.style.gap = u(10);
    var hearts = h('span', 'et-row'); hearts.style.gap = u(2);
    var coins = h('span', 'et-num'), stars = h('span', 'et-num');
    add(p, hearts, add(h('span', 'et-row'), icon('coin', 2), coins), add(h('span', 'et-row'), icon('star', 2), stars));
    var state = {};
    function set(n) {
      for (var k in n) { state[k] = n[k]; }
      hearts.textContent = '';
      for (var i = 0; i < (state.maxHearts || 5); i++) { add(hearts, icon(i < state.hearts ? 'heart' : 'heartE', 2)); }
      hearts.setAttribute('aria-label', state.hearts + ' hearts');
      coins.textContent = state.coins;
      stars.textContent = state.stars;
    }
    set({ hearts: 5, maxHearts: 5, coins: 0, stars: 0 });
    set(o || {});
    return { el: p, set: set };
  }

  // Task list with tick boxes. tasks: [{label, done, icon}], now: index of the current task (bold).
  function tasks(title, list, now) {
    var p = panel('et-col');
    p.style.padding = u(6) + ' ' + u(8);
    var head = h('span', 'et-title', title);
    var body = h('span', 'et-col');
    add(p, head, body);
    function set(l, n) {
      body.textContent = '';
      l.forEach(function (t, i) {
        var row = h('span', 'et-task' + (t.done ? ' done' : '') + (i === n ? ' now' : ''));
        var box = h('span', 'et-box');
        if (t.done) { add(box, icon('tick', 1)); }
        var pt = h('span', 'et-pt');
        if (i === n) { add(pt, icon('cursor', 1, 'et-cur')); }
        add(row, pt, box, h('span', null, t.label), t.icon ? icon(t.icon, 1) : null);
        add(body, row);
      });
    }
    set(list || [], now);
    return { el: p, set: set };
  }

  // Door prompt: key cap and two words ("E Go in").
  function prompt(k, words) {
    var p = panel('et-row');
    p.style.padding = u(5) + ' ' + u(10);
    add(p, key(k), h('span', 'et-big', words));
    return p;
  }

  function keyHints(list) {
    // list: ['W','A','S','D', null, 'Esc'] (null = a gap), or [['E','tick'], ['Esc','cross']]
    var row = h('span', 'et-row');
    row.style.gap = u(4);
    list.forEach(function (x) {
      if (x === null) { add(row, h('span')).lastChild.style.width = u(6); return; }
      if (typeof x === 'string') { add(row, key(x)); return; }
      add(row, key(x[0]), x[1] ? icon(x[1], 1) : null);
      row.lastChild.style.marginRight = u(6);
    });
    return row;
  }

  /* ---------- 2. dialogue ---------- */
  // {name, portrait, lines: ['Hello! Welcome.', 'This is *coffee*.'], onSpeak, onSlow, onNext}
  // Shows two lines at a time. key('e') or Enter or Space goes on; onNext fires after the last page.
  function dialogue(o) {
    var p = panel('et-row');
    p.style.padding = u(10);
    p.style.gap = u(10);
    p.style.alignItems = 'stretch';
    var tab = h('span', 'et-tab', o.name || '');
    if (!o.name) { tab.style.display = 'none'; }
    var text = h('span', 'et-col et-grow et-line');
    text.style.justifyContent = 'center';
    text.style.gap = u(2);
    text.setAttribute('aria-live', 'polite');
    var side = h('span', 'et-col');
    side.style.justifyContent = 'space-between';
    side.style.alignItems = 'flex-end';
    var sounds = soundButtons(function () { o.onSpeak && o.onSpeak(current()); }, function () { o.onSlow && o.onSlow(current()); });
    var next = add(h('span', 'et-row'), key('E'), icon('down', 1, 'et-cur'));
    add(side, sounds, next);
    add(p, tab, portrait(o.portrait), text, side);
    var page = 0, lines = o.lines || [];
    function pages() { return Math.max(1, Math.ceil(lines.length / 2)); }
    function current() { return lines.slice(page * 2, page * 2 + 2).join(' ').replace(/\*/g, ''); }
    function draw() {
      text.textContent = '';
      lines.slice(page * 2, page * 2 + 2).forEach(function (l) { add(text, rich(h('span'), l)); });
    }
    function go() {
      if (page < pages() - 1) { page++; draw(); return true; }
      if (o.onNext) { o.onNext(); }
      return true;
    }
    p.addEventListener('click', function (e) { if (!e.target.closest('.et-btn')) { go(); } });
    draw();
    return {
      el: p,
      setLines: function (l, name) { lines = l || []; page = 0; if (name !== undefined) { tab.textContent = name; tab.style.display = name ? '' : 'none'; } draw(); },
      key: function (k) {
        if (k === 'e' || k === 'enter' || k === ' ') { return go(); }
        if (k === 'r') { o.onSpeak && o.onSpeak(current()); return true; }
        return false;
      }
    };
  }

  /* ---------- 3. mini-game ---------- */
  // Top bar: game name, five progress stars, hearts.
  function gameBar(o) {
    var p = panel('et-row');
    p.style.padding = u(5) + ' ' + u(10);
    p.style.justifyContent = 'space-between';
    var title = h('span', 'et-title', o.title || '');
    var stars = h('span', 'et-row'), hearts = h('span', 'et-row');
    stars.style.gap = u(3); hearts.style.gap = u(2);
    add(p, title, stars, hearts);
    var st = { stars: 0, maxStars: 5, hearts: 5, maxHearts: 5 };
    function set(n) {
      for (var k in n) { st[k] = n[k]; }
      if (n && n.title !== undefined) { title.textContent = n.title; }
      stars.textContent = ''; hearts.textContent = '';
      for (var i = 0; i < st.maxStars; i++) { add(stars, icon(i < st.stars ? 'star' : 'starE', 1)); }
      if (st.maxHearts) { for (var j = 0; j < st.maxHearts; j++) { add(hearts, icon(j < st.hearts ? 'heart' : 'heartE', 1)); } }
    }
    set(o);
    return { el: p, set: set };
  }

  // One answer card. word: {t, p, col} (same shape as DATA.WORDS) or {t, img}.
  function card(word, n) {
    var c = panel('et-card');
    c.tabIndex = -1;
    var pic = h('span', 'et-pic');
    if (word.img) { var im = h('img'); im.alt = ''; im.src = word.img; add(pic, im); }
    else if (word.col) { var sw = h('span', 'et-swatch'); sw.style.background = word.col; add(pic, sw); }
    else { pic.textContent = word.p || ''; }
    var w = h('span', 'et-word');
    var label = h('span', null, word.t);
    add(w, label);
    add(c, n !== undefined ? key(String(n)) : null, pic, w);
    return {
      el: c,
      word: word,
      // 'ok' = right (teal + tick + word), 'no' = her wrong pick (small cross), 'show' = reveal word, '' = reset
      set: function (state) {
        c.classList.remove('ok', 'no', 'show');
        var m = c.querySelector('.et-mark'); if (m) { m.remove(); }
        var t = w.querySelector('.et-ic'); if (t) { t.remove(); }
        if (!state) { return; }
        c.classList.add(state);
        if (state === 'ok') { w.insertBefore(icon('tick', 1), label); }
        if (state === 'no') { add(c, icon('cross', 1, 'et-mark')); }
      }
    };
  }

  // A row of answer cards with number keys. onPick(word, index) returns true if right.
  // After a pick: the right card turns teal with a tick, a wrong pick gets a cross. Never a red screen.
  function answers(words, rightIndex, onPick) {
    var row = h('div', 'et-row');
    row.style.justifyContent = 'center';
    row.style.gap = u(22);
    var cards = words.map(function (w, i) { var c = card(w, i + 1); add(row, c.el); return c; });
    var done = false;
    function pick(i) {
      if (done || !cards[i]) { return false; }
      done = true;
      cards[rightIndex].set('ok');
      if (i !== rightIndex) { cards[i].set('no'); }
      if (onPick) { onPick(cards[i].word, i, i === rightIndex); }
      return true;
    }
    cards.forEach(function (c, i) { c.el.addEventListener('click', function () { pick(i); }); });
    return {
      el: row, cards: cards,
      reset: function () { done = false; cards.forEach(function (c) { c.set(''); }); },
      key: function (k) { var n = parseInt(k, 10); return n >= 1 && n <= cards.length ? pick(n - 1) : false; }
    };
  }

  /* ---------- 4. conversation ---------- */
  // add(who, text, {portrait, onSpeak}) where who is 'me' or 'them'. Text is shown with textContent
  // (apart from *new word*), so AI replies cannot inject markup. Keeps the last `keep` messages.
  function chat(o) {
    o = o || {};
    var p = panel('et-chat');
    p.style.padding = u(10);
    var keep = o.keep || 6;
    function addMsg(who, text, opt) {
      opt = opt || {};
      var me = who === 'me';
      var row = h('div', 'et-msg' + (me ? ' me' : ''));
      var bub = rich(h('span', 'et-bub'), text);
      var port = portrait(opt.portrait || (me ? o.mePortrait : o.themPortrait), 's');
      if (me) { add(row, bub, port); }
      else {
        add(row, port, bub);
        if (opt.onSpeak) { add(row, button({ icon: 'speaker', kind: 'navy', sq: true, title: 'Hear', onPress: opt.onSpeak })); }
      }
      add(p, row);
      while (p.children.length > keep) { p.removeChild(p.firstChild); }
      return row;
    }
    return { el: p, add: addMsg, clear: function () { p.textContent = ''; } };
  }

  // Bar across the bottom: mic, "Space Hold and talk", sound level meter.
  function talkBar(o) {
    o = o || {};
    var p = panel('et-row');
    p.style.padding = u(6) + ' ' + u(10);
    p.style.gap = u(10);
    var mic = button({ icon: 'mic', kind: 'red', sq: true, title: 'Talk' });
    var label = h('span', 'et-big', o.label || 'Hold and talk');
    var meter = h('span', 'et-meter et-grow');
    for (var i = 0; i < 10; i++) { add(meter, h('span')); }
    add(p, mic, key('Space'), label, meter);
    return {
      el: p, mic: mic,
      // level: 0..1, drawn as ten bars like a moving sound wave
      level: function (v) {
        var bars = meter.children;
        for (var i = 0; i < bars.length; i++) {
          var shape = 0.4 + 0.6 * Math.sin((i + 1) / (bars.length + 1) * Math.PI);
          bars[i].style.height = u(Math.max(2, Math.round(18 * v * shape)));
        }
      },
      setLabel: function (t) { label.textContent = t; },
      listening: function (on) { mic.classList.toggle('down', !!on); }
    };
  }

  /* ---------- 5. menu (Esc) ---------- */
  // items: [{label, icon, kind, off, id}]. W/S (or arrows) move, E/Enter picks, Esc closes.
  function menu(o) {
    var p = panel('et-col');
    p.style.padding = u(12);
    p.style.gap = u(10);
    if (o.title) { add(p, h('span', 'et-title', o.title)); }
    var rows = o.items.map(function (it, i) {
      var row = h('span', 'et-row');
      var cur = h('span'); cur.style.width = u(6); cur.style.display = 'grid';
      var b = button({ label: it.label, icon: it.icon, kind: it.kind, off: it.off, wide: true, onPress: function () { sel = i; draw(); pick(); } });
      b.classList.add('et-grow');
      add(row, cur, b);
      add(p, row);
      return { cur: cur, btn: b, item: it };
    });
    var sel = 0;
    function draw() {
      rows.forEach(function (r, i) {
        r.btn.classList.toggle('sel', i === sel);
        r.cur.textContent = '';
        if (i === sel) { add(r.cur, icon('cursor', 1, 'et-cur')); }
      });
    }
    function move(d) {
      var n = rows.length, i = sel;
      for (var s = 0; s < n; s++) { i = (i + d + n) % n; if (!rows[i].item.off) { break; } }
      sel = i; draw();
    }
    function pick() { press(rows[sel].btn); if (o.onPick) { o.onPick(rows[sel].item, sel); } }
    draw();
    return {
      el: p,
      key: function (k) {
        if (k === 'w' || k === 'arrowup') { move(-1); return true; }
        if (k === 's' || k === 'arrowdown') { move(1); return true; }
        if (k === 'e' || k === 'enter' || k === ' ') { pick(); return true; }
        if (k === 'escape') { if (o.onClose) { o.onClose(); } return true; }
        return false;
      },
      select: function (i) { sel = i; draw(); }
    };
  }

  // Card beside the menu: portrait, day number, stars, coins, words learned.
  function playerCard(o) {
    var p = panel('et-col');
    p.style.padding = u(12);
    p.style.gap = u(8);
    p.style.alignItems = 'center';
    var day = h('span', 'et-title');
    var nums = h('span', 'et-row'); nums.style.gap = u(14);
    var sv = h('span', 'et-num'), cv = h('span', 'et-num'), wv = h('span', 'et-num');
    add(nums, add(h('span', 'et-row'), icon('star', 2), sv), add(h('span', 'et-row'), icon('coin', 2), cv), add(h('span', 'et-row'), icon('book', 2), wv));
    var name = h('span', 'et-big', o.name === undefined ? config.herName : o.name);
    add(p, portrait(o.portrait, 'l'), name, day, nums);
    function set(n) {
      day.textContent = 'Day ' + n.day;
      sv.textContent = n.stars; cv.textContent = n.coins; wv.textContent = n.words;
    }
    set(o);
    return { el: p, set: set };
  }

  /* ---------- 6. star map ---------- */
  // months: [{name: 'Jan', state: 'open'|'done'|'locked'}] (12). selected: index.
  // strip: {title: 'January · Old Street', stars, maxStars, prize: icon name, onGo}
  function starMap(o) {
    var p = panel('et-col');
    p.style.padding = u(12) + ' ' + u(14);
    p.style.gap = u(10);
    var top = h('div', 'et-row'); top.style.justifyContent = 'space-between';
    var total = h('span', 'et-num');
    add(top, h('span', 'et-title', o.title || 'My year'), add(h('span', 'et-row'), icon('star', 2), total));
    var r1 = h('div', 'et-map-row'), r2 = h('div', 'et-map-row');
    var strip = h('div', 'et-row et-strip');
    strip.style.marginTop = 'auto';
    strip.style.gap = u(12);
    var info = h('span', 'et-col et-grow'); info.style.gap = u(4);
    var stitle = h('span', 'et-big');
    var prog = progress(0, 6);
    add(info, stitle, prog.el);
    var prizeNode = h('span', 'et-node paper');
    var prize = add(h('span', 'et-col'), prizeNode, h('span', 'et-small', 'Prize'));
    prize.style.alignItems = 'center'; prize.style.gap = u(2);
    var go = button({ label: 'Go', key: 'E', kind: 'red', onPress: function () { if (o.onGo) { o.onGo(sel); } } });
    add(strip, info, prize, go);
    add(p, top, r1, r2, strip);
    var sel = o.selected || 0;
    function draw() {
      r1.textContent = ''; r2.textContent = '';
      o.months.forEach(function (m, i) {
        var st = m.state || 'locked';
        var cell = h('span', 'et-stop' + (st === 'locked' ? ' locked' : '') + (i === sel ? ' sel' : ''));
        var node = h('span', 'et-node' + (st === 'open' ? ' open' : st === 'done' ? ' done' : ''));
        add(node, icon(st === 'open' ? 'house' : st === 'done' ? 'tick' : 'lock', st === 'open' ? 2 : st === 'done' ? 2 : 1.5));
        var curSlot = h('span', i === sel ? 'et-cur' : 'et-curgap');
        if (i === sel) { add(curSlot, icon('down', 1)); }
        add(cell, curSlot, node, h('span', 'et-px', m.name));
        cell.querySelector('.et-px').style.fontSize = 'var(--et-px-btn)';
        cell.addEventListener('click', function () { sel = i; draw(); });
        add(i < 6 ? r1 : r2, cell);
      });
      var m = o.months[sel] || {};
      stitle.textContent = m.title || m.name || '';
      prog.set(m.stars || 0, m.maxStars || 6);
      prizeNode.textContent = '';
      add(prizeNode, icon(m.state === 'done' ? (m.prize || 'bag') : 'prize', 2));
      go.disabled = m.state === 'locked';
      go.classList.toggle('off', m.state === 'locked');
      total.textContent = o.months.reduce(function (s, x) { return s + (x.stars || 0); }, 0);
    }
    draw();
    return {
      el: p,
      key: function (k) {
        if (k === 'a' || k === 'arrowleft') { sel = Math.max(0, sel - 1); draw(); return true; }
        if (k === 'd' || k === 'arrowright') { sel = Math.min(o.months.length - 1, sel + 1); draw(); return true; }
        if (k === 'w' || k === 'arrowup') { if (sel >= 6) { sel -= 6; draw(); } return true; }
        if (k === 's' || k === 'arrowdown') { if (sel < 6) { sel += 6; draw(); } return true; }
        if (k === 'e' || k === 'enter') { if (!go.disabled) { press(go); if (o.onGo) { o.onGo(sel); } } return true; }
        if (k === 'escape') { if (o.onClose) { o.onClose(); } return true; }
        return false;
      }
    };
  }

  /* ---------- placement ---------- */
  // Position el inside a stage in units: place(el, {left:10, top:10}) or {left:'50%', bottom:56, center:true}
  function place(el, pos) {
    el.classList.add('et-abs');
    el.style.position = 'absolute';
    ['left', 'right', 'top', 'bottom', 'width', 'height'].forEach(function (k) {
      if (pos[k] === undefined) { return; }
      el.style[k] = typeof pos[k] === 'number' ? u(pos[k]) : pos[k];
    });
    if (pos.center) { el.style.left = '50%'; el.style.transform = 'translateX(-50%)'; }
    return el;
  }

  var api = {
    config: config, unit: 2,
    h: h, add: add, rich: rich, icon: icon, fit: fit, jersey: jersey, place: place,
    key: key, panel: panel, button: button, press: press, soundButtons: soundButtons, portrait: portrait, progress: progress,
    hud: hud, tasks: tasks, prompt: prompt, keyHints: keyHints,
    dialogue: dialogue,
    gameBar: gameBar, card: card, answers: answers,
    chat: chat, talkBar: talkBar,
    menu: menu, playerCard: playerCard,
    starMap: starMap
  };
  window.UIKit = api;
})();

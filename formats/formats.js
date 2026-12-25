/* Lesson turns (plans/lessons-plan.md): one small file per format registers itself here.
   Formats.register(name, fn(turn, ctx) -> Promise<{ok, missed[], score?, total?, coins?, noHeart?}>)

   This file holds what the formats share:
     Formats.screen(o)   the lesson screen: place bar, answers at the left, the speaker at the right,
                         the dialogue panel at the bottom (layout rules: plans/ui-spec.md, "Talking character").
     Formats.choose(...) answer cards or reply bubbles with number keys; never a buzzer; the right one gets a tick.
                         From the level's recall day she answers from memory first (formats/recall.js): the cards
                         or bubbles only appear as the hint.
     Formats.fill(...), wordsIn(...), rows(...)  lines from game/levels/lines.js (made from curriculum/lines.csv).

   Playthrough contract (CLAUDE.md): every answer button has data-w and UI.answer holds the right data-w;
   continue buttons have data-go; Text from him sets UI.answer to the tile list and fills a .tray.
   Needs: js/games.js (UI), ui/kit.js, ui/icons.js, ui/parts/speaker.js. Offline, no modules, textContent only. */
(function () {
  'use strict';
  var UI = window.UI;
  if (!UI) { return; }
  var TEST = !!window.TEST;
  var box = document.getElementById('box');
  var REG = {};

  /* ---------- small helpers ---------- */
  function D() { return window.DATA; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function icon(name, s, cls) { return window.Icons ? Icons.el(name, s || 2, cls) : h('span'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function wt(id) { var w = D().WORDS[id]; return w ? w.t : String(id || ''); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST ? Math.min(ms, 20) : ms); }); }
  function plain(s) { return String(s == null ? '' : s).replace(/\*/g, ''); }
  // How a thing is asked for: "an apple", "a hat", but "coffee", "rice", "shoes" (no article).
  var NOART = { coffee: 1, tea: 1, milk: 1, water: 1, juice: 1, cake: 1, bread: 1, rice: 1, noodles: 1, shoes: 1,
    sugar: 1, ice: 1, soup: 1, chocolate: 1, butter: 1, cheese: 1, toast: 1, chicken: 1, fish: 1, meat: 1, salt: 1, corn: 1, socks: 1, pants: 1, glasses: 1 };
  function art(id) {
    var w = D().WORDS[id]; if (!w) { return String(id || ''); }
    if (NOART[id] || !(w.thing || id === 'egg')) { return w.t; }
    return (/^[aeiou]/.test(w.t) ? 'an ' : 'a ') + w.t;
  }
  function hasArt(id) { return art(id) !== wt(id); }
  // A short sentence to say a picture's word in (Daniel's playtest, 18 Dec: a bare "eye", "ear" or "red" is too short for
  // the mic to hear well). shown: the line under the picture with a gap ("This colour is ___."; the gap hides "a"/"an" so
  // it gives nothing away); said(id): that line with a word in it ("This is an ear."), which the mic also accepts.
  // Only for things and colours; other words (look, sit, hello) get none.
  var PLURAL = { shoes: 1, noodles: 1, socks: 1, pants: 1, glasses: 1 };
  function frame(id) {
    var w = D().WORDS[id]; if (!w) { return null; }
    var head = w.col ? 'This colour is' : PLURAL[id] ? 'These are' : (w.thing || NOART[id]) ? 'This is' : '';
    if (!head) { return null; }
    return { head: head, show: function (panel) {   // the line under the picture panel; fill(word) puts the word in the gap
        var el = h('div', 'ls-frame', null, panel), gap;
        el.appendChild(document.createTextNode(head + ' ')); gap = h('span', 'ls-gap', null, el); el.appendChild(document.createTextNode('.'));
        return { fill: function (x) { gap.className = 'ls-gap f'; gap.textContent = (D().WORDS[x] || {}).col || !hasArt(x) ? wt(x) : art(x); } };
      }, said: function (x) { var t = (D().WORDS[x] || {}).col || !hasArt(x) ? wt(x) : art(x); return head + ' ' + t + '.'; } };
  }
  // The wrong little word, for grammar choices: "a apple", "an banana" (only for words that take a/an).
  function xart(id) { var a = art(id), t = wt(id); return a === t ? t : (a.indexOf('an ') === 0 ? 'a ' : 'an ') + t; }
  // {w} {W} {give} {Give} -> words; {aw} {aW} {agive} {aGive} -> with "a"/"an" where English needs it;
  // {xaw} {xaW} -> with the wrong one ("A apple, please.", a grammar choice). Keeps *new word* marks.
  function fill(text, v) {
    v = v || {};
    return String(text || '').replace(/\{(a|xa)?(w|W|give|Give)\}/g, function (m, a, k) {
      var id = (k === 'w' || k === 'W') ? v.w : v.give;
      if (!id) { return m; }
      var t = a === 'xa' ? xart(id) : a ? art(id) : wt(id);
      return (k === 'W' || k === 'Give') ? cap(t) : t;
    });
  }
  // A row's other right answers (lines.csv accept), filled for this turn: {w}, {aw}, {give} take the turn's words, and
  // "head=I have a headache." counts only when the turn's word is head.
  function alts(list, v) {
    v = v || {};
    return [].concat(list || []).map(function (a) {
      var m = /^([a-z_]+)=(.+)$/.exec(String(a || ''));
      if (m) { if (m[1] !== v.w) { return ''; } a = m[2]; }
      return plain(fill(a, v));
    }).filter(Boolean);
  }
  // Wrong choices that are hard to tell apart: same shop and same kind (things, colours, the rest), known first.
  function similar(w, known, n, pool) {
    // The word memory picks tricky wrong choices: same group, look-alike and sound-alike words she has met (js/core/memory.js).
    // Only words of the same kind (thing, colour, other), because the choices sit in the same sentence: "Look, a cat!"
    // must not get "Look, a eat!" as a wrong choice just because eat looks like cat.
    var W = D().WORDS, me = W[w] || {};
    var NOUN = { drink: 1, food: 1, clothes: 1, body: 1, transport: 1, place: 1, home: 1, fruit: 1, tableware: 1, vegetable: 1, outdoors: 1, people: 1 };
    var kind = function (id) { var x = W[id] || {}; return x.col ? 'col' : (x.thing || NOUN[x.group]) ? 'thing' : (x.group || 'other'); };
    var mw = [];
    if (window.Memory && Memory.wrong) { mw = Memory.wrong(w, n * 4, { known: known, pool: pool }).filter(function (id) { return kind(id) === kind(w); }).slice(0, n); if (mw.length >= n) { return mw; } }
    var shopOf = function (id) { var S = D().SHOPS; for (var k in S) { if (S[k].words.indexOf(id) >= 0) { return k; } } return ''; };
    var base = (pool && pool.length ? pool : Object.keys(W)).filter(function (id) { return id !== w && W[id]; });
    var same = base.filter(function (id) { return kind(id) === kind(w) && shopOf(id) === shopOf(w); });
    var sameKind = base.filter(function (id) { return kind(id) === kind(w); });
    var k = known || [], order = function (l) { return shuffle(l.filter(function (x) { return k.indexOf(x) >= 0; })).concat(shuffle(l.filter(function (x) { return k.indexOf(x) < 0; }))); };
    var out = mw.slice();
    order(same).concat(order(sameKind), order(base)).forEach(function (id) { if (out.length < n && out.indexOf(id) < 0) { out.push(id); } });
    return out;
  }
  // Word ids that appear in a line, longest text first ("thank you" before "you").
  var byLen = null;
  function wordsIn(text) {
    var W = D().WORDS;
    if (!byLen) { byLen = Object.keys(W).sort(function (a, b) { return W[b].t.length - W[a].t.length; }); }
    var s = ' ' + plain(text).toLowerCase().replace(/[^a-z' ]+/g, ' ') + ' ', out = [];
    byLen.forEach(function (id) {
      var t = ' ' + W[id].t.toLowerCase() + ' ';
      var i = s.indexOf(t), plural = s.indexOf(' ' + W[id].t.toLowerCase() + 's ');
      if (i >= 0 || plural >= 0) { out.push(id); s = s.replace(i >= 0 ? t : ' ' + W[id].t.toLowerCase() + 's ', ' # '); }
    });
    return out;
  }
  // The word whose picture best shows a line: a thing or a colour first.
  function picWord(text) {
    var ids = wordsIn(text), W = D().WORDS;
    for (var i = 0; i < ids.length; i++) { if (W[ids[i]].thing || W[ids[i]].col) { return ids[i]; } }
    var skip = { please: 1, yes: 1, no: 1 };
    for (var j = 0; j < ids.length; j++) { if (!skip[ids[j]]) { return ids[j]; } }
    return ids[0] || '';
  }
  function rows(filter) { var L = window.LINES; return L ? L.lines.filter(filter) : []; }

  /* ---------- a word's picture: the pixel card (same files as UI.pic) or a colour swatch ---------- */
  function nopic(id) { var N = (window.Speaker && Speaker.NOPIC) || { hello: 1, please: 1, thankyou: 1, yes: 1, no: 1, bye: 1, sorry: 1 }; return !!(id && N[id]); }
  function picInto(id, el) {
    var w = D().WORDS[id];
    if (!w) { return el; }
    if (w.col) { var sw = h('span', 'et-swatch', null, el); sw.style.background = w.col; return el; }
    var im = h('img', null, null, el); im.alt = ''; im.draggable = false;
    im.onerror = function () { im.remove(); el.textContent = w.p || ''; };
    im.src = 'assets/cards/card-' + id + '.png';
    return el;
  }

  /* ---------- the objective in Chinese (Daniel, 16 Dec): only where the level says objectiveLang: 'zh' ---------- */
  // window.GOALS_ZH (levels/goals-zh.js, made from curriculum/goals-zh.csv) maps each English objective to its
  // Chinese. A key with {name} matches any name ("Answer {name}." matches "Answer Ben."); the name stays as it is
  // unless the file has a row for it ("Uncle Wong" becomes "Wong叔叔").
  var zhRe = null;
  function goalZh(text) {
    var Z = window.GOALS_ZH, L = (D() && D().LEVEL) || {};
    // her own choice on first launch (ui/parts/firstrun.js sets <html data-lang>) wins over the level's setting
    var pref = document.documentElement.getAttribute('data-lang');
    if (!Z || L.help === 'off' || L.objectiveLang === '' || (pref ? pref !== 'zh' : L.objectiveLang !== 'zh')) { return ''; }   // from April on (objectiveLang '') a goal is English, whatever she chose in January: some were Chinese, some not
    var en = plain(text).trim();
    if (Z[en]) { return Z[en]; }
    if (!zhRe) {
      zhRe = Object.keys(Z).filter(function (k) { return k.indexOf('{name}') >= 0; }).map(function (k) {
        var re = k.split('{name}').map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('(.+?)');
        return { re: new RegExp('^' + re + '$'), zh: Z[k] };
      });
    }
    for (var i = 0; i < zhRe.length; i++) { var m = en.match(zhRe[i].re); if (m) { return zhRe[i].zh.replace(/\{name\}/g, Z[m[1]] || m[1]); } }
    return '';
  }
  // The pixel font is drawn 12 px tall: pick a size where one font pixel is a whole number of screen pixels,
  // near 12 interface units (laptop: 24 px at 2 units) or 16 px on a phone, the larger one on a tie.
  // A long objective on a small phone ran past its panel (nowrap): step down to a smaller whole-pixel size,
  // never under 12 px, and only if it still doesn't fit, let it wrap.
  function zhFit(gz) {
    var el = gz.parentNode, fits = function () { return el.scrollWidth <= el.clientWidth + 1; };
    if (!el || fits()) { return; }
    var dpr = window.devicePixelRatio || 1, cur = parseFloat(gz.style.fontSize) || 16;
    for (var k = 8; k >= 1; k--) {
      var px = k * 12 / dpr;
      if (px >= cur || px < 12) { continue; }
      gz.style.fontSize = px + 'px';
      if (fits()) { return; }
    }
    gz.style.whiteSpace = 'normal'; gz.style.lineHeight = '1.2';
  }
  // the objective in the room it has: Chinese by whole font pixels, English (April on) a size smaller at a time on a phone
  // until it is two lines at most. At its full size it was a tower of four lines, under the sound buttons (text check, 23 Dec)
  function goalFit(g) {
    var gz = g.querySelector('.ls-goal-zh'), gt = g.querySelector('.ls-goal-t');
    if (gz) { zhFit(gz); return; }
    g.style.fontSize = ''; g.classList.remove('ls-goal-sm', 'ls-goal-stack');
    if (!gt || !document.body.classList.contains('phone')) { return; }
    for (var px = 21; px >= 15; px--) {
      if (px < 21) { g.style.fontSize = px + 'px'; g.classList.add('ls-goal-sm'); }
      if (gt.offsetHeight <= 44) { return; }
    }
    // still more than two lines: "OBJECTIVE:" goes on a small line of its own, so the words get the whole width
    // (a long place name with many steps left them a tower whose last line lay under the voice buttons; 25 Dec, November's bank)
    g.classList.add('ls-goal-stack');
    for (px = 18; px >= 15; px--) { g.style.fontSize = px + 'px'; if (gt.offsetHeight <= 44) { return; } }
  }
  function zhPx() {
    var dpr = window.devicePixelRatio || 1, u = (window.UIKit && UIKit.unit) || 2;
    var want = document.body.classList.contains('phone') ? 22 : u * 16, best = 0, off = 9;   // a bit bigger at the top centre (Daniel, 16 Dec)
    for (var k = 1; k <= 8; k++) { var px = k * 12 / dpr, o = Math.abs(px - want) / want; if (o <= off + 1e-6) { off = o; best = px; } }
    return off <= 0.4 ? best : want;
  }

  /* ---------- the lesson screen ---------- */
  // o: {who, voice, title, icon, step, total, cat}
  function screen(o) {
    o = o || {};
    UI.open(true);
    box.classList.add('lesson');
    if (window.Speaker) { Speaker.dim(true); }
    var sc = { o: o, cur: null };
    // place bar: icon, place, progress dots
    var top = h('div', 'ls-top et-panel', null, box);
    if (o.icon) { top.appendChild(icon(o.icon, 2)); }
    h('span', 'et-title', o.title || '', top);
    if (o.total) {
      var dots = h('span', 'ls-dots' + (o.total > 9 ? ' many' : ''), null, top);
      for (var i = 0; i < o.total; i++) { h('i', i < (o.step || 0) ? 'd' : i === (o.step || 0) ? 'n' : '', null, dots); }
    }
    // the objective: what she is trying to do in this turn, with a picture when the picture is the point
    sc.goalEl = h('div', 'ls-goal et-panel', null, box);
    sc.goalEl.style.display = 'none';
    sc.goal = function (text, picId) {
      sc.goalEl.textContent = '';
      if (!text) { sc.goalEl.style.display = 'none'; return; }
      sc.goalEl.style.display = '';
      h('span', 'ls-goal-k', 'Objective:', sc.goalEl);
      var zh = goalZh(text);
      if (zh) {   // easy months: "OBJECTIVE: 听一听：哪里疼？" in the pixel Chinese font, English kept for the record
        var gz = h('span', 'ls-goal-t ls-goal-zh', zh, sc.goalEl);
        gz.lang = 'zh-Hans'; gz.setAttribute('data-en', plain(text)); gz.style.fontSize = zhPx() + 'px';
        zhFit(gz);
        if (picId && !nopic(picId)) { picInto(picId, h('span', 'ls-goal-pic', null, sc.goalEl)); }
        return;
      }
      var gt = h('span', 'ls-goal-t', null, sc.goalEl);
      if (window.UIKit) { UIKit.rich(gt, text); } else { gt.textContent = plain(text); }
      if (picId && !nopic(picId)) { picInto(picId, h('span', 'ls-goal-pic', null, sc.goalEl)); }
      goalFit(sc.goalEl);
    };
    if (o.goal) { sc.goal(o.goal, o.goalPic); }
    sc.area = h('div', 'ls-area', null, box);
    // On a phone a long objective wraps to two lines and the reply buttons sat on top of it: start the answers
    // below the objective (the hint button then moves beside the first answer, formats.css), checked once drawn.
    // The objective is centred at the top; a long one ran under the place bar at the left (phone check, 16 Dec):
    // it then starts just right of the bar, as wide as the room left (a smaller Chinese size if it needs one).
    function clearBar() {
      var g = sc.goalEl;
      // placed while the box still had a mini-game's full width (Master Liu's faces, 23 Dec): the strip ran off the box, cut at its edge
      if (g.dataset.bar) { var most = Math.max(120, box.offsetWidth - parseFloat(g.style.left) - 8); if (parseFloat(g.style.maxWidth) > most) { g.style.maxWidth = most + 'px'; goalFit(g); } }
      if (g.style.display === 'none' || (g.style.transform === 'none' && !g.dataset.bar)) { return; }
      var gr = g.getBoundingClientRect(), tr = top.getBoundingClientRect();
      if (!gr.width || gr.left >= tr.right + 4 || gr.top >= tr.bottom) { return; }
      var b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1, x = Math.round((tr.right - b.left) / k + 8);
      g.dataset.bar = 1; g.style.left = x + 'px'; g.style.transform = 'none'; g.style.maxWidth = Math.max(120, box.offsetWidth - x - 8) + 'px';
      goalFit(g);
    }
    sc.goalEl.clearBar = clearBar;
    function fitGoal() {
      clearBar();
      if (!sc.area || !document.body.classList.contains('phone')) { return; }
      var cards = sc.area.querySelector('.ls-opts.k-card'); if (cards) { cards.classList.remove('ls-hint-side'); }
      sc.area.style.top = ''; box.classList.remove('ls-tallgoal');
      if (sc.goalEl.style.display === 'none') { return; }
      var first = sc.area.querySelector('button'), g = sc.goalEl.getBoundingClientRect();
      if (!first || !g.height || g.bottom + 4 <= first.getBoundingClientRect().top) { return; }
      var b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1;
      box.classList.add('ls-tallgoal');
      sc.area.style.top = Math.ceil((g.bottom - b.top) / k + 6) + 'px';
      // cards and the hint button under them need more height than is left: the button then stands beside the cards
      if (cards && cards.offsetHeight > sc.area.offsetHeight) { cards.classList.add('ls-hint-side'); }
    }
    sc.fitGoal = function () { requestAnimationFrame(fitGoal); setTimeout(fitGoal, 350); if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitGoal); } };
    var setGoal = sc.goal;
    sc.goal = function (text, picId) {
      var g = sc.goalEl; if (g.dataset.bar) { g.style.left = g.style.transform = g.style.maxWidth = ''; delete g.dataset.bar; }
      setGoal(text, picId); clearBar(); sc.fitGoal();
    };
    clearBar(); sc.fitGoal();
    // the speaker at the right, the sound bubble above the head ("hear it again" = "ask again")
    if (o.who && window.Speaker && Speaker.CAST[o.who]) {
      var stand = h('div', 'ls-stand', null, box);
      sc.fig = Speaker.figure(o.who);
      stand.appendChild(sc.fig.el);
    }
    if (o.cat && window.Speaker) {   // the cat sits beside the quiz at home
      var cat = h('div', 'ls-cat', null, box);
      var ci = h('img', null, null, cat); ci.alt = ''; ci.src = 'assets/characters/portrait-companion.png';
    }
    var panel = h('div', 'ls-panel et-panel', null, box);
    sc.panel = panel;
    if (o.who && window.Speaker) { var nm = Speaker.name(o.who); if (Speaker.colour) { panel.style.setProperty('--sp-c', Speaker.colour(o.who)); } if (nm) { sc.tab = h('span', 'sp-tab', nm, panel); } }
    else if (o.name) { h('span', 'sp-tab left', o.name, panel); }
    // Under the speaker's name tag, where the right thumb rests (Daniel, 16 Dec): the big mic (formats/mic.js), with the
    // small hear-again and slow buttons beside it. With no speaker the group sits at the panel's right end.
    if (!sc.fig) { panel.classList.add('no-who'); }
    var under = h('div', 'ls-under', null, panel);
    // the hear-again and slow buttons sit side by side just above the panel, left of the name tab (Daniel, 16 Dec)
    if (window.UIKit) { var snd = UIKit.soundButtons(function () { sc.replay(); }, function () { sc.replay(true); }); snd.classList.add('ls-snd'); panel.appendChild(snd); }
    var tabW = function () { if (sc.tab && sc.tab.offsetWidth) { panel.style.setProperty('--tabw', sc.tab.offsetWidth + 'px'); } };
    requestAnimationFrame(tabW); setTimeout(tabW, 400);
    sc.mic = window.Formats && Formats.mic ? Formats.mic.make(sc, under) : null;
    sc.picbox = h('span', 'sp-picbox ls-pb', null, panel);
    sc.picbox.style.display = 'none';
    var txt = h('div', 'ls-text', null, panel);
    sc.pre = h('div', 'et-small ls-pre', null, txt);
    sc.lineEl = h('div', 'et-line ls-line', null, txt);
    sc.lineEl.setAttribute('aria-live', 'polite');
    sc.foot = h('div', 'ls-foot', null, panel);

    // Show a line (with *new word* marks, or a node for gaps). pre: a small note above it.
    sc.show = function (line, pre) {
      sc.lineEl.textContent = '';
      if (line && line.nodeType) { sc.lineEl.appendChild(line); }
      else if (window.UIKit) { UIKit.rich(sc.lineEl, line || ''); }
      else { sc.lineEl.textContent = plain(line); }
      sc.pre.textContent = pre || '';
      sc.pre.style.display = pre ? '' : 'none';
      // the help language under what they say (ui/parts/helplang.js); none under a line with a gap to fill
      // not in his evening (ui/parts/pickup.js): it shows the line's Chinese itself, bigger (QA 18 Dec: the Chinese showed twice)
      if (window.HelpLang && !sc.puZh) { HelpLang.under(sc.lineEl, typeof line === 'string' ? line : ''); }
    };
    sc.pic = function (id) { sc.picbox.textContent = ''; if (id) { picInto(id, sc.picbox); } sc.picbox.style.display = id ? '' : 'none'; };
    // Say a line out loud (mouth moving) and show it. spoken: what is heard if it differs from what is shown.
    sc.say = function (line, opt) {
      opt = opt || {};
      if (!opt.keep) { sc.show(opt.shown || line, opt.pre); }
      var spoken = plain(opt.spoken || (typeof line === 'string' ? line : ''));
      var voice = opt.voice || o.voice, fig = opt.fig === undefined ? sc.fig : opt.fig;
      // keep: a side remark ("Sorry?"); the speaker button still replays the line on screen
      if (!opt.keep || !sc.cur) { sc.cur = { text: spoken, voice: voice, fig: fig }; }
      return window.Speaker ? Speaker.say(fig, spoken, voice, opt.slow) : Promise.resolve();
    };
    sc.replay = function (slow) { if (sc.cur && window.Speaker) { Speaker.say(sc.cur.fig, sc.cur.text, sc.cur.voice, slow); } };
    sc.react = function (kind, emote) { if (sc.fig) { sc.fig.react(kind); if (emote) { sc.fig.emote(emote); } } };
    // Her own line: said in her voice (the narrator's recording), shown with a small "you" mark.
    sc.her = function (line) { return window.Speaker ? Speaker.say(null, plain(line), 'her') : Promise.resolve(); };
    // The teal continue button: "E [tick Coffee, please.]". Resolves on E, Enter, click.
    sc.cont = function (label, kind) {
      sc.foot.querySelectorAll('[data-go]').forEach(function (b) { b.remove(); });
      var row = h('span', 'ls-go', null, sc.foot);
      UI.cap(row, 'E');
      var b = window.UIKit ? UIKit.button({ label: label || 'OK', icon: kind === 'next' ? 'go' : 'tick', kind: kind === 'next' ? 'red' : 'teal' }) : h('button', null, label || 'OK');
      b.dataset.go = 1;
      row.appendChild(b);
      return new Promise(function (res) {
        var done = false;
        function go() { if (done) { return; } done = true; res(); }
        b.addEventListener('click', go);
        sc.onGo = go;
        if (TEST) { setTimeout(go, 15); }
      });
    };
    UI.onKey = function (k) {
      // Space goes on like E and Enter; R hears the line again (plans/ui-spec.md, Controls 5 and 6)
      if (k === 'r') { sc.replay(); return true; }
      if ((k === 'e' || k === 'enter' || k === ' ') && sc.onGo && box.querySelector('[data-go]')) { var g = sc.onGo; sc.onGo = null; g(); return true; }
      // on a turn with the mic, Space is the mic (ui-spec, Controls: "Go on"); its key cap says so
      if (k === ' ' && sc.micT && sc.micT.key()) { return true; }
      if (sc.onKey) { return sc.onKey(k); }
    };
    return sc;
  }

  /* ---------- her lines' list: centred between the place bar and the dialogue panel (Daniel, 16 Dec) ---------- */
  function placeList(wrap) {
    // a long word's letters go six in a row (ls-wide) only when they would lie on the sentence itself: a wide board covers
    // more of the scene (an overheard chat, the picture of the morning quiz), so the panel's empty edge comes first,
    // and beside a chat the letters go five in a row and a little smaller instead (ls-five)
    function wide(top, k) {
      if (!wrap.classList.contains('ls-recall')) { return false; }
      var ln = box.querySelector('.ls-panel .ls-line'), l = ln && ln.getBoundingClientRect();
      return !!l && l.height > 0 && top + (4 + wrap.offsetHeight) * k > l.top;
    }
    function fit() {
      if (!wrap.isConnected) { window.removeEventListener('resize', fit); return; }
      var top = box.querySelector('.ls-top'), p = box.querySelector('.ls-panel');
      if (!top || !p || !p.offsetHeight) { return; }
      var b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1;
      var t = top.getBoundingClientRect(), q = p.getBoundingClientRect(), tb = q.top - 14 * k;   // the name tab sticks out of the panel
      // a long line on a small phone leaves too little height: the list closes up instead of lying on her first words (text check, 23 Dec)
      wrap.classList.remove('ls-tight', 'ls-wide', 'ls-five');
      var room = (tb - t.bottom) / k; if (wrap.offsetHeight + 4 > room) { wrap.classList.add('ls-tight'); if (wide(t.bottom, k)) { wrap.classList.add(box.querySelector('.ls-listen') ? 'ls-five' : 'ls-wide'); } }
      var hgt = wrap.offsetHeight, y = (t.bottom - b.top) / k + Math.max(4, (room - hgt) / 2);
      wrap.style.top = Math.round(y) + 'px'; wrap.style.bottom = 'auto';
      // on a small phone the centred objective would run over the list: it then starts just right of the list instead
      var g = box.querySelector('.ls-goal');
      if (g && g.style.display !== 'none') {
        var gk = g.querySelector('.ls-goal-k'); if (gk) { gk.style.display = ''; } g.style.zIndex = '';
        g.style.left = ''; g.style.transform = ''; if (g.dataset.bar) { g.style.maxWidth = ''; delete g.dataset.bar; }
        var gr = g.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
        if (gr.left < wr.right + 8 * k && gr.bottom > wr.top) {   // and clear of the place bar with its progress squares, with the room to the right edge for its words (a long goal in April ran over them)
          var gx = Math.round(Math.max((wr.right - b.left) / k + 10, gr.top < t.bottom ? (t.right - b.left) / k + 8 : 0));
          // long answers leave the goal a strip beside them (March: a tower one character wide, May: five short lines under the
          // speaker buttons): it then keeps the row right of the place bar, and the list goes under it, if there is room
          if (box.offsetWidth - gx - 8 < 290) {
            var bx = Math.round((t.right - b.left) / k + 8);
            g.style.left = bx + 'px'; g.style.transform = 'none'; g.style.maxWidth = box.offsetWidth - bx - 8 + 'px'; g.dataset.bar = 1;
            goalFit(g);
            var gb = (g.getBoundingClientRect().bottom - b.top) / k + 4, end = (tb - b.top) / k;
            if (gb + wrap.offsetHeight > end) { wrap.classList.add('ls-tight'); }
            if (gb + wrap.offsetHeight <= end + 14) { wrap.style.top = Math.round(Math.max(gb, y)) + 'px'; return; }
            // no room under it either, and beside them only a strip too thin for words (November, 568 by 320): it stays in the top row, without its label
            if (box.offsetWidth - gx - 8 < 230) { if (gk) { gk.style.display = 'none'; } g.style.zIndex = 5; goalFit(g); wrap.style.top = Math.round(Math.max(y, end + 14 - wrap.offsetHeight)) + 'px'; return; }
          }
          g.style.left = gx + 'px'; g.style.transform = 'none'; g.style.maxWidth = Math.max(120, box.offsetWidth - gx - 8) + 'px'; g.dataset.bar = 1;
          goalFit(g);
        }
        else if (g.clearBar) { g.clearBar(); }   // still clear of the place bar (screen(), clearBar)
      }
    }
    requestAnimationFrame(fit); setTimeout(fit, 350); window.addEventListener('resize', fit);
  }

  /* ---------- answers: cards or her reply bubbles ---------- */
  // opts: [{key (data-w), word (picture id), text (label), ok}]. o: {kind:'card'|'reply', any, show, hint, onWrong(opt, n)}
  // Resolves {first, picked}. A wrong pick gets a small cross and is greyed; after the second wrong pick
  // the right one is shown with its tick. Never a red screen.
  // Answer from memory (Pass 3, Daniel 16 Dec): from the level's recall day no choices show; she says or writes it
  // (formats/recall.js). Hint or two misses open the choices below; a right pick after that is "helped" (ctx.helped:
  // js/core/memory.js keeps the word where it is). Resolves {first, picked, helped, how}.
  function choose(sc, opts, o) {
    o = o || {};
    if (!(window.Formats && Formats.recall && Formats.recall.on(o))) { return pick(sc, opts, o); }
    var ctx = o.ctx || {};
    return Formats.recall(sc, opts, o).then(function (r) {
      var right = opts.filter(function (x) { return x.ok; })[0] || opts[0];
      if (!r.opened) { return { first: r.first, picked: right, helped: false, how: r.how, alt: r.alt }; }
      return pick(sc, opts, Object.assign({}, o, { opened: true })).then(function (c) {
        if (c.first) { ctx.helped = true; }   // right after the choices opened: helped, not a miss
        return { first: false, picked: c.picked, helped: !!c.first, how: r.how };
      });
    });
  }
  function pick(sc, opts, o) {
    o = o || {};
    var ctx = o.ctx || {};
    // Mic first (Daniel, 16 Dec): her own lines are said, not tapped (formats/mic.js). o.say false for pointing tasks.
    var say = o.say != null ? !!o.say : o.kind === 'reply';
    // Daniel, 16 Dec: plain talk words (hello, yes, no, thank you...) get no picture; their cards become words.
    if (o.kind !== 'reply' && opts.some(function (x) { return nopic(x.word); })) { o = Object.assign({}, o, { kind: 'reply', pic: false }); }
    // Her lines stand in a list at the bottom left, just above the dialogue panel, so the scene stays clear (Daniel, 16 Dec);
    // picture cards keep the open area left of the speaker.
    var list = o.kind === 'reply';
    var wrap = h('div', 'ls-opts ' + (list ? 'k-reply ls-list' : 'k-card') + (opts.length > 3 ? ' many' : ''), null, list ? box : sc.area);
    var head = list ? h('div', 'ls-list-h', null, wrap) : null;
    if (head && say) { var hk = h('span', 'ls-list-k', null, head); var hm = h('span', 'ls-list-mic', null, hk); hm.appendChild(icon('mic', 2)); h('span', null, 'Say it:', hk); }
    if (list) { box.classList.add('ls-has-list'); placeList(wrap); }
    var right = opts.filter(function (x) { return x.ok; })[0] || opts[0];
    UI.answer = right.key;
    var btns = [], mt = null;
    return new Promise(function (res) {
      var busy = false, wrong = 0, over = false;
      opts.forEach(function (op, i) {
        var b;
        if (o.kind === 'reply') {
          b = h('button', 'ls-reply', null, wrap);
          UI.cap(b, String(i + 1));
          var bub = h('span', 'et-bub', null, b);
          var pw = o.pic && !nopic(op.word) ? op.word : '';   // her replies are words; a picture only when a turn asks for one
          if (pw) { picInto(pw, h('span', 'ls-rpic', null, bub)); }
          var tx = h('span', null, null, bub);
          if (window.UIKit) { UIKit.rich(tx, op.text); } else { tx.textContent = plain(op.text); }
        } else {
          b = h('button', 'et-panel et-card ls-card' + (o.show ? ' show' : ''), null, wrap);
          UI.cap(b, String(i + 1));
          picInto(op.word, h('span', 'et-pic', null, b));
          var wd = h('span', 'et-word', null, b); h('span', null, op.text || wt(op.word), wd);
        }
        b.type = 'button';
        b.dataset.k = i + 1;
        b.dataset.w = op.key;
        b.addEventListener('click', function () { if (mt && mt.tap(i)) { return; } pick(op, b); });
        btns.push(b);
      });
      mt = sc.mic ? sc.mic.start({ btns: btns, wrap: wrap, say: say, right: opts.indexOf(right),
        // the row's other right answers (lines.csv accept) count when said, as they do when she answers from memory
        labels: opts.map(function (x) { var l = [plain(x.text || wt(x.word))]; if (x.word && l.indexOf(wt(x.word)) < 0) { l.push(wt(x.word)); }
          if (o.frame && x.word) { l.push(o.frame.said(x.word)); }
          if (x === right && o.accept) { alts(o.accept, { w: x.word || o.word, give: o.give }).forEach(function (a) { if (l.indexOf(a) < 0) { l.push(a); } }); }
          return l; }).concat(o.extra ? [[].concat(o.extra.labels)] : []),   // extra: something else she may say ("I don't know."), answered by o.extra.pick()
        pick: function (i) { if (i >= opts.length) { if (o.extra && o.extra.pick && !busy && !over) { o.extra.pick(); } return; } pick(opts[i], btns[i]); } }) : null;
      sc.micT = mt;
      if (o.hint) {
        var hb = h('button', 'et-btn ls-hint', null, head || wrap);
        hb.type = 'button'; hb.title = 'Hint'; hb.setAttribute('aria-label', 'Hint');
        hb.appendChild(icon('hint', 2));
        hb.addEventListener('click', function () {
          var bad = btns.filter(function (x, i) { return !x.disabled && !opts[i].ok; })[0];
          if (bad && !over) { ctx.hints = (ctx.hints || 0) + 1; bad.disabled = true; bad.classList.add('dim'); }
          hb.disabled = true;
        });
      }
      // the cards came after the objective: a two-line objective on a small phone lay on their top edge (May, 25 Dec)
      if (!list && sc.fitGoal) { sc.fitGoal(); }
      function mark(b, state) {
        b.classList.add(state);
        if (state === 'ok') {
          var t = icon('tick', o.kind === 'reply' ? 1 : 2, 'et-mark'); b.appendChild(t);
        } else { b.appendChild(icon('cross', o.kind === 'reply' ? 1 : 2, 'et-mark')); b.disabled = true; }
      }
      function finish(op, first) {
        over = true;
        if (mt) { mt.end(); } sc.micT = null;
        btns.forEach(function (x) { x.disabled = true; });
        if (o.kind !== 'reply') { wrap.querySelectorAll('.et-card').forEach(function (c) { c.classList.add('show'); }); }
        UI.answer = null;
        // her reply list goes once her pick has shown its tick, so it never stays over the next line, its name tag or the
        // OK under it (player review, 18 Dec: the bakery's five choices hid "You only have zero" and the OK)
        if (list) { setTimeout(function () { if (wrap.parentNode) { wrap.remove(); } if (!box.querySelector('.ls-list')) { box.classList.remove('ls-has-list'); } }, TEST ? 0 : 450); }
        res({ first: first, picked: op });
      }
      function pick(op, b) {
        if (busy || over || b.disabled) { return; }
        if (o.any || op.ok) { mark(b, 'ok'); if (window.Snd) { Snd.beep('ok'); } finish(op, wrong === 0); return; }
        wrong++;
        mark(b, 'no');
        if (window.Snd) { Snd.beep('tap'); }
        busy = true;
        var left = btns.filter(function (x, i) { return !x.disabled && !opts[i].ok; }).length;
        // a short pause after a wrong pick, so mashing through the answers is slow (January thread, 15 Dec)
        Promise.all([o.onWrong ? o.onWrong(op, wrong) : null, wait(1000)]).then(function () {
          busy = false;
          // a wrong pick teaches (player review, 18 Dec): the right answer glows, and her reply is said once in her voice,
          // so she hears and sees what to pick; the first-try star is already gone, so nothing is given away
          var rb0 = btns[opts.indexOf(right)];
          if (!over && rb0 && !(left === 0 || wrong >= 2)) {
            rb0.classList.add('teach'); setTimeout(function () { rb0.classList.remove('teach'); }, 2400);
            if (o.kind === 'reply' && o.say !== false && window.Speaker) { Speaker.say(null, plain(right.text || wt(right.word)), 'her'); }
          }
          if (left === 0 || wrong >= 2) {
            var rb = btns[opts.indexOf(right)];
            mark(rb, 'ok');
            finish(right, false);
          }
        });
      }
    });
  }

  /* ---------- running a turn ---------- */
  function register(name, fn) { REG[name] = fn; }
  function run(turn, ctx) {
    var fn = REG[turn.format];
    if (!fn) { return Promise.resolve({ ok: true, missed: [], skipped: true }); }
    return Promise.resolve(fn(turn, ctx || {})).then(function (r) { return r || { ok: true, missed: [] }; });
  }

  window.Formats = {
    register: register, run: run, has: function (n) { return !!REG[n]; }, names: function () { return Object.keys(REG); },
    screen: screen, choose: choose, placeList: placeList, picInto: picInto, nopic: nopic, similar: similar, art: art, hasArt: hasArt, frame: frame,
    fill: fill, alts: alts, plain: plain, cap: cap, wt: wt, wordsIn: wordsIn, picWord: picWord, rows: rows, shuffle: shuffle, wait: wait, h: h, icon: icon
  };
})();

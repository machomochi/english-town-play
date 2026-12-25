/* The diary (plans/lessons-plan.md, "The diary"). One book with two tabs: Days and Words.

   window.Diary
     tonight(o)   tonight's page, in place of the old end of day screen. Resolves when she presses Sleep.
                  o: {day, onSaid()}   onSaid: he heard tonight's line (K), main.js gives the coins.
     open(tab)    the book any time ('days', 'words' or a page's id), from her desk or B. Resolves when closed.
     page(p)      another file adds a page with its own tab: {id, label, icon, draw(left, right, save)}, drawn into the
                  book's two halves (ui/parts/ican.js "I can", ui/parts/sounds.js "Sounds", ui/parts/aboutme.js "Me").
     RECORD       'nightly' (default) or 'monthly' (day 1 and the last day of the month only). Open question
                  for Daniel; change it here.

   Data: the save's diary field (main.js writes one entry per finished day: date, words, stars, line, heard),
   read through ET.S(). Recordings stay in this browser's IndexedDB ("englishtown-diary"), never uploaded.
   Recording needs a microphone (works through Play.bat); without one, or with ?test=1, the recording row is
   simply not shown. Sleep and Close carry data-go for the playthrough check. */
(function () {
  'use strict';
  var RECORD = 'nightly';
  var TEST = !!window.TEST;
  var PAGES = [];   // pages other files add (page(p)), each with its own tab after Days and Words
  function D() { return window.DATA; }
  function S() { return (window.ET && ET.S && ET.S()) || {}; }
  function lastDay() { return (D().DAYS || []).length || 30; }   // the month's own number of days
  function h(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null && text !== '') { e.textContent = String(text); }
    if (parent) { parent.appendChild(e); }
    return e;
  }
  function icon(n, s) { return window.Icons ? Icons.el(n, s || 1) : h('span'); }
  function K() { return window.UIKit; }
  function say(t, slow) { return window.Snd ? Snd.say(t, 'nar', slow) : Promise.resolve(); }

  /* ---------- recordings (IndexedDB) ---------- */
  var dbp = null;
  function db() {
    if (dbp) { return dbp; }
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no IndexedDB')); return; }
      var r = indexedDB.open('englishtown-diary', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('rec'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function put(key, val) { return db().then(function (d) { return new Promise(function (res) { var t = d.transaction('rec', 'readwrite'); t.objectStore('rec').put(val, key); t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; }); }).catch(function () { return false; }); }
  function get(key) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('rec').objectStore('rec').get(key); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; }); }
  function keys() { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('rec').objectStore('rec').getAllKeys(); q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { res([]); }; }); }).catch(function () { return []; }); }
  function canRecord() { return !TEST && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
  function recordsTonight(day) { return RECORD === 'nightly' || day === 1 || day === lastDay(); }
  var playing = null;
  function playBlob(rec) {
    if (!rec || !rec.blob) { return; }
    if (playing) { playing.pause(); }
    var url = URL.createObjectURL(rec.blob);
    playing = new Audio(url);
    playing.onended = function () { URL.revokeObjectURL(url); };
    playing.play().catch(function () {});
  }

  // A recorder row: red "Hold and talk" (Space), then her recording as a bar strip with a play button.
  function recorder(parent, key, line) {
    var row = h('div', 'dy-rec', null, parent);
    var btn = K().button({ label: 'Hold and talk', icon: 'mic', kind: 'red', key: 'Space' });
    row.appendChild(btn);
    var strip = h('span', 'dy-strip', null, row);
    var note = h('span', 'dy-note', null, parent);
    var stream = null, mr = null, chunks = [], on = false, saved = null;
    function showStrip(rec) {
      strip.textContent = '';
      if (!rec) { return; }
      saved = rec;
      var p = K().button({ icon: 'speaker', kind: 'navy', sq: true, title: 'Hear me', onPress: function () { playBlob(saved); } });
      strip.appendChild(p);
      var bars = h('span', 'dy-bars', null, strip);
      for (var i = 0; i < 14; i++) { var b = h('i', null, null, bars); b.style.height = (30 + ((i * 37) % 70)) + '%'; }
    }
    get(key).then(showStrip);
    function start() {
      if (on) { return; }
      on = true; btn.classList.add('down'); note.textContent = '';
      var go = function (s) {
        stream = s; chunks = [];
        try { mr = new MediaRecorder(s); } catch (e) { on = false; btn.classList.remove('down'); s.getTracks().forEach(function (t) { t.stop(); }); stream = null; note.textContent = 'The microphone is off. You can still sleep.'; return; }
        mr.ondataavailable = function (e) { if (e.data && e.data.size) { chunks.push(e.data); } };
        mr.onstop = function () {
          var blob = new Blob(chunks, { type: (mr && mr.mimeType) || 'audio/webm' });
          if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
          if (blob.size < 800) { return; }
          var rec = { blob: blob, line: line, at: Date.now() };
          put(key, rec).then(function () { showStrip(rec); playBlob(rec); });
        };
        mr.start();
        // She let go while the phone was still asking for the microphone: stop at once (too short to keep), so it is not left recording.
        if (!on) { mr.stop(); }
      };
      if (stream) { go(stream); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(go).catch(function () {
        on = false; btn.classList.remove('down');
        note.textContent = 'The microphone is off. You can still sleep.';
      });
    }
    function stop() {
      if (!on) { return; }
      on = false; btn.classList.remove('down');
      if (mr && mr.state === 'recording') { mr.stop(); }
    }
    btn.addEventListener('mousedown', start); btn.addEventListener('touchstart', function (e) { e.preventDefault(); start(); });
    ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(function (ev) { btn.addEventListener(ev, stop); });
    return { start: start, stop: stop };
  }

  /* ---------- the day page (left) ---------- */
  function dayPage(page, day, entry) {
    var head = h('div', 'dy-head', null, page);
    h('span', 'dy-title', 'Day ' + day, head);
    if (entry.date) { h('span', 'dy-date', entry.date, head); }
    var st = h('span', 'dy-stars', null, head);
    st.appendChild(icon('star', 2)); h('span', 'et-num', String(entry.stars || 0), st);
    // his evening (ui/parts/pickup.js): the night's caption in English and Chinese, so the book reads as the month's story
    var nt = entry.night && window.PickUp && PickUp.caption(entry.night);
    if (nt) { var nd = h('div', 'dy-night', null, page); h('span', null, nt.en, nd); if (nt.zh) { var nz = h('span', 'pu-zh', nt.zh, nd); nz.lang = 'zh-Hans'; if (PickUp.zhPx) { nz.style.fontSize = PickUp.zhPx(true) + 'px'; } } }
    var words = (entry.words || []).filter(function (id) { return D().WORDS[id]; });
    h('div', 'dy-sub', 'New words · ' + words.length, page);
    stickers(page, words);
  }
  function stickers(parent, words) {
    var grid = h('div', 'dy-stickers' + (words.length > 8 ? ' many five' : words.length > 6 ? ' many' : ''), null, parent);   // seven words and more: four in a row, so the third row is never cut off under his two lines; nine and ten (August, day 5): five in a row
    words.forEach(function (id) {
      var w = D().WORDS[id];
      var b = h('button', 'dy-sticker', null, grid); b.type = 'button';
      var pic = h('span', 'dy-pic', null, b);
      if (w.col) { var sw = h('span', 'et-swatch', null, pic); sw.style.background = w.col; }
      else { var im = h('img', null, null, pic); im.alt = ''; im.draggable = false; im.onerror = function () { im.remove(); pic.textContent = w.p || ''; }; im.src = 'assets/cards/card-' + id + '.png'; }
      h('span', 'dy-word' + ((D().LEVEL || {}).sayTo && w.t.length > 8 && w.t.indexOf(' ') < 0 ? ' whole' : ''), w.t, b);   // "countdown" stays in one piece
      if (window.Memory && Memory.mastered(id)) { b.classList.add('gold'); var g = h('span', 'dy-gold', null, b); if (window.Icons && Icons.el) { g.appendChild(Icons.el('star', 1)); } }
      b.addEventListener('click', function () { say(w.t); });
    });
    return grid;
  }

  function book(cls) {
    UI.open(true);
    var box = document.getElementById('box');
    box.classList.add('diary');
    if (cls) { box.classList.add(cls); }
    var b = h('div', 'dy-book', null, box);
    var left = h('div', 'dy-page et-panel left', null, b), right = h('div', 'dy-page et-panel right', null, b);
    return { box: box, book: b, left: left, right: right };
  }
  function spaceKeys(rec) {
    function down(e) { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); rec.start(); } }
    function up(e) { if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); rec.stop(); } }
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true);
    return function () { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); };
  }

  /* ---------- tonight's page ---------- */
  function tonight(o) {
    o = o || {};
    var s = S(), day = o.day || s.day || 1;
    var entry = (s.diary && s.diary[day]) || { words: s.todayWords || [], stars: s.todayStars || 0, line: (D().MISSIONS || [])[day - 1] || '' };
    var line = entry.line || '';
    return new Promise(function (res) {
      if (window.Alive && Alive.dim) { try { Alive.dim(); } catch (e) {} }
      var bk = book('tonight');
      dayPage(bk.left, day, entry);
      var r = bk.right;
      h('div', 'dy-sub', 'My voice', r);
      var big = h('div', 'dy-line', null, r);
      K().rich(big, line); if (line.length > 40) { big.classList.add('long'); }   // two sentences (April on): smaller, so the buttons below stay on the page
      var snd = K().soundButtons(function () { say(line); }, function () { say(line, true); });
      snd.classList.add('dy-snd'); r.appendChild(snd);
      var to = (D().LEVEL || {}).sayTo;   // {name, face}: a month whose lines are for somebody else (December: her brother)
      var unkeys = null;
      if (canRecord() && recordsTonight(day)) { unkeys = spaceKeys(recorder(r, 'day-' + day, line)); }
      // Say it to him: K, +3 coins, once a day. On a night he isn't home (ui/parts/pickup.js) she says it out loud alone.
      // The same when the line is a secret from him (May's parrot).
      var pe = window.PickUp && PickUp.entry && PickUp.entry(day) || {}, away = !!(pe.alone || pe.secret);
      var him = h('div', 'dy-him', null, r);
      var src = window.Speaker && Speaker.CAST && Speaker.CAST.bf ? 'assets/characters/' + Speaker.head('bf') + '.png' : '';
      if (to) { src = 'assets/characters/' + to.face + '.png'; away = false; }
      if (!away) { him.appendChild(K().portrait(src, 's')); }
      h('span', 'dy-him-t', to ? 'Say it to ' + to.name + '.' : away ? 'Say it out loud.' : 'Say it to him.', him);
      var kb = K().button({ key: 'K', label: '+3', icon: 'coin' });
      him.appendChild(kb);
      function said() {
        if (entry.heard) { return; }
        entry.heard = true; kb.disabled = true; kb.classList.add('teal');
        kb.textContent = ''; kb.appendChild(icon('tick', 2));
        if (o.onSaid) { o.onSaid(); }
        if (window.Snd) { Snd.beep('star'); }
      }
      if (entry.heard) { kb.disabled = true; kb.classList.add('teal'); kb.textContent = ''; kb.appendChild(icon('tick', 2)); }
      kb.addEventListener('click', said);
      var foot = h('div', 'dy-foot', null, r);
      var sleep = K().button({ key: 'E', label: 'Sleep', icon: 'moon', kind: 'red' });
      sleep.dataset.go = '1';
      foot.appendChild(sleep);
      // send tonight's page to him as a picture (ui/parts/sendpage.js)
      if (window.SendPage) { foot.insertBefore(SendPage.button(day, entry), sleep); }
      var done = false;
      function end() { if (done) { return; } done = true; if (unkeys) { unkeys(); } if (playing) { playing.pause(); } res(); }
      sleep.addEventListener('click', end);
      UI.onKey = function (k) {
        if (k === 'k') { said(); return true; }
        if (k === 'e' || k === 'enter') { sleep.click(); return true; }
        if (k === 'r') { say(line); return true; }
        return true;
      };
      if (!TEST) { setTimeout(function () { say(line); }, 400); }
    });
  }

  /* ---------- the book, any time ---------- */
  function open(tab) {
    var s = S(), diary = s.diary || {};
    var days = Object.keys(diary).map(Number).filter(function (d) { return d >= 1; }).sort(function (a, b) { return a - b; });
    var at = days.length ? days[days.length - 1] : 0, mode = tab === 'words' ? 'words' : 'days';
    return new Promise(function (res) {
      var bk = book('any');
      var tabs = h('div', 'dy-tabs', null, bk.box);
      var tDays = K().button({ label: 'Days', icon: 'book' }), tWords = K().button({ label: 'Words', icon: 'star' });
      tabs.appendChild(tDays); tabs.appendChild(tWords);
      var extra = PAGES.filter(function (p) { return !p.show || p.show(s); }).map(function (p) {
        var b = K().button({ label: p.label, icon: p.icon }); tabs.appendChild(b);
        b.addEventListener('click', function () { mode = p.id; draw(); });
        return { p: p, b: b };
      });
      if (extra.some(function (x) { return x.p.id === tab; })) { mode = tab; }
      var close = K().button({ key: 'Esc', label: 'OK', kind: 'red' }); close.dataset.go = '1'; close.classList.add('dy-close');
      bk.box.appendChild(close);
      var unkeys = null;
      function draw() {
        if (unkeys) { unkeys(); unkeys = null; }
        tDays.classList.toggle('teal', mode === 'days'); tWords.classList.toggle('teal', mode === 'words');
        extra.forEach(function (x) { x.b.classList.toggle('teal', mode === x.p.id); });
        bk.left.textContent = ''; bk.right.textContent = '';
        if (mode === 'words') { return drawWords(); }
        var ex = extra.filter(function (x) { return x.p.id === mode; })[0];
        if (ex) { try { ex.p.draw(bk.left, bk.right, s); } catch (e) { console.warn('Diary page ' + ex.p.id, e); } return; }
        if (!at) { h('div', 'dy-sub', 'Your first page comes tonight.', bk.left); }
        else { dayPage(bk.left, at, diary[at] || {}); }
        var nums = h('div', 'dy-days', null, bk.left);
        // as many days as fit in the row, the open page's day in the middle, and an arrow at each end that turns to the page before or after
        var last = lastDay(), turn = function (x) { return function () { at = x; draw(); }; }, side = function (icon, x) {
          var a = h('button', 'dy-day dy-turn' + (x ? '' : ' off'), icon, nums); a.type = 'button'; a.setAttribute('aria-label', icon === '<' ? 'Page before' : 'Next page');
          if (x) { a.addEventListener('click', turn(x)); } else { a.disabled = true; }
          return a;
        };
        var prev = days.filter(function (d) { return d < at; }).pop(), next = days.filter(function (d) { return d > at; })[0], from = 1, fit;
        var first = side('<', prev), gap = parseFloat(getComputedStyle(nums).columnGap) || 3;
        fit = Math.max(3, Math.floor((nums.clientWidth + gap) / (first.offsetWidth + gap)) - 2);
        if (fit < last) { from = Math.min(Math.max(1, (at || 1) - Math.floor(fit / 2)), last - fit + 1); } else { fit = last; }
        for (var d = from; d < from + fit; d++) {
          var b = h('button', 'dy-day' + (d === at ? ' on' : diary[d] ? ' done' : ' off'), String(d), nums); b.type = 'button';
          if (diary[d]) { b.addEventListener('click', turn(d)); } else { b.disabled = true; }
        }
        side('>', next);
        thenAndNow(bk.right);
      }
      function thenAndNow(r) {
        h('div', 'dy-sub', 'Then and now', r);
        var line = (diary[1] && diary[1].line) || ((D().MISSIONS || [])[0] || 'Hello!');
        var big = h('div', 'dy-line', null, r); K().rich(big, line);
        var pair = h('div', 'dy-pair', null, r);
        keys().then(function (ks) {
          var recs = ks.filter(function (k) { return /^day-\d+$/.test(k); }).map(function (k) { return +k.slice(4); }).sort(function (a, b) { return a - b; });
          if (!recs.length) { h('span', 'dy-note', canRecord() ? 'Record your voice tonight.' : '', pair); return; }
          [recs[0], recs[recs.length - 1]].filter(function (d, i, a) { return a.indexOf(d) === i; }).forEach(function (d) {
            var b = K().button({ icon: 'speaker', kind: 'navy', label: 'Day ' + d });
            b.addEventListener('click', function () { get('day-' + d).then(playBlob); });
            pair.appendChild(b);
          });
        });
        var known = Object.keys(s.known || {}).length, total = Object.keys(D().WORDS || {}).length;
        h('div', 'dy-sub small', 'Words', r);
        var p1 = K().progress(known, total); r.appendChild(p1.el);
        h('div', 'dy-sub small', 'Stars', r);
        var p2 = K().progress(s.stars || 0, lastDay() * 9); r.appendChild(p2.el);
      }
      function drawWords() {
        var known = Object.keys(s.known || {}).filter(function (id) { return D().WORDS[id]; });
        var all = Object.keys(D().WORDS).length, gold = window.Memory ? known.filter(function (id) { return Memory.mastered(id); }).length : 0;
        h('div', 'dy-sub', 'My words · ' + known.length + (gold ? '  ·  Mastered ' + gold + ' of ' + all : ''), bk.left);
        var half = Math.ceil(known.length / 2);
        stickers(bk.left, known.slice(0, half));
        h('div', 'dy-sub', ' ', bk.right);
        stickers(bk.right, known.slice(half));
      }
      function turn(n) { if (mode !== 'days' || !days.length) { return; } var i = days.indexOf(at) + n; if (i >= 0 && i < days.length) { at = days[i]; draw(); } }
      tDays.addEventListener('click', function () { mode = 'days'; draw(); });
      tWords.addEventListener('click', function () { mode = 'words'; draw(); });
      var done = false;
      close.addEventListener('click', function () { if (done) { return; } done = true; if (playing) { playing.pause(); } UI.close(); res(); });
      UI.onKey = function (k) {
        if (k === 'a' || k === 'arrowleft') { turn(-1); return true; }
        if (k === 'd' || k === 'arrowright') { turn(1); return true; }
        if (k === 'escape' || k === 'e' || k === 'enter' || k === 'b') { close.click(); return true; }
        return true;
      };
      draw();
    });
  }

  function page(p) { if (p && p.id && p.draw) { PAGES = PAGES.filter(function (x) { return x.id !== p.id; }); PAGES.push(p); } }

  window.Diary = { RECORD: RECORD, tonight: tonight, open: open, page: page };
})();

/* EnglishTown speech test page (plans/speech-plan.md, step 4). Plain script for speech/test.html. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  // Twelve real January phrases (from curriculum/lines.csv and the closing chats), each with the choices that screen
  // offers. The first choice is the right one; the second is the one to say on purpose for "Say the wrong one".
  var PHRASES = [
    ['Good night!', 'Good morning!', 'Thank you!'],
    ['Hello, May!', 'Hello, Amy!', 'Bye, May!'],
    ['Hi!', 'Bye!', 'Yes!'],
    ['Thank you!', "You're welcome!", 'Sorry!'],
    ['Coffee, please.', 'Tea, please.', 'Water, please.'],
    ['An apple, please.', 'A banana, please.', 'An egg, please.'],
    ['No, thank you.', 'Yes, please.', 'Thank you!'],
    ['Yes, please.', 'No, thank you.', 'Sorry!'],
    ['Sorry!', 'Thank you!', 'Yes, please.'],
    ['Nice to meet you!', 'See you tomorrow!', "You're welcome!"],
    ['No, sorry. The red one, please.', 'Yes, the blue one.', 'Thank you!'],
    ['No, sorry. My hand.', 'Yes, my foot.', 'Thank you!'],
  ];
  var NAMES = { moonshine: 'Moonshine tiny', whisper: 'Whisper tiny.en', 'whisper-short': 'Whisper short' };
  var NOTES = {
    moonshine: 'About 42 MB to download (28 MB model + 15 MB runtime). Its work grows with how long you talk.',
    whisper: 'About 59 MB to download (44 MB model + 15 MB runtime). Always works on a 30 second window, so short phrases cost as much as long ones.',
    'whisper-short': 'The same Whisper files, but only your clip plus half a second: much faster, may be less accurate. Its own free guess can repeat itself; the choice scoring is what counts.',
  };
  var KEY = 'englishtown.speechtest';
  var eng = 'moonshine', loaded = '', loading = false, worker = null, busy = false, nextId = 1, waiting = {};
  var log = []; try { log = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { log = []; }

  // ---------- this phone ----------
  var ua = navigator.userAgent, ios = (/OS (\d+)[_.](\d+)(?:[_.](\d+))? like Mac/.exec(ua) || []).slice(1).filter(Boolean).join('.');
  var standalone = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  var simd = false;
  try { simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) {}
  var device = (/iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : 'computer') + (ios ? ', iOS ' + ios : '') +
    ', screen ' + screen.width + 'x' + screen.height + ' @' + (window.devicePixelRatio || 1) + 'x, ' + (navigator.hardwareConcurrency || '?') + ' cores' +
    (standalone ? ', from the Home Screen' : ', in the browser') + ', WASM SIMD ' + (simd ? 'yes' : 'NO') +
    ', phone recognizer ' + (window.Hear && Hear.ok ? 'yes' : 'no') + ', build ' + (window.BUILD || localStorage.getItem('englishtown.speechtest.v') || '?');
  function devLine() {
    $('dev').textContent = device + (navigator.onLine ? ', online' : ', OFFLINE') + '. ' + offlineNote;
  }
  var offlineNote = '';
  devLine(); addEventListener('online', devLine); addEventListener('offline', devLine);
  if (location.protocol !== 'https:' && !/^(localhost|127\.)/.test(location.hostname)) {
    $('dev').textContent += ' This page needs the hosted copy (https) to work.';
  }

  // ---------- offline: the game's own service worker keeps these files ----------
  var SMALL = ['speech/test.html', 'speech/test.js', 'speech/mic.js', 'speech/mic-worklet.js', 'speech/worker.js', 'speech/engine.js',
    'speech/lib/ort.wasm.min.mjs', 'speech/lib/ort-wasm-simd-threaded.mjs', 'speech/lib/llama-tokenizer.mjs', 'ui/parts/hear.js'];
  var root = new URL('../', location.href).href;
  function keepSmall() {
    if (!window.caches) { return Promise.resolve(); }
    return caches.open('et-core').then(function (c) {
      return Promise.all(SMALL.map(function (p) {
        var u = root + p;
        return c.match(u).then(function (hit) { if (hit && !navigator.onLine) { return; } return fetch(u, { cache: 'no-cache' }).then(function (r) { if (r.ok) { return c.put(u, r); } }); }).catch(function () {});
      }));
    });
  }
  function checkOffline() {
    if (!window.caches) { offlineNote = 'No Cache API here: no offline.'; devLine(); return; }
    var model = eng === 'moonshine' ? 'moonshine' : 'whisper';
    Promise.all([caches.open('et-core').then(function (c) { return Promise.all(SMALL.map(function (p) { return c.match(root + p); })); }),
      new Promise(function (res) { ask({ cmd: 'have', model: model }, res); })]).then(function (r) {
      var small = r[0].filter(Boolean).length, have = r[1];
      var sw = navigator.serviceWorker && navigator.serviceWorker.controller ? 'yes' : 'not yet';
      offlineNote = 'Offline: page files ' + small + '/' + SMALL.length + ', ' + NAMES[eng] + ' files ' + Math.round(have.bytes / 1e6) + ' of ' + Math.round(have.total / 1e6) + ' MB, offline helper ' + sw + '.' +
        (small === SMALL.length && have.bytes >= have.total && sw === 'yes' ? ' Ready for airplane mode.' : ' Open this page once more while online to finish.');
      devLine();
    }).catch(function () {});
  }
  if (location.protocol === 'https:' && navigator.serviceWorker && navigator.onLine) {
    fetch('../version.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (v) {
      v = (v || '').trim(); if (!/^[0-9a-f]{4,40}w?$/.test(v)) { return; }
      try { localStorage.setItem('englishtown.speechtest.v', v); } catch (e) {}
      return navigator.serviceWorker.register('../sw.js?v=' + v, { scope: '../' });
    }).then(keepSmall).then(checkOffline).catch(checkOffline);
  } else { setTimeout(checkOffline, 300); }

  // ---------- the worker ----------
  function startWorker() {
    if (worker) { worker.terminate(); }
    loaded = ''; worker = new Worker('worker.js', { type: 'module' });
    worker.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.type === 'progress') { $('bar').style.width = Math.round(100 * d.loaded / Math.max(1, d.total)) + '%'; $('loadInfo').textContent = 'Downloading: ' + (d.loaded / 1e6).toFixed(1) + ' of ' + (d.total / 1e6).toFixed(1) + ' MB'; return; }
      if (d.type === 'loaded') { loading = false; loaded = d.model; $('load').disabled = false; $('bar').style.width = '100%'; $('loadInfo').textContent = NAMES[eng] + ' is ready (download and start: ' + (d.ms / 1000).toFixed(1) + ' s).'; note('loaded ' + d.model + ' in ' + d.ms + ' ms'); checkOffline(); return; }
      if (d.type === 'have' || d.type === 'heard' || (d.type === 'error' && d.id)) { var cb = waiting[d.id || 'have']; delete waiting[d.id || 'have']; if (cb) { cb(d); } return; }
      if (d.type === 'error') { loading = false; $('load').disabled = false; $('loadInfo').textContent = 'Problem: ' + d.message; note('error: ' + d.message); }
    };
    worker.onerror = function (e) { loading = false; $('load').disabled = false; $('loadInfo').textContent = 'The worker did not start: ' + (e.message || 'unknown') + '. (iOS 16.4 or newer is needed.)'; };
  }
  function ask(msg, cb) { var id = msg.cmd === 'have' ? 'have' : nextId++; if (msg.cmd !== 'have') { msg.id = id; } waiting[id] = cb; worker.postMessage(msg); }
  startWorker();

  var coi = !!window.crossOriginIsolated;
  $('threads').disabled = !coi;
  $('thrNote').textContent = coi ? '(may be faster, uses more memory)' : '(not possible on this site yet: it needs special server settings)';
  $('threads').onchange = function () { startWorker(); $('loadInfo').textContent = 'Changed: tap Download and load again.'; };

  [].forEach.call(document.querySelectorAll('#eng button'), function (b) {
    b.onclick = function () {
      if (loading || busy) { return; }
      eng = b.dataset.e;
      [].forEach.call(document.querySelectorAll('#eng button'), function (x) { x.classList.toggle('on', x === b); });
      $('engNote').textContent = NOTES[eng];
      var model = eng === 'moonshine' ? 'moonshine' : 'whisper';
      if (loaded !== model) { $('bar').style.width = '0'; $('loadInfo').textContent = 'Not loaded.'; } else { $('loadInfo').textContent = NAMES[eng] + ' is ready.'; }
      checkOffline();
    };
  });
  $('engNote').textContent = NOTES[eng];
  $('load').onclick = function () {
    if (loading) { return; }
    var model = eng === 'moonshine' ? 'moonshine' : 'whisper';
    loading = true; $('load').disabled = true; $('loadInfo').textContent = 'Starting...';
    worker.postMessage({ cmd: 'load', model: model, threads: $('threads').checked ? 2 : 1 });
    try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); } } catch (e) {}
  };

  // ---------- the phrases ----------
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  PHRASES.forEach(function (ch, n) {
    var row = el('div', 'row', null, $('rows'));
    el('div', 'say', ch[0], row);
    el('div', 'small', 'Choices on screen: ' + ch.join('  |  '), row);
    var bt = el('div', 'btns', null, row);
    var res = el('div', null, null, row);
    var sayB = el('button', 'b go', 'Say it', bt), wrongB = el('button', 'b wrong', 'Say the wrong one: "' + ch[1] + '"', bt), phoneB = el('button', 'b phone', "Phone's recognizer", bt);
    sayB.onclick = function () { tryModel(n, false, sayB, res); };
    wrongB.onclick = function () { tryModel(n, true, wrongB, res); };
    phoneB.onclick = function () { tryPhone(n, phoneB, res); };
  });
  function show(res, ok, text) {
    var r = el('div', 'res ' + (ok ? 'ok' : 'bad'), text); res.insertBefore(r, res.firstChild);
    while (res.children.length > 3) { res.removeChild(res.lastChild); }
  }

  var recB = null;
  function tryModel(n, wrong, btn, res) {
    if (recB === btn) { SpeechMic.stop(); return; }
    if (busy) { return; }
    var model = eng === 'moonshine' ? 'moonshine' : 'whisper';
    if (loaded !== model) { show(res, false, 'Load ' + NAMES[eng] + ' first (step 1).'); return; }
    var ch = PHRASES[n], said = wrong ? ch[1] : ch[0];
    busy = true; recB = btn; var label = btn.textContent; btn.textContent = '... (tap to stop)';
    // "Listening" only once her sound really reaches the recorder (speech/mic.js: ready)
    SpeechMic.record({ ready: function () { btn.classList.add('rec'); btn.textContent = 'Listening... (tap to stop)'; }, level: function (v) { $('lvl').style.width = Math.round(v * 100) + '%'; } }).then(function (rec) {
      recB = null; btn.classList.remove('rec'); btn.textContent = label; $('lvl').style.width = '0';
      if (!rec.heard) { busy = false; show(res, false, NAMES[eng] + ": I didn't hear you (nothing loud enough). Again!"); note([NAMES[eng], wrong ? 'wrong' : 'right', ch[0], 'not heard'].join(' | ')); return; }
      btn.textContent = 'Thinking...';
      ask({ cmd: 'hear', samples: rec.samples, choices: ch, short: eng === 'whisper-short' }, function (d) {
        busy = false; btn.textContent = label;
        var after = Math.round(performance.now() - rec.endAt);
        if (d.type === 'error') { show(res, false, 'Problem: ' + d.message); note('error: ' + d.message); return; }
        // the game's own rule (Hear.decide): the best answer, unless she clearly said something else
        var at = -1, best = -Infinity; d.scores.forEach(function (s, i) { if (s > best) { best = s; at = i; } });
        var dec = Hear.decide(d.text, d.textLP, d.scores, ch), margin = dec.margin, alike = Hear.sim(d.text, ch[at]), refused = dec.at < 0;
        var picked = refused ? 'nothing (it heard something else)' : '"' + ch[at] + '"';
        var pass = wrong ? (refused || at !== 0) : (!refused && at === 0);
        var sim = Math.round(alike * 100);
        show(res, pass, NAMES[eng] + (wrong ? ' (you said the wrong one)' : '') + ': heard "' + d.text + '", picked ' + picked + ' -> ' + (pass ? 'RIGHT' : 'WRONG') +
          '. ' + after + ' ms after your voice ended (model ' + d.ms.total + ' ms, clip ' + (rec.samples.length / 16000).toFixed(1) + ' s).');
        add({ e: eng, wrong: wrong, phrase: ch[0], said: said, heard: d.text, picked: refused ? '' : ch[at], pass: pass, after: after, model: d.ms.total, clip: +(rec.samples.length / 16000).toFixed(2),
          margin: +margin.toFixed(2), scores: d.scores.map(function (s) { return +s.toFixed(1); }), parts: d.ms, sim: sim });
      });
    }, function (err) {
      busy = false; recB = null; btn.classList.remove('rec'); btn.textContent = label;
      show(res, false, 'The microphone did not open: ' + (err && (err.name || err.message) || err) + '. Allow the microphone for this site and try again.');
    });
  }

  // the phone's own recognizer, judged the same way the game's mic button judges it (ui/parts/touch.js)
  function tryPhone(n, btn, res) {
    if (busy) { return; }
    if (!window.Hear || !Hear.ok) { show(res, false, "This phone's browser has no speech recognizer here."); return; }
    var ch = PHRASES[n]; busy = true; SpeechMic.close();
    var label = btn.textContent; btn.classList.add('rec'); btn.textContent = 'Listening...';
    var t0 = performance.now(), chosen = -1;
    var pick = function (g, final) {
      var sc = ch.map(function (l, i) { var m = 0; g.forEach(function (x) { m = Math.max(m, Hear.sim(x, l)); }); if (i === 0) { m += 0.04; } return { i: i, s: m }; }).sort(function (a, b) { return b.s - a.s; });
      var gap = sc[0].s - (sc[1] ? sc[1].s : 0);
      return final ? (sc[0].s >= 0.6 && gap >= 0.05 ? sc[0].i : -1) : (sc[0].s >= 0.9 && gap >= 0.12 ? sc[0].i : -1);
    };
    Hear.listen({
      fits: function (g, final) { chosen = pick(g, final); return chosen >= 0; },
      heard: function (t) { btn.textContent = '"' + t + '"'; },
      done: function (r) {
        busy = false; btn.classList.remove('rec'); btn.textContent = label;
        var ms = Math.round(performance.now() - t0), ok = !!(r.ok && chosen === 0);
        show(res, ok, "Phone's recognizer: heard \"" + (r.text || '') + '"' + (r.error ? ' (' + r.error + ')' : '') + ', picked ' + (r.ok && chosen >= 0 ? '"' + ch[chosen] + '"' : 'nothing') +
          ' -> ' + (ok ? 'RIGHT' : 'WRONG') + '. ' + ms + ' ms from your tap.');
        add({ e: 'phone', wrong: false, phrase: ch[0], said: ch[0], heard: r.text || '', picked: r.ok && chosen >= 0 ? ch[chosen] : '', pass: ok, tap: ms, error: r.error || '' });
      }
    });
  }

  // ---------- results ----------
  function note(t) { log.push({ note: t, at: new Date().toISOString() }); save(); }
  function add(r) { r.at = new Date().toISOString(); log.push(r); save(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(log.slice(-400))); } catch (e) {} summary(); }
  function med(a) { if (!a.length) { return 0; } a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }
  function summary() {
    var lines = [], txt = ['EnglishTown speech test', device, ''];
    ['moonshine', 'whisper', 'whisper-short', 'phone'].forEach(function (e) {
      var t = log.filter(function (r) { return r.e === e; }); if (!t.length) { return; }
      var right = t.filter(function (r) { return !r.wrong; }), wrong = t.filter(function (r) { return r.wrong; });
      var ok = right.filter(function (r) { return r.pass; }).length, ref = wrong.filter(function (r) { return r.pass; }).length;
      var times = e === 'phone' ? t.map(function (r) { return r.tap; }) : t.map(function (r) { return r.after; });
      var s = (NAMES[e] || "Phone's recognizer") + ': right phrases accepted ' + ok + '/' + right.length + (wrong.length ? ', wrong phrases refused ' + ref + '/' + wrong.length : '') +
        ', typical ' + med(times) + ' ms ' + (e === 'phone' ? 'from tap' : 'after your voice') + ', slowest ' + Math.max.apply(null, times) + ' ms' +
        (e === 'phone' ? '' : ', model alone typically ' + med(t.map(function (r) { return r.model; })) + ' ms');
      lines.push(s); txt.push(s);
    });
    $('sum').textContent = lines.length ? '' : 'No tries yet.';
    lines.forEach(function (s) { el('div', null, s, $('sum')); });
    txt.push('', 'Every try:');
    log.forEach(function (r) {
      if (r.note) { txt.push(r.at.slice(11, 19) + ' ' + r.note); return; }
      txt.push(r.at.slice(11, 19) + ' ' + (NAMES[r.e] || 'phone') + ' | said "' + r.said + '" | heard "' + r.heard + '" | picked "' + r.picked + '" | ' + (r.pass ? 'RIGHT' : 'WRONG') +
        ' | ' + (r.e === 'phone' ? r.tap + ' ms from tap' + (r.error ? ' ' + r.error : '') : r.after + ' ms after voice, model ' + r.model + ' ms ' + JSON.stringify(r.parts) + ', clip ' + r.clip + ' s, margin ' + r.margin + ', scores ' + r.scores.join(' ')));
    });
    $('out').value = txt.join('\n');
  }
  note('page opened (' + (standalone ? 'Home Screen' : 'browser') + (navigator.onLine ? ', online' : ', offline') + ')');
  $('copy').onclick = function () {
    var t = $('out'); t.focus(); t.select();
    var done = function () { $('copy').textContent = 'Copied!'; setTimeout(function () { $('copy').textContent = 'Copy results'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t.value).then(done, function () { try { document.execCommand('copy'); done(); } catch (e) {} }); }
    else { try { document.execCommand('copy'); done(); } catch (e) {} }
  };
  var clearArmed = 0;
  $('clear').onclick = function () {
    if (Date.now() - clearArmed > 3000) { clearArmed = Date.now(); $('clear').textContent = 'Tap again to clear'; setTimeout(function () { $('clear').textContent = 'Clear'; }, 3000); return; }
    log = []; save(); $('clear').textContent = 'Clear';
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { SpeechMic.stop(); } });
})();

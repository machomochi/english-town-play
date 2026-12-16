/* EnglishTown: the built-in speech recognizer, for the game (plans/speech-plan.md, steps 6 to 8). Plain script:
   window.Speech. Only on the hosted copy (https), where the files come with the voice pack (OFFLINE.extra, kept in the
   'et-voice' cache by ui/parts/offline.js and sw.js). The laptop copy (file://, localhost) keeps the browser's
   recognizer. ui/parts/hear.js uses it through Hear.listen whenever Speech.ready() is true.

   Speech.ready()            -> true when Moonshine is loaded in its worker and has not been too slow on this phone
   Speech.state()            -> { state: 'off'|'missing'|'loading'|'ready'|'slow'|'failed', have, total } (bytes)
   Speech.hear(samples, choices) -> Promise<{ text, choice (-1: none), scores, margin, ms }>
   Speech.files              -> the files it needs (paths from the game folder), Speech.bytes their total size
   Speech.check()            -> look again now (the downloader calls it when the pack is complete)
   Speech.onchange(fn)       -> fn(state) whenever the state changes (for the loading screen) */
(function () {
  'use strict';
  var FILES = ['speech/models/moonshine-tiny/encoder_model.onnx', 'speech/models/moonshine-tiny/decoder_model_merged.onnx',
    'speech/models/runtime/ort-wasm-simd-threaded.wasm'];
  var SIZES = [7937661, 20243286, 14848852], TOTAL = SIZES.reduce(function (a, b) { return a + b; }, 0);
  var GAP = 4, ALIKE = 0.65, SLOW_MS = 4000;
  var st = { state: 'off', have: 0, total: TOTAL }, worker = null, nextId = 1, waiting = {}, slowRuns = 0, fns = [], timer = 0;

  function simdOK() {
    try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; }
  }
  var hosted = location.protocol === 'https:' || /[?&]speech=1/.test(location.search);
  var wechat = /MicroMessenger/i.test(navigator.userAgent);
  var able = hosted && !wechat && !!window.caches && !!window.Worker && typeof WebAssembly === 'object' && simdOK() &&
    !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !/[?&]test=1/.test(location.search);

  function set(s) { if (st.state === s) { return; } st.state = s; fns.forEach(function (f) { try { f(st); } catch (e) {} }); }
  // paths are from the game folder; found from this script's own address, so a check page elsewhere works too
  var HERE = document.currentScript && document.currentScript.src ? document.currentScript.src : new URL('speech/speech.js', location.href).href;
  var ROOT = new URL('../', HERE).href;
  var url = function (p) { return new URL(p, ROOT).href.replace(/[?#].*$/, ''); };

  function check() {
    if (!able || st.state === 'loading' || st.state === 'ready' || st.state === 'slow') { return; }
    caches.open('et-voice').then(function (c) {
      return Promise.all(FILES.map(function (p) { return c.match(url(p)); }));
    }).then(function (hits) {
      st.have = hits.reduce(function (n, h, i) { return n + (h ? SIZES[i] : 0); }, 0);
      if (hits.every(Boolean)) { start(); } else { set('missing'); later(); }
    }).catch(function () { set('missing'); later(); });
  }
  function later() { clearTimeout(timer); timer = setTimeout(check, 15000); }

  function start() {
    set('loading');
    try { worker = new Worker(new URL('worker.js', HERE).href.replace(/[?#].*$/, '') + (window.BUILD ? '?v=' + window.BUILD : ''), { type: 'module' }); } catch (e) { set('failed'); return; }
    worker.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.type === 'loaded') { set('ready'); return; }
      if (d.type === 'heard' || (d.type === 'error' && d.id)) { var cb = waiting[d.id]; delete waiting[d.id]; if (cb) { cb(d); } return; }
      if (d.type === 'error') { set('failed'); }
    };
    worker.onerror = function () { set('failed'); Object.keys(waiting).forEach(function (k) { var cb = waiting[k]; delete waiting[k]; cb({ type: 'error', message: 'worker' }); }); };
    worker.postMessage({ cmd: 'load', model: 'moonshine', threads: 1 });
  }

  function hear(samples, choices) {
    return new Promise(function (resolve, reject) {
      if (st.state !== 'ready') { reject(new Error('not ready')); return; }
      var id = nextId++, t0 = performance.now();
      var guard = setTimeout(function () { if (waiting[id]) { delete waiting[id]; slow(); reject(new Error('too slow')); } }, 12000);
      waiting[id] = function (d) {
        clearTimeout(guard);
        if (d.type === 'error') { reject(new Error(d.message)); return; }
        if (performance.now() - t0 > SLOW_MS) { slow(); } else { slowRuns = 0; }
        var at = -1, best = -Infinity;
        (d.scores || []).forEach(function (s, i) { if (s > best) { best = s; at = i; } });
        // refuse the best choice only when its own free guess is far likelier AND reads unlike it (names, commas)
        var margin = d.textLP - best, alike = at >= 0 && window.Hear ? Hear.sim(d.text, choices[at]) : 0;
        if (at >= 0 && margin > GAP && alike < ALIKE) { at = -1; }
        resolve({ text: d.text || '', choice: at, scores: d.scores || [], margin: margin, ms: d.ms });
      };
      worker.postMessage({ cmd: 'hear', id: id, samples: samples, choices: choices || [] }, [samples.buffer]);
    });
  }
  // twice in a row slower than 4 s on this phone: the browser's recognizer takes over again
  function slow() { slowRuns++; if (slowRuns >= 2) { set('slow'); } }

  window.Speech = {
    files: FILES, bytes: TOTAL, able: able,
    ready: function () { return st.state === 'ready'; },
    state: function () { return { state: st.state, have: st.have, total: st.total }; },
    hear: hear, check: check,
    onchange: function (f) { fns.push(f); }
  };
  if (able) { setTimeout(check, 1500); } else { set('off'); }
})();

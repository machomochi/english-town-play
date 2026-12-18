/* EnglishTown: the built-in recognizer's microphone (plans/speech-plan.md, step 3). Plain script: window.SpeechMic.
   One stream, opened on a tap (so the phone asks once). Raw samples come through an AudioWorklet (speech/mic-worklet.js),
   or a ScriptProcessor on older browsers; no MediaRecorder.
   SpeechMic.open()                       -> Promise (call from a tap: iPhones only start audio inside one)
   SpeechMic.record(o)                    -> Promise<{ samples (Float32Array, 16 kHz), heard, endAt, ms }>
       o.maxMs (6000)   longest she can talk;   o.waitMs (5000) how long to wait for her to start;
       o.quietMs (550)  how long a pause means she has finished once she has said a phrase's worth (o.shortMs, 900,
                        after a short burst such as "Left," so a learner's pause mid-phrase doesn't cut her off);
       o.level(v 0..1) for a meter;   o.ready() once, when her sound is really reaching the recorder (Daniel, 18 Dec:
                        "Listening..." showed before the microphone was on, so a quick "Left, please" lost "Left").
       heard=false: nothing loud enough was said (don't run the model: on silence the models invent "Thank you").
       endAt: performance.now() at the end of her voice, so the caller can time "end of voice to answer".
   Between tries (Daniel, 18 Dec: "fix it now", the mic lag): after a recording the microphone is held for a few seconds
   (HOLD_MS) on phones and laptops, so "Again!" starts listening at once and the last half second before the tap is kept
   (pre-roll). The game's voice lets it go first (SpeechMic.release(), from Snd.say), because an open microphone turns
   the speaker down. iPhones and iPads let go at once after every answer, as before: there an open microphone sends the
   game's voices to the quiet earpiece. o.keep: true holds it until close() (the test page).
   SpeechMic.stop() ends the current recording now.   SpeechMic.release() lets go unless a recording is running.
   SpeechMic.close() lets go of the microphone. */
(function () {
  'use strict';
  var ctx = null, stream = null, node = null, src = null, sink = null, onBlock = null, cur = null;
  var HOLD_MS = 8000, PRE_S = 0.5, pre = [], preN = 0, holdT = 0, opening = null;
  var ua = navigator.userAgent || '', IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  function session(t) { try { if (navigator.audioSession) { navigator.audioSession.type = t; } } catch (e) {} }

  // between recordings the stream keeps the last half second (pre-roll), so a word said as she taps is not lost
  function deliver(b) {
    if (onBlock) { onBlock(b); return; }
    if (!ctx) { return; }
    pre.push(b); preN += b.length;
    while (pre.length > 1 && preN - pre[0].length >= ctx.sampleRate * PRE_S) { preN -= pre.shift().length; }
  }

  function open() {
    clearTimeout(holdT);
    // a held microphone whose earphones went away (its track ended) is dead: open a new one (break test 2, A6)
    if (ctx && stream && !live()) { close(); }
    if (ctx && stream) { return ctx.state === 'suspended' ? ctx.resume() : Promise.resolve(); }
    if (opening) { return opening; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { return Promise.reject(new Error('no-mic')); }
    session('play-and-record');
    var AC = window.AudioContext || window.webkitAudioContext;
    // the phone's own rate (asking Safari for 16 kHz with a live microphone can give silence); mic.js resamples itself
    ctx = new AC(); pre = []; preN = 0;
    var mine = ctx, resumed = ctx.resume ? ctx.resume() : Promise.resolve();
    opening = Promise.all([resumed, navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })]).then(function (r) {
      if (ctx !== mine) { r[1].getTracks().forEach(function (t) { t.stop(); }); throw new Error('closed'); }
      stream = r[1]; src = ctx.createMediaStreamSource(stream);
      // earphones unplugged or a Bluetooth headset gone: this try ends now as "heard nothing", the next one opens anew
      var mineS = stream;
      stream.getAudioTracks().forEach(function (t) { t.addEventListener('ended', function () { if (stream === mineS) { if (cur) { cur.stop('dead'); } close(); } }); });
      var viaScript = function () {
        node = ctx.createScriptProcessor(2048, 1, 1);
        node.onaudioprocess = function (e) { deliver(new Float32Array(e.inputBuffer.getChannelData(0))); };
        src.connect(node); sink = ctx.createGain(); sink.gain.value = 0; node.connect(sink); sink.connect(ctx.destination);
      };
      if (ctx.audioWorklet && window.AudioWorkletNode) {
        return ctx.audioWorklet.addModule(new URL('mic-worklet.js', document.currentScript ? document.currentScript.src : MIC_SRC).href).then(function () {
          node = new AudioWorkletNode(ctx, 'et-mic'); node.port.onmessage = function (e) { deliver(e.data); };
          src.connect(node); sink = ctx.createGain(); sink.gain.value = 0; node.connect(sink); sink.connect(ctx.destination);
        }, viaScript);
      }
      viaScript();
    });
    // refused or broken: nothing half-open is left behind (the next tap starts clean)
    opening.then(function () { opening = null; }, function () { opening = null; if (ctx === mine && !stream) { try { ctx.close(); } catch (e) {} ctx = null; session('playback'); } });
    return opening;
  }
  var MIC_SRC = document.currentScript ? document.currentScript.src : location.href;

  // to 16 kHz: each output sample is the average of the input samples around it (a plain low-pass for speech)
  function to16k(x, rate) {
    if (rate === 16000) { return x; }
    var r = rate / 16000, n = Math.floor(x.length / r), y = new Float32Array(n), h = Math.max(0.5, r / 2);
    for (var i = 0; i < n; i++) {
      var c = i * r, a = Math.max(0, Math.ceil(c - h)), b = Math.min(x.length - 1, Math.floor(c + h)), s = 0;
      for (var k = a; k <= b; k++) { s += x[k]; }
      y[i] = b >= a ? s / (b - a + 1) : 0;
    }
    return y;
  }

  function record(o) {
    o = o || {};
    var maxMs = o.maxMs || 6000, waitMs = o.waitMs || 5000, quietMs = o.quietMs || 600, shortMs = o.shortMs || 900;
    return open().then(function () {
      return new Promise(function (resolve) {
        var rate = ctx.sampleRate, frame = Math.round(rate * 0.02), blocks = [], total = 0, said = Math.round(rate * 0.6);
        var floor = 0.003, started = -1, lastLoud = -1, loudRun = 0, endAt = 0, pos = 0, acc = 0, accN = 0, flowing = false;
        var finish = function (why) {
          if (!cur) { return; } cur = null; onBlock = null; clearTimeout(dead);
          var all = new Float32Array(total), o2 = 0; blocks.forEach(function (b) { all.set(b, o2); o2 += b.length; });
          if (started < 0) { resolve({ samples: new Float32Array(0), heard: false, endAt: performance.now(), why: why }); return; }
          // 0.3 s before her voice, 0.4 s after it (a soft final "s" or "please" trails off quietly)
          var a = Math.max(0, started - Math.round(rate * 0.3)), b = Math.min(all.length, lastLoud + Math.round(rate * 0.4));
          var clip = to16k(all.subarray(a, b), rate), peak = 0;
          for (var i = 0; i < clip.length; i++) { peak = Math.max(peak, Math.abs(clip[i])); }
          if (peak > 0 && peak < 0.5) { var g = Math.min(8, 0.5 / peak); for (i = 0; i < clip.length; i++) { clip[i] *= g; } }
          resolve({ samples: clip, heard: true, endAt: endAt || performance.now(), ms: Math.round(clip.length / 16), why: why });
        };
        var done0 = finish;
        // after the answer: iPhones let go of the microphone at once (an open one sends the game's voices to the quiet
        // earpiece); elsewhere it is held a few seconds for "Again!", and the game's next voice lets it go (release)
        finish = function (why) {
          var was = cur; done0(why);
          if (was && !o.keep) { if (IOS) { setTimeout(close, 0); } else { clearTimeout(holdT); holdT = setTimeout(close, HOLD_MS); } }
        };
        cur = { stop: function (why) { finish(why || 'stopped'); } };
        // no sound at all reaching the recorder (a broken audio path): give up instead of waiting for ever
        var dead = setTimeout(function () { if (!flowing) { finish('dead'); } }, 4000);
        onBlock = function (b) {
          if (!flowing) { flowing = true; clearTimeout(dead); if (o.ready) { try { o.ready(); } catch (e) {} } }
          blocks.push(b); total += b.length;
          for (var i = 0; i < b.length; i++) {
            acc += b[i] * b[i]; accN++;
            if (accN === frame) {
              var rms = Math.sqrt(acc / accN), th = Math.max(0.012, floor * 3.5); acc = 0; accN = 0;
              if (o.level) { try { o.level(Math.min(1, rms * 8)); } catch (e) {} }
              if (rms > th) {
                loudRun++; lastLoud = pos; endAt = performance.now();
                if (started < 0 && loudRun >= 2) { started = pos - frame; }
              } else {
                loudRun = 0;
                if (started < 0) { floor = floor * 0.9 + Math.min(rms, 0.05) * 0.1; }
              }
              // a pause ends it: a short one once she has said a phrase's worth, a longer one after a short burst
              var wait = started >= 0 && lastLoud - started >= said ? quietMs : shortMs;
              if (started >= 0 && (pos - lastLoud) > rate * wait / 1000) { finish('quiet'); return; }
              if (started >= 0 && (pos - started) > rate * maxMs / 1000) { finish('long'); return; }
              if (started < 0 && pos > rate * waitMs / 1000) { finish('none'); return; }
            }
            pos++;
          }
        };
        // a held microphone: the half second before the tap goes first, and her sound is already flowing
        var held = pre; pre = []; preN = 0;
        for (var k = 0; k < held.length && cur; k++) { onBlock(held[k]); }
      });
    });
  }

  function stop() { if (cur) { cur.stop(); } }
  function live() { try { return ctx.state !== 'closed' && stream.getAudioTracks().some(function (t) { return t.readyState === 'live'; }); } catch (e) { return false; } }
  function close() {
    stop(); clearTimeout(holdT); pre = []; preN = 0;
    try { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); } } catch (e) {}
    try { if (node) { node.disconnect(); } if (src) { src.disconnect(); } } catch (e) {}
    try { if (ctx) { ctx.close(); } } catch (e) {}
    ctx = stream = node = src = sink = null; session('playback');
  }
  // the game is about to speak, or she left the page: let go unless she is talking right now
  function release() { if (!cur && !opening && ctx) { close(); } }
  try { document.addEventListener('visibilitychange', function () { if (document.hidden) { close(); } }); } catch (e) {}
  window.SpeechMic = { open: open, record: record, stop: stop, close: close, release: release, held: function () { return !!(stream && !cur); }, rate: function () { return ctx ? ctx.sampleRate : 0; } };
})();

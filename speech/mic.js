/* EnglishTown: the built-in recognizer's microphone (plans/speech-plan.md, step 3). Plain script: window.SpeechMic.
   One stream, opened on the first tap (so the phone asks once) and kept until close(). Raw samples come through an
   AudioWorklet (speech/mic-worklet.js), or a ScriptProcessor on older browsers; no MediaRecorder.
   SpeechMic.open()                       -> Promise (call from a tap: iPhones only start audio inside one)
   The microphone is let go after each recording (o.keep: true to hold it, as the test page does).
   SpeechMic.record(o)                    -> Promise<{ samples (Float32Array, 16 kHz), heard, endAt, ms }>
       o.maxMs (6000)   longest she can talk;   o.waitMs (5000) how long to wait for her to start;
       o.quietMs (700)  how long a pause means she has finished;   o.level(v 0..1) for a meter.
       heard=false: nothing loud enough was said (don't run the model: on silence the models invent "Thank you").
       endAt: performance.now() at the end of her voice, so the caller can time "end of voice to answer".
   SpeechMic.stop() ends the current recording now.   SpeechMic.close() lets go of the microphone. */
(function () {
  'use strict';
  var ctx = null, stream = null, node = null, src = null, sink = null, onBlock = null, cur = null;
  function session(t) { try { if (navigator.audioSession) { navigator.audioSession.type = t; } } catch (e) {} }

  function open() {
    if (ctx && stream) { return ctx.state === 'suspended' ? ctx.resume() : Promise.resolve(); }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { return Promise.reject(new Error('no-mic')); }
    session('play-and-record');
    var AC = window.AudioContext || window.webkitAudioContext;
    // the phone's own rate (asking Safari for 16 kHz with a live microphone can give silence); mic.js resamples itself
    ctx = new AC();
    var resumed = ctx.resume ? ctx.resume() : Promise.resolve();
    return Promise.all([resumed, navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })]).then(function (r) {
      stream = r[1]; src = ctx.createMediaStreamSource(stream);
      var deliver = function (b) { if (onBlock) { onBlock(b); } };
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
    var maxMs = o.maxMs || 6000, waitMs = o.waitMs || 5000, quietMs = o.quietMs || 700;
    return open().then(function () {
      return new Promise(function (resolve) {
        var rate = ctx.sampleRate, frame = Math.round(rate * 0.02), blocks = [], total = 0;
        var floor = 0.003, started = -1, lastLoud = -1, loudRun = 0, endAt = 0, pos = 0, t0 = performance.now(), acc = 0, accN = 0;
        var finish = function (why) {
          if (!cur) { return; } cur = null; onBlock = null;
          var all = new Float32Array(total), o2 = 0; blocks.forEach(function (b) { all.set(b, o2); o2 += b.length; });
          if (started < 0) { resolve({ samples: new Float32Array(0), heard: false, endAt: performance.now(), why: why }); return; }
          var a = Math.max(0, started - Math.round(rate * 0.3)), b = Math.min(all.length, lastLoud + Math.round(rate * 0.25));
          var clip = to16k(all.subarray(a, b), rate), peak = 0;
          for (var i = 0; i < clip.length; i++) { peak = Math.max(peak, Math.abs(clip[i])); }
          if (peak > 0 && peak < 0.5) { var g = Math.min(8, 0.5 / peak); for (i = 0; i < clip.length; i++) { clip[i] *= g; } }
          resolve({ samples: clip, heard: true, endAt: endAt || performance.now(), ms: Math.round(clip.length / 16), why: why });
        };
        var done0 = finish;
        // let go of the microphone after every answer unless asked to keep it: on iPhones an open microphone sends the
        // game's voices to the quiet earpiece
        finish = function (why) { var was = cur; done0(why); if (was && !o.keep) { setTimeout(close, 0); } };
        cur = { stop: function () { finish('stopped'); } };
        onBlock = function (b) {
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
              if (started >= 0 && (pos - lastLoud) > rate * quietMs / 1000) { finish('quiet'); return; }
              if (started >= 0 && (pos - started) > rate * maxMs / 1000) { finish('long'); return; }
              if (started < 0 && pos > rate * waitMs / 1000) { finish('none'); return; }
            }
            pos++;
          }
        };
        void t0;
      });
    });
  }

  function stop() { if (cur) { cur.stop(); } }
  function close() {
    stop();
    try { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); } } catch (e) {}
    try { if (node) { node.disconnect(); } if (src) { src.disconnect(); } } catch (e) {}
    try { if (ctx) { ctx.close(); } } catch (e) {}
    ctx = stream = node = src = sink = null; session('playback');
  }
  window.SpeechMic = { open: open, record: record, stop: stop, close: close, rate: function () { return ctx ? ctx.sampleRate : 0; } };
})();

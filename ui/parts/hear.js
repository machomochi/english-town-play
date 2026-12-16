/* EnglishTown: one careful way to hear her through the microphone (window.Hear), used by every "say it" button.
   Daniel (16 Dec): on his iPhone "Good night!" said again and again did not register, "Hello May" came out as
   "hello man", and there was a lag. iPhone speech recognition (webkitSpeechRecognition, Apple's servers) often holds
   on to the final result, or never sends it, while it keeps listening. So:
   - it listens with interim results and up to 8 guesses, and checks every guess as it arrives: as soon as one fits,
     it stops and answers at once (no waiting for the phone to decide she has finished);
   - after she stops talking (1.2 s with nothing new) it ends by itself, and never listens longer than 8 s;
   - the game's own voice is stopped first, so it doesn't talk over her;
   - names and small filler words don't count against her, and "goodnight" is the same as "good night".
   Hear.listen(opts) -> { stop() }
     opts.fits(guesses, final) -> true when what she said is good enough (guesses: every transcript so far, best first)
     opts.heard(text)          -> each time there is something new to show ("good night")
     opts.done(r)              -> once: r = { ok, text, guesses, error } (error: 'not-allowed', 'network', 'none', ...)
   Hear.sim(said, target) -> 0..1, a forgiving likeness of two short phrases. Hear.norm(text). Plain script, no network
   of its own; works wherever the browser has speech recognition. */
(function () {
  'use strict';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var cur = null;
  function session(t) { try { if (navigator.audioSession) { navigator.audioSession.type = t; } } catch (e) {} }
  var FILL = /\b(please|a|an|the|um|uh|er|oh|ah|so|well|okay|ok|and)\b/g;

  function norm(t) { return String(t || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev, row; if (!m || !n) { return Math.max(m, n); }
    row = []; for (j = 0; j <= n; j++) { row[j] = j; }
    for (i = 1; i <= m; i++) { prev = row[0]; row[0] = i; for (j = 1; j <= n; j++) { var t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
    return row[n];
  }
  function chars(a, b) { return 1 - lev(a, b) / Math.max(a.length, b.length, 1); }
  // how much "said" sounds like "target": whole phrase, without spaces, word by word, or the target inside a longer phrase
  function sim(said, target) {
    var a = norm(said).replace(FILL, ' ').replace(/\s+/g, ' ').trim(), b = norm(target).replace(FILL, ' ').replace(/\s+/g, ' ').trim();
    if (!b) { b = norm(target); } if (!a) { a = norm(said); }
    if (!a || !b) { return 0; }
    if (a === b) { return 1; }
    var as = a.replace(/[ ']/g, ''), bs = b.replace(/[ ']/g, '');
    if (as === bs) { return 0.98; }
    var aw = a.split(' '), bw = b.split(' '), extra = Math.sqrt(Math.min(1, bw.length / aw.length));
    // the target inside a longer phrase counts less for every extra word ("me coffee" is not quite "coffee")
    if ((' ' + a + ' ').indexOf(' ' + b + ' ') >= 0) { return 0.95 * extra; }
    // word by word, both ways: how much of the target she said, and how much of what she said is the target
    var best = function (w, list) { var m = 0; list.forEach(function (x) { m = Math.max(m, x === w ? 1 : chars(x, w)); }); return m; };
    var avg = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0) / xs.length; };
    var rec = avg(bw.map(function (w) { return best(w, aw); })), pre = avg(aw.map(function (w) { return best(w, bw); }));
    var f1 = rec + pre ? 2 * rec * pre / (rec + pre) : 0;
    // the target somewhere inside what she said (a window of the same length)
    var win = 0; for (var i = 0; i + bw.length <= aw.length; i++) { win = Math.max(win, chars(aw.slice(i, i + bw.length).join(''), bs)); }
    return Math.max(f1 * 0.92, chars(as, bs), win * 0.92 * extra);
  }

  function listen(o) {
    o = o || {};
    if (cur) { cur.stop(true); }
    var done = false, guesses = [], last = '', timer = 0, cap = 0, rec;
    function finish(r) {
      if (done) { return; } done = true; clearTimeout(timer); clearTimeout(cap); if (cur === api) { cur = null; }
      try { rec.onresult = rec.onerror = rec.onend = null; rec.abort(); } catch (e) {}
      session('playback');   // the speaker back to full after listening
      r.text = r.text || guesses[0] || ''; r.guesses = guesses.slice();
      if (o.done) { try { o.done(r); } catch (e) {} }
    }
    var api = { stop: function (quiet) { if (quiet) { done = true; try { rec.abort(); } catch (e) {} clearTimeout(timer); clearTimeout(cap); return; } finish({ ok: !!(o.fits && guesses.length && o.fits(guesses, true)), error: guesses.length ? '' : 'none' }); } };
    if (!SR) { setTimeout(function () { finish({ ok: false, error: 'unsupported' }); }, 0); return api; }
    try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {}
    session('play-and-record');
    try {
      rec = new SR(); rec.lang = 'en-US'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 8;
    } catch (e) { setTimeout(function () { finish({ ok: false, error: 'broken' }); }, 0); return api; }
    cur = api;
    rec.onresult = function (ev) {
      // every guess so far: each result's alternatives, and the whole phrase put together
      var all = [], whole = '';
      for (var i = 0; i < ev.results.length; i++) {
        var r = ev.results[i]; whole += (r[0] ? r[0].transcript : '') + ' ';
        for (var k = 0; k < r.length; k++) { if (r[k].transcript) { all.push(r[k].transcript.trim()); } }
      }
      whole = whole.replace(/\s+/g, ' ').trim();
      var list = [whole].concat(all).filter(function (t, n, arr) { return t && arr.indexOf(t) === n; });
      list.forEach(function (t) { if (guesses.indexOf(t) < 0) { guesses.push(t); } });
      guesses.sort(function (x, y) { return x === whole ? -1 : y === whole ? 1 : 0; });
      if (whole && whole !== last) { last = whole; if (o.heard) { try { o.heard(whole); } catch (e) {} } }
      var final = ev.results.length && ev.results[ev.results.length - 1].isFinal;
      if (o.fits && o.fits(guesses, final)) { finish({ ok: true, text: whole }); return; }
      if (final) { finish({ ok: false, text: whole }); return; }
      // she stopped talking: don't wait for the phone to decide
      clearTimeout(timer); timer = setTimeout(function () { finish({ ok: !!(o.fits && o.fits(guesses, true)), text: whole }); }, 1200);
    };
    rec.onerror = function (ev) { var e = ev && ev.error; finish({ ok: false, error: e === 'no-speech' ? 'none' : (e || 'broken') }); };
    rec.onend = function () { finish({ ok: !!(guesses.length && o.fits && o.fits(guesses, true)), error: guesses.length ? '' : 'none' }); };
    cap = setTimeout(function () { finish({ ok: !!(guesses.length && o.fits && o.fits(guesses, true)), error: guesses.length ? '' : 'none' }); }, 8000);
    try { rec.start(); } catch (e) { setTimeout(function () { finish({ ok: false, error: 'broken' }); }, 0); }
    return api;
  }
  // what to tell her when it went wrong (English only, short)
  function why(err, tapWord) {
    var t = tapWord || 'Pick your answer.';   // words fit a finger and a key alike (ui-spec, Controls)
    return err === 'not-allowed' || err === 'service-not-allowed' ? 'The mic is not allowed. ' + t
      : err === 'network' ? 'The mic needs the internet. ' + t
      : err === 'audio-capture' ? 'No microphone found. ' + t
      : err === 'unsupported' || err === 'broken' ? 'The mic is not working. ' + t
      : "I didn't hear you. Again!";
  }

  window.Hear = { ok: !!SR, busy: function () { return !!cur; }, listen: listen, sim: sim, norm: norm, why: why };
})();

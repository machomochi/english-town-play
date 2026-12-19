/* EnglishTown: one careful way to hear her through the microphone (window.Hear), used by every "say it" button.
   Daniel (16 Dec): on his iPhone "Good night!" said again and again did not register, "Hello May" came out as
   "hello man", and there was a lag. iPhone speech recognition (webkitSpeechRecognition, Apple's servers) often holds
   on to the final result, or never sends it, while it keeps listening. So:
   - it listens with interim results and up to 8 guesses, and checks every guess as it arrives: as soon as one fits,
     it stops and answers at once (no waiting for the phone to decide she has finished);
   - after she stops talking (1.2 s with nothing new) it ends by itself, and never listens longer than 8 s;
   - the game's own voice is stopped first, so it doesn't talk over her;
   - names and small filler words don't count against her, and "goodnight" is the same as "good night".
   Hear.listen(opts) -> { stop() }      (the built-in recognizer when it is ready, else the browser's: see listenBuiltIn)
     opts.choices                -> optional: the phrases she could say on this screen; the built-in one scores them
     opts.thinking()             -> optional: she has finished and the model is working (built-in only)
     opts.listening()            -> optional, once: the microphone is really on and hearing her. Show "Listening..." here,
                                    not at the tap (Daniel, 18 Dec: opening the mic takes a moment, and a quick answer
                                    lost its first word)
     opts.fits(guesses, final) -> true when what she said is good enough (guesses: every transcript so far, best first)
     opts.heard(text)          -> each time there is something new to show ("good night")
     opts.done(r)              -> once: r = { ok, text, guesses, error, choice, via } (error: 'not-allowed', 'network',
                                  'none', ...; choice: index into opts.choices she said, or -1; via: 'built-in' or 'browser')
   Hear.can() -> true when some recognizer can listen now (Hear.ok is the same). Hear.log() -> the mic diary as text.
   Hear.decide(text, textLP, scores, choices) -> { at, margin, lead }: which answer the built-in recognizer heard.
   Hear.sim(said, target, whole) -> 0..1, a forgiving likeness of two short phrases (whole: keep "please", "a", "the"...).
   Hear.norm(text). Plain script, no network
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
  // Words that carry an answer without being it (Daniel's playtest, 18 Dec): "I like the dog" for the dog card, "I see
  // a cat" for "Look! I see a cat", the bare "red" for "This colour is red." A carried answer scores 0.9, so it counts,
  // but an option she said word for word (1.0) still wins over it: "I like tea, please." picks that line, not "Tea, please."
  var CARRY = {};
  ('i i\'d i\'m i\'ll i\'ve it it\'s its is are was this that that\'s these those like love want see look have has got my ' +
    'colour color here here\'s there there\'s to drink eat best favourite favorite would can think').split(' ').forEach(function (w) { CARRY[w] = 1; });
  function core(s) { return s.split(' ').filter(function (w) { return w && !CARRY[w]; }).join(' '); }
  // how much "said" sounds like "target": whole phrase, without spaces, word by word, or the target inside a longer phrase
  function sim(said, target, whole) {
    var a = whole ? norm(said) : norm(said).replace(FILL, ' ').replace(/\s+/g, ' ').trim(), b = whole ? norm(target) : norm(target).replace(FILL, ' ').replace(/\s+/g, ' ').trim();
    if (!b) { b = norm(target); } if (!a) { a = norm(said); }
    if (!a || !b) { return 0; }
    var s = raw(a, b);
    if (whole || s >= 0.9) { return s; }
    var ca = core(a), cb = core(b);
    return ca && cb && (ca !== a || cb !== b) ? Math.max(s, 0.9 * raw(ca, cb)) : s;
  }
  function raw(a, b) {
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

  /* The mic diary (Daniel, 16 Dec: "I'm not going to be able to do the test for you"): every try is noted on the phone
     (localStorage, the last 150), and Settings has "Copy mic log" to paste it into the project. No sound is kept. */
  var LOG = 'englishtown.miclog';
  function note(o, r, t0, extra) {
    try {
      var l = JSON.parse(localStorage.getItem(LOG) || '[]'); if (!Array.isArray(l)) { l = []; }
      var e = { t: new Date().toISOString().slice(5, 19).replace('T', ' '), via: r.via, ok: !!r.ok, said: String(r.text || '').slice(0, 60),
        choice: r.choice, err: r.error || '', wait: Math.round(performance.now() - t0) };
      if (o.choices && o.choices.length) { e.choices = o.choices.slice(0, 5).map(function (c) { return String(c).slice(0, 40); }); }
      for (var k in (extra || {})) { e[k] = extra[k]; }
      l.push(e); localStorage.setItem(LOG, JSON.stringify(l.slice(-150)));
    } catch (err) {}
  }
  function logText() {
    var l = []; try { l = JSON.parse(localStorage.getItem(LOG) || '[]') || []; } catch (e) {}
    var sp = window.Speech && Speech.state ? Speech.state() : null;
    var head = ['EnglishTown mic log', navigator.userAgent, 'build ' + (window.BUILD || '?') + ', built-in recognizer: ' + (sp ? sp.state + ' (' + Math.round(sp.have / 1e6) + '/' + Math.round(sp.total / 1e6) + ' MB)' : 'none') +
      ', phone recognizer: ' + (SR ? 'yes' : 'no') + ', ' + (navigator.onLine ? 'online' : 'offline'), ''];
    return head.concat(l.map(function (e) {
      return e.t + ' ' + e.via + ' ' + (e.ok ? 'OK ' : 'MISS ') + JSON.stringify(e.said) + (e.heardAs && e.heardAs !== e.said ? ' (heard ' + JSON.stringify(e.heardAs) + ')' : '') +
        (e.err ? ' error ' + e.err : '') + (e.why && e.why !== 'quiet' ? ' (' + e.why + (e.diag ? ': ' + e.diag : '') + ')' : '') + ' | ' + e.wait + ' ms' + (e.model ? ', model ' + e.model + ' ms, clip ' + e.clip + ' s' : '') + (e.choices ? ' | choices: ' + e.choices.join(' / ') : '');
    })).join('\n');
  }

  function listenBrowser(o) {
    o = o || {};
    if (cur) { cur.stop(true); }
    var done = false, guesses = [], last = '', timer = 0, cap = 0, rec, t0 = performance.now();
    function finish(r) {
      if (done) { return; } done = true; clearTimeout(timer); clearTimeout(cap); if (cur === api) { cur = null; }
      try { rec.onresult = rec.onerror = rec.onend = null; rec.abort(); } catch (e) {}
      session('playback');   // the speaker back to full after listening
      r.text = r.text || guesses[0] || ''; r.guesses = guesses.slice(); r.choice = which(guesses, o.choices); r.via = 'browser';
      if (!r.quiet) { note(o, r, t0); }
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
    var on = false, live = function () { if (!on && !done) { on = true; if (o.listening) { try { o.listening(); } catch (e) {} } } };
    rec.onresult = function (ev) {
      live();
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
    rec.onaudiostart = live; rec.onstart = live;
    rec.onerror = function (ev) { var e = ev && ev.error; finish({ ok: false, error: e === 'no-speech' ? 'none' : (e || 'broken') }); };
    rec.onend = function () { finish({ ok: !!(guesses.length && o.fits && o.fits(guesses, true)), error: guesses.length ? '' : 'none' }); };
    cap = setTimeout(function () { finish({ ok: !!(guesses.length && o.fits && o.fits(guesses, true)), error: guesses.length ? '' : 'none' }); }, 8000);
    try { rec.start(); } catch (e) { setTimeout(function () { finish({ ok: false, error: 'broken' }); }, 0); }
    return api;
  }
  // which choice the guesses read like (-1: none clearly): the best likeness, at least 0.6 and ahead of the next one
  function which(guesses, choices) {
    if (!choices || !choices.length || !guesses.length) { return -1; }
    var sc = choices.map(function (c, i) { var m = 0; guesses.forEach(function (g) { m = Math.max(m, sim(g, c)); }); return { i: i, s: m }; })
      .sort(function (a, b) { return b.s - a.s; });
    return sc[0].s >= 0.6 && sc[0].s - (sc[1] ? sc[1].s : 0) >= 0.05 ? sc[0].i : -1;
  }

  /* The built-in recognizer (game/speech/, plans/speech-plan.md): no internet, no Apple servers. Daniel (16 Dec): the
     phone's recognizer kept missing her ("I like coffee, please" did not register); it needs the network, lags up to
     8 s, and knows nothing about the answers on screen. This one records her (speech/mic.js), and the model scores
     each choice the screen offers, so "Hello, May!" only has to beat the other answers. Used whenever it is ready. */
  function listenBuiltIn(o) {
    if (cur) { cur.stop(true); }
    var done = false, quiet = false, t0 = performance.now(), extra = {};
    function finish(r) {
      if (done) { return; } done = true; if (cur === api) { cur = null; }
      session('playback');
      r.guesses = r.guesses || (r.text ? [r.text] : []); r.text = r.text || ''; r.via = 'built-in';
      if (r.choice === undefined) { r.choice = -1; }
      if (!quiet) { extra.heardAs = r.heardAs; note(o, r, t0, extra); }
      if (!quiet && o.done) { try { o.done(r); } catch (e) {} }
    }
    var api = { stop: function (q) { if (q) { quiet = true; finish({ ok: false }); } SpeechMic.stop(); } };
    cur = api;
    try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {}
    session('play-and-record');
    var choices = (o.choices || []).map(function (c) { return String(c || '').trim(); }).filter(Boolean);
    var live = function () { if (!done && o.listening) { try { o.listening(); } catch (e) {} } };
    SpeechMic.record({ level: o.level, ready: live }).then(function (rec) {
      if (done) { return; }
      if (rec.why) { extra.why = rec.why; }
      // no sound ever reached the recorder: note what the audio path looked like (Daniel's iPhone, 19 Dec)
      if (rec.why === 'dead' && SpeechMic.diag) { var dg = SpeechMic.diag() || {}; extra.diag = [dg.ac, dg.rate, dg.track, dg.session, 'rebuilt ' + dg.rebuilt].join(' '); }
      if (!rec.heard) { finish({ ok: false, error: 'none' }); return; }
      session('playback');
      if (o.thinking) { try { o.thinking(); } catch (e) {} }
      extra.clip = +(rec.samples.length / 16000).toFixed(1);
      return Speech.hear(rec.samples, choices).then(function (h) {
        if (done) { return; }
        extra.model = h.ms && h.ms.total; extra.margin = +(+h.margin).toFixed(1);
        var at = h.choice, text = at >= 0 ? choices[at] : h.text;
        // the accepted choice first, then its own free guess: callers' fits() then read it the way they always have
        var guesses = (at >= 0 ? [choices[at]] : []).concat(h.text && h.text !== text ? [h.text] : []);
        if (!guesses.length && h.text) { guesses = [h.text]; }
        if (o.heard && text) { try { o.heard(text); } catch (e) {} }
        var ok = o.fits ? !!(guesses.length && o.fits(guesses, true)) : !!text;
        finish({ ok: ok, text: text, guesses: guesses, choice: at, heardAs: h.text, error: text ? '' : 'none' });
      });
    }).catch(function (e) {
      if (done) { return; }
      // the microphone refused: say so (the phone's recognizer would be refused too). A model failure: the old way.
      var n = e && (e.name || e.message) || '';
      if (/NotAllowed|Security|Permission/i.test(n)) { finish({ ok: false, error: 'not-allowed' }); return; }
      if (/NotFound|no-mic/i.test(n)) { finish({ ok: false, error: 'audio-capture' }); return; }
      if (/closed/.test(n)) { finish({ ok: false, error: 'none' }); return; }   // let go while opening (she left the page)
      done = true; if (cur === api) { cur = null; }
      cur = null; var b = listenBrowser(o); api.stop = b.stop;
    });
    return api;
  }

  /* Which answer she said, for the built-in recognizer (speech/speech.js and the speech test page). The model scores
     every answer on the screen against her voice, and the best one wins: with three or four answers it only has to
     beat the others. Its own free guess (text, its log-likelihood textLP) may overrule that only for something else
     entirely (off-topic speech, a murmur); silence never reaches the model (speech/mic.js). Daniel (18 Dec): "Left,
     please" was refused because the free guess "Laugh, please" was likelier, and the old guard (gap 4) dropped "please"
     before comparing, so it read "laugh" against "left". Now the free guess must be far likelier (GAP 8, with each answer
     scored one plain way, speech/engine.js) and must not read like the answer with "please" left in. Tuned on the mic
     check (18 Dec): no right answer refused, about 4 of 111 off-topic phrases taken as an answer (the old guard: 1). */
  var GAP = 8, ALIKE = 0.6;
  function decide(text, textLP, scores, choices) {
    var at = -1, best = -Infinity, second = -Infinity;
    scores.forEach(function (s, i) { if (s > best) { second = best; best = s; at = i; } else if (s > second) { second = s; } });
    var margin = textLP - best, lead = second === -Infinity ? 99 : best - second;
    if (at < 0) { return { at: -1, margin: margin, lead: lead }; }
    var alike = Math.max(sim(text, choices[at]), sim(text, choices[at], true));
    if (margin > GAP && alike < ALIKE) { at = -1; }
    return { at: at, margin: margin, lead: lead };
  }

  // one front door: the built-in recognizer when it is ready, else the browser's, else "tap it"
  // after a try where no sound at all reached the built-in recorder (SpeechMic.broken), the phone's own recognizer
  // takes over for this visit, if the phone has one (Daniel's iPhone, 19 Dec: every try heard nothing)
  function builtIn() { return !!(window.Speech && Speech.ready && Speech.ready() && window.SpeechMic && !(SR && SpeechMic.broken && SpeechMic.broken())); }
  function listen(o) { o = o || {}; return builtIn() ? listenBuiltIn(o) : listenBrowser(o); }
  function can() { return builtIn() || !!SR; }

  // what to tell her when it went wrong (English only, short)
  function why(err, tapWord) {
    var t = tapWord || 'Pick your answer.';   // words fit a finger and a key alike (ui-spec, Controls)
    return err === 'not-allowed' || err === 'service-not-allowed' ? 'The mic is not allowed. ' + t
      : err === 'network' ? 'The mic needs the internet. ' + t
      : err === 'audio-capture' ? 'No microphone found. ' + t
      : err === 'unsupported' || err === 'broken' ? 'The mic is not working. ' + t
      : "I didn't hear you. Again!";
  }

  // Hear.ok stays for old callers (true when any recognizer can run now); Hear.can() is the same, asked at the moment
  var H = window.Hear = { busy: function () { return !!cur; }, listen: listen, can: can, log: logText, which: which, decide: decide, builtIn: builtIn, sim: sim, norm: norm, why: why };
  try { Object.defineProperty(H, 'ok', { get: can, enumerable: true }); } catch (e) { H.ok = !!SR; }
})();

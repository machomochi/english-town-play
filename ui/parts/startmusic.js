/* EnglishTown start screen music: a gentle looping tune under the loading film (Daniel, 19 Dec: "can we have a music
   on the back of this", and "i love it" for the track). The track is assets/loading/music.mp3: 43.4 s, made with the
   Lyria 4 music model from a prompt written by Fable (tools/gen/loading-music-2026-12-19.json, ledger row 72), trimmed
   and cross-faded into a seamless loop, turned down to sit behind the screen.
   - Only while the film's start screen is up (ui/parts/startscene.js keeps #lf there; phones and tablets). No start
     screen, no film (data-film off), ?test=1 or the game's sound off (Snd.muted): nothing plays and nothing loads.
   - Phones play no sound until the player touches the screen, so it tries at once and otherwise starts at her first
     touch anywhere on the start screen. A first touch on Play itself doesn't start it: the game's own sound takes over.
   - After Play (the start screen is gone) it fades out over 2.5 s and lets go of its memory. Leaving the app, or the
     window losing focus (behind other windows), pauses it.
   - On https (the phone site) it plays through Web Audio, which loops with no gap; the decoder's silent padding at
     both ends is cut off first. From file:// (no fetch of local files) it falls back to an <audio loop> element.
   Loaded after startscene.js. Takes no taps away from anything (listens only). Nothing is saved. */
(function () {
  'use strict';
  var lf = document.getElementById('lf'), start = document.querySelector('.ph-start');
  if (!lf || !start || !lf.isConnected || /[?&]test=1/.test(location.search)) { return; }
  var SRC = 'assets/loading/music.mp3', VOL = 0.7, FADE_IN = 1.5, FADE_OUT = 2.5;
  var AC = window.AudioContext || window.webkitAudioContext;
  var web = /^https?:$/.test(location.protocol) && AC && window.fetch;
  var ctx = null, gain = null, node = null, buf = null, el = null, playing = false, over = false, timer = 0;
  function muted() { return !!(window.Snd && Snd.muted); }

  // the decoded track without the silent samples a decoder adds at the start and the end
  function trimmed(b) {
    var n = b.length, a = 0, z = n - 1, c, d, T = 1e-5;
    for (c = 0; c < b.numberOfChannels; c++) {
      d = b.getChannelData(c);
      var i = 0; while (i < n && Math.abs(d[i]) < T) { i++; }
      var j = n - 1; while (j > i && Math.abs(d[j]) < T) { j--; }
      if (c === 0) { a = i; z = j; } else { a = Math.min(a, i); z = Math.max(z, j); }
    }
    if (a <= 0 && z >= n - 1) { return b; }
    var out = ctx.createBuffer(b.numberOfChannels, z - a + 1, b.sampleRate);
    for (c = 0; c < b.numberOfChannels; c++) { out.getChannelData(c).set(b.getChannelData(c).subarray(a, z + 1)); }
    return out;
  }

  function go() {
    if (over || playing || muted()) { return; }
    if (web) {
      if (!buf || !ctx || ctx.state !== 'running') { return; }
      node = ctx.createBufferSource(); node.buffer = buf; node.loop = true; node.connect(gain);
      var t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(VOL, t + FADE_IN);
      node.start(t); playing = true;
    } else if (el) {
      var p; try { p = el.play(); } catch (e) { return; }
      if (p && p.then) { p.then(function () { playing = true; }).catch(function () {}); } else { playing = true; }
    }
  }

  function stop() {   // after Play: fade out, then let go
    if (over) { return; } over = true; clearInterval(timer);
    ['pointerdown', 'touchend', 'keydown'].forEach(function (e) { document.removeEventListener(e, touched, true); });
    document.removeEventListener('visibilitychange', away);
    if (web && ctx) {
      var t = ctx.currentTime;
      try { gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + FADE_OUT); } catch (e) {}
      setTimeout(function () { try { if (node) { node.stop(); } } catch (e) {} node = null; buf = null; try { ctx.close(); } catch (e) {} ctx = null; }, FADE_OUT * 1000 + 200);
    } else if (el) {
      var v = el.volume, step = setInterval(function () {
        v -= VOL / (FADE_OUT * 10); if (v > 0) { try { el.volume = v; } catch (e) {} return; }
        clearInterval(step); try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) {} el = null;
      }, 100);
    }
  }

  function touched(ev) {   // her first touch on the start screen wakes the sound (phones need a touch for any sound)
    if (over || playing) { return; }
    var t = ev.target; if (t && t.closest && t.closest('#ph-play')) { return; }
    if (web && ctx) { try { var p = ctx.resume(); if (p && p.then) { p.then(go); } } catch (e) {} go(); } else { go(); }
  }
  function away() {
    if (over) { return; }
    if (document.hidden) { if (web && ctx) { try { ctx.suspend(); } catch (e) {} } else if (el) { try { el.pause(); } catch (e) {} playing = false; } }
    else if (playing && web && ctx) { try { ctx.resume(); } catch (e) {} }
    else if (!web) { go(); }
  }

  if (muted()) { return; }
  if (web) {
    try { ctx = new AC(); } catch (e) { return; }
    gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    fetch(SRC).then(function (r) { if (!r.ok) { throw new Error('no music'); } return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res, rej) { var p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) { p.then(res, rej); } });
    }).then(function (b) { if (!ctx) { return; } buf = trimmed(b); go(); }).catch(function () {});
  } else {
    el = new Audio(); el.loop = true; el.preload = 'auto'; el.volume = VOL; el.src = SRC;
    el.addEventListener('error', function () { over = true; el = null; });
    go();
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (e) { document.addEventListener(e, touched, true); });
  document.addEventListener('visibilitychange', away);
  // a window behind other windows (laptop, tablet split screen) isn't hidden, so it also pauses when it loses focus (Daniel, 19 Dec)
  window.addEventListener('blur', function () { if (!over && web && ctx) { try { ctx.suspend(); } catch (e) {} } else if (!over && el) { try { el.pause(); } catch (e) {} playing = false; } });
  window.addEventListener('focus', function () { if (over) { return; } if (playing && web && ctx) { try { ctx.resume(); } catch (e) {} } else if (!web) { go(); } });
  timer = setInterval(function () { if (!start.isConnected) { stop(); } }, 300);
}());

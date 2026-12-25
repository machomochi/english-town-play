/* The talk mic in lesson scenes (Daniel, 16 Dec: "I want it to be a microphone based game").
   One big red mic sits in the dialogue panel under the speaker's name tag, where the right thumb rests, on every device.

   Mic first: when a turn asks her to say something (her reply lines, "What's this?"), the lines can't be picked by a
   tap, a click or a number key. A tap on a line (or the mic, or Space) starts listening instead, and what she says picks
   the line (right or wrong, as a tap used to). Tapping comes back only when the mic can't help:
     - the browser has no speech recognition, or the mic is blocked, missing, broken or needs a network it can't reach
       (in China, offline): taps work until the mic hears her again (the mic stays, so she can try), and the line she
       just tapped counts as her pick;
     - a try that heard nothing at all (a quiet mic, no speech service): taps work for that question at once, and the
       line she tapped counts (player review, 17 Dec: two silent 8-second listens before a tap counted);
     - two tries on the same question that heard words that don't fit: taps work for that question.
   Picture cards ("Which one is tea?", "Finish the line") are pointing tasks: a tap still picks, and the mic is an extra.
   ?test=1 never locks and never shows the mic.

   Formats.mic.make(sc, parent)  the mic button (hidden until a turn needs it) and her "what I heard" bubble
   mic.start({ btns, labels, say, pick(i) }) -> { tap(i) -> true when the tap was turned into listening, key(), end() }
     Answer from memory (formats/recall.js) starts it with no buttons: btns [] and labels = the hidden choices, plus
     match(guesses, final) -> index or -1 (its own matcher), miss(r) (heard nothing that fits: recall counts the try)
     and down(err) (a hard mic error: its strip leads with Write it).
   Hearing goes through window.Hear (ui/parts/hear.js): Hear.can() when present (the built-in recognizer), else Hear.ok.
   Plain script, no network of its own, textContent only. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var TEST = !!window.TEST;
  var down = '';   // a hard mic error this session (not-allowed, network ...): taps answer from then on
  var HARD = { 'not-allowed': 1, 'service-not-allowed': 1, network: 1, 'audio-capture': 1, unsupported: 1, broken: 1, 'language-not-supported': 1 };
  // avail: a recognizer exists, so the mic shows (after a hard error too, so she can try again);
  // can: and no hard error yet this session, so her lines are say-only
  function avail() {
    var H = window.Hear;
    if (TEST || !H || !H.listen) { return false; }
    try { return H.can ? !!H.can() : !!H.ok; } catch (e) { return false; }
  }
  function can() { return !down && avail(); }

  function make(sc, parent) {
    var h = F.h, box = document.getElementById('box');
    var btn = h('button', 'ls-mic', null, parent);
    btn.type = 'button'; btn.title = 'Say it'; btn.setAttribute('aria-label', 'Say it');
    btn.appendChild(F.icon('mic', 3, 'ls-mic-ic'));
    if (window.UI && UI.cap) { var kc = h('span', 'ls-mic-key', null, btn); UI.cap(kc, 'Space'); }
    var said = h('div', 'ls-heard', null, sc.panel || parent);
    var cur = null;   // the running turn
    function tell(t, ok, ms) {
      said.textContent = t; said.className = 'ls-heard on' + (ok ? ' ok' : '');
      clearInterval(tell.w); spot(); requestAnimationFrame(spot);
      tell.w = setInterval(function () { if (!said.isConnected) { clearInterval(tell.w); return; } spot(); }, 100);   // someone may come in, or the words grow, while it shows
      clearTimeout(tell.t); tell.t = setTimeout(function () { clearInterval(tell.w); said.className = 'ls-heard'; }, ms || 1800);
    }
    // The bubble stands beside the one who speaks, in free room: never on a face, the sound buttons, her answers or the
    // words at the top (QA, 23 Dec: "I didn't hear you. That's okay!" lay over both people in the evening). It keeps its
    // place while that place is free. FACES first: when nothing else fits, only those and what she can tap stay clear.
    var FACES = '.ls-stand .sp-who, .ls-cat, .ls-snd, .ls-opts, .sp-tab', REST = '.ls-goal, .ls-top, .pu-cap, .ls-recall-top, .ls-area > *, .pu-lamp';
    function spot() {
      var box = document.getElementById('box'), panel = said.parentNode;
      if (!box || !panel || panel !== sc.panel || !said.offsetHeight) { return; }
      var b = box.getBoundingClientRect(), p = panel.getBoundingClientRect(), k = panel.offsetWidth ? p.width / panel.offsetWidth : 1;
      var rects = function (sel) {
        return [].map.call(box.querySelectorAll(sel), function (e) { return e.offsetHeight && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.pu-gone') ? e.getBoundingClientRect() : null; }).filter(function (r) { return r && r.width; });
      };
      var hard = rects(FACES), all = hard.concat(rects(REST)), g = 5 * k;
      var free = function (x, y, w, h, list) {
        return x >= b.left + g && x + w <= b.right - g && y >= b.top + g && y + h <= p.top - g &&
          !list.some(function (r) { return x < r.right + g && x + w > r.left - g && y < r.bottom + g && y + h > r.top - g; });
      };
      var put = function (x, y, h) { said.style.right = 'auto'; said.style.left = (x - p.left) / k + 'px'; said.style.bottom = (p.bottom - y - h) / k + 'px'; };
      var now = said.getBoundingClientRect();
      if (said.dataset.at === said.textContent && free(now.left, now.top, now.width, now.height, all)) { return; }
      var who = rects('.ls-stand .sp-who').filter(function (r) { return r.left > b.left + b.width / 2; });
      var edge = who.length ? Math.min.apply(null, who.map(function (r) { return r.left; })) : b.right, best = null, fs = parseFloat(getComputedStyle(said).fontSize) || 16;
      [all, hard].some(function (list) {
        [22, 14, 10.5].map(function (em) { return Math.round(em * fs); }).forEach(function (mw, n) {   // one line if it can, then narrower on two or three
          said.style.maxWidth = mw + 'px'; said.style.right = 'auto'; said.style.left = '0'; var r = said.getBoundingClientRect();
          for (var y = p.top - r.height - 8 * k; y > b.top; y -= 8 * k) {
            for (var x = b.right - r.width - g; x > b.left; x -= 8 * k) {
              if (!free(x, y, r.width, r.height, list)) { continue; }
              var cost = Math.abs(edge - x - r.width) + (p.top - y - r.height) * .8 + n * 50 * k;
              if (!best || cost < best.c) { best = { c: cost, x: x, y: y, h: r.height, mw: mw }; }
              break;
            }
          }
        });
        return !!best;
      });
      said.dataset.at = said.textContent;
      if (best) { said.style.maxWidth = best.mw + 'px'; put(best.x, best.y, best.h); }
      else { said.style.cssText = ''; }   // no free room at all: over the speaker, as before
    }
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); if (cur) { cur.listen(-1); } });

    function start(o) {
      o = o || {};
      if (TEST || !window.Hear) { return null; }
      var btns = o.btns || [], labels = o.labels || [], misses = 0, rec = null, over = false;
      var locked = !!o.say && can();
      var t = {
        locked: function () { return locked; },
        unlock: function () {
          locked = false;
          if (o.wrap) { o.wrap.classList.remove('say-only'); o.wrap.classList.add('can-pick'); }
        },
        // a tap, click or number key on a line: while locked it opens the mic (the line she tapped is remembered)
        tap: function (i) { if (!locked || over) { return false; } t.listen(i); return true; },
        key: function () { if (over || !btn.classList.contains('on')) { return false; } t.listen(-1); return true; },
        end: function () {
          over = true; if (rec) { try { rec.stop(true); } catch (e) {} rec = null; }
          btn.classList.remove('on', 'rec', 'think'); if (cur === t) { cur = null; }
        },
        listen: function (tapped) {
          if (over) { return; }
          if (rec) { rec.stop(); return; }   // a second press ends listening at once
          if (!avail()) {   // no mic here at all: the tap is her answer
            t.unlock();
            if (tapped >= 0 && btns[tapped] && o.pick) { o.pick(tapped); } else { tell(window.Hear && Hear.why ? Hear.why('unsupported') : 'Pick your answer.', false, 3500); }
            return;
          }
          var open = btns.length ? btns.map(function (b, i) { return b.disabled ? -1 : i; }).filter(function (i) { return i >= 0; })
            : labels.map(function (l, i) { return i; });
          // labels past the buttons: something else she may say that is on no button ("I don't know.", formats.js o.extra)
          if (btns.length) { for (var xi = btns.length; xi < labels.length; xi++) { open.push(xi); } }   // answer from memory: the choices are hidden, all of them count
          var chosen = -1;
          // every label of every open line goes to the recognizer (a line's other right answers and its "This is an
          // ear." sentence too), up to four a line; owner maps a label back to its line
          var spoken = [], owner = [];
          open.forEach(function (i) { [].concat(labels[i] || []).slice(0, 4).forEach(function (l) { l = String(l || '').trim(); if (l && spoken.indexOf(l) < 0) { spoken.push(l); owner.push(i); } }); });
          // the tap is seen at once, but "Listening..." and the red mic wait until her sound really flows (Hear: listening)
          tell('...', true, 9000);
          rec = Hear.listen({
            listening: function () { if (!over) { btn.classList.add('rec'); tell('Listening...', true, 9000); } },
            choices: spoken,
            fits: function (g, final) { chosen = o.match ? o.match(g, final) : match(g, final, open); return chosen >= 0; },
            heard: function (txt) { tell('"' + txt + '"', true, 9000); },
            thinking: function () { btn.classList.add('think'); },   // she has finished; the built-in recognizer is working
            done: function (r) {
              rec = null; btn.classList.remove('rec', 'think');
              if (over) { return; }
              if (chosen < 0 && r && typeof r.choice === 'number' && r.choice >= 0 && owner[r.choice] != null) { chosen = owner[r.choice]; }
              if (r && r.ok !== false && chosen >= 0) {
                down = '';   // it works again: her lines are say-only from the next question
                var b = btns[chosen];
                tell('"' + (r.text || [].concat(labels[chosen])[0]) + '"', true);
                if (b) { b.classList.add('ls-voice'); }
                setTimeout(function () { if (b) { b.classList.remove('ls-voice'); } if (o.pick && !over) { o.pick(chosen, r.text || ''); } }, 300);
                return;
              }
              var err = r && r.error;
              if (err && HARD[err]) {   // the mic can't work here: taps from now on, and her tapped line counts
                down = err; t.unlock();
                if (o.down) { o.down(err); }
                tell(Hear.why ? Hear.why(err) : 'Pick your answer.', false, 3500);
                if (tapped >= 0 && btns[tapped] && o.pick) { o.pick(tapped); }
                return;
              }
              misses++;
              if (r && r.text) { try { Snd.beep('no'); } catch (e) {} }
              if (o.miss) {   // answer from memory: recall decides what a miss means
                tell(r && r.text ? '"' + r.text + '"' : (Hear.why ? Hear.why(err || 'none') : "I didn't hear you. Again!"), false, 3000);
                o.miss(r || {});
                return;
              }
              if (locked && !(r && r.text)) {   // nothing heard (no mic sound, a quiet room, no speech service): the tap counts now
                t.unlock();
                var pickNow = tapped >= 0 && btns[tapped] && o.pick;
                tell(pickNow ? "I didn't hear you. That's okay!" : "I didn't hear you. Pick your answer.", false, 3500);
                if (pickNow) { o.pick(tapped); }
                return;
              }
              if (misses >= 2 && locked) {   // twice and still nothing that fits: she may pick it this time
                t.unlock();
                tell((r && r.text ? '"' + r.text + '"  ' : '') + 'Pick your answer.', false, 3500);
                return;
              }
              tell(r && r.text ? '"' + r.text + '"  Again!' : (Hear.why ? Hear.why(err || 'none') : "I didn't hear you. Again!"), false, 3000);
            }
          });
        }
      };
      // each line's best likeness to anything she said; while she is still talking only a clear, near-exact fit counts.
      // The right line gets a small head start, as on the phone mic before (ui/parts/touch.js).
      function match(guesses, final, open) {
        var top = 0, rightRaw = -1;
        var sc2 = open.map(function (i) {
          var m = 0, list = [].concat(labels[i] || []);
          list.forEach(function (l) { guesses.forEach(function (g) { m = Math.max(m, Hear.sim(g, l)); }); });
          top = Math.max(top, m);
          if (o.right === i) { rightRaw = m; m += 0.04; }
          return { i: i, s: m };
        }).sort(function (x, y) { return y.s - x.s; });
        if (!sc2.length) { return -1; }
        // she said the right word in a natural way that fits a wrong line just as well ("I like to drink tea" against
        // "Tea, please." and "I like tea, please."): a tie goes to the right line (Daniel's playtest, 18 Dec)
        // Only a clear fit (0.88: the right words carried in her sentence score 0.9) wins a tie; a bare frame said alone
        // ("It is..." against "It is hot." and "It is big.", 0.8) ties the right line by chance and must not pass (QA, 19 Dec).
        if (rightRaw >= top - 1e-9 && rightRaw >= 0.88) { return o.right; }
        var gap = sc2[0].s - (sc2[1] ? sc2[1].s : 0);
        return final ? (sc2[0].s >= 0.6 && gap >= 0.05 ? sc2[0].i : -1) : (sc2[0].s >= 0.9 && gap >= 0.12 ? sc2[0].i : -1);
      }
      if (locked) {
        if (o.wrap) { o.wrap.classList.add('say-only'); }
      }
      // the mic shows whenever hearing could work; on a pointing task it is an extra
      if (avail()) { btn.classList.add('on'); }
      if (cur && cur !== t) { cur.end(); }
      cur = t;
      return t;
    }
    return { el: btn, start: start };
  }

  F.mic = { make: make, can: can, avail: avail, down: function () { return down; } };
})();

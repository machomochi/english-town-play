/* The pictures of September's two story screens (plans/09-september/story.md; the sentences are story-m9 and story-m9-end).
     '9'      the opening, "Yesterday": the night train, the small station among the orange trees, the street with the hill
              behind it, a young man running with a red kite and a girl of six behind him, the framed photo beside them,
              and the Conductor on the platform.
     '9-end'  the ending, after day 30: the two stalls side by side, the step at dusk, the ring under the lanterns, the
              photographer's cloth, the kite on the hill, the talk on the platform, her diary on the train, and the halt from
              the train: four small people, waving.
   The pictures are assets/story/m9-1 ... m9-6 and m9-end-1 ... m9-end-8 (640 x 360, tools/draft/september/scenes_story.py). Four of the
   month's painted snippets take the place of their own picture as soon as they are there (hill, knee, photo, goodbye).
   The picture follows the words: each sentence is matched by what it says, so a sentence may be added without counting again.
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Read through window.STORY_SCENES by scene() in ui/parts/story.js. Plain script, no network; ?test=1 or reduced motion holds
   a still. */
(function () {
  'use strict';
  var W = 640, H = 360, IMG = {};
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function own(n) { return img('assets/story/m9-' + n + '.jpg'); }
  function snip(n) { return img('assets/snippets/snip-m9-' + n + '.jpg'); }
  ['1', '2', '3', '4', '5', '6', 'end-6', 'end-7'].forEach(own);   // asked for when September loads, so the first look already has them

  // one picture over the whole canvas; k > 1 brings it nearer, round the point (x, y)
  function show(c, im, k, x, y) {
    if (!im) { R(c, '#2f3a66', 0, 0, W, H); return; }
    k = k || 1; var fine = im.naturalWidth === W && k === 1;
    c.imageSmoothingEnabled = !fine; if (!fine) { c.imageSmoothingQuality = 'high'; }
    var h = im.naturalHeight * W / im.naturalWidth; c.drawImage(im, (x || 0) * (1 - k), (y || 0) * (1 - k), W * k, h * k); c.imageSmoothingEnabled = false;
  }
  // what the wind carries over the hill: bits of grass and a leaf or two
  function wind(c, t) {
    if (still()) { return; }
    for (var i = 0; i < 12; i++) { var s = t / 1000, v = 40 + hash(i, 1) * 50, x = W + 20 - (hash(i, 2) * 800 + s * v) % (W + 60), y = 70 + hash(i, 3) * 110 + Math.sin(s * 1.6 + i) * 7; c.globalAlpha = 0.75; R(c, i % 4 ? '#b5d47e' : '#e8b84a', x, y, i % 4 ? 3 : 4, i % 4 ? 1 : 2); }
    c.globalAlpha = 1;
  }
  function stars(c, t) { for (var i = 0; i < 16; i++) { if (still() || Math.floor(t / 500 + i * 1.7) % 5) { continue; } R(c, '#fffbe6', hash(i, 5) * W, 34 + hash(i, 6) * 36, 2, 2); } }
  // the light of the windows runs along the stones beside the rails
  function rush(c, t) { if (still()) { return; } for (var i = 0; i < 9; i++) { var x = (i * 78 - t / 6) % (W + 80); if (x < -80) { x += W + 80; } c.globalAlpha = 0.16; R(c, '#ffd68a', x, 199 + i % 3 * 4, 26, 1); } c.globalAlpha = 1; }
  function moths(c, t, x, y) { var s = still() ? 1 : t / 1000; for (var i = 0; i < 3; i++) { R(c, '#fff4d2', x + Math.sin(s * (1.7 + i * 0.6) + i * 2) * (12 + i * 5), y + Math.cos(s * (2.3 + i * 0.4) + i) * (8 + i * 3), 2, 1); } }

  // the photo from her bag, the same one that stands by her bed: only the picture inside its frame, with a white edge
  function photo(c, t) {
    var im = img('assets/story/photo.jpg'); if (!im) { return; }
    var k = im.naturalWidth / 1280, up = still() ? 0 : Math.round(Math.max(0, 1 - t / 500) * 40), x = 204, y = 62 + up;
    c.globalAlpha = 0.35; R(c, '#20202c', x + 4, y + 5, 124, 98); c.globalAlpha = 1; R(c, '#4a3a34', x - 1, y - 1, 126, 100); R(c, '#fff8ea', x, y, 124, 98);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 466 * k, 84 * k, 408 * k, 312 * k, x + 6, y + 6, 112, 86); c.imageSmoothingEnabled = false;
  }

  var PH = { at: -1, t: 0 };
  function opening(c, t, at, line) {
    line = String(line || '');
    if (/Conductor|may not say|may look|train back/i.test(line)) { show(c, own('6')); }
    else if (/photo|same face/i.test(line)) { if (PH.at < 0 || t < PH.t) { PH.at = at; PH.t = t; } show(c, own('5')); wind(c, t); photo(c, t - PH.t); return; }
    else if (/"Dad/i.test(line)) { show(c, own('5')); wind(c, t); }
    else if (/red kite|Kite Hill/i.test(line)) { show(c, own('4')); wind(c, t); }
    else if (/street|market/i.test(line)) { show(c, own('3')); }
    else if (/wakes|small station/i.test(line)) { show(c, own('2')); }
    else { show(c, own('1')); stars(c, t); rush(c, t); }
    PH.at = -1;
  }

  var GO = { at: -1, t: 0 };
  function since(k, at, t) { if (GO.at !== k + at || t < GO.t) { GO.at = k + at; GO.t = t; } return t - GO.t; }
  function ending(c, t, at, line) {
    line = String(line || ''); var a, b, q;
    ['1', '2', '3', '4', '5', '6', '7', '8'].forEach(function (n) { own('end-' + n); }); ['hill', 'knee', 'photo', 'goodbye'].forEach(snip);
    if (/^Nobody$/.test(line)) { show(c, own('end-6')); }        // behind the talk on day 30 (ui/parts/pickup.js, onSea): everybody on the platform,
    else if (/^I am$/.test(line)) { show(c, own('end-7')); }     // then, once the train goes, the four of them waving
    else if (/wrote down|keep them/i.test(line)) { q = still() ? 1 : Math.min(1, since('go', at, t) / 9000); show(c, own('end-7'), 1.16 - 0.16 * q, 390, 150); }   // the train pulls out: they get smaller
    else if (/diary/i.test(line)) { show(c, own('end-8')); }
    else if (/station|far away|"Yes|home there|my girl/i.test(line)) { show(c, snip('goodbye') || own('end-6')); }
    else if (/tomorrow|Today is good|kite/i.test(line)) { a = snip('hill'); show(c, a || own('end-5')); if (!a) { wind(c, t); } }
    else if (/clinic|photograph/i.test(line)) { a = snip('knee'); b = snip('photo') || own('end-4'); show(c, a && (still() || since('knee', at, t) < 3200) ? a : b); }
    else if (/ring/i.test(line)) { show(c, own('end-3')); }
    else if (/stories/i.test(line)) { show(c, own('end-2')); moths(c, t, 340, 166); }
    else { show(c, own('end-1')); }
  }

  opening.big = ending.big = true;
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['9'] = opening; ALL['9-end'] = ending;
})();

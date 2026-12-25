/* The pictures of October's two story screens (plans/10-october/story.md, "Story screens"). Drawn at 640 x 360 (draw.big), whole pixels.
     '10'        the opening, "The Woman from Tomorrow": the train leaves Yesterday, the first station at sunrise, the wall of yellow
                 earth, the market behind it, a year with no paper and no emperor, Dad's step at Kite Hill, and the king.
     '10-end'    the ending: the woman from tomorrow, the label, Old Bian's workshop, two bowls inside a ring, the empty mat, her run,
                 the bench at dusk, the ring. Also the platform behind the last evening's talk, day 30 (ui/parts/pickup.js).
     '10-boat'   the night train, behind her last words of the month; '10-garden' is the same, for the lines before them.
     '10-frame'  the photo of her and her dad, here on a red and black box in the house by the pond.
   The picture follows the words: each sentence is matched by what it says, so a sentence may be added without counting again.
   All of it is art the game has: October's finished backgrounds (assets/october/scene-*.png), the people of Ying, four of the
   month's painted snippets, and September's night train and Dad's step (assets/story/m9-*.jpg). They join the other months' through
   window.STORY_SCENES (scene() in ui/parts/story.js).
   What matters stays between y 34 and y 196: a phone crops the top 32, and the words cover everything from about y 196 down.
   Plain script, no network; ?test=1 or reduced motion holds a still with everything already in it. */
(function () {
  'use strict';
  var W = 640, H = 360;
  function still() { try { return !!window.TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.TEST; } }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = clamp(k, 0, 1); return 1 - (1 - k) * (1 - k); }
  var IMG = {};
  function img(src) { if (!IMG[src]) { try { IMG[src] = new Image(); IMG[src].src = 'assets/' + src; } catch (e) { return null; } } var im = IMG[src]; return im && im.complete && im.naturalWidth ? im : null; }
  function back(n) { return img('october/scene-' + n + '.png'); }
  function sheet(id) { return img('characters/char-' + id + '-walk.png'); }
  function snip(n) { return img('snippets/snip-m10-' + n + '.jpg'); }

  /* ---------- small things ---------- */
  // how long this picture has been up; a still shows the end of every movement
  var NOW = { key: '', t: 0 };
  function since(key, t) { if (NOW.key !== key || t < NOW.t) { NOW.key = key; NOW.t = t; } return still() ? 60000 : t - NOW.t; }
  // a background, 640 x 480, moved up so its horizon is above the words; k > 1 brings it nearer, round the point (x, y)
  function scene(c, n, up, k, x, y) { var im = back(n); k = k || 1; R(c, '#5a3a24', 0, 0, W, H); if (!im) { return; } c.imageSmoothingEnabled = k !== Math.round(k); c.drawImage(im, (x || 0) * (1 - k), -(up || 0) + (y || 0) * (1 - k), W * k, 480 * k); c.imageSmoothingEnabled = false; }
  // a painted picture over the whole canvas, slowly nearer
  function paint(c, im, t, key, x, y) {
    if (!im) { R(c, '#2a1a20', 0, 0, W, H); return; }
    var k = still() ? 1 : 1 + 0.05 * ease(since(key, t) / 9000), h = im.naturalHeight * W / im.naturalWidth; c.imageSmoothingEnabled = im.naturalWidth !== W || k !== 1; if (c.imageSmoothingEnabled) { c.imageSmoothingQuality = 'high'; }
    c.drawImage(im, (x || 0) * (1 - k), (y || 0) * (1 - k), W * k, h * k); c.imageSmoothingEnabled = false;
  }
  // row: 0 to us, 1 left, 2 right, 3 away
  function person(c, id, row, x, feet, k, step) {
    var im = sheet(id); k = k || 2; if (!im) { return; }
    c.globalAlpha = 0.28; R(c, '#2a1810', x - 11 * k, feet - 2, 22 * k, 2 * k); R(c, '#2a1810', x - 7 * k, feet - 2 + 2 * k, 14 * k, k); c.globalAlpha = 1;
    c.drawImage(im, (step || 0) * 48, row * 64, 48, 64, Math.round(x - 24 * k), Math.round(feet - 62 * k), 48 * k, 64 * k);
  }
  function breathe(t, n) { return still() ? 0 : Math.floor(t / 1000 + n * 0.37) % 4 === 0 ? 1 : 0; }
  // on a bench: the upper half comes down, the feet stay on the boards
  function sitting(c, id, x, feet, k, t) { var im = sheet(id); if (!im) { return; } c.drawImage(im, 0, 50, 48, 14, Math.round(x - 24 * k), feet - 12 * k, 48 * k, 14 * k); c.drawImage(im, 0, 0, 48, 44, Math.round(x - 24 * k), feet - 50 * k + breathe(t || 0, 2), 48 * k, 44 * k); }
  function wash(c, col, a) { c.globalAlpha = a; R(c, col, 0, 0, W, H); c.globalAlpha = 1; }
  function glow(c, x, y, r, col) { var g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // the morning mist over the reeds
  function mist(c, t, y0, y1, a) {
    for (var y = y0, n = 0; y < y1; y += 9, n++) { var d = still() ? 0 : Math.sin(t / 3600 + n * 1.3) * 18; c.globalAlpha = a * (n % 2 ? 1 : 0.7); c.fillStyle = n % 3 ? '#fff6e0' : '#f0e8dc'; for (var x = -40; x < W + 40; x += 20) { var h = 9 + Math.round((Math.sin(x / 61 + n * 2) + Math.sin(x / 27 + n)) * 3); c.fillRect(Math.round(x + d), y - (h >> 1), 20, h); } }
    c.globalAlpha = 1;
  }
  function straws(c, t) { if (still()) { return; } for (var i = 0; i < 9; i++) { var s = t / 1000, x = W + 20 - (hash(i, 2) * 800 + s * (30 + hash(i, 1) * 40)) % (W + 60), y = 60 + hash(i, 3) * 120 + Math.sin(s * 1.4 + i) * 7; c.globalAlpha = 0.7; R(c, i % 3 ? '#e6c878' : '#c89a4a', x, y, 4, 1); } c.globalAlpha = 1; }
  // a small paper-coloured board with a thing on it, popping in after `at` milliseconds
  function card(c, a, at, x, y, draw) {
    var k = clamp((a - at) / 260, 0, 1); if (k <= 0) { return; } var d = Math.round((1 - ease(k)) * 14); y += d; c.globalAlpha = k;
    R(c, 'rgba(30,14,10,.35)', x + 5, y + 6, 132, 104); R(c, '#2a1810', x - 2, y - 2, 136, 108); R(c, '#a8282c', x, y, 132, 104); R(c, '#d84a3c', x, y, 132, 2); R(c, '#2a1810', x + 5, y + 5, 122, 94); R(c, '#f0dfb6', x + 7, y + 7, 118, 90); R(c, '#fbf2d8', x + 7, y + 7, 118, 2);
    draw(x + 66, y + 92); c.globalAlpha = 1;
  }
  // an October thing standing on (x, y), at a whole-number size or shrunk smoothly
  function thing(c, n, x, y, h) { var im = img('october/' + n + '.png'); if (!im) { return; } var k = h / im.naturalHeight, w = im.naturalWidth * k; c.imageSmoothingEnabled = k !== Math.round(k); c.imageSmoothingQuality = 'high'; c.drawImage(im, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h)); c.imageSmoothingEnabled = false; }

  /* ---------- the opening ---------- */
  function leaves(c, t) { paint(c, img('story/m9-1.jpg'), t, 'leaves', 320, 130); if (!still()) { for (var i = 0; i < 9; i++) { var x = (i * 78 - t / 6) % (W + 80); if (x < -80) { x += W + 80; } c.globalAlpha = 0.16; R(c, '#ffd68a', x, 199 + i % 3 * 4, 26, 1); } c.globalAlpha = 1; } }
  // the platform; up 74: the boards start at y 142 and people stand on them at 196
  function platform(c, t, n, who) { scene(c, n, 74); (who || []).forEach(function (q, i) { person(c, q[0], q[1], q[2], q[3] || 198 + breathe(t, i), 2, q[4]); }); }
  function says(c, t) { var a = since('says', t); platform(c, t, 'dawn', [['chu-conductor', 1, 436], ['her', 2, 356], ['him', 2, 300]]); mist(c, t, 70, 140, 0.42 - 0.2 * ease(a / 6000)); }
  function station(c, t) { var a = since('station', t), k = 1 + 0.16 * (1 - ease(a / 7000)); scene(c, 'dawn', 66, still() ? 1 : k, 240, 170); mist(c, t, 74, 146, 0.34); if (!still()) { for (var i = 0; i < 5; i++) { var x = 180 + i * 17 + a / 70, y = 40 - Math.abs(i - 2) * 5 - a / 900, up = Math.floor(t / 260 + i) % 2; R(c, '#5a4a3c', x - 5, y - (up ? 2 : 0), 5, 1); R(c, '#5a4a3c', x + 1, y - (up ? 2 : 0), 5, 1); R(c, '#5a4a3c', x - 1, y, 3, 2); } } }
  // the gate, and how small they are under it
  function wall(c, t) { var a = since('wall', t), up = still() ? 20 : 20 - Math.round(18 * (1 - ease(a / 6000))); scene(c, 'gate', up); person(c, 'him', 3, 292, 214 - up + 14, 1); person(c, 'her', 3, 322, 216 - up + 14, 1); person(c, 'chu-guard', 0, 214, 206 - up + 10, 1); person(c, 'chu-guard', 0, 432, 206 - up + 10, 1); person(c, 'chu-folk7', 2, 140, 226 - up + 14, 1); straws(c, t); }
  function market(c, t) {
    var a = since('market', t), w = still() ? 0 : Math.floor(a / 190) % 4, x = still() ? 120 : 60 + (a / 26) % 700; scene(c, 'silk', 66);
    person(c, 'chu-jin', 0, 470, 172); person(c, 'chu-folk4', 3, 414, 176); person(c, 'chu-folk1', 2, 236, 178); person(c, 'chu-folk8', 1, 296, 180); person(c, 'chu-folk5', 2, x, 204, 2, w); person(c, 'chu-boy', 2, x - 60, 208, 2, w); straws(c, t);
  }
  function bamboo(c, t) { since('bamboo', t); scene(c, 'yard', 60); person(c, 'chu-sunshu', 0, 320, 196 + breathe(t, 1)); person(c, 'chu-servant', 1, 420, 200 + breathe(t, 2)); person(c, 'chu-folk5', 2, 214, 200 + breathe(t, 3)); straws(c, t); }
  function emperor(c, t) {
    var a = since('emperor', t); scene(c, 'lane', 60); var who = ['chu-folk1', 'chu-folk4', 'chu-folk7', 'chu-qi', 'chu-folk2'];
    who.forEach(function (id, i) { person(c, id, 0, 144 + i * 88, 194 + (i % 2) * 6 + breathe(t, i)); if (a > 500 + i * 420) { var x = 144 + i * 88, y = 62 + (i % 2) * 6 + (id === 'chu-folk2' ? 12 : 0); R(c, '#2a1810', x - 13, y - 2, 26, 26); R(c, '#fbf2d8', x - 11, y, 22, 22); R(c, '#2a1810', x - 3, y + 24, 6, 3); R(c, '#fbf2d8', x - 2, y + 20, 4, 5); [[-4, 4, 8, 3], [3, 6, 3, 5], [-1, 10, 4, 3], [-1, 12, 3, 3], [-1, 17, 3, 3]].forEach(function (q) { R(c, '#a8282c', x + q[0], y + q[1], q[2], q[3]); }); } });
  }
  function step(c, t) { paint(c, img('story/m9-end-2.jpg'), t, 'step', 330, 160); }
  function king(c, t) {
    var a = since('king', t); scene(c, 'hall', 44, still() ? 1 : 1 + 0.1 * ease(a / 8000), 320, 190); person(c, 'chu-courta', 2, 150, 186); person(c, 'chu-courtb', 2, 196, 176); person(c, 'chu-courtc', 1, 486, 186); person(c, 'chu-courtd', 1, 440, 176);
    person(c, 'chu-king', 1, 360, 188 + breathe(t, 1)); person(c, 'her', 2, 274, 190 + breathe(t, 2));
  }
  function opening(c, t, at, line) {
    line = String(line || '');
    if (/Yesterday/i.test(line)) { leaves(c, t); } else if (/All returns|Conductor/i.test(line)) { says(c, t); } else if (/lamp|bench/i.test(line)) { station(c, t); } else if (/yellow earth/i.test(line)) { wall(c, t); }
    else if (/Ying|capital/i.test(line)) { market(c, t); } else if (/paper|tea/i.test(line)) { bamboo(c, t); } else if (/emperor/i.test(line)) { emperor(c, t); } else if (/father|knows the stories|step/i.test(line)) { step(c, t); }
    else if (/king/i.test(line)) { king(c, t); } else if (/listen/i.test(line)) { paint(c, snip('hall'), t, 'listen', 420, 150); } else { station(c, t); }
  }

  /* ---------- the ending ---------- */
  function court(c, t) {
    since('court', t); scene(c, 'hall', 44); person(c, 'chu-king', 0, 320, 166 + breathe(t, 1)); person(c, 'chu-her', 0, 386, 172 + breathe(t, 2));
    [['chu-courta', 2, 110, 190], ['chu-courtb', 2, 164, 182], ['chu-sunshu', 2, 216, 176], ['chu-courtd', 1, 454, 180], ['chu-courtc', 1, 508, 188], ['chu-meng', 1, 560, 194]].forEach(function (q, i) { person(c, q[0], q[1], q[2], q[3] + breathe(t, i)); });
  }
  // bigger, better and best: three questions of his, one after the other
  function best(c, t) {
    var a = since('best', t); scene(c, 'hall', 44); wash(c, '#1c0a0c', 0.42);
    card(c, a, 200, 66, 60, function (x, y) { thing(c, 'item-bell-gold', x - 24, y, 34); thing(c, 'item-bell-gold', x + 20, y, 68); });
    card(c, a, 1500, 254, 60, function (x, y) { thing(c, 'item-horse-brown', x - 22, y, 46); thing(c, 'item-horse-white', x + 26, y - 8, 46); });
    card(c, a, 2800, 442, 60, function (x, y) { thing(c, 'item-cup', x, y, 60); });
  }
  function answers(c, t) { var a = since('answers', t); scene(c, 'hall', 44, 1.12, 330, 150); person(c, 'chu-king', 2, 262, 188 + breathe(t, 1), 2); person(c, 'chu-her', 1, 356, 190 + breathe(t, 2), 2); if (a > 700) { [[318, 48], [330, 40], [300, 44]].forEach(function (q, i) { var y = q[1] + (still() ? 0 : Math.sin(t / 260 + i) * 3); R(c, '#ffd25a', q[0] - 1, y - 4, 3, 9); R(c, '#ffd25a', q[0] - 4, y - 1, 9, 3); R(c, '#fff6cc', q[0], y, 1, 1); }); } }
  function noAnswer(c, t) {
    var a = since('noanswer', t); scene(c, 'gate', 50); wash(c, '#0e1430', 0.62); glow(c, 188, 120, 120, 'rgba(255,170,80,.45)'); thing(c, 'prop-flame-lit', 188, 188, 70);
    person(c, 'chu-her', 0, 300, 194 + breathe(t, 1), 2); var lb = img('bag/label.png'); if (lb) { var y = 70 + (still() ? 0 : Math.round(Math.sin(t / 700) * 2)); c.globalAlpha = clamp((a - 300) / 500, 0, 1); glow(c, 430, y + 48, 90, 'rgba(255,230,170,.35)'); c.drawImage(lb, 382, y, 96, 96); c.globalAlpha = 1; }
  }
  function bian(c, t) { since('bian', t); scene(c, 'bian', 62); person(c, 'chu-bian', 2, 262, 196 + breathe(t, 1), 2); person(c, 'chu-her-hemp', 1, 412, 196 + breathe(t, 2), 2); }
  // forty years: the light on his floor goes round, and he is still there
  function forty(c, t) {
    var a = since('forty', t); scene(c, 'bian', 62); person(c, 'chu-bian', 0, 322, 192 + breathe(t, 1), 2);
    var n = still() ? 0 : (1 - Math.cos(a / 620)) / 2; wash(c, '#141a44', 0.58 * n); if (n > 0.3) { glow(c, 496, 148, 110, 'rgba(255,180,90,' + (0.5 * n).toFixed(2) + ')'); }
  }
  function bowls(c, t) {
    var a = since('bowls', t), im = img('bag/ring.png'), k = 4; R(c, '#20141c', 0, 0, W, H); scene(c, 'bian', 62); wash(c, '#160c18', 0.7); glow(c, 320, 110, 190, 'rgba(210,255,214,.30)');
    if (im) { var y = 14 + (still() ? 0 : Math.round(Math.sin(t / 900) * 3)); c.drawImage(im, 320 - 24 * k, y, 48 * k, 48 * k); }
    if (!still()) { for (var i = 0; i < 7; i++) { if (Math.floor(a / 300 + i * 1.7) % 4) { continue; } R(c, '#f4fff0', 240 + hash(i, 1) * 160, 40 + hash(i, 2) * 130, 3, 3); } }
  }
  // morning in Jade Lane: his mat, his tools in a line, nobody
  function asleep(c, t) { var a = since('asleep', t); scene(c, 'bian', 62); wash(c, '#2a3458', 0.5 - 0.32 * ease(a / 6000)); var s = img('bag/string.png'); if (s) { c.drawImage(s, 252, 168, 48, 48); } glow(c, 128, 60, 120, 'rgba(255,240,200,' + (0.32 * ease(a / 6000)).toFixed(2) + ')'); }
  function run(c, t) { var a = since('run', t), y = still() ? 206 : 232 - Math.min(26, a / 90), n = still() ? 1 : Math.floor(a / 120) % 4; scene(c, 'gate', 50); wash(c, '#e8743c', 0.22); person(c, 'chu-wu', 2, 206, 186); person(c, 'chu-guard', 1, 436, 186); person(c, 'her', 3, 320, y, 2, n); straws(c, t); }
  // dusk: he is on one end of the bench
  function bench(c, t, more) { scene(c, 'dusk', 74); sitting(c, 'chu-him', 344, 196, 2, t); if (more) { more(); } }
  function onBench(c, t) { since('bench', t); bench(c, t); }
  function never(c, t) { since('never', t); bench(c, t, function () { person(c, 'chu-conductor', 1, 452, 198 + breathe(t, 1), 2); }); }
  function holds(c, t) {
    var a = since('holds', t), im = img('bag/ring.png'), x = still() ? 210 : 210 - Math.max(0, 70 - a / 14), n = still() || a > 980 ? 0 : Math.floor(a / 120) % 4; bench(c, t, function () { person(c, 'her', 2, x, 200, 2, n); });
    if (im && (still() || a > 1100)) { glow(c, 246, 104, 60, 'rgba(255,244,190,.55)'); c.drawImage(im, 222, 80 + (still() ? 0 : Math.round(Math.sin(t / 500) * 2)), 48, 48); }
  }
  // the talk on day 30: he sits on one end, she comes running and holds up the ring. The answers cover the left third on a small phone
  // and on a tablet, so all of it stands 60 further right, and the picture goes on to the left of itself as in a mirror
  function talk30(c, t, comes) {
    var a = since('talk30', t), im = img('bag/ring.png'), there = still() || !comes || a > 980, x = there ? 214 : 144 + a / 14;
    c.save(); c.translate(60, 0); c.save(); c.scale(-1, 1); scene(c, 'dusk', 60); c.restore(); scene(c, 'dusk', 60); sitting(c, 'chu-him', 344, 210, 2, t); person(c, 'her', 2, x, 214, 2, there ? 0 : Math.floor(a / 120) % 4);
    if (im && (there && (!comes || still() || a > 1200))) { glow(c, 254, 118, 60, 'rgba(255,244,190,.55)'); c.drawImage(im, 230, 94 + (still() ? 0 : Math.round(Math.sin(t / 500) * 2)), 48, 48); }
    c.restore();
  }
  function night(c, t) { leaves(c, t); }
  function ending(c, t, at, line) {
    line = String(line || '');
    if (/^(Nobody|I am)$/.test(line)) { talk30(c, t, line === 'Nobody'); }   // behind the talk on day 30
    else if (/from tomorrow/i.test(line)) { court(c, t); } else if (/bigger/i.test(line)) { best(c, t); } else if (/always had/i.test(line)) { answers(c, t); } else if (/cut the label/i.test(line)) { paint(c, snip('eve-12'), t, 'label', 330, 150); }
    else if (/no answer/i.test(line)) { noAnswer(c, t); } else if (/old man/i.test(line)) { bian(c, t); } else if (/forty/i.test(line)) { forty(c, t); } else if (/compare/i.test(line)) { paint(c, snip('jade'), t, 'compare', 250, 150); }
    else if (/bowls/i.test(line)) { bowls(c, t); } else if (/sleep/i.test(line)) { asleep(c, t); } else if (/ran for/i.test(line)) { run(c, t); } else if (/on the bench/i.test(line)) { onBench(c, t); } else if (/never got/i.test(line)) { never(c, t); }
    else if (/held up/i.test(line)) { holds(c, t); } else if (/come back/i.test(line)) { paint(c, snip('eve-30'), t, 'back', 320, 150); } else if (/forward/i.test(line)) { night(c, t); } else { onBench(c, t); }
  }

  /* ---------- the photo on the red and black box, in the house by the pond ---------- */
  function frame(c, t) {
    var im = img('story/photo.jpg'), i, x; since('frame', t); R(c, '#e2c48e', 0, 0, W, 200); for (i = 0; i < 150; i++) { R(c, i % 2 ? '#d4b47a' : '#eed6a4', hash(i, 51) * W, hash(i, 52) * 190, 12, 2); }
    [30, 586].forEach(function (p) { R(c, '#2a1810', p, 0, 26, 200); R(c, '#a8282c', p + 2, 0, 22, 200); R(c, '#d84a3c', p + 4, 0, 4, 200); R(c, '#7a1a20', p + 19, 0, 5, 200); R(c, '#2a1810', p, 40, 26, 14); R(c, '#e8b84a', p + 2, 43, 22, 2); R(c, '#e8b84a', p + 2, 49, 22, 2); });
    // a bamboo blind with the evening behind it
    R(c, '#2a1810', 74, 26, 96, 112); R(c, '#f4c47a', 78, 30, 88, 104); for (i = 0; i < 17; i++) { R(c, i % 2 ? '#c49a54' : '#b08544', 78, 30 + i * 6, 88, 4); } [96, 146].forEach(function (p) { R(c, '#8c2a24', p, 30, 2, 104); });
    // the box: black lacquer, red lines, a cloud at each end
    R(c, '#7a4a2a', 0, 198, W, 162); for (i = 214; i < H; i += 20) { R(c, '#5e3620', 0, i, W, 2); } R(c, '#140a0c', 104, 188, 432, 120); R(c, '#2c1a1c', 106, 190, 428, 22); R(c, '#4a2c2c', 106, 190, 428, 2); R(c, '#c8323a', 106, 212, 428, 3); R(c, '#1e1214', 106, 215, 428, 91); R(c, '#c8323a', 118, 226, 404, 2); R(c, '#c8323a', 118, 292, 404, 2);
    for (x = 140; x < 500; x += 40) { [[0, 250, 22, 2], [20, 250, 2, 12], [8, 262, 14, 2], [8, 256, 2, 8]].forEach(function (q) { R(c, '#c8323a', x + q[0], q[1], q[2], q[3]); }); }
    if (im) { var k = im.naturalWidth / 1280; c.globalAlpha = 0.35; R(c, '#1c0e0c', 208, 188, 238, 8); c.globalAlpha = 1; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 390 * k, 12 * k, 560 * k, 454 * k, 202, 0, 236, 191); c.imageSmoothingEnabled = false; }
    thing(c, 'prop-flame-lit', 500, 192, 74); glow(c, 500, 122, still() ? 84 : 80 + Math.floor(t / 220) % 3 * 4, 'rgba(255,190,100,.42)');
  }

  // asked for when October's files load, so the first look already has them
  ['dawn', 'dusk', 'gate', 'silk', 'yard', 'lane', 'hall', 'bian'].forEach(back); ['hall', 'eve-12', 'jade', 'eve-30'].forEach(snip); ['story/m9-1.jpg', 'story/m9-end-2.jpg', 'story/photo.jpg', 'bag/label.png', 'bag/ring.png', 'bag/string.png'].forEach(img);
  ['item-bell-gold', 'item-horse-brown', 'item-horse-white', 'item-cup', 'prop-flame-lit'].forEach(function (n) { img('october/' + n + '.png'); });
  ['her', 'him'].concat(['king', 'her', 'her-hemp', 'him', 'bian', 'conductor', 'courta', 'courtb', 'courtc', 'courtd', 'sunshu', 'meng', 'jin', 'qi', 'wu', 'guard', 'servant', 'boy', 'folk1', 'folk2', 'folk4', 'folk5', 'folk7', 'folk8'].map(function (n) { return 'chu-' + n; })).forEach(sheet);

  opening.big = ending.big = night.big = frame.big = true;
  // story.js asks this list before its own SCENES (its function scene), so it doesn't matter which of the two loads first
  var ALL = window.STORY_SCENES = window.STORY_SCENES || {};
  ALL['10'] = opening; ALL['10-end'] = ending; ALL['10-boat'] = ALL['10-garden'] = night; ALL['10-frame'] = frame;
})();

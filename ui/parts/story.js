/* The month story screens (plans/story.md, "The story screens"; Daniel's script of 16 Dec).

   One screen opens each month (on its first morning, before "Good morning") and one closes it (after "<Month>: clear!",
   before the year map). A code-drawn picture fits the month, the English is read aloud one sentence at a time, and each
   sentence has its own Chinese under it (Daniel, 18 Dec). Both lines start at the left; the panel keeps one size for the
   whole screen (sized to its longest sentence), so the text never jumps between lines. Each screen shows once (S.story[id] = 1).

   The words: curriculum/lines.csv rows with shop 'story': story-m<month> (opening) and story-m<month>-end (ending),
   built into window.LINES. The Chinese: curriculum/goals-zh.csv keyed by each sentence's English (window.GOALS_ZH; the
   build stops if a sentence has none), hidden when she chose English (S.lang 'en'). A month with no row shows nothing.

   window.Story
     open()       main.js beginDay: the live month's opening, then its "before" screen if it has one, each once -> Promise
     photo()      the framed photo of her and her dad (ui/parts/photo.js): today's line, or once a month the one about
                  his stories, English and Chinese -> Promise
     end()        main.js after the month is clear: the month's ending, once -> Promise
     play(id, o)  shows one screen whatever it has seen (builders, the diary) -> Promise; o.art: the painting's path
                  (a snippet, ui/parts/snippets.js: its snip-* row shows whole, like the photo, with Close)
     text(id)     {en, sentences[], zhs[] (each sentence's Chinese, '' if missing)} of a row, or null
   Saves: S.story = {<row id>: 1} (frame-dad: the month it last showed); added here when missing (main.js fresh() has story: {}).
   Plain script, textContent only, no network, no emoji. ?test=1: no sound, waits at most 20 ms, buttons carry data-go. */
(function () {
  'use strict';
  var TEST = !!window.TEST;
  var ST = {};
  window.Story = ST;
  var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function D() { return window.DATA || {}; }
  function month() { return (D().LEVEL && D().LEVEL.month) || 1; }
  function S() { try { return window.ET && ET.S ? ET.S() : null; } catch (e) { return null; } }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function row(id) { var L = (window.LINES && LINES.lines) || []; for (var i = 0; i < L.length; i++) { if (L[i].id === id && L[i].shop === 'story') { return L[i]; } } return null; }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST ? Math.min(ms, 20) : ms); }); }
  function still() { try { return TEST || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return TEST; } }
  // sentences, keeping a closing quote with its sentence ('... days." A new month' -> two)
  function split(t) { var m = String(t || '').match(/[^.!?]+[.!?]+["”]?(\s+|$)/g); return (m || [t]).map(function (s) { return s.trim(); }).filter(Boolean); }

  ST.text = function (id) {
    var r = row(id); if (!r) { return null; }
    var Z = window.GOALS_ZH || {}, ss = split(r.line);
    var kind = /^frame-/.test(id) ? 'frame' : /^snip-/.test(id) ? 'snip' : /-end$/.test(id) ? 'end' : /-before$/.test(id) ? 'before' : '';
    return { en: r.line, sentences: ss, zhs: ss.map(function (x) { return Z[x] || ''; }), month: r.month || 1, end: kind === 'end', kind: kind };
  };

  // The Chinese pixel font only at whole multiples of its 12 px grid (plans/ui-spec.md, Fonts; same rule as formats.js)
  // Sized to match the English above it (Daniel, 18 Dec: one size for both lines), a little smaller because a Chinese
  // character fills its square.
  function zhPx(enEl) {
    var dpr = window.devicePixelRatio || 1, u = (window.UIKit && UIKit.unit) || 2;
    var enPx = 0; try { enPx = enEl ? parseFloat(getComputedStyle(enEl).fontSize) : 0; } catch (e) {}
    var want = enPx ? enPx * 0.9 : (document.body.classList.contains('phone') ? 18 : u * 14), best = 0, off = 9;
    for (var k = 1; k <= 8; k++) { var px = k * 12 / dpr, o = Math.abs(px - want) / want; if (o <= off + 1e-6) { off = o; best = px; } }
    return off <= 0.4 ? best : want;
  }

  /* ---------- the pictures (320 x 180, code-drawn, whole pixels) ---------- */
  function rect(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function sky(c, bands) { var y = 0; bands.forEach(function (b) { rect(c, b[0], 0, y, 320, b[1]); y += b[1]; }); }
  function stars(c, t, n, seed, top) {
    for (var i = 0; i < n; i++) {
      var x = (seed * 37 + i * 71) % 320, y = (seed * 13 + i * 29) % top;
      var on = still() ? 1 : ((Math.floor(t / 600) + i) % 5 !== 0);
      if (on) { rect(c, i % 3 ? '#fff3c4' : '#ffffff', x, y, 1, 1); }
    }
  }
  function moon(c, x, y) { rect(c, '#fff3c4', x + 2, y, 8, 12); rect(c, '#fff3c4', x, y + 2, 12, 8); rect(c, '#e9dca6', x + 6, y + 4, 2, 2); rect(c, '#e9dca6', x + 3, y + 7, 2, 2); }
  // a terrace of small old houses: roof, wall, windows (lit or not), a door
  function street(c, base, dark, lit, roofs) {
    var x = 0, i = 0;
    while (x < 320) {
      var w = 34 + (i * 7) % 18, hgt = 38 + (i * 11) % 22, top = base - hgt;
      rect(c, roofs[i % roofs.length], x - 2, top - 6, w + 4, 6);
      rect(c, dark[i % dark.length], x, top, w, hgt);
      for (var wy = top + 6; wy < base - 16; wy += 14) {
        for (var wx = x + 5; wx < x + w - 8; wx += 12) { rect(c, (wx + wy + i) % 3 ? lit : '#3a2f3f', wx, wy, 6, 7); rect(c, '#2a1a12', wx, wy + 3, 6, 1); }
      }
      rect(c, '#3b2418', x + (w >> 1) - 4, base - 14, 8, 14);
      x += w + 2; i++;
    }
    rect(c, '#2b2230', 0, base, 320, 180 - base);
    for (var px = 0; px < 320; px += 16) { rect(c, '#352a3a', px, base + 6, 8, 1); }
  }
  function lamp(c, x, base, glow) {
    if (glow) { c.fillStyle = 'rgba(255,214,120,0.18)'; c.fillRect(x - 14, base - 40, 30, 40); }
    rect(c, '#1b1420', x, base - 40, 2, 40); rect(c, '#1b1420', x - 3, base - 44, 8, 4); rect(c, '#ffd678', x - 2, base - 42, 6, 3);
  }
  function box(c, x, y) { // the small Kucci box: dark with a red ribbon
    rect(c, '#1f1a24', x, y, 16, 10); rect(c, '#c8453c', x + 7, y, 2, 10); rect(c, '#c8453c', x, y + 4, 16, 2);
    rect(c, '#e8695d', x + 5, y - 3, 3, 3); rect(c, '#e8695d', x + 8, y - 3, 3, 3); rect(c, '#2a1a12', x, y + 10, 16, 1);
  }
  function heart(c, x, y, col) { rect(c, col, x, y + 1, 2, 2); rect(c, col, x + 3, y + 1, 2, 2); rect(c, col, x + 1, y, 1, 1); rect(c, col, x + 3, y, 1, 1); rect(c, col, x, y + 2, 5, 1); rect(c, col, x + 1, y + 3, 3, 1); rect(c, col, x + 2, y + 4, 1, 1); }
  function suitcase(c, x, y) { rect(c, '#2a1a12', x - 1, y - 1, 16, 13); rect(c, '#c8453c', x, y, 14, 11); rect(c, '#7f2220', x, y + 5, 14, 1); rect(c, '#2a1a12', x + 5, y - 4, 4, 1); rect(c, '#2a1a12', x + 4, y - 4, 1, 3); rect(c, '#2a1a12', x + 9, y - 4, 1, 3); }
  function lanterns(c, t) {
    rect(c, '#2a1a12', 0, 14, 320, 1);
    for (var i = 0; i < 9; i++) {
      var x = 14 + i * 36, sw = still() ? 0 : (Math.floor(t / 500 + i) % 2), y = 15;
      rect(c, '#2a1a12', x + 4, y, 1, 4); rect(c, '#d23a2c', x + sw, y + 4, 10, 10); rect(c, '#f06a4d', x + 2 + sw, y + 5, 2, 8); rect(c, '#f2b632', x + 3 + sw, y + 14, 4, 2);
    }
  }
  function city(c) {
    var x = 0, i = 0;
    while (x < 320) {
      var w = 22 + (i * 13) % 26, hgt = 44 + (i * 29) % 50;
      rect(c, i % 2 ? '#20243a' : '#262b45', x, 104 - hgt, w, hgt);
      for (var wy = 104 - hgt + 5; wy < 98; wy += 8) { for (var wx = x + 3; wx < x + w - 4; wx += 6) { if ((wx * 7 + wy * 3 + i) % 5 < 2) { rect(c, '#f7d774', wx, wy, 3, 4); } } }
      x += w + 3; i++;
    }
  }
  function boxes(c, x, y) {
    [[0, 0, 30, 20], [32, 6, 24, 14], [8, -16, 26, 16]].forEach(function (b) {
      rect(c, '#2a1a12', x + b[0] - 1, y + b[1] - 1, b[2] + 2, b[3] + 2); rect(c, '#c79a5a', x + b[0], y + b[1], b[2], b[3]);
      rect(c, '#a77b3f', x + b[0], y + b[1] + 3, b[2], 2); rect(c, '#e7c58a', x + b[0] + (b[2] >> 1) - 1, y + b[1], 2, b[3]);
    });
  }
  function door(c, x, y) { rect(c, '#2a1a12', x - 1, y - 1, 30, 50); rect(c, '#3c5687', x, y, 28, 48); rect(c, '#f2b632', x + 22, y + 24, 2, 2); rect(c, '#fffaf0', x + 6, y + 10, 14, 10); rect(c, '#a39c8f', x + 8, y + 13, 10, 1); rect(c, '#a39c8f', x + 8, y + 16, 7, 1); }

  var SCENES = {
    1: function (c, t) {   // January: Old Street at dusk, she has just arrived
      sky(c, [['#3b2a55', 18], ['#5a3a66', 14], ['#8a4a64', 14], ['#c8664f', 12], ['#e89a5a', 12], ['#f2c27a', 110]]);
      stars(c, t, 14, 3, 26);
      rect(c, '#4a3048', 0, 62, 320, 14);
      street(c, 112, ['#5a3a3a', '#6a4436', '#4e3a46', '#714a3a'], '#ffd678', ['#7f2220', '#3c3040', '#8a4a34']);
      lamp(c, 236, 112, true); suitcase(c, 196, 101);
    },
    '1-end': function (c, t) {   // the same street at night: the box under the lamp
      sky(c, [['#141428', 40], ['#1b1d38', 40], ['#24264a', 40], ['#2e2f58', 60]]);
      stars(c, t, 30, 7, 50); moon(c, 40, 12);
      street(c, 112, ['#2e2436', '#33283a', '#2a2234', '#3a2a36'], '#ffcf6a', ['#4a1c24', '#241c2c', '#3a2430']);
      lamp(c, 170, 112, true); box(c, 176, 102);
      if (!still()) { var k = Math.floor(t / 700) % 3; heart(c, 180 + k, 90 - k * 3, '#e8695d'); } else { heart(c, 181, 90, '#e8695d'); }
    },
    2: function (c, t) {   // February: the new city, red lanterns, moving boxes at a door with a note
      sky(c, [['#1a1636', 40], ['#25204a', 40], ['#35295a', 40], ['#4a3466', 60]]);
      stars(c, t, 12, 11, 60);
      city(c);
      rect(c, '#3a2a30', 0, 104, 320, 76);
      for (var px = 0; px < 320; px += 20) { rect(c, '#4a3640', px, 112, 12, 1); }
      lanterns(c, t);
      door(c, 210, 56); boxes(c, 150, 84);
    },
    '1-before': function (c, t) {   // "Before she left": the hill above her home town at dusk, her father's stone
      sky(c, [['#2e2450', 14], ['#43305e', 12], ['#62395f', 10], ['#8c4a60', 10], ['#c0654f', 9], ['#e48f58', 9], ['#f2bb76', 116]]);
      stars(c, t, 10, 5, 30);
      sun(c, 270, 46);
      hills(c);
      town(c, t);
      hill(c);
      tree(c, 30, hillY(30));
      broom(c, 52, hillY(52));
      grave(c, 214, hillY(214), t);
      her(c, 158, hillY(158));
    },
    frame: function (c) {   // the photo by her bed, close up: her dad and her as a little girl, holding hands
      bedside(c);
      lampAt(c, 40, 100);
      portrait(c, 116, 8, 88, 92);
    }
  };
  /* ---------- "Before she left" and the photo (Daniel, 18 Dec): drawn here, never copied from a real photo ---------- */
  function sun(c, x, y) { blob(c, x, y + 2, 16, 'rgba(255,214,140,0.12)'); blob(c, x, y + 2, 11, 'rgba(255,214,140,0.15)'); rect(c, '#ffd88a', x - 7, y - 3, 14, 10); rect(c, '#ffd88a', x - 5, y - 5, 10, 14); rect(c, '#fff0c0', x - 3, y - 2, 6, 6); }
  // far hills, then the hilltop she stands on: high and flat on the left, falling away on the right to the town below
  function hillY(x) { return x < 236 ? 92 + Math.round(Math.sin(x / 26) * 2) : 92 + Math.round((x - 236) * 0.5); }
  function hills(c) {
    for (var x = 0; x < 320; x++) {
      var a = 54 + Math.round(Math.sin(x / 31) * 4 + Math.sin(x / 13) * 2), b = 64 + Math.round(Math.sin(x / 19 + 1) * 3);
      rect(c, '#6a4466', x, a, 1, 180 - a); rect(c, '#4e3656', x, b, 1, 180 - b);
    }
  }
  function town(c, t) {   // her home town in the valley: roofs and lit windows
    rect(c, '#33284a', 180, 76, 140, 104);
    for (var i = 0; i < 12; i++) {
      var x = 184 + i * 11 + (i * 7) % 5, w = 8 + (i * 5) % 5, hh = 6 + (i * 3) % 7, top = 80 - hh + (i % 3);
      rect(c, '#2a2140', x, top, w, 80 - top + 60); rect(c, '#3e3058', x - 1, top - 2, w + 2, 2);
      for (var wy = top + 2; wy < 140; wy += 5) { for (var wx = x + 2; wx < x + w - 1; wx += 3) {
        var on = (wx * 5 + wy * 3 + i) % 4 === 0; if (on && !still() && (Math.floor(t / 900) + wx + wy) % 11 === 0) { on = false; }
        if (on) { rect(c, '#ffd678', wx, wy, 1, 2); } } }
    }
  }
  function hill(c) {
    for (var x = 0; x < 320; x++) {
      var y = hillY(x); rect(c, '#2f4632', x, y, 1, 180 - y); rect(c, '#4f6e42', x, y, 1, 2); rect(c, '#3c5838', x, y + 2, 1, 2);
      if ((x * 7) % 9 === 0) { rect(c, '#6a8a4c', x, y - 1, 1, 1); }
      if ((x * 13) % 17 === 0) { rect(c, '#263a2a', x, y + 6 + (x % 9), 2, 1); }
    }
  }
  function tree(c, x, base) {   // an old tree on the left: trunk, roots, a dark round crown
    rect(c, '#2a1d18', x - 1, base - 40, 10, 40); rect(c, '#3e2a20', x, base - 40, 8, 40); rect(c, '#57392a', x + 1, base - 38, 2, 34);
    rect(c, '#3e2a20', x - 4, base - 3, 16, 3);
    var B = [[-10, -64, 15], [12, -70, 14], [28, -56, 12], [-16, -48, 12], [6, -50, 14], [-2, -78, 11]];
    B.forEach(function (b) { blob(c, x + b[0], base + b[1], b[2] + 1, '#1f3324'); });
    B.forEach(function (b) { blob(c, x + b[0], base + b[1], b[2], '#2f4a34'); });
    B.forEach(function (b) { blob(c, x + b[0] - (b[2] >> 2), base + b[1] - (b[2] >> 2), b[2] >> 1, '#3e5e40'); });
  }
  function blob(c, cx, cy, r, col) { for (var dy = -r; dy <= r; dy++) { var dx = Math.round(Math.sqrt(r * r - dy * dy)); rect(c, col, cx - dx, cy + dy, dx * 2 + 1, 1); } }
  function broom(c, x, base) {   // the broom she swept with, leaning on the tree
    for (var k = 0; k < 26; k++) { rect(c, '#8a5a32', x - Math.round(k * 0.3), base - 6 - k, 1, 1); }
    rect(c, '#2a1a12', x - 2, base - 7, 6, 1); rect(c, '#c9a45a', x - 2, base - 6, 6, 5); rect(c, '#a8843e', x - 1, base - 6, 1, 5); rect(c, '#a8843e', x + 2, base - 6, 1, 5);
  }
  function grave(c, x, base, t) {   // one plain stone, no name or writing; oranges and a cup of tea in front
    rect(c, '#3a3440', x - 15, base - 4, 30, 5); rect(c, '#7c7686', x - 14, base - 3, 28, 3); rect(c, '#958fa0', x - 14, base - 3, 28, 1);
    rect(c, '#3a3440', x - 10, base - 31, 20, 28); rect(c, '#3a3440', x - 8, base - 33, 16, 2);
    rect(c, '#8a8696', x - 9, base - 30, 18, 27); rect(c, '#8a8696', x - 7, base - 32, 14, 2);
    rect(c, '#a8a4b2', x - 9, base - 30, 2, 27); rect(c, '#a8a4b2', x - 7, base - 32, 6, 1); rect(c, '#6e6a7a', x + 7, base - 30, 2, 27);
    rect(c, '#9894a4', x - 6, base - 25, 12, 15);   // a smooth face, left blank
    // the plate of oranges (three: two below, one on top) and the cup of tea, set down on the step
    rect(c, '#efe6d6', x - 13, base - 6, 14, 2); rect(c, '#b8ae9c', x - 12, base - 4, 12, 1);
    orange(c, x - 12, base - 11); orange(c, x - 6, base - 11); orange(c, x - 9, base - 15);
    rect(c, '#2a1a12', x + 4, base - 10, 7, 6); rect(c, '#f4efe4', x + 5, base - 9, 5, 4); rect(c, '#8a5a32', x + 5, base - 9, 5, 1); rect(c, '#f4efe4', x + 10, base - 8, 2, 2);
    if (!still()) { var k = Math.floor(t / 400) % 4; rect(c, 'rgba(255,255,255,0.35)', x + 6 + (k % 2), base - 12 - k, 1, 2); }   // a thread of steam
  }
  function orange(c, x, y) { rect(c, '#8a4a14', x, y + 1, 6, 4); rect(c, '#8a4a14', x + 1, y, 4, 6); rect(c, '#f08a24', x + 1, y + 1, 4, 4); rect(c, '#ffc060', x + 1, y + 1, 2, 1); rect(c, '#4f6e42', x + 2, y, 1, 1); }
  var HER = null;
  try { HER = new Image(); HER.src = 'assets/characters/char-her-walk.png'; } catch (e) { HER = null; }   // ready before the screen opens
  function her(c, x, base) {   // Chloe from the side, facing the stone (her walking sheet, row 3, first frame)
    if (!HER) { HER = new Image(); HER.src = 'assets/characters/char-her-walk.png'; }
    if (HER.complete && HER.naturalWidth) { c.drawImage(HER, 0, 128, 48, 64, x - 24, base - 62, 48, 64); }
  }
  function bedside(c) {   // the wall and table by her bed, the lamp's warm light
    sky(c, [['#4a2e44', 30], ['#5a3a50', 30], ['#684456', 40], ['#3a2418', 80]]);
    [[70, 'rgba(255,214,140,0.05)'], [52, 'rgba(255,214,140,0.06)'], [34, 'rgba(255,214,140,0.07)']].forEach(function (g) { blob(c, 40, 60, g[0], g[1]); });
    var ty = 100;   // the table top: high enough to show above the text panel on a phone
    rect(c, '#8a5a32', 0, ty, 320, 10); rect(c, '#a8743c', 0, ty, 320, 2); rect(c, '#5a3a20', 0, ty + 10, 320, 180 - ty - 10);
    for (var x = 20; x < 300; x += 8) { rect(c, '#efe3cf', x, ty + 2, 6, 6); rect(c, '#efe3cf', x + 2, ty + 8, 2, 2); }
    rect(c, '#efe3cf', 20, ty, 280, 4);
  }
  function lampAt(c, x, base) {   // the bedside lamp, as in her room
    rect(c, '#2a1a12', x - 13, base - 46, 26, 18); rect(c, '#f4d98a', x - 12, base - 45, 24, 16); rect(c, '#e8a8a8', x - 8, base - 41, 5, 5); rect(c, '#e8a8a8', x + 3, base - 41, 5, 5);
    rect(c, '#c89a4a', x - 12, base - 31, 24, 2); rect(c, '#8a6a2a', x - 1, base - 29, 3, 24); rect(c, '#2a1a12', x - 8, base - 6, 16, 6); rect(c, '#c89a4a', x - 7, base - 5, 14, 4);
  }
  function person(c, x, base, big) {   // a small pixel person from the front, arms down; big = her dad
    var hh = big ? 11 : 8, bw = big ? 16 : 11, bh = big ? 18 : 12, lh = big ? 18 : 10, top = base - lh - bh - hh;
    var hx = x + ((bw - hh) >> 1);
    rect(c, '#2a1a12', hx - 1, top - 1, hh + 2, hh + 2); rect(c, '#e8b890', hx, top, hh, hh);
    rect(c, '#2a2020', hx, top, hh, big ? 3 : 4); rect(c, '#2a2020', hx, top, 1, big ? 5 : 7); rect(c, '#2a2020', hx + hh - 1, top, 1, big ? 5 : 7);
    if (!big) { rect(c, '#2a2020', hx + hh, top + 1, 3, 2); rect(c, '#2a2020', hx + hh + 2, top + 2, 2, 6); rect(c, '#c8453c', hx + hh, top + 2, 1, 1); }
    var ey = top + (big ? 5 : 5); rect(c, '#2a1a12', hx + 2, ey, 1, 1); rect(c, '#2a1a12', hx + hh - 3, ey, 1, 1);
    rect(c, '#a8584a', hx + (hh >> 1) - 1, ey + (big ? 3 : 2), 3, 1);   // smiling
    var by = top + hh;
    rect(c, '#2a1a12', x - 1, by, bw + 2, bh + 1); rect(c, big ? '#4a78b0' : '#c8453c', x, by, bw, bh); rect(c, big ? '#6a98d0' : '#e8695d', x, by, 2, bh);
    if (big) { rect(c, '#e8b890', x - 3, by + bh - 4, 3, 4); } else { rect(c, '#e8b890', x + bw, by + bh - 4, 3, 4); }   // the outer hand
    var ly = by + bh;
    if (big) { rect(c, '#2a1a12', x + 1, ly, bw - 2, lh); rect(c, '#3a3a48', x + 2, ly, (bw >> 1) - 2, lh - 2); rect(c, '#3a3a48', x + (bw >> 1) + 1, ly, (bw >> 1) - 3, lh - 2); }
    else { rect(c, '#2a1a12', x, ly, bw, 4); rect(c, '#3c5687', x + 1, ly, bw - 2, 3); rect(c, '#e8b890', x + 2, ly + 3, 2, lh - 5); rect(c, '#e8b890', x + bw - 4, ly + 3, 2, lh - 5); }
    rect(c, '#2a1a12', x + 1, base - 2, (bw >> 1) - 1, 2); rect(c, '#2a1a12', x + (bw >> 1) + 1, base - 2, (bw >> 1) - 1, 2);
  }
  // the framed photo: a wooden frame, a cream mat, and inside a summer day on a hill, the two of them holding hands
  function portrait(c, x, y, w, hh) {
    rect(c, '#2a1a12', x - 1, y - 1, w + 2, hh + 2); rect(c, '#a8743c', x, y, w, hh); rect(c, '#d09a58', x, y, w, 2); rect(c, '#d09a58', x, y, 2, hh);
    rect(c, '#7a4e24', x, y + hh - 2, w, 2); rect(c, '#7a4e24', x + w - 2, y, 2, hh);
    var ix = x + 7, iy = y + 7, iw = w - 14, ih = hh - 14;
    rect(c, '#5a3a20', ix - 1, iy - 1, iw + 2, ih + 2); rect(c, '#f4ead6', ix, iy, iw, ih);
    var px = ix + 4, py = iy + 4, pw = iw - 8, ph = ih - 8;
    rect(c, '#9cc8e8', px, py, pw, ph); rect(c, '#bcdcef', px, py + (ph >> 1) - 10, pw, 10);
    rect(c, '#fff3c4', px + pw - 16, py + 6, 8, 8);
    var g = py + ph - 26;
    for (var k = 0; k < pw; k++) { var gy = g + Math.round(Math.sin(k / 9) * 2); rect(c, '#7fb069', px + k, gy, 1, py + ph - gy); rect(c, '#9cc87e', px + k, gy, 1, 1); }
    var base = py + ph - 8;
    person(c, px + (pw >> 1) - 20, base, true);
    person(c, px + (pw >> 1) + 4, base, false);
    var mx = px + (pw >> 1);   // his hand reaches down to hers, and they hold on
    rect(c, '#2a1a12', mx - 5, base - 24, 10, 6); rect(c, '#4a78b0', mx - 4, base - 23, 3, 4); rect(c, '#e8b890', mx - 1, base - 22, 5, 3); rect(c, '#c8453c', mx + 3, base - 21, 1, 2);
    // the photo's soft sheen and the frame's shadow on the wall
    c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(px, py, pw >> 1, ph);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + w + 1, y + 4, 4, hh - 4);
  }
  // Painted pictures (Gemini, tools/gen/jan-father-2026-12-18.json; Daniel, 18 Dec: no code-drawn pictures in January).
  // A screen whose painting has loaded shows it; until then (or if the file is missing) the code drawing above stands.
  var PAINT = { '1-before': 'assets/story/m1-before.jpg', frame: 'assets/story/photo.jpg' }, PIMG = {};
  Object.keys(PAINT).forEach(function (k) { try { var im = new Image(); im.src = PAINT[k]; PIMG[k] = im; } catch (e) {} });
  function painted(key) { var im = PIMG[key]; return im && im.complete && im.naturalWidth ? im : null; }
  ST.painted = painted;
  // One painting for every sentence (Daniel, 18 Dec: "the background needs to match the words ... one for every slide").
  // STEPS[screen][k] is the painting for sentence k+1; a screen not listed keeps its one painting. January's opening and
  // ending paintings come from tools/gen/jan-fixes-2026-12-18.json (cut by tools/cut_gen_fixes.py into assets/story/m1-<n>.jpg and m1-end-<n>.jpg):
  // add '1' and '1-end' to READY once those files are in, so a missing file never shows a broken picture.
  var READY = { '1-before': 1, '1': 1, '1-end': 1, '2-end': 1 };
  var STEPS = {
    '1-before': ['m1-before', 'm1-before', 'm1-before', 'm1-before', 'photo'],   // "a small photo of the two of them": the photo
    '1': [1, 2, 3, 4, 5, 6].map(function (n) { return 'm1-' + n; }),
    // sentence 2 keeps the coin-jar picture for now: its own painting drew Chloe with short brown hair (18 Dec)
    '1-end': [1, 1, 3, 4, 5, 6, 7, 8].map(function (n) { return 'm1-end-' + n; }),
    // February's ending looks back on the month with its own snippet paintings (Daniel, 23 Dec)
    '2-end': ['eve-10', 'eve-15', 'bargain-2', 'eve-28', 'clothes-2', 'home-2'].map(function (n) { return '../snippets/snip-m2-' + n; })
  }, SIMG = {};
  // January's load at once; a later month's only while she plays that month (Story.load), so January downloads nothing extra
  ST.load = function (month) {
    Object.keys(STEPS).forEach(function (k) {
      if (!READY[k] || parseInt(k, 10) !== month) { return; }
      STEPS[k].forEach(function (f) { if (!SIMG[f]) { try { var im = new Image(); im.src = 'assets/story/' + f + '.jpg'; SIMG[f] = im; } catch (e) {} } });
    });
  };
  ST.load(1);
  function stepPainted(key, k) { var L = READY[key] && STEPS[key], f = L && L[Math.min(k, L.length - 1)], im = f && SIMG[f]; return im && im.complete && im.naturalWidth ? im : null; }
  ST.stepPainted = stepPainted;
  function scene(m, kind) {
    // a later month's own pictures: window.STORY_SCENES (its own file, like ui/parts/story-march.js), same keys as SCENES
    var X = window.STORY_SCENES || {}, k = m + (kind ? '-' + kind : '');
    return X[k] || SCENES[k] || X[m] || SCENES[m] || function (c, t) { sky(c, [['#22284a', 60], ['#2f3a66', 60], ['#3f4f80', 60]]); stars(c, t, 20, m, 120); };
  }

  /* ---------- the screen ---------- */
  // opts.more: another story screen follows straight away, so the last button says Next, not Start
  ST.play = function (id, opts) {
    var tx = ST.text(id); if (!tx || !window.UI) { return Promise.resolve(false); }
    opts = opts || {};
    var s = S() || {}, showZh = s.lang !== 'en' && tx.zhs.some(Boolean), photo = tx.kind === 'frame' || tx.kind === 'snip';   // a snippet (ui/parts/snippets.js) shows like the photo
    // the photo's line is short and shows whole, its Chinese under it; a story screen shows one sentence at a time
    var steps = photo ? [{ en: tx.en, zh: tx.zhs.join(''), say: tx.sentences }]
      : tx.sentences.map(function (t, j) { return { en: t, zh: tx.zhs[j], say: [t] }; });
    return new Promise(function (res) {
      UI.open(true);
      var bx = document.getElementById('box'); bx.classList.add('story');
      var own = photo && (window.STORY_SCENES || {})[tx.month + '-frame'];   // a month whose room is another world draws the photo in it (April: '4-frame')
      var pk = photo ? 'frame' : tx.month + (tx.kind ? '-' + tx.kind : ''), art = opts.art ? { src: opts.art } : (!photo && stepPainted(pk, 0)) || (own ? null : painted(pk)), raf = 0, t0 = Date.now(), at = 0;
      if (art) {   // a painting: smooth scaling, cropped to fill like the drawings
        var pic = h('img', 'st-pic st-paint', null, bx); pic.src = art.src; pic.alt = ''; pic.setAttribute('aria-hidden', 'true');
      } else {
        // a drawing gets (c, time, sentence number, sentence); .big: it is made for a canvas twice as fine (ui/parts/story-april.js)
        var draw = own || (photo ? SCENES.frame : scene(tx.month, tx.kind)), fine = draw.big ? 2 : 1;
        var cv = h('canvas', 'st-pic', null, bx); cv.width = 320 * fine; cv.height = 180 * fine; cv.setAttribute('aria-hidden', 'true');
        var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
        var frame = function () { draw(c, Date.now() - t0, at, steps[at] && steps[at].en); if (!still()) { raf = requestAnimationFrame(frame); } };
        frame();
      }
      if (!photo) { h('div', 'st-tag', NAMES[(tx.month || 1) - 1], bx); }
      var skip = h('button', 'st-skip et-btn', 'Skip', bx); skip.type = 'button'; if (photo) { skip.style.display = 'none'; }
      var pnl = h('div', 'st-panel', null, bx);
      var en = h('div', 'st-en', null, pnl); en.setAttribute('aria-live', 'polite');
      var zh = null;
      if (showZh) { zh = h('div', 'st-zh', null, pnl); zh.lang = 'zh-Hans'; zh.style.fontSize = zhPx(en) + 'px'; }
      var foot = h('div', 'st-foot', null, pnl);
      var dots = h('div', 'st-dots', null, foot);
      if (!photo) { steps.forEach(function () { h('i', null, null, dots); }); }
      var next = h('button', 'st-next et-btn teal', 'Next', foot); next.type = 'button'; next.dataset.go = '1';
      var i = -1, done = false;
      // one panel size for the whole screen: lay out every sentence (and its Chinese) once and keep the tallest, so the
      // panel's top edge and the Chinese line stay put from the first sentence to the last
      function fit() {
        if (done) { return; }
        en.style.minHeight = ''; if (zh) { zh.style.minHeight = ''; zh.style.fontSize = zhPx(en) + 'px'; }
        var he = 0, hz = 0;
        steps.forEach(function (st) {
          en.textContent = st.en; he = Math.max(he, en.offsetHeight);
          if (zh) { zh.textContent = st.zh; hz = Math.max(hz, zh.offsetHeight); }
        });
        var lh = parseFloat(getComputedStyle(en).lineHeight) || 0;   // at least two lines of English on every story screen
        en.style.minHeight = Math.ceil(Math.max(he, photo ? 0 : lh * 2)) + 'px'; if (zh) { zh.style.minHeight = hz + 'px'; }
        if (i >= 0) { en.textContent = steps[i].en; if (zh) { zh.textContent = steps[i].zh; } }
      }
      function refit() { fit(); }
      window.addEventListener('resize', refit);
      try { if (document.fonts && document.fonts.ready) { document.fonts.ready.then(refit); } } catch (e) {}
      function finish() {
        if (done) { return; } done = true; cancelAnimationFrame(raf); window.removeEventListener('resize', refit);
        sayTok++; try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {}
        // story.css shows .box.story with display:block !important, so the class must go or the dark box stays over
        // the room (seen when the photo closed in her room, 18 Dec)
        bx.classList.remove('story');
        UI.close(); res(true);
      }
      // reads the step's sentences in turn; a newer step or closing the screen stops the rest
      var sayTok = 0;
      function speak(list) {
        var tok = ++sayTok;
        try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {}
        list.reduce(function (p, t, j) {
          return p.then(function () {
            if (tok !== sayTok || done || !window.Snd || !Snd.say) { return null; }
            return Promise.resolve(Snd.say(t, 'nar')).then(function () { return j < list.length - 1 ? wait(180) : null; });
          });
        }, Promise.resolve()).catch(function () {});
      }
      function show(k) {
        i = k; en.textContent = steps[k].en; if (zh) { zh.textContent = steps[k].zh; }
        if (at !== k) { at = k; t0 = Date.now(); if (frame && still()) { frame(); } }
        // the sentence's own painting, when the screen has one per sentence
        var sp = !photo && !opts.art && pic && stepPainted(pk, k); if (sp && pic.src !== sp.src) { pic.src = sp.src; }
        [].forEach.call(dots.children, function (d, j) { d.className = j < k ? 'was' : j === k ? 'now' : ''; });
        next.textContent = k === steps.length - 1 ? (photo ? 'Close' : tx.end ? 'Continue' : opts.more ? 'Next' : 'Start') : 'Next';
        speak(steps[k].say);
        if (TEST) { wait(10).then(function () { if (i === k && !done) { go(); } }); }
      }
      // A snippet (Daniel, 19 Dec): Close hides the words and shows the whole painting, with a big X at the top right
      // to leave, "this way they see both". The X carries data-go (the checks press it); Next loses it.
      var viewing = false;
      function view() {
        viewing = true; bx.classList.add('st-view'); delete next.dataset.go;
        var x = h('button', 'st-x et-btn red', 'X', bx); x.type = 'button'; x.dataset.go = '1'; x.setAttribute('aria-label', 'Close');
        x.onclick = function (ev) { ev.stopPropagation(); finish(); };
        if (TEST) { wait(10).then(function () { if (!done) { finish(); } }); }
      }
      function go() { if (i < steps.length - 1) { show(i + 1); } else if (tx.kind === 'snip' && !viewing) { view(); } else { finish(); } }
      next.onclick = function (ev) { ev.stopPropagation(); go(); };
      skip.onclick = function (ev) { ev.stopPropagation(); finish(); };
      UI.onKey = function (k) { if (k === 'e' || k === 'enter' || k === ' ' || ((viewing || tx.kind === 'frame') && (k === 'escape' || k === 'x'))) { go(); } };
      fit(); show(0);
    });
  };

  function fresh(id) {
    var s = S(); if (!s || !row(id)) { return false; }
    if (!s.story || typeof s.story !== 'object' || Array.isArray(s.story)) { s.story = {}; }
    return !s.story[id];
  }
  function once(id, opts) {
    if (!fresh(id)) { return Promise.resolve(false); }
    var s = S();
    return ST.play(id, opts).then(function (r) { s.story[id] = 1; save(); return r; });
  }
  // the opening, then (January) "Before she left": her father's grave, shown once straight after it (Daniel, 18 Dec;
  // plans/01-january/story-january-build.md, "Her father"). A save that saw the opening before this was added sees it next morning.
  ST.open = function () {
    var m = month(), b = 'story-m' + m + '-before';
    return once('story-m' + m, { more: fresh(b) }).then(function () { return once(b); });
  };
  // The framed photo by her bed: one line that follows the month (days 1-11, 12-20, a countdown on 21-24, day 25),
  // and the last one from February on. She can look at it every day. Once a month, when she has already read the day's
  // line, her next look shows frame-dad instead: her father's stories (plans/the-year.md, "Seeds"). S.story keeps which
  // lines she has read, and under frame-dad the month it last showed.
  ST.photoId = function () {
    var s = S() || {}, d = +s.day || 1, seen = (s.story && !Array.isArray(s.story) && s.story) || {};
    // a month with its own lines (frame-m<month>-d<day> rows: April): the latest one whose day has come
    var own = '', best = 0, L = (window.LINES && LINES.lines) || [];
    L.forEach(function (r) { var q = /^frame-m(\d+)-d(\d+)$/.exec(r.id || ''); if (q && +q[1] === month() && +q[2] <= d && +q[2] > best) { best = +q[2]; own = r.id; } });
    if (own) { return own; }
    var id = month() > 1 || d >= 25 ? 'frame-d25' : d >= 21 ? 'frame-d' + d : d >= 12 ? 'frame-d12' : 'frame-d1';
    return seen[id] && seen['frame-dad'] !== month() && row('frame-dad') ? 'frame-dad' : id;
  };
  ST.photo = function () {
    var id = ST.photoId(), s = S(); fresh(id);   // fresh() also makes S.story when it is missing or broken
    return ST.play(id).then(function (r) { if (r && s && s.story) { s.story[id] = id === 'frame-dad' ? month() : 1; save(); } return r; });
  };
  ST.end = function () { return once('story-m' + month() + '-end'); };
})();

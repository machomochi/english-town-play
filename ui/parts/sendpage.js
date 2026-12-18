/* Send tonight's page to Daniel (plans/research/what-makes-it-great.md, idea 3; learning-as-a-couple.md, ideas 1 and 2).
   Tonight's diary page gets a "Send" button with his face. It makes a picture of the page (day, stars, tonight's new words
   with their pictures, her line, this week's calendar row and her days played) and opens the phone's share sheet, so she
   posts it to him in WeChat. He answers as himself; the game never nags her.

   window.SendPage
     button(day, entry)   the button for tonight's page (ui/parts/diary.js puts it beside Sleep). The picture is made as
                          soon as the button is made, so a tap opens the share sheet at once (phones only allow sharing
                          straight from a tap).
     picture(day, entry)  Promise of a PNG Blob of the page
   Where sharing a picture isn't possible (the laptop, an old phone) the picture opens in a box instead: long-press or
   right-click to save it, or "Save picture" to download it. On the laptop's file:// page the browser won't let the word
   pictures into the image, so the page is drawn with the words only.
   Not yet: her save code in the same share (phone-plan-2.md, 3b and 3c; needs js/core/savecode.js first).
   Plain script, offline, no network. Needs ui/kit.js and ui/icons.js; uses life/calendar.js (DayCal) when it is loaded. */
(function () {
  'use strict';
  var W = 720, H = 960, U = 4; // the picture: 180 x 240 pixel units, each 4 px
  var INK = '#2a1a12', PAPER = '#fdf8ec', PAPER2 = '#efe3c6', WOOD = '#7a4a2a';
  var PX = '"Jersey 15","Press Start 2P",monospace', WF = '"Andika","Segoe UI",system-ui,sans-serif';
  function S() { return (window.ET && ET.S && ET.S()) || {}; }
  function D() { return window.DATA || { WORDS: {} }; }
  function his() { return (window.CONFIG && CONFIG.boyfriendName) || 'Daniel'; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }

  /* ---------- drawing helpers ---------- */
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function box(c, x, y, w, h, fill) { rect(c, x - U, y - U, w + 2 * U, h + 2 * U, INK); rect(c, x, y, w, h, fill); }
  function text(c, s, x, y, size, col, font, align) { c.font = size + 'px ' + (font || WF); c.fillStyle = col || INK; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
  function icon(c, name, x, y, s) {
    var G = window.Icons && Icons.grids, C = window.Icons && Icons.colours; if (!G || !G[name]) { return 0; }
    var g = G[name];
    for (var j = 0; j < g.length; j++) { for (var i = 0; i < g[j].length; i++) { var col = C[g[j].charAt(i)]; if (col) { rect(c, x + i * s, y + j * s, s, s, col); } } }
    return g[0].length * s;
  }
  function fit(c, s, size, max, font) { var f = size; c.font = '700 ' + f + 'px ' + (font || WF); while (f > 14 && c.measureText(s).width > max) { f -= 2; c.font = '700 ' + f + 'px ' + (font || WF); } return f; }
  function wrap(c, s, max) { var words = String(s).split(/\s+/), lines = [], line = ''; words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width > max && line) { lines.push(line); line = w; } else { line = t; } }); if (line) { lines.push(line); } return lines; }
  function plain(line) { return String(line || '').replace(/[*_[\]{}]/g, '').replace(/\s+/g, ' ').trim(); }
  function load(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  function fonts() { try { if (document.fonts && document.fonts.load) { return Promise.all([document.fonts.load('40px "Jersey 15"'), document.fonts.load('700 30px "Andika"')]).catch(function () {}); } } catch (e) {} return Promise.resolve(); }

  /* ---------- the page ---------- */
  function draw(c, day, entry, pics) {
    var s = S(), words = (entry.words || []).filter(function (id) { return D().WORDS[id]; }).slice(0, 8);
    rect(c, 0, 0, W, H, '#3a2a2e');
    for (var y = 0; y < H; y += 8 * U) { rect(c, 0, y, W, U, '#33242a'); } // wood grain behind the page
    box(c, 6 * U, 6 * U, W - 12 * U, H - 12 * U, PAPER);
    rect(c, 6 * U, 6 * U, W - 12 * U, 2 * U, PAPER2);
    // the head: Day 5 · her name and the date · stars
    text(c, 'Day ' + day, 12 * U, 17 * U, 64, INK, PX);
    var who = [s.name || '', entry.date || ''].filter(Boolean).join('  ·  ');
    if (who) { text(c, who, 12 * U, 29 * U, 26, WOOD); }
    var sw = icon(c, 'star', W - 40 * U, 11 * U, 5);
    text(c, String(entry.stars || 0), W - 40 * U + sw + 3 * U, 17 * U, 52, INK, PX);
    rect(c, 12 * U, 36 * U, W - 24 * U, U, PAPER2);
    // tonight's new words, as stickers
    text(c, 'New words · ' + words.length, 12 * U, 43 * U, 36, INK, PX);
    var cw = 36 * U, chh = 38 * U, gx = 12 * U, gy = 49 * U, per = 4, gap = (W - 24 * U - per * cw) / (per - 1);
    words.forEach(function (id, i) {
      var w = D().WORDS[id], x = gx + (i % per) * (cw + gap), y = gy + Math.floor(i / per) * (chh + 4 * U);
      box(c, x, y, cw, chh, '#fff');
      var im = pics[id];
      if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, x + (cw - 96) / 2, y + 3 * U, 96, 96); }
      else if (w.col) { box(c, x + (cw - 16 * U) / 2, y + 6 * U, 16 * U, 16 * U, w.col); }
      var f = fit(c, w.t, 30, cw - 4 * U); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.t, x + cw / 2, y + chh - 6 * U);
      if (window.Memory && Memory.mastered && Memory.mastered(id)) { icon(c, 'star', x + cw - 10 * U, y + U, 2); }
    });
    if (!words.length) { text(c, 'Tomorrow!', 12 * U, gy + 10 * U, 30, WOOD); }
    var ly = gy + Math.max(1, Math.ceil(words.length / per)) * (chh + 4 * U) + 2 * U;
    // her line tonight, in a speech bubble
    var line = plain(entry.line);
    if (line) {
      c.font = '700 34px ' + WF; var ls = wrap(c, line, W - 36 * U).slice(0, 3), bh = ls.length * 11 * U + 6 * U;
      box(c, 12 * U, ly, W - 24 * U, bh, '#fff');
      rect(c, 22 * U, ly + bh + U, 4 * U, 3 * U, INK); rect(c, 23 * U, ly + bh, 2 * U, 2 * U, '#fff');
      ls.forEach(function (l, i) { c.font = '700 34px ' + WF; c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(l, 18 * U, ly + 3 * U + i * 11 * U + 5.5 * U); });
      ly += bh + 8 * U;
    }
    // this week on her calendar
    if (window.DayCal && DayCal.week) {
      var wk = DayCal.week(), st = DayCal.state() || {}, cx = 12 * U, cwk = (W - 24 * U - 6 * 2 * U) / 7, ch = 24 * U;
      var NAMES = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      if (ly + ch + 22 * U < H - 14 * U) {
        wk.forEach(function (d, i) {
          var x = cx + i * (cwk + 2 * U);
          box(c, x, ly, cwk, ch, d.mark === 2 ? '#e4eff8' : d.future ? '#f4ecd8' : '#fffaf0');
          text(c, NAMES[i], x + 2 * U, ly + 3.5 * U, 22, '#8a7f70', PX);
          if (d.mark === 1) { icon(c, DayCal.sticker(d.key), x + (cwk - 36) / 2, ly + 8 * U, 3); }
          else if (d.mark === 2) { icon(c, 'deckchair', x + (cwk - 36) / 2, ly + 8 * U, 3); }
          if (d.today) { c.strokeStyle = INK; c.lineWidth = U; c.strokeRect(x - U / 2, ly - U / 2, cwk + U, ch + U); }
        });
        ly += ch + 8 * U;
        var iw = icon(c, 'cflower', 12 * U, ly - 1 * U, 3);
        text(c, 'Days played  ' + (st.total || 0), 12 * U + iw + 3 * U, ly + 4 * U, 32, INK, PX);
      }
    }
    // the corner
    text(c, 'EnglishTown', W - 12 * U, H - 13 * U, 26, '#b9a888', PX, 'right');
  }
  function picture(day, entry) {
    var ids = (entry.words || []).filter(function (id) { return D().WORDS[id] && !D().WORDS[id].col; }).slice(0, 8);
    return fonts().then(function () { return Promise.all(ids.map(function (id) { return load('assets/cards/card-' + id + '.png'); })); }).then(function (ims) {
      var pics = {}; ids.forEach(function (id, i) { if (ims[i]) { pics[id] = ims[i]; } });
      function make(p) {
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
        draw(c, day, entry, p);
        return new Promise(function (res, rej) { try { cv.toBlob(function (b) { if (b) { res(b); } else { rej(new Error('no picture')); } }, 'image/png'); } catch (e) { rej(e); } });
      }
      // file:// marks pictures as from another place, and the canvas then refuses to export: draw the words only
      return make(pics).catch(function () { return make({}); });
    });
  }

  /* ---------- the button ---------- */
  function shareFile(blob, day) {
    var name = 'englishtown-day-' + day + '.png', file = null;
    try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.share) {
      try { if (navigator.canShare({ files: [file] })) { return navigator.share({ files: [file], title: 'Day ' + day }).then(function () { return 'sent'; }, function (e) { return e && e.name === 'AbortError' ? 'cancel' : preview(blob, name); }); } } catch (e) {}
    }
    return Promise.resolve(preview(blob, name));
  }
  // no share sheet here: show the picture to save
  function preview(blob, name) {
    var url = URL.createObjectURL(blob), wrap = document.createElement('div'); wrap.className = 'sp-view';
    var img = document.createElement('img'); img.src = url; img.alt = 'Tonight\'s page'; wrap.appendChild(img);
    var row = document.createElement('div'); row.className = 'sp-row'; wrap.appendChild(row);
    var a = window.UIKit ? UIKit.button({ label: 'Save picture', icon: 'down', kind: 'teal' }) : document.createElement('button');
    a.addEventListener('click', function () { var l = document.createElement('a'); l.href = url; l.download = name; document.body.appendChild(l); l.click(); l.remove(); });
    var x = window.UIKit ? UIKit.button({ label: 'OK', kind: 'red' }) : document.createElement('button');
    function close() { wrap.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); window.removeEventListener('keydown', esc, true); }
    function esc(e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }
    x.addEventListener('click', close); window.addEventListener('keydown', esc, true);
    row.appendChild(a); row.appendChild(x);
    (document.getElementById('stage') || document.body).appendChild(wrap);
    return 'shown';
  }
  var CSS = '.sp-view{position:absolute;inset:0;z-index:70;background:#1c120ce6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*6)}' +
    '.sp-view img{max-height:calc(100% - var(--u,2px)*40);max-width:100%;box-shadow:0 0 0 var(--u,2px) #2a1a12}.sp-row{display:flex;gap:calc(var(--u,2px)*8)}' +
    '.et-btn.sp-send{gap:calc(var(--u,2px)*4)}.et-btn.sp-send img{width:calc(var(--u,2px)*16);height:calc(var(--u,2px)*16);image-rendering:pixelated;box-shadow:0 0 0 calc(var(--u,2px)*.5) #2a1a12}' +
    '.dy-foot{gap:calc(var(--u,2px)*8);align-items:center}';
  function css() { if (document.getElementById('sp-css')) { return; } var st = document.createElement('style'); st.id = 'sp-css'; st.textContent = CSS; document.head.appendChild(st); }
  function button(day, entry) {
    css();
    var b = window.UIKit ? UIKit.button({ label: 'Send', kind: 'teal' }) : document.createElement('button');
    b.classList.add('sp-send'); b.title = 'Send this page to ' + his();
    var face = document.createElement('img'); face.alt = ''; face.src = 'assets/characters/portrait-him.png'; b.insertBefore(face, b.firstChild);
    var ready = null, busy = false;
    function make() { ready = picture(day, entry).catch(function () { return null; }); return ready; }
    setTimeout(make, 300);
    b.addEventListener('click', function () {
      if (busy) { return; } busy = true;
      (ready || make()).then(function (blob) { if (!blob) { busy = false; return; } return shareFile(blob, day).then(function (r) { busy = false; if (r === 'sent') { b.classList.add('done'); } }); });
    });
    return b;
  }
  window.SendPage = { button: button, picture: picture };
})();

/* Text from him: a short phone chat. She builds her reply from word tiles (2 in January) and sends it.
   (The planned Sentence Builder lives here.) Playthrough: UI.answer is the tile list, placed tiles go in .tray.
   In a world with no phone (DATA.LEVEL.notes: April, Chang'an) the same turn is a paper note: folded old paper, dark ink, his red
   seal, and the water boy carries her answer (styles: .ls-note in formats.css).
   DATA.LEVEL.strips (October, 599 BC): there is no paper yet, so his note is on strips of bamboo tied with string.
   A row with another `who` than bf (October, days 13 to 29): the page of her own diary (who her), or somebody at the door with a word
   for her. The row's goal is the heading, the answer is hers as always, and `then` is in that voice. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  // The old paper under the words: drawn by code at 2 screen px a pixel, the size of the note, and again when that changes.
  function paper(el, strips) {
    var cv = document.createElement('canvas'); cv.className = 'ls-paper'; cv.setAttribute('aria-hidden', 'true'); el.insertBefore(cv, el.firstChild);
    function rnd(i, s) { var v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }
    function draw() {
      var w = Math.ceil(el.clientWidth / 2), h = Math.ceil(el.clientHeight / 2), c = cv.getContext('2d'), i, x, y, a, b, cx; if (!w || !h) { return; }
      cv.width = w; cv.height = h; cv.style.width = w * 2 + 'px'; cv.style.height = h * 2 + 'px';
      var R = function (col, p, q, ww, hh) { c.fillStyle = col; c.fillRect(Math.round(p), Math.round(q), Math.round(ww), Math.round(hh)); };
      if (strips) {   // flat bamboo strips, one under the other, and the two strings that tie them
        // no seam and no joint runs through the words: a strip is as wide as the lines written on it
        var box = el.getBoundingClientRect(), k = box.height ? el.clientHeight / box.height : 1, n = Math.max(6, Math.round(h / 15)), cut = [0];
        var ink = [].map.call(el.querySelectorAll('.ls-phead, .et-msg, .ls-tray, .tray'), function (q) { var r = q.getBoundingClientRect(); return [(r.top - box.top) * k / 2, (r.bottom - box.top) * k / 2]; }).filter(function (q) { return q[1] > q[0]; });
        ink.forEach(function (q) { [q[0] - 1, q[1] + 1].forEach(function (v) { v = Math.round(v); if (v > 5 && v < h - 5 && !ink.some(function (o) { return v > o[0] && v < o[1]; })) { cut.push(v); } }); });
        for (i = 1; i < n; i++) { y = Math.round(i * h / n); if (!ink.some(function (q) { return y > q[0] - 2 && y < q[1] + 2; })) { cut.push(y); } }
        cut.sort(function (p, q) { return p - q; }); cut = cut.filter(function (v, j) { return !j || v - cut[j - 1] > 6; }); cut.push(h);
        for (i = 0; i < cut.length - 1; i++) {
          y = cut[i]; b = cut[i + 1] - y; a = Math.round(rnd(i, 21) * 3); x = w - a - Math.round(rnd(i, 22) * 3);
          R('#5a3a20', a, y, x, b); R(['#e6cf98', '#ecd8a6', '#e2c88e'][i % 3], a + 1, y + 1, x - 2, b - 2); R('#f6e8c2', a + 1, y + 1, x - 2, 1); R('#c9a968', a + 1, y + b - 2, x - 2, 1);
          if (ink.some(function (q) { return q[0] < y + b - 2 && q[1] > y + 2; })) { continue; }
          for (cx = 0; cx < 5; cx++) { R('#d8bd80', a + 6 + rnd(i * 7 + cx, 23) * (x - 60), y + 3 + rnd(i * 7 + cx, 24) * (b - 6), 14 + rnd(i * 7 + cx, 25) * 34, 1); }
          cx = Math.round(w * (0.24 + rnd(i, 26) * 0.52)); R('#b8975a', cx, y + 1, 1, b - 2); R('#f3e2b4', cx + 1, y + 1, 1, b - 2);   // the joint of the stem
        }
        [2, w - 5].forEach(function (f) { for (i = 0; i < h; i += 3) { R('#4a2418', f - 1, i, 4, 3); R(i % 2 ? '#a8323a' : '#8c1a20', f, i, 2, 2); } });
        return;
      }
      R('#f0dfb6', 0, 0, w, h);
      for (i = 0; i < w * h / 90; i++) { R(i % 3 ? '#e6d2a2' : '#f8ebca', rnd(i, 1) * w, rnd(i, 2) * h, 2 + rnd(i, 3) * 6, 1); }   // the threads of the paper
      for (i = 0; i < 5; i++) { cx = rnd(i, 4) * w; var cy = rnd(i, 5) * h, r = Math.round(5 + rnd(i, 6) * 9); for (y = -r; y <= r; y++) { x = Math.sqrt(r * r - y * y); R('rgba(176,132,70,.10)', cx - x, cy + y, x * 2, 1); } }   // tea marks
      R('#d2b67e', 0, 0, w, 2); R('#d2b67e', 0, 0, 2, h); R('#c4a468', 0, h - 3, w, 3); R('#c4a468', w - 3, 0, 3, h);   // darker at the edges
      // folded in three across and once down: a dark line and the light it catches
      [Math.round(h / 3), Math.round(h * 2 / 3)].forEach(function (f) { R('#cdb380', 0, f, w, 1); R('#fbf2d8', 0, f + 1, w, 1); R('rgba(150,110,60,.08)', 0, f - 5, w, 5); });
      x = Math.round(w / 2); R('#d8c08c', x, 0, 1, h); R('#fbf2d8', x + 1, 0, 1, h); R('rgba(150,110,60,.06)', x - 4, 0, 4, h);
      // the worn edge: small bites taken out all round, inside a dark line
      for (i = 0; i < w; i++) { a = rnd(i >> 1, 7) > .72 ? 1 : 0; b = rnd(i >> 1, 8) > .72 ? 1 : 0; c.clearRect(i, 0, 1, a); R('#5a3a20', i, a, 1, 1); c.clearRect(i, h - b, 1, b); R('#5a3a20', i, h - b - 1, 1, 1); }
      for (i = 0; i < h; i++) { a = rnd(i >> 1, 9) > .72 ? 1 : 0; b = rnd(i >> 1, 10) > .72 ? 1 : 0; c.clearRect(0, i, a, 1); R('#5a3a20', a, i, 1, 1); c.clearRect(w - b, i, b, 1); R('#5a3a20', w - b - 1, i, 1, 1); }
    }
    draw(); requestAnimationFrame(draw); setTimeout(draw, 400);
    if (window.ResizeObserver) { new ResizeObserver(function () { requestAnimationFrame(draw); }).observe(el); }
    if (strips && window.MutationObserver) { new MutationObserver(function () { requestAnimationFrame(draw); }).observe(el, { childList: true, subtree: true }); }   // his words, then hers
  }
  // his small red seal beside what he wrote: a D cut into it, the way he scratches one in his helmet
  function seal(row) {
    var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 13; cv.height = 13; cv.className = 'ls-seal'; cv.setAttribute('aria-hidden', 'true');
    c.fillStyle = '#b3262a'; c.fillRect(0, 1, 13, 11); c.fillRect(1, 0, 11, 13); c.fillStyle = '#8c1a20'; c.fillRect(1, 12, 11, 1); c.fillRect(12, 2, 1, 9); c.fillStyle = '#f0dfb6';
    [[4, 3, 2, 7], [6, 3, 2, 1], [6, 9, 2, 1], [8, 4, 1, 5]].forEach(function (q) { c.fillRect(q[0], q[1], q[2], q[3]); });
    row.appendChild(cv);
  }
  F.register('text', function (t, ctx) {
    var by = t.who && t.who !== 'bf' && window.Speaker && Speaker.CAST[t.who] ? t.who : 'bf', other = by !== 'bf';   // October: her diary, or a word at the door
    var sc = F.screen(Object.assign({}, ctx.screen, { who: null, voice: by, name: null }, by === 'her' ? { title: 'My diary' } : other ? { title: 'At the door', icon: 'house' } : {}));
    var who = window.Speaker ? Speaker.name('bf') : 'Him';
    var want = String(t.answer || '').split('|').filter(Boolean);
    var tiles = F.shuffle(want.concat(t.options || []));
    var note = !!(window.DATA && DATA.LEVEL && DATA.LEVEL.notes);
    var phone = F.h('div', note ? 'ls-phone ls-note' : 'ls-phone et-panel', null, sc.area);
    var head = F.h('div', 'ls-phead', null, phone);
    if (!note || (other && by !== 'her')) {
      var port = F.h('span', 'et-port s', null, head);
      var pim = F.h('img', null, null, port); pim.alt = ''; pim.src = 'assets/characters/' + (other ? Speaker.head(by) : 'portrait-him') + '.png';
    }
    F.h('span', 'et-big et-grow', other ? F.plain(t.goal || Speaker.name(by)) : note ? 'A note from ' + who : who, head);
    if (note) { paper(phone, !other && !!DATA.LEVEL.strips); }
    if (window.UIKit) { head.appendChild(UIKit.soundButtons(function () { sc.replay(); }, function () { sc.replay(true); })); }
    document.getElementById('box').classList.add('phone');
    var chat = F.h('div', 'ls-chat et-chat', null, phone);
    function msg(text, me) {
      var row = F.h('div', 'et-msg' + (me ? ' me' : ''), null, chat);
      var b = F.h('span', 'et-bub', null, row);
      var bt = me ? b : F.h('span', 'ls-msg-t', null, b);
      if (window.UIKit) { UIKit.rich(bt, text); } else { bt.textContent = F.plain(text); }
      // his texts get the help language under them, like everyone who talks to her; her own never do (player review, 18 Dec)
      if (!me && window.HelpLang) { HelpLang.under(bt, typeof text === 'string' ? text : ''); }
      if (note && !me && !other) { seal(row); }
      chat.scrollTop = 1e6;
      if (!me) { // his text: if it is taller than the chat, show its start, not its end
        var cr = chat.getBoundingClientRect(), rr = row.getBoundingClientRect(), k = cr.height ? chat.offsetHeight / cr.height : 1;
        if (rr.top < cr.top) { chat.scrollTop -= Math.ceil((cr.top - rr.top) * k) + 4; }
      }
      return row;
    }
    msg(t.line);
    var comp = F.h('div', 'ls-comp', null, phone);
    var build = F.h('div', 'ls-build', null, comp);
    var tray = F.h('span', 'tray ls-tray', null, build);
    var slots = F.h('span', 'ls-slots', null, build);
    want.forEach(function () { F.h('span', 'ls-slot', null, slots); });
    var row = F.h('div', 'ls-tiles', null, comp);
    var give = note && (typeof (window.DATA && DATA.LEVEL || {}).notes === 'string' ? DATA.LEVEL.notes : 'Leave an answer'); if (other) { give = by === 'her' ? 'Write it' : 'Say it'; }   // notes: 'Give it to the water boy' (April)
    var send = window.UIKit ? UIKit.button({ label: note ? give : 'Send', icon: 'go', kind: 'red' }) : F.h('button', null, note ? give : 'Send');
    send.dataset.go = 1; send.disabled = true; send.classList.add('off');
    UI.answer = want.slice();
    var got = [], first = true;
    sc.say(t.line, { voice: by, fig: null });
    return new Promise(function (res) {
      tiles.forEach(function (tx, i) {
        var b = F.h('button', 'et-btn ls-tile', tx, row);
        b.type = 'button'; b.dataset.w = tx; b.dataset.k = i + 1;
        b.addEventListener('click', function () {
          if (got.length >= want.length || b.disabled) { return; }
          if (tx === want[got.length]) {
            got.push(tx); b.disabled = true; b.classList.add('off');
            F.h('span', 'ls-placed', tx, tray);
            slots.children[got.length - 1].classList.add('f');
            if (window.Snd) { Snd.beep('tap'); }
            if (got.length === want.length) { send.disabled = false; send.classList.remove('off'); if (note) { phone.classList.add('ready'); } }
          } else {
            first = false;
            if (window.Snd) { Snd.beep('no'); }
            b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          }
        });
      });
      var go = F.h('span', 'ls-go', null, comp);
      UI.cap(go, 'E');
      go.appendChild(send);
      function doSend() {
        if (send.disabled) { return; }
        send.disabled = true;
        var mine = want.join(' ');
        msg(mine, true);
        tray.textContent = ''; slots.style.visibility = 'hidden';
        // the word tiles are done: take them out (not just hide them) so the chat grows and his first line isn't cut off at the top
        row.style.display = 'none'; phone.classList.remove('ready');
        UI.answer = null;
        sc.her(mine).then(function () { return F.wait(400); }).then(function () {
          // on a small phone the note has no room for all three: his first words go, whole, never cut through the middle of a line
          if (t.then) { msg(t.then); if (note && chat.children.length > 2 && chat.scrollHeight > chat.clientHeight + 2) { chat.children[0].remove(); } return sc.say(t.then, { voice: by, fig: null }); }
        }).then(function () {
          // The phone has no dialogue panel, so the OK button goes where Send was: she always sees how to go on.
          return new Promise(function (r) {
            var ok = window.UIKit ? UIKit.button({ label: 'OK', icon: 'tick', kind: 'teal' }) : F.h('button', null, 'OK');
            ok.dataset.go = 1; go.replaceChild(ok, send); build.style.display = 'none';
            var done = false; function fin() { if (done) { return; } done = true; r(); }
            ok.addEventListener('click', fin); sc.onGo = fin;
            if (window.TEST) { setTimeout(fin, 15); }
          });
        }).then(function () {
          res({ ok: first, missed: first ? [] : F.wordsIn(mine) });
        });
      }
      send.addEventListener('click', doSend);
      sc.onKey = function (k) { if ((k === 'e' || k === 'enter') && !send.disabled) { doSend(); return true; } };
    });
  });
})();

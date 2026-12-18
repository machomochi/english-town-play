/* Text from him: a short phone chat. She builds her reply from word tiles (2 in January) and sends it.
   (The planned Sentence Builder lives here.) Playthrough: UI.answer is the tile list, placed tiles go in .tray. */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  F.register('text', function (t, ctx) {
    var sc = F.screen(Object.assign({}, ctx.screen, { who: null, voice: 'bf', name: null }));
    var who = window.Speaker ? Speaker.name('bf') : 'Him';
    var want = String(t.answer || '').split('|').filter(Boolean);
    var tiles = F.shuffle(want.concat(t.options || []));
    var phone = F.h('div', 'ls-phone et-panel', null, sc.area);
    var head = F.h('div', 'ls-phead', null, phone);
    var port = F.h('span', 'et-port s', null, head);
    var pim = F.h('img', null, null, port); pim.alt = ''; pim.src = 'assets/characters/portrait-him.png';
    F.h('span', 'et-big et-grow', who, head);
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
    var send = window.UIKit ? UIKit.button({ label: 'Send', icon: 'go', kind: 'red' }) : F.h('button', null, 'Send');
    send.dataset.go = 1; send.disabled = true; send.classList.add('off');
    UI.answer = want.slice();
    var got = [], first = true;
    sc.say(t.line, { voice: 'bf', fig: null });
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
            if (got.length === want.length) { send.disabled = false; send.classList.remove('off'); }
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
        row.style.display = 'none';
        UI.answer = null;
        sc.her(mine).then(function () { return F.wait(400); }).then(function () {
          if (t.then) { msg(t.then); return sc.say(t.then, { voice: 'bf', fig: null }); }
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

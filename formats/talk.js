/* Just talk (December, plans/12-december/build-notes.md, section 6): the person asks an open question and she answers in
   her own words, typed or spoken. There is nothing to pick from. The judge and the answer strip are window.FreeTalk
   (minigames/freetalk.js); loaded with December's block in levels/later.js.

   A row of curriculum/lines (format `talk`):
     line     the open question
     answer   a good sample answer (its first half is the Hint)
     options  the words a good answer could hold, | between ("#food" and phrases too: freetalk.js, spec.words)
     accept   the verb kind: past, or past|think (any of them); empty: any verb
     then     the replies, | between: knee=Ouch! That is a long scar.|carried,arms=She sounds kind.|Thank you for telling me.
              the last one, with no =, is for everything else (more of them take turns)
              help=What happened first?   how the person helps when the answer is not there yet (one or two; HELP below without it)
              idk= private= secret=       the answer to "I don't know", "I don't want to say", "It's a secret" (freetalk.js, DODGE)
     who      somebody else who stands there and asks, when it is not the place's own person
   What happens:
     - right: her line as her own bubble with the tick; one slip is given back right first ("You went to China?"), then the reply;
     - a good sentence about something else, or too short: the person asks again in a helpful way; it costs nothing;
     - no sentence in it: the person helps the way a friend does, and the hint shows a first half to finish;
     - three tries at most, then the person lets it go. The turn counts as missed only when no sentence came at all.
   Formats.talkParse(then) and Formats.talkHelps(row) give the lines a row can speak (tools/lesson-lines.js reads them). */
(function () {
  'use strict';
  var F = window.Formats; if (!F) { return; }
  var HELP = { past: ['Take your time. What happened first?', 'Who was there? What did they do?'], going: ['Take your time. What will you do first?', 'And after that?'], like: ['Tell me a little more. What do you like about it?', 'Is there one thing you like best?'],
    think: ['Take your time. What do you think?', "There's no wrong answer. What do you feel?"], any: ['Tell me a little more.', 'Take your time. How does it start?'] };
  var LET_GO = "That's okay. Tell me another day.";
  var KEYS = { help: 1, idk: 1, 'private': 1, secret: 1 };

  // "knee=Ouch!|carried,arms=She sounds kind.|Thank you." -> { say: {knee: [..], 'carried|arms': [..]}, other: [..], help: [..], dodge: {..} }
  function parse(s) {
    var o = { say: {}, other: [], help: [], dodge: {} };
    String(s || '').split('|').forEach(function (p) {
      p = p.trim(); if (!p) { return; }
      var m = /^([a-z#][a-z' ,#-]*?)\s*=\s*(.+)$/i.exec(p);
      if (!m) { o.other.push(p); return; }
      var k = m[1].toLowerCase();
      if (k === 'help') { o.help.push(m[2]); } else if (KEYS[k]) { (o.dodge[k] = o.dodge[k] || []).push(m[2]); }
      else { k = k.split(',').map(function (x) { return x.trim(); }).join('|'); (o.say[k] = o.say[k] || []).push(m[2]); }
    });
    return o;
  }
  function verbs(t) { var a = t.accept || []; return a.length ? a : ['any']; }
  function helps(t, T) { if (T.help.length) { return T.help; } var v = verbs(t).filter(function (x) { return HELP[x]; })[0]; return HELP[v || 'any']; }
  F.talkParse = parse;
  F.talkHelps = function (t) { return helps(t, parse(t.then)); };
  F.TALK_LET_GO = LET_GO;

  if (typeof document === 'undefined') { return; }   // the voice list reads the lines above in node
  if (!document.getElementById('ls-talk-css')) {
    var st = document.createElement('style'); st.id = 'ls-talk-css';
    // the strip stands where her answers always stand: above the panel, beside the person who asks
    st.textContent = '.box.lesson>.ft-strip:not(.up){left:calc(var(--u)*12);right:auto;transform:none;animation:none;bottom:var(--talk-b,calc(var(--u)*96));width:min(calc(100% - var(--u)*34 - var(--sp-bust,150px)),calc(var(--u)*430))}' +
      '.box.lesson>.ft-strip:not(.up).no{animation:ls-talk-no .36s steps(6,end) 1}@keyframes ls-talk-no{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}' +
      '.box.lesson>.ls-opts.ls-talk{bottom:var(--talk-b,calc(var(--u)*96))}.box.lesson>.ls-opts.ls-talk .ls-reply>.et-bub{white-space:normal;text-align:left;line-height:1.2}' +
      '@media (prefers-reduced-motion:reduce){.box.lesson>.ft-strip:not(.up).no{animation:none}}';
    document.head.appendChild(st);
  }

  F.register('talk', function (t, ctx) {
    var FT = window.FreeTalk, scr = Object.assign({}, ctx.screen), box = document.getElementById('box');
    // somebody else stands there and asks (every row can name them)
    if (t.who && t.who !== 'nar' && t.who !== scr.who && window.Speaker && Speaker.CAST[t.who]) { scr.who = scr.voice = t.who; scr.title = Speaker.name(t.who) || scr.title; }
    var name = (window.Speaker && scr.who && Speaker.name(scr.who)) || 'them', goal = t.goal || 'Tell {name} in your own words.';
    scr.goal = F.fill(goal.replace(/\{name\}/g, name), {}); scr.goalPic = null;
    var sc = F.screen(scr), ask = F.fill(t.line, {}), T = parse(t.then), H = helps(t, T);
    if (!FT || !FT.ask) { return Promise.resolve(sc.say(ask)).then(function () { return sc.cont('OK!'); }).then(function () { return { ok: true, missed: [] }; }); }
    var spec = { verb: verbs(t), words: t.options || [], sample: [F.plain(t.answer)] }, words = [], tries = 0, off = 0, bub = null;

    function room() {   // just above the panel, clear of the name tab that sticks out of it
      if (!sc.panel.isConnected) { window.removeEventListener('resize', room); return; }
      box.style.setProperty('--talk-b', Math.round(box.offsetHeight - sc.panel.offsetTop + 12) + 'px');
    }
    room(); requestAnimationFrame(room); setTimeout(room, 350); window.addEventListener('resize', room);

    // her own words, as her bubble
    function mine(text, ok) {
      if (bub) { bub.remove(); }
      box.classList.add('ls-has-list');
      bub = F.h('div', 'ls-opts k-reply ls-list ls-recall ls-recall-done ls-talk', null, box);
      var me = F.h('div', 'ls-reply ls-recall-me' + (ok ? ' ok' : ''), null, bub);
      F.h('span', null, text, F.h('span', 'et-bub', null, me));
      if (ok) { me.appendChild(F.icon('tick', 1, 'et-mark')); }
      bub.style.maxWidth = 'calc(100% - var(--u)*34 - var(--sp-bust,150px))';
    }
    // the words she used that the memory knows (the listed ones that are words of the curriculum)
    function ids(hits) { var W = DATA.WORDS || {}, out = []; hits.forEach(function (x) { x = String(x).toLowerCase(); Object.keys(W).some(function (id) { if (id === x || String(W[id].t || '').toLowerCase() === x) { out.push(id); return true; } return false; }); }); return out; }

    function turn(line, keep) {
      sc.say(line);
      UI.write = spec.sample[0]; UI.answer = spec.sample[0];
      return FT.ask({ parent: box, question: F.plain(line), spec: spec, samples: spec.sample.slice(), keep: keep, onHear: function () { sc.replay(); }, onHint: function () { ctx.hints = (ctx.hints || 0) + 1; hinted(); } }).then(function (o) {
        UI.write = null;
        if (o.how === 'closed' && !box.contains(sc.panel)) { return new Promise(function () {}); }   // she left: nothing goes on
        var r = o.r || FT.judge(o.text, spec);
        if (r.ok || (r.why === 'offtopic' && off > 0) || (r.why === 'noreason')) { return good(o.text, r); }
        tries++;
        if (r.why === 'offtopic') { off++; }
        if (r.why === 'noverb' || r.why === 'empty') { words.push(0); }
        mine(o.text, false);
        if (window.Snd) { Snd.beep('tap'); }
        if (tries >= 3) { return letGo(); }
        sc.react(r.why === 'noverb' ? 'oops' : 'happy');
        var h = r.why === 'short' && tries === 1 && !T.help.length ? 'Tell me a little more.' : H[Math.min(tries - 1, H.length - 1)];
        return F.wait(900).then(function () {
          if (bub) { bub.remove(); bub = null; box.classList.remove('ls-has-list'); }
          var p = turn(h, true);
          if (r.why === 'noverb') { FT.hint(); }   // how it could start, for her to finish
          return p;
        });
      });
    }
    // the hint is used once a try: a check (and she) goes on writing after it
    function hinted() { var b = box.querySelector('.ft-strip [data-hint]'); if (b) { delete b.dataset.hint; b.disabled = true; b.style.opacity = '.5'; } }
    function good(text, r) {
      mine(text, true);
      if (window.Snd) { Snd.beep('ok'); }
      if (window.Memory && Memory.result) { ids(r.hits || []).forEach(function (id) { Memory.result(id, true); }); }
      sc.react('happy', tries === 0 ? 'heart' : null);
      var o = { who: sc.o.voice, name: name, ask: F.plain(ask), spec: spec, r: r, say: T.say, other: T.other.length ? T.other : ['Thank you for telling me.'], dodge: Object.assign({}, FT.DODGE, T.dodge), recast: false, ai: window.TEST ? false : undefined };
      return F.wait(500).then(function () { return r.slip && r.slip.say && !r.dodge ? Promise.resolve(sc.say(r.slip.say)).then(function () { return F.wait(250); }) : null; })
        .then(function () { return FT.reply(text, o); }).then(function (line) { return sc.say(F.fill(line, {})); })
        .then(function () { return sc.cont('OK!'); })
        .then(function () { return { ok: true, missed: [] }; });
    }
    function letGo() {
      sc.react('happy');
      return F.wait(700).then(function () { return sc.say(LET_GO); }).then(function () { return sc.cont('OK!'); })
        .then(function () { return { ok: words.length < 2, missed: [] }; });
    }
    return turn(ask, false);
  });
})();

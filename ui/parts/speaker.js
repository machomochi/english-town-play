/* The talking character: whoever speaks stands large beside the dialogue panel and the quiz screens.
   Rules: plans/ui-spec.md, "Talking character, quiz and town labels". Plan: plans/dialogue-plan.md.

   window.Speaker
     who(voice, name)          -> cast id ('ben', 'bf', 'cat' ...) or '' for the narrator
     name(id)                  -> the name on the tab ('Ben', 'Daniel' ...)
     figure(id)                -> {el, talk(promise), react('happy'|'oops'), emote('heart'|'star'|'tune'|'bang')}
     say(fig, text, voice, slow) -> Snd.say, with the mouth moving (or the portrait bobbing) until the voice ends
   It also gives UI.say (js/games.js) its new look: the dialogue panel with the speaker standing on it,
   the name tab under the speaker, emotes in place of emoji pictures, narrator icons for lines with no person.

   Art: the still portraits (assets/characters/portrait-<art>.png, 96x96) show at 3x and bob while talking.
   When a talking bust strip exists (bust-<art>.png: one row of 6 square frames: neutral, blink, mouth half,
   mouth open, happy, oops) add its art name to BUSTS and the mouth and blink go live. Nothing else changes.

   Load order: after js/games.js (window.UI) and before js/alive.js (which wraps UI.say for auto-next).
   All text goes in with textContent. Offline, no modules. */
(function () {
  'use strict';
  var UI = window.UI;
  if (!UI) { return; }
  var TEST = !!window.TEST;
  var STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var ART = 'assets/characters/';
  // Art names with a talking strip bust-<art>.png: 6 frames of 144x144 (neutral, blink, mouth half, mouth open, happy, oops).
  var BUSTS = ['her', 'him', 'companion', 'barista', 'waiter', 'nurse', 'driver', 'clerk', 'boutique-owner'];
  // The soft talk portraits (Daniel, 16 Dec: Francis's soft look, our cast): soft-<art>.png, one row of 6 frames of
  // 256x256 in the same order. Used first when the art has one; the bust strip stays as the fallback.
  var SOFT = ['her', 'him', 'barista', 'nurse', 'clerk', 'boutique-owner', 'driver', 'grandma', 'companion', 'may'];
  // Each speaker's colour: the name tab and the bar at the left of the paper panel.
  var COLOUR = { her: '#c8453c', bf: '#2f4a7a', ben: '#8a5a34', amy: '#3f9c86', may: '#d9822b', coco: '#c75a8c', wong: '#b23a3a', mrslee: '#8a6bb0', cat: '#b88a2e' };
  var ART_COLOUR = { grandma: '#8a6bb0', companion: '#b88a2e' };
  function colour(id) { var c = CAST[id] || {}; return COLOUR[id] || ART_COLOUR[c.art] || '#7a5a3a'; }

  // Who is who. voice = the key in the voice manifest. art = the file name part.
  var CAST = {
    ben:  { name: 'Ben', art: 'barista' },
    coco: { name: 'Coco', art: 'boutique-owner' },
    amy:  { name: 'Amy', art: 'nurse' },
    wong: { name: 'Uncle Wong', art: 'driver', face: 'wong' },   // his master sheet's face, like in town (22 Dec); the soft strip drew someone else
    may:  { name: 'May', art: 'may' },        // a woman, like her voice (Daniel, 18 Dec); 'clerk' is Mr Lau's look now
    bf:   { name: null, art: 'him' },          // name from CONFIG.boyfriendName
    cat:  { name: '', art: 'companion' },      // the cat has no name tab
    her:  { name: null, art: 'her' }           // name from UIKit.config.herName (still open)
  };
  // Old calls pass an emoji as the picture. People get a small pixel emote instead; narrator lines get an icon.
  var EMOTE = { '❤️': 'heart', '❤': 'heart', '♥': 'heart', '💕': 'heart', '🌟': 'star', '⭐': 'star', '👍': 'star', '👋': 'tune', '🙋': 'tune', '👀': 'bang', '❗': 'bang' };
  var NARR = { '🌞': 'sun', '☀️': 'sun', '🌙': 'moon', '😴': 'moon', '🔒': 'lock', '🏆': 'star', '🌟': 'star', '⭐': 'star', '👍': 'star', '🥱': 'clock', '😵': 'heartE', '📱': 'phone', '🏠': 'house', '❤️': 'heart', '♥': 'heart' };

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } return e; }
  function icon(name, s, cls) { return window.Icons ? Icons.el(name, s || 2, cls) : h('span', cls, ''); }
  function nice(s) { return UI.nice ? UI.nice(s) : String(s || ''); }

  function who(voice, name) {
    if (voice && CAST[voice]) { return voice; }
    var n = String(name || '').toLowerCase();
    if (!n) { return ''; }
    for (var id in CAST) { if (displayName(id).toLowerCase() === n) { return id; } }
    return '';
  }
  function displayName(id) {
    var c = CAST[id]; if (!c) { return ''; }
    if (id === 'bf') { return nice((window.CONFIG && CONFIG.boyfriendName) || 'Him'); }
    if (id === 'her') { return (window.UIKit && UIKit.config.herName) || ''; }
    return c.name;
  }

  /* ---------- the big character ---------- */
  var live = [];   // figures with running timers, cleaned when they leave the page
  function figure(id) {
    var c = CAST[id] || {}, L = window.DATA && DATA.LEVEL, own = L && L.heads && L.heads[id];
    if (own && /\/|^portrait-/.test(own)) { own = null; }   // a small face with a folder or a kind in its name (April's) is for the lists only (head, below): on the talk screen they keep their own talking picture
    if (own) { c = Object.assign({}, c, { face: own }); }   // a month in another world with painted faces of its own (May)
    var el = h('div', 'sp-who');
    el.setAttribute('aria-hidden', 'true');
    el.dataset.who = id;
    var fig = h('div', 'sp-fig');
    // another world's people (tools/costume.py; js/core/actors.js Actors.world): their own talking sprite, close up, in that
    // world's clothes; Chloe and Daniel too while their month dresses them (DATA.LEVEL.costume)
    var A = window.Actors, cos = own ? null : A && A.costume && A.costume(id === 'bf' ? 'him' : id === 'her' ? 'her' : '') || (!c.face && A && A.WHO && A.WHO[c.art] && A.WHO[c.art].world ? c.art : null);
    // face: a town person's painted face (assets/characters/face-<face>.png), still, the same face as on their mini-game
    // card; it wins over the art's strip, so Mrs Yip never talks with Coco's face (Daniel, 18 Dec: names, faces and sprites match).
    var soft = !c.face && SOFT.indexOf(c.art) >= 0, strip = soft || (!c.face && BUSTS.indexOf(c.art) >= 0);
    // a month may have her and him in all six looks as well (LEVEL.looks, May: tools/draft/bianjing/moods.py)
    var six = !!(own && L.looks && L.looks.indexOf(id) >= 0);
    if (six) { strip = soft = true; fig.classList.add('strip', 'soft'); fig.style.backgroundImage = 'url("' + ART + 'soft-' + own + '.png")'; }
    else if (cos) { strip = true; soft = false; fig.classList.add('strip', 'cos'); fig.style.backgroundImage = 'url("' + ART + 'char-' + cos + '-talk.png")'; }
    else if (c.face) { var fimg = h('img'); fimg.alt = ''; fimg.draggable = false; fimg.src = ART + 'face-' + c.face + '.png'; fimg.style.imageRendering = 'auto'; fig.appendChild(fimg); }
    else if (strip) { fig.classList.add('strip'); if (soft) { fig.classList.add('soft'); } fig.style.backgroundImage = 'url("' + ART + (soft ? 'soft-' : 'bust-') + c.art + '.png")'; }
    else if (c.art) { var img = h('img'); img.alt = ''; img.draggable = false; img.onerror = function () { img.remove(); }; img.src = ART + 'portrait-' + c.art + '.png'; fig.appendChild(img); }   // (no portrait of that sprite, like Tom's: the name alone, never a broken picture)
    var emo = h('div', 'sp-emote');
    el.appendChild(emo); el.appendChild(fig);
    var f = { el: el, id: id, strip: strip, talking: 0, mood: 0, base: 0, timer: null, blinkAt: 0 };
    if (six && L.low && L.low(id)) { f.mood = f.base = 5; }   // the days after a fight: a sad face to start from, and a small smile at most
    function frame(n) { if (cos) { fig.style.backgroundPosition = (((n > 3 ? 0 : n) * 48 + 6) / 1.56) + '% ' + (A.WHO[cos].up || 0) / .28 + '%'; } else if (strip) { fig.style.backgroundPosition = (n * 20) + '% 0'; } }
    f.frame = frame;
    // Mouth while the voice plays: closed, half, open, half at about 7 frames a second. Still art: a 2-unit bob.
    f.talk = function (p) {
      if (TEST) { return p; }
      var tok = {}; f.talking = tok;
      var seq = [0, 2, 3, 2], i = 0;
      clearInterval(f.timer);
      f.timer = setInterval(function () {
        if (!el.isConnected) { stop(); return; }
        i++;
        if (strip && !f.base) { frame(f.mood || seq[i % 4]); }
        else if (!STILL) { el.classList.toggle('up', i % 2 === 1); }
      }, 143);
      function stop() { if (f.talking !== tok) { return; } f.talking = 0; clearInterval(f.timer); f.timer = null; el.classList.remove('up'); frame(f.mood || 0); }
      Promise.resolve(p).then(stop, stop);
      return p;
    };
    // Happy: face, one small hop. Oops: face, a small head shake. Back to neutral after a moment.
    f.react = function (kind) {
      if (TEST) { return; }
      f.mood = kind === 'happy' ? (f.base ? 0 : 4) : kind === 'oops' ? 5 : f.base;
      frame(f.mood);
      if (!STILL) { el.classList.remove('hop', 'shake'); void el.offsetWidth; el.classList.add(kind === 'happy' ? 'hop' : 'shake'); }
      setTimeout(function () { f.mood = f.base; if (!f.talking || f.base) { frame(f.base); } el.classList.remove('hop', 'shake'); }, 1100);
    };
    f.emote = function (name) {
      if (!name) { return; }
      emo.textContent = '';
      emo.appendChild(icon(name, 3));
      emo.classList.remove('on'); void emo.offsetWidth; emo.classList.add('on');
      clearTimeout(f.emoT);
      f.emoT = setTimeout(function () { emo.classList.remove('on'); }, TEST ? 30 : 1600);
    };
    // Blink every few seconds (strip art only).
    if (strip && !TEST) {
      var bt = setInterval(function () {
        if (!el.isConnected) { clearInterval(bt); return; }
        if (f.talking || f.mood) { return; }
        frame(1); setTimeout(function () { if (!f.talking && !f.mood) { frame(0); } }, 130);
      }, 3200 + Math.floor(Math.random() * 1800));
    }
    frame(f.base);
    live.push(f);
    return f;
  }

  function say(f, text, voice, slow) {
    var plain = String(text == null ? '' : text).replace(/\*/g, '');
    if (!/[a-z]/i.test(plain)) { return Promise.resolve(); }
    var p = window.Snd ? Snd.say(plain, voice, slow) : Promise.resolve();
    if (f) { f.talk(p); }
    return p;
  }

  /* ---------- the world dims behind a speaker ---------- */
  var stage = document.getElementById('stage'), box = document.getElementById('box');
  var dimmer = null;
  function dim(on) {
    if (!stage) { return; }
    if (!dimmer) { dimmer = h('div', 'sp-dimmer'); stage.insertBefore(dimmer, box); }
    stage.classList.toggle('sp-dim', !!on);
  }
  // The minimap (3/4 view thread) and word tags hide while any panel is open.
  var oldOpen = UI.open, oldClose = UI.close;
  UI.open = function (full) { var r = oldOpen.apply(UI, arguments); if (stage) { stage.classList.add('et-panel-open'); stage.classList.remove('sp-dim'); } return r; };
  UI.close = function () { if (stage) { stage.classList.remove('et-panel-open', 'sp-dim'); } return oldClose.apply(UI, arguments); };

  /* ---------- a word's picture: the pixel card through UI.pic, so every screen shows the same art ---------- */
  var picWord = null;
  // Words where a picture adds nothing (Daniel, 15 Dec: "There is NOT needed to be an emoji for hello"):
  // no picture box in the dialogue box, no card in a lesson intro.
  var NOPIC = { hello: 1, please: 1, thankyou: 1, yes: 1, no: 1, bye: 1, sorry: 1 };
  function wordFromEmoji(e) {
    var W = window.DATA && DATA.WORDS; if (!W || !e) { return ''; }
    if (!picWord) { picWord = {}; for (var id in W) { if (W[id].p) { picWord[W[id].p] = id; } } }
    return picWord[e] || '';
  }

  // "Very good!" with ★★☆ -> star icons, not text characters.
  function starLine(t) { return /^[★☆\s]+$/.test(t) && /[★☆]/.test(t); }

  /* ---------- UI.say: one line from a person or the game, then E / click to go on ---------- */
  UI.say = function (name, text, voice, pic) {
    return new Promise(function (res) {
      UI.open(false);
      box.classList.add('talk');
      box.style.display = 'flex';
      text = String(text == null ? '' : text);
      var id = who(voice, name);
      var picS = String(pic || '');
      var emote = EMOTE[picS] || (picS.charAt(0) === '♥' ? 'heart' : '');
      var f = null;
      if (id && CAST[id] && CAST[id].art) {
        var stand = h('div', 'sp-stand');
        f = figure(id);
        stand.appendChild(f.el);
        box.appendChild(stand);
        box.classList.add('has-who');
        var tn = displayName(id);
        box.style.setProperty('--sp-c', colour(id));
        if (tn) { box.appendChild(h('span', 'sp-tab', tn)); }
        dim(true);
      } else if (name) {
        box.appendChild(h('span', 'sp-tab left', nice(name)));
      }
      // Picture box at the left: a narrator icon, or the card of a word the line is about.
      var w = wordFromEmoji(picS);
      if (w && NOPIC[w]) { w = ''; picS = ''; }
      if (w) {
        var pb = h('span', 'sp-picbox');
        UI.pic(w, false, pb);
        box.appendChild(pb);
      } else if (!f && (NARR[picS] || emote)) {
        var nb = h('span', 'sp-picbox');
        nb.appendChild(icon(NARR[picS] || emote, 4));
        box.appendChild(nb);
      }
      var line = h('div', 'sp-line et-line');
      line.setAttribute('aria-live', 'polite');
      if (starLine(text)) {
        line.classList.add('stars');
        text.replace(/\s/g, '').split('').forEach(function (ch) { line.appendChild(icon(ch === '★' ? 'star' : 'starE', 3)); });
      } else if (window.UIKit) { UIKit.rich(line, text); } else { line.textContent = text; }
      if (!starLine(text) && text.length <= 14 && text.split(/\s+/).length <= 3) { line.classList.add('one'); }
      box.appendChild(line);
      // the help language under the line (ui/parts/helplang.js): a text column so it sits under the English
      if (window.HelpLang && !starLine(text) && HelpLang.text(text)) { var col = h('div', 'sp-col'); box.insertBefore(col, line); col.appendChild(line); HelpLang.under(line, text); }
      var side = h('div', 'sp-side');
      var plain = text.replace(/\*/g, '');
      var speakable = /[a-z]/i.test(plain);
      if (speakable && window.UIKit) {
        side.appendChild(UIKit.soundButtons(function () { say(f, plain, voice); }, function () { say(f, plain, voice, true); }));
      }
      var more = h('div', 'more sp-more');
      UI.cap(more, 'E');
      if (window.Icons) { more.appendChild(Icons.el('down', 1, 'et-cur')); }
      side.appendChild(more);
      box.appendChild(side);

      if (f && emote) { f.emote(emote); }
      say(f, plain, voice);
      var gone = false;
      function go() { if (gone) { return; } gone = true; box.style.removeProperty('--sp-c'); UI.close(); res(); }
      setTimeout(function () { if (!gone) { box.onclick = function (e) { if (!e.target.closest('button')) { go(); } }; } }, 0);
      UI.onKey = function (k) {
        if (k === 'e' || k === 'enter' || k === ' ') { go(); return true; }
        if (k === 'r') { say(f, plain, voice); return true; }
      };
      if (TEST) { setTimeout(go, 10); }
    });
  };

  // The small face beside a name (Today's mission, the word book, the bag, the diary): the picture's name in assets/characters.
  // A month in another world gives its own with DATA.LEVEL.heads, voice to face file: { fong: 'bj-sun' } is face-bj-sun.png.
  // A name with a folder or a kind in it is used as it stands ('../april/face-feng', 'portrait-waiter').
  function head(id) {
    var c = CAST[id], H = window.DATA && DATA.LEVEL && DATA.LEVEL.heads, own = H && H[id];
    return own ? (/\/|^portrait-/.test(own) ? own : 'face-' + own) : !c ? '' : c.face ? 'face-' + c.face : c.art ? 'portrait-' + c.art : '';
  }
  window.Speaker = { CAST: CAST, head: head, BUSTS: BUSTS, SOFT: SOFT, colour: colour, EMOTE: EMOTE, who: who, name: displayName, figure: figure, say: say, dim: dim, wordFromEmoji: wordFromEmoji, NOPIC: NOPIC };
})();

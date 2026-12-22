/* His evening: "Pick Daniel up" (plans/pickup-plan.md, Daniel 16 Dec). The last mission of every day.

   After the day's three visits he waits at one fixed place that fits the story (D.PICKUP in the month's level file,
   the standing points in the place file's `wait` map). She walks there, and a short snippet plays in English and
   Chinese: what she sees (caption), his line, her reply (mic first, like every talk scene), his closing line.
   On most nights she then carries him home. On the cold nights (`alone`) he leaves; on the sad ones (`sad`) a short
   sad picture holds first (her alone under the street lamp, the pickup-alone caption), and she walks home slowly.
   In bed on a night alone, the night's own caption (night-d<day> rows) shows in place of his "Good night!".

   The lines: curriculum/lines.csv rows with shop 'pickup' (pickup-d<day>, pickup-alone, night-d<day>), built into
   window.LINES. Their Chinese: curriculum/goals-zh.csv (window.GOALS_ZH), hidden when she chose English.

   window.PickUp
     on()            the live month has a D.PICKUP table (else main.js keeps the old "he comes to her")
     entry(day)      {at, with, alone, sad, inside, hold, sleep} for that day
     row(day)        the day's pickup-d row; night(day) the night-d row
     spot(S, G)      where he stands tonight: {scene, x, y} in map units (scene is 'out' only in his place)
     quest(S)        the night's mission, or null to keep main.js's own
     play(day)       the snippet screen -> Promise
     bed(day)        the caption in bed on a night alone -> Promise (null when there is none)
     slow(S)         she walks home slowly (a sad night, after the snippet)
     people(G)       the keeper standing beside him tonight, for the street drawing
     under(c, G)     what he holds or sits by (tea, a letter, chess, two bowls ...), feet-sorted, code-drawn
     caption(id)     {en, zh} of a row, for the diary
   Plain script, textContent only, no network. ?test=1: UI.answer, data-w and data-go as every lesson screen. */
(function () {
  'use strict';
  var TEST = !!window.TEST;
  var PU = {};
  window.PickUp = PU;
  function D() { return window.DATA || {}; }
  function month() { return (D().LEVEL && D().LEVEL.month) || 1; }
  function table() { var t = D().PICKUP; return t && (t.month || 1) === month() ? t : null; }
  function lines() { return (window.LINES && LINES.lines) || []; }
  function plain(s) { return String(s == null ? '' : s).replace(/\*/g, ''); }
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function name() { var n = (window.CONFIG && CONFIG.boyfriendName) || 'Daniel'; return window.UI && UI.nice ? UI.nice(n) : n; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST ? Math.min(ms, 20) : ms); }); }

  PU.on = function () { return !!table(); };
  PU.entry = function (day) { var t = table(); return (t && t[day]) || null; };
  function find(fmt, day) { var m = month(); for (var i = 0; i < lines().length; i++) { var r = lines()[i]; if (r.shop === 'pickup' && r.format === fmt && r.month === m && +r.day === +day) { return r; } } return null; }
  PU.row = function (day) { return find('pickup', day); };
  PU.night = function (day) { return find('night', day); };
  // the lamp picture's line: tonight's own (alone-dN, player review 17 Dec: the same card every night felt copy-pasted), else the month's
  PU.aloneRow = function (day) { var m = month(), own = day && find('alone', day); if (own) { return own; } return lines().filter(function (r) { return r.id === 'pickup-alone' && r.month === m; })[0] || lines().filter(function (r) { return r.id === 'pickup-alone'; })[0] || null; };

  // The Chinese of an English sentence, or '' when she chose English (her first-run choice, S.lang / <html data-lang>).
  function zh(en) {
    var Z = window.GOALS_ZH, S = window.ET && ET.S ? ET.S() : {};
    if (!Z || !en || S.lang === 'en' || document.documentElement.getAttribute('data-lang') === 'en') { return ''; }
    return Z[plain(en).trim()] || '';
  }
  PU.zh = zh;
  // The pixel font is drawn 12 px tall: a size where one font pixel is a whole number of screen pixels, near the
  // wanted size (as formats.js does for the objective). small: the diary's line. On a tablet (phone mode, unit 1.5) it grows
  // with the unit, as the English beside it does (text check, 17 Dec: 18 px Chinese under 25 px English).
  // ref: the English line it sits under; the Chinese is kept at its size (player review, 17 Dec: tiny on the tablet).
  PU.zhPx = function (small, ref) {
    var dpr = window.devicePixelRatio || 1, u = (window.UIKit && UIKit.unit) || 2, phone = document.body.classList.contains('phone');
    var want = phone ? Math.max(small ? 14 : 17, u * (small ? 11 : 15)) : u * (small ? 11 : 13), best = 12 / dpr, off = 9;
    if (ref) { var f = parseFloat(getComputedStyle(ref).fontSize) || 0; if (f > want) { want = f; } }
    for (var k = 1; k <= 8; k++) { var px = k * 12 / dpr, o = Math.abs(px - want) / want; if (px >= 11.9 && o <= off + 1e-6) { off = o; best = px; } }
    return Math.max(best, 12);
  };
  PU.caption = function (id) {
    var r = lines().filter(function (x) { return x.id === id; })[0];
    return r ? { en: plain(r.goal), zh: zh(r.goal) } : null;
  };

  /* ---------- where he stands ---------- */
  // The place file's wait map: {id: {where, tx, ty, with: {tx, ty}}} (where: "the pier", for the mission). Unknown ids fall back to a building's door or a spot.
  // the place he waits in: the night's own `place`, else the month table's `place` (February: 'market-lane'), else Old Town
  function place(day) {
    var t = table() || {}, e = (day && PU.entry(day)) || {}, id = e.place || t.place || 'old-town';
    return window.Places && Places.get ? Places.get(id) : null;
  }
  function waitPoint(at, day) {
    var p = place(day); if (!p) { return null; }
    var w = p.wait && p.wait[at]; if (w) { return w; }
    var b = (p.B || []).filter(function (x) { return x.id === at; })[0]; if (b) { return { tx: b.dx + 1, ty: b.dy }; }
    var s = (p.spots || []).filter(function (x) { return x.id === at; })[0]; if (s) { return { tx: s.x + ((s.w || 1) >> 1), ty: s.y + (s.h || 1) }; }
    return null;
  }
  // nearest tile she can walk on, so he never stands inside a wall or the sea
  function free(x, y) {
    if (!window.World || !World.free) { return { x: x, y: y }; }
    for (var r = 0; r <= 3; r++) {
      for (var dy = -r; dy <= r; dy++) { for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) { continue; }
        var X = x + dx * 16, Y = y + dy * 16;
        try { if (World.free('out', X, Y)) { return { x: X, y: Y }; } } catch (e) { return { x: x, y: y }; }
      } }
    }
    return { x: x, y: y };
  }
  PU.spot = function (S, G) {
    var e = PU.entry(S.day), w = e && waitPoint(e.at, S.day); if (!w) { return null; }
    var p = place(S.day), pid = p ? p.id : 'old-town', at = free(w.tx * 16 + 8, w.ty * 16 + 12);
    var o = { x: at.x, y: at.y, day: S.day, place: pid };
    // he is only in the street of his own place (the minibus can take her elsewhere in later months)
    Object.defineProperty(o, 'scene', { enumerable: true, get: function () { return !window.ET || !ET.G || (ET.G.place || 'old-town') === pid ? 'out' : 'away'; } });
    if (e.with && w.with) { o.keeper = { who: keeperArt(e.with), x: w.with.tx * 16 + 8, y: w.with.ty * 16 + 14 }; }
    return o;
  };
  // the street sprite of each person who can stand with him (js/core/actors.js)
  var KEEPER = { ben: 'barista', coco: 'boutique-owner', bo: 'waiter', lau: 'passer-lee', fong: 'grandma', wong: 'driver', mother: 'grandma' };
  // a keeper with no entry above uses the street art of the shop whose voice matches (February's places carry `art`)
  function keeperArt(v) { if (KEEPER[v]) { return KEEPER[v]; } var S = D().SHOPS || {}; for (var k in S) { if (S[k] && S[k].voice === v && S[k].art) { return S[k].art; } } return v; }
  // the talking figure on the snippet screen, when the speaker kit has one (ui/parts/speaker.js CAST)
  var CAST = { ben: 'ben', coco: 'coco', wong: 'wong' };

  PU.people = function (G) {
    var b = G && G.bf; if (!b || b.scene !== G.scene || !b.keeper) { return []; }
    var k = b.keeper; return [{ who: k.who, x: k.x, y: k.y, dir: k.x < b.x ? 'right' : 'left', seed: 11 }];
  };
  PU.done = function (S) { return !!S && S.pickDone === S.day; };
  PU.slow = function (S) { var e = S && S.phase === 'nap' && PU.done(S) && PU.entry(S.day); return !!(e && e.sad); };

  /* ---------- the mission ---------- */
  PU.quest = function (S) {
    if (!PU.on() || S.phase !== 'nap' || S.carry) { return null; }
    if (PU.done(S)) { return { text: 'Go home. Time to sleep.', pic: '🌙', target: 'home', say: 'Go home. Time to sleep.' }; }
    var t = 'Pick ' + name() + ' up', w = PU.where(S.day);
    return { text: w ? t + ' at ' + w : t, pic: '❤️', target: 'bf', say: t + '.' };
  };
  // where he waits tonight, as the mission says it ("the pier", "your door"): the wait entry's `where`, else the
  // building's or spot's name (player review, 17 Dec: she had to open the map to find him)
  PU.where = function (day) {
    var e = PU.entry(day), p = e && place(day); if (!p) { return ''; }
    var w = p.wait && p.wait[e.at]; if (w && w.where) { return w.where; }
    var b = (p.B || []).concat(p.spots || []).filter(function (x) { return x.id === e.at; })[0];
    return b && b.name ? 'the ' + String(b.name).toLowerCase() : '';
  };

  /* ---------- small things he holds or sits by, code-drawn in map units (feet-sorted with everyone) ---------- */
  function R(c, x, y, w, hh, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, hh); }
  var INK = '#2b2b2b';
  var HOLD = {
    tea: function (c, x, y) { [0, 5].forEach(function (d) { R(c, x + d - 1, y - 1, 5, 6, INK); R(c, x + d, y, 3, 4, '#fafafa'); R(c, x + d, y, 3, 1, '#c08a4e'); }); },
    letter: function (c, x, y) { R(c, x - 1, y - 1, 8, 6, INK); R(c, x, y, 6, 4, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#d8d0c0'); R(c, x + 4, y, 2, 1, '#ce2e32'); },
    takeaway: function (c, x, y) { R(c, x - 1, y - 2, 8, 8, INK); R(c, x, y - 1, 6, 6, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#ce2e32'); R(c, x + 2, y - 4, 2, 2, INK); },
    phone: function (c, x, y) { R(c, x, y - 12, 4, 7, INK); R(c, x + 1, y - 11, 2, 4, '#85aacc'); },
    paper: function (c, x, y) { R(c, x, y - 14, 4, 8, INK); R(c, x + 1, y - 13, 2, 6, '#ce2e32'); },
    bag: function (c, x, y) { R(c, x - 1, y - 1, 8, 8, INK); R(c, x, y, 6, 6, '#fafafa'); R(c, x + 2, y + 1, 2, 4, '#3aa66a'); R(c, x + 1, y + 2, 4, 2, '#3aa66a'); R(c, x + 1, y - 3, 4, 2, INK); },
    rice: function (c, x, y) { R(c, x - 2, y - 4, 10, 11, INK); R(c, x - 1, y - 3, 8, 9, '#e8d8b0'); R(c, x + 1, y, 4, 3, '#ce2e32'); R(c, x - 1, y - 3, 8, 1, '#c8b890'); },
    bowls: function (c, x, y) { [0, 7].forEach(function (d) { R(c, x + d - 1, y - 1, 7, 5, INK); R(c, x + d, y, 5, 3, '#fafafa'); R(c, x + d, y, 5, 1, '#c08a4e'); R(c, x + d + 1, y + 3, 3, 1, '#ce2e32'); }); },
    napkin: function (c, x, y) { R(c, x - 1, y - 1, 8, 7, INK); R(c, x, y, 6, 5, '#fafafa'); R(c, x + 1, y + 1, 4, 1, '#85aacc'); R(c, x + 1, y + 3, 3, 1, '#85aacc'); },
    cone: function (c, x, y) { R(c, x, y - 4, 6, 5, INK); R(c, x + 1, y - 3, 4, 3, '#f4a6c0'); R(c, x, y + 1, 6, 2, INK); R(c, x + 1, y + 1, 4, 1, '#d9a35b'); R(c, x + 1, y + 3, 4, 2, INK); R(c, x + 2, y + 3, 2, 1, '#d9a35b'); R(c, x + 2, y + 5, 2, 2, INK); },
    ricecooker: function (c, x, y) { var t = TEST ? 0 : Math.floor(performance.now() / 400) % 3; R(c, x - 2, y, 10, 8, INK); R(c, x - 1, y + 1, 8, 6, '#fafafa'); R(c, x - 1, y + 1, 8, 2, '#c9ccd2'); R(c, x + 2, y + 4, 2, 1, '#ce2e32'); R(c, x + 1 + t, y - 3 - t, 2, 2, '#9a9a9a'); R(c, x + 3 - t, y - 6 - t, 2, 2, '#bdbdbd'); },
    book: function (c, x, y) { R(c, x - 1, y - 1, 10, 7, INK); R(c, x, y, 4, 5, '#fafafa'); R(c, x + 5, y, 3, 5, '#fafafa'); R(c, x + 4, y, 1, 5, '#3a5fa8'); R(c, x + 1, y + 1, 2, 1, '#888888'); R(c, x + 1, y + 3, 2, 1, '#888888'); R(c, x + 6, y + 1, 1, 1, '#ce2e32'); }
  };
  // a low table beside him: the chess board (Banyan Square) or two bowls, one untouched (Uncle Bo's)
  function table2(c, x, y, top) {
    R(c, x - 9, y - 11, 18, 10, INK); R(c, x - 8, y - 10, 16, 3, '#c08a4e'); R(c, x - 7, y - 7, 2, 6, '#8a4a32'); R(c, x + 5, y - 7, 2, 6, '#8a4a32');
    if (top === 'chess') { for (var i = 0; i < 4; i++) { for (var j = 0; j < 2; j++) { if ((i + j) % 2) { R(c, x - 6 + i * 3, y - 14 + j * 2, 3, 2, INK); } else { R(c, x - 6 + i * 3, y - 14 + j * 2, 3, 2, '#fbf0d6'); } } } R(c, x - 7, y - 15, 14, 1, INK); R(c, x - 2, y - 17, 1, 3, '#ce2e32'); R(c, x + 3, y - 17, 1, 3, INK); }
    else { HOLD.bowls(c, x - 7, y - 15); R(c, x + 1, y - 18, 1, 3, '#d8d0c0'); R(c, x + 3, y - 19, 1, 4, '#d8d0c0'); }
  }
  PU.under = function (c, G) {
    var b = G && G.bf; if (!b || b.scene !== G.scene || !window.View) { return; }
    var e = PU.entry(b.day) || {}, x = b.x, y = b.y;
    if (e.prop) { View.queue(y + 3, function (cc) { table2(cc, x + (b.keeper && b.keeper.x < x ? -14 : 14), y + 3, e.prop); }); }
    // what he holds is in the hand on the side he faces, at half size (realism review #18: a big box on his back, and
    // on day 8 a red one over the back of his head). He faces her (main.js draws him 'left' when she is to his left).
    if (e.hold && HOLD[e.hold]) {
      var P = window.ET && ET.P, side = P && P.x < x ? -1 : 1;
      View.queue(y + 1, function (cc) { cc.save(); cc.translate(Math.round(x + side * 6) - (side < 0 ? 3 : 0), y - 11); cc.scale(0.5, 0.5); HOLD[e.hold](cc, 0, 0); cc.restore(); });
    }
    if (e.sleep) { var t = Math.floor(performance.now() / 500) % 3; View.queue(y + 2, function (cc) { cc.fillStyle = '#fafafa'; cc.font = '8px "Press Start 2P",monospace'; cc.textAlign = 'left'; cc.textBaseline = 'alphabetic'; cc.fillText('z', x + 7, y - 44 - t * 3); if (t) { cc.fillText('z', x + 12, y - 52 - t * 2); } }); }
  };

  /* ---------- the snippet screen ---------- */
  // The caption: in the objective strip's place at the top centre, English with the Chinese under it.
  function capt(sc, en, z) {
    var c = sc.puCap; c.textContent = '';
    h('span', 'pu-en', plain(en), c);
    if (z) { var s = h('span', 'pu-zh', z, c); s.lang = 'zh-Hans'; s.style.fontSize = PU.zhPx() + 'px'; }
  }
  // Keep the caption clear of the place bar, her reply list and the hear-again buttons on every screen size: it may grow
  // to the left over free room, and steps its text down (never under 12 px) when it still reaches the buttons.
  function fitCap(sc) {
    var c = sc.puCap, box = document.getElementById('box');
    if (!c || !c.isConnected || c.style.display === 'none') { return; }
    var b = box.getBoundingClientRect(), k = box.offsetHeight ? b.height / box.offsetHeight : 1;
    var r = function (sel) { var e = box.querySelector(sel); return e && e.offsetHeight ? e.getBoundingClientRect() : null; };
    var top = r('.ls-top'), list = r('.ls-opts'), snd = r('.ls-snd') || r('.ls-stand'), right = b.right - 8 * k;
    var left = Math.max(top ? top.right : b.left, list ? list.right : b.left) + 10 * k, low = snd ? snd.top - 6 * k : b.bottom;
    c.style.maxWidth = Math.max(160, Math.min((right - left) / k, box.offsetWidth * 0.6)) + 'px';
    var en = c.querySelector('.pu-en'), z = c.querySelector('.pu-zh');
    en.style.fontSize = ''; if (z) { z.style.fontSize = PU.zhPx() + 'px'; }
    var fs = parseFloat(getComputedStyle(en).fontSize) || 14, n = 0;
    while (c.getBoundingClientRect().bottom > low && n++ < 12) {
      if (fs > 12.5) { fs -= 1; en.style.fontSize = fs + 'px'; continue; }
      var zp = z && parseFloat(z.style.fontSize), dpr = window.devicePixelRatio || 1, nx = zp && Math.ceil(zp * dpr / 12 - 1) * 12 / dpr;
      if (z && nx >= 11.9) { z.style.fontSize = nx + 'px'; continue; }
      break;
    }
  }
  function fitLater(sc) { var f = function () { fitCap(sc); }; requestAnimationFrame(f); setTimeout(f, 400); setTimeout(f, 900); }
  // the Chinese under the line in the dialogue panel
  function lineZh(sc, en) {
    var z = zh(en), px = PU.zhPx(false, sc.lineEl), el = sc.puZh; el.textContent = z; el.style.display = z ? '' : 'none'; el.style.fontSize = px + 'px';
    // text check, 17 Dec: a long line (night 25, "...所以......买了Bo叔叔的面。两碗。") wrapped onto two lines, split "所/以" and
    // pushed the panel up over her reply list; a line that wraps takes the next whole pixel size down instead
    if (z && el.offsetHeight > px * 1.25 * 1.5) { var sm = PU.zhPx(true); if (sm < px) { el.style.fontSize = sm + 'px'; } }
  }
  PU.play = function (day) {
    var F = window.Formats, r = PU.row(day), e = PU.entry(day) || {};
    if (!F || !r || !window.UI) { return window.UI ? UI.say(name(), "Let's go home!", 'bf', '❤️') : Promise.resolve(); }
    var sc = F.screen({ who: 'bf', voice: 'bf', title: 'Tonight', icon: 'heart' });
    var box = document.getElementById('box');
    box.classList.add('pickup');
    sc.puCap = h('div', 'pu-cap et-panel', null, box);
    sc.puZh = h('div', 'pu-line-zh', null, sc.lineEl.parentNode); sc.puZh.lang = 'zh-Hans'; sc.puZh.style.display = 'none';
    if (e.with && CAST[e.with] && window.Speaker) {   // the keeper in the scene stands beside him and says nothing
      var w = h('div', 'ls-stand pu-with', null, box); w.appendChild(Speaker.figure(CAST[e.with]).el);
    }
    capt(sc, r.goal, zh(r.goal));
    sc.show('');
    fitLater(sc);
    var onResize = function () { if (!sc.puCap.isConnected) { window.removeEventListener('resize', onResize); return; } fitLater(sc); };
    window.addEventListener('resize', onResize);
    var opts = F.shuffle([{ key: plain(r.answer), text: r.answer, ok: true }].concat((r.options || []).slice(0, 2).map(function (s) { return { key: plain(s), text: s, ok: false }; })));
    return wait(1400).then(function () {
      lineZh(sc, r.line);
      return sc.say(r.line);
    }).then(function () {
      var ch = F.choose(sc, opts, { kind: 'reply', hint: false, recall: false, accept: r.accept, ctx: {}, onWrong: function () { sc.react('oops'); return sc.say('Sorry?', { keep: true }); } });
      fitLater(sc);   // her reply list is on screen now: keep the caption clear of it
      return ch;
    }).then(function () {
      return sc.her(r.answer);
    }).then(function () {
      sc.react(e.alone ? 'oops' : 'happy', e.alone ? null : 'heart');
      if (!r.then) { return null; }
      lineZh(sc, r.then);
      return sc.say(r.then);
    }).then(function () {
      if (!e.sad) { return sc.cont(e.alone ? 'OK' : "Let's go home!", 'next'); }
      if (window.Snippets && Snippets.nightDue(day)) { return sc.cont('OK', 'next'); }   // tonight's painting follows (snippets.js), so no street lamp card
      return sad(sc, box, day, e);
    }).then(function () { if (window.Speaker) { Speaker.dim(false); } return { alone: !!e.alone, sad: !!e.sad }; });
  };
  // The sad picture on the cold nights: he goes, she stands alone under the street lamp, head down.
  // After it the evening goes straight to her bedroom (main.js pickUp): the card already says how she got home.
  function sad(sc, box, day, e) {
    var a = PU.aloneRow(day);
    box.classList.add('pu-sad');
    if (sc.fig && sc.fig.el) { sc.fig.el.classList.add('pu-gone'); }
    box.querySelectorAll('.pu-with').forEach(function (x) { x.classList.add('pu-gone'); });
    var lamp = h('div', 'pu-lamp', null, box); h('i', 'pu-post', null, lamp); h('i', 'pu-head', null, lamp); h('i', 'pu-light', null, lamp);
    // her, head down: the figure's worried face held (frame 5), in the lamp's light
    if (window.Speaker && Speaker.figure) { var her = Speaker.figure('her'); her.el.classList.add('pu-her'); her.mood = 5; if (her.frame) { her.frame(5); } lamp.appendChild(her.el); }
    if (sc.tab) { sc.tab.style.visibility = 'hidden'; }
    box.querySelectorAll('.ls-opts').forEach(function (x) { x.remove(); });
    box.classList.remove('ls-has-list');
    var en = a ? plain(a.goal) : 'She goes home alone tonight.';
    sc.puCap.style.display = 'none';   // the caption moves into the panel, under the picture
    sc.show(en); lineZh(sc, en);
    return wait(600).then(function () { return sc.say(en, { voice: 'nar', fig: null }); }).then(function () { return sc.cont(e && e.at === 'home' ? 'Go in' : 'Go home', 'next'); });
  }

  /* ---------- in bed on a night alone: the night's caption, one pillow empty ---------- */
  PU.bed = function (day) {
    var F = window.Formats, r = PU.night(day);
    if (!F || !r) { return null; }
    var sc = F.screen({ title: 'Tonight', icon: 'moon' });
    var box = document.getElementById('box'); box.classList.add('pickup', 'pu-night');
    // the dark room with one pillow empty is the picture; the caption is the panel's line, with its Chinese under it
    sc.puZh = h('div', 'pu-line-zh', null, sc.lineEl.parentNode); sc.puZh.lang = 'zh-Hans';
    sc.show(plain(r.goal)); lineZh(sc, r.goal);
    return wait(500).then(function () { return sc.say(plain(r.goal), { voice: 'nar', fig: null }); })
      .then(function () { return sc.cont('Good night', 'next'); })
      .then(function () { if (window.Speaker) { Speaker.dim(false); } });
  };
})();

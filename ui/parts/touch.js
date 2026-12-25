/* EnglishTown on a phone: touch controls (plans/phone-plan.md).
   Phone mode is on for touch screens (pointer: coarse) or with ?phone=1 in the address (for checks on the laptop);
   ?phone=0 turns it off. Off, this file does nothing, so the laptop game is unchanged.
   On: a "Tap to play" screen first (it unlocks sound and asks for full screen), a "turn your phone" screen in portrait,
   a floating joystick (touch anywhere on the street or in a room and slide), one round action button,
   tap anywhere to go on with a line, and touch controls for the four action mini-games
   (they get made-up key presses, so minigames.js keeps one input path).
   Loaded before js/main.js: main.js waits for window.PhoneGate before the day starts. */
(function () {
  'use strict';
  var q = location.search;
  var PHONE = /[?&]phone=1/.test(q) || (!/[?&]phone=0/.test(q) && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches));
  window.PHONE = PHONE;
  if (!PHONE) { return; }

  var $ = function (id) { return document.getElementById(id); };
  document.documentElement.classList.add('phone');
  document.body.classList.add('phone');
  var stage = $('stage'), box = $('box');
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  function icon(el, name, scale) { if (window.Icons) { try { el.appendChild(Icons.el(name, scale || 3)); return el; } catch (e) {} } return el; }

  /* ---------- the game picture: the laptop's view, inside the part of the screen the notch leaves free ----------
     The stage (world and interface together) keeps the laptop's 16:9 shape and is as big as fits between the notch
     and the screen's other side, centred, so she sees exactly what the laptop shows: nothing is cropped or zoomed in,
     and nothing can sit under the notch. The dark strips left and right are where the notch and the round corners are.
     Fingers in those strips still work the joystick (the listeners are on .wrap, which covers the whole screen).
     The interface unit is a whole number of screen pixels (1 CSS px on an iPhone), so pixel text and borders stay crisp,
     and the interface takes the same share of the picture as on the laptop. */
  var cv = $('cv'), wrap = stage.parentNode;
  var probe = h('div', 'ph-safe', null, document.body);
  function safe() {
    var cs = getComputedStyle(probe), n = function (v) { return parseFloat(v) || 0; };
    return { l: n(cs.paddingLeft), r: n(cs.paddingRight), t: n(cs.paddingTop), b: n(cs.paddingBottom) };
  }
  var MINH = 372;
  /* The street, edge to edge (Daniel, 19 Dec: "can't it be full immersive experience?"). On a phone wider than 16:9,
     while she is on the street and no mini-game runs, the world canvas spans the whole screen, under the notch too,
     and simply shows more street left and right (View.resize: nothing is stretched). The stage, which holds every
     button and panel, fills the safe area, so nothing she taps sits under the notch. Rooms and mini-games keep the
     16:9 picture with the wooden frame, because their paintings end at the walls. */
  function wideWanted() {
    var e = window.ET; if (!e || !e.G || e.G.scene !== 'out') { return false; }
    var a = window.MiniGames && MiniGames.active && MiniGames.active(); return !(a && !a.dead);
  }
  // a mini-game that draws the whole screen itself (Barista Rush: rt.view, minigames.js fitView) gets a stage as big as the
  // screen, under the notch too; it keeps what she reads and taps inside PHONE_VIEW.safe and draws its own round buttons
  function fullWanted() { var a = window.MiniGames && MiniGames.active && MiniGames.active(); return !!(a && !a.dead && a.view); }
  var wideOn = false, wideFit = false, fullOn = false;
  function layout() {
    var sw = wrap.clientWidth || window.innerWidth, sh = wrap.clientHeight || window.innerHeight; if (!sw || !sh) { return; }
    var s = safe(), aw = Math.max(160, sw - s.l - s.r), ah = Math.max(90, sh - s.t);
    var w = Math.floor(Math.min(aw, ah * 16 / 9)), hh = Math.round(w * 9 / 16), left = s.l + (aw - w) / 2;   // centred on the phone (Daniel, 19 Dec)
    wideFit = sw > ah * 16 / 9 + 8;
    var wide = wideWanted() && wideFit;
    if (wide) { w = Math.floor(aw); hh = Math.floor(ah); left = s.l; }
    fullOn = fullWanted(); if (fullOn) { w = sw; hh = sh; left = 0; }
    wideOn = wide; document.body.classList.toggle('ph-wide', wide);
    stage.style.left = Math.round(left) + 'px'; stage.style.top = (fullOn ? 0 : Math.round(s.t + (ah - hh) / 2)) + 'px';
    // Short screens (an Android 360 px tall, or a browser with its bars showing): the interface needs about 372 px of
    // height with its phone-size buttons and text, so the stage is laid out at that height and the whole picture is
    // scaled down to fit (QA, 16 Dec: below that the mission's OK button and the Chinese objective were hidden).
    var K = hh < MINH ? hh / MINH : 1, lw = Math.round(w / K), lh = Math.round(hh / K);
    stage.style.width = lw + 'px'; stage.style.height = lh + 'px';
    // wide: the canvas reaches past the stage to both edges of the screen; its buffer gets the screen's shape
    if (wide) { cv.style.left = Math.round(-left / K) + 'px'; cv.style.width = Math.round(sw / K) + 'px'; cv.style.right = 'auto'; }
    else { cv.style.left = cv.style.width = cv.style.right = ''; }
    if (window.View && View.resize) { View.resize(wide ? 360 * sw / hh : 640); }
    stage.style.transformOrigin = '0 0'; stage.style.transform = K < 1 ? 'scale(' + K + ')' : '';
    // the least size of a button in stage units: 35 px of real screen, however small the picture is (QA, 23 Dec)
    stage.style.setProperty('--tap', Math.ceil(35 / K) + 'px');
    var uw = Math.min(lw, lh * 16 / 9);   // the interface keeps the size it has in the 16:9 picture, wide or not
    var dpr = window.devicePixelRatio || 1, k = Math.floor(uw * dpr / 640 + 0.001), u = k >= 1 ? k / dpr : uw / 640;
    // whole screen pixels keep the pixel text crisp, but never at the price of text a quarter smaller than it should be
    if (u < 0.85 * uw / 640) { u = uw / 640; }
    stage.style.setProperty('--u', u + 'px');
    if (window.UIKit && UIKit.jersey) {
      stage.style.setProperty('--et-px-key', UIKit.jersey(u * 13, dpr) + 'px');
      stage.style.setProperty('--et-px-btn', UIKit.jersey(u * 16, dpr) + 'px');
      stage.style.setProperty('--et-px-big', UIKit.jersey(u * 20, dpr) + 'px');
      stage.style.setProperty('--et-px-title', UIKit.jersey(u * 20, dpr) + 'px');
    }
    if (window.UIKit) { UIKit.unit = u; }
    window.PHONE_VIEW = { x: stage.offsetLeft, y: stage.offsetTop, w: w, h: hh, u: u * K, k: K, safe: s };
  }
  layout();
  if (window.ResizeObserver) { new ResizeObserver(function () { requestAnimationFrame(layout); }).observe(wrap); new ResizeObserver(function () { requestAnimationFrame(layout); }).observe(stage); }
  window.addEventListener('resize', function () { setTimeout(layout, 50); });
  // turning the phone round (notch from left to right) keeps the same size, so no resize: lay out again anyway
  window.addEventListener('orientationchange', function () { setTimeout(layout, 120); });
  try { if (screen.orientation && screen.orientation.addEventListener) { screen.orientation.addEventListener('change', function () { setTimeout(layout, 120); }); } } catch (e) {}
  window.addEventListener('orientationchange', function () { setTimeout(layout, 300); });

  /* ---------- see more of the world ----------
     The street and room zoom (World.ZOOM, Rooms.zoomCap) are set in js/core/world.js and js/core/rooms.js, the same on
     every device. Don't set them here: this file only runs on phones, so the laptop would miss it (plans/known-bugs.md #14). */

  /* ---------- sound: phones only play sound after a tap ---------- */
  function unlock() {
    try { if (window.Snd && Snd.unlock) { Snd.unlock(); } } catch (e) {}
    try { if (window.MiniGames && MiniGames.Sound && MiniGames.Sound.init) { MiniGames.Sound.init(); } } catch (e) {}
    // iPhone ring switch on silent: as 'playback', voices and beeps both still play (plan 2, step 5a).
    // Not while the microphone listens (hear.js sets it back afterwards).
    try { if (navigator.audioSession && !(window.Hear && Hear.busy && Hear.busy()) && navigator.audioSession.type !== 'playback') { navigator.audioSession.type = 'playback'; } } catch (e) {}
  }
  // The screen stays on while she plays (plan 2, step 5d), asked again when she comes back to the game.
  var wake = null;
  function stayAwake() { try { if (navigator.wakeLock && !wake && !document.hidden) { navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {}); } } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !document.querySelector('.ph-start')) { stayAwake(); } });
  // Every lifted finger counts as a tap the browser trusts: keep the sound woken (phones suspend it in the background).
  window.addEventListener('pointerup', unlock, true);
  window.addEventListener('touchend', unlock, true);

  /* ---------- turn your phone ---------- */
  var rot = h('div', 'ph-rotate', null, document.body);
  var rp = h('div', 'ph-rotate-phone', null, rot); h('div', 'ph-rotate-screen', null, rp);
  h('div', 'ph-rotate-text', 'Turn your phone', rot);
  // Rotation lock on (very common): the page never turns. A picture of the lock button in Control Centre shows the fix.
  var lockRow = h('div', 'ph-rotate-lock', null, rot);
  lockRow.innerHTML = '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="#2b2b2b" stroke-width="2"><path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M17.5 3.5V7.5H13.5"/><rect x="9" y="11" width="6" height="5" rx="1" fill="#2b2b2b"/><path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11"/></svg>';
  h('div', 'ph-rotate-sub', 'Still stuck? Swipe down from the top right corner and tap this to turn it off.', rot);
  // a tablet only sees this in a narrow split screen, where turning doesn't help: ask for a wider window instead
  try { if (Math.min(screen.width, screen.height) >= 600) { rot.classList.add('tab'); rot.querySelector('.ph-rotate-text').textContent = 'Make this window wider'; } } catch (e) {}

  /* ---------- tap to play ---------- */
  var gateDone;
  window.PhoneGate = new Promise(function (res) { gateDone = res; });
  var start = h('div', 'ph-start', null, document.body);
  h('div', 'ph-title', 'English Town', start);
  var play = h('button', 'ph-play', 'Play', start); play.type = 'button'; play.id = 'ph-play';
  h('div', 'ph-sub', 'Sound on, please', start);
  play.addEventListener('click', function () {
    unlock();
    var d = document.documentElement, fs = d.requestFullscreen || d.webkitRequestFullscreen;
    if (fs && !window.TEST) {
      try {
        var p = fs.call(d, { navigationUI: 'hide' });
        if (p && p.then) { p.then(function () { try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} }).catch(function () {}); }
      } catch (e) {}
    }
    start.remove();
    stayAwake();
    stage.focus();
    gateDone();
  });

  /* ---------- coming back after a call or a WeChat message (plan 2, step 5b) ----------
     Leaving: the voice stops (the mini-game's clock already stops, because the phone stops drawing).
     Back in a mini-game: it waits, frozen, under a "Tap to go on" card, so a round isn't lost while she finds her place;
     the tap also wakes the sound again. */
  var away = h('div', 'ph-away', null, document.body); h('div', 'ph-away-t', 'Tap to go on', away); var awayRt = null, awayScale = 1;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {} return; }
    // a mini-game shows its own pause card ("Go on", "Stop") when she comes back (plans/ui-spec.md, Controls row 9)
    var rt = mini(); if (rt && rt.pause) { rt.pause(true); }
  });
  away.addEventListener('click', function (ev) {
    ev.stopPropagation(); unlock();
    if (awayRt && !awayRt.dead) { awayRt.timeScale = awayScale; awayRt.last = performance.now(); } awayRt = null; away.classList.remove('on');
  });

  /* ---------- helpers for the game state ---------- */
  var ET = function () { return window.ET || null; };
  // A mini-game can be started by main.js or by a lesson scene (formats/), so ask MiniGames itself whether one is running.
  function mini() { if (!window.MiniGames || !MiniGames.active) { return null; } var a = MiniGames.active(); return a && !a.dead ? a : null; }
  function walking() { var e = ET(); return !!e && !UI.isOpen && !e.G.busy && !e.G.mini && !mini(); }
  function key(k, down) {
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true });
    window.dispatchEvent(ev);
  }
  function press(k) { key(k, true); setTimeout(function () { key(k, false); }, 60); }
  // a mini-game action by name: window.Input when it is loaded (the running round listens there), else its key
  function mAction(a, down) {
    if (window.Input && Input.down) { if (down === undefined) { Input.press(a); } else { Input.down(a, down); } return; }
    var k = { up: 'w', down: 's', left: 'a', right: 'd', use: 'e', hear: 'r', hint: 'h', pause: 'p' }[a];
    if (down === undefined) { press(k); } else { key(k, down); }
  }
  function onControl(t) { return !!(t && t.closest && t.closest('button, input, select, textarea, a, label, .ph-ctl, .mission-note, .tools, .hud, .minimap')); }

  /* ---------- the floating joystick ---------- */
  var stick = h('div', 'ph-stick ph-ctl', null, wrap), knob = h('div', 'ph-knob', null, stick);
  var S = { id: null, x: 0, y: 0, dirs: {}, mode: '' };
  var R = 44, DEAD = 10;
  function dirsOf(dx, dy) {
    var d = {}, m = Math.hypot(dx, dy);
    if (m < DEAD) { return d; }
    var ax = dx / m, ay = dy / m;
    if (ax > 0.38) { d.r = 1; } if (ax < -0.38) { d.l = 1; }
    if (ay > 0.38) { d.d = 1; } if (ay < -0.38) { d.u = 1; }
    return d;
  }
  var KEY = { u: 'w', d: 's', l: 'a', r: 'd' };
  function setDirs(d) {
    var e = ET();
    if (S.mode === 'walk' && e && e.keys) { ['u', 'd', 'l', 'r'].forEach(function (k) { e.keys[k] = !!d[k]; }); }
    if (S.mode === 'mini') {
      // the joystick presses named directions (window.Input), not letters (Controls row 26)
      ['u', 'd', 'l', 'r'].forEach(function (k) {
        var a = { u: 'up', d: 'down', l: 'left', r: 'right' }[k];
        if (d[k] && !S.dirs[k]) { mAction(a, true); }
        if (!d[k] && S.dirs[k]) { mAction(a, false); }
      });
    }
    S.dirs = d;
    ['u', 'd', 'l', 'r'].forEach(function (k) { if (arw && arw[k]) { arw[k].classList.toggle('lit', !!d[k]); } });
  }
  // Fixed joystick (Daniel, 16 Dec, from Francis's version): it always sits in the same place, low on the left of the
  // picture, and only a finger on it drives her. A tap anywhere else walks her there (thumbs.js).
  stick.classList.add('fixed'); stick.style.pointerEvents = 'auto';
  var arw = {};   // four arrows round the rim (Francis's pad); the ones she is pushing light up
  ['u', 'r', 'd', 'l'].forEach(function (k) { arw[k] = h('span', 'ph-arw ' + k, null, stick); });
  stick.insertBefore(knob, null);
  function stickHome() {
    var v = window.PHONE_VIEW, R2 = (stick.offsetWidth || 112) / 2; if (!v) { return [80, 200]; }
    var keep = 24, x = v.x + R2 + 14, y = Math.min(v.y + v.h - R2 - 12, (wrap.clientHeight || window.innerHeight) - keep - R2 - 4);
    return [Math.round(x), Math.round(y)];
  }
  function stickShow() { var hm = stickHome(); stick.style.left = hm[0] + 'px'; stick.style.top = hm[1] + 'px'; }
  // A game with its own taps (Barista Rush, Card Table, Hopscotch: game.onTap) needs no joystick. Every runner has a tap()
  // method, so the test is the game's onTap, not rt.tap (with rt.tap the joystick never showed in any mini-game).
  // in a mini-game the joystick shows for the games that move with it (rt.controls(): 'walk' or 'slide'), never by game name
  function stickWanted() { var rt = mini(); return walking() || !!(rt && rt.state === 'play' && !rt.paused && ctl(rt) !== 'tap' && ctl(rt) !== 'four'); }
  function ctl(rt) { return rt && rt.controls ? rt.controls() : 'walk'; }
  stick.addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    if (S.id !== null) { stickEnd(); }
    if (walking()) { stickStart(e, 'walk'); stickMove(e); } else if (mini()) { stickStart(e, 'mini'); stickMove(e); }
  });
  function stickStart(e, mode) {
    S.id = e.pointerId; S.mode = mode;
    var r = wrap.getBoundingClientRect(), hm = stickHome();
    S.x = r.left + hm[0]; S.y = r.top + hm[1];
    knob.style.transform = 'translate(-50%,-50%)';
    stick.classList.add('on', 'held');
    try { wrap.setPointerCapture(e.pointerId); } catch (x) {}
  }
  function stickMove(e) {
    var dx = e.clientX - S.x, dy = e.clientY - S.y, m = Math.hypot(dx, dy), RR = Math.max(R, (stick.offsetWidth || 104) * 0.3);
    if (m > RR) { dx = dx / m * RR; dy = dy / m * RR; }
    knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    setDirs(dirsOf(e.clientX - S.x, e.clientY - S.y));
  }
  function stickEnd() {
    setDirs({});
    S.id = null; S.mode = '';
    stick.classList.remove('held');
    knob.style.transform = 'translate(-50%,-50%)';
  }

  /* ---------- the action button (walking) ---------- */
  var act = h('button', 'ph-act ph-ctl', null, stage); act.type = 'button'; act.id = 'ph-act'; act.setAttribute('aria-label', 'Go');
  var actIco = h('span', 'ph-act-ico', null, act), actLast = '', openAt = -1e9;   // openAt: the last moment a screen was open
  function doAct() { var e = ET(); if (!walking() || !e.target) { return; } var t = e.target(); if (t && t.act) { setDirs({}); t.act(); } }
  // OK sits where this button is: the second tap of a double tap on OK must not start a talk
  act.addEventListener('click', function (ev) { ev.stopPropagation(); if (performance.now() - openAt > 400) { doAct(); } });
  // the prompt takes clicks on every device: ui/parts/pointer.js
  function iconFor(label, pop, person) {   // pop: a small surprise on the street (game/life), never a door; person: somebody outdoors who has a lesson
    label = String(label || '');
    if (person || /^Talk/.test(label)) { return 'person'; }
    if (/^Bed/.test(label)) { return 'moon'; }
    if (/^Look/.test(label)) { return 'hint'; }
    if (/🔒/.test(label)) { return 'lock'; }
    if (/❤/.test(label)) { return 'heart'; }
    var e = ET();
    if (e && e.G.scene === 'out' && !pop) { return 'door'; }
    return 'go';
  }

  /* ---------- mini-game controls ---------- */
  var mg = h('div', 'ph-mini ph-ctl', null, stage);
  var mAct = h('button', 'ph-mbtn ph-mact', null, mg); mAct.type = 'button'; icon(mAct, 'go', 3);
  var mHear = h('button', 'ph-mbtn ph-mhear', null, mg); mHear.type = 'button'; icon(mHear, 'speaker', 3);
  var mHint = h('button', 'ph-mbtn ph-mhint', null, mg); mHint.type = 'button'; icon(mHint, 'hint', 3);
  var bus = {};
  [['left', 'a'], ['right', 'd'], ['go', 'w'], ['stop', 's']].forEach(function (x) {
    var b = h('button', 'ph-mbtn ph-bus ph-bus-' + x[0], null, mg); b.type = 'button'; b.dataset.cmd = x[0];
    if (x[0] === 'go' || x[0] === 'stop') { b.textContent = x[0].toUpperCase(); } else { h('span', 'ph-arrow', null, b); }
    b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); var rt = mini(); if (rt && rt.game && rt.game.pick) { rt.game.pick(x[0]); } b.classList.add('down'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { b.classList.remove('down'); }); });
    bus[x[0]] = b;
  });
  [[mAct, 'use'], [mHear, 'hear'], [mHint, 'hint']].forEach(function (x) {
    x[0].addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); mAction(x[1]); x[0].classList.add('down'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { x[0].addEventListener(n, function () { x[0].classList.remove('down'); }); });
  });

  // Kitchen Catch: the basket slides to the finger.
  var drag = { id: null, x: null, held: '' };
  function gameXY(clientX, clientY) {
    var cv = box.querySelector('canvas'); if (!cv) { return null; }
    var r = cv.getBoundingClientRect(), s = Math.min(r.width / 320, r.height / 180), ox = (r.width - 320 * s) / 2, oy = (r.height - 180 * s) / 2;
    return { x: (clientX - r.left - ox) / s, y: (clientY - r.top - oy) / s };
  }
  function gameX(clientX) { var g = gameXY(clientX, 0); return g ? g.x : null; }
  function hold(k) { if (drag.held === k) { return; } if (drag.held) { key(drag.held, false); } drag.held = k; if (k) { key(k, true); } }

  /* ---------- one pointer handler on the stage ---------- */
  wrap.addEventListener('pointerdown', function (e) {
    if (onControl(e.target)) { return; }
    // a new finger on the world while an old one is still recorded: the old one was lost (phones drop some lifts)
    if (S.id !== null) { stickEnd(); }
    if (drag.id !== null) { drag.id = null; drag.x = null; hold(''); }
    var rt = mini();
    if (rt) {
      e.preventDefault();
      // the round handles every tap itself (title, pause card, result card with its 0.8 s wait, tap targets, slide):
      // a tap on the picture goes to it directly; a tap beside the picture is passed on here (Controls rows 8, 10, 26)
      if (rt.pointer) { rt.pointer(e.clientX, e.clientY, e); }
      return;   // moving is on the fixed joystick
    }
  });
  wrap.addEventListener('pointermove', function (e) {
    if (e.pointerId === S.id) { stickMove(e); }
    if (e.pointerId === drag.id) { drag.x = gameX(e.clientX); }
  });
  function up(e) {
    if (e.pointerId === S.id) { stickEnd(); }
    if (e.pointerId === drag.id) { drag.id = null; drag.x = null; hold(''); }
  }
  wrap.addEventListener('pointerup', up);
  wrap.addEventListener('pointercancel', up);

  // A tap anywhere goes on with a line, and a tap outside a small popup closes it, on every device: ui/parts/pointer.js
  // No long-press menu, no double-tap zoom, no pinch.
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  /* ---------- look here: each new objective gets a pulsing ring and a bobbing pointer, no words needed ---------- */
  var goalKey = '', goalT = 0;
  function lookHere() {
    var g = box.querySelector('.ls-goal');
    if (!g || box.style.display === 'none') { goalKey = ''; return; }
    var k = g.textContent + '|' + (g.querySelector('.ls-goal-pic') ? g.querySelector('.ls-goal-pic').innerHTML.length : 0);
    if (k === goalKey) { return; }
    goalKey = k;
    // The ring goes round the objective's picture only, and the pointer stands to its right, pointing at it, so neither
    // covers the place bar above or the first answer below. A strip with no picture just gets its gold edge for a moment.
    var spot = g.querySelector('.ls-goal-pic');
    g.classList.add('look');
    if (spot) { spot.classList.add('ph-look'); if (!spot.querySelector('.ph-hand')) { var hd = h('span', 'ph-hand', null, spot); icon(hd, 'cursor', 2);
      // on a small phone a long objective reaches the edge of the picture: half a pointer says nothing, the ring is enough
      if (hd.getBoundingClientRect().right + 9 > box.getBoundingClientRect().right) { hd.remove(); } } }
    clearTimeout(goalT);
    goalT = setTimeout(function () { g.classList.remove('look'); if (spot) { spot.classList.remove('ph-look'); var x = spot.querySelector('.ph-hand'); if (x) { x.remove(); } } }, 4200);
  }

  /* ---------- say it: a big microphone on answer screens ----------
     She can say the answer instead of tapping it. The phone's own speech recognition (Safari's webkitSpeechRecognition)
     hears her; what she said is matched loosely to the answers on screen, and the closest one is chosen, right or wrong.
     Tapping still works. If the phone has no speech recognition or she says no to the microphone, the button stays hidden. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, micOff = false, rec = null;   // Hear.can(): the built-in recognizer works without SR
  var mic = h('button', 'ph-mic ph-ctl', null, stage); mic.type = 'button'; mic.id = 'ph-mic'; mic.setAttribute('aria-label', 'Say it');
  icon(h('span', 'ph-mic-ico', null, mic), 'mic', 4);
  var micFb = h('div', 'ph-mic-fb', null, stage);
  function norm(t) { return String(t || '').toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\b(please|a|an|the|um|uh)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
  function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; if (!m || !n) { return Math.max(m, n); } for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) { for (j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); } } return d[m][n]; }
  function sim(said, label) {
    var a = norm(said), b = norm(label); if (!a || !b) { return 0; }
    if (a === b) { return 1; }
    if ((' ' + a + ' ').indexOf(' ' + b + ' ') >= 0) { return 0.95; }
    var aw = a.split(' '), bw = b.split(' '), hit = bw.filter(function (w) { return aw.indexOf(w) >= 0; }).length;
    var words = hit / bw.length, chars = 1 - lev(a, b) / Math.max(a.length, b.length);
    return Math.max(words * 0.9, chars);
  }
  function labelsOf(b) {
    var out = [], c = b.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.et-key, .n'), function (x) { x.remove(); });
    var t = c.textContent.trim(); if (t) { out.push(t); }
    var W = window.DATA && DATA.WORDS && DATA.WORDS[b.dataset.w]; if (W && W.t) { out.push(W.t); }
    if (b.dataset.w && !W) { out.push(b.dataset.w); }
    return out;
  }
  function answers() {
    // lesson screens only: there the top right corner is free, so the microphone never covers an answer
    // a lesson scene with its own mic under the speaker (formats/mic.js) keeps this one hidden, so there is one mic
    if (micOff || !(window.Hear ? Hear.can() : SR) || !UI.isOpen || mini() || box.style.display === 'none' || box.querySelector('.cols') || !box.classList.contains('lesson') || [].some.call(box.querySelectorAll('.ls-under'), function (u) { return u.offsetParent !== null; })) { return []; }
    return [].filter.call(box.querySelectorAll('button[data-w]'), function (b) { return !b.disabled && b.offsetParent !== null && !b.classList.contains('right'); });
  }
  function tell(t, ok, ms) { micFb.textContent = t; micFb.className = 'ph-mic-fb on' + (ok ? ' ok' : ''); clearTimeout(tell.t); tell.t = setTimeout(function () { micFb.className = 'ph-mic-fb'; }, ms || 1800); }
  // Hearing goes through window.Hear (ui/parts/hear.js): guesses are checked as they come, so it answers as soon as
  // one fits, and it stops by itself when she stops talking. The right answer gets a small head start.
  function pick(guesses, final) {
    // each answer's best likeness to anything she said; while she is still talking only a clear, near-exact fit counts
    var top = 0, rb = null, rs = -1, right = window.UI && UI.answer, sc = answers().map(function (b) {
      var m = 0; labelsOf(b).forEach(function (l) { guesses.forEach(function (g) { m = Math.max(m, window.Hear ? Hear.sim(g, l) : sim(g, l)); }); });
      top = Math.max(top, m);
      if (right && b.dataset.w === String(right)) { rb = b; rs = m; m += 0.04; }
      return { b: b, s: m };
    }).sort(function (x, y) { return y.s - x.s; });
    if (!sc.length) { return null; }
    // a tie with a wrong answer goes to the right one ("I like the dog", Daniel's playtest, 18 Dec; formats/mic.js)
    // only a clear fit wins a tie (0.88): "It is..." alone ties "It is hot." and "It is big." by chance (QA, 19 Dec)
    if (rb && rs >= top - 1e-9 && rs >= 0.88) { return rb; }
    var gap = sc[0].s - (sc[1] ? sc[1].s : 0);
    return final ? (sc[0].s >= 0.6 && gap >= 0.05 ? sc[0].b : null) : (sc[0].s >= 0.9 && gap >= 0.12 ? sc[0].b : null);
  }
  function listen() {
    if (rec) { rec.stop(); return; }
    var list = answers(); if (list.length < 2) { return; }
    if (!window.Hear) { tell('The mic is not working. Tap your answer.', false, 3500); return; }
    var chosen = null;
    tell('...', true, 9000);   // "Listening..." only once her sound really flows (Hear: listening)
    var labels = [];   // every label of every answer: the built-in recognizer scores them (Hear.listen choices)
    list.forEach(function (b) { labelsOf(b).forEach(function (l) { labels.push(l); }); });
    rec = Hear.listen({
      choices: labels,
      listening: function () { if (rec) { mic.classList.add('rec'); tell('Listening...', true, 9000); } },
      fits: function (g, final) { chosen = pick(g, final); return !!chosen; },
      heard: function (t) { tell('"' + t + '"', true, 9000); },
      done: function (r) {
        rec = null; mic.classList.remove('rec');
        if (r.ok && chosen) { var b = chosen; tell('"' + r.text + '"', true); b.classList.add('ph-heard'); setTimeout(function () { b.classList.remove('ph-heard'); b.click(); }, 300); return; }
        if (r.text) { tell('"' + r.text + '"  Again!', false, 3000); try { Snd.beep('no'); } catch (e) {} return; }
        tell(Hear.why(r.error), false, 3500);
      }
    });
  }
  mic.addEventListener('click', function (ev) { ev.stopPropagation(); listen(); });
  // Daniel (16 Dec): the mic sits on the dialogue box's left end, at the bottom where her thumb already is,
  // half over the box's top edge so it never covers the line she reads or an answer. Its words show just right of it.
  function placeMic() {
    var p = box.querySelector('.ls-panel'), comp = box.querySelector('.ls-comp'), r;
    var chat = !!(comp && comp.offsetParent !== null) && !(p && p.offsetParent !== null);
    var clear = function () { mic.style.left = mic.style.top = mic.style.right = micFb.style.left = micFb.style.top = micFb.style.right = ''; };
    if (mic.parentNode !== stage) { clear(); return; }
    // screen rectangles, turned into the stage's own units (a short screen scales the stage down, see layout)
    var K = (window.PHONE_VIEW && PHONE_VIEW.k) || 1, s0 = stage.getBoundingClientRect(), size = mic.offsetWidth || 56, x, y;
    var rel = function (q) { return { left: (q.left - s0.left) / K, top: (q.top - s0.top) / K, right: (q.right - s0.left) / K, width: q.width / K, height: q.height / K }; };
    var sr = { width: s0.width / K, height: s0.height / K };
    if (p && p.offsetParent !== null) {
      // the dialogue box: on its left end, half over its top edge
      r = rel(p.getBoundingClientRect()); x = r.left + 12; y = r.top - size * 0.6;
      // never over an answer: when the left end would cover a card or a reply, slide along the top edge to the first
      // place that covers no button (the name tag included)
      var hits = [].slice.call(box.querySelectorAll('button, .sp-name, .ls-name')).filter(function (b) { return b !== mic && b.offsetParent && !p.contains(b); })
        .map(function (b) { return rel(b.getBoundingClientRect()); });
      var free = function (xx) { return !hits.some(function (q) { return xx < q.right + 4 && xx + size > q.left - 4 && y < q.top + q.height + 4 && y + size > q.top - 4; }); };
      if (!free(x)) { for (var xx = x + 8; xx + size < r.right - 8; xx += 8) { if (free(xx)) { x = xx; break; } } }
    } else if (comp && comp.offsetParent !== null) {
      // the phone chat: just right of the reply area, level with the word tiles
      r = rel(comp.getBoundingClientRect()); var t = rel((box.querySelector('.ls-tiles') || comp).getBoundingClientRect());
      x = r.right + 14; y = t.top + t.height / 2 - size / 2;
      if (x + size > sr.width - 4) { x = r.left - size - 14; }
    } else { clear(); return; }
    x = Math.round(Math.max(4, Math.min(sr.width - size - 4, x))); y = Math.round(Math.max(4, Math.min(sr.height - size - 4, y)));
    mic.style.left = x + 'px'; mic.style.top = y + 'px'; mic.style.right = 'auto';
    var fx = x + size + 10, right = fx + 160 > sr.width;
    micFb.style.left = right ? 'auto' : fx + 'px'; micFb.style.right = right ? (sr.width - x + 10) + 'px' : 'auto';
    micFb.style.top = (y + Math.round(size / 2) - 18) + 'px';
  }


  /* ---------- every frame: show what fits the moment ---------- */
  function frame() {
    if ((wideFit && wideWanted()) !== wideOn || fullWanted() !== fullOn) { layout(); }
    var e = ET(), rt = mini(), walk = walking(); if (window.UI && UI.isOpen) { openAt = performance.now(); }
    if (S.id !== null && ((S.mode === 'walk' && !walk) || (S.mode === 'mini' && !rt))) { stickEnd(); }
    if (drag.id !== null && !rt) { drag.id = null; drag.x = null; hold(''); }
    // walking: the action button appears when there is something to use
    var t = walk && e && e.target ? e.target() : null;
    act.classList.toggle('on', !!t);
    act.classList.toggle('by-map', !!(e && e.G.scene === 'out'));   // on the street the round minimap has the corner
    // in a room the word for that button sits by the button: in the middle it lay over the doormat, and a tap on the way out opened a talk (25 Dec)
    var pr = document.getElementById('prompt'); if (pr) { pr.classList.toggle('by-act', !!(e && e.G.scene !== 'out')); }
    var sw = stickWanted() || S.id !== null; stick.classList.toggle('on', sw); if (sw && S.id === null) { stickShow(); }   // under her finger it stays put: coming through a door the picture moves, and pushing left walked her right (25 Dec)
    if (t) { var ic = iconFor(t.label, t.pop, t.person); if (ic !== actLast) { actLast = ic; actIco.innerHTML = '';
      // a closed door: the same hanging Closed sign as the prompt, not a lock (Daniel, 18 Dec)
      if (ic === 'lock') { h('span', 'et-closed', 'Closed', actIco); } else { icon(actIco, ic, 4); } } }
    stage.classList.toggle('ph-open', !!(window.UI && UI.isOpen));
    lookHere();
    mic.classList.toggle('on', answers().length >= 2 || !!rec);
    if (mic.classList.contains('on')) { placeMic(); }
    // mini-games
    var playing = !!rt && rt.state === 'play';
    mg.classList.toggle('on', !!rt);
    // while a mini-game runs, its picture moves left of the round buttons (phone.css), so they never cover a person or a card
    // a game with none of the three (Kite Flying, Drum Run) keeps the whole picture, not an empty dark strip (text check, 23 Dec)
    stage.classList.toggle('ph-mg', !!rt && !rt.view && !(rt.game.hearHint === false && rt.game.hintKey === false && (ctl(rt) === 'slide' || ctl(rt) === 'four')));
    mg.dataset.game = rt ? rt.name : '';
    mg.classList.toggle('play', playing);
    if (rt && rt.view) { mHear.hidden = mHint.hidden = mAct.hidden = true; for (var b in bus) { bus[b].hidden = true; } }
    else if (rt) {
      mHear.hidden = !playing || rt.game.hearHint === false;
      mHint.hidden = !playing || rt.game.hintKey === false;
      mAct.hidden = !playing || ctl(rt) === 'slide' || ctl(rt) === 'four';
      for (var k in bus) { bus[k].hidden = true; }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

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

  /* ---------- fill the whole screen ----------
     The stage covers the screen. The world picture keeps its 16:9 shape and is cropped a little at the top and bottom
     (at most 18%, more from the top, where rooms only have wall) instead of leaving black bars at the sides.
     The interface unit fits the height, in small steps, so text and buttons are as big as the screen allows. */
  var cv = $('cv');
  function layout() {
    var sw = stage.clientWidth, sh = stage.clientHeight; if (!sw || !sh) { return; }
    var ch = Math.min(sw * 9 / 16, sh * 1.18), cw = ch * 16 / 9;
    cv.style.width = Math.round(cw) + 'px'; cv.style.height = Math.round(ch) + 'px';
    cv.style.left = Math.round((sw - cw) / 2) + 'px'; cv.style.top = Math.round((sh - ch) * 0.65) + 'px';
    var u = Math.max(1, Math.floor(Math.min(sw / 640, sh / 330) * 8) / 8), dpr = window.devicePixelRatio || 1;
    stage.style.setProperty('--u', u + 'px');
    if (window.UIKit && UIKit.jersey) {
      stage.style.setProperty('--et-px-key', UIKit.jersey(u * 13, dpr) + 'px');
      stage.style.setProperty('--et-px-btn', UIKit.jersey(u * 16, dpr) + 'px');
      stage.style.setProperty('--et-px-big', UIKit.jersey(u * 20, dpr) + 'px');
      stage.style.setProperty('--et-px-title', UIKit.jersey(u * 20, dpr) + 'px');
    }
    if (window.UIKit) { UIKit.unit = u; }
  }
  layout();
  if (window.ResizeObserver) { new ResizeObserver(function () { requestAnimationFrame(layout); }).observe(stage); }
  window.addEventListener('resize', function () { setTimeout(layout, 50); });
  window.addEventListener('orientationchange', function () { setTimeout(layout, 300); });

  /* ---------- sound: phones only play sound after a tap ---------- */
  function unlock() {
    try { if (window.Snd && Snd.unlock) { Snd.unlock(); } } catch (e) {}
    try { if (window.MiniGames && MiniGames.Sound && MiniGames.Sound.init) { MiniGames.Sound.init(); } } catch (e) {}
  }
  // Every lifted finger counts as a tap the browser trusts: keep the sound woken (phones suspend it in the background).
  window.addEventListener('pointerup', unlock, true);
  window.addEventListener('touchend', unlock, true);

  /* ---------- turn your phone ---------- */
  var rot = h('div', 'ph-rotate', null, document.body);
  var rp = h('div', 'ph-rotate-phone', null, rot); h('div', 'ph-rotate-screen', null, rp);
  h('div', 'ph-rotate-text', 'Turn your phone', rot);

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
    stage.focus();
    gateDone();
  });

  /* ---------- helpers for the game state ---------- */
  var ET = function () { return window.ET || null; };
  function walking() { var e = ET(); return !!e && !UI.isOpen && !e.G.busy && !e.G.mini; }
  function mini() { var e = ET(); if (!e || !e.G.mini || !window.MiniGames || !MiniGames.active) { return null; } var a = MiniGames.active(); return a && !a.dead ? a : null; }
  function key(k, down) {
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true });
    window.dispatchEvent(ev);
  }
  function press(k) { key(k, true); setTimeout(function () { key(k, false); }, 60); }
  function onControl(t) { return !!(t && t.closest && t.closest('button, input, select, textarea, a, label, .ph-ctl, .mission-note, .tools, .hud, .minimap')); }

  /* ---------- the floating joystick ---------- */
  var stick = h('div', 'ph-stick ph-ctl', null, stage), knob = h('div', 'ph-knob', null, stick);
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
      ['u', 'd', 'l', 'r'].forEach(function (k) {
        if (d[k] && !S.dirs[k]) { key(KEY[k], true); }
        if (!d[k] && S.dirs[k]) { key(KEY[k], false); }
      });
    }
    S.dirs = d;
  }
  function stickStart(e, mode) {
    S.id = e.pointerId; S.mode = mode;
    var r = stage.getBoundingClientRect();
    S.x = e.clientX; S.y = e.clientY;
    stick.style.left = (e.clientX - r.left) + 'px'; stick.style.top = (e.clientY - r.top) + 'px';
    knob.style.transform = 'translate(-50%,-50%)';
    stick.classList.add('on');
    try { stage.setPointerCapture(e.pointerId); } catch (x) {}
  }
  function stickMove(e) {
    var dx = e.clientX - S.x, dy = e.clientY - S.y, m = Math.hypot(dx, dy);
    if (m > R) { dx = dx / m * R; dy = dy / m * R; }
    knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    setDirs(dirsOf(e.clientX - S.x, e.clientY - S.y));
  }
  function stickEnd() {
    setDirs({});
    S.id = null; S.mode = '';
    stick.classList.remove('on');
  }

  /* ---------- the action button (walking) ---------- */
  var act = h('button', 'ph-act ph-ctl', null, stage); act.type = 'button'; act.id = 'ph-act'; act.setAttribute('aria-label', 'Go');
  var actIco = h('span', 'ph-act-ico', null, act), actLast = '';
  function doAct() { var e = ET(); if (!walking() || !e.target) { return; } var t = e.target(); if (t && t.act) { setDirs({}); t.act(); } }
  act.addEventListener('click', function (ev) { ev.stopPropagation(); doAct(); });
  $('prompt').addEventListener('click', function (ev) { ev.stopPropagation(); doAct(); });
  function iconFor(label) {
    label = String(label || '');
    if (/^Talk/.test(label)) { return 'person'; }
    if (/^Bed/.test(label)) { return 'moon'; }
    if (/^Look/.test(label)) { return 'hint'; }
    if (/🔒/.test(label)) { return 'lock'; }
    if (/❤/.test(label)) { return 'heart'; }
    var e = ET();
    if (e && e.G.scene === 'out') { return 'door'; }
    if (e && e.G.scene === 'home') { return 'bag'; }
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
    b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); press(x[1]); b.classList.add('down'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { b.classList.remove('down'); }); });
    bus[x[0]] = b;
  });
  [[mAct, 'e'], [mHear, 'q'], [mHint, 'h']].forEach(function (x) {
    x[0].addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); press(x[1]); x[0].classList.add('down'); });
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
  // Minibus Run draws its four keys (left, right, GO, STOP) at the bottom right of its picture: she taps them there.
  var BUS_KEYS = ['a', 'd', 's', 'w']; // left, right, STOP, GO (minibus.js KEYS)
  function busKey(e) {
    var g = gameXY(e.clientX, e.clientY); if (!g) { return null; }
    for (var i = 0; i < 4; i++) { var tx = 194 + i * 30 + (i >= 2 ? 4 : 0); if (g.x >= tx - 2 && g.x <= tx + 30 && g.y >= 133 && g.y <= 178) { return BUS_KEYS[i]; } }
    return null;
  }
  function hold(k) { if (drag.held === k) { return; } if (drag.held) { key(drag.held, false); } drag.held = k; if (k) { key(k, true); } }

  /* ---------- one pointer handler on the stage ---------- */
  stage.addEventListener('pointerdown', function (e) {
    if (S.id !== null || drag.id !== null) { return; }
    if (onControl(e.target)) { return; }
    var rt = mini();
    if (rt) {
      e.preventDefault();
      if (rt.state === 'title') { press('e'); return; }
      if (rt.state === 'result') { if (rt.stateT > 0.8) { press('e'); } return; }
      if (rt.state !== 'play') { return; }
      if (rt.name === 'kitchen') { drag.id = e.pointerId; drag.x = gameX(e.clientX); try { stage.setPointerCapture(e.pointerId); } catch (x) {} return; }
      if (rt.name === 'minibus') { var k = busKey(e); if (k) { press(k); } return; }
      stickStart(e, 'mini');
      return;
    }
    if (walking() && !(e.target.closest && e.target.closest('.box'))) { e.preventDefault(); stickStart(e, 'walk'); }
  });
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerId === S.id) { stickMove(e); }
    if (e.pointerId === drag.id) { drag.x = gameX(e.clientX); }
  });
  function up(e) {
    if (e.pointerId === S.id) { stickEnd(); }
    if (e.pointerId === drag.id) { drag.id = null; drag.x = null; hold(''); }
  }
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  // Tap anywhere to go on with a line (the dialogue box already listens to taps on itself).
  stage.addEventListener('click', function (e) {
    if (!UI.isOpen || mini() || onControl(e.target)) { return; }
    if (e.target.closest && e.target.closest('.box')) { return; }
    if (typeof box.onclick === 'function') { box.onclick({ target: box, stopPropagation: function () {}, preventDefault: function () {} }); }
  });
  // No long-press menu, no double-tap zoom, no pinch.
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  /* ---------- every frame: show what fits the moment ---------- */
  function frame() {
    var e = ET(), rt = mini(), walk = walking();
    if (S.id !== null && ((S.mode === 'walk' && !walk) || (S.mode === 'mini' && !rt))) { stickEnd(); }
    if (drag.id !== null && !rt) { drag.id = null; drag.x = null; hold(''); }
    // walking: the action button appears when there is something to use
    var t = walk && e && e.target ? e.target() : null;
    act.classList.toggle('on', !!t);
    if (t) { var ic = iconFor(t.label); if (ic !== actLast) { actLast = ic; actIco.innerHTML = ''; icon(actIco, ic, 4); } }
    // mini-games
    var playing = !!rt && rt.state === 'play';
    mg.classList.toggle('on', !!rt);
    mg.dataset.game = rt ? rt.name : '';
    mg.classList.toggle('play', playing);
    if (rt) {
      mHear.hidden = !playing || rt.game.hearHint === false;
      mHint.hidden = !playing || rt.game.hintKey === false;
      mAct.hidden = !playing || rt.name === 'kitchen' || rt.name === 'minibus';
      for (var k in bus) { bus[k].hidden = true; }
      if (rt.name === 'kitchen' && drag.id !== null && drag.x !== null && rt.game.p) {
        var dx = drag.x - rt.game.p.x;
        hold(Math.abs(dx) < 4 ? '' : dx < 0 ? 'a' : 'd');
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* EnglishTown: the clicks and taps that work the same on every device (plans/ui-spec.md, "Controls", rows 2 to 4).
   - The prompt ("Go in", "Talk") takes a click or tap: it uses what is in front of her, like E.
   - A click or tap anywhere on the picture that is not a button goes on with the line, like the box itself.
     The same spot within half a second is ignored (the mash guard).
   - A small popup (Today's mission, a choice popup) closes by a click or tap outside it, with its own close button.
   Phone mode only changes where it listens: the whole screen (the dark strips too) instead of the picture.
   Plain script, after ui/parts/touch.js (window.PHONE) and before js/main.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), box = $('box'), prompt = $('prompt');
  if (!stage || !box) { return; }
  var area = window.PHONE ? stage.parentNode : stage;
  function ET() { return window.ET || null; }
  function mini() { if (!window.MiniGames || !MiniGames.active) { return null; } var a = MiniGames.active(); return a && !a.dead ? a : null; }
  function walking() { var e = ET(); return !!e && !UI.isOpen && !e.G.busy && !e.G.mini && !mini(); }
  function onControl(t) { return !!(t && t.closest && t.closest('button, input, select, textarea, a, label, .ph-ctl, .mission-note, .tools, .hud, .minimap, .wb-tag, .wb-bar, .tw-rail')); }

  // the prompt: use what is in front of her
  if (prompt) {
    prompt.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var e = ET(); if (!walking() || !e.target) { return; }
      var t = e.target(); if (t && t.act) { if (e.keys) { e.keys.u = e.keys.d = e.keys.l = e.keys.r = false; } t.act(); }
    });
  }

  // a click on the picture goes on; outside a small popup, it closes it
  var lastT = 0, lastX = -99, lastY = -99;
  area.addEventListener('click', function (e) {
    if (!UI.isOpen || mini() || onControl(e.target)) { return; }
    if (e.target.closest && e.target.closest('.box')) { return; }
    var now = performance.now();
    if (now - lastT < 500 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 24) { return; }
    lastT = now; lastX = e.clientX; lastY = e.clientY;
    if (box.classList.contains('mission') || box.classList.contains('ph-popup')) {
      var close = box.querySelector('button[data-back]') || box.querySelector('button[data-go]'); if (close) { close.click(); }
      return;
    }
    if (typeof box.onclick === 'function') { box.onclick({ target: box, stopPropagation: function () {}, preventDefault: function () {} }); }
  });
})();

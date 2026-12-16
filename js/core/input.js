/* EnglishTown: one way to play everywhere (plans/ui-spec.md, "Controls: one way to play everywhere").
   window.Input holds the key table, the key-cap switch and the named actions that touch buttons press.
   Plain script on a global (offline rule). Loaded right after ui/kit.js, before games.js and ui/parts/touch.js.

     Input.is(e or key, action)   true when the key means that action. Actions:
                                  'go'    go on with a line, start or leave a card   E, Enter, Space
                                  'use'   use what is in front of her (walking)      E, Enter (never Space)
                                  'back'  close a panel                              Esc
                                  'hear'  hear it again                              R (Q too, silently, in mini-games)
                                  'hint'                                             H
                                  'pause'                                            Esc, P
                                  'up' 'down' 'left' 'right'                         W A S D and the arrow keys
                                  'map' 'mission' 'album'                            M, T, B (they open and close their panel)
     Input.num(e or key)          1 to 9 for a number key, else 0
     Input.hints                  'keys' or 'touch'; the body carries hint-keys or hint-touch. Starts as touch on a phone,
                                  keys otherwise; the first real key press turns it to keys, the first finger to touch.
     Input.on(action, fn)         a screen says what a touch button does (the newest wins); returns a function that undoes it
     Input.press(action)          a touch button asks for an action: the newest Input.on handler, or else the action's first
                                  key, sent as a key press so screens that listen for keys still answer. */
(function () {
  'use strict';
  var KEYS = {
    go: ['e', 'enter', ' '],
    use: ['e', 'enter'],
    back: ['escape'],
    hear: ['r'],
    hint: ['h'],
    pause: ['escape', 'p'],
    up: ['w', 'arrowup'], down: ['s', 'arrowdown'], left: ['a', 'arrowleft'], right: ['d', 'arrowright'],
    map: ['m'], mission: ['t'], album: ['b']
  };
  function name(k) {
    if (k && typeof k === 'object') { k = k.key; }
    k = String(k == null ? '' : k);
    if (k === 'Spacebar') { return ' '; }   // old browsers
    if (k === 'Esc') { return 'escape'; }
    return k.toLowerCase();
  }
  function is(k, action) { var list = KEYS[action]; return !!list && list.indexOf(name(k)) >= 0; }
  function num(k) { var n = name(k); return n.length === 1 && n >= '1' && n <= '9' ? +n : 0; }

  /* ---------- key caps or not: one switch ---------- */
  var Input = { keys: KEYS, is: is, num: num, hints: '' };
  function setHints(h) {
    if (h !== 'keys' && h !== 'touch') { return; }
    if (Input.hints === h && document.body && document.body.classList.contains('hint-' + h)) { return; }
    Input.hints = h;
    var b = document.body; if (!b) { return; }
    b.classList.toggle('hint-keys', h === 'keys'); b.classList.toggle('hint-touch', h === 'touch');
  }
  Input.setHints = setHints;
  function startHints() {
    var phone = !!window.PHONE || /[?&]phone=1/.test(location.search) || (document.body && document.body.classList.contains('phone'));
    setHints(Input.hints || (phone ? 'touch' : 'keys'));
  }
  if (document.body) { startHints(); } else { document.addEventListener('DOMContentLoaded', startHints); }
  window.addEventListener('load', function () { if (!Input.hints || (window.PHONE && !Input.keyed)) { Input.hints = ''; startHints(); } });
  // a real key (not one a touch button sent) turns caps on; a finger turns them off
  window.addEventListener('keydown', function (e) {
    if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) { return; }
    if (/^(shift|control|alt|meta|capslock|tab|audiovolume\w*|unidentified)$/i.test(e.key || '')) { return; }
    Input.keyed = true; setHints('keys');
  }, true);
  window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.pointerType === 'pen') { setHints('touch'); } }, true);

  /* ---------- touch buttons press named actions ---------- */
  var handlers = {};
  Input.on = function (action, fn) {
    (handlers[action] = handlers[action] || []).push(fn);
    return function () { var l = handlers[action] || [], i = l.lastIndexOf(fn); if (i >= 0) { l.splice(i, 1); } };
  };
  function sendKey(k, down) {
    var key = k === 'enter' ? 'Enter' : k === 'escape' ? 'Escape' : /^arrow/.test(k) ? 'Arrow' + k.charAt(5).toUpperCase() + k.slice(6) : k;
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: key, bubbles: true, cancelable: true }));
  }
  // press(action): a tap. down(action, true/false): a hold (joystick directions, a held button).
  Input.press = function (action) {
    var l = handlers[action];
    if (l && l.length) { return l[l.length - 1](action); }
    var k = (KEYS[action] || [])[0]; if (!k) { return; }
    sendKey(k, true); setTimeout(function () { sendKey(k, false); }, 60);
  };
  Input.down = function (action, isDown) {
    var l = handlers[action];
    if (l && l.length) { return l[l.length - 1](action, isDown !== false); }
    var k = (KEYS[action] || [])[0]; if (k) { sendKey(k, isDown !== false); }
  };
  window.Input = Input;
})();

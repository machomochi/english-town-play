/* EnglishTown phone link: from WeChat to a Home Screen icon (plans/phone-plan-2.md, steps 2b and 2c).
   Phone mode on the hosted copy only (https). On the laptop, file:// and localhost this file does nothing.
   - In WeChat's own browser (no full screen, no microphone, its own save): the first screen shows how to open the
     game in Safari instead, in pictures. "Play here anyway" under it still plays.
   - In Safari on an iPhone, not yet on the Home Screen: under Play, three pictures show how to add it
     (Share, Add to Home Screen, the icon). Play still works. Gone once she plays from the icon.
   Pictures are drawn with CSS (css/phone.css, .in-*), English only, no emoji. */
(function () {
  'use strict';
  if (!window.PHONE || (location.protocol !== 'https:' && !/[?&]swtest=1/.test(location.search))) { return; }   // ?swtest=1: try it on localhost
  var ua = navigator.userAgent || '';
  var wechat = /MicroMessenger/i.test(ua);
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var home = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
  window.Install = { wechat: wechat, ios: ios, home: home };
  var start = document.querySelector('.ph-start'); if (!start || home) { return; }
  var SVG = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke-width="2" stroke-linecap="square" shape-rendering="crispEdges">';
  var SHARE = SVG + '<path d="M8 10H5V21H19V10H16" stroke="#1f6fe5"/><path d="M12 3V15M8 7L12 3L16 7" stroke="#1f6fe5" shape-rendering="auto"/></svg>';
  var ADD = SVG + '<rect x="4" y="4" width="16" height="16" rx="3" stroke="#2b2b2b"/><path d="M12 8V16M8 12H16" stroke="#2b2b2b"/></svg>';
  var SAFARI = SVG + '<circle cx="12" cy="12" r="9.5" stroke="#1f6fe5" shape-rendering="auto"/><path d="M16 8L13.2 13.2L8 16L10.8 10.8Z" fill="#e0453a" stroke="none" shape-rendering="auto"/><path d="M8 16L13.2 13.2L10.8 10.8Z" fill="#fff" stroke="none" shape-rendering="auto"/></svg>';
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }

  if (wechat) {
    // a picture of WeChat's top bar with the dots, an arrow to them, then the Safari compass
    var g = h('div', 'in-wechat', null, document.body);
    var bar = h('div', 'in-wx-bar', null, g); h('div', 'in-wx-dots', null, bar).innerHTML = '<i></i><i></i><i></i>';
    h('div', 'in-arrow', null, g);
    var steps = h('div', 'in-wx-steps', null, g);
    var s1 = h('div', 'in-step', null, steps); h('div', 'in-num', '1', s1); var d = h('div', 'in-pic in-dots-pic', null, s1); d.innerHTML = '<i></i><i></i><i></i>'; h('div', 'in-txt', 'Tap here', s1);
    var s2 = h('div', 'in-step', null, steps); h('div', 'in-num', '2', s2); h('div', 'in-pic in-safari', null, s2).innerHTML = SAFARI; h('div', 'in-txt', 'Open in Safari', s2);
    var go = h('button', 'in-anyway', 'Play here anyway', g); go.type = 'button';
    go.addEventListener('click', function () { g.remove(); });
    return;
  }

  if (ios) {
    // under Play: Share, then Add to Home Screen, then the icon
    var strip = h('div', 'in-strip', null, null);
    h('div', 'in-head', 'Put the game on your Home Screen', strip);
    var row = h('div', 'in-row', null, strip);
    var a = h('div', 'in-step', null, row); h('div', 'in-num', '1', a); h('div', 'in-pic in-share', null, a).innerHTML = SHARE; h('div', 'in-txt', 'Share', a);
    h('div', 'in-then', null, row);
    var b = h('div', 'in-step', null, row); h('div', 'in-num', '2', b); h('div', 'in-pic in-add', null, b).innerHTML = ADD; h('div', 'in-txt', 'Add to Home Screen', b);
    h('div', 'in-then', null, row);
    var c = h('div', 'in-step', null, row); h('div', 'in-num', '3', c); var ic = h('img', 'in-pic in-icon', null, c); ic.src = 'assets/icons/icon-180.png'; ic.alt = ''; h('div', 'in-txt', 'Tap to play', c);
    start.appendChild(strip);
  }
})();

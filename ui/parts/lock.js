/* EnglishTown: closed until 25 December (Daniel, 19 Dec 2026: "make it unplayable till december 25th").
   Until 25 Dec 2026, 00:00 Taiwan time (24 Dec, 16:00 UTC) by the device's own clock, opening the game shows only a
   "See you on 25 December" card over the loading film's first picture, and nothing else of the game loads: the rest of
   index.html is turned into hidden text, so no script runs and her save is not touched. From that moment it opens as
   always. Checks run by a test browser (navigator.webdriver) are let through, so the playthrough check still works.
   Daniel's test copy (Daniel, 22 Dec: "copy test sooner for admin, me only"): the same link with ?daniel=1 added
   (for example index.html?daniel=1) skips the lock, only for that open; nothing is remembered on the device, so the
   plain link stays closed for everyone, on any phone. ?daniel=1 also shows his mini-game runs (minigames/hisbest.js).
   To open it early, or to move the date: change OPEN below, or take this file's <script> line out of index.html.
   Plain script, the first one in index.html's <head>. Runs offline from file://. */
(function () {
  'use strict';
  var OPEN = Date.UTC(2026, 11, 24, 16, 0, 0);   // 25 Dec 2026, 00:00 in Taiwan (UTC+8)
  var DANIEL = /[?&]daniel=1(&|$)/.test(String(location.search || ''));
  if (Date.now() >= OPEN || navigator.webdriver || DANIEL) { return; }
  window.ET_LOCKED = true;
  var css = 'html,body{margin:0;height:100%;background:#1c1917;overflow:hidden}' +
    '.lk{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;' +
    'background:#1c1917 url(assets/loading/shot1.jpg) center/cover no-repeat}' +
    '.lk::before{content:"";position:absolute;inset:0;background:rgba(20,14,24,.55)}' +
    '.lk-card{position:relative;max-width:520px;width:100%;text-align:center;background:#fdf7e8;color:#2b2230;border-radius:14px;' +
    'padding:28px 24px 26px;box-shadow:0 0 0 4px #2b2230,0 10px 0 0 rgba(0,0,0,.35)}' +
    '.lk-name{font-family:"Press Start 2P",monospace;font-size:14px;letter-spacing:1px;color:#c8453c;margin:0 0 18px}' +
    '.lk-big{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-weight:800;font-size:30px;line-height:1.2;margin:0 0 12px}' +
    '.lk-small{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:17px;line-height:1.4;margin:0;color:#5a4a50}' +
    '.lk-heart{display:inline-block;width:14px;height:12px;margin:18px auto 0;background:#c8453c;' +
    'clip-path:polygon(50% 100%,0 40%,0 15%,15% 0,35% 0,50% 15%,65% 0,85% 0,100% 15%,100% 40%)}' +
    '@media (max-height:420px){.lk-card{padding:18px 20px}.lk-big{font-size:26px}.lk-name{margin-bottom:12px}}';
  document.write('<link rel="stylesheet" href="css/font.css"><style>' + css + '</style></head><body>' +
    '<div class="lk" role="main"><div class="lk-card">' +
    '<p class="lk-name">ENGLISH TOWN</p>' +
    '<p class="lk-big">See you on 25 December</p>' +
    '<p class="lk-small">The town is getting ready for you.</p>' +
    '<span class="lk-heart" aria-hidden="true"></span>' +
    '</div></div><plaintext style="display:none">');
})();

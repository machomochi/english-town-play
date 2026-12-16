/* EnglishTown phone link: play with no internet (plans/phone-plan-2.md, steps 1c to 1e).
   Only on the hosted copy (https, with window.BUILD set by checks/publish-phone.sh). On the laptop, file:// and
   localhost this file does nothing.
   - Registers the offline worker (sw.js), which keeps every script, style and picture.
   - Then fetches every voice line in the background, four at a time, so later lines play at once and with no VPN.
     It pauses while a mini-game runs or the game is in the background, and carries on next launch where it stopped.
   - On the Tap to play screen: a progress bar ("Getting ready... 43%"), then a green tick and
     "Ready to play without internet". Play always works; nobody waits for the download.
   - Asks the browser to keep the files and the save (navigator.storage.persist) on the Play tap. */
(function () {
  'use strict';
  if ((location.protocol !== 'https:' && !/[?&]swtest=1/.test(location.search)) || !('serviceWorker' in navigator) || !window.BUILD || !window.caches) { return; }
  var B = window.BUILD, VOICE = 'et-voice', state = { total: 0, have: 0, done: false };
  window.Offline = { state: state };

  // the list of files, written at publish time
  var s = document.createElement('script'); s.src = 'offline-list.js?v=' + B; s.onload = start; document.head.appendChild(s);

  function start() {
    var L = window.OFFLINE; if (!L || !L.voice) { return; }
    navigator.serviceWorker.register('sw.js?v=' + B).catch(function () {});
    navigator.serviceWorker.ready.then(function () { return caches.open(VOICE); }).then(function (c) {
      return c.keys().then(function (keys) {
        var have = {}; keys.forEach(function (k) { have[new URL(k.url).pathname] = 1; });
        var base = new URL('.', location.href).pathname;
        var todo = L.voice.filter(function (p) { return !have[base + p]; });
        state.total = L.voice.length; state.have = state.total - todo.length; show();
        pull(todo, c);
      });
    }).catch(function () {});
  }

  function busy() { return document.hidden || !navigator.onLine || !!(window.MiniGames && MiniGames.active && MiniGames.active()); }
  // the page keeps each file itself (on the first visit the worker may not be answering this page yet)
  function pull(todo, cache) {
    var i = 0, running = 0, fails = 0;
    function next() {
      if (i >= todo.length) { if (!running) { state.done = state.have >= state.total; show(); } return; }
      if (busy()) { setTimeout(next, 2000); return; }
      var p = todo[i++]; running++;
      fetch(p).then(function (r) { if (r.ok && r.status === 200) { return cache.put(new URL(p, location.href).href, r).then(function () { state.have++; }); } fails++; })
        .catch(function () { fails++; })
        .then(function () { running--; show(); setTimeout(next, fails > 40 ? 3000 : 0); });
    }
    for (var k = 0; k < 4; k++) { next(); }
    if (!todo.length) { state.done = true; show(); }
  }

  // the bar on the Tap to play screen
  var bar = null;
  function show() {
    var st = document.querySelector('.ph-start'); if (!st || !state.total) { return; }
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'ph-dl';
      bar.innerHTML = '<div class="ph-dl-bar"><i></i></div><div class="ph-dl-t"></div>';
      var sub = st.querySelector('.ph-sub'); st.insertBefore(bar, sub ? sub.nextSibling : null);
    }
    var pc = Math.floor(100 * state.have / state.total);
    bar.classList.toggle('ok', state.done);
    bar.querySelector('i').style.width = pc + '%';
    bar.querySelector('.ph-dl-t').textContent = state.done ? 'Ready to play without internet' : 'Getting ready... ' + pc + '%';
  }

  // keep the files and the save
  document.addEventListener('click', function once(e) {
    if (!e.target || !e.target.closest || !e.target.closest('#ph-play')) { return; }
    document.removeEventListener('click', once, true);
    try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); } } catch (err) {}
  }, true);
})();

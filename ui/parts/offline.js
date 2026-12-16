/* EnglishTown phone link: play with no internet (plans/phone-plan-2.md, steps 1c to 1e).
   Only on the hosted copy (https, with window.BUILD set by checks/publish-phone.sh). On the laptop, file:// and
   localhost this file does nothing. (?swtest=1 tries it on localhost.)
   - Registers the offline worker (sw.js), which keeps every script, style and picture as she plays.
   - The voice pack: the built-in speech recognizer (OFFLINE.extra, first) and every voice line, in one list.
     Offline.state.bytes / totalBytes say how far it got, for a loading bar.
     First launch asks "Load the voice pack?" (ui/parts/firstrun.js). After Yes it downloads in the background,
     four files at a time, pausing while a mini-game runs or the game is in the background, and carries on next
     launch where it stopped. A small bar in the top corner shows how far it got; she plays meanwhile.
   - Asks the browser to keep the files and the save (navigator.storage.persist) on the Play tap.
   window.Offline = { state, ready (promise: true when files are missing), want(yes), wanted(), megabytes(), get(files) } */
(function () {
  'use strict';
  if ((location.protocol !== 'https:' && !/[?&]swtest=1/.test(location.search)) || !('serviceWorker' in navigator) || !window.BUILD || !window.caches) { return; }
  var B = window.BUILD, PACK = 'et-voice', KEY = 'englishtown.pack', state = { total: 0, have: 0, done: false, running: false, bytes: 0, totalBytes: 0 };
  var todo = [], cache = null, readyRes;
  var O = window.Offline = {
    state: state,
    ready: new Promise(function (res) { readyRes = res; }),
    wanted: function () { try { return localStorage.getItem(KEY) === 'yes'; } catch (e) { return false; } },
    want: function (yes) { if (yes) { try { localStorage.setItem(KEY, 'yes'); } catch (e) {} go(); } },
    megabytes: function () { var L = window.OFFLINE || {}; return Math.max(10, Math.round((L.packBytes || 90e6) / 1e7) * 10); },
    get: function (files) { return fetchAll(files || []); }
  };

  // the list of files, written at publish time
  var s = document.createElement('script'); s.src = 'offline-list.js?v=' + B; s.onload = start; s.onerror = function () { readyRes(false); }; document.head.appendChild(s);

  // the speech recognizer's files (OFFLINE.extra) come first: the mic gets better the moment they are in
  function packList(L) { return (L.extra || []).concat(L.voice || []); }
  // bytes, for a bar that moves evenly: big files have their size in OFFLINE.sizes, voice lines share the rest
  function bytesOf(p) {
    var L = window.OFFLINE || {}, sz = L.sizes || {}; if (sz[p]) { return sz[p]; }
    var big = 0; for (var k in sz) { big += sz[k]; }
    return Math.max(1, ((L.packBytes || 0) - big) / Math.max(1, (L.voice || []).length));
  }
  function start() {
    var L = window.OFFLINE; if (!L || !L.voice) { readyRes(false); return; }
    navigator.serviceWorker.register('sw.js?v=' + B).catch(function () {});
    caches.open(PACK).then(function (c) {
      cache = c;
      return c.keys().then(function (keys) {
        var have = {}; keys.forEach(function (k) { have[new URL(k.url).pathname] = 1; });
        var list = packList(L), base = new URL('.', location.href).pathname;
        todo = list.filter(function (p) { return !have[base + p]; });
        state.total = list.length; state.have = list.length - todo.length; state.done = !todo.length;
        state.bytes = 0; state.totalBytes = 0;
        list.forEach(function (p) { var b = bytesOf(p); state.totalBytes += b; if (have[base + p]) { state.bytes += b; } });
        readyRes(!state.done);
        if (O.wanted()) { go(); }
      });
    }).catch(function () { readyRes(false); });
  }

  function busy() { return document.hidden || !navigator.onLine || !!(window.MiniGames && MiniGames.active && MiniGames.active()); }
  // the page keeps each file itself (on the first visit the worker may not be answering this page yet)
  function fetchAll(files, onOne) {
    return (cache ? Promise.resolve(cache) : caches.open(PACK)).then(function (c) {
      return new Promise(function (res) {
        var i = 0, running = 0, fails = 0;
        function next() {
          if (i >= files.length) { if (!running) { res(); } return; }
          if (busy()) { setTimeout(next, 2000); return; }
          var p = files[i++]; running++;
          fetch(p).then(function (r) { if (r.ok && r.status === 200) { return c.put(new URL(p, location.href).href, r).then(function () { if (onOne) { onOne(p); } }); } fails++; })
            .catch(function () { fails++; })
            .then(function () { running--; setTimeout(next, fails > 40 ? 3000 : 0); });
        }
        if (!files.length) { res(); return; }
        for (var k = 0; k < 4; k++) { next(); }
      });
    });
  }
  function go() {
    if (state.running || state.done || !cache) { return; }
    state.running = true; show();
    var speech = window.Speech && Speech.files ? Speech.files : [];
    fetchAll(todo, function (p) {
      state.have++; state.bytes += bytesOf(p); show();
      if (speech.indexOf(p) >= 0 && window.Speech) { Speech.check(); }   // the built-in recognizer starts as soon as its files are in
    }).then(function () { state.running = false; state.done = state.have >= state.total; show(); if (window.Speech) { Speech.check(); } });
  }

  // the bar: under Play on the start screen, then small in the top corner while she plays
  var bar = null, corner = null, hideT = 0;
  function show() {
    if (!state.total) { return; }
    var pc = Math.floor(100 * state.have / state.total), st = document.querySelector('.ph-start');
    if (st && (state.running || state.done)) {
      if (!bar) {
        bar = document.createElement('div'); bar.className = 'ph-dl';
        bar.innerHTML = '<div class="ph-dl-bar"><i></i></div><div class="ph-dl-t"></div>';
        var sub = st.querySelector('.ph-sub'); st.insertBefore(bar, sub ? sub.nextSibling : null);
      }
      bar.classList.toggle('ok', state.done); bar.querySelector('i').style.width = pc + '%';
      bar.querySelector('.ph-dl-t').textContent = state.done ? 'Ready to play without internet' : 'Voices... ' + pc + '%';
    }
    if (st || (!state.running && !state.done)) { return; }
    if (!corner) {
      corner = document.createElement('div'); corner.className = 'ph-pack';
      corner.innerHTML = '<span class="ph-pack-t"></span><span class="ph-pack-bar"><i></i></span>';
      (document.querySelector('.wrap') || document.body).appendChild(corner);
      if (state.done) { return; }   // already complete at launch: nothing to show in the corner
    }
    place();
    corner.classList.toggle('ok', state.done); corner.classList.add('on');
    corner.querySelector('i').style.width = pc + '%';
    corner.querySelector('.ph-pack-t').textContent = state.done ? 'Voices ready' : 'Voices ' + pc + '%';
    if (state.done) { clearTimeout(hideT); hideT = setTimeout(function () { corner.classList.remove('on'); }, 4000); }
  }
  // in the side strip away from the notch (where thumbs.js puts the buttons, low down), at its top; else top middle
  function place() {
    var v = window.PHONE_VIEW, wr = document.querySelector('.wrap'); if (!v || !wr) { return; }
    var sw = wr.clientWidth, right = sw - (v.x + v.w), left = v.x, onLeft = document.body.classList.contains('tw-rail-left');
    var room = onLeft ? left : right, st = corner.style;
    corner.classList.toggle('side', room >= 56);
    if (room >= 56) { st.left = (onLeft ? 4 : v.x + v.w + 4) + 'px'; st.width = (room - 8) + 'px'; st.top = (v.y + 8) + 'px'; st.right = 'auto'; }
    else { st.left = (v.x + v.w / 2 - 45) + 'px'; st.width = '90px'; st.top = (v.y + 4) + 'px'; st.right = 'auto'; }
  }
  // after Play the start screen is gone: the bar moves to the corner
  document.addEventListener('click', function once(e) {
    if (!e.target || !e.target.closest || !e.target.closest('#ph-play')) { return; }
    document.removeEventListener('click', once, true);
    try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); } } catch (err) {}
    setTimeout(show, 50);
  }, true);
})();

/* EnglishTown: start everyone again from Day 1, once per device (Daniel, 19 Dec: "can you make it so that everyone
   needs to start at the very beginning? like reset everyone's progress?" ... "yes", her phone included).
   Saves live in each browser, so this runs on each device the first time it opens a build that has it, and never
   again there: it writes localStorage['englishtown.reset'] = RESET. To reset everyone again one day, change RESET.

   What goes: her save (englishtown.save.v1) and its second copy in IndexedDB (js/core/savecopy.js), the January shops
   she has seen (englishtown.stores.v1), the old Barista level (et.barista.level) and "film already watched"
   (et-film-seen), so the first-launch film plays again. Her diary recordings are not deleted: they are moved aside
   in their IndexedDB ("englishtown-diary", key 'day-3' becomes 'before-<RESET>:day-3'), so the new days start
   without them and nothing she recorded is lost.
   What stays: the AI settings and key, the voice pack, the mic log, Daniel's best runs (et.hisbest), the practice
   page's own slot (englishtown.practice:...), and the one-window marker.
   Skipped with ?test=1 (the checks load their own saves; checks/reset.js tests this file without it).
   Loaded first, before practice.js and before anything reads the save. SaveCopy.restore waits for ResetOnce.done,
   so the old copy can't come back.
   window.ResetOnce = { id, ran, done (a promise) } */
(function () {
  'use strict';
  var RESET = '2026-12-19', MARK = 'englishtown.reset';
  var WIPE = ['englishtown.save.v1', 'englishtown.stores.v1', 'et.barista.level', 'et-film-seen'];
  var R = window.ResetOnce = { id: RESET, ran: false, done: Promise.resolve() };
  if (/[?&]test=1(&|$)/.test(location.search)) { return; }
  var ls; try { ls = window.localStorage; if (ls.getItem(MARK) === RESET) { return; } } catch (e) { return; }

  WIPE.forEach(function (k) { try { ls.removeItem(k); } catch (e) {} });
  try { ls.setItem(MARK, RESET); } catch (e) {}
  R.ran = true;

  function open(name, store) {
    return new Promise(function (res, rej) {
      try {
        if (!window.indexedDB) { rej(); return; }
        var r = indexedDB.open(name, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(store); };   // same store the owner file makes
        r.onsuccess = function () { res(r.result); }; r.onerror = r.onblocked = function () { rej(); };
      } catch (e) { rej(e); }
    });
  }
  function finish(tx, res) { tx.oncomplete = tx.onerror = tx.onabort = function () { res(); }; }
  // the save's second copy (savecopy.js: database "englishtown", store "save", key "v1")
  var copy = open('englishtown', 'save').then(function (d) {
    return new Promise(function (res) {
      try { var tx = d.transaction('save', 'readwrite'); tx.objectStore('save').delete('v1'); finish(tx, res); } catch (e) { res(); }
    }).then(function () { try { d.close(); } catch (e) {} });
  }, function () {});
  // diary recordings (ui/parts/diary.js: database "englishtown-diary", store "rec", keys 'day-<n>'): moved aside
  var rec = open('englishtown-diary', 'rec').then(function (d) {
    return new Promise(function (res) {
      try {
        var tx = d.transaction('rec', 'readwrite'), st = tx.objectStore('rec'), q = st.openCursor();
        q.onsuccess = function () {
          var c = q.result; if (!c) { return; }
          if (/^day-\d+$/.test(String(c.key))) { st.put(c.value, 'before-' + RESET + ':' + c.key); c.delete(); }
          c.continue();
        };
        finish(tx, res);
      } catch (e) { res(); }
    }).then(function () { try { d.close(); } catch (e) {} });
  }, function () {});
  // never holds the game back more than 1.5 s
  R.done = Promise.race([Promise.all([copy, rec]), new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {}, function () {});
})();

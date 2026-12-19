/* EnglishTown: a second copy of her save (plans/phone-plan-2.md, step 3a).
   The game saves to localStorage['englishtown.save.v1'] as always. Each save is also copied, a moment later, into
   the browser's IndexedDB (database "englishtown", store "save", key "v1"). At start, if localStorage has no save
   or one that can't be read, and IndexedDB has one, it is put back before the game reads it, so the usual clean-up
   (repair in main.js, the same one the broken-save tests use) still runs on it.
   Works everywhere IndexedDB does (the phone, the laptop, file://); if it doesn't, nothing changes.
   window.SaveCopy = { put(key), restore(key) -> promise } */
(function () {
  'use strict';
  var DB = 'englishtown', STORE = 'save', ID = 'v1', dbp = null, t = 0;
  function db() {
    if (dbp) { return dbp; }
    dbp = new Promise(function (res, rej) {
      try {
        if (!window.indexedDB) { rej(); return; }
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
        r.onsuccess = function () { res(r.result); }; r.onerror = r.onblocked = function () { rej(); };
      } catch (e) { rej(e); }
    });
    dbp.catch(function () {});
    return dbp;
  }
  function good(text) { try { var j = JSON.parse(text || 'null'); return !!(j && typeof j === 'object' && j.v === 1); } catch (e) { return false; } }
  // copy what localStorage holds now (a moment later, so a burst of saves writes once)
  function put(key) {
    clearTimeout(t);
    t = setTimeout(function () {
      var text; try { text = localStorage.getItem(key); } catch (e) { return; }
      if (!good(text)) { return; }
      db().then(function (d) { try { d.transaction(STORE, 'readwrite').objectStore(STORE).put(text, ID); } catch (e) {} }, function () {});
    }, 400);
  }
  function get() {
    return db().then(function (d) {
      return new Promise(function (res) {
        try { var r = d.transaction(STORE, 'readonly').objectStore(STORE).get(ID); r.onsuccess = function () { res(r.result || null); }; r.onerror = function () { res(null); }; } catch (e) { res(null); }
      });
    }, function () { return null; });
  }
  // before the game reads its save: put the copy back if the main one is gone (never waits more than 1.5 s)
  // (after a one-time reset, js/core/reset.js, it first waits for the old copy to be deleted, so it can't come back)
  function restore(key) {
    var wait = window.ResetOnce && window.ResetOnce.done;
    if (wait && window.ResetOnce.ran) { return Promise.resolve(wait).then(function () { return restoreNow(key); }); }
    return restoreNow(key);
  }
  function restoreNow(key) {
    var have; try { have = localStorage.getItem(key); } catch (e) { return Promise.resolve(); }
    if (good(have)) { put(key); return Promise.resolve(); }
    return Promise.race([get().then(function (text) {
      if (good(text)) { try { localStorage.setItem(key, text); } catch (e) {} }
    }), new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {});
  }
  // "Erase the saved game" in the settings: the copy goes too, or it would come straight back
  function erase() { clearTimeout(t); return Promise.race([db().then(function (d) { return new Promise(function (res) {
    try { var tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(ID); tx.oncomplete = tx.onerror = tx.onabort = function () { res(); }; } catch (e) { res(); } }); }, function () {}),
    new Promise(function (r) { setTimeout(r, 1500); })]); }
  window.SaveCopy = { put: put, restore: restore, get: get, erase: erase };
})();

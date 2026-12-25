/* EnglishTown phone link: everything downloads at the start, then she plays with no internet (plans/download-plan.md).
   Daniel (18 Dec): "If anything requires download, make sure they're downloaded in the beginning."
   Only on the hosted copy (https, with window.BUILD set by checks/publish-phone.sh). On the laptop, file:// and
   localhost this file does nothing. (?swtest=1 tries it on localhost.)

   - The start screen (Tap to play, ui/parts/touch.js) hides Play while it checks which files of this version are
     missing, and downloads them all first: scripts, styles, pictures, fonts, the speech model and every voice line.
     A bar shows the megabytes. When all are in, Play shows with "Ready to play without internet". Later launches find
     everything kept and show Play at once. On the laptop's https copy (no Tap to play) a screen like it waits instead.
   - A new version downloads only what changed: offline-list.js gives each file a fingerprint (hash); a picture with
     the same fingerprint is kept, and an unchanged script is copied from the old version's name to the new one.
   - No internet, or a file that keeps failing: "Try again", and a small "Play now" (the game then fetches the rest as
     it goes, as before). After 30 seconds with no progress, "Play now" shows too, so a stuck line never traps her.
   - The first download fetches scripts and styles first and keeps the page as soon as they are in, so closing the app
     offline halfway still reopens to "No internet. Try again / Play now" (break test, 18 Dec).
   - When every file is in: the page itself is kept (so it opens without internet), the older version's scripts are
     removed, and the speech recognizer is told to look again (Speech.check; the recognizer itself is not touched).
   - Registers the offline worker (sw.js), which only answers from what is kept.
   - Asks the browser to keep the files and the save (navigator.storage.persist) on the Play tap. Saves are never touched.

   window.Offline = { state, ready (promise: true when files were missing), version,
                      download(list, onProgress, opts) -> promise of { ok, failed }, fetchList(v) -> promise of a list }
   ui/parts/update.js uses download and fetchList to bring in a newer version while the game is open. */
(function () {
  'use strict';
  if ((location.protocol !== 'https:' && !/[?&]swtest=1/.test(location.search)) || !('serviceWorker' in navigator) || !window.BUILD || !window.caches) { return; }
  var B = window.BUILD, CORE = 'et-core', VOICE = 'et-voice', REC = 'offline-files.json', HEARD = 'offline-voices.json', LIST = 'offline-list.js';
  var VERSIONED = /\.(js|css|webmanifest)$/, PARALLEL = 8, STALL_MS = 30000;
  var state = { phase: 'check', bytes: 0, totalBytes: 0, files: 0, totalFiles: 0, failed: 0, done: false, error: '' };
  var readyRes, base = new URL('.', location.href).href;
  var O = window.Offline = {
    state: state, version: B,
    ready: new Promise(function (res) { readyRes = res; }),
    download: download, fetchList: fetchList
  };

  /* ---------- where each file is kept (the same names sw.js answers from) ---------- */
  function abs(p) { return new URL(p, base).href; }
  function keyOf(v, p) { return abs(VERSIONED.test(p) ? p + '?v=' + v : p); }
  function cacheFor(p) { return /\/audio\/voice\/|\/models\//.test(new URL(abs(p)).pathname) ? VOICE : CORE; }

  // the record of what was downloaded: { hash: { path: fingerprint }, at: { path: version its script is kept under } }
  function readRec(c) {
    return c.match(abs(REC)).then(function (r) { return r ? r.json() : null; }).then(function (j) {
      return j && j.hash ? { hash: j.hash, at: j.at || {}, fresh: false } : { hash: {}, at: {}, fresh: true };
    }).catch(function () { return { hash: {}, at: {}, fresh: true }; });
  }
  function writeRec(c, rec) {
    return c.put(abs(REC), new Response(JSON.stringify({ hash: rec.hash, at: rec.at }), { headers: { 'Content-Type': 'application/json' } })).catch(function () {});
  }
  // A network that lies (a Wi-Fi login page, a filter) can answer 200 with its own web page: never keep that as a
  // game file (break test 2, B1). A redirect or an HTML answer for anything but a page is refused, and so is a pack
  // shorter than its index says.
  function lies(r, p) { return !!r.redirected || (/html/i.test(r.headers.get('content-type') || '') && !/\.html?$/i.test(p || '')); }
  function keySet(c) { return c.keys().then(function (ks) { var s = {}; ks.forEach(function (k) { s[k.url] = 1; }); return s; }); }

  // Which voices are kept. Chrome refuses to list a cache of more than about 20,000 files ("Operation too large"), and the
  // year's voices passed that on 23 Dec: every start then said "The phone could not keep the game files". Listing is slow too
  // (a minute on Daniel's laptop). So the downloader writes its own list (HEARD) as each voice pack comes in, and that is
  // what is read here, after a look at a few of its files. No list yet, or a file of it gone: the cache is asked, in one
  // go where the browser allows it, else file by file (a few seconds, once).
  function voiceSet(L, cc, vc) {
    function there(k) { return vc.match(k).then(function (r) { return !!r; }, function () { return false; }); }
    function oneByOne() {
      var all = (L.voice || []).concat(L.extra || []).map(abs), s = {}, i = 0;
      return (function batch() {
        var part = all.slice(i, i + 250); i += 250; if (!part.length) { return s; }
        return Promise.all(part.map(there)).then(function (ok) { ok.forEach(function (y, j) { if (y) { s[part[j]] = 1; } }); return batch(); });
      })();
    }
    return cc.match(abs(HEARD)).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }).then(function (list) {
      if (!Array.isArray(list) || !list.length) { return null; }
      var s = {}, look = (L.extra || []).filter(function (p) { return list.indexOf(p) >= 0; }), step = Math.max(1, Math.floor(list.length / 30));
      for (var i = list.length - 1; i >= 0; i -= step) { look.push(list[i]); }
      list.forEach(function (p) { s[abs(p)] = 1; });
      return Promise.all(look.map(function (p) { return there(abs(p)); })).then(function (ok) { return ok.every(Boolean) ? s : null; });
    }).then(function (s) { return s || keySet(vc).catch(oneByOne); });
  }
  function writeVoices(cc, s) {
    var list = Object.keys(s).map(function (u) { return decodeURIComponent(u.slice(base.length)); });
    return cc.put(abs(HEARD), new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } })).catch(function () {});
  }

  /* ---------- what is missing ---------- */
  function sizeOf(L, p) {
    var cs = L.csize || {}, sz = L.sizes || {};
    if (cs[p]) { return cs[p]; }
    if (sz[p]) { return sz[p]; }
    if (p === LIST) { return 450000; }
    if (/^audio\/voice\//.test(p)) {
      var big = 0; for (var k in sz) { big += sz[k]; }
      return Math.max(1000, ((L.packBytes || 0) - big) / Math.max(1, (L.voice || []).length));
    }
    return 30000;
  }
  function plan(L, cc, vc) {
    return Promise.all([readRec(cc), keySet(cc), voiceSet(L, cc, vc)]).then(function (r) {
      var rec = r[0], have = { et_core: r[1], et_voice: r[2] }, H = L.hash || {}, get = [], copy = [];
      var files = [LIST].concat(L.core || [], L.extra || [], L.voice || []);
      files.forEach(function (p) {
        var cn = cacheFor(p), key = keyOf(L.v, p), h = H[p], had = !!have[cn.replace('-', '_')][key];
        var it = { p: p, key: key, cache: cn, hash: h, size: sizeOf(L, p) };
        if (/^audio\/voice\//.test(p) || p === LIST) { if (!had) { get.push(it); } return; }   // voice names never change
        if (VERSIONED.test(p)) {
          if (had) { rec.hash[p] = h; rec.at[p] = L.v; return; }
          var old = rec.at[p] && abs(p + '?v=' + rec.at[p]);
          if (h && rec.hash[p] === h && old && have.et_core[old]) { it.from = old; copy.push(it); } else { get.push(it); }
          return;
        }
        // a picture, font or model file: kept under its own name, fetched again only when its fingerprint changed.
        // The first time (no record yet: files kept by the older downloader) what is kept is trusted.
        if (had && (!h || rec.hash[p] === h || (rec.fresh && !rec.hash[p]))) { if (h) { rec.hash[p] = h; } return; }
        it.changed = had; get.push(it);
      });
      return { rec: rec, get: get, copy: copy, voices: have.et_voice };
    });
  }

  /* ---------- the download ---------- */
  // onProgress(state-like { bytes, totalBytes, files, totalFiles, stalled }) after every file
  function download(L, onProgress, opts) {
    opts = opts || {};
    var p = { bytes: 0, totalBytes: 0, files: 0, totalFiles: 0, failed: 0, stalled: false };
    var tell = function () { if (onProgress) { try { onProgress(p); } catch (e) {} } };
    return Promise.all([caches.open(CORE), caches.open(VOICE)]).then(function (cs) {
      var cc = cs[0], vc = cs[1], C = { 'et-core': cc, 'et-voice': vc }, copied = 0;
      return plan(L, cc, vc).then(function (pl) {
        var rec = pl.rec, voices = pl.voices, extraLeft = 0, lastDone = Date.now(), left = { game: 0, her: 0, voices: 0 },
            scriptsLeft = 0, earlyWanted = false, earlyDone = false;
        function stage() { p.stage = left.game ? 'game' : left.her ? 'her' : 'voices'; }
        // the page, once its scripts and styles are in: it then opens with no internet to "No internet. Try again / Play now"
        function earlyKeep() { if (earlyDone) { return; } earlyDone = true; writeRec(cc, rec); keepPage(L, cc); }
        function alive() { lastDone = Date.now(); }
        pl.get.forEach(function (it) { p.totalBytes += it.size; if (it.cache === VOICE && !/^audio\/voice\//.test(it.p)) { extraLeft++; } });
        p.totalFiles = pl.get.length; tell();
        // unchanged scripts: copied from the old version's name (no internet needed)
        var copies = pl.copy.map(function (it) {
          return cc.match(it.from).then(function (r) { if (r) { rec.at[it.p] = L.v; copied++; return cc.put(it.key, r); } pl.get.push(it); p.totalFiles++; p.totalBytes += it.size; });
        });
        return Promise.all(copies).then(function () {
          // the list itself, when update.js already has its text
          if (opts.listText) {
            pl.get = pl.get.filter(function (it) { return it.p !== LIST; });
            return cc.put(keyOf(L.v, LIST), new Response(opts.listText, { headers: { 'Content-Type': 'application/javascript' } }));
          }
        }).then(function () { return packed(L, cc, pl.get); }).then(function (list) {
          p.totalFiles = list.length; p.totalBytes = list.reduce(function (a, it) { return a + it.size; }, 0);
          // what the bar says (plans/loading-screen-plan.md): the game files, then her voice (the speech model), then the voices
          list.forEach(function (it) { it.cat = it.pack || /^audio\/voice\//.test(it.p) ? 'voices' : it.cache === VOICE ? 'her' : 'game'; left[it.cat]++; });
          stage(); tell();
          // the voice packs, three at a time (16 MB each in memory), beside everything else, eight at a time
          var big = list.filter(function (it) { return it.pack; }), small = list.filter(function (it) { return !it.pack; });
          // scripts and styles first, so the page can be kept early (break test, 18 Dec: closing the app offline
          // before the first download finished left a blank page). Kept early only when no page is kept yet, so an
          // update never swaps a complete older version's page for a half-downloaded one.
          small = small.filter(function (it) { return VERSIONED.test(it.p); }).concat(small.filter(function (it) { return !VERSIONED.test(it.p); }));
          scriptsLeft = small.filter(function (it) { return VERSIONED.test(it.p); }).length;
          var early = L.v === B ? cc.match(abs('index.html')).then(function (kept) { return !kept; }, function () { return false; }) : Promise.resolve(false);
          early.then(function (want) { earlyWanted = want; if (want && !scriptsLeft) { earlyKeep(); } });
          var stall = setInterval(function () { var s = Date.now() - lastDone > STALL_MS; if (s !== p.stalled) { p.stalled = s; tell(); } }, 2000);
          return Promise.all([run(small, PARALLEL), run(big, 3)]).then(function () { clearInterval(stall); return Promise.all([writeRec(cc, rec), writeVoices(cc, voices)]); });
        });

        function run(list, parallel) {
          return new Promise(function (res) {
            var i = 0, running = 0, since = 0;
            function finish() { res(); }
            function next() {
              if (i >= list.length) { if (!running) { finish(); } return; }
              if (document.hidden) { setTimeout(next, 1500); return; }   // the phone stops pages in the background anyway
              var it = list[i++]; running++;
              (it.pack ? pack(it, 0) : one(it, 0)).then(function (ok) {
                running--; alive(); if (it.cat) { left[it.cat]--; stage(); }
                if (ok) {
                  p.files++; if (!it.pack) { p.bytes += it.size; }
                  if (it.hash) { rec.hash[it.p] = it.hash; }
                  if (it.pack) { it.entries.forEach(function (e) { voices[abs(e[0])] = 1; }); writeVoices(cc, voices); } else if (it.cache === VOICE) { voices[it.key] = 1; }
                  if (VERSIONED.test(it.p)) { rec.at[it.p] = L.v; if (--scriptsLeft === 0 && earlyWanted) { earlyKeep(); } }
                  if (it.cache === VOICE && !/^audio\/voice\//.test(it.p) && --extraLeft === 0 && window.Speech && Speech.check) { Speech.check(); }
                } else { p.failed++; }
                if (++since >= 150) { since = 0; writeRec(cc, rec); }
                tell(); next();
              });
            }
            if (!list.length) { finish(); return; }
            for (var k = 0; k < parallel; k++) { next(); }
          });
        }
        // a whole voice pack: streamed (the bar moves as it comes), then cut into one kept file per line
        function pack(it, tries) {
          var got = 0;
          return fetch(abs('packs/' + it.id + '.bin') + '?t=' + L.v, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok || r.status !== 200 || lies(r, '.bin')) { throw new Error('http ' + r.status); }
            if (!r.body || !r.body.getReader) { return r.arrayBuffer().then(function (b) { got = b.byteLength; p.bytes += got; tell(); return new Uint8Array(b); }); }
            var rd = r.body.getReader(), parts = [], n = 0;
            return (function pump() {
              return rd.read().then(function (x) {
                if (x.done) { var u = new Uint8Array(n), o = 0; parts.forEach(function (q) { u.set(q, o); o += q.length; }); return u; }
                parts.push(x.value); n += x.value.length; got += x.value.length; p.bytes += x.value.length; alive(); tell(); return pump();
              });
            })();
          }).then(function (u) {
            var es = it.entries, k = 0;
            if (!es.every(function (e) { return e[1] + e[2] <= u.length; })) { throw new Error('short'); }
            return (function batch() {
              var part = es.slice(k, k + 40); k += 40; if (!part.length) { return true; }
              return Promise.all(part.map(function (e) {
                return vc.put(abs(e[0]), new Response(u.slice(e[1], e[1] + e[2]), { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(e[2]) } }));
              })).then(batch);
            })();
          }).then(function () { return true; }, function () {
            p.bytes -= got; tell();
            if (tries >= 2 || !navigator.onLine) { return false; }
            return new Promise(function (r) { setTimeout(r, 2000 * (tries + 1)); }).then(function () { return pack(it, tries + 1); });
          });
        }
        // one file, up to three tries. A changed file is asked for under a new name (?fp=) so no cache answers with the
        // old copy; a changed speech-model file is dropped first (the worker answers those by name alone).
        function one(it, tries) {
          var c = C[it.cache], u = VERSIONED.test(it.p) ? it.key : abs(it.p);
          var pre = Promise.resolve();
          if (it.changed && it.cache === VOICE) { pre = c.delete(it.key); } else if (it.changed || (it.cache === CORE && !VERSIONED.test(it.p) && it.hash)) { u = abs(it.p) + '?fp=' + (it.hash || Date.now()); }
          if (it.range) {   // one voice line: its bytes from its pack
            var e = it.range;
            return fetch(abs('packs/' + e.id + '.bin') + '?t=' + L.v, { headers: { Range: 'bytes=' + e.off + '-' + (e.off + e.len - 1) } }).then(function (r) {
              if (!r.ok || lies(r, '.bin')) { throw new Error('http ' + r.status); }
              return r.arrayBuffer().then(function (b) {
                var u = new Uint8Array(b); if (r.status === 200) { u = u.slice(e.off, e.off + e.len); }
                if (u.length !== e.len) { throw new Error('short'); }
                return c.put(it.key, new Response(u, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(e.len) } }));
              });
            }).then(function () { return true; }, function () {
              if (tries >= 2 || !navigator.onLine) { return false; }
              return new Promise(function (r) { setTimeout(r, 1500 * (tries + 1)); }).then(function () { return one(it, tries + 1); });
            });
          }
          return pre.then(function () { return fetch(u, { cache: 'no-cache' }); }).then(function (r) {
            if (!r.ok || r.status !== 200 || lies(r, it.p)) { throw new Error('http ' + r.status); }
            return c.put(it.key, r);
          }).then(function () { return true; }, function () {
            if (tries >= 2 || !navigator.onLine) { return false; }
            return new Promise(function (r) { setTimeout(r, 1500 * (tries + 1)); }).then(function () { return one(it, tries + 1); });
          });
        }
      }).then(function () {
        if (p.failed) { return { ok: false, failed: p.failed }; }
        // the page and the clean-up only when something new came in (or the page was never kept): a launch with
        // everything already kept shows Play at once, with no internet asked for
        return (p.totalFiles || copied ? Promise.resolve(null) : cc.match(abs('index.html'))).then(function (kept) {
          return kept ? null : keepPage(L, cc);
        }).then(function () { if (L.v === B) { tidy(L, cc); } return { ok: true, failed: 0 }; });
      });
    });
  }
  // The voices come in packs (checks/publish-phone.sh): packs/index.json says which pack holds each line. A pack with
  // a quarter or more of its bytes missing is downloaded whole; a line or two missing comes as a byte range of its pack.
  // The index is kept too, for sw.js. A copy with no packs (an older publish) keeps one request per line.
  function packed(L, cc, list) {
    var voices = list.filter(function (it) { return /^audio\/voice\//.test(it.p); });
    if (!voices.length) { return Promise.resolve(list); }
    return fetch(abs('packs/index.json') + '?t=' + L.v, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) { throw new Error('no packs'); }
      return r.clone().json().then(function (ix) { return cc.put(abs('packs/index.json'), r).then(function () { return ix; }); });
    }).then(function (ix) {
      var where = {}, want = {}, out = list.filter(function (it) { return !/^audio\/voice\//.test(it.p); });
      ix.packs.forEach(function (pk) { pk.e.forEach(function (e) { where[e[0]] = { pk: pk, e: e }; }); });
      voices.forEach(function (it) {
        var w = where[it.p]; if (!w) { out.push(it); return; }
        var g = want[w.pk.id] || (want[w.pk.id] = { pk: w.pk, items: [], bytes: 0 }); g.items.push({ it: it, e: w.e }); g.bytes += w.e[2];
      });
      Object.keys(want).forEach(function (id) {
        var g = want[id];
        if (g.bytes >= g.pk.bytes / 4 || g.items.length > 40) {
          out.push({ pack: true, id: id, p: 'packs/' + id + '.bin', size: g.pk.bytes, entries: g.items.map(function (x) { return x.e; }) });
        } else {
          g.items.forEach(function (x) { x.it.range = { id: id, off: x.e[1], len: x.e[2] }; x.it.size = x.e[2]; out.push(x.it); });
        }
      });
      return out;
    }).catch(function () { return list; });
  }
  // the page of that version, kept so the game opens with no internet
  function keepPage(L, cc) {
    return fetch(abs('index.html') + '?fp=' + L.v, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) { return; }
      return r.clone().text().then(function (t) { if (t.indexOf("window.BUILD='" + L.v + "'") >= 0) { return cc.put(abs('index.html'), r); } });
    }).catch(function () {});
  }
  // once this page's own version is complete: the older versions' scripts and any odd names (?fp=, ?t=) go
  function tidy(L, cc) {
    cc.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { var s = new URL(k.url).search; return s && s !== '?v=' + L.v ? cc.delete(k) : null; }));
    }).catch(function () {});
  }
  // a version's list, read as text (window.OFFLINE stays the running version's)
  function fetchList(v) {
    return fetch(abs(LIST) + '?v=' + v + '&t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) { throw new Error('list'); } return r.text(); }).then(function (t) {
      var a = t.indexOf('OFFLINE = '), b = t.lastIndexOf(';');
      var L = JSON.parse(t.slice(a + 10, b)); if (!L || L.v !== v) { throw new Error('list'); }
      L.text = t; return L;
    });
  }

  /* ---------- the start-up screen ---------- */
  var start = document.querySelector('.ph-start'), own = false, gateRes = null;
  if (!start && !window.PhoneGate) {
    // the laptop's https copy: a screen like Tap to play that waits for the download (main.js waits for PhoneGate)
    own = true;
    window.PhoneGate = new Promise(function (res) { gateRes = res; });
    start = document.createElement('div'); start.className = 'ph-start dl-own'; start.style.display = 'none';
    var t = document.createElement('div'); t.className = 'ph-title'; t.textContent = 'English Town'; start.appendChild(t);
    document.body.appendChild(start);
  }
  var box = null;
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } if (parent) { parent.appendChild(e); } return e; }
  function mb(b) { return b >= 1e7 ? Math.round(b / 1e6) : Math.max(0.1, Math.round(b / 1e5) / 10); }
  function ui() {
    if (box || !start) { return; }
    box = el('div', 'ph-dl');
    box.innerHTML = '<div class="ph-dl-t"></div><div class="ph-dl-bar"><i></i></div><div class="ph-dl-n"></div><div class="ph-dl-btns"></div>';
    var play = start.querySelector('.ph-play'); start.insertBefore(box, play ? play.nextSibling : null);
  }
  function waitPlay(on) {
    if (!start) { return; }
    start.classList.toggle('dl-wait', on);
    if (own) { start.style.display = on ? '' : 'none'; if (!on && gateRes) { start.remove(); gateRes(); gateRes = null; } }
  }
  function show(text, pc, note, cls) {
    ui(); if (!box) { return; }
    box.className = 'ph-dl' + (cls ? ' ' + cls : '');
    box.querySelector('.ph-dl-t').textContent = text;
    box.querySelector('i').style.width = (pc == null ? 0 : pc) + '%';
    box.querySelector('.ph-dl-bar').style.display = pc == null ? 'none' : '';
    box.querySelector('.ph-dl-n').textContent = note || '';
  }
  function buttons(list) {
    ui(); var b = box.querySelector('.ph-dl-btns'); b.textContent = '';
    (list || []).forEach(function (x) { var e = el('button', 'ph-dl-b' + (x.small ? ' small' : ''), x.text, b); e.type = 'button'; e.onclick = x.go; });
  }
  function playNow() { buttons([]); show('Some files will load as you play.', null, '', 'warn'); waitPlay(false); }

  /* ---------- launch ---------- */
  waitPlay(true);
  if (start) { show('Getting the game ready...', 0, ''); }
  var s = document.createElement('script'); s.src = LIST + '?v=' + B;
  // the list doesn't come (no internet, a hung line): Play after 20 s, as the game was before
  var listT = setTimeout(function () { if (state.phase === 'check') { playNow(); } }, 20000);
  s.onload = function () { clearTimeout(listT); launch(); };
  s.onerror = function () { clearTimeout(listT); waitPlay(false); if (box) { box.remove(); } readyRes(false); };
  document.head.appendChild(s);

  function launch() {
    var L = window.OFFLINE; if (!L || !L.voice) { waitPlay(false); if (box) { box.remove(); } readyRes(false); return; }
    navigator.serviceWorker.register('sw.js?v=' + B).catch(function () {});
    filmFirst(function () { go(L, true); });
  }
  // The loading film (3 MB) first, then the hundreds of megabytes: beside them it came too late and the start screen
  // looked like a slide show (Daniel, 25 Dec). startscene.js says when it is all here, or can't play; 15 s at most.
  function filmFirst(then) {
    var done = false, t = 0;
    function on() { if (done) { return; } done = true; clearTimeout(t); document.removeEventListener('loadingfilm', on); then(); }
    if (window.LoadingFilmOn || !document.querySelector('#lf .lf-film')) { on(); return; }
    document.addEventListener('loadingfilm', on); t = setTimeout(on, 15000);
  }
  function go(L, first) {
    state.phase = 'download'; state.error = ''; buttons([]);
    var shownBar = false;
    // Looking through the kept files can itself be slow (14,000 voice lines took a minute on Daniel's laptop, 23 Dec):
    // "Play now" shows after the same 30 seconds, so this screen never traps her either.
    setTimeout(function () {
      if (state.phase !== 'download' || shownBar) { return; }
      buttons([{ text: 'Play now', small: true, go: function () { if (first) { readyRes(true); } playNow(); } }]);
    }, STALL_MS);
    download(L, function (p) {
      state.bytes = p.bytes; state.totalBytes = p.totalBytes; state.files = p.files; state.totalFiles = p.totalFiles; state.failed = p.failed;
      if (!p.totalFiles) { return; }
      if (first && !shownBar) { shownBar = true; readyRes(true); }
      var pc = Math.min(100, Math.floor(100 * p.bytes / Math.max(1, p.totalBytes)));
      show({ game: 'Loading the game', her: 'Loading her voice', voices: 'Loading the voices' }[p.stage] || 'Loading the game', pc, mb(p.bytes) + ' of ' + mb(p.totalBytes) + ' MB. Keep this screen open.');
      var has = !!box.querySelector('.ph-dl-b'), want = p.stalled || !navigator.onLine;
      if (want && !has) { buttons([{ text: 'Play now', small: true, go: playNow }]); } else if (!want && has) { buttons([]); }
    }).then(function (r) {
      if (!shownBar && first) { readyRes(false); }
      if (r.ok) {
        state.done = true; state.phase = 'done';
        show('Ready!', null, '', 'ok'); buttons([]);
        if (window.Speech && Speech.check) { Speech.check(); }
        waitPlay(false);
        return;
      }
      state.phase = 'error'; state.error = navigator.onLine ? 'some' : 'offline';
      show(navigator.onLine ? r.failed + ' files did not download.' : 'No internet.', null, 'Connect to the internet and try again.', 'warn');
      buttons([{ text: 'Try again', go: function () { go(L, false); } }, { text: 'Play now', small: true, go: playNow }]);
    }, function () {
      if (first) { readyRes(false); }
      state.phase = 'error'; state.error = 'storage';
      show('The phone could not keep the game files.', null, 'Play needs the internet for now.', 'warn');
      buttons([{ text: 'Play now', small: true, go: playNow }]);
    });
  }

  // the Play tap: ask the browser to keep the files and the save
  document.addEventListener('click', function once(e) {
    if (!e.target || !e.target.closest || !e.target.closest('#ph-play')) { return; }
    document.removeEventListener('click', once, true);
    try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); } } catch (err) {}
  }, true);
})();

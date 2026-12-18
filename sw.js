/* EnglishTown phone link: play with no internet (plans/phone-plan-2.md, step 1; plans/download-plan.md).
   Registered by ui/parts/offline.js, only on https (the hosted copy), once the start-up download is complete.
   The laptop, file:// and localhost never use it.
   offline-list.js (written by checks/publish-phone.sh) lists every file: core (scripts, styles, pictures, fonts),
   extra (the speech model) and voice.

   The page downloads every file itself, with a bar, before Play (ui/parts/offline.js); this worker only answers from
   what is kept, so nothing downloads while she plays. Two caches that live across versions:
     et-core   everything but voices. Scripts and styles are kept as name?v=<version>; pictures under their own name.
               The downloader removes an older version's files once the new version is complete.
     et-voice  voice lines and the speech model. Voice names carry a hash of the words, so a file never changes.
   The page itself (index.html) is fetched fresh when online (up to 4 s), else the kept copy, which the downloader
   writes only when all of that version's files are in. version.txt is never kept.
   Audio asked for in pieces (a Range header, as iPhone audio does) gets a proper 206 partial reply from the cache. */
'use strict';
importScripts('offline-list.js?v=' + (new URL(self.location.href).searchParams.get('v') || '0'));
var L = self.OFFLINE || { v: '0', core: [], voice: [] };
var CORE = 'et-core', VOICE = 'et-voice';

function url(p) { return new URL(p, self.registration.scope).href; }

// Nothing is fetched here: the page has already downloaded this version (and a worker updated by the browser on its
// own must never fetch or remove files under a game that is still running).
self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n !== CORE && n !== VOICE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// A cached whole file, answered as the piece the Range header asks for.
function ranged(req, res) {
  var m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m || !res) { return res; }
  return res.arrayBuffer().then(function (buf) {
    var size = buf.byteLength, a = m[1] === '' ? Math.max(0, size - parseInt(m[2] || '0', 10)) : parseInt(m[1], 10);
    var b = m[1] !== '' && m[2] !== '' ? Math.min(size - 1, parseInt(m[2], 10)) : size - 1;
    if (!(a <= b) || a >= size) { return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } }); }
    return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + a + '-' + b + '/' + size,
      'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
  });
}

// A voice line from its pack (checks/publish-phone.sh): packs/index.json, kept by the downloader, says where it sits.
var packIndex = null;
function fromPack(path, key) {
  var scope = new URL(self.registration.scope).pathname, rel = path.indexOf(scope) === 0 ? path.slice(scope.length) : path;
  rel = decodeURIComponent(rel);
  var ix = packIndex ? Promise.resolve(packIndex) : caches.open(CORE).then(function (c) { return c.match(url('packs/index.json')); })
    .then(function (r) { return r || fetch(url('packs/index.json') + '?t=' + Date.now()); })
    .then(function (r) { return r && r.ok ? r.json() : null; }).then(function (j) { if (j) { packIndex = j; } return j; });
  return ix.then(function (j) {
    if (!j) { return null; }
    var hit = null;
    j.packs.some(function (pk) { return pk.e.some(function (e) { if (e[0] === rel) { hit = { id: pk.id, off: e[1], len: e[2] }; return true; } return false; }); });
    if (!hit) { return null; }
    return fetch(url('packs/' + hit.id + '.bin') + '?t=1', { headers: { Range: 'bytes=' + hit.off + '-' + (hit.off + hit.len - 1) } }).then(function (r) {
      if (!r.ok || lies(r, '.bin')) { return null; }
      return r.arrayBuffer().then(function (b) {
        var u = new Uint8Array(b); if (r.status === 200) { u = u.slice(hit.off, hit.off + hit.len); }
        var head = { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(u.length) } };
        caches.open(VOICE).then(function (c) { c.put(key, new Response(u.slice(), head)); });
        return new Response(u, head);
      });
    });
  }).catch(function () { return null; });
}

// a Wi-Fi login page or a filter answering for a game file (a redirect, or HTML for anything but a page) is never kept
// (break test 2, B1; the same rule as lies() in ui/parts/offline.js)
function lies(r, p) { return !!r.redirected || (/html/i.test(r.headers.get('content-type') || '') && !/\.html?$/i.test(p || '')); }

function fromNet(req, cacheName, key) {
  // ask for the whole file (no Range), keep it, then answer
  return fetch(key, { cache: 'no-cache' }).then(function (r) {
    if (r && r.ok && r.status === 200 && !lies(r, new URL(key).pathname)) { var copy = r.clone(); caches.open(cacheName).then(function (c) { c.put(key, copy); }); }
    return r;
  });
}

self.addEventListener('fetch', function (ev) {
  var req = ev.request; if (req.method !== 'GET') { return; }
  var u = new URL(req.url); if (u.origin !== self.location.origin) { return; }
  var path = u.pathname;

  if (/\/version\.txt$/.test(path)) { return; }   // always the network: it says whether a new version is out
  if (u.searchParams.has('fp') || u.searchParams.has('t')) { return; }   // the downloader asking for a fresh copy: the network
  if (/\/packs\//.test(path)) { return; }   // the voice packs: only the downloader asks for them

  // the game's page (the site's root or index.html): fresh when online (up to 4 s), else the kept copy of the last
  // version that was fully downloaded.
  // Any other page (speech/test.html, minigames/test.html ...) is fetched fresh and kept under its own name.
  var scope = new URL(self.registration.scope).pathname;
  if (req.mode === 'navigate' && path !== scope && path !== scope + 'index.html') {
    var own = u.origin + path;
    ev.respondWith(fetch(req).then(function (r) {
      if (r && r.ok && r.status === 200) { var copy = r.clone(); caches.open(CORE).then(function (c) { c.put(own, copy); }); }
      return r;
    }).catch(function () { return caches.open(CORE).then(function (c) { return c.match(own); }).then(function (hit) { return hit || Response.error(); }); }));
    return;
  }
  if (path === scope || path === scope + 'index.html') {
    var page = url('index.html');
    ev.respondWith(new Promise(function (res) {
      var done = false, fall = function () { if (done) { return; } caches.open(CORE).then(function (c) { return c.match(page); }).then(function (hit) { if (!done && hit) { done = true; res(hit); } }); };
      var t = setTimeout(fall, 4000);
      fetch(req).then(function (r) {
        clearTimeout(t);
        // not kept here: the downloader keeps the page once every file it needs is in (ui/parts/offline.js)
        if (!done) { done = true; res(r); }
      }).catch(function () {
        clearTimeout(t);
        caches.open(CORE).then(function (c) { return c.match(page); }).then(function (hit) { if (!done) { done = true; res(hit || Response.error()); } });
      });
    }));
    return;
  }

  // the voice pack: cache first, forever
  if (/\/audio\/voice\/|\/models\//.test(path)) {   // (models/: a speech model, when there is one)
    var key = u.origin + path;
    ev.respondWith(caches.open(VOICE).then(function (c) { return c.match(key); }).then(function (hit) {
      if (hit) { return ranged(req, hit); }
      // not kept yet ("Play now" before the download finished): the line's bytes from its voice pack, else the file
      return fromPack(path, key).then(function (r) { return r || fromNet(req, VOICE, key); })
        .then(function (r) { return req.headers.get('range') && r.status === 200 ? ranged(req, r) : r; });
    }).catch(function () { return fetch(req); }));
    return;
  }

  // everything else: the exact file from the cache (the downloader keeps changed pictures up to date by fingerprint);
  // a file that isn't kept (not in the list) comes from the internet and is kept
  ev.respondWith(caches.open(CORE).then(function (c) {
    return c.match(req.url).then(function (hit) {
      if (hit) { return req.headers.get('range') ? ranged(req, hit) : hit; }
      return fromNet(req, CORE, req.url).catch(function () {
        // offline and never seen under this name: an older version of the same file is better than nothing
        return c.match(req.url, { ignoreSearch: true }).then(function (old) { return old || Response.error(); });
      });
    });
  }));
});

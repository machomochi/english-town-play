/* EnglishTown phone link: play with no internet (plans/phone-plan-2.md, step 1).
   Registered by ui/parts/offline.js, only on https (the hosted copy). The laptop, file:// and localhost never use it.
   offline-list.js (written by checks/publish-phone.sh) lists every file: core (scripts, styles, pictures, fonts) and voice.

   Two caches that live across versions, so a new version never downloads the 80 MB of voices again:
     et-core   everything but voices. Scripts and styles are asked for as name?v=<commit>, so a new version has new
               names and is fetched fresh; old versions are pruned when a new worker starts. Pictures are answered
               from the cache and quietly refreshed in the background.
     et-voice  voice lines. Their names carry a hash of the words, so a file never changes: cache first, forever.
   The page itself (index.html) is fetched fresh when online, from the cache when not. version.txt is never cached.
   Audio asked for in pieces (a Range header, as iPhone audio does) gets a proper 206 partial reply from the cache. */
'use strict';
importScripts('offline-list.js?v=' + (new URL(self.location.href).searchParams.get('v') || '0'));
var L = self.OFFLINE || { v: '0', core: [], voice: [] };
var V = L.v, CORE = 'et-core', VOICE = 'et-voice';
var VERSIONED = /\.(js|css|webmanifest)$/;

function url(p) { return new URL(p, self.registration.scope).href; }
function coreUrl(p) { return url(VERSIONED.test(p) ? p + '?v=' + V : p); }

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(CORE).then(function (c) {
    // one file at a time in small groups, so one missing file never stops the rest
    var list = ['index.html', 'offline-list.js'].concat(L.core), i = 0;
    function next() {
      var group = list.slice(i, i + 6); i += 6; if (!group.length) { return Promise.resolve(); }
      return Promise.all(group.map(function (p) {
        var u = p === 'index.html' ? url('index.html') : coreUrl(p);
        return c.match(u).then(function (hit) {
          if (hit && VERSIONED.test(p)) { return; }
          return fetch(u, { cache: 'no-cache' }).then(function (r) { if (r.ok) { return c.put(u, r); } }).catch(function () {});
        });
      })).then(next);
    }
    return next();
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.open(CORE).then(function (c) {
    // drop scripts and styles of older versions
    return c.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { var v = new URL(k.url).searchParams.get('v'); return v && v !== V ? c.delete(k) : null; }));
    });
  }).then(function () { return caches.keys(); }).then(function (names) {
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

function fromNet(req, cacheName, key) {
  // ask for the whole file (no Range), keep it, then answer
  return fetch(key, { cache: 'no-cache' }).then(function (r) {
    if (r && r.ok && r.status === 200) { var copy = r.clone(); caches.open(cacheName).then(function (c) { c.put(key, copy); }); }
    return r;
  });
}

self.addEventListener('fetch', function (ev) {
  var req = ev.request; if (req.method !== 'GET') { return; }
  var u = new URL(req.url); if (u.origin !== self.location.origin) { return; }
  var path = u.pathname;

  if (/\/version\.txt$/.test(path)) { return; }   // always the network: it says whether a new version is out

  // the game's page (the site's root or index.html): fresh when online (up to 4 s), else the kept copy.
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
        if (r && r.ok) { var copy = r.clone(); caches.open(CORE).then(function (c) { c.put(page, copy); }); }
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
      return hit ? ranged(req, hit) : fromNet(req, VOICE, key).then(function (r) { return req.headers.get('range') && r.status === 200 ? ranged(req, r) : r; });
    }).catch(function () { return fetch(req); }));
    return;
  }

  // everything else: the exact file from the cache; a picture (no ?v=) is refreshed in the background
  ev.respondWith(caches.open(CORE).then(function (c) {
    return c.match(req.url).then(function (hit) {
      if (hit) {
        if (!u.searchParams.get('v')) { ev.waitUntil(fetch(req.url, { cache: 'no-cache' }).then(function (r) { if (r.ok && r.status === 200) { return c.put(req.url, r); } }).catch(function () {})); }
        return req.headers.get('range') ? ranged(req, hit) : hit;
      }
      return fromNet(req, CORE, req.url).catch(function () {
        // offline and never seen under this name: an older version of the same file is better than nothing
        return c.match(req.url, { ignoreSearch: true }).then(function (old) { return old || Response.error(); });
      });
    });
  }));
});

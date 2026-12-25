/* Plays the loading film without a <video>: reads the mp4 itself and draws every picture on a canvas.
   Why: a phone in Low Power Mode (iPhone) or inside WeChat starts no video by itself, muted or not, so the loading screen
   fell back to six stills, which looked like a slide show (Daniel, 25 Dec: "it looks like its on powerpoint slides").
   Drawing is allowed there, and VideoDecoder (iPhone iOS 16.4 and later, Chrome, https only) unpacks the same film.mp4,
   so there is nothing more to download. Used by startscene.js only when the video doesn't start.
   FilmDraw.can()                       can this browser do it?
   FilmDraw.play(bytes, canvas, on)     bytes: the whole mp4 (ArrayBuffer), one H.264 track, no sound.
                                        on.start() first picture shown, on.loop() each time round, on.fail() can't go on.
                                        Returns { stop() }.
   Loaded before startscene.js. Saves nothing. */
(function () {
  'use strict';
  function can() { return typeof VideoDecoder === 'function' && typeof EncodedVideoChunk === 'function'; }

  // the mp4's own tables: where each picture sits, when it shows, which ones stand alone
  function read(buf) {
    var d = new DataView(buf);
    function kids(a, z) {
      var o = {};
      while (a + 8 <= z) {
        var n = d.getUint32(a), t = String.fromCharCode(d.getUint8(a + 4), d.getUint8(a + 5), d.getUint8(a + 6), d.getUint8(a + 7));
        if (n < 8) { break; }   // no box here is over 4 GB or runs to the end of the file
        o[t] = { a: a + 8, z: a + n }; a += n;
      }
      return o;
    }
    function into(b, names) { names.split(' ').forEach(function (n) { b = kids(b.a, b.z)[n]; }); return b; }
    var mdia = into({ a: 0, z: buf.byteLength }, 'moov trak mdia'), mdhd = into(mdia, 'mdhd'), tb = into(mdia, 'minf stbl');
    var scale = d.getUint32(mdhd.a + (d.getUint8(mdhd.a) ? 20 : 12)), box = kids(tb.a, tb.z);
    // the codec's own settings: stsd, then avc1 (78 bytes of picture facts), then avcC
    var avc1 = kids(box.stsd.a + 8, box.stsd.z).avc1, avcC = kids(avc1.a + 78, avc1.z).avcC;
    var hex = function (i) { return ('0' + d.getUint8(avcC.a + i).toString(16)).slice(-2); };
    function runs(b) { var out = [], n = d.getUint32(b.a + 4); for (var i = 0; i < n; i++) { for (var k = d.getUint32(b.a + 8 + i * 8), v = d.getInt32(b.a + 12 + i * 8); k > 0; k--) { out.push(v); } } return out; }
    var n = d.getUint32(box.stsz.a + 8), same = d.getUint32(box.stsz.a + 4), steps = runs(box.stts), late = box.ctts ? runs(box.ctts) : [], keys = {}, i;
    if (box.stss) { for (i = 0; i < d.getUint32(box.stss.a + 4); i++) { keys[d.getUint32(box.stss.a + 8 + i * 4) - 1] = 1; } }
    var chunks = d.getUint32(box.stco.a + 4), rules = d.getUint32(box.stsc.a + 4), pics = [], t = 0, r = 0, end = 0, first = Infinity;
    for (var c = 0; c < chunks; c++) {
      while (r + 1 < rules && d.getUint32(box.stsc.a + 8 + (r + 1) * 12) <= c + 1) { r++; }
      var at = d.getUint32(box.stco.a + 8 + c * 4), per = d.getUint32(box.stsc.a + 12 + r * 12);
      for (var j = 0; j < per && pics.length < n; j++) {
        i = pics.length; var size = same || d.getUint32(box.stsz.a + 12 + i * 4), show = t + (late[i] || 0);
        pics.push({ at: at, size: size, show: show, key: !box.stss || !!keys[i] });
        first = Math.min(first, show); end = Math.max(end, show + steps[i]); at += size; t += steps[i];
      }
    }
    pics.forEach(function (p) { p.us = Math.round((p.show - first) / scale * 1e6); });
    return { pics: pics, us: Math.round((end - first) / scale * 1e6), config: { codec: 'avc1.' + hex(1) + hex(2) + hex(3), description: new Uint8Array(buf, avcC.a, avcC.z - avcC.a) } };
  }

  function play(buf, canvas, on) {
    var film, dec = null, ready = [], next = 0, round = 0, t0 = 0, shownRound = 0, over = false, begun = false, tries = 0, sent = 0, got = 0, moved = 0;
    var c = canvas.getContext('2d'), HOLD = 14;   // pictures unpacked or on their way at once: phones have few to spare
    try { film = read(buf); if (!film.pics.length) { throw new Error('empty'); } } catch (e) { setTimeout(fail, 0); return { stop: stop }; }
    function drop() { ready.forEach(function (f) { f.close(); }); ready = []; if (dec) { try { dec.close(); } catch (e) {} } dec = null; }
    function stop() { over = true; drop(); }
    function fail() { if (over) { return; } stop(); on.fail(); }
    // (again) from the first picture: at the start, and when the phone took the decoder away while she was in another app
    function open() {
      drop(); if (++tries > 6) { fail(); return; }
      next = round = shownRound = sent = got = t0 = 0; moved = performance.now();
      var mine;
      try {
        mine = dec = new VideoDecoder({
          output: function (f) { if (over || dec !== mine) { f.close(); return; } got++; ready.push(f); },
          error: function () { if (!over && dec === mine) { dec = null; if (!document.hidden) { open(); } } }
        });
        dec.configure(film.config);
      } catch (e) { fail(); }
    }
    function feed() {
      while (dec && dec.state === 'configured' && sent - got + ready.length < HOLD) {
        var p = film.pics[next];
        dec.decode(new EncodedVideoChunk({ type: p.key ? 'key' : 'delta', timestamp: p.us + round * film.us, data: new Uint8Array(buf, p.at, p.size) }));
        sent++; if (++next === film.pics.length) { next = 0; round++; }
      }
    }
    function tick(now) {
      if (over) { return; }
      if (!canvas.isConnected) { stop(); return; }
      requestAnimationFrame(tick);
      if (!dec) { open(); if (over) { return; } }
      try { feed(); } catch (e) { open(); return; }
      if (!ready.length) { if (now - moved > 3000) { open(); } return; }
      if (!t0 || now - t0 - ready[0].timestamp / 1000 > 250) { t0 = now - ready[0].timestamp / 1000; }   // the start, or back from another app: go on from here
      var due = (now - t0) * 1000, f = null;
      while (ready.length && ready[0].timestamp <= due + 2000) { if (f) { f.close(); } f = ready.shift(); }
      if (!f) { return; }
      if (canvas.width !== f.displayWidth) { canvas.width = f.displayWidth; canvas.height = f.displayHeight; }
      c.drawImage(f, 0, 0); moved = now;
      var r = Math.floor(f.timestamp / film.us); f.close();
      if (!begun) { begun = true; on.start(); }
      if (r > shownRound) { shownRound = r; tries = 0; on.loop(); }
    }
    requestAnimationFrame(tick);
    return { stop: stop };
  }

  window.FilmDraw = { can: can, play: play };
})();

/* EnglishTown: July's things (Sunny Island): every 'si-' prop. The pictures are assets/world/july-prop-<name>.png,
   drawn by tools/draft/july/props_july.py, which also writes the PICS block below (sizes, lamps, boards, flags and moving
   pieces in the picture's own pixels). Nothing is drawn until a picture has loaded. Loaded by levels/later.js in July
   only. Plain script. Needs js/core/view.js, props.js, town.js, light.js, shadow.js.
   The list with footprints: tools/draft/july/props-ids.md.

   What blocks her: `walls`, small boxes in screen pixels from the prop's bottom middle [x0, y0, x1, y1] (y up is
   negative), so a palm stops her at its trunk and the arch only at its two posts. No walls: she walks through.

   Settings on a placed prop: flip:1 faces the other way (boats, chairs, palms, rocks); v picks a version; text and lines
   write on a board. SIProps.rain = true shuts every umbrella and folds the chairs; o.shut (true or false) decides one. */
(function () {
  'use strict';
  var Town = window.Town, Props = window.Props, View = window.View, Pix = window.Pix;
  if (!Town || !Props || !View || !Pix) { return; }
  var r = Pix.r, TS = 32, T = 16, hash = Pix.hash;
  /* PICS */
  var PICS = {
    "palm": {"crown":[54,62],"w":112,"h":136},
    "palm-2": {"crown":[62,60],"w":124,"h":112},
    "umbrella-red": {"w":80,"h":84},
    "umbrella-red-shut": {"w":80,"h":84},
    "umbrella-blue": {"w":80,"h":84},
    "umbrella-blue-shut": {"w":80,"h":84},
    "umbrella-yellow": {"w":80,"h":84},
    "umbrella-yellow-shut": {"w":80,"h":84},
    "beach-chair": {"w":40,"h":44},
    "beach-chair-1": {"w":40,"h":44},
    "chairs-stacked": {"w":44,"h":46},
    "weather-board": {"board":[11,23,42,24],"w":64,"h":70},
    "island-arch": {"board":[8,31,152,25],"tilt":-0.026,"w":168,"h":124},
    "ferry-bell": {"w":32,"h":62},
    "ferry-bell-1": {"w":32,"h":62},
    "tea-table": {"w":48,"h":38},
    "luggage": {"w":54,"h":42},
    "net-rack": {"w":96,"h":68},
    "fish-raft": {"pens":[[29,50],[87,50],[87,30]],"flag":[110,2],"w":128,"h":76},
    "half-boat": {"w":200,"h":108},
    "bandstand": {"neon":[[11,126],[12,128],[14,130],[15,132],[17,133],[18,135],[20,136],[23,138],[26,140],[28,141],[31,142],[34,144],[37,145],[40,146],[44,147],[47,148],[50,149],[54,150],[57,151],[61,151],[65,152],[68,153],[72,153],[124,153],[128,153],[132,152],[135,151],[139,151],[143,150],[146,149],[149,148],[153,147],[156,146],[159,145],[162,143],[165,142],[168,140],[170,139],[173,138],[176,135],[177,135],[179,132],[180,132],[182,129],[183,128]],"lamps":[[183,58],[13,57],[37,82],[97,92],[158,82]],"w":196,"h":172},
    "surfboards": {"w":72,"h":78},
    "lifeguard-tower": {"flag":[67,3],"w":80,"h":116},
    "photo-string": {"w":96,"h":60},
    "moon-rock": {"w":128,"h":88},
    "rock-pool": {"w":96,"h":54},
    "beach-rocks": {"w":64,"h":44},
    "sandcastle": {"w":54,"h":42},
    "sandcastle-1": {"w":54,"h":42},
    "sandcastle-2": {"w":54,"h":42},
    "bottle": {"w":20,"h":14},
    "driftwood-chair": {"w":44,"h":54},
    "postcard-rack": {"w":30,"h":58},
    "postbox-stuffed": {"w":34,"h":48},
    "wish-boards": {"w":96,"h":72},
    "well": {"w":58,"h":74},
    "bike-rack-rusty": {"w":104,"h":52},
    "shell-baskets": {"w":64,"h":36},
    "lanterns-string": {"bits":[[7,5,16,18],[33,9,16,18],[59,11,16,18],[85,11,16,18],[111,9,16,18],[137,5,16,18]],"lamps":[[15,13],[41,17],[67,19],[93,19],[119,17],[145,13]],"w":160,"h":30},
    "flags-string": {"bits":[[4,4,14,15],[18,6,14,15],[32,8,14,15],[46,9,14,15],[60,10,14,15],[74,10,14,15],[88,10,14,15],[102,9,14,15],[116,8,14,15],[130,6,14,15],[144,4,14,15]],"w":160,"h":28},
    "buoy": {"lamps":[[12,6]],"w":24,"h":36},
    "crab": {"w":20,"h":13},
    "crab-1": {"w":20,"h":13},
    "starfish": {"w":13,"h":12},
    "beach-grass": {"w":38,"h":26},
    "gramophone": {"w":30,"h":44},
    "rain-gauge": {"flag":[20,7],"w":44,"h":92},
    "washing": {"w":128,"h":76},
    "washing-bits": {"bits":[[0,0,40,54],[41,0,28,52],[70,0,28,30]],"w":100,"h":56},
    "shell-poem": {"w":24,"h":24},
    "steamer": {"src":"june-prop-steamship","win":[[153,196,10,9],[175,196,10,9],[197,196,10,9],[219,196,8,8],[241,196,10,9],[263,196,10,9],[285,196,10,9],[307,196,10,9],[329,196,10,9],[351,196,8,8],[373,196,10,9],[395,196,10,9],[417,196,10,9],[439,196,10,9],[181,150,10,9],[203,150,10,9],[225,150,10,9],[247,150,10,9],[269,150,10,9],[291,150,8,8],[313,150,10,9],[335,150,10,9],[357,150,10,9],[379,150,10,9],[401,150,10,9],[361,101,8,9],[372,101,8,9],[383,101,8,9],[394,101,8,9],[405,101,8,9],[416,101,8,9]],"w":604,"h":318},
    "ferry-white": {"src":"prop-ferry","win":[[149,102,17,15],[174,102,17,15],[200,102,17,15],[228,102,17,15],[253,102,17,15],[279,102,17,15]],"w":445,"h":216}
  };
  /* END PICS */
  var SI = window.SIProps = { PICS: PICS, rain: false };
  var path = function (n) { return 'assets/world/' + (PICS[n] && PICS[n].src || 'july-prop-' + n) + '.png'; };
  // A name ending in ~ is the picture turned to face the other way (a placed prop with flip:1), made once.
  var turned = {};
  function img(n) {
    if (n.slice(-1) !== '~') { return View.img(path(n)); }
    var im = View.img(path(n.slice(0, -1))), k = turned[n], x; if (!im) { return null; }
    if (!k) { k = turned[n] = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; x = k.getContext('2d'); x.translate(k.width, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); }
    return k;
  }
  function facing(n, o) {
    if (!o.flip || !PICS[n] || n === 'steamer') { return n; } var P = PICS[n], q = n + '~', f;
    if (!PICS[q]) {
      f = PICS[q] = { w: P.w, h: P.h };
      Object.keys(P).forEach(function (k) { if (Array.isArray(P[k]) && Array.isArray(P[k][0])) { f[k] = P[k].map(function (a) { a = a.slice(); a[0] = P.w - a[0] - (a.length > 3 ? a[2] : 1); return a; }); } else if (k !== 'w' && k !== 'h') { f[k] = P[k]; } });
    }
    return q;
  }
  Object.keys(PICS).forEach(img);// ask for every picture at once, so none pops in later
  var still = function () { return View.still && View.still(); };
  var isDark = function () { return !!(window.Light && Light.dark && Light.dark('out') && window.ET && ET.G && ET.G.scene === 'out'); };
  var seedOf = function (o) { return hash((o.x || 0) * 3 + 1, (o.y || 0) * 5 + 2, 23); };

  /* ---------- drawing ---------- */
  // Left edge and top edge of picture n when its bottom middle stands on the bottom middle of a footprint w px wide.
  var X0 = function (n, w) { return Math.round(w / 2) - (PICS[n].w >> 1); }, Y0 = function (n) { return -PICS[n].h; };
  function put(c, n, w, dx, dy) { var im = img(n); if (im && PICS[n]) { c.drawImage(im, X0(n, w) + (dx || 0), Y0(n) + (dy || 0)); } return im; }
  function part(c, im, x, y, w, h, X, Y) { if (w > 0 && h > 0) { c.drawImage(im, x, y, w, h, X, Y, w, h); } }
  // Foam and a dark line where a thing meets the turquoise water, w px wide, left end at x.
  function waterline(c, x, w, t) {
    var i, k, s = still() ? 0 : Math.floor(t * 1.4); r(c, x + 2, -2, w - 4, 3, 'rgba(20,58,92,.42)');
    for (i = 0; i < w; i += 9) { k = hash(i, s % 7, 31); if (k > 0.35) { r(c, x + i, k > 0.7 ? 1 : 0, 4 + Math.floor(k * 5), 1, k > 0.6 ? '#f3f5f6' : '#befffa'); } }
  }
  var bobOf = function (o, t, sp) { return still() ? 0 : Math.round(Math.sin(t * (sp || 1.2) + (o.x || 0) * 0.7) * 0.9); };
  // A puff of smoke: square clusters that rise, drift and thin out.
  function puffs(c, x, y, t, o) {
    var n = o.n || 6, s = still() ? 0 : t, i, k, sz, px, py; c.save();
    for (i = 0; i < n; i++) {
      k = ((s * (o.speed || 0.16)) + i / n) % 1; sz = Math.round((o.size || 4) * (0.6 + k * 1.6)); px = Math.round(x + k * (o.dx || 0) + Math.sin(i * 2.4 + k * 5) * (o.wob || 2)); py = Math.round(y - k * (o.up || 30));
      c.globalAlpha = (o.a || 0.5) * (1 - k) * (k < 0.08 ? k / 0.08 : 1); c.fillStyle = '#e7edf2'; c.fillRect(px - sz, py - (sz >> 1), sz * 2, sz); c.fillRect(px - (sz >> 1), py - sz, sz, sz * 2); c.fillStyle = '#c9c5d3'; c.fillRect(px - (sz >> 1), py + (sz >> 1), sz, Math.max(1, sz >> 1));
    }
    c.restore();
  }
  // Palm leaves: the crown's outer columns dip and lift a pixel or two, the middle and the trunk stay.
  function palm(c, n, w, o, t) {
    var im = img(n), P = PICS[n], x = X0(n, w), y = Y0(n), a = still() ? 0 : Math.sin(t * 1.1 + seedOf(o) * 9) + 0.5 * Math.sin(t * 0.47 + seedOf(o) * 5), k = Math.round(a * 0.8), m = P.crown[0], H = P.crown[1], e, i, X = 0;
    var L = [[m - 38, 2 * k], [m - 20, k], [m + 20, 0], [m + 38, -k], [P.w, -2 * k]]; if (!im) { return; }
    for (i = 0; i < L.length; i++) { e = Math.min(P.w, L[i][0]); part(c, im, X, 0, e - X, H, x + X, y + L[i][1]); X = Math.max(X, e); }
    part(c, im, 0, H, P.w, P.h - H, x, y + H);
  }
  // Things on a rope: each piece swings below it; low = the lower half swings further (flags, cloth).
  var ROPE = 120, upOf = function (o) { return o.lift != null ? 0 : ROPE; };// a rope hangs this many px up unless the map gives its own lift
  function swing(c, n, w, o, t, low) {
    var im = img(n), P = PICS[n], x = X0(n, w), y = Y0(n) - upOf(o), X = 0; if (!im) { return; }
    P.bits.forEach(function (b, i) {
      var k = still() ? 0 : Math.sin(t * 1.7 + i * 0.9 + seedOf(o) * 7) + 0.6 * Math.sin(t * 0.7 + i * 0.4), d = k > 0.75 ? 1 : k < -0.75 ? -1 : 0, m = b[1] + (low ? b[3] >> 1 : 0);
      part(c, im, X, 0, b[0] - X, P.h, x + X, y); part(c, im, b[0], 0, b[2], m, x + b[0], y); part(c, im, b[0], m, b[2], P.h - m, x + b[0] + d, y + m); X = b[0] + b[2];
    });
    part(c, im, X, 0, P.w - X, P.h, x + X, y);
  }
  // A cloth flag on a pole: columns that follow each other in a slow wave.
  function flag(c, x, y, w, h, t, col, hi, lo) {
    var i, k, s = still() ? 0 : t * 5; for (i = 0; i < w; i++) { k = Math.sin(s - i * 0.55); var d = Math.round(k * Math.min(1.6, i / 5)), hh = h - Math.round(i * h * 0.35 / w); r(c, x + i, y + d - 1, 1, hh + 2, '#5f1f2c'); r(c, x + i, y + d, 1, hh, k > 0.45 ? hi : k < -0.45 ? lo : col); }
    r(c, x + w, y + Math.round(Math.sin(s - w * 0.55) * 1.6), 1, h - Math.round(h * 0.35), '#5f1f2c');
  }
  // Words on a board; the arch's board leans, so each letter steps with it.
  function words(c, n, w, lines, ink, tilt) {
    var P = PICS[n], b = P.board, k; if (!b || !View.pixText || !lines.length) { return; } k = Math.min(2, Math.max(1, Math.floor((b[2] - 4) / Math.max.apply(null, lines.map(function (s) { return View.pixW(s, 1); })))), Math.max(1, Math.floor(b[3] / (lines.length * 8))));
    lines.forEach(function (s, i) {
      var cy = Y0(n) + b[1] + Math.round(b[3] * (i + 0.5) / lines.length), cx = X0(n, w) + b[0] + (b[2] >> 1), W = View.pixW(s, k), at = cx - (W >> 1), j, q, lw, dy;
      for (j = 0; j < s.length; j++) { lw = View.pixW(s[j], k); q = View.pixW(s.slice(0, j + 1), k) - lw; dy = cy + Math.round((at + q - cx) * (tilt || 0)); if (s[j] === ':') { r(c, at + q + (lw >> 1), dy - k, k, k, ink); r(c, at + q + (lw >> 1), dy + k, k, k, ink); } else if (s[j] !== ' ') { View.pixText(c, s[j], at + q + lw / 2, dy, k, ink); } }
    });
  }

  /* def(id, picture, tiles wide, tiles deep, walls, more)
     more: water (bobs, foam, no shadow), pick(o) another picture, paint(c, n, w, o, t) instead of the plain picture,
     draw(c, w, o, t, y, n) after it, before(...), lights(P, o) list of [x, y, radius, 0 = no bright dot, dot size, colour]
     in picture px that glow at dusk, oval: a small round shadow at its foot, shade: shadow strength (0 = none) */
  function def(id, n, fw, fh, walls, m) {
    m = m || {};
    var pic = function (o) { return facing(m.pick ? m.pick(o) : n, o); };
    Props.def('si-' + id, {
      fw: fw, fh: fh, solid: !!walls, walls: walls, isle: m, pic: pic, flat: !!m.flat, lift: m.lift, board: PICS[n] && PICS[n].board,
      draw: function (c, w, h, o, t) {
        t = t || 0; var k = pic(o), y = m.water && !o.still ? bobOf(o, t, m.sp) : 0; if (!img(k)) { return; }
        if (m.before) { m.before(c, w, o, t, y, k); }
        if (m.paint) { m.paint(c, k, w, o, t); } else { put(c, k, w, 0, y); }
        if (m.water) { waterline(c, X0(k, w) + (m.keel || 0), PICS[k].w - (m.keel || 0) * 2, t); }
        if (isDark()) { glowOn(c, k, w, m.lift ? -upOf(o) : y, m, o); }
        if (m.draw) { m.draw(c, w, o, t, y, k); }
      },
      shadow: m.water || m.flat || m.shade === 0 ? false : function (c, w, h, o) {
        var k = pic(o), im = img(k); if (!im || !window.Shadow) { return; }
        if (m.oval) { View.oval(c, Math.round(w / 2) + 2, -2, m.oval, Math.max(3, Math.round(m.oval * 0.3)), 0.3); }
        Shadow.cast(c, im, 0, 0, PICS[k].w, PICS[k].h, X0(k, w), -1, m.shade || 0.24);
      }
    });
  }
  function glowOn(c, n, w, y, m, o) {// lit glass and lamps on the picture itself, at dusk
    var P = PICS[n], x = X0(n, w), Y = Y0(n) + y;
    if (P.win && !o.dark) { c.save(); c.globalAlpha = 0.8; P.win.forEach(function (q) { r(c, x + q[0], Y + q[1], q[2], q[3], '#ffcb68'); }); c.globalAlpha = 0.45; P.win.forEach(function (q) { r(c, x + q[0], Y + q[1], q[2], Math.max(1, q[3] >> 2), '#ffe9a8'); }); c.restore(); }
    (m.lights ? m.lights(P, o) : []).forEach(function (q) { if (q[3] === 0) { return; } var s = q[4] || 1; r(c, x + q[0] - s, Y + q[1] - s, s * 2, s * 2, '#fff4c8'); });
  }
  var lamps = function (rad, s) { return function (P) { return (P.lamps || []).map(function (q) { return [q[0], q[1], rad, 1, s || 1]; }); }; };
  var shut = function (o) { return o.shut != null ? !!o.shut : !!SI.rain; }, evenly = function (o, n) { return o.v != null ? (o.v % n + n) % n : Math.floor(hash(o.x, o.y, 6) * n); };

  /* ---------- the beach ---------- */
  ['palm', 'palm-2'].forEach(function (n) { def(n, n, 1, 1, [[-8, -10, 8, 0]], { oval: 11, shade: 0.2, paint: palm }); });
  ['red', 'blue', 'yellow'].forEach(function (k) { def('umbrella-' + k, 'umbrella-' + k, 1, 1, [[-17, -15, 17, -1]], { oval: 20, shade: 0.2, pick: function (o) { return 'umbrella-' + k + (shut(o) ? '-shut' : ''); } }); });
  def('beach-chair', 'beach-chair', 1, 1, [[-16, -14, 16, 0]], { pick: function (o) { return shut(o) ? 'chairs-stacked' : evenly(o, 2) ? 'beach-chair-1' : 'beach-chair'; } });
  def('chairs-stacked', 'chairs-stacked', 1, 1, [[-18, -12, 18, 0]]);
  def('surfboards', 'surfboards', 2, 1, [[-34, -12, 34, 0]]);
  def('lifeguard-tower', 'lifeguard-tower', 2, 1, [[-28, -24, 28, -2]], { shade: 0.18, draw: function (c, w, o, t, y, n) { var q = PICS[n].flag; flag(c, X0(n, w) + q[0], Y0(n) + q[1] + 1, 11, 8, t + 2, '#f36c68', '#f49eab', '#c43836'); } });
  def('photo-string', 'photo-string', 3, 1, [[-47, -8, -36, 0], [36, -8, 47, 0]], { shade: 0.14 });
  def('bandstand', 'bandstand', 6, 3, [[-88, -76, 88, -22], [-60, -92, 60, -4]], {
    shade: 0.18, lights: function (P) { return P.lamps.map(function (q) { return [q[0], q[1], 24, 1, 1]; }).concat(P.neon.filter(function (q, i) { return i % 7 === 3; }).map(function (q) { return [q[0], q[1], 14, 0, 1, '150,50,50']; })); },
    draw: function (c, w, o, t, y, n) {// June's neon tube glows a little by day too, and flickers now and then
      var x = X0(n, w), Y = Y0(n), on = still() || hash(Math.floor(t * 9), 3, 8) > 0.06 || Math.sin(t * 0.7) < 0.6; if (!on) { return; }
      c.save(); c.globalAlpha = isDark() ? 0.85 : 0.35; PICS[n].neon.forEach(function (q) { r(c, x + q[0] - 1, Y + q[1] - 1, 3, 3, '#ff8f8a'); r(c, x + q[0] - 1, Y + q[1], 3, 1, '#fff4f0'); }); c.restore();
    }
  });
  def('beach-rocks', 'beach-rocks', 2, 1, [[-30, -18, 30, -1]]);
  def('rock-pool', 'rock-pool', 3, 1, [[-44, -30, 44, -2]], {
    shade: 0.16, draw: function (c, w, o, t, y, n) {// two glints that slide over the pool
      if (still()) { return; } [0, 1].forEach(function (i) { var k = (t * 0.35 + i * 0.5 + seedOf(o)) % 1; if (k < 0.55) { r(c, X0(n, w) + 32 + i * 18 + Math.round(k * 12), Y0(n) + 24 + i * 9, 4, 1, '#ffffff'); } });
    }
  });
  def('moon-rock', 'moon-rock', 4, 2, [[-58, -46, 58, -4]], { shade: 0.2 });
  def('sandcastle', 'sandcastle', 2, 1, [[-23, -14, 23, -1]], { shade: 0.18, pick: function (o) { return ['sandcastle', 'sandcastle-1', 'sandcastle-2'][Math.max(0, Math.min(2, o.v || 0))]; } });
  def('driftwood-chair', 'driftwood-chair', 1, 1, [[-17, -14, 17, 0]]);
  def('bottle', 'bottle', 1, 1, null, { shade: 0 });
  def('starfish', 'starfish', 1, 1, null, { shade: 0, flat: true });
  def('shell-poem', 'shell-poem', 1, 1, null, { shade: 0.16 });
  def('beach-grass', 'beach-grass', 1, 1, null, {
    shade: 0.14, paint: function (c, n, w, o, t) { var im = img(n), P = PICS[n], k = still() ? 0 : Math.round(Math.sin(t * 1.4 + seedOf(o) * 9) * 0.9); part(c, im, 0, 0, P.w, 11, X0(n, w) + k, Y0(n)); part(c, im, 0, 11, P.w, P.h - 11, X0(n, w), Y0(n) + 11); }
  });
  // It waits, walks sideways a few steps, waits, and walks back.
  var crabAt = function (o, t) { var L = 11, k = ((still() ? 0 : t) + seedOf(o) * 9) % L, a = 26; return k < 3 ? [0, 0] : k < 5 ? [(k - 3) / 2 * a, 1] : k < 9 ? [a, 0] : [a * (1 - (k - 9) / 2), 1]; };
  def('crab', 'crab', 1, 1, null, {
    shade: 0, before: function (c, w, o, t) { r(c, Math.round(w / 2) - 8 + Math.round(crabAt(o, t)[0]), -1, 17, 2, 'rgba(60,34,30,.28)'); },
    paint: function (c, n, w, o, t) { var q = crabAt(o, t), f = q[1] ? Math.floor(t * 7) % 2 : Math.floor(t * 0.9 + seedOf(o) * 5) % 5 === 0 && !still(); put(c, f ? facing('crab-1', o) : n, w, Math.round(q[0]), q[1] && f ? -1 : 0); }
  });

  /* ---------- the harbour ---------- */
  def('island-arch', 'island-arch', 5, 1, [[-76, -13, -53, 0], [53, -13, 76, 0]], { shade: 0.16, draw: function (c, w, o, t, y, n) { words(c, n, w, [o.text == null ? 'SUNNY ISLAND' : o.text].filter(Boolean), '#2f5d73', PICS[n].tilt); } });
  def('weather-board', 'weather-board', 2, 1, [[-30, -10, 30, 0]], { draw: function (c, w, o, t, y, n) { words(c, n, w, typeof o.lines === 'function' ? o.lines() || [] : o.lines || (o.text ? [o.text] : []), '#fbf9eb'); } });
  def('ferry-bell', 'ferry-bell', 1, 1, [[-14, -9, 6, 0]], { oval: 8, pick: function (o) { return o.v ? 'ferry-bell-1' : 'ferry-bell'; } });
  def('tea-table', 'tea-table', 2, 1, [[-21, -18, 21, 0]]);
  def('luggage', 'luggage', 2, 1, [[-25, -14, 25, 0]]);
  def('net-rack', 'net-rack', 3, 1, [[-46, -8, 46, 0]], { shade: 0.16 });
  def('postcard-rack', 'postcard-rack', 1, 1, [[-10, -10, 10, 0]]);
  def('postbox-stuffed', 'postbox-stuffed', 1, 1, [[-12, -12, 12, 0]]);
  def('shell-baskets', 'shell-baskets', 2, 1, [[-29, -20, 29, 0]]);
  def('bike-rack-rusty', 'bike-rack-rusty', 3, 1, [[-48, -12, 48, 0]]);
  def('half-boat', 'half-boat', 6, 2, [[-92, -40, 92, -4]], { shade: 0.2 });
  def('fish-raft', 'fish-raft', 4, 2, [[-62, -52, 62, 0]], {
    water: 1, sp: 0.9, keel: 6, draw: function (c, w, o, t, y, n) {// now and then a fish jumps in a pen
      var P = PICS[n], x = X0(n, w), Y = Y0(n) + y, q = P.pens[0], k = (t + seedOf(o) * 7) % 7, i = Math.floor((t + seedOf(o) * 7) / 7) % P.pens.length; q = P.pens[i]; flag(c, x + P.flag[0], Y + P.flag[1], 9, 7, t, '#f36c68', '#f49eab', '#c43836'); if (still() || k > 1) { return; }
      var fx = x + q[0] + Math.round(k * 9), fy = Y + q[1] - Math.round(Math.sin(k * Math.PI) * 9); r(c, x + q[0] - 2, Y + q[1] + 2, 5, 1, '#befffa'); if (k > 0.1 && k < 0.9) { r(c, fx, fy, 5, 2, '#f36c68'); r(c, fx, fy + 1, 4, 1, '#f49eab'); r(c, fx - 2, fy - 1 + (k > 0.5 ? 0 : 1), 2, 2, '#c43836'); }
    }
  });
  def('buoy', 'buoy', 1, 1, [[-8, -8, 8, 0]], { water: 1, sp: 1.7, keel: 4, lights: lamps(14) });
  // The boats are pictures the game already has; the steamer never turns, or its name would read backwards: June's steamer (day 1 and 2; still:1 when it sits on the sand) and the white ferry.
  def('steamer', 'steamer', 16, 3, [[-270, -84, 280, 0]], {
    water: 1, sp: 0.7, keel: 36, lights: function (P) { return P.win.filter(function (q, i) { return i % 3 === 1; }).map(function (q) { return [q[0] + 5, q[1] + 4, 24, 0]; }); },
    before: function (c, w, o, t, y, n) { puffs(c, X0(n, w) + 278, Y0(n) + 6 + y, t, { n: 9, up: 70, dx: -96, size: 9, a: 0.6, speed: 0.07, wob: 5 }); }
  });
  def('ferry-white', 'ferry-white', 14, 3, [[-216, -84, 216, 0]], {
    water: 1, sp: 0.8, keel: 22, lights: function (P) { return P.win.map(function (q) { return [q[0] + 9, q[1] + 8, 22, 0]; }); },
    draw: function (c, w, o, t, y, n) { if (!o.off) { puffs(c, X0(n, w) + (o.flip ? PICS[n].w - 165 : 165), Y0(n) + 4 + y, t, { n: 6, up: 36, dx: o.flip ? 40 : -40, size: 5, a: 0.5, speed: 0.1, wob: 3 }); } }
  });

  /* ---------- the village and the hill ---------- */
  def('wish-boards', 'wish-boards', 3, 1, [[-46, -10, 46, 0]]);
  def('well', 'well', 2, 1, [[-22, -22, 22, -1]]);
  def('gramophone', 'gramophone', 1, 1, [[-12, -9, 12, 0]], {
    draw: function (c, w, o, t, y, n) {// small notes while it plays (o.play)
      if (!o.play || still()) { return; } [0, 1, 2].forEach(function (i) { var k = (t * 0.4 + i / 3) % 1, x = Math.round(w / 2) - 10 - Math.round(k * 12) + Math.round(Math.sin(k * 7 + i) * 2), Y = Y0(n) + 6 - Math.round(k * 26); c.save(); c.globalAlpha = 1 - k; r(c, x, Y, 3, 2, '#5f1f2c'); r(c, x + 2, Y - 6, 1, 7, '#5f1f2c'); r(c, x + 3, Y - 6, 2, 2, '#5f1f2c'); c.restore(); });
    }
  });
  def('rain-gauge', 'rain-gauge', 1, 1, [[-14, -9, 10, 0]], { oval: 9, draw: function (c, w, o, t, y, n) { var q = PICS[n].flag; flag(c, X0(n, w) + q[0], Y0(n) + q[1], 17, 10, t, '#f36c68', '#f49eab', '#c43836'); } });
  def('washing', 'washing', 4, 1, [[-63, -7, -52, 0], [52, -7, 63, 0]], {
    shade: 0.14, draw: function (c, w, o, t, y, n) {// the robe, the long gown and the T-shirt, each moving by itself
      var im = img('washing-bits'), P = PICS['washing-bits'], x = Math.round(w / 2) - 49, Y = Y0(n) + 10; if (!im) { return; }
      P.bits.forEach(function (b, i) {
        var k = still() ? 0 : Math.sin(t * 1.4 + i * 1.5 + seedOf(o) * 6) + Math.sin(t * 0.6 + i) * 0.6, a = Math.round(k * 0.8), y0 = Y + (i === 1 ? 1 : 0), m1 = 12, m2 = Math.round(b[3] * 0.55);
        part(c, im, b[0], 0, b[2], m1, x, y0); part(c, im, b[0], m1, b[2], m2 - m1, x + (Math.abs(k) > 1.1 ? a : 0), y0 + m1); part(c, im, b[0], m2, b[2], b[3] - m2, x + a, y0 + m2); r(c, x + 9, y0 - 2, 2, 5, '#c88133'); r(c, x + b[2] - 11, y0 - 2, 2, 5, '#c88133'); x += b[2] + 1;
      });
    }
  });

  /* ---------- on ropes, for the evening and for Dry Day ---------- */
  def('lanterns-string', 'lanterns-string', 5, 1, null, {
    shade: 0, lift: ROPE, paint: function (c, n, w, o, t) { swing(c, n, w, o, t); },
    lights: function (P, o) { var t = still() ? 0 : Date.now() / 1000; return P.lamps.map(function (q, i) { return [q[0], q[1], hash(Math.floor(t * 7) + i * 31, o.x || 0, 14) > 0.9 ? 21 : 25, 1, 2, '165,110,40']; }); }
  });
  def('flags-string', 'flags-string', 5, 1, null, { shade: 0, lift: ROPE, paint: function (c, n, w, o, t) { swing(c, n, w, o, t, true); } });

  /* ---------- what blocks her: the small boxes above ---------- */
  var defOf = function (q) { return q.p && q.p.slice(0, 3) === 'si-' && Props.defs[q.p] && Props.defs[q.p].isle ? Props.defs[q.p] : null; };
  var boxes = [], tiles = new Set(), madeFor = '';
  function build() {
    var L = Town.things || [], key = (Town.place || '') + ':' + L.length + ':' + L.filter(function (q) { return q.hidden || q.noBlock; }).length; if (key === madeFor) { return; }
    madeFor = key; boxes = []; tiles = new Set();
    L.forEach(function (o) {
      var d = defOf(o), f, cx, by; if (!d || !d.walls || o.noBlock || o.walk || o.hidden) { return; } f = Props.foot(o); cx = (o.x + f[0] / 2) * T; by = (o.y + f[1]) * T;
      d.walls.forEach(function (q) {
        var a = o.flip ? -q[2] : q[0], e = o.flip ? -q[0] : q[2], b = [cx + a / 2, by + q[1] / 2, cx + e / 2, by + q[3] / 2], x, y; boxes.push(b);
        // whole tiles for other people and paths: a tile is taken when someone standing in its middle would touch the box
        for (y = Math.floor(b[1] / T); y <= Math.floor(b[3] / T); y++) { for (x = Math.floor(b[0] / T); x <= Math.floor(b[2] / T); x++) { if (x * T + 12 > b[0] && x * T + 4 < b[2] && y * T + 13 > b[1] && y * T + 5 < b[3]) { tiles.add(x + ',' + y); } } }
      });
    });
  }
  var use0 = Town.use, wall0 = Town.wallAt, blocked0 = Town.blocked;
  Town.use = function () {// the street's own rule would block whole footprints, so it skips the island's things
    var ids = Object.keys(Props.defs).filter(function (k) { return Props.defs[k].isle && Props.defs[k].solid; }); ids.forEach(function (k) { Props.defs[k].solid = false; });
    try { return use0.apply(this, arguments); } finally { ids.forEach(function (k) { Props.defs[k].solid = true; }); madeFor = ''; }
  };
  SI.refresh = function () { madeFor = ''; };// call after a prop is moved
  Town.wallAt = function (x, y) { build(); for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (x >= b[0] && x < b[2] && y > b[1] && y < b[3]) { return true; } } return wall0 ? wall0(x, y) : false; };
  Town.blocked = function (x, y) { build(); return tiles.has(x + ',' + y) || blocked0(x, y); };
  if (window.World && World.unstick) {// standing beside a trunk, inside its tile, is not being stuck
    var un0 = World.unstick;
    World.unstick = function (scene, P) { if (scene === 'out' && P) { build(); if (tiles.has(Math.floor(P.x / T) + ',' + Math.floor(P.y / T)) && World.free(scene, P.x, P.y)) { return false; } } return un0.apply(this, arguments); };
  }

  /* ---------- long things and evening light ---------- */
  var inView = function (o, d) {// does any part of its picture reach the screen?
    var P = PICS[d.pic(o)], f = Props.foot(o), cam = View.cam, cx = (o.x + f[0] / 2) * T, by = (o.y + f[1]) * T, hw, up; if (!P) { return false; } hw = P.w / 4 + 60; up = (P.h + (o.lift != null ? o.lift : d.lift || 0)) / 2 + 40;
    return cx + hw > cam[0] && cx - hw < cam[0] + View.UW && by + 8 > cam[1] && by - up < cam[1] + View.UH;
  };
  var queue0 = Town.queue, lights0 = Town.lights;
  Town.queue = function (c, t) {// town.js leaves out what starts far to the left or above; a ship 16 tiles long still shows
    queue0.apply(this, arguments); var cx = View.cam[0] / T, cy = View.cam[1] / T;
    (Town.things || []).forEach(function (o) { var d = defOf(o); if (!d || o.hidden) { return; } if (o.x >= cx - 7 && o.x <= cx + View.UW / T + 7 && o.y >= cy - 2 && o.y <= cy + View.UH / T + 7) { return; } if (inView(o, d)) { Props.place(c, o, t); } });
  };
  function eachLight(o, d, fn) { var P = PICS[d.pic(o)], f, up = o.lift != null ? o.lift : d.lift || 0; if (!P || !d.isle.lights) { return; } f = Props.foot(o); d.isle.lights(P, o).forEach(function (q) { fn((o.x + f[0] / 2) * T + (q[0] - (P.w >> 1)) / 2, (o.y + f[1]) * T + (q[1] - P.h - up) / 2, q[2], q); }); }
  function warm() { var ph = Light.phase(); return ph === 'night' ? '165,128,30' : ph !== 'evening' ? '60,40,8' : '120,72,58'; }// what lamplight adds to the hour's colour, so it ends warm cream
  Town.lights = function (c, t, dark) {// onto the light map: a soft round at every lit part
    lights0.apply(this, arguments); if (!dark || !View._lm) { return; } var W = warm();
    (Town.things || []).forEach(function (o) { var d = defOf(o); if (!d || o.hidden || !inView(o, d)) { return; } eachLight(o, d, function (x, y, rad, q) { View.at(c, x, y); View.glow(c, 0, 0, Math.round(rad * 1.6), q[5] || W, 0.46); }); });
  };
  if (window.Light && Light.apply) {
    var apply0 = Light.apply;
    Light.apply = function (c, sc) {// small glows of their own, over the darkened beach
      apply0.apply(this, arguments); if (sc !== 'out' || !Light.dark('out')) { return; }
      (Town.things || []).forEach(function (o) { var d = defOf(o); if (!d || o.hidden || !d.isle.lights || !inView(o, d)) { return; } eachLight(o, d, function (x, y, rad, q) { View.at(c, x, y); View.glow(c, 0, 0, Math.min(16, Math.round(rad * 0.7)), q[5] ? '255,140,110' : '255,200,110', 0.3); }); });
      View.world(c);
    };
  }
  SI.img = img; SI.puffs = puffs; SI.flag = flag; SI.words = words;
})();

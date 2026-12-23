/* EnglishTown: June's street things (Shanghai, 1937): every 'sh-' prop and the ground letters q y m z v.
   The pictures are assets/world/june-prop-<name>.png, drawn by tools/draft/june/props.py, which also writes the PICS
   block below (sizes, lit windows and lamps in the picture's own pixels). Nothing is drawn until a picture has loaded.
   Loaded by levels/later.js in June only. Plain script. Needs js/core/view.js, props.js, town.js, light.js, shadow.js.

   What blocks her: `walls`, small boxes in screen pixels from the prop's bottom middle [x0, y0, x1, y1] (y up is
   negative), so a lamp post stops her at its foot and not at the edge of its tile. No walls: she walks through.
   Ground: q grey lane slabs, y asphalt with one tram track (one row = one track along x), v cream promenade stone;
   m the brown river and z the brown creek block her (they draw their own stone banks). */
(function () {
  'use strict';
  var Town = window.Town, Props = window.Props, View = window.View, Pix = window.Pix;
  if (!Town || !Props || !View || !Pix) { return; }
  var r = Pix.r, TS = 32, T = 16, hash = Pix.hash;
  /* PICS */
  var PICS = {
    "tram": {"win":[[43,69,14,22],[62,69,14,22],[81,69,14,22],[100,69,14,22],[119,69,14,22],[138,69,14,22],[157,69,14,22],[176,69,14,22],[17,74,18,22],[201,74,18,22],[36,31,10,3],[50,31,10,3],[64,31,10,3],[78,31,10,3],[92,31,10,3],[106,31,10,3],[120,31,10,3],[134,31,10,3],[148,31,10,3],[162,31,10,3],[176,31,10,3],[190,31,10,3]],"lamps":[[6,112],[229,112]],"w":236,"h":156},
    "pole": {"w":30,"h":132},
    "pole-tall": {"w":30,"h":214},
    "rickshaw": {"lamps":[[43,39]],"w":84,"h":66},
    "taxi": {"win":[[32,29,18,16],[55,29,17,16],[78,29,6,16]],"lamps":[[126,54]],"sign":[48,3,22,10],"w":136,"h":88},
    "taxi-l": {"win":[[86,29,18,16],[64,29,17,16],[52,29,6,16]],"lamps":[[9,54]],"sign":[66,3,22,10],"w":136,"h":88},
    "lamp": {"globes":[[23,11],[9,19],[37,19]],"w":46,"h":104},
    "bench": {"w":64,"h":42},
    "stopsign": {"w":36,"h":92},
    "headline": {"w":72,"h":78},
    "news": {"w":36,"h":30},
    "crates": {"w":70,"h":78},
    "sacks": {"w":70,"h":48},
    "barrow": {"w":78,"h":58},
    "trolley": {"w":74,"h":66},
    "clock": {"dial":[24,23],"glow":[11,10,27,27],"w":48,"h":118},
    "washing": {"bits":[[1,0,24,52],[26,0,18,52],[45,0,25,52],[71,0,14,52],[86,0,13,52]],"w":100,"h":52},
    "tap": {"drip":[25,20,6],"w":38,"h":48},
    "gate": {"board":[30,43,52,9],"w":112,"h":148},
    "table": {"w":72,"h":50},
    "mahjong": {"w":74,"h":74},
    "flowerpot": {"w":32,"h":40},
    "flowerpot-1": {"w":32,"h":40},
    "flowerpot-2": {"w":32,"h":40},
    "planter": {"w":70,"h":46},
    "tree": {"w":138,"h":164},
    "tree-1": {"w":138,"h":164},
    "cage": {"bird":[17,31],"w":34,"h":84},
    "leaves": {"w":26,"h":40},
    "zongzi": {"w":38,"h":34},
    "stove": {"steam":[19,2],"fire":[19,33],"w":38,"h":46},
    "bike": {"w":66,"h":46},
    "poster": {"bulbs":[[5,16],[5,22],[5,28],[5,34],[5,40],[5,46],[5,52],[5,58],[41,16],[41,22],[41,28],[41,34],[41,40],[41,46],[41,52],[41,58],[15,9],[23,5],[32,9]],"w":48,"h":84},
    "ropes": {"w":34,"h":24},
    "mooring": {"w":34,"h":36},
    "bandstand": {"bulbs":[[50,104],[68,104],[86,104],[104,104],[122,104],[140,104],[158,104]],"w":212,"h":210},
    "steamship": {"win":[[153,196,10,9],[175,196,10,9],[197,196,10,9],[219,196,8,8],[241,196,10,9],[263,196,10,9],[285,196,10,9],[307,196,10,9],[329,196,10,9],[351,196,8,8],[373,196,10,9],[395,196,10,9],[417,196,10,9],[439,196,10,9],[181,150,10,9],[203,150,10,9],[225,150,10,9],[247,150,10,9],[269,150,10,9],[291,150,8,8],[313,150,10,9],[335,150,10,9],[357,150,10,9],[379,150,10,9],[401,150,10,9],[361,101,8,9],[372,101,8,9],[383,101,8,9],[394,101,8,9],[405,101,8,9],[416,101,8,9]],"port":[[68,230,5,5],[90,232,5,5],[112,233,5,5],[134,234,5,5],[156,235,5,5],[168,270,3,3],[178,236,5,5],[190,271,3,3],[200,236,5,5],[212,271,3,3],[222,237,5,5],[234,272,3,3],[244,237,5,5],[256,272,3,3],[266,237,5,5],[278,272,3,3],[288,237,5,5],[300,272,3,3],[310,237,5,5],[322,272,3,3],[332,237,5,5],[344,272,3,3],[354,236,5,5],[366,271,3,3],[376,235,5,5],[388,270,3,3],[398,234,5,5],[410,269,3,3],[420,233,5,5],[432,268,3,3],[454,266,3,3],[476,263,3,3],[498,261,3,3],[520,258,3,3],[240,112,5,5],[258,112,5,5],[276,112,5,5],[294,112,5,5],[312,112,5,5],[330,112,5,5]],"smoke":[276,24],"lights":[[92,38],[508,18]],"wires":[[92,46,262,42],[288,40,508,26],[508,26,596,189],[92,46,10,204]],"w":604,"h":318},
    "ship": {"win":[[88,91,6,5],[99,91,6,5],[110,91,6,5],[121,91,6,5],[132,91,6,5],[143,91,6,5],[154,91,6,5],[165,91,6,5],[176,91,6,5],[187,91,6,5],[198,91,6,5],[209,91,6,5],[104,75,6,5],[115,75,6,5],[126,75,6,5],[137,75,6,5],[148,75,6,5],[159,75,6,5],[170,75,6,5],[181,75,6,5],[192,75,6,5],[170,59,6,5],[181,59,6,5]],"smoke":[137,25],"w":296,"h":146},
    "sampan": {"lamps":[[80,27]],"w":112,"h":58},
    "junk": {"lamps":[[50,145]],"w":184,"h":206},
    "dragonboat": {"seats":[[46,61],[64,61],[82,61],[100,61],[118,61],[136,61]],"drum":[172,61],"w":216,"h":74},
    "dragonside": {"w":216,"h":74},
    "truss": {"bulbs":[[132,22],[65,52],[205,52]],"w":264,"h":150},
    "poles": {"rod":18,"w":112,"h":112},
    "rail": {"w":32,"h":38},
    "railv": {"w":12,"h":70},
    "steps": {"w":96,"h":64},
    "stepse": {"w":96,"h":78}
  };
  /* END PICS */
  var path = function (n) { return 'assets/world/june-prop-' + n + '.png'; };
  // A name ending in ~ is the picture turned to face the other way (a placed prop with flip:1), made once.
  var turned = {};
  function img(n) {
    if (n.slice(-1) !== '~') { return View.img(path(n)); } var im = View.img(path(n.slice(0, -1))), k = turned[n], x; if (!im) { return null; }
    if (!k) { k = turned[n] = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; x = k.getContext('2d'); x.translate(k.width, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); } return k;
  }
  function facing(n, o) {
    if (!o.flip || !PICS[n]) { return n; } var P = PICS[n], q = n + '~', f;
    if (!PICS[q]) { f = PICS[q] = { w: P.w, h: P.h }; Object.keys(P).forEach(function (k) { if (Array.isArray(P[k])) { f[k] = Array.isArray(P[k][0]) ? P[k].map(function (a) { a = a.slice(); a[0] = P.w - a[0] - (a.length > 3 ? a[2] : 1); return a; }) : P[k]; } }); } return q;
  }
  Object.keys(PICS).forEach(img);// ask for every picture at once, so none pops in later
  var still = function () { return View.still && View.still(); };
  var isDark = function () { return !!(window.Light && Light.dark && Light.dark('out') && window.ET && ET.G && ET.G.scene === 'out'); };

  /* ---------- props ---------- */
  // Left edge and top edge of picture n when its bottom middle stands on the bottom middle of a footprint w px wide.
  var X0 = function (n, w) { return Math.round(w / 2) - (PICS[n].w >> 1); }, Y0 = function (n) { return -PICS[n].h; };
  function put(c, n, w, dx, dy) { var im = img(n); if (im && PICS[n]) { c.drawImage(im, X0(n, w) + (dx || 0), Y0(n) + (dy || 0)); } return im; }
  function lit(c, n, w, dy, rects, col, a) { c.save(); c.globalAlpha = a || 1; rects.forEach(function (q) { r(c, X0(n, w) + q[0], Y0(n) + dy + q[1], q[2], q[3], col); }); c.restore(); }
  // A puff of smoke or steam: small square clusters that rise, drift and thin out. Three flat greys, no blur.
  function puffs(c, x, y, t, o) {
    var n = o.n || 6, s = still() ? 0 : t, i, k, sz, px, py;
    c.save();
    for (i = 0; i < n; i++) {
      k = ((s * (o.speed || 0.16)) + i / n) % 1; sz = Math.round((o.size || 4) * (0.6 + k * 1.6)); px = Math.round(x + k * (o.dx || 0) + Math.sin(i * 2.4 + k * 5) * (o.wob || 2)); py = Math.round(y - k * (o.up || 30));
      c.globalAlpha = (o.a || 0.5) * (1 - k) * (k < 0.08 ? k / 0.08 : 1); c.fillStyle = o.col || '#f3f5f6';
      c.fillRect(px - sz, py - (sz >> 1), sz * 2, sz); c.fillRect(px - (sz >> 1), py - sz, sz, sz * 2);
      if (o.shade) { c.fillStyle = o.shade; c.fillRect(px - (sz >> 1), py + (sz >> 1), sz, Math.max(1, sz >> 1)); }
    }
    c.restore();
  }
  // Foam and a dark line where a hull meets the water, w px wide, left end at x.
  function waterline(c, x, w, t) {
    var i, k, s = still() ? 0 : Math.floor(t * 1.6); r(c, x + 2, -2, w - 4, 3, 'rgba(48,32,14,.45)');
    for (i = 0; i < w; i += 9) { k = hash(i, s % 7, 31); if (k > 0.35) { r(c, x + i, k > 0.7 ? 1 : 0, 4 + Math.floor(k * 5), 1, k > 0.6 ? '#dcc9a2' : '#b89f74'); } }
  }
  var bobOf = function (o, t, sp) { return still() ? 0 : Math.round(Math.sin(t * (sp || 1.3) + (o.x || 0) * 0.7) * 0.9); };

  /* def(id, picture, tiles wide, tiles deep, walls, more)
     more: water (bobs, no shadow), draw(c, w, o, t, y) after the picture, before(c, w, o, t, y), pick(o) another picture,
     A placed prop may have flip:1 (face the other way: taxi, rickshaw, barrow, bike, trolley, boats, junk).
     lights(m) list of [x, y, radius] in picture px that glow at dusk, pool: a pool of light at its foot, shade: shadow strength */
  function def(id, n, fw, fh, walls, m) {
    m = m || {};
    var pic = function (o) { return m.pick ? m.pick(o) : facing(n, o); };
    Props.def('sh-' + id, {
      fw: fw, fh: fh, solid: !!walls, walls: walls, june: m, pic: pic, flat: !!m.flat,
      draw: function (c, w, h, o, t) {
        t = t || 0; var k = pic(o), y = m.water ? bobOf(o, t, m.sp) : 0; if (!img(k)) { return; }
        if (m.before) { m.before(c, w, o, t, y); }
        put(c, k, w, 0, y); if (m.water) { waterline(c, X0(k, w) + (m.keel || 0), PICS[k].w - (m.keel || 0) * 2, t); }
        if (isDark()) { glowOn(c, k, w, y, m); }
        if (m.draw) { m.draw(c, w, o, t, y); }
      },
      shadow: m.water || m.flat || m.shade === 0 ? false : function (c, w, h, o) {
        var k = pic(o), im = img(k); if (!im || !window.Shadow) { return; }
        if (m.oval) { View.oval(c, Math.round(w / 2) + 2, -2, m.oval, Math.max(3, Math.round(m.oval * 0.3)), 0.3); }
        Shadow.cast(c, im, 0, 0, PICS[k].w, PICS[k].h, X0(k, w), -1, m.shade || 0.24);
      }
    });
  }
  // Lit glass and lamps on the picture itself, at dusk.
  function glowOn(c, n, w, y, m) {
    var P = PICS[n]; if (P.win) { lit(c, n, w, y, P.win, '#ffcb68', m.glass || 0.8); lit(c, n, w, y, P.win.map(function (q) { return [q[0], q[1], q[2], Math.max(1, q[3] >> 2)]; }), '#ffe9a8', 0.45); }
    if (P.port) { lit(c, n, w, y, P.port.map(function (q) { return [q[0] - 1, q[1] - 1, 3, 3]; }), '#ffd98a', 0.95); }
    (m.lights ? m.lights(P) : []).forEach(function (q) { if (q[3] === 0) { return; } var s = q[4] || 1; r(c, X0(n, w) + q[0] - s, Y0(n) + y + q[1] - s, s * 2, s * 2, '#fff4c8'); });
  }

  var bulbs = function (rad, s) { return function (P) { return (P.bulbs || P.lamps || P.globes || []).map(function (q) { return [q[0], q[1], rad, 1, s || 1]; }); }; };
  var post = [[-7, -12, 7, 0]];
  // the street
  var panes = function (P, n, rad) { return P.win.filter(function (q, i) { return i % n === 1 && q[3] > 4; }).map(function (q) { return [q[0] + (q[2] >> 1), q[1] + (q[3] >> 1), rad, 0]; }); };
  def('tram', 'tram', 7, 2, [[-116, -46, 116, -2]], { shade: 0.2, glass: 0.6, lights: function (P) { return P.lamps.map(function (q) { return [q[0], q[1], 24, 1, 2]; }).concat(panes(P, 2, 24)); } });
  def('rickshaw', 'rickshaw', 2, 1, [[-36, -16, 36, -2]], { lights: bulbs(14) });
  def('taxi', 'taxi', 3, 2, [[-62, -30, 62, -2]], {
    pick: function (o) { return o.flip ? 'taxi-l' : 'taxi'; },
    lights: function (P) { return P.lamps.map(function (q) { return [q[0], q[1], 30, 1, 2]; }).concat([[P.sign[0] + 11, P.sign[1] + 5, 24, 0]]); },
    draw: function (c, w, o) { if (isDark()) { var s = PICS[o.flip ? 'taxi-l' : 'taxi'].sign; c.save(); c.globalAlpha = 0.45; r(c, X0('taxi', w) + s[0] + 1, Y0('taxi') + s[1] + 1, s[2] - 2, s[3] - 2, '#fff27a'); c.restore(); } }
  });
  def('lamp', 'lamp', 1, 1, post, { pool: 1, oval: 9, lights: function (P) { return P.globes.map(function (q) { return [q[0], q[1], 22, 1, 4]; }); } });
  def('bench', 'bench', 2, 1, [[-30, -16, 30, -2]]);
  def('stopsign', 'stopsign', 1, 1, [[-6, -8, 6, 0]], { oval: 8 });
  def('headline', 'headline', 2, 1, [[-32, -10, 32, 0]]);
  def('news', 'news', 1, 1, [[-15, -13, 15, 0]]);
  def('barrow', 'barrow', 2, 1, [[-34, -18, 30, 0]]);
  def('bike', 'bike', 2, 1, [[-27, -8, 27, 0]]);
  def('poster', 'poster', 1, 1, [[-20, -9, 20, 0]], {
    lights: function (P) { return [[24, 8, 22, 0], [24, 40, 34, 0, 1, '120,34,40']]; },
    draw: function (c, w, o, t) {// the little bulbs run round the frame
      var P = PICS.poster, k = still() ? 0 : Math.floor(t * 3), on = isDark();
      P.bulbs.forEach(function (q, i) { var a = (i + k) % 3 === 0; r(c, X0('poster', w) + q[0], Y0('poster') + q[1], 2, 2, a ? '#ffffff' : on ? '#ffd76a' : '#e8bc42'); });
    }
  });
  def('clock', 'clock', 1, 1, [[-10, -12, 10, 0]], {
    oval: 11, lights: function (P) { return [[P.dial[0], P.dial[1], 34, 0]]; },
    draw: function (c, w) {// the hands show twelve all month, or the hour of her day in the evening
      var P = PICS.clock, x = X0('clock', w) + P.dial[0], y = Y0('clock') + P.dial[1], eve = isDark(); r(c, x, y - 9, 1, 10, '#302321');
      if (eve) { [[1, 1], [2, 2], [3, 3], [4, 4]].forEach(function (q) { r(c, x + q[0], y + q[1], 1, 1, '#302321'); }); c.save(); c.globalAlpha = 0.35; r(c, x - 9, y - 9, 19, 19, '#ffe9a8'); c.restore(); } else { r(c, x - 1, y - 7, 2, 7, '#302321'); }
      r(c, x - 1, y - 1, 3, 3, '#b2191b');
    }
  });
  def('planter', 'planter', 2, 1, [[-34, -16, 34, 0]]);
  def('flowerpot', 'flowerpot', 1, 1, [[-8, -9, 8, 0]], { oval: 9, pick: function (o) { var v = o.v == null ? ((o.x * 3 + o.y) % 3 + 3) % 3 | 0 : o.v; return v && PICS['flowerpot-' + v] ? 'flowerpot-' + v : 'flowerpot'; } });
  def('tree', 'tree', 2, 1, [[-13, -11, 13, 0]], { oval: 30, pick: function (o) { return facing(PICS['tree-1'] && (o.v != null ? o.v : hash(o.x, o.y, 2) > 0.5) ? 'tree-1' : 'tree', { flip: o.flip || hash(o.y, o.x, 4) > 0.5 }); } });// two shapes, each also turned round, by where it stands
  def('bandstand', 'bandstand', 6, 4, [[-98, -62, 98, -22], [-66, -80, 66, -8]], { shade: 0.2, lights: bulbs(18) });

  // the wharf and the station
  def('crates', 'crates', 2, 2, [[-33, -30, 33, 0]]);
  def('sacks', 'sacks', 2, 1, [[-33, -20, 33, 0]]);
  def('trolley', 'trolley', 2, 1, [[-33, -16, 33, 0]]);
  def('mooring', 'mooring', 1, 1, [[-9, -9, 9, 0]]);
  def('ropes', 'ropes', 1, 1, [[-13, -11, 13, 0]]);

  // the lanes
  def('tap', 'tap', 1, 1, [[-16, -13, 16, 0]], { draw: function (c, w, o, t) { if (still()) { return; } var q = PICS.tap.drip, k = (t * 0.7 + o.x) % 1; if (k < 0.5) { r(c, X0('tap', w) + q[0], Y0('tap') + q[1] + Math.round(k * 2 * q[2]), 1, 2, '#a9d4f5'); } } });
  def('gate', 'gate', 3, 1, [[-48, -14, -27, 0], [27, -14, 48, 0]], { shade: 0.2 });
  def('table', 'table', 2, 1, [[-36, -18, 36, 0]]);
  def('mahjong', 'mahjong', 2, 2, [[-34, -42, 34, -2]]);
  def('cage', 'cage', 1, 1, [[-9, -8, 9, 0]], {
    oval: 8, draw: function (c, w, o, t) {// a small yellow bird that hops from one side of its perch to the other
      var q = PICS.cage.bird, s = still() ? 0 : t, k = Math.floor(s * 0.6 + o.x) % 4, x = X0('cage', w) + q[0] + (k === 1 ? 2 : k === 3 ? -3 : 0), y = Y0('cage') + q[1] - 5 - ((s * 0.6 + o.x) % 1 < 0.08 && s ? 2 : 0), f = k > 1 ? -1 : 1;
      r(c, x - 2, y, 5, 4, '#e8bc42'); r(c, x - 1, y, 3, 2, '#faeb66'); r(c, x + (f > 0 ? 1 : -3), y - 2, 3, 3, '#faeb66'); r(c, x + (f > 0 ? 4 : -4), y - 1, 1, 1, '#d47b42'); r(c, x + (f > 0 ? 2 : -2), y - 1, 1, 1, '#2a1a12'); r(c, x + (f > 0 ? -4 : 3), y + 1, 2, 1, '#c0861a');
    }
  });
  def('stove', 'stove', 1, 1, [[-13, -11, 13, 0]], { oval: 12, lights: function () { return [[19, 34, 13, 0, 1, '120,40,6']]; }, draw: function (c, w, o, t) { puffs(c, Math.round(w / 2), Y0('stove') + 4, t + o.x, { n: 6, up: 34, dx: 7, size: 2, a: 0.55, speed: 0.22 }); } });
  def('zongzi', 'zongzi', 1, 1, [[-16, -12, 16, 0]], { draw: function (c, w, o, t) { puffs(c, Math.round(w / 2), Y0('zongzi') + 4, t + o.x, { n: 4, up: 20, dx: 4, size: 2, a: 0.35, speed: 0.18 }); } });
  def('leaves', 'leaves', 1, 1, null, { shade: 0 });
  def('poles', 'poles', 3, 1, null, {
    shade: 0.14, draw: function (c, w, o, t) {// each piece of washing hangs from the near rod and moves by itself
      var im = img('washing'), P = PICS.washing, x0 = Math.round(w / 2) - 50, y0 = Y0('poles') + PICS.poles.rod - 1, s = still(), at = 0; if (!im) { return; }
      // the same five pieces in another order on every pole
      P.bits.map(function (b, i) { return [hash(o.x * 5 + i, o.y, 17), b]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e, i) {
        var b = e[1]; x0 = Math.round(w / 2) - 48 + at - b[0]; at += b[2] + 2; var k = s ? 0 : Math.sin(t * 1.5 + i * 1.3 + o.x) + Math.sin(t * 0.6 + o.y) * 0.6, a = Math.round(k * 0.8), h = P.h, m1 = 16, m2 = 30;
        c.drawImage(im, b[0], 0, b[2], m1, x0 + b[0], y0, b[2], m1); c.drawImage(im, b[0], m1, b[2], m2 - m1, x0 + b[0] + (a > 0 ? 1 : a < 0 ? -1 : 0) * (Math.abs(k) > 1.1 ? 1 : 0), y0 + m1, b[2], m2 - m1); c.drawImage(im, b[0], m2, b[2], h - m2, x0 + b[0] + a, y0 + m2, b[2], h - m2);
        r(c, x0 + b[0] + 4, y0 - 1, 2, 4, '#dab39d'); r(c, x0 + b[0] + b[2] - 6, y0 - 1, 2, 4, '#dab39d');
      });
    }
  });

  // the river and the bridge
  function railAt(x, y) { return (Town.things || []).some(function (q) { return q.p === 'sh-rail' && q.x === x && q.y === y; }); }
  Props.def('sh-rail', {// joins its neighbours: along x, up the screen, or both at a corner. v:1 forces it to run up the screen
    fw: 1, fh: 1, solid: true, walls: 1, june: {}, pic: function () { return 'rail'; },
    draw: function (c, w, h, o) {
      var im = img('rail'), iv = img('railv'); if (!im || !iv) { return; } var R = railAt(o.x + 1, o.y), L = railAt(o.x - 1, o.y), U = railAt(o.x, o.y - 1), D = railAt(o.x, o.y + 1);
      if (U || (D && !L && !R) || o.v) { if (U || o.v) { c.drawImage(iv, 10, -PICS.railv.h - 4); } else { c.drawImage(iv, 0, 28, 12, PICS.railv.h - 28, 10, -PICS.railv.h - 4 + 28, 12, PICS.railv.h - 28); } if (!R && !L) { return; } }
      var y = -PICS.rail.h - 4;
      if (U || D) { if (R) { c.drawImage(im, 7, 0, 16, 38, 19, y, 13, 38); } if (L) { c.drawImage(im, 7, 0, 12, 38, 0, y, 13, 38); } if (!U) { c.drawImage(iv, 0, 28, 12, PICS.railv.h - 28, 10, -PICS.railv.h - 4 + 28, 12, PICS.railv.h - 28); } return; }
      c.drawImage(im, 0, y); if (!R) { c.drawImage(im, 0, 0, 8, 38, 25, y, 8, 38); }
    },
    shadow: function (c, w, h, o) { if (railAt(o.x, o.y - 1) || railAt(o.x, o.y + 1) || o.v) { r(c, 18, -36, 5, 32, 'rgba(36,28,72,.16)'); } if (!railAt(o.x, o.y - 1) && !o.v) { r(c, 0, -5, TS, 3, 'rgba(36,28,72,.24)'); r(c, 4, -14, TS, 2, 'rgba(36,28,72,.16)'); } }
  });
  def('steps', 'steps', 3, 2, null, { flat: true, pick: function (o) { return o.v === 'e' || o.v === 1 ? 'stepse' : 'steps'; } });
  def('truss', 'truss', 8, 1, [[-130, -9, 130, 0]], { shade: 0.16, lights: bulbs(20, 2) });
  def('sampan', 'sampan', 3, 1, [[-52, -20, 52, 0]], { water: 1, sp: 1.6, keel: 12, lights: bulbs(20, 2) });
  def('junk', 'junk', 5, 2, [[-86, -40, 86, 0]], { water: 1, sp: 1, keel: 14, lights: bulbs(22, 2) });
  // o.crew: up to six street figures who row it, seen between the boat's far and near side
  def('dragonboat', 'dragonboat', 6, 1, [[-96, -20, 96, 0]], {
    water: 1, sp: 2.2, keel: 14, draw: function (c, w, o, t, y) {
      var P = PICS.dragonboat, A = window.Actors; if (o.crew && A) { P.seats.forEach(function (q, i) { var who = o.crew[i]; if (who) { A.draw(c, who, o.x * T + (X0('dragonboat', w) + q[0]) / 2, (o.y + 1) * T - 1 + y / 2, { dir: 'right', noShadow: true, seed: i }); } }); View.at(c, o.x * T, (o.y + 1) * T); }
      put(c, 'dragonside', w, 0, y); waterline(c, X0('dragonside', w) + 14, P.w - 28, t);
    }
  });
  def('steamship', 'steamship', 18, 5, [[-270, -100, 280, 0]], {
    water: 1, sp: 0.8, keel: 36, lights: function (P) { return panes(P, 3, 24); },
    before: function (c, w, o, t, y) { puffs(c, X0('steamship', w) + 278, Y0('steamship') + 6 + y, t, { n: 9, up: 70, dx: -96, size: 9, a: 0.6, speed: 0.07, col: '#cfcac0', shade: '#a8a39c', wob: 5 }); }
  });
  def('ship', 'ship', 9, 3, [[-140, -50, 140, 0]], {
    water: 1, sp: 0.9, keel: 18, lights: function (P) { return panes(P, 3, 14); },
    before: function (c, w, o, t, y) { puffs(c, X0('ship', w) + 133, Y0('ship') + 16 + y, t + 5, { n: 7, up: 44, dx: -60, size: 6, a: 0.55, speed: 0.08, col: '#cfcac0', shade: '#a8a39c', wob: 3 }); }
  });

  // An iron pole; the two tram wires run to the next sh-wire on the same row (a lone pole shows a stretch both ways).
  // In front of the track (track on the row above it) the pole is taller, so the wires pass over the tram, not across it.
  var tall = function (o) { return !!PICS['pole-tall'] && (o.tall || Town.tile(o.x, o.y - 1) === 'y' || Town.tile(o.x, o.y - 2) === 'y'); };
  def('wire', 'pole', 1, 1, post, {
    oval: 8, reach: 18, pick: function (o) { return tall(o) ? 'pole-tall' : 'pole'; }, draw: function (c, w, o) {
      var WY = tall(o) ? 194 : 112;
      var row = (Town.things || []).filter(function (q) { return q.p === 'sh-wire' && q.y === o.y; }), next = null, prev = null, i, k, len, sag, x, col = '#33323c';
      row.forEach(function (q) { if (q.x > o.x && (!next || q.x < next.x)) { next = q; } if (q.x < o.x && (!prev || q.x > prev.x)) { prev = q; } });
      if (next && next.x - o.x > 18) { next = null; } if (prev && o.x - prev.x > 18) { prev = null; }
      x = Math.round(w / 2); r(c, x - 9, -WY - 3, 19, 3, '#12301f'); r(c, x - 9, -WY - 3, 19, 1, '#539675'); [-8, 6].forEach(function (d) { r(c, x + d, -WY, 3, 4, '#f3f5f6'); r(c, x + d, -WY + 3, 3, 1, '#b3b3ba'); });
      var run = function (a, b, d) { len = b - a; for (i = 0; i < len; i += 4) { k = (i + 2) / len; sag = Math.round(Math.sin(Math.PI * k) * Math.min(9, len / 40)); r(c, a + i, -WY + 4 + d + sag, Math.min(4, len - i), 1, col); } };
      if (next) { run(x, x + (next.x - o.x) * TS, 0); run(x, x + (next.x - o.x) * TS, 7); } if (!next && !prev) { run(x - 8 * TS, x + 8 * TS, 0); run(x - 8 * TS, x + 8 * TS, 7); }
    }
  });

  /* ---------- what blocks her: the small boxes above ---------- */
  var defOf = function (q) { return q.p && q.p.slice(0, 3) === 'sh-' ? Props.defs[q.p] : null; };
  var boxes = [], tiles = new Set(), madeFor = '';
  function wallsOf(o, d) {
    if (d.walls !== 1) { return d.walls; }// the railing: a thin line the way it runs
    var U = railAt(o.x, o.y - 1), D = railAt(o.x, o.y + 1), L = railAt(o.x - 1, o.y), R = railAt(o.x + 1, o.y), a = [];
    if (o.v || U || D) { a.push([-4, U || o.v ? -32 : -10, 4, D ? 0 : -3]); } if (L || R || !(o.v || U || D)) { a.push([L || !(U || D) ? -16 : -4, -10, R || !(U || D) ? 16 : 4, -3]); } return a;
  }
  function build() {
    var L = Town.things || [], key = (Town.place || '') + ':' + L.length + ':' + L.filter(function (q) { return q.hidden || q.noBlock; }).length; if (key === madeFor) { return; }
    madeFor = key; boxes = []; tiles = new Set();
    L.forEach(function (o) {
      var d = defOf(o), f, cx, by; if (!d || !d.walls || o.noBlock || o.walk || o.hidden) { return; } f = Props.foot(o); cx = (o.x + f[0] / 2) * T; by = (o.y + f[1]) * T;
      wallsOf(o, d).forEach(function (q) {
        var b = [cx + q[0] / 2, by + q[1] / 2, cx + q[2] / 2, by + q[3] / 2], x, y; boxes.push(b);
        // whole tiles for other people and paths: a tile is taken when someone standing in its middle would touch the box
        for (y = Math.floor(b[1] / T); y <= Math.floor(b[3] / T); y++) { for (x = Math.floor(b[0] / T); x <= Math.floor(b[2] / T); x++) { if (x * T + 12 > b[0] && x * T + 4 < b[2] && y * T + 13 > b[1] && y * T + 5 < b[3]) { tiles.add(x + ',' + y); } } }
      });
    });
  }
  var use0 = Town.use, wall0 = Town.wallAt, blocked0 = Town.blocked;
  Town.use = function (pl) {// the street's own rule would block whole footprints, so it skips June's things
    var ids = Object.keys(Props.defs).filter(function (k) { return k.slice(0, 3) === 'sh-' && Props.defs[k].solid; }); ids.forEach(function (k) { Props.defs[k].solid = false; });
    try { return use0.apply(this, arguments); } finally { ids.forEach(function (k) { Props.defs[k].solid = true; }); madeFor = ''; }
  };
  Town.wallAt = function (x, y) { build(); for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (x >= b[0] && x < b[2] && y > b[1] && y < b[3]) { return true; } } return wall0 ? wall0(x, y) : false; };
  Town.blocked = function (x, y) { build(); return tiles.has(x + ',' + y) || blocked0(x, y); };
  if (window.World && World.unstick) {// standing beside a post, inside its tile, is not being stuck
    var un0 = World.unstick;
    World.unstick = function (scene, P) { if (scene === 'out' && P) { build(); if (tiles.has(Math.floor(P.x / T) + ',' + Math.floor(P.y / T)) && World.free(scene, P.x, P.y)) { return false; } } return un0.apply(this, arguments); };
  }

  /* ---------- long things and evening light ---------- */
  var inView = function (o, d) {// does any part of its picture (or its wires) reach the screen?
    var n = d.pic(o), P = PICS[n], f = Props.foot(o), cam = View.cam, cx = (o.x + f[0] / 2) * T, by = (o.y + f[1]) * T, hw, up; if (!P) { return false; } hw = Math.max(P.w / 4, (d.june.reach || 0) * T) + 60; up = P.h / 2 + 40;
    return cx + hw > cam[0] && cx - hw < cam[0] + View.UW && by + 8 > cam[1] && by - up < cam[1] + View.UH;
  };
  var queue0 = Town.queue, lights0 = Town.lights;
  Town.queue = function (c, t, glow) {// town.js leaves out what starts far to the left or above; a ship 18 tiles long still shows
    queue0.apply(this, arguments); var cx = View.cam[0] / T, cy = View.cam[1] / T;
    (Town.things || []).forEach(function (o) { var d = defOf(o); if (!d || o.hidden) { return; } if (o.x >= cx - 7 && o.x <= cx + View.UW / T + 7 && o.y >= cy - 2 && o.y <= cy + View.UH / T + 7) { return; } if (inView(o, d)) { Props.place(c, o, t); } });
  };
  function eachLight(o, d, fn) { var n = d.pic(o), P = PICS[n], f; if (!P || !d.june.lights) { return; } f = Props.foot(o); d.june.lights(P).forEach(function (q) { fn((o.x + f[0] / 2) * T + (q[0] - (P.w >> 1)) / 2, (o.y + f[1]) * T + (q[1] - P.h) / 2, q[2], q); }); }
  // What lamplight adds to the hour's colour (light.js GRADE, DUSK) so it ends warm cream, never green or pink.
  function warm() { var ph = Light.phase(); return ph === 'night' ? '165,128,30' : ph !== 'evening' ? '60,40,8' : window.PickUp && PickUp.on && PickUp.on() ? '92,84,26' : '120,72,58'; }
  Town.lights = function (c, t, dark) {// onto the light map: a pool at a lamp's foot, a soft round at every lit part
    lights0.apply(this, arguments); if (!dark || !View._lm) { return; } var W = warm();
    (Town.things || []).forEach(function (o) {
      var d = defOf(o), f; if (!d || o.hidden || !d.june) { return; } f = Props.foot(o);
      if (d.june.pool) { View.at(c, (o.x + f[0] / 2) * T, (o.y + f[1]) * T); View.glow(c, 0, 0, 112, W, 0.46, 48); }
      eachLight(o, d, function (x, y, rad, q) { View.at(c, x, y); View.glow(c, 0, 0, Math.round(rad * 1.6), q[5] || W, 0.46); });
    });
  };
  if (window.Light && Light.apply) {
    var apply0 = Light.apply;
    Light.apply = function (c, sc, t) {// small glows of their own, over the darkened street
      apply0.apply(this, arguments); if (sc !== 'out' || !Light.dark('out')) { return; }
      (Town.things || []).forEach(function (o) { var d = defOf(o); if (!d || o.hidden || !d.june || !d.june.lights || !inView(o, d)) { return; } eachLight(o, d, function (x, y, rad, q) { View.at(c, x, y); View.glow(c, 0, 0, Math.min(16, Math.round(rad * 0.7)), q[5] || '255,200,110', 0.3); }); });
      View.world(c);
    };
  }

  /* ---------- ground ----------
     Stone and water are laid out on the whole map's own pixels, not tile by tile, so no grid shows. */
  var G = Town.groundExtra = Town.groundExtra || {}, LAND = function (t) { return t !== 'm' && t !== 'z' && t !== 'W' && t !== 'w'; };
  function cut(c, X, Y, x, y, w, h, col) { var x0 = Math.max(X, x), y0 = Math.max(Y, y), x1 = Math.min(X + TS, x + w), y1 = Math.min(Y + TS, y + h); if (x1 > x0 && y1 > y0) { r(c, x0, y0, x1 - x0, y1 - y0, col); } }
  // Rows of given heights that repeat down the map, each split into pieces of its own lengths: fn(x, y, w, h, row, piece)
  var split = {};
  function pieces(name, row, a, b) { var k = name + row, L = split[k], x, i; if (L) { return L; } L = split[k] = []; x = -Math.floor(hash(row, 3, 7) * b); for (i = 0; x < 2700; i++) { var w = a + Math.floor(hash(row * 131 + i, i * 7 + 1, 11) * (b - a)); L.push([x, w]); x += w; } return L; }
  function rows(name, hs, a, b, X, Y, fn) {
    var sum = hs.reduce(function (p, q) { return p + q; }, 0), base = Math.floor(Y / sum), y = base * sum, n = base * hs.length, i = 0;
    while (y < Y + TS) { var h = hs[i % hs.length]; if (y + h > Y) { var L = pieces(name, n, a, b), j = Math.max(0, Math.floor((X - L[0][0]) / b) - 1); for (; j < L.length && L[j][0] < X + TS; j++) { if (L[j][0] + L[j][1] > X) { fn(L[j][0], y, L[j][1], h, n, j); } } } y += h; n++; i++; }
  }
  function slabs(c, X, Y, name, hs, a, b, tones, hi, joint, mark) {
    rows(name, hs, a, b, X, Y, function (x, y, w, h, n, j) {
      var k = hash(n * 17 + j, j * 5 + n, 3), i, q; cut(c, X, Y, x, y, w, h, tones[Math.floor(k * tones.length)]); cut(c, X, Y, x, y, w - 1, 1, hi); cut(c, X, Y, x, y + h - 1, w, 1, joint); cut(c, X, Y, x + w - 1, y, 1, h, joint);
      for (i = 0; i < 3; i++) { q = hash(n * 31 + j, i, 5); cut(c, X, Y, x + 3 + Math.floor(q * (w - 8)), y + 3 + Math.floor(hash(j * 13 + n, i, 6) * (h - 5)), 2 + Math.floor(q * 4), 1, mark); }
      if (k > 0.93) { cut(c, X, Y, x + (w >> 1), y + 1, 1, h >> 1, joint); cut(c, X, Y, x + (w >> 1) + 1, y + (h >> 1), 1, (h >> 1) - 1, joint); }
    });
  }
  // the edge where one stone meets another, and a kerb down to a road
  function rim(c, x, y, X, Y, tile, me, line, top) {
    var same = function (i, j) { var t = tile(i, j); return t === me || t === 'h' && (i < 0 || j < 0 || i >= Town.OW || j >= Town.OH); }, road = function (i, j) { var t = tile(i, j); return t === '=' || t === 'y'; };
    if (!same(x, y + 1)) { if (road(x, y + 1)) { r(c, X, Y + TS - 6, TS, 1, top); r(c, X, Y + TS - 5, TS, 5, line); } else if (!LAND(tile(x, y + 1))) { r(c, X, Y + TS - 7, TS, 7, top); r(c, X, Y + TS - 7, TS, 1, line); r(c, X + ((x * 13) % 26), Y + TS - 6, 1, 6, line); } else { r(c, X, Y + TS - 1, TS, 1, line); } }
    if (!same(x, y - 1)) { r(c, X, Y, TS, 2, line); if (road(x, y - 1)) { r(c, X, Y, TS, 2, top); r(c, X, Y + 2, TS, 1, line); } }
    if (!same(x - 1, y)) { r(c, X, Y, 1, TS, line); if (road(x - 1, y)) { r(c, X, Y, 3, TS, top); r(c, X + 3, Y, 1, TS, line); } }
    if (!same(x + 1, y)) { if (!LAND(tile(x + 1, y))) { r(c, X + TS - 6, Y, 6, TS, top); r(c, X + TS - 7, Y, 1, TS, line); r(c, X + TS - 6, Y + ((y * 11) % 24), 6, 1, line); } else { r(c, X + TS - 1, Y, 1, TS, line); if (road(x + 1, y)) { r(c, X + TS - 4, Y, 3, TS, top); r(c, X + TS - 5, Y, 1, TS, line); } } }
  }
  G.q = function (c, x, y, X, Y, tile) { slabs(c, X, Y, 'q', [13, 11, 14, 12, 10, 15, 11, 12], 24, 52, ['#8d9097', '#96999e', '#9ea0a3', '#888b93', '#92959b'], '#b0b2b5', '#6d7079', '#83868e'); rim(c, x, y, X, Y, tile, 'q', '#6d7079', '#b8babb'); };
  G.v = function (c, x, y, X, Y, tile) { slabs(c, X, Y, 'v', [30, 27, 33, 28], 30, 58, ['#e2d7c3', '#e8dfcd', '#dbcfba', '#e5dbc9', '#ded6c6'], '#f3ecdd', '#bfb096', '#d2c6b0'); rim(c, x, y, X, Y, tile, 'v', '#b7a98f', '#f3ecdd'); };

  // the road's own picture, washed blue-grey as town.js does it, with granite setts and two steel rails along x
  var road = null;
  function roadTex(c, X, Y) {
    var im = View.art('tex-road'), k; if (!im) { r(c, X, Y, TS, TS, '#8b93a3'); return; }
    if (!road) { road = document.createElement('canvas'); road.width = im.naturalWidth; road.height = im.naturalHeight; k = road.getContext('2d'); k.drawImage(im, 0, 0); k.globalCompositeOperation = 'multiply'; k.fillStyle = '#c8d2ec'; k.fillRect(0, 0, road.width, road.height); }
    c.drawImage(road, X % road.width, Y % road.height, TS, TS, X, Y, TS, TS);
  }
  G.y = function (c, x, y, X, Y, tile) {
    var rd = function (i, j) { var t = tile(i, j); return t === 'y' || t === '='; }; roadTex(c, X, Y);
    var i, j, q, sx; for (j = 0; j < 4; j++) { for (sx = X - ((X + j * 5) % 11); sx < X + TS; sx += 11) { q = hash(sx, y * 4 + j, 12); cut(c, X, Y, sx, Y + 7 + j * 5, 10, 4, q > 0.66 ? '#9a9db0' : q > 0.3 ? '#8d91a5' : '#82869b'); cut(c, X, Y, sx, Y + 7 + j * 5, 9, 1, '#aeb1c0'); cut(c, X, Y, sx + 10, Y + 7 + j * 5, 1, 5, '#666a80'); } cut(c, X, Y, X, Y + 11 + j * 5, TS, 1, '#666a80'); }
    [3, 27].forEach(function (d) { r(c, X, Y + d, TS, 4, '#4a4c5e'); r(c, X, Y + d, TS, 2, '#c4c8d4'); r(c, X, Y + d, TS, 1, '#e6e9ef'); for (i = X - (X % 47); i < X + TS; i += 47) { cut(c, X, Y, i, Y + d, 14, 1, '#ffffff'); } if (x % 6 === 0) { r(c, X + 9, Y + d, 1, 2, '#6f7374'); } });
    if (!rd(x, y - 1) && tile(x, y - 1) !== 'h') { r(c, X, Y, TS, 2, '#a39684'); r(c, X, Y + 2, TS, 1, 'rgba(36,28,72,.28)'); }
    if (!rd(x, y + 1) && tile(x, y + 1) !== 'h') { r(c, X, Y + TS - 1, TS, 1, '#e6dcca'); }
  };

  // brown water: long slow streaks, small ripples, and a stone wall where land stands above it
  function water(c, x, y, X, Y, tile, P) {
    r(c, X, Y, TS, TS, P.base); var i, j, cx, cy, k, q, w, dy;
    // broad soft patches of lighter and darker current, then small wavelets: a pale crest over a dark line
    for (j = Math.floor(Y / 22) - 1; j <= Math.floor((Y + TS) / 22) + 1; j++) { for (i = Math.floor(X / 58) - 1; i <= Math.floor((X + TS) / 58) + 1; i++) {
      k = hash(i, j, P.seed); if (k < 0.3) { continue; } cx = i * 58 + (j % 2) * 24 + Math.floor(hash(i, j, 41) * 30); cy = j * 22 + Math.floor(hash(i, j, 42) * 12); w = 16 + Math.floor(hash(i, j, 43) * 26); q = k > 0.64 ? P.a : P.b;
      for (dy = -4; dy <= 4; dy++) { cut(c, X, Y, cx - Math.round(w * (1 - dy * dy / 26)), cy + dy, Math.round(w * (1 - dy * dy / 26)) * 2 + (dy & 1) * 3, 1, q); }
    } }
    for (j = Math.floor(Y / 9) - 1; j <= Math.floor((Y + TS) / 9) + 1; j++) { for (i = Math.floor(X / 27) - 1; i <= Math.floor((X + TS) / 27) + 1; i++) {
      k = hash(i, j, P.seed + 7); if (k < 0.52) { continue; } cx = i * 27 + ((j % 3) + 3) % 3 * 9 + Math.floor(hash(i, j, 45) * 14); cy = j * 9 + Math.floor(hash(i, j, 46) * 6); w = 4 + Math.floor(hash(i, j, 47) * 6); q = k > 0.86 ? P.hi : P.mid;
      cut(c, X, Y, cx, cy, w, 1, q); cut(c, X, Y, cx - 3, cy + 1, 3, 1, q); cut(c, X, Y, cx + w, cy + 1, 3, 1, q); cut(c, X, Y, cx, cy + 1, w, 1, P.dk); if (k > 0.72) { cut(c, X, Y, cx + w + 3, cy + 2, 2, 1, q); cut(c, X, Y, cx + 1, cy + 2, w + 1, 1, P.b); }
    } }
    var up = LAND(tile(x, y - 1)), dn = LAND(tile(x, y + 1)), lf = LAND(tile(x - 1, y)), rt = LAND(tile(x + 1, y)), inside = function (i2, j2) { return i2 >= 0 && j2 >= 0 && i2 < Town.OW && j2 < Town.OH; };
    if (up && inside(x, y - 1) && tile(x, y - 1) !== 'b') {
      r(c, X, Y, TS, 13, P.wall[1]); r(c, X, Y, TS, 2, P.wall[3]); r(c, X, Y + 2, TS, 1, P.wall[0]); r(c, X, Y + 7, TS, 1, P.wall[0]); for (i = X - (X % 19); i < X + TS; i += 19) { cut(c, X, Y, i, Y + 3, 1, 4, P.wall[0]); cut(c, X, Y, i + 9, Y + 8, 1, 4, P.wall[0]); cut(c, X, Y, i + 2, Y + 3, 6, 1, P.wall[2]); cut(c, X, Y, i + 11, Y + 8, 5, 1, P.wall[2]); }
      r(c, X, Y + 11, TS, 2, P.weed); for (i = 0; i < 5; i++) { r(c, X + i * 7 + Math.floor(hash(x, i, 9) * 4), Y + 10, 3, 1, P.weed); } r(c, X, Y + 13, TS, 6, 'rgba(40,24,8,.34)'); r(c, X, Y + 19, TS, 3, 'rgba(40,24,8,.16)');
    }
    if (lf && inside(x - 1, y)) { r(c, X, Y, 4, TS, P.wall[1]); r(c, X, Y, 1, TS, P.wall[3]); r(c, X + 3, Y, 1, TS, P.wall[0]); r(c, X + 4, Y, 5, TS, 'rgba(40,24,8,.3)'); for (i = Y - (Y % 13); i < Y + TS; i += 13) { cut(c, X, Y, X, i, 4, 1, P.wall[0]); } }
    if (rt && inside(x + 1, y)) { r(c, X + TS - 4, Y, 4, TS, P.wall[2]); r(c, X + TS - 4, Y, 1, TS, P.wall[0]); r(c, X + TS - 6, Y, 2, TS, P.hi); for (i = Y - (Y % 13); i < Y + TS; i += 13) { cut(c, X, Y, X + TS - 3, i, 3, 1, P.wall[0]); } }
    if (dn && inside(x, y + 1)) { r(c, X, Y + TS - 4, TS, 4, P.wall[2]); r(c, X, Y + TS - 4, TS, 1, P.wall[0]); r(c, X, Y + TS - 1, TS, 1, P.wall[3]); for (i = X - (X % 23); i < X + TS; i += 23) { cut(c, X, Y, i, Y + TS - 3, 1, 3, P.wall[0]); } r(c, X, Y + TS - 6, TS, 1, P.mid); }
  }
  var RIVER = { seed: 51, base: '#90805a', a: '#998a64', b: '#877751', mid: '#b0a27a', hi: '#d2c7a4', dk: '#746544', wall: ['#5f5146', '#8a8073', '#a59c88', '#c4bba6'], weed: '#5a5a36' };
  var CREEK = { seed: 53, base: '#7a7350', a: '#837d59', b: '#706947', mid: '#97916b', hi: '#b5af88', dk: '#5e583c', wall: ['#4c4b50', '#6f6f6c', '#8a8a84', '#aca99f'], weed: '#4f6a3a' };
  G.m = function (c, x, y, X, Y, tile) { water(c, x, y, X, Y, tile, RIVER); };
  G.z = function (c, x, y, X, Y, tile) { water(c, x, y, X, Y, tile, CREEK); };
  if (Town.BLOCK_TILES) { Town.BLOCK_TILES.add('m'); Town.BLOCK_TILES.add('z'); }
  // glints that slide on the brown water, and pieces of the neon in it at dusk
  var ground0 = Town.drawGround, NEON = ['255,120,150', '255,205,120', '120,235,190', '255,90,90'];
  Town.drawGround = function (c, t) {
    ground0.apply(this, arguments); if (!Town.place) { return; } View.world(c); var x0 = Math.floor(View.cam[0] / T), y0 = Math.floor(View.cam[1] / T), dark = isDark(), s = still() ? 0 : t, x, y, k, k2, ph, l;
    for (y = y0; y < y0 + 13; y++) { for (x = x0; x < x0 + 22; x++) { l = Town.tile(x, y); if (l !== 'm' && l !== 'z') { continue; } k = hash(x, y, 9); k2 = hash(y, x, 10); ph = (s * 0.5 + k * 4) % 2.4; if (ph > 1) { continue; } c.fillStyle = dark && k2 > 0.35 ? 'rgba(' + NEON[Math.floor(k * 97) % 4] + ',.6)' : 'rgba(255,240,205,.5)'; c.fillRect(x * T + Math.round((k * 97 % 9 + ph * 4) * 2) / 2, y * T + 7 + Math.round(k2 * 14) / 2, dark ? 4 : 3, 0.5); if (dark && k2 > 0.6) { c.fillRect(x * T + Math.round((k * 97 % 9 + ph * 4) * 2) / 2 + 1, y * T + 9 + Math.round(k2 * 14) / 2, 3, 0.5); } } }
  };
  window.SHProps = { PICS: PICS, img: img, puffs: puffs };
})();

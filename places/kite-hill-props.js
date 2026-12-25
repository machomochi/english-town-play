/* EnglishTown: September's things (Kite Hill): every 'kh-' prop. Pictures: assets/world/kh-prop-<name>.png
   (tools/draft/september/map_art.py), prop-kh-<name>.png (the people thread's small props) and a few the game already had
   (June, July, August). Nothing is drawn until a picture has loaded.
   A row of LIST: name: [picture, footprint width, footprint height, settings]
     thin: n   stops her only at a post n pixels wide (poles, signs), not at the whole tile
     walk: 1   she walks through or over it        flat: 1   lies on the ground, under everybody
     dx        the picture moves sideways, when its foot isn't in the middle
     lift      pixels above the ground (lantern lines)      sort  tiles added to where it stands in the order
     lit: 1    has a second picture with only its lights (kh-prop-<name>-lit.png), shown after dusk
     glow      [[x, y, radius, colour], ...] in the picture's pixels: what it adds to the evening
   On a placed prop: flip: 1 turns it round; text: [top, bottom] writes on a signpost; w: a wider footprint.
   'kh-away' is a thing that isn't there today. Loaded only in September (levels/later.js). Plain script. */
(function () {
  'use strict';
  var Props = window.Props, Town = window.Town, View = window.View; if (!Props || !Props.def || !Town || !View) { return; }
  var KH = window.KH = window.KH || {}, T = 16, TS = 32, HERE = function () { return Town.place === 'kite-hill'; };
  var W = 'assets/world/', k = function (n) { return 'kh-prop-' + n; }, WARM = '255,196,116', PALE = '196,214,240';
  var LIST = {
    'orange-tree': [k('orange-tree'), 1, 1, { thin: 14 }], pine: [k('pine'), 2, 1, { dx: 5 }], 'flat-stone': [k('flat-stone'), 3, 1],
    well: [k('well'), 2, 1], 'kite-line': [k('kite-line'), 5, 1], 'kite-table': [k('kite-table'), 3, 1], pole: [k('pole-e'), 1, 1, { thin: 10 }],
    train: [k('train'), 24, 1, { lit: 1, glow: [[60, 60, 40, WARM], [200, 60, 46, WARM], [420, 60, 46, WARM], [640, 60, 46, WARM]] }], signal: [k('signal'), 1, 1, { thin: 10, lit: 1, glow: [[10, 40, 26, '140,255,180']] }],
    buffalo: [k('buffalo'), 3, 1], 'film-sheet': [k('film-sheet'), 5, 1, { lit: 1, glow: [[86, 60, 100, PALE]] }], projector: [k('projector'), 1, 1, { lit: 1, glow: [[34, 26, 34, PALE]] }],
    'feast-table': [k('feast-table'), 3, 1], stool: [k('stool'), 1, 1, { walk: 1 }], 'bamboo-chair': [k('bamboo-chair'), 1, 1], 'lantern-line': [k('lantern-line'), 6, 1, { walk: 1, lift: 100, lit: 1, shadow: false, glow: [[17, 18, 40, WARM], [46, 24, 40, WARM], [73, 28, 40, WARM], [101, 30, 40, WARM], [129, 28, 40, WARM], [157, 24, 40, WARM], [186, 18, 40, WARM]] }],
    'pedlar-cloth': [k('pedlar-cloth'), 3, 2, { flat: 1 }], 'basket-pole': [k('basket-pole'), 1, 1], picnic: [k('picnic'), 3, 1, { flat: 1 }],
    'bell-tree': [k('bell-tree'), 1, 1, { dx: 28, thin: 22 }], bamboo: [k('bamboo'), 2, 1], straw: [k('straw'), 2, 1], fence: [k('fence'), 1, 1], greens: [k('greens'), 2, 1], cart: [k('cart'), 3, 1], ladder: [k('ladder'), 1, 1, { thin: 24 }], bus: [k('bus'), 8, 1],
    backdrop: ['prop-kh-backdrop', 4, 1], boxcamera: ['prop-kh-boxcamera', 1, 1], bicycle: ['prop-kh-bicycle', 2, 1], crate: ['prop-kh-crate', 1, 1], 'crate-empty': ['prop-kh-crate-empty', 1, 1], basket: ['prop-kh-basket', 1, 1, { walk: 1 }], bowl: ['prop-kh-bowl', 1, 1, { walk: 1 }],
    chess: ['june-prop-mahjong', 2, 1], stove: ['june-prop-stove', 1, 1], table: ['june-prop-table', 2, 1], sacks: ['june-prop-sacks', 2, 1], pot: ['june-prop-flowerpot', 1, 1, { walk: 1 }], 'pot-1': ['june-prop-flowerpot-1', 1, 1, { walk: 1 }],
    signpost: ['sw-map-prop-signpost', 1, 1, { thin: 10, text: 1 }], buffer: ['sw-map-prop-buffer', 2, 1], ducks: ['sw-map-prop-ducks', 1, 1, { walk: 1, swim: 1, shadow: false }], reeds: ['sw-map-prop-reeds', 1, 1, { walk: 1 }], 'reeds-2': ['sw-map-prop-reeds2', 1, 1, { walk: 1 }], baskets: ['sw-map-prop-baskets', 2, 1],
    washing: ['prop-washing', 3, 1, { sway: 1 }], 'beach-grass': ['july-prop-beach-grass', 1, 1, { walk: 1 }]
  };
  var im = function (n) { return LIST[n] ? View.img(W + LIST[n][0] + '.png') : null; }, lit = function (n) { return View.img(W + LIST[n][0] + '-lit.png'); };
  Object.keys(LIST).forEach(im);// ask for every picture at once, so none pops in later
  var still = function () { return View.still && View.still(); };
  Object.keys(LIST).forEach(function (n) {
    var L = LIST[n], o = L[3] || {};
    Props.def('kh-' + n, {
      fw: L[1], fh: L[2], solid: !o.walk && !o.thin, flat: !!o.flat, thin: o.thin, kh: n, lift: o.lift || 0,
      shadow: o.flat || o.shadow === false ? false : function (c, w, h, q) { var p = im(n); if (p && window.Shadow && Shadow.slot) { Shadow.slot(c, p, q.x * T + w / 4 + (o.dx || 0) / 2 * (q.flip ? -1 : 1), (q.y + (q.h || L[2])) * T); } },
      draw: function (c, w, h, q, t) {
        var p = im(n), x, y, l; if (!p) { return; } c.save(); if (q.flip) { c.translate(w, 0); c.scale(-1, 1); }
        x = Math.round(w / 2 - p.naturalWidth / 2) + (o.dx || 0); y = -p.naturalHeight - (o.lift || 0); if (o.swim) { x += still() ? 0 : Math.round(Math.sin((t || 0) * 0.22 + q.x) * 14); y += still() ? 0 : Math.round(Math.sin((t || 0) * 1.6 + q.x)); }
        c.drawImage(p, x, y); if (o.lit && KH.lum && KH.lum() > 0) { l = lit(n); if (l) { c.globalAlpha = KH.lum(); c.drawImage(l, x, y); c.globalAlpha = 1; } }
        c.restore(); if (o.text && q.text) { if (q.text[0]) { View.pixText(c, q.text[0], x + 40, y + 20, 1, '#4a3222'); } if (q.text[1]) { View.pixText(c, q.text[1], x + 34, y + 37, 1, '#4a3222'); } }
      }
    });
  });
  Props.def('kh-away', { fw: 1, fh: 1, solid: false, shadow: false, draw: function () {} });
  // a mended rope across the bridge head, and the gate at the end of the orchard track: drawn by code, small
  Props.def('kh-rope', { fw: 1, fh: 2, solid: true, shadow: false, draw: function (c, w, h) {
    var r = function (x, y, ww, hh, col) { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
    [[-h + 2], [-6]].forEach(function (q) { r(10, q[0] - 24, 8, 28, '#302321'); r(11, q[0] - 23, 6, 26, '#8b6642'); r(11, q[0] - 23, 2, 26, '#b88f60'); r(9, q[0] - 25, 10, 3, '#302321'); });
    for (var i = 0; i < h - 6; i += 2) { var s = Math.round(Math.sin(i / (h - 6) * Math.PI) * 5); r(13 - s, -h - 14 + i, 3, 3, i % 8 < 4 ? '#e6d9bd' : '#c8a272'); }
    r(4, -34, 20, 13, '#302321'); r(5, -33, 18, 11, '#efe3c6'); r(8, -30, 12, 1, '#8a5a3a'); r(8, -27, 9, 1, '#8a5a3a');
  } });
  // the bus stop: an iron post with one round plate
  Props.def('kh-busstop', { fw: 1, fh: 1, solid: false, thin: 8, shadow: false, draw: function (c) {
    var r = function (x, y, ww, hh, col) { c.fillStyle = col; c.fillRect(x, y, ww, hh); }; r(10, -5, 12, 5, 'rgba(48,35,33,.35)'); r(14, -58, 5, 58, '#302321'); r(15, -58, 3, 57, '#a3a6a8'); r(15, -58, 1, 57, '#dfe2e2');
    r(3, -72, 27, 21, '#302321'); r(4, -71, 25, 19, '#4f7a5c'); r(4, -71, 25, 1, '#8db592'); r(6, -69, 21, 15, '#f7e9ce'); View.pixText(c, 'BUS', 16, -61, 1, '#302321');
  } });
  Props.def('kh-gate', { fw: 1, fh: 2, solid: true, shadow: false, draw: function (c, w, h) {
    var r = function (x, y, ww, hh, col) { c.fillStyle = col; c.fillRect(x, y, ww, hh); }, i;
    [[-h + 4], [-4]].forEach(function (q) { r(9, q[0] - 32, 10, 36, '#302321'); r(10, q[0] - 31, 8, 34, '#82592d'); r(10, q[0] - 31, 2, 34, '#b88f60'); });
    for (i = 0; i < 3; i++) { r(12, -h - 20 + i * 2, 3, h + 12 - i * 4, '#302321'); } for (i = 0; i < 7; i++) { r(8, -h - 18 + i * 10, 12, 5, '#302321'); r(9, -h - 17 + i * 10, 10, 3, '#a8794a'); r(9, -h - 17 + i * 10, 10, 1, '#c8a275'); }
  } });

  /* ---------- posts: a small box each, not the whole tile ---------- */
  var boxes = [], madeFor = null;
  function build() { var L = Town.things || [], key = Town.place + ':' + L.length; if (key === madeFor) { return; } madeFor = key; boxes = []; if (!HERE()) { return; }
    L.forEach(function (o) { var d = Props.defs[o.p]; if (!d || !d.thin || o.noBlock) { return; } var x = (o.x + (o.w || d.fw) / 2) * T, y = (o.y + (o.h || d.fh)) * T; boxes.push([x - d.thin / 4 - 1, y - 5, x + d.thin / 4 + 1, y]); }); }
  var wall0 = Town.wallAt, use0 = Town.use;
  if (wall0) { Town.wallAt = function (x, y) { if (HERE()) { build(); for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (x >= b[0] && x < b[2] && y > b[1] && y < b[3]) { return true; } } } return wall0(x, y); }; }
  Town.use = function () { madeFor = null; return use0.apply(this, arguments); };

  /* ---------- long things, wires and evening light ---------- */
  function seen(o, d) { var p = im(d.kh), cam = View.cam, x, y, hw; if (!p) { return false; } x = (o.x + (o.w || d.fw) / 2) * T; y = (o.y + (o.h || d.fh)) * T; hw = p.naturalWidth / 4 + 70; return x + hw > cam[0] && x - hw < cam[0] + View.UW && y + 70 > cam[1] && y - (p.naturalHeight + d.lift) / 2 - 70 < cam[1] + View.UH; }
  var wires = {};
  function wire(c, a, b) {// two wires from pole to pole, sagging a little; each pair is drawn once and kept
    var key = a + '/' + b, x0 = Math.min(a[0], b[0]) * TS, x1 = Math.max(a[0], b[0]) * TS, y0 = Math.min(a[1], b[1]) * TS, y1 = Math.max(a[1], b[1]) * TS, w = wires[key], g, i, n, u, s;
    if (!w) { w = wires[key] = document.createElement('canvas'); w.width = x1 - x0 + 40; w.height = y1 - y0 + 60; g = w.getContext('2d');
      [[-14, 0], [14, 0], [-14, 13], [14, 13]].forEach(function (q, j) { n = Math.ceil(Math.max(x1 - x0, y1 - y0)); for (i = 0; i <= n; i++) { u = i / n; s = Math.sin(u * Math.PI) * (14 + j * 2); g.fillStyle = 'rgba(48,40,46,.72)'; g.fillRect(Math.round((a[0] + (b[0] - a[0]) * u) * TS - x0 + 20 + q[0]), Math.round((a[1] + (b[1] - a[1]) * u) * TS - y0 + 6 + q[1] + s), 1, 1); } }); }
    View.at(c, x0 / 2 + 8 - 10, y0 / 2 + 16 - 86); c.drawImage(w, 0, 0);
  }
  var queue0 = Town.queue, lights0 = Town.lights;
  Town.queue = function (c, t) {
    queue0.apply(this, arguments); if (!HERE()) { return; } var cx = View.cam[0] / T, cy = View.cam[1] / T, wr = KH.wires || [];
    (Town.things || []).forEach(function (o) { var d = Props.defs[o.p]; if (!d || !d.kh) { return; } if (o.x >= cx - 7 && o.x <= cx + View.UW / T + 7 && o.y >= cy - 2 && o.y <= cy + View.UH / T + 7) { return; } if (seen(o, d)) { Props.place(c, o, t); } });
    wr.forEach(function (ln) { for (var i = 0; i < ln.length - 1; i++) { (function (a, b) { if (Math.max(a[0], b[0]) < cx - 1 || Math.min(a[0], b[0]) > cx + View.UW / T + 1 || Math.max(a[1], b[1]) < cy - 1 || Math.min(a[1], b[1]) > cy + View.UH / T + 7) { return; } View.queue(9e4, function (cc) { wire(cc, a, b); }); })(ln[i], ln[i + 1]); } });
  };
  Town.lights = function (c, t, dark) {
    lights0.apply(this, arguments); if (!HERE() || !dark || !View._lm) { return; }
    (Town.things || []).forEach(function (o) { var d = Props.defs[o.p], L = d && d.kh && LIST[d.kh], g = L && L[3] && L[3].glow, p; if (!g || !seen(o, d)) { return; } p = im(d.kh); if (!p) { return; }
      g.forEach(function (q) { var gx = q[0] - p.naturalWidth / 2 + (L[3].dx || 0); View.at(c, (o.x + (o.w || d.fw) / 2) * T + gx * (o.flip ? -1 : 1) / 2, (o.y + (o.h || d.fh)) * T + (q[1] - p.naturalHeight - d.lift) / 2); View.glow(c, 0, 0, Math.round(q[2] * 1.5), q[3], 0.5); }); });
  };
  KH.img = im;
})();

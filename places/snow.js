/* EnglishTown: December's snow (plans/12-december/look.md). Everything here works only while she is in old-street-snow; anywhere
   else the game's own code runs, untouched.
   1. The ground: one painted picture, tex-snow-town.png, laid over January's own stones (tools/draft/dec/snow_ground.py).
   2. The snow on things: <picture>-snow.png is laid on January's picture once and kept, and <picture>-lit.png lights the glass, so a
      snowy street costs the same to draw as a summer one.
   3. The light: Snow.mode() is 'morning', 'gold' (second visit), 'dusk' (third) or 'night' ("Pick Daniel up").
   4. The weather: falling snow, breath, footprints behind her. All of it stands still, or stays away, with reduced motion.
   5. What changes from day to day: Snow.day(n).
   For pictures: Snow.light = 'night', Snow.today = 28, Snow.force = 1 (snow falls even in a test page). Plain script. */
(function () {
  'use strict';
  var View = window.View, Town = window.Town, Props = window.Props, Light = window.Light, Shadow = window.Shadow, Life = window.Life, Places = window.Places, Pix = window.Pix;
  if (!View || !Town || !Props || !Places || !Places.get('old-street-snow')) { return; }
  var ID = 'old-street-snow', Snow = window.Snow = window.Snow || {}, DIR = 'assets/world/', T = 16, TS = 32;
  function HERE() { return Town.place === ID; }
  function OUT() { return HERE() && !!window.ET && ET.G.scene === 'out'; }
  function save() { return (window.ET && ET.S && ET.S()) || {}; }
  function still() { return !Snow.force && View.still(); }
  function secs() { return performance.now() / 1000; }
  function r(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function img(n) { return View.img(DIR + n + '.png'); }
  function canvas(w, h) { var k = document.createElement('canvas'); k.width = w; k.height = h; k.naturalWidth = w; k.naturalHeight = h; k.complete = true; return k; }

  /* ================= the days ================= */
  function dayNow() { return +Snow.today || +save().day || 1; }
  Snow.train = function () { var s = save(); return dayNow() === 1 && !(s.visit | 0) && (s.phase === 'new' || s.phase === 'tasks' || !s.phase); };
  // what is different on day n: fall = flakes on the screen; fewer = the quiet days, half the windows stay dark; all = every window lit all day
  Snow.day = function (n) {
    n = +n || dayNow();
    return { n: n, fall: n === 1 || n === 12 || n === 30 ? 60 : n >= 20 && n <= 23 ? 96 : 0, fewer: n >= 20 && n <= 23, all: n === 24 || n === 25 || n >= 29, train: n === 1, market: n >= 10, kite: n === 28, paper: n >= 29, eve: n >= 30 };
  };

  /* ================= the light ================= */
  Snow.mode = function () {
    if (Snow.light) { return Snow.light; } var s = save(); if (s.phase === 'nap' || s.phase === 'asleep' || (window.Alive || {}).night) { return 'night'; }
    return s.phase === 'tasks' ? (s.visit | 0) >= 2 ? 'dusk' : (s.visit | 0) === 1 ? 'gold' : 'morning' : 'morning';
  };
  var TINT = { morning: [240, 246, 255], gold: [255, 238, 214], dusk: [188, 170, 200], night: [120, 132, 190] };
  // the low sun of the second visit: warm where it comes from, a little blue where it is leaving
  var GL = null, glKey = '';
  function goldLight(c) { var k = View.W + 'x' + View.H; if (!GL || k !== glKey) { glKey = k; GL = c.createLinearGradient(0, 0, View.W * 0.8, View.H); GL.addColorStop(0, 'rgb(255,240,212)'); GL.addColorStop(0.55, 'rgb(255,234,220)'); GL.addColorStop(1, 'rgb(236,222,234)'); } return GL; }
  function dark(m) { return m === 'dusk' || m === 'night'; }
  // The window glass of every front, in its picture's own pixels (the same places as in js/core/light.js, cut to the glass).
  var GLASS = {
    home: [[31, 106, 35, 25], [149, 106, 36, 25]], cafe: [[20, 74, 50, 26], [90, 62, 31, 60]], mart: [[25, 91, 70, 38], [120, 96, 28, 60], [152, 96, 28, 60]], clinic: [[25, 92, 40, 39], [169, 92, 40, 39], [92, 99, 24, 61], [119, 99, 22, 61]], lumi: [[21, 80, 97, 49]],
    school: [[25, 155, 42, 25], [78, 155, 41, 25], [196, 155, 41, 25], [248, 155, 41, 25]], office: [[25, 59, 42, 25], [149, 59, 42, 25]], temple: [[41, 62, 20, 22], [156, 62, 20, 22]], bakery: [[22, 70, 93, 38], [139, 78, 19, 22]], noodles: [[22, 70, 62, 28], [93, 85, 32, 38]],
    laundromat: [[32, 90, 88, 48], [124, 90, 26, 48]], lau: [[22, 40, 56, 26], [106, 40, 56, 26]], kwan: [[19, 38, 16, 27], [49, 38, 16, 27], [84, 38, 15, 27], [115, 38, 16, 27]], tailor: [[22, 80, 85, 40]], fish: [[37, 62, 128, 34]], boathut: [[66, 58, 44, 70]], stationery: [[18, 62, 68, 40], [102, 66, 26, 54]],
    bookshop: [[18, 48, 68, 40]], farmhouse: [[98, 66, 22, 14]], barn: [[70, 37, 11, 11]], fong: [[22, 72, 24, 16], [106, 72, 24, 16]], shoes: [[101, 42, 38, 26]], barber: [[12, 62, 62, 28], [78, 72, 24, 28]], ho: [[19, 46, 18, 14]]
  };
  // who is up early, and who still has a light on when the street goes quiet (Lumi and the old house always do)
  var EARLY = { bakery: 1, cafe: 1, home: 1, office: 1, noodles: 1, fong: 1, lumi: 1, clinic: 1, farmhouse: 1, temple: 1 }, QUIET = { lumi: 1, home: 1, office: 1, clinic: 1, fong: 1, bakery: 1 };
  Snow.lit = function (id) {
    if (!GLASS[id]) { return false; } var d = Snow.day(), m = Snow.mode(); if (d.fewer) { return !!QUIET[id] && (dark(m) || !!EARLY[id]); }
    return d.all || dark(m) || (m === 'gold' ? id !== 'barn' && id !== 'kwan' && id !== 'school' : !!EARLY[id]);
  };
  function fronts() { // every front with its picture: [id, left, top, width, height] in map pixels
    return (Town.B || []).map(function (b) { var im = Town.art(b), a = (Places.get(ID).art || {})[b.id]; if (!im || !a) { return null; } return { id: b.id, x: Math.round((b.dx + 0.5) * TS - a.door), y: (b.y + b.h) * TS - im.naturalHeight, w: im.naturalWidth, h: im.naturalHeight, foot: (b.y + b.h) * TS, door: (b.dx + 0.5) * TS }; }).filter(Boolean);
  }
  var MAP = null, mapKey = '', F0 = [], fKey = '';
  function lampList() { return ((Town.alive || {}).lamps || []).map(function (l) { return [l[0] * TS + 16, (l[1] + 1) * TS]; }); }
  // a pool of warm light on the snow, in clean steps. It is mixed in, not added, so many lights together stay golden and never turn white.
  function pool(c, x, y, rx, ry, a) { var n = 6, i, f; c.fillStyle = 'rgba(255,202,118,' + (1 - Math.pow(1 - Math.min(0.95, a), 1 / n)).toFixed(4) + ')'; for (i = 0; i < n; i++) { f = 1 - i / n * 0.92; c.beginPath(); c.ellipse(Math.round(x), Math.round(y), rx * f, ry * f, 0, 0, 6.2832); c.fill(); } }
  // where the small lights hang, in map pixels: the wires in the banyan and the wish tree, the lanterns over North Road
  function hung(id, list) { var t = (Town.things || []).filter(function (o) { return o.p === id; })[0], im = t && art0.call(View, 'prop-' + id), d = Props.defs && Props.defs[id], o = [], x0, y0; if (!im || !d) { return o; } x0 = Math.round((t.x + (d.fw || 1) / 2) * TS - im.naturalWidth / 2); y0 = (t.y + (d.fh || 1)) * TS - im.naturalHeight; list.forEach(function (s) { wire(s[0], s[1], s[2], s[3], s[4], function (x, y, i) { if (i % 9 === 5) { o.push([x0 + x, y0 + y]); } }); }); return o; }
  function lanternList() { var o = []; if (Snow.day().eve) { [2, 5, 8, 11].forEach(function (y) { [25, 52, 80, 108, 135].forEach(function (x) { o.push([1200 + x, (y + 1) * TS - 84 + 20 + Math.round(Math.sin((x - 10) / 140 * Math.PI) * 13)]); }); }); } return o; }
  var BL = [], blKey = '';
  function bulbList() { var d = Snow.day(), k = d.market + '|' + d.eve + '|' + !!art0.call(View, 'prop-banyan') + !!art0.call(View, 'prop-wish-tree'); if (k !== blKey) { blKey = k; BL = d.market ? hung('banyan', TREE) : []; if (d.eve) { BL = BL.concat(hung('wish-tree', WISH)); } } return BL; }
  function nightMap(m) {
    var d = Snow.day(), pics = fronts(), k = [m, d.n, pics.length, d.market, Snow.lit('barber'), bulbList().length].join('|'); if (MAP && k === mapKey) { return MAP; }
    mapKey = k; MAP = MAP || document.createElement('canvas'); if (MAP.width !== Town.OW * TS) { MAP.width = Town.OW * TS; MAP.height = Town.OH * TS; }
    var c = MAP.getContext('2d'), n = m === 'night', a = n ? 1 : 0.62; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; r(c, 0, 0, MAP.width, MAP.height, 'rgb(' + TINT[m] + ')');
    lampList().forEach(function (l) { pool(c, l[0], l[1] - 4, 104, 50, 0.92 * a); pool(c, l[0], l[1] - 46, 34, 34, 0.9 * a); });
    pics.forEach(function (f) { if (!Snow.lit(f.id)) { return; } GLASS[f.id].forEach(function (q) { pool(c, f.x + q[0] + q[2] / 2, f.foot + 8, Math.max(40, q[2] * 1.1), 26, 0.8 * a); }); GLASS[f.id].forEach(function (q) { r(c, f.x + q[0], f.y + q[1], q[2], q[3], '#fff6dc'); }); });
    glows().forEach(function (q) { pool(c, q[0], q[1], q[2], q[3] || q[2], (q[4] || 0.8) * a); });
    bulbList().forEach(function (q) { r(c, q[0] - 2, q[1], 5, 5, '#fff6dc'); });
    return MAP;
  }
  // what gives light besides lamps and windows: the market, the bulbs in the tree, the lanterns, the clock
  function glows() {
    var d = Snow.day(), o = []; if (d.market) { [[38, 28], [40, 28], [43, 28], [40, 32], [43, 32], [46, 32]].forEach(function (q) { o.push([q[0] * TS, q[1] * TS + 6, 80, 36]); o.push([q[0] * TS, q[1] * TS - 34, 38, 38, 0.9]); }); o.push([1312, 690, 124, 74, 0.6]); o.push([1312, 806, 150, 44, 0.6]); }
    if (d.eve) { [3, 6, 9, 12].forEach(function (y) { o.push([40 * TS, y * TS + 6, 96, 42]); }); lanternList().forEach(function (q) { o.push([q[0], q[1], 13, 13, 1.5]); }); o.push([50 * TS, 7 * TS, 90, 70, 0.6]); o.push([50 * TS, 10 * TS + 8, 70, 34]); o.push([64 * TS + 160, 43 * TS - 52, 40, 26]); }
    if (d.train && Snow.train()) { [61, 64, 67].forEach(function (x) { o.push([x * TS, 23 * TS + 14, 70, 30]); }); } return o;
  }
  if (Light) {
    var apply0 = Light.apply, rain0 = Light.rain, windows0 = Light.windows;
    Light.rain = function () { return HERE() ? false : rain0.apply(this, arguments); };
    Light.windows = function () { if (!HERE()) { return windows0.apply(this, arguments); } };                       // the glass is lit in the picture itself
    Light.apply = function (c, sc, t) {
      if (!OUT() || sc !== 'out') { return apply0.apply(this, arguments); }
      var m = Snow.mode(), cx = Math.round(View.cam[0] * 2), cy = Math.round(View.cam[1] * 2);
      View.screen(c); c.save(); c.globalCompositeOperation = 'multiply';
      if (dark(m)) { c.drawImage(nightMap(m), cx, cy, View.W, View.H, 0, 0, View.W, View.H); } else { c.fillStyle = m === 'gold' ? goldLight(c) : 'rgb(' + TINT[m] + ')'; c.fillRect(0, 0, View.W, View.H); }
      c.restore(); shine(c, m, cx, cy); sky(c, t, cx, cy); fall(c, t, cx, cy); View.world(c);
    };
  }
  // what shines by itself after the tint: glass and lamp heads
  function shine(c, m, cx, cy) {
    var a = m === 'night' ? 0.3 : m === 'dusk' ? 0.22 : 0; if (!a) { return; } if (fKey !== mapKey) { F0 = fronts(); fKey = mapKey; }
    c.save(); c.globalCompositeOperation = 'lighter';
    F0.forEach(function (f) { if (f.x > cx + View.W || f.x + f.w < cx || f.y > cy + View.H || f.foot < cy || !Snow.lit(f.id)) { return; } GLASS[f.id].forEach(function (q) { r(c, f.x + q[0] - cx, f.y + q[1] - cy, q[2], q[3], 'rgba(255,190,90,' + a * 0.6 + ')'); }); });
    lampList().forEach(function (l) { var x = l[0] - cx, y = l[1] - 48 - cy; if (x > -30 && y > -30 && x < View.W + 30 && y < View.H + 30) { View.glow(c, x, y, 20, '255,222,140', a * 1.7); } });
    bulbList().concat(lanternList()).forEach(function (q, i) { var x = q[0] - cx, y = q[1] - cy, L = i >= BL.length; if (x < -20 || y < -20 || x > View.W + 20 || y > View.H + 20) { return; } if (L) { View.glow(c, x, y, 22, '255,214,120', a * 1.2); } else { r(c, x - 1, y + 1, 3, 3, 'rgba(255,220,130,.6)'); if (i % 3 === 0) { View.glow(c, x, y + 2, 11, '255,204,110', a * 1.5); } } });
    c.restore();
  }

  /* ================= the ground ================= */
  var ground0 = Town.drawGround, laid = '';
  Town.drawGround = function (c, t) {
    if (!HERE()) { return ground0.apply(this, arguments); } if (!TM) { whiteMap(); }
    var k = dayNow() + '|' + Snow.train(), im = img('tex-snow-town'); if (k !== laid) { if (laid) { Town.use(Places.get(ID)); } laid = k; dry(); }       // the day turned: stalls, clock and train are laid out again
    View.screen(c); if (im) { c.drawImage(im, Math.round(View.cam[0] * 2), Math.round(View.cam[1] * 2), View.W, View.H, 0, 0, View.W, View.H); } else { r(c, 0, 0, View.W, View.H, '#e7edf2'); }
    View.world(c); glints(c, t);
  };
  // it never rains on the snow: the towns' rainy days (data.js) are left out this month
  function dry() { var L = window.DATA && DATA.LEVEL, i; if (L && !L.dry && window.Levels && Levels.live && Levels.live() === 12) { L.dry = []; for (i = 1; i <= 30; i++) { L.dry.push(i); } } }
  // a few glints on the dark sea, and tiny sparks on untouched snow by day
  function glints(c, t) {
    var x0 = Math.floor(View.cam[0] / T), y0 = Math.floor(View.cam[1] / T), x, y, k, p, l, day = !dark(Snow.mode()), q = still() ? 1 : t;
    for (y = y0; y < y0 + 13; y++) { for (x = x0; x < x0 + View.UW / T + 2; x++) { l = Town.tile(x, y); if (l === 'W') { k = Pix.hash(x, y, 9); p = (q * 0.5 + k * 5) % 3; if (p < 1) { r(c, x * T + (k * 97) % 12 + p * 3, y * T + (k * 53) % 12 + 2, 3, 0.5, 'rgba(169,201,217,.6)'); } } else if (day && l === 'g') { k = Pix.hash(x, y, 21); if (k > 0.55) { p = (q * 0.35 + k * 40) % 6; if (p < 0.5) { r(c, x * T + (k * 911) % 15, y * T + (k * 577) % 15, 0.5, 0.5, '#ffffff'); r(c, x * T + (k * 911) % 15 - 0.5, y * T + (k * 577) % 15, 1.5, 0.5, 'rgba(255,255,255,.7)'); r(c, x * T + (k * 911) % 15, y * T + (k * 577) % 15 - 0.5, 0.5, 1.5, 'rgba(255,255,255,.7)'); } } } } }
  }

  /* ================= snow on things ================= */
  var FILES = window.ART = window.ART || {}, CAPS = {}, made = {};
  'home cafe clinic mart lumi school temple bakery noodles laundromat lau kwan tailor fish boathut stationery bookshop farmhouse barn fong shoes barber ho flowers office'.split(' ').forEach(function (k) { CAPS['bld-' + k] = GLASS[k] ? 2 : 1; });
  'tree banyan wish-tree apple-tree stall-tea stall-news swings henhouse crates capsule telescope boat bush flowers planter street-lamp bench mailbox bin sign-stop hydrant fence bus'.split(' ').forEach(function (k) { CAPS['prop-' + k] = 1; });
  FILES['bld-office'] = DIR + 'building-office.png';
  'stall-1 stall-2 stall-3 clock lanterns barge snowman bank bank-v board train suitcase'.split(' ').forEach(function (k) { FILES['prop-dec-' + k] = DIR + 'prop-dec-' + k + '.png'; });
  FILES['prop-dec-shelter'] = DIR + 'building-stop.png'; CAPS['prop-dec-shelter'] = 1;
  var art0 = View.art;
  View.art = function (id) { var im = art0.apply(this, arguments); if (id === 'prop-dec-snowman' && window.Snowman && OUT()) { return Snowman.art(im); } /* the one she made: minigames/snowman.js */ return im && CAPS[id] && HERE() && (id.charAt(0) === 'b' || OUT()) ? snowy(id, im) : im; };
  function snowy(id, im) {
    var b = id.slice(0, 4) === 'bld-' ? id.slice(4) : '', lit = b && Snow.lit(b), d = Snow.day(), dress = id === 'prop-banyan' ? d.market ? 'bulbs' : '' : id === 'prop-wish-tree' ? (d.paper ? 'paper' : '') + (d.eve ? 'bulbs' : '') : b && d.n === 25 && AWN[b] ? 'bulbs' : '', k = id + (lit ? '+' : '') + dress, q = made[k]; if (q) { return q; }
    var f = FILES[id].replace(/\.png$/, ''), cap = View.img(f + '-snow.png'), on = lit && View.img(f + '-lit.png'); if (!cap || (lit && !on)) { return im; }
    q = canvas(im.naturalWidth, im.naturalHeight); q.src = f + '#snow'; var c = q.getContext('2d'); c.imageSmoothingEnabled = false; if (id !== 'prop-flowers') { c.drawImage(im, 0, 0); } c.drawImage(cap, 0, 0); if (on) { c.drawImage(on, 0, 0); }
    if (dress) { if (id === 'prop-banyan') { TREE.forEach(function (s) { swag.apply(null, [c].concat(s)); }); } else if (b) { swag(c, AWN[b][0], AWN[b][2], (AWN[b][0] + AWN[b][1]) / 2, AWN[b][2], 7); swag(c, (AWN[b][0] + AWN[b][1]) / 2, AWN[b][2], AWN[b][1], AWN[b][2], 7); } else { if (d.paper) { papers(c, q); } if (d.eve) { WISH.forEach(function (s) { swag.apply(null, [c].concat(s)); }); } } }
    made[k] = q; return q;
  }
  // a wire with warm bulbs, hanging between two points
  function swag(c, x0, y0, x1, y1, sag) {
    wire(x0, y0, x1, y1, sag, function (x, y, i) { r(c, x, y, 1, 1, '#5a2c28'); if (i % 9 === 5) { r(c, x - 1, y + 1, 3, 4, '#e69b24'); r(c, x - 1, y + 1, 3, 3, '#f6cf4e'); r(c, x - 1, y + 2, 2, 1, '#fff4c4'); } });
  }
  function wire(x0, y0, x1, y1, sag, f) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0))), i, u; for (i = 0; i <= n; i++) { u = i / n; f(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag), i); } }
  var TREE = [[8, 82, 60, 88, 12], [60, 88, 122, 90, 13], [122, 90, 194, 84, 13], [22, 58, 82, 64, 12], [82, 64, 142, 62, 13], [142, 62, 186, 56, 10], [52, 36, 104, 42, 11], [104, 42, 156, 34, 11]], WISH = [[8, 78, 52, 84, 9], [52, 84, 100, 84, 10], [100, 84, 146, 76, 9], [28, 50, 78, 56, 10], [78, 56, 126, 50, 10]];
  var AWN = { cafe: [14, 72, 48], lumi: [18, 120, 52], mart: [4, 224, 63], bakery: [5, 182, 51], noodles: [5, 181, 49], barber: [4, 118, 46], laundromat: [28, 158, 59], stationery: [4, 151, 40], tailor: [5, 182, 44], fish: [4, 183, 35] };
  function papers(c, q) { var i, x, y, u; for (i = 0; i < 130; i++) { x = 6 + Pix.hash(i, 3, 71) * 141; y = 16 + Pix.hash(i, 5, 72) * 80; u = Math.pow((x - 76) / 74, 2) + Math.pow((y - 50) / 50, 2); if (u > 0.94) { continue; } x = Math.round(x); y = Math.round(y); r(c, x + 2, y - 2, 1, 2, '#5a2c28'); r(c, x, y, 5, 8, '#b2191b'); r(c, x, y, 4, 7, '#ce2e32'); r(c, x, y, 4, 1, '#e8605c'); } }

  /* ================= shadows: blue on the snow ================= */
  if (Shadow) {
    var cast0 = Shadow.cast, shp = new Map(), DEEP = { morning: 1.15, gold: 1.35, dusk: 0.8, night: 0.6 };
    Shadow.cast = function (c, im, sx, sy, sw, sh, x, y, a) {
      if (!OUT()) { return cast0.apply(this, arguments); }
      var key = (im.src || '') + '|' + sx + '|' + sy + '|' + sw + '|' + sh, k = shp.get(key), K = Shadow.K, S = Shadow.S, i, q, up;
      if (!k) { k = canvas(sw + Math.ceil(sh * K * S) + 1, Math.max(1, Math.ceil(sh * K))); q = k.getContext('2d'); q.imageSmoothingEnabled = false; for (i = 0; i < sh; i++) { up = (sh - i) * K; q.drawImage(im, sx, sy + i, sw, 1, Math.round(up * S), Math.round(k.height - up), sw, 1); } q.globalCompositeOperation = 'source-in'; r(q, 0, 0, k.width, k.height, 'rgb(52,92,164)'); shp.set(key, k); }
      c.save(); c.globalAlpha = Math.min(0.6, (a || Shadow.A) * DEEP[Snow.mode()] * 1.25); c.drawImage(k, Math.round(x), Math.round(y - k.height)); c.restore(); return true;
    };
  }

  /* ================= footprints, breath, smoke ================= */
  var PRINTS = [], lastStep = -1;
  if (Life) {
    var life0 = Life.ground, air0 = Life.air;
    Life.ground = function (c, sc, t) {
      if (!OUT()) { return life0.apply(this, arguments); }
      var P = ET.P, st = Math.floor(P.step || 0), l; if (P.moving && st !== lastStep) { lastStep = st; l = Town.tile(Math.floor(P.x / T), Math.floor(P.y / T)); if ('gudf'.indexOf(l) >= 0) { PRINTS.push([Math.round(P.x) + (P.dir === 'up' || P.dir === 'down' ? st % 2 ? 2 : -3 : 0), Math.round(P.y) - (P.dir === 'left' || P.dir === 'right' ? st % 2 ? 0 : 2 : 0), t]); if (PRINTS.length > 70) { PRINTS.shift(); } } }
      while (PRINTS.length && t - PRINTS[0][2] > 26) { PRINTS.shift(); }
      PRINTS.forEach(function (q) { var a = t - q[2] > 18 ? 0.45 : 1; View.at(c, q[0], q[1]); c.globalAlpha = a; r(c, -2, -3, 5, 4, '#a9c9d9'); r(c, -2, -3, 5, 1, '#6e96ac'); r(c, -2, 1, 5, 1, '#fbfcfe'); c.globalAlpha = 1; }); View.world(c);
    };
    Life.air = function (c, sc, t) {
      if (!OUT()) { return air0.apply(this, arguments); }
      var rain = Light && Light.rain; if (rain) { Light.rain = function () { return true; }; } try { air0.apply(this, arguments); } finally { if (rain) { Light.rain = rain; } }     // chimney smoke and steam, but no summer leaves
      if (!still()) { smoke(c, t, 'bld-farmhouse', 113, 2); breath(c, t); }
    };
  }
  function smoke(c, t, id, x, y) { var b = Light && Light.where && Light.where(id), i, a, s; if (!b) { return; } View.at(c, b.x + x / 2, b.y + y / 2); for (i = 0; i < 7; i++) { a = (t * 0.28 + i / 7) % 1; s = 2 + Math.round(a * 4); c.globalAlpha = (1 - a) * 0.6; r(c, Math.round(a * 16 + Math.sin(t + i) * 2 - s / 2), Math.round(-a * 44 - s / 2), s, s, '#ece8f0'); } c.globalAlpha = 1; }
  // everybody who stands still out here breathes out a small cloud, each in their own time
  function breath(c, t) {
    var l = (Town.people || []).map(function (q) { return [q.x * T + 8, q.y * T + 14, q.dir]; }), G = ET.G, P = ET.P, D = Town.DRIVER; if (D) { l.push([D.tx * T + 8, D.ty * T + 14, 'down']); }
    if (G.bf && G.bf.scene === 'out') { l.push([G.bf.x, G.bf.y, G.bf.x > P.x ? 'left' : 'right']); } if (!P.moving) { l.push([P.x, P.y, P.dir]); }
    l.forEach(function (q, i) {
      var a = ((t + Pix.hash(i, 7, 51) * 4.4) % 4.4) / 1.3, s, dx = q[2] === 'left' ? -1 : 1; if (a > 1 || q[2] === 'up' || Math.abs(q[0] - View.cam[0] - View.UW / 2) > View.UW / 2 + 10) { return; }
      View.at(c, q[0], q[1]); s = a < 0.3 ? 2 : a < 0.65 ? 4 : 5; c.globalAlpha = a < 0.65 ? 0.9 : 0.55; r(c, dx * (6 + Math.round(a * 8)) - (dx < 0 ? s : 0), -33 - Math.round(a * 7), s, Math.max(2, s - 1), '#e7edf2'); if (s > 3) { r(c, dx * (6 + Math.round(a * 8)) - (dx < 0 ? s : 0) + 1, -34 - Math.round(a * 7), s - 2, 1, '#fbfcfe'); } c.globalAlpha = 1;
    });
  }

  /* ================= falling snow =================
     Flakes of 1 and 2 pixels, slow, a little to the left. They belong to the street, not to the glass: walking moves past them. */
  var FL = []; (function () { for (var i = 0; i < 96; i++) { FL.push({ x: Pix.hash(i, 1, 61), y: Pix.hash(i, 2, 62), v: 0.6 + Pix.hash(i, 3, 63) * 0.8, p: Pix.hash(i, 4, 64) * 6.28, s: Pix.hash(i, 5, 65) > 0.52 ? 2 : 1 }); } })();
  function fall(c, t, cx, cy) {
    var n = Snow.fall != null ? Snow.fall : Snow.day().fall, i, f, x, y, W = View.W + 24, H = View.H + 16; if (!n || still()) { return; }
    for (i = 0; i < n; i++) {
      f = FL[i]; x = (f.x * W * 3 - t * 9 * f.v + Math.sin(t * 0.7 * f.v + f.p) * 7 - cx) % W; y = (f.y * H * 3 + t * 26 * f.v - cy) % H; if (x < 0) { x += W; } if (y < 0) { y += H; } x = Math.round(x) - 12; y = Math.round(y) - 8;
      if (f.s === 2) { r(c, x + 1, y + 1, 2, 2, 'rgba(110,150,172,.55)'); r(c, x, y, 2, 2, '#fbfcfe'); } else { r(c, x, y, 1, 1, '#fbfcfe'); r(c, x + 1, y, 1, 1, 'rgba(231,237,242,.6)'); }
    }
  }

  /* ================= over the roofs: the red kite on day 28 =================
     Its string ends in the hand of whoever flies it (Snow.KITE, filled in old-street-snow.js: where that person stands and which side of
     the body the hand is), and the kite keeps to the far side of that hand, above every head, so the string crosses nobody (Daniel, 25 Dec). */
  function sky(c, t, cx, cy) {
    var who = Snow.day().kite && Snow.mode() !== 'night' && Snow.KITE && Snow.KITE(), im = who && img('prop-dec-kite'); if (!im) { return; }
    var q = still() ? 1 : t, hx = who.x * TS + TS / 2 + who.hand[0] - cx, hy = who.y * TS + TS - 4 + who.hand[1] - cy, i, f, n;
    // up and to the left of the hand, between the hearts and the buttons, wherever in town she is
    var x = Math.round(Math.max(View.W * 0.26, Math.min(View.W * 0.56 - 36, hx - 188)) + Math.sin(q * 0.5) * 8), y = Math.round(9 + Math.sin(q * 0.83 + 1) * 5), kx = x + 57, ky = y + 16;
    c.save(); c.imageSmoothingEnabled = false;
    // its shadow, far below on the snow: a small soft diamond
    c.globalAlpha = 0.2; for (i = -9; i <= 9; i++) { n = 9 - Math.abs(i); r(c, x + 20 - n * 2, y + 214 + i, n * 4 + 2, 1, '#345ca4'); }
    c.globalAlpha = 1; c.translate(x + im.naturalWidth, y); c.scale(-1, 1); c.drawImage(im, 0, 0); c.restore();
    n = Math.max(Math.abs(hx - kx), Math.abs(hy - ky)) | 0; c.fillStyle = '#5a2c28';
    for (i = 0; i <= n; i++) { f = i / n; c.fillRect(Math.round(kx + (hx - kx) * f), Math.round(ky + (hy - ky) * f + Math.sin(f * Math.PI) * 9), 1, 1); }
  }

  /* ================= December's own things ================= */
  function def(id, o) { Props.def(id, Object.assign({ fw: 1, fh: 1, draw: function () {} }, o || {})); }
  Props.def('dec-none', { solid: false, shadow: false, draw: function () {} });
  ['1', '2', '3'].forEach(function (n) { def('dec-stall-' + n, { fw: 2 }); }); def('dec-shelter', { fw: 3 }); def('dec-suitcase', { solid: false }); def('dec-snowman', { oval: 0.4 }); def('dec-train', { fw: 16, shadow: false }); def('dec-lanterns', { fw: 4, solid: false }); def('dec-barge', { fw: 6, shadow: false }); def('dec-bank', { fw: 2, shadow: false }); def('dec-bank-v', { shadow: false }); def('dec-board', { decor: function (c, o) { (o.words || []).forEach(function (s, i) { View.pixText(c, s, 0, -37 + i * 9, 1, '#5a2c28'); }); } });
  // the clock's panel: the days left in small pixel numbers; on the last evening, the last minutes
  def('dec-clock', { fw: 2, decor: function (c) { var n = 31 - dayNow(), s = n > 1 ? String(n) : '1'; View.pixText(c, s, 0, -31, 3, '#fae488'); } });
  var place0 = Props.place;
  Props.place = function (c, o, t) { if ((o.p === 'dec-clock' || o.p === 'dec-board') && !o.decor) { o.decor = true; } return place0.apply(this, arguments); };

  /* ================= her window at home =================
     January's painting has a summer evening over the sea. In December the right one of three pictures of the glass (and of a floor with
     no sun on it) lies on it, the hour outside as in the street, and snow falls behind the panes. tools/draft/dec/home_window.py */
  var HOME = window.Rooms && Rooms.ROOM && Rooms.ROOM.home, GX = 176, GY = 10, GW = 136, GH = 80, pane = null;
  function seaWindow(c) {
    var m = Snow.mode(), n = 'room-home-snow-' + (m === 'night' ? 'night' : m === 'dusk' ? 'dusk' : 'day'), im = img(n); if (!im) { return; }
    var t = still() ? 40 : secs(), k = pane || (pane = canvas(GW, GH)), g = k.getContext('2d'), i, sp, x, y;
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, GW, GH); g.drawImage(im, -GX, -GY); g.globalCompositeOperation = 'source-atop'; g.fillStyle = m === 'night' ? '#a9c9d9' : '#fbfcfe';
    for (i = 0; i < 44; i++) { sp = 5 + i * 7 % 6; y = (i * 37 + t * sp) % (GH + 4) - 2; x = (i * 53 + Math.sin(t * 0.5 + i) * 4 + t * 2) % GW; g.globalAlpha = i % 3 ? 0.6 : 0.95; g.fillRect(Math.floor(x), Math.floor(y), i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
    g.globalAlpha = 1; c.drawImage(k, GX, GY); c.restore();
  }
  if (HOME) { var room0 = HOME.draw; HOME.draw = function (c) { if (HERE()) { try { seaWindow(c); } catch (e) { View.err(e); } } if (room0) { room0.apply(this, arguments); } }; }

  /* ================= the town map and the round minimap: white too =================
     The painter of townmap.js stays as it is. While it paints this place, its ground colours are swapped for snow and its small
     pictures for the snowy ones (tools/draft/dec/snow_map.py); then everything is put back. */
  var TM = null, WHITE = { '#74b257': '#e7edf2', '#5d9a45': '#c8e0f2', '#8ccc6a': '#fbfcfe', '#86bf5e': '#e7edf2', '#6aa84f': '#c8e0f2', '#3f7a3a': '#fbfcfe', '#5aa95e': '#fbfcfe', '#2e6b45': '#3a704f', '#86c96a': '#c8e0f2', '#ea5c5b': '#c8e0f2', '#faeb66': '#fbfcfe',
    '#3f7cc4': '#394e77', '#7fb0e6': '#638ab1', '#3468aa': '#304367', '#a9d4f5': '#a9c9d9', '#ddc89a': '#b4c4d6', '#efe4c8': '#d6d0c8', '#e6d4aa': '#d2cac0', '#cdb98e': '#b8b0a8', '#e9dfc8': '#ddd8d0', '#d6c9ad': '#c8c2ba', '#d9c8a4': '#cfc9c2', '#d4ad72': '#c9c4c4', '#b88f58': '#a99c94', '#9c6b3f': '#e7edf2', '#7e5532': '#a9c9d9', '#e2d5b6': '#c8c2ba', '#96704a': '#a9c9d9', '#d6be86': '#fbfcfe' };
  function whiteMap() {
    if (TM || !window.TownMap || !TownMap.paint || !TownMap.pic) { return; } TM = window.TownMap;                                       // townmap.js loads after this file
    var paint0 = TM.paint, pic0 = TM.pic;
    TM.pic = function (n, f) { var im = HERE() && n !== 'building-tea' /* Market Lane's, on the city map: no snow there */ && (f === 4 || f === 8) ? img('map-' + n + '-' + f + '-snow') : null; return im || pic0.apply(this, arguments); };
    TM.paint = function () {
      if (!HERE()) { return paint0.apply(this, arguments); }
      var mk = document.createElement, own = Object.prototype.hasOwnProperty.call(document, 'createElement'), col = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle'), c = null;
      document.createElement = function (n) { var k = mk.apply(document, arguments); if (n === 'canvas' && !c && col && col.set) { c = k.getContext('2d'); Object.defineProperty(c, 'fillStyle', { configurable: true, get: function () { return col.get.call(c); }, set: function (v) { col.set.call(c, WHITE[v] || v); } }); } return k; };
      try { return paint0.apply(this, arguments); } finally { if (own) { document.createElement = mk; } else { delete document.createElement; } if (c) { delete c.fillStyle; } }
    };
  }
  whiteMap(); document.addEventListener('DOMContentLoaded', whiteMap); setTimeout(whiteMap, 0);
  Snow.preload = function () { ['day', 'dusk', 'night'].forEach(function (k) { img('room-home-snow-' + k); }); Object.keys(CAPS).forEach(function (k) { var f = FILES[k] && FILES[k].replace(/\.png$/, ''); if (f) { View.img(f + '-snow.png'); if (CAPS[k] === 2) { View.img(f + '-lit.png'); } } }); img('tex-snow-town'); Object.keys(CAPS).forEach(function (k) { var f = /^bld-/.test(k) && FILES[k]; if (f) { img('map-' + f.split('/').pop().replace(/\.png$/, '') + '-8-snow'); } }); };
  if (!window.Levels || !Levels.live || Levels.live() === 12 || /[?&]month=12\b/.test(location.search)) { setTimeout(Snow.preload, 0); }
})();

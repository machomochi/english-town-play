/* EnglishTown on a phone: tap to walk, and the controls where the thumbs are (plans/phone-plan-2.md, step 7).
   Tap to walk works on every device, a mouse click too (plans/ui-spec.md, "Controls"); the side strip and the
   bottom edge are phone mode only (window.PHONE from ui/parts/touch.js).
   - Tap to walk (7c): a quick tap on the street or in a room walks her there. A tap on a door, a person, a spot or
     a way out walks her to it and uses it, as the action button would. She finds her way round walls and furniture
     (a shortest path over the floor, 8 map units a step), and stops if she makes no headway for a moment.
     She walks with the same keys the joystick sets (ET.keys), so main.js moves her exactly as it always does,
     and the joystick still works: sliding a finger takes over at once.
   - Tapping a word tag still opens its word bar (wordbar.js) and also walks her up to it.
   - Controls in the side strip (7a): when the dark strip beside the picture is 60 px or wider, the action button,
     the mini-game buttons (action, ear, hint) and the microphone move out of the picture into that strip, low down
     where the thumb rests. The strip is the one away from the notch. The strips are drawn as a dark wooden frame.
   - Away from the bottom edge (7b): no control sits within 24 px of the bottom of the screen, and a finger that
     lands there does not start the joystick (that is where the iPhone's own swipe-home lives).
   Plain script, after touch.js. Needs View, World, Rooms, Town; Places when the place has people and spots. */
(function () {
  'use strict';
  var PH = !!window.PHONE;

  var T = 16, STEP = 8, SPEED = 78, KEEP = 24, RAIL = 60;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), wrap = stage.parentNode, box = $('box'), cv = $('cv');
  var ET = function () { return window.ET || null; };
  function mini() { if (!window.MiniGames || !MiniGames.active) { return null; } var a = MiniGames.active(); return a && !a.dead ? a : null; }
  function walking() { var e = ET(); return !!e && !UI.isOpen && !e.G.busy && !e.G.mini && !mini(); }
  function onControl(t) { return !!(t && t.closest && t.closest('button, input, select, textarea, a, label, .ph-ctl, .mission-note, .tools, .hud, .minimap, .wb-tag, .wb-bar, .tw-rail')); }
  function inBox(t) { return !!(t && t.closest && t.closest('.box')); }

  /* ---------- where a finger is, in map units (16 a tile; rooms' zoom included) ---------- */
  function mapAt(cx, cy) {
    var r = cv.getBoundingClientRect(); if (!r.width || !window.View || !View.fromScreen) { return null; }
    var p = View.fromScreen((cx - r.left) / r.width * View.W, (cy - r.top) / r.height * View.H);
    return { x: p[0], y: p[1] };
  }
  function size(scene) { return scene === 'out' ? { w: (Town.OW || 40) * T, h: (Town.OH || 22) * T } : { w: 20 * T, h: 12 * T }; }
  function free(scene, x, y, exitOk) {
    var s = size(scene);
    if (x < 4 || y < 6 || x > s.w - 4 || y > s.h - 1) { return false; }
    if (!World.free(scene, x, y)) { return false; }
    // walking down through a room's doorway takes her outside: only on purpose
    return scene === 'out' || exitOk || !Rooms.atExit(x, y);
  }

  /* ---------- the way there: shortest path over the floor ---------- */
  function heapPush(h, k, d) { h.push([d, k]); var i = h.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) { break; } var t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }
  function heapPop(h) { var top = h[0], last = h.pop(); if (h.length) { h[0] = last; var i = 0; for (;;) { var l = i * 2 + 1, r = l + 1, m = i; if (l < h.length && h[l][0] < h[m][0]) { m = l; } if (r < h.length && h[r][0] < h[m][0]) { m = r; } if (m === i) { break; } var t = h[m]; h[m] = h[i]; h[i] = t; i = m; } } return top; }
  function route(scene, from, goal, exitOk) {
    var s = size(scene), cw = Math.floor(s.w / STEP) + 1, ch = Math.floor(s.h / STEP) + 1, n = cw * ch;
    var ok = new Int8Array(n);
    var fr = function (i, j) { if (i < 0 || j < 0 || i >= cw || j >= ch) { return false; } var k = j * cw + i; if (!ok[k]) { ok[k] = free(scene, i * STEP, j * STEP, exitOk) ? 1 : 2; } return ok[k] === 1; };
    // start at the free point nearest to her feet
    var si = Math.round(from.x / STEP), sj = Math.round(from.y / STEP), start = -1, bd = 1e9;
    for (var dj = -2; dj <= 2; dj++) { for (var di = -2; di <= 2; di++) { if (fr(si + di, sj + dj)) { var d = Math.hypot((si + di) * STEP - from.x, (sj + dj) * STEP - from.y); if (d < bd) { bd = d; start = (sj + dj) * cw + si + di; } } } }
    if (start < 0) { return null; }
    var dist = new Float32Array(n).fill(1e9), prev = new Int32Array(n).fill(-1), h = [];
    dist[start] = 0; heapPush(h, start, 0);
    var best = start, bg = 1e9, NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    while (h.length) {
      var top = heapPop(h), k = top[1]; if (top[0] > dist[k]) { continue; }
      var i = k % cw, j = (k - i) / cw, g = Math.hypot(i * STEP - goal.x, j * STEP - goal.y);
      // the reachable point nearest to what she tapped (the thing itself may be a wall, a counter or a person)
      if (g < bg - 0.01 || (Math.abs(g - bg) < 0.01 && dist[k] < dist[best])) { bg = g; best = k; }
      for (var q = 0; q < 8; q++) {
        var a = NB[q], ni = i + a[0], nj = j + a[1];
        if (!fr(ni, nj)) { continue; }
        if (a[0] && a[1] && !(fr(i + a[0], j) && fr(i, j + a[1]))) { continue; }   // no cutting corners
        var nk = nj * cw + ni, nd = dist[k] + a[2];
        if (nd < dist[nk]) { dist[nk] = nd; prev[nk] = k; heapPush(h, nk, nd); }
      }
    }
    var pts = [];
    for (var c = best; c >= 0; c = prev[c]) { pts.push({ x: (c % cw) * STEP, y: Math.floor(c / cw) * STEP }); }
    pts.reverse();
    // keep only the corners
    var out = [];
    for (var p = 0; p < pts.length; p++) {
      var A = out[out.length - 1], Bp = out[out.length - 2], P0 = pts[p];
      if (A && Bp && Math.sign(A.x - Bp.x) === Math.sign(P0.x - A.x) && Math.sign(A.y - Bp.y) === Math.sign(P0.y - A.y)) { out[out.length - 1] = P0; } else { out.push(P0); }
    }
    // the last little bit, straight onto the exact point, when it is free floor
    var L = out[out.length - 1];
    if (L && Math.hypot(goal.x - L.x, goal.y - L.y) < STEP && free(scene, goal.x, goal.y, exitOk)) { out.push({ x: goal.x, y: goal.y }); }
    return { pts: out, left: bg };
  }

  /* ---------- what did she tap? ---------- */
  function person(list, x, y) {
    var hit = null, hd = 1e9;
    list.forEach(function (p) { if (Math.abs(x - p.x) < 13 && y > p.y - 36 && y < p.y + 8) { var d = Math.hypot(x - p.x, y - p.y + 14); if (d < hd) { hd = d; hit = p; } } });
    return hit;
  }
  function talkTo(p) { return { goal: { x: p.x, y: p.y + 12 }, mark: { x: p.x, y: p.y }, want: function (P) { return Math.hypot(P.x - p.x, P.y - p.y) < 24; }, arrive: true }; }
  function intentAt(scene, x, y) {
    var e = ET(), G = e.G, row = function (P) { return Math.floor((P.y - 2) / T); };
    if (scene === 'out') {
      var ppl = [], pl = window.Places && Places.current && Places.current();
      if (pl && pl.people) { pl.people.forEach(function (q) { if (!q.when || q.when()) { ppl.push({ x: q.x * T + 8, y: q.y * T + 14 }); } }); }
      [Town.DRIVER, Town.BF, Town.LILY || (Town.BF && { tx: Town.BF.tx + 3, ty: Town.BF.ty })].forEach(function (d) { if (d && d.tx > -50) { ppl.push({ x: d.tx * T + 8, y: d.ty * T + 12 }); } });
      if (G.bf && G.bf.scene === 'out') { ppl.push({ x: G.bf.x, y: G.bf.y }); }
      var who = person(ppl, x, y); if (who) { return talkTo(who); }
      var B = Town.B || [];
      for (var i = 0; i < B.length; i++) {
        var b = B[i], doorX = b.dx * T + 8;
        var onWall = x >= b.x * T && x < (b.x + b.w) * T && y >= b.y * T && y < (b.y + b.h) * T;
        var onDoor = Math.abs(x - doorX) < 12 && y >= b.dy * T - 6 && y < b.dy * T + 12;   // the door step only, never the street in front (player review, 18 Dec: she walked into Lumi twice)
        if (onWall || onDoor) {
          return { goal: { x: doorX, y: b.dy * T + 8 }, mark: { x: doorX, y: b.dy * T + 10 }, arrive: true,
            want: (function (b) { return function (P) { return row(P) === b.dy && Math.abs(P.x - (b.dx * T + 8)) < 12; }; })(b) };
        }
      }
      var S = e.S(), SP = e.SPOTS;
      for (var l = 0; S && S.lost && l < S.lost.length; l++) {
        var s = SP && SP[S.lost[l].s];
        if (s && Math.hypot(x - (s[0] * T + 8), y - (s[1] * T + 12)) < 18) { var lp = { x: s[0] * T + 8, y: s[1] * T + 12 }; return { goal: lp, mark: lp, arrive: true, want: function (P) { return Math.hypot(P.x - lp.x, P.y - lp.y) < 14; } }; }
      }
      if (window.Places) {
        var sp = Places.spotNear && Places.spotNear(x, y);
        if (sp) { return { goal: { x: x, y: y }, mark: { x: x, y: y }, arrive: true, want: function (P) { return Places.spotNear(P.x, P.y) === sp; } }; }
        var ex = Places.exitAt && Places.exitAt(Math.floor(x / T), Math.floor(y / T));
        if (ex) { return { goal: { x: x, y: y }, mark: { x: x, y: y }, arrive: true, want: function (P) { return Places.exitAt(Math.floor(P.x / T), row(P)) === ex; } }; }
      }
      return { goal: { x: x, y: y }, mark: { x: x, y: y } };
    }
    // indoors: the doorway takes her out
    if (x >= 9 * T - 4 && x < 11 * T + 4 && y >= Rooms.EXIT_Y - 10) { var d = { x: 10 * T, y: Rooms.EXIT_Y + 2 }; return { goal: d, mark: d, exit: true }; }
    if (scene === 'home') {
      var hm = [{ x: 196, y: 132 }]; if (G.bf && G.bf.scene === 'home') { hm.push({ x: G.bf.x, y: G.bf.y }); }
      var him = person(hm, x, y); if (him) { return talkTo(him); }
      var u = Rooms.use && Rooms.use('home', x, y);
      if (u) { return { goal: { x: x, y: y }, mark: { x: x, y: y }, arrive: true, want: function (P) { return Rooms.use('home', P.x, P.y) === u; } }; }
      return { goal: { x: x, y: y }, mark: { x: x, y: y } };
    }
    // a shop: the counter and the person behind it
    if (y < 6 * T + 6 && x >= 8 * T - 8 && x < 12 * T + 8) {
      var cx = Math.max(8 * T + 6, Math.min(12 * T - 6, x));
      return { goal: { x: cx, y: 5 * T + 10 }, mark: { x: cx, y: 5 * T + 4 }, arrive: true, want: function (P) { var tx = Math.floor(P.x / T); return row(P) === 5 && tx >= 8 && tx <= 11; } };
    }
    return { goal: { x: x, y: y }, mark: { x: x, y: y } };
  }

  /* ---------- walking ---------- */
  var W = null, last = 0;
  var mark = document.createElement('div'); mark.className = 'tw-mark'; stage.appendChild(mark);
  function setKeys(k) { var e = ET(); if (!e || !e.keys) { return; } e.keys.u = !!k.u; e.keys.d = !!k.d; e.keys.l = !!k.l; e.keys.r = !!k.r; }
  function stop() { if (W) { W = null; setKeys({}); } mark.classList.remove('on'); }
  function use() { var e = ET(), t = e && e.target ? e.target() : null; stop(); if (t && t.act && walking()) { t.act(); return true; } return false; }
  function go(cx, cy, plain) {
    var e = ET(); if (!e || !walking()) { return; }
    var scene = e.G.scene, p = mapAt(cx, cy); if (!p) { return; }
    var P = e.P, it = plain ? { goal: p, mark: p } : intentAt(scene, p.x, p.y);
    // a tap on herself, or right beside her, with something to use there: use it, like the action button
    if (!plain && Math.hypot(p.x - P.x, p.y - (P.y - 12)) < 18 && e.target && e.target()) { use(); return; }
    walkIt(scene, it);
  }
  function walkIt(scene, it) {
    var e = ET(), P = e.P;
    if (it.want && it.want(P)) { use(); return; }
    var r = route(scene, P, it.goal, !!it.exit);
    if (!r || !r.pts.length) { stop(); return; }
    if (it.exit) { r.pts.push({ x: it.goal.x, y: Rooms.EXIT_Y + 6 }); }
    var len = pathLeft({ pts: r.pts, i: 0 }, P);
    W = { scene: scene, pts: r.pts, i: 0, it: it, t0: performance.now(), best: len, tBest: performance.now(), tries: 0,
      limit: 3000 + len / SPEED * 1600 };
    mark.classList.add('on');
  }
  function pathLeft(w, P) { var d = 0, a = P; for (var i = w.i; i < w.pts.length; i++) { d += Math.hypot(w.pts[i].x - a.x, w.pts[i].y - a.y); a = w.pts[i]; } return d; }
  // The town map's "Take me there" (player review, 18 Dec: the map showed the way but couldn't take her): a point in street
  // map units. In a room she walks out of the door first; once she is outside she walks on and uses what is there.
  var pend = null;
  function goTo(x, y) { pend = { x: x, y: y, t: performance.now() }; }
  function pendFrame(now) {
    if (!pend || W) { return; }
    if (now - pend.t > 20000) { pend = null; return; }
    var e = ET(); if (!e || !walking()) { return; }
    if (e.G.scene !== 'out') {
      if (pend.left) { return; }
      pend.left = true; var d = { x: 10 * T, y: Rooms.EXIT_Y + 2 }; walkIt(e.G.scene, { goal: d, mark: d, exit: true });
      return;
    }
    var g = pend; pend = null; walkIt('out', intentAt('out', g.x, g.y));
    if (W) { W.limit = Math.max(W.limit, 40000); }
  }
  function walkFrame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    pendFrame(now);
    if (!W) { return; }
    var e = ET();
    if (!e || !walking() || e.G.scene !== W.scene) { stop(); return; }
    var P = e.P, it = W.it;
    // the thing she tapped is in reach: use it now, even before the last step
    if (it.want && it.want(P) && e.target && e.target()) { use(); return; }
    var tol = SPEED * dt + 0.6, wp = W.pts[W.i];
    while (wp && Math.abs(wp.x - P.x) <= tol && Math.abs(wp.y - P.y) <= tol) { W.i++; wp = W.pts[W.i]; }
    if (!wp) { if (it.arrive && e.target && e.target()) { use(); } else { stop(); } return; }
    var dx = wp.x - P.x, dy = wp.y - P.y;
    setKeys({ r: dx > tol, l: dx < -tol, d: dy > tol, u: dy < -tol });
    // no headway for a moment (someone in the way, a corner): find the way again once, then give up
    var left = pathLeft(W, P);
    if (left < W.best - 1) { W.best = left; W.tBest = now; }
    else if (now - W.tBest > 900) {
      if (W.tries++ < 1) { var r = route(W.scene, P, it.goal, !!it.exit); if (r && r.pts.length) { W.pts = r.pts; W.i = 0; W.best = pathLeft(W, P); W.tBest = now; return; } }
      if (it.arrive && e.target && e.target() && Math.hypot(P.x - it.goal.x, P.y - it.goal.y) < 40) { use(); } else { stop(); }
      return;
    }
    if (now - W.t0 > W.limit) { stop(); }
  }
  function markFrame() {
    if (!W || !window.View || !View.toScreen) { return; }
    var m = W.it.mark || W.it.goal, s = View.toScreen(m.x, m.y);
    mark.style.left = (s[0] / View.W * 100) + '%'; mark.style.top = (s[1] / View.H * 100) + '%';
  }

  /* ---------- fingers ---------- */
  var stick = wrap.querySelector('.ph-stick');
  var F = null;   // the finger that may turn out to be a tap
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('.ph-stick')) { stop(); pend = null; }   // the joystick takes over at once
    if (onControl(e.target) || inBox(e.target)) { return; }
    if (e.pointerType === 'mouse' && e.button !== 0) { return; }
    if (!PH && !stage.contains(e.target)) { return; }   // laptop: only a click on the picture walks her
    var rt = mini();
    // the bottom 24 px belong to the phone's swipe-home: no joystick starts there (a tap there still walks her)
    var low = PH && e.clientY > (wrap.clientHeight || window.innerHeight) - KEEP;
    if (low && (walking() || (rt && rt.state === 'play' && !(rt.game && rt.game.onTap) && rt.name !== 'kitchen' && rt.name !== 'minibus'))) { e.stopPropagation(); e.preventDefault(); }
    if (!walking()) { F = null; return; }
    stop();
    F = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), drag: false };
    if (stick) { stick.classList.add('tw-wait'); }   // the joystick shows only once the finger slides
  }, true);
  wrap.addEventListener('pointermove', function (e) {
    if (!F || e.pointerId !== F.id || F.drag) { return; }
    if (Math.hypot(e.clientX - F.x, e.clientY - F.y) > 10) { F.drag = true; if (stick) { stick.classList.remove('tw-wait'); } }
  }, true);
  function lift(e) {
    if (!F || e.pointerId !== F.id) { return; }
    var f = F; F = null; if (stick) { stick.classList.remove('tw-wait'); }
    if (e.type === 'pointerup' && !f.drag && performance.now() - f.t < 450) { setTimeout(function () { go(f.x, f.y); }, 0); }
  }
  wrap.addEventListener('pointerup', lift, true);
  wrap.addEventListener('pointercancel', lift, true);
  // any walking key cancels a tap walk at once (the keys then drive her as always)
  window.addEventListener('keydown', function (e) {
    if (!(W || pend) || !e.isTrusted || !window.Input) { return; }
    if (Input.is(e, 'up') || Input.is(e, 'down') || Input.is(e, 'left') || Input.is(e, 'right')) { stop(); pend = null; }
  }, true);
  // a word tag: its word bar opens (wordbar.js), and she walks up to it
  document.addEventListener('click', function (e) {
    var tag = e.target && e.target.closest && e.target.closest('.wb-tag'); if (!tag || !walking()) { return; }
    var r = tag.getBoundingClientRect(); go(r.left + r.width / 2, r.bottom + 6, true);   // walk there, but leave the door shut
  }, true);

  /* ---------- the side strip and the bottom edge ---------- */
  var rail = document.createElement('div'); rail.className = 'tw-rail'; wrap.appendChild(rail);
  var movers = ['.ph-mic', '.ph-mhear', '.ph-mhint', '.ph-mact', '.ph-act'].map(function (sel) {
    var el = document.querySelector(sel); return el ? { el: el, home: el.parentNode, next: el.nextSibling } : null;
  }).filter(Boolean);
  var railOn = false, layKey = '';
  function notchRight() {
    var a = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (typeof window.orientation === 'number' ? window.orientation : 0);
    return a === 270 || a === -90;
  }
  function lay() {
    if (!PH) { return; }
    var v = window.PHONE_VIEW, sw = wrap.clientWidth || window.innerWidth, sh = wrap.clientHeight || window.innerHeight;
    if (!v) { return; }
    var nr = notchRight(), key = [sw, sh, v.x, v.y, v.w, v.h, v.u, nr].join(',');
    if (key === layKey) { return; }
    layKey = key;
    var below = sh - (v.y + v.h);
    stage.style.setProperty('--tw-keep', Math.max(0, KEEP - below) + 'px');
    // the strip stays inside the safe area (iPhones report the notch inset on both sides in landscape)
    var sl = v.safe ? v.safe.l : 0, sr = v.safe ? v.safe.r : 0;
    var right = sw - sr - (v.x + v.w), left = v.x - sl, side = nr ? 'left' : 'right', room = side === 'right' ? right : left;
    var on = room >= RAIL;
    document.body.classList.toggle('tw-rail-on', on);
    document.body.classList.toggle('tw-rail-left', on && side === 'left');
    if (on) {
      rail.style.left = (side === 'right' ? v.x + v.w : sl) + 'px'; rail.style.width = room + 'px';
      rail.style.top = Math.max(0, v.safe ? v.safe.t : 0) + 'px'; rail.style.bottom = Math.max(KEEP, v.safe ? v.safe.b : 0) + 'px';
      rail.style.setProperty('--tw-rail', room + 'px');
      rail.style.setProperty('--u', v.u + 'px');   // icons are sized in interface units, which live on the stage
    }
    if (on !== railOn) {
      railOn = on;
      movers.forEach(function (m) {
        if (on) { rail.appendChild(m.el); }
        else if (m.home) { m.home.insertBefore(m.el, m.next && m.next.parentNode === m.home ? m.next : null); }
      });
    }
  }
  // the strip shows the mini-game buttons only while a mini-game runs (inside the picture, their own panel hid them)
  function railFrame() { if (railOn) { rail.classList.toggle('mg', !!mini()); } }

  function frame(now) { try { lay(); walkFrame(now); markFrame(); railFrame(); } catch (err) { if (!frame.err) { frame.err = 1; console.error(err); } } requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  window.TapWalk = { go: go, goTo: goTo, stop: stop, route: route, active: function () { return !!W; } };
})();

/* The last night of the year (plans/12-december/story.md): the closing, the last screen, the credits. Only in December.

   1. The closing, straight after the last evening ("Look at the clock"): full screen, no paper, one sentence at a time under the
      picture. The words are the rows story-m12-end... of curriculum/lines/12-story.csv, the Chinese is in goals-zh/12-story.csv,
      the drawing tools are window.DecArt (ui/parts/story-december.js). The countdown is hers to say or tap. It ends on Daniel's
      "Chloe, I have a question." and is cut to black. NOTHING in this file may say or show what the question is, or answer it.
   2. The last page: black, silent, "Next year, I'm going to ..." in her handwriting. She writes or says whatever she wants.
      Nothing is checked, nothing answers, nothing is sent: the text is S.lastPage in the save, her voice is in the diary's own
      recordings on this device (IndexedDB 'englishtown-diary', key 'last-page').
   3. The credits: everybody from the year walks home through the snow, in the clothes of their world.

   window.LastPage
     due(S)      true on December's last day: main.js then calls play() where another month says "clear!"
     play()      whatever is left of the three, in order -> Promise. Closing the page in the middle is safe: seen parts are
                 S.story['story-m12-end'], S.lastPage.done and S.story['credits-m12'].
     closing(), page(o), credits()   one part by itself (?month=12&lastpage=1, =page, =credits; the diary's "Last page")
     mapLine()   the line under "My year", or ''
   Plain script, no network. ?test=1: silent, the closing goes on by itself, buttons carry data-go; LastPage.hold stops it. */
(function () {
  'use strict';
  var TEST = !!window.TEST, LP = window.LastPage = { hold: false }, A = window.DecArt || null, ID = 'story-m12-end', LINE = "Next year, I'm going to ...";
  var PARTS = ['', '-wu', '-her', '-count', '-happy', '-sky', '-last'], W = 640, H = 360;
  function S() { try { return window.ET && ET.S ? ET.S() : null; } catch (e) { return null; } }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function seen(k, v) { var s = S(); if (!s) { return false; } if (!s.story || typeof s.story !== 'object') { s.story = {}; } if (v) { s.story[k] = 1; save(); } return !!s.story[k]; }
  function mine(make) { var s = S(), m = s && s.lastPage; if (m && typeof m === 'object') { return m; } m = { text: '' }; if (s && make) { s.lastPage = m; } return m; }   // read by every month's diary and map: only her own page makes it
  function h(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null && text !== '') { e.textContent = String(text); } if (parent) { parent.appendChild(e); } return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, TEST && !LP.hold ? Math.min(ms, 20) : ms); }); }
  function sfx(k, o) { try { if (window.Alive && Alive.sfx) { Alive.sfx(k, o); } } catch (e) {} }
  function hush(v) { try { if (window.Alive) { Alive.vol = v; } } catch (e) {} }
  function say(t, who) { return new Promise(function (res) { var end = false, f = function () { if (!end) { end = true; res(); } }; setTimeout(f, TEST ? 20 : 9000); try { if (!window.Snd || !Snd.say) { return f(); } Promise.resolve(Snd.say(t, who === 'her' || !who ? 'nar' : who)).then(f, f); } catch (e) { f(); } }); }
  function shut() { try { if (window.Snd && Snd.stop) { Snd.stop(); } } catch (e) {} }

  LP.due = function (s) { s = s || S(); return !!(s && window.Levels && Levels.live && Levels.live() === 12 && s.day >= ((window.DATA && DATA.DAYS) || []).length); };

  /* ---------- the stage: one black layer over everything ---------- */
  var CSS = '.lp{position:fixed;inset:0;z-index:120;background:#05060d;color:#fff;overflow:hidden;font-family:var(--et-f-read,Andika,sans-serif);touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
    '.lp *{box-sizing:border-box}.lp-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%;image-rendering:pixelated;image-rendering:crisp-edges}' +
    '.lp-veil{position:absolute;inset:0;background:#05060d;opacity:0;pointer-events:none;transition:opacity .7s}.lp-veil.on{opacity:1}.lp-veil.cut{transition:none;opacity:1}' +
    '.lp-sub{position:absolute;left:0;right:0;bottom:0;padding:calc(var(--lp)*3.4) max(76px,12%) max(calc(var(--lp)*.8),env(safe-area-inset-bottom));text-align:center;background:linear-gradient(#05060d00,#05060dcc 42%,#05060df2);transition:opacity .35s;pointer-events:none;text-wrap:balance}' +
    '.lp-en{font-size:var(--lp);font-weight:700;line-height:1.35;text-shadow:0 2px 0 #000a;min-height:1.35em;white-space:pre-line}.lp-zh{white-space:pre-line;font-family:"ET Pixel SC",Andika,sans-serif;line-height:1.35;color:#d9d3ea;margin-top:.25em}' +
    '.lp.cnt .lp-sub{padding-bottom:calc(var(--lp)*3.1)}.lp.cnt .lp-en{font-size:calc(var(--lp)*1.5)}' +
    '.lp-hint{position:absolute;left:0;right:0;bottom:calc(var(--lp)*1.1);text-align:center;font-size:calc(var(--lp)*.9);font-weight:700;color:#ffe9b8;text-shadow:0 2px 0 #000c;transition:opacity .5s;opacity:0}.lp-hint.on{opacity:1}' +
    '.lp-btn{position:absolute;min-width:56px;min-height:48px;padding:.35em .95em;font:700 calc(var(--lp)*.82)/1 var(--et-f-read,Andika,sans-serif);color:#fff6e0;background:#ffffff1c;border:2px solid #ffffff55;border-radius:8px;cursor:pointer;transition:opacity .5s,background .15s;touch-action:manipulation}' +
    '.lp-btn:active,.lp-btn:hover{background:#ffffff33}.lp-btn:focus-visible{outline:3px solid #ffd43b;outline-offset:2px}.lp-btn.off{opacity:0;pointer-events:none}' +
    '.lp-next{right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom))}.lp-skip{right:max(14px,env(safe-area-inset-right));top:12px;font-size:calc(var(--lp)*.72);background:#0005}' +
    '.lp-big{position:absolute;left:0;right:0;bottom:calc(var(--lp)*3);text-align:center;font-size:calc(var(--lp)*1.5);font-weight:700;text-shadow:0 3px 0 #000a}' +
    // her page
    '.lp-page{text-align:left;position:absolute;left:0;right:0;top:0;height:100%;display:flex;flex-direction:column;padding:max(4.5%,14px) max(9%,24px) max(3%,12px);max-width:1000px;margin:0 auto;gap:calc(var(--lp)*.5)}' +
    '.lp-hand,.lp-page textarea{font-family:Andika,sans-serif;font-style:italic;font-weight:400;font-size:calc(var(--lp)*1.3);line-height:1.55;color:#f6ecd4;letter-spacing:.01em}.lp-hand span{display:inline-block;opacity:0;transition:opacity .28s;white-space:pre}.lp-hand span.in{opacity:1}' +
    '.lp-page textarea{flex:1 1 auto;min-height:3.1em;width:100%;resize:none;border:0;outline:0;margin:0;padding:0;background:linear-gradient(#ffffff00 calc(100% - 1px),#ffffff2e calc(100% - 1px)) 0 0/100% 1.55em local;caret-color:#ffd98a;-webkit-user-select:text;user-select:text;opacity:0;transition:opacity 1.2s}.lp-page.open textarea{opacity:1}' +
    '.lp-page.low{padding-top:8px;padding-bottom:6px;gap:4px}.lp-page.low .lp-hand,.lp-page.low textarea{font-size:20px;line-height:1.45}.lp-page.low textarea{min-height:1.45em;background-size:100% 1.45em}.lp-page.low .lp-foot{min-height:46px}.lp-page.low .lp-mic{width:46px;height:46px}.lp-page.low .lp-btn{min-height:44px}' +
    '.lp-foot{display:flex;align-items:center;gap:14px;opacity:0;transition:opacity 1.2s;min-height:52px}.lp-page.open .lp-foot{opacity:1}.lp-foot .lp-btn{position:static;flex:none}.lp-note{flex:1;font-size:calc(var(--lp)*.72);line-height:1.35;color:#b9b3c9}' +
    '.lp-mic{width:56px;height:56px;padding:0;border-radius:50%;display:grid;place-items:center}.lp-mic>*{height:32px!important;width:auto!important}.lp-mic.on{background:#c8453c;border-color:#ffb3a8;animation:lpp 1.2s infinite alternate}@keyframes lpp{to{box-shadow:0 0 0 9px #c8453c44}}' +
    // the credits
    '.lp-photo{position:absolute;left:50%;top:5%;height:46%;aspect-ratio:16/10.6;transform:translateX(-50%);background:#fffaf0;padding:7px 7px 0;box-shadow:0 6px 24px #0009;opacity:0;transition:opacity 1.1s;display:flex;flex-direction:column}.lp-photo.on{opacity:1}' +
    '.lp-photo i{flex:1;min-height:0;background:#1c1a2c center/cover no-repeat}.lp-photo b{display:block;text-align:center;color:#4a2c28;font-size:calc(var(--lp)*.78);line-height:1.2;padding:.32em 0 .4em;white-space:nowrap}' +
    '.lp-card{position:absolute;left:8%;right:8%;top:7%;height:44%;display:grid;place-content:center;text-align:center;font-weight:700;font-size:calc(var(--lp)*1.25);line-height:1.45;color:#fff6e0;text-shadow:0 2px 0 #000c,0 0 18px #0b1030;opacity:0;transition:opacity 1.2s;text-wrap:balance}.lp-card.on{opacity:1}' +
    '.lp-photo,.lp-card,.lp-btn{z-index:1}.lp-veil{z-index:2}' +
    '.dy-last{text-align:left;font-family:Andika,sans-serif;font-style:italic;font-size:1.05em;line-height:1.6;color:#27407e;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto;max-height:15em}';
  function css() { if (!document.getElementById('lp-css')) { var st = h('style'); st.id = 'lp-css'; st.textContent = CSS; document.head.appendChild(st); } }
  function stage() {
    css(); var el = h('div', 'lp', null, document.body), o = { el: el, onKey: null };
    function size() { var v = Math.min(innerHeight, innerWidth * 0.62); el.style.setProperty('--lp', Math.max(18, Math.min(40, v * 0.052)).toFixed(1) + 'px'); if (o.onSize) { o.onSize(); } }
    function key(ev) {   // the game under this layer never sees a key; a text box still types
      ev.stopPropagation(); if (/^(TEXTAREA|INPUT)$/.test(ev.target.tagName) || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
      if (/^(Enter| |e|E|ArrowRight)$/.test(ev.key) && o.onKey) { ev.preventDefault(); o.onKey(ev); }
    }
    window.addEventListener('resize', size); window.addEventListener('keydown', key, true); size();
    o.close = function () { window.removeEventListener('resize', size); window.removeEventListener('keydown', key, true); if (o.stop) { o.stop(); } if (el.parentNode) { el.parentNode.removeChild(el); } };
    // a canvas that draws itself about 30 times a second: f(c, ms)
    o.canvas = function (f) {
      var cv = h('canvas', 'lp-pic', null, el), c = cv.getContext('2d'), raf = 0, last = 0, on = true; cv.width = W; cv.height = H; c.imageSmoothingEnabled = false;
      (function loop() { if (!on) { return; } raf = requestAnimationFrame(loop); var n = performance.now(); if (n - last < 31) { return; } last = n; try { f(c, n); } catch (e) { if (!o.err) { o.err = e; console.error(e); } } })();
      o.stop = function () { on = false; cancelAnimationFrame(raf); };
      return cv;
    };
    return o;
  }
  function zhSize(px) { var d = window.devicePixelRatio || 1, best = px, off = 9; for (var k = 1; k <= 12; k++) { var p = k * 12 / d, q = Math.abs(p - px) / px; if (q < off) { off = q; best = p; } } return best; }

  /* ---------- the pictures of the closing (640 x 360; the words lie over everything below about y 250) ---------- */
  var HER = 'cx-her', HIM = 'him-winter-buttoned', T0 = 0;
  // who stands under the tree, in two rows: sheet, x, feet, which way (1 left, to the clock; 2 right, to Daniel)
  var STREET = [['chen-winter', 76, 212, 1], ['fong-winter', 122, 210, 1], ['wong-winter', 168, 213, 1], ['jo-winter', 214, 210, 1], ['lily-winter', 262, 212, 1], ['mum-winter', 322, 212, 2], ['lao-yi-winter', 366, 210, 2], ['lao-er-winter', 410, 213, 2],
    ['coco-winter', 54, 240, 1], ['ben-winter', 100, 242, 1], ['unclebo-winter', 146, 240, 1], ['mei', 192, 242, 1], ['amy-winter', 240, 240, 1], ['may-winter', 288, 242, 1], ['lao-san-winter', 342, 240, 2], ['lao-si-winter', 388, 242, 2], ['lao-wu-winter', 432, 240, 2]];
  var FAMILY = ['mum-winter', 'lao-yi-winter', 'lao-er-winter', 'lao-san-winter', 'lao-si-winter', 'lao-wu-winter'];
  function preload() { if (!A) { return; } STREET.forEach(function (p) { A.sheet(p[0]); }); [HER, HIM].forEach(A.sheet); ['bg-dec-tree', 'bg-dec-street', 'bg-dec-harbour', 'prop-dec-clock', 'prop-dec-kite', 'home-photo'].forEach(A.world); A.img('assets/bag/phone-on.png'); }
  function tree(c, off, x) {
    var im = A.world('bg-dec-tree'); A.R(c, '#16204a', 0, 0, W, H); if (!im) { return; } c.imageSmoothingEnabled = false; x = Math.round(x || 0); off = Math.round(off == null ? -62 : off);
    if (off < 0) { c.save(); c.translate(0, 2 * (off + 360)); c.scale(1, -1); c.drawImage(im, x, off); c.restore(); } c.drawImage(im, x, off);
    var g = A.still() ? 0 : Math.sin(performance.now() / 900) * 0.05; A.glow(c, 132 + x, 160 + off, 120, 100, '#ffb648', 0.34 + g); A.glow(c, 45 + x, 40 + off, 90, 80, '#ffc45a', 0.3);
  }
  function clock(c, x, y, k, words, size) { var im = A.world('prop-dec-clock'); if (!im) { return; } c.imageSmoothingEnabled = false; c.drawImage(im, x, y, 48 * k, 72 * k); A.glow(c, x + 24 * k, y + 42 * k, 26 * k, 20 * k, '#ffcf6a', 0.3); 
    if (words !== '11:59') { A.text(c, words, x + 24 * k, y + 42 * k, size, '#fae488'); return; }
    A.text(c, '11', x + 17 * k, y + 42 * k, size, '#fae488'); A.text(c, '59', x + 31 * k, y + 42 * k, size, '#fae488'); if (A.still() || performance.now() % 1000 < 600) { [-2, 2].forEach(function (d) { A.R(c, '#fae488', x + 24 * k - 1, y + 42 * k + d * size - 1, size, size); }); }   // its dots blink with the seconds
  }
  function everyone(c, t, dir, flash) { STREET.forEach(function (p, i) { A.person(c, p[0], dir == null ? p[3] : dir, p[1] + (dir == null ? 0 : (i > 7 ? 1.18 : 1.2) * p[1] - p[1] + 22), p[2], { t: t + i * 400 }); }); if (flash) { A.glow(c, 320, 190, 420, 90, flash, 0.25); } }

  // the sky over the roofs: shells go up, open, hang and fall, in red and gold
  var FIRE = [['#ff5a48', '#ffc9a0'], ['#ffcf4a', '#fff3c0'], ['#ff8a3a', '#ffe08a'], ['#ffe9b0', '#ffffff'], ['#f0483e', '#ffd43b']];
  function fire(c, t, base, big) {
    var gap = 460, up = 760, life = 3300, n = Math.floor(t / gap), i, j; big = big || 1;
    for (i = Math.max(0, n - 8); i <= n; i++) {
      var a = t - i * gap, x = 60 + ((i * 197 + 260) % 520), y = 36 + A.hash(i, 4) * 62, col = FIRE[(i * 3) % 5], kind = i % 4, size = (kind === 1 ? 104 : kind === 3 ? 74 : 86) * big; c.globalAlpha = 1;
      if (a < up) { var u = a / up, yy = base - (base - y) * (1 - (1 - u) * (1 - u)); for (j = 0; j < 9; j++) { c.globalAlpha = 1 - j / 9; A.R(c, j ? '#ffc070' : '#fff6d8', x + (j % 2), yy + j * 5, 2, 5); } continue; }
      var b = (a - up) / (life - up); if (b > 1) { continue; }
      A.glow(c, x, y, size * 2.2, size * 1.7, col[0], 0.55 * Math.pow(1 - b, 2.2)); if (b < 0.1) { A.glow(c, x, y, 46, 46, '#ffffff', 1 - b * 10); }
      var out = 1 - Math.pow(1 - Math.min(1, b * 1.6), 3), m = kind === 2 ? 60 : 96, fall = kind === 1 ? 74 : 34, end = kind === 1 ? 0.5 : 0.42;
      for (j = 0; j < m; j++) {
        var an = (kind === 2 ? j / 30 : j / m) * 6.283 + i, ring = kind === 2 ? (j < 30 ? 1 : 0.55) : 0.25 + Math.sqrt(A.hash(i * 9 + j, 2)) * 0.75, cx = Math.cos(an), sy = Math.sin(an) * 0.94, r = size * ring * out;
        var al = b < end ? 1 : 1 - (b - end) / (1 - end); if (b > end && (j + Math.floor(t / 110)) % 3 === 0) { al *= 0.25; }
        for (var q = 0; q < (kind === 1 ? 5 : 3); q++) {   // the spark and its tail
          var bb = Math.max(0, b - q * 0.035), rr = r * (1 - q * (kind === 1 ? 0.07 : 0.1)); c.globalAlpha = al * [1, 0.6, 0.35, 0.22, 0.12][q]; A.R(c, q || j % 3 ? col[q ? 0 : j % 2] : '#fffbe6', x + cx * rr, y + sy * rr + bb * bb * fall, q ? 2 : b < 0.5 ? 3 : 2, q ? 2 : b < 0.5 ? 3 : 2);
        }
      }
    }
    c.globalAlpha = 1;
  }
  function fireSound(t, st) { var n = Math.floor((t - 760) / 460); if (n > st.n) { st.n = n; if (n % 2 === 0) { sfx('door'); } if (n % 3 === 1) { sfx('sparkle'); } } }
  function flash(t) { return ['#ff8a5a', '#ffd070', '#ffb060'][Math.floor((t + 160) / 460) % 3]; }
  function pulse(t) { return A.still() ? 0.5 : 1 - (((t + 160) / 460) % 1); }
  function nightSky(c, to) { var L = ['#070b26', '#0a1030', '#0d163c', '#111d48', '#152554', '#1a2c60']; L.forEach(function (col, i) { A.R(c, col, 0, i * to / 6, W, to / 6 + 2); }); }
  // Old Street with the sky over it: off is where the roofs begin
  function roofs(c, cam, off, t, ft) { var im; A.street(c, cam, off, { night: 1 }); nightSky(c, off + 2); im = A.world('bg-dec-street'); if (im) { A.stars(c, t, 60, off); } }

  // his hand goes into the pocket of the coat: the coat's own blue over the hand of his sheet (looking left), and the edge of the pocket
  function pocket(c, x, feet, k, a) { if (a <= 0) { return; } var X = x - 24 * k, Y = feet - 62 * k, n = Math.round(6 * a); A.R(c, '#233452', X + 24 * k, Y + (47 - n) * k, 4 * k, n * k); A.R(c, '#0e1213', X + 28 * k, Y + 41 * k, k, 6 * k); if (a >= 1) { A.R(c, '#18202e', X + 23 * k, Y + 41 * k, 5 * k, k); } }

  var SHOTS = {
    clock: function (c, t) { A.street(c, 640, -30, { night: 1 }); A.stars(c, t, 26, 60); clock(c, 248, 30 - Math.round(A.ease(t / 9000) * 8), 3, '11:59', 3); A.snow(c, t, 110); },
    crowd: function (c, t) { tree(c, -64, 0); everyone(c, t); A.person(c, HER, 1, 538, 242, { t: t }); A.person(c, HIM, 1, 490, 240, { t: t + 500 }); A.snow(c, t, 100); },
    family: function (c, t) {
      tree(c, -40, 0); var kite = A.world('prop-dec-kite');
      FAMILY.forEach(function (id, i) { var a = (t - 700 - i * 480) / 380, up = !A.still() && a > 0 && a < 1 ? Math.round(Math.sin(a * 3.14) * 7) : 0; A.person(c, id, 0, 124 + i * 74, 282 - up + (i % 2) * 5, { k: 3, t: t + i * 300 }); });
      if (kite) { var s = A.still() ? 0 : Math.round(Math.sin(t / 700) * 4); c.imageSmoothingEnabled = false; c.drawImage(kite, 486, 26 + s); A.R(c, '#e8e0d0', 526, 88 + s, 1, 132 - s); }
      A.snow(c, t, 90);
    },
    photo: function (c, t) {
      tree(c, -20, 0); A.person(c, 'mum-winter', 2, 196, 300, { k: 4, t: t }); A.person(c, HER, 1, 500, 298, { k: 4, t: t + 600 });
      A.photo(c, 268, 118 - Math.round(A.ease(t / 2600) * 26), 2); var g = 0.2 + 0.12 * Math.sin(t / 700); A.glow(c, 348, 158, 150, 100, '#ffd98a', g); A.snow(c, t, 90);
    },
    bo: function (c, t) {
      tree(c, -10, 0); A.person(c, 'unclebo-winter', 0, 320, 372, { k: 5, t: null });
      // the snow stays on his hat, a little more every second
      var n = A.still() ? 60 : Math.min(76, 14 + Math.floor(t / 90)); for (var i = 0; i < n; i++) { var x = (A.hash(i, 21) - 0.5) * 72, top = 86 + Math.pow(Math.abs(x) / 36, 3) * 14, lay = Math.floor(i / 22); A.R(c, i % 4 ? '#ffffff' : '#dfe9f8', 320 + Math.round(x / 5) * 5, Math.round((top - lay * 5) / 5) * 5 - 5, 5, 5); }
      A.snow(c, t, 130, H, 0);
    },
    mei: function (c, t) {
      tree(c, -30, 0); A.person(c, 'mei', 0, 214, 306, { k: 4, t: t }); var y = 74 - Math.round(A.ease(t / 1800) * 10), i;
      A.R(c, '#1c1024', 303, y - 3, 246, 150); A.R(c, '#c62f2a', 306, y, 240, 144); A.R(c, '#e0523f', 306, y, 240, 5); A.R(c, '#a82420', 306, y + 138, 240, 6); A.R(c, '#7a1a1a', 422, y - 14, 3, 14);
      var W1 = ['I WANT TO TALK', 'TO MY', 'NEIGHBOURS.']; for (i = 0; i < 3; i++) { A.text(c, W1[i], 426, y + 36 + i * 36, 3, '#fff0c8'); }
      A.snow(c, t, 90);
    },
    pocket: function (c, t) { tree(c, -30, 0); A.person(c, HER, 2, 196, 304, { k: 4, t: t }); A.person(c, HIM, 0, 372, 306, { k: 4, t: t + 500 }); A.breath(c, 250, 128, t, 1); A.snow(c, t, 100); },
    two: function (c, t) { tree(c, -30, 0); A.person(c, HER, 2, 262, 304, { k: 4, t: t }); A.person(c, HIM, 1, 372, 306, { k: 4, t: t + 500 }); A.glow(c, 318, 150, 170, 120, '#ffce80', 0.22); A.snow(c, t, 110); },
    wu: function (c, t) {
      tree(c, -30, 0); var ph = A.img('assets/bag/phone-on.png'); A.person(c, 'lao-wu-winter', 2, 214, 306 - (A.still() ? 0 : Math.abs(Math.round(Math.sin(t / 170) * (t < 1100 ? 8 : 0)))), { k: 4, t: t }); A.person(c, HER, 1, 430, 304, { k: 4, t: t });
      if (ph) { c.imageSmoothingEnabled = false; var kk = 72 / ph.naturalHeight; c.drawImage(ph, 268, 146, Math.round(ph.naturalWidth * kk), 72); A.glow(c, 292, 176, 70, 56, '#a8d8ff', 0.35); } A.snow(c, t, 90);
    },
    her: function (c, t) { tree(c, -30, 0); ['mum-winter', 'lao-wu-winter', 'mei'].forEach(function (id, i) { A.person(c, id, i < 2 ? 2 : 1, [92, 164, 560][i], 236 + i * 2, { t: t + i * 300 }); }); A.person(c, HIM, 1, 452, 274, { k: 3, t: t }); A.person(c, HER, 0, 318, 344, { k: 5, t: t }); A.glow(c, 318, 150, 190, 130, '#ffce80', 0.16); A.snow(c, t, 100); },
    count: function (c, t, q) {
      A.street(c, 640, -30, { night: 1 }); A.stars(c, t, 26, 60); var b = A.still() ? 0 : Math.max(0, 1 - t / 420);
      clock(c, 224, 4 - Math.round(b * 5), 4, String(q.n), 8); A.glow(c, 320, 172, 130 + b * 80, 90 + b * 50, '#ffe08a', 0.2 + b * 0.5);
      STREET.forEach(function (p, i) { if (i % 2) { A.person(c, p[0], 3, 20 + (i >> 1) * 84 + (i > 8 ? 16 : 0), 296 + (i % 3) * 5, { t: t + i * 400 }); } }); A.snow(c, t, 110);
    },
    happy: function (c, t, q) { roofs(c, 40, 134, t); fire(c, q.f, 150, 1.1); STREET.forEach(function (p, i) { A.person(c, p[0], 3, 26 + (i > 7 ? i - 8 : i) * (i > 7 ? 72 : 82), i > 7 ? 306 : 284, { t: t + i * 300, dim: true }); }); A.glow(c, 320, 210, 430, 110, flash(q.f), 0.15 * pulse(q.f)); A.snow(c, t, 70); },
    sky: function (c, t, q) {
      var im = A.world('bg-dec-harbour'); A.R(c, '#0a1030', 0, 0, W, H); if (im) { c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0); } fire(c, q.f, 172, 1.35);
      // the fireworks lie on the water too
      c.save(); c.globalCompositeOperation = 'lighter'; for (var i = 0; i < 46; i++) { c.globalAlpha = (0.12 + 0.3 * A.hash(i, Math.floor(t / 160))) * (0.4 + 0.6 * pulse(q.f)); A.R(c, i % 3 ? '#ffb04a' : '#ff6a4a', A.hash(i, 31) * 330, 178 + A.hash(i, 32) * 70, 8 + A.hash(i, 33) * 16, 2); } c.restore();
      [['mum-winter', 208], ['mei', 252], [HER, 316], [HIM, 360], ['lao-wu-winter', 408]].forEach(function (p, i) { A.person(c, p[0], 3, p[1], 300 + (i % 2) * 4, { t: t + i * 300 }); }); A.glow(c, 312, 220, 240, 90, flash(q.f), 0.18 * pulse(q.f)); A.snow(c, t, 60);
    },
    only: function (c, t, q) { roofs(c, 40, 100, t); fire(c, q.f, 120, 1); [['fong-winter', 60], ['unclebo-winter', 128], ['mum-winter', 196], ['coco-winter', 512], ['ben-winter', 580]].forEach(function (p, i) { A.person(c, p[0], 3, p[1], 292 + (i % 2) * 4, { k: 3, t: t, dim: true }); }); A.person(c, HER, 3, 296, 300, { k: 3, t: t }); A.person(c, HIM, 1, 386, 302, { k: 3, t: t }); A.glow(c, 320, 190, 430, 130, flash(q.f), 0.14 * pulse(q.f)); A.snow(c, t, 70); },
    hand: function (c, t, q) { roofs(c, 300, 60, t); fire(c, q.f, 80, 0.9); A.person(c, HIM, 1, 350, 320, { k: 5 }); pocket(c, 350, 320, 5, A.still() ? 1 : A.part(t, 1500, 500)); A.glow(c, 320, 170, 330, 150, flash(q.f), 0.15 * pulse(q.f)); A.snow(c, t, 80); },
    last: function (c, t, q) { roofs(c, 300, 60, t); fire(c, q.f, 80, 0.9); A.person(c, HER, 2, 250, 306, { k: 4, t: t }); A.person(c, HIM, 1, 380, 308, { k: 4 }); pocket(c, 380, 308, 4, 1); A.glow(c, 320, 170, 330, 150, flash(q.f), 0.14 * pulse(q.f)); A.glow(c, 316, 130, 150, 110, '#ffce80', 0.12); A.snow(c, t, 100); }
  };
  // each sentence finds its own picture by what it says
  var WHERE = [[/one minute to/, 'clock'], [/Everyone is looking/, 'crowd'], [/Her mother/, 'family'], [/photo too/, 'photo'], [/Bo's hat/, 'bo'], [/Mei/, 'mei'], [/pocket tonight/, 'pocket'], [/knows him/, 'two'], [/say something/, 'wu'], [/Three|Two|One\./, 'count'], [/Happy New Year/, 'happy'], [/sky turns/, 'sky'], [/isn't looking/, 'only'], [/his hand/, 'hand'], [/question/, 'last']];
  LP.shots = SHOTS;

  function script() {
    var L = (window.LINES && LINES.lines) || [], out = [];
    PARTS.forEach(function (p) {
      var id = ID + p, r = L.filter(function (x) { return x.id === id; })[0], tx = r && window.Story && Story.text ? Story.text(id) : null; if (!tx) { return; }
      var list = p === '-wu' ? [{ en: tx.sentences.join('\n'), zh: tx.zhs.join('\n') }] : tx.sentences.map(function (s, i) { return { en: s, zh: tx.zhs[i] }; });
      list.forEach(function (s, i) { var w = p === '-her' ? [0, 'her'] : WHERE.filter(function (x) { return x[0].test(s.en); })[0]; s.who = r.who; s.shot = w ? w[1] : 'two'; if (p === '-count') { s.shot = 'count'; s.n = list.length - i; } out.push(s); });
    });
    return out;
  }

  /* ---------- 1. the closing ---------- */
  // Any sound she makes counts in the countdown: only how loud it is, no words, nothing kept. Only if the microphone is already allowed,
  // so no question from the browser ever comes up at midnight.
  function ear(hear, ready) {
    var off = false, st = null, ctx = null, tm = 0, src = null;
    try {
      if (!TEST && navigator.permissions && navigator.mediaDevices) {
        navigator.permissions.query({ name: 'microphone' }).then(function (p) {
          if (off || p.state !== 'granted') { return null; }
          return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
            st = s; if (off) { end(); return; }
            ctx = new (window.AudioContext || window.webkitAudioContext)(); var an = ctx.createAnalyser(), d = new Uint8Array(2048), low = 5, hot = 0; an.fftSize = 2048; src = ctx.createMediaStreamSource(s); src.connect(an);
            ready(); tm = setInterval(function () { an.getByteTimeDomainData(d); var m = 0, i; for (i = 0; i < 2048; i++) { m = Math.max(m, Math.abs(d[i] - 128)); } if (m > Math.max(16, low * 2.5)) { hot++; if (hot === 2) { hear(); } } else { hot = 0; low = low * 0.96 + m * 0.04; } }, 45);
          });
        }).catch(function () {});
      }
    } catch (e) {}
    function end() { off = true; clearInterval(tm); if (st) { st.getTracks().forEach(function (t) { t.stop(); }); st = null; } if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } }
    return { stop: end };
  }

  LP.closing = function (o) {
    o = o || {}; var list = script(); if (!A || !list.length) { return Promise.resolve(false); } preload();
    return new Promise(function (res) {
      var st = stage(), i = -1, t0 = 0, lock = 0, tok = 0, over = false, fired = 0, snd = { n: 0 }, mic = null, heard = false, zhOn = (S() || {}).lang !== 'en';
      st.canvas(function (c, n) {
        var s = list[i]; if (!s) { return; } var stl = A.still(); (SHOTS[s.shot] || SHOTS.two)(c, stl ? 6000 : n - t0, { n: s.n, f: stl ? 5300 : fired ? n - fired : 0 }); c.globalAlpha = 1;
        if (fired && !over) { fireSound(n - fired, snd); }
      });
      var sub = h('div', 'lp-sub', null, st.el), en = h('div', 'lp-en', null, sub), zh = h('div', 'lp-zh', null, sub), hint = h('div', 'lp-hint', null, st.el), veil = h('div', 'lp-veil on', null, st.el), next = h('button', 'lp-btn lp-next off', 'Next', st.el);
      en.setAttribute('aria-live', 'polite'); zh.lang = 'zh-Hans'; next.type = 'button'; next.dataset.go = '1'; veil.style.transitionDuration = '.45s';
      st.onSize = function () { zh.style.fontSize = zhSize(parseFloat(getComputedStyle(en).fontSize) * 0.86) + 'px'; }; st.onSize();
      function put(k) {
        var s = list[k], was = list[i]; i = k; if (!was || was.shot !== s.shot || s.shot === 'count') { t0 = performance.now(); } if (/^(happy|sky|only|hand|last)$/.test(s.shot) && !fired) { fired = performance.now(); }
        en.textContent = s.en; zh.textContent = zhOn ? s.zh || '' : ''; sub.style.opacity = 1; veil.classList.remove('on'); lock = performance.now() + (TEST ? 0 : s.shot === 'count' ? 350 : 900); heard = false;
        var my = ++tok; hint.classList.remove('on'); st.el.classList.toggle('cnt', s.shot === 'count'); shut();
        if (s.shot === 'count') {   // hers: the clock waits for her
          next.classList.add('off'); if (!mic) { mic = ear(function () { if (list[i] && list[i].shot === 'count' && !heard && performance.now() - t0 > 1100) { heard = true; go(true); } }, function () { hint.textContent = 'Say it, or tap.'; }); hint.textContent = 'Tap, and count with them.'; }
          hint.classList.add('on'); sfx('tap'); if (TEST && !LP.hold) { wait(10).then(function () { if (my === tok) { go(true); } }); } return;
        }
        if (mic) { mic.stop(); mic = null; }
        var last = k === list.length - 1; next.classList.add('off');
        wait(k === 0 ? 900 : 350).then(function () { return my === tok && !over ? say(s.en.replace('\n', ' '), s.who) : null; }).then(function () { return last ? wait(Math.max(1700, 3600 - (performance.now() - t0))) : null; }).then(function () { if (my !== tok || over) { return; } if (last) { if (!LP.hold) { cut(); } } else if (TEST && !LP.hold) { go(true); } else { next.classList.remove('off'); } });
        if (!last) { wait(1500).then(function () { if (my === tok) { next.classList.remove('off'); } }); }
      }
      function go(sure) {
        if (over || (!sure && performance.now() < lock)) { return; } var s = list[i]; if (!s || i >= list.length - 1) { return; }
        if (s.shot === 'count') { if (s.done) { return; } s.done = 1; hint.classList.remove('on'); sfx('bell'); say(s.en, 'nar'); wait(620).then(function () { put(i + 1); }); lock = 1e12; return; }
        var n = list[i + 1]; if (n.shot === s.shot || n.shot === 'happy' || TEST) { put(i + 1); return; }
        lock = 1e12; tok++; shut(); sub.style.opacity = 0; next.classList.add('off'); veil.classList.add('on'); wait(480).then(function () { if (!over) { put(i + 1); } });
      }
      // his last words, a breath, and black. Nothing comes after.
      function cut() { if (over) { return; } over = true; veil.classList.add('on', 'cut'); sub.style.display = 'none'; next.remove(); hush(0); shut(); if (!o.again) { seen(ID, 1); } wait(300).then(function () { st.close(); res(true); }); }
      st.el.addEventListener('pointerup', function (ev) { ev.preventDefault(); go(); }); st.onKey = function () { go(); };
      LP.show = function (k) { put(k); }; LP.list = list; LP.next = go;
      put(0);
    });
  };

  /* ---------- 2. the last page: hers ---------- */
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open('englishtown-diary', 1); r.onupgradeneeded = function () { r.result.createObjectStore('rec'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function keep(v) { return db().then(function (d) { return new Promise(function (res) { var t = d.transaction('rec', 'readwrite'); t.objectStore('rec').put(v, 'last-page'); t.oncomplete = function () { d.close(); res(true); }; t.onerror = function () { d.close(); res(false); }; }); }).catch(function () { return false; }); }
  function kept() { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('rec').objectStore('rec').get('last-page'); q.onsuccess = function () { d.close(); res(q.result || null); }; q.onerror = function () { d.close(); res(null); }; }); }).catch(function () { return null; }); }
  function canRec() { return !TEST && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.indexedDB); }
  var AU = null;
  function play(rec) { try { if (AU) { AU.pause(); } AU = new Audio(URL.createObjectURL(rec.blob)); AU.play().catch(function () {}); } catch (e) {} }
  function icon(n) { try { return window.Icons && Icons.el ? Icons.el(n, 2) : null; } catch (e) { return null; } }

  LP.page = function (o) {
    o = o || {}; var vol = window.Alive ? Alive.vol : null; if (vol === 0) { vol = 1; } hush(0); shut();
    return new Promise(function (res) {
      var st = stage(), m = mine(true), pg = h('div', 'lp-page', null, st.el), line = h('div', 'lp-hand', null, pg), box = h('textarea', null, null, pg), foot = h('div', 'lp-foot', null, pg), over = false, tm = 0, again = !!(m.text || m.said || m.done);
      LINE.split('').forEach(function (ch) { h('span', null, ch, line); }); line.setAttribute('aria-label', LINE);
      box.value = m.text || ''; box.maxLength = 4000; box.spellcheck = false; box.setAttribute('autocomplete', 'off'); box.setAttribute('autocorrect', 'off'); box.setAttribute('autocapitalize', 'off'); box.setAttribute('aria-label', LINE); box.disabled = true;
      var mic = h('button', 'lp-btn lp-mic', null, foot), hear = h('button', 'lp-btn', 'Listen', foot), note = h('div', 'lp-note', canRec() ? 'Write it, or say it. It stays here, with you.' : 'Write anything you want. It stays here, with you.', foot), ok = h('button', 'lp-btn off', 'Done', foot);
      [mic, hear, ok].forEach(function (b) { b.type = 'button'; }); ok.dataset.go = '1'; mic.setAttribute('aria-label', 'Say it'); mic.appendChild(icon('mic') || document.createTextNode('Mic')); hear.style.display = 'none'; if (!canRec()) { mic.style.display = 'none'; }
      function put() { clearTimeout(tm); m = mine(true); m.text = box.value; m.at = Date.now(); save(); }
      function more() { ok.classList.remove('off'); }
      function typed() { more(); clearTimeout(tm); tm = setTimeout(put, 350); }
      box.addEventListener('input', typed);
      var hide = function () { if (!over && box.value !== (mine().text || '')) { put(); } }; window.addEventListener('pagehide', hide); document.addEventListener('visibilitychange', hide);
      // with the keyboard up, the page is only as tall as what she can still see
      var vv = window.visualViewport, fit = function () { var tall = vv ? vv.height : innerHeight; if (vv) { pg.style.height = Math.round(tall) + 'px'; pg.style.top = Math.round(vv.offsetTop) + 'px'; } pg.classList.toggle('low', tall < 265); }; if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } fit();
      // her voice: tap to start, tap to stop
      var rec = null, stopped = null;
      function had(r) { if (r && r.blob) { hear.style.display = ''; hear.onclick = function () { play(r); }; more(); } }
      if (window.indexedDB && canRec()) { kept().then(had); }
      function stopRec() { if (rec && rec.state === 'recording') { rec.stop(); return stopped; } return Promise.resolve(); }
      mic.onclick = function () {
        if (rec && rec.state === 'recording') { stopRec(); return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          if (over) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          var bits = []; rec = new MediaRecorder(s); rec.ondataavailable = function (e) { if (e.data && e.data.size) { bits.push(e.data); } };
          stopped = new Promise(function (r) { rec.onstop = function () { s.getTracks().forEach(function (t) { t.stop(); }); mic.classList.remove('on'); note.textContent = 'It stays here, with you.'; var b = new Blob(bits, { type: rec.mimeType || 'audio/webm' }); if (b.size < 800) { r(); return; } var v = { blob: b, line: LINE, at: Date.now() }; keep(v).then(function () { m = mine(true); m.said = v.at; save(); had(v); r(); }); }; });
          rec.start(); mic.classList.add('on'); note.textContent = 'Tap again when you finish.'; more();
        }).catch(function () { mic.style.display = 'none'; note.textContent = 'The microphone is off. You can write it here.'; });
      };
      ok.onclick = function () {
        if (over) { return; } stopRec().then(function () { over = true; put(); if (!o.again || !m.done) { m.done = m.done || Date.now(); save(); }
          window.removeEventListener('pagehide', hide); document.removeEventListener('visibilitychange', hide); if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); } try { if (AU) { AU.pause(); } } catch (e) {} box.blur(); pg.style.transition = 'opacity 1.4s'; pg.style.opacity = 0;
          wait(o.again ? 500 : 1900).then(function () { hush(vol == null ? 1 : vol); st.close(); res(true); }); });
      };
      function open() { pg.classList.add('open'); box.disabled = false; if (!window.PHONE) { box.focus(); } if (again || TEST) { more(); } else { setTimeout(more, 12000); } }
      var L = line.children, k = 0; if (again || TEST) { [].forEach.call(L, function (s) { s.classList.add('in'); }); open(); }
      else { setTimeout(function pen() { if (k < L.length) { L[k].classList.add('in'); k++; setTimeout(pen, k > L.length - 3 ? 420 : L[k - 1].textContent === ' ' ? 130 : 74); } else { setTimeout(open, 500); } }, 2300); }
    });
  };

  /* ---------- 3. the credits: everybody walks home through the snow ---------- */
  // month, place, one painted moment, and who walks by in the clothes of that world (a sheet that isn't there is left out)
  var YEAR = [
    ['January', 'Old Town', 'snip-eve-25', 'her him grandma barista boutique-owner jo waiter nurse driver may'],
    ['February', 'Market Lane', 'snip-m2-eve-29', 'poon shahfu vivian look-5 look-10 passer-bo'],
    ['March', 'Central Square', 'snip-m3-eve-30', 'him-soldier lady maid general soldier kit fang'],
    ['April', "Chang'an", 'snip-m4-eve-30', 'tang-her tang-him tang-guo tang-gongsun tang-coco tang-jay tang-monk'],
    ['May', 'Bianjing', 'snip-m5-boat', 'song-her song-him song-oldbo song-lily song-qiao song-ben song-hu'],
    ['June', 'Shanghai', 'snip-m6-eve-30', 'sher shhim shpearl shqian shqiao shtang shma'],
    ['July', 'Sunny Island', 'snip-m7-eve-30', 'si-her si-him si-mimi si-ken si-monk si-keeper si-mod'],
    ['August', 'Stillwater', 'snip-m8-dock-3', 'sw-her sw-him sw-ho sw-lamplighter sw-painter sw-conductor'],
    ['September', 'Kite Hill', 'snip-m9-hill', 'kh-her kh-dad kh-girl kh-mum kh-photo kh-post kh-noodle kh-fang'],
    ['October', 'Ying', 'snip-m10-hall', 'chu-her chu-him chu-king chu-meng chu-shen chu-qi chu-sunshu'],
    ['November', 'The Crossing', 'snip-m11-eve-20', 'cxhugh cxhale cxpirate cxvega cxporter cxcarter cxfong'],
    ['December', 'Old Street', 'snip-m12-hill', 'mum-winter lao-yi-winter lao-er-winter lao-san-winter lao-si-winter lao-wu-winter fong-winter unclebo-winter coco-winter ben-winter mei']];
  LP.credits = function (o) {
    o = o || {}; if (!A) { return Promise.resolve(false); }
    var STEP = 54, GAP = 120, SPEED = 0.066, line = [], x = 700, marks = [], end;
    YEAR.forEach(function (y) { y[3].split(' ').forEach(A.sheet); A.sheet(HER); A.sheet(HIM); }); preload();
    YEAR.forEach(function (y) { marks.push(x - 40); y[3].split(' ').forEach(function (id) { line.push([id, x]); x += STEP; }); x += GAP; }); x += 330; end = (x - 296) / SPEED;
    return new Promise(function (res) {
      var st = stage(), t0 = performance.now() + 1500, jump = 0, over = false, at = -1, ph = h('div', 'lp-photo', null, st.el), pic = h('i', null, null, ph), cap = h('b', null, null, ph), card = h('div', 'lp-card', null, st.el), fin = null;
      function now() { return A.still() ? (jump || 0) : performance.now() - t0 + jump; }
      st.canvas(function (c) {
        var t = Math.max(0, now()), go = Math.min(t, end), dx = go * SPEED, cam = Math.min(940, go / end * 900); A.street(c, cam, -24, { night: 1 }); A.snow(c, performance.now(), 70);
        line.forEach(function (p, i) { var px = p[1] - dx; if (px > -60 && px < W + 60) { A.person(c, p[0], 1, px, 306 + (i % 2) * 4, { walk: performance.now() + i * 130 }); } });
        var a = x - dx, stand = t >= end; if (a < W + 80) { A.person(c, HER, stand ? 3 : 1, a, 307, { walk: stand ? null : performance.now() }); A.person(c, HIM, stand ? 3 : 1, a + 46, 309, { walk: stand ? null : performance.now() + 200 }); }
        var dim = stand ? A.part(t - end, 0, 2200) : 0; if (dim) { var g = c.createLinearGradient(0, 0, 0, 212); g.addColorStop(0, 'rgba(6,9,30,.96)'); g.addColorStop(0.68, 'rgba(6,9,30,.9)'); g.addColorStop(1, 'rgba(6,9,30,0)'); c.globalAlpha = dim; c.fillStyle = g; c.fillRect(0, 0, W, 212); c.globalAlpha = 1; A.stars(c, performance.now(), Math.round(dim * 54), 150); }   // the street goes dark over them and the stars come out, for the last words
        A.snow(c, performance.now() + 9000, 40, H, 7); tell(t, dx);
      });
      function tell(t, dx) {
        if (over) { return; } var k = -1; marks.forEach(function (m, i) { if (m - dx < 470) { k = i; } }); if (x - dx < 640) { k = -1; }
        if (k !== at) { at = k; ph.classList.remove('on'); if (k >= 0) { setTimeout(function () { if (at !== k) { return; } pic.style.backgroundImage = 'url("assets/snippets/' + YEAR[k][2] + '.jpg")'; cap.textContent = YEAR[k][0] + ' · ' + YEAR[k][1]; ph.classList.add('on'); }, TEST ? 0 : 700); } }
        if (t >= end && !fin) { fin = cards(); }
      }
      function put(s) { card.classList.remove('on'); return wait(1000).then(function () { card.textContent = s; card.classList.add('on'); }); }
      function cards() {
        skip.classList.add('off'); var s = S() || {}, n = Object.keys(s.known || {}).length, p = Promise.resolve();
        if (n >= 100) { p = p.then(function () { return put('This year you learned ' + String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1,') + ' words.'); }).then(function () { return wait(4600); }); }
        return p.then(function () { return put('Daniel made this game for one person.'); }).then(function () { return wait(4400); }).then(function () { return put('For you, ' + (s.name || 'Chloe') + '.'); }).then(function () { return wait(4600); })
          .then(function () { return put('Old Street is still here. Come and walk any time you like.'); }).then(function () { return wait(1600); }).then(function () {
            var b = h('button', 'lp-btn lp-next', 'Walk in the snow', st.el); b.type = 'button'; b.dataset.go = '1'; b.onclick = bye; st.onKey = bye; if (TEST && !LP.hold) { wait(10).then(bye); } });
      }
      function bye() { if (over) { return; } over = true; if (!o.again) { seen('credits-m12', 1); } var v = h('div', 'lp-veil', null, st.el); requestAnimationFrame(function () { v.classList.add('on'); }); wait(800).then(function () { st.close(); res(true); }); }
      var skip = h('button', 'lp-btn lp-skip', 'Skip', st.el); skip.type = 'button'; skip.dataset.go = '1'; skip.onclick = function () { jump += Math.max(0, end - Math.max(0, now())) + 1; };
      LP.jump = function (ms) { jump += ms; }; LP.end = end;
      if (TEST && !LP.hold) { jump = end + 1; } else if (A.still()) { var tk = setInterval(function () { if (over) { clearInterval(tk); return; } jump += 3000; }, 3000); }
    });
  };

  /* ---------- all three, whatever is left of them ---------- */
  var RUN = null;
  LP.play = function () {
    if (RUN) { return RUN; } var under = stage(), sure = function (f) { return function () { return f().catch(function (e) { console.error(e); }); }; };   // black underneath, so the street never shows between two parts
    RUN = Promise.resolve().then(function () { return seen(ID) ? null : sure(LP.closing)(); }).then(function () { return mine().done ? null : sure(LP.page)(); }).then(function () { return seen('credits-m12') ? null : sure(LP.credits)(); })
      .then(function () { hush(1); seen(ID, 1); seen('credits-m12', 1); under.close(); RUN = null; }, function (e) { console.error(e); hush(1); under.close(); RUN = null; });
    return RUN;
  };
  LP.mapLine = function () { var m = mine(); return m.done && m.text ? LINE + ' ' + m.text.replace(/\s+/g, ' ').trim().slice(0, 160) : ''; };

  // her last page in the diary: what she wrote, her voice, and a way to write more
  function draw(left, right) {
    var m = mine(); css(); h('div', 'dy-sub', 'The last page of the year', left); h('div', 'dy-last', LINE + '\n' + (m.text || ''), left);
    var row = h('div', 'dy-rec', null, right), mk = function (t, ic, f) { var b = window.UIKit ? UIKit.button({ label: t, icon: ic, kind: 'navy' }) : h('button', null, t); b.addEventListener('click', f); row.appendChild(b); return b; };
    if (m.said) { kept().then(function (r) { if (r && r.blob) { mk('Hear me', 'speaker', function () { play(r); }); } }); }
    mk('Write more', 'note', function () { LP.page({ again: true }).then(function () { left.textContent = ''; right.textContent = ''; draw(left, right); }); });
  }
  if (window.Diary && Diary.page) { Diary.page({ id: 'last', label: 'Last page', icon: 'note', draw: draw, show: function () { var m = mine(); return !!m.done; } }); }

  // ?month=12&lastpage=1 (all of it), =closing, =page, =credits: to look at one part, nothing is marked as seen but her page
  var want = /[?&]lastpage=(\w+)/.exec(location.search);
  if (want) { window.addEventListener('load', function () { setTimeout(function () { var f = { closing: LP.closing, page: LP.page, credits: LP.credits }[want[1]]; if (f) { f({ again: true }); } else { LP.closing({ again: true }).then(function () { return LP.page({ again: true }); }).then(function () { return LP.credits({ again: true }); }); } }, 600); }); }
})();

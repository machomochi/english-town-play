/* EnglishTown pixel icons. One character per pixel, drawn as inline SVG.
   Grids are at most 13 by 13 with an ink outline (plans/ui-spec.md, "Icons").
   Use:  Icons.el('heart', 2)        -> <svg> element, 2 units per pixel
         Icons.svg('heart', 2)       -> the same as an HTML string
         Icons.fill(root)            -> turns every <i data-i="heart" data-s="2"> under root into an icon
   Size is in interface units (--u), so icons scale with the rest of the interface.
   No network, no modules: safe from file://. */
(function () {
  'use strict';
  var C = {
    k: '#2a1a12', // ink
    r: '#d2483c', R: '#8f2a26', // heart red
    w: '#fffaf0', // white
    g: '#f2b632', G: '#c9861a', // gold
    t: '#3fa283', T: '#1f6350', // teal
    p: '#fbf0d6', q: '#ead7ae', // paper, paper shade
    n: '#b9b2a5', N: '#6a645b', // greys
    b: '#7a4a2a', B: '#3c5687', // wood, navy
    y: '#fff1b8', // pale yellow (light)
    s: '#3d2a20' // silhouette
  };

  var I = {
    heart: ['..kk....kk..', '.krrk..krrk.', 'krwrrkkrrrrk', 'krrrrrrrrrrk', 'krrrrrrrrrRk', '.krrrrrrrRk.', '..krrrrrRk..', '...krrrRk...', '....krRk....', '.....kk.....'],
    coin: ['...kkkk...', '.kkggggkk.', '.kgwgggGk.', 'kgwggGggGk', 'kgggGgggGk', 'kgggGgggGk', 'kgggGgggGk', '.kggggGGk.', '.kkGGGGkk.', '...kkkk...'],
    star: ['.....k.....', '....kgk....', '....kgk....', 'kkkkgwgkkkk', 'kgggwgggggk', '.kggggggGk.', '..kgggggk..', '..kgGkggk..', '.kgGk.kgGk.', '.kkk...kkk.'],
    lock: ['...kkkk...', '..knnnnk..', '.knk..knk.', '.knk..knk.', 'kkkkkkkkkk', 'kggggggggk', 'kgggkkgggk', 'kgggkkgggk', 'kggggggGGk', 'kkkkkkkkkk'],
    speaker: ['....kk......', '...kwk..w...', 'kkkwwk...w..', 'kwwwwk.w.w..', 'kwwwwk.w.w..', 'kwwwwk.w.w..', 'kkkwwk...w..', '...kwk..w...', '....kk......'],
    turtle: ['...kkkkk.....', '..ktTtTtk.kk.', '.ktTtTtTtkttk', '.ktTtTtTtktkk', 'kkkkkkkkkkkk.', '.ktk...ktk...', '.kkk...kkk...'],
    mic: ['..kkkk..', '.kwwwwk.', '.kwnnwk.', '.kwwwwk.', '.kwnnwk.', '.kwwwwk.', 'w.kkkk.w', 'w......w', '.w....w.', '..wwww..', '...ww...', '.wwwwww.'],
    tick: ['........kk', '.......ktk', '......ktk.', 'kk...ktk..', 'ktk.ktk...', '.ktktk....', '..ktk.....', '...k......'],
    cross: ['kk....kk', 'krk..krk', '.krkkrk.', '..krrk..', '..krrk..', '.krkkrk.', 'krk..krk', 'kk....kk'],
    cursor: ['kk....', 'kgk...', 'kggk..', 'kgggk.', 'kggggk', 'kgggk.', 'kggk..', 'kgk...', 'kk....'],
    go: ['ww....', 'www...', 'wwww..', 'wwwww.', 'wwww..', 'www...', 'ww....'],
    down: ['kkkkkkkkk', 'kgggggggk', '.kgggggk.', '..kgggk..', '...kgk...', '....k....'],
    map: ['kkk.kkkk.kk', 'kpkkkppkkpk', 'kpptkppkppk', 'kptpkprkppk', 'kpppkpppktk', 'kpppkppkptk', 'kpkkkppkkpk', 'kkk.kkkk.kk'],
    book: ['.kkkk.kkkk.', 'kwwwwkwwwwk', 'kwnnwkwnnwk', 'kwwwwkwwwwk', 'kwnnwkwnnwk', 'kwwwwkwwwwk', 'kkkkkkkkkkk'],
    bag: ['...kkkk...', '..kk..kk..', '..k....k..', '.kkkkkkkk.', 'krrrrrrrrk', 'krrrggrrrk', 'krrrggrrrk', 'krrrrrrrRk', 'kRRRRRRRRk', '.kkkkkkkk.'],
    gear: ['...kkk...', '.kkknkkk.', '.knnnnnk.', 'kknnkknkk', 'knnk.knnk', 'kknnkknkk', '.knnnnnk.', '.kkknkkk.', '...kkk...'],
    house: ['.....k.....', '....krk....', '...krrrk...', '..krrrrrk..', '.krrrrrrrk.', 'kkkkkkkkkkk', '.kpppkbbpk.', '.kpppkbbpk.', '.kpppkbbpk.', '.kkkkkkkkk.'],
    moon: ['...kkkk..', '..kggk...', '.kggk....', '.kggk....', '.kggk...k', '.kgggkkgk', '..kggggk.', '...kkkk..'],
    // Drawn for the build: the six the spec listed as "still to draw", plus a portrait stand-in.
    clock: ['...kkkkk...', '.kkwwwwwkk.', '.kwwwkwwwk.', 'kwwwwkwwwwk', 'kwwwwkwwwwk', 'kwwwwkkkwwk', 'kwwwwwwwwwk', 'kwwwwwwwwwk', '.kwwwwwwwk.', '.kkwwwwwkk.', '...kkkkk...'],
    door: ['.kkkkkkk.', '.kbbbbbk.', '.kbkkkbk.', '.kbkbkbk.', '.kbkkkbk.', '.kbbbbgk.', '.kbkkkbk.', '.kbkbkbk.', '.kbkkkbk.', '.kbbbbbk.', 'kkkkkkkkk'],
    shop: ['kkkkkkkkkkk', 'krwrwrwrwrk', 'krwrwrwrwrk', 'kkkkkkkkkkk', '.kpppppppk.', '.kpkkkpkkk.', '.kpkBkpkbk.', '.kpkkkpkbk.', '.kpppppkbk.', 'kkkkkkkkkkk'],
    phone: ['.kkkkkkk.', 'kNNNNNNNk', 'kNBBBBBNk', 'kNBwwwBNk', 'kNBBBBBNk', 'kNBwwBBNk', 'kNBBBBBNk', 'kNBBBBBNk', 'kNNNkNNNk', '.kkkkkkk.'],
    hint: ['...kkkkk...', '..kyyyyyk..', '.kyywyyyyk.', '.kywyyyyyk.', '.kyyyyyyyk.', '..kyyyyyk..', '...kyyyk...', '...kkkkk...', '...knnnk...', '...kkkkk...', '....kkk....'],
    back: ['....kk.....', '...kgk.....', '..kggkkkkk.', '.kgggggggk.', 'kggggggggk.', '.kgggggggk.', '..kggkkkkk.', '...kgk.....', '....kk.....'],
    note: ['....kk.....', '...krRk....', '.kkkkkkkkk.', '.kpppppppk.', '.kpbbbbbpk.', '.kpppppppk.', '.kpbbbbbpk.', '.kpppppppk.', '.kpbbbpppk.', '.kpppppqqk.', '.kppppqqk..', '.kkkkkkk...'],
    person: ['....kkkkk....', '...kqqqqqk...', '..kqqqqqqqk..', '..kqqqqqqqk..', '..kqqqqqqqk..', '...kqqqqqk...', '....kkkkk....', '..kkqqqqqkk..', '.kqqqqqqqqqk.', 'kqqqqqqqqqqqk', 'kqqqqqqqqqqqk'],
    // Talking character (plans/dialogue-plan.md): narrator sun and the emotes that pop over a head.
    sun: ['.....k.....', '.k...k...k.', '..k.....k..', '...kkkkk...', '..kyyggGk..', 'kkkygggGkkk', '..kggggGk..', '...kkkkk...', '..k.....k..', '.k...k...k.', '.....k.....'],
    tune: ['....kkkkk', '....kgggk', '....kkkgk', '....k..kk', '....k....', '....k....', '.kkkk....', 'kgggk....', 'kgGGk....', '.kkk.....'],
    bang: ['.kkk.', 'kgggk', 'kgggk', 'kgggk', 'kgGgk', '.kgk.', '.kGk.', '..k..', '.....', '.kkk.', 'kgGgk', '.kkk.'],
    none: ['......']
  };
  I.heartE = I.heart.map(function (r) { return r.replace(/[rRw]/g, 'N'); });
  I.starE = I.star.map(function (r) { return r.replace(/[gGw]/g, 'n'); });
  I.prize = I.bag.map(function (r) { return r.replace(/[^.]/g, 's'); });
  I.check = I.tick; // the mockup's name for the tick

  function svg(name, scale, cls) {
    var g = I[name];
    if (!g) { g = I.none; }
    var s = +(scale || 2);
    var w = 0, h = g.length, o = '';
    for (var y = 0; y < h; y++) {
      var row = g[y];
      if (row.length > w) { w = row.length; }
      for (var x = 0; x < row.length; x++) {
        var c = C[row.charAt(x)];
        if (c) { o += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + c + '"/>'; }
      }
    }
    return '<svg class="et-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" style="width:calc(var(--u,2px)*' + (w * s) +
      ');height:calc(var(--u,2px)*' + (h * s) + ')" aria-hidden="true" focusable="false">' + o + '</svg>';
  }

  function el(name, scale, cls) {
    var t = document.createElement('template');
    t.innerHTML = svg(name, scale, cls);
    return t.content.firstChild;
  }

  function fill(root) {
    var list = (root || document).querySelectorAll('i[data-i]');
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      var extra = n.className ? String(n.className) : '';
      n.replaceWith(el(n.getAttribute('data-i'), n.getAttribute('data-s') || 2, extra));
    }
  }

  window.Icons = { svg: svg, el: el, fill: fill, names: Object.keys(I).filter(function (k) { return k !== 'none' && k !== 'check'; }), grids: I, colours: C };
})();

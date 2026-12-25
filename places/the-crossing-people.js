/* EnglishTown: who is who in November (The Crossing, a grand station hotel in the snow: plans/11-november/november-build.md, 2).
   One id for everything: the voice (game/tools/make_voices.py), the `who` of a line and the walking sheet
   assets/characters/char-<id>-walk.png and -talk.png, made free by tools/costume_cx.py from the game's own townspeople.
   Plain script, loaded only with November's files (levels/later.js), before the-crossing.js. Registers window.CX_PEOPLE:
     CX_PEOPLE[id]      {sheet, name, voice, face, figure}
        sheet   the street sheet (Actors.draw(c, CX_PEOPLE.cxhal.sheet, ...) works); none for the two voices on the phone
        face    the painted face, characters/face-<face>.png; someone without one shows the street sheet close up
        figure  the same person painted whole, 400 px tall, for a mini-game: characters/figure-<figure>.png
     CX_PEOPLE.guests   [{who, name}]  guests from other ages: their sheets are the other months' own, nothing new was drawn
     CX_PEOPLE.staff    [{who, name}]  hotel people without a story, for the background
     CX_PEOPLE.costume  what Chloe and Daniel wear (DATA.LEVEL.costume): her blue winter coat and red scarf; his own clothes with
                        the cream label on one wrist and, until day 30, the yellow hotel tag beside it
     CX_PEOPLE.heads    the same two on the talk screen, in all their looks (DATA.LEVEL.heads, with looks: ['her', 'nar', 'bf'])
     CX_PEOPLE.sheetOf(id), CX_PEOPLE.live()
   The lists and functions are not enumerable, so Object.keys(CX_PEOPLE) is people only. */
(function () {
  'use strict';
  var W = window.CX_PEOPLE = {};
  function p(id, name, painted, sheet) { W[id] = { sheet: sheet === undefined ? id : sheet, name: name, voice: id, face: painted ? id : undefined, figure: painted ? id : undefined }; }
  // the counters she works at, and the people with a story
  p('cxcarter', 'Ms Carter', 1);
  p('cxpenny', 'Mr Penny', 1);
  p('cxpat', 'Pat', 1);
  p('cxhal', 'Hal', 1);
  p('cxfong', 'Mrs Fong', 1);
  p('cxcook', 'The cook', 1);
  p('cxlily', 'Lily', 1);
  p('cxclerk', 'The clerk', 1);
  p('cxsec', 'The secretary', 1);
  p('cxmanager', 'The Manager', 1);
  p('cxhale', 'Dr Hale', 1);
  p('cxli', 'Old Li', 1);
  p('cxhugh', 'Sir Hugh', 1);
  p('cxvega', 'Captain Vega', 1);
  p('cxteller', 'The junior teller', 1);
  p('cxlee', 'The chestnut seller', 1);
  p('cxpirate', 'A pirate', 1);
  p('cxwong', 'The Conductor', 0, 'sw-conductor'); W.cxwong.face = W.cxwong.figure = 'ying-conductor';   // the same man in the same uniform on every platform
  // voices on the phone only
  p('cxmum', 'Mum', 0, '');
  // hotel people without a story
  p('cxporter', 'A porter');
  p('cxmaid', 'A maid');
  p('cxwaiter', 'A waiter');
  p('cxnurse', 'The nurse');

  function hide(k, v) { Object.defineProperty(W, k, { value: v, enumerable: false }); }
  hide('guests', [
    { who: 'tang-2', name: 'A lady from 751' },
    { who: 'song-m1', name: 'A trader from 1102' },
    { who: 'si-band3', name: 'A singer from 1937' },
    { who: 'chu-courta', name: 'A lady from 599 BC' },
    { who: 'tang-monk', name: 'A monk from 751' },
    { who: 'shman2', name: 'A gentleman from 1937' },
    { who: 'song-m4', name: 'An official from 1102' },
    { who: 'si-surfer', name: 'A surfer, a little cold' }
  ]);
  hide('staff', ['cxporter', 'cxmaid', 'cxwaiter', 'cxnurse'].map(function (id) { return { who: W[id].sheet, name: W[id].name }; }));
  hide('sheetOf', function (id) { return W[id] ? W[id].sheet : id; });
  hide('live', function () { return !!(window.Levels && Levels.live && Levels.live() === 11); });

  // the sheets belong to November (js/core/actors.js, Actors.world); the guests' are named too, for when their own month is not here
  var ids = Object.keys(W);
  if (window.Actors && Actors.world) {
    Actors.world(11, ids.map(W.sheetOf).concat(W.guests.map(function (g) { return g.who; }), ['cx-her', 'cx-him', 'cx-him-label']).filter(Boolean));
    // up: a small person's close-up on the talk screen starts this many rows lower
    [['cxfong', 4], ['cxlee', 4]].forEach(function (u) { if (Actors.WHO[u[0]]) { Actors.WHO[u[0]].up = u[1]; } });
  }

  function day() { var S = window.ET && ET.S && ET.S(); return S ? +S.day || 1 : 0; }
  var costume = {}, heads = {};
  Object.defineProperty(costume, 'her', { enumerable: true, get: function () { return 'cx-her'; } });
  // day 30: Hal cuts the hotel tag off, and the cream label stays
  Object.defineProperty(costume, 'him', { enumerable: true, get: function () { return day() > 29 ? 'cx-him-label' : 'cx-him'; } });
  heads.her = heads.nar = 'cx-her'; heads.bf = 'cx-him';
  hide('costume', costume); hide('heads', heads);

  // the talk screen and the small faces
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) {
    ids.forEach(function (id) { var q = W[id]; if (CAST[id] || !q.sheet) { return; } CAST[id] = { name: q.name, art: q.sheet }; if (q.face) { CAST[id].face = q.face; } });
    if (!CAST.cxmum) { CAST.cxmum = { name: 'Mum' }; }
  }
})();

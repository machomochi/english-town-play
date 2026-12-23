/* EnglishTown: who is who in April (Chang'an, year 751: plans/04-april/build-notes.md, "The people"). The id is the voice key
   and the `who` in line files; the street picture is assets/characters/char-tang-<sheet>-walk.png and -talk.png, the game's
   own people in Tang dress, made by tools/costume.py. Plain script, loaded only with April's files (levels/later.js).
   Registers window.CHANGAN_CAST = {people: {id: {name, art, face}}, street: [sheets]}.
   The pictures are asked for only when somebody is drawn, or when April goes live (Actors.world), never in other months.
   Chloe and Daniel: `costume` in April's level file (js/core/actors.js); hers follows what she picks in her wardrobe. */
(function () {
  'use strict';
  var P = {
    feng:      { name: 'Auntie Feng', art: 'tang-feng', face: 'fong' },
    ladywei:   { name: 'Lady Wei', art: 'tang-ladywei', face: 'lily' },
    generalli: { name: 'General Li', art: 'tang-generalli' },
    guo:       { name: 'Sergeant Guo', art: 'tang-guo', face: 'kwok' },
    motherluo: { name: 'Mother Luo', art: 'tang-motherluo', face: 'mrslee' },
    sis1:      { name: 'Sister One', art: 'tang-sis1' },
    sis2:      { name: 'Sister Two', art: 'tang-sis2' },
    sis3:      { name: 'Sister Three', art: 'tang-sis3' },
    sis4:      { name: 'Sister Four', art: 'tang-sis4' },
    five:      { name: 'Little Five', art: 'tang-five' },
    dran:      { name: 'Doctor An', art: 'tang-dran' },
    silkcoco:  { name: 'Coco', art: 'tang-coco' },
    liu:       { name: 'Master Liu', art: 'tang-liu', face: 'lau' },
    zhou:      { name: 'Old Zhou', art: 'tang-zhou', face: 'jo' },
    gongsun:   { name: 'Madam Gongsun', art: 'tang-gongsun' },
    gatelau:   { name: 'The gatekeeper', art: 'tang-gatelau' },
    qiao:      { name: 'Old Qiao', art: 'tang-qiao', face: 'chan' },
    kiteyu:    { name: 'Auntie Yu', art: 'tang-kiteyu', face: 'may' },
    jay:       { name: 'Jay', art: 'tang-jay' },
    guard:     { name: 'A guard', art: 'tang-soldier' }
  };
  var street = ['tang-soldier'], n;
  for (n = 1; n <= 10; n++) { street.push('tang-' + n); }
  window.CHANGAN_CAST = { people: P, street: street };
  var sheets = ['tang-her', 'tang-her-pin', 'tang-her-pink', 'tang-her-pink-pin', 'tang-her-yellow', 'tang-her-yellow-pin', 'tang-her-green', 'tang-her-green-pin', 'tang-her-riding', 'tang-him', 'tang-him-bare', 'tang-ladywei-bride'].concat(Object.keys(P).map(function (id) { return P[id].art; }), street);
  if (window.Actors && Actors.world) { Actors.world(4, sheets); Actors.WHO['tang-five'].up = 13; ['tang-feng', 'tang-motherluo', 'tang-gongsun', 'tang-3'].forEach(function (id) { Actors.WHO[id].up = 4; }); }   // up: a small person's close-up on the talk screen starts this many rows lower
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) { Object.keys(P).forEach(function (id) { if (!CAST[id]) { CAST[id] = { name: P[id].name, art: P[id].art }; } }); }
})();

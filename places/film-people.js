/* The film crew of March, "Ten lines" (plans/03-march/story.md): who has a walking sprite and whose face the talk box shows.
   The pictures (char-<id>-walk.png, char-<id>-talk.png, face-<id>.png in assets/characters/) are made for free from the
   game's own people by tools/march_people.py; change a costume there, not here.
   Voice ids: fang, kit, poon, vivian, and leolin (Leo as himself; his sheet as General Li is `general`).
   Plain script, offline. Safe to load when the town or the speaker kit is missing. */
(function () {
  'use strict';
  var WHO = window.Actors && Actors.WHO, CAST = window.Speaker && Speaker.CAST;
  if (WHO) { WHO['mar-her-carry'] = { walk: 1, fh: 80, world: 3 }; }   // the walk home with Daniel on her back (LEVEL.costume in levels/03-march.js)
  var SHEETS = ['fang', 'kit', 'poon', 'vivian', 'lady', 'general', 'soldier', 'soldier-2', 'soldier-3', 'maid', 'him-soldier'];
  // the same names as in curriculum/lines and on the call sheet
  var FACES = {
    fang:   { name: 'Mr Fang', art: 'office-man', face: 'fang' },
    kit:    { name: 'Kit', art: 'passer-lily', face: 'kit' },
    poon:   { name: 'Mrs Poon', art: 'grandma', face: 'poon' },
    vivian: { name: 'Vivian Lin', art: 'passer-lily', face: 'vivian' },
    leolin: { name: 'Leo', art: 'barista' },
    // Finn sings at the fountain all month: a face that matches his green jacket in the square (tools/march_faces.py)
    finn:   { name: 'Finn', art: 'finn' },
    // in costume, for a scene that wants the film's faces in the talk box (voices stay their own)
    lady:          { name: 'Lady Wei', art: 'passer-lily', face: 'lady' },
    general:       { name: 'General Li', art: 'barista', face: 'general' },
    maid:          { name: 'A-Luo', art: 'her', face: 'maid' },
    'him-soldier': { name: 'Soldier Three', art: 'him', face: 'him-soldier' }
  };
  if (WHO) { SHEETS.forEach(function (id) { if (!WHO[id]) { WHO[id] = { walk: 1, talk: 1 }; } }); }
  if (CAST) { Object.keys(FACES).forEach(function (id) { if (!CAST[id]) { CAST[id] = FACES[id]; } }); }
})();

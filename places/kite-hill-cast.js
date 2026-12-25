/* EnglishTown: who is who in September (Kite Hill, 2003: plans/09-september/build-notes.md, section 2).
   One id for everything: the voice key and the `who` in line files. The street picture is assets/characters/char-<art>-walk.png
   and -talk.png (tools/draft/september/people_kh.py). Plain script. Loaded only with September's files (levels/later.js).
   Registers on window.KH:
     KH.cast[id] = {name, art, base, face}   art: the street sheet; base: the townsperson who stands in while a sheet is missing;
                                             face: the painted face on the talk screen, face-<face>.png (tools/draft/september/figures.py)
     KH.sheet(id)                            the sheet to draw now: his own, or the stand-in
     KH.costume                              what the two of them wear this month (the level file's `costume`: KH.costume)
     KH.heads, KH.looks                      the same for the talk screen, painted (the level file's `heads` and `looks`)
     KH.live()                               true while September is the month being played (never on the practice page) */
(function () {
  'use strict';
  var KH = window.KH = window.KH || {};
  function p(name, art, base, face) { return { name: name, art: art, base: base, face: face }; }
  KH.cast = {
    khdad:    p('Dad', 'kh-dad', 'office-man', 'kh-dad'),
    khmum:    p('Mum', 'kh-mum', 'maid', 'kh-mum'),
    khgirl:   p('Little Chloe', 'kh-girl', 'passer-bo', 'kh-girl'),
    khyi:     p('Lao Yi', 'kh-yi', 'passer-bo', 'kh-yi'),
    khtao:    p('Granny Tao', 'kh-tao', 'grandma', 'kh-tao'),
    khfang:   p('Nurse Fang', 'kh-fang', 'nurse', 'kh-fang'),
    khnoodle: p('Noodle man', 'kh-noodle', 'waiter', 'kh-noodle'),
    khegg:    p('Auntie Egg', 'kh-egg', 'may', 'kh-egg'),
    khchen:   p('Teacher Chen', 'kh-chen', 'student', 'chen'),
    khpedlar: p('The pedlar', 'kh-pedlar', 'jo', 'kh-pedlar'),
    khphoto:  p('Photographer', 'kh-photo', 'clerk', 'kh-photo'),
    khfarmer: p('Orange farmer', 'jo', 'jo', 'jo'),
    khfilm:   p('Film man', 'kh-film', 'barista', 'kh-film'),
    khcond:   p('The Conductor', 'kh-cond', 'driver', 'kh-cond'),
    // townspeople nobody plays a lesson with
    khtea:    p('The tea man', 'kh-tea', 'passer-lee', 'kh-tea'),
    khchess:  p('A chess player', 'kh-chess', 'passer-lee', 'kh-chess'),
    khricer:  p('The rice man', 'kh-rice', 'wu', 'kh-rice'),
    khbarber: p('The barber', 'kh-barber', 'office-man', 'kh-barber'),
    khposter: p('Post office lady', 'kh-post', 'nurse', 'kh-post'),
    khkid1:   p('The bicycle boy', 'kh-kid1', 'passer-bo', 'kh-kid1'),
    khkid2:   p('A schoolboy', 'kh-kid2', 'passer-bo', 'kh-kid2'),
    khkid3:   p('The buffalo girl', 'kh-kid3', 'passer-bo', 'kh-kid3')
  };
  var missing = {};
  KH.sheet = function (id) {
    var q = KH.cast[id]; if (!q) { return id; }
    var W = window.Actors && Actors.WHO; if (missing[id] || !W || !W[q.art]) { return q.base; }
    if (window.View && View.imgBad && View.imgBad('assets/characters/char-' + q.art + '-walk.png')) { missing[id] = 1; return q.base; } return q.art;
  };
  // what she picked in her wardrobe (closet: the slot 'kh' in dress/looks.js; sheets by tools/draft/september/closet.py)
  KH.costume = { him: 'kh-him' };
  Object.defineProperty(KH.costume, 'her', { enumerable: true, get: function () {
    var s = window.ET && ET.S && ET.S(); return window.Looks && Looks.WORLDS.indexOf('kh') >= 0 && s ? Looks.costume(s, 'kh') : 'kh-her';
  } });
  // the walk home, with him on her back, in the same clothes (tools/draft/september/carry.py; on hat days he wears the hat)
  Object.defineProperty(KH.costume, 'her-carry', { enumerable: true, get: function () { return 'kh-her-carry' + String(KH.costume.her).slice(6); } });
  if (window.Actors) { ['', '-yellow', '-check', '-dress', '-hat'].forEach(function (k) { Actors.WHO['kh-her-carry' + k] = { walk: 1, fh: 80, world: 9 }; }); }
  // their painted faces on the talk screen in the same clothes, six looks each (soft-kh-*.png, tools/draft/september/moods.py); she takes the hat off to talk
  KH.heads = { bf: 'kh-him' }; KH.looks = ['her', 'bf'];
  Object.defineProperty(KH.heads, 'her', { enumerable: true, get: function () { return String(KH.costume.her).replace('-hat', ''); } });
  KH.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 9); };
  if (window.Actors && Actors.world) {
    var arts = Object.keys(KH.cast).map(function (id) { return KH.cast[id].art; }).filter(function (a) { return a.slice(0, 3) === 'kh-'; });
    Actors.world(9, arts.concat(['kh-her', 'kh-her-yellow', 'kh-her-check', 'kh-her-dress', 'kh-her-hat', 'kh-him']));
    // up: a small person's close-up on the talk screen starts this many rows lower
    [['kh-girl', 15], ['kh-yi', 19], ['kh-kid1', 13], ['kh-kid2', 13], ['kh-kid3', 15], ['kh-tao', 4]].forEach(function (u) { if (Actors.WHO[u[0]]) { Actors.WHO[u[0]].up = u[1]; } });
  }
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) { Object.keys(KH.cast).forEach(function (id) { var c = KH.cast[id]; if (!CAST[id]) { CAST[id] = { name: c.name, art: c.art }; if (c.face) { CAST[id].face = c.face; } } }); }
})();

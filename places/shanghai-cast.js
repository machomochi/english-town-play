/* EnglishTown: who is who in June (Shanghai, June 1937: plans/06-june/story.md, "People"). One id for everything: the
   voice key (game/tools/make_voices.py), the street sprite (assets/characters/char-<id>-walk.png) and the talk screen.
   Every person is one of the game's own people in 1930s clothes; the sheets are made by tools/draft/june/people.py.
   Plain script. Loaded only with June's files (levels/later.js). Registers window.SH.
     SH.cast[id] = {name, face, art, figure, base}
        face    painted face (characters/face-<face>.png) on the talk screen, else art (soft-/bust-/portrait-<art>.png)
        figure  painted standing person for a mini-game (characters/figure-<figure>.png); none = use the face or sprite
     SH.live()  true while June is the month being played (never on the practice page) */
(function () {
  'use strict';
  var SH = window.SH = window.SH || {};
  SH.cast = {
    shqiao:   { name: 'Old Qiao', face: 'chan', art: 'look-11', figure: 'chan' },
    shzhou:   { name: 'Mrs Zhou', face: 'fong', art: 'grandma', figure: 'fong' },
    shgu:     { name: 'Mr Gu', face: 'lau', art: 'passer-lee', figure: 'lau' },
    shtony:   { name: 'Tony', art: 'driver' },
    shding:   { name: 'Mr Ding', art: 'clerk' },
    shahfu:   { name: 'Ah Fu', face: 'jo', art: 'jo', figure: 'jo' },
    shma:     { name: 'Mr Ma', face: 'kwok', art: 'office-man', figure: 'kwok' },
    shpearl:  { name: 'Pearl', face: 'lily', art: 'passer-lily', figure: 'lily' },
    shbai:    { name: 'Miss Bai', art: 'boutique-owner' },
    shbao:    { name: 'Mr Bao', art: 'barista' },
    shsix:    { name: 'Little Six', art: 'passer-bo' },
    shyi:     { name: 'Big Sister', art: 'student' },
    sher:     { name: 'Second Sister', art: 'student' },
    shsan:    { name: 'Third Sister', art: 'student' },
    shsi:     { name: 'Little Sister', art: 'student' },
    shwen:    { name: 'Uncle Wen', face: 'bo', art: 'waiter', figure: 'bo' },
    shtang:   { name: 'Mrs Tang', face: 'mrslee', art: 'grandma', figure: 'mrslee' },
    shqian:   { name: 'Mr Qian', art: 'clerk' },
    shho:     { name: 'Mr Ho', face: 'ho', art: 'look-10', figure: 'ho' },
    shflower: { name: 'Mrs Yu', face: 'yip', art: 'boutique-owner', figure: 'yip' },
    shtram:   { name: 'The conductor', art: 'driver' },
    shshum:   { name: 'Mr Shum', face: 'wu', art: 'waiter', figure: 'wu' },
    shboss:   { name: 'The foreman', face: 'wu', art: 'waiter', figure: 'wu' },
    shpolice: { name: 'The policeman', art: 'office-man' },
    shclerk:  { name: 'The shop girl', art: 'may', face: 'may' },
    shcook:   { name: 'The cook', face: 'bo', art: 'waiter', figure: 'bo' },
    shdoor:   { name: 'The doorman', art: 'waiter' }
  };
  // people who only walk by: no name, no voice
  SH.walkers = ['shman1', 'shman2', 'shman3', 'shlady1', 'shlady2', 'shlady3', 'shboy1', 'shboy2', 'shboy3'];
  SH.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 6); };
  var WHO = window.Actors && Actors.WHO, CAST = window.Speaker && Speaker.CAST;
  Object.keys(SH.cast).concat(SH.walkers).forEach(function (id) { if (WHO && !WHO[id]) { WHO[id] = { walk: 1, talk: 1 }; } });
  Object.keys(SH.cast).forEach(function (id) { var c = SH.cast[id]; if (CAST && !CAST[id]) { CAST[id] = { name: c.name, art: c.art, face: c.face }; } });
})();

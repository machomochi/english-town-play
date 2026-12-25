/* EnglishTown: who is who in June (Shanghai, June 1937: plans/06-june/story.md, "People"). One id for everything: the
   voice key (game/tools/make_voices.py), the street sprite (assets/characters/char-<id>-walk.png) and the talk screen.
   Every person is one of the game's own people in the clothes of 1937; the sheets are made by tools/costume.py (sh37;
   the table and the clothes are in tools/costume_sh37.py).
   Plain script. Loaded only with June's files (levels/later.js). Registers window.SH.
     SH.cast[id] = {name, face, art, figure}
        face    painted face (characters/face-<face>.png) on the talk screen and behind the counters, in 1937 clothes and hat:
                made by tools/draft/june/figures.py from the game's own faces. art = the townsperson, if that file is missing
        figure  the same person painted whole, 400 px tall, for a mini-game (characters/figure-<figure>.png)
     SH.costume what Chloe wears in the street (plans/06-june/look.md, "People"): her own clothes on day 1, a pale blue dress
                from day 2, the Sun's navy dress inside the store (levels/06-june.js, `costume`; js/core/actors.js)
     SH.live()  true while June is the month being played (never on the practice page) */
(function () {
  'use strict';
  var SH = window.SH = window.SH || {};
  SH.cast = {
    shqiao:   { name: 'Old Qiao', face: 'shqiao', art: 'look-11', figure: 'shqiao' },
    shzhou:   { name: 'Mrs Zhou', face: 'shzhou', art: 'grandma', figure: 'shzhou' },
    shgu:     { name: 'Mr Gu', face: 'shgu', art: 'passer-lee', figure: 'shgu' },
    shtony:   { name: 'Tony', face: 'shtony', art: 'office-man', figure: 'shtony' },
    shding:   { name: 'Mr Ding', face: 'shding', art: 'driver', figure: 'shding' },
    shahfu:   { name: 'Ah Fu', face: 'shahfu', art: 'jo', figure: 'shahfu' },
    shma:     { name: 'Mr Ma', face: 'shma', art: 'office-man', figure: 'shma' },
    shpearl:  { name: 'Pearl', face: 'shpearl', art: 'passer-lily', figure: 'shpearl' },
    shbai:    { name: 'Miss Bai', face: 'shbai', art: 'boutique-owner', figure: 'shbai' },
    shbao:    { name: 'Mr Bao', face: 'shbao', art: 'barista', figure: 'shbao' },
    shsix:    { name: 'Little Six', face: 'shsix', art: 'passer-bo', figure: 'shsix' },
    shyi:     { name: 'Big Sister', face: 'shyi', art: 'student', figure: 'shyi' },
    sher:     { name: 'Second Sister', face: 'sher', art: 'student', figure: 'sher' },
    shsan:    { name: 'Third Sister', face: 'shsan', art: 'student', figure: 'shsan' },
    shsi:     { name: 'Little Sister', face: 'shsi', art: 'student', figure: 'shsi' },
    shwen:    { name: 'Uncle Wen', face: 'shwen', art: 'waiter', figure: 'shwen' },
    shtang:   { name: 'Mrs Tang', face: 'shtang', art: 'grandma', figure: 'shtang' },
    shqian:   { name: 'Mr Qian', face: 'shqian', art: 'clerk', figure: 'shqian' },
    shho:     { name: 'Mr Ho', face: 'shho', art: 'look-10', figure: 'shho' },
    shflower: { name: 'Mrs Yu', face: 'shflower', art: 'boutique-owner', figure: 'shflower' },
    shtram:   { name: 'The conductor', face: 'shtram', art: 'driver', figure: 'shtram' },
    shshum:   { name: 'Mr Shum', face: 'shshum', art: 'waiter', figure: 'shshum' },
    shboss:   { name: 'The foreman', face: 'shboss', art: 'waiter', figure: 'shboss' },
    shpolice: { name: 'The policeman', face: 'shpolice', art: 'office-man', figure: 'shpolice' },
    shclerk:  { name: 'The clerk', face: 'shclerk', art: 'may', figure: 'shclerk' },
    shcook:   { name: 'The cook', face: 'shcook', art: 'waiter', figure: 'shcook' },
    shdoor:   { name: 'The doorman', face: 'shdoor', art: 'waiter', figure: 'shdoor' }
  };
  // people who only walk by: no name, no voice
  SH.walkers = ['shman1', 'shman2', 'shman3', 'shlady1', 'shlady2', 'shlady3', 'shboy1', 'shboy2', 'shboy3'];
  SH.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 6); };
  var WHO = window.Actors && Actors.WHO, CAST = window.Speaker && Speaker.CAST;
  // the sheets belong to June (js/core/actors.js, Actors.world); shhim is Daniel dressed for the wharf, for an evening's `wear`
  if (window.Actors && Actors.world) { Actors.world(6, Object.keys(SH.cast).concat(SH.walkers, ['shhim', 'shher', 'shuniform'])); }
  if (CAST && !CAST.shhim) { CAST.shhim = { name: '', art: 'him', face: 'shhim' }; }
  SH.costume = {};
  Object.defineProperty(SH.costume, 'her', { enumerable: true, get: function () {
    var S = window.ET && ET.S && ET.S(), at = window.ET && ET.G && ET.G.scene;
    if (!S || !(S.day > 1)) { return ''; }
    // her job at the information desk; on day 17 she goes to the Paramount straight from the store
    return S.day > 5 && /^sun/.test(at || '') || +S.day === 17 && at === 'paramount' ? 'shuniform' : 'shher';
  } });
  // Daniel, once he has work at the wharf: his own jacket on day 1, his work clothes after that (plans/06-june/look.md)
  Object.defineProperty(SH.costume, 'him', { enumerable: true, get: function () { var S = window.ET && ET.S && ET.S(); return S && S.day > 1 ? 'shhim' : ''; } });
  // the walk home with him on her back: one sheet of the two of them (painted by Gemini, cut by tools/cut_piggyback.py)
  Object.defineProperty(SH.costume, 'her-carry', { enumerable: true, get: function () { return SH.costume.him && 'sh-her-carry'; } });
  if (window.Actors) { Actors.WHO['sh-her-carry'] = { walk: 1, fh: 80, world: 6 }; }
  // the same for the talk screen and the small faces: painted, six looks each (soft-<name>.png, tools/draft/june/moods.py)
  SH.heads = {}; SH.looks = ['her', 'bf'];
  Object.defineProperty(SH.heads, 'her', { enumerable: true, get: function () { return SH.costume.her; } });
  Object.defineProperty(SH.heads, 'bf', { enumerable: true, get: function () { return SH.costume.him; } });
  Object.keys(SH.cast).forEach(function (id) { var c = SH.cast[id]; if (CAST && !CAST[id]) { CAST[id] = { name: c.name, art: c.art, face: c.face }; } });
})();

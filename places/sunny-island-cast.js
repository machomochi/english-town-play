/* EnglishTown: who is who in July (Sunny Island: plans/07-july/story.md, "People"; the table is in plans/07-july/july-build.md).
   One id for everything: the voice key (game/tools/make_voices.py) and the `who` in line files. The street picture is
   assets/characters/char-si-<id>-walk.png and -talk.png: the game's own people, each in the clothes of the age they came
   from, a step more sun-faded, made by tools/costume.py si (the table is in tools/costume_si.py).
   Plain script. Loaded only with July's files (levels/later.js). Registers on window.SI:
     SI.cast[id] = {name, face, art, figure}
        art     the street sheet, char-<art>-walk.png (WHO has it, so Actors.draw(c, SI.cast.joe.art, ...) works)
        face    painted face (characters/face-<face>.png) on the talk screen and behind the counters: tools/draft/july/figures.py;
                people nobody hears have none and show their street sheet close up
        figure  the same person painted whole, about 400 px tall, for a mini-game (characters/figure-<figure>.png)
     SI.guests, SI.band, SI.women, SI.kids   ids, in groups (guest1 to guest6 sit at Mimi's tables)
     SI.sheet(id) the street sheet of anybody here: 'joe' gives 'si-joe'
     SI.costume  what Chloe and Daniel wear (plans/07-july/look.md, section 6): June's clothes on day 1, island clothes from
                 day 2, Mimi's apron on her at work in the café, and on day 30 the navy jacket he came in (his own sheet)
     SI.live()   true while July is the month being played (never on the practice page) */
(function () {
  'use strict';
  var SI = window.SI = window.SI || {};
  function p(id, name, painted) { return { name: name, face: painted ? 'si-' + id : undefined, art: 'si-' + id, figure: painted === 1 ? 'si-' + id : undefined }; }   // painted: 1 a face and a whole figure, 2 a face only (tools/draft/july/figures.py)
  SI.cast = {
    joe:      p('joe', 'Captain Joe', 1),
    mimi:     p('mimi', 'Mimi', 1),
    dev:      p('dev', 'Dev', 1),
    li:       p('li', 'Old Li', 1),
    su:       p('su', 'Cook Su', 1),
    bao:      p('bao', 'Mr Bao', 1),
    ken:      p('ken', 'Ken', 1),
    pearl:    p('pearl', 'Auntie Pearl', 1),
    conch:    p('conch', 'Auntie Conch', 1),
    keeper:   p('keeper', 'The lighthouse keeper', 1),
    shho:     { name: 'Mr Ho', face: 'shho', art: 'shho', figure: 'shho' },   // June's own man, sheet and voice: days 1 and 2
    surfer:   p('surfer', 'The surfer', 2),
    fishwife: p('fishwife', 'The fish seller', 2),
    monk:     p('monk', 'The temple keeper', 2),
    band1:    p('band1', 'The piano player', 2),
    band2:    p('band2', 'The trumpet player', 2),
    band3:    p('band3', 'The singer', 2),
    tang:     p('tang', 'A village woman', 2),      // from 751
    song:     p('song', 'A village woman', 2),      // from 1102
    lane:     p('lane', 'A village woman', 2),      // from 1937
    mod:      p('mod', 'A village woman', 2),       // from now
    kid1:     p('kid1', 'An island boy', 2),
    kid2:     p('kid2', 'An island girl', 2),
    guest1:   p('guest1', 'The scholar', 1),     // Tang, with a rolled paper parasol
    guest2:   p('guest2', 'The merchant', 1),    // Song
    guest3:   p('guest3', 'The lady', 1),        // 1937, in a sun hat
    guest4:   p('guest4', 'The fisherman', 1),   // the 1960s
    guest5:   p('guest5', 'The student', 1),     // the 1980s, with a cassette player
    guest6:   p('guest6', 'The office man', 1)   // now; his tie is in his pocket
  };
  SI.guests = ['guest1', 'guest2', 'guest3', 'guest4', 'guest5', 'guest6'];
  SI.band = ['band1', 'band2', 'band3'];
  SI.women = ['tang', 'song', 'lane', 'mod'];
  SI.kids = ['kid1', 'kid2'];
  SI.voice = function (id) { return id === 'song' ? 'sisong' : id; };   // August's clockmaker is 'song' too: her recordings are kept apart from his
  SI.sheet = function (id) { return SI.cast[id] ? SI.cast[id].art : 'si-' + id; };
  SI.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 7); };

  var ids = Object.keys(SI.cast);
  // the sheets belong to July (js/core/actors.js, Actors.world); June's three are named for when June's own files are not here
  if (window.Actors && Actors.world) {
    Actors.world(7, ids.map(SI.sheet).concat(['si-her', 'si-her-work', 'si-him', 'shher', 'shhim']));
    // up: a small person's close-up on the talk screen starts this many rows lower
    [['si-kid1', 13], ['si-kid2', 18], ['si-pearl', 4], ['si-conch', 4], ['si-tang', 4]].forEach(function (u) { if (Actors.WHO[u[0]]) { Actors.WHO[u[0]].up = u[1]; } });
  }
  function day() { var S = window.ET && ET.S && ET.S(); return S ? +S.day || 1 : 0; }
  SI.costume = {};
  Object.defineProperty(SI.costume, 'her', { enumerable: true, get: function () {
    var d = day(), at = window.ET && ET.G && ET.G.scene;
    return !d ? '' : d < 2 ? 'shher' : at === 'cafe' && d > 3 ? 'si-her-work' : 'si-her';
  } });
  Object.defineProperty(SI.costume, 'him', { enumerable: true, get: function () { var d = day(); return !d || d > 29 ? '' : d < 2 ? 'shhim' : 'si-him'; } });
  // the walk home with him on her back: one sheet of the two of them (painted by Gemini, cut by tools/cut_piggyback.py)
  Object.defineProperty(SI.costume, 'her-carry', { enumerable: true, get: function () { var d = day(); return !d ? '' : d < 2 ? 'sh-her-carry' : 'si-her-carry'; } });
  if (window.Actors) { Actors.WHO['si-her-carry'] = { walk: 1, fh: 80, world: 7 }; Actors.WHO['sh-her-carry'] = Actors.WHO['sh-her-carry'] || { walk: 1, fh: 80, world: 6 }; }
  // the same for the talk screen and the small faces: painted, six looks each (soft-<name>.png, tools/draft/june/moods.py)
  SI.heads = {}; SI.looks = ['her', 'bf'];
  Object.defineProperty(SI.heads, 'her', { enumerable: true, get: function () { return SI.costume.her.replace('-work', ''); } });   // her apron is below the picture
  Object.defineProperty(SI.heads, 'bf', { enumerable: true, get: function () { return SI.costume.him; } });
  // the talk screen and the small faces; shhim, siher and sihim are for a picture that has to show those clothes
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) {
    ids.forEach(function (id) { var c = SI.cast[id]; if (!CAST[id]) { CAST[id] = { name: c.name, art: c.art }; if (c.face) { CAST[id].face = c.face; } } });
    CAST.sisong = CAST.song;
    if (!CAST.siher) { CAST.siher = { name: '', art: 'si-her', face: 'si-her' }; }
    if (!CAST.sihim) { CAST.sihim = { name: '', art: 'si-him', face: 'si-him' }; }
  }
})();

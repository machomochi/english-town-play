/* EnglishTown: who is who in August (Stillwater: plans/08-august/story.md; look.md, section 6).
   One id for everything: the voice key and the `who` in line files. The street picture is
   assets/characters/char-sw-<id>-walk.png and -talk.png, made by tools/draft/stillwater/cast.py from the game's own people.
   Plain script. Loaded only with August's files (levels/later.js). Registers on window.SW:
     SW.cast[id] = {name, art}   art: the street sheet, so Actors.draw(c, SW.cast.song.art, ...) works
     SW.sheet(id)                the street sheet of anybody here: 'song' gives 'sw-song'
     SW.live()                   true while August is the month being played (never on the practice page)
   Chloe's blue dress, Daniel's beard and the painted faces (Speaker.CAST[id].face) come in their own file or below, later. */
(function () {
  'use strict';
  var SW = window.SW = window.SW || {};
  function p(id, name, sheet) { return { name: name, art: 'sw-' + (sheet || id) }; }
  SW.cast = {
    song:      p('song', 'Mr Song'),
    ling:      p('ling', 'Mrs Song'),
    lin:       p('lin', 'Master Lin'),
    tan:       p('tan', 'Mr Tan'),
    iris:      p('iris', 'Iris'),
    paul:      p('paul', 'Paul'),
    dot:       p('dot', 'Dot'),
    missho:    p('missho', 'Miss Ho', 'ho'),
    fan:       p('fan', 'Auntie Fan'),
    conductor: p('conductor', 'The conductor'),
    kidboy:    p('kidboy', 'Ming', 'boy'),
    kidgirl:   p('kidgirl', 'Mei', 'girl'),
    picker:    p('picker', 'A tea picker')
  };
  SW.sheet = function (id) { return SW.cast[id] ? SW.cast[id].art : 'sw-' + id; };
  SW.live = function () { return !!(window.Levels && Levels.live && Levels.live() === 8); };
  var ids = Object.keys(SW.cast);
  if (window.Actors && Actors.world) { Actors.world(8, ids.map(SW.sheet)); }
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) { ids.forEach(function (id) { if (!CAST[id] || (SW.live() && id === 'song')) { CAST[id] = { name: SW.cast[id].name, art: SW.cast[id].art }; } }); }
})();

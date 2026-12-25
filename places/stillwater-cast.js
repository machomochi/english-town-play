/* EnglishTown: who is who in August (Stillwater: plans/08-august/story.md; look.md, section 6).
   One id for everything: the voice key and the `who` in line files. The street picture is
   assets/characters/char-sw-<id>-walk.png and -talk.png, made by tools/draft/stillwater/cast.py from the game's own people.
   Plain script. Loaded only with August's files (levels/later.js). Registers on window.SW:
     SW.cast[id] = {name, art, face}   art: the street sheet, so Actors.draw(c, SW.cast.song.art, ...) works
     SW.sheet(id)                the street sheet of anybody here: 'song' gives 'sw-song'
     SW.live()                   true while August is the month being played (never on the practice page)
     SW.costume                  what Chloe and Daniel wear (made by tools/costume_sw.py): her blue cotton dress, or what she picked
                                 in her wardrobe (Looks slot 'sw'); her red scarf over it on days 1 and 30; a cream apron in the
                                 tea house. Daniel is only here on day 30: beard, patched jacket, two boots that don't match
     SW.heads                    the same for the talk box: painted, six looks each (soft-<name>.png)
     SW.dress(place)             the painter, the noodle cook and the others of the street in this town's clothes, not January's */
(function () {
  'use strict';
  var SW = window.SW = window.SW || {};
  function p(id, name, sheet) { return { name: name, art: 'sw-' + (sheet || id), face: 'sw-' + id }; }   // face: the painted head of the talk screen (tools/draft/stillwater/figures.py)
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
  var ids = Object.keys(SW.cast), HER = ['sw-her', 'sw-her-scarf', 'sw-her-apron', 'sw-her-cream', 'sw-her-green', 'sw-her-shawl', 'sw-her-hat', 'sw-her-boots'];
  // the people of the street: id in the place (people, alive.strangers) -> their own sheet; voice: the talk box shows it too
  var STREET = { painter: 'sw-painter', noodlecook: 'sw-noodlecook', lamplighter: 'sw-lamplighter', neighbour: 'sw-neighbour', teaboy: 'sw-teaboy', a1: 'sw-walk1', a2: 'sw-walk2', a3: 'sw-walk3', a4: 'sw-walk4', a5: 'sw-walk5' };
  if (window.Actors && Actors.world) {
    Actors.world(8, ids.map(SW.sheet).concat(HER, ['sw-him'], Object.keys(STREET).map(function (k) { return STREET[k]; })));
    [['sw-neighbour', 4], ['sw-walk4', 4]].forEach(function (u) { if (Actors.WHO[u[0]]) { Actors.WHO[u[0]].up = u[1]; } });
  }
  function save() { return window.ET && ET.S && ET.S(); }
  function day() { var S = save(); return S ? +S.day || 1 : 0; }
  function picked() { return window.Looks && Looks.WORLDS.indexOf('sw') >= 0 ? Looks.costume(save(), 'sw') : 'sw-her'; }
  SW.costume = {};
  Object.defineProperty(SW.costume, 'her', { enumerable: true, get: function () {
    var d = day(), k = d ? picked() : 'sw-her'; if (k !== 'sw-her') { return k; }
    return d === 1 || d === 30 ? 'sw-her-scarf' : window.ET && ET.G && ET.G.scene === 'teahouse' ? 'sw-her-apron' : k;
  } });
  Object.defineProperty(SW.costume, 'him', { enumerable: true, get: function () { return day() === 30 ? 'sw-him' : ''; } });
  SW.heads = {}; SW.looks = ['her', 'bf'];
  Object.defineProperty(SW.heads, 'her', { enumerable: true, get: function () { var k = SW.costume.her; return /-(scarf|cream|green|shawl)$/.test(k) ? k : 'sw-her'; } });
  Object.defineProperty(SW.heads, 'bf', { enumerable: true, get: function () { return SW.costume.him; } });
  // The place's people name January's sheets and voices: the same people, dressed for this town, and their faces with them.
  SW.dress = function (place) {
    if (!place || place.dressed8) { return; } place.dressed8 = true;
    place.people.forEach(function (q, i) {
      var art = STREET[q.id]; if (!art) { return; }
      var d = Object.getOwnPropertyDescriptors(q); d.who = { value: art, enumerable: true, writable: true, configurable: true }; place.people[i] = Object.create(Object.getPrototypeOf(q), d);
      var C = window.Speaker && Speaker.CAST, v = q.voice, old = C && C[v];
      if (C && v && v !== 'nar') { Object.defineProperty(C, v, { configurable: true, enumerable: true, get: function () { return SW.live() ? { name: q.name, art: art, face: art } : old; }, set: function (n) { old = n; } }); }
    });
    // Daniel, on day 30 from the moment his boat is in (calldaniel.js): by the door she goes to next
    var here = function () {
      var s = save(); if (!s || +s.day !== 30 || !s.arrived8 || s.phase !== 'tasks' || !SW.live()) { return null; }
      var q = window.ET && ET.quest && ET.quest(), id = q && (q.stop || q.target), b = place.B.filter(function (x) { return x.id === id; })[0]; return b ? [b.dx + 2, b.dy + (id === 'station' ? 0 : 1)] : null;   // (a tree hides the lower tile there)
    };
    place.people.push(Object.defineProperties({ id: 'daniel8', name: 'Daniel', voice: 'bf', who: 'sw-him', dir: 'left', when: function () { return !!here(); }, say: ["Don't look at my boots. They aren't friends yet.", 'I can smell noodles. Real noodles!', 'Everybody here knows my name. How?'] },
      { x: { enumerable: true, get: function () { return (here() || [-99])[0]; } }, y: { enumerable: true, get: function () { return (here() || [0, -99])[1]; } } }));
    ((place.alive || {}).strangers || []).forEach(function (q) { if (STREET[q.id]) { q.art = STREET[q.id]; } });
  };
  var CAST = window.Speaker && Speaker.CAST;
  if (CAST) { ids.forEach(function (id) { if (!CAST[id] || (SW.live() && id === 'song')) { CAST[id] = { name: SW.cast[id].name, art: SW.cast[id].art, face: SW.cast[id].face }; } }); }
})();

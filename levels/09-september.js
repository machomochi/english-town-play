/* September: "Yesterday" (plans/09-september/story.md). Kite Hill, 2003: the town Chloe comes from, when she was six.
   30 days. Who is who, ids and file names:
   plans/09-september/build-notes.md. Closed (ready: false) until its month is built; open it for building with ?month=9.
   It only registers the month (Levels.add): nothing here changes DATA until September is the live month. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var G = ['listen', 'match', 'catch', 'spell'];
  function place(o) { return Object.assign({ icon: 'shop', words: [], games: G.slice(), talk: [] }, o); }
  var SHOPS = {
    market:    place({ own: true, name: 'THE STALL', title: "Dad and Mum's stall", npc: 'Mum', voice: 'khmum', art: 'nurse', go: "Go to Dad and Mum's stall on Market Street.", goPic: '', goWord: 'market' }),
    clinic:    place({ own: true, name: 'CLINIC', title: 'The clinic', npc: 'Nurse Fang', voice: 'khfang', art: 'nurse', go: 'Go to the clinic, past the tofu shop.', goPic: '', goWord: 'doctor' }),
    khhalt:    place({ name: 'THE HALT', title: 'The train stop', icon: 'house', npc: 'The Conductor', voice: 'khcond', art: 'driver', go: 'Go to the halt, at the end of the line.', goPic: '', goWord: 'train' }),
    khnoodle:  place({ name: 'NOODLE SHOP', title: 'The noodle shop', npc: 'Noodle man', voice: 'khnoodle', art: 'waiter', go: 'Go to the noodle shop by the square.', goPic: '', goWord: 'noodles' }),
    khhill:    place({ name: 'THE HILL', title: 'The hill', icon: 'house', npc: 'Dad', voice: 'khdad', art: 'office-man', go: 'Go up the hill behind the orange trees.', goPic: '', goWord: 'kite' }),
    khstep:    place({ name: 'THE STEP', title: 'The step', icon: 'house', npc: 'Dad', voice: 'khdad', art: 'office-man', go: 'Go to the step on Family Lane. It is story time.', goPic: '', goWord: 'story' }),
    khorchard: place({ name: 'ORANGE ORCHARD', title: 'The orange orchard', icon: 'house', npc: 'Orange farmer', voice: 'khfarmer', art: 'jo', go: 'Go to the orange orchard. Turn left at the school.', goPic: '', goWord: 'orange' }),
    khschool:  place({ name: 'THE SCHOOL', title: 'The school', icon: 'house', npc: 'Teacher Chen', voice: 'khchen', art: 'student', go: 'Go to the school by the stream.', goPic: '', goWord: 'teacher' }),
    khsquare:  place({ name: 'THE SQUARE', title: 'The old square', icon: 'house', npc: 'Auntie Egg', voice: 'khegg', art: 'may', go: 'Go to the square with the big tree.', goPic: '', goWord: 'party' })
  };
  // Granny Tao's inn is home this month (a building with the id 'home' in game/places/kite-hill.js)
  var PLAN = ('khhalt home khnoodle/home clinic khnoodle/market home/market clinic/market khhill/market khstep home/market home/market clinic khstep/khorchard market/home market khhill/' +
    'khschool market khstep/market khsquare home/market clinic/market khhill khstep/market khnoodle home/market khsquare khstep/khorchard market home/khhill clinic/home market khstep/home market clinic/' +
    'market khnoodle home/khhill home/home/market khhill khstep/market khstep home/khsquare market home/market clinic home/market khstep/khhill khorchard khnoodle/home market khhalt').split('/').map(function (d) { return d.split(' '); });
  Levels.add(9, {
    name: 'September', story: 'Yesterday', place: 'kite-hill', home: 'kite-hill', weekday1: 1,   // day 1 is a Monday, so the school visit on day 11 is a Thursday
    shops: SHOPS, plan: PLAN, gift: { day: 30, shop: 'khhalt' },
    level: { places: ['kite-hill'] },
    ready: false
  });
})();

/* November: "A room for two" (plans/11-november/story.md). The Crossing, a grand hotel in the snow where every railway
   line ends. 30 days. Closed (ready: false) until its month is built; open it for building with ?month=11.
   It only registers the month (Levels.add): nothing here changes DATA until November is the live month. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  Levels.add(11, { name: 'November', story: 'A room for two', place: 'the-crossing', home: 'the-crossing', weekday1: 1, shops: {}, plan: [], level: { places: ['the-crossing'] }, ready: false });
})();

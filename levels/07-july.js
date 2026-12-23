/* July: "Soon" (plans/07-july/story.md). Sunny Island, an island outside time where it rains every day at three and the
   ferry is coming "soon". 30 days. Closed (ready: false) until its month is built; open it for building with ?month=7.
   It only registers the month (Levels.add): nothing here changes DATA until July is the live month. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  Levels.add(7, { name: 'July', story: 'Soon', place: 'sunny-island', home: 'sunny-island', shops: {}, plan: [], level: { places: ['sunny-island'] }, ready: false });
})();

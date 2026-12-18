/* Snippets (Daniel, 18 Dec: "make sure the snippets pop up after every mission accomplished. This snippet only happens
   once after the job is complete"; plans/snippets-plan.md). A snippet is a painted moment from her day with one short
   line, in English with its Chinese under it, like the framed photo by her bed. Each one plays once, right after she
   finishes a job (a visit) at its place, and never again.

   The table: D.SNIPPETS in the month's level file ({ month, list: [{ id, at, from }] }; at = a D.SHOPS id, from = not
   before this day, soon = its painting is not made yet: skipped, nothing loaded). The words: curriculum/lines.csv rows with shop 'story' and an id starting snip- (Story.text), the
   Chinese in curriculum/goals-zh.csv. The paintings: assets/snippets/<id>.jpg. A snippet whose painting has not loaded
   (or is not made yet) is skipped and stays unseen, so it plays after a later job there once the painting exists.
   Shown by Story.play (ui/parts/story.js) in the photo's layout: the painting, the line read aloud, Close.

   window.Snippets
     after(placeId)  js/main.js visit(), after "Bye! See you!": plays the place's first unseen snippet that is due -> Promise
     due(placeId)    that snippet's id, or '' (checks, the helper menu)
     play(id)        shows one whatever was seen (checks, the diary) -> Promise
   Saves: S.snips = { <id>: 1 } (added here when missing). Plain script, offline, no emoji, textContent only (story.js).
   Load after ui/parts/story.js. */
(function () {
  'use strict';
  var SN = {};
  window.Snippets = SN;
  function D() { return window.DATA || {}; }
  function month() { return (D().LEVEL && D().LEVEL.month) || 1; }
  function table() { var t = D().SNIPPETS; return t && (t.month || 1) === month() && Array.isArray(t.list) ? t.list.filter(function (x) { return x && x.id && !x.soon; }) : []; }
  function S() { try { return window.ET && ET.S ? ET.S() : null; } catch (e) { return null; } }
  function save() { try { if (window.ET && ET.save) { ET.save(); } } catch (e) {} }
  function seen(s) { if (!s.snips || typeof s.snips !== 'object' || Array.isArray(s.snips)) { s.snips = {}; } return s.snips; }

  SN.src = function (id) { return 'assets/snippets/' + id + '.jpg'; };
  // the paintings start loading with the game, so the one she needs is ready when a job ends
  var IMG = {};
  function img(id) {
    if (!IMG[id]) { try { var im = new Image(); im.src = SN.src(id); IMG[id] = im; } catch (e) { IMG[id] = null; } }
    return IMG[id];
  }
  function ready(id) { var im = img(id); return !!(im && im.complete && im.naturalWidth); }
  function loaded(id) {   // waits a moment for a painting still on its way (the phone copy streams its files)
    var im = img(id); if (!im) { return Promise.resolve(false); }
    if (im.complete) { return Promise.resolve(!!im.naturalWidth); }
    return new Promise(function (res) {
      var t = setTimeout(function () { res(false); }, 1500);
      im.addEventListener('load', function () { clearTimeout(t); res(true); });
      im.addEventListener('error', function () { clearTimeout(t); res(false); });
    });
  }
  try { table().forEach(function (r) { img(r.id); }); } catch (e) {}

  SN.due = function (place) {
    var s = S(); if (!s || !place) { return ''; }
    var day = +s.day || 1, have = seen(s);
    var r = table().filter(function (x) { return x.at === place && !have[x.id] && day >= (+x.from || 1) && window.Story && Story.text(x.id); })[0];
    return r ? r.id : '';
  };
  SN.play = function (id) {
    if (!id || !window.Story || !Story.play) { return Promise.resolve(false); }
    return loaded(id).then(function (ok) { return ok ? Story.play(id, { art: SN.src(id) }) : false; });
  };
  SN.after = function (place) {
    var id = SN.due(place); if (!id) { return Promise.resolve(false); }
    return SN.play(id).then(function (shown) {
      if (shown) { var s = S(); if (s) { seen(s)[id] = 1; save(); } }
      return shown;
    }).catch(function () { return false; });
  };
  SN.ready = ready;
})();

/* EnglishTown: the later months' own files, loaded only when they are wanted, so January and February start as fast
   as before while ten more months are being built. Plain script; it writes ordinary <script src> tags while the page
   loads, so it works from file:// like everything else.

   A month's files load when
     - the page asks for that month (?month=11, builders), or
     - her save is in that month or the one before it (so the switch to the next month finds it), and the month is open to her
       (LAST below): a closed month's files are not in the phone's download, so asking for them would hold up every start, or
     - this is the mini-game practice page (?practice=1): then every month's files load, so every game is in the list.

   Every month's lines, Chinese and recordings (levels/lines-NN.js, levels/goals-zh-NN.js, js/voice-manifest-NN.js) come the
   same way, without being listed.

   SHARED: her bag from March on (life/bag.js), once, before the first of those months.

   One block per month below, paths from game/, in load order (kit first, then places, games, jobs, the level file last).
   A month whose files have their own tags in index.html (February) needs nothing here.
   Change only your own month's block, so two threads' pushes don't clash. The voice list finds the games and jobs named here
   by itself (tools/minigame-lines.js, world-lines.js; a game still needs its allLines).
   Place in index.html: after jobs/ and life/, before alive.js and main.js. */
(function () {
  'use strict';
  var LAST = 4;   // the last month open to her (ready: true in its level file): opening a month changes both. checks/months.js compares them
  var FILES = {
    /* March: the film on Central Square (the square itself, its jobs and the level file have their own tags in index.html) */
    3: ['places/central-square-rooms.js', 'places/film-people.js', 'places/film-set.js', 'minigames/runlines.js', 'minigames/clapper.js', 'minigames/extras.js', 'minigames/still.js',
      'jobs/film-set.js', 'life/march-popups.js', 'ui/parts/story-march.js'],
    /* April: Chang'an */
    4: ['places/changan-cast.js', 'places/changan-kinds.js', 'places/changan-props.js', 'places/changan.js', 'minigames/offscript.js', 'minigames/number3.js', 'minigames/drumrun.js',
      'jobs/changan.js', 'life/changan.js', 'ui/parts/story-april.js', 'levels/04-april.js'],
    /* May: Bianjing */
    5: ['levels/words-05.js', 'places/bianjing-art.js', 'places/bianjing.js', 'places/bianjing-rooms.js', 'minigames/tongue.js', 'minigames/tabletalk.js', 'minigames/andthen.js', 'minigames/threesongs.js',
      'minigames/bronzemirror.js', 'minigames/forhim.js', 'minigames/canyou.js', 'minigames/oneword.js', 'minigames/teafoam.js', 'minigames/drumsong.js', 'minigames/polebalance.js', 'minigames/dragonboat.js',
      'jobs/bianjing.js', 'life/bianjing.js', 'ui/parts/story-may.js', 'levels/05-may.js'],
    /* June: Shanghai, 1937 */
    6: ['levels/words-06.js', 'places/shanghai-cast.js', 'places/shanghai-art.js', 'places/shanghai-props.js', 'places/shanghai-rooms.js', 'places/shanghai-rooms2.js', 'places/shanghai.js',
      'minigames/witness.js', 'minigames/underbench.js', 'minigames/whichboy.js', 'minigames/pinclue.js', 'minigames/liftgirl.js', 'minigames/lostfound.js', 'minigames/ahfu.js', 'minigames/newbag.js',
      'minigames/ballroom.js', 'minigames/tramrun.js', 'minigames/zongzi.js', 'minigames/neonsign.js', 'jobs/shanghai.js', 'life/shanghai.js', 'ui/parts/story-june.js', 'levels/06-june.js'],
    /* July: Sunny Island */
    7: ['levels/words-07.js', 'places/sunny-island-cast.js', 'places/sunny-island-art.js', 'places/sunny-island-props.js', 'places/sunny-island-rooms.js', 'places/sunny-island.js', 'minigames/anything.js', 'minigames/traycheck.js', 'minigames/devbench.js', 'minigames/weatherboard.js', 'minigames/kencam.js',
      'minigames/slipwall.js', 'minigames/remember.js', 'minigames/shells.js', 'minigames/crabs.js', 'minigames/sandcastle.js', 'jobs/sunny-island.js', 'life/sunny-island.js', 'ui/parts/story-july.js', 'levels/07-july.js'],
    /* August: Stillwater (minigames/timekit.js is the month's shared clock, dates and people; plans/08-august/build.md) */
    8: ['levels/words-08.js', 'places/stillwater-cast.js', 'places/stillwater-art.js', 'places/stillwater-rooms.js', 'places/stillwater.js', 'minigames/timekit.js', 'minigames/setclock.js', 'minigames/timetable.js',
      'minigames/towncal.js', 'minigames/holdline.js', 'minigames/badline.js', 'minigames/weddingday.js', 'minigames/windclock.js', 'minigames/teapick.js', 'minigames/skipstone.js', 'minigames/lamplight.js', 'minigames/latesw.js',
      'jobs/stillwater.js', 'life/stillwater.js', 'ui/parts/calldaniel.js', 'ui/parts/story-august.js', 'levels/08-august.js'],
    /* September: Kite Hill */
    9: ['levels/words-09.js', 'places/kite-hill-cast.js', 'places/kite-hill-art.js', 'places/kite-hill-props.js', 'places/kite-hill-rooms.js', 'places/kite-hill.js', 'minigames/mydiary.js', 'minigames/stallday.js', 'minigames/whathappened.js', 'minigames/stepstory.js', 'minigames/kiteshop.js', 'minigames/thennow.js', 'minigames/bells.js',
      'minigames/toporanges.js', 'minigames/bicycle.js', 'minigames/marbles.js', 'minigames/kite-kh.js', 'jobs/kite-hill.js', 'life/kite-hill.js', 'life/kite-hill-popups.js', 'ui/parts/story-september.js', 'levels/09-september.js'],
    /* October: Ying */
    10: ['levels/words-10.js', 'places/ying-cast.js', 'places/ying-kit.js', 'places/ying.js', 'places/ying-rooms.js', 'minigames/kingasks.js', 'minigames/robefit.js', 'minigames/bellsear.js', 'minigames/weighs.js', 'minigames/tomorrow.js',
      'minigames/findman.js', 'minigames/stableround.js', 'minigames/lacquer.js', 'minigames/loadboats.js', 'minigames/chariotrace.js', 'minigames/archery.js', 'minigames/polishing.js',
      'jobs/ying.js', 'life/ying.js', 'life/ying-more.js', 'ui/parts/story-october.js', 'levels/10-october.js'],
    /* November: The Crossing */
    11: ['levels/words-11.js', 'places/the-crossing-kit.js', 'places/the-crossing-props-a.js', 'places/the-crossing-props-b.js', 'places/the-crossing-props-c.js', 'places/the-crossing-people.js', 'places/the-crossing.js', 'places/the-crossing-rooms.js',
      'minigames/guestform.js', 'minigames/exchange.js', 'minigames/apptbook.js', 'minigames/patscounter.js', 'minigames/whosetrunk.js', 'minigames/switchboard.js', 'minigames/roomservice.js',
      'minigames/snowtargets.js', 'minigames/cartdash.js', 'minigames/nightdance.js', 'minigames/poetboard.js', 'jobs/the-crossing.js', 'life/the-crossing.js', 'ui/parts/story-november.js', 'levels/11-november.js'],
    /* December: Old Street in the snow */
    12: ['levels/words-12.js', 'places/snow-cast.js', 'places/old-street-snow.js', 'places/snow.js', 'minigames/freetalk.js', 'formats/talk.js', 'minigames/longtalk-data.js', 'minigames/longtalk.js', 'minigames/meiday.js', 'minigames/secret.js',
      'minigames/wrapit.js', 'minigames/album.js', 'minigames/message.js', 'minigames/fixwish.js', 'minigames/snowball.js', 'minigames/snowman.js', 'minigames/dadskite.js', 'minigames/fireworks.js',
      'jobs/december.js', 'life/december.js', 'life/keepsakes.js', 'ui/parts/story-december.js', 'ui/parts/lastpage.js', 'levels/12-december-evenings.js', 'levels/12-december.js']
  };
  function want(n) {
    var q = location.search, m = /[?&]month=(\d+)/.exec(q);
    if (/[?&]practice=1(&|$)/.test(q)) { return true; }
    if (m) { return +m[1] === n; }
    try { var s = JSON.parse(localStorage.getItem('englishtown.save.v1') || 'null'); return !!s && n > 2 && n <= LAST && n <= (+s.month || 1) + 1; } catch (e) { return false; }
  }
  // the phone copy adds ?v=<build> to index.html's own tags (checks/publish-phone.sh): the same one goes on these
  var me = document.currentScript && document.currentScript.getAttribute('src') || '', v = (/\?.*$/.exec(me) || [''])[0];
  FILES[3] = FILES[3] || [];   // March's own files have their tags in index.html; its lines, Chinese and recordings come from here
  function load(list) { list.forEach(function (f) { document.write('<script src="' + f + v + '" onerror="void 0"><\/script>'); }); }
  var SHARED = ['life/bag-things.js', 'life/bag.js', 'ui/parts/bag-year.js'], wanted = Object.keys(FILES).filter(function (n) { return want(+n); });
  if (wanted.length) { load(SHARED); }
  // ?month=12 (checks, Daniel's month picker) loads one month: the words of the months before it come along, as they do in her own game
  var only = /[?&]month=(\d+)/.exec(location.search);
  if (only && +only[1] > 5 && !/[?&]practice=1(&|$)/.test(location.search)) { for (var k = 5, ws = []; k < +only[1] && k < 13; k++) { ws.push('levels/words-' + (k < 10 ? '0' : '') + k + '.js'); } load(ws); }
  // ... and their recordings: a line that March and April share is on March's list only, so a month opened alone spoke it in the robot voice
  if (only && +only[1] > 3 && !/[?&]practice=1(&|$)/.test(location.search)) { for (var j = 3, vs = []; j < +only[1] && j < 13; j++) { vs.push('js/voice-manifest-' + (j < 10 ? '0' : '') + j + '.js'); } load(vs); }
  wanted.forEach(function (n) {
    var nn = (n < 10 ? '0' : '') + n;
    // each month's own lines, Chinese and recordings first (built files; nobody lists them by hand)
    load(['levels/lines-' + nn + '.js', 'levels/goals-zh-' + nn + '.js', 'js/voice-manifest-' + nn + '.js'].concat(FILES[n]));
  });
  window.LATER_LAST = LAST;
  window.LATER = FILES;   // for the checks
})();

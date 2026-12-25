/* EnglishTown: September's jobs and fun breaks (Kite Hill; plans/09-september/mini-games.md, "Where each game comes up").
   Each one opens on its own day and only when its game is loaded: until then the place, person or spot is as if it had no job
   (a getter, as in jobs/sunny-island.js). Two jobs at one door take turns: the one she did less today asks first.
   Paid: the clinic, the stall, the kite yard and the school bells (toward the photograph and the rent). For herself, no pay: the
   diary, the stories on the step and Granny Tao's old photos. Three fun breaks and the kite join breaks.js.
   The step by day is Chloe alone, remembering last night's story: her family sits there only in the evening, and jobs rest then.
   The kite opens on day 24: on day 22 her father hands her the string for the first time, and nothing may do that before him.
   Data and small wiring only. */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'kite-hill', M = 9, FROM = {}, AT = {};
  function S() { return window.ET && ET.S && ET.S(); }
  function has(g) { return !!(window.MiniGames && MiniGames.has && MiniGames.has(g)); }
  function open(j) {
    var s = S(), m = s ? (s.month | 0) || 1 : 0;
    if (window.Levels && Levels.live && s) { m = Levels.live(); }
    return !!s && has(j.game) && (m > M || (m === M && (s.day | 0) >= FROM[j.id]));
  }
  // the thing in the place file that offers the work: its job is asked for by the day
  function gate(kind, id, jobs) {
    var pl = window.Places && Places.get(P); if (!pl) { return; }
    var list = kind === 'building' ? pl.B : kind === 'person' ? pl.people : pl.spots, q = list.filter(function (x) { return x.id === id; })[0];
    if (!q) { return; }
    function now() {
      var o = jobs.filter(open); if (!o.length) { return undefined; }
      return o.slice().sort(function (a, b) { return Jobs.state(a.id).today - Jobs.state(b.id).today; })[0].id;
    }
    try {
      delete q.job; Object.defineProperty(q, 'job', { configurable: true, enumerable: true, get: now, set: function () {} });
      if (kind === 'spot') {
        var act = function () { return Jobs.offer(now()); };
        delete q.act; Object.defineProperty(q, 'act', { configurable: true, enumerable: true, get: function () { return now() ? act : 1; }, set: function () {} });   // until its day the spot keeps its own small line
      }
    } catch (e) { /* the place stays without the job */ }
  }
  function job(day, at, o) {
    o = Object.assign({ place: P, month: M, day: day }, o); FROM[o.id] = day; o.at = at;
    Jobs.add(o);
    [].concat(at).forEach(function (a) { var k = Object.keys(a)[0], key = k + ':' + a[k]; (AT[key] = AT[key] || []).push(o); });
  }

  // ---------- paid shifts ----------
  job(4, { building: 'clinic' }, { id: 'kh-clinic', title: "The nurse's helper", boss: 'Nurse Fang', voice: 'khfang', game: 'whathappened', unit: ['question', 'questions'],
    words: ['fell', 'cut', 'hurt', 'did', 'happen', 'already'],
    offer: "The bench is full. Can you ask them what happened? Slowly. They're not clever today.", later: 'Then I ask. My tea can wait.' });
  job(7, { building: 'market' }, { id: 'kh-stall', title: 'Stall Day', boss: 'Mum', voice: 'khmum', game: 'stallday', unit: ['customer', 'customers'],
    words: ['bought', 'ate', 'took', 'did', 'yesterday', 'ago'],
    offer: 'Everybody is here today, and he is telling jokes again. Can you help me, Miss?', later: 'All right. Another time, then. Fourteen, fifteen.' });
  job(10, { spot: 'khyard' }, { id: 'kh-kites', title: 'Kite Workshop', boss: 'Dad', voice: 'khdad', game: 'kiteshop', unit: ['step', 'steps'],
    words: ['cut', 'paint', 'string', 'made', 'then', 'already'],
    offer: 'We sold the last kite this morning, Miss! Do you have two hands? I only have two, too.', later: "Then I'll use my feet." });
  job(11, { building: 'khschool' }, { id: 'kh-bells', title: 'The Three Bells', boss: 'Teacher Chen', voice: 'khchen', game: 'bells', unit: ['word', 'words'],
    words: ['walk', 'play', 'want', 'did'],
    offer: 'You brought a lunch, and now they all want Big Sister. Can you ring the bells for us?', later: "Come after school. The bells don't go anywhere." });

  // ---------- for herself: no pay ----------
  job(2, { building: 'home' }, { id: 'kh-diary', pay: false, title: 'The Diary', boss: 'Granny Tao', voice: 'khtao', game: 'mydiary',
    words: ['was', 'were', 'went', 'had', 'saw'], offer: 'Your candle was on all night. Did you write about yesterday?', yes: "Not yet. I'll do it now.", no: 'I was too tired.', later: 'Then blow out my candle next time.' });
  job(7, { spot: 'khstep' }, { id: 'kh-story', pay: false, title: 'The Story on the Step', boss: 'Chloe', voice: 'nar', game: 'stepstory',
    words: ['went', 'saw', 'took', 'said', 'told', 'heard'], offer: 'He told a story here last night. Can I still remember it?', yes: 'Yes. I heard every word.', no: 'Not now.', later: 'The step is still warm. I can come back.' });
  job(14, { building: 'home' }, { id: 'kh-photos', pay: false, title: 'Then and Now', boss: 'Granny Tao', voice: 'khtao', game: 'thennow',
    words: ['was', 'were', 'ago', 'old', 'new'], offer: 'I found my old photos under the bed. Do you want to see one?', yes: 'Yes, please!', no: 'Maybe later.', later: 'They can wait. They are very old.' });

  // ---------- fun breaks: no English in the way, a stamp and a best score ----------
  if (window.Breaks && Breaks.list) {
    [{ id: 'kh-oranges', game: 'toporanges', day: 9, spot: { id: 'oranges' }, title: 'The Top Oranges', boss: 'Orange farmer', voice: 'khfarmer',
        offer: 'The sweet ones are at the top, and my ladder is short. Can you help me?', later: 'They waited all summer. They can wait for you.' },
      { id: 'kh-bicycle', game: 'bicycle', day: 13, spot: { id: 'door-khbike' }, title: 'Two on a Bicycle', boss: 'The bicycle boy', voice: 'khkid1',
        offer: "The kite man's bicycle is ready! I fixed the bell. I didn't fix the brakes. Do you want to ride it?", yes: 'Yes! Where are the oranges?', later: 'Okay. It is not going anywhere. I hope.' },
      { id: 'kh-marbles', game: 'marbles', day: 16, spot: { id: 'bigtree' }, title: 'Marbles', boss: 'Little Chloe', voice: 'khgirl',
        offer: "Do you want to play marbles, Big Sister? I'm the best in town! Lao Yi sat on the second best.", later: 'You are scared of me. It is okay.' },
      { id: 'kh-kite', game: 'kitehill', day: 24, spot: { id: 'kiterun' }, title: 'Kite Flying', boss: 'Dad', voice: 'khdad',
        offer: 'You held it well, Miss. Do you want to fly it again? The wind came early today.', yes: 'Yes, please!', later: 'All right. The wind is free every day.' }
    ].forEach(function (r) { if (!Breaks.list.some(function (x) { return x.id === r.id; })) { Breaks.list.push(Object.assign({ place: P, month: M, early: true }, r)); } });
    if (Breaks.attach) { Breaks.attach(); }
  }
  Object.keys(AT).forEach(function (k) { var i = k.indexOf(':'); gate(k.slice(0, i), k.slice(i + 1), AT[k]); });
})();

/* EnglishTown: June's jobs and fun breaks (Shanghai, 1937; plans/06-june/mini-games.md). Each learning game is a job at a
   place she knows, so it is offered there and shows on the practice page under June. The case games pay a small coin;
   the lift, the lost property desk and the rickshaw are paid shifts toward the steamer tickets. Data only: the shift
   engine is jobs.js, the fun breaks' is breaks.js (June's rows are added to its list here, in June's own file). */
(function () {
  'use strict';
  if (!window.Jobs) { return; }
  var P = 'shanghai', M = 6;
  function job(o) { Jobs.add(Object.assign({ place: P, month: M }, o)); }
  // ---------- on the case ----------
  job({ id: 'sh-witness', at: { person: 'shtony' }, title: 'Ask the Witness', boss: 'Tony', voice: 'shtony', game: 'witness', unit: ['clue', 'clues'],
    words: ['what', 'who', 'when', 'which', 'how', 'why', 'where'], offer: 'I see everybody at this station, miss. What do you want to know?', later: "I'm here all day. Come back any time." });
  job({ id: 'sh-underbench', at: { spot: 'bench' }, title: 'Under the Bench', boss: 'Mr Gu', voice: 'shgu', game: 'underbench', unit: ['find', 'finds'],
    words: ['in', 'on', 'at', 'under', 'behind', 'nextto', 'infrontof', 'between', 'opposite'], offer: 'People drop things in this hall every day. Shall we look together?', later: 'Another time, then. The hall is not going anywhere.' });
  job({ id: 'sh-whichboy', at: { building: 'news' }, title: 'Which Boy?', boss: 'Mr Ding', voice: 'shding', game: 'whichboy', unit: ['boy', 'boys'],
    words: ['which', 'person', 'small', 'tall'], offer: "There are a lot of boys on those steps. I know which one you want. Ask me about him!", later: "They're here every day. So am I." });
  job({ id: 'sh-pinclue', at: { building: 'home' }, title: 'The case board', boss: 'Daniel', voice: 'bf', game: 'pinclue', unit: ['clue', 'clues'],
    words: ['what', 'who', 'when', 'which', 'how', 'why', 'where'], offer: "I have your notebook here. Shall I read it to you, and you pin it up?", later: 'Okay. The wall can wait.' });
  // ---------- paid shifts ----------
  job({ id: 'sh-lift', at: { person: 'shpearl' }, title: 'Lift girl', boss: 'Pearl', voice: 'shpearl', game: 'liftgirl', unit: ['shopper', 'shoppers'],
    words: ['floor', 'lift', 'some', 'any', 'soap', 'towel', 'toothbrush', 'toothpaste', 'shampoo'], offer: "I'm so hungry! Can you drive the lift while I eat my noodles?", later: "That's all right. I'll eat later." });
  job({ id: 'sh-lostfound', at: { building: 'sun' }, title: 'Lost and Found', boss: 'Mr Ma', voice: 'shma', game: 'lostfound', unit: ['person', 'people'],
    words: ['another', 'different', 'same', 'box', 'paper', 'pen', 'towel', 'lost'], offer: 'Three people are waiting at the desk, and they have all lost something. Can you help them?', later: 'Of course. Have a rest first.' });
  job({ id: 'sh-ahfu', at: { building: 'taxi' }, title: 'Tell Ah Fu the Way', boss: 'Ah Fu', voice: 'shahfu', game: 'ahfu', unit: ['ride', 'rides'],
    words: ['take', 'driver', 'address', 'corner', 'opposite', 'nextto', 'infrontof', 'between', 'find', 'show'], offer: "I can pull, but I can't read a map. You read it, and tell me the way. Yes?", later: "Good. My legs say thank you." });
  // ---------- her own shopping: she keeps the change ----------
  job({ id: 'sh-newbag', at: { person: 'shclerk' }, pay: false, title: 'Fill the New Bag', boss: 'The shop girl', voice: 'shclerk', game: 'newbag',
    words: ['soap', 'towel', 'toothbrush', 'toothpaste', 'shampoo', 'tissue', 'charger', 'pen', 'paper', 'snack', 'any', 'another', 'different', 'same', 'cost', 'get'], offer: 'Good afternoon, miss! Did you lose your bag? Do you want to buy some new things?', yes: 'Yes, please!', no: 'Not today, thank you.' });
  // ---------- fun breaks: no English in the way, a stamp and a best score ----------
  if (window.Breaks && Breaks.list) {
    [{ id: 'sh-ballroom', game: 'ballroom', day: 17, spot: { id: 'dancefloor' }, title: 'Ballroom Steps', boss: 'Mr Bao', voice: 'shbao',
        offer: "The floor is empty and the band is bored. Do you want to dance?" },
      { id: 'sh-tramrun', game: 'tramrun', day: 11, spot: { id: 'tramstop' }, title: 'Catch the Tram', boss: 'The conductor', voice: 'shtram',
        offer: "You missed it, miss! It's slow on the corner. Can you run?" },
      { id: 'sh-zongzi', game: 'zongzi', day: 13, spot: { id: 'zhoutable' }, title: 'Wrap the Rice Dumplings', boss: 'Mrs Zhou', voice: 'shzhou',
        offer: "Sit down, wash your hands, and wrap with me. My hands are fast. How are yours?" },
      { id: 'sh-neonsign', game: 'neonsign', day: 15, spot: { id: 'roofdoor' }, title: 'Fix the Neon Sign', boss: 'Mr Ma', voice: 'shma',
        offer: "The big sign on the roof is dark, and it's nearly evening. Do you want to try to fix it?" }
    ].forEach(function (r) { if (!Breaks.list.some(function (x) { return x.id === r.id; })) { Breaks.list.push(Object.assign({ place: P, month: M }, r)); } });
    if (Breaks.attach) { Breaks.attach(); }
  }
})();

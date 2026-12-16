/* January: 200 words over 25 days (plans/vocabulary-plan.md, chosen by Daniel on 15 December).
   Loads after js/data.js and before levels/words.js (which fills each place's words from curriculum/words.csv).
   Adds two lesson places, Home (him, in her room) and Street (Lily, a neighbour, outside), and replaces the
   12-day plan with 25 days. The words each place teaches, and their order, come only from curriculum/. */
(function () {
  'use strict';
  var D = window.DATA; if (!D) { return; }
  var him = (window.CONFIG && CONFIG.boyfriendName) || 'HIM';
  var TH = /thank/i, HI = /\b(hello|hi|hey|good morning)\b/i, BYE = /\b(bye|goodbye|see you)\b/i;

  D.SHOPS.home = {
    name: 'HOME', npc: him, voice: 'bf', go: 'Go home. He is waiting for you.', goPic: '🏠', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to him', pic: '🙋', re: HI, ask: "Hey, you're back! How was your day?", ok: 'I missed you!', hint: 'Hello!', no: ["Bye!","Good night!"] },
      { id: 'want', label: 'Ask him for your phone', pic: '📱', re: /\b(phone|book|key|photo|clock)s?(?![a-z])/i, ask: 'What are you looking for?', ok: 'Here it is!', hint: 'My phone, please.', needs: 'phone', no: ["Me phone, please.","I phone, please.","Mine phone, please."] },
      { id: 'love', label: 'Tell him you love him', pic: '❤️', re: /\blove\b/i, ask: 'Come here. You look happy today.', ok: 'I love you too!', hint: 'I love you!', needs: 'love', no: ["I loves you!","Me love you!","I love you too!"] },
      { id: 'thanks', label: 'Thank him', pic: '😊', re: TH, ask: 'I made you some tea.', ok: "You're welcome!", hint: 'Thank you!', needs: 'thankyou', no: ["Thanks you!","Thank for you!","You're welcome!"] },
      { id: 'bye', label: 'Say bye to him', pic: '👋', re: BYE, ask: 'I have to go out for a bit.', ok: 'Bye! See you soon!', hint: 'Bye!', needs: 'bye', no: ["Hello!","Good morning!"] }]
  };
  D.SHOPS.street = {
    name: 'STREET', npc: 'LILY', voice: 'lily', go: 'Go outside. Lily wants to say hi.', goPic: '🌼', words: [],
    games: ['listen', 'match', 'catch', 'spell'],
    talk: [
      { id: 'hi', label: 'Say hello to Lily', pic: '🙋', re: HI, ask: 'Hi, neighbour! Nice to see you!', ok: 'Lovely day, right?', hint: 'Hello!', no: ["Bye!","Good night!"] },
      { id: 'see', label: 'Tell Lily what you can see', pic: '🐱', re: /\b(cat|dog|bird|flower|tree|ball|bike|sun|moon|star|sky|sea|cloud|people)s?(?![a-z])/i, ask: 'Look over there! What can you see?', ok: 'Oh, yes! I see it too!', hint: 'A cat!', needs: 'cat', no: ["An cat!","Cat a!"] },
      { id: 'sky', label: 'Tell Lily about the weather', pic: '☀️', re: /\b(sun|rain|wind|cloud|sunny|rainy|windy|cloudy)s?(?![a-z])/i, ask: "What's the weather like today?", ok: 'Yes, you are right!', hint: 'Sun!', needs: 'sun', no: ["A sun!","The suns!"] },
      { id: 'bye', label: 'Say goodbye to Lily', pic: '👋', re: BYE, ask: 'Okay, I have to go. See you!', ok: 'Bye! See you later!', hint: 'Bye!', needs: 'bye', no: ["Hello!","Good morning!"] }]
  };
  // Lily talks in lessons like the shop people (the speaker, ui/parts/speaker.js), and her mouth moves in the street
  // (js/core/actors.js). Both load after this file, so this waits until the page has loaded every script.
  function cast() {
    if (window.Speaker && Speaker.CAST && !Speaker.CAST.lily) { Speaker.CAST.lily = { name: 'Lily', art: 'passer-lily' }; }
    if (window.Actors) {
      if (Actors.WHO && !Actors.WHO['passer-lily']) { Actors.WHO['passer-lily'] = { walk: 1, talk: 1 }; }
      if (Actors.BY_SHOP && !Actors.BY_SHOP.street) { Actors.BY_SHOP.street = 'passer-lily'; }
    }
  }
  if (typeof document === 'undefined') { /* node (tools/lines.js) */ } else if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', cast); } else { cast(); }

  // Three visits a day; the third one ends with the conversation. Spread out (Daniel, 16 Dec: "I only go to the same
  // store over and over"): no place starts two days running, each day differs from the one before, and every place is
  // the first stop 2 to 4 times. Same number of visits per place as before. Home from day 4, Street from day 9.
  // Lumi is last on day 25 (the red hat).
  D.DAYS = [
    ['cafe', 'bus', 'clinic'], ['mart', 'lumi', 'cafe'], ['clinic', 'bus', 'cafe'], ['lumi', 'mart', 'home'], ['cafe', 'bus', 'clinic'],
    ['home', 'lumi', 'mart'], ['bus', 'clinic', 'cafe'], ['lumi', 'home', 'mart'], ['clinic', 'cafe', 'street'], ['home', 'mart', 'bus'],
    ['street', 'lumi', 'cafe'], ['bus', 'mart', 'home'], ['cafe', 'lumi', 'clinic'], ['home', 'mart', 'street'], ['lumi', 'bus', 'cafe'],
    ['mart', 'clinic', 'home'], ['street', 'lumi', 'cafe'], ['home', 'mart', 'bus'], ['clinic', 'cafe', 'street'], ['lumi', 'bus', 'mart'],
    ['street', 'clinic', 'cafe'], ['bus', 'lumi', 'mart'], ['clinic', 'cafe', 'home'], ['street', 'bus', 'mart'], ['cafe', 'home', 'lumi']];
  D.GIFT = { day: D.DAYS.length, shop: 'lumi' };
  // The level's settings. objectiveLang 'zh': the lesson objective shows in Simplified Chinese after an English
  // "OBJECTIVE:" label (Daniel, 16 Dec: Chinese objectives for the easy early months, English later). The Chinese is in
  // curriculum/goals-zh.csv (built into levels/goals-zh.js). A later month leaves it out, or sets 'en'.
  D.LEVEL = Object.assign({}, D.LEVEL, { month: 1, objectiveLang: 'zh' });

  // Real-life missions: she says it to him, he presses K. One a day.
  D.MISSIONS = D.MISSIONS.slice(0, 12).concat(['Good morning!', 'A cookie, please.', 'I love you!', 'Look! A cat!', 'Ouch! My back!',
    'Wait for me!', 'Come here!', 'The park, please.', 'Pink, please.', 'Look! The moon!', 'More, please.', 'Good night!', 'Thank you! I love you!']);
  // His text when lesson lines have none for the day (the old phone screen in main.js): [what he says, her reply, word id].
  D.TEXTS = D.TEXTS.slice(0, 12).concat([['Good morning! Did you sleep well?', 'Good morning!', 'goodmorning'], ['Do you want a cookie?', 'Yes, please.', 'yes'],
    ['I love you!', 'I love you!', 'love'], ['Look! A cat in the street!', 'Wow!', 'cat'], ['How is your back today?', 'Okay!', 'okay'],
    ['I am at the station. Wait for me?', 'Okay!', 'okay'], ['Dinner is ready. Come home!', 'Okay!', 'okay'], ['Do you want to go to the park?', 'Yes, please.', 'yes'],
    ['Pink or purple?', 'Pink, please.', 'pink'], ['Look at the moon tonight!', 'Wow!', 'moon'], ['Do you want more tea?', 'Yes, please.', 'yes'],
    ['I am so tired. Good night!', 'Good night!', 'goodnight'], ['You did it! January is done!', 'Thank you!', 'thankyou']]);

  /* ---------- which new words a visit teaches ---------- */
  // 3, 3 and 2 new words for the day's first, second and third visit (8 a day). A place that is behind (fewer visits
  // left than its words need) teaches up to 5. Words that come in one sentence of curriculum/lines.csv come together.
  // A word with no picture card yet waits (no emoji on screen); it is taught on a later visit once its card exists.
  function visitsLeft(shop, day, visit) {
    var n = 0;
    D.DAYS.forEach(function (d, i) { d.forEach(function (s, j) { if (s === shop && (i + 1 > day || (i + 1 === day && j >= visit))) { n++; } }); });
    return Math.max(1, n);
  }
  function newWords(shop, S, day, visit) {
    var W = D.WORDS, all = ((D.SHOPS[shop] || {}).words || []).filter(function (w) { return W[w] && !(S.known || {})[w]; });
    var ready = all.filter(function (w) { return W[w].pic !== false; });
    var target = Math.min(5, Math.max(visit < 2 ? 3 : 2, Math.ceil(all.length / visitsLeft(shop, day, visit))));
    var rows = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 1 && r.shop === shop && r.format === 'intro' && r.new; });
    var out = [];
    ready.forEach(function (w) {
      if (out.length >= target || out.indexOf(w) >= 0) { return; }
      var row = rows.filter(function (r) { return r.new.indexOf(w) >= 0 && r.new.every(function (x) { return ready.indexOf(x) >= 0; }); })[0];
      var group = row ? row.new : [w];
      if (out.length && out.length + group.length > target + 1) { return; }
      group.forEach(function (x) { if (out.indexOf(x) < 0) { out.push(x); } });
    });
    return out;
  }
  D.January = { newWords: newWords, visitsLeft: visitsLeft };
})();

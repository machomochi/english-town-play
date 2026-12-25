/* October: "The Woman from Tomorrow" (plans/10-october/story.md, build.md). Ying, the capital of Chu, 599 BC: a king who asks her
   what is bigger and what is best, and Daniel, who sleeps over the horses because of one joke of hers. 30 days. On day 12 he cuts
   the label off and goes to wait on the platform; she works in the city for the fare until day 30. Who is who, the sheets and the
   clothes are in game/places/ying-cast.js, the town in game/places/ying.js.
   Closed (ready: false) until its month is built; open it for building with ?month=10.
   It only registers the month (Levels.add): nothing here changes DATA until October is the live month.
   The words each place teaches come only from curriculum/words.csv (game/levels/words-10.js); the lessons are
   curriculum/lines/10-lessons.csv; why she goes there each day, the mornings, his evenings and the two story screens are
   curriculum/lines/10-story.csv. */
(function () {
  'use strict';
  var D = window.DATA; if (!D || !window.Levels) { return; }
  var YING = window.YING = window.YING || {}, G = ['listen', 'match', 'catch', 'spell'];
  // The new words, by the day and the place that teach them: all 72, each in an intro line of curriculum/lines/10-lessons.csv,
  // and never asked before that visit. The -er words start at the silk (day 2), "the best" in the hall (3), "as soft as" (4),
  // "enough" at the minister's scales (6).
  var TEACH = [[1, 'eastgate', 'wall friendly'], [1, 'hall', 'king court'], [1, 'stables', 'chariot servant'],
    [2, 'silk', 'than soft tight loose'], [2, 'lacquer', 'wood bright'], [2, 'pavilion', 'so rule'],
    [3, 'hall', 'best worst'], [3, 'stables', 'smart lazy'], [3, 'kitchen', 'empty'],
    [4, 'silk', 'comfortable cotton leather pair as'], [4, 'eastgate', 'polite rude'], [4, 'foundry', 'bronze loud high low'],
    [5, 'pavilion', 'rich poor'], [5, 'hall', 'important boring interesting'],
    [6, 'minister', 'enough quite'], [6, 'stables', 'care'], [6, 'silk', 'most less piece'],
    [7, 'lacquer', 'wide narrow special'], [7, 'foundry', 'hard weak'], [8, 'hall', 'modern popular famous'], [8, 'pavilion', 'ever'],
    [9, 'foundry', 'round square'], [9, 'silk', 'prefer'], [9, 'eastgate', 'curly'], [10, 'minister', 'almost easy difficult'], [10, 'port', 'great'],
    [11, 'pavilion', 'peace matter'], [11, 'lacquer', 'simple perfect plastic'], [11, 'hall', 'dangerous war'], [12, 'hall', 'terrible'],
    [13, 'minister', 'wise'], [14, 'pavilion', 'whole'], [14, 'jade', 'jade compare choose'], [16, 'jade', 'promise']];
  var MW = (D.MONTH_WORDS || {})[10], DAY = {}, AT = {}, ORDER = {};
  TEACH.forEach(function (t) { t[2].split(' ').forEach(function (w) { DAY[w] = t[0]; AT[w] = t[1]; (ORDER[t[1]] = ORDER[t[1]] || []).push(w); }); });
  if (MW && MW.order) {
    // a word added to the curriculum later is still taught: at its own place, on that place's next visit
    Object.keys(MW.order).forEach(function (s) { MW.order[s].forEach(function (w) { if (!DAY[w]) { DAY[w] = 1; AT[w] = s; (ORDER[s] = ORDER[s] || []).push(w); } }); });
    MW.order = ORDER;
  }
  // what a visit teaches: the place's words due by today that she doesn't know yet (a word with no card waits), five at most
  function newWords(shop, S, day) {
    return (ORDER[shop] || []).filter(function (w) { var W = D.WORDS[w]; return W && W.pic !== false && DAY[w] <= day && !(S.known || {})[w]; }).slice(0, 5);
  }

  // kokoro: the proposed Kokoro voice (game/tools/make_voices.py has the list); art: the person's sheet (places/ying-cast.js)
  // own: each place has its own keeper here, so only October's lines play in it (formats/lessons.js, ownKeeper)
  function place(o) { return Object.assign({ own: true, icon: 'house', words: [], games: G.slice(), talk: [], goPic: '' }, o); }
  var SHOPS = {
    eastgate: place({ name: 'THE EAST GATE', title: 'The East Gate', npc: 'Captain Wu', voice: 'wucap', kokoro: 'bm_lewis', art: 'chu-wu',
                      go: 'Go to the East Gate. Captain Wu is there.', goWord: 'wall' }),
    hall:     place({ name: 'THE GREAT HALL', title: 'The Great Hall', npc: 'King Zhuang', voice: 'zhuang', kokoro: 'am_michael', art: 'chu-king',
                      go: 'Go to the Great Hall. The king is asking for you.', goWord: 'king' }),
    stables:  place({ name: 'THE ROYAL STABLES', title: 'The Royal Stables', npc: 'Old Shen', voice: 'shen', kokoro: 'am_echo', art: 'chu-shen',
                      go: 'Go to the Royal Stables. Old Shen is there.', goWord: 'chariot' }),
    silk:     place({ name: "LADY JIN'S SILK", title: 'The Silk Market', icon: 'shop', npc: 'Lady Jin', voice: 'ladyjin', kokoro: 'af_nova', art: 'chu-jin',
                      go: 'Go to the Silk Market. Lady Jin is there.', goWord: 'soft' }),
    lacquer:  place({ name: 'THE LACQUER WORKSHOP', title: 'The lacquer workshop', icon: 'shop', npc: 'Mrs Qi', voice: 'qi', kokoro: 'bf_alice', art: 'chu-qi',
                      go: 'Go to the lacquer workshop. Mrs Qi is there.', goWord: 'wood' }),
    pavilion: place({ name: "LADY FAN'S HOUSE", title: "Lady Fan's house", npc: 'Lady Fan', voice: 'ladyfan', kokoro: 'bf_isabella', art: 'chu-fan',
                      go: "Go to Lady Fan's house by the pond.", goWord: 'peace' }),
    kitchen:  place({ name: "THE COOK'S KITCHEN", title: "The cook's kitchen", icon: 'shop', npc: 'The cook', voice: 'cook', kokoro: 'am_adam', art: 'chu-cook',
                      go: 'Go to the kitchen. The cook is there.', goWord: 'empty' }),
    foundry:  place({ name: 'THE BRONZE FOUNDRY', title: 'The foundry', icon: 'shop', npc: 'Master Tong', voice: 'tong', kokoro: 'am_onyx', art: 'chu-tong',
                      go: 'Go to the foundry. Master Tong is there.', goWord: 'bronze' }),
    minister: place({ name: "THE MINISTER'S YARD", title: "The minister's yard", npc: 'Sunshu Ao', voice: 'sunshu', kokoro: 'bm_daniel', art: 'chu-sunshu',
                      go: "Go to the minister's yard. Sunshu Ao is there.", goWord: 'wise' }),
    port:     place({ name: 'THE RIVER PORT', title: 'The river port', npc: 'The boatman', voice: 'boatman', kokoro: 'am_santa', art: 'chu-boatman',
                      go: 'Go to the River Port. The boatman is there.', goWord: 'river' }),
    jade:     place({ name: "OLD BIAN'S WORKSHOP", title: 'Jade Lane', icon: 'shop', npc: 'Old Bian', voice: 'bian', kokoro: 'bm_fable', art: 'chu-bian',
                      go: 'Go to Jade Lane. Old Bian is there.', goWord: 'jade' })
  };

  // The first thing each person says when she comes in (js/alive.js, greet): `first` on her first visit, then the usual ones in
  // turn, and on the days in `on` the line that fits that day. A place's own row of the day comes last in the visit.
  function save() { return (window.ET && ET.S && ET.S()) || null; }
  function today() { var S = save(); return (S && S.day | 0) || 1; }
  function hello(first, usual, on) { return Object.defineProperty({ first: first }, 'daily', { enumerable: true, get: function () { var l = (on || {})[today()]; return l ? [l] : typeof usual === 'function' ? usual(today()) : usual; } }); }
  var HELLO = {
    eastgate: hello('Stop! Nobody comes in with blue legs.', ['Good morning, miss. The wall is still here.', 'Stop! Oh, it\'s you. Good morning.', 'Good morning, miss. One hen is lost. Did you see a hen?'],
      { 13: 'Miss. Your man went out last night.', 19: 'Good morning, miss. It\'s cold up here.', 25: 'Miss! That roll is bigger than you!', 28: 'Good morning, miss. Two days!', 30: 'Miss! The king sent me a word about you!' }),
    hall: hello('Come closer! Nobody in this room has shoes like that.', ['There she is! Sit. No, closer.', 'My woman from tomorrow! I have a question.', 'Good, you\'re here. They\'re all so boring today.'],
      { 5: 'Quiet, everyone! She\'s here!', 8: 'What do you have in that little box today?', 12: 'You look beautiful. Sit here, next to me!', 14: 'You\'re late. Sit down.', 18: 'Come in, come in! Tonight we don\'t work!', 20: 'Close the door. No bells today.', 29: 'You. I didn\'t ask for you.' }),
    stables: hello('Shh! Walk slowly. They don\'t know you yet.', ['Come in, miss. Mind the bucket.', 'Good morning, miss. They ate all the pears.', 'Slowly, miss. The brown one is asleep.'],
      { 12: 'Miss. Good. I wanted to see you.', 15: 'Oh. Miss. He isn\'t here.', 18: 'Come in, miss. It\'s a cold one.', 21: 'So. They took your seat, miss?', 27: 'You\'re wearing white. Me, too, miss.' }),
    silk: hello('Oh, my dear! What ARE those blue things on your legs?', ['Don\'t touch the red one! ...Fine. Touch it.', 'There you are, my dear. Look at this one!', 'Come in, come in. Everyone wants yellow this week.'],
      { 9: 'A boy? No, no, wait. Come in first!', 15: 'You\'re early. The king\'s ladies come at noon.', 22: 'Good. My girl who works. Take that end.', 25: 'Tell me everything. Two rings?', 27: 'Come in, child. I heard.', 29: 'Blue legs again! So it\'s true. You\'re going.' }),
    lacquer: hello('Don\'t touch anything. Everything is wet.', ['Don\'t sit there. It\'s wet.', 'You again. Good. Clean hands?', 'Shh. I\'m counting my coats of paint.'],
      { 11: 'What\'s that on your nose? Two little windows?', 17: 'So you want to paint. Sit up straight.', 24: 'Your nose is clean today. Good.', 28: 'One more line, girl. Sit.' }),
    pavilion: hello('So. You are the woman from tomorrow. Come and sit.', ['Come and sit. The heron is here, too.', 'You came. Good. It\'s quiet today.', 'Sit down. I kept you an orange.'],
      { 8: 'I heard them laugh from here. Sit down.', 11: 'Sit down. Today I have a question.', 14: 'You didn\'t sleep. Sit. Don\'t talk.', 20: 'Come in, and close the door.', 27: 'I heard. Come here, child.', 30: 'So you\'re really going. Come and sit, one minute.' }),
    kitchen: hello('Sit anywhere! Not there. That\'s the cat\'s.', ['Sit, sit! It\'s fish. It\'s always fish.', 'Hungry? Of course you are.', 'You\'re thinner, miss. Sit down.'],
      { 7: 'Shh, miss. Jester Meng is thinking.', 13: 'Oh, miss. Sit down. Here.', 21: 'There\'s room on this mat, miss. Move over, boys!', 26: 'Two bowls today, miss! One is for the old man.', 30: 'Miss! I heard! Two dinners, for the road!' }),
    foundry: hello('WHAT? COME IN! IT\'S LOUD IN HERE!', ['COME IN! Sorry. Come in.', 'WHAT? Oh, it\'s you. Good.', 'Stand back! It\'s hot! Good morning!'],
      { 9: 'My boy! Did you see my boy?', 16: 'You want to work? Here? In that robe?', 20: 'Come in. We\'re making spears today, not bells.', 23: 'Ah, the girl who pours slowly. Come in.' }),
    minister: hello('Come in, child. Mind the water. That\'s a river.', ['Come in. I\'m only counting.', 'Ah. Good. Hold this end, please.', 'Sit down, child. I have twenty canals to finish.'],
      { 13: 'Come in, child. We\'ll count today. No talking.', 17: 'Red paint on your hands. That\'s a good sign.', 22: 'Your hands smell of stone. Sit down.', 29: 'Your bag looks heavy today. Good.' }),
    port: hello('Mind the rope, miss! And that rope. And that one.', ['Good morning, miss! The river is up.', 'Mind the rope, miss!', 'Look, miss! Three boats, and only one of me!'],
      { 26: 'Sand? You came to a river for sand? All right, miss.' }),
    jade: hello('Come in, and close the door. The wind moves my string.', ['Ah, Chloe. Hold this.', 'Is it morning? Come in.', 'Sit, child. Nothing is happening. It\'s lovely.'],
      { 22: 'I sent the boy. Did you run? I said walk.', 24: 'Soup! You\'re a good child. Sit.', 26: 'Close the door, child. Come to the light.' })
  };
  Object.keys(HELLO).forEach(function (id) { SHOPS[id].hello = HELLO[id]; });

  // ---------- the evening talk at each place ----------
  // A right answer is the hint itself, however she writes the short forms (I'm / I am). `no`: near misses, the month's own slips
  // (more taller, tall than, too much big, enough big, the bestest), never a sentence that could also be right.
  // `day`: asked only that day, when the story needs it (js/main.js talkTasks); that day the place is the last stop.
  var SHORT = { "i'm": "i(?:'?m| am)", "it's": "it(?:'?s| is)", "he's": "he(?:'?s| is)", "they're": "they(?:'?re| are)", "you're": "you(?:'?re| are)", "i'll": "i(?:'?ll| will)", "let's": "let(?:'?s| us)", "don't": "do(?:n'?t| not)", "isn't": "is(?:n'?t| not)" };
  function said(t) {
    return new RegExp('^\\W*' + t.toLowerCase().replace(/[^a-z' ]+/g, ' ').trim().split(/\s+/).map(function (w) { return SHORT[w] || w; }).join('\\W+') + '\\W*$', 'i');
  }
  function task(id, label, ask, hint, ok, no, o) { return Object.assign({ id: id, label: label, pic: '', re: said(hint), ask: ask, ok: ok, hint: hint, no: no }, o); }
  function thanks(who, ask, ok) { return { id: 'thanks', label: 'Thank ' + who, pic: '', re: /\bthank\s+you\b|\bthanks\b(?!\s+you)/i, ask: ask, ok: ok, hint: 'Thank you!', no: ['Thanks you!', 'Thank for you!', "You're welcome!"] }; }
  function bye(who, ask, ok, call) { var n = call || who; return { id: 'bye', label: 'Say goodbye to ' + who, pic: '', re: /\b(bye|goodbye|good\s*night)\b/i, ask: ask, ok: ok, hint: 'Goodbye, ' + n + '!', no: ['Hello, ' + n + '!', 'Good morning, ' + n + '!'] }; }

  var TALK = {
    eastgate: [
      task('wall', 'Tell Captain Wu about his wall', 'I love this wall. What do you think of it?', "It's taller than every house here.", "Taller than every house! I'm going to tell my wife.",
        ["It's more taller than every house here.", "It's tall than every house here.", "It's taller as every house here."], { needs: 'wall' }),
      task('polite', 'Compare Captain Wu and the melon man', 'The melon man shouted at me today. I said good morning. What do you think?', "He's rude, but you're very polite.", 'Polite! Me! Say that again, please, and louder.',
        ["He's rude, but you very polite.", "He rude, but you're very polite.", "He's rude, but you're very politely."], { needs: 'polite' }),
      task('look', 'Help Captain Wu find the boy', "It's a big city, and he's a small boy. Where do we look first?", "Let's look near the kitchen first.", 'Good idea, miss. Small boys are always hungry.',
        ["Let's to look near the kitchen first.", 'Let look near the kitchen first.', "Let's looking near the kitchen first."], { day: 9 }),
      task('bag', 'Tell Captain Wu about your bag', 'You only have one bag, miss? After a month with the king?', "Yes. It's big enough for two people.", "Then it's a good bag. Go, miss! Go, go!",
        ["Yes. It's enough big for two people.", "Yes. It's big enough for two peoples.", "Yes. It big enough for two people."], { day: 30 }),
      bye('Captain Wu', 'I close this gate when the sun goes down.', 'Goodbye, miss. Mind the reeds.')],
    hall: [
      task('popular', 'Tell the king what is popular at home', 'Tell me about your city. What do people love there?', 'Small dogs are more popular than horses.', 'Dogs? In the house? ...Do they wear silk?',
        ['Small dogs are popularer than horses.', 'Small dogs are more popular as horses.', 'Small dogs is more popular than horses.'], { needs: 'popular' }),
      task('boring', 'Tell the king what you do', 'My ministers talk and talk. What do you do when a man is boring?', 'I smile, and I think about dinner.', "Ha! That's what I do, too.",
        ['I smile, and I think of about dinner.', 'I smile, and I thinking about dinner.', 'I smiling, and I think about dinner.'], { needs: 'boring' }),
      task('story', 'Tell the king how you feel', 'You told my court a very big story! Are you tired now?', "A little, but I'm really happy.", 'Good! Tomorrow, a bigger one!',
        ['A little, but I really happy.', "A little, but I'm really happily.", "A little, but I'm happy real."], { day: 5 }),
      task('road', 'Choose a road for the king', 'The river road is short, but it is dangerous. So which one do I take?', "Take the longer road. It's safer.", 'Longer and safer. My mother always says that, too.',
        ["Take the more longer road. It's safer.", "Take the longer road. It's more safer.", 'Take the longer road. It safer.'], { day: 11 }),
      task('music', 'Ask the king for better music', 'More music! What do you want to hear?', 'Something softer, please. That song was too loud.', 'Softer! Did you hear her? Softer!',
        ['Something more softer, please. That song was too loud.', 'Something softer, please. That song was too much loud.', 'Something softer, please. That song too loud was.'], { day: 12 }),
      task('fish', 'Tell the king why you are not eating', "You're not eating. Is my fish not good enough?", "It's delicious. I'm just not very hungry.", "Not hungry! Then you're sick, or you're in love.",
        ["It's delicious. I just not very hungry.", "It delicious. I'm just not very hungry.", "It's delicious. I'm just not hungry very."], { day: 18 }),
      task('father', 'Answer the king one last time', 'One more question, woman from tomorrow. Will people remember me?', 'Yes. My father told me your stories.', "Then he's a good man, your father. Now go. Quickly, please.",
        ['Yes. My father telled me your stories.', 'Yes. My father told to me your stories.', 'Yes. My father told me you stories.'], { day: 29 }),
      bye('the king', "That's all for today. The king is tired.", 'Goodbye, woman from tomorrow.', 'King Zhuang')],
    stables: [
      task('bike', 'Tell Old Shen about your bike', 'How many horses do you have at home, miss?', "We don't have horses. We have a bike.", 'A bike? Does it eat a lot?',
        ["We don't have horses. We has a bike.", 'We not have horses. We have a bike.', "We doesn't have horses. We have a bike."], { needs: 'servant' }),
      task('smart', 'Pick your favourite horse', 'Which one do you like most?', "The grey one. He's smarter than the others.", 'Shh! He heard you. Now he wants more pears.',
        ["The grey one. He's more smarter than the others.", "The grey one. He's smarter as the others.", "The grey one. He's smart than the others."], { needs: 'smart' }),
      task('works', 'Tell Old Shen about Daniel', 'Nine horses, all clean, before the sun comes up. Can your man do that?', 'Yes. He works hard, and he likes them.', 'Good. They like him, too. Look, no hat. They ate it.',
        ['Yes. He work hard, and he likes them.', "Yes. He's work hard, and he likes them.", 'Yes. He works hard, and he like them.'], { day: 1 }),
      task('late', 'Tell Old Shen why you are not staying', "He's brushing that horse very hard. Do you want to talk to him?", "Not now. He's busy, and I'm late.", "Late? The moon isn't up yet, miss.",
        ["Not now. He busy, and I'm late.", "Not now. He's busy, and I late.", "Not now. He's busy, and I'm lately."], { day: 8 }),
      task('dinner', 'Tell Old Shen what to say', 'What do I tell him, miss? Who made this dinner?', "Tell him it's from the kitchen.", "With no onion in it? He isn't that slow, miss.",
        ["Tell to him it's from the kitchen.", 'Tell him it from the kitchen.', "Say him it's from the kitchen."], { day: 23 }),
      task('walk', 'Tell Old Shen you are ready', "It's a long walk, and it's cold. Are you ready, miss?", "Yes. Let's walk slowly. He liked that.", 'He did, miss. He did. Come.',
        ["Yes. Let's to walk slowly. He liked that.", "Yes. Let's walking slowly. He liked that.", "Yes. Let's walk slowly. He like that."], { day: 27 }),
      thanks('Old Shen', 'Mind the wet floor, miss. The brown one did that.', "You're welcome, miss.")],
    silk: [
      task('softer', 'Compare the two rolls for Lady Jin', 'Close your eyes. Feel this one, and now this one. Well?', 'This one is softer than that one.', 'Good fingers! You can work for me.',
        ['This one is more softer than that one.', 'This one is softer as that one.', 'This one is soft than that one.'], { needs: 'soft' }),
      task('tight', 'Tell Lady Jin about the robe', 'How is the robe, my dear? Be honest.', "It's a bit too tight here.", "It isn't tight. You had two dinners.",
        ["It's a bit too much tight here.", "It's a bit too tightly here.", 'It a bit too tight here.'], { needs: 'tight' }),
      task('job', 'Tell Lady Jin when you can come', 'Are you coming tomorrow, too? I open early.', 'Yes, but in the afternoon. I have another job.', "Another job! You're busier than the king.",
        ['Yes, but at the afternoon. I have another job.', 'Yes, but in the afternoon. I have other job.', 'Yes, but in the afternoon. I has another job.'], { day: 15 }),
      thanks('Lady Jin', 'Stand up straight, my dear. There. Beautiful.', 'Any time, my dear. Tell all your friends!')],
    kitchen: [
      task('more', 'Ask the cook for more', 'Your bowl is empty! Do you want some more?', "Yes, please. It's better than the king's food.", "Better than the king's! Say that again, and louder!",
        ["Yes, please. It's more better than the king's food.", "Yes, please. It's gooder than the king's food.", "Yes, please. It's better as the king's food."], { needs: 'empty' }),
      task('salt', 'Tell the cook about the soup', 'Is it okay? Is there too much salt?', "No, it's just right.", "Of course it is. I only asked.",
        ['No, it just right.', "No, it's right just.", "No, it's just rightly."], { needs: 'empty' }),
      task('forty', 'Help the cook choose', 'A dead horse, a sad king, and forty people for dinner! What do I cook?', 'Make something warm. Everyone is sad.', "Soup, then. It's always soup.",
        ['Make something warmly. Everyone is sad.', 'Make something warm. Everyone are sad.', 'Make warm something. Everyone is sad.'], { day: 7 }),
      task('sad', 'Tell the cook why you are not eating', "You're not eating, miss. Is it worse than yesterday?", "No, it's good. I'm just sad.", "Then eat slowly. I'm not closing yet.",
        ["No, it good. I'm just sad.", "No, it's good. I just sad.", "No, it's good. I'm just sadly."], { day: 13 }),
      thanks('the cook', "Take this orange, miss. Don't tell the king.", "Don't thank me. Eat!")],
    foundry: [
      task('loud', 'Tell Master Tong about his bells', 'My wife says my bells are too loud. What do you say?', "They're loud, but they're beautiful.", 'WHAT? Oh. Beautiful! Yes!',
        ["They're loud, but they beautiful.", "They loud, but they're beautiful.", "They're loudly, but they're beautiful."], { needs: 'loud' }),
      task('small', 'Order a bell from Master Tong', 'So, how many bells do you want? I can make ten!', 'Just one small one, please.', "One? All right. It's going to be the best small one ever.",
        ['Just one small ones, please.', 'Just a one small, please.', 'Just one smalls, please.'], { needs: 'low' }),
      thanks('Master Tong', "Put this in your ears. It's soft.", "WHAT? Oh! You're welcome!")],
    lacquer: [
      task('cup', 'Tell Mrs Qi which cup you like', 'One day you go home. Which cup do you take?', "The black one. It's the most beautiful.", 'The black one. So you did learn something here.',
        ["The black one. It's the beautifulest.", "The black one. It's the most beautifully.", "The black one. It's most the beautiful."], { needs: 'bright' }),
      task('red', 'Tell Mrs Qi about your hands', 'Your hands are red, and your eyes are red. Is it enough, girl?', 'Not yet, but I almost have it.', 'Almost! Then paint one more. ...No. Go home and sleep.',
        ['Not yet, but I almost has it.', 'Not yet, but almost I have.', 'Not yet, but I have it almost not.'], { day: 28 }),
      thanks('Mrs Qi', "Here. Oil, for your hands. It's old, but it's good.", 'Hm. Go, go. You\'re in my light.')],
    minister: [
      task('sleep', 'Tell Sunshu Ao about your city', 'Do people work a lot, where you come from?', 'Yes, and they never sleep enough.', 'Then tomorrow is a lot like today.',
        ['Yes, and they never enough sleep.', 'Yes, and they never sleeps enough.', 'Yes, and they never sleeping enough.'], { needs: 'enough' }),
      task('harder', 'Compare your jobs', 'I carry a whole city, and you carry silk. Whose job is harder?', 'Yours is harder, but mine is heavier.', 'Heavier! Yes. I saw the rolls.',
        ['Yours is more harder, but mine is heavier.', 'Yours is harder, but mine is more heavier.', 'Your is harder, but my is heavier.'], { needs: 'easy' }),
      task('proud', 'Tell Sunshu Ao the truth', 'Did you say that to him? That he was never your servant?', 'Not yet. I was too proud.', "That's an honest answer. I don't hear many.",
        ['Not yet. I was too much proud.', 'Not yet. I were too proud.', 'Not yet. I too proud was.'], { day: 17 }),
      task('ask', 'Say why you are not asking the king', "It's late. Why don't you ask the king for the other half?", "Because this isn't his job. It's mine.", 'Good. Then sit down, and count.',
        ["Because this isn't his job. It's my.", "Because this isn't him job. It's mine.", "Because this not his job. It's mine."], { day: 25 }),
      bye('Sunshu Ao', "The sun is down, and I still have two canals.", 'Goodbye, child. Sleep enough.')],
    jade: [
      task('slow', 'Tell Old Bian about the work', 'Wet stone, cold hands. Do you like this work?', "Yes. It's slow, but it's quiet.", 'Slow and quiet. Like me. My wife was the other two.',
        ["Yes. It's slow, but it quiet.", "Yes. It's slowly, but it's quiet.", "Yes. It slow, but it's quiet."], { needs: 'jade' }),
      task('try', 'Tell Old Bian about your promises', 'I finish every ring I start. And you? Do you finish things?', "I try, but it isn't always easy.", "No. That's why we call it a promise.",
        ["I try, but it not always easy.", "I trying, but it isn't always easy.", "I try, but it isn't always easily."], { needs: 'promise' }),
      task('best', 'Tell Old Bian what people want', "The king's people compare my rings all day. Why do they do that?", 'They want the best one.', 'And tomorrow they want a better one. Poor people.',
        ['They want the bestest one.', 'They want the more best one.', 'They wants the best one.'], { needs: 'compare' }),
      task('after', 'Tell Old Bian when you are coming back', "This string needs two people. When are you coming back?", "I'll come back the day after tomorrow.", 'After tomorrow? Ha! So there is something after tomorrow!',
        ["I'll come back the after day tomorrow.", "I'll to come back the day after tomorrow.", "I'll coming back the day after tomorrow."], { day: 14 }),
      task('slowest', 'Tell Old Bian about Daniel', 'And your man? Is he fast?', "No. He's the slowest man in the city.", "Impossible. That's me. ...I like him already.",
        ["No. He's the most slowest man in the city.", "No. He's the slower man in the city.", "No. He's slowest the man in the city."], { day: 21 }),
      task('same', 'Tell Old Bian about the two rings', "Do you want to know which one is hers?", "No. They're the same to me.", "That's the right answer. It took me forty years.",
        ['No. They the same to me.', "No. They're same to me.", "No. They're the same for I."], { day: 22 }),
      task('present', 'Thank Old Bian for the ring', "You're crying on my board, child. Jade doesn't like salt.", "I'm sorry. It's the best present ever.", "It isn't a present. It's a word. Go and say it to him.",
        ["I'm sorry. It's the bestest present ever.", "I'm sorry. It's the better present ever.", "I'm sorry. It best present ever."], { day: 26 }),
      bye('Old Bian', "It's late. My eyes are older than I am.", 'Good night, Chloe.')],
    pavilion: [
      task('rule', "Tell Lady Fan about her rule", 'There is one rule in this house: be kind. Is that difficult?', 'No. I like this rule.', 'Good. Then you can come every day.',
        ['No. I like this rules.', 'No. I likes this rule.', "No. I'm like this rule."], { needs: 'rule' }),
      task('heron', 'Tell Lady Fan about the heron', 'The heron comes every morning. Why, do you think?', 'He likes your fish, so he comes back.', "Yes. He isn't here for me. I know that.",
        ['He like your fish, so he comes back.', 'He likes your fish, so he come back.', 'He likes your fish, so that he back.'], { needs: 'so' }),
      task('robe', 'Tell Lady Fan about your robe', 'You took the black robe. Everyone takes the red one. Why?', 'The red one was too long.', "It's too long for everyone. I'm taller, and I fell twice.",
        ['The red one was too much long.', 'The red one were too long.', 'The red one was long too much.'], { day: 2 }),
      task('seat', 'Tell Lady Fan how you feel', 'So another woman has your seat now. Are you sad?', 'Not really. It was cold up there.', 'I know. I sit there every day.',
        ['Not really. It were cold up there.', 'Not really. It was coldly up there.', 'No really. It was cold up there.'], { day: 20 }),
      bye('Lady Fan', 'The lamps are on across the pond. Go home.', 'Good night. Close the gate, or the ducks come in.')],
    port: [
      task('sea', 'Tell the boatman about the river', "I worked on this river all my life. Where does the water go, miss?", 'It goes all the way to the sea.', "The sea? Is it wider than this? No. I don't believe you.",
        ['It go all the way to the sea.', 'It goes all way to the sea.', 'It goes all the way at the sea.'], { needs: 'empty' }),
      task('swim', 'Tell the boatman if you can swim', 'You\'re very near the water, miss. Can you swim?', 'Yes, but not in a long robe.', 'Ha! Then take one step back, please.',
        ['Yes, but not in long a robe.', 'Yes, but no in a long robe.', 'Yes, but not at a long robe.'], { needs: 'empty' }),
      task('faster', 'Compare the river for the boatman', 'I only have one good eye. Is the water faster than yesterday?', "Yes, it's much faster than yesterday.", 'Good. The silk will get there before me.',
        ["Yes, it's more faster than yesterday.", "Yes, it's much fast than yesterday.", "Yes, it's much faster as yesterday."], { day: 19 }),
      { id: 'bye', label: 'Say goodbye to the boatman', pic: '', re: /\b(bye|goodbye|good\s*night)\b/i, ask: 'The last boat, miss! I have to go!', ok: 'Goodbye, miss! Mind the rope!', hint: 'Goodbye! See you soon!', no: ['Hello! See you soon!', 'Good morning! See you soon!'] }]
  };
  Object.keys(TALK).forEach(function (id) { SHOPS[id].talk = TALK[id]; });

  // Who else is in the story: they stand in the street, sit in the kitchen or talk with her in the evening.
  var PEOPLE = {
    meng:      { name: 'Jester Meng', voice: 'meng', role: 'the only man who can laugh at the king; the funeral of the fat horse (day 7)', art: 'chu-meng', kokoro: 'am_liam' },
    boy:       { name: "The bell maker's boy", voice: 'yingboy', role: "Master Tong's boy; lost on day 9, runs with Old Bian's word on days 22 and 26", art: 'chu-boy', kokoro: 'af_kore' },
    court:     { name: 'A court lady', voice: 'courtlady', role: 'one of the ladies of the court; at the feast on day 18 somebody pulls her sleeve in the dark', art: 'chu-courta', kokoro: 'af_sky' },
    servant:   { name: 'A servant', voice: 'yingman', role: "Lady Fan's servant, at the door on days 16, 18 and 24", art: 'chu-servant', kokoro: 'am_fenrir' },
    woman:     { name: 'A woman', voice: 'yingwoman', role: 'the women of the lanes and the market', art: 'chu-folk4', kokoro: 'af_jessica' },
    conductor: { name: 'The Conductor', voice: 'conductor', role: '"No label, no train." He waits on the platform with Daniel. With them from August to November', art: 'chu-conductor', kokoro: 'am_eric' }
  };

  // The three visits of each day (plans/10-october/build.md, "The thirty days"). The last one ends with the evening talk.
  var PLAN = [
    ['eastgate', 'hall', 'stables'], ['silk', 'lacquer', 'pavilion'], ['hall', 'stables', 'kitchen'], ['silk', 'eastgate', 'foundry'], ['pavilion', 'kitchen', 'hall'],
    ['minister', 'stables', 'silk'], ['lacquer', 'foundry', 'kitchen'], ['hall', 'pavilion', 'stables'], ['foundry', 'silk', 'eastgate'], ['stables', 'minister', 'port'],
    ['pavilion', 'lacquer', 'hall'], ['stables', 'silk', 'hall'], ['minister', 'eastgate', 'kitchen'], ['hall', 'pavilion', 'jade'], ['eastgate', 'stables', 'silk'],
    ['foundry', 'kitchen', 'jade'], ['lacquer', 'silk', 'minister'], ['stables', 'pavilion', 'hall'], ['silk', 'eastgate', 'port'], ['foundry', 'hall', 'pavilion'],
    ['kitchen', 'stables', 'jade'], ['silk', 'minister', 'jade'], ['foundry', 'pavilion', 'stables'], ['kitchen', 'lacquer', 'jade'], ['silk', 'eastgate', 'minister'],
    ['port', 'kitchen', 'jade'], ['silk', 'pavilion', 'stables'], ['foundry', 'eastgate', 'lacquer'], ['silk', 'minister', 'hall'], ['kitchen', 'pavilion', 'eastgate']];

  // The line of the day (english-check.md, section 2: the final wording). She says it to Daniel, or keeps it for Lao Wu.
  var MISSIONS = [
    "This wall is taller than our house. The king is young, and he looks like the General!",
    "The red robe is longer than the black one. It's too long, so I took the black one.",
    "This silk is softer, but that one is stronger. The king liked my answer, and he laughed.",
    "The big bell is heavier and louder. The small one is higher, so I like it more.",
    "My city is bigger than this city, but it isn't older. Everyone in the hall listened to me!",
    "It's not heavy enough, so I added one more piece. Now it's as heavy as the stone.",
    "The black cup is the most beautiful. The gold one is brighter, but it's not as nice.",
    "A car is faster than a chariot, and a plane is the fastest. They laughed at Daniel today.",
    "The boy is short and thin, with curly hair. He's younger than me, and he's much shyer.",
    "The grey horse is the smartest. He opened the gate by himself. Daniel says he's smarter than us!",
    "This road is shorter, but it's more dangerous than that one. Lady Fan says Daniel looks thinner, too.",
    "I didn't answer him fast enough. I looked for him, but it was too late. He's not here.",
    "This house is too big for one person. The cook made two bowls, but Daniel only wanted one.",
    "One is braver. One is more careful. I can't choose the better man, so the king isn't happy.",
    "My job here is harder than my job at home. My hands hurt, but I got thirty shells.",
    "The work is hot, and I'm not fast enough. Master Tong is louder than all of his bells!",
    "This line is too wide, but that one is perfect. It took me all day, and I'm terrible at it!",
    "The king is kinder than I thought. The lamps went out, and he didn't get angry with anyone.",
    "The river here is as wide as a lake. I can see the train's lamp, but not Daniel.",
    "He asked about the war, the most important question. I said no, and that was the best answer.",
    "Lao Wu, I'm less important today, and it's better. I held a cord for an old man, and he was funny.",
    "There are two rings, and they're the same. One took a week, and one took forty years. I can't choose.",
    "Daniel is thinner than last week, and he didn't see me. I left his dinner with Old Shen. I wasn't brave enough.",
    "He's tall and kind, and a bit lazy. He misses me, so he orders two bowls. He's the funniest man here.",
    "I have a hundred and fifty shells. That's only half, so it isn't enough. I need to work harder.",
    "It's the smallest thing here, and the best. He finished it today. There are two bowls inside, as small as rice.",
    "He was the slowest man in Ying, and the kindest. He never hurried, and he finished the most important thing.",
    "I'm more tired than ever, but it's almost enough. I need fifty more shells, and we have two days.",
    "The king's house is richer and bigger than mine. But I gave it back, because my home is with Daniel.",
    "You're not better or worse than anyone. You're mine. I was proud, and I was wrong, so I ran all the way."];

  // The mornings, written once in curriculum/lines/10-story.csv (format text): his note on bamboo on days 1 to 12 and 30; from day 13
  // nobody writes to her, so it is a page of her diary or somebody at the door. This is only the plain form of it.
  var TEXTS = (window.LINES ? LINES.lines : []).filter(function (r) { return r.month === 10 && r.format === 'text'; })
    .sort(function (a, b) { return a.day - b.day; }).map(function (r) { return [r.line, String(r.answer || '').replace(/\|/g, ' '), '']; });

  // Where he is in the evening (the spots are the `wait` map of places/ying.js; the lines are the pickup-m10-d<day> rows).
  // They sleep apart from day 1 (level.apart). Day 12: he cuts the label off. From day 13 to 29 she only sees him: `by` is the person
  // who talks with her about him; on day 14 they do talk, two lines about the weather. alone: she walks home with what she saw last.
  var PICKUP = {
    1: { at: 'stableyard', hold: 'bucket' }, 2: { at: 'loft' }, 3: { at: 'trough' }, 4: { at: 'foundrygate' }, 5: { at: 'hallsteps' },
    6: { at: 'kitchen', with: 'cook', prop: 'bowls' }, 7: { at: 'pondgate' }, 8: { at: 'stableyard' }, 9: { at: 'eastgate', with: 'wucap' }, 10: { at: 'port' },
    11: { at: 'loft', hold: 'slip' }, 12: { at: 'hallsteps', alone: true, sad: true }, 13: { at: 'lookout', by: 'wucap' }, 14: { at: 'eastgate' }, 15: { at: 'lookout', by: 'wucap' },
    16: { at: 'kitchen', by: 'meng' }, 17: { at: 'stableyard', by: 'shen', sleep: true }, 18: { at: 'feast', by: 'ladyfan' }, 19: { at: 'port', by: 'boatman' }, 20: { at: 'stableyard', by: 'sunshu' },
    21: { at: 'lookout', by: 'wucap' }, 22: { at: 'kitchen', by: 'cook', prop: 'bowls' }, 23: { at: 'stableyard', by: 'shen' }, 24: { at: 'lookout', by: 'wucap' }, 25: { at: 'ministeryard', by: 'sunshu' },
    26: { at: 'eastgate', by: 'wucap' }, 27: { at: 'southgate', by: 'qi' }, 28: { at: 'lookout', by: 'wucap' }, 29: { at: 'stableyard', by: 'shen' }, 30: { at: 'bench' }
  };
  Object.keys(PICKUP).forEach(function (d) {
    var e = PICKUP[d]; e.place = 'ying';
    if (+d > 12 && +d < 30) { e.alone = true; e.verb = 'Look for'; if (e.by && !e.with) { e.with = e.by; } }
  });

  // Snippets (plans/10-october/snippets.md): a painted moment with one line, once, after a job at `at` or on the evening `night`.
  // soon: 1 = its painting is not made yet, so the game skips it.
  var SNIPPETS = [
    { id: 'snip-m10-gate', at: 'eastgate', soon: 1 }, { id: 'snip-m10-hall', at: 'hall' }, { id: 'snip-m10-pavilion', at: 'pavilion', soon: 1 },
    { id: 'snip-m10-foundry', at: 'foundry', soon: 1 }, { id: 'snip-m10-stables', at: 'stables', from: 10, soon: 1 }, { id: 'snip-m10-eve-12', night: 12 },
    { id: 'snip-m10-eve-13', night: 13, soon: 1 }, { id: 'snip-m10-jade', at: 'jade', from: 22 }, { id: 'snip-m10-eve-27', night: 27, soon: 1 }, { id: 'snip-m10-eve-30', night: 30 }];

  // Which lesson rows may play, only while October is the live month (formats/lessons.js reads every row through Formats.rows):
  // - a row whose answer has one of October's words waits until that word has been taught;
  // - in the Help out rows, a mini-game waits for its first day (plans/10-october/build.md, "Games").
  var F = window.Formats, rowsOf = F && F.rows;
  var FIRST = { kingasks: 3, robefit: 2, bellsear: 4, weighs: 6, tomorrow: 8, findman: 9, stableround: 10, lacquer: 7, loadboats: 19, polishing: 16, chariotrace: 5, archery: 11 };
  function taught(w, day, visit) { return !DAY[w] || DAY[w] < day || (DAY[w] === day && PLAN[day - 1].indexOf(AT[w]) <= visit); }
  if (rowsOf) {
    F.rows = function (fit) {
      if (Levels.live() !== 10 || !window.LINES) { return rowsOf(fit); }
      var S = save(), day = Math.min(30, (S && S.day) || 1), visit = S && S.phase !== 'tasks' ? 9 : (S && S.visit) || 0;
      return rowsOf(function () { return true; }).map(function (r) {
        if (r.month !== 10 || !SHOPS[r.shop] || r.format === 'intro') { return r; }
        if (r.format === 'help') {
          var o = [].concat(r.options || []).filter(function (g) { return day >= (FIRST[g] || 0); });
          return o.length ? Object.assign({}, r, { options: o }) : null;
        }
        return r.day || !r.answer || F.wordsIn(r.answer.replace(/\{\w+\}/g, ' ')).every(function (w) { return taught(w, day, visit); }) ? r : null;
      }).filter(function (r) { return r && fit(r); });
    };
  }

  // The fare (story.md, "The sums"). Two people, three hundred shells. Until day 12 there is only what Daniel earns; from day 15 it is
  // what she earns herself, and she doesn't know about his. Shown under Today's mission and in her bag (ui/parts/mission.js).
  var MINE = { 15: 30, 16: 45, 17: 60, 18: 70, 19: 80, 20: 90, 21: 100, 22: 110, 23: 130, 24: 150, 25: 150, 26: 175, 27: 190, 28: 250, 29: 310 };
  function fare(S) {
    var d = S ? +S.day || 1 : 1, done = !!S && (S.phase === 'nap' || S.phase === 'asleep'), n;
    if (d < 3 || d === 13 || d === 14) { return ''; }
    if (d < 13) { n = 4 * (d - (done ? 0 : 1)); } else if (d > 29) { n = 310; } else { n = MINE[done ? d : d - 1] || 0; }
    return 'Luggage fare: ' + Math.min(n, 300) + ' of 300 shells';
  }

  // Pictures of the places, for Today's mission and the word book (ui/parts/mission.js).
  var LOOK = {}; Object.keys(SHOPS).forEach(function (id) { LOOK[id] = 'assets/october/bld-' + id + '.png'; });

  Levels.add(10, {
    name: 'October',
    story: 'The Woman from Tomorrow',
    place: 'ying',
    home: 'ying',                  // the house the king gave her, by the pond; day 1 starts on the platform (places/ying.js, start)
    shops: SHOPS,
    people: PEOPLE,
    newWords: newWords,
    plan: PLAN,
    repeats: true,                 // the hall on days 11 and 12, Old Bian on 21 and 22: on purpose
    gift: { day: 30, shop: 'pavilion', story: true },   // Lady Fan's small bronze bell, given in that day's lesson (bell, below)
    level: {
      places: ['ying'], away: null,
      // what they wear changes in the story, and she picks her own in her wardrobe until day 20 (places/ying-cast.js; closet: the slot in dress/looks.js)
      costume: YING.costume, closet: 'chu', heads: YING.heads && YING.heads.live, looks: ['her', 'nar', 'bf'], look: LOOK,
      help: 'off', objectiveLang: '',   // no Chinese help line from May on (plans/subtitle-fade-plan.md); the goals are English
      notes: 'Give it to the boy', strips: true,   // no phone and no paper: his note is on bamboo, and the bell maker's boy carries her answer (formats/text.js)
      apart: { boat: 30 },         // she sleeps by the pond, he over the horses, then on the platform; day 30 ends on the train (ui/parts/pickup.js)
      walks: { 'pickup-m10-d12-z4': 'eastgate' },   // day 12: he goes out by the east gate
      low: function () { var S = save(), d = S ? S.day : 0; return d > 12 && d < 20 || d === 27 || d === 12 && S.phase === 'nap'; },   // both start from a sad face
      money: 'shells',             // cowries: "It pays 20 shells" (Levels.money)
      surprises: false,            // no cookies, clocks or capsule toys from the keepers in 599 BC (life/surprise.js); Ying has its own pop-ups
      rent: false,                 // the king's house costs nothing. That is the problem
      aim: fare,
      // The bag (plans/inventory.md). Old Bian's ring and Lady Fan's bell are in the bag's own file (life/bag-things.js)
      bag: [
        // (a month's own list replaces the year's rows that begin and end in it, so the label is written here again)
        { id: 'label', first: true, from: 12, out: 30, name: 'his label', line: '"Daniel. Belongs to Chloe." He cut it off.' },
        { id: 'shells10', from: 15, out: 29, word: 'shell', name: 'my shells', line: 'I earned them. They smell of wax.' },
        { id: 'jacket10', from: 18, out: 18, morning: true, word: 'jacket', name: 'a warm jacket', line: "It's for Daniel. He never says that he's cold." },
        { id: 'rice10', from: 23, out: 23, morning: true, word: 'rice', name: "Daniel's dinner", line: 'Rice, one egg, and no onion. I made it, but it can be a secret.' },
        { id: 'string', from: 27, name: "Old Bian's string", line: 'I held one end, and he held the other. It smells of wet stone.' }
      ]
    },
    missions: MISSIONS,
    texts: TEXTS,
    snippets: SNIPPETS,
    pickup: PICKUP,
    ready: false
  });

  // Day 1 begins where the train left them: on the platform under the wall, not in her room (as August begins on its quay)
  function hook() {
    var T = window.Story; if (!T || !T.open || T.open.october) { return; }
    var open = T.open; T.open = function () {
      return Promise.resolve(open.apply(T, arguments)).then(function (r) {
        var S = window.ET && ET.S && ET.S(), pl = window.Places && Places.get && Places.get('ying');
        if (Levels.live() === 10 && S && S.day === 1 && S.phase === 'new' && ET.G.scene === 'home' && pl) {
          ET.G.scene = 'out'; ET.P.x = pl.start.tx * 16 + 8; ET.P.y = pl.start.ty * 16 + 8; ET.P.dir = 'up'; if (ET.hud) { ET.hud(); }
        }
        return r;
      });
    }; T.open.october = true;
  }

  /* The month's present: Lady Fan puts the bell in her hand in that day's lesson, and it is hers from then on (it stands on her shelf in December) */
  var BELL = 'bronzebell';
  async function bell() {
    var S = ET.S(), it = (D.ITEMS || []).filter(function (i) { return i.id === BELL; })[0], F = window.Formats; if (!it) { return false; }
    S.owned.push(BELL); if (ET.save) { ET.save(); }
    try {
      var sc = F.screen({ who: 'ladyfan', voice: 'ladyfan', name: 'Lady Fan', title: "Lady Fan's house", icon: 'bag' }); if (window.Snd) { Snd.beep('star'); }
      if (window.Belongings && Belongings.drawItem && sc.picbox) {
        var cv = document.createElement('canvas'); cv.width = cv.height = 96; sc.picbox.textContent = ''; sc.picbox.appendChild(cv); sc.picbox.style.display = '';
        var paint = function () { cv.getContext('2d').clearRect(0, 0, 96, 96); Belongings.drawItem(cv.getContext('2d'), it, 0, 0, 96, true); }; paint(); setTimeout(paint, 300);
      }
      await sc.say(it.gift); await sc.cont('Goodbye, Lady Fan. Thank you for everything.');
    } finally { try { UI.close(); } catch (e) { /* already closed */ } }
    return true;
  }
  function present() {
    var P = window.Surprise; if (!P || !P.after || P.after.october) { return; }
    var after = P.after; P.after = function (sh, id) {
      var S = window.ET && ET.S && ET.S();
      return Levels.live() === 10 && id === 'pavilion' && S && S.day === 30 && S.owned.indexOf(BELL) < 0 && window.Formats ? bell() : after.apply(P, arguments);
    }; P.after.october = true;
  }
  function hooks() { hook(); present(); }
  if (window.addEventListener && window.document) { hooks(); document.addEventListener('DOMContentLoaded', hooks); window.addEventListener('load', hooks); }
})();

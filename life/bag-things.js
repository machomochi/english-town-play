/* What she carries through the year: the nine keepsakes, each world's money, and the story things of July to November.
   March, April, May and June write their own things in their level files (`bag` in the level block, levels/03-march.js to
   06-june.js); a later month may do the same, and then its rows here step aside.
   Only the list. What it does: life/bag.js. The screen: ui/parts/bag.js. Why each thing is there: plans/inventory.md.
   Loaded with the later months (levels/later.js, SHARED), so January never reads it.

   A thing:
     id      its name in the code; its picture is assets/bag/<id>.png (tools/bag_things.py), or `pic`, or a word's card: `word`
     at      [month, day] someone hands it to her. It is in the bag from the moment that month's scene calls Bag.give(id); if no
             scene does, it is there that evening, once she has met Daniel. early: true = she wakes up with it on that day.
     out     [month, day] it leaves: at Bag.take(id), or else the next morning. No out = it stays.
     name    what she reads under the picture. line: what she says about it, one short everyday sentence: about 55 letters at
             most, 30 for a thing with `reads` (it must fit on the smallest phone). Both are recorded.
     looks   for a thing that changes: [{ at, early, pic, name, line }], used from Bag.change(id) on that day, or that evening
     reads   lines she can open and hear, one by one (a month's file can add its own: Bag.reads(id, fn))
     first   it always lies on top
     back    it goes back over Pat's counter in November on its last day (Bag.stamp(id, 'back')), and leaves the next morning
   A keepsake (KEEPS) has a month and a place instead of `out`, and `kept`: the day Pat lets her keep it.
   A month that moves a day changes it here, in the same commit. */
(function () {
  'use strict';
  var THINGS = [
    /* June and July: her phone. June's other things are in levels/06-june.js; her bag is stolen there on day 1 (HIDE below) */
    { id: 'phone', pic: 'phone-dead', at: [6, 1], early: true, out: [7, 30], name: 'my phone', line: "It's dead, and my charger was in my bag.",
      looks: [
        { at: [7, 1], early: true, pic: 'phone-dead', line: 'Maybe somebody on this island can charge it.' },
        { at: [7, 3], word: 'phone', line: 'It works! I can call home!' },
        { at: [7, 6], pic: 'phone-wet', line: "It's wet. Six hundred coins to fix it!" },
        { at: [7, 22], pic: 'phone-on', line: 'Fourteen messages from home!' }
      ] },
    /* July: Sunny Island, and the ticket that takes her to August */
    { id: 'stub', at: [7, 30], out: [9, 1], name: 'my ticket', line: '"One seat." So Daniel is still on the island.',
      looks: [{ at: [8, 30], line: 'It says something new! "Yesterday. One seat."' }] },
    /* August: Stillwater. Both go back over Pat's counter in November */
    { id: 'clockkey', at: [8, 30], out: [11, 24], back: true, name: 'the old clock key', line: 'Mr Song said, "Take it, in case it stops again."',
      looks: [{ at: [11, 24], early: true, line: 'It must go back, because the clock needs it more than I do.' }] },
    { id: 'tea', at: [8, 30], out: [11, 24], back: true, name: 'a tin of tea', line: 'Master Lin said, "A new pot, for a new day."',
      looks: [{ at: [11, 24], early: true, line: 'I can keep one gift from Stillwater, and I chose the cog.' }] },
    /* September: Kite Hill, the year she was six */
    { id: 'diary', at: [9, 1], early: true, out: [9, 30], name: 'my diary', line: 'I write in it every night.' },
    { id: 'peel', at: [9, 27], out: [9, 30], name: 'orange peel', line: "It's from my mother. I wanted to say \"Mum\"." },
    /* October: Ying */
    { id: 'label', first: true, at: [10, 12], out: [10, 30], name: 'his label', line: '"Daniel. Belongs to Chloe." He cut it off.' },
    { id: 'ring', first: true, at: [10, 26], out: [11, 25], back: true, name: "Old Bian's ring", line: 'Two little bowls inside, and no cut. A whole ring says: come back.',
      looks: [{ at: [11, 25], early: true, line: "I'd like to return it, because it has a long way to go." }] },
    /* November: The Crossing. The form fills up; what comes out of Daniel's bundle goes back, one world a day */
    { id: 'roomkey', at: [11, 1], out: [11, 30], name: 'my room key', line: 'One guest, one narrow bed.',
      looks: [{ at: [11, 14], pic: 'roomkey-2', line: 'A double room! But for the hotel, he is still luggage.' }] },
    { id: 'form', pic: 'form-0', at: [11, 3], out: [11, 30], name: 'my Going Home form', line: 'Four stamps: bank, room, returns, and the Manager.',
      looks: [
        { at: [11, 13], pic: 'form-1', line: 'The bank said yes! Three more stamps.' },
        { at: [11, 14], pic: 'form-2', line: 'The room is ours! Two more stamps.' },
        { at: [11, 25], pic: 'form-3', line: 'Everything is back. Now I only need the Manager.' },
        { at: [11, 29], pic: 'form-4', line: 'All four stamps. We can go home!' }
      ] },
    { id: 'costume', at: [11, 21], early: true, out: [11, 21], back: true, name: "the maid's dress", line: "I'd like to return it, because it belongs to the film." },
    { id: 'greenrobe', at: [11, 22], early: true, out: [11, 22], back: true, name: 'the green robe', line: "I'd like to return it, because I don't like the colour." },
    { id: 'umbrella', at: [11, 23], early: true, out: [11, 23], back: true, name: 'the black umbrella', line: "I'd like to return it. I'm afraid it's damaged." },
    { id: 'robes', at: [11, 24], early: true, out: [11, 24], back: true, name: 'three silk robes', line: "They were for the woman from tomorrow, and I'm going home." }
  ];

  /* One keepsake from every world (plans/the-year.md). In December they stand on her shelf. */
  var KEEPS = [
    { id: 'page', month: 3, place: 'Central Square', at: [3, 30], name: 'my script page', line: 'I still know all ten lines!' },
    { id: 'hairpin', month: 4, place: "Chang'an", at: [4, 27], kept: [11, 21], name: "Lady Wei's hairpin", line: 'She took it out of her own hair, for me.' },
    { id: 'sketch', month: 5, place: 'Bianjing', at: [5, 30], kept: [11, 22], name: 'a small drawing', line: 'Master Zhang drew the two of us on his bridge.' },
    { id: 'marble', month: 6, place: 'Shanghai', at: [6, 30], kept: [11, 23], name: 'a glass marble', line: 'Little Six said, "For the photo. Now we are even."' },
    { id: 'shell', month: 7, place: 'Sunny Island', at: [7, 29], kept: [11, 23], name: 'a pink shell', line: 'Old Li put a poem in it.',
      reads: ['A small green ring on a quiet hand.', 'The hand is gone. The ring goes on.'] },
    { id: 'cog', month: 8, place: 'Stillwater', at: [8, 30], kept: [11, 24], name: 'a brass cog', line: 'Mr Song gave me this. It comes from the big clock.' },
    { id: 'diary9', pic: 'diary', reads: 'diary', month: 9, place: 'Kite Hill', at: [9, 30], name: 'my diary', line: 'Thirty days with my dad.' },
    { id: 'bell', month: 10, place: 'Ying', at: [10, 29], kept: [11, 24], name: 'a bronze bell', line: 'Lady Fan said, "Ring it when you are too proud."' },
    { id: 'keytag', month: 11, place: 'The Crossing', at: [11, 30], name: 'our key tag', line: '"Room for two." And we both slept in it!' }
  ];

  /* What the screen itself says (ui/parts/bag-year.js), recorded like the rest */
  var SAY = {
    none: "There's nothing in here today. Let's go out!",
    lost: "Where is my bag? Dad's photo is in it!",
    photo: "Dad's photo is gone. It was in my bag.",
    keep: "Nothing here yet. I'd like to keep one thing from every month.",
    shelf: "They're all on my shelf at home now."
  };

  /* June: the day the bag is stolen and the day she buys a new one; the day her dad's photo goes with it and the day it is back.
     From then until December the photo has no paper frame: she left the frame with the children. While June is played, its own
     noBag and noPhoto (levels/06-june.js) have the last word; the months after it only need these. */
  var HIDE = [[6, 1], [6, 11]], PHOTO = [[6, 1], [6, 20]];
  var HOME = [12, 1];   // December: the keepsakes move to her shelf, and the photo has a frame again

  /* The picture of a coin in each month (the word stays the month's own). November: the kinds still in her bag until the bank
     has changed them. The pictures are 10 to 12 pixels wide, in the icon set's own way (ui/icons.js). */
  var PURSE = { 4: 'cash', 5: 'cash', 6: 'dollar', 8: 'token', 9: 'bill', 10: 'cowrie' };
  var OLD = [{ icon: 'cash', out: [11, 11] }, { icon: 'cashes', out: [11, 11] }, { icon: 'dollar', out: [11, 13] }, { icon: 'token', out: [11, 13] }, { icon: 'bill', out: [11, 13] }, { icon: 'cowrie', out: [11, 13] }];
  var COLOURS = { c: '#c07a3a', C: '#84491c', l: '#e6ab68', v: '#dfe3e6', V: '#98a0a8', e: '#7fa35c', E: '#4a6b34', a: '#f2dfc0', A: '#caa878' };
  var GRIDS = {
    cash: ['...kkkk...', '.kkllcckk.', '.klccccCk.', 'klckkkkcCk', 'klck..kcCk', 'kcck..kcCk', 'kcckkkkcCk', '.kccccCCk.', '.kkCCCCkk.', '...kkkk...'],
    cashes: ['..kkkk......', '.klccCk.....', 'klckkcCk....', 'kck..kCk....', 'kck..kkkkk..', 'kcckkklccCk.', '.kcCklckkcCk', '..kkkck..kCk', '....kck..kCk', '....kcckkcCk', '.....kcCCCk.', '......kkkk..'],
    dollar: ['...kkkk...', '.kkwvvvkk.', '.kwvVVvVk.', 'kwvVwvVvVk', 'kvvVvvVvVk', 'kvvVvvVvVk', 'kvvvVVvvVk', '.kvvvvvVk.', '.kkVVVVkk.', '...kkkk...'],
    token: ['...kkkk...', '.kkaaaakk.', '.kaaaeeAk.', 'kaaaeeEaAk', 'kaaeeEaaAk', 'kaaeEEaaAk', 'kaaEaaaaAk', '.kEaaaaAk.', '.kkAAAAkk.', '...kkkk...'],
    bill: ['kkkkkkkkkkkk', 'kaaaaaaaaaAk', 'kaeaaEEaaeAk', 'kaaaEaaEaaAk', 'kaaaEaaEaaAk', 'kaeaaEEaaeAk', 'kAAAAAAAAAAk', 'kkkkkkkkkkkk'],
    cowrie: ['...kkkk...', '..kwwaak..', '.kwwkaaAk.', '.kwakkaAk.', 'kwakkaaaAk', 'kwaakkaaAk', 'kwakkaaaAk', '.kaakkaAk.', '..kaakAk..', '...kkkk...']
  };

  window.BagThings = { SAY: SAY, THINGS: THINGS, KEEPS: KEEPS, HIDE: HIDE, PHOTO: PHOTO, HOME: HOME, PURSE: PURSE, OLD: OLD, GRIDS: GRIDS, COLOURS: COLOURS };
})();

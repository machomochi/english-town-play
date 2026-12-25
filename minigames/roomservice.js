/* EnglishTown mini-game: Room Service Round (November, at the linen trolley on the Guest Floors of The Crossing; a paid job).
   Plan: plans/11-november/mini-games.md, 7. One long corridor with six doors, sorted by year from 599 BC to 2126, and one big trolley.
     - A bell over a door rings. She pushes the trolley there (tap a door, hold the carpet, or the arrow keys) and knocks. The corridor
       slides apart at the door like two curtains, and she is in the room.
     - The guest asks for two to four things in whole sentences. She does them with her own hands, in any order: the window, the heating,
       the air conditioner, the lamp and the TV have two sides; pillows, blankets and towels come from the trolley and go on the bed or on
       the chair. She can change her mind as often as she likes. Then she asks "Is there anything else?", and the guest looks round.
     - Some of them send something to another guest: a hat, a poem on a towel, a parrot. It rides on the trolley until she finds the
       right year. The wrong door opens too, and somebody there has an opinion.
     - The last bell is the luggage room, at the other end of the lift.
   The room shows everything she does: snow comes in, the heating glows, the guest shivers. The town's other rounds (letters, trays,
   parcels) end at the door with one right thing; here the door is where it starts, and the answer is how the whole room looks.
   Levels: 1 two plain wishes, written; 2 three, with if, because, "one for the bed and one for the chair", written in the first half;
   3 up to four, only heard, asked sideways ("Somebody left a small sun on my wall"), with things she must leave alone or take away.
   Hearts: "anything else?" too early, or the wrong door for a present; once a guest. Trying things out costs nothing.
   Pictures: nov-roomservice.png (tools/draft/november/roomservice.py); the corridor, the walls and the people are the hotel's own.
   Parts of this file: who asks for what, words, the round, layout, a wish and the room, talking, her hands, the corridor, right and
   wrong, every moment, drawing the corridor, drawing a room, all lines.
   Needs minigames.js, parts.js, stage.js and guestform.js (MiniGames.hotel) first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,PAL=H.PAL,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P;
const KITP='assets/world/nov-roomservice.png';
const KIT={win0:[87,75,62,38],win1:[150,75,62,38],heat0:[190,186,54,22],heat1:[245,186,54,22],ac0:[27,213,50,19],ac1:[78,213,50,19],lamp0:[213,75,26,34],lamp1:[240,75,26,34],tv0:[77,0,38,48],tv1:[116,0,38,48],tv2:[155,0,38,48],bed:[194,0,78,48],throw:[185,213,40,17],chest:[0,120,78,34],chair:[0,75,38,44],pillow:[226,213,26,15],blanket:[0,234,26,14],towel:[27,234,24,13],dirty:[253,213,26,15],trolley:[0,0,76,74],bell0:[67,186,24,25],bell1:[92,186,24,25],bell2:[117,186,24,25],hat:[0,213,26,20],flower:[164,155,20,27],tea:[142,186,20,24],shoe:[129,213,28,18],letter:[158,213,26,18],book:[185,155,22,26],poem:[163,186,26,24],parrot:[64,75,22,40],parrot2:[39,75,24,41],w_hugh:[79,120,40,30],w_lan:[120,120,40,30],w_li:[161,120,40,30],w_shen:[202,120,40,30],w_jack:[243,120,40,30],w_ted:[0,155,40,30],w_rose:[41,155,40,30],w_kai:[82,155,40,30],w_vega:[123,155,40,30],pipe0:[208,155,66,26],pipe1:[0,186,66,26]};
const kit=(c,n,x,y,o)=>{const im=pic(KITP),q=KIT[n];if(!im||!q)return;c.imageSmoothingEnabled=false;const w=q[2]*2,h=q[3]*2;if(o&&o.sq){const k=o.sq;c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x-w*k*0.5),Math.round(y+h*k),Math.round(w*(1+k)),Math.round(h*(1-k)));return;}c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),w,h);};
const kw=n=>KIT[n][2]*2,kh=n=>KIT[n][3]*2;

/* ============================================ who asks for what ============================================ */
/* one wish: t how hard (1 to 3); l its lines, each with what she has to do: +heat turn it on or open it, -tv turn it off or shut it, ?win-
   only if it is open, =win0 leave it shut, bed:pillow:1 one more on the bed (chair:, or any: when both are fine), a minus takes away, dirty the
   old towel on the chair, give:hat:ted for another guest; in: how the room is before; ok: goodbye.
   miss: something isn't right; extra: nobody asked for that; no: a present for somebody else; all: goodbye when she carries something out;
   got: [who sent what, what they say when it comes] */
const WHO=[
 {id:'lan',who:'chu-courta',v:'bjw1',room:'599 BC',y:-599,wall:'rose',rug:['#8a2433','#c99130'],things:[{p:'cx-hatbox',x:145,y:4}],
  miss:'Something is still wrong.',extra:"Did I ask for that? I don't think so.",no:'Not for me, thank you. My boxes are full.',all:"That's all. Please walk slowly, or it gets away.",
  got:[['letter',"She likes my hair! She also has a question. How?"]],
  r:[{t:1,l:[['The wind in that white box is cold. Could you turn off the air conditioner?','-ac'],["And I'd like two pillows, please. My hair needs them both.",'any:pillow:2']],in:{pillow:0},ok:'Thank you. My hair says thank you, too.'},
   {t:1,l:[['The light in here is too honest. Could you turn it off, please?','-lamp'],["And I'd like a towel, please. A big one, for a big job.",'any:towel:1']],ok:'Thank you. Nobody sees me before breakfast.'},
   {t:2,l:[['The people on the TV are laughing at my hair. Could you turn it off?','-tv'],["It's too hot, so could you open the window a little?",'+win'],["And please take this old towel away. It isn't a hat.",'dirty']],in:{heat:1},ok:'Much better. Nobody is laughing now.'},
   {t:2,l:[['I found this hat in my tea. Could you take it to Room nineteen twenty?','give:hat:ted'],['And please close the window, before another one comes in.','-win']]},
   {t:3,l:[['There are five pillows on my bed, and I have only one head. Could you take two away?','bed:pillow:-2'],['If the heating is on, could you turn it off? My dress is too warm.','?heat-'],["And I'd like a blanket on the chair, for my feet.",'chair:blanket:1']],in:{pillow:5},ok:'One head, three pillows. Perfect.'}]},
 {id:'li',who:'cxli',v:'cxli',room:'762',y:762,wall:'wood',rug:['#5b6a62','#c4b294'],things:[],
  miss:"Almost, but it isn't quite right yet.",extra:"That's very kind, but I didn't ask for it.",no:"It's beautiful, but it isn't mine.",all:"That's everything. Go carefully, child.",
  got:[['flower','A flower, in this snow? Now I have to write all night.']],
  r:[{t:1,l:[["I can't see the moon with the light on. Could you turn it off, please?",'-lamp'],["And could you open the window? I'd like to hear the snow.",'+win']],ok:'There she is. Good evening, old friend.'},
   {t:1,l:[['The window is open, and my poems are flying away. Could you close it, please?','-win'],['And could I have another blanket? Summer is over.','any:blanket:1']],ok:'Thank you, child. Only two poems got out.'},
   {t:2,l:[['I wrote a poem on my towel. Could I have a clean one, please?','any:towel:1'],['And could you take the old one to Room nineteen thirty-seven? It needs music.','give:poem:rose']]},
   {t:2,l:[['The room is warm enough now. Could you turn off the heating and close the window?','-heat -win'],["And I'd like a blanket on the chair. The bed and I aren't speaking.",'chair:blanket:1']],ok:"Good night. I'll write you a poem, if I wake up."},
   {t:3,l:[["I don't need the pillow any more, because I'm not going to sleep. Could I have a blanket instead?",'bed:pillow:-1 any:blanket:1'],['If the light is off, please turn it on. I have to find my pen.','?lamp+'],["And please leave the window open. The moon is still talking.",'=win1']],ok:'The moon and I will be up all night. Thank you.'}]},
 {id:'shen',who:'song-m1',v:'bjm1',room:'1102',y:1102,wall:'cream',rug:['#23584b','#c99130'],things:[],
  miss:'Not yet. I can count, you know.',extra:"I didn't order that, and I won't pay for it.",no:"It isn't mine. But how much is it?",all:"That's all. And tell him who sent it!",
  got:[],
  r:[{t:1,l:[["The air conditioner is on, and I'm paying for it! Could you turn it off?",'-ac'],["And could I have one more pillow? They're free, aren't they?",'any:pillow:1']],ok:'Free pillows! I love this hotel.'},
   {t:1,l:[['My feet are cold. Could you turn on the heating, please?','+heat'],['And could you bring me two towels? One for me, and one for a friend.','any:towel:2']],ok:'Thank you. My friend pays very well for towels.'},
   {t:2,l:[['My tea gets cold in here, so could you close the window, please?','-win'],["And please turn on the heating. It's included, I asked.",'+heat'],["I'd like three towels, please. Small ones, for my tea cups.",'any:towel:3']],ok:'Thank you. Would you like to buy some tea?'},
   {t:3,l:[["Could you take this tea to Room fourteen fifteen? Tell him it's a gift. The next one isn't.",'give:tea:hugh'],["And I won't watch TV tonight, so could you turn it off?",'-tv'],['I asked for one blanket, and they sent me two. Could you take one back?','bed:blanket:-1']],in:{blanket:2}}]},
 {id:'hugh',who:'cxhugh',v:'cxhugh',room:'1415',y:1415,wall:'stone',rug:['#7a2a26','#d9c3a6'],things:[{p:'cx-sword',x:142,y:4}],
  miss:"That's not quite right, good lady.",extra:"I didn't ask for that, good lady.",no:"That isn't mine, good lady. But can I eat it?",all:"That's all, good lady. Thank you!",
  got:[['tea','Is it for drinking, or for washing?'],['shoe','My shoe! So he does have a heart.']],
  r:[{t:1,l:[['My room is as cold as my castle. Could you turn on the heating?','+heat'],["And I'd like another blanket, please.",'any:blanket:1']],in:{blanket:1},ok:"Warm at last! It's never like this in a castle."},
   {t:1,l:[["I can't sleep with the light on. Could you turn it off, please?",'-lamp'],['And could you bring me a towel? I had a bath with my boots on.','any:towel:1']],ok:'Thank you, good lady. The boots say thank you, too.'},
   {t:2,l:[["There are tiny people in that box, and they're shouting. Could you turn off the TV?",'-tv'],['If the window is open, please close it.','?win-'],["And I'd like two pillows. One for the bed, and one for the chair.",'bed:pillow:1 chair:pillow:1']],in:{pillow:0},ok:'Peace at last. The chair is for my horse.'},
   {t:2,l:[['This parrot sings louder than my horse. Could you take it to Room seventeen twenty?','give:parrot:jack'],["And if the light is on, please turn it off. I'm going to sleep.",'?lamp-']]},
   {t:3,l:[['Somebody left a small sun on my wall. Could you put it out, please?','-lamp'],["And take the pillow away, please. At home I sleep on a stone.",'bed:pillow:-1'],["But please don't touch the window. I'm watching my horse.",'=win0']],ok:'Dark, hard and cold. Now I can sleep.'}]},
 {id:'jack',who:'cxpirate',v:'cxpirate',room:'1720',y:1720,wall:'wood',rug:['#274c6e','#d6a945'],things:[{p:'cx-chest',x:140,y:4}],
  miss:"That's not it yet.",extra:'Who asked for that? Was it the parrot?',no:"It isn't mine. Who told you about me?",all:"That's all. And you got it from nobody!",
  got:[['parrot','There you are! Did you sign anything?']],
  r:[{t:1,l:[["There's snow on my parrot! Could you close the window, please?",'-win'],["And he'd like a towel. He's very wet.",'any:towel:1']],ok:'He says thank you. He also says a bad word. Sorry.'},
   {t:1,l:[['That box is looking at me. Could you turn off the TV, please?','-tv'],["And give me two more pillows. I'm building a ship.",'any:pillow:2']],ok:"She's a soft ship, but she's mine. Thank you!"},
   {t:2,l:[["I can't sleep in a bed that doesn't move. Could you put a pillow on the chair?",'chair:pillow:1'],['And turn off the light, please. Nobody must see me.','-lamp'],['But leave the TV on. The parrot likes the news.','=tv1']],ok:'Thank you. You never saw me, all right?'},
   {t:3,l:[['I found this shoe in my chest. Could you take it to Room fourteen fifteen, very quietly?','give:shoe:hugh'],['And if the window is closed, open it a little. The parrot goes out at night.','?win+']]},
   {t:3,l:[["It's as hot as Spain in here. Could you turn off the heating?",'-heat'],['And no blanket for me tonight. Give me one more pillow instead.','bed:blanket:-1 any:pillow:1'],["If the TV is on, turn it off. It's telling everybody my name.",'?tv-']],in:{blanket:1},ok:'Good. If anybody asks, I sleep in the lift.'}]},
 {id:'ted',who:'shman2',v:'shman2',room:'1920',y:1920,wall:'cream',rug:['#5a4a6e','#d8c79c'],things:[{p:'cx-umbrellas',x:144,y:4}],
  miss:'Nearly, miss. Have another look.',extra:"I didn't ask for that, miss. Did my wife?",no:'Not mine, miss. My wife says so, too.',all:"That's all, miss. Please don't read it.",
  got:[['hat','My hat! I had three at lunchtime.']],
  r:[{t:1,l:[['My wife is cold, so could you turn on the heating, please?','+heat'],["And she'd like two blankets. She always takes mine.",'any:blanket:2']],in:{blanket:0},ok:'Thank you, miss. One of them might be for me.'},
   {t:1,l:[["It's very warm in here, miss. Could you open the window, please?",'+win'],['And could we have one more pillow? My wife has both.','any:pillow:1']],in:{heat:1,pillow:2},ok:'Thank you, miss. Now I have one until midnight.'},
   {t:2,l:[["My wife is too cold, and I'm too hot. Could you open the window, and bring her a blanket?",'+win any:blanket:1'],["And turn off the TV, please. We've seen this one.",'-tv']],ok:"You've saved a marriage, miss."},
   {t:3,l:[["Would you mind turning off the air conditioner? My hat won't stay on.",'-ac'],["They gave me a towel, but I'd like a pillow instead.",'any:towel:-1 any:pillow:1'],["And could you take this letter to Room five ninety-nine? It's about her hair.",'give:letter:lan']],in:{towel:1}}]},
 {id:'rose',who:'si-band3',v:'band3',room:'1937',y:1937,wall:'rose',rug:['#5c3470','#e8b9c4'],things:[],
  miss:'Not quite, darling.',extra:"I didn't ask for that, darling.",no:"It isn't mine, darling. They usually send flowers.",all:"That's all, darling. Tell him I'll sing at nine.",
  got:[['poem','A poem, on a towel? Nobody ever wrote me one on silk.']],
  r:[{t:1,l:[["It's far too hot for this dress, darling. Could you turn off the heating?",'-heat'],['And open the window, please. I need air before I sing.','+win']],ok:'Perfect, darling. Come and hear me at nine.'},
   {t:1,l:[['Could you take this flower to Room seven sixty-two, darling? He cried at my song.','give:flower:li'],['And turn off the light, please.','-lamp']]},
   {t:2,l:[['Somebody else is singing on my TV, darling. Could you turn her off?','-tv'],["I'd like the light on, because I can't find my other shoe.",'+lamp'],['And two towels on the chair, please.','chair:towel:2']],ok:"You're a star, darling. I know one when I see one."},
   {t:3,l:[['My voice needs warm air, so no window and no air conditioner, please.','?win- -ac'],['If the heating is off, could you turn it on?','?heat+'],["And two blankets, please. One on the bed, and one on the chair for my piano player.",'bed:blanket:1 chair:blanket:1']],ok:'Warm enough for a love song. Thank you, darling.'}]},
 {id:'kai',who:'si-surfer',v:'surfer',room:'2026',y:2026,wall:'marble',rug:['#2f8fc0','#f2d99a'],things:[],
  miss:"Um, that's not quite it.",extra:"Oh! I didn't ask for that one.",no:"It isn't mine! Is it warm, though?",all:"That's all. Thanks!",
  got:[['book',"That's me on the cover! Why do I look so old?"]],
  r:[{t:1,l:[["I'm freezing! Could you turn off the air conditioner, please?",'-ac'],["And could I have three blankets? I'm from the beach.",'any:blanket:3']],in:{blanket:0},ok:"Oh, that's nice. Wake me up in July!"},
   {t:1,l:[['Could you take this hat to Room nineteen twenty? It came in through the window.','give:hat:ted'],["And please close the window. It's raining hats!",'-win']]},
   {t:2,l:[["It's still snowing on my bed. Could you close the window?",'-win'],['And if the heating is off, please turn it on.','?heat+'],["I'd like a towel, too. I'm not going swimming, I'm just going to wear it.",'any:towel:1']],ok:"You're the best! Now I have a scarf."},
   {t:3,l:[["I sleep on the chair now, because it's next to the heating. Could you put a pillow and a blanket on it?",'chair:pillow:1 chair:blanket:1'],['And leave the heating on! But you can turn off the light.','=heat1 -lamp']],ok:'Good night! Is it summer yet?'}]},
 {id:'vega',who:'cxvega',v:'cxvega',room:'2126',y:2126,wall:'marble',rug:['#394e77','#bcd2e8'],things:[{p:'cx-helmet',x:144,y:4}],
  miss:"That isn't right yet.",extra:"I didn't ask for that. Please put it back.",no:'Wrong room. And wrong century.',all:"That's all. Thank you, room service.",
  got:[],
  r:[{t:1,l:[["It's too bright to sleep. Could you turn off the light, please?",'-lamp'],["And I'd like two blankets. The moon was warmer than this.",'any:blanket:2']],in:{blanket:0},ok:'Thank you. In my time, the bed does all this.'},
   {t:1,l:[["I've seen snow on four planets, but never inside. Could you close the window?",'-win'],['And could you turn on the TV? I want to see how it ends.','+tv']],ok:'Ah, old TV. Everybody is so small in there.'},
   {t:2,l:[["I can't find the button. Could you turn off the air conditioner, please?",'-ac'],["And please don't open the window. I always hold my breath.",'=win0'],["I'd like a pillow on the chair. I sleep sitting up.",'chair:pillow:1']],ok:'Perfect. Ready for landing.'},
   {t:3,l:[["In my room there's summer in one corner and winter in the other. Could you turn them both off?",'-heat -ac'],["And I'd like to watch the old news. Could you turn on the TV?",'+tv'],["Would you mind taking this book to Room twenty twenty-six? It's about him.",'give:book:kai']]}]}];
const guest=id=>WHO.find(w=>w.id===id);
/* the last bell. n: from this level on there is one more line */
const HIM={id:'him',who:'cx-him',v:'bf',room:'Luggage',lug:true,wall:'brick',rug:['#6b4430','#c99130'],miss:'Nearly, Chloe!',extra:"I didn't ask for that, but I love the service.",
 r:[{l:[["It's cold down here, so could you turn on the heating?",'+heat'],['I gave my blanket to a dog. Could I have another one, please?','any:blanket:1'],['And if the window is open, could you close it? The harp is cold, too.','?win-',2]],ok:'Could you stay for five minutes? If it\'s included.',me:"It's included."},
  {l:[["Is this room service? I'd like a pillow, because this chest is very hard.",'any:pillow:1'],['If the heating is off, would you mind turning it on?','?heat+'],["And could you turn off the light? The man in armour can't sleep.",'-lamp',2]],ok:'Five stars. The service is beautiful, and so is the maid.',me:"I'll write that down, sir."},
  {l:[["There's snow coming in. Could you close the window, please?",'-win'],["And I'd like two blankets. One for me, and one for you, if you stay.",'any:blanket:2'],['And could you turn on the heating? Then you might stay longer.','+heat',2]],ok:"Now come and sit down. That's my last request.",me:"That's the best one today."}]};
const FONG='cxfong',HER='nar';
const SAY={hello:'Nine floors of guests, dear, and every one of them needs something.',how:'When a bell rings, push the trolley there. Then do what they ask.',ask:"When you're done, ask if there's anything else.",late:"I'll do this one, dear.",
 last:"One more bell, dear. It's the luggage room, and they may have their heating now.",good:"You're quicker than the lift, dear.",end:'Every room is quiet, and every pillow is somewhere. Thank you, dear!',poor:'A few pillows ended up in strange places. It happens to me every week.'};
const MINE={knock:'Hello, housekeeping!',done:['Is there anything else?','Would you like anything else?'],sir:'Would you like anything else, sir?',again:'Could you repeat that, please?',give:'I have something for you.'};

/* ====================================================== the words ====================================================== */
const KEY={turnon:/\bturn(ing)? (it |her |them )?(both )?on\b/i,turnoff:/\bturn(ing)? (it |her |them )?(both )?off\b/i,heating:/\bheating\b/i,airconditioner:/\bair conditioner\b/i,window:/\bwindow\b/i,open:/\bopen\b/i,close:/\bclosed?\b/i,light:/\blight\b/i,tv:/\bTV\b/,
 pillow:/\bpillows?\b/i,blanket:/\bblankets?\b/i,towel:/\btowels?\b/i,bed:/\bbed\b/i,chair:/\bchair\b/i,another:/\banother\b/i,more:/\bmore\b/i,instead:/\binstead\b/i,mind:/\bmind\b/i,could:/\bcould\b/i,would:/\bwould\b/i,bring:/\bbring\b/i,take:/\btak(e|ing)\b/i,put:/\bput\b/i,
 room:/\broom\b/i,cold:/\bcold\b/i,hot:/\bhot\b/i,warm:/\bwarm\b/i,two:/\btwo\b/i,three:/\bthree\b/i,hat:/\bhat\b/i,letter:/\bletter\b/i,flower:/\bflower\b/i,book:/\bbook\b/i,tea:/\btea\b/i,
 fourteen:/\bfourteen\b/i,fifteen:/\bfifteen\b/i,seventeen:/\bseventeen\b/i,nineteen:/\bnineteen\b/i,twenty:/\btwenty\b/i};
const wordsIn=s=>Object.keys(KEY).filter(k=>KEY[k].test(s));
const EASY=['turnon','turnoff','heating','airconditioner','window','open','close','light','tv','pillow','blanket','towel','bed','chair','another','more','could','would','bring','take','room','cold','hot'];
const IDS=[null,EASY,Object.keys(KEY),Object.keys(KEY)];

const SW=['win','heat','ac','lamp','tv'],KIND=['blanket','towel','pillow'],PLACES=['bed','chair'];

MiniGames.titles.roomservice='Room Service Round';
MiniGames.register('roomservice',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:FONG,capX:372,clock:[0,36,32,28],cfg:{warm:1,rush:2},minWords:4,maxWords:8,title:'ROOM SERVICE ROUND',
  card:{face:'assets/characters/face-cxfong.png',host:'Mrs Fong',goal:'Push the trolley to the right room, and do what the guest asks.'}};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=IDS[lv],ws=S.take(list,ctx,{n:7,month:11,only:w=>ok.indexOf(w.id)>=0}),ids=shuffle(EASY.filter(id=>S.word(id)));
  while(ws.length<4&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* four guests, and the last one */
  const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:Math.max(0,3-Math.min(2,fresh))};return ws;};
 const PLAN=[null,['n','g','n','n','n','n'],['n','g','n','n','g','n'],['g','n','g','n','n','n']];
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([KITP].concat([].concat.apply([],WHO.concat([HIM]).map(q=>S.hostPics(q.who))),S.hostPics(FONG),S.hostPics('cx-her')));
  this.steps=PLAN[this.level].slice();this.used={};this.done1={};this.rooms=this.chooseRooms();this.c=null;this.q=[];this.cur=null;this.last=null;this.mark=null;this.mode='start';this.mt=0;this.stT=rt.round===1?0.5:0.3;
  this.gap=0;this.n=0;this.goodN=0;this.missN=0;this.bot=0;this.puffs=[];this.ringN=0;this.sleep=null;this.hold=null;this.go=null;this.cart=null;
  this.her={x:252,row:0,fr:0,st:0,hop:0,cmd:null,todo:[],arms:[]};this.fong={x:124,row:0,st:0,in:0};this.cam=0;this.opens=[0,0,0,0,0,0,0];this.onView(rt.vw);
  if(rt.round===1&&!rt.auto){this.say(FONG,SAY.hello,'fong');if(rt.watch){this.say(FONG,SAY.how,'fong');this.say(FONG,SAY.ask,'fong');}}};
 /* checks/practice-pics.js waits for this: a guest who is asking */
 Object.defineProperty(g,'word',{get(){const l=this.cur;return this.mode==='room'&&l&&l.k==='ask'&&l.t>0.7?l.s:null;}});

 /* ================= the round: which six doors, and which bell comes next ================= */
 const gives=r=>{for(const l of r.l){const m=/give:(\w+):(\w+)/.exec(l[1]);if(m)return {k:m[1],to:m[2]};}return null;},fits=(r,lv)=>lv<2?r.t===1:lv<3?r.t===2:r.t>=2;
 g.chooseRooms=function(){
  const lv=this.level;let best=null,bs=-1;for(let i=0;i<60;i++){const a=shuffle(WHO).slice(0,6),has=id=>a.some(w=>w.id===id);let s=Math.random()*2,n=0;a.forEach(w=>w.r.forEach(r=>{const v=gives(r);if(v&&fits(r,lv)&&has(v.to))n++;}));s+=Math.min(n,lv<2?1:3)*3;if(this.rt.watch&&!has('hugh'))s-=20;if(s>bs){bs=s;best=a;}}
  return best.sort((a,b)=>a.y-b.y);};
 g.roomOf=function(id){return this.rooms.findIndex(w=>w.id===id);};
 g.choose=function(type,want){
  const lv=this.level,out=[],next=this.steps.filter(s=>s==='g').length;
  this.rooms.forEach((w,i)=>w.r.forEach(r=>{
   if(this.used[r.l[0][0]]||this.c0===i)return;const v=gives(r);if(type==='g'?!v:type==='n'&&v)return;if(v&&this.roomOf(v.to)<0)return;const f=fits(r,lv)||type==='x'&&r.t<lv;if(!f)return;const ws=wordsIn(r.l.map(l=>l[0]).join(' '));
   /* a guest who still has something to send later should not be used up now */
   const save=!v&&next>0&&w.r.some(q=>{const u=gives(q);return u&&fits(q,lv)&&this.roomOf(u.to)>=0;})?1.6:0;
   out.push({w,r,door:i,give:v,words:ws,score:Math.random()*1.5+(want&&ws.indexOf(want)>=0?2:0)-(this.done1[w.id]||0)*4-save+(lv>2&&r.t===3?1.2:0)});}));
  out.sort((a,b)=>b.score-a.score);return out[0]||null;};
 g.next=function(){
  const rt=this.rt,d=rt.dir,lv=this.level,top=d.q[0],ok=IDS[lv];
  if(!top&&d.finale){rt.nextTurn();this.finish();return;}
  let c=null;const want=top?top.word.id:null;
  if(!top){const r=pick(HIM.r);c={w:HIM,r,door:6,give:null,words:wordsIn(r.l.map(l=>l[0]).join(' ')),fin:true};}
  else if(top.phase==='show'){const i=this.roomOf('hugh'),r=guest('hugh').r[0];c={w:this.rooms[i],r,door:i,give:null,words:wordsIn(r.l.map(l=>l[0]).join(' '))};}
  else{const s=top.phase==='again'?'n':this.steps.shift()||'n';c=this.choose(s,want)||this.choose('n',want)||this.choose('g',want)||this.choose('x',want);if(!c){this.used={};c=this.choose('n',want)||this.choose('x',want);if(!c){this.finish();return;}}}
  const ids=c.words.filter(w=>ok.indexOf(w)>=0&&S.word(w)),main=want&&ids.indexOf(want)>=0?want:shuffle(ids)[0]||'room';
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.used[c.r.l[0][0]]=1;this.done1[c.w.id]=(this.done1[c.w.id]|0)+1;c.turn=t;c.st='ring';c.t=0;c.tries=0;c.lines=c.r.l.filter(l=>!l[2]||l[2]<=lv);t.said=c.lines.map(l=>l[0]).join(' ');this.set(c);
  S.moreTime(t,0.65+0.2*c.tasks.length);if(!t.demo)this.n++;this.c=c;this.c0=c.door;this.ringN=0;if(c.fin)this.say(FONG,SAY.last,'fong');};

 /* ================= a wish and the room ================= */
 g.set=function(c){
  const st={win:0,heat:0,ac:0,lamp:1,tv:0,bed:{pillow:1,blanket:0,towel:0},chair:{pillow:0,blanket:0,towel:0},dirty:0,gift:null,poem:0},o=c.r.in||{},T=c.tasks=[];
  if(c.w.lug)st.bed.pillow=0;['pillow','blanket'].forEach(k=>{if(o[k]!=null)st.bed[k]=o[k];});if(o.towel)st.chair.towel=o.towel;SW.forEach(k=>{if(o[k]!=null)st[k]=o[k];});
  c.lines.forEach((l,li)=>l[1].split(' ').forEach(s=>{let m;
   if(m=/^([+-])(\w+)$/.exec(s)){st[m[2]]=m[1]==='+'?0:1;T.push({li,k:'sw',id:m[2],to:m[1]==='+'?1:0});}
   else if(m=/^\?(\w+)([+-])$/.exec(s)){const to=m[2]==='+'?1:0;st[m[1]]=Math.random()<0.62?1-to:to;T.push({li,k:'sw',id:m[1],to});}
   else if(m=/^=(\w+)([01])$/.exec(s)){st[m[1]]=+m[2];T.push({li,k:'sw',id:m[1],to:+m[2],keep:1});}
   else if(m=/^(\w+):(\w+):(-?\d+)$/.exec(s))T.push({li,k:'it',at:m[1],id:m[2],n:+m[3]});
   else if(s==='dirty'){st.dirty=1;T.push({li,k:'dirty'});}
   else if(m=/^give:(\w+):(\w+)$/.exec(s)){st.gift=m[1];T.push({li,k:'gift',id:m[1],to:m[2]});}}));
  /* from level 2 on the TV may be on without anybody talking about it */
  if(this.level>1&&!c.w.lug&&!T.some(q=>q.id==='tv')&&Math.random()<0.35)st.tv=1;
  c.s=st;const tg=c.tg={min:{bed:{},chair:{}},tot:{}};SW.forEach(k=>{const q=T.find(a=>a.k==='sw'&&a.id===k);tg[k]=q?q.to:st[k];});
  KIND.forEach(k=>{let tot=0;PLACES.forEach(p=>{const d=T.filter(q=>q.k==='it'&&q.id===k&&q.at===p).reduce((a,q)=>a+q.n,0);tg.min[p][k]=st[p][k]+d;tot+=tg.min[p][k];});const any=T.filter(q=>q.k==='it'&&q.id===k&&q.at==='any').reduce((a,q)=>a+q.n,0);tot+=any;
   /* "take it away" with no place named: it may go from anywhere */if(any<0)PLACES.forEach(p=>{tg.min[p][k]=Math.max(0,tg.min[p][k]+any);});tg.tot[k]=tot;});};
 /* what isn't right yet: {id: the thing to ring, li: the line it was in (-1: nobody asked)} */
 g.fault=function(){
  const c=this.c,s=c.s,tg=c.tg,T=c.tasks,out=[],li=f=>{const q=T.find(f);return q?q.li:-1;};
  SW.forEach(k=>{if(s[k]!==tg[k])out.push({id:k,li:li(q=>q.id===k)});});if(s.gift)out.push({id:'gift',li:li(q=>q.k==='gift')});if(s.dirty)out.push({id:'chair',li:li(q=>q.k==='dirty')});
  KIND.forEach(k=>{const tot=s.bed[k]+s.chair[k],a=q=>q.k==='it'&&q.id===k;let bad=null;PLACES.forEach(p=>{if(!bad&&s[p][k]<tg.min[p][k])bad={id:p,li:li(q=>a(q)&&q.at===p)};});if(!bad&&tot<tg.tot[k])bad={id:k,li:li(a)};if(!bad&&tot>tg.tot[k])bad={id:PLACES.find(p=>s[p][k]>tg.min[p][k])||'bed',li:li(a)};if(bad){if(bad.li<0)bad.li=li(a);out.push(bad);}});
  return out.sort((a,b)=>(a.li<0?9:a.li)-(b.li<0?9:b.li))[0]||null;};
 /* the next thing to do, for the example, the hint and the checks */
 g.step1=function(){
  const c=this.c,s=c.s,tg=c.tg,arms=this.her.arms,n=k=>arms.filter(a=>a===k).length;
  for(const q of c.tasks)if(q.k==='sw'&&s[q.id]!==q.to)return q.id;for(const k of SW)if(s[k]!==tg[k])return k;if(s.gift)return 'gift';if(n('dirty'))return 'bag';if(s.dirty&&!arms.length)return 'chair';
  const want={bed:[],chair:[]},all={};KIND.forEach(k=>{const tot=s.bed[k]+s.chair[k];let need=0;PLACES.forEach(p=>{for(let i=s[p][k];i<tg.min[p][k];i++){want[p].push(k);need++;}});for(let i=tot+need;i<tg.tot[k];i++){want.bed.push(k);need++;}all[k]=need;});
  if(KIND.some(k=>n(k)>all[k]))return 'bag';
  for(const k of KIND)for(const p of PLACES)if(s[p][k]>tg.min[p][k]&&s.bed[k]+s.chair[k]+all[k]>tg.tot[k]){if(arms.length)return 'bag';return p==='chair'?'chair':k==='pillow'?'bedp':'bedb';}
  for(const p of PLACES)if(want[p].length){const w=want[p].slice(0,4);for(const k of KIND)if(n(k)<w.filter(x=>x===k).length)return k;return arms.length>w.length?'bag':p;}
  return arms.length?'bag':'done';};

 /* ================= layout ================= */
 const GX=424,BX=482,DX=i=>i>5?1838:372+i*250,END=1964,MARGIN=140;
 g.onView=function(v){
  const ex=Math.max(0,v.H-v.bot-296),F=this.F=2*Math.round((206+Math.min(ex,150)*0.5+v.top*0.6)/2);this.lane=F+Math.round(56+Math.min(ex,150)*0.14);this.cy=Math.round(Math.min(v.H-v.bot-3,this.lane+31));this.top=Math.round(41+v.top);this.fl=Math.round(v.H-v.bot);
  this.btn={x:404,y:this.fl-41,w:230,h:36};this._pan=null;this._lobby=null;if(this.fin)this.fin.stop();this.hold=null;this.camTo(1);};
 g.camTo=function(e){const v=this.rt.vw,x=Math.max(v.l*0,Math.min(END-640,this.her.x+40-320));this.cam+=(x-this.cam)*e;};
 /* everything in a room that she can touch: where it is, and where she stands for it */
 g.box=function(id){
  const F=this.F,lug=this.c&&this.c.w.lug,ty=this.cy-kh('trolley');
  switch(id){
   case 'win':return {x:14,y:F-148,w:124,h:76,s:128,row:3};case 'lamp':return {x:156,y:F-146,w:52,h:68,s:182,row:3};
   case 'heat':return lug?{x:192,y:F-62,w:132,h:52,s:226,row:3}:{x:194,y:F-42,w:108,h:44,s:286,row:3};
   case 'ac':return lug?null:{x:530,y:F-96,w:100,h:38,s:576,row:3,hop:1};case 'tv':return lug?null:{x:450,y:F-92,w:76,h:96,s:486,row:3};
   case 'chair':return lug?null:{x:316,y:F-62,w:76,h:88,s:304,row:2};
   case 'bed':return {x:BX,y:F-(lug?26:50),w:156,h:lug?68:96,s:476,row:2};case 'bedp':return {x:BX+78,y:F-(lug?30:48),w:78,h:lug?72:94,s:480,row:2};case 'bedb':return {x:BX,y:F-(lug?26:34),w:78,h:lug?68:80,s:476,row:2};
   case 'pillow':return {x:0,y:ty+2,w:56,h:62,s:176,row:1};case 'towel':return {x:56,y:ty+2,w:52,h:62,s:176,row:1};case 'blanket':return {x:0,y:ty+66,w:112,h:54,s:176,row:1};case 'bag':return {x:112,y:ty+36,w:40,h:94,s:180,row:1};
   case 'gift':return this.c&&this.c.s.gift==='poem'?{x:326,y:F-66,w:56,h:56,s:304,row:2}:{x:GX-74,y:this.gy()-86,w:50,h:62,s:GX-58,row:2};
   case 'guest':return {x:GX-24,y:this.gy()-110,w:48,h:108,s:GX-58,row:2};case 'done':return this.btn;}
  return null;};
 g.gy=function(){return this.F+28;};
 const inn=(q,x,y,m)=>!!q&&x>=q.x-m&&x<=q.x+q.w+m&&y>=q.y-m&&y<=q.y+q.h+m;
 g.things=function(){
  const c=this.c,o=[];if(!c)return o;const lug=c.w.lug,arms=this.her.arms.length;if(this.canDone())o.push('done');if(c.s.gift)o.push('gift');o.push('pillow','towel','blanket','bag');if(!lug)o.push('chair');
  if(arms)o.push('bed');else o.push('bedp','bedb');if(!lug)o.push('ac','tv');o.push('win','lamp','heat','guest');return o;};
 g.canDone=function(){const c=this.c;return !!c&&c.st==='open'&&c.heard;};
 g.spot=function(x,y){const a=this.things();for(const id of a)if(id!=='guest'&&inn(this.box(id),x,y,0))return id;for(const id of a)if(inn(this.box(id),x,y,id==='done'?5:3))return id;return null;};
 g.doorR=function(i){const x=DX(i)-this.cam;return i>5?{x:x-64,y:this.F-132,w:128,h:134}:{x:x-32,y:this.F-124,w:64,h:126};};

 /* ================= talking: one line after the other ================= */
 g.say=function(v,s,k,o){this.q.push(Object.assign({v,s,k},o||{}));};
 g.talking=function(){return !!this.cur||this.q.length>0;};
 g.hush=function(all){this.q=all?[]:this.q.filter(l=>l.k!=='ask');this.cur=null;this.rt._talk=(this.rt._talk|0)+1;this.rt.talkT=0;const Sn=window.Snd;if(Sn&&Sn.stopSay)try{Sn.stopSay();}catch(e){}};
 g.talkStep=function(dt){
  const l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;if(!l.over){l.over=true;l.w=0;}l.w+=dt;if(l.w<(l.k==='ask'?0.22:l.k==='me'?0.1:0.4))return;if(l.k==='ask'){this.last=l;if(l.end&&l.c)l.c.heard=true;}this.cur=null;return;}
  if(this.q.length)this.start(this.q.shift());};
 g.start=function(l){
  const rt=this.rt,slow=!!(l.slow||l.k==='ask'&&(rt.dir.slow||l.c&&l.c.turn.slow&&this.level<3));this.cur=l;l.t=0;l.over=false;l.done=false;const n=l.s.length;l.min=0.4+n*0.042;l.max=2.5+n*0.16;
  S.speak(rt,[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 /* the whole wish, or one line of it */
 g.ask=function(c,o){o=o||{};const a=o.li!=null?[o.li]:c.lines.map((l,i)=>i);a.forEach((i,j)=>this.say(c.w.v,c.lines[i][0],'ask',{c,li:i,slow:o.slow,end:j===a.length-1}));};
 g.again=function(slow){
  const c=this.c;if(!c||c.turn.done)return;if(this.cur&&this.cur.k!=='ask'&&this.cur.k!=='carry')return;
  if(this.mode==='room'&&c.st==='open'){this.hush();this.say(HER,MINE.again,'me');this.ask(c,{slow});}
  else if(this.mode==='hall'&&c.st==='carry'){this.hush(true);const q=c.tasks.find(t=>t.k==='gift');this.say(c.w.v,c.lines[q.li][0],'carry',{c,slow});}};

 /* ================= her hands ================= */
 g.live=function(){return this.rt.state==='play'&&!this.rt.ending&&(this.mode==='hall'||this.mode==='room'&&!!this.c&&this.c.st==='open');};
 g.targets=function(){
  if(!this.live())return [];if(this.mode==='room')return this.things().map(id=>Object.assign({id},this.box(id)));
  const o=[];for(let i=0;i<7;i++){if(i>5&&!(this.c&&this.c.door===6))continue;const q=this.doorR(i);if(q.x>-20&&q.x+q.w<660)o.push(Object.assign({id:'d'+i},q));}const a=this.arrow();if(a)o.push(a);return o;};
 g.pick=function(id){if(!this.live())return;if(this.mode==='room'){this.act(id);return;}if(id==='far'){this.walkTo(this.c.door);return;}this.walkTo(+id.slice(1));};
 g.onDown=function(x,y){
  if(!this.live())return false;
  if(this.mode==='hall'){const a=this.arrow();if(a&&inn(a,x,y,4)){this.walkTo(this.c.door);return true;}for(let i=0;i<7;i++)if((i<6||this.c&&this.c.door===6)&&inn(this.doorR(i),x,y,4)){this.walkTo(i);return true;}this.go=null;this.hold={hall:true,x};return true;}
  /* a tap on the bubble: the next line of the wish, alone */
  const k=this.c;if(k.heard&&this.bubR&&inn(this.bubR,x,y,0)&&(!this.cur||this.cur.k==='ask')){const n=k.lines.length,l=this.cur||this.last,i=l?(l.li+1)%n:0;this.hush();this.ask(k,{li:i,slow:l&&l.li===i});return true;}
  const id=this.spot(x,y);if(!id)return false;const src=KIND.indexOf(id)>=0||!this.her.arms.length&&(id==='chair'||id==='bedp'||id==='bedb');
  if(!src){this.act(id);return true;}this.hold={id,x0:x,y0:y,x,y,on:false};return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;if(h.hall){h.x=x;return;}h.x=x;h.y=y;if(!h.on&&Math.hypot(x-h.x0,y-h.y0)>9){h.what=KIND.indexOf(h.id)>=0?h.id:this.topOf(h.id);if(!h.what){this.hold=null;return;}h.on=true;Sound.pick();}};
 g.onUp=function(x,y,cancelled){
  const h=this.hold;this.hold=null;if(!h||h.hall||cancelled||!this.live())return;if(!h.on){this.act(h.id);return;}
  /* pulled from one place to another: she takes it and puts it there */
  const hy=h.y-S.holdY()*0.6,to=['bed','chair','bag'].find(id=>inn(this.box(id),h.x,hy,6))||(inn({x:0,y:this.cy-150,w:112,h:150},h.x,hy,0)?'bag':null),from=KIND.indexOf(h.id)>=0?null:h.id==='chair'?'chair':'bed';
  if(!to||to===from||!from&&to==='bag'){Sound.tone(260,0.06,'triangle',0.05,180);return;}const a=this.her.todo;if(a.length>5)return;a.push(from?{k:'grab',id:h.id,what:h.what}:{k:'take',id:h.id});a.push({k:to==='bag'?'bag':'put',id:to,what:h.what});};
 g.onHear=function(){if(this.live())this.again(false);};
 g.onHint=function(){
  if(!this.live()||!this.c)return;const c=this.c,t=c.turn;if(this.mode==='hall'&&c.st==='ring'){this.walkTo(c.door);return;}if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();c.show=true;
  if(this.mode==='room')this.mark={id:this.step1(),t:2.6};this.again(true);};
 /* what lies on top of the chair, or in that half of the bed */
 g.topOf=function(id){const s=this.c.s;if(id==='chair')return s.dirty?'dirty':KIND.slice().reverse().find(k=>s.chair[k]>0)||null;return id==='bedp'?(s.bed.pillow?'pillow':null):s.bed.blanket?'blanket':s.bed.towel?'towel':s.bed.pillow?'pillow':null;};
 /* a touch becomes something for her to do; she does them one after the other */
 g.act=function(id){
  const c=this.c,h=this.her;if(!c||c.st!=='open')return;if(id==='guest'){this.again(true);return;}if(h.todo.length>5)return;const all=h.arms.concat(h.todo.filter(q=>q.k==='take'||q.k==='grab')).length;
  this.tick={id,t:0.3};if(id==='done'){if(this.canDone()){h.todo.push({k:'done',id});c.st='asked';Sound.pick();}return;}
  if(SW.indexOf(id)>=0){h.todo.push({k:'sw',id});Sound.pick();return;}if(id==='gift'){if(!h.todo.some(q=>q.k==='gift'))h.todo.push({k:'gift',id});Sound.pick();return;}
  if(KIND.indexOf(id)>=0){if(all>3&&!h.todo.some(q=>q.k==='put'||q.k==='bag')){this.shake=0.3;Sound.tone(240,0.07,'triangle',0.05,170);return;}h.todo.push({k:'take',id});Sound.pick();return;}
  if(id==='bag'){h.todo.push({k:'bag',id});Sound.pick();return;}
  const full=h.arms.length>0||h.todo.some(q=>q.k==='take'||q.k==='grab');if(full)h.todo.push({k:'put',id:id==='chair'?'chair':'bed'});else{const w=this.topOf(id);if(!w){Sound.tone(260,0.05,'triangle',0.05,200);return;}h.todo.push({k:'grab',id,what:w});}Sound.pick();};
 const NOISE={win:v=>{Sound.tone(v?300:420,0.1,'triangle',0.08,v?520:220);if(v)Sound.tone(900,0.35,'sine',0.02,500,0.05);else Sound.tone(150,0.06,'square',0.05,90,0.09);},heat:v=>{for(let i=0;i<4;i++)Sound.tone(700+(v?i*90:-i*90),0.03,'square',0.03,null,i*0.05);},ac:v=>Sound.tone(v?880:1180,0.12,'sine',0.06,v?1180:660),lamp:v=>Sound.tone(v?1500:1000,0.03,'square',0.05,700),tv:v=>Sound.tone(v?500:1300,0.09,'square',0.03,v?1500:200)};
 g.does=function(q){
  const c=this.c,s=c.s,h=this.her,b=this.box(q.id)||{x:0,y:0,w:0,h:0},mid=[b.x+b.w/2,b.y+b.h/2];
  if(q.k==='sw'){s[q.id]=1-s[q.id];NOISE[q.id](s[q.id]);h.up=0.22;if(b.hop)h.hop=0.25;this.puff(mid[0],mid[1],s[q.id]?'#fff0b4':'#cfd8ea');}
  else if(q.k==='take'){if(h.arms.length<4){h.arms.push(q.id);h.pop=0.14;Sound.tone(420+h.arms.length*60,0.06,'triangle',0.07,560);}}
  else if(q.k==='grab'){const p=q.id==='chair'?'chair':'bed';if(h.arms.length>3)return;if(q.what==='dirty'){if(!s.dirty)return;s.dirty=0;}else{if(!s[p][q.what])return;s[p][q.what]--;}h.arms.push(q.what);h.pop=0.14;Sound.tone(480,0.06,'triangle',0.07,620);}
  else if(q.k==='put'){const go=h.arms.filter(a=>a!=='dirty'&&(!q.what||a===q.what));if(!go.length){if(h.arms.length)this.shake=0.3;return;}go.forEach(a=>{h.arms.splice(h.arms.indexOf(a),1);s[q.id][a]++;});this.land={id:q.id,t:0.16};Sound.tone(190,0.09,'sine',0.13,120);this.puff(mid[0],q.id==='bed'?b.y+34:b.y+44,'#ffffff');}
  else if(q.k==='bag'){if(!h.arms.length){this.shake=0.3;return;}const go=q.what?[q.what]:h.arms.slice();go.forEach(a=>{const i=h.arms.indexOf(a);if(i>=0)h.arms.splice(i,1);});Sound.tone(240,0.12,'sine',0.1,100);}
  else if(q.k==='gift'){if(!s.gift)return;this.cart=s.gift;s.gift=null;Sound.right(0);this.puff(mid[0],mid[1],'#fff0b4');}
  else if(q.k==='done'){h.arms=[];this.say(HER,c.fin?MINE.sir:MINE.done[this.n%2],'me',{then:'judge'});}};
 g.puff=function(x,y,col){for(let i=0;i<7;i++){const a=i/7*6.28+0.4;this.puffs.push({x,y,vx:Math.cos(a)*(46+i%3*14),vy:Math.sin(a)*34-18,t:0.34,col});}};

 /* ================= the corridor ================= */
 /* with a present she stops just past the door, so she can see who opens */
 g.walkTo=function(i){this.go={x:DX(i)+(this.c&&this.c.st==='carry'?48:-8),door:i};Sound.pick();};
 g.knock=function(i){
  const c=this.c;this.her.row=c&&c.st==='carry'?1:3;for(let k=0;k<3;k++)Sound.tone(190,0.045,'square',0.07,120,k*0.12);
  if(c&&c.st==='ring'&&i===c.door){c.st='knock';this.hush(true);if(!c.fin)this.say(HER,MINE.knock,'me');this.enter();return;}
  if(c&&c.st==='carry'&&i!==c.door){const w=this.rooms[i];if(!w){return;}this.at={i,w,t:0};if(w.id===c.give.to)this.gave(w,i);else this.notHere(w,i);return;}
  /* nobody rang here: somebody is asleep, and it costs nothing */
  if(i<6)this.sleep={i,t:1.3};};
 g.enter=function(){this.mode='enter';this.mt=0;this.her.todo=[];this.her.cmd=null;this.her.arms=[];this.last=null;this.mark=null;this._lobby=null;this.fong.in=0;this.sx=DX(this.c.door)-this.cam;this.hx=this.her.x-this.cam;Sound.tone(300,0.12,'triangle',0.05,520,0.3);};
 g.leave=function(){const c=this.c;this.mode='exit';this.mt=0;this.last=null;this.mark=null;this.her.todo=[];this.her.arms=[];this.rx=this.her.x;this.her.x=DX(c.door)-8;this.camTo(1);this.sx=DX(c.door)-this.cam;this.hx=this.her.x-this.cam;this.fong.x=this.her.x-120;if(c.door>5)this.fong.x=this.her.x-150;Sound.tone(420,0.12,'triangle',0.05,240);};
 /* an arrow with the bell, when the door is outside the picture */
 g.arrow=function(){const c=this.c;if(this.mode!=='hall'||!c||c.st!=='ring')return null;const x=DX(c.door)-this.cam,v=this.rt.vw;if(x>10&&x<630)return null;const y=this.F-68;return x>320?{id:'far',x:570,y,w:66,h:58,d:1}:{id:'far',x:4,y,w:66,h:58,d:-1};};

 /* ================= right and wrong ================= */
 g.miss=function(c,li){
  const rt=this.rt,t=c.turn;this.missN++;if(t.missed||t.demo)return;const ok=IDS[this.level],ids=(li>=0?wordsIn(c.lines[li][0]):[]).filter(x=>ok.indexOf(x)>=0&&S.word(x)&&x!=='could'&&x!=='room'),id=ids.indexOf(t.word.id)>=0?t.word.id:ids[0]||t.word.id;
  if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);};
 g.win=function(c,x,y){const rt=this.rt,t=c.turn;if(t.done)return;this.goodN++;if(!t.missed&&!t.hint&&!t.demo)c.words.filter(w=>IDS[this.level].indexOf(w)>=0&&S.word(w)).forEach(w=>rt.test(w,true));rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-10);rt.endTurn(t);};
 g.judge=function(){
  const c=this.c,rt=this.rt,f=this.fault();if(!c||c.turn.done)return;
  if(!f){c.st='ok';this.mark=null;this.last=null;const x=GX,y=this.gy()-70;
   if(c.give){c.st='pack';Sound.right(1);const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.8);this.say(c.w.v,c.w.all,'thx',{c});}
   else{this.win(c,x,y);this.say(c.w.v,c.r.ok,'thx',{c});if(c.r.me)this.say(HER,c.r.me,'me',{c});}return;}
  c.tries++;const b=this.box(f.id);rt.fxWrong(b.x+b.w/2,b.y+b.h/2);this.miss(c,f.li);if(rt.failed)return;c.st='open';c.show=true;if(f.li<0||this.level<3||c.tries>1)this.mark={id:f.id,bad:1,t:4};
  this.say(c.w.v,f.li<0?c.w.extra:c.w.miss,'miss',{c});if(f.li>=0)this.ask(c,{li:f.li,slow:true});const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.6);};
 /* where that door will be when the picture has stopped moving */
 g.atX=function(i){return DX(i)-Math.max(0,Math.min(END-640,this.her.x+40-320));};
 g.gave=function(w,i){const c=this.c;c.st='gave';this.hush(true);this.say(HER,MINE.give,'me');this.say(w.v,w.got.find(q=>q[0]===c.give.k)[1],'door',{w,i,then:'gone'});this.cart=null;this.at.gift=c.give.k;this.win(c,this.atX(i),this.F-60);};
 g.notHere=function(w,i){
  const c=this.c,rt=this.rt;c.tries++;this.hush(true);rt.fxWrong(this.atX(i),this.F-60);const q=c.tasks.find(t=>t.k==='gift');this.miss(c,q.li);if(rt.failed)return;c.show=true;this.say(w.v,w.no,'door',{w,i});this.say(c.w.v,c.lines[q.li][0],'carry',{c,slow:true});const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.6);};
 /* no time left: Mrs Fong does it, and shows how */
 g.onTimeUp=function(turn){
  const c=this.c;this.missN++;this.hold=null;if(this.fin.busy()){this.fin.p=null;this.fin.down=false;}this.rt.endTurn(turn);if(!c||c.turn!==turn)return;this.hush(true);this.go=null;this.mark=null;
  if(this.rt.failed)return;this.say(FONG,SAY.late,'fong');if(this.mode==='room'){c.st='late';c.lt=0.5;this.her.todo=[];this.her.arms=[];this.fong.in=0.001;}else if(this.mode!=='enter'){this.c=null;this.cart=null;this.gap=0.6;}else c.st='late';};

 /* ================= every moment ================= */
 g.update=function(dt){
  const rt=this.rt,h=this.her;if(this.stT>0)this.stT-=dt;['tick','land','mark','sleep'].forEach(k=>{const q=this[k];if(q&&(q.t-=dt)<=0)this[k]=null;});if(this.shake>0)this.shake-=dt;if(h.up>0)h.up-=dt;if(h.hop>0)h.hop-=dt;if(h.pop>0)h.pop-=dt;
  this.puffs=this.puffs.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;return p.t>0;});
  const was=this.cur;this.talkStep(dt);if(was&&!this.cur&&was.then&&!rt.ending)this[was.then==='judge'?'judge':'gone']();if(this.talking())rt.talkT=Math.max(rt.talkT,0.11);
  this.mt+=dt;const go=dt*Math.max(1,rt.speed());
  if(this.mode==='enter'&&this.mt>0.62){this.mode='room';h.x=176;h.row=2;const c=this.c;if(c.st==='knock'){c.st='open';c.t=0;const cl=c.turn.clock;if(cl)cl.t=cl.max;this.ask(c);}else if(c.st==='late'){c.lt=0.4;this.fong.in=0.001;}}
  else if(this.mode==='exit'&&this.mt>0.55){this.mode=this.fini?'over':'hall';const c=this.c;if(c&&c.st==='pack'){c.st='carry';this.go=null;}else{this.c=null;this.gap=0.25;if(this.goodN===3&&!this.told&&!this.fini&&rt.dir.q.length){this.told=1;this.say(FONG,SAY.good,'fong');}}}
  if(this.mode==='start'){if(rt.auto)this.hush(true);if(this.stT<=0&&!this.talking())this.mode='hall';this.fongStep(dt);return;}
  if(this.mode==='over'){this.fongStep(dt);this.camTo(1-Math.exp(-5*dt));if(!this.told2){this.told2=1;this.ot=0;if(!rt.auto||rt.timeScale<3)this.say(FONG,this.missN>3?SAY.poor:SAY.end,'fong');}this.ot+=dt;if(this.ot>0.5&&!this.talking()&&!this.ended){this.ended=1;Sound.star(2);rt.endRound();}return;}
  if(rt.ending)return;
  if(this.mode==='room')this.roomStep(dt,go);else if(this.mode==='hall')this.hallStep(dt,go);
  this.auto(dt);this.fin.step(dt);};
 g.finish=function(){this.fini=true;if(this.mode==='hall')this.mode='over';};
 g.fongStep=function(dt){const f=this.fong,to=this.mode==='start'?124:this.her.x-138,d=to-f.x;if(Math.abs(d)>(f.go?6:46)){f.go=true;const m=Math.sign(d)*Math.min(Math.abs(d),150*dt);f.x+=m;f.st+=dt*7;f.row=d>0?2:1;}else{f.go=false;f.row=0;f.st=0;}};
 g.walk=function(x,v,dt){const h=this.her,d=x-h.x,m=Math.min(Math.abs(d),v*dt);if(Math.abs(d)<0.5){h.x=x;h.st=0;h.move=0;return true;}h.x+=Math.sign(d)*m;h.row=d>0?2:1;h.st+=m*0.034;h.move=1;return false;};
 g.roomStep=function(dt,go){
  const c=this.c,h=this.her;c.t+=dt;
  if(c.st==='late'){this.fong.in=Math.min(1,this.fong.in+dt*1.8);c.lt-=dt;if(c.lt<=0&&this.fong.in>=1){const f=this.fault();if(f){this.setRight(f);c.lt=0.4;}else if(!this.talking()&&c.lt<-0.7)this.leave();}if(this.walk(176,300,dt))h.row=2;return;}
  if(!h.cmd&&h.todo.length)h.cmd=h.todo.shift();
  if(h.cmd){const q=h.cmd,b=q.k==='done'?{s:300,row:2}:this.box(q.id);if(!b){h.cmd=null;return;}if(this.walk(b.s,430,go)){h.row=b.row;h.w=(h.w||0)+go;if(h.w>0.07){h.w=0;h.cmd=null;this.does(q);h.idle=0;}}return;}
  h.move=0;h.idle=(h.idle||0)+dt;if(h.idle>0.35&&!this.talking())h.row=0;else if(h.idle>0.25&&(c.st==='open'||c.st==='ok'))h.row=h.x<GX?2:1;
  if((c.st==='ok'||c.st==='pack')&&!this.talking()&&h.idle>0.3)this.leave();};
 /* Mrs Fong's quick hands: one thing at a time, with a ring round it */
 g.setRight=function(f){const c=this.c,s=c.s,tg=c.tg;this.mark={id:f.id,t:0.9};this.land={id:f.id,t:0.16};Sound.tone(520,0.07,'triangle',0.07,700);if(SW.indexOf(f.id)>=0){s[f.id]=tg[f.id];return;}if(f.id==='gift'){s.gift=null;return;}if(s.dirty){s.dirty=0;return;}
  KIND.forEach(k=>{PLACES.forEach(p=>{s[p][k]=tg.min[p][k];});const more=tg.tot[k]-s.bed[k]-s.chair[k];if(more>0)s.bed[k]+=more;});};
 g.gone=function(){this.at=null;this.c=null;this.gap=0.3;};
 g.hallStep=function(dt,go){
  const rt=this.rt,h=this.her,c=this.c;if(c)c.t+=dt;const busy=c&&(c.st==='gave'||this.at&&this.cur&&this.cur.k==='door');
  for(let i=0;i<7;i++){const w=this.at&&this.at.i===i?1:0;this.opens[i]+=(w-this.opens[i])*(1-Math.exp(-14*dt));}
  if(this.at){this.at.t+=dt;if(c&&c.st==='carry'&&!(this.cur&&this.cur.k==='door')&&!this.q.some(l=>l.k==='door')&&this.at.t>0.5)this.at=null;}
  const l=rt.held('left'),r=rt.held('right');h.move=0;if(!busy){
   if(l||r){this.go=null;this.hold=null;this.walk(Math.max(238,Math.min(DX(6)+20,h.x+(r?40:-40))),350,go);let b=0;for(let i=1;i<(c&&c.door===6?7:6);i++)if(Math.abs(DX(i)-h.x)<Math.abs(DX(b)-h.x))b=i;rt.selId='d'+b;}
   else if(this.hold&&this.hold.hall){const x=this.hold.x+this.cam;if(Math.abs(x-h.x)>14)this.walk(Math.max(238,Math.min(DX(6)+20,x)),350,go);}
   else if(this.go){const q=this.go;if(this.walk(q.x,390,go)){this.go=null;this.knock(q.door);}}
   else if(!this.at)h.idle=(h.idle||0)+dt;}
  if(h.move)h.idle=0;else if(h.idle>0.5&&!this.at)h.row=0;
  this.camTo(1-Math.exp(-7*dt));this.fongStep(dt);
  if(this.mode!=='hall')return;if(!c){if(this.gap>0)this.gap-=dt;else if(!this.at&&(!this.talking()||rt.timeScale>3))this.next();return;}
  if(c.st==='ring'){this.ringN-=dt;if(this.ringN<=0){this.ringN=1.5;c.shake=0.75;if(!this.talking())for(let i=0;i<7;i++)Sound.tone(i%2?1568:1319,0.09,'sine',0.035,null,i*0.08);}if(c.shake>0)c.shake-=dt;}};

 /* the example and the checks: the same finger she uses */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,c=this.c;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||!c||f.busy()||rt.lockT>0)return;const demo=!!(rt.turn&&rt.turn.demo&&!rt.turn.done);if(!rt.auto&&!demo)return;
  const calm=demo||rt.timeScale<3,v=demo?460:1100,w=demo?0.2:0.06,tap=q=>{if(!q)return;this.bot=0;f.go([[q.x+q.w/2,q.y+q.h*0.45,w]],null,v);};
  if(c.err==null){c.err=!!(rt.auto&&rt.err&&!c.turn.demo&&Math.random()<rt.err);c.err2=c.give&&c.err&&Math.random()<0.5;}
  if(this.mode==='hall'){if(this.go||this.at||this.talking()&&calm)return;this.bot+=dt;if(this.bot<(demo?0.7:0.2))return;
   if(c.st==='ring')tap(this.arrow()||this.doorR(c.door));else if(c.st==='carry'){let to=this.roomOf(c.give.to);if(c.err2&&!c.tries)to=[0,1,2,3,4,5].filter(i=>i!==to&&i!==c.door)[0];const q=this.doorR(to);if(q.x<0||q.x+q.w>640){this.bot=0;this.walkTo(to);}else tap(q);}return;}
  if(this.her.cmd||this.her.todo.length)return;const lazy=calm&&!c.heard;if(lazy&&(demo||!c.lines||this.talking()))return;this.bot+=dt;if(this.bot<(demo?0.35:0.1))return;
  const id=c.err&&!c.err2&&!c.tries?'done':this.step1();if(id==='done'&&!this.canDone())return;tap(this.box(id));};

 /* ================= drawing the corridor ================= */
 const GAPS=[['cx-painting',{v:0}],['cx-sconce',{}],['cx-painting',{v:3}],['cx-sconce',{}],['cx-painting',{v:5}]];
 /* painted once for each screen: the wall, the carpet, six doors, the linen shelf, the lift */
 g.hallPic=function(v){
  const CX=window.CX,key=[v.H,this.F,CX&&CX.room?1:0].join('|');if(this._pan&&this._pan.key===key)return this._pan.cv;
  const cv=document.createElement('canvas'),W=cv.width=Math.ceil((END+MARGIN*2)/2),h=cv.height=Math.ceil(v.H/2)+2,q=cv.getContext('2d'),wh=this.F/2,X=x=>Math.round((x+MARGIN)/2),th=[];q.imageSmoothingEnabled=false;
  for(let i=0;i<6;i++){th.push({p:'cx-door',x:X(DX(i))-16,y:wh});if(i<5){const a=GAPS[i],w=a[0]==='cx-painting'?64:32;th.push(Object.assign({p:a[0],x:X(DX(i)+(w>32?146:140))-w/2,y:wh-(w>32?6:4)},a[1]));}}
  th.push({p:'cx-linen',x:X(18),y:wh+3},{p:'cx-sconce',x:X(264)-16,y:wh-4},{p:'cx-sconce',x:X(1730)-16,y:wh-4},{p:'cx-lift',x:X(DX(6))-32,y:wh},{p:'cx-plant',x:X(1954)-16,y:wh+6},{p:'cx-plant',x:X(-60)-16,y:wh+6});
  if(CX&&CX.room)CX.room(q,{W,H:h,wall:'green',wallH:wh,floor:'carpet',x0:0,t:0,things:th});
  else{/* the hotel's own files are not here (a check of this game alone) */R(q,0,0,W,wh,PAL.green);for(let x=7;x<W;x+=16)R(q,x,0,2,wh,'#2b6455');R(q,0,wh-26,W,26,PAL.wood);R(q,0,wh-28,W,2,PAL.brass);R(q,0,wh,W,h,PAL.red);R(q,0,wh+3,W,2,PAL.brass);for(let i=0;i<7;i++){const w=i>5?64:32,x=X(DX(i))-w/2;R(q,x,wh-62,w,62,INK);R(q,x+2,wh-60,w-4,60,PAL.woodL);R(q,x+4,wh-57,w-8,57,'#7d3b2b');}}
  this._pan={cv,key};return cv;};
 const bar=(c,x,y,w,p)=>{R(c,x-1.5,y-1.5,w+3,7,INK);R(c,x,y,w,4,'#eadfc8');R(c,x,y,w*Math.max(0,p),4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');};
 g.bell=function(c,i,t){
  const k=this.c,on=!!k&&k.st==='ring'&&k.door===i,x=DX(i)-this.cam+(i>5?68:36),y=this.F-134,sw=on&&k.shake>0?[1,0,2,0][Math.floor(t*22)%4]:0;
  if(on){c.fillStyle='#ffe07a';for(let j=0;j<3;j++){c.globalAlpha=0.13+0.04*Math.sin(t*6);c.beginPath();c.arc(x+24,y+28,20+j*7,0,7);c.fill();}c.globalAlpha=1;}
  kit(c,'bell'+sw,x,y);if(on){if(k.shake>0){c.strokeStyle='#fff0b4';c.lineWidth=2.5;for(let j=0;j<2;j++){const r=26+j*8;c.beginPath();c.arc(x+24,y+26,r,-0.5,0.3);c.stroke();c.beginPath();c.arc(x+24,y+26,r,2.84,3.64);c.stroke();}c.lineWidth=1;}
   const p=S.left(this.rt);if(p!=null)bar(c,x+3,y+54,42,p);}};
 g.plate=function(c,s,x,y,on){const w=60,h=20;step(c,x-w/2-1.5,y-1.5,w+3,h+3,INK);R(c,x-w/2,y,w,h,on?'#ffe07a':'#e6b43c');R(c,x-w/2,y,w,1.5,'#fff0b4');R(c,x-w/2,y+h-1.5,w,1.5,PAL.brassD);text(c,s,x,y+10.5,20,INK,'center','J');};
 g.drawHall=function(c,t){
  const v=this.rt.vw,cam=Math.round(this.cam),F=this.F,pan=this.hallPic(v),k=this.c;c.imageSmoothingEnabled=false;c.drawImage(pan,0,0,pan.width,pan.height,-MARGIN-cam,0,pan.width*2,pan.height*2);
  [264,DX(1)+140,DX(3)+140,1730].forEach(x=>{x-=cam;if(x>-90&&x<730)H.lampLight(c,x,F-92,58,t);});
  for(let i=0;i<7;i++){const x=DX(i)-cam;if(x<-120||x>760)continue;const o=this.opens[i];
   if(i<6){if(o>0.02){/* open: the warm room behind it, and the door against the wall */const w=Math.round(52*o);R(c,x-26,F-114,52,114,'#3a1c1a');R(c,x-26,F-114,w,114,'#f3cf86');R(c,x-26,F-114,w,40,'#e2b266');R(c,x-26,F-30,w,30,'#b9793f');R(c,x-26,F-114,2,114,INK);if(o>0.4){R(c,x+24,F-114,10,114,INK);R(c,x+25.5,F-113,7,112,'#7d3b2b');}}
    this.plate(c,this.rooms[i].room,x,F-(o>0.02?146:106),k&&k.st==='ring'&&k.door===i);}
   this.bell(c,i,t);}
  if(this.sleep){const x=DX(this.sleep.i)-cam,a=1.3-this.sleep.t;['Z','z','z'].forEach((s,j)=>{if(a>j*0.18){const y=F-128-j*13-a*8;text(c,s,x+10+j*11+1.5,y+1.5,24-j*3,INK,'center','J');text(c,s,x+10+j*11,y,24-j*3,'#cfe4ff','center','J');}});}
  const at=this.at;if(at&&this.opens[at.i]>0.3){const l=this.cur;H.person(c,at.w.who,DX(at.i)-cam,F+6,{t,talk:!!l&&l.k==='door'&&!l.over});if(at.gift)kit(c,at.gift,DX(at.i)-cam-kw(at.gift)/2,F-34-kh(at.gift)*0.5);}
  if(this.mode!=='enter'&&this.mode!=='exit'){const f=this.fong,l=this.cur;H.person(c,FONG,f.x-cam,F+22,{t,row:f.go?f.row:0,fr:f.go?Math.floor(f.st)%4:0,talk:!!l&&l.k==='fong'&&!l.over});}};
 g.drawArrow=function(c,t){const a=this.arrow();if(!a||this.mode!=='hall')return;const b=Math.round(Math.abs(Math.sin(t*5))*4)*a.d,x=a.x+b,y=a.y,m=y+a.h/2;step(c,x-1.5,y-1.5,a.w+3,a.h+3,INK);step(c,x,y,a.w,a.h,PAL.brassL);R(c,x+3,y+1,a.w-6,2,'#fff0b4');R(c,x+3,y+a.h-3,a.w-6,2,PAL.brass);
  const k=this.c,sh=k.shake>0?[1,0,2,0][Math.floor(t*22)%4]:0;kit(c,'bell'+sh,a.d>0?x+3:x+15,y+2);for(let i=0;i<9;i++){const X=a.d>0?x+a.w-14+i:x+13-i;R(c,X,m-9+i,1.2,18-2*i,PAL.red);}const p=S.left(this.rt);if(p!=null)bar(c,x+9,y+a.h-8,a.w-18,p);};

 /* the trolley, and what rides on it */
 g.drawCart=function(c,x,y,t){
  const k=this.c;x=Math.round(x);S.blob(c,x+58,y-3,66,0.3);kit(c,'trolley',x,y-kh('trolley')+(this.shake>0?Math.round(Math.sin(t*60)*1.5):0));if(!this.cart)return;const n=this.cart==='parrot'&&Math.sin(t*5)>0.3?'parrot2':this.cart,gx=x+131-kw(n)/2,gy=y-148+42-kh(n);kit(c,n,gx,gy);
  if(k&&k.give&&(k.st==='carry'||k.st==='pack')){const show=this.rt.written(k.turn)||k.show,p=S.left(this.rt),w=60,X=x+101,Y=gy-(show?31:13);if(show){R(c,X+w/2-1,Y+20,2,13,INK);panel(c,X,Y,w,22,PAL.paper,{foot:'#d9c7a4'});text(c,guest(k.give.to).room,X+w/2,Y+11,20,PAL.red,'center','J');}if(p!=null&&k.st==='carry')bar(c,X+4,gy-8+(show?0:0),w-8,p);}};
 g.drawHer=function(c,x,y,t){
  const h=this.her,l=this.cur,talk=!!l&&l.k==='me'&&!l.over,up=h.hop>0?Math.sin(h.hop/0.25*3.14)*16:0,items=()=>{let yy=y-46-up;h.arms.forEach((a,i)=>{const w=kw(a),hh=kh(a),dx=h.row===1?-13:h.row===2?13:0;kit(c,a,x+dx-w/2,yy-hh+(i===h.arms.length-1&&h.pop>0?-5:0));yy-=a==='pillow'?15:a==='blanket'?17:14;});};
  S.blob(c,x,y-3,22,0.3);if(h.row===3)items();H.person(c,'cx-her',x,y,{t,row:h.row,fr:h.move?Math.floor(h.st)%4:0,talk:talk&&!h.row,hop:up});if(h.row!==3)items();};

 /* ================= drawing a room ================= */
 g.glow=function(c,b,t,bad,k){if(!b)return;if(bad){H.ring(c,b.x-7,b.y-7,b.w+14,b.h+14,Math.min(1,k));return;}const a=2+Math.sin(t*7)*1.5,x=b.x-a,y=b.y-a,w=b.w+a*2,h=b.h+a*2;[[6,INK],[3,'#ffd75e']].forEach(s=>{c.strokeStyle=s[1];c.lineWidth=s[0];c.strokeRect(x,y,w,h);});c.lineWidth=1;};
 g.drawRoom=function(c,t){
  const k=this.c;if(!k)return;const s=k.s,w=k.w,F=this.F,lug=w.lug,v=this.rt.vw,l=this.cur,B=id=>this.box(id),put=(n,b,dx,dy)=>kit(c,n,b.x+(dx||0),b.y+(dy||0));
  H.lobby(this,c,{foot:F,wall:w.wall,floor:lug?'stone':'wood',things:lug?[{p:'cx-armour',x:168,y:6},{p:'cx-harp',x:226,y:6},{p:'cx-cases',x:262,y:4}]:w.things,dark:0.04,key:w.id+F});
  /* the rug, longer at the front */
  const ry=F+44,rh=Math.max(30,this.lane-F-8);for(let i=0;i<rh;i++){const e=i/rh*16;R(c,196-e,ry+i,280+e*2,1.2,i<3||i>rh-4?w.rug[1]:i<6||i>rh-7?w.rug[0]:w.rug[0]);}for(let i=0;i<8;i++)R(c,214+i*32,ry+rh/2-3,8,6,w.rug[1]);
  /* on the wall */
  if(!lug){kit(c,'w_'+w.id,196+2,F-106);put('ac'+s.ac,B('ac'));}
  put('lamp'+s.lamp,B('lamp'));const wb=B('win');put('win'+s.win,wb);put((lug?'pipe':'heat')+s.heat,B('heat'));if(!lug){S.blob(c,B('tv').x+38,F+3,36,0.3);put(s.tv?(Math.floor(t*2.5)%2?'tv1':'tv2'):'tv0',B('tv'));}
  if(s.lamp)H.lampLight(c,182,F-118,60,t);
  if(s.heat){const b=B('heat');c.fillStyle='#ff9a3c';for(let i=0;i<3;i++){c.globalAlpha=0.09;c.beginPath();c.ellipse(b.x+b.w/2,b.y+b.h*0.6,b.w*(0.5+i*0.12),b.h*(0.6+i*0.25),0,0,7);c.fill();}for(let i=0;i<5;i++){const u=(t*0.6+i*0.37)%1;c.globalAlpha=0.5*(1-u);const X=b.x+12+i*(b.w-34)/4,Y=b.y-2-u*26;for(let j=0;j<4;j++)R(c,X+Math.round(Math.sin(u*9+j*1.6)*2.5),Y-j*3,3,3,'#ffc27a');}c.globalAlpha=1;}
  /* what lies on the bed and on the chair */
  const lift=id=>this.land&&this.land.id===id?-Math.round(Math.sin(this.land.t/0.16*3.14)*4):0;
  if(!lug){const b=B('chair'),d=lift('chair');S.blob(c,b.x+38,b.y+86,40,0.3);put('chair',b);let y=b.y+60+d;KIND.forEach(n=>{for(let i=0;i<s.chair[n];i++){kit(c,n,b.x+38-kw(n)/2+(i%2?2:-1),y-kh(n));y-=n==='pillow'?15:n==='blanket'?17:14;}});if(s.dirty)kit(c,'dirty',b.x+12,y-kh('dirty'));if(s.gift==='poem')kit(c,'poem',b.x+12,y-kh('poem')+4);}
  {const m=lug?F-16:F-10,d=lift('bed');S.blob(c,BX+78,F+(lug?41:43),80,0.3);if(lug)kit(c,'chest',BX,F-26);else kit(c,'bed',BX,F-50);for(let i=0;i<s.bed.blanket;i++)kit(c,'throw',BX+14+(i%2)*2,m-5-i*8+d);let y=m+2-s.bed.blanket*8+d;for(let i=0;i<s.bed.towel;i++){kit(c,'towel',BX+28+(i%2)*2,y-kh('towel'));y-=13;}y=m+8+d;for(let i=0;i<s.bed.pillow;i++){kit(c,'pillow',BX+(lug?96:84)+(i%2?3:0),y-kh('pillow'));y-=14;}}
  /* the guest, cold or not, and what is in the other hand */
  const talk=!!l&&!l.over&&l.v===w.v&&l.k!=='me',cold=s.win+s.ac-s.heat*2>0&&(t%1.7)<0.75,gx=GX+(cold?Math.round(Math.sin(t*46)):0),gy=this.gy();S.blob(c,GX,gy-3,22,0.3);H.person(c,w.who,gx,gy,{t,talk});if(cold)for(let i=0;i<3;i++){const u=(t*0.9+i*0.2)%1;c.globalAlpha=0.7*(1-u);R(c,GX+14+u*18+i*3,gy-82-u*8-i*3,5,4,'#eaf6ff');c.globalAlpha=1;}
  if(s.gift&&s.gift!=='poem'){const b=B('gift'),n=s.gift==='parrot'&&Math.sin(t*5)>0.3?'parrot2':s.gift,bob=Math.round(Math.sin(t*3)*2);kit(c,n,b.x+25-kw(n)/2,b.y+34-kh(n)/2+bob);}
  /* cold air, and snow that comes in */
  if(s.ac){const b=B('ac');for(let i=0;i<9;i++){const u=(t*0.75+i*0.31)%1;c.globalAlpha=0.55*(1-u);R(c,b.x+8+i*10+Math.sin(u*5+i)*4-u*12,b.y+36+u*46,2.5,9,'#c9ecff');}c.globalAlpha=1;}
  if(s.win){for(let i=0;i<26;i++){const u=(t*(0.22+i%5*0.03)+i*0.137)%1,X=30+(i*37)%84+u*(110+i%4*30),Y=F-120+(i*23)%40+u*u*(130+i%3*20)+Math.sin(t*2+i)*4,z=i%3?3:4;c.globalAlpha=u>0.8?(1-u)*5:1;R(c,Math.round(X),Math.round(Y),z,z,'#ffffff');}c.globalAlpha=1;}};
 /* no light: the room goes blue, and only the TV, the snow outside and the heating are left */
 g.drawDark=function(c,t){const k=this.c;if(!k||k.s.lamp)return;const v=this.rt.vw,s=k.s;c.globalAlpha=0.4;R(c,-v.l-2,0,v.W+4,v.H,'#10143a');c.globalAlpha=1;const w=this.box('win');c.fillStyle='#a9c9ff';c.globalAlpha=0.12;c.beginPath();c.moveTo(w.x+24,w.y+12);c.lineTo(w.x+100,w.y+12);c.lineTo(w.x+230,this.lane+10);c.lineTo(w.x+90,this.lane+10);c.fill();
  if(s.tv&&!k.w.lug){const b=this.box('tv');c.fillStyle='#bfe6ff';for(let i=0;i<3;i++){c.globalAlpha=0.1+0.03*Math.sin(t*9+i);c.beginPath();c.ellipse(b.x+32,b.y+38,40+i*18,30+i*14,0,0,7);c.fill();}}c.globalAlpha=1;};

 /* ================= speech ================= */
 /* a bubble with a tail below. o {lines: [{s, on}], tx, y: the tip of the tail, x0, x1, p: patience, hide, fill, foot, dots: [how many, which]} */
 g.bub=function(c,o){
  const rt=this.rt,z=14,ph=o.p!=null?7:0,sp=20,fill=o.fill||'#ffffff',foot=o.foot||'#d9c7a4',max=o.x1-o.x0-18-sp,ls=[];rt.bubbles[o.hide?'listen':'text']=(rt.bubbles[o.hide?'listen':'text']|0)+1;
  let w=118,h=28+ph;if(!o.hide){const sw=textW(c,' ',z);let l=null;o.lines.forEach((q,i)=>q.s.split(' ').forEach(a=>{const ww=textW(c,a,z);if(!l||l.w+sw+ww>max){l={a:[],w:-sw};ls.push(l);}l.a.push([a,ww,i]);l.w+=sw+ww;}));if(o.rows&&ls.length>o.rows)return null;w=Math.max(ph?80:44,Math.max.apply(null,ls.map(q=>q.w))+18+sp);h=ls.length*(z+2)+11+ph;}
  const x=Math.round(Math.max(o.x0,Math.min(o.x1-w,o.tx-w/2))),y=Math.round(Math.max(o.top==null?this.top:o.top,o.y-h-7)),tx=Math.max(x+12,Math.min(x+w-12,o.tx));
  panel(c,x,y,w,h,fill,{foot});for(let i=0;i<7;i++){R(c,tx-7+i,y+h-1.5+i,14-2*i,1.2,INK);if(i<6)R(c,tx-5.6+i,y+h-2.2+i,11.2-2*i,1.3,i?fill:foot);}
  P.speaker(c,x+9,y+(h-ph)/2-6,rt.speaking>0&&o.on,rt.t);const any=o.lines&&o.lines.some(q=>q.on);
  if(!o.hide)ls.forEach((l,j)=>{let a=x+26;const Y=y+5+(z+2)*(j+0.5)-0.5;l.a.forEach(q=>{text(c,q[0],a,Y,z,!any||o.lines[q[2]].on?INK:'#9a8b78');a+=q[1]+textW(c,' ',z);});});
  else for(let i=0;i<16;i++){const a=rt.speaking>0&&o.on?3+Math.abs(Math.sin(rt.t*9+i*1.3)*Math.cos(rt.t*5+i*0.7))*13:2;R(c,x+28+i*5,Math.round(y+13-a/2),3,Math.round(a),i%2?'#2f8f73':'#46b07f');}
  if(o.dots)for(let i=0;i<o.dots[0];i++){const X=x+w-8-(o.dots[0]-i)*10,Y=y+h-4.5;R(c,X-1.5,Y-1.5,9,9,INK);R(c,X,Y,6,6,i===o.dots[1]?PAL.brassL:'#fffaf0');}
  if(ph)bar(c,x+8,y+h-9.5,w-16-(o.dots?o.dots[0]*10+4:0),o.p);return {x,y,w,h};};
 g.drawTalk=function(c,t){
  const rt=this.rt,k=this.c,cur=this.cur,on=!!cur&&!cur.over,x0=4,x1=636,room=this.mode==='room';this.bubR=null;
  if(room&&k){const gy=this.gy()-116,open=k.st==='open'||k.st==='asked',l=cur&&(cur.k==='ask'||cur.k==='thx'||cur.k==='miss')?cur:k.st==='open'?this.last:null,p=open?S.left(rt):null;
   if(l&&l.c===k&&l.k==='ask'){const hide=!(rt.written(k.turn)||k.show),B={tx:GX,y:gy,x0:232,x1,p,hide,on:on&&l===cur},n=k.lines.length;let b=null;if(hide)b=this.bub(c,Object.assign(B,{dots:[n,l===cur?l.li:-1]}));
     else b=this.bub(c,Object.assign({},B,{rows:3,lines:k.lines.map((q,i)=>({s:q[0],on:l===cur&&i===l.li}))}))||this.bub(c,Object.assign(B,{lines:[{s:l.s}],dots:[n,l.li]}));this.bubR=b;}
   else if(l)this.bub(c,{lines:[{s:l.s}],tx:GX,y:gy,x0:232,x1,on,p,fill:l.k==='miss'?'#fbe4de':k.w.lug?'#ffeef2':'#ffffff',foot:l.k==='miss'?'#d9a99c':null});
   if(cur&&cur.k==='fong')this.bub(c,{lines:[{s:cur.s}],tx:256,y:this.F+38-112,x0:150,x1,on,fill:'#fff8d6'});}
  if(!cur)return;const hx=this.px;
  if(cur.k==='me')this.bub(c,{lines:[{s:cur.s}],tx:hx,y:this.lane-114,x0:!room&&this.at?hx-24:x0,x1:room&&hx>250&&hx<GX?GX-26:x1,on,fill:'#dcecf8',foot:'#a9c9d9'});
  else if(room)return;
  else if(cur.k==='fong')this.bub(c,{lines:[{s:cur.s}],tx:Math.max(30,this.fong.x-this.cam),y:this.F-92,x0,x1:420,on,fill:'#fff8d6'});
  else if(cur.k==='door')this.bub(c,{lines:[{s:cur.s}],tx:DX(cur.i)-this.cam,y:this.F-106,x0,x1,on,fill:cur.then?'#ffffff':'#fbe4de',foot:cur.then?null:'#d9a99c'});
  else if(cur.k==='carry'){const X=DX(k?k.door:0)-this.cam,hide=!k||!(rt.written(k.turn)||k.show);this.bub(c,{lines:[{s:cur.s}],tx:Math.max(20,Math.min(620,X)),y:this.F-112,x0:Math.max(x0,Math.min(300,X-180)),x1:Math.min(x1,Math.max(340,X+180)),on,hide});}};

 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,m=this.mode,h=this.her,move=m==='enter'||m==='exit',ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  if(m==='room'||move&&this.c){this.drawRoom(c,t);if(move)this.drawDark(c,t);}
  if(!move){if(m!=='room')this.drawHall(c,t);}
  else{/* the wall slides apart at the door, like two curtains */
   const k=m==='enter'?ease((this.mt-0.1)/0.5):1-ease(this.mt/0.5),x=this.sx,F=this.F,w=this.c&&this.c.door>5?56:27,o=k*(Math.max(x,640-x)+v.l+v.r+90);
   [[-1,()=>{c.rect(-v.l-9,0,x-w+v.l+9,v.H);c.rect(x-w,0,w*2,F-115);c.rect(x-w,F,w*2,v.H);}],[1,()=>c.rect(x+w,0,2000,v.H)]].forEach(q=>{c.save();c.translate(Math.round(q[0]*o),0);c.beginPath();q[1]();c.clip();this.drawHall(c,t);c.restore();if(k>0.02&&k<0.98){const e=q[0]<0?x-w-o:x+w+o;R(c,e-(q[0]<0?0:5),0,5,v.H,INK);R(c,e-(q[0]<0?-1:3.5),0,2.5,v.H,PAL.brass);}});}
  /* she and her trolley, in front of everything */
  const hallX=h.x-this.cam,bob=h.move&&m==='hall'?Math.abs(Math.sin(h.st*3.1))*1.5:0;let X,Y=this.lane,T;
  if(m==='enter'){const e=ease((this.mt-0.12)/0.5);X=this.hx+(176-this.hx)*e;T=this.hx+26-(this.hx+26)*e;}else if(m==='exit'){const e=ease(this.mt/0.5);X=this.rx+(this.hx-this.rx)*e;T=(this.hx+26)*e;}else if(m==='room'){X=h.x;T=0;}else{X=hallX;T=hallX+26;}
  if(m==='room'&&this.fong.in>0){const e=ease(this.fong.in);H.person(c,FONG,-40+296*e,this.F+38,{t,row:e<1?2:0,fr:e<1?Math.floor(t*8)%4:0,talk:!!this.cur&&this.cur.k==='fong'});}
  this.px=X;this.drawHer(c,X,Y,t);this.drawCart(c,T,this.cy-bob,t);if(m==='room')this.drawDark(c,t);
  if(m==='room'){const k=this.c;
   if(this.tick&&this.tick.id!=='done'){const b=this.box(this.tick.id);if(b){c.globalAlpha=Math.min(1,this.tick.t*5);c.strokeStyle='#fff0b4';c.lineWidth=2.5;c.strokeRect(b.x-2,b.y-2,b.w+4,b.h+4);c.globalAlpha=1;c.lineWidth=1;}}
   if(this.mark)this.glow(c,this.box(this.mark.id),t,this.mark.bad,this.mark.bad?(4-this.mark.t)*3:1);
   if(k&&(k.st==='open'||k.st==='asked')&&k.heard){const b=this.btn,s=k.fin?MINE.sir:MINE.done[this.n%2],w=textW(c,s,16)+30;b.w=w;b.x=634-w;const dn=k.st==='asked';panel(c,b.x,b.y+(dn?2:0),b.w,b.h,dn?'#b9d8ee':'#dcecf8',{foot:'#8fb4cc'});P.speaker(c,b.x+9,b.y+b.h/2-7+(dn?2:0),false,t);text(c,s,b.x+25,b.y+b.h/2-0.5+(dn?2:0),16,INK);}
   const q=this.hold;if(q&&q.on){const hy=S.holdY();c.globalAlpha=0.95;kit(c,q.what,q.x-kw(q.what)/2,q.y-hy-kh(q.what)/2);c.globalAlpha=1;}}
  this.puffs.forEach(p=>{c.globalAlpha=Math.min(1,p.t*4);R(c,p.x-2,p.y-2,4,4,p.col);});c.globalAlpha=1;
  if(m==='hall'&&this.hold&&this.hold.hall){S.ring(c,this.hold.x,this.lane+8,8,t);}
  if(rt.state==='play'){this.drawArrow(c,t);this.drawTalk(c,t);}this.fin.draw(c);};
 /* what the bar counts: rooms */
 g.countPic=(c,x,y)=>{R(c,x+4,y+1,13,19,INK);R(c,x+5,y+2,11,17,'#7d3b2b');R(c,x+7,y+4,7,5,PAL.brassL);R(c,x+13,y+11,2,3,PAL.brassL);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);WHO.concat([HIM]).forEach(w=>{w.r.forEach(r=>{r.l.forEach(l=>n(w.v,l[0]));if(r.ok)n(w.v,r.ok);if(r.me)n(HER,r.me);});n(w.v,w.miss);n(w.v,w.extra);if(w.no)n(w.v,w.no);if(w.all&&w.r.some(gives))n(w.v,w.all);(w.got||[]).forEach(q=>n(w.v,q[1]));});
  Object.keys(SAY).forEach(k=>n(FONG,SAY[k]));[MINE.knock,MINE.sir,MINE.again,MINE.give].concat(MINE.done).forEach(s=>n(HER,s));return o;};
 return g;
});
})();

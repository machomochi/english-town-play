/* EnglishTown mini-game: The Switchboard (November, beside Lily in the Offices of The Crossing; a paid job).
   Plan: plans/11-november/mini-games.md, 6. Every call in the hotel goes through Lily's old board: eight desks at the top, six rooms
   (six years) at the bottom, a pair of plugs for each room on the shelf. No faces: she only hears them.
     - A room's lamp flashes. She touches it, one plug jumps in, and she hears what that guest needs. She pulls the other plug to the
       right desk by hand, or to another room ("Room nineteen thirty-seven, please."). Then the two faces show, and they talk.
     - While two people talk, that desk is busy. Somebody else who wants it has to hold: she picks the polite sentence. Later she puts
       them through, so she has to remember who wanted what. Up to three calls wait at once, each with its own time.
     - The wrong socket connects two people who never wanted to meet: a pirate and a doctor, a lady from 599 BC and a telephone.
     - Now and then the Manager's own lamp: she takes a message, a room number and a day.
     - The last call comes from the luggage room.
   August's Hold the Line has one caller at a time and six places in town; here many calls live at once and the board has to be free.
   November's Appointment Book is one page that fills up; here nothing stays, everything is who is talking to whom right now.
   Levels: 1 clear needs, written, up to two calls; 2 longer needs, written in the first half, up to three calls, a message; 3 only heard,
   needs with a word that belongs to another desk, room numbers that sound alike, a message that changes its day.
   Hearts: a wrong socket, a wrong sentence, a wrong message, a caller who hangs up; once a call. A busy line costs nothing.
   Pictures: nov-switchboard-kit.png (tools/draft/november/switchboard.py); the board itself is drawn here, the people are the hotel's own.
   Parts of this file: who calls and what they say, words, the round, choosing a call, layout, talking, her hands, right and wrong,
   every moment, drawing, all lines.
   Needs minigames.js, parts.js, stage.js and guestform.js (MiniGames.hotel) first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,PAL=H.PAL,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P;
const KITP='assets/world/nov-switchboard-kit.png',KIT={sock:[0,0,15,15],sockl:[16,0,15,15],l_off:[32,0,13,13],l_ring:[46,0,13,13],l_on:[60,0,13,13],l_hold:[74,0,13,13],l_talk:[88,0,13,13],l_bad:[102,0,13,13],p0:[0,16,8,20],p1:[9,16,8,20],p2:[18,16,8,20],p3:[27,16,8,20],p4:[36,16,8,20],p5:[45,16,8,20],i_rec:[54,16,15,12],i_bank:[70,16,15,12],i_ret:[86,16,15,12],i_clin:[102,16,15,12],i_din:[118,16,15,12],i_house:[0,38,15,12],i_lug:[16,38,15,12],i_man:[32,38,15,12],head:[50,38,26,21],pad:[78,38,30,18],key:[112,38,8,14]};
const kit=(c,n,x,y,k)=>{const im=pic(KITP),q=KIT[n];if(!im||!q)return;k=k||2;c.imageSmoothingEnabled=false;c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*k,q[3]*k);};
/* the six cables: dark, middle, light */
const COL=[['#4c0e13','#8c2434','#c4485a'],['#7a4a10','#c08a24','#eebc48'],['#123c30','#23705a','#46a884'],['#7c6a50','#c4b294','#efe4cc'],['#1c3050','#345c90','#6094cc'],['#5e2c18','#a8562c','#dc8850']];

/* ============================================ who calls and what they say ============================================ */
/* the desks, in their places on the board. no: what they say when the call isn't for them */
const DESK=[
 {id:'rec',n:'Reception',who:'cxcarter',v:'cxcarter',col:'#e6cf9a',no:"I'm sorry, that's not one of my forms."},
 {id:'bank',n:'Bank',who:'cxpenny',v:'cxpenny',col:'#c8d8c0',no:"I can count it, but I can't fix it."},
 {id:'ret',n:'Returns',who:'cxpat',v:'cxpat',col:'#d9c3a6',no:'Would you like to give something back? No? Goodbye.'},
 {id:'clin',n:'Clinic',who:'cxhale',v:'cxhale',col:'#dfe8ea',no:'Take a deep breath, and call somebody else.'},
 {id:'din',n:'Dining Room',who:'cxcook',v:'cxcook',col:'#f0c9a8',no:"Is it soup? If it isn't soup, it isn't me."},
 {id:'house',n:'Housekeeping',who:'cxfong',v:'cxfong',col:'#d5d0dc',no:"I can bring you a towel. That's all I can do."},
 {id:'lug',n:'Luggage',who:'cxhal',v:'cxhal',col:'#c3cbb0',no:"I can carry it, but I can't answer it."},
 {id:'man',n:'Manager',who:'cxmanager',v:'cxmanager',col:'#e8b9c4',no:'Nobody calls this number. Who are you?'}];
const deskOf=id=>DESK.findIndex(d=>d.id===id);
/* the guests: their room is their year. hold: what they say when they have to wait; no: when somebody else's call comes to them.
   n: [desk, how hard 1 to 3, what they need, what the desk answers]; r: [whose room, how hard, what they say, what that guest answers] */
const WHO=[
 {id:'lan',who:'chu-courta',v:'bjw1',room:'599 BC',y:-599,col:'#e9a99b',hold:'Hold what? Is it heavy?',no:'The box is talking again! Somebody bring a broom!',
  n:[['house',1,'My pillow is too flat for my hair. Could I have another one?',"Another? That's nine, my lady. Is there still room for you?"],
   ['din',1,"I'd like some soup in my room, but please don't send a fork.","Soup, and no fork. You're my favourite guest, my lady."],
   ['rec',1,'I need one more room for my dresses. A big one, please.','Of course, my lady. Would the dresses like breakfast?'],
   ['bank',2,'I only have shells. Could I change them into coins, please?',"I haven't seen a good shell since Thursday. How many?"],
   ['lug',2,'I came with twelve boxes, but I only have eleven. Could you look for the last one?','Are you sitting on it, my lady?'],
   ['clin',2,"My neck hurts. I think it's my hair.",'Could you take some of it off, my lady?']],
  r:[['li',1,'Room seven sixty-two, please. He went out in the rain with my umbrella.','I did? Then why am I wet?'],
   ['ted',2,'Could I speak to Room nineteen twenty? He left his hat on my best box.',"So that's where it is! My head was so cold."]]},
 {id:'li',who:'cxli',v:'cxli',room:'762',y:762,col:'#cfd2d6',hold:"I'm good at waiting. Ask my trains.",no:'Wrong number, but a beautiful voice.',
  n:[['lug',1,'I left my suitcase on the platform. Could you look for it?',"It's here, Mr Li. It came back without you."],
   ['rec',1,'I missed my train again. Could I stay for one more night?','One more night. That makes four thousand, Mr Li.'],
   ['din',2,"I'm thirsty, and so is my poem. Could you send something up?",'Hot water, Mr Li. The doctor called me first.'],
   ['house',2,'I wrote a poem on my pillow. Could I have a clean one?',"Is it a good poem, Mr Li? Then I'll keep the old one."],
   ['ret',2,"This calendar says I'm late. I'd like to return it.","It works, Mr Li. That's why you don't like it."],
   ['man',2,'The trains here never wait for me. Could I tell the Manager?','They tried waiting for you once, Mr Li. It took all winter.']],
  r:[['vega',2,'Could I speak to Room twenty-one twenty-six? I have a question about the moon.',"It's still there, Mr Li. I checked this morning."],
   ['jack',1,'Room seventeen twenty, please. His parrot knows all my poems.','He never stops! Please write a shorter one.']]},
 {id:'shen',who:'song-m1',v:'bjm1',room:'1102',y:1102,col:'#e6cf9a',hold:"Take your time. I'll make some tea.",no:'No, but would you like to buy some tea?',
  n:[['bank',1,'I have two bags of old coins. Could I change them into dollars?',"Two bags? Wonderful. I'll cancel my lunch."],
   ['din',1,"I'd like a table for six tonight, please.",'Six people, sir? Or only you, six times?'],
   ['ret',1,'The clock I bought is damaged. Could I get a refund?','It was fine this morning, sir. What did you say to it?'],
   ['house',2,"One blanket isn't enough for me. Could somebody bring another one?","I'll bring two, sir. Please don't sell them."],
   ['rec',2,"I'd like to stay for one more week. What would the price be?",'The same as yesterday, sir. You asked me yesterday.'],
   ['man',2,'I have the best tea in eleven centuries. Could I speak to the boss?','I have tea, thank you. I have tea from eleven centuries.']],
  r:[['ted',1,"Room nineteen twenty, please. We're in the middle of a game.","I'm still thinking, old man! Call me in an hour."],
   ['hugh',2,'Could you put me through to Room fourteen fifteen? His horse ate my tea.',"All of it? So that's why he can't sleep."]]},
 {id:'hugh',who:'cxhugh',v:'cxhugh',room:'1415',y:1415,col:'#f0c9a8',hold:"I can hold anything, good lady. I'm holding a sword.",no:'Wrong castle, my friend.',
  n:[['house',1,'My room is very cold. Could somebody turn on the heating?','Of course, sir. Did you try it without the metal clothes?'],
   ['clin',1,'I hurt my arm in a fight. Could the doctor look at it?','Come down now, sir. And please leave the sword upstairs.'],
   ['rec',2,"I'm alone again. Could I change my double room to a single?",'Of course, sir. And the horse? Is he still staying?'],
   ['lug',2,'My boxes are too heavy for me. Could somebody carry them?',"I'm on my way, sir. Is it the boxes, or the horse again?"],
   ['din',2,'Is there any meat left? I could eat a whole cow.','I have half a cow, sir. Will that do?'],
   ['ret',3,"The bank says it isn't my crown. I'd like to return it.",'A crown? Bring it in, sir. Does the king know?']],
  r:[['jack',1,'Could I speak to Room seventeen twenty, please? A pirate has my shoes.',"Shoes? What shoes? They're very comfortable."],
   ['rose',2,"Room nineteen thirty-seven, please. I'd like to hear that song again.","Again, darling? That's the ninth time tonight."]]},
 {id:'jack',who:'cxpirate',v:'cxpirate',room:'1720',y:1720,col:'#d9b48c',hold:"I'm holding the parrot. He isn't happy.",no:"There's nobody here! Who's asking?",
  n:[['house',1,'Could I have one more towel, please? I made a flag out of the last one.','One more. And I count them, sir.'],
   ['bank',1,"I'd like to open an account. I found some gold.",'Found it, sir? Which box shall I tick?'],
   ['rec',1,"I'd like to check out tonight. Very, very quietly.","Of course, sir. And very quietly, here's your bill."],
   ['lug',2,"There's a chest with my name on it. Could somebody bring it up?","It's very heavy, sir. And somebody is asleep on it."],
   ['din',2,"My parrot is hungry, and he's looking at me. Could you send something up?",'I have a carrot for him, sir. You can have the soup.'],
   ['clin',3,'I ate six breakfasts, and now my stomach hurts. I need some medicine.','Six? Come down slowly, sir. Very slowly.']],
  r:[['vega',3,"Room twenty-one twenty-six, please. I'd like to buy her ship.","It's not for sale. And it doesn't swim."],
   ['lan',2,'Could I speak to Room five ninety-nine? The lady has my map.',"Is that what it was? I've washed it."]]},
 {id:'ted',who:'shman2',v:'shman2',room:'1920',y:1920,col:'#d8c79c',hold:'Take your time, miss. My wife always does.',no:'Wrong room, old friend. But how are you?',
  n:[['rec',1,"I'd like to pay for my room, please. Before my wife sees the price.","She's here at the desk, sir. She says hello."],
   ['din',1,"What time is breakfast? I'd like to be the first.","You're always the first, sir. You were here at five."],
   ['ret',1,"I bought a hat for my wife, but it's too small. Could I return it?",'Bring it down, sir. And maybe bring your wife, too.'],
   ['clin',2,"I'd like to cancel my appointment with the doctor. I feel wonderful.","That's what you said last week, sir. See you at three."],
   ['house',2,"My room is too hot, and I can't turn off the heating.","I'll come up, sir. Take off the hat first."],
   ['man',2,"I've written a letter about the soup. Could I read it to the Manager?",'How long is it? No, start at the end.']],
  r:[['rose',1,'Room nineteen thirty-seven, please. What time does she sing tonight?','At nine, darling. Bring your wife, and bring your ears.'],
   ['shen',2,"Could I have Room eleven oh two, please? It's my turn at last.","Finally! I've made tea three times."]]},
 {id:'rose',who:'si-band3',v:'band3',room:'1937',y:1937,col:'#e8b9c4',hold:"I'll sing until you're back, darling.",no:"Wrong room, darling, but don't hang up.",
  n:[['din',1,'Could I have dinner after the show, darling? At midnight?',"At midnight? Fine. But you'll sing for it."],
   ['clin',1,"I've lost my voice, darling. Could the doctor see me?",'I can hear you very well, miss. But do come down.'],
   ['lug',1,'I have eleven suitcases and two hands. Could you send a porter?','Eleven, miss? Give me until Thursday.'],
   ['house',2,"There's a light over my bed, and I can't turn it off.","That's the moon, miss. But I'll have a look."],
   ['bank',2,'They paid me in gold tonight. Could I put it in my account?',"How lovely, miss. Please don't tell the pirate."],
   ['rec',2,'The man next door sings all night. Could I change my room?','Of course, miss. He asked us the same thing about you.'],
   ['ret',3,"My new dress doesn't fit after that dinner. Could I send it back?","If it fit before dinner, miss, it isn't the dress."]],
  r:[['hugh',1,'Room fourteen fifteen, please. Somebody left an iron glove on my piano.','My glove! Did it play well?'],
   ['kai',3,"Could I have Room twenty twenty-six? He sings in the shower, and I like it.",'You heard that? Oh no.']]},
 {id:'kai',who:'si-surfer',v:'surfer',room:'2026',y:2026,col:'#b9dcb4',hold:"Sure! I'll jump up and down. It's warmer.",no:'Wrong room! Is it warm where you are?',
  n:[['house',1,"I'm so cold. Could I have two more blankets, please?",'You have six, young man. Where are you?'],
   ['clin',1,"I can't feel my toes. Could a doctor look at them?",'Are you wearing shoes? I thought so. Come down.'],
   ['din',1,'I just got up. Is there still any lunch?',"It's four o'clock, son. I'll call it dinner."],
   ['lug',2,"There's a surfboard with my name on the label. Could somebody bring it up?","Is that what it is? I'm using it as a table."],
   ['bank',2,"My phone can't pay here. Could I get some real money?","A phone that pays? Don't be silly, sir. Come and see me."],
   ['ret',2,"The coat I bought isn't warm at all. Could I get my money back?","That's not a coat, sir. That's a towel. But bring it in."],
   ['rec',3,'I can only see snow from here. Is there a room with a view of the sea?',"Certainly, sir. It's free in July."]],
  r:[['vega',1,'Room twenty-one twenty-six, please. Is there still a beach in her time?','There is. But the sea moved.'],
   ['lan',2,'Could I speak to Room five ninety-nine? I think I broke her hair.','You did. It took four people and a ladder.']]},
 {id:'vega',who:'cxvega',v:'cxvega',room:'2126',y:2126,col:'#bcd2e8',hold:"I've waited a hundred years. One more minute is fine.",no:'This is the moon. You want the Earth.',
  n:[['house',1,"I can't turn off the air conditioner, and my coffee is ice.","I'll come up, Captain. It has only one button."],
   ['din',1,'What time is breakfast? And which morning is it?',"At seven. And it's Tuesday. It was Tuesday yesterday, too."],
   ['bank',1,'I only have money from the future. Could I exchange it, please?','With pleasure, Captain. Is it dry yet?'],
   ['ret',2,"This helmet doesn't fit. I'd like my money back, please.",'Did you try it the other way round, Captain?'],
   ['clin',2,"I've had a headache since I landed. Is there anything I can take?","Everybody has one, Captain. It's the music in the lift."],
   ['man',2,"The clocks here are all wrong. Could I speak to the boss?","They're all right, Captain. It's the hotel that's wrong."],
   ['lug',3,"I landed in the garden, but my suitcase didn't. Has anybody seen it?","It came through the roof, Captain. It's still warm."]],
  r:[['li',2,'Room seven sixty-two, please. I have news about the moon.','Ah! Is she well? Does she ask about me?'],
   ['kai',2,"Could I speak to Room twenty twenty-six? I'd like to know how it all started.",'How what started? What did we do?']]}];
const guest=id=>WHO.find(w=>w.id===id);
/* the last call, from the telephone in the luggage room: [desk, he, the desk, her, Lily] */
const HIM={id:'daniel',who:'cx-him',v:'bf',col:'#a9c0dc'};
const LAST=[['din',"This is your favourite luggage. I'd like a table for two tonight, please.",'For two? Is she coming, or is it the harp again?',"Tell him I'll be there at eight.","I didn't hear a thing, Chloe. Don't be late!"],
 ['house','The luggage is cold tonight. Could somebody bring me a warm blanket?',"For the luggage? I'll bring the good one.","No, wait. I'll take it down to him.",'She never gives anybody the good one, Chloe!'],
 ['rec',"I'm in your book as luggage. Could I change my booking to guest, please?","Not yet, sir. But I've written it down. Twice.","He was never luggage to me.","I'm not crying, Chloe. It's the headset."],
 ['man',"Could I speak to the Manager? I'd like to say thank you for Chloe.","Luggage doesn't make calls. But you're welcome.","He's very polite luggage.","Did the Manager really say that? Write it down!"]];
/* when the line is busy. good: polite and true; slip: nearly; off: polite, but for another moment. The second one is what Lily says to it */
const HOLD={good:['Could you hold for a moment, please?','The line is busy. Could you hold, please?',"I'm sorry, the line is busy. Could you wait?",'Would you mind waiting for a moment?',"One moment, please. I'll put you through soon."],
 slip:[['Could you holding for a moment, please?','Just hold, Chloe. Could you hold.'],['Could you hold me for a moment, please?',"Hold me? Chloe! You don't even know them."],['The line is busy. Could you to hold, please?',"Could you hold, Chloe. It's shorter, too."],['Would you mind to wait for a moment?','Nearly, Chloe. Would you mind waiting?'],["One moment, please. I'll put through you soon.",'Put them through, Chloe. Not through them.'],["I'm sorry, the line is busy. Could you waiting?",'Could you wait, Chloe. Then they wait.']],
 off:[["You're through now. Go ahead, please.","They aren't through, Chloe. The line is still busy."],['The line is free. Go ahead, please.',"It isn't free, Chloe. Somebody is still talking."],['Thank you for calling. Goodbye!',"Don't send them away, Chloe! Ask them to hold."]]};
/* the Manager's messages: [how hard, the right day, the other day she hears, the line]. Monday is 0 */
const DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MSG=[[2,3,-1,'The appointment is on Thursday.'],[2,4,-1,'The doctor can see them on Friday.'],[2,5,-1,'Their train leaves on Saturday.'],[2,0,-1,'The dance lesson is on Monday.'],[2,2,-1,"There's a free table on Wednesday."],
 [3,4,1,"The appointment isn't on Tuesday any more. It's on Friday."],[3,3,5,"The train doesn't leave on Saturday. It leaves on Thursday instead."],[3,2,0,'The dance lesson is on Wednesday, not on Monday.'],[3,6,3,"Thursday isn't possible any more. The doctor can come on Sunday."],[3,1,2,"They wanted Wednesday, but the only free table is on Tuesday."]];
const SAID={jack:'seventeen twenty',shen:'eleven oh two',hugh:'fourteen fifteen',ted:'nineteen twenty',rose:'nineteen thirty-seven',kai:'twenty twenty-six',vega:'twenty-one twenty-six'};
const MAN={hi:'This is the Manager. Take a message, please.',to:id=>"It's for Room "+SAID[id]+'.',again:'That was the wrong room. I said it once. I can say it twice.',day:'No, not that day. Listen again.',ok:['Thank you. You write faster than the post.','Good. I like people who listen.']};
const LILY='cxlily',HER='nar';
const SAY={hello:'Good evening, Chloe! Four hundred calls, and I only have two ears.',how:'When a light flashes, touch it and listen. Then pull the cable to the right place.',
 busy:'That line is busy, Chloe. Ask them to hold.',still:"They're still talking, Chloe. Give them a moment.",free:'That line is free now, Chloe!',late:'They hung up. It happens to everybody.',look:"Look, Chloe. It's this one.",man:"That's the Manager! Take a message, Chloe.",
 good1:"You're a natural, Chloe.",good2:"Three calls at once! I'm so proud.",end:'Four hundred calls, and nobody got lost. Well, almost nobody.',poor:"A few people met somebody new tonight. That's nice, too."};
const MINE={again:'Could you repeat that, please?'};

/* ====================================================== the words ====================================================== */
const KEY={room:/\broom\b/i,cold:/\bcold\b/i,hot:/\bhot\b/i,heating:/\bheating\b/i,turnon:/\bturn on\b/i,turnoff:/\bturn (it )?off\b/i,airconditioner:/\bair conditioner\b/i,blanket:/\bblankets?\b/i,pillow:/\bpillow\b/i,towel:/\btowel\b/i,light:/\blight\b/i,doctor:/\bdoctor\b/i,medicine:/\bmedicine\b/i,hurt:/\bhurts?\b/i,headache:/\bheadache\b/i,stomach:/\bstomach\b/i,
 breakfast:/\bbreakfasts?\b/i,lunch:/\blunch\b/i,dinner:/\bdinner\b/i,soup:/\bsoup\b/i,hungry:/\bhungry\b/i,thirsty:/\bthirsty\b/i,table:/\btable\b/i,suitcase:/\bsuitcases?\b/i,porter:/\bporter\b/i,heavy:/\bheavy\b/i,box:/\bbox(es)?\b/i,label:/\blabel\b/i,exchange:/\bexchange\b/i,account:/\baccount\b/i,money:/\bmoney\b/i,coin:/\bcoins\b/i,dollar:/\bdollars\b/i,gold:/\bgold\b/i,
 refund:/\brefund\b/i,return:/\breturn\b/i,damaged:/\bdamaged\b/i,fit:/\bfit\b/i,single:/\bsingle\b/i,double:/\bdouble\b/i,view:/\bview\b/i,pay:/\bpay\b/i,price:/\bprice\b/i,checkout:/\bcheck out\b/i,stay:/\bstay\b/i,train:/\btrains?\b/i,appointment:/\bappointment\b/i,cancel:/\bcancel\b/i,change:/\bchange\b/i,manager:/\b(Manager|boss)\b/,message:/\bmessage\b/i,
 seventeen:/\bseventeen\b/i,nineteen:/\bnineteen\b/i,fourteen:/\bfourteen\b/i,fifteen:/\bfifteen\b/i,twenty:/\btwenty\b/i,thirty:/\bthirty\b/i};
const wordsIn=s=>Object.keys(KEY).filter(k=>KEY[k].test(s));
const EASY=['room','cold','heating','turnon','turnoff','blanket','pillow','towel','doctor','hurt','breakfast','lunch','dinner','soup','table','suitcase','porter','exchange','account','money','coin','refund','return','damaged','pay','price','checkout','stay','change','hold','busy','line'];
const IDS=[null,EASY,Object.keys(KEY).concat(['hold','busy','line'])];IDS[3]=IDS[2];

MiniGames.titles.switchboard='The Switchboard';
MiniGames.register('switchboard',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:LILY,capX:372,clock:[0,42,38,34],cfg:{warm:2,rush:2},minWords:4,maxWords:9,title:'THE SWITCHBOARD',
  card:{face:'assets/characters/face-cxlily.png',host:'Lily',goal:'Listen to the calls and connect them.'}};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=IDS[lv],ws=S.take(list,ctx,{n:8,month:11,only:w=>ok.indexOf(w.id)>=0}),ids=shuffle(EASY.filter(id=>S.word(id)));
  while(ws.length<4&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* eight calls at level 1, nine at level 2, ten at level 3, the last one with them */
  const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:2,rush:Math.max(0,[0,5,6,7][lv]-Math.min(2,fresh))};return ws;};
 const PLAN=[null,['a','a','d','r','a','d','a'],['a','r','d','a','m','d','r','a'],['a','a','d','r','m','d','r','a','d']],MAX=[0,2,3,3];
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([KITP].concat([].concat.apply([],DESK.concat(WHO,[HIM]).map(q=>S.hostPics(q.who))),S.hostPics(LILY)));
  this.steps=PLAN[this.level].slice();this.used={};this.rooms=this.chooseRooms();this.calls=[];this.foc=null;this.held=null;this.cards=null;this.pad=null;this.q=[];this.cur=null;this.last=null;this.glow=null;
  this.gap=0;this.n=0;this.goodN=0;this.missN=0;this.holds=0;this.bot=0;this.dark=0;this.hop=0;this.flash=[];this.ringN=0;this.mode='in';this.stT=rt.round===1?0.5:0.3;
  this.pairs=[0,1,2,3,4,5].map(()=>({a:{x:0,y:0},b:{x:0,y:0},sag:20,sv:0,up:false}));this.onView(rt.vw);
  if(rt.round===1&&!rt.auto){this.say(LILY,SAY.hello,'lily');if(rt.watch)this.say(LILY,SAY.how,'lily');}};
 /* checks/practice-pics.js waits for this: two people from two centuries, talking */
 Object.defineProperty(g,'word',{get(){const l=this.cur;return l&&l.k==='ans'&&l.t>0.7?l.s:null;}});

 /* ================= the round: which six rooms, and which call comes next ================= */
 g.chooseRooms=function(){
  const lv=this.level;let best=null,bs=-1;for(let i=0;i<40;i++){const a=shuffle(WHO).slice(0,6),has=id=>a.some(w=>w.id===id);let s=Math.random();a.forEach(w=>w.r.forEach(r=>{if(r[1]<=lv&&has(r[0]))s+=1;}));if(has('ted')&&has('rose'))s+=lv>2?3:0;if(has('kai')&&has('vega'))s+=lv>2?3:0;if(this.rt.watch&&!has('hugh'))s-=6;if(s>bs){bs=s;best=a;}}
  return best.sort((a,b)=>a.y-b.y);};
 g.alive=function(){return this.calls.filter(c=>c.turn&&!c.turn.done);};
 g.roomOf=function(id){return this.rooms.findIndex(w=>w.id===id);};
 g.callAt=function(i){return this.calls.find(c=>c.src===i&&!c.desk)||null;};
 /* who is on this line now? to: 0 to 7 a desk, 10 to 15 a room */
 g.onLine=function(to,but){return this.calls.find(c=>c!==but&&c.st==='talk'&&(c.to===to||!c.desk&&c.src+10===to))||null;};
 g.wanted=function(to){return this.calls.some(c=>c.to===to);};
 g.freeRooms=function(){return this.rooms.map((w,i)=>i).filter(i=>!this.callAt(i)&&!this.wanted(i+10));};
 g.choose=function(type,want){
  const lv=this.level,out=[],idle=this.freeRooms(),next=this.steps[0]||'',add=(i,to,n,plus)=>{if(this.used[n[2]])return;const ws=wordsIn(n[2]);out.push({src:i,w:this.rooms[i],to,req:n[2],ans:n[3],tier:n[1],words:ws,score:Math.random()*1.6+(want&&ws.indexOf(want)>=0?2:0)-Math.abs(lv-n[1])*(lv>2?0.8:0.5)+(plus||0)});};
  idle.forEach(i=>{const w=this.rooms[i];
   if(type==='r')w.r.forEach(n=>{const j=this.roomOf(n[0]);if(j>=0&&n[1]<=lv&&idle.indexOf(j)>=0)add(i,j+10,n,lv>2&&/^(twenty|nineteen)/.test(SAID[n[0]]||'')?2:0);});
   else w.n.forEach(n=>{const to=deskOf(n[0]);if(n[1]>lv)return;const on=this.wanted(to);if(type==='d'?!on:on)return;
    /* the call after this one may want the same desk: is there somebody for it? */
    const pal=next==='d'&&idle.some(j=>j!==i&&this.rooms[j].n.some(m=>m[0]===n[0]&&m[1]<=lv&&!this.used[m[2]]));add(i,to,n,(next==='d'?(pal?3:-2):0)-(to===7?0.6:0));});});
  out.sort((a,b)=>b.score-a.score);return out[0]||null;};
 g.next=function(){
  const rt=this.rt,d=rt.dir,lv=this.level,on=this.alive(),top=d.q[0];
  if(!top&&d.finale){if(!on.length&&!this.calls.length&&!this.talking()){rt.nextTurn();this.finish();}return;}
  const alone=!top||top.phase==='show'||top.phase==='warm'&&this.n<1||lv<2&&top.phase==='warm',most=lv===2&&rt.progress()<0.3?2:MAX[lv];if(alone?on.length>0||this.calls.length>0&&(!top||top.phase==='show'):on.length>=most)return;
  if(!top&&this.talking())return;
  let c=null,want=top?top.word.id:null;const ok=IDS[lv];
  if(!top){const f=pick(LAST);c={desk:true,src:6,w:HIM,to:deskOf(f[0]),req:f[1],ans:f[2],me:f[3],lily:f[4],words:wordsIn(f[1]),fin:true};}
  else if(top.phase==='show'){const i=this.roomOf('hugh'),n=guest('hugh').n[0];c={src:i,w:this.rooms[i],to:deskOf(n[0]),req:n[2],ans:n[3],words:wordsIn(n[2])};}
  else{let s=top.phase==='again'?'a':this.steps[0]||'a';
   /* somebody who wants a desk that is in use: wait until the first one is on the line */
   if(s==='d'&&!this.calls.some(q=>q.st==='talk'&&!q.held&&q.to<10&&!q.fin)){if(on.some(q=>q.to<10&&q.st!=='hold'&&!q.msg))return;s='a';}
   if(s==='m'&&(on.length||this.calls.length))return;
   if(top.phase!=='again')this.steps.shift();
   if(s==='m')c=this.message();else c=this.choose(s,want)||this.choose('a',want)||this.choose('r',want);
   if(!c){if(this.calls.length){if(top.phase!=='again')this.steps.unshift(s);return;}this.used={};c=this.choose('a',want);if(!c){this.finish();return;}}}
  const ids=c.words.filter(w=>ok.indexOf(w)>=0&&S.word(w)),main=want&&ids.indexOf(want)>=0?want:shuffle(ids)[0]||'room';
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const keep=rt.turn,t=rt.nextTurn();if(!t)return;t.said=c.req;this.used[c.req]=1;c.turn=t;c.st='ring';c.t=0;c.tries=0;c.pair=c.desk?2:c.src;c.shake=0;this.calls.push(c);
  if(!t.demo)this.n++;if(this.foc&&keep&&!keep.done)rt.turn=keep;this.ringN=0;this.gap=[0,3.2,2.4,1.7][lv]/Math.max(0.8,rt.speed());if(c.fin)this.dark=0.01;
  if(c.msg)this.say(LILY,SAY.man,'lily');};
 g.message=function(){
  const lv=this.level,m=pick(MSG.filter(q=>q[0]===(lv>2?3:2)&&!this.used[q[3]])),w=pick(this.rooms.filter(q=>SAID[q.id]));
  const o=[m[1]];if(m[2]>=0)o.push(m[2]);shuffle([0,1,2,3,4,5,6]).forEach(d=>{if(o.length<4&&o.indexOf(d)<0)o.push(d);});
  return {desk:true,msg:true,src:7,w:DESK[7],to:-1,for:w,req:MAN.to(w.id)+' '+m[3],line1:MAN.to(w.id),line2:m[3],day:m[1],days:o.sort((a,b)=>a-b),words:['message'].concat(wordsIn(MAN.to(w.id)))};};

 /* ================= layout ================= */
 const X0=104,X1=636,IN=6,CW=(X1-X0-IN*2)/4,UW=(X1-X0-IN*2)/6;
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=Math.round(41+v.top),av=fl-top,ex=Math.max(0,av-250),rh=this.rh=Math.min(66,44+Math.round(ex*0.2)),sh=this.sh=Math.min(76,51+Math.round(ex*0.17)),uh=this.uh=Math.min(76,54+Math.round(ex*0.15)),ph=this.ph=Math.min(66,47+Math.round(ex*0.1));
  this.sy=fl-ph;this.uy=this.sy-uh-2;this.ty=this.uy-sh-3;this.dy=[this.ty-rh*2-5,this.ty-rh-3];this.crown=Math.max(4,Math.min(34,this.dy[0]-top));this._bd=null;
  if(this.pairs)this.pairs.forEach((p,i)=>{const q=this.homes(i);p.a.x=q.a.x;p.a.y=q.a.y;p.b.x=q.b.x;p.b.y=q.b.y;});if(this.fin)this.fin.stop();this.held=null;if(this.cards)this.layCards();if(this.pad)this.layPad();};
 g.deskR=i=>({x:X0+IN+(i%4)*CW,y:g.dy[i>>2],w:CW,h:g.rh});
 g.unitR=i=>({x:X0+IN+i*UW,y:g.uy,w:UW,h:g.uh});
 /* the middle of a socket. to: 0 to 7 a desk, 10 to 15 a room */
 g.sock=function(to){if(to>=10){const u=this.unitR(to-10);return {x:u.x+24,y:u.y+23+(this.uh-23)/2-2};}const d=this.deskR(to);return {x:d.x+21,y:d.y+this.rh/2-2};};
 g.lampAt=function(c){if(c.desk){const d=this.deskR(c.src);return {x:d.x+d.w-19,y:d.y+(this.rh-20)/2};}const u=this.unitR(c.src);return {x:u.x+UW-23,y:this.sock(c.src+10).y};};
 /* where a pair of plugs is now: the tip of each one */
 g.homes=function(i){
  const u=this.unitR(i),c=this.calls&&this.calls.find(q=>q.pair===i&&!q.msg),y=this.sy+Math.round((this.ph-47)*0.4)+4,r={a:{x:u.x+24,y,rest:true},b:{x:u.x+UW-23,y,rest:true}};
  if(c&&c.st!=='ring'){const s=this.sock(c.desk?c.src:c.src+10);r.a={x:s.x,y:s.y};if(c.at!=null){const q=this.sock(c.at),two=this.calls.some(o=>o!==c&&(o.at===c.at)&&o.st==='talk');r.b={x:q.x+(two?7:0),y:q.y+(two?3:0)};}}
  return r;};
 const inn=(q,x,y,m)=>x>=q.x-m&&x<=q.x+q.w+m&&y>=q.y-m&&y<=q.y+q.h+m;
 g.spot=function(x,y){for(let i=0;i<8;i++)if(inn(this.deskR(i),x,y,1))return i;for(let i=0;i<6;i++){const u=this.unitR(i);if(x>=u.x&&x<u.x+u.w&&y>=u.y-2&&y<=this.fl+4)return 10+i;}return -1;};
 g.layCards=function(){const w=172,h=Math.max(66,this.sh+6),y=this.ty+Math.round((this.sh-h)/2)+6;this.cards.list.forEach((n,i)=>Object.assign(n,{x:X0+4+i*(w+4),y,w,h}));};
 g.layPad=function(){
  const p=this.pad,y=this.uy-2,h=this.fl-y-3;p.r={x:X0+2,y,w:X1-X0-4,h};p.paper={x:X0+8,y:y+6,w:182,h:h-12};const x0=X0+198,w=X1-8-x0,kh=(h-12-5)/2;p.keys=[];
  if(p.step===0)for(let i=0;i<10;i++)p.keys.push({id:'k'+i,v:i,label:String(i),x:x0+(i%5)*(w/5),y:y+6+(i>4?kh+5:0),w:w/5-5,h:kh});
  else p.c.days.forEach((d,i)=>p.keys.push({id:'k'+i,v:d,label:DAY[d],x:x0+(i%2)*(w/2),y:y+6+(i>1?kh+5:0),w:w/2-5,h:kh}));};

 /* ================= talking: one line after the other ================= */
 g.say=function(v,s,k,o){this.q.push(Object.assign({v,s,k},o||{}));};
 g.talking=function(){return !!this.cur||this.q.length>0;};
 g.hush=function(all){this.q=all?[]:this.q.filter(l=>l.k!=='ask');this.cur=null;this.rt._talk=(this.rt._talk|0)+1;this.rt.talkT=0;const Sn=window.Snd;if(Sn&&Sn.stopSay)try{Sn.stopSay();}catch(e){}};
 g.talkStep=function(dt){
  const l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;if(!l.over){l.over=true;l.w=0;}l.w+=dt;if(l.w<(l.k==='ask'?0.15:0.45))return;if(l.k==='ask')this.last=l;this.cur=null;return;}
  if(this.q.length)this.start(this.q.shift());};
 g.start=function(l){
  const rt=this.rt,slow=!!(l.slow||l.k==='ask'&&(rt.dir.slow||l.c&&l.c.turn.slow&&this.level<3));this.cur=l;l.t=0;l.over=false;l.done=false;const n=l.s.length;l.min=0.45+n*0.042;l.max=2.5+n*0.16;
  S.speak(rt,l.parts||[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 g.ask=function(c,o){o=o||{};this.last=null;this.say(c.w.v,c.req,'ask',Object.assign({c},o,c.msg?{parts:(o.hi?[[c.w.v,MAN.hi]]:[]).concat([[c.w.v,c.line1],[c.w.v,c.line2]])}:{}));};
 g.again=function(slow){const c=this.foc;if(!c||c.st!=='open'&&c.st!=='hold'||this.cards)return;if(this.cur&&this.cur.k!=='ask'||this.q.length)return;this.hush();this.say(HER,MINE.again,'me');this.ask(c,{slow});};

 /* ================= her hands ================= */
 g.live=function(){return this.rt.state==='play'&&!this.rt.ending&&this.mode==='on';};
 g.can=function(c){return !!c&&(c.st==='open'||c.st==='hold')&&c.pend==null&&!c.back&&!c.msg;};
 g.focus=function(c){this.foc=c;const t=c||this.alive().find(q=>q.st!=='hold');if(t)this.rt.turn=t.turn;if(this.last&&this.last.c!==c)this.last=null;};
 g.targets=function(){
  if(!this.live())return [];if(this.cards)return this.cards.list.filter(n=>!n.bad).map(n=>({id:'n'+n.i,x:n.x,y:n.y,w:n.w,h:n.h}));
  if(this.pad)return this.pad.keys.map(k=>({id:k.id,x:k.x,y:k.y,w:k.w,h:k.h})).concat(this.pad.step===0?[Object.assign({id:'back'},this.pad.paper)]:[]);
  const o=[],ring=this.calls.filter(c=>c.st==='ring'),f=this.foc;ring.forEach(c=>{const r=c.desk?this.deskR(c.src):this.unitR(c.src);o.push({id:'s'+(c.desk?c.src:c.src+10),x:r.x,y:r.y,w:r.w,h:r.h});});
  if(this.can(f)||ring.length){for(let i=0;i<8;i++)o.push(Object.assign({id:'s'+i},this.deskR(i)));for(let i=0;i<6;i++)o.push(Object.assign({id:'s'+(10+i)},this.unitR(i)));}
  else this.calls.filter(c=>this.can(c)).forEach(c=>o.push(Object.assign({id:'s'+(c.src+10)},this.unitR(c.src))));
  return o.filter((a,i)=>o.findIndex(b=>b.id===a.id)===i);};
 g.pick=function(id){if(!this.live())return;if(id[0]==='n'){this.pickCard(+id.slice(1));return;}if(id==='back'){this.rub();return;}if(id[0]==='k'){this.press(this.pad.keys.find(k=>k.id===id));return;}this.tap(+id.slice(1));};
 /* a tap on a socket: answer it, put her cable in it, or hear that caller again */
 g.tap=function(to){
  const f=this.foc,c=to<10?this.calls.find(q=>q.desk&&q.src===to):this.callAt(to-10);
  if(c&&c.st==='ring'){this.answer(c);return;}
  if(c&&this.can(c)&&!c.desk){if(f===c)this.again(true);else{this.focus(c);Sound.pick();if(!this.talking())this.again(false);}return;}
  if(this.can(f)){this.plugIn(f,to);return;}
  if(c&&c.st==='hold'){this.focus(c);Sound.pick();}};
 g.onDown=function(x,y){
  if(!this.live())return false;if(this.cards){const n=this.cards.list.find(q=>!q.bad&&inn(q,x,y,2));if(n)this.pickCard(n.i);return !!n;}
  if(this.pad){const k=this.pad.keys.find(q=>inn(q,x,y,2));if(k)this.press(k);else if(this.pad.step===0&&inn(this.pad.paper,x,y,0))this.rub();return true;}
  const to=this.spot(x,y);if(to<0)return false;const c=to<10?this.calls.find(q=>q.desk&&!q.msg&&q.src===to):this.callAt(to-10);
  if(c&&c.st==='ring'){this.answer(c);if(this.can(c))this.held={c,x0:x,y0:y,go:false,neu:true};return true;}
  if(c&&this.can(c)){this.held={c,x0:x,y0:y,go:false,to};return true;}
  this.tap(to);return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;if(!this.can(h.c)){this.held=null;return;}if(!h.go&&Math.hypot(x-h.x0,y-h.y0)>8){h.go=true;Sound.pick();if(this.foc!==h.c)this.focus(h.c);}h.x=x;h.y=y-S.holdY();};
 g.onUp=function(x,y,cancelled){
  const h=this.held;this.held=null;if(!h||cancelled||!this.live()||!this.can(h.c))return;if(!h.go){if(!h.neu)this.tap(h.to);return;}
  let to=this.spot(h.x,h.y-4);if(to<0)to=this.spot(h.x,h.y-16);if(to<0||!h.c.desk&&to===h.c.src+10||h.c.desk&&to===h.c.src){Sound.tone(260,0.06,'triangle',0.05,180);return;}this.plugIn(h.c,to);};
 g.onHear=function(){if(this.live()){if(this.foc)this.again(false);else{const c=this.calls.find(q=>q.st==='hold');if(c){this.focus(c);this.again(false);}}}};
 g.onHint=function(){
  if(!this.live()||this.cards)return;const c=this.foc&&(this.foc.st==='open'||this.foc.st==='hold')?this.foc:null;if(!c){const r=this.calls.find(q=>q.st==='ring');if(r)this.answer(r);return;}
  const t=c.turn;if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();if(c.msg)c.show=true;else this.glow=c.to;this.again(true);};

 g.answer=function(c){
  const rt=this.rt;if(c.st!=='ring')return;c.st='open';c.t=0;this.bot=0;Sound.tone(300,0.05,'square',0.07,160);Sound.tone(1300,0.03,'square',0.035,600,0.06);this.focus(c);
  const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.8);this.hush(true);this.glow=null;
  if(c.msg){if(cl)S.moreTime(c.turn,1.5);this.pad={c,step:0,typed:'',day:null,bad:0,k:0};this.layPad();this.ask(c,{hi:true});}else this.ask(c);};
 g.plugIn=function(c,to){if(!this.can(c))return;if(this.foc!==c)this.focus(c);c.at=to;c.pend=0.16;Sound.tone(520,0.03,'square',0.05,300);Sound.tone(170,0.07,'square',0.08,90,0.05);const p=this.pairs[c.pair];p.sv+=140;};

 /* ================= right and wrong ================= */
 g.miss=function(c,ids){
  const rt=this.rt,t=c.turn;this.missN++;if(t.missed||t.demo)return;const ok=IDS[this.level],id=ids.concat(c.words).find(x=>ok.indexOf(x)>=0&&S.word(x))||t.word.id;
  if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);};
 g.win=function(c,x,y){const rt=this.rt,t=c.turn;if(!t.missed&&!t.hint&&!t.demo)c.words.filter(w=>IDS[this.level].indexOf(w)>=0&&S.word(w)).forEach(w=>rt.test(w,true));rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-10);rt.endTurn(t);};
 g.judge=function(c){
  if(c.at!==c.to){this.wrong(c);return;}const o=this.onLine(c.to,c);if(o){this.busy(c,o);return;}this.connect(c);};
 const side=(g,to)=>to>=10?g.rooms[to-10]:DESK[to];
 g.connect=function(c){
  const s=this.sock(c.to);this.hush(true);this.glow=null;c.st='talk';c.held=false;c.tt=(c.fin?1:[0,5.5,6,6.5][this.level]);this.win(c,s.x+20,s.y+(this.rh<50?8:12));this.goodN++;
  this.say(side(this,c.to).v,c.ans,'ans',{a:c.w,b:side(this,c.to),c});if(c.fin){this.say(HER,c.me,'me',{c});this.say(LILY,c.lily,'lily',{c});}
  else if(!c.turn.demo&&this.level>1&&this.calls.filter(q=>q.st!=='ring').length>2&&!this.told3){this.told3=1;this.say(LILY,SAY.good2,'lily');}
  else if(!c.turn.demo&&this.goodN===4&&!c.turn.missed)this.say(LILY,SAY.good1,'lily');
  this.focus(null);};
 g.wrong=function(c){
  const rt=this.rt,s=this.sock(c.at),o=side(this,c.at);this.hush(true);c.tries++;c.back=1;c.show=c.show||this.level<3||c.tries>1;rt.fxWrong(s.x+20,s.y+8);this.miss(c,[]);if(rt.failed)return;
  this.say(o.v,o.no,'wr',{a:c.w,b:o,c});if(c.tries>1)this.say(LILY,SAY.look,'lily',{c,glow:c.to});this.ask(c,{slow:true,after:true});
  const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.55);};
 /* the right place, but somebody is on that line already */
 g.busy=function(c,o){
  Sound.tone(440,0.22,'square',0.045);Sound.tone(440,0.22,'square',0.045,null,0.42);this.hush(true);c.back=2;c.bt=0.75;this.busyAt={to:c.to,t:0.9};
  if(c.st==='hold'){rt0(this).slip(c.turn);this.say(LILY,SAY.still,'lily',{c});return;}
  if(!this.toldB&&!c.turn.demo){this.toldB=1;this.say(LILY,SAY.busy,'lily',{c});}
  const lv=this.level,sl=pick(lv<2?HOLD.slip.slice(0,3):HOLD.slip),of=pick(HOLD.off),gd=pick(HOLD.good.filter(s=>s.slice(0,9)!==sl[0].slice(0,9)||lv>1));
  c.toCards=shuffle([{s:gd,ok:1},{s:sl[0],fix:sl[1]},{s:of[0],fix:of[1]}]).map((n,i)=>Object.assign(n,{i}));o.keep=0;};
 const rt0=g=>g.rt;
 g.pickCard=function(i){
  const cs=this.cards,rt=this.rt;if(!cs||cs.said)return;const n=cs.list[i],c=cs.c;if(!n||n.bad)return;
  if(n.ok){cs.said=n;cs.t=0.35;this.hush(true);Sound.tone(660,0.06,'triangle',0.06,880);rt.fxRight(n.x+n.w-14,n.y+n.h-16);this.say(HER,n.s,'note',{c});this.say(c.w.v,c.w.hold,'cal',{c});return;}
  n.bad=1;rt.fxWrong(n.x+n.w-22,n.y+n.h/2+6);this.hush(true);this.miss(c,['hold','busy']);if(rt.failed)return;this.say(LILY,n.fix,'lily',{c});};

 /* the Manager's message */
 g.rub=function(){const p=this.pad;if(p&&p.typed.length&&!p.bad){p.typed=p.typed.slice(0,-1);Sound.tone(300,0.04,'triangle',0.05,200);}};
 g.press=function(k){
  const p=this.pad;if(!k||p.bad||p.done)return;k.dn=0.14;const c=p.c,rt=this.rt;
  if(p.step===0){if(p.typed.length>3)return;p.typed+=k.v;Sound.tone(700+k.v*60,0.07,'sine',0.07);Sound.tone(1200+k.v*30,0.07,'sine',0.04);if(p.typed.length<4)return;
   if(p.typed===c.for.room){Sound.right(0);p.step=1;p.k=0;this.layPad();return;}this.padBad(MAN.again,['fourteen','fifteen','seventeen','nineteen','twenty','thirty'].filter(w=>c.words.indexOf(w)>=0));return;}
  p.day=k.v;if(k.v!==c.day){this.padBad(MAN.day,[DAY[c.day].toLowerCase()]);return;}
  p.done=1;this.hush(true);this.goodN++;this.win(c,p.paper.x+p.paper.w-24,p.paper.y+p.paper.h-26);this.say(c.w.v,MAN.ok[this.goodN%2],'man',{c});c.st='talk';c.tt=0.1;c.to=-1;this.foc=null;};
 g.padBad=function(s,ids){const p=this.pad,c=p.c,rt=this.rt;p.bad=1.1;p.k=0;c.tries++;rt.fxWrong(p.paper.x+p.paper.w-20,p.paper.y+(p.step?p.paper.h-20:26));this.hush(true);this.miss(c,ids);if(rt.failed)return;this.say(c.w.v,s,'man',{c});this.ask(c,{slow:true});c.show=c.show||c.tries>1||this.level<3;const cl=c.turn.clock;if(cl)cl.t=Math.max(cl.t,cl.max*0.55);};

 /* nobody came to the phone, or nobody put them through */
 g.onTimeUp=function(turn){
  const c=this.calls.find(q=>q.turn===turn);this.missN++;if(this.held&&this.held.c===c)this.held=null;if(this.fin.busy()){this.fin.p=null;this.fin.down=false;}
  this.rt.endTurn(turn);if(!c)return;if(this.foc===c){this.foc=null;this.hush(true);this.last=null;}if(this.pad&&this.pad.c===c)this.pad=null;if(this.cards&&this.cards.c===c)this.cards=null;this.glow=null;
  c.st='gone';c.tt=1.1;c.at=null;c.back=0;c.pend=null;Sound.tone(300,0.12,'square',0.05,140);if(!this.rt.failed)this.say(LILY,SAY.late,'lily');this.focus(null);};

 /* ================= every moment ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed());if(this.stT>0)this.stT-=dt;if(this.hop>0)this.hop-=dt;if(this.busyAt&&(this.busyAt.t-=dt)<=0)this.busyAt=null;if(this.dark>0)this.dark=Math.min(1,this.dark+dt*1.6);
  if(this.pad){this.pad.k+=dt*3.4;if(this.pad.bad&&(this.pad.bad-=dt)<=0){this.pad.bad=0;if(this.pad.step===0)this.pad.typed='';else this.pad.day=null;}this.pad.keys.forEach(k=>{if(k.dn>0)k.dn-=dt;});}
  this.move(dt);this.talkStep(dt);const l=this.cur;if(l&&l.glow!=null)this.glow=l.glow;
  if(this.talking()||this.cards&&this.cards.said||this.calls.some(c=>c.pend!=null||c.back))rt.talkT=Math.max(rt.talkT,0.11);
  if(this.mode==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.mode==='in'){if(rt.auto)this.hush(true);if(this.stT<=0&&!this.talking())this.mode='on';return;}
  this.clocks(dt);if(rt.ending)return;
  for(const c of this.calls.slice()){c.t+=dt;if(c.shake>0)c.shake-=dt;
   if(c.pend!=null){c.pend-=dt;if(c.pend<=0){c.pend=null;this.judge(c);if(rt.ending)return;}}
   /* the cable comes back: at once from a busy line, after the joke from a wrong one */
   if(c.back===2&&(c.bt-=dt)<=0){c.at=null;c.back=0;}
   if(c.back===1&&!this.q.some(q=>q.k==='wr')&&!(this.cur&&this.cur.k==='wr')){c.at=null;c.back=0;Sound.tone(420,0.05,'square',0.05,180);}
   if(c.toCards&&!c.back&&!this.talking()){this.cards={c,list:c.toCards};c.toCards=null;this.layCards();const cl=c.turn.clock;if(cl)cl.t=Math.min(cl.t,Math.max(0,cl.max-16));/* time enough to read three answers; then the caller hangs up, like everywhere else */Sound.tone(520,0.05,'triangle',0.06,700);this.bot=0;}
   if(c.st==='talk'){const mine=this.q.concat(this.cur||[]).some(q=>q.c===c);if(!mine){const need=this.calls.some(q=>q!==c&&q.to===c.to&&(q.st==='ring'||q.st==='open')&&!q.held);if(need&&c.t<60)c.tt=Math.max(c.tt,0.5);else c.tt-=dt*(this.talking()?0.4:1);}if(c.tt<=0)this.hangUp(c);}
   else if(c.st==='gone'){c.tt-=dt;if(c.tt<=0)this.calls=this.calls.filter(q=>q!==c);}
   else if(c.st==='hold'&&!c.ready&&!this.onLine(c.to,c)){c.ready=0.01;Sound.tone(880,0.09,'triangle',0.05,1180);}
   else if(c.st==='hold'&&c.ready){const b=c.ready;c.ready+=dt;const w=this.level<2?0.3:4;if(b<w&&c.ready>=w&&!this.talking()&&this.can(c)&&!this.held)this.say(LILY,SAY.free,'lily');}}
  if(this.cards&&this.cards.said&&!this.talking()){const c=this.cards.c;this.cards=null;c.st='hold';c.held=true;c.ready=0;this.holds++;const cl=c.turn.clock;if(cl)cl.t=cl.max;this.calls.forEach(q=>{if(q.st==='talk'&&q.to===c.to)q.tt=Math.max(q.tt,(this.level<2?2.2:4)/sp);});this.focus(null);}
  if(this.gap>0&&!(this.talking()&&this.level<2))this.gap-=dt;if(this.gap<=0&&!this.cards&&!this.pad)this.next();
  /* the bells: soft, and never over somebody's words */
  this.ringN-=dt;if(this.ringN<=0){this.ringN=Math.max(0.9,1.5/sp);const r=this.calls.filter(c=>c.st==='ring');r.forEach(c=>{c.shake=0.4;});if(r.length&&!this.talking())for(let i=0;i<5;i++)Sound.tone(i%2?1180:940,0.05,'square',0.02,null,i*0.06);}
  this.auto(dt);this.fin.step(dt);};
 /* each call has its own time; the runner runs the one in rt.turn. A ringing phone loses patience sooner, and nobody pays for a busy line */
 g.clocks=function(dt){
  const rt=this.rt,keep=rt.turn;for(const c of this.alive()){const t=c.turn;if(!t.clock)continue;if((this.pad||this.cards)&&this.foc!==c)continue;if(c.st==='hold'&&(!c.ready||c.ready<1)){if(t===keep&&rt.talkT<=0)t.clock.t=Math.min(t.clock.max,t.clock.t+dt);continue;}
   const k=(c.st==='ring'?1.6:1)-(t===keep?1:0);if(k<=0)continue;rt.turn=t;rt.clockStep(dt*k);if(rt.turn===t)rt.turn=keep;if(rt.ending)return;}};
 g.hangUp=function(c){this.calls=this.calls.filter(q=>q!==c);if(c.msg)this.pad=null;c.at=null;this.pairs[c.pair].sv-=120;Sound.tone(420,0.05,'square',0.045,200);Sound.tone(200,0.05,'square',0.05,120,0.07);};
 /* the plugs and the cables follow: a little late, and they swing */
 g.move=function(dt){
  const e=1-Math.exp(-17*dt);this.pairs.forEach((p,i)=>{const h=this.homes(i),d=this.held&&this.held.go&&this.held.c.pair===i?this.held:null,b=d?{x:d.x,y:d.y}:h.b;p.up=!!d;p.rest=!!h.b.rest&&!d;p.a.x+=(h.a.x-p.a.x)*e;p.a.y+=(h.a.y-p.a.y)*e;const f=d?1:e;p.b.x+=(b.x-p.b.x)*f;p.b.y+=(b.y-p.b.y)*f;p.arest=!!h.a.rest;
   const low=Math.max(p.a.y,p.b.y),want=Math.min(this.fl-low-34,18+Math.abs(p.a.x-p.b.x)*0.05);p.sv+=((want-p.sag)*95-p.sv*7)*dt;p.sag+=p.sv*dt;});};

 /* the example and the checks: the same finger she uses */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;const demo=!!(rt.turn&&rt.turn.demo&&!rt.turn.done);if(!rt.auto&&!demo)return;this.bot+=dt;if(this.bot<(demo?0.5:0.12))return;
  const v=demo?430:1100,w=demo?0.22:0.06,mid=q=>[q.x+q.w/2,q.y+q.h/2],tap=q=>{this.bot=0;f.go([mid(q).concat(w)],null,v);},err=c=>{if(c.err==null)c.err=!!(rt.auto&&rt.err&&!c.turn.demo&&Math.random()<rt.err);return c.err&&!c.tries;};
  const calm=demo||rt.timeScale<3;
  if(this.cards){if(this.cards.said||this.talking()&&calm)return;const c=this.cards.c,bad=rt.err&&!c.cardErr&&Math.random()<rt.err;c.cardErr=1;tap(this.cards.list.find(n=>!n.bad&&(bad?!n.ok:n.ok)));return;}
  if(this.pad){const p=this.pad,c=p.c;if(p.done||p.bad||this.talking()&&calm)return;const bad=err(c);let k;if(p.step===0)k=p.keys[bad?(+c.for.room[p.typed.length]+1)%10:+c.for.room[p.typed.length]];else k=p.keys.find(q=>bad?q.v!==c.day:q.v===c.day);tap(k);return;}
  const say=this.cur&&this.cur.k==='ask'||this.q.length>0;if(say&&calm)return;
  const c=this.calls.find(q=>q.st==='open'&&this.can(q))||this.calls.find(q=>q.st==='hold'&&q.ready>0.4&&this.can(q));
  if(c&&!c.toCards){let to=c.to;if(err(c)){const o=[0,1,2,3,4,5,6,7].filter(i=>i!==c.to&&!this.onLine(i));to=c.to>=10?pick([10,11,12,13,14,15].filter(i=>i!==c.to&&i!==c.src+10&&!this.callAt(i-10))):pick(o);if(to==null)to=pick(o);}
   const p=this.pairs[c.pair],s=this.sock(to),hy=S.holdY(),y=c.desk?this.sock(c.src):{x:p.b.x,y:p.b.y+14};this.bot=0;f.go([[y.x,y.y,w],[s.x,s.y+hy+4,w]],null,v);return;}
  const r=this.calls.find(q=>q.st==='ring');if(r&&(!this.talking()||!calm)&&r.t>(demo?1.1:0.4))tap(r.desk?this.deskR(r.src):this.unitR(r.src));};

 /* ================= the end ================= */
 g.finish=function(){this.mode='over';this.ot=0;this.foc=null;this.pad=null;this.cards=null;this.rt.cap=null;if(!this.rt.auto||this.rt.timeScale<3)this.say(LILY,this.missN>3?SAY.poor:SAY.end,'lily');};
 g.end=function(dt){this.ot+=dt;if(this.ot>0.4&&!this.talking()&&!this.ended){this.ended=1;Sound.star(2);this.rt.endRound();}};

 /* ================= drawing ================= */
 const THINGS=[{p:'cx-clocks',x:4,y:0},{p:'cx-sconce',x:-8},{p:'cx-frost',x:177},{p:'cx-cwindow',x:256}];
 const D={panel:'#2f2a33',cell:'#3d3642',lit:'#5b5162',deep:'#1d1820'};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,cur=this.cur,on=!!cur&&!cur.over;H.lobby(this,c,{foot:Math.min(this.sy+20,this.top+168),things:THINGS,dark:0.26});H.lampLight(c,52,this.sy-88,72,t);
  H.person(c,LILY,51,this.sy+26,{t,talk:on&&cur.k==='lily'});
  const bd=this.boardPic(v);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bd.a,Math.round((v.l+X0-8)*v.S),0);c.restore();
  H.table(c,v,this.sy,this.fl-this.sy+Math.ceil(v.bot)+4);this.drawLamps(c,t);
  /* the cables, then the brass over them */
  const top=this.pairs.map((p,i)=>i).filter(i=>this.pairs[i].up);for(let i=0;i<6;i++)if(!this.pairs[i].up)this.drawCable(c,i,t);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bd.b,Math.round((v.l+X0-8)*v.S),0);c.restore();this.drawTime(c,t);
  if(this.dark>0){c.globalAlpha=0.5*this.dark;R(c,X0-6,this.dy[0]-this.crown,X1-X0+12,this.sy-this.dy[0]+this.crown,'#120a1a');c.globalAlpha=1;const k=this.calls.find(q=>q.fin);if(k)this.oneLamp(c,k,t);}
  if(this.glow!=null){const s=this.sock(this.glow);S.ring(c,s.x,s.y,17,t);}
  for(let i=0;i<6;i++)if(!this.pairs[i].up)this.drawPlugs(c,i,t);
  if(this.pad)this.drawPad(c,t);if(rt.state==='play')this.drawTalk(c,t);if(this.cards)this.drawCards(c,t);
  top.forEach(i=>{this.drawCable(c,i,t);this.drawPlugs(c,i,t);});this.fin.draw(c);};
 /* the board, painted once: a) wood, cells, sockets and pictures; b) the name plates, which lie over the cables */
 g.boardPic=function(v){
  const key=[v.S,this.dy[0],this.sy,pic(KITP)?1:0,document.fonts&&document.fonts.check&&document.fonts.check('20px "Jersey 15"')?1:0,this.rooms.map(w=>w.id).join()].join('|');if(this._bd&&this._bd.key===key)return this._bd;
  const mk=()=>{const cv=document.createElement('canvas');cv.width=Math.ceil((X1-X0+16)*v.S);cv.height=Math.ceil(v.H*v.S);const c=cv.getContext('2d');c.setTransform(v.S,0,0,v.S,(8-X0)*v.S,0);c.imageSmoothingEnabled=false;return [cv,c];};
  const [A,c]=mk(),[B,b]=mk(),y0=this.dy[0]-this.crown,y1=this.sy+3,w=X1-X0,big=this.crown>=20;
  c.globalAlpha=0.35;R(c,X0-6,y0+8,w+12,y1-y0,'#0c0507');c.globalAlpha=1;
  R(c,X0-1.5,y0-1.5,w+3,y1-y0+3,INK);R(c,X0,y0,w,y1-y0,PAL.wood);R(c,X0,y0,w,2,PAL.woodL);R(c,X0,y0,2,y1-y0,PAL.woodL);R(c,X1-2.5,y0,2.5,y1-y0,'#3c1c1a');
  for(let i=0;i<14;i++)R(c,X0+6+(i*97)%(w-60),y0+3+(i*5)%Math.max(4,this.crown-4),30+(i*13)%30,1,i%2?'#4c2422':'#6d3a30');
  if(big){text(c,'THE CROSSING',(X0+X1)/2+1,y0+this.crown/2+1.5,24,'#2a1210','center','J');text(c,'THE CROSSING',(X0+X1)/2,y0+this.crown/2+0.5,24,PAL.brassL,'center','J');}
  const ip=X0+IN-1;R(c,ip-1.5,this.dy[0]-1.5,w-IN*2+5,y1-this.dy[0],INK);R(c,ip,this.dy[0],w-IN*2+2,y1-this.dy[0]-1.5,D.panel);
  const cell=(r)=>{const x=Math.round(r.x)+1,y=r.y+1,ww=Math.round(r.w)-2,h=r.h-1;R(c,x,y,ww,h,D.deep);R(c,x,y,ww,h-1.5,D.lit);R(c,x,y+1.5,ww,h-3,D.cell);[[3,3],[ww-5,3],[3,h-6],[ww-5,h-6]].forEach(q=>{R(c,x+q[0],y+q[1],2,2,PAL.brassD);R(c,x+q[0],y+q[1],1,1,PAL.brassL);});};
  const plate=(x,y,ww,h,f,l)=>{step(b,x-1.5,y-1.5,ww+3,h+3,INK);R(b,x,y,ww,h,f);R(b,x,y,ww,1.2,'#ffffff');R(b,x,y+h-1.5,ww,1.5,l);};
  DESK.forEach((d,i)=>{const r=this.deskR(i),s=this.sock(i);cell(r);kit(c,'sock',s.x-15,s.y-15);const nw=CW-46,ny=r.y+this.rh-22;kit(c,'i_'+d.id,r.x+42,Math.round((r.y+2+ny-24)/2));plate(r.x+41,ny,nw,18,PAL.paper,PAL.brass);let z=18;while(z>14&&textW(b,d.n,z,'J')>nw-6)z--;text(b,d.n,r.x+41+nw/2,ny+9.5,z,PAL.red,'center','J');});
  this.rooms.forEach((q,i)=>{const r=this.unitR(i),s=this.sock(i+10);cell(r);kit(c,'sock',s.x-15,s.y-15);plate(r.x+6,r.y+4,UW-12,18,'#e6b43c','#a8762a');text(b,q.room,r.x+UW/2,r.y+13.5,20,INK,'center','J');});
  /* the loudspeaker cloth in the middle: this is where the voices come from */
  const y=this.ty,h=this.sh;R(c,ip,y-1.5,w-IN*2+2,h+3,INK);R(c,ip+1,y,w-IN*2,h,'#6e4a1c');R(c,ip+1,y,w-IN*2,1.2,PAL.brassL);R(c,ip+4,y+3,w-IN*2-6,h-6,INK);R(c,ip+5,y+4,w-IN*2-8,h-8,'#2a1d1a');for(let j=0;j<h-12;j+=4)for(let i=(j/4%2)*3;i<w-IN*2-14;i+=6)R(c,ip+8+i,y+6+j,2,2,(i+j)%5?'#4a332a':'#5a4034');
  return this._bd={key,a:A,b:B};};
 g.oneLamp=function(c,q,t){
  const p=this.lampAt(q),r=q.st==='ring',k=r?(Math.sin(t*11)>-0.25?'ring':'off'):q.st==='open'?'on':q.st==='hold'?(q.ready?(Math.sin(t*9)>-0.2?'hold':'off'):Math.sin(t*2.6)>-0.3?'hold':'off'):q.st==='gone'?'bad':'talk',x=p.x+(r&&q.shake>0?Math.round(Math.sin(t*70)):0);
  if(k!=='off'){c.fillStyle=k==='ring'?'#ffb52e':k==='hold'?'#7fb4e4':k==='talk'?'#7fdca4':k==='bad'?'#f0706a':'#ffe7a4';for(let i=0;i<3;i++){c.globalAlpha=k==='ring'?0.16:0.09;c.beginPath();c.arc(x,p.y,15+i*5,0,7);c.fill();}c.globalAlpha=1;}
  kit(c,'l_'+k,x-13,p.y-13);};
 g.drawLamps=function(c,t){
  for(let i=0;i<6;i++){const q=this.callAt(i);if(q)this.oneLamp(c,q,t);else{const pal=this.calls.find(o=>o.st==='talk'&&o.to===i+10),p=this.lampAt({src:i});if(pal)this.oneLamp(c,{src:i,st:'talk'},t);else kit(c,'l_off',p.x-13,p.y-13);}}
  this.calls.forEach(q=>{if(q.desk)this.oneLamp(c,q,t);});
  for(let i=0;i<8;i++){const o=this.onLine(i);if(!o||o.desk&&o.src===i)continue;const r=this.deskR(i),b=this.busyAt&&this.busyAt.to===i,x=r.x+r.w-47,y=Math.round(r.y+(this.rh-22-15)/2)+1,lit=!b||Math.sin(t*22)>0;step(c,x-1.5,y-1.5,43,18,INK);R(c,x,y,40,15,lit?'#c4313a':'#5e161c');R(c,x,y,40,1.5,lit?'#f0928c':'#7a2a30');text(c,'BUSY',x+20.5,y+8,16,lit?'#fff4dc':'#c98a84','center','J');}};
 /* how long each caller will still wait, on the plate of the room; on hold: a note of music, and where they want to go while that is written */
 g.drawTime=function(c,t){
  const rt=this.rt;for(const q of this.calls){if(q.turn.done||!q.turn.clock)continue;const p=Math.max(0,q.turn.clock.t/q.turn.clock.max),r=q.desk?this.deskR(q.src):this.unitR(q.src),x=q.desk?r.x+42:r.x+8,y=q.desk?r.y+this.rh-6:r.y+18,w=q.desk?r.w-48:UW-16;
   R(c,x-1,y-1,w+2,5.5,INK);R(c,x,y,w,3.5,'#eadfc8');R(c,x,y,w*p,3.5,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');
   if(q.st==='hold'){const l=this.lampAt(q),k=(t*0.8+q.src*0.3)%1;c.globalAlpha=Math.min(1,(1-k)*2.2);const nx=l.x+13+Math.sin(k*7)*3,ny=l.y-10-k*17;R(c,nx,ny,1.6,8,'#bfe0ff');R(c,nx-3,ny+6,4.5,3.5,'#bfe0ff');R(c,nx,ny,5,2,'#bfe0ff');c.globalAlpha=1;
    if((rt.written(q.turn)||q.show)&&!q.back){const s=this.sock(q.src+10),iy=this.uy+this.uh-4;step(c,l.x-20,iy-5,40,29,INK);step(c,l.x-18.5,iy-3.5,37,26,PAL.paper);if(q.to<10)kit(c,'i_'+DESK[q.to].id,l.x-15,iy-3);else text(c,this.rooms[q.to-10].room.replace(' BC',''),l.x,iy+10,18,PAL.red,'center','J');}}}};
 /* a cable hangs from one plug to the other. Three flat colours, and little lights that run along it while they talk */
 g.path=function(i){const p=this.pairs[i],a={x:p.a.x,y:p.a.y+(p.arest?36:26)},b={x:p.b.x,y:p.b.y+(p.rest||p.up?36:26)},low=Math.max(a.y,b.y)+p.sag*1.33;return [a,{x:a.x,y:low},{x:b.x,y:low},b];};
 g.drawCable=function(c,i,t){
  const p=this.pairs[i],q=this.calls.find(o=>o.pair===i&&!o.msg),C=COL[i],go=!p.rest||Math.hypot(p.b.x-this.homes(i).b.x,p.b.y-this.homes(i).b.y)>4;if(p.arest&&!go&&(!q||q.st==='ring')&&Math.abs(p.a.y-this.homes(i).a.y)<4)return;
  c.lineCap='round';if(!go){/* the other plug still stands on the shelf: this one's cable goes back into its hole */const y=p.a.y+24,y2=this.sy+this.ph-8;[[7,INK],[4.4,C[1]],[1.5,C[2]]].forEach((s,j)=>{c.strokeStyle=s[1];c.lineWidth=s[0];c.beginPath();c.moveTo(p.a.x-(j>1?1:0),y);c.lineTo(p.a.x-(j>1?1:0),Math.max(y,y2));c.stroke();});c.lineWidth=1;return;}
  const k=this.path(i),line=(dx,dy)=>{c.beginPath();c.moveTo(k[0].x+dx,k[0].y+dy);c.bezierCurveTo(k[1].x+dx,k[1].y+dy,k[2].x+dx,k[2].y+dy,k[3].x+dx,k[3].y+dy);c.stroke();};
  c.globalAlpha=0.28;c.strokeStyle='#0a0508';c.lineWidth=7;line(3,5);c.globalAlpha=1;c.strokeStyle=INK;c.lineWidth=7.5;line(0,0);c.strokeStyle=C[0];c.lineWidth=5;line(0,0);c.strokeStyle=C[1];c.lineWidth=3.6;line(-0.5,-0.5);c.strokeStyle=C[2];c.lineWidth=1.4;line(-1.2,-1.2);c.lineWidth=1;
  if(q&&q.st==='talk'){const l=this.cur,back=l&&l.c===q&&(l.k==='ans');for(let j=0;j<4;j++){let u=(t*0.55+j/4)%1;if(back)u=1-u;const m=1-u,x=m*m*m*k[0].x+3*m*m*u*k[1].x+3*m*u*u*k[2].x+u*u*u*k[3].x,y=m*m*m*k[0].y+3*m*m*u*k[1].y+3*m*u*u*k[2].y+u*u*u*k[3].y;R(c,x-3,y-3,6,6,INK);R(c,x-2,y-2,4,4,'#c9ffdf');}}};
 /* a plug that stands, hangs in a socket (its tip is inside), or is in her hand */
 g.plug=function(c,i,x,y,inside){const im=pic(KITP),q=KIT['p'+i];if(!im)return;c.imageSmoothingEnabled=false;if(inside){c.drawImage(im,q[0],q[1]+6,q[2],14,Math.round(x-8),Math.round(y-4),16,28);return;}c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x-8),Math.round(y-2),16,40);};
 g.drawPlugs=function(c,i,t){
  const p=this.pairs[i],q=this.calls.find(o=>o.pair===i&&!o.msg),h=this.homes(i),near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<7,hole=x=>{c.fillStyle='#0c1f18';c.beginPath();c.ellipse(x,this.sy+this.ph-8,12,4.5,0,0,7);c.fill();};
  const u=this.unitR(i),bx=u.x+UW-23;hole(u.x+24);hole(bx);const wants=q&&this.can(q)&&(q.st==='open'||q.ready)&&!p.up&&q.at==null,lift=wants?Math.abs(Math.sin(t*4.5))*4:0;
  if(wants&&!q.desk){c.fillStyle='#ffe07a';for(let j=0;j<3;j++){c.globalAlpha=0.13;c.beginPath();c.ellipse(p.b.x,p.b.y+18-lift,14+j*4,24+j*4,0,0,7);c.fill();}c.globalAlpha=1;}
  this.plug(c,i,p.a.x,p.a.y,!p.arest&&near(p.a,h.a));if(p.up){c.globalAlpha=0.3;step(c,p.b.x-5,p.b.y+6,16,34,'#0a0508');c.globalAlpha=1;}this.plug(c,i,p.b.x,p.b.y-lift,!p.rest&&!p.up&&near(p.b,h.b));};

 /* a face from the talking sheet, in a small brass frame */
 g.face=function(c,q,x,y,w,h,t,talk){
  R(c,x-1.5,y-1.5,w+3,h+3,INK);R(c,x,y,w,h,PAL.brass);R(c,x,y,w,1.2,PAL.brassL);R(c,x+2.5,y+2.5,w-5,h-5,q.col);const im=pic('assets/characters/char-'+q.who+'-talk.png');if(!im)return;
  const f=im.naturalWidth<192?0:talk?[2,0,3,2,0][Math.floor(t*8)%5]:(t+x*0.013)%4.3>4.15?1:0,sw=(w-5)/2,sh=(h-5)/2;c.imageSmoothingEnabled=false;c.drawImage(im,f*48+24-sw/2,1,sw,sh,x+2.5,y+2.5,w-5,h-5);};
 /* one speech bubble in the loudspeaker. tail: where the voice is (down to a room, left to Lily, left or right to a face) */
 g.bub=function(c,o){
  const rt=this.rt,z=14,sp=o.quiet?0:20,fill=o.fill||'#ffffff',foot=o.foot||'#d9c7a4';rt.bubbles[o.hide?'listen':'text']=(rt.bubbles[o.hide?'listen':'text']|0)+1;let q=null,w=118,h=30;if(!o.hide){q=H.wrap(c,o.text,z,o.x1-o.x0-18-sp);w=Math.max(44,q.w+18+sp);h=q.h+11;}
  const ty=this.ty+this.sh/2,y=Math.round(ty-h/2),tx=o.tx||0,x=Math.round(o.tail==='left'?o.x0:o.tail==='right'?o.x1-w:Math.max(o.x0,Math.min(o.x1-w,tx-w/2)));panel(c,x,y,w,h,fill,{foot});
  if(o.tail==='down'){const X=Math.max(x+14,Math.min(x+w-14,tx)),n=Math.max(6,Math.min(13,this.uy-y-h+4));for(let i=0;i<n;i++){const k=(n-i)*0.9;R(c,X-k,y+h-1.5+i,k*2,1.2,INK);if(i<n-2)R(c,X-k+1.5,y+h-2.2+i,k*2-3,1.4,i?fill:foot);}}
  else if(o.tail){const d=o.tail==='right'?1:-1,ex=d>0?x+w:x;for(let i=0;i<6;i++){R(c,ex+d*(i-0.5)-(d<0?1.2:0),ty-7+i,1.2,14-2*i,INK);if(i<5)R(c,ex+d*(i-1)-(d<0?1.2:0),ty-5.4+i,1.2,10.8-2*i,fill);}}
  if(sp)P.speaker(c,x+9,y+h/2-6,rt.speaking>0&&o.on,rt.t);
  if(q)H.words(c,q,x+(sp?26:9),y+5,z);else for(let i=0;i<16;i++){const a=rt.speaking>0&&o.on?3+Math.abs(Math.sin(rt.t*9+i*1.3)*Math.cos(rt.t*5+i*0.7))*15:2;R(c,x+29+i*5,Math.round(y+14-a/2),3,Math.round(a),i%2?'#2f8f73':'#46b07f');}};
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,f=this.foc,l=cur||(f&&this.last&&this.last.c===f&&!this.cards?this.last:null);if(!l)return;const on=l===cur&&!l.over,x0=X0+13,x1=X1-13;
  if(l.k==='ask'){const q=l.c,show=rt.written(q.turn)||q.show,u=q.desk?this.deskR(q.src):this.unitR(q.src);if(q.fin&&show)this.face(c,q.w,x0-3,this.ty+3,52,this.sh-6,t,on);this.bub(c,{text:q.msg&&this.pad?(this.pad.step===0&&l!==cur?q.line1:q.req):l.s,hide:!show,x0:q.fin&&show?x0+58:x0,x1,tx:u.x+(q.desk?21:24),tail:q.msg?null:q.fin&&show?'left':'down',on});}
  else if(l.k==='ans'||l.k==='wr'){const w=54,h=this.sh-4,y=this.ty+2;this.face(c,l.a,x0-5,y,w,h,t,false);this.face(c,l.b,x1+5-w,y,w,h,t,on);this.bub(c,{text:l.s,x0:x0+w,x1:x1-w-2,tail:'right',on,fill:l.k==='wr'?'#fbe4de':'#ffffff',foot:l.k==='wr'?'#d9a99c':null});}
  else if(l.k==='cal'){const u=this.unitR(l.c.src);if(!this.cards)this.bub(c,{text:l.s,x0,x1,tx:u.x+24,tail:'down',on});}
  else if(l.k==='man')this.bub(c,{text:l.s,x0,x1,tx:(x0+x1)/2,on,fill:'#f3e3e6',foot:'#cfa9b0'});
  else if(l.k==='lily'&&!this.cards)this.bub(c,{text:l.s,x0,x1,tail:'left',on,fill:'#fff8d6'});
  else if(l.k==='me'){this.bub(c,{text:l.s,x0,x1,tx:(x0+x1)/2,on,fill:'#dcecf8',foot:'#a9c9d9'});}};
 /* what can she say to somebody whose line is busy? */
 g.drawCards=function(c,t){
  const cs=this.cards,cur=this.cur,on=!!cur&&!cur.over,y0=this.dy[0],y1=this.sy+3;c.globalAlpha=0.42;R(c,X0,y0,X1-X0,y1-y0,'#160c12');c.globalAlpha=1;const up=cur&&cur.k==='lily'||cur&&cur.k==='cal';
  cs.list.forEach(n=>{const said=cs.said===n;if(cs.said&&!said)return;const q=H.wrap(c,n.s,14,n.w-18),ink=n.bad?'#a8977c':INK;panel(c,n.x,n.y-(said?3:0),n.w,n.h,n.bad?'#e6d9c4':said?'#d9f0d2':'#fffaf0',{foot:said?'#9fcf97':'#e2c48f'});H.words(c,q,n.x+10,n.y+Math.round((n.h-q.h)/2)-2-(said?3:0),14,ink);
   if(n.bad){c.strokeStyle='#d2363a';c.lineWidth=2.5;c.beginPath();c.moveTo(n.x+10,n.y+n.h/2+14);c.lineTo(n.x+n.w-10,n.y+n.h/2-14);c.stroke();c.lineWidth=1;}});
  if(up){const keep=this.ty;this.ty=cur.k==='lily'?this.dy[1]-this.sh/2+6:this.uy+this.uh-10;if(cur.k==='lily')this.bub(c,{text:cur.s,x0:X0+13,x1:X1-13,tail:'left',on,fill:'#fff8d6'});else{this.ty=this.dy[1]-this.sh/2+6;this.bub(c,{text:cur.s,x0:X0+13,x1:X1-13,tx:this.unitR(cs.c.src).x+24,on});}this.ty=keep;}};
 /* the Manager's message: a small form and the keys */
 g.drawPad=function(c,t){
  const p=this.pad,q=p.r,b=p.paper,cl=p.c;panel(c,q.x,q.y,q.w,q.h,PAL.red,{lip:PAL.redL,foot:PAL.redD});R(c,q.x+4,q.y+4,q.w-8,1,PAL.brass);R(c,q.x+4,q.y+q.h-7,q.w-8,1,PAL.brass);
  R(c,b.x-1.5,b.y-1.5,b.w+3,b.h+3,INK);R(c,b.x,b.y,b.w,b.h,PAL.paper);const hh=(b.h-6)/2,f=(i,o)=>H.field(c,{x:b.x+3,y:b.y+3+i*hh,w:b.w-6,h:hh},o);
  f(0,{label:'Message for Room',value:p.typed,slots:4,z:22,state:p.step>0?'ok':p.bad?'bad':'',on:p.step===0&&!p.bad,k:p.k,t});f(1,{label:'Day',value:p.day!=null?DAY[p.day]:'',state:p.done?'ok':p.step>0&&p.bad?'bad':'',on:p.step===1&&!p.bad&&!p.done,k:p.k,t});R(c,b.x+3,b.y+3+hh,b.w-6,1,PAL.line);
  const lit=k=>cl.tries>1&&!p.done&&(p.step===0?String(k.v)===cl.for.room[p.typed.length]:k.v===cl.day);p.keys.forEach(k=>H.key(c,k,{label:k.label,down:k.dn>0,lit:lit(k),t,z:p.step===0?24:18}));};
 /* what the bar counts: calls */
 g.countPic=(c,x,y)=>{R(c,x+1,y+3,17,6,INK);R(c,x+2,y+4,15,3,'#4a4048');R(c,x,y+5,6,6,INK);R(c,x+13,y+5,6,6,INK);R(c,x+1,y+8,4,1.5,PAL.brassL);R(c,x+14,y+8,4,1.5,PAL.brassL);R(c,x+4,y+10,11,9,INK);R(c,x+5,y+11,9,7,'#332a30');R(c,x+7,y+12,5,5,PAL.brassL);R(c,x+8.5,y+13.5,2,2,PAL.red);R(c,x+2,y+18,15,2.5,INK);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);WHO.forEach(w=>{n(w.v,w.hold);n(w.v,w.no);w.n.forEach(a=>{n(w.v,a[2]);n(DESK[deskOf(a[0])].v,a[3]);});w.r.forEach(a=>{n(w.v,a[2]);n(guest(a[0]).v,a[3]);});});DESK.forEach(d=>n(d.v,d.no));
  LAST.forEach(a=>{n(HIM.v,a[1]);n(DESK[deskOf(a[0])].v,a[2]);n(HER,a[3]);n(LILY,a[4]);});HOLD.good.forEach(s=>n(HER,s));HOLD.slip.concat(HOLD.off).forEach(a=>n(LILY,a[1]));
  const m=DESK[7].v;n(m,MAN.hi);n(m,MAN.again);n(m,MAN.day);MAN.ok.forEach(s=>n(m,s));Object.keys(SAID).forEach(id=>n(m,MAN.to(id)));MSG.forEach(a=>n(m,a[3]));Object.values(SAY).forEach(s=>n(LILY,s));Object.values(MINE).forEach(s=>n(HER,s));return o;};
 return g;
});
})();

/* EnglishTown mini-game: The Story on the Step (September, Kite Hill, 2003). Every evening her dad sits on his step between his two girls and tells
   a story, and every story is a month of this year. Chloe listens from the dark lane, and she knows every word.
   How it plays: Dad tells a story sentence by sentence and stops at a word. The words fly round Chloe like fireflies; she sends the right one
   over (went, not "goed"), Dad says the whole sentence, and a shadow picture wakes up on the wall in the light of the lamp. Little Chloe breaks in,
   Lao Yi falls asleep. Then "Again, Dad! From the start!": the pictures come back shuffled, and she puts them in order. Last, Daniel
   whispers from the dark that he missed it, and she tells a part of it back to him.
     - The words of the stories are build-notes section 5 (plans/09-september), all eleven, unchanged.
     - The lamp is the clock: the dark comes in from the edges while she thinks. Too late: Dad finishes the word himself.
     - A wrong word costs a heart and shows the pair (go, went), never the sentence. In the pictures one mistake is one heart, and
       Little Chloe says what came first.
     - Day 28: both girls are asleep. Nobody asks anything. Dad looks down the lane and lifts a hand, and she can lift hers.
   Levels: 1 the word is one of three, four pictures (from day 14 one sentence for Daniel); 2 one of four, six pictures, two sentences;
   3 she spells the word from letters, six pictures, two sentences word by word.
   Which story: the live day's (6, 8, 10, 11, 14, 16, 19, 24, 25, 27, 28); on other days the last one he told; on the practice page all of
   them, one after the other.
   Pictures: shadow puppets cut from sprites the game owns. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const A='assets/april/',M='assets/may/',W='assets/world/',H='assets/characters/',BG=W+'bg-kh-step.png';
const DAD='khdad',GIRL='khgirl',YI='khyi',HIM='bf',NAME={khdad:'Dad',khgirl:'Little Chloe',khyi:'Lao Yi',bf:'Daniel',her:'Chloe'};
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;

/* ---------------- the verbs: [the plain form, its word id, near misses from the most common one on] ---------------- */
const V={was:['is','was',['were','is','are']],were:['are','were',['was','are','is']],went:['go','went',['goed','go','goes']],saw:['see','saw',['seed','see','sees']],had:['have','had',['haved','have','has']],
 bought:['buy','bought',['buyed','buy','buys']],flew:['fly','flew',['flyed','fly','flies']],took:['take','took',['taked','take','takes']],knew:['know','knew',['knowed','know','knows']],came:['come','came',['comed','come','comes']],
 slept:['sleep','slept',['sleeped','sleep','sleeps']],fell:['fall','fell',['falled','fall','falls']],forgot:['forget','forgot',['forgetted','forget','forgets']],gave:['give','gave',['gived','give','gives']],ate:['eat','ate',['eated','eat','eats']],
 drank:['drink','drank',['drinked','drink','drinks']],said:['say','said',['sayed','say','says']],told:['tell','told',['telled','tell','tells']],heard:['hear','heard',['heared','hear','hears']],made:['make','made',['maked','make','makes']],
 found:['find','found',['finded','find','finds']],sat:['sit','sat',['sitted','sit','sits']],lost:['lose','lost',['losed','lose','loses']],wrote:['write','wrote',['writed','write','writes']],thought:['think','thought',['thinked','think','thinks']],
 loved:['love','love',['loves','love','was love']],rained:['rain','rain',['rains','rain','was rain']],stayed:['stay','stay',['stays','stay','was stay']],painted:['paint','paint',['paints','paint','was paint']],stopped:['stop','stop',['stoped','stop','stops']],
 looked:['look','look',['looks','look','was look']],remembered:['remember','remember',['remembers','remember','was remember']],started:['start','start',['starts','start','was start']],opened:['open','open',['opens','open','was open']],waited:['wait','wait',['waits','wait','was wait']],
 moved:['move','move',['moves','move','were move']],asked:['ask','ask',['asks','ask','was ask']],laughed:['laugh','laugh',['laughs','laugh','was laugh']],climbed:['climb','climb',['climb','climbs','were climb']],
 come:['came','came',['came','comed','comes'],1],know:['knew','knew',['knew','knowed','knows'],1],sing:['sang','sang',['sang','sings','singed'],1]};
/* the last three come after "didn't": the past is already in "didn't", so the pair on the hint is came, didn't come */

/* ---------------- the stories: build-notes section 5, word for word; [ ] is where he can stop ---------------- */
/* s sentences · f what Little Chloe says when the pictures are in the wrong order ("No! First ...") · q her question and his answer · o how it opens ·
   cut {after sentence n: who breaks in} · b what Daniel asks [picture, question, her answer in pieces, its verb, what he says] · z how it closes */
const MK=['Long ago, there [was] a city with two markets.','A girl [went] to the west market and [saw] a warm coat.','Then she [went] to the east market and [saw] a red kite.','She [had] only one coin.'],
 SC=['There [was] a painter, and he [loved] his city.','Every day he [took] his paper to the bridge.','He [painted] the boats, the shops and the people.','One day a man and a woman [stopped] on the bridge.'],
 MKF=['there was a city','she saw the coat','she saw the kite','she had one coin'],SCF=['there was a painter','he took his paper','he painted the boats','they stopped on the bridge'];
const T={
 markets:{day:6,s:MK.concat('She [bought] the kite, and she [was] cold all day.','But the kite [flew] over the city, and everybody [looked] up.'),f:MKF.concat('she bought the kite'),
  o:[[GIRL,'Dad! A story!'],[DAD,'One story. Then you sleep.']],cut:{4:[GIRL,'Only one? I have two!']},q:[[GIRL,'Was she sad?'],[DAD,'No. Cold, and very happy.']],
  b:[[1,'Where did she go first?','She|went|to the west market','went','And then east? That is a long walk.'],[4,'What did she buy?','She|bought|the red kite','bought','And no coat? I like her.'],[3,'How many coins did she have?','She|had|only one coin','had','I have three. We are rich.']],
  z:[[DAD,'Now close your eyes.'],[GIRL,'I want to see the kite.']]},
 scroll:{day:8,s:SC.concat('He [painted] them, too, and then he [went] home.','They never [knew].'),f:SCF.concat('he painted the two of them'),
  o:[[GIRL,'Is it a long story?'],[DAD,'Long. Like your noodles.']],cut:{3:[GIRL,'Did he paint a dog?']},q:[[GIRL,'Where are they now?'],[DAD,'Still on the bridge.']],
  b:[[1,'Where did he go every day?','He|went|to the bridge','went','Every day? In the rain, too?'],[2,'What did he paint?','He|painted|the boats|and the shops','painted','All of them? That is a big piece of paper.'],[5,'Did the two people know?',"No,|they|didn't|know",'know','A man and a woman on a bridge. Chloe? Was that us?']],
  z:[[GIRL,'Dad, can you paint me?'],[DAD,'You never stand still.']]},
 island:{day:10,s:['There [was] an island, and it [rained] there every day at three.','A man [came] on a boat and [stayed] for one night.','The sun [was] warm, and he [slept] very well.','Then the rain [fell] on his head, and he [forgot] his name.','A girl [gave] him two bowls of noodles.','He [ate] them, and he [remembered] everything.'],
  f:['there was an island','the man came','he slept','the rain fell','she gave him noodles'],o:[[YI,'No bed!'],[DAD,'No bed. Only an island.']],cut:{4:[GIRL,"I know my name. It's Chloe!"]},q:[[GIRL,'Two bowls?'],[DAD,'He was very hungry.']],
  b:[[0,'When did it rain?','It|rained|every day|at three','rained','At three. I can be ready at two.'],[3,'What did he forget?','He|forgot|his name','forgot','His name? I only forget my hat.'],[4,'What did she give him?','She|gave|him|two bowls of noodles','gave','Two bowls. I like this girl.']],
  z:[[GIRL,'I am hungry now, Dad.'],[DAD,'You ate two bowls, too.']]},
 clock:{day:11,s:['There [was] a town by a lake.','A woman [took] the seven o\'clock boat and [said], "See you tomorrow."','Her husband [was] sad, and he [stopped] the big clock at seven.',"Tomorrow didn't come, and the boat didn't [come].",'Then a girl [told] him the time, and he [started] the clock.','The night [came], then the morning, and then the boat.'],
  f:['there was a town','she took the boat','he stopped the clock',"the boat didn't come",'the girl told him the time'],o:[[GIRL,'What time is it, Dad?'],[DAD,'Story time. Sit down.']],cut:{3:[GIRL,'At seven we eat dinner!']},q:[[GIRL,'Was she on the boat?'],[DAD,'What do you think?']],
  b:[[1,'Which boat did she take?','She|took|the seven o\'clock boat','took','At seven! In the morning?'],[2,'What did he stop?','He|stopped|the big clock','stopped','The big one? All by himself?'],[5,'Did the boat come?','Yes.|It|came|in the morning','came','Good! And she was on it. I know it.']],
  z:[[GIRL,'She was on it. I know it.'],[DAD,'Then you can sleep now.']]},
 king:{day:14,s:['Long, long ago, there [was] a king in the first city.','For three years he [ate], [drank] and [slept].','People [said], "Our king is a big bird, but he never sings."','The king [heard] them and [said] nothing.','Then one morning the bird [opened] its mouth.','It [made] one sound, and the whole world [heard] it.'],
  f:['there was a king','he ate and slept','people talked about him','he heard them','the bird opened its mouth'],o:[[DAD,'This is my oldest story.'],[GIRL,'Is it old like you?']],cut:{2:[GIRL,'I want to be a king, too.']},q:[[GIRL,'What did it say?'],[DAD,'It said, eat your rice.']],
  b:[[2,'Who was the big bird?','The king|was|the big bird','was','A bird with a hat. All right.'],[3,'Did the king sing?',"No,|he|didn't|sing",'sing','Not one song? In three years?'],[5,'Who heard him?','The whole world|heard|him','heard','I heard him, too. Only one sound, but very big.']],
  z:[[GIRL,'I ate my rice, Dad.'],[DAD,'Yes. The whole world heard you.']]},
 stone:{day:16,s:['In the first city, a man [found] a stone on a hill.','He [took] it to a king, and the king [said], "It\'s only a stone."','He [took] it to a second king, and he [said] the same thing.','The man [sat] on the hill and [waited].','Then a third king [came] and [said], "Open it."','They cut the stone, and there [was] green jade inside.'],
  f:['he found the stone','he went to the king','he went to the second king','he sat on the hill','the third king came'],o:[[GIRL,'The moon is listening, Dad.'],[DAD,'Good. She knows this one.']],cut:{1:[GIRL,'I have a stone, too. Look!']},q:[[GIRL,'How did he know?'],[DAD,'He looked. Nobody else looked.']],
  b:[[0,'Where did he find it?','He|found|it|on a hill','found','I sat on a stone today. Was that jade?'],[4,'What did the third king say?','He|said,|"Open it"','said','Two words. That is a good king.'],[5,'What was inside?','There|was|green jade|inside','was','And two kings said no! Two!']],
  z:[[GIRL,'Dad, open my stone.'],[DAD,'Tomorrow. It is sleeping.']]},
 sea:{day:19,s:['There [was] a city by the sea, and the stairs there [moved].','A girl [lost] her bag at the station.','She [asked] a hundred people, "Who saw my bag?"','She [found] a boy with her bag and four little sisters.','She [took] her bag, and she [bought] them all dinner.','Then a big ship [came], and they all [went] on a trip.'],
  f:['there was a city','she lost her bag','she asked everybody','she found the boy','she bought dinner'],o:[[GIRL,'I want the sea tonight.'],[DAD,'Then close your eyes. Can you hear it?']],cut:{2:[YI,'My bag!']},q:[[GIRL,'Four sisters?'],[DAD,'Four. I was tired, too.']],
  b:[[1,'What did she lose?','She|lost|her bag','lost','Her bag? I know a girl like that.'],[3,'Who had the bag?','A boy|had|it','had','And four sisters. Poor boy!'],[4,'What did she buy them?','She|bought|them|dinner','bought','For all of them? She was very kind.']],
  z:[[GIRL,'I have one sister.'],[DAD,'And one is a lot.']]},
 markets2:{day:24,s:MK.concat('She [bought] the kite and [gave] it to a cold soldier.','He [laughed], and he [gave] her his coat.'),f:MKF.concat('she gave him the kite'),
  o:[[GIRL,'The kite story! Again!'],[DAD,'Again? All right. Listen well.']],cut:{4:[GIRL,'She bought the kite. I know this one!']},q:[[GIRL,"That's not the end!"],[DAD,'It is today.']],
  b:[[4,'Who did she give the kite to?','She|gave|it|to a soldier','gave','Oh! That is a new end!'],[5,'What did he give her?','He|gave|her|his coat','gave','And then he was cold. Poor man!'],[4,'Was the soldier happy?','Yes,|he|was|very happy','was','A kite is a good gift.']],
  z:[[GIRL,'What is the end tomorrow?'],[DAD,'I will ask the kite.']]},
 redkite:{day:25,s:['A girl [had] a red kite with an orange on its tail.','One day the wind [was] strong, and the kite [flew] away.','It [flew] over the hill, over the river and over the sea.','The girl [was] sad, and she [waited] at the window.','One winter morning she [heard] something at the door.','It [was] the kite, and it [knew] the way home.'],
  f:['she had a kite','it flew away','it flew over the sea','she waited','she heard something'],o:[[GIRL,'My hands are orange, Dad.'],[DAD,'Good. Then I know a story for you.']],cut:{2:[GIRL,'The string! Hold the string!']},q:[[GIRL,'Is it my kite?'],[DAD,"Hold the string, and we'll see."]],
  b:[[2,'Where did the kite go?','It|flew|over the hill|and the sea','flew','My kite only flew into a tree.'],[3,'Where did she wait?','She|waited|at the window','waited','All winter? She was a good friend.'],[5,'What was at the door?','It|was|her red kite','was',"It came home! I'm fine. It's only the wind."]],
  z:[[GIRL,'I have the string. Look!'],[DAD,'Good. Two hands.']]},
 scroll2:{day:27,s:SC.concat('He [painted] them, too, and then he [went] home.','That night they [climbed] off the paper and [ate] noodles.'),f:SCF.concat('he painted the two of them'),
  o:[[GIRL,'The man with the paper! Again!'],[DAD,'He is still there. Listen.']],cut:{4:[GIRL,'I know, I know. They never knew.']},q:[[GIRL,'They did not!'],[DAD,'There was soup on the bridge.']],
  b:[[1,'What did he take to the bridge?','He|took|his paper','took','And a small chair, I hope.'],[4,'Where did he go then?','Then|he|went|home','went','Home to bed. Good man.'],[5,'What did they eat?','They|ate|noodles','ate','From a picture? Now I am hungry.']],
  z:[[GIRL,'Can we eat noodles, too?'],[DAD,'Ask the man on the paper.']]},
 hotel:{day:28,s:['At the end of every line, there [was] a big hotel in the snow.','People [came] from everywhere, and they [were] very tired.','The manager [asked] them all, "Where is your home?"','A man [wrote] the name of a street, and a woman wrote the name of a town.','A girl [thought] for a long time.','Then she [wrote] one name, and the door [opened].'],
  o:[[GIRL,'A long one tonight, Dad.'],[DAD,'A long one. With snow in it.']],cut:{1:[GIRL,"I'm not tired, Dad."]}}};
const ORDER=Object.keys(T);
const SAY={again:'Again, Dad! From the start!',end:['Yes! I knew it, too!','Good! That was all of it!'],miss:'I missed it. What happened?',more:'And then? I want all of it.'};
const no=s=>'No! First '+s+'!';

/* a sentence in pieces: [{w, v}], v = he can stop here */
const parts=s=>s.split(/(\[[a-z]+\])/).filter(Boolean).map(w=>w[0]==='['?{w:w.slice(1,-1),v:1}:{w});
const plain=s=>s.replace(/[\[\]]/g,'');

/* ---------------- which story tonight ---------------- */
let nth=-1;
function next(){/* on from the number of times she has played it */if(nth<0){try{const q=ET.S().games.stepstory;nth=(q&&q.n|0)%ORDER.length;}catch(e){nth=0;}}const id=ORDER[nth];nth=(nth+1)%ORDER.length;return id;}
function tonight(ctx,o){
 if(o&&T[o.story])return o.story;if(ctx&&T[ctx.story])return ctx.story;if(window.PRACTICE)return next();
 let day=ctx&&+ctx.day||0,mon=9;try{const E=window.ET,s=E&&E.S&&E.S();if(!day&&s)day=s.day|0;if(window.Levels&&Levels.live)mon=Levels.live()|0;else if(s&&s.month)mon=s.month|0;}catch(e){}
 if(mon!==9)return pick(ORDER.slice(0,10));
 let id=ORDER[0];for(const k of ORDER)if(T[k].day<=day)id=k;return id;}
/* the parts of her sentence, put together */
const said=p=>p.join(' ').replace(/([a-z])$/i,'$1.').replace(/"$/,'."');
const entry=id=>{const w=S.word(id),e=Object.assign({},w||{id,t:id});if(e.pic!==true)e.draw=S.hearIcon;return e;};

/* ================= the shadow pictures ================= */
/* the puppets: [file, sx, sy, sw, sh] (a part of a sheet), or a walking person {p: sheet} */
const IM={gate:[M+'bld-bj-westgate.png'],palace:[M+'bld-bj-palace.png'],stallA:[M+'bld-bj-hats.png'],stallB:[M+'bld-bj-lanterns.png'],house1:[M+'bld-bj-house1.png'],house2:[M+'bld-bj-house2.png'],drum:[M+'bld-bj-drum.png'],
 bridge:[M+'bridge-front.png'],boat:[M+'prop-bj-boat.png'],skiff:[M+'prop-bj-skiff.png'],painter:[A+'fig-liu.png'],girl:[A+'fig-girl.png'],soldier:[A+'fig-soldier.png'],king1:[A+'fig-generalli.png'],king2:[A+'fig-opa2.png'],king3:[A+'fig-dad.png'],
 man:[A+'fig-cousin.png'],folk1:[A+'fig-mom.png'],folk2:[A+'fig-husband.png'],folk3:[A+'fig-grandpa.png'],folk4:[A+'fig-merchant.png'],folk5:[A+'fig-ladywei.png'],folk6:[A+'fig-youth.png'],coat:[A+'thing-wear-coat.png'],
 bowl:[W+'prop-kh-bowl.png'],kite:[W+'prop-kh-kite.png'],kiteo:[W+'prop-kh-kite-orange.png'],palm:[W+'july-prop-palm.png'],tower:[W+'july-bld-lighthouse.png',0,0,96,238],ferry:[W+'july-story-ferry.png'],train:[W+'kh-prop-train.png',252,0,254,118],engine:[W+'kh-prop-train.png',506,0,254,118],
 ship:[W+'june-prop-steamship.png'],hotel:[W+'june-bld-cathay.png',0,0,192,334],bird:[W+'july-popup-gull.png',0,0,40,32],birdup:[W+'july-popup-gull.png',40,0,40,32],ladder:[W+'kh-prop-ladder.png'],table:[W+'kh-prop-feast-table.png'],bag:[W+'july-prop-luggage.png'],
 desk:[W+'prop-desk.png'],hill:[W+'prop-kh-backdrop.png'],pine:[W+'kh-prop-pine.png'],basket:[W+'prop-kh-basket.png'],
 chloe:{p:'her'},daniel:{p:'him'},lc:{p:'kh-girl'},yi:{p:'kh-yi'},kid:{p:'kh-kid1'},kid2:{p:'kh-kid3'},mum:{p:'grandma'},gent:{p:'office-man'},cond:{p:'kh-cond'},old:{p:'passer-lee'},lady:{p:'passer-lily'}};
const src=n=>{const q=IM[n];return q.p?H+'char-'+q.p+'-walk.png':q[0];};
const PW=320,PH=140,FLOOR=131,PX=306/PW;/* PX: how big the picture is on the wall */
/* the puppet theatre: scene functions draw on it twice, first everything that is a shadow, then the few things with colour (c:1) */
function Puppets(){this.c=null;this.t=0;this.pass=0;}
const D=Puppets.prototype;
D.on=function(o){return !!(o&&o.c)===!!this.pass;};
D.in=function(o){return ease((this.t-(o&&o.d||0))/0.5);};
/* a puppet: its middle x, its feet y, its height; o {f flip, r turn, fr step, row, w walking, b bob, k shake, a alpha, d comes in later, c colour} */
D.i=function(n,x,y,h,o){o=o||{};if(!this.on(o))return;const q=IM[n],im=pic(src(n)),k=this.in(o);if(!im||k<=0)return;const c=this.c;let sx=0,sy=0,sw=im.naturalWidth,sh=im.naturalHeight;
 if(q.p){sw=48;sh=64;sy=64*(o.row||0);sx=o.w?48*(Math.floor(this.t*6)%4):0;}else if(q.length>1){sx=q[1];sy=q[2];sw=q[3];sh=q[4];}
 const w=h*sw/sh,bob=o.b?-Math.abs(Math.sin(this.t*o.b))*5:0,sk=o.k?Math.sin(this.t*30)*o.k:0;c.save();c.globalAlpha=(o.a||1)*k;c.translate(x+sk,y+bob);c.scale(o.f?-1:1,1);if(o.r){c.translate(0,-h/2);c.rotate(o.r);c.translate(0,h/2);}
 else c.transform(1,0,Math.sin(this.t*1.7+x)*0.012,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,sx,sy,sw,sh,-w/2,-h*mix(0.86,1,k),w,h*mix(0.86,1,k));c.restore();};
D.sh=function(col,f,o){if(!this.on(o))return;const c=this.c,k=this.in(o);if(k<=0)return;c.save();c.globalAlpha=k*(o&&o.a||1);c.fillStyle=c.strokeStyle=col||'#3a2010';f(c,k);c.restore();};
D.ground=function(y){this.sh(0,c=>{c.fillRect(0,y||FLOOR,PW,PH);});};
D.rise=function(x,y,w,h,o){this.sh(0,c=>{c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x-w/4,y-h,x,y-h);c.quadraticCurveTo(x+w/4,y-h,x+w/2,y);c.fill();},o);};
D.water=function(y,x0,x1){this.sh(0,c=>{c.globalAlpha=0.75;c.beginPath();c.moveTo(x0||0,PH);for(let x=x0||0;x<=(x1||PW);x+=8)c.lineTo(x,y+Math.sin(x*0.09+this.t*2)*2);c.lineTo(x1||PW,PH);c.fill();});};
D.sun=function(x,y,r,o){this.sh('#ffd070',c=>{c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha*=0.35;c.beginPath();c.arc(x,y,r*1.6+Math.sin(this.t*2),0,7);c.fill();},Object.assign({c:1},o));};
D.moon=function(x,y,r,o){this.sh('#fff2cc',c=>{c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha*=0.3;c.beginPath();c.arc(x,y,r*1.5,0,7);c.fill();},Object.assign({c:1},o));};
D.rain=function(o){this.sh(0,c=>{c.globalAlpha*=0.6;for(let i=0;i<34;i++){const x=(i*53+7)%PW,y=((i*37)+this.t*190)%PH;c.fillRect(x-y*0.1,y,1.6,10);}},o);};
D.snow=function(o){this.sh('#fff6e0',c=>{for(let i=0;i<34;i++){const x=(i*61+Math.sin(this.t+i)*8)%PW,y=((i*41)+this.t*22)%PH;c.fillRect(x,y,2.6,2.6);}},Object.assign({c:1},o));};
D.wind=function(o){this.sh(0,c=>{c.lineWidth=2.4;c.globalAlpha*=0.7;for(let i=0;i<5;i++){const x=((i*83+this.t*150)%(PW+90))-60,y=22+i*21;c.beginPath();c.moveTo(x,y);c.lineTo(x+38,y);c.quadraticCurveTo(x+50,y,x+48,y-7);c.stroke();}},o);};
D.sign=function(s,x,y,z,o){this.sh(0,c=>{c.font=(z||34)+'px "Jersey 15",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y+Math.sin(this.t*3)*2);},o);};
D.dots=function(x,y,o){this.sh(0,c=>{for(let i=0;i<3;i++){const a=((this.t*2.4)%4)>i;c.globalAlpha=a?1:0.3;c.beginPath();c.arc(x+(i-1)*13,y,4,0,7);c.fill();}},o);};
D.clock=function(x,y,r,h,m,o){this.sh('#fbe9c0',c=>{c.beginPath();c.arc(x,y,r,0,7);c.fill();},Object.assign({c:1},o));this.sh('#3a2010',c=>{c.lineWidth=r*0.14;c.beginPath();c.arc(x,y,r,0,7);c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;c.fillRect(x+Math.sin(a)*r*0.8-1.2,y-Math.cos(a)*r*0.8-1.2,2.4,2.4);}
 const hand=(a,l,w)=>{c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);c.stroke();};hand((h+m/60)*Math.PI/6,r*0.48,r*0.13);hand(m*Math.PI/30,r*0.72,r*0.09);},Object.assign({c:1},o));};
D.sheet=function(x,y,w,h,o){this.sh('#fdf3d8',c=>{c.globalCompositeOperation='destination-over';c.fillRect(x,y,w,h);},Object.assign({c:1,a:0.9},o));this.sh(0,c=>{c.fillRect(x-4,y-4,w+8,4);c.fillRect(x-4,y+h,w+8,4);c.fillRect(x-8,y-6,5,h+12);c.fillRect(x+w+3,y-6,5,h+12);},o);};
D.string=function(x,y,X,Y,o){this.sh(0,c=>{c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2+4,(y+Y)/2+16,X,Y);c.stroke();},o);};
D.stone=function(x,y,r){this.sh(0,c=>{c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*0.8,y-r*0.8);c.lineTo(x-r*0.1,y-r*1.15);c.lineTo(x+r*0.75,y-r*0.75);c.lineTo(x+r,y);c.fill();});};
D.crown=function(x,y,s){this.sh('#e0a21c',c=>{c.beginPath();c.moveTo(x-11*s,y+11*s);c.lineTo(x-13*s,y-1*s);c.lineTo(x-5*s,y+5*s);c.lineTo(x,y-5*s);c.lineTo(x+5*s,y+5*s);c.lineTo(x+13*s,y-1*s);c.lineTo(x+11*s,y+11*s);c.fill();c.fillStyle='#fff0b8';c.fillRect(x-9*s,y+7*s,18*s,2*s);},{c:1});};
D.box=function(x,y,w,h,o){this.sh(o&&o.col,c=>c.fillRect(x,y,w,h),o);};
/* the sun goes over, then the moon */
const sky=(d,t,x)=>{const k=(t*0.35)%2,X=x||PW-40;if(k<1)d.sun(20+k*X,40-Math.sin(k*3.14)*18,11);else d.moon(20+(k-1)*X,40-Math.sin((k-1)*3.14)*18,10);};
const MKP=[
 (d,t)=>{d.ground();d.i('gate',160,132,112);d.i('stallA',54,132,64,{d:0.5});d.i('stallB',266,132,64,{d:0.9});},
 (d,t)=>{d.ground();d.i('stallA',84,132,98);d.i('coat',178,92+Math.sin(t*2)*2,52);d.i('girl',mix(300,240,ease(t/1.6)),132,92,{b:t<1.6?7:0});},
 (d,t)=>{d.ground();d.i('stallB',236,132,98);d.i('kite',146+Math.sin(t*1.6)*4,80+Math.sin(t*2.1)*4,58,{c:1,r:Math.sin(t*1.6)*0.12});d.i('girl',mix(20,76,ease(t/1.6)),132,92,{b:t<1.6?7:0});},
 (d,t)=>{d.ground();d.i('girl',118,132,108);const w=Math.abs(Math.cos(t*2))*26+2;d.sh('#ffc93c',c=>{c.beginPath();c.ellipse(212,66,w,26,0,0,7);c.fill();c.fillStyle='#9a5f14';c.fillRect(212-w*0.26,59,w*0.52,14);},{c:1,d:0.4});}],
SCP=[
 (d,t)=>{d.ground();d.i('gate',214,132,100,{d:0.3});d.i('house2',292,132,58,{d:0.6});d.i('house1',136,132,46,{d:0.5});d.i('painter',56,132,112);},
 (d,t)=>{d.i('bridge',204,146,92);d.box(0,126,96,14);const x=mix(10,58,ease(t/2));d.i('painter',x,128,86,{b:t<2?6:0});d.sheet(x+22,74,10,36);},
 (d,t)=>{d.ground();d.sheet(128,14,172,104);d.i('boat',176,68,42,{d:0.6});d.i('stallA',252,70,42,{d:1.1});d.i('folk1',166,112,34,{d:1.6});d.i('folk4',196,112,34,{d:1.8});d.i('folk6',226,112,32,{d:2});d.i('folk3',258,112,34,{d:2.2});d.i('painter',56,132,104);},
 (d,t)=>{d.water(118);d.i('bridge',160,140,104);const k=ease(t/2.2);d.i('chloe',mix(60,146,k),mix(98,60,k),50,{row:k<1?2:0,w:k<1});d.i('daniel',mix(258,176,k),mix(98,60,k),50,{row:k<1?1:0,w:k<1});}],
MANBOAT=(d,x,y)=>{d.i('ferry',x,y,56);d.i('daniel',x+58,y-20,34,{row:0});};
const PICS={
 markets:MKP.concat([(d,t)=>{d.ground();d.i('girl',148,132,108,{k:1.4});d.i('kite',206+Math.sin(t*2)*3,92,52,{c:1,r:0.3});d.wind();},
  (d,t)=>{d.ground();d.i('house1',46,132,44);d.i('gate',160,134,66);d.i('house2',276,132,44);['folk1','folk4','folk6','folk3','folk5'].forEach((n,i)=>d.i(n,86+i*37+(i>2?14:0),133,26,{b:4+i,d:0.6+i*0.15}));d.i('kite',160+Math.sin(t*0.9)*90,54+Math.sin(t*1.7)*9,50,{c:1,r:Math.cos(t*0.9)*0.3});}]),
 scroll:SCP.concat([(d,t)=>{d.ground();d.sheet(152,14,150,104);d.i('chloe',210,106,66,{d:0.3});d.i('daniel',246,106,66,{d:0.6});d.i('painter',mix(92,26,ease((t-1)/2.4)),132,96,{f:1,b:t>1?6:0});},
  (d,t)=>{d.water(118);d.moon(262,28,13);d.i('bridge',160,140,104);const k=ease((t-0.4)/4);d.i('chloe',mix(150,232,k),mix(59,82,k),48,{row:2,w:k<1});d.i('daniel',mix(178,262,k),mix(60,98,k),48,{row:2,w:k<1});}]),
 island:[(d,t)=>{d.water(112);d.rise(184,118,250,34);d.i('palm',130,96,66);d.i('palm',226,92,72,{f:1});d.i('tower',178,90,78);d.clock(42,38,26,3,0);if(t<1.5)d.sun(286,28,15);if(t>1.3)d.rain({d:1.3});},
  (d,t)=>{d.water(112);d.rise(270,122,150,40);d.i('palm',268,90,64);MANBOAT(d,mix(10,112,ease(t/3)),122+Math.sin(t*2));d.moon(66,28,13,{d:1.6});},
  (d,t)=>{d.ground();d.i('palm',90,132,112);d.sun(262,34,18);d.i('daniel',196,152,72,{r:-1.5708});d.sign('z',246,86,24,{d:0.6});d.sign('z',262,68,32,{d:1});},
  (d,t)=>{d.ground();d.rain();d.i('daniel',160,132,100);d.sign('?',212,48,56,{d:0.8});d.i('palm',44,132,86,{f:1});},
  (d,t)=>{d.ground();d.i('chloe',98,132,100,{row:2});d.i('daniel',242,132,100,{row:1});d.i('bowl',150,96,24,{c:1,d:0.5});d.i('bowl',184,96,24,{c:1,d:1});},
  (d,t)=>{d.ground();d.sun(56,36,17);d.i('daniel',164,132,104,{b:5});d.sign('!',216,46,56,{d:0.6});d.i('bowl',94,130,20,{c:1});d.i('bowl',100,116,20,{c:1});d.i('palm',284,132,98);}],
 clock:[(d,t)=>{d.water(116);d.rise(160,122,360,24);d.i('house2',66,104,48);d.i('drum',160,106,92,{d:0.4});d.i('house1',252,104,46,{d:0.7});},
  (d,t)=>{d.water(114);d.box(0,106,74,34);d.i('gent',42,107,72,{row:2});const x=mix(110,226,ease(t/4));d.i('boat',x,122+Math.sin(t*2),74);d.i('lady',x-22,108+Math.sin(t*2),44,{row:1});d.clock(274,26,17,7,0);},
  (d,t)=>{d.ground();d.clock(190,58,46,7,0);d.box(182,104,16,30);d.i('ladder',110,134,108);d.i('gent',112,88,68,{row:3});},
  (d,t)=>{d.water(112);d.box(208,106,112,34);d.i('gent',256,107,84,{row:1});d.sun(84,112,15);d.dots(256,18);},
  (d,t)=>{d.ground();d.clock(160,54,42,7+t*0.5,(t*30)%60);d.box(152,96,16,38);d.i('chloe',60,132,92,{row:2});d.i('gent',262,132,92,{row:1,b:4});},
  (d,t)=>{d.water(114);sky(d,t,190);d.box(236,106,90,34);d.i('gent',272,107,78,{row:1,b:t>2?6:0});const x=mix(-10,146,ease((t-0.6)/3.4));d.i('boat',x,122+Math.sin(t*2),74,{f:0});d.i('lady',x+24,108+Math.sin(t*2),44,{row:2});}],
 king:[(d,t)=>{d.ground();d.i('palace',160,132,112);d.i('king1',160,136,80,{d:0.6});if(t>0.9)d.crown(160,52,1);},
  (d,t)=>{d.ground();sky(d,t*1.6);d.i('king1',150,166,96,{r:-1.5708});d.i('bowl',232,131,24,{c:1});d.i('bowl',254,131,24,{c:1});d.i('bowl',243,115,24,{c:1});d.sign('z',56,78,26);},
  (d,t)=>{d.ground();['folk4','folk1','folk3'].forEach((n,i)=>d.i(n,40+i*44,132,78,{b:t>1?0:4,d:i*0.2}));d.sh('#fdf3d8',c=>{c.globalCompositeOperation='destination-over';c.beginPath();c.ellipse(238,52,66,40,0,0,7);c.fill();c.beginPath();c.moveTo(178,60);c.lineTo(150,84);c.lineTo(194,76);c.fill();},{c:1,a:0.9,d:0.7});d.i('bird',238,84,56,{d:0.9});d.crown(221,33,0.8);},
  (d,t)=>{d.ground();d.i('folk4',30,132,48);d.i('folk1',58,132,48);d.i('folk3',86,132,48);d.i('king1',206,134,122);d.crown(206,10,1.4);d.dots(272,40,{d:0.5});},
  (d,t)=>{d.sun(250,mix(120,58,ease(t/2.4)),26);d.rise(150,142,280,36);d.i('bird',146,112,84,{b:t%1.4<0.5?4:0});d.crown(120,30,1.1);d.sh('#3a2010',c=>{c.lineWidth=3;for(const a of[-0.45,0,0.45]){c.beginPath();c.moveTo(94,58+a*10);c.lineTo(78,58+a*34);c.stroke();}},{c:1,d:1.4});},
  (d,t)=>{d.ground();d.i('house1',38,132,46,{k:1.5});d.i('house2',282,132,46,{k:1.5});d.i('bird',160,130,88,{k:1});d.crown(132,44,1.1);d.sh('#ffd070',c=>{c.lineWidth=3;for(let i=0;i<4;i++){const r=((t*46+i*34)%136);c.globalAlpha=1-r/136;c.beginPath();c.arc(126,68,r+12,0,7);c.stroke();}},{c:1});}],
 stone:[(d,t)=>{d.rise(170,142,330,74);d.i('man',mix(56,118,ease(t/1.8)),92,72,{b:t<1.8?6:0});d.stone(202,74,18);d.sh('#d9f5c0',c=>{const k=0.5+0.5*Math.sin(t*4);c.globalAlpha*=k;c.fillRect(206,52,2.6,13);c.fillRect(200.6,57.4,13,2.6);},{c:1,d:0.6});},
  (d,t)=>{d.ground();d.i('palace',76,132,84);d.i('king1',134,134,96);d.crown(134,34,1.1);d.i('man',248,132,84,{b:3});d.stone(206,122,15);},
  (d,t)=>{d.ground();d.i('palace',46,132,46,{a:0.7});d.i('palace',250,132,96);d.i('king2',182,134,100);d.crown(182,30,1.1);d.i('man',92,132,84,{f:1,b:3});d.stone(134,122,15);},
  (d,t)=>{sky(d,t);d.rise(160,142,330,62);d.i('man',146,96,66);d.stone(196,84,15);d.i('pine',262,116,78);},
  (d,t)=>{d.ground();d.i('king3',224,134,110);d.crown(224,18,1.2);d.i('man',66,132,88);d.box(118,108,54,6);d.box(124,112,5,22);d.box(161,112,5,22);d.stone(145,108,17);d.sign('!',274,36,46,{d:0.7});},
  (d,t)=>{d.ground();const k=ease((t-0.4)/0.8)*26;d.sh('#ffe9a8',c=>{for(let i=0;i<10;i++){const a=i*0.628+t*0.3;c.globalAlpha=0.35;c.beginPath();c.moveTo(160,84);c.lineTo(160+Math.cos(a)*120,84+Math.sin(a)*120);c.lineTo(160+Math.cos(a+0.18)*120,84+Math.sin(a+0.18)*120);c.fill();}},{c:1,d:0.6});
   for(const s of[-1,1]){d.sh(0,c=>{c.beginPath();c.moveTo(160+s*k,130);c.lineTo(160+s*(k+66),130);c.lineTo(160+s*(k+58),76);c.lineTo(160+s*(k+22),46);c.lineTo(160+s*k,48);c.fill();});d.sh('#3fae6a',c=>{c.beginPath();c.moveTo(160+s*k,122);c.lineTo(160+s*(k+34),116);c.lineTo(160+s*(k+32),82);c.lineTo(160+s*k,58);c.fill();c.fillStyle='#9fe6b4';c.fillRect(160+s*(k+10)-3,82,6,18);},{c:1});}}],
 sea:[(d,t)=>{d.water(122);[[18,56],[46,84],[76,66],[106,100],[264,92],[294,70]].forEach((b,i)=>{d.box(b[0]-13,124-b[1],26,b[1]);d.sh('#ffd070',c=>{for(let y=0;y<b[1]-14;y+=11)for(let x=0;x<3;x++)if((x*7+y+i*5)%4)c.fillRect(b[0]-9+x*7,130-b[1]+y,4,5);},{c:1});});d.sh(0,c=>{c.lineWidth=7;c.beginPath();c.moveTo(134,122);c.lineTo(250,48);c.stroke();});for(let i=0;i<4;i++){const k=((t*0.16+i/4)%1);d.i(['lady','gent','kid','old'][i],mix(140,244,k),mix(118,50,k)-3,34,{row:2});}},
  (d,t)=>{d.ground();d.i('train',mix(150,60,ease(t/3)),124,92);d.i('chloe',228,132,92,{row:t%2<1?1:2});d.sign('?',276,46,50,{d:0.6});},
  (d,t)=>{d.ground();['old','lady','gent','folk4','folk1','mum','kid','cond'].forEach((n,i)=>d.i(n,20+i*40,132,n==='kid'?56:78,{b:0,row:i<4?2:1,d:i*0.12}));d.i('chloe',160,140,96,{row:t%2<1?1:2});d.sign('?',160,24,40,{d:0.5});},
  (d,t)=>{d.ground();d.i('kid',70,132,100,{row:2});d.i('bag',98,108,26,{c:1});[1,0.9,0.8,0.7].forEach((k,i)=>d.i(i%2?'yi':'kid2',122+i*30,132,86*k,{row:2,d:0.3+i*0.2,b:3+i}));d.i('chloe',282,132,96,{row:1});},
  (d,t)=>{d.ground();d.i('chloe',44,126,84,{row:2});['kid','kid2','yi','kid2'].forEach((n,i)=>d.i(n,104+i*44,120,n==='yi'?66:74,{b:3+i*0.7}));d.i('yi',284,128,64,{row:1,b:4});d.i('table',176,140,58);[126,158,190,222].forEach((x,i)=>d.i('bowl',x,97,19,{c:1,d:0.4+i*0.2}));},
  (d,t)=>{d.water(112);const x=mix(240,150,ease(t/4));d.i('ship',x,122+Math.sin(t*1.4),104);[0,1,2].forEach(i=>d.i('birdup',40+i*34+t*5,28+i*9+Math.sin(t*3+i)*3,14));}],
 redkite:[(d,t)=>{d.rise(110,146,320,56);d.i('lc',92,92,72,{row:2});const x=226+Math.sin(t*1.3)*8,y=64+Math.sin(t*1.9)*5;d.string(108,66,x,y-18);d.i('kiteo',x,y,62,{c:1,r:0.15});},
  (d,t)=>{d.wind();d.rise(80,146,260,48);d.i('lc',84,100,72,{row:2,b:7});const k=ease(t/4);d.i('kiteo',mix(150,284,k),mix(76,34,k),mix(56,32,k),{c:1,r:0.5+Math.sin(t*4)*0.2});},
  (d,t)=>{d.rise(56,142,150,60);d.i('pine',40,96,46);d.box(0,130,190,12);d.sh('#bfe0ea',c=>{c.globalAlpha=0.65;c.beginPath();c.moveTo(122,141);c.lineTo(182,141);c.lineTo(166,130);c.lineTo(144,130);c.fill();},{c:1});d.water(120,186);d.i('skiff',256,128,18);const k=(t*0.13)%1;d.i('kiteo',mix(24,300,k),52+Math.sin(t*2)*7,44,{c:1,r:0.35});},
  (d,t)=>{d.box(60,8,200,126,{a:0.8});d.sh('#ffd98a',c=>{c.fillRect(104,26,112,86);},{c:1});d.sh('#3a2010',c=>{c.fillRect(157,26,6,86);c.fillRect(104,64,112,5);},{c:1});d.sh('#3a2010',c=>{const im=pic(src('lc'));if(im)c.drawImage(im,48*0,0,48,46,124,30,86,82);},{c:1});},
  (d,t)=>{d.ground();d.box(196,20,80,112);d.sh('#ffd98a',c=>c.fillRect(204,28,64,104),{c:1,a:0.25});d.box(206,30,60,102);d.sh('#ffd070',c=>{c.lineWidth=3;const k=(t*1.6)%1;c.globalAlpha=1-k;for(const a of[-0.5,0,0.5]){c.beginPath();c.moveTo(194-14-k*8,78+a*20);c.lineTo(194-28-k*8,78+a*36);c.stroke();}},{c:1});d.i('lc',84,132,84,{row:2});d.snow();},
  (d,t)=>{d.ground();d.box(190,14,96,118);d.sh('#ffe2a0',c=>c.fillRect(200,24,76,108),{c:1});d.i('kiteo',238+Math.sin(t*2)*4,102+Math.sin(t*3)*4,70,{c:1,r:Math.sin(t*2)*0.15});d.i('lc',112,132,88,{row:2,b:7});d.snow({a:0.7});}],
 hotel:[(d,t)=>{d.ground();d.i('hotel',222,134,130);d.box(0,122,140,3);for(let i=0;i<9;i++)d.box(4+i*16,125,6,6);d.i('engine',mix(-40,64,ease(t/4)),124,44);d.snow();},
  (d,t)=>{d.ground();d.i('train',60,126,64);['old','lady','gent','mum'].forEach((n,i)=>d.i(n,mix(110,142+i*46,ease(t/3)),132,78,{row:2,w:t<3,d:i*0.15}));d.i('bag',196,133,20);d.i('bag',290,133,20);d.snow();},
  (d,t)=>{d.ground();d.box(20,86,86,46);d.box(14,82,98,6);d.i('cond',62,88,74);['lady','gent','old'].forEach((n,i)=>d.i(n,156+i*56,132,88,{row:1}));d.sign('?',118,34,42,{d:0.6});},
  (d,t)=>{d.ground();d.i('gent',56,132,92,{row:2});d.sheet(94,46,54,46,{d:0.5});d.sheet(174,46,54,46,{d:1});d.sh('#7a5a30',c=>{const k=ease((t-0.9)/1.4);for(let i=0;i<3;i++)c.fillRect(101,56+i*11,40*k*(i===2?0.5:1),3);},{c:1});d.sh('#7a5a30',c=>{const k=ease((t-1.5)/1.4);for(let i=0;i<2;i++)c.fillRect(181,60+i*12,40*k*(i?0.6:1),3);},{c:1});d.i('lady',266,132,92,{row:1});},
  (d,t)=>{d.ground();d.i('hotel',270,132,86,{a:0.7});d.i('chloe',140,134,112);d.dots(140,14);d.snow();},
  (d,t)=>{d.ground();const k=ease((t-0.8)/1.2);d.box(176,10,96,124);d.sh('#ffe2a0',c=>{c.fillRect(224-38*k,20,76*k,114);c.globalAlpha=0.3*k;c.beginPath();c.moveTo(186,134);c.lineTo(262,134);c.lineTo(230,140);c.lineTo(60,140);c.fill();},{c:1});d.i('chloe',mix(84,150,ease((t-1.6)/2.4)),134,92,{row:2,w:t>1.6&&t<4});d.snow({a:0.6});}]};
PICS.markets2=MKP.concat([(d,t)=>{d.ground();d.i('soldier',224,134,116,{k:t<2?1.4:0});d.i('girl',88,132,96);const k=ease((t-0.8)/1.4);d.i('kite',mix(122,172,k),88,48,{c:1,r:0.2});d.wind({a:0.6});},
 (d,t)=>{d.ground();d.i('soldier',214,134,116,{b:7});d.i('girl',110,132,96,{b:5});d.i('coat',110,124,62,{d:0.7});d.i('kite',282+Math.sin(t*2)*3,62,50,{c:1,r:0.25});d.string(240,84,280,46);}]);
PICS.scroll2=SCP.concat([PICS.scroll[4],(d,t)=>{d.ground();d.moon(290,24,12);d.sheet(18,20,104,92);const k=ease(t/1.6);d.i('chloe',mix(90,176,k),mix(108,132,k),86,{row:k<1?2:2,w:k<1});d.i('daniel',mix(60,262,k),mix(108,132,k),86,{row:k<1?2:1,w:k<1});d.i('bowl',208,104,20,{c:1,d:1.7});d.i('bowl',232,104,20,{c:1,d:2});}]);
/* one picture on a canvas of its own: the shadows in one brown, a little of the real picture left in them, then the colours */
function play(cv,id,i,t){
 const c=cv.getContext('2d'),k=cv.width/PW,d=play.d||(play.d=new Puppets());d.c=c;d.t=t;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height);c.setTransform(k,0,0,k,0,0);c.save();c.beginPath();c.rect(0,0,PW,PH);c.clip();
 d.pass=0;PICS[id][i](d,t);c.globalCompositeOperation='source-atop';c.globalAlpha=0.8;c.fillStyle='#3a1f10';c.fillRect(0,0,PW,PH);c.globalCompositeOperation='source-over';c.globalAlpha=1;d.pass=1;PICS[id][i](d,t);c.restore();
 /* soft edges: a picture of light has no frame */
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,0,cv.width,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.07,'#000');g.addColorStop(0.93,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);c.globalCompositeOperation='source-over';}
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};

/* ================= the people on the step ================= */
/* a person in sprite pixels on a small canvas, kept. id: the sheet; o {row the way the head looks, talk 0-3, sleep, sit (Dad's knees)} */
const NECK={'kh-dad':24,'kh-girl':40,'kh-yi':43};
const DOLL={},EYES={'kh-girl':[[23,29,4],[30,29,4]],'kh-yi':[[21,32,4],[27,32,4]]};
function doll(id,o){
 const key=[id,o.row||0,o.talk==null?'-':o.talk,o.sleep?1:0,o.sit?1:0].join();if(DOLL[key])return DOLL[key];
 const walk=pic(H+'char-'+id+'-walk.png'),tk=o.talk!=null&&!o.row&&pic(H+'char-'+id+'-talk.png'),im=tk||walk;if(!im||!walk)return null;
 const cv=canvas(48,64),c=cv.getContext('2d'),fx=tk?48*o.talk:0,fy=tk?0:64*(o.row||0),B=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};c.imageSmoothingEnabled=false;
 /* sitting: the body looks at us and only the head turns. Dad sits low, his knees come forward and his feet are on the lane; the little ones' feet hang */
 const n=NECK[id];if(o.sit&&id==='kh-dad'){const K='#17131c',T1='#33272c',T2='#53434a';c.drawImage(walk,0,59,48,5,0,59,48,5);for(const x of[14,26]){B(x,54,7,7,K);B(x+1,54,5,6,T1);}c.drawImage(tk?im:walk,fx,n,48,46-n,0,n+9,48,46-n);for(const x of[12,25]){B(x,50,10,7,K);B(x+1,49,8,8,K);B(x+1,50,8,6,T1);B(x+2,50,6,2,T2);}c.drawImage(im,fx,fy,48,n,0,9,48,n);}
 else if(o.sit){const cut=id==='kh-girl'?53:55;c.drawImage(walk,0,58,48,6,0,cut-1,48,6);c.drawImage(tk?im:walk,fx,n,48,cut-n,0,n,48,cut-n);c.drawImage(im,fx,fy,48,n+(o.row===1&&id==='kh-girl'||o.row===2&&id==='kh-girl'?3:0),0,0,48,n+(o.row&&id==='kh-girl'?3:0));}
 else c.drawImage(im,fx,fy,48,64,0,0,48,64);
 if(o.sleep&&EYES[id]){const dy=0;for(const e of EYES[id]){B(e[0],e[1]+dy,e[2],4,'#eab07c');B(e[0],e[1]+dy+2,e[2],1,'#3a2018');}}
 return DOLL[key]=cv;}
/* a small wave, in the pixels of the person's own sheet: elbow bent, the hand beside the head. pose 1 on the way up, 2 up, 3 up and
   leaning out. It lies on the person's own 48 by 64 picture; Dad's other arm (he looks at us, sitting) gives its place to this one */
const INKS={A:'#805f45',D:'#61372c',C:'#ecb688',B:'#dca079',F:'#c68366',N:'#3d6895',O:'#638ab1',j:'#85aacc',P:'#ccd1d7',Q:'#e0e3e6',I:'#a98b72',R:'#f3f5f6',p:'#e5d3b7',k:'#181e2e',g:'#424532',b:'#302321'};
const ARMS={
 'kh-dad':[[30,26,['..............','NN............','QPN...........','QQPN..........','PQQPN....AAA..','NPQQPNNNAACBA.','.NPQQPPPNCCCCA','.NOPQQPPNCCCBA','..NOPPOONAAAA.','...NNNNNN.....']],
  [30,13,['........AAAA..','.......ACFCFA.','.......ACFCFA.','.......ACFCFA.','.....AAACCCBA.','.....DBCCCCBA.','......DBCCCBA.','.......DCCBA..','......ACCBA...','......ACCBA...','......ACBA....','.....ACCBA....','.....ACBA.....','....NNNNNN....','NN..NPQPPN....','QPNNNPQPON....','QQPjNQQPON....','PQQPPQQPN.....','NOPQQQPON.....','.NNOPPON......','...NNNN.......']]],
 'kh-her':[[5,27,['............II','..........IIpR','.........IpRRR','..AA.....IRRRR','.ACCAAAAAIRRRp','ACCCCCCCCCIppI','ACBCBBBBBBDII.','.AAAAAAAAA....']],
  [5,15,['..AAA.........','.ACFCA........','.ACFCA........','.ACFCA........','.ACCCA........','.ACCCBA.......','.AFCCBA.......','..ACCBA.......','..ACCA........','..ACBA........','...ACBA.......','...ACBA.......','...ACCBA..IIII','....ACCBAIpRRR','....ACCCBIRRRR','.....ACCCIRRRp','......AACIpppI','........DAIII.']]],
 'kh-him':[[6,27,['............kb','..........kkgg','.........kbggg','.AAA....kbgggg','ACCCkkkkkggggg','ACCCkgggggggbk','.ABAkbbbbbbkk.','..A.kkkkkkk...']],
  [6,16,['..AAA.........','.ACFCA........','.ACFCA........','.ACFCA........','.ACCCA........','.ACCCBA.......','.AFCCBA.......','..ACCA........','..kkkk........','..kggbk.......','..kggbk.......','...kggbk......','...kggbk....kb','...kgggbk.kkgg','....kgggbkbggg','....kbgggggggg','.....kbggggggb','......kkbbbbk.','........kkkk..']]]};
const HAND={};
function hand(id,pose,body){const key=id+pose+(body?'b':'');if(HAND[key])return HAND[key];const cv=canvas(48,64),c=cv.getContext('2d'),dy=body?9:0,[x0,y0,rows]=ARMS[id][pose===1?0:1],n=rows.length-7;
 if(body){c.drawImage(body,0,0);c.clearRect(31,40,17,9);c.clearRect(34,49,1,1);c.clearRect(35,49,13,6);c.fillStyle=INKS.N;c.fillRect(30,40,1,8);}
 rows.forEach((r,j)=>{const s=pose===3?Math.round(Math.max(0,n-j)/n*2)*(body?1:-1):0;for(let i=0;i<r.length;i++)if(INKS[r[i]]){c.fillStyle=INKS[r[i]];c.fillRect(x0+i+s,y0+j+dy,1,1);}});
 return HAND[key]=cv;}
const DUSK={};
function dusk(cv,key){if(!cv)return null;if(DUSK[key])return DUSK[key];const n=canvas(cv.width,cv.height),c=n.getContext('2d');c.drawImage(cv,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(20,24,60,0.56)';c.fillRect(0,0,cv.width,cv.height);return DUSK[key]=n;}

/* ================= the game ================= */
MiniGames.titles.stepstory='The Story on the Step';
MiniGames.register('stepstory',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:DAD,capX:372,clock:[0,15,14,26],cfg:{warm:1,rush:6},minWords:1,maxWords:20,title:'THE STORY ON THE STEP',
  card:{face:H+'face-kh-dad.png',host:'Dad',goal:'He stops at a word. You know it. Help him tell the story.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.id=tonight(ctx,opts);this.fresh=true;
  const ids=[...new Set([].concat(...T[this.id].s.map(s=>parts(s).filter(q=>q.v).map(q=>V[q.w][1]))))];return ids.map(entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);if(!this.fresh&&window.PRACTICE)this.id=next();this.fresh=false;this.st=T[this.id];const q=this.st,lv=this.level;
  /* the evening's questions: a word in every sentence, the pictures, then Daniel. A word she missed comes back in Daniel's part, not at once */
  const list=[],had={};q.s.forEach((s,i)=>{const all=parts(s).filter(x=>x.v&&!(lv===3&&(x.w.length>8||V[x.w][3])));const few=all.length?all:parts(s).filter(x=>x.v);const v=few.map(x=>[(had[x.w]||0)+Math.random()*0.8,x.w]).sort((a,b)=>a[0]-b[0])[0][1];had[v]=(had[v]||0)+1;
   if(!i&&rt.watch&&rt.round===1)list.push({fill:0,v,demo:true,phase:'show'});else list.push({fill:i,v,phase:i<2?'warm':'rush'});});
  this.last=this.id==='hotel';if(!this.last){list.push({order:1,v:'then',phase:'rush'});for(let i=0;i<(lv===1?(q.day>=14?1:0):2);i++)list.push({back:i,v:'went',phase:'rush'});}
  rt.dir.q=list.map(t=>Object.assign(t,{word:entry(t.order?'then':V[t.v][1])}));rt.dir.finale=true;
  this.ph='open';this.script=null;this.talk=null;this.cur=null;this.pics=[];this.tiles=[];this.n=0;this.gap=null;this.pair=null;this.off=[];this.asleep=0;this.girl=0;this.row=0;this.wave={};this.w=0;this.bad=0;this.act=0;this.lamp=1;this.left=1;this.used=[];this.shot={};this.hop={};
  this.sh=canvas(640,280);S.preload(Object.keys(IM).map(src).concat(['kh-dad','kh-girl','kh-yi','kh-her','kh-him'].reduce((a,k)=>a.concat(S.hostPics(k)),[]),[BG,W+'prop-kh-kerosene.png']));
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.script&&this.ph==='open')this.start();};
 g.start=function(){this.lines(this.st.o,()=>this.tell(0));};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot);this.rb={x:8,y:fl-47,w:624,h:43};this.G=Math.round(this.rb.y-4-Math.max(0,(fl-300)*0.3));this.wx=274;this.wy=this.G-174;if(this.ph==='order')this.grid();if(this.tiles&&this.tiles.length)this.place();};

 /* ---------- lines, one after the other; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.slice(),done};this.line();};
 g.line=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done();return;}
  this.talk={who:l[0],s:l[1],t:0,len:(0.95+l[1].length*0.052)/Math.max(0.8,Math.min(1.3,this.rt.speed()))};this.hop[l[0]]=0.35;S.speak(this.rt,[[l[0]==='her'?'nar':l[0],l[1]]]);};
 g.near=function(){/* the next question; a word that came back by itself is not asked again: Daniel's part does that */const d=this.rt.dir;d.q=d.q.filter(t=>t.phase!=='again');return d.q[0];};

 /* ---------- Dad tells ---------- */
 g.tell=function(i){
  const t=this.near();if(this.rt.ending)return;if(!t||t.fill!==i){this.after();return;}this.n=i;const ps=parts(this.st.s[i]),at=ps.findIndex(q=>q.v&&q.w===t.v),rest=ps.slice(at+1).map(q=>q.w).join('');
  /* the same word again later in the sentence would give it away */const cut=rest.search(new RegExp('\\b'+t.v+'\\b'));
  this.sen={full:plain(this.st.s[i]),a:ps.slice(0,at).map(q=>q.w).join(''),v:t.v,b:cut>=0?rest.slice(0,cut)+'...':rest};this.typed=0;this.done=null;this.ph='tell';this.talk=null;this.w=0;this.bad=0;this.tiles=[];};
 g.ask=function(){const rt=this.rt,t=rt.nextTurn();if(!t)return;this.ph='ask';this.act=0;this.w=0;this.hop[DAD]=0;const q=V[t.v];
  if(this.level===3&&!t.demo&&!q[3]){this.got='';const need=t.v.split(''),odd=[...new Set(q[2][0].split('').concat('e','d'))].filter(l=>need.indexOf(l)<0).slice(0,need.length>6?1:2);this.tiles=shuffle(need.concat(odd)).map((s,i)=>({id:'l'+i,s,one:1}));}
  else this.tiles=shuffle([t.v].concat(q[2].slice(0,this.level===1?2:3))).map((s,i)=>({id:'w'+i,s,ok:s===t.v}));
  this.place();};
 g.place=function(){/* the words fly round the wall's foot, two rows when they need them */const c=this.rt.c,z=this.ph==='build'&&this.level<3?15:16,x0=254,x1=566;c.save();let rows=[[]],w=0;for(const t of this.tiles){t.z=z;t.w=t.one?28:Math.max(40,textW(c,t.s,z)+17);t.h=30;if(w+t.w>x1-x0){rows.push([]);w=0;}rows[rows.length-1].push(t);w+=t.w+6;}c.restore();
  rows.forEach((r,j)=>{const sum=r.reduce((a,t)=>a+t.w+6,-6);let x=(x0+x1-sum)/2;for(const t of r){t.x=x;t.y=this.G-33-(rows.length-1-j)*35;x+=t.w+6;if(t.a==null)t.a=0;}});};
 g.right=function(x,y){const rt=this.rt,t=rt.turn;rt.fxRight(x,y);if(t&&t.demo)rt.combo=0;};
 g.pay=function(late){/* the word is there: he says the whole sentence, and its picture wakes up */
  const rt=this.rt,i=this.n;this.ph='pay';this.done=this.sen.v;this.got=null;this.pair=null;this.tiles=this.tiles.filter(t=>t.fly);this.cur={i,t:0};if(this.pics.indexOf(i)<0)this.pics.push(i);this.hop[DAD]=0.3;
  this.w=(1.5+this.sen.full.length*0.034)/Math.max(0.8,Math.min(1.35,rt.speed()));S.speak(rt,[[DAD,this.sen.full]]);};
 g.paid=function(){
  const rt=this.rt,i=this.n,cut=this.st.cut[i+1];if(rt.ending)return;if(this.last){if(i===2)this.asleep=1;if(i===3)this.girl=1;}else if(i===3)this.asleep=1;
  const go=()=>i<5?this.tell(i+1):this.after();if(cut){this.ph='cut';this.lines([cut],go);}else go();};
 g.after=function(){this.sen=null;this.tiles=[];if(this.last){this.ph='hush';this.w=0;this.talk=null;return;}this.ph='q';this.lines(this.st.q.concat([[GIRL,SAY.again]]),()=>this.order());};

 /* ---------- the pictures in order ---------- */
 g.order=function(){const rt=this.rt,q=this.near();if(!q||!q.order)return;const t=rt.nextTurn();if(!t)return;S.moreTime(t,this.level===3?1.5:this.level===2?2.6:2);this.ph='order';this.act=0;this.bad=0;this.cur=null;
  let ids=[0,1,2,3,4,5];if(this.level===1){const mid=shuffle([1,2,3,4]).slice(0,2);ids=[0].concat(mid,5);if(Math.random()<0.4)ids=shuffle([0,1,2,3,4,5]).slice(0,4);}
  const right=ids.slice().sort((a,b)=>a-b);let mix1=shuffle(ids);if(mix1.every((v,i)=>v===right[i]))mix1=mix1.reverse();this.ord={right,n:0,list:mix1.map(i=>({i,id:'p'+i,no:0,a:0}))};this.grid();};
 g.grid=function(){const o=this.ord;if(!o)return;const w=o.list.length>4?131:156,h=Math.round(w*PH/PW),gap=5,rows=Math.ceil(o.list.length/2),x0=this.wx+PW*PX/2-w-gap/2,y0=Math.max(44+(this.rt.vw?this.rt.vw.top:0),this.G-2-rows*h-(rows-1)*gap-(rows<3?14:0));o.list.forEach((p,k)=>{p.x=x0+(k%2)*(w+gap);p.y=y0+(k>>1)*(h+gap);p.w=w;p.h=h;});};
 g.thumb=function(i){const k=this.id+i;if(this.shot[k])return this.shot[k];const names=Object.keys(IM);if(names.some(n=>!pic(src(n))&&!this._late))return null;const cv=canvas(PW,PH);play(cv,this.id,i,3.1);return this.shot[k]=cv;};
 g.tapPic=function(p){
  const rt=this.rt,o=this.ord,t=rt.turn,want=o.right[o.n];if(p.no)return;
  if(p.i!==want){this.bad++;rt.fxWrong(p.x+p.w/2,p.y+p.h/2+10);const s=no(this.st.f[want]);rt.markMiss(t);this.talk={who:GIRL,s,t:0,len:2.6,keep:1};this.hop[GIRL]=0.5;S.speak(rt,[[GIRL,s]]);p=o.list.find(q=>q.i===want);p.jump=0.5;if(rt.failed)return;}
  else Sound.tone(392*Math.pow(1.122,o.n*2),0.16,'triangle',0.07);
  p.no=++o.n;p.hop=0.35;if(o.n>=o.right.length){this.right(p.x+p.w/2,p.y+p.h/2+8);rt.endTurn(t);this.ph='ordered';this.w=1.1;}};

 /* ---------- Daniel missed it ---------- */
 g.back=function(){const q=this.near();if(!q||q.back==null){this.close();return;}
  const miss=this.rt.dir.miss,b=this.st.b.filter(x=>this.used.indexOf(x)<0).map(x=>[-(miss[V[x[3]][1]]||0)*2+Math.random(),x]).sort((a,c)=>a[0]-c[0])[0][1];this.used.push(b);this.b=b;q.v=b[3];q.word=entry(V[b[3]][1]);this.cur={i:b[0],t:0};this.ph='lane';
  this.lines([[HIM,this.used.length>1?SAY.more:SAY.miss],[HIM,b[1]]],()=>this.build());};
 g.build=function(){const t=this.rt.nextTurn();if(!t)return;const b=this.b,q=V[b[3]];S.moreTime(t,this.level===3?1.15:1.7);this.ph='build';this.act=0;this.bad=0;
  this.need=(this.level===3?b[2].split(/[| ]/):b[2].split('|'));const odd=q[2].filter(s=>!/ /.test(s)).slice(0,this.level===1?1:2);this.put=[];this.tiles=shuffle(this.need.map((s,i)=>({s,ok:1})).concat(odd.map(s=>({s,odd:1})))).map((o,i)=>Object.assign(o,{id:'c'+i}));this.place();};
 g.check=function(){
  const rt=this.rt,t=rt.turn,got=this.put.map(p=>p.s),ok=got.every((s,i)=>s===this.need[i]),x=this.rb.x+320,y=this.rb.y+10;
  if(ok){this.right(x,y);rt.endTurn(t);const s=said(this.need);this.ph='built';this.tiles=[];this.said=s;this.pair=null;this.lines([['her',s],[HIM,this.b[4]]],()=>this.back());return;}
  this.bad++;rt.fxWrong(x,y);rt.markMiss(t);if(rt.failed)return;const odd=this.put.find(p=>p.odd),i=this.put.findIndex((p,k)=>p.s!==this.need[k]);if(odd){this.showPair(this.b[3]);odd.gone=true;}
  this.put.slice(i).forEach(p=>{p.used=false;});this.put=this.put.slice(0,i);this.tiles=this.tiles.filter(p=>!p.gone);};

 g.close=function(){this.ph='close';this.cur=null;this.tiles=[];this.lines(this.st.z,()=>{this.ph='end';this.rt.endRound();});};

 /* ---------- a wrong word, a hint, no time left ---------- */
 g.showPair=function(v){const q=V[v];this.pair={a:q[0],b:q[3]?"didn't "+v:v,t:3.2};};
 g.wrong=function(p){const rt=this.rt;this.bad++;rt.fxWrong(p.x+p.w/2,p.y+6);rt.markMiss();this.lamp=0.35;this.showPair(this.sen.v);if(p.id[0]==='w')p.gone=0.5;};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!t||t.done)return;if(this.ph==='ask'){rt.hint();this.showPair(this.sen.v);}else if(this.ph==='build'){rt.hint();this.showPair(this.b[3]);this.glow=3;}else if(this.ph==='order'){rt.hint();this.glow=3;}};
 g.onHear=function(){const rt=this.rt;if(this.ph==='ask')S.speak(rt,[['nar',V[this.sen.v][0]]],true);else if(this.ph==='build')S.speak(rt,[[HIM,this.b[1]]],true);else if(this.ph==='order')S.speak(rt,[[GIRL,SAY.again]],true);else if(this.sen)S.speak(rt,[[DAD,this.sen.full]],true);else if(this.talk)S.speak(rt,[[this.talk.who==='her'?'nar':this.talk.who,this.talk.s]],true);};
 g.onTimeUp=function(t){const rt=this.rt;rt.endTurn(t);if(rt.failed)return;if(this.fin.busy())this.fin.stop();this.lamp=0.3;
  if(t.fill!=null)this.pay(true);else if(t.order){this.ord.list.forEach(p=>{p.no=this.ord.right.indexOf(p.i)+1;});this.ph='ordered';this.w=2.2;}
  else{this.tiles=[];this.lines([['her',said(this.need)],[HIM,this.b[4]]],()=>this.back());this.ph='built';}};

 /* ---------- her finger ---------- */
 g.live=function(){const t=this.rt.turn;return (this.ph==='ask'||this.ph==='order'||this.ph==='build')&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){
  if(this.ph==='hush')return [];if(!this.live())return [];const box=t=>({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h});
  if(this.ph==='order')return this.ord.list.filter(p=>!p.no).map(box);const o=this.tiles.filter(t=>!t.used&&!t.gone&&!t.fly).map(box);
  if(this.ph==='build')this.put.forEach(p=>{if(p.bx)o.push({id:p.id,x:p.bx.x,y:p.bx.y,w:p.bx.w,h:p.bx.h});});else if(this.got&&this.gap)o.push({id:'gap',x:this.gap.x,y:this.gap.y,w:Math.max(26,this.gap.w),h:26});return o;};
 g.pick=function(id){
  if(!this.live())return;const rt=this.rt,t=rt.turn;if(this.ph==='order'){const p=this.ord.list.find(q=>q.id===id);if(p)this.tapPic(p);return;}
  if(id==='gap'){const l=this.got.slice(-1);this.got=this.got.slice(0,-1);const k=this.tiles.filter(q=>q.used&&q.s===l).pop();if(k)k.used=false;Sound.pop();return;}
  const p=this.tiles.find(q=>q.id===id);if(!p)return;
  if(this.ph==='build'){Sound.pick();if(p.used){p.used=false;this.put=this.put.filter(q=>q!==p);return;}p.used=true;p.bx=null;this.put.push(p);if(this.put.length>=this.need.length)this.check();return;}
  if(p.one){/* a letter */p.used=true;this.got+=p.s;Sound.pick();if(this.got.length<t.v.length)return;
   if(this.got===t.v){const q=this.gap||p;this.right(q.x+(q.w||20)/2,q.y);rt.endTurn(t);this.pay();}else{this.wrong({x:(this.gap||p).x,y:(this.gap||p).y,w:40,id:'gap'});this.got='';this.tiles.forEach(q=>{q.used=false;});}return;}
  if(!p.ok){this.wrong(p);return;}
  p.fly=0.01;p.fx=p.x;p.fy=p.y;this.right(p.x+p.w/2,p.y);rt.endTurn(t);this.pay();};
 g.onDown=function(x,y){
  if(this.ph==='hush'){if(this.w>5.2&&!this.wave.her){this.wave.her=this.w;Sound.pop();}return true;}
  if(this.live()){const t=this.rt.targetAt(x,y);if(t){this.pick(t.id);return true;}return false;}
  if(this.script&&this.talk&&this.talk.t>0.4){this.talk.t=99;this.rt.talkT=0;return true;}if(this.ph==='tell'){this.typed=999;return true;}if(this.ph==='pay'&&this.cur&&this.cur.t>0.7){this.w=0;this.rt.talkT=0;return true;}return false;};
 g.onUp=function(){};g.onAct=function(){this.onDown(-99,-99);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.8,rt.speed()),D=rt.dir;if(D.q.some(t=>t.phase==='again'))D.q=D.q.filter(t=>t.phase!=='again');this.w=this.ph==='hush'?this.w+dt:this.w-dt;if(this.cur)this.cur.t+=dt;for(const k in this.hop)if(this.hop[k]>0)this.hop[k]-=dt;if(this.glow>0)this.glow-=dt;if(this.pair&&(this.pair.t-=dt)<=0)this.pair=null;this.lamp=Math.min(1,this.lamp+dt*0.9);
  const lf=this.live()?S.left(rt):null;this.left+=((lf==null?1:lf)-this.left)*Math.min(1,dt*(lf==null?2.5:8));
  for(const t of this.tiles){t.a=Math.min(1,(t.a||0)+dt*4);if(t.fly)t.fly+=dt*3.2;if(t.gone>0)t.gone-=dt;}this.tiles=this.tiles.filter(t=>!(t.fly>1)&&!(t.gone<=0));if(this.ord)for(const p of this.ord.list){p.a=Math.min(1,p.a+dt*3);if(p.hop>0)p.hop-=dt;if(p.jump>0)p.jump-=dt;}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();else if(this.talk&&this.talk.keep&&this.talk.t>this.talk.len)this.talk=null;}
  if(this.ph==='tell'){this.typed+=dt*36*Math.min(1.5,sp);if(this.typed>=this.sen.a.length+6)this.ask();}
  else if(this.ph==='pay'){if(this.w<=0&&!(rt.talkT>0)&&!rt.ending)this.paid();}
  else if(this.ph==='ordered'){if(this.w<=0&&!rt.ending){this.ph='lane';this.lines([[GIRL,pick(SAY.end)]],()=>this.back());}}
  else if(this.ph==='hush'){const w=this.w;this.row=w<1.4?0:w<3.2?1:2;for(const [k,at] of [['dad',4.9],['him',6.4],['her',8.6]])if(w>at&&!this.wave[k])this.wave[k]=w;if(w>11.4){this.ph='end';rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: a finger that taps what she would tap */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?1.1:0.4))return;this.act=0;let t=null;const slip=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;
  if(this.ph==='order'){const o=this.ord,free=o.list.filter(p=>!p.no);t=slip?pick(free):free.find(p=>p.i===o.right[o.n]);}
  else if(this.ph==='build'){const free=this.tiles.filter(p=>!p.used);t=slip?pick(free):free.find(p=>p.s===this.need[this.put.length]);}
  else{const free=this.tiles.filter(p=>!p.used&&!p.gone);t=free.length&&free[0].one?(slip?pick(free):free.find(p=>p.s===rt.turn.v[this.got.length])):slip?pick(free):free.find(p=>p.ok);}
  if(t)f.go([[t.x+t.w/2,t.y+t.h/2+2,0.1]],null,rt.turn.demo?260:700);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{R(c,x+5,y+2,10,3,INK);R(c,x+7,y,6,3,INK);R(c,x+4,y+5,12,12,INK);R(c,x+5,y+6,10,10,'#ffe9a8');R(c,x+8,y+8,4,7,'#f28c28');R(c,x+9,y+10,2,5,'#fff6c8');R(c,x+3,y+17,14,5,INK);R(c,x+4,y+18,12,3,'#5b80a8');};
 /* the lane at dusk (bg-kh-step.png): her family's door on the left, the wall for the pictures on the right. Row 311 of the painting, the foot of the
    step, is where people stand, whatever the screen; the painted lamp is taken out, so the lamp that is the clock can stand higher on a small phone */
 g.scene=function(){
  const v=this.rt.vw,im=pic(BG),key=[v.W,v.H,v.S,this.G,im?1:0].join();if(this.sc&&this.sc.key===key)return this.sc.cv;
  const cv=canvas(Math.ceil(v.W*v.S),Math.ceil(v.H*v.S)),q=cv.getContext('2d'),dy=this.G-311,X0=-Math.ceil(v.l)-2,wide=Math.ceil(v.W)+4;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);q.imageSmoothingEnabled=false;R(q,X0,0,wide,v.H+4,'#6b4058');
  if(im){const one=canvas(640,360),o=one.getContext('2d');o.drawImage(im,0,0);{/* the wall's foot and the lane beside the lamp, turned over the lamp, with soft edges */const m=canvas(44,62),z=m.getContext('2d');z.save();z.translate(44,0);z.scale(-1,1);z.drawImage(im,258,284,44,62,0,0,44,62);z.restore();z.globalCompositeOperation='destination-in';for(const [x0,y0,x1,y1,e] of [[0,0,44,0,0.24],[0,62,0,0,0.32]]){const f=z.createLinearGradient(x0,y0,x1,y1);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(e,'#000');z.fillStyle=f;z.fillRect(0,0,44,62);}o.drawImage(m,214,284);}o.drawImage(im,0,286,228,38,0,286,228,38);
   const put=(x,f)=>{q.save();q.translate(x+(f?640:0),dy);q.scale(f?-1:1,1);q.drawImage(one,0,0);if(dy+360<v.H){q.save();q.translate(0,720);q.scale(1,-1);q.drawImage(one,0,326,640,34,0,326,640,34);q.restore();q.drawImage(one,0,326,640,34,0,394,640,34);}q.restore();};put(0,0);if(v.l>0)put(-640,1);if(v.r>0)put(640,1);
   if(dy>0){const s=q.createLinearGradient(0,0,0,dy+10);s.addColorStop(0,'#34346e');s.addColorStop(1,'#4b4a8c');q.fillStyle=s;q.fillRect(X0,0,wide,dy+1);for(let i=0;i<30;i++){q.globalAlpha=0.3+(i*7%10)/16;R(q,X0+(i*137)%wide,(i*53)%Math.max(4,dy-6),2,2,'#fff6da');}q.globalAlpha=1;}}
  this.sc={key,cv};return cv;};
 const PEOPLE=[['kh-girl',GIRL,38],['kh-dad',DAD,98],['kh-yi',YI,156]];
 g.family=function(c,t){
  const who=this.talk&&this.talk.who,telling=this.ph==='tell'||(this.ph==='pay'&&this.w>0.5),G=this.G,end=this.ph==='end';if(end&&!this.last)return this.empty(c);
  for(const [id,v,x] of PEOPLE){
   const nap=v===YI&&this.asleep||v===GIRL&&this.girl,on=(who===v||(v===DAD&&telling))&&!nap,o={sit:1,sleep:nap};let lean=nap?(v===YI?-0.2:0.2):0;
   if(on)o.talk=2+Math.floor(t*6)%2;else if(v===DAD){o.row=this.last&&this.ph==='hush'?this.row:who===GIRL?1:who===YI?2:this.ph==='ask'?(t%5<1.6?2:0):0;}else if(!nap&&v===GIRL&&(telling||who===DAD))o.row=2;else if(!nap&&v===YI&&(who===GIRL||(t%7<2.2)))o.row=1;
   const cv=doll(id,o);if(!cv)continue;const h=this.hop[v]>0?Math.sin(this.hop[v]*9)*3:0,y=G-(v===DAD?0:-3),br=Math.sin(t*1.8+x)*0.5;if(v===DAD)S.blob(c,x,y-1,26,0.3);c.save();c.translate(x,y-24);if(lean)c.rotate(lean);c.translate(0,24);c.imageSmoothingEnabled=false;c.drawImage(v===DAD&&this.wave.dad&&o.sit&&!nap?hand(id,this.pose('dad'),cv):cv,-48,-128-Math.max(0,h)+br,96,128);c.restore();
   if(nap){const a=(t*0.5+(v===YI?0.4:0))%1;c.globalAlpha=1-a;text(c,'z',x+(v===YI?22:-14)+a*10,y-94-a*18,18,'#fff4dc','left','J');c.globalAlpha=1;}}};
 g.empty=function(){};
 /* up, two small waves, and then the hand stays (ARMPOSE) */
 g.pose=function(k){const a=this.ph==='hush'?this.w-this.wave[k]:9;return a<0.16?1:a>0.5&&a<0.8||a>1.1&&a<1.4?3:2;};
 g.lampOn=function(c,t){const x=228,y=Math.min(this.G+22,this.rb.y-2),im=pic(W+'prop-kh-kerosene.png'),k=(0.45+0.55*this.left)*(0.55+0.45*this.lamp)*(0.94+Math.sin(t*9)*0.03+Math.sin(t*23)*0.03);S.blob(c,x,y,15,0.35);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,x-15,y-46,30,46);}
  const g1=c.createRadialGradient(x,y-26,2,x,y-26,54*k+6);g1.addColorStop(0,'rgba(255,226,140,0.75)');g1.addColorStop(0.4,'rgba(255,190,90,0.28)');g1.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g1;c.fillRect(x-64,y-90,128,128);
  /* moths */for(let i=0;i<3;i++){const a=t*(1.5+i*0.45)+i*2.1,mx=x+Math.cos(a)*(20+i*9)+Math.sin(a*2.7)*6,my=y-32+Math.sin(a*1.3)*(16+i*5),f=Math.sin(t*26+i)>0;R(c,mx-1,my-1,2,3,'#6b5236');R(c,mx-(f?5:3),my-(f?3:1),f?4:2,2,'#f3e0b4');R(c,mx+1,my-(f?3:1),f?4:2,2,'#f3e0b4');}};
 /* Chloe and Daniel in the dark of the lane; the words come from her */
 g.lane=function(c,t){for(const [id,k,X] of [['kh-him','him',624],['kh-her','her',578]]){const out=this.last&&this.ph==='hush'?ease((this.w-3.6)/1.4):this.last&&this.ph==='end'?1:0,go=out>0&&out<1,cv=dusk(doll(id,{row:1}),id);if(!cv)continue;const x=X-out*(k==='him'?66:104),h=go?Math.abs(Math.sin(t*9+(k==='him'?1:0)))*2:this.hop[k==='him'?HIM:'her']>0?Math.sin(this.hop[k==='him'?HIM:'her']*9)*3:0,y=this.G+3;S.blob(c,x,y-1,24,0.35);c.imageSmoothingEnabled=false;if(this.wave[k]){const p=this.pose(k);c.drawImage(dusk(hand(id,p),id+'hand'+p),x-48,y-128-Math.max(0,h),96,128);}c.drawImage(cv,x-48,y-128-Math.max(0,h),96,128);}
  for(let i=0;i<5;i++){const a=t*0.5+i*1.9,x=596+Math.sin(a*1.3+i)*38,y=this.G-70+Math.cos(a+i*2)*52,b=0.5+0.5*Math.sin(t*2.2+i*2);c.globalAlpha=0.25*b;c.fillStyle='#e6ff9a';c.beginPath();c.arc(x,y,5,0,7);c.fill();c.globalAlpha=b;R(c,x-1,y-1,2,2,'#f4ffc4');c.globalAlpha=1;}};
 /* the picture in the light: only the one he is telling now */
 g.wall=function(c,t){
  if(!this.cur||this.ph==='order'||this.ph==='ordered'||this.ph==='end')return;const k=ease(this.cur.t/0.6)*(this.ph==='hush'?clamp(1-(this.w-0.6)/2,0,1):1);if(k<=0)return;play(this.sh,this.id,this.cur.i,this.cur.t);c.save();c.globalAlpha=k*(0.55+0.45*this.lamp)*(0.95+Math.sin(t*9)*0.03);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const f=1+Math.sin(t*7)*0.002,lift=this.ph==='build'&&this.tiles.some(q=>q.y<this.G-40)?-6:0;c.drawImage(this.sh,this.wx+PW*PX/2*(1-f),this.wy+lift,PW*PX*f,PH*PX);c.restore();};
 g.board=function(c,t){for(const p of this.ord.list){const cv=this.thumb(p.i),y=p.y-(p.hop>0?Math.sin(p.hop*9)*4:0)-(p.jump>0?Math.abs(Math.sin(p.jump*12))*6:0),lit=p.no>0,want=this.glow>0&&p.i===this.ord.right[this.ord.n];c.globalAlpha=p.a;panel(c,p.x,y,p.w,p.h,lit?'#ffe9a8':'#f0cf94',{line:lit?'#2f9e68':INK,lip:'#fff2cf',foot:'#c99a58'});if(cv){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(cv,p.x+3,y+3,p.w-6,p.h-7);}
   if(want){c.globalAlpha=0.5+0.5*Math.sin(t*8);c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(p.x-1,y-1,p.w+2,p.h+2);}c.globalAlpha=1;if(lit){step(c,p.x-5,y-5,21,21,INK);step(c,p.x-4,y-4,19,19,'#2f9e68');text(c,String(p.no),p.x+5.5,y+6,18,'#fff','center','J');}}};
 /* a word is a firefly: a small plate with a light on it */
 g.tile=function(c,p,t){if(p.used||p.a<=0)return;let x=p.x,y=p.y+Math.sin(t*2+p.x*0.05)*1.6,a=p.a;if(p.fly){const k=ease(p.fly),q=this.gap||{x:320,y:this.rb.y};x=mix(p.fx,q.x,k);y=mix(p.fy,q.y-2,k)-Math.sin(k*3.14)*26;}else if(a<1){x=mix(590-p.w/2,p.x,ease(a));y-=Math.sin(ease(a)*3.14)*18;}if(p.gone){a*=p.gone*2;y+=(0.5-p.gone)*26;}
  {c.save();c.globalAlpha=a*(0.75+0.25*Math.sin(t*2.4+p.x));c.translate(x+p.w/2,y+p.h/2);c.scale(p.w*0.5+16,p.h*0.5+13);const d=c.createRadialGradient(0,0,0.45,0,0,1);d.addColorStop(0,'rgba(240,255,150,0.75)');d.addColorStop(1,'rgba(240,255,150,0)');c.fillStyle=d;c.fillRect(-1,-1,2,2);c.restore();}c.globalAlpha=a;const glow=this.glow>0&&this.ph==='build'&&p.s===this.need[this.put.length]||(this.bad>1&&(p.ok===true||this.ph==='build'&&p.s===this.need[this.put.length]));panel(c,x,y,p.w,p.h-2,glow?'#fff0a0':'#fffbe8',{line:glow?'#c9740c':INK});text(c,p.s,x+p.w/2,y+p.h/2-2,p.z,INK,'center');c.globalAlpha=1;};
 const TAB={khdad:'#4f7fb0',khgirl:'#c8323a',khyi:'#2f8f73',bf:'#5a5c3a',her:'#8a5a86'};
 g.tab=function(c,who,y,h){const s=NAME[who]||'',z=s.length>8?14:16,w=88;step(c,this.rb.x+4,y,w,h,INK);step(c,this.rb.x+5,y+1,w-2,h-2,TAB[who]||'#7a4424');text(c,s,this.rb.x+4+w/2,y+h/2,z,'#fff','center');};
 /* words set in lines: [{s, k (ink), gap}] -> drawn, and where the gap is */
 g.set=function(c,bits,x,y,w,h){const B=[];for(const b of bits)if(b.gap)B.push(b);else (b.s.match(/[^ ]* |[^ ]+$/g)||[]).forEach(s=>{if(s)B.push({s,ink:b.ink,n:b.n});});
  for(const z of[17,16,15,14]){const ls=[[]];let u=0;for(const b of B){b.w=b.gap?b.gw:textW(c,b.s,z);const vis=b.gap?b.w:textW(c,b.s.trim(),z);if(u+vis>w&&ls[ls.length-1].length){ls.push([]);u=0;}ls[ls.length-1].push(b);b.x=u;u+=b.w;}
   if(ls.length>2&&z>14)continue;if(ls.length===2&&z>15)continue;const lh=19,y0=y+h/2-(ls.length-1)*lh/2-0.5;let seen=0;ls.forEach((l,j)=>l.forEach(b=>{const X=x+b.x,Y=y0+j*lh;if(b.gap){b.gap(c,X,Y,b.w);return;}let s=b.s;if(b.n!=null){if(seen>=b.n)s='';else if(seen+s.length>b.n)s=s.slice(0,b.n-seen);seen+=b.s.length;}if(s)text(c,s,X,Y,z,b.ink||INK);}));return;}};
 g.ribbon=function(c,t){
  const r=this.rb,tk=this.talk,x=r.x+100,w=r.w-112;if(this.ph==='hush'||this.ph==='end')return;let who=null;const bits=[],gapW=()=>this.done?textW(c,this.sen.v,16)+12:Math.max(54,textW(c,this.sen.v,16)+16);
  if(tk&&(this.script||tk.keep)&&this.ph!=='build'){who=tk.who;bits.push({s:tk.s});}
  else if(this.ph==='tell'||this.ph==='ask'||this.ph==='pay'){who=DAD;const s=this.sen,n=this.ph==='tell'?Math.floor(this.typed):9999;bits.push({s:s.a,n});
   if(this.ph!=='tell'||n>=s.a.length){const done=this.done,full=done?s.full.slice(s.a.length+s.v.length):s.b;bits.push({gw:gapW(),gap:(c,X,Y,W)=>{this.gap={x:X,y:Y-11,w:W};if(done){step(c,X,Y-9.5,W-1,19,'#ffe08a');text(c,s.v,X+(W-1)/2,Y,16,'#7a2f12','center');}else{step(c,X,Y-10,W-3,20,INK);step(c,X+1.5,Y-8.5,W-6,17,'#fff');const got=this.got?this.got+(Math.sin(t*6)>0&&this.got.length<s.v.length?'_':''):'';if(got)text(c,got,X+7,Y,16,INK);else{const b='('+V[s.v][0]+')';if(this.level===3&&!V[s.v][3])text(c,b,X+(W-4)/2,Y,14,'#a08a6c','center');else for(let i=0;i<3;i++)R(c,X+(W-4)/2-9+i*8,Y+1,3,3,Math.floor(t*3)%3===i?'#c9740c':'#cbb894');}}}});
    bits.push({s:full,ink:done?INK:'#9c8a70'});}}
  else if(this.ph==='order'||this.ph==='ordered'){who='her';bits.push({s:this.ord.n?'And then?':'What was first? Tap the pictures in order.',ink:'#7a5a3a'});}
  if(this.ph==='build'){const b=this.b;panel(c,r.x,r.y-4,r.w,r.h+4,'#fff7e2');this.tab(c,HIM,r.y,18);text(c,b[1],x,r.y+8,14,'#4a4c30');this.tab(c,'her',r.y+20,20);let X=x;const z=15;this.put.forEach((p,i)=>{const W=textW(c,p.s,z)+12;step(c,X,r.y+20,W,20,INK);step(c,X+1,r.y+21,W-2,18,'#ffe9a8');text(c,p.s,X+W/2,r.y+30,z,INK,'center');p.bx={x:X,y:r.y+18,w:Math.max(26,W),h:25};X+=W+3;});const left=this.need.length-this.put.length;for(let i=0;i<left;i++){R(c,X+2,r.y+38,28,2,'#a08a6c');X+=34;}return;}
  if(!who)return;panel(c,r.x,r.y,r.w,r.h,'#fff7e2');this.tab(c,who,r.y+4,r.h-10);this.set(c,bits,x,r.y,w,r.h-2);if(this.rt.speaking>0&&tk)P.speaker(c,r.x+r.w-18,r.y+6,true,t);};
 g.pairDraw=function(c){const p=this.pair;if(!p)return;const z=18,a=textW(c,p.a,z),b=textW(c,p.b,z),w=a+b+64,x=Math.round(400-w/2),y=this.G-104-(this.tiles.length&&Math.min(...this.tiles.map(q=>q.y))<this.G-40?26:0);c.globalAlpha=Math.min(1,p.t*3);panel(c,x,y,w,32,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,p.a,x+14,y+14.5,z,'#7a5a1c');const X=x+14+a+9;R(c,X,y+13,14,3,INK);R(c,X+10,y+10,3,9,INK);R(c,X+13,y+12,3,5,INK);text(c,p.b,X+26,y+14.5,z,'#8a1f22');c.globalAlpha=1;};
 g.draw=function(c,t){
  const v=this.rt.vw;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.scene(),0,0);c.restore();
  /* the light on the wall: it breathes with the lamp */
  {const k=(0.36+Math.sin(t*9)*0.015+Math.sin(t*23)*0.015)*(0.4+0.6*this.lamp),x=this.wx+PW*PX/2,y=this.wy+PH*PX/2;c.save();c.translate(x,y);c.scale(196,112);const d=c.createRadialGradient(0,0,0,0,0,1);d.addColorStop(0,'rgba(255,226,158,'+k*1.5+')');d.addColorStop(0.6,'rgba(255,210,136,'+k+')');d.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=d;c.fillRect(-1,-1,2,2);c.restore();}
  this.wall(c,t);this.family(c,t);
  /* the dark comes in while she thinks */
  if(this.left<0.985){const R0=mix(120,470,this.left),d=c.createRadialGradient(236,this.G-60,R0*0.55,236,this.G-60,R0+110);d.addColorStop(0,'rgba(12,14,44,0)');d.addColorStop(1,'rgba(12,14,44,'+(0.8*Math.min(1,(1-this.left)*3))+')');c.fillStyle=d;c.fillRect(-v.l,0,v.W,v.H);}
  this.lampOn(c,t);this.lane(c,t);if(this.ord&&(this.ph==='order'||this.ph==='ordered'))this.board(c,t);
  this.ribbon(c,t);for(const p of this.tiles)this.tile(c,p,t);this.pairDraw(c);this.fin.draw(c);};

 /* every line anybody can say here, with its voice, for the recordings and for reading */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;o.push([v,s]);}};for(const k of ORDER){const q=T[k];q.o.forEach(l=>add(l[0],l[1]));q.s.forEach(s=>add(DAD,plain(s)));for(const n in q.cut)add(q.cut[n][0],q.cut[n][1]);(q.q||[]).forEach(l=>add(l[0],l[1]));(q.f||[]).forEach(s=>add(GIRL,no(s)));(q.b||[]).forEach(b=>{add(HIM,b[1]);add('nar',said(b[2].split('|')));add(HIM,b[4]);});(q.z||[]).forEach(l=>add(l[0],l[1]));}
  add(GIRL,SAY.again);SAY.end.forEach(s=>add(GIRL,s));add(HIM,SAY.miss);add(HIM,SAY.more);return o;};
 /* for the lines page: the stories as they stand */
 g.stories=T;g.verbs=V;g.show=play;
 return g;});
})();

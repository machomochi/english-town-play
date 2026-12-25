/* EnglishTown mini-game: Stall Day (September, Kite Hill, 2003). An hour behind Dad and Mum's stall. Chloe packs, Mum counts, Dad jokes.
   How it plays: the neighbours come to the counter one by one, and every one of them talks about yesterday first: "I bought two cabbages
   yesterday. My soup was very good. Today I want three." She has to hear what is over and what they want now, tap it out of the crates (and off the
   kite string) into the basket, and hand it over. The money goes in the tin with a swipe. Then Mum opens her account book and asks about the
   customer who just left: "What did she buy?" "What did his dog eat?" "Did he pay?" "Who took the orange?", and the answer goes in the book.
     - What a customer bought yesterday is the trap in every order. Pack yesterday's basket and they say so.
     - Lao Yi comes up behind the counter and takes an orange out of the basket. A tap sends her away; too late is only a slip, never a heart.
     - Some people walk off without paying, and some drop a potato: look up, because Mum asks.
     - At the end Mum's page is full of the sentences of this round.
   Levels: 1 one thing in the basket, and one of three sentences for the book; 2 two things, and the sentence comes in pieces, two of them wrong;
   3 three things, the words close after she has read them (the ear opens them again), and the sentence comes word by word.
   It also holds MiniGames.khAnswer, the name tag, the ribbon and the answer sheet that Kite Workshop (kiteshop.js) uses, too.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. Nothing here touches the page while it loads. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',BG=W+'bg-kh-stall.png';
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* =====================================================================================================
   The answer sheet, shared with Kite Workshop
   ===================================================================================================== */
const K=MiniGames.khAnswer={};
K.NAME={khdad:'Dad',khmum:'Mum',khgirl:'Little Chloe',khyi:'Lao Yi',bf:'Daniel',her:'Chloe'};
K.TAB={khdad:'#4f7fb0',khmum:'#4d7a4a',khgirl:'#c8323a',khyi:'#2f8f73',bf:'#5a5c3a',her:'#8a5a86'};
/* the verbs: the plain form, the past, the word id, near misses from the most common one on */
const v=(a,b,bad,id)=>[a,b,bad,id||b];
K.V={bought:v('buy','bought',['buyed','buy','buys']),ate:v('eat','ate',['eated','eat','eats']),had:v('have','had',['haved','have','has']),took:v('take','took',['taked','take','takes']),gave:v('give','gave',['gived','give','gives']),
 made:v('make','made',['maked','make','makes']),forgot:v('forget','forgot',['forgetted','forget','forgets']),fell:v('fall','fell',['falled','fall','felt']),ran:v('run','ran',['runned','run','runs']),sang:v('sing','sang',['singed','sing','sings']),
 was:v('is','was',['were','is','are']),were:v('are','were',['was','are','is']),saw:v('see','saw',['seed','see','sees']),came:v('come','came',['comed','come','comes']),slept:v('sleep','slept',['sleeped','sleep','sleeps']),wrote:v('write','wrote',['writed','write','writes']),
 drank:v('drink','drank',['drinked','drink','drinks']),sat:v('sit','sat',['sitted','sit','sits']),thought:v('think','thought',['thinked','think','thinks']),found:v('find','found',['finded','find','finds']),held:v('hold','held',['holded','hold','holds']),flew:v('fly','flew',['flyed','fly','flies']),
 heard:v('hear','heard',['heared','hear','hears']),met:v('meet','met',['meeted','meet','meets']),got:v('get','got',['getted','get','gets']),brought:v('bring','brought',['bringed','bring','brings']),told:v('tell','told',['telled','tell','tells']),knew:v('know','knew',['knowed','know','knows']),
 cut:v('cut','cut',['cutted','cuts','was cut'],'cut'),lost:v('lose','lost',['losed','lose','loses'],'lost'),sold:v('sell','sold',['selled','sell','sells'],'sell'),put:v('put','put',['putted','puts','was put'],'put'),
 talked:v('talk','talked',['talk','talks','was talk'],'talk'),wanted:v('want','wanted',['want','wants','was want'],'want'),dropped:v('drop','dropped',['drop','drops','was drop'],'drop'),painted:v('paint','painted',['paint','paints','was paint'],'paint'),used:v('use','used',['use','uses','was use'],'use'),
 did:v('do','did',['do','does','done']),didnt:v("don't","didn't",["don't","doesn't"],'did')};
K.entry=id=>{const w=S.word(id),e=Object.assign({},w||{id,t:id});if(e.pic!==true)e.draw=S.hearIcon;return e;};
K.said=p=>{const s=p.join(' ');return cap(s)+(/[.!?]"?$/.test(s)?'':'.');};
K.tab=function(c,who,x,y,h,name){const s=name||K.NAME[who]||'',z=14,w=Math.max(84,textW(c,s,z)+14);step(c,x,y,w,h,INK);step(c,x+1,y+1,w-2,h-2,K.TAB[who]||'#7a4424');text(c,s,x+w/2,y+h/2,z,'#fff','center');return w;};
/* words in one or two lines that fit: rows [{s, n (how many letters so far), ink, lit}]; one long row is broken in two */
K.rows=function(c,rows,x,y,w,h){let ls=rows,z=16;const fit=l=>{for(const q of[16,15,14])if(l.every(r=>textW(c,r.s,q)<=w)){z=q;return true;}z=14;return false;};
 if(!fit(ls)&&rows.length===1){const r=rows[0],a=r.s.split(' ');let k=a.length;while(k>1&&textW(c,a.slice(0,k).join(' '),15)>w)k--;const s1=a.slice(0,k).join(' '),n=r.n==null?null:r.n;ls=[Object.assign({},r,{s:s1}),Object.assign({},r,{s:a.slice(k).join(' '),n:n==null?null:Math.max(0,n-s1.length-1)})];fit(ls);}
 const lh=18,y0=y+h/2-(ls.length-1)*lh/2+(ls.length>1?0.5:-0.5);ls.forEach((r,i)=>{const s=r.n==null?r.s:r.s.slice(0,Math.max(0,r.n));if(r.lit){c.globalAlpha=0.75;step(c,x-5,y0+i*lh-9.5,textW(c,r.s,z)+10,19,'#ffe08a');c.globalAlpha=1;}if(s)text(c,s,x,y0+i*lh,z,r.ink||INK);});};
/* the ribbon at the bottom: who is talking, what they say, and how much time is left (left 1 to 0, or null) */
K.ribbon=function(c,rt,r,who,rows,left,name){panel(c,r.x,r.y,r.w,r.h,'#fff7e2');const w=K.tab(c,who,r.x+4,r.y+4,r.h-10,name);K.rows(c,rows,r.x+4+w+9,r.y,r.w-w-24,r.h-2);
 if(left!=null){const f=clamp(left,0,1),col=f>0.5?'#2f9e68':f>0.25?'#e8a31c':'#cf4436';step(c,r.x+6,r.y-7,r.w-12,8,INK);R(c,r.x+8,r.y-5,r.w-16,4,'#6b4a30');R(c,r.x+8,r.y-5,(r.w-16)*f,4,col);}
 if(rt.speaking>0)P.speaker(c,r.x+r.w-17,r.y+6,true,rt.t);};
/* the hint: always the pair, never the sentence */
K.pair=function(c,p,x,y){if(!p||!(p.t>0))return;const z=18,q=K.V[p.v],a=textW(c,q[0],z),b=textW(c,q[1],z),w=a+b+64;x=Math.round(x-w/2);c.globalAlpha=Math.min(1,p.t*3);panel(c,x,y,w,32,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,q[0],x+14,y+14.5,z,'#7a5a1c');const X=x+14+a+9;R(c,X,y+13,14,3,INK);R(c,X+10,y+10,3,9,INK);R(c,X+13,y+12,3,5,INK);text(c,q[1],X+26,y+14.5,z,'#8a1f22');c.globalAlpha=1;};
/* a rustle and a pencil, from the same sound box as every other sound */
K.noise=function(d,f,vol,delay){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted))return;try{const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;l.Q.value=0.8;g.gain.value=vol;s.connect(l);l.connect(g);g.connect(a.destination);s.start(a.currentTime+(delay||0));}catch(e){}};

/* the sheet itself. open({who, q, right:[pieces], alts:[[pieces]...], verb, wrong:[sentences], odd:[pieces], mode:'pick'|'tiles', skin:'book'|'paper'}) */
K.Answer=function(rt){this.rt=rt;this.on=false;this.pair=null;};
const AP=K.Answer.prototype;
AP.open=function(o){Object.assign(this,{on:true,t:0,bad:0,done:false,ink:0,put:[],opts:[],tiles:[],glow:0},o);this.alts=o.alts||[o.right];this.text=K.said(o.right);
 if(this.mode==='pick')this.opts=shuffle([{s:this.text,ok:true}].concat(o.wrong.map(s=>({s})))).map((q,i)=>Object.assign(q,{id:'o'+i,a:0}));
 else{let m;const base=o.right.map(s=>({s})).concat(o.odd.map(s=>({s,odd:true})));do m=shuffle(base);while(o.right.length>2&&m.slice(0,o.right.length).every((q,i)=>q.s===o.right[i]));this.tiles=m.map((q,i)=>Object.assign(q,{id:'t'+i,a:0}));}
 this.place();};
AP.box=function(b){this.b=b;if(this.on)this.place();};
AP.place=function(){const b=this.b,c=this.rt.c;if(!b)return;c.save();
 if(this.flat){const gap=10,w=this.opts.map(q=>textW(c,q.s,16)+26);let x=b.x+(b.w-w.reduce((a,q)=>a+q+gap,-gap))/2;this.opts.forEach((q,i)=>{q.x=x;q.y=b.y+3;q.w=w[i];q.h=36;x+=w[i]+gap;});}
 else if(this.mode==='pick'&&this.opts.length===4){/* two and two, big enough for a thumb */const w=Math.min((b.w-54)/2,Math.max(150,...this.opts.map(q=>textW(c,q.s,16)+26))),h=Math.min(40,(b.h-34)/2),y=b.y+Math.round((b.h-h*2-10)/2);this.opts.forEach((q,i)=>{q.x=b.x+b.w/2+8+(i%2?5:-5-w);q.y=y+(i>>1)*(h+10);q.w=w;q.h=h;});}
 else if(this.mode==='pick'){const n=this.opts.length,h=Math.min(31,Math.floor((b.h-18)/n)-5),y=b.y+Math.round((b.h-n*(h+5)+5)/2);const w=Math.min(b.w-44,Math.max(230,...this.opts.map(q=>textW(c,q.s,16)+34)));this.opts.forEach((q,i)=>{q.x=b.x+(b.w-w)/2+6;q.y=y+i*(h+5);q.w=w;q.h=h;});}
 else{const z=16,gap=6;let rows=[[]],w=0;for(const q of this.tiles){q.w=Math.max(34,textW(c,q.s,z)+16);q.h=30;if(w+q.w>b.w-44){rows.push([]);w=0;}rows[rows.length-1].push(q);w+=q.w+gap;}
  const y0=b.y+Math.min(56,b.h-10-rows.length*35);rows.forEach((r,j)=>{let x=b.x+6+(b.w-r.reduce((a,q)=>a+q.w+gap,-gap))/2;for(const q of r){q.x=x;q.y=y0+j*35;x+=q.w+gap;}});}
 c.restore();};
AP.need=function(){/* of the true sentences, the one she is building */const got=this.put.map(q=>q.s);let best=this.alts[0],n=-1;for(const a of this.alts){let k=0;while(k<got.length&&got[k]===a[k])k++;if(k>n){n=k;best=a;}}return best;};
AP.live=function(){return this.on&&!this.done;};
AP.targets=function(){if(!this.live())return [];const f=q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h});if(this.mode==='pick')return this.opts.filter(q=>!q.gone).map(f);
 return this.tiles.filter(q=>!q.used&&!q.gone).map(f).concat(this.put.filter(q=>q.bx).map(q=>({id:q.id,x:q.bx.x,y:q.bx.y,w:Math.max(26,q.bx.w),h:q.bx.h})));};
/* null: nothing decided yet; {ok, kind: 'form' | 'fact' | 'order', x, y} */
AP.pick=function(id){if(!this.live())return null;
 if(this.mode==='pick'){const q=this.opts.find(q=>q.id===id);if(!q||q.gone)return null;const at={x:q.x+q.w/2,y:q.y+14};if(q.ok){this.finish();return Object.assign(at,{ok:true});}this.bad++;q.gone=0.6;return Object.assign(at,{ok:false,kind:(this.verb==='did'||this.verb==='didnt'?/^(Yes|No), \w+ (did|didn't)\.$/.test(q.s):new RegExp('\\b'+K.V[this.verb][1]+'\\b').test(q.s))?'fact':'form'});}
 const q=this.tiles.find(q=>q.id===id);if(!q||q.gone)return null;Sound.pick();if(q.used){q.used=false;q.bx=null;this.put=this.put.filter(p=>p!==q);return null;}
 q.used=true;this.put.push(q);const need=this.need();if(this.put.length<need.length)return null;const at={x:this.b.x+this.b.w/2,y:this.b.y+26};
 if(this.put.every((p,i)=>p.s===need[i])){this.text=K.said(need);this.finish();return Object.assign(at,{ok:true});}
 this.bad++;const i=this.put.findIndex((p,k)=>p.s!==need[k]),odd=this.put.find(p=>p.odd),past=K.V[this.verb];let kind='order';if(odd){kind=past[2].indexOf(odd.s)>=0?'form':'fact';odd.gone=0.6;}
 this.put.slice(i).forEach(p=>{p.used=false;p.bx=null;});this.put=this.put.slice(0,i);return Object.assign(at,{ok:false,kind});};
AP.finish=function(late){this.done=true;this.late=!!late;this.ink=0;K.noise(0.5,2600,0.05);K.noise(0.4,3000,0.04,0.45);};
AP.close=function(){this.on=false;};
AP.next=function(slip){const free=this.mode==='pick'?this.opts.filter(q=>!q.gone):this.tiles.filter(q=>!q.used&&!q.gone);if(!free.length)return null;if(slip)return pick(free);if(this.mode==='pick')return free.find(q=>q.ok);const n=this.need()[this.put.length];return free.find(q=>q.s===n)||this.put[this.put.length-1];};
AP.step=function(dt){if(this.pair&&(this.pair.t-=dt)<=0)this.pair=null;if(!this.on)return;this.t+=dt;if(this.glow>0)this.glow-=dt;if(this.done)this.ink+=dt*34;for(const q of this.opts.concat(this.tiles)){q.a=Math.min(1,q.a+dt*5);if(q.gone>0)q.gone=Math.max(0.0001,q.gone-dt);}};
AP.draw=function(c,t){if(!this.on)return;const b=this.b,k=ease(this.t*4),y=b.y+(1-k)*30,book=this.skin!=='paper';c.save();c.globalAlpha=k;c.translate(0,y-b.y);
 if(this.flat){if(this.done){c.restore();c.globalAlpha=1;return;}}
 else if(book){panel(c,b.x-7,b.y-5,b.w+14,b.h+10,'#7a3a2a',{lip:'#a85a40',foot:'#542018'});panel(c,b.x,b.y,b.w,b.h,'#fffaf0',{flat:1,foot:'#e8dcc4'});for(let i=24;i<b.h-10;i+=17)R(c,b.x+4,b.y+i,b.w-8,1,'#cfe0ea');R(c,b.x+24,b.y+3,1.2,b.h-8,'#e8a79c');for(let i=12;i<b.h-8;i+=16){step(c,b.x+6,b.y+i,7,7,'#7a3a2a');R(c,b.x-5,b.y+i+2,14,3,'#cbb894');}}
 else{panel(c,b.x,b.y,b.w,b.h,'#fffaf0',{foot:'#e0cda4'});R(c,b.x+10,b.y+8,1.2,b.h-20,'#ecdcb8');R(c,b.x+b.w-11,b.y+8,1.2,b.h-20,'#ecdcb8');for(const x of[b.x+b.w/2-16,b.x+b.w/2+4]){R(c,x,b.y-4,12,9,'#e8d28a');R(c,x,b.y-4,12,2,'#f6e6ae');}}
 if(this.done){/* her sentence, in ink */const s=this.text,n=Math.floor(this.ink);let z=20;while(z>14&&textW(c,s,z)>b.w-60)z--;const w=textW(c,s,z),x=b.x+(b.w-w)/2+6,Y=b.y+b.h/2-2;text(c,s.slice(0,n),x,Y,z,'#23407a');R(c,x-4,Y+14,(w+8)*Math.min(1,n/s.length),2,'#23407a');
  if(n<s.length){const X=x+textW(c,s.slice(0,n),z)+3;c.save();c.translate(X,Y+8+Math.sin(t*40)*1.5);c.rotate(0.7);R(c,-3,-26,6,22,'#e8a31c');R(c,-3,-26,6,4,'#cf4436');R(c,-2,-4,4,4,'#f3d9a8');R(c,-1,-1,2,3,INK);c.restore();}
  else{const a=this.late?0:Math.min(1,(n-s.length)/5);c.globalAlpha=k*a;c.save();c.translate(x+w+4,Y-20);c.scale(2-a,2-a);step(c,-9,-9,20,20,'#2f9e68');P.tick(c,-5,-4,1.6);c.restore();}c.restore();c.globalAlpha=1;return;}
 for(const q of this.opts){if(q.gone&&q.gone<=0.001)continue;const lit=q.ok&&(this.glow>0&&this.bad>0||this.bad>1);c.globalAlpha=k*q.a*(q.gone?q.gone*1.6:1);const x=q.x+(q.gone?Math.sin(q.gone*50)*3:0);panel(c,x,q.y,q.w,q.h,lit?'#fff0a0':'#fffdf6',{line:lit?'#c9740c':INK});let z=16;while(z>14&&textW(c,q.s,z)>q.w-16)z--;text(c,q.s,x+q.w/2,q.y+q.h/2-1.5,z,INK,'center');}
 if(this.mode==='tiles'){/* the line she writes on */const need=this.need(),z=16,left=need.length-this.put.length,tot=this.put.reduce((a,q)=>a+textW(c,q.s,z)+14,0)+left*30;let X=b.x+6+Math.max(26,(b.w-tot)/2);const Y=b.y+13;R(c,b.x+30,Y+27,b.w-46,2,'#8fa9c4');
  for(const q of this.put){const w=textW(c,q.s,z)+11;step(c,X,Y,w,25,INK);step(c,X+1.2,Y+1.2,w-2.4,22.4,'#ffe9a8');text(c,q.s,X+w/2,Y+12,z,INK,'center');q.bx={x:X,y:Y-1,w,h:27};X+=w+3;}for(let i=0;i<left;i++){R(c,X+2,Y+21,24,2.5,i?'#c4ad86':'#c9740c');X+=30;}
  for(const q of this.tiles){if(q.used||q.gone&&q.gone<=0.001)continue;const lit=(this.glow>0||this.bad>1)&&q.s===need[this.put.length];c.globalAlpha=k*q.a*(q.gone?q.gone*1.6:1);panel(c,q.x,q.y+(1-ease(q.a))*12,q.w,q.h-1,lit?'#fff0a0':'#fffdf6',{line:lit?'#c9740c':INK});text(c,q.s,q.x+q.w/2,q.y+(1-ease(q.a))*12+q.h/2-2.5,z,INK,'center');}}
 c.restore();c.globalAlpha=1;};

/* =====================================================================================================
   The stall
   ===================================================================================================== */
const DAD='khdad',MUM='khmum',YI='khyi';
/* who comes: [voice, sheet, name tag, he or she, how high a child stands on a box] */
const WHO={tao:['khtao','kh-tao','Granny Tao','she'],fang:['khfang','kh-fang','Nurse Fang','she'],noodle:['khnoodle','kh-noodle','Noodle man','he'],egg:['khegg','kh-egg','Auntie Egg','she'],chen:['khchen','kh-chen','Teacher Chen','she'],
 pedlar:['khpedlar','kh-pedlar','The pedlar','he'],photo:['khphoto','kh-photo','Photographer','he'],film:['khfilm','kh-film','Film man','he'],cond:['khcond','kh-cond','The Conductor','he'],tea:['khtea','kh-tea','The tea man','he'],chess:['khchess','kh-chess','Chess player','he'],
 rice:['khricer','kh-rice','The rice man','he'],barber:['khbarber','kh-barber','The barber','he'],post:['khposter','kh-post','Post office lady','she'],kid1:['khkid1','kh-kid1','The bicycle boy','he',30],kid2:['khkid2','kh-kid2','A schoolboy','he',30],kid3:['khkid3','kh-kid3','The buffalo girl','she',32],farmer:['khfarmer','jo','Orange farmer','he']};
/* what is for sale: [one, more, word id, how many wobble in the crate] */
const GOODS={orange:['an orange','oranges','orange'],cabbage:['a cabbage','cabbages','cabbage'],carrot:['a carrot','carrots','carrot'],potato:['a potato','potatoes','potato'],onion:['an onion','onions','onion'],pear:['a pear','pears','pear'],
 kb:['a blue kite','blue kites','kite'],kw:['a white kite','white kites','kite'],ko:['an orange kite','orange kites','kite']};
const CRATES=['orange','cabbage','carrot','potato','onion','pear'],KITES=['kb','kw','ko'],NUM=['no','one','two','three','four','five','six'];
const some=(k,n)=>n===1?GOODS[k][0]:NUM[n]+' '+GOODS[k][1];

/* ---------------- the orders ----------------
   [who, level, what they say about before, what they want now, today's basket, yesterday's (the trap), thank you,
    Mum's question about the story, her answer in pieces, its verb, a wrong last piece] */
const REQ=[
 ['tao',1,'I bought two cabbages yesterday. My soup was very good.','Today I want three.',{cabbage:3},{cabbage:2},"Three. Don't tell anybody it's cabbage again.",'What did she make yesterday?','She|made|soup','made','noodles'],
 ['noodle',1,'Yesterday I took six onions. I cried in the soup.','Two today, please. Only two!',{onion:2},{onion:6},'My eyes say thank you.','How many onions did he take yesterday?','He|took|six onions','took','two onions'],
 ['fang',1,'Yesterday I ate one orange for lunch. Only one.',"Today I want four. It's a long day.",{orange:4},{orange:1},'Did you wash your hands? ...Good.','What did she eat yesterday?','She|ate|one orange','ate','four oranges'],
 ['kid2',1,'Yesterday I had two pears. My dog ate them.','Today I want one. And I eat it here.',{pear:1},{pear:2},"It's a very fat dog.",'What did his dog eat?','It|ate|two pears','ate','one pear'],
 ['egg',1,'I gave my hen a carrot yesterday. She sang all night.','Three carrots today. She has sisters.',{carrot:3},{carrot:1},'One is for me. I sing, too.','What did the hen do?','She|sang|all night','sang','all day'],
 ['post',1,'Yesterday I forgot two pears in the letter box.',"Three today, please. I'm taking them home now.",{pear:3},{pear:2},'No box. Only a bag. Thank you.','What did she forget yesterday?','She|forgot|two pears','forgot','three pears'],
 ['barber',1,'I cut hair all day yesterday. I only ate one potato.','Today I want five. Big ones!',{potato:5},{potato:1},'Come and see me. Your hair is long.','What did he eat yesterday?','He|ate|one potato','ate','five potatoes'],
 ['rice',1,'My wife bought five cabbages yesterday. FIVE.',"Today one, please. Don't tell her.",{cabbage:1},{cabbage:5},'One. She is going to cry.','What did his wife buy yesterday?','She|bought|five cabbages','bought','one cabbage'],
 ['chen',1,'Yesterday I gave my students six oranges.','They were very quiet. Give me four today.',{orange:4},{orange:6},'Quiet students are expensive.','What did she give her students?','She|gave|them|six oranges','gave','four oranges'],
 ['tea',1,'Yesterday three pears fell in my tea. It was good!',"Two pears today. I'm making it again.",{pear:2},{pear:3},'Come at four. The tea is free. The pear is not.','What happened to the pears?','They|fell|in the tea','fell','in the soup'],
 ['kid1',1,'I ran into a cabbage yesterday. With my bicycle.','My mum wants two new ones. ...Sorry.',{cabbage:2},{cabbage:1},'The bicycle is fine. Thank you for asking.','What happened yesterday?','He|ran|into a cabbage','ran','into a carrot'],
 ['kid3',1,"Mister ate three carrots yesterday. He's a buffalo.","Today he wants five. He's looking at you.",{carrot:5},{carrot:3},'He says thank you. That was the thank you.','What did the buffalo eat?','He|ate|three carrots','ate','five carrots'],
 ['chess',1,'Yesterday I lost the game and two oranges.',"Give me four today. I'm going to lose again.",{orange:4},{orange:2},'He eats them in front of me. Every time.','What did he lose yesterday?','He|lost|two oranges','lost','four oranges'],
 ['film',1,'I ate four pears in the dark yesterday. One was an onion.','Three pears, please. Today I have a light.',{pear:3},{pear:4},'Pear, pear, pear. Good.','What did he eat in the dark?','He|ate|an onion','ate','a carrot'],
 ['cond',1,'Yesterday I ate one pear on the train. It was a short trip.',"Today it's a long one. Six pears, please.",{pear:6},{pear:1},'The train waits for nobody. Only for pears.','Where did he eat the pear?','He|ate|it|on the train','ate','on the hill'],
 ['photo',1,'I talked to a cabbage yesterday. It didn\'t smile.','Let me try with two carrots.',{carrot:2},{cabbage:1},'Look, they\'re smiling. No, that was me.','What did he talk to yesterday?','He|talked|to a cabbage','talked','to a carrot'],
 ['pedlar',1,'I met a dog yesterday. Now I have a dog.',"Three carrots, please. He doesn't eat them. I do.",{carrot:3},{},'His name is Potato.','What did he meet yesterday?','He|met|a dog','met','a cat'],
 ['kid2',1,"I had a white kite yesterday. It's in the river now.",'Today I want the orange one, please.',{ko:1},{kw:1},'This one can swim, I think.','What did he have yesterday?','He|had|a white kite','had','an orange kite'],
 ['chen',1,'Yesterday I bought a blue kite. It was for my class.','Today an orange one, please. This one is for me.',{ko:1},{kb:1},'Teachers can play, too. After four.','What did she buy yesterday?','She|bought|a blue kite','bought','an orange kite'],
 ['post',1,'My white kite flew away yesterday. No letter. Nothing.','I want the blue one. It has a kind face.',{kb:1},{kw:1},'Write to me, blue kite.','What happened to her kite?','It|flew|away','flew','home'],
 ['farmer',1,'Yesterday I had four oranges for dinner. Again.','Today I want six potatoes. Please!',{potato:6},{orange:4},'Look at them. They are not orange!','What did he have for dinner?','He|had|four oranges','had','six potatoes'],

 ['pedlar',2,'I walked for three days. I had one onion.','Now I want two onions and six potatoes!',{onion:2,potato:6},{onion:1},'My shoes say thank you, too.','What did he have for three days?','He|had|one onion','had','six potatoes'],
 ['photo',2,'I took a photo of four oranges. Then I ate them.','Now I need three oranges and a pear. Nobody eat!',{orange:3,pear:1},{orange:4},"Don't move, pear. Beautiful.",'What did he do first?','He|took|a photo','took','a pear'],
 ['film',2,'Yesterday I forgot my dinner. The film was very long.','Two pears and three oranges, please. Quick!',{pear:2,orange:3},{},"It starts at seven. Don't sit next to Lao Yi.",'What did he forget yesterday?','He|forgot|his dinner','forgot','his lunch'],
 ['cond',2,'Yesterday I bought one orange. It was for a lady.','Today two oranges and a cabbage. The cabbage is mine.',{orange:2,cabbage:1},{orange:1},'A good stall. I remember it.','Who was the orange for?','It|was|for a lady','was','for the train'],
 ['tao',2,'Yesterday I said, "Two carrots." He gave me a kite.','Two carrots and four potatoes today. No kites!',{carrot:2,potato:4},{kw:1},'Good girl. You have ears. He has jokes.','What did my husband give her?','He|gave|her|a kite','gave','a carrot'],
 ['noodle',2,'I made noodles with five carrots yesterday. Too sweet!','Today one carrot and three cabbages, please.',{carrot:1,cabbage:3},{carrot:5},'Come and eat. You look hungry.','What did he make yesterday?','He|made|noodles','made','tea'],
 ['fang',2,'Everybody came to the clinic yesterday. Everybody!','Five oranges and two pears, please. And a chair.',{orange:5,pear:2},{},"No chair? All right. I'll stand and eat.",'Who came to the clinic?','Everybody|came|to the clinic','came','to the school'],
 ['farmer',2,'I picked oranges all week. I saw them in my sleep.','Please, no oranges! Three potatoes and an onion.',{potato:3,onion:1},{orange:4},'An onion! Now I can cry about something new.','What did he see in his sleep?','He|saw|oranges','saw','onions'],
 ['egg',2,'I told my hens a story yesterday. They all slept.','Two carrots for them, and one pear for me.',{carrot:2,pear:1},{},'It was a good story. There was a fox in it.','What did she tell her hens?','She|told|them|a story','told','a joke'],
 ['chen',2,'Yesterday a student ate my lunch. He was sorry.','Two pears for me today. And two oranges for him.',{pear:2,orange:2},{},'He was hungry. I was a student once, too.','Who ate her lunch?','A student|ate|it','ate',null],
 ['post',2,'I wrote six letters yesterday. My hand is tired.',"Six potatoes and a cabbage. You carry them. No? All right.",{potato:6,cabbage:1},{},'Do you want a stamp? It goes well with potatoes.','What did she write yesterday?','She|wrote|six letters','wrote','a book'],
 ['rice',2,'The cat slept on my potatoes yesterday. All night.','I want four new ones, and two onions.',{potato:4,onion:2},{},'The cat likes your stall. Be careful.','Where did the cat sleep?','It|slept|on his potatoes','slept','on his onions'],
 ['barber',2,"I cut my own hair yesterday. Don't look.",'Four oranges and a potato, please. And a hat.',{orange:4,potato:1},{},'You looked. Everybody looks.','What did he cut yesterday?','He|cut|his hair','cut','an orange'],
 ['tea',2,'I drank all my tea yesterday. My customers only watched.','Three pears and two onions today. No more tea.',{pear:3,onion:2},{},'All right. One small cup.','What did he drink yesterday?','He|drank|all his tea','drank','all his soup'],
 ['kid2',2,'My mum said onions. Yesterday I bought a kite.',"Today it's three onions and a cabbage. No kite. ...No kite.",{onion:3,cabbage:1},{kb:1},'Goodbye, kites.','What did he buy yesterday?','He|bought|a kite','bought','an onion'],
 ['kid3',2,'Mister sat on our cabbages yesterday. Now they are flat.','Mum wants two cabbages. And a carrot, for him.',{cabbage:2,carrot:1},{},"He's sorry. That's his sorry face.",'What did the buffalo do?','He|sat|on the cabbages','sat','on the carrots'],
 ['chess',2,'My friend thought for two hours yesterday. I slept.','A pear for me. Five oranges for him. He thinks with oranges.',{pear:1,orange:5},{},'Quick, before he moves!','What did his friend do?','He|thought|for two hours','thought','for two minutes'],
 ['kid1',2,'I fell off my bicycle yesterday. The onions fell, too.','Four onions again, please. And two pears for my knee.',{onion:4,pear:2},{},'Look, no hands! ...Ow.','What happened yesterday?','He|fell|off his bicycle','fell','off his bed'],
 ['tao',2,'Yesterday I found a stone in my potatoes. YOUR potatoes.','Five potatoes and three carrots. No stones.',{potato:5,carrot:3},{},'I am going to look at every one.','What did she find yesterday?','She|found|a stone','found','a carrot'],
 ['film',2,"The wind took my hat yesterday. It's in a tree.",'Two oranges and a blue kite. I want my hat back.',{orange:2,kb:1},{},'I have a plan. It is not a good plan.','What did the wind take?','It|took|his hat','took','his kite'],
 ['fang',2,'A boy fell yesterday. He held his orange all the way down.','Two oranges for him. Three carrots for me.',{orange:2,carrot:3},{orange:1},'He is fine. The orange is fine, too.','What did the boy hold?','He|held|his orange','held','his knee'],
 ['pedlar',2,'I saw a blue kite over the town yesterday.',"I don't want blue. Give me a white one and two pears.",{kw:1,pear:2},{kb:1},'White, like a small cloud with a string.','What did he see over the town?','He|saw|a blue kite','saw','a white kite'],
 ['kid3',2,'Mister ate an orange kite yesterday. He liked the tail.',"A white kite, please. And a carrot. The carrot is his.",{kw:1,carrot:1},{ko:1},'No, Mister. That one is NOT food.','What did the buffalo eat?','He|ate|an orange kite','ate','a white kite'],
 ['kid1',2,'I bought a blue kite last week. I ran with it all day.','My sister wants the orange one. And two pears.',{ko:1,pear:2},{kb:1},"She's faster. ...No, she isn't.",'What did he do all day?','He|ran|with his kite','ran','with his sister'],

 ['tao',3,"I didn't buy onions yesterday. I bought too many carrots.",'Four onions and a cabbage. No carrots today!',{onion:4,cabbage:1},{carrot:3},'Carrot soup, carrot rice, carrot tea. Never again.','What did she buy yesterday?','She|bought|too many carrots','bought','too many onions'],
 ['noodle',3,'Yesterday I said six cabbages. The kite man heard three.','Today I want the other three. And two carrots.',{cabbage:3,carrot:2},{cabbage:6},'Three and three. Finally, six!','What did my husband hear?','He|heard|three cabbages','heard','six cabbages'],
 ['fang',3,'I brought six oranges yesterday and gave them all away.','Two today, please. And a pear and four potatoes.',{orange:2,pear:1,potato:4},{orange:6},'These potatoes are mine. I am going to be strong.','What did she do with the oranges?','She|gave|them|all away','gave','all back'],
 ['egg',3,'My hen ran away yesterday. She was in your cabbages.','I want that cabbage. And three carrots and a potato.',{cabbage:1,carrot:3,potato:1},{},'Sorry about the hen. She loves your stall.','Where did the hen go?','She|ran|into the cabbages','ran','into the clinic'],
 ['chen',3,'We went up the hill yesterday. The children ate everything.','Six oranges, five pears and an onion. The onion is mine.',{orange:6,pear:5,onion:1},{},'Nobody takes a teacher\'s onion.','What did the children eat?','They|ate|everything','ate','an onion'],
 ['pedlar',3,'Yesterday I paid for four pears. I got three.','Give me that one pear. And two onions and three potatoes.',{pear:1,onion:2,potato:3},{pear:4},'The kite man counted. I am not angry.','How many pears did he get?','He|got|three pears','got','four pears'],
 ['photo',3,"I met two hens yesterday. They didn't want a photo.",'Cabbages sit still. Two, please, and a pear and two onions.',{cabbage:2,pear:1,onion:2},{},'Everybody look at me! Not you, onion.','What did he meet yesterday?','He|met|two hens','met','two cats'],
 ['film',3,"The film wasn't sad yesterday. I gave everybody an onion.","It's a love film tonight. Six onions, two pears, one orange.",{onion:6,pear:2,orange:1},{onion:1},'Tonight they are going to cry.','What did he give everybody?','He|gave|them|an onion','gave','an orange'],
 ['cond',3,'I was late for my own train yesterday. It waited.','Quick! Two pears, two oranges and two carrots!',{pear:2,orange:2,carrot:2},{},'Two, two and two. That is a good ticket.','What was he late for?','He|was|late|for the train','was','for lunch'],
 ['rice',3,'Yesterday the cat brought me a mouse. I said thank you.','Today I want soup. Four carrots, two potatoes and a cabbage.',{carrot:4,potato:2,cabbage:1},{},'No mouse in the soup. Good.','What did the cat bring him?','It|brought|him|a mouse','brought','a fish'],
 ['barber',3,'I sang all day yesterday. Only one man came in.',"I'm not singing now. One orange, three onions, two potatoes.",{orange:1,onion:3,potato:2},{},'La, la... Sorry. Goodbye!','What did he do yesterday?','He|sang|all day','sang','all night'],
 ['tea',3,'I told the kite man a joke yesterday. He wrote it down.',"Now it's his joke. Three oranges, a pear and two carrots.",{orange:3,pear:1,carrot:2},{},'It was about a cabbage. You heard it nine times.','What did my husband write?','He|wrote|a joke','wrote','a letter'],
 ['chess',3,'I slept in my chair yesterday. My friend moved twice.',"I don't want pears. Two oranges and five potatoes.",{orange:2,potato:5},{pear:2},'Is my friend looking? Good. I am moving, too.','Where did he sleep yesterday?','He|slept|in his chair','slept','in his bed'],
 ['kid1',3,'Yesterday I bought six potatoes. I came home with two.','Mum wants the other four. And an onion and a cabbage.',{potato:4,onion:1,cabbage:1},{potato:2},'Today I walk.','How many potatoes came home?','Two potatoes|came|home','came',null],
 ['kid2',3,'My sister got the big pear yesterday. I got nothing.','Two pears for me. One carrot for her. And a cabbage for Mum.',{pear:2,carrot:1,cabbage:1},{},'She loves carrots. ...She hates carrots.','What did his sister get?','She|got|the big pear','got','nothing'],
 ['kid3',3,"Mister drank the tea man's tea yesterday. All of it.",'Three carrots for him. Three pears for the tea man.',{carrot:3,pear:3},{},"I said sorry. Mister didn't.",'What did the buffalo drink?','He|drank|the tea','drank','the soup'],
 ['post',3,'My sister wrote me a letter. She wants your pears.','Four pears for her, one for me, and two cabbages.',{pear:5,cabbage:2},{pear:4},'The stamp costs more than the pears. Oh well.','What did her sister write?','She|wrote|a letter','wrote','a book'],
 ['farmer',3,'I sold you six oranges on Monday. Then I felt sad.','I want one back. And two cabbages and three onions.',{orange:1,cabbage:2,onion:3},{orange:6},'Come home, little one.','What did he sell us on Monday?','He|sold|us|six oranges','sold','one orange']
];
/* what someone says when the basket is wrong */
const NO={was:['No, that was yesterday!','That was yesterday. And today?','No, no. Yesterday is over.'],num:['How many did I say?','Hm. Count again, please.',"That's not what I said."],thing:["I didn't ask for that.",'What is this? Not mine.','Nice. But not for me.'],yi:['One is missing!']};
/* what Mum says when the line is in the book */
const GOOD=['Good. It\'s in the book.','Hm. Right.','You were listening.','That\'s what I wrote, too.','Good eyes, miss.','My husband always says "a kite".','And you remembered. Good.','He was here all day. He knows nothing.'],WAIT=['Slowly, miss. Look. Like this.','I have it. Now you know.'],
 FORM=['Listen to the word, miss.','Hm. That word is wrong.'],FACT=['No. That isn\'t what happened.','Not in my book.'];
const GAGS=[[[DAD,'I was quiet for one hour yesterday.'],[MUM,'You were asleep.']],[[DAD,'I sold a kite!'],[MUM,'Who bought it?'],[DAD,'...I did.']],[[DAD,'Yesterday we had thirty potatoes. I counted nineteen.'],[MUM,'Then count with your eyes open.']],
 [[DAD,'He wanted a carrot. I showed him a kite.'],[MUM,'And?'],[DAD,'He bought a carrot.']],[[DAD,'I gave her one more orange. She smiled at me.'],[MUM,'Everybody smiles at a free orange.']],[[DAD,'My wife writes everything down. My jokes, too!'],[MUM,'Only the good one.']],
 [[DAD,'Who put an onion in my pocket?'],[MUM,'You did. On Tuesday.']],[[DAD,'This cabbage looks like my old teacher.'],[MUM,'You had a good teacher. You ran away.']],[[DAD,'Look, Miss! Three oranges in the air!'],[MUM,'And two on the floor.']],
 [[DAD,'Miss, you count like my wife.'],[MUM,'Good. One of us has to.']],[[DAD,'I sang to the pears this morning.'],[MUM,'I know. Nobody bought them.']],[[MUM,'You sold a cabbage for one coin?'],[DAD,'It was a small coin. It looked sad.']]];
const OPEN=[[[MUM,"You're here! Good. You give, and I count."],[DAD,'And I talk!']],[[DAD,'Look at that line, Miss! Everybody loves me.'],[MUM,'Everybody loves cabbage. Ready, miss?']],[[MUM,'You take the baskets, miss. I have the book.'],[DAD,'I have the jokes.']]];
const SPECIAL={16:[[MUM,'It is the moon festival. Everybody wants everything!'],[DAD,'I want a moon cake.']],27:[[MUM,'One more hour, miss. My side of the table.'],[DAD,'My side is more fun!']]};
const CLOSE=[[[MUM,'Every line is right, miss.'],[DAD,'My line, too?'],[MUM,'You drew a duck.']],[[DAD,'What did we sell today?'],[MUM,'Everything.'],[DAD,'And what did I sell?'],[MUM,'...One kite.']],[[MUM,"That's all of it. I counted."],[DAD,'I counted, too! I have a different number.']],
 [[DAD,'We sold it all! What is for dinner?'],[MUM,'We sold it all.'],[DAD,'...Oh.']],[[MUM,'Sit down for one minute, miss.'],[DAD,'I sat down yesterday. She counted that, too.']]];
const YISAY={take:['Mine!',"I'm not here.",'Dad said yes.'],back:['...Okay.','I only looked at it.'],ate:['It fell in my mouth.','It was good.']};
/* across the counter: Lao Yi's corner, the basket on its scale, the customer, the line behind */
const YX=226,BX=290,CX=352,QX=424;
const LINE={here:'Here you are.',late:'My money! I forgot! Sorry!',call:'Wait! Your money!',cook:"Lao Yi! That's not yours!"};

const need=(a,b)=>{const o={};for(const k in a)if(a[k]>(b[k]||0))o[k]=a[k]-(b[k]||0);return o;};
const same=(a,b)=>Object.keys(need(a,b)).length===0&&Object.keys(need(b,a)).length===0;

MiniGames.titles.stallday='Stall Day';
MiniGames.register('stallday',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:MUM,capX:372,clock:[0,25,22,21],cfg:{warm:1,rush:8},minWords:1,maxWords:20,title:'STALL DAY',
  card:{who:'kh-mum',face:'assets/characters/face-kh-mum.png',host:'Mum',goal:'Yesterday they bought that. What do they want today?'}};
 const used=[];
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.day=opts&&+opts.day||ctx&&+ctx.day||0;return ['bought','yesterday','cabbage','orange'].map(K.entry);};
 /* ---------- who comes today, and what Mum is going to ask ---------- */
 g.deal=function(){const lv=this.level,n=lv===1?5:6,out=[],seen={};let late=lv===1&&this.day>=16;
  const take=(L0,f)=>{let a=REQ.filter(r=>r[1]===L0&&!seen[r[0]]&&used.indexOf(r)<0&&(!f||f(r)));if(!a.length)a=REQ.filter(r=>r[1]===L0&&!seen[r[0]]&&(!f||f(r)));if(!a.length)return;const r=pick(a);seen[r[0]]=1;used.push(r);if(used.length>REQ.length*0.7)used.splice(0,8);out.push(r);};
  const fruit=r=>r[4].orange>1||r[4].pear>1,kite=r=>KITES.some(k=>r[4][k]);
  take(lv===3?2:1,r=>!kite(r)&&Object.keys(r[4]).length===(lv===3?2:1)&&r[4][Object.keys(r[4])[0]]<=3);take(lv,fruit);take(lv,lv<3&&kite);for(let i=0;out.length<n&&i<20;i++)take(late&&out.length===n-1?2:lv);
  const rest=shuffle(out.slice(1));return [out[0]].concat(rest).slice(0,n);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);this.A=new K.Answer(rt);const lv=this.level,reqs=this.deal(),n=reqs.length;
  /* Mum asks about the basket, about the story, and about what happened at the counter */
  const kinds=['today'].concat(shuffle(['story','story','pay','drop'].concat(lv>1?['today']:[]))).slice(0,n);const yi=reqs.findIndex((r,i)=>i>0&&(r[4].orange>1||r[4].pear>1));if(yi>0)kinds[yi]='yi';
  this.cust=reqs.map((r,i)=>({r,i,who:WHO[r[0]],kind:kinds[i]||'story',paid:!(kinds[i]==='pay'&&Math.random()<0.62),x:690+i*26,y:0,k:1,row:1,d:0,hop:0,in:0}));
  const list=[];this.cust.forEach((c,i)=>{const k=Object.keys(c.r[4])[0];list.push({c,job:'pack',phase:i===0?'warm':'rush',demo:!i&&rt.watch&&rt.round===1||undefined,word:K.entry(GOODS[k][2])});list.push({c,job:'book',phase:i===0?'warm':'rush',word:K.entry('bought')});});
  if(!list[0].demo)delete list[0].demo;rt.dir.q=list;rt.dir.finale=true;
  this.ph='open';this.script=null;this.talk=null;this.cur=-1;this.c=null;this.w=0;this.bag={};this.fly=[];this.coins=[];this.stack=[];this.book=[];this.wob={};this.hop={};this.glow=0;this.bad=0;this.act=0;this.gone=[];this.yi=null;this.typed=0;this.hide=0;this.tin=0;this.gags=shuffle(GAGS);this.bb={x:0,k:0};this.good=shuffle(GOOD);this.drops=[];this.pages=false;this.slid=0;
  const inLine=this.cust.map(c=>c.who[1]);this.walkers=shuffle(['kh-barber','kh-post','kh-kid2','kh-tao','kh-cond','kh-egg','kh-pedlar','kh-rice'].filter(k=>inLine.indexOf(k)<0)).slice(0,3);this.pass=null;this.passT=2.5;
  const sheets=[...new Set(inLine.concat('kh-mum','kh-dad','kh-yi',this.walkers))];S.preload(sheets.reduce((a,k)=>a.concat(S.hostPics(k)),[BG,W+'prop-kh-basket.png',W+'prop-kh-crate-empty.png',W+'prop-kh-cashtin.png']).concat(CRATES.map(S.card)));
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.script&&this.ph==='open'&&this.cur<0)this.start();};
 g.start=function(){this.lines(SPECIAL[this.day]||pick(OPEN),()=>this.come());};
 g.onView=function(v){const fl=Math.round(v.H-v.bot),low=v.H<350;this.rb={x:8,y:fl-47,w:624,h:43};this.ex=low?0:Math.round(clamp((v.H-360)*0.55,0,64));this.G=low?Math.min(175,this.rb.y-71):Math.min(240+this.ex,this.rb.y-73);this.low=low;
  this.cz=this.G+25;this.kh=low?35:16+this.G-240;const h=Math.min(150,Math.max(126,Math.round((this.rb.y-44)*0.55)));this.A.box({x:104,y:this.rb.y-h-12,w:432,h});};

 /* ---------- lines, one after the other; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.slice(),done};this.line();};
 g.line=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done&&q.done();return;}this.talk={who:l[0],s:l[1],name:l[2],t:0,len:(0.8+l[1].length*0.046)/clamp(this.rt.speed(),0.85,1.35)};this.hop[l[0]]=0.35;S.speak(this.rt,[[l[0]==='her'?'nar':l[0],l[1]]]);};
 g.near=function(){const d=this.rt.dir;d.q=d.q.filter(t=>t.phase!=='again');return d.q[0];};

 /* ---------- a customer ---------- */
 g.come=function(){if(this.rt.ending)return;this.cur++;const c=this.cust[this.cur];if(!c){this.close();return;}this.c=c;this.ph='come';this.w=0;this.bag={};this.stack=[];this.slid=0;this.bad=0;this.yiDone=c.kind!=='yi';this.sneakAt=0;this.took=null;this.ate=null;};
 g.tell=function(){const c=this.c,r=c.r;this.ph='tell';this.typed=0;this.talk=null;this.hide=0;c.talk=1;S.speak(this.rt,[[c.who[0],r[2]],[c.who[0],r[3]]]);};
 g.ask=function(){const rt=this.rt,t=rt.nextTurn();if(!t)return;this.ph='pack';this.act=0;this.w=0;this.c.talk=0;const n=Object.values(this.c.r[4]).reduce((a,b)=>a+b,0);S.moreTime(t,0.75+n*0.055);if(this.level===3&&!t.demo)this.hide=2.2+(this.c.r[2].length+this.c.r[3].length)*0.03;};
 g.has=function(k){return this.bag[k]||0;};
 g.put=function(k){const rt=this.rt,p=this.src(k),n=this.stack.length+this.fly.filter(f=>f.to==='bag').length;if(n>=16){rt.slip();return;}
  this.fly.push({k,x:p.x,y:p.y,x0:p.x,y0:p.y,t:0,d:0.3/clamp(rt.speed(),0.8,1.5),to:'bag'});this.bag[k]=this.has(k)+1;this.wob[k]=0.3;Sound.tone(440*Math.pow(1.0595,Math.min(14,n*2)),0.07,'triangle',0.07);};
 g.back=function(k,quiet){let i=-1;for(let j=this.stack.length-1;j>=0;j--)if(!k||this.stack[j].k===k){i=j;break;}if(i<0)return false;const q=this.stack.splice(i,1)[0],p=this.src(q.k);this.bag[q.k]--;if(!this.bag[q.k])delete this.bag[q.k];this.fly.push({k:q.k,x:BX+q.x,y:this.G-26+q.y,x0:BX+q.x,y0:this.G-26+q.y,x1:p.x,y1:p.y,t:0,d:0.32,to:'crate'});if(!quiet)Sound.tone(330,0.07,'triangle',0.06,240);return true;};
 g.src=function(k){const i=CRATES.indexOf(k);if(i>=0)return {x:this.cx(i)+34,y:this.cz+8};const j=KITES.indexOf(k);return {x:KX[j]+26,y:this.kh+30};};
 g.cx=i=>98+i*76;
 g.give=function(){
  const rt=this.rt,t=rt.turn,c=this.c,want=c.r[4],old=c.r[5],bag=this.bag;if(this.ph!=='pack'||!t||t.done)return;if(this.fly.some(f=>f.to==='bag')||this.sneakAt>0){this.wantGive=true;return;}this.wantGive=false;
  if(same(bag,want)){rt.fxRight(BX,this.G+4);if(!t.demo&&!t.missed)for(const k in want){rt.test(GOODS[k][2],true);if(want[k]>1)rt.test(NUM[want[k]],true);}rt.endTurn(t);if(t.demo)rt.combo=0;this.happy();return;}
  /* Lao Yi has one, or ate one: not her mistake */
  const held=this.yi&&this.yi.has?this.yi.k:null,thief=held||this.ate;if(thief&&same(Object.assign({},bag,{[thief]:this.has(thief)+1}),want)){rt.slip();if(!held)this.ate=null;this.slid=0.3;Sound.boing();S.toast(this,NO.yi[0],2.2);S.speak(rt,[[c.who[0],NO.yi[0]]]);return;}
  this.bad++;const miss=need(want,bag),more=need(bag,want),was=Object.keys(old).length&&Object.keys(bag).some(k=>old[k]&&(bag[k]===old[k]&&want[k]!==old[k])),thing=Object.keys(more).some(k=>!want[k]);
  const s=pick(was?NO.was:thing?NO.thing:NO.num);rt.fxWrong(BX,this.G);rt.markMiss(t);if(!t.demo)for(const k of Object.keys(miss).concat(Object.keys(more)))if(want[k]){rt.test(GOODS[k][2],true);rt.test(NUM[want[k]],false);}else if(CRATES.indexOf(k)>=0)rt.test(GOODS[k][2],false);
  c.hop=0.4;c.shake=0.6;if(rt.failed)return;S.toast(this,s,2.6);S.speak(rt,[[c.who[0],s]]);for(const k in more)for(let i=0;i<more[k];i++)this.back(k,true);this.glow=2.2;this.hide=this.level===3?4:0;};
 g.happy=function(late){const c=this.c;this.ph='thanks';this.talk=null;this.slid=0;this.handed={stack:this.stack,t:0};this.stack=[];this.bag={};c.talk=1;c.hop=0.4;
  this.lines((late?[[MUM,pick(WAIT)]]:[]).concat([[c.who[0],c.r[6],c.who[2]]]),()=>this.pay());};
 g.pay=function(){const c=this.c;this.ph='pay';this.w=0;c.talk=0;c.out=0.01;c.withBag=this.handed;this.handed=null;this.gone.push(c);if(c.paid)this.toss(3);
  if(c.kind==='drop'){const k=Object.keys(c.r[4]).find(k=>CRATES.indexOf(k)>=0)||'orange';c.drop=k;}};
 g.toss=function(n){for(let i=0;i<n;i++)this.coins.push({x:320-i*8,y:this.G-40,tx:176+i*26+Math.random()*8,ty:this.G+4+(i%2)*7,t:-i*0.09,s:0});};
 g.sweep=function(x,y,all){let hit=false;for(const q of this.coins)if(!q.in&&q.t>0.5&&(all||Math.hypot(q.x-x,q.y-y)<24)){q.in=0.01;q.x0=q.x;q.y0=q.y;hit=true;}return hit;};

 /* ---------- Mum's book ---------- */
 g.after=function(){const c=this.c;if(this.rt.ending)return;/* a joke now and then, never two customers in a row */
  if((c.i===1||c.i===3||c.i===4&&this.level>1)&&this.gags.length&&!c.told){c.told=1;this.ph='gag';this.lines(this.gags.shift(),()=>this.write());}else this.write();};
 g.quiz=function(c){/* {q, right, alts, verb, wrongFact: a last piece, short: [answers]} */
  const r=c.r,he=c.who[3],He=cap(he),lv=this.level;
  if(c.kind==='pay'){const y=c.paid,nm=c.who[2].replace(/^(Noodle|Film|Chess|Orange|Post)/,m=>'The '+m.toLowerCase()).replace(/^Photographer/,'The photographer').replace(/^A /,'The ');return {note:nm+(y?' paid.':" didn't pay."),q:'Did '+he+' pay?',right:y?['Yes,',he,'did']:['No,',he,"didn't"],verb:y?'did':'didnt',short:y?["No, "+he+" didn't.",'Yes, '+he+' does.','Yes, '+he+' did paid.']:['Yes, '+he+' did.',"No, "+he+" doesn't.","No, "+he+" didn't paid."],odd:y?["didn't",'does','No,']:['did',"doesn't",'Yes,']};}
  if(c.kind==='drop'&&c.drop)return {q:'What did '+he+' drop?',right:[He,'dropped',GOODS[c.drop][0]],verb:'dropped',bad:GOODS[pick(CRATES.filter(k=>!r[4][k]))][0]};
  if(c.kind==='yi'&&this.took){const k=GOODS[this.took][0].split(' ').pop(),e=this.eaten;return {q:'Who '+(e?'ate':'took')+' the '+k+'?',right:['Lao Yi',e?'ate':'took','the '+k],verb:e?'ate':'took',bad1:['Your husband',0]};}
  if(c.kind==='story'||c.kind==='yi'||c.kind==='drop'){return {q:r[7],right:r[8].split('|'),verb:r[9],bad:r[10]};}
  const ks=Object.keys(r[4]);if(ks.length>2||(lv===1&&ks.length>1)){const k=pick(ks.filter(k=>r[4][k]>1&&CRATES.indexOf(k)>=0))||ks[0],n=r[4][k];if(n>1&&CRATES.indexOf(k)>=0)return {q:'How many '+GOODS[k][1]+' did '+he+' buy today?',right:[He,'bought',some(k,n)],verb:'bought',bad:some(k,r[5][k]&&r[5][k]!==n?r[5][k]:n===6?4:n+1)};}
  const p=ks.slice(0,2).map(k=>some(k,r[4][k])),k0=ks[0],o=r[5][k0]&&r[5][k0]!==r[4][k0]?r[5][k0]:r[4][k0]===6?4:r[4][k0]+1,other=Object.keys(r[5]).find(k=>!r[4][k]),bad=other?some(other,r[5][other]):some(k0,o);
  if(p.length===1)return {q:'What did '+he+' buy today?',right:[He,'bought',p[0]],verb:'bought',bad};
  return {q:'What did '+he+' buy today?',right:[He,'bought',p[0],'and',p[1]],alts:[[He,'bought',p[0],'and',p[1]],[He,'bought',p[1],'and',p[0]]],verb:'bought',bad,badAt:2};};
 g.write=function(){
  const rt=this.rt,c=this.c,q=this.near();if(rt.ending)return;if(!q||q.job!=='book'){this.come();return;}const z=this.quiz(c),V=K.V[z.verb],lv=this.level,right=z.right.slice();q.word=K.entry(V[3]);
  const swap=(i,s)=>{const a=right.slice();a[i]=s;return K.said(a);},vi=right.findIndex(s=>s.replace(/,$/,'')===V[1]),last=z.badAt||right.length-1;let mode=lv===1?'pick':'tiles',wrong=[],odd=[],alts=z.alts;
  if(z.short){mode='pick';wrong=z.short.slice(0,lv===1?2:3);if(lv===3){mode='tiles';odd=z.odd;}}
  else if(mode==='pick'){wrong=[swap(vi,V[2][0])];if(z.bad)wrong.push(swap(last,z.bad));else if(z.bad1)wrong.push(swap(z.bad1[1],z.bad1[0]));else wrong.push(swap(vi,V[2][1]));}
  else{odd=[V[2][0]];if(lv===3)odd.push(V[2][1]);if(z.bad)odd.push(z.bad);else if(z.bad1)odd.push(z.bad1[0]);if(lv===3){const cut=a=>[].concat(...a.map(s=>s==='Lao Yi'?[s]:s.split(' ')));z.right=cut(right);alts=(z.alts||[right]).map(cut);const words=z.right;odd=odd.map(s=>s==='Your husband'?s:s.split(' ').find(w=>words.indexOf(w)<0&&w!=='a'&&w!=='an')).filter(Boolean);odd=[...new Set(odd)];}}
  const t=rt.nextTurn();if(!t)return;if(mode==='tiles')S.moreTime(t,lv===3?1.25:1.1);else S.moreTime(t,0.8);
  this.ph='book';this.act=0;this.bad=0;this.qz=z;this.talk={who:MUM,s:z.q,t:0,len:99};this.hop[MUM]=0.35;S.speak(rt,[[MUM,z.q]]);K.noise(0.25,1500,0.05);
  this.A.open({who:MUM,q:z.q,right:z.right,alts,verb:z.verb,mode,wrong,odd,skin:'book'});};
 g.answer=function(id){const rt=this.rt,t=rt.turn,a=this.A.pick(id);if(!a)return;
  if(a.ok){rt.fxRight(a.x,a.y+20);rt.endTurn(t);this.wrote(pick([0,1])?this.good.pop()||GOOD[0]:null);return;}
  rt.fxWrong(a.x,a.y+20);rt.markMiss(t);this.bad++;if(rt.failed)return;if(a.kind!=='fact')this.A.pair={v:this.qz.verb,t:3.4};const s=pick(a.kind==='fact'?FACT:FORM);S.toast(this,s,2.2);S.speak(rt,[[MUM,s]]);};
 g.wrote=function(s){this.ph='wrote';this.w=1.5+(s?s.length*0.03:0);this.book.push(this.qz.note||this.A.text);if(s){this.talk={who:MUM,s,t:0,len:9};this.hop[MUM]=0.35;S.speak(this.rt,[[MUM,s]]);}else this.talk=null;};
 g.next=function(){const c=this.c;this.A.close();this.talk=null;if(!c.paid&&!c.sorry){c.sorry=1;this.ph='gag';this.lines([[DAD,LINE.call],[c.who[0],LINE.late,c.who[2]]],()=>{this.sweep(0,0,true);this.come();});this.toss(3);return;}this.come();};
 g.close=function(){if(this.pages)return;this.pages=true;this.ph='close';this.w=0;this.c=null;this.lines([this.day===27?[[MUM,'You never gave back the wrong change, miss.'],[DAD,'I gave back a kite once.']]:pick(CLOSE)][0],()=>{this.ph='end';this.w=1.3;});};

 /* ---------- Lao Yi ---------- */
 g.sneak=function(){if(this.yi||this.yiDone||this.rt.turn.demo)return;const k=['orange','pear'].find(k=>this.stack.filter(q=>q.k===k).length>1);if(!k)return;this.yiDone=true;this.yi={k,t:0,st:'up',say:null};};
 g.yiStep=function(dt){const y=this.yi,rt=this.rt;if(!y)return;y.t+=dt*(y.st==='up'?clamp(rt.speed(),0.85,1.3):1);
  if(y.st==='up'&&y.t>0.45&&!y.has){let i=-1;for(let j=this.stack.length-1;j>=0;j--)if(this.stack[j].k===y.k){i=j;break;}if(i<0){y.st='down';y.t=0;return;}this.stack.splice(i,1);this.bag[y.k]--;if(!this.bag[y.k])delete this.bag[y.k];y.has=1;this.took=y.k;this.eaten=false;Sound.boing();S.toast(this,pick(YISAY.take),1.5);this.toastWho='yi';}
  if(y.st==='up'&&y.t>2.5){y.st='eat';y.t=0;this.ate=y.k;this.eaten=true;Sound.tone(180,0.06,'square',0.05);Sound.tone(150,0.06,'square',0.05,null,0.12);S.toast(this,pick(YISAY.ate),1.6);this.toastWho='yi';}
  if((y.st==='eat'&&y.t>1.1)||(y.st==='back'&&y.t>0.6)){y.st='down';y.t=0;}if(y.st==='down'&&y.t>0.35)this.yi=null;};
 g.shoo=function(){const y=this.yi;if(!y||y.st!=='up')return;if(y.has){this.fly.push({k:y.k,x:YX,y:this.G-26,x0:YX,y0:this.G-26,t:0,d:0.3,to:'bag'});this.bag[y.k]=this.has(y.k)+1;S.toast(this,pick(YISAY.back),1.2);this.toastWho='yi';}y.st='back';y.t=0;y.has=0;Sound.pop();};

 /* ---------- hint, ear, no time left ---------- */
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!t||t.done)return;if(this.ph==='pack'){rt.hint();this.glow=5;if(this.level===3)this.hide=5;}else if(this.ph==='book'){rt.hint();this.A.pair={v:this.qz.verb,t:4};this.A.glow=0;}};
 g.onHear=function(){const rt=this.rt,c=this.c;if(this.ph==='pack'||this.ph==='tell'){if(this.level===3)this.hide=3.4;S.speak(rt,[[c.who[0],c.r[2]],[c.who[0],c.r[3]]],true);}else if(this.ph==='book')S.speak(rt,[[MUM,this.qz.q]],true);else if(this.talk)S.speak(rt,[[this.talk.who,this.talk.s]],true);};
 g.onTimeUp=function(t){const rt=this.rt;rt.endTurn(t);if(rt.failed)return;if(this.fin.busy())this.fin.stop();
  if(t.job==='pack'){const want=t.c.r[4];this.fly=this.fly.filter(f=>f.to!=='bag');this.stack=[];this.bag={};this.yi=null;for(const k in want)for(let i=0;i<want[k];i++)this.put(k);this.ph='help';this.w=1.1;}
  else{this.A.finish(true);this.A.text=K.said(this.qz.right);this.wrote(WAIT[1]);}};

 /* ---------- her finger ---------- */
 g.live=function(){const t=this.rt.turn;return (this.ph==='pack'||this.ph==='book')&&!!t&&!t.done&&!this.rt.ending;};
 g.giveBox=function(){return {x:446,y:this.G-15,w:112,h:31};};
 g.targets=function(){
  if(!this.live())return [];if(this.ph==='book')return this.A.targets();const o=CRATES.map((k,i)=>({id:'g-'+k,x:this.cx(i),y:this.cz-9,w:68,h:Math.min(62,this.rb.y-this.cz+3)}));KITES.forEach((k,i)=>o.push({id:'g-'+k,x:KX[i]-2,y:Math.max(this.kh,38),w:56,h:this.kh+76-Math.max(this.kh,38)}));
  if(this.stack.length){o.push({id:'bag',x:BX-30,y:this.G-50,w:60,h:66});const b=this.giveBox();o.push({id:'give',x:b.x,y:b.y,w:b.w,h:b.h});}if(this.yi&&this.yi.st==='up')o.push({id:'yi',x:YX-36,y:this.G-66,w:69,h:70});return o;};
 g.pick=function(id){if(!this.live())return;if(this.ph==='book'){this.answer(id);return;}if(id==='yi'){this.shoo();return;}if(id==='bag'){this.back();return;}if(id==='give'){this.give();return;}const k=id.slice(2);this.put(k);};
 g.onDown=function(x,y){if(this.sweep(x,y)){this.brush=true;return true;}
  if(this.live()){const t=this.rt.targetAt(x,y);if(t){this.pick(t.id);return true;}this.brush=true;return true;}
  if(this.script&&this.talk&&this.talk.t>0.35){this.talk.t=99;this.rt.talkT=0;return true;}if(this.ph==='tell'){this.typed=999;this.rt.talkT=0;return true;}if(this.ph==='wrote'&&this.A.ink>8){this.w=0;return true;}this.brush=true;return true;};
 g.onMove=function(x,y){if(this.brush)this.sweep(x,y);};g.onUp=function(){this.brush=false;};
 g.onAct=function(){if(this.live())return;this.onDown(-99,-99);this.brush=false;};

 /* ================= time ================= */
 const go=(c,x,y,k,sp,dt)=>{const dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy);c.moving=d>1.5;if(!c.moving){c.x=x;c.y=y;c.k=k;return true;}const s=Math.min(d,sp*dt),f=s/d;c.x+=dx*f;c.y+=dy*f;c.k+=(k-c.k)*f;c.d+=s;c.row=Math.abs(dx)>Math.abs(dy)*0.6?(dx<0?1:2):(dy<0?3:0);return false;};
 g.update=function(dt){
  const rt=this.rt,sp=clamp(rt.speed(),0.85,1.6),D=rt.dir;if(D.q.some(t=>t.phase==='again'))D.q=D.q.filter(t=>t.phase!=='again');
  this.w-=dt;for(const o of[this.hop,this.wob])for(const k in o)if(o[k]>0)o[k]-=dt;if(this.glow>0)this.glow-=dt;if(this.hide>0&&this.ph==='pack')this.hide-=dt;if(this.slid>0)this.slid-=dt;if(this.tin>0)this.tin-=dt;S.toastStep(this,dt);this.A.step(dt);if(this.handed)this.handed.t+=dt;
  if(this.sneakAt>0&&(this.sneakAt-=dt)<=0&&this.ph==='pack')this.sneak();if(this.ph==='pack')this.yiStep(dt);else if(this.yi){this.yi.t+=dt;if(this.yi.st!=='down'){this.yi.st='down';this.yi.t=0;}else if(this.yi.t>0.35)this.yi=null;}
  /* the line at the counter grows as the hour goes on */
  const G=this.G,sy=G-27,see=Math.min(3,1+Math.floor(Math.max(0,this.cur)*0.8));this.cust.forEach((c,i)=>{if(c.hop>0)c.hop-=dt;if(c.shake>0)c.shake-=dt;const up=c.who[4]||0;if(c.out){return;}const n=i-Math.max(0,this.cur);if(n<0)return;if(c.y===0)c.y=sy;
   if(n===0&&this.cur>=0)c.here=go(c,CX,G+38-up,2,250*sp,dt);else{const m=this.cur<0?n:n-1;if(m<see)go(c,QX+m*50,G+15-up*0.7,1.5,170*sp,dt);else go(c,690+n*26,sy,1,170,dt);}if(!c.moving){c.row=0;c.idle=(c.idle||Math.random()*5)+dt;if(n>0&&c.idle%5<0.02)c.hop=0.3;}});
  for(const c of this.gone){c.out+=dt;const st=c.leg||0;if(!st){if(go(c,190,G+2,1.5,190*sp,dt))c.leg=1;}else if(st===1&&go(c,150,sy,1,150*sp,dt))c.leg=2;else if(st===2)go(c,-60,sy,1,120*sp,dt);
   if(c.drop&&!c.fell&&c.out>0.75){c.fell=1;this.drops.push({k:c.drop,x:c.x+14,y:c.y-40,vy:-60,vx:46,g:sy+4,t:0});if(c.withBag)c.withBag.stack=c.withBag.stack.filter((q,i,a)=>i!==a.findIndex(p=>p.k===c.drop));Sound.tone(300,0.12,'sine',0.08,120);}}
  this.gone=this.gone.filter(c=>c.x>-50);for(const d of this.drops){d.t+=dt;d.vy+=420*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>d.g){d.y=d.g;d.vy*=-0.45;d.vx*=0.7;if(Math.abs(d.vy)>20)Sound.tone(200,0.05,'triangle',0.05,120);}}this.drops=this.drops.filter(d=>d.t<9);
  for(const f of this.fly){f.t+=dt;if(f.t>=f.d){f.done=true;if(f.to==='bag'){const n=this.stack.length,row=Math.floor(n/4);this.stack.push({k:f.k,x:-17+(n%4)*11+(row%2?5:0),y:-row*8});this.slid=0.12;if(this.c&&!this.yiDone&&(f.k==='orange'||f.k==='pear')&&this.stack.filter(q=>q.k===f.k).length>1&&!(this.sneakAt>0))this.sneakAt=0.15;}}}this.fly=this.fly.filter(f=>!f.done);if(this.wantGive&&!this.fly.some(f=>f.to==='bag')&&!(this.sneakAt>0)){this.wantGive=false;if(!(this.yi&&this.yi.has))this.give();}
  for(const q of this.coins){q.t+=dt;if(q.in){q.in+=dt*3.4;if(q.in>=1){q.done=true;this.tin=0.25;Sound.coin();}}else if(q.t>0){const k=Math.min(1,q.t/0.45);q.x=mix(330,q.tx,k);q.y=mix(this.G-44,q.ty,k)-Math.sin(k*3.14)*22;if(k>=1&&!q.hit){q.hit=1;Sound.tone(1500,0.04,'square',0.02);}if(q.t>2.1){q.in=0.01;q.x0=q.x;q.y0=q.y;}}}this.coins=this.coins.filter(q=>!q.done);
  /* somebody always has somewhere to go */if(this.pass){const p=this.pass;p.x+=p.v*dt;p.d+=Math.abs(p.v)*dt;if(p.x<-60||p.x>700)this.pass=null;}else if((this.passT=(this.passT==null?2.5:this.passT)-dt)<=0&&this.walkers.length){const id=this.walkers[(this.passN=(this.passN|0)+1)%this.walkers.length],r=Math.random()<0.5;this.passT=5+Math.random()*7;this.pass={id,x:r?-50:690,v:(r?1:-1)*(34+Math.random()*16),d:0};}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();}
  if(this.ph==='come'){if(this.c.here&&!rt.ending)this.tell();}
  else if(this.ph==='tell'){this.typed+=dt*38*Math.min(1.5,sp);if(this.typed>=this.c.r[2].length+this.c.r[3].length+6)this.ask();}
  else if(this.ph==='help'){if(this.w<=0&&!this.fly.length)this.happy(true);}
  else if(this.ph==='pay'){if(this.w<=-1.25/sp&&!rt.ending)this.after();}
  else if(this.ph==='wrote'){if(this.w<=0&&!(rt.talkT>0)&&!rt.ending)this.next();}
  else if(this.ph==='end'){if(this.w<=0)rt.endRound();}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: a finger that does what she would do */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0||this.wantGive)return;this.act+=dt;const slip=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;let b=null;
  if(this.ph==='book'){if(this.act<0.5)return;const q=this.A.next(slip);b=q&&(q.used?q.bx&&{x:q.bx.x,y:q.bx.y,w:q.bx.w,h:q.bx.h}:q);}
  else{if(this.act<(rt.turn.demo?0.28:0.12))return;const ts=this.targets(),by=id=>ts.find(q=>q.id===id),want=this.c.r[4],more=need(this.bag,want),miss=Object.keys(need(want,this.bag))[0];
   if(this.yi&&this.yi.st==='up'&&this.yi.has)b=by('yi');else if(slip&&this.stack.length)b=by('give');else if(slip)b=by('g-'+pick(CRATES));else if(Object.keys(more).length&&this.stack.length)b=by('bag');else if(miss)b=by('g-'+miss);else if(!this.fly.length)b=by('give');}
  this.act=0;if(b)f.go([[b.x+b.w/2,b.y+b.h/2+2,0.05]],null,rt.turn.demo?430:900);};

 /* ================= the picture ================= */
 const KX=[29,91,554],KSRC=[[28,14],[90,14],[553,14]];
 g.countPic=(c,x,y)=>{const im=pic(W+'prop-kh-basket.png');if(im){c.imageSmoothingEnabled=false;c.drawImage(im,x-2,y-1,20,21);}};
 /* the street from inside the stall (bg-kh-stall.png): the top of the counter is row 240 of the painting. On a phone the top is cut and her kites hang lower */
 g.scene=function(){
  const v=this.rt.vw,im=pic(BG),key=[v.W,v.H,v.S,this.G,im?1:0].join();if(this.sc&&this.sc.key===key)return this.sc.cv;
  const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d'),dy=this.G-240,X0=-Math.ceil(v.l)-2,wide=Math.ceil(v.W)+4;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);q.imageSmoothingEnabled=false;R(q,X0,0,wide,v.H+4,'#87a5bd');
  if(im){const put=(x,f)=>{q.save();q.translate(x+(f?640:0),dy);q.scale(f?-1:1,1);q.drawImage(im,0,0);for(let y=360;y+dy<v.H;y+=60)q.drawImage(im,0,290,640,60,0,y,640,60);q.restore();};put(0,0);if(v.l>0)put(-640,1);if(v.r>0)put(640,1);}
  if(dy>0||this.low){/* the cloth roof of the stall; on a phone only its edge */const hh=dy>0?dy+4:9;for(let x=X0-(X0%40)-40,i=0;x<X0+wide+40;x+=40,i++){const a=i%2?'#e9e2cc':'#5f86ab',b=i%2?'#cfc6aa':'#48698c';R(q,x,0,40,hh,a);if(dy>0)R(q,x,dy-8,40,5,b);q.fillStyle=a;q.beginPath();q.arc(x+20,hh,20,0,Math.PI);q.fill();q.strokeStyle='#2e1a10';q.lineWidth=1.5;q.beginPath();q.arc(x+20,hh,20,0,Math.PI);q.stroke();}}
  /* the space under the counter, where her crates stand, is a little darker */q.globalAlpha=0.22;R(q,X0,this.G+27,wide,v.H,'#1d2c40');q.globalAlpha=1;
  this.sc={key,cv};return cv;};
 /* one of the painted kites on its string, cut out of the painting itself, so she sells the kites that hang there */
 g.kite=function(c,j,x,y,k,sway){const im=pic(BG);if(!im)return;const [sx,sy]=KSRC[j],Q=k||1;c.save();c.translate(x+27*Q,y);if(sway)c.rotate(sway);c.scale(Q,Q);c.translate(-27,0);c.beginPath();for(const [px,py] of[[20,2],[34,2],[35,9],[44,18],[55,31],[55,34],[30,78],[24,78],[1,34],[1,30],[11,18],[19,9]])c.lineTo(px,py);c.closePath();c.clip();c.drawImage(im,sx,sy,56,80,0,0,56,80);c.restore();};
 g.icon=function(c,k,x,y,z){const j=KITES.indexOf(k);if(j>=0){this.kite(c,j,x-z*0.42,y-z*0.6,z/66);return;}const im=pic(S.card(k));if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-z/2,y-z/2,z,z);c.imageSmoothingEnabled=false;};
 g.basket=function(c,x,y,stack,k){/* x its middle, y its foot */const im=pic(W+'prop-kh-basket.png');c.save();c.translate(x,y);c.scale(k,k);for(const q of stack)if(KITES.indexOf(q.k)>=0)this.kite(c,KITES.indexOf(q.k),q.x-10,-72+q.y*0.6,0.62,0.12);stack.slice().sort((a,b)=>a.y-b.y).forEach(q=>{if(KITES.indexOf(q.k)<0)this.icon(c,q.k,q.x,-35+q.y,20);});if(im){c.imageSmoothingEnabled=false;c.drawImage(im,-27,-56,54,56);}c.restore();};
 /* the counter scale: a green enamel box with a needle that jumps with everything she puts in */
 g.weigh=function(c,j){const x=BX-31,y=this.G+3,W0=62,n=this.stack.reduce((a,q)=>a+(KITES.indexOf(q.k)>=0?0.4:q.k==='cabbage'?1.8:1),0),to=Math.min(1,n/15);this.nd=this.nd==null?to:this.nd+(to-this.nd)*0.18;S.blob(c,BX,y+14,36,0.3);step(c,x-1,y-3,W0+2,5,INK);step(c,x,y-2,W0,3,'#d5dbd8');step(c,x+3,y+1,W0-6,14,INK);step(c,x+4,y+2,W0-8,12,'#5f9a80');R(c,x+5,y+2.6,W0-10,1.4,'#93c4ac');
  step(c,x+12,y+4,W0-24,8.5,INK);R(c,x+13,y+5,W0-26,6.5,'#fffaf0');for(let i=0;i<7;i++)R(c,x+15+i*5.3,y+5,0.9,i%3?2:3.4,'#8a7a66');R(c,x+14.5+(W0-31)*clamp(this.nd+j*0.03,0,1),y+5,1.8,6.5,'#cf4436');};
 g.person=function(c,p,t){const k=Math.round(p.k*2)/2,h=p.hop>0?Math.abs(Math.sin(p.hop*9))*4:0,x=p.x+(p.shake>0?Math.sin(p.shake*40)*3:0),talk=p.talk&&(this.ph==='tell'||this.ph==='thanks'&&this.talk&&this.talk.who===p.who[0]);if(p.out||p.y<this.G-10)S.blob(c,x,p.y-2,12*k,0.25);S.host(c,p.who[1],x,p.y-h,k,{row:p.row,fr:p.moving?Math.floor(p.d/(9*k))%4:0,talk,t});
  if(p.withBag&&p.out)this.basket(c,x+(p.row===1?-10:0)*k,p.y-h-6*k,p.withBag.stack,k*0.46);};
 /* Mum with her book at one end, Dad at the other */
 g.home=function(c,t){const y=this.rb.y+4,who=this.talk&&this.talk.who,laugh=this.ph==='gag';for(const [id,vo,x,row] of[['kh-mum',MUM,45,2],['kh-dad',DAD,597,1]]){const on=who===vo,h=this.hop[vo]>0?Math.sin(this.hop[vo]*9)*3:0,three=on&&vo===DAD&&/in the air/.test(this.talk.s),toss=vo===DAD&&!who&&(t+4)%13<2.7;S.blob(c,x,y-2,26,0.3);S.host(c,id,x,y-Math.max(0,h)+Math.sin(t*1.7+x)*0.4,2,{row:on||toss||(laugh&&!on&&t%1.6<0.8)||(!on&&(t+x*0.01)%8<1.1)?0:this.ph==='book'&&vo===MUM?0:row,talk:on&&this.talk.t<this.talk.len+0.4&&this.talk.t<3,t});
   /* he can't leave the oranges alone */if(toss){const k=((t+4)%13)/0.9%1;this.icon(c,'orange',x-25,y-52-Math.sin(k*3.14)*46,17);}if(three)for(let i=0;i<3;i++){const k=(t*1.1+i/3)%1;this.icon(c,'orange',x-30+(i%2?k:1-k)*60,y-60-Math.sin(k*3.14)*64,17);}}};
 g.crate=function(c,k,i,t){const x=this.cx(i),y=this.cz,im=pic(W+'prop-kh-crate-empty.png'),w=this.wob[k]>0?Math.sin(this.wob[k]*40)*2:0,lit=this.glow>0&&this.c&&this.ph==='pack'&&need(this.c.r[4],this.bag)[k]&&(this.bad>1||this.rt.turn&&this.rt.turn.hint);
  c.globalAlpha=0.3;step(c,x+4,y+10,66,Math.max(20,this.rb.y-y-8),'#0f1826');c.globalAlpha=1;if(lit){c.globalAlpha=0.5+0.3*Math.sin(t*7);step(c,x-3,y-10,74,56,'#fff3a0');c.globalAlpha=1;}
  c.save();c.beginPath();c.rect(x+3,y-20,62,34);c.clip();for(let j=0;j<4;j++)this.icon(c,k,x+13+j*14,y+2+(j%2),24);for(let j=0;j<4;j++)this.icon(c,k,x+9+j*17,y+8+(j%2)*2+(j===1?w:0),25);c.restore();if(im){c.imageSmoothingEnabled=false;c.drawImage(im,x+2+w*0.4,y+2,64,52);}
  /* taller screens: what the crate stands on */if(this.rb.y-y>58)R(c,x-2,y+54,72,4,'#2a3a4c');};
 g.chips=function(c){/* what is in the basket, counted for her */const ks=Object.keys(this.bag).filter(k=>this.bag[k]>0);let x=326;for(const k of ks){panel(c,x,this.G-9,35,25,'#fffdf6',{flat:1});this.icon(c,k,x+11,this.G+2,18);text(c,String(this.bag[k]),x+28,this.G+2.5,18,INK,'center','J');x+=37;}};
 g.draw=function(c,t){
  const v=this.rt.vw,rt=this.rt,G=this.G,tu=rt.turn;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.scene(),0,0);c.restore();
  for(const d of this.drops){S.blob(c,d.x,d.g+3,7,0.25);this.icon(c,d.k,d.x,d.y-5,16);}
  if(this.pass){const p=this.pass,y=G-37;S.blob(c,p.x,y-1,11,0.22);S.host(c,p.id,p.x,y,1,{row:p.v<0?1:2,fr:Math.floor(p.d/8)%4,t});}
  for(const p of this.cust.concat(this.gone.filter(p=>!this.cust.includes(p))).slice().sort((a,b)=>a.y-b.y||b.x-a.x))if(p.y&&p.x<680+v.r&&p.x>-50)this.person(c,p,t);
  if(this.yi){const y=this.yi,k=y.st==='up'?ease(y.t*4):y.st==='down'?1-ease(y.t*3.5):1,Y=G+52-k*42;S.host(c,'kh-yi',YX,Y+(y.st==='eat'?Math.abs(Math.sin(y.t*16))*2:0),2,{row:y.st==='up'&&!y.has?2:0,talk:y.st==='eat',t});if(y.has&&y.st==='up'){this.icon(c,y.k,YX+21,Y-32,22);S.ring(c,YX+21,Y-32,16,t);}}
  /* the counter again, in front of everybody on the street side */
  c.save();c.setTransform(1,0,0,1,0,0);{const sc=this.scene(),y0=Math.round((G-2)*v.S);c.drawImage(sc,0,y0,sc.width,sc.height-y0,0,y0,sc.width,sc.height-y0);}c.restore();
  /* the string with the kites for sale */
  if(this.low){c.strokeStyle='#33231a';c.lineWidth=1.2;c.beginPath();c.moveTo(-v.l,this.kh+1);c.lineTo(640+v.r,this.kh+1);c.stroke();KITES.forEach((k,j)=>this.kite(c,j,KX[j]-1,this.kh-2+(this.wob[k]>0?4:0),1,Math.sin(t*1.3+j*2)*0.03));}
  if(this.glow>0&&this.ph==='pack'&&(this.bad>1||tu&&tu.hint)){const m=need(this.c.r[4],this.bag);KITES.forEach((k,j)=>{if(m[k])S.ring(c,KX[j]+26,this.kh+34,30,t);});}
  {const im=pic(W+'prop-kh-cashtin.png'),j=this.tin>0?Math.sin(this.tin*24)*2:0;S.blob(c,122,G+15,24,0.3);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,102,G-17-Math.abs(j),40,32);}}
  for(const q of this.coins){let x=q.x,y=q.y;if(q.t<0)continue;if(q.in){const k=ease(q.in);x=mix(q.x0,122,k);y=mix(q.y0,G-12,k)-Math.sin(k*3.14)*30;}P.coin(c,x-6,y-6);}
  if(this.ph==='pack'||this.ph==='help'||this.ph==='tell'||this.ph==='come'||this.ph==='open'){const j=this.slid>0?Math.sin(this.slid*26)*2:0;this.weigh(c,j);this.basket(c,BX,G+6-Math.max(0,j),this.stack,1);if(this.ph!=='open')this.chips(c);
   if(this.ph==='pack'&&this.stack.length){const b=this.giveBox(),all=tu&&tu.demo;panel(c,b.x,b.y,b.w,b.h,all?'#3aa587':P.TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});text(c,LINE.here,b.x+b.w/2,b.y+b.h/2-1.5,15,'#fff','center');}}
  if(this.handed){const k=ease(this.handed.t*3);if(this.ph!=='pack')this.weigh(c,0);this.basket(c,mix(BX,CX-18,k),mix(G+6,G+8,k)-Math.sin(k*3.14)*10,this.handed.stack,mix(1,0.92,k));}
  CRATES.forEach((k,i)=>this.crate(c,k,i,t));this.home(c,t);
  for(const f of this.fly){const k=ease(f.t/f.d),x1=f.x1!=null?f.x1:BX,y1=f.y1!=null?f.y1:G-46;this.icon(c,f.k,mix(f.x0,x1,k),mix(f.y0,y1,k)-Math.sin(k*3.14)*34,24);}
  /* how patient they are */
  if(this.ph==='pack'&&!(tu&&tu.demo)){const lf=S.left(rt);if(lf!=null){panel(c,CX+30,G-78,24,24,'#fff');P.face(c,CX+33.5+P.faceX(lf,t),G-74.5,lf,1.25);}}
  if(this.ph==='close'||this.ph==='end')this.page(c,t);this.A.draw(c,t);if(this.A.pair)K.pair(c,this.A.pair,320,Math.max(42+v.top,this.A.b.y-42));
  if(this._tt>0){if(this.toastWho==='yi')S.toastDraw(c,this,YX,G-112);else S.toastDraw(c,this,this.ph==='book'?120:CX,this.ph==='book'?this.rb.y-160:Math.max(40+v.top,G-108));}else this.toastWho=null;
  this.say(c,t);this.fin.draw(c);};
 g.say=function(c,t){const rt=this.rt,rb=this.rb,tk=this.talk,left=this.live()?S.left(rt):null;
  if(tk&&(this.script||this.ph==='book'||this.ph==='wrote')){K.ribbon(c,rt,rb,tk.who,[{s:tk.s}],left,tk.name);return;}
  if(this.c&&(this.ph==='tell'||this.ph==='pack'||this.ph==='help')){const r=this.c.r,w=this.c.who,n=this.ph==='tell'?Math.floor(this.typed):9999,shut=this.ph==='pack'&&this.level===3&&this.hide<=0&&!(rt.turn&&(rt.turn.demo||rt.dir.slow)),hi=this.ph==='pack'&&this.glow>0;
   if(shut){K.ribbon(c,rt,rb,w[0],[{s:''}],left,w[2]);const x=rb.x+rb.w/2+20,y=rb.y+rb.h/2-2;for(let i=0;i<3;i++)R(c,x-44+i*12,y-2,5,5,'#cbb894');P.speaker(c,x+2,y-5,rt.speaking>0,t);return;}
   K.ribbon(c,rt,rb,w[0],[{s:r[2],n,ink:hi?'#b3a184':null},{s:r[3],n:n-r[2].length-3,lit:hi}],left,w[2]);}};
 /* the page of the day: everything she wrote for Mum */
 g.page=function(c,t){const n=this.book.length,rb=this.rb,h=Math.min(rb.y-52-this.rt.vw.top,34+n*21),b={x:122,y:rb.y-h-12,w:396,h};this.pg=Math.min(1,(this.pg||0)+0.05);const k=ease(this.pg),y=b.y+(1-k)*40;c.save();c.globalAlpha=k;panel(c,b.x-7,y-5,b.w+14,h+10,'#7a3a2a',{lip:'#a85a40',foot:'#542018'});panel(c,b.x,y,b.w,h,'#fffaf0',{flat:1,foot:'#e8dcc4'});R(c,b.x+24,y+3,1.2,h-8,'#e8a79c');for(let i=12;i<h-8;i+=16)step(c,b.x+6,y+i,7,7,'#7a3a2a');text(c,'TODAY',b.x+b.w/2+8,y+15,20,'#8a1f22','center','J');
  const lh=Math.min(21,(h-32)/Math.max(1,n));this.book.forEach((s,i)=>{const Y=y+36+i*lh;R(c,b.x+30,Y+8,b.w-40,1,'#cfe0ea');let z=15;while(z>14&&textW(c,s,z)>b.w-70)z--;text(c,s,b.x+34,Y,z,'#23407a');P.tick(c,b.x+b.w-22,Y-5,1.5,'#2f9e68');});
  c.restore();};

 /* every line anybody can say here, with its voice, for the recordings and for reading */
 g.allLines=function(){const o=[],seen={},add=(a,s)=>{const k=a+'|'+s;if(s&&!seen[k]){seen[k]=1;o.push([a,s]);}};
  for(const r of REQ){const w=WHO[r[0]],he=w[3],He=cap(he),ks=Object.keys(r[4]);add(w[0],r[2]);add(w[0],r[3]);add(w[0],r[6]);add(MUM,r[7]);add('nar',K.said(r[8].split('|')));add(MUM,'What did '+he+' buy today?');if(ks.length<3){const p=ks.map(k=>some(k,r[4][k]));add('nar',K.said([He,'bought',p.join(' and ')]));if(p[1])add('nar',K.said([He,'bought',p[1]+' and '+p[0]]));}
   ks.forEach(k=>{const n=r[4][k];if(n>1){add(MUM,'How many '+GOODS[k][1]+' did '+he+' buy today?');add('nar',K.said([He,'bought',some(k,n)]));}if(CRATES.indexOf(k)>=0)add('nar',K.said([He,'dropped',GOODS[k][0]]));});add(MUM,'Did '+he+' pay?');add('nar','Yes, '+he+' did.');add('nar','No, '+he+" didn't.");add(MUM,'What did '+he+' drop?');[].concat(...Object.values(NO)).forEach(s=>add(w[0],s));add(w[0],LINE.late);}
  for(const k of['orange','pear']){add(MUM,'Who ate the '+k+'?');add(MUM,'Who took the '+k+'?');}for(const k of['orange','pear'])for(const v of['ate','took'])add('nar','Lao Yi '+v+' the '+k+'.');[GOOD,WAIT,FORM,FACT].forEach(a=>a.forEach(s=>add(MUM,s)));[].concat(GAGS,OPEN,CLOSE,Object.values(SPECIAL)).forEach(a=>a.forEach(l=>add(l[0],l[1])));add(MUM,'You never gave back the wrong change, miss.');add(DAD,'I gave back a kite once.');add(DAD,LINE.call);add('nar',LINE.here);[].concat(...Object.values(YISAY)).forEach(s=>add(YI,s));return o;};
 g.data={REQ,WHO,GAGS,OPEN,CLOSE,SPECIAL,NO,GOOD,WAIT,FORM,FACT,YISAY,LINE,GOODS};
 return g;});
})();

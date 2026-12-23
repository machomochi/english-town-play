/* EnglishTown mini-game: Find Number Three (April, the barracks gate in Chang'an, with Sergeant Guo). She is the gate messenger.
   The hour before the evening drum. Soldiers in the same armour stand in rows (12, 24, 40 at levels 1, 2, 3). A mother, a wife, a child,
   an old man or a maid brings a parcel, shows a small picture of their soldier and says who he is: "He is my son." She builds true
   sentences about him from word tiles, "He is tall." "He is not old.", and after each one the Sergeant sends away everyone who doesn't
   fit. The last one steps forward. Four sentences at most.
     - The describing word ends the sentence, so there is no extra button: He, is not, old.
     - Every puzzle is made by puzzle(): it tries again until solve() finds the right one in 2 or 3 sentences (3 or 4 at level 3), never one.
       The words on the tiles are often the other one of a pair (only "old" when he is young), so she needs "is not" and has to think.
     - The English mistakes: "He tall", "She is tall" (everybody laughs), "He are", "They is"; a sentence that sends the right one away.
       Each costs a heart, once a visitor. Too many weak sentences cost one too. After a second mistake the Sergeant finds him himself.
     - The clock is the evening drum: its skin shows the beats that are left, and the gate starts to shut. The light goes from gold to blue.
   Level 3 also has visitors for two soldiers: "They are my brothers." They are, they are not.
   The first visitor of her very first play is Chloe herself: Daniel, Soldier Number Three, tall, thin and funny.
   Everything is drawn by code in whole pixels (body, scene); no picture files, so nothing can be missing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const BOSS='guo',ME='nar',LINE='#2b1712',rint=n=>Math.floor(Math.random()*n);

/* ---------------- who comes to the gate ---------------- */
/* v voice, who (the painter's person), w the word for the soldier, old: which soldiers fit (0 young, 1 old, null any) */
const VIS=[
 {who:'mother',v:'kiteyu',w:'son',old:0,two:1},{who:'wife',v:'sis2',w:'husband',old:null},{who:'child',v:'five',w:'father',old:null},
 {who:'grandpa',v:'qiao',w:'brother',old:1,two:1},{who:'sister',v:'sis4',w:'brother',old:0,two:1}];
const ISMY=w=>'He is my '+w+'.',AREMY=w=>'They are my '+w+'s.',FOUND=w=>'You are not a number. You are my '+w+'!',FOUND2=w=>'You are not numbers. You are my '+w+'s!';
const HERS={who:'her',v:ME,w:'boyfriend',him:true},WHOISHE='And you, A-Luo? Who is he?',HERFOUND='You are not a number. You are my Daniel!';

/* ---------------- the words ---------------- */
const PAIRS=[['tall','short'],['strong','thin'],['old','young']],MOODS=['shy','funny','kind','sad','tired'],ADJ=[].concat(...PAIRS,MOODS);
const is=(s,w)=>w==='tall'?s.tall:w==='short'?!s.tall:w==='strong'?s.strong:w==='thin'?!s.strong:w==='old'?s.old:w==='young'?!s.old:s.mood===w;
const KIN=['son','husband','father','brother'],SMALL=['he','they','is','are'];

/* ---------------- what the Sergeant says ---------------- */
const G={she:'She? These are soldiers!',gap:'He is? Or he is not?',gap2:'They are? Or they are not?',are:'He are? No! He is!',is:'They is? No! They are!',one:'They? But I see one man.',two:'He? But I see two men.',
 none:'Nobody here is like that!',four:"That's four! Let me help. Come here, soldier!",help:'Let me help. Come here, soldier!',late:'The drum! The gate is closed. Come back tomorrow!',end:'The gate is closed. Good work, A-Luo!'};
const ALL=(w,not)=>not?'Nobody here is '+w+'!':'Everyone here is '+w+'!',WAIT="Wait! That's my ",WAIT2='Wait! Those are my ',GO=['Everyone else, go!','You, you and you! Go!','Left, right! Left, right!'];

/* ================= a puzzle ================= */
const SIZE=[0,12,24,40];
/* the fewest words that leave only the right ones; null if there is no way in max sentences */
function solve(row,want,words,max){
 let best=null;const n=words.length,left=w=>row.filter(s=>w.every(x=>is(s,x)===is(want[0],x))).length;
 for(let m=1;m<1<<n;m++){const w=words.filter((x,i)=>m>>i&1);if(w.length>max||best&&w.length>=best.length)continue;if(left(w)===want.length)best=w;}
 return best;}
const someone=()=>({tall:Math.random()<0.5,strong:Math.random()<0.5,old:Math.random()<0.5,mood:Math.random()<0.16?'':pick(MOODS)});
/* o {level, two, old, him, word (one she is asked today), easy} -> {row, want, words, n: how few sentences} */
function puzzle(o){
 const lv=o.level,n=SIZE[lv];let bad=null;
 for(let go=0;go<900;go++){
  const a=o.him?{tall:true,strong:false,old:false,mood:'funny',him:true}:Object.assign(someone(),{mood:pick(MOODS)});if(o.old!=null&&!o.him)a.old=!!o.old;
  const want=[a];if(o.two)want.push(Object.assign({},a));
  /* the tiles: one word of each pair, not always the one that is true of him; his mood and other moods */
  let words=PAIRS.map(p=>{const t=is(a,p[0])?p[0]:p[1],f=t===p[0]?p[1]:p[0];return p.indexOf(o.word)>=0?o.word:Math.random()<(o.easy?0.9:0.55)?t:f;});
  if(lv===1)words=(o.him?['tall','thin'].concat(Math.random()<0.5?'old':'young'):words);
  const md=shuffle(MOODS.filter(m=>m!==a.mood)),moods=[a.mood].concat(md.slice(0,lv===1?1:2));if(MOODS.indexOf(o.word)>=0&&moods.indexOf(o.word)<0)moods[1]=o.word;
  if(lv===3&&Math.random()<0.35)moods.splice(0,1,md[3]);
  words=words.concat(moods).filter((w,i,q)=>w&&q.indexOf(w)===i);
  const row=want.slice();while(row.length<n){const s=someone();if(words.every(w=>is(s,w)===is(a,w)))continue;/* nobody else is just like him */row.push(s);}
  if(PAIRS.some(p=>{const k=row.filter(s=>is(s,p[0])).length/n;return k<0.33||k>0.67;}))continue;
  const sol=solve(row,want,words,4),k=sol?sol.length:9;if(k>4)continue;bad={row,want,words,n:k};
  if(k<(lv===1?2:3)&&!(lv===2&&k===2&&go>300)||lv===1&&k>(o.easy?2:3))continue;
  if(o.word&&ADJ.indexOf(o.word)>=0&&sol.indexOf(o.word)<0&&go<250)continue;/* today's word is one she needs */
  bad.words=shuffle(words);bad.row=shuffle(row);return bad;}
 bad.words=shuffle(bad.words);bad.row=shuffle(bad.row);return bad;}

/* ================= the people, drawn by code ================= */
/* every person on a 56 x 78 sheet, feet at (28, 76); the dark outline is put round whatever was drawn */
const CW=56,CH=78,CX=28,FY=76,bodies={};
function finish(cv){const c=cv.getContext('2d'),d=c.getImageData(0,0,CW,CH),a=d.data,o=new Uint8Array(CW*CH);for(let i=0;i<CW*CH;i++)o[i]=a[i*4+3]>0?1:0;
 c.fillStyle=LINE;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const i=y*CW+x;if(!o[i]&&((x&&o[i-1])||(x<CW-1&&o[i+1])||(y&&o[i-CW])||(y<CH-1&&o[i+CW])))c.fillRect(x,y,1,1);}return cv;}
function sheet(key,fn){if(bodies[key])return bodies[key];const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const c=cv.getContext('2d');fn((x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);});return bodies[key]=finish(cv);}
const SK='#f2c79a',SKD='#d99a6c',IRON='#59606f',IRONH='#8d96a8',IROND='#3a3e4a',LAQ='#8f3a2a',LAQH='#c05a3c',LAQD='#642219',GOLDP='#e0ac48',CLOTH='#3f5f58',CLOTHD='#2c4540',CREAM='#efe2c4',GREY='#dedad2',GREYD='#aba69b',EYE='#2a1a18',RED='#cf3a34';
/* a soldier: s {tall, strong, old, mood, him, boss}, f 0 or 1 (a small movement), w 0 standing, 1 or 2 marching */
function soldier(s,f,w){return sheet(['s',+s.tall,+s.strong,+s.old,s.mood,s.him?1:0,s.boss?1:0,f,w].join('_'),r=>{
 const legs=s.tall?18:9,tor=s.tall?20:14,hw=s.strong?10:5,ar=s.strong?5:3,lw=s.strong?7:4,m=w?'':s.mood,low=m==='shy'||m==='sad'?1:0,yT=FY-legs-tor,yH=yT-14+low,x0=CX-hw;
 if(s.boss){r(CX-hw-6,yT+2,hw*2+12,tor+legs-6,'#a92b2c');r(CX-hw-6,yT+2,2,tor+legs-6,'#d4524a');r(CX+hw+4,yT+2,2,tor+legs-6,'#7c1c22');}
 /* legs and boots; one knee up when he marches */
 const leg=(x,up)=>{r(x,FY-legs,lw,legs-up,CLOTH);r(x+lw-1,FY-legs,1,legs-up,CLOTHD);r(x-1,FY-4-up,lw+1,4,'#33262a');r(x-1,FY-4-up,lw,1,'#5a474a');};
 const gap=m==='shy'?0:1;leg(CX-lw-gap,w===1?4:0);leg(CX+gap,w===2?4:0);
 /* the skirt of plates */
 const sk=Math.min(legs-3,8);r(x0-1,FY-legs-2,hw*2+2,sk+2,LAQD);for(let y=0;y<sk;y+=3)for(let x=0;x<hw*2+1;x+=3){r(x0-1+x,FY-legs+y,2,2,LAQ);r(x0-1+x,FY-legs+y,1,1,LAQH);}r(CX,FY-legs,1,sk,LINE);
 /* the chest: rows of lacquered plates, light from the upper left */
 r(x0,yT,hw*2,tor,LAQD);for(let y=1,j=0;y<tor-3;y+=3,j++)for(let x=(j%2);x<hw*2;x+=3){r(x0+x,yT+y,2,2,x<hw*0.9?LAQH:LAQ);}
 r(x0,yT+tor-3,hw*2,3,'#3a2320');r(x0,yT+tor-3,hw*2,1,'#6a4435');r(CX-2,yT+tor-3,4,3,GOLDP);r(x0,yT,1,tor-3,LAQH);
 /* the scarf */
 r(CX-5,yT-1,10,3,CREAM);r(CX+2,yT+1,3,2,'#cdbb93');
 /* arms */
 const sl=(x,y,h)=>{r(x,y,ar,h,CLOTH);r(x,y,1,h,'#5e8379');r(x+ar-1,y,1,h,CLOTHD);},pad=x=>{r(x-1,yT,ar+2,5,LAQ);r(x-1,yT,ar+2,1,GOLDP);r(x,yT+2,ar,1,LAQH);},hand=(x,y)=>{r(x,y,ar<4?3:4,3,SK);r(x+2,y+2,ar<4?1:2,1,SKD);};
 const lx=x0-ar,rx=CX+hw,al=tor-5;
 if(m==='funny'){/* he makes ears with his hands */const up=f?1:0;r(lx-3,yT+1,ar+1,3,CLOTH);r(rx+2,yT+1,ar+1,3,CLOTH);const hx=Math.min(lx-2,CX-15),kx=Math.max(rx+ar,CX+12);r(hx,yH+5-up,3,yT-yH-2+up,CLOTH);r(kx,yH+5-up,3,yT-yH-2+up,CLOTHD);
  for(const x of[hx-1,kx-1]){r(x,yH+1-up,5,4,SK);r(x,yH-2-up,1,3,SK);r(x+2,yH-3-up,1,4,SK);r(x+4,yH-2-up,1,3,SK);}pad(lx);pad(rx);}
 else if(m==='kind'){sl(lx,yT+3,al);hand(lx,yT+3+al);const y=yT+4;r(rx,y,9,3,CLOTH);r(rx,y,9,1,'#5e8379');r(rx+9,y,4,3,SK);pad(lx);pad(rx);
  /* the small bird on his hand */const b=y-6-(f?1:0),x=rx+6;r(x,b+1,7,4,'#ffffff');r(x+4,b-1,4,4,'#ffffff');r(x-2,b+1,3,2,'#7fb7d8');r(x+1,b+2,4,2,'#7fb7d8');r(x+6,b,1,1,EYE);r(x+8,b+1,2,1,'#f0a030');r(x+3,b+5,1,f?2:1,'#c07a30');}
 else if(m==='shy'){/* his hands hold each other */const y=yT+tor-6;sl(lx,yT+3,al-3);sl(rx,yT+3,al-3);r(lx+1,y,hw+ar-3,3,CLOTH);r(CX+2,y,hw+ar-3,3,CLOTHD);r(CX-3,y,6,4,SK);r(CX,y+1,1,3,SKD);pad(lx);pad(rx);}
 else if(m==='tired'){/* he leans on his spear */const x=CX+hw+7;r(x,yH-3,2,FY-yH+3,'#8a5a32');r(x,yH-3,1,FY-yH+3,'#b98350');r(x-1,yH-10,4,7,'#c9d2de');r(x,yH-12,2,2,'#eef3f8');r(x-1,yH-3,4,3,RED);
  sl(lx,yT+3,al);hand(lx,yT+3+al);r(rx,yT+4,x-rx-1,3,CLOTH);r(x-2,yT+3,5,5,SK);r(x-2,yT+7,5,1,SKD);pad(lx);pad(rx);}
 else{sl(lx,yT+3,al);sl(rx,yT+3,al);hand(lx,yT+3+al);hand(rx,yT+3+al);pad(lx);pad(rx);}
 /* the head: face first, then the helmet */
 const hx=m==='tired'?1:0,X=CX+hx;r(X-7,yH+5,14,10,SK);r(X-6,yH+15,12,1,SKD);r(X+5,yH+6,2,9,SKD);
 if(s.him){r(X-7,yH+5,14,2,'#2c1d1a');r(X-6,yH+7,3,1,'#2c1d1a');r(X+1,yH+7,4,1,'#2c1d1a');}
 const e=yH+9,mo=yH+13;
 if(m==='shy'){r(X-5,e+1,3,1,EYE);r(X+2,e+1,3,1,EYE);r(X-7,e+2,4,3,'#ee5a4a');r(X+3,e+2,4,3,'#ee5a4a');r(X-1,mo+1,2,1,'#8a3a2c');}
 else if(m==='funny'){r(X-6,e-2,5,5,'#fff');r(X-(f?4:5),e-1,2,2,EYE);r(X+1,e,4,1,EYE);r(X+4,e-1,1,1,EYE);r(X+4,e+1,1,1,EYE);r(X-4,mo,8,1,EYE);r(X-2,mo+1,4,f?5:4,'#ff5f6d');r(X,mo+1,1,3,'#c93a4e');}
 else if(m==='kind'){for(const x of[X-5,X+2]){r(x,e+1,1,1,EYE);r(x+1,e,1,1,EYE);r(x+2,e+1,1,1,EYE);}r(X-4,mo-1,1,1,EYE);r(X+3,mo-1,1,1,EYE);r(X-3,mo,6,2,'#fff');r(X-3,mo+1,6,1,'#8a3a2c');}
 else if(m==='sad'){r(X-5,e,2,2,EYE);r(X+3,e,2,2,EYE);r(X-6,e-1,2,1,EYE);r(X-4,e-2,2,1,EYE);r(X+4,e-1,2,1,EYE);r(X+2,e-2,2,1,EYE);const d=f?1:0;r(X-6,e+2+d,3,5,'#4aa8ea');r(X-6,e+2+d,1,3,'#bfe6ff');r(X+3,e+2+d,3,5,'#4aa8ea');r(X-2,mo,4,1,EYE);r(X-3,mo+1,1,1,EYE);r(X+2,mo+1,1,1,EYE);}
 else if(m==='tired'){r(X-6,e,4,1,EYE);r(X+2,e,4,1,EYE);r(X-6,e+1,4,1,'#b98a86');r(X+2,e+1,4,1,'#b98a86');r(X-3,mo-2,6,f?6:5,'#5a1f1c');r(X-2,mo-3,4,1,'#5a1f1c');r(X-1,mo+1,3,2,'#e07a70');}
 else{r(X-5,e,2,2,EYE);r(X+3,e,2,2,EYE);r(X-2,mo,4,1,'#8a3a2c');}
 /* an old man's white beard and brows, under whatever his mouth is doing */
 if(s.old){const y=m==='tired'?mo+4:m==='funny'?mo+5:mo+2;r(X-8,yH+10,2,8,GREY);r(X+6,yH+10,2,8,GREYD);r(X-6,y,12,5,GREY);r(X-5,y+5,10,3,GREY);r(X-3,y+8,6,3,GREY);r(X-1,y+11,2,2,GREY);r(X+3,y,3,5,GREYD);r(X+2,y+5,2,3,GREYD);r(X-1,y+2,1,7,GREYD);if(m!=='funny'){r(X-6,e-2,4,1,'#fff');r(X+2,e-2,4,1,'#fff');}}
 if(s.boss){r(X-6,mo-1,12,2,'#2c1d1a');r(X-7,mo,2,4,'#2c1d1a');r(X+5,mo,2,4,'#2c1d1a');r(X-6,e-2,4,1,'#2c1d1a');r(X+2,e-2,4,1,'#2c1d1a');}
 const T=X+(m==='funny'?2:0);r(T-8,yH+2,16,4,IRON);r(T-7,yH,14,2,IRON);r(T-5,yH-2,10,2,IRON);r(T-6,yH,4,2,IRONH);r(T-7,yH+2,4,2,IRONH);r(T+4,yH,4,5,IROND);r(T-8,yH+5,16,1,GOLDP);r(T-1,yH-1,2,6,GOLDP);
 r(X-10,yH+6,3,8,IRON);r(X-10,yH+6,1,8,IRONH);r(X+7,yH+6,3,8,IROND);r(X-10,yH+9,3,1,LAQD);r(X+7,yH+9,3,1,LAQD);
 const p=s.boss?4:0;r(T-1,yH-5-p,2,3+p,GOLDP);r(T-3,yH-7-p,6,3,RED);r(T-2,yH-8-p,4,1,'#f0675a');r(T+2,yH-5-p,3,3+p,RED);if(p){r(T-5,yH-8,3,6,RED);r(T+3,yH-8,3,6,'#a92b2c');}
});}
/* the people at the gate */
function civ(k,f){return sheet('c_'+k+f,r=>{
 const C={mother:['#5b6f9c','#7f95c2','#41507a','#d9b877','#5a4038',30],wife:['#2f8f7e','#58b7a4','#1f665b','#f0a9a0','#231816',33],sister:['#d9853c','#f0ab66','#a85f26','#f2e2b8','#231816',30],her:['#7fae9b','#a6cdbd','#58857a','#f4ecd8','#2c1c18',31],
  child:['#cf4a3a','#ee7a62','#96302a','#f2d9a0','#231816',16],grandpa:['#7a6a55','#9c8a70','#574a3b','#cdbb93','#e6e2da',31]}[k],[A,H,D,U,HR,BH]=C,man=k==='grandpa',kid=k==='child',hw=kid?6:7,yT=FY-BH-(kid?2:3),yH=yT-16;
 r(CX-5,FY-3,4,3,'#4a3028');r(CX+1,FY-3,4,3,'#4a3028');
 if(man||kid){r(CX-hw,yT,hw*2,BH-(kid?3:1),A);r(CX-hw,yT,2,BH-3,H);r(CX+hw-2,yT,2,BH-3,D);r(CX-3,yT,2,8,U);r(CX-1,yT+3,2,6,U);r(CX-hw,yT+(kid?9:15),hw*2,2,'#4a3028');r(CX,yT+(kid?11:17),1,BH-(kid?14:18),D);}
 else{/* a short jacket and a long straight skirt tied high */r(CX-hw-1,yT+8,hw*2+2,BH-6,A);r(CX-hw-1,yT+8,2,BH-6,H);r(CX+hw-1,yT+8,2,BH-6,D);for(const x of[-3,1,4])r(CX+x,yT+12,1,BH-10,D);r(CX-hw,yT,hw*2,8,U);r(CX-1,yT,2,8,'#fff6e0');r(CX-hw,yT+7,hw*2,2,RED);r(CX-1,yT+9,2,9,RED);}
 /* sleeves, and the parcel in her hands */
 r(CX-hw-4,yT+1,4,12,man||kid?H:U);r(CX+hw,yT+1,4,12,man||kid?D:U);r(CX-hw-4,yT+1,1,12,'#fff3d0');
 const y=yT+10+(f?1:0);r(CX-7,y,14,9,'#c98f4e');r(CX-7,y,14,2,'#e6b878');r(CX+5,y,2,9,'#9c6a34');r(CX-1,y,2,9,'#5f7fb0');r(CX-7,y+4,14,1,'#5f7fb0');r(CX-3,y-2,6,2,'#5f7fb0');r(CX-9,y+3,3,4,SK);r(CX+6,y+3,3,4,SKD);
 /* the head */
 r(CX-7,yH+3,14,12,SK);r(CX-6,yH+15,12,1,SKD);r(CX+5,yH+5,2,9,SKD);r(CX-8,yH+7,1,3,SK);r(CX+7,yH+7,1,3,SKD);const e=yH+6;r(CX-5,e,2,3,EYE);r(CX+3,e,2,3,EYE);r(CX-5,e,1,1,'#fff');r(CX+3,e,1,1,'#fff');r(CX-2,yH+11,4,1,'#b0463c');r(CX-3,yH+10,1,1,'#b0463c');r(CX+2,yH+10,1,1,'#b0463c');if(!man)r(CX-7,yH+9,3,2,'#f3a593'),r(CX+4,yH+9,3,2,'#ea9582');
 r(CX-8,yH,16,4,HR);r(CX-7,yH-2,14,2,HR);if(!man)r(CX-1,yH+3,2,1,SK);r(CX-8,yH+3,2,6,HR);r(CX+6,yH+3,2,6,HR);const HL=man?'#ffffff':k==='mother'?'#7c5c50':'#4a3430';r(CX-5,yH-1,5,1,HL);
 if(k==='mother'){r(CX-4,yH-7,8,5,HR);r(CX-3,yH-6,3,1,HL);r(CX+4,yH-5,4,1,GOLDP);r(CX-7,yH+1,3,1,'#b9a79c');}
 else if(k==='wife'){r(CX-5,yH-9,10,7,HR);r(CX-3,yH-8,3,1,HL);r(CX+4,yH-8,4,4,RED);r(CX+5,yH-7,2,2,'#ffd8a0');r(CX-8,yH-5,4,1,GOLDP);}
 else if(k==='sister'||k==='her'){/* two loops */for(const x of[-9,4]){r(CX+x,yH-7,5,7,HR);r(CX+x+2,yH-5,1,3,k==='her'?'#7fae9b':'#f0ab66');}r(CX-5,yH-1,10,1,k==='her'?'#f4ecd8':RED);}
 else if(k==='child'){r(CX-9,yH-4,4,4,HR);r(CX+5,yH-4,4,4,HR);r(CX-8,yH-1,2,2,RED);r(CX+6,yH-1,2,2,RED);}
 else{r(CX-3,yH-5,6,3,HR);r(CX-6,yH+12,12,4,HR);r(CX-4,yH+16,8,4,HR);r(CX-2,yH+20,4,4,HR);r(CX-2,yH+13,4,1,'#b0463c');r(CX-6,e-1,4,1,'#fff');r(CX+2,e-1,4,1,'#fff');}
});}
/* the Sergeant's own head for the title card, as he looks in the game */
function cardFace(){try{const im=soldier({tall:true,strong:true,old:false,mood:'',boss:true},0,0),cv=document.createElement('canvas');cv.width=cv.height=296;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#e9c78c';c.fillRect(0,0,296,296);c.fillStyle='#d8b070';c.fillRect(0,200,296,96);c.drawImage(im,9,8,37,37,0,0,296,296);return cv.toDataURL();}catch(e){return null;}}

const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
MiniGames.titles.number3='Find Number Three';
MiniGames.puzzle3={puzzle,solve,is};/* for the check that every puzzle can be solved */

MiniGames.register('number3',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:BOSS,capX:375,clock:[0,44,40,38],cfg:{warm:1,rush:4},minWords:6,maxWords:14,title:'FIND NUMBER THREE',
  card:{face:cardFace(),host:'Sergeant Guo',goal:'Say what he is like. Find the right soldier.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),may=ADJ.concat(KIN,lv===3?SMALL:['he','is']);
  return S.take(list,ctx,{only:w=>may.indexOf(w.id)>=0,n:14,month:4});};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger({rt,onDown:(x,y)=>{const b=this.targets().find(q=>P.inBox(q,x,y,0));if(b)this.pick(b.id);return true;},onUp(){}});
  this.men=[];this.q=null;this.ph='gap';this.w=0.4;this.st={who:null,verb:null,word:null};this.used=[];this.talk=null;this.tries=0;this.show=0;this.act=0;this.dusk=0;this.beat=0;this.shut=0;this.dust=[];this.over=false;this.seen=0;this.last=null;this.vx=-60;
  /* five visitors: the first, three more, and the last one the runner keeps for the word she missed most */
  const q=rt.dir.q,d=q.filter(t=>t.demo),o=q.filter(t=>!t.demo);const w0=o.filter(t=>t.phase==='warm').slice(0,1),seen={};w0.forEach(t=>{seen[t.word.id]=1;});const mid=o.filter(t=>t.phase!=='warm').filter(t=>!seen[t.word.id]&&(seen[t.word.id]=1)).slice(0,3);for(const w of shuffle(rt.words)){if(mid.length>=3)break;if(!seen[w.id]){seen[w.id]=1;mid.push({word:w,phase:'rush',pic:false,text:false});}}rt.dir.q=d.concat(w0,mid);
  this.first=this.level===1&&!(rt.gsave&&rt.gsave.n>0);this.onView(rt.vw);};
 /* the screen: the tray of tiles at the bottom, two rows of at least 44 real pixels each; the parade ground above it */
 g.onView=function(v){
  this.th=Math.max(34,Math.min(50,Math.ceil(44/v.u)));this.fl=Math.round(v.H-v.bot-(this.th*2+15));this.yB=Math.round(66+(this.fl-66)*0.36);this.kBig=Math.max(1,Math.floor(Math.min(2,(this.fl-92)/62)*v.S)/v.S);
  if(this.men)this.place(true);};
 const X0=136,X1=510;
 /* where everybody stands: rows in depth, as big as the ground allows, so those who are left spread out and grow */
 g.place=function(now){
  const men=this.men.filter(s=>!s.out&&!s.front),n=men.length;if(!n)return;const S1=this.rt.vw.S,W=X1-X0,D=this.fl-7-68;let best=null;
  for(let r=1;r<=5;r++){const cols=Math.ceil(n/r),k=Math.min(2.4,W/(cols+(r>1?0.5:0))/33,D/(64+25*(r-1)));if(!best||k>best.k+0.01)best={r,cols,k};}
  const k=Math.max(1,Math.floor(best.k*S1+0.02)/S1),{r,cols}=best,sx=Math.min(W/(cols+(r>1?0.5:0)),62*k),sy=r>1?Math.min(40*k,(D-64*k)/(r-1)):0,wAll=sx*(cols-1+(r>1?0.5:0)),y0=this.fl-7-(r===1?Math.min(16,D*0.06):0);
  if(n>14)men.sort((a,b)=>b.tall-a.tall||a.id-b.id);/* a big company: the tall ones stand at the back, so every face shows */
  men.forEach((s,i)=>{const row=Math.floor(i/cols),c=i%cols,inRow=row===r-1?n-row*cols:cols;/* the first row stands at the back */
   s.tx=X0+W/2-wAll/2+(c+(cols-inRow)/2)*sx+(r>1&&row%2?sx/2:0);s.ty=y0-(r-1-row)*sy;s.tk=k;if(now){s.x=s.tx;s.y=s.ty;s.k=k;}});};

 /* ================= a visitor ================= */
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.entry=function(id){const w=this.rt.words.find(o=>o.id===id);if(w)return w;const o=Object.assign({},S.word(id));if(o.pic!==true)o.draw=S.hearIcon;return o;};
 g.ask=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t){if(rt.noMore)this.finish();return;}
  const lv=t.demo?1:this.level,w=t.word.id,hers=this.first&&!t.demo&&!this.seen;if(!t.demo)this.seen++;
  let two=lv===3&&!hers&&(w==='they'||w==='are'||w!=='he'&&w!=='is'&&this.seen%2===0),vs=VIS.filter(v=>(!two||v.two)&&v!==this.last);
  if(KIN.indexOf(w)>=0){const k=VIS.filter(v=>v.w===w);if(two&&!k.some(v=>v.two))two=false;vs=k.filter(v=>!two||v.two);}
  if(w==='old'||w==='young'){const k=vs.filter(v=>v.old!=null);if(k.length)vs=k;}
  const v=hers?HERS:pick(vs);this.last=v;
  const z=puzzle({level:lv,two,old:v.old,him:!!v.him,word:w,easy:t.demo||t.phase==='warm'});
  const q=this.q={v,two,words:z.words,n:z.n,line:two?AREMY(v.w):ISMY(v.w)};q.say=hers?[[BOSS,WHOISHE],[ME,q.line]]:[[v.v,q.line]];
  /* the row marches in from the right */
  this.men=z.row.map((s,i)=>Object.assign({},s,{want:z.want.indexOf(s)>=0,id:i,ph:Math.random()*9,num:s.him?3:4+rint(300),hop:0}));this.place(true);this.men.forEach(s=>{s.x=s.tx+430;s.go=1;});this.dusty(560,this.fl-12,8);
  const r1=two?['They','He']:lv===3?['He','She','They']:['He','She'],r2=lv===1?['is','is not']:lv===2?['is','is not','are']:two?['are','are not','is','is not']:['is','is not','are','are not'];q.who=r1;q.verb=r2;
  this.used=[];this.st={who:null,verb:null,word:null};this.tries=0;this.said=0;this.show=0;this.talk=null;this.act=0;this.idle=0;this.ph='come';this.w=1.25;this.vx=-60;this.beat=0;this.bn=-1;this.march();};
 g.march=()=>{for(let i=0;i<4;i++)Sound.tone(70+(i%2)*14,0.06,'square',0.05,null,i*0.13);};
 g.dusty=function(x,y,n){for(let i=0;i<n;i++)this.dust.push({x:x+(Math.random()-0.5)*50,y:y-Math.random()*6,t:0,d:0.5+Math.random()*0.5,v:(Math.random()-0.5)*40,z:3+rint(4)});if(this.dust.length>90)this.dust.splice(0,this.dust.length-90);};
 g.left=function(){return this.men.filter(s=>!s.out);};
 g.onHear=function(){if(this.q&&this.ph==='ask')S.speak(this.rt,this.q.say,true);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=4;};
 /* the best true sentence from here, as three tiles */
 g.next=function(){const q=this.q,row=this.left(),want=row.filter(s=>s.want),free=q.words.filter(w=>this.used.indexOf(w)<0);if(!want.length)return null;let sol=solve(row,want,free,4);if(!sol)sol=free;if(!sol.length)return null;
  const cut=w=>row.filter(s=>is(s,w)!==is(want[0],w)).length,w=sol.slice().sort((a,b)=>cut(b)-cut(a))[0],yes=is(want[0],w);return [q.two?'They':'He',(q.two?'are':'is')+(yes?'':' not'),w];};

 /* ================= the sentence ================= */
 g.tiles=function(){
  const q=this.q,o=[];if(!q)return o;const c=this.rt.c,th=this.th,m=Math.max(th,44),y1=this.fl+5,y2=y1+th+5;let x=8;
  for(const s of q.who){const w=Math.max(m,textW(c,s,16)+18);o.push({id:'who:'+s,s,x,y:y1,w,h:th,k:'who'});x+=w+5;}x+=9;
  for(const s of q.verb){const w=Math.max(m,textW(c,s,16)+18);o.push({id:'verb:'+s,s,x,y:y1,w,h:th,k:'verb'});x+=w+5;}this.sx=x+6;
  const n=q.words.length,w=Math.min(118,Math.floor((624-(n-1)*6)/n)),x0=Math.round(320-(n*w+(n-1)*6)/2);q.words.forEach((s,i)=>o.push({id:'word:'+s,s,x:x0+i*(w+6),y:y2,w,h:th,k:'word'}));return o;};
 g.targets=function(){if(!this.live()||this.busy>0)return [];return this.tiles().filter(b=>b.k!=='word'||this.used.indexOf(b.s)<0).map(b=>({id:b.id,x:b.x,y:b.y,w:b.w,h:b.h}));};
 g.pick=function(id){
  if(!this.live()||this.busy>0)return;const [k,s]=id.split(':'),st=this.st;this.idle=0;
  if(k!=='word'){st[k]=st[k]===s?null:s;Sound.pick();return;}
  if(!st.who){S.toast(this,'Who is '+s+'?',1.8);Sound.pop();return;}
  st.word=s;Sound.pick();this.tell();};
 g.oops=function(s,x,parts){/* an English mistake or the wrong soldier: one heart a visitor; after the second one the Sergeant helps */
  const rt=this.rt;this.tries++;rt.fxWrong(x,Math.max(120,this.fl-70));rt.markMiss(rt.turn);this.talk={who:s[0],s:s[1],t:3.2};this.clear=1.1;this.busy=1.1;S.speak(rt,[s].concat(parts||[]));
  if(!rt.failed&&!rt.ending&&this.tries>1){this.ph='help';this.w=1.5;this.line2=G.help;}};
 g.tell=function(){
  const rt=this.rt,q=this.q,st=this.st,not=/not$/.test(st.verb||''),are=/^are/.test(st.verb||''),b=X=>this.oops([BOSS,X],560),laugh=()=>this.left().forEach((s,i)=>{s.hop=0.5+(i%5)*0.07;});
  if(st.who==='She'){laugh();return b(G.she);}
  if(!st.verb)return b(st.who==='They'?G.gap2:G.gap);
  if(st.who==='He'&&are)return b(G.are);
  if(st.who==='They'&&!are)return b(G.is);
  if(st.who==='They'&&!q.two)return b(G.one);
  if(st.who==='He'&&q.two)return b(G.two);
  /* good English: is it true? */
  const w=st.word,row=this.left(),fit=s=>is(s,w)!==not,go=row.filter(s=>!fit(s)),line=st.who+' '+st.verb+' '+w+'.';
  this.said++;this.used.push(w);this.ph='move';this.w=1.35;this.stamp=0.35;this.goers=go;this.out=null;this.talk=null;
  if(!go.length){this.out='all';this.w=1.6;}else if(go.length===row.length)this.out='none';else if(go.some(s=>s.want))this.out='wrong';
  if(this.out!=='wrong'&&this.out!=='none'&&!rt.turn.missed&&!rt.turn.demo&&!rt.turn.hint&&w!==rt.turn.word.id&&S.word(w))rt.test(w,true);
  S.speak(rt,[[ME,line]]);};
 g.stampNow=function(){
  Sound.tone(62,0.12,'square',0.09);Sound.tone(48,0.18,'triangle',0.12);this.rt.shake(0.14);this.march();
  this.left().forEach(s=>{s.hop=0.16;});for(const s of this.goers){s.out=1;s.d=Math.random()*0.25;this.dusty(s.x,s.y,1);}this.place();
  if(this.goers.length>3&&!this.out&&this.said===1&&!(this.rt.talkT>0))this.talk={who:BOSS,s:pick(GO),t:1.4};};
 g.judge=function(){
  const rt=this.rt,q=this.q,w=this.st.word,row=this.left();this.st={who:null,verb:null,word:null};
  if(this.out==='none'||this.out==='wrong'){/* the right one went too: he comes back, with everyone who just left */
   const v=q.v,none=this.out==='none';for(const s of this.goers){s.out=0;s.lost=0;}this.used=this.used.filter(x=>x!==w);this.said--;this.place();this.ph='ask';
   if(!rt.turn.missed&&!rt.turn.demo&&w!==rt.turn.word.id&&S.word(w)){rt.turn.word=this.entry(w);if(!rt.dir.met.some(o=>o.id===w))rt.dir.met.push(rt.turn.word);}
   this.oops(none?[BOSS,G.none]:[v.v,(q.two?WAIT2+v.w+'s!':v.him?'Wait! That\'s my boyfriend!':WAIT+v.w+'!')],none?560:60);return;}
  if(row.length===(q.two?2:1)){this.found(false);return;}
  if(this.out==='all'){const x=w;this.talk={who:BOSS,s:ALL(x,!is(row[0],x)),t:2.4};S.speak(rt,[[BOSS,this.talk.s]]);}
  if(this.said>=4){rt.markMiss(rt.turn);Sound.wrong();if(rt.failed)return;this.ph='help';this.w=0.2;this.line2=G.four;return;}
  this.ph='ask';this.act=0;};
 /* the last one steps forward */
 g.found=function(helped){
  const rt=this.rt,q=this.q,k=this.kBig,w=this.left().filter(s=>s.want);this.ph='found';this.w=1.2;this.helped=helped;const n=w.length;
  w.forEach((s,i)=>{s.front=1;s.tx=(q.two?208:212)+i*34*k;s.ty=this.fl-5;s.tk=k;s.hop=0.4;s.glad=1;});
  this.left().filter(s=>!s.want).forEach(s=>{s.out=1;s.d=Math.random()*0.3;});if(!helped)rt.fxRight(212+26*k+(q.two?34*k:0),this.fl-40);if(rt.turn.special&&!helped)rt.fxHearts(140,this.fl-80);
  if(!rt.turn.missed&&!rt.turn.demo&&!rt.turn.hint)[q.v.w].concat(q.two?['they','are']:['he','is']).forEach(x=>{if(x!==rt.turn.word.id&&S.word(x))rt.test(x,true);});
  const s=q.v.him?HERFOUND:q.two?FOUND2(q.v.w):FOUND(q.v.w);this.talk={who:q.v.v,s,t:9};S.speak(rt,[[q.v.v,s]]);rt.endTurn();};
 g.onTimeUp=function(turn){this.fin.stop();this.st={who:null,verb:null,word:null};this.goers=[];this.left().forEach(s=>{if(s.want)s.hop=0.6;});this.lit=3;this.talk={who:BOSS,s:G.late,t:9};this.ph='late';this.w=1.4;this.shut=1;Sound.tone(80,0.5,'triangle',0.16);S.speak(this.rt,[[BOSS,G.late]]);this.rt.endTurn(turn);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.w=1.4;this.q=null;this.shut=1;this.talk={who:BOSS,s:G.end,t:99};Sound.tone(80,0.6,'triangle',0.16);S.speak(this.rt,[[BOSS,G.end]]);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.8,rt.speed());S.toastStep(this,dt);if(this.show>0)this.show-=dt;if(this.busy>0)this.busy-=dt;if(this.lit>0)this.lit-=dt;if(this.boom>0)this.boom-=dt;
  if(this.clear>0&&(this.clear-=dt)<=0&&this.ph!=='move')this.st={who:null,verb:null,word:null};
  if(this.talk&&this.talk.t<99&&!(rt.talkT>0&&this.talk.t>3)){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  /* people walk: into the row, out of it, a step forward */
  for(const s of this.men){if(s.lost)continue;if(s.hop>0)s.hop-=dt;if(s.d>0){s.d-=dt;continue;}const tx=s.out?700:s.tx,ty=s.out?s.y:s.ty,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),v=(s.out?430:s.go?460:230)*sp*dt;
   if(d>0.6){const m=Math.min(d,v);s.x+=dx/d*m;s.y+=dy/d*m;s.st=(s.st||0)+m;if(s.out&&Math.random()<dt*2)this.dusty(s.x,s.y,1);}else{s.st=0;s.go=0;s.x=tx;s.y=ty;if(s.out)s.lost=1;}
   if(!s.out)s.k+=((s.tk||1)-s.k)*Math.min(1,dt*6);}
  for(const p of this.dust){p.t+=dt;p.x+=p.v*dt;p.y-=9*dt;}this.dust=this.dust.filter(p=>p.t<p.d);
  const vt=this.ph==='leave'||this.ph==='gap'?-70:36;this.vx+=Math.max(-190*dt*sp,Math.min(190*dt*sp,vt-this.vx));
  /* the drum: a beat every two seconds of her time; faster at the very end */
  const l=this.live()?S.left(rt):null;if(l!=null){this.beats=Math.max(0,Math.ceil(l*20));if(this.beats!==this.bn){this.bn=this.beats;this.boom=0.3;if(!(rt.talkT>0))Sound.tone(l<0.25?96:82,0.2,'triangle',l<0.25?0.13:0.08);}}
  const sh=this.ph==='late'||this.ph==='end'?1:l==null?0:Math.max(0,(0.75-l)/0.75)*0.86,ga=this.q||this.over?sh:0;this.shut+=(ga-this.shut)*Math.min(1,dt*(ga>this.shut?3:2));
  this.dusk+=((this.over?1:Math.min(1,rt.progress()*0.85+(l==null?0:(1-l)*0.15)))-this.dusk)*Math.min(1,dt*1.5);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.ending)this.ask();}
  else if(this.ph==='come'){this.w-=dt;if(this.w<=0||this.men.every(s=>!s.go)&&this.vx>30){this.ph='ask';S.speak(rt,this.q.say,rt.turn.slow||rt.dir.slow);}}
  else if(this.ph==='ask'){if(!(rt.talkT>0))this.idle+=dt;}
  else if(this.ph==='move'){if(this.stamp>0){this.stamp-=dt;if(this.stamp<=0)this.stampNow();}this.w-=dt*(this.stamp>0?1:sp);if(this.w<=0&&!rt.ending)this.judge();}
  else if(this.ph==='help'){if(!(rt.talkT>0&&this.w>-3)){this.w-=dt;if(this.w<=0&&!rt.ending){if(this.line2){this.talk={who:BOSS,s:this.line2,t:4};S.speak(rt,[[BOSS,this.line2]]);this.line2=null;this.lit=3;this.w=0.5;}else this.found(true);}}else this.w-=dt;}
  else if(this.ph==='found'||this.ph==='late'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.talk=null;this.ph='leave';this.w=0.55;this.left().forEach(s=>{s.out=1;s.d=s.want?0:Math.random()*0.3;});}}}
  else if(this.ph==='leave'){this.w-=dt*sp;if(this.w<=0){this.ph='gap';this.w=0.1;this.q=null;}}
  else if(this.ph==='end'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.busy>0)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.55:0.3))return;this.act=0;let n=this.next();if(!n)return;
  if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err)n=pick([[n[0],null,n[2]],[this.q.two?'He':'She',n[1],n[2]],[n[0],/not/.test(n[1])?n[1].replace(' not',''):n[1]+' not',n[2]]]);
  const ts=this.tiles(),pts=['who','verb','word'].map((k,i)=>{if(!n[i]||this.st[k]===n[i])return null;const b=ts.find(q=>q.id===k+':'+n[i]);return b&&[b.x+b.w/2,b.y+b.h*0.6];}).filter(Boolean);
  /* one tap at a time, as she does it */const tap=i=>{if(i>=pts.length||!this.live())return;f.go([[pts[i][0],pts[i][1],0.16]],()=>tap(i+1),rt.turn&&rt.turn.demo?300:620);};tap(0);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{const im=civ('mother',0);c.imageSmoothingEnabled=false;c.drawImage(im,16,20,24,24,x-3,y-1,24,24);};
 /* the parade ground: sky, roofs and a pagoda far off, the rammed-earth wall, tower, banners, racks; drawn once a screen */
 g.scene=function(c){
  const v=this.rt.vw,key=[v.W,v.H,v.S,this.fl].join();if(!this._bg||this._bg.key!==key){
   const l=Math.ceil(v.l)+1,W=Math.ceil(v.W)+3,cv=document.createElement('canvas');cv.width=W;cv.height=Math.ceil(v.H);const q=cv.getContext('2d');q.translate(l,0);this.paint(q,-l,W-l,Math.ceil(v.H));this._bg={cv,key,l};}
  c.imageSmoothingEnabled=false;c.drawImage(this._bg.cv,-this._bg.l,0);};
 const roof=(c,x,y,w,h,o)=>{/* a low dark tile roof with a ridge and upturned corners; (x, y) is the left end of its ridge line */
  for(let i=0;i<h;i++){const e=Math.round(i*i/h*1.1);R(c,x-e,y+i,w+e*2,1,i%3===2?'#3c4048':'#565b66');}const e=Math.round(h*1.1)-1;for(let i=x-e+2;i<x+w+e;i+=5)R(c,i,y+2,1,h-2,'#3c4048');
  R(c,x-1,y-2,w+2,3,'#2f3239');R(c,x-1,y-2,w+2,1,'#7c828f');R(c,x-3,y-4,3,4,'#2f3239');R(c,x+w,y-4,3,4,'#2f3239');R(c,x-e-3,y+h-3,4,2,'#2f3239');R(c,x-e-5,y+h-5,3,2,'#2f3239');R(c,x+w+e-1,y+h-3,4,2,'#2f3239');R(c,x+w+e+2,y+h-5,3,2,'#2f3239');R(c,x-e,y+h,w+e*2,1,'#22242a');if(o)R(c,x-e+2,y+h+1,w+e*2-4,2,'#a8322c');};
 g.paint=function(c,a,b,H){
  const y=this.yB,top=y-46,W=b-a,rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})();
  /* a dry bright sky, gold near the roofs */
  const sky=['#8fc3d8','#a6cfd8','#c0d8d0','#dcdcc0','#f0dcac','#f8d898'],bh=Math.ceil(top/sky.length);sky.forEach((s,i)=>R(c,a,i*bh,W,bh+1,s));R(c,a,top-2,W,30,'#f8d898');
  for(const [x,yy,w] of[[180,0.45,50],[330,0.3,64],[600,0.5,46],[40,0.6,40]]){const q=Math.round(top*yy);R(c,x,q,w,3,'#fdf3d8');R(c,x+8,q-3,w-22,3,'#fdf3d8');R(c,x+4,q+3,w-14,2,'#ecdcb4');}
  /* far roofs and the pagoda over the wall */
  const far='#c0a27c',far2='#a98b69';for(let x=a-10;x<b;x+=44){const h=6+Math.floor(rnd()*9);R(c,x,top-h,40,h+4,far);R(c,x-3,top-h,46,3,far2);R(c,x+4,top-h-2,32,2,far2);}
  {const x=258;for(let i=0;i<5;i++){const w=30-i*4,yy=top-10-i*11;R(c,x-w/2,yy,w,11,'#d8bd92');R(c,x-w/2-3,yy,w+6,3,far2);R(c,x-1,yy+5,3,4,far2);}R(c,x-1,top-62,2,9,far2);}
  /* the wall: beaten earth in layers, a cap of tiles */
  R(c,a,top,W,46,'#cfa56a');for(let i=0;i<46;i+=6){R(c,a,top+i,W,1,'#b48a52');for(let k=0;k<W/9;k++)R(c,a+Math.floor(rnd()*W),top+i+1+Math.floor(rnd()*4),2+Math.floor(rnd()*4),1,rnd()<0.5?'#dcb67c':'#bd935a');}
  R(c,a,y-7,W,7,'#a87f4b');R(c,a,top-5,W,7,'#4b505a');R(c,a,top-5,W,1,'#7c828f');for(let x=a;x<b;x+=5)R(c,x,top-4,1,6,'#34373f');R(c,a,top+2,W,2,'#8f6a3c');
  /* the ground: packed earth, the ruts of carts, small stones */
  R(c,a,y,W,H-y,'#dcb880');for(let k=0;k<(H-y)*2.4;k++){const yy=y+Math.floor(rnd()*(H-y));R(c,a+Math.floor(rnd()*W),yy,2+Math.floor(rnd()*5),1,rnd()<0.5?'#e8c994':'#c9a267');}
  R(c,a,y,W,3,'#a87f4b');R(c,a,y+3,W,2,'#c39b61');for(const f of[0.3,0.36,0.72,0.8]){const yy=y+Math.round((this.fl-y)*f);for(let x=a;x<b;x+=8)R(c,x,yy+Math.round(Math.sin(x/70+f*9)*2),9,f>0.5?2:1,'#bd9459');}
  /* the watch tower behind the wall */
  {const x=164,yy=Math.max(30,top-32);for(const p of[x-14,x+11])R(c,p,yy+10,4,y-yy-46+36,'#a8322c'),R(c,p,yy+10,1,y-yy-10,'#cf5a48');R(c,x-17,yy+22,34,4,'#7a4424');R(c,x-17,yy+22,34,1,'#b9763f');for(let i=x-15;i<x+16;i+=5)R(c,i,yy+17,2,5,'#a8322c');R(c,x-16,yy+16,32,2,'#cf5a48');roof(c,x-13,yy+1,26,8);R(c,a,top+30,0,0,'#000');
   /* its foot is behind the wall */R(c,x-16,top,34,46,'#cfa56a');for(let i=0;i<46;i+=6)R(c,x-16,top+i,34,1,'#b48a52');R(c,x-16,top-5,34,7,'#4b505a');R(c,x-16,top-5,34,1,'#7c828f');for(let i=x-14;i<x+18;i+=5)R(c,i,top-4,1,6,'#34373f');R(c,x-16,top+2,34,2,'#8f6a3c');R(c,x-16,y-7,34,7,'#a87f4b');}
  /* plain red banners on poles, and racks of spears */
  for(const x of[222,320,418]){R(c,x,top-20,2,64,'#5a3a24');R(c,x,top-22,2,2,GOLD);R(c,x+2,top-17,15,30,LINE);R(c,x+2,top-16,14,28,'#c4342f');R(c,x+2,top-16,3,28,'#e25a4a');R(c,x+13,top-16,3,28,'#8f2324');R(c,x+5,top+12,3,3,'#dcb67c');R(c,x+11,top+12,3,3,'#dcb67c');}
  for(const x of[182,366,452]){R(c,x,y-14,34,3,'#6a3c20');R(c,x,y-14,34,1,'#a8683a');R(c,x+1,y-14,3,18,'#6a3c20');R(c,x+30,y-14,3,18,'#6a3c20');for(let i=0;i<5;i++){R(c,x+6+i*5,y-32,1,34,'#9a6a3c');R(c,x+5+i*5,y-37,3,5,'#dfe6ee');R(c,x+5+i*5,y-32,3,2,RED);}}
  /* a willow over the wall on the left, and peach blossom */
  R(c,97,top-18,5,16,'#6a4a30');for(let i=0;i<44;i++){const u=rnd()*2-1,x=99+Math.round(u*24),q=top-34+Math.round(u*u*12);R(c,x,q,3,5,rnd()<0.5?'#8dac55':'#a9c56a');R(c,x+1,q+4,1+(i%2),12+Math.floor(rnd()*(20-8*(1-Math.abs(u)))),['#6f8f42','#84a350','#a0bd62'][i%3]);}
  R(c,40,top-14,3,16,'#6a4a30');for(let i=0;i<46;i++)R(c,20+Math.floor(rnd()*44),top-28+Math.floor(rnd()*22),4,3,pick2(rnd));
  /* the gate house: red posts, white wall, a long tile roof; its doors are drawn live */
  const x=GX,gy=y-60;R(c,x-8,gy+10,106,54,'#efe4cc');R(c,x-8,gy+10,106,2,'#fffaf0');for(const p of[x-8,x+8,x+76,x+92]){R(c,p,gy+10,6,54,'#a8322c');R(c,p,gy+10,2,54,'#d4584a');R(c,p-1,y+1,8,4,'#8a7a68');}R(c,x+14,gy+12,62,52,'#3a2418');
  R(c,x+14,gy+14,62,38,'#e8c88c');R(c,x+14,gy+34,62,18,'#c99a60');R(c,x+20,gy+24,18,14,'#b98a5a');R(c,x+18,gy+22,22,3,'#565b66');R(c,x+50,gy+27,20,11,'#a97c50');R(c,x+48,gy+25,24,3,'#565b66');R(c,x+14,gy+52,62,12,'#d0a86e');
  roof(c,x+4,gy-6,82,16,1);};
 const GX=512,pick2=r=>{const k=r();return k<0.4?'#f6a9b4':k<0.8?'#fbd0d4':'#e07f92';};
 g.gate=function(c,t){const x=GX+14,y=this.yB-46,h=50,w=Math.round(31*Math.min(1,this.shut));for(const s of[0,1]){const q=s?x+62-w:x;if(w<2)continue;R(c,q,y,w,h,LINE);R(c,q+1,y+1,w-2,h-1,'#8e2a26');R(c,s?q+1:q+w-3,y+1,2,h-1,s?'#c0483c':'#641a1a');for(let j=6;j<h-4;j+=9)for(let i=4;i<w-3;i+=7)R(c,s?q+w-i-2:q+i,y+j,3,3,GOLDP);}
  /* lanterns that are lit when it gets dark */
  for(const p of[GX+5,GX+81]){const q=this.yB-42;R(c,p+1,q-4,1,4,LINE);step(c,p-4,q,11,12,LINE);step(c,p-3,q+1,9,10,this.dusk>0.35?'#ff9a3c':'#cf3a34');R(c,p-1,q+2,3,8,this.dusk>0.35?'#ffe08a':'#ee6a52');R(c,p-2,q+12,7,1,GOLDP);}};
 g.glow=function(c){if(this.dusk<0.35)return;for(const p of[GX+6,GX+82]){c.globalAlpha=0.1+0.05*Math.sin(this.rt.t*3+p);for(const r of[30,20,11]){c.fillStyle='#ffc860';c.beginPath();c.arc(p,this.yB-36,r,0,7);c.fill();}c.globalAlpha=1;}};
 /* the big drum: the beats that are left stand on its skin */
 g.drum=function(c,t){const x=536,y=this.fl-10,b=this.boom>0?Math.round(this.boom*6):0,l=S.left(this.rt),on=this.live()&&l!=null,cy=y-40;S.blob(c,x,y,30);
  for(const s of[-1,1]){R(c,x+s*20-3,cy-6,6,46,LINE);R(c,x+s*20-2,cy-5,4,44,'#a8322c');R(c,x+s*20-2,cy-5,1,44,'#d4584a');}R(c,x-26,y-8,52,6,LINE);R(c,x-25,y-7,50,4,'#7a2420');
  const cir=(r,f)=>{c.fillStyle=f;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));c.fillRect(x-w,cy+j,w*2,1);}};cir(27+b,LINE);cir(26+b,'#b8322c');cir(22+b,'#7a2420');cir(21+b,'#f3dfb4');cir(17,'#fbeccb');for(let i=0;i<12;i++){const a=i/12*6.283;R(c,Math.round(x+Math.cos(a)*24)-1,Math.round(cy+Math.sin(a)*24)-1,2,2,GOLD);}
  if(on)text(c,String(this.beats),x,cy+1,28,l<0.25?'#c4281f':INK,'center','J');
  if(this.boom>0){c.globalAlpha=this.boom*2;c.strokeStyle='#fff3d0';c.lineWidth=2;c.beginPath();c.arc(x,cy,30+(0.3-this.boom)*70,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}};
 g.put=function(c,im,x,y,k,flip){const Z=this.rt.vw.S,q=n=>Math.round(n*Z)/Z,kk=Math.max(1,Math.round(k*Z)/Z);c.imageSmoothingEnabled=false;if(flip){c.save();c.translate(q(x),0);c.scale(-1,1);c.drawImage(im,-CX*kk,q(y-FY*kk),CW*kk,CH*kk);c.restore();}else c.drawImage(im,q(x-CX*kk),q(y-FY*kk),CW*kk,CH*kk);};
 g.man=function(c,s,t){
  const walk=s.st>0,f=Math.floor(t*2.2+s.ph)%3===0?1:0,w=walk?1+Math.floor(s.st/13)%2:0,hop=s.hop>0?Math.abs(Math.sin(s.hop*9))*6:0;S.blob(c,s.x,s.y-1,(s.strong?15:11)*s.k);
  if(s.want&&(this.lit>0||this.ph==='found')){c.globalAlpha=0.5+0.3*Math.sin(t*7);c.fillStyle='#ffe25a';c.beginPath();c.ellipse(s.x,s.y-1,20*s.k,5*s.k,0,0,7);c.fill();c.globalAlpha=1;}
  this.put(c,soldier(s.glad&&!s.him&&s.mood!=='kind'&&s.front?s:s,w?0:f,w),s.x,s.y-hop,s.k);};
 /* the small painting in the visitor's hand: their soldier beside a red measuring post */
 g.picture=function(c){const q=this.q;if(!q||this.vx<0)return;const S1=this.rt.vw.S,two=q.two,k=Math.max(1,Math.floor(Math.min(66/(two?62:44),(this.fl-120)/74)*S1)/S1),w=Math.round((two?62:44)*k),h=Math.round(70*k),x=Math.round(this.vx+30),y=this.fl-10-h,men=this.men.filter(s=>s.want);
  c.globalAlpha=0.3;R(c,x+3,y+5,w,h,'#1a0c05');c.globalAlpha=1;R(c,x-1,y,w+2,h,LINE);R(c,x,y+1,w,h-2,'#fbf1d8');R(c,x+3,y+4,w-6,h-8,'#f3dfb0');R(c,x+3,y+h-12,w-6,8,'#d9b880');for(const yy of[y-4,y+h-2]){R(c,x-5,yy,w+10,6,LINE);R(c,x-4,yy+1,w+8,4,'#8a4a26');R(c,x-4,yy+1,w+8,1,'#c98550');R(c,x-5,yy+1,2,4,GOLDP);R(c,x+w+3,yy+1,2,4,GOLDP);}
  c.save();c.beginPath();c.rect(x+1,y+2,w-2,h-4);c.clip();men.forEach((s,i)=>this.put(c,soldier(s,0,0),x+(two?w*(i?0.74:0.26):w/2),y+h-7,k));c.restore();};
 g.bubble=function(c,o){
  const rt=this.rt,s=o.s,f=o.p!=null,w=Math.round((s?textW(c,s,14)+36:34)+(f?20:0)),h=27,x=Math.round(o.right?634-w:6),y=39+(rt.vw.top||0),tx=Math.max(x+14,Math.min(x+w-14,o.tx)),n=Math.max(6,Math.min(30,Math.round(o.head-y-h-2)));
  rt.bubbles[s?'text':'listen']=(rt.bubbles[s?'text':'listen']|0)+1;panel(c,x,y,w,h,'#ffffff');for(let i=0;i<n;i++){const u=7*(1-i/n);R(c,tx-u,y+h-1.5+i,u*2,1.2,INK);if(u>1.8)R(c,tx-u+1.4,y+h-2+i,u*2-2.8,1.2,'#fff');}
  if(f)P.face(c,x+8+P.faceX(o.p,rt.t),y+5.5,o.p,15/13);P.speaker(c,x+w-18,y+8,o.on,rt.t);if(s)text(c,s,x+8+(f?20:0),y+13,14,INK);};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,fl=this.fl,q=this.q,turn=rt.turn,k=this.kBig,a=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3;this.scene(c);this.gate(c,t);
  const all=this.men.filter(s=>!s.lost).map(s=>[s.y,()=>this.man(c,s,t)]);all.push([fl-10,()=>this.drum(c,t)]);
  const bh=this.talk&&this.talk.who===BOSS&&rt.speaking>0;all.push([fl-3,()=>{S.blob(c,606,fl-4,20*k);this.put(c,soldier({tall:true,strong:true,old:false,mood:'',boss:true},0,0),606,fl-3-(bh&&Math.floor(t*7)%2?1:0),k,false);}]);
  const kv=q?q.v.who:this.over?'her':null;if(kv&&this.vx>-60)all.push([fl-2,()=>{const w=Math.abs(this.vx-36)>1?Math.abs(Math.sin(t*11))*4:0;S.blob(c,this.vx-4,fl-3,12*k);this.put(c,civ(kv,Math.floor(t*1.5)%2),this.vx-4,fl-3-w,k);}]);
  all.sort((x,y)=>x[0]-y[0]).forEach(x=>x[1]());
  for(const p of this.dust){c.globalAlpha=0.55*(1-p.t/p.d);step(c,Math.round(p.x),Math.round(p.y),p.z+4,p.z+2,'#efd7a6');c.globalAlpha=1;}
  /* gold light, then blue */
  c.globalCompositeOperation='multiply';c.globalAlpha=0.3*(1-this.dusk);R(c,a,0,W,fl,'#ffdc9a');c.globalAlpha=0.5*this.dusk;R(c,a,0,W,fl,'#7384c8');c.globalAlpha=1;c.globalCompositeOperation='source-over';this.glow(c);
  if(q)this.picture(c);
  /* what they say */
  if(q&&(this.ph==='ask'||this.ph==='move')&&!(this.talk&&this.talk.who!==BOSS)&&!(this.talk&&textW(c,this.talk.s,14)+textW(c,q.line,14)>520)){const w=rt.written(turn)||this.level<3||this.tries>0;this.bubble(c,{s:w?q.line:'',tx:this.vx,head:fl-3-62*k,p:this.ph==='ask'?S.left(rt):null,on:rt.speaking>0&&!this.talk&&this.ph==='ask'});}
  if(this.talk){const b=this.talk.who===BOSS;this.bubble(c,{s:this.talk.s,right:b,tx:b?606:this.vx,head:fl-3-62*k,p:null,on:rt.speaking>0});}
  if(this.ph==='found')this.men.filter(s=>s.front&&!s.out).forEach(s=>{if(s.st===0)P.plate(c,String(s.num),s.x,s.y-62*s.k-24,{h:20,fill:GOLD,foot:'#d99a1c'});});
  this.tray(c,t,a,W);
  this.fin.g.rt=rt;this.fin.draw(c);};
 /* the tray: who and the verb, what she says so far, then the describing words */
 g.tray=function(c,t,a,W){
  const rt=this.rt,fl=this.fl,v=rt.vw,q=this.q,st=this.st;R(c,a,fl,W,Math.ceil(v.H)-fl+1,INK);R(c,a,fl+1,W,Math.ceil(v.H)-fl,'#6a3a20');R(c,a,fl+1,W,2,'#b9763f');for(let y=fl+12;y<v.H;y+=13)R(c,a,y,W,1,'#54290f');if(!q)return;
  const off=!this.live()||this.busy>0,hint=this.show>0&&this.live()?this.next():null;let glow=null;if(hint){const i=st.who!==hint[0]?0:st.verb!==hint[1]?1:2;glow=['who','verb','word'][i]+':'+hint[i];}
  for(const b of this.tiles()){const used=b.k==='word'&&this.used.indexOf(b.s)>=0,on=st[b.k]===b.s,lit=glow===b.id;
   if(used){step(c,b.x,b.y,b.w,b.h,'#54290f');text(c,b.s,b.x+b.w/2,b.y+b.h/2-0.5,16,'#b98a5c','center');continue;}
   const col=b.k==='who'?'#dcebf6':b.k==='verb'?'#f8dcd2':'#fff4dc',foot=b.k==='who'?'#a3c0d6':b.k==='verb'?'#dba596':'#e2c48f';
   if(lit){c.globalAlpha=0.6+0.4*Math.sin(t*8);step(c,b.x-3,b.y-3,b.w+6,b.h+6,'#fff3a0');c.globalAlpha=1;}
   panel(c,b.x,b.y+(on?1:0),b.w,b.h-(on?1:0),on?GOLD:col,{foot:on?'#d99a1c':foot,flat:on});c.globalAlpha=off&&!on?0.55:1;text(c,b.s,b.x+b.w/2,b.y+b.h/2-1+(on?1:0),16,INK,'center');c.globalAlpha=1;}
  /* her sentence, with her own small face, and how many she has left */
  const x=this.sx,y=fl+5,w=632-x,h=this.th;step(c,x,y,w,h,INK);step(c,x+1.5,y+1.5,w-3,h-3,'#fffdf4');const im=civ('her',0),z=Math.min(28,h-6);c.imageSmoothingEnabled=false;c.drawImage(im,14,15,28,28,x+4,y+h-3-z,z,z);
  const s=[st.who,st.verb,st.word].filter(Boolean).join(' ')+(st.word?'.':''),tx=x+z+9;const tip=this._tt>0?this._ts:!s&&this.live()&&!rt.isAuto()&&this.idle>4&&!this.used.length?'Tap three words.':'';/* a short word of help stands where her sentence will be, never over the soldiers */
  if(tip)text(c,tip,tx,y+h/2+1,14,'#a5462c');else if(s)text(c,s,tx,y+h/2,17,INK);else{for(let i=0;i<3;i++)R(c,tx+i*30,y+h/2+6,22,2,'#d2bf98');}
  for(let i=0;i<4;i++){const px=x+w-40+i*9;R(c,px,y+4,7,7,INK);R(c,px+1,y+5,5,5,i<4-this.said?'#2f9e68':'#e2d4b4');}};

 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){
  const seen={},out=[],add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;out.push([v,s]);}};
  VIS.forEach(v=>{add(v.v,ISMY(v.w));add(v.v,FOUND(v.w));add(v.v,WAIT+v.w+'!');if(v.two){add(v.v,AREMY(v.w));add(v.v,FOUND2(v.w));add(v.v,WAIT2+v.w+'s!');}});
  add(BOSS,WHOISHE);add(ME,ISMY(HERS.w));add(ME,HERFOUND);add(ME,"Wait! That's my boyfriend!");
  ADJ.forEach(w=>{['He is ','He is not ','They are ','They are not '].forEach(s=>add(ME,s+w+'.'));add(BOSS,ALL(w));add(BOSS,ALL(w,1));});
  Object.values(G).forEach(s=>add(BOSS,s));return out;};
 return g;
});
})();

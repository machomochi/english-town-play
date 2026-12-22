/* EnglishTown fun break: Spelling Bee (the school playground, with Miss Chen and the children). Daniel, 16 Dec:
   "How do you spell carrot again? And of course you don't show the word. You're like C-A-R-R-O-T."
   She hears the word (Miss Chen, or a child who forgot how to spell it) and sees its picture, never the word. She spells it
   with letter tiles (the word's letters and a few look-alikes: c/k/s, b/p/d, m/n, the vowels) or by typing on a keyboard.
   A tile can be used again (C-A-R-R-O-T). Each word has a clock; a wrong letter or a word run out of time rings one of her
   three bells. Three bells and she is out; fifteen words and she wins the bee. The score is how many words she spelled.
   Words: picture words she has met first (lib.takeWords: food, drinks, fruit, clothes, the body, home, town, animals...),
   short ones first, longer at higher levels: level 1 three or four letters, 2 up to five, 3 up to seven.
   On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins. The lines are listed by allLines() for the
   voice builder (game/tools/minigame-lines.js). Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,person,Sound,PAL,CUST,clockBar,drawIcon,listenIcon,takeWords}=MiniGames.lib;
const TAKES=['food','drink','fruit','vegetable','clothes','body','home','tableware','transport','outdoors','people','number'];
/* pictures that could mean something else (a man pointing is not clearly "you") stay out */
const SKIP=new Set(['you','name','people','man','woman','friend','family','room','light','sky','wind','ice']);
const fits=w=>!!w&&TAKES.indexOf(w.group)>=0&&!SKIP.has(w.id)&&w.pic!==false&&/^[a-z]+$/.test(w.t||'');
const LEN=[null,[3,4],[3,5],[4,7]],TILES=[null,8,10,12],TIME=[null,[14,2.2],[12,2],[10,1.8]],WIN=15,BELLS=3;
/* look-alike and sound-alike letters: the decoys she might really pick */
const NEAR={a:'eou',e:'ai',i:'ey',o:'au',u:'oa',y:'i',b:'pd',p:'b',d:'bt',t:'d',c:'ks',k:'c',s:'cz',z:'s',m:'n',n:'m',r:'l',l:'r',g:'jk',j:'g',f:'v',v:'fw',w:'v',h:'n',q:'k',x:'s'};
const CHEN={k:K,h:'#1e1e1e',s:'#f0c9a0',p:'#e07a5f',b:'#3d405b',sheet:'passer-lily'};
/* who asks: Miss Chen, or one of the children who forgot (the same one for a word every time, so each line has one voice) */
function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function asker(t){return hash(t)%2?'girl':'chen';}
function line(t){return asker(t)==='girl'?'How do you spell '+t+' again?':'How do you spell '+t+'?';}
/* is the word's picture really there? (a card that loads, or a code-drawn icon): never a letter box that gives a letter away */
const ok={},there=w=>ok[w.id]===true&&!!(MiniGames.lib.iconCanvas(w)||MiniGames.lib.cardImg(w));/* and already here to draw: no empty card for a moment */
function probe(w){if(ok[w.id]!==undefined)return;ok[w.id]=null;
 try{if(MiniGames.lib.iconCanvas&&MiniGames.lib.iconCanvas(w)){ok[w.id]=true;return;}}catch(e){}
 if(!MiniGames.lib.cardId(w)){ok[w.id]=false;return;}/* drawIcon would draw a letter box for it */
 const im=new Image();im.onload=()=>{ok[w.id]=true;};MiniGames.lib.cardImg(w);im.onerror=()=>{ok[w.id]=false;};
 const me=document.querySelector('script[src*="minigames/minigames.js"]'),base=me?me.src.replace(/minigames\/[^/]*$/,''):'';im.src=base+'assets/cards/card-'+w.id+'.png';}

MiniGames.titles.bee='Spelling Bee';
MiniGames.register('bee',function(){
 const g={voice:'chen',controls:'tap',typing:true,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'SPELLING BEE',hearHint:false,hintKey:false,
  card:{host:'Miss Chen',goal:'Listen and spell the word.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const [a,b]=LEN[this.level];
  this.pool=takeWords(list,ctx,{takes:TAKES,n:60,only:w=>fits(w)&&w.t.length>=a&&w.t.length<=b});this.pool.forEach(probe);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' word':' words'),hud:c=>this.hud(c)});
  this.score=0;this.bells=BELLS;this.used=new Set();this.word=null;this.wait=0.4;this.show=0;this.shake=0;this.done=false;this.autoT=0;this.cheer=0;
  /* typing: letters spell (P too, so Escape pauses this game); g.typing tells the checks */
  const me=this,proto=Object.getPrototypeOf(rt).onKey;
  rt.onKey=function(e,down){const k=(e.key||'').toLowerCase();
   /* the arrows pick a tile and E takes it (keyboard without typing): E then means "take", not the letter */
   if(/^arrow/.test(k)){me.arrows=true;return proto.call(this,e,down);}
   if(k==='e'&&me.arrows&&this.selId!=null)return proto.call(this,e,down);
   if(/^[a-z]$/.test(k)&&this.state==='play'&&!this.paused&&!this.isAuto()&&me.word&&!me.show){e.preventDefault();e.stopImmediatePropagation();if(down&&!e.repeat){me.arrows=false;me.type(k);}return;}
   return proto.call(this,e,down);};};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.next=function(){const rt=this.rt;if(this.done)return;
  let cand=this.pool.filter(w=>there(w)&&!this.used.has(w.id));
  if(!cand.length){this.used.clear();cand=this.pool.filter(w=>there(w));}
  if(!cand.length){this.wait=0.2;return;}  /* pictures still loading */
  /* short words first, longer ones as she goes */
  cand.sort((a,b)=>a.t.length-b.t.length);const k=Math.min(cand.length-1,Math.floor(this.score/3)+Math.floor(Math.random()*3));
  const w=cand[k];this.used.add(w.id);const t=w.t;
  const need=[...new Set(t)];let n=Math.max(TILES[this.level],need.length+2),dec=[];
  need.forEach(ch=>(NEAR[ch]||'').split('').forEach(d=>{if(need.indexOf(d)<0&&dec.indexOf(d)<0)dec.push(d);}));
  dec=shuffle(dec);while(need.length+dec.length<n){const d='abcdefghiklmnoprstuw'[Math.floor(Math.random()*20)];if(need.indexOf(d)<0&&dec.indexOf(d)<0)dec.push(d);}
  this.tiles=shuffle(need.concat(dec.slice(0,n-need.length)));
  this.word=w;this.got=0;this.time=TIME[this.level][0]+t.length*TIME[this.level][1];this.timeMax=this.time;this.said=line(t);
  if(window.UI)UI.answer=t;this.ask(false);};
 g.ask=function(slow){const rt=this.rt,v=rt.voice;rt.voice=asker(this.word.t);rt.say(this.said,slow);rt.voice=v;this.who=asker(this.word.t);};
 g.onHear=function(){if(this.word)this.ask(true);return true;};
 g.type=function(ch){const rt=this.rt;if(this.done||!this.word||this.show||rt.state!=='play')return;const t=this.word.t,i=this.tiles.indexOf(ch),tx=this.tileX(i<0?0:i),ty=this.tileY(i<0?0:i);
  if(t[this.got]===ch){this.got++;Sound.pick&&Sound.pick();this.pop={i,t:0.15};
   if(this.got>=t.length){this.score++;this.cheer=1.2;rt.fxRight(160,98);if(window.UI)UI.answer=null;
    if(this.score>=WIN){this.end(true);return;}this.word=null;this.wait=0.9;}
  }else{rt.fxWrong(i<0?160:tx+13,i<0?98:ty+12);this.shake=0.3;this.ring();}};
 g.ring=function(){this.bells--;if(this.bells<=0){this.show=1.6;this.out=true;}};
 g.end=function(){if(this.done)return;this.done=true;const n=this.score;
  this.rt.funEnd({won:n>0,score:n,text:n>=WIN?'You won the spelling bee!':n>0?'Out! '+n+(n===1?' word':' words')+' spelled.':'Out of the bee!'});};
 g.tileX=function(i){const n=this.tiles.length,per=Math.ceil(n/2),row=i<per?0:1,inRow=row?n-per:per,col=row?i-per:i;return Math.round(160-inRow*29/2+col*29+1);};
 g.tileY=function(i){const per=Math.ceil(this.tiles.length/2);return i<per?112:140;};
 g.targets=function(){if(this.done||!this.word||this.show)return [];const out=this.tiles.map((ch,i)=>({id:'t'+i,x:this.tileX(i),y:this.tileY(i),w:27,h:25}));
  out.push({id:'hear',x:44,y:58,w:96,h:25});return out;};
 g.pick=function(id){if(id==='hear'){this.onHear();return;}const i=+String(id).slice(1);if(this.tiles&&this.tiles[i])this.type(this.tiles[i]);};
 g.update=function(dt){const rt=this.rt;if(this.cheer>0)this.cheer-=dt;if(this.shake>0)this.shake-=dt;if(this.pop&&(this.pop.t-=dt)<=0)this.pop=null;
  if(this.done)return;
  if(this.show>0){this.show-=dt;if(this.show<=0){this.show=0;if(this.out){this.end();return;}this.word=null;this.wait=0.3;}return;}
  if(!this.word){this.wait-=dt;if(this.wait<=0)this.next();return;}
  if(!(rt.talkT>0)){this.time-=dt;if(this.time<=0){this.time=0;rt.fxWrong(160,98);this.bells--;this.show=1.8;if(this.bells<=0)this.out=true;return;}}
  /* self-play: the next right letter at a person's pace (or, in a sloppy check run, sometimes a wrong one) */
  if(rt.isAuto()&&!(rt.talkT>0)){this.autoT-=dt;if(this.autoT<=0){this.autoT=0.45;let ch=this.word.t[this.got];
   if(rt.err&&Math.random()<rt.err*0.4){const o=this.tiles.filter(x=>x!==ch);if(o.length)ch=pick(o);}rt.selId='t'+this.tiles.indexOf(ch);this.type(ch);}}};
 g.hud=function(c){const s=this.score;frame(c,4,4,62,16,'#fdf8ec');wtxt(c,s+(s===1?' word':' words'),35,12,K,9);
  for(let i=0;i<BELLS;i++)bell(c,70+i*13,5,i<this.bells);
  if(this.word&&!this.show)clockBar(c,118,4,96,Math.max(0,this.time/this.timeMax));};
 function bell(c,x,y,on){const a=on?'#ffd43b':'#8a8478',d=on?'#c89a10':'#6a655c';R(c,x+3,y,4,2,K);R(c,x+2,y+2,6,1,K);R(c,x+1,y+3,8,7,K);R(c,x,y+10,10,2,K);
  R(c,x+3,y+1,4,2,a);R(c,x+2,y+3,6,7,a);R(c,x+1,y+10,8,1,a);R(c,x+3,y+4,1,4,'#fff6c0');R(c,x+7,y+4,1,6,d);R(c,x+4,y+12,2,2,K);}
 g.draw=function(c,t){const rt=this.rt;
  /* the school playground: a brick wall with a chalkboard, the yard, a bench of children */
  /* the painted classroom (assets/world/bg-classroom.png, 18 Dec; Daniel: no code-drawn rooms): its own board, desk and bench */
  const pc=MiniGames.lib.paint(c,'assets/world/bg-classroom.png');
  /* Miss Chen as on the title card and in Hopscotch, and two of her children by the bench: painted, one style (22 Dec; there was an old man on the children's bench) */
  if(pc){const fig=(n,x,y,h)=>{const f=MiniGames.lib.pic('assets/characters/figure-'+n+'.png');if(!f)return;const w=h*f.naturalWidth/f.naturalHeight;c.globalAlpha=0.3;c.fillStyle=K;c.beginPath();c.ellipse(x,y,w*0.45,2.5,0,0,7);c.fill();c.globalAlpha=1;
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(f,x-w/2,y-h,w,h);c.imageSmoothingEnabled=false;};
   const hop=i=>this.cheer>0?Math.abs(Math.sin(t*10+i))*4:0;fig('chen',36,137,52);fig('patient-w',264,128-hop(0),36);fig('patient-m',290,130-hop(1),36);}
  else{
  R(c,0,0,W,96,'#c9765a');for(let y=2;y<96;y+=6)for(let x=(y/6%2)*8-8;x<W;x+=16)R(c,x,y,15,5,'#b5654c');
  R(c,0,92,W,4,'#8a5a42');R(c,0,96,W,H-96,'#d9cdb3');for(let x=0;x<W;x+=22)R(c,x,96,1,H-96,'#cbbd9e');
  frame(c,110,18,100,52,'#2f5d4a','#5e3a24');R(c,112,20,96,48,'#2f5d4a');
  R(c,116,62,16,1,'#e8efe8');R(c,190,26,12,1,'#e8efe8');R(c,186,30,16,1,'#e8efe8');R(c,114,68,92,2,'#8a5a32');R(c,140,67,8,2,'#f3f5f6');
  /* the bench of children: they cheer when she gets a word */
  R(c,250,96,66,4,'#8a5a32');R(c,252,100,2,8,'#5e3a24');R(c,310,100,2,8,'#5e3a24');
  [[262,CUST[0]],[282,CUST[5]],[302,CUST[4]]].forEach(([x,p],i)=>{const hop=this.cheer>0?Math.abs(Math.sin(t*10+i))*4:0;person(c,x,98,p,hop,i===2,false);});
  person(c,30,106,CHEN,0,false,true);}
  if(!this.word&&!this.show)return;
  const w=this.word;
  /* the picture, on the board: never the word */
  if(w){const bx=pc?145:150,by=pc?25:24;frame(c,bx,by,40,40,'#fff');drawIcon(c,w,bx+2,by+2,3);}
  /* the bubble: who asks, and the ear to hear it again (her tap) */
  if(w&&!this.show){const kid=this.who==='girl';/* 112 wide (was 96: the words touched its left edge and the ear stuck out on the right; text check 16 Dec) */
   frame(c,34,58,112,25,'#fff');if(kid){R(c,145,66,4,4,K);R(c,145,67,3,2,'#fff');}else{R(c,32,70,3,4,K);R(c,33,71,2,2,'#fff');}
   wtxt(c,'How do you spell',76,70.5,K,9);listenIcon(c,114,61,rt.speaking>0,t);}
  /* the blanks */
  if(w){const n=w.t.length,bw=16,x0=Math.round(160-(n*bw+(n-1)*2)/2),sh=this.shake>0?Math.round(Math.sin(t*60)*2):0;
   for(let i=0;i<n;i++){const x=x0+i*(bw+2)+sh,y=88;frame(c,x,y,bw,18,i<this.got?'#fff8d6':'#fdf8ec');
    if(i<this.got)txt(c,w.t[i].toUpperCase(),x+bw/2,y+9.5,'#3b2a4d',13.5);
    else if(this.show)txt(c,w.t[i].toUpperCase(),x+bw/2,y+9.5,'#c0504d',13.5);
    else R(c,x+4,y+14,bw-8,1,'#8a8478');}}
  /* the letter tiles */
  if(w&&!this.show)this.tiles.forEach((ch,i)=>{const x=this.tileX(i),y=this.tileY(i),up=this.pop&&this.pop.i===i?-2:0,sel=rt.selId==='t'+i&&rt.isAuto();
   frame(c,x,y+up,27,25,sel?'#ffe9a8':'#f4ecd8');R(c,x+1,y+up+21,25,3,'#d9cdb3');txt(c,ch.toUpperCase(),x+13.5,y+up+11,K,13.5);});
  if(this.show&&w)wtxt(c,this.out?'Ding! That was your last bell.':'Out of time! Here it is.',160,120,'#8e1c22',10);};
 g.allLines=function(words){const out=[];Object.values(words||{}).forEach(w=>{if(fits(w)&&w.t.length>=3&&w.t.length<=7)out.push([asker(w.t),line(w.t)]);});return out;};
 return g;
});
})();

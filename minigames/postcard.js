/* EnglishTown mini-game: Postcard Counter (plans/march-plan.md, Central Square's post office; idea 265). Built ahead of March.
   She helps at the post office counter. A customer tells her what to write on a postcard, one line at a time ("I live in the
   city now." "See you on Sunday!"). The postcard already has the line written with one gap; she drops the right word stamp
   into it. The wrong stamps are near words: words that would fit the same line (Sunday against Saturday, tea against coffee),
   so she has to listen, not guess. Three lines make a card; the customer pays and the next one steps up.
   Reading and writing, which no other game does yet.
   Tested words: the word in each gap (the turn's word). A wrong stamp costs the heart, once.
   Levels (rulebook 6): 1 the stamps show a picture and the word, 3 stamps; 2 words only, 4 stamps; 3 words only, 5 stamps
   (6 when the line allows). The voice always says the line; the gap's word is never written anywhere but on its stamp.
   The queue at the counter grows faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: from the curriculum (takes by group), never typed as a list to teach. LINES only says which sentence each kind of
   word fits and which words make sense in it. No story names (the card says "Hi!" and "Love,"). Every line is in
   g.allLines() for the voice builder. Needs minigames.js and callkit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,pick,shuffle,drawIcon,person,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* the lines a postcard can have: the sentence around the gap, and the words that make sense there */
const LINES=[
 {s:['See you on %!','I am free on %.'],ids:['monday','tuesday','wednesday','thursday','friday','saturday','sunday']},
 {s:['Today I went to the %.','My flat is near the %.'],ids:['park','market','bank','hotel','station','shop','clinic','bridge']},
 {s:['Please say hello to your %!','I miss my %.'],ids:['mother','father','sister','brother','family','friend']},
 {s:['I drink % every morning.','They have very good % here.'],ids:['coffee','tea','milk','water','juice']},
 {s:['I eat % for lunch.','I had % for dinner.'],ids:['bread','rice','noodles','soup','toast','cake','fish','chicken','cheese','meat','tofu']},
 {s:['It is very % here.','Today it is very %.'],ids:['hot','cold']},
 {s:['The food here is very %.','Everything here is %.'],ids:['good','cheap','expensive','nice','sweet']},
 {s:['I have a new % coat.','My new bag is %.'],ids:['red','blue','green','yellow','black','white','pink','purple','brown','grey']},
 {s:['I have % new friends.','I saw % cats today.'],ids:['two','three','four','five','six','seven','eight','nine','ten']},
 {s:['I bought a new %.','My new % is very pretty.'],ids:['hat','bag','dress','shirt','coat','skirt','jacket','scarf','cap','ring','sweater']},
 {s:['There is a % in my street.','I saw a % in the park.'],ids:['cat','dog','bird','tree']},
 {s:['I % my new job.','I % the city.'],ids:['love']},
 {s:['I go to work by %.','I took a % today.'],ids:['bus','car','taxi','bike']}];
const lineOf=id=>LINES.find(l=>l.ids.indexOf(id)>=0);
const say=(s,w)=>s.replace('%',String(w.t||w.id));
const thanks=['Thank you! How much is a stamp?','Lovely! My mum will be so happy.','Perfect. Thanks for your help!'];
const firsts=['Can you help me write a postcard?','Hello! Can you write my postcard, please?','Hi! I want to send a postcard.'];

MiniGames.titles.postcard='Postcard Counter';
MiniGames.register('postcard',function(){
 const g={voice:'nar',rulebook:true,controls:'tap',clock:[0,22,20,18],cfg:{warm:2,rush:8},minWords:4,maxWords:10,title:'POSTCARD COUNTER',hintKey:true,
  card:{host:'The post office',goal:'Listen, then put the right word in each gap.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;
  this.nStamp=[0,3,4,5][lv];this.cfg={warm:2,rush:[0,7,8,8][lv]};
  const D=(window.DATA&&DATA.WORDS)||{},groups=[...new Set(LINES.flatMap(l=>l.ids).filter(id=>D[id]).map(id=>D[id].group))];
  /* only words with a line that has at least two words she could mix up (so there are near words to offer) */
  const ok=w=>{const l=lineOf(w.id);return !!l&&l.ids.filter(id=>D[id]).length>=2;};
  this.pool=MiniGames.lib.takeWords(list,ctx,{takes:groups,n:12,only:ok});
  return this.pool.slice(0,10);};
 g.init=function(rt){this.rt=rt;this.card=null;this.cur=null;this.wait=0.6;this.auto={};this.k=0;this.queue=[];this.arrive=1;this.flies=[];this.cards=0;
  for(let i=0;i<2;i++)this.queue.push({pal:pick(CUST),x:340});};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){const c=this.cur;if(c)this.rt.say(c.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.cur)return;this.rt.hint();this.cur.glow=1.6;};
 /* the stamps: the word, then words she mixed up with it that fit the line, then other words that fit the line */
 g.stampsFor=function(w){const D=(window.DATA&&DATA.WORDS)||{},l=lineOf(w.id),fit=id=>l.ids.indexOf(id)>=0;
  const ids=[w.id];this.rt.choices(w,this.nStamp+2,this.pool).forEach(x=>{if(fit(x.id)&&ids.length<this.nStamp&&ids.indexOf(x.id)<0)ids.push(x.id);});
  shuffle(this.pool.filter(x=>fit(x.id))).forEach(x=>{if(ids.length<this.nStamp&&ids.indexOf(x.id)<0)ids.push(x.id);});
  /* a line with few words she has met: the line's other words from this month (never a word from a month to come) */
  shuffle(l.ids.filter(id=>D[id])).forEach(id=>{if(ids.length<this.nStamp&&ids.indexOf(id)<0)ids.push(id);});
  const ws=shuffle(ids).map(id=>this.pool.find(x=>x.id===id)||Object.assign({id},D[id]));
  const cols=2,sw=50,sh=26;return ws.map((x,i)=>({w:x,id:'s-'+x.id,x:200+(i%cols)*(sw+4),y:54+Math.floor(i/cols)*(sh+4),wd:sw,ht:sh,shake:0}));};
 g.newLine=function(t){const w=t.word,l=lineOf(w.id);this.k++;
  /* a new customer and a blank card every three lines */
  if(!this.card||this.card.lines.length>=3){const q=this.queue.shift()||{pal:pick(CUST)};this.queue.push({pal:pick(CUST),x:340});
   this.card={pal:q.pal,x:q.x||320,lines:[],done:0,leave:0,tint:pick(['#fdf3d8','#e8f2fb','#fbe9ee'])};this.cards++;}
  /* a sentence not on this card yet, so one card never says the same thing twice */
  const used=this.card.lines.map(x=>x.s),sv=l.s.find(x=>used.indexOf(x)<0)||l.s[0],said=say(sv,w);this.cur={word:w,line:l,s:sv,said,glow:0,filled:null};this.card.lines.push(this.cur);
  this.stamps=this.stampsFor(w);this.auto={};
  this.rt.say(this.card.lines.length===1?firsts[this.cards%3]+' '+said:said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const c=this.cur;if(!c||c.filled||!this.rt.turn||this.rt.turn.done)return [];return this.stamps.map(s=>({id:s.id,x:s.x,y:s.y,w:s.wd,h:s.ht}));};
 g.pick=function(id){const rt=this.rt,c=this.cur,turn=rt.turn;if(!c||c.filled||!turn||turn.done)return;const st=this.stamps.find(s=>s.id===id);if(!st)return;
  if(st.w.id===c.word.id){c.filled=c.word;rt.fxAt={x:st.x+25,y:st.y+13};rt.fxRight(st.x+25,st.y+13);if(turn.special&&rt.fxHearts)rt.fxHearts(st.x+25,st.y);
   this.flies.push({w:st.w,x:st.x+25,y:st.y+13,t:0,line:this.card.lines.length-1});Sound.pick&&Sound.pick();
   const last=this.card.lines.length>=3;if(last){CALL.say(this,thanks[this.cards%3]);this.card.done=1;this.card.leave=0;Sound.coin&&Sound.coin();}
   rt.endTurn();this.wait=(last?1.6:0.9)/this.sp();return;}
  st.shake=0.5;rt.fxWrong(st.x+25,st.y+13);CALL.say(this,['No, I said something else.','Hmm, not that word.',"That's not what I said."][this.k%3]);
  if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const c=this.cur;if(c){c.glow=1.6;c.filled=c.word;c.late=true;}CALL.say(this,"It's okay, I'll write that one.",1.6);
  if(this.card&&this.card.lines.length>=3){this.card.done=1;this.card.leave=0;}this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;(this.stamps||[]).forEach(s=>{if(s.shake>0)s.shake-=dt;});
  this.flies.forEach(f=>f.t+=dt*2.5);this.flies=this.flies.filter(f=>f.t<1);
  this.arrive-=dt*this.sp()*0.3;if(this.arrive<=0){this.arrive=1;if(this.queue.length<3)this.queue.push({pal:pick(CUST),x:340});}
  this.queue.forEach((q,i)=>{const tx=300+i*12;q.x+=(tx-q.x)*Math.min(1,dt*3);});
  const cd=this.card;if(cd){cd.x+=(284-cd.x)*Math.min(1,dt*4);if(cd.done)cd.leave+=dt;}
  const c=this.cur;if(c&&c.glow>0)c.glow-=dt;
  if(!c||c.filled){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newLine(t);else this.cur=null;}}
  if(c&&!c.filled&&rt.isAuto())CALL.auto(rt,this.auto,dt,'s-'+c.word.id,this.stamps.map(s=>s.id),id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,cd=this.card,cur=this.cur;
  /* the post office: a green wall, the clock, the counter glass, a red post box */
  R(c,0,0,W,H,'#cfe0cf');for(let x=0;x<W;x+=24)R(c,x,0,1,140,'#bdd2bd');R(c,0,26,W,3,'#2e8b57');
  R(c,290,132,22,40,K);R(c,291,133,20,38,'#c62a2f');R(c,294,140,14,3,K);
  /* customers in the queue, the one at the counter behind the glass (leaving when the card is done) */
  this.queue.forEach(q=>person(c,q.x,136,q.pal,0,true,true));
  if(cd){const lx=cd.done?cd.x+Math.min(1,cd.leave)*90:cd.x;if(!(cd.done&&cd.leave>1))person(c,lx,136,cd.pal,0,true,true);}
  R(c,0,136,W,44,'#8a5a32');R(c,0,136,W,4,'#a8743e');
  /* the postcard on the counter: "Hi!", up to three lines, "Love," */
  const px=10,py=34,pw=182,ph=118;R(c,px+2,py+2,pw,ph,'#00000033');frame(c,px,py,pw,ph,cd?cd.tint:'#fdf3d8');
  R(c,px+pw-26,py+5,20,22,K);R(c,px+pw-25,py+6,18,20,'#f4b6c2');R(c,px+pw-21,py+10,10,10,'#2e8b57');
  for(let y=py+40;y<py+ph-10;y+=20)R(c,px+8,y+6,pw-40,1,'#c9bfa5');
  txt(c,'Hi!',px+10,py+16,'#3b2a4d',10,'left');
  if(cd)cd.lines.forEach((ln,i)=>{const y=py+34+i*20,parts=ln.s.split('%'),wd=String(ln.word.t||ln.word.id),gw=Math.max(34,Math.ceil(txtW(c,wd,9,true))+8);
   let x=px+10;const fl=this.flies.find(f=>f.line===i);
   txt(c,parts[0],x,y,'#3b2a4d',9,'left');x+=Math.ceil(txtW(c,parts[0],9,true))+2;
   if(ln.filled&&!fl){txt(c,wd,x+gw/2,y,ln.late?'#8a5a32':'#1f5fa8',9);}
   else{R(c,x,y+5,gw,1,'#3b2a4d');if(ln===cur&&cur.glow>0)glow(c,x,y-6,gw,12,t*2);}
   x+=gw+2;txt(c,parts[1]||'',x,y,'#3b2a4d',9,'left');});
  txt(c,'Love,',px+10,py+ph-10,'#3b2a4d',9,'left');
  /* the stamps she can use */
  const on=cur&&!cur.filled&&rt.turn&&!rt.turn.done,pics=this.level<=1;
  (this.stamps||[]).forEach(s=>{if(cur&&cur.filled&&s.w.id===cur.word.id)return;const sx=s.x+(s.shake>0?(Math.floor(s.shake*30)%2?1:-1):0);
   R(c,sx-1,s.y-1,s.wd+2,s.ht+2,'#fff');for(let i=0;i<s.wd;i+=4){R(c,sx+i,s.y-2,2,1,'#fff');R(c,sx+i,s.y+s.ht+1,2,1,'#fff');}
   frame(c,sx,s.y,s.wd,s.ht,on?'#fff8d6':'#d8d2c2');
   if(pics&&s.w.pic!==false){drawIcon(c,s.w,sx+3,s.y+7,1);wtxt(c,String(s.w.t||s.w.id),sx+30,s.y+13,on?K:'#777',9);}else wtxt(c,String(s.w.t||s.w.id),sx+s.wd/2,s.y+13,on?K:'#777',9);
   if(on&&cur.glow>0&&s.w.id===cur.word.id)glow(c,sx,s.y,s.wd,s.ht,t*2);});
  this.flies.forEach(f=>{const e=Math.min(1,f.t),x=f.x+(90-f.x)*e,y=f.y+(py+34+f.line*20-f.y)*e;frame(c,x-20,y-8,40,16,'#fff8d6');wtxt(c,String(f.w.t||f.w.id),x,y,K,9);});
  CALL.sayDraw(c,this);};
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['nar',s]);}};
  const D=(window.DATA&&DATA.WORDS)||{};
  LINES.forEach(l=>l.ids.filter(id=>D[id]).forEach(id=>l.s.forEach(sv=>{const s=say(sv,D[id]);add(s);firsts.forEach(f=>add(f+' '+s));})));
  thanks.forEach(add);return out;};
 return g;
});
})();

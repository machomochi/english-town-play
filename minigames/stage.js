/* EnglishTown mini-games: the stage kit for the January games rebuilt on 22 December 2026 (full-screen, played with a finger).
   window.MiniGames.stage, on top of parts.js (the shared look). Every game here still plays in its own way; this only holds what
   all of them need:
     back(g, c, src, o)      a 640x360 painting behind the game at its own size, on any screen: wider or taller screens see its edge
                             mirrored, never stretched. o {y: how many rows of the top may be cut, over(c): drawn on it once}
     shift(rt, cut)          how many rows of the painting are cut at the top on this screen (o.y at most)
     speak(rt, parts, slow)  says [[voice, line], ...] one after the other; the clock waits; a new call, a pause or the end stops it
     bubble(c, rt, o)        a person's speech bubble: {x, y, text, shown, p (patience), min, max}. Not shown = only the speaker
     beside(c, rt, o)        the same beside a person, with a tail on its edge and room for more than one line
     toast(g, s, t) / toastDraw(c, g, x, y)  a short reaction on a plate
     Finger(g)               the hand that shows the example and plays the checks: go(points, done), step(dt), draw(c)
     holdY()                 how far above a finger the held thing floats (0 for a mouse), so her finger never hides it
     cover, ring, blob       a picture drawn to fit a box; a pulsing ring; a soft round shadow
     host, hostPics          the shopkeeper as a whole person, the same size as the customers
     word, take              a word by id and a round's words, for later months and for words with no picture (March's games)
   Art pixels of the 640-wide view, like parts.js. Needs minigames.js and parts.js first. Plain script, offline. */
(function(global){
'use strict';
const MG=global.MiniGames;if(!MG||!MG.parts)return;
const L=MG.lib,P=MG.parts,{pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const S={};MG.stage=S;

/* ---------- the painting ---------- */
S.shift=(rt,cut)=>Math.round(Math.max(0,Math.min(cut||0,360-(rt.vw?rt.vw.H:360))));
S.back=function(g,c,src,o){o=o||{};const v=g.rt.vw,im=pic(src),key=(im?1:0)+'|'+src+'|'+v.W+'|'+v.H+'|'+v.S+'|'+(o.key||''),b=g._back;
 if(!b||b.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);
  const x0=-Math.ceil(v.l)-1,wAll=Math.ceil(v.W)+3,H=Math.ceil(v.H),dy=S.shift(g.rt,o.y);R(q,x0,0,wAll,H,o.fill||'#d9b98a');
  if(im){const iw=im.naturalWidth,ih=im.naturalHeight,put=(fx,fy,x,y)=>{q.save();q.translate(x+(fx?iw:0),y+(fy?ih:0));q.scale(fx?-1:1,fy?-1:1);q.drawImage(im,0,0);q.restore();};
   const col=(fx,x)=>{put(fx,false,x,-dy);if(H>ih-dy){const low=o.low||0;if(low){/* only the lowest rows (a plain floor) go on, there and back */for(let y=ih-dy,k=1;y<H;y+=low,k++){q.save();q.beginPath();q.rect(x,y,iw,low);q.clip();put(fx,k%2===1,x,k%2===1?y:y-(ih-low));q.restore();}}else put(fx,true,x,ih-dy);}};
   col(false,0);if(v.l>0)col(true,-iw);if(v.r>0||v.W-v.l>iw)col(true,iw);}
  if(o.over)o.over(q);g._back={cv,key};}
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(g._back.cv,0,0);c.restore();};

/* ---------- talking ---------- */
/* cut off by the next S.speak (_talk) or by rt.say, a pause, the end (sayId); it never changes sayId itself: Hopscotch takes a new sayId for a pause */
S.speak=function(rt,parts,slow){const id=rt._talk=(rt._talk|0)+1,sid=rt.sayId|0,mine=()=>rt._talk===id&&(rt.sayId|0)===sid,n=parts.reduce((a,p)=>a+p[1].length,0);rt.speaking=slow?1.6:0.9;
 rt.talkT=rt.opts.silent?0:(0.6*parts.length+n*0.07)*(slow?1.4:1);if(rt.opts.silent)return Promise.resolve();
 const Snd=global.Snd,keep=rt.voice;
 return (async()=>{for(const [v,s] of parts){if(rt.dead||rt.paused||!mine())return;rt.speaking=0.9+s.length*0.05;
   if(Snd&&Snd.say)try{await Snd.say(s,v||keep,!!slow);}catch(e){}else{rt.say(s,slow);return;}}
  if(mine())rt.talkT=0;})();};
/* where the top bar ends, for a box x wide w that would sit under its buttons, its hearts or the caption: iPads push the bar down (rt.vw.top) */
S.under=(rt,x,w,y)=>{const V=rt.vw,cx=rt.game.capX||400,t=40+(V?V.top:0);if(y>=t||!V)return y;const hit=x+w>490||x<(rt.game.hudX||6)+196||(rt.cap&&x<cx+60&&x+w>cx-60);return hit?t:y;};
S.bubble=function(c,rt,o){const s=o.shown?o.text:'';if(o.y<71+(rt.vw?rt.vw.top:0)){const w=(s?textW(c,s,14):0)+50,x=Math.max(o.min==null?2:o.min,Math.min((o.max==null?638:o.max)-w,o.x-w/2));o=Object.assign({},o,{y:S.under(rt,x,w,o.y-31)+31});}rt.bubbles[s?'text':'listen']=(rt.bubbles[s?'text':'listen']|0)+1;
 return P.say(c,s,o.x,o.y,{p:o.p==null?null:o.p,t:rt.t,min:o.min,max:o.max,on:rt.speaking>0,heart:o.heart,fill:o.fill});};
/* a speech bubble beside someone: one or more lines, each ticked when it is done. o {x (its left edge, or its right edge with
   side:'right'), tail (the edge with the tail, when it is the other one), y, lines:[{s, done}], shown, p (patience), ty: where on that edge the tail is} */
S.beside=function(c,rt,o){const show=o.shown,ls=show?o.lines:[],fs=14,hasF=o.p!=null,ws=ls.map(l=>textW(c,l.s,fs)),any=ls.some(l=>l.done!=null),w=show?Math.max(...ws)+34+(hasF?20:0)+(any?14:0):hasF?52:30,h=show?10+ls.length*17:27;
 rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;const V=rt.vw,x=Math.round(Math.max(o.side==='right'?6-(V?V.l:0):-1e4,Math.min(o.side==='right'?1e4:634+(V?V.r:0)-w,o.side==='right'?o.x-w:o.x))),y0=Math.round(o.y),y=Math.round(S.under(rt,x,w,y0)),ty=Math.max(y+11,y0+(o.ty||13)),right=(o.tail||o.side)==='right',d=right?1:-1,ex=right?x+w:x;
 panel(c,x,y,w,h,'#ffffff');for(let i=0;i<5;i++){R(c,ex+d*(i-0.5)-(d<0?1.2:0),ty-6+i,1.2,12-2*i,INK);if(i<4)R(c,ex+d*(i-1)-(d<0?1.2:0),ty-4.5+i,1.2,9-2*i,'#fff');}
 const q=x+8;if(hasF)P.face(c,q+P.faceX(o.p,rt.t),y+6,o.p,15/13);P.speaker(c,x+w-17,y+8,rt.speaking>0,rt.t);
 ls.forEach((l,i)=>{const tx=q+(hasF?20:0),yy=y+13+i*17;text(c,l.s,tx,yy,fs,l.done?'#8f8375':INK);if(l.done)P.tick(c,tx+2+ws[i],yy-5,1.4,'#2f9e68');});return {x,y,w,h};};
/* how much of the question's time is left, 1 to 0 (null in the example) */
S.left=rt=>{const tu=rt.turn,cl=tu&&tu.clock;return cl&&cl.max?Math.max(0,cl.t/cl.max):null;};
/* a question with more to do gets more time */
S.moreTime=(turn,k)=>{if(turn&&turn.clock){turn.clock.t*=k;turn.clock.max*=k;}};
S.toast=(g,s,t)=>{g._ts=s;g._tt=t||1.6;};
S.toastStep=(g,dt)=>{if(g._tt>0)g._tt-=dt;};
S.toastDraw=(c,g,x,y)=>{if(!(g._tt>0)||!g._ts)return;const w=textW(c,g._ts,14)+22;x=Math.max(w/2+4,Math.min(636-w/2,x));panel(c,x-w/2,y,w,25,'#fff8d6');text(c,g._ts,x,y+11,14,INK,'center');};

/* ---------- the finger ---------- */
S.holdY=()=>L.keysHints()?0:26;
const HAND=['...##.......','..#ww#......','..#ww#......','..#ww#......','..#ww###....','..#ww#w#w##.','.##ww#w#w#w#','#w#wwwwwwww#','#wwwwwwwwww#','.#wwwwwwwww#','..#wwwwwwww#','...#wwwwww#.','...#wwwwww#.','...########.'];
S.hand=(c,x,y,down)=>{x=Math.round(x)-7;y=Math.round(y)-(down?1:5);c.globalAlpha=0.3;step(c,x+4,y+26,18,5,'#1a0c05');c.globalAlpha=1;
 HAND.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')R(c,x+i*2,y+j*2,2,2,r[i]==='#'?INK:'#fff4dc');});};
S.Finger=function(g){this.g=g;this.p=null;this.x=320;this.y=240;this.down=false;};
/* points: [x, y, wait seconds after reaching it]; the finger goes down at the first one and up after the last */
S.Finger.prototype.go=function(points,done,speed){this.p=points.map(q=>q.slice());this.done=done;this.v=speed||520;this.i=0;this.w=0;this.down=false;};
S.Finger.prototype.stop=function(){if(this.down){this.down=false;this.g.onUp&&this.g.onUp(this.x,this.y,true);}this.p=null;};
S.Finger.prototype.busy=function(){return !!this.p;};
S.Finger.prototype.step=function(dt){if(!this.p)return;if(this.w>0){this.w-=dt;if(this.w>0)return;}
 let left=this.v*dt;
 while(left>0&&this.p){const q=this.p[this.i],dx=q[0]-this.x,dy=q[1]-this.y,d=Math.hypot(dx,dy),m=Math.min(d,left);if(d>0){this.x+=dx/d*m;this.y+=dy/d*m;}left-=m;
  if(this.down&&this.g.onMove)this.g.onMove(this.x,this.y);if(!this.p||d>m+0.01)return;
  if(this.i===0&&!this.down){this.down=true;const took=this.g.onDown(this.x,this.y);if(!this.p)return;if(!took){this.down=false;this.p=null;return;}}
  this.w=q[2]||0;this.i++;
  if(this.i>=this.p.length){const f=this.done;this.p=null;if(this.w>0){const w=this.w;this.w=0;this.p=[[this.x,this.y,0]];this.i=0;this.w=w;this.done=f;this.i=0;this._end=true;}
   else this.end(f);return;}
  if(this._end){this._end=false;const f=this.done;this.p=null;this.end(f);return;}
  if(this.w>0)return;}};
S.Finger.prototype.end=function(f){this._end=false;if(this.down){this.down=false;if(this.g.onUp)this.g.onUp(this.x,this.y,false);}if(f)f();};
S.Finger.prototype.draw=function(c){if(this.g.rt.isAuto()&&(this.p||this.down))S.hand(c,this.x,this.y,this.down);};

/* ---------- pictures ---------- */
S.cover=(c,src,x,y,w,h,flip)=>{const im=typeof src==='string'?pic(src):src;if(!im)return false;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(flip){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h);c.restore();}else c.drawImage(im,x,y,w,h);c.imageSmoothingEnabled=false;return true;};
S.card=id=>'assets/cards/card-'+id+'.png';
S.ring=(c,x,y,r,t,col)=>{const k=0.5+0.5*Math.sin(t*7);c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(x,y,r+k*2,0,7);c.stroke();c.strokeStyle=col||GOLD;c.lineWidth=3;c.beginPath();c.arc(x,y,r+k*2,0,7);c.stroke();c.lineWidth=1;};
/* how far along something held or rubbed is */
S.dial=(c,x,y,r,k)=>{c.lineWidth=7;c.strokeStyle=INK;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=4;c.strokeStyle='#e8d8b8';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle='#2f9e68';c.beginPath();c.arc(x,y,r,-1.5708,-1.5708+6.2832*Math.max(0,Math.min(1,k)));c.stroke();c.lineWidth=1;};
S.blob=(c,x,y,w,a)=>{c.globalAlpha=a||0.28;c.fillStyle='#2a1206';c.beginPath();c.ellipse(x,y,w,w*0.18,0,0,7);c.fill();c.globalAlpha=1;};
S.preload=list=>list.forEach(pic);
/* the person whose shop it is, as they look in town and as big as everyone else in the picture (k picture pixels), not a big
   portrait beside small people (plans/ui-spec.md, People in a game): x their middle, y their feet; o {talk (the mouth moves), t, row (which way they look), fr (the step)} */
S.host=(c,who,x,y,k,o)=>{o=o||{};const b='assets/characters/char-'+who,talk=o.talk&&!o.row&&!o.fr&&pic(b+'-talk.png'),im=talk||pic(b+'-walk.png');if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,talk?48*(2+Math.floor((o.t||0)*7)%2):(o.fr||0)*48,(o.row||0)*64,48,64,Math.round(x-24*k),Math.round(y-63*k),48*k,64*k);};
S.hostPics=who=>['walk','talk'].map(k=>'assets/characters/char-'+who+'-'+k+'.png');

/* ---------- words of the later months ---------- */
/* one word by id: this month's list, or a later month's own (the practice page plays March's games while January is live) */
S.word=id=>{const D=global.DATA||{},w=(D.WORDS||{})[id];if(w)return w;const M=D.MONTH_WORDS||{};for(const k in M)if(M[k].words&&M[k].words[id])return M[k].words[id];return null;};
/* like lib.takeWords, for games whose words have no picture card yet (days, "from", "live"): o {takes, only, n, month}. Words the
   place teaches first, then the ones asked for, then the ones she knows; month: whose words fill up a list that is too short.
   A word with no picture shows a speaker on the result card, because a tap there says it. */
S.take=function(list,ctx,o){ctx=ctx||{};const D=(global.DATA&&global.DATA.WORDS)||{},T=o.takes&&new Set(o.takes),n=o.n||8,ids=[],late=[],idOf=x=>String(x&&typeof x==='object'?x.id:x);
 const fits=w=>!!w&&(!T||T.has(w.group))&&(!o.only||o.only(w)),mastered=id=>{try{return !!(global.Memory&&global.Memory.mastered&&global.Memory.mastered(id));}catch(e){return false;}};
 const add=x=>{const id=idOf(x);if(ids.indexOf(id)>=0||late.indexOf(id)>=0||!fits(S.word(id)))return;(mastered(id)?late:ids).push(id);};
 const known=(ctx.known||[]).map(String),kset=new Set(known);(ctx.shopWords||[]).forEach(add);L.shuffle((list||[]).slice()).forEach(add);L.shuffle(known).forEach(add);
 if(ids.length+late.length<n)L.shuffle(Object.keys(D)).forEach(add);
 const M=o.month&&((global.DATA||{}).MONTH_WORDS||{})[o.month];if(M&&ids.length+late.length<n)L.shuffle(Object.keys(M.words)).forEach(add);
 return ids.concat(late).slice(0,n).map(id=>{const w=Object.assign({},S.word(id));if(kset.size)w.isNew=!kset.has(id);if(w.pic!==true)w.draw=S.hearIcon;return w;});};
S.hearIcon=(c,x,y,s)=>{c.save();c.translate(x+6*s,y+6*s);c.scale(s*0.8,s*0.8);P.speaker(c,-5,-5,false,0);c.restore();};
})(window);

/* Daniel's best: his scores in every mini-game, for her to beat (plans/research/what-makes-it-great.md, idea 9;
   Daniel approved high scores on 17 Dec 2026).

   Every round of every mini-game now has points, the same way in every game:
     a word game  10 for each question right first try with no hint, plus up to 10 for speed (the question's clock left,
                  or, in a game with no clock, how quickly she answered once the word was said)
     a fun break  its own score (stones, seconds...), better being more or less as the game says (MiniGames.fun's o.better)
   Daniel plays each game a few times before 26 December. His three best runs are the targets: beat his lowest for a
   bronze, his middle for a silver, his best for a gold. The title card shows his best ("Daniel: 142") with his face;
   the result card shows her points beside his, and a stamp when she passes one of his runs ("Good job!" in his voice).

   Where his runs come from:
     game/minigames/his-best-data.js   window.HIS_BEST = {v:1, games:{kitchen:[142,130,121], stones:{less:false, runs:[...]}}}
                                       written by a Claude thread from the code Daniel sends (see below); ships with the game
     localStorage 'et.hisbest'         runs recorded on this device in Daniel mode; added to the shipped ones
   Daniel mode: open the game with ?daniel=1 (laptop or phone browser). A "Daniel's runs" button lists every mini-game;
   each round he plays is recorded as his, and the list shows a code to copy or share ("Send to Claude"). Daniel mode
   never changes her progress: the game's levels in the save are put back after each round and no coins are paid.

   Her side is kept in her save, in each game's own entry: S.games[name].pts (her best points) and .vs (how many of his
   runs she has beaten, 0 to 3). Added when missing, so old saves keep working.

   How it plugs in, with no change to the runner: it wraps MiniGames.start and MiniGames.fun, and on each new round
   wraps that round's endTurn, clockStep, again, showResult, drawTitle and drawResult (instance methods, so the game's
   own versions run first). If the runner renames one of these, the badge simply doesn't show; nothing breaks.
   Plain script, offline, window.HisBest. Load after minigames.js and fun.js. */
(function(global){
'use strict';
const MG=global.MiniGames;if(!MG||!MG.lib||MG.hisBest)return;
const L=MG.lib,{K,R,txt,wtxt,txtW,frame}=L;
const KEY='et.hisbest';
const DANIEL=/[?&]daniel=1(&|$)/.test(String(global.location&&global.location.search||''));
const HB={DANIEL,KEY};global.HisBest=HB;MG.hisBest=HB;
const his=()=>(global.CONFIG&&global.CONFIG.boyfriendName)||'Daniel';
const FACE='assets/characters/portrait-him.png';

/* ---------- his runs ---------- */
function readLocal(){try{const j=JSON.parse(global.localStorage.getItem(KEY)||'{}');return j&&typeof j==='object'&&!Array.isArray(j)?j:{};}catch(e){return {};}}
function entry(x){if(Array.isArray(x))return {less:false,runs:x};if(x&&typeof x==='object')return {less:!!x.less,runs:Array.isArray(x.runs)?x.runs:[]};return {less:false,runs:[]};}
/* his runs for a game, best first, at most three; {less, runs} */
HB.runs=function(name){const S=(global.HIS_BEST&&global.HIS_BEST.games)||{},a=entry(S[name]),b=entry(readLocal()[name]);
 const less=a.runs.length?a.less:b.less,all=a.runs.concat(b.runs).map(Number).filter(Number.isFinite);
 all.sort((x,y)=>less?x-y:y-x);return {less,runs:all.slice(0,3)};};
const better=(a,b,less)=>less?a<=b:a>=b; /* a tie counts as beating him */
/* how many of his runs these points beat (0 to 3) */
HB.beaten=function(name,pts){const h=HB.runs(name);if(pts==null||!h.runs.length)return 0;return h.runs.filter(r=>better(pts,r,h.less)).length;};
/* the code Daniel sends: his best three in every game he played here */
HB.code=function(){const o=readLocal(),out={};for(const k in o){const e=entry(o[k]);if(e.runs.length)out[k]=e.less?{less:true,runs:e.runs.slice(0,3)}:e.runs.slice(0,3);}return JSON.stringify(out);};
function recordHis(name,pts,less){const o=readLocal(),e=entry(o[name]);e.runs.push(pts);e.runs.sort((x,y)=>less?x-y:y-x);e.runs=e.runs.slice(0,3);
 o[name]=less?{less:true,runs:e.runs}:e.runs;try{global.localStorage.setItem(KEY,JSON.stringify(o));}catch(err){}}

/* ---------- points ---------- */
function turnPts(rt,t){const cl=t.clock;let f;
 if(cl&&cl.max>0)f=Math.max(0,Math.min(1,cl.t/cl.max));
 else{const el=t._hbT!=null?t._hbT:Math.max(0,(rt.t||0)-(t.start||0)-1);f=Math.max(0,Math.min(1,1-(el-1)/8));}
 return 10+Math.round(10*f);}
/* the round's points: a fun break's own score, else the sum of its questions (null: a round with nothing to compare) */
function roundPts(rt){const r=rt.res||{};if(rt.game&&rt.game.fun)return r.won&&r.points!=null?Number(r.points):null;return rt._hb?rt._hb.pts:null;}
const lessOf=rt=>!!(rt._funO&&rt._funO.better==='less');

/* ---------- the round ---------- */
function attach(rt){if(!rt||rt._hb)return;rt._hb={pts:0};
 const et=rt.endTurn;if(et)rt.endTurn=function(turn){const t=turn||this.turn;
  if(t&&!t.done&&!t.demo&&!t.fun&&!t.missed&&!t.hint&&!t.slip&&this.state==='play')this._hb.pts+=turnPts(this,t);return et.apply(this,arguments);};
 /* time to answer, counted like the clock: only while the word is not being said and the round isn't paused */
 const cs=rt.clockStep;if(cs)rt.clockStep=function(dt){const t=this.turn;if(t&&!t.done&&!(this.talkT>0))t._hbT=(t._hbT||0)+dt;return cs.apply(this,arguments);};
 const ag=rt.again;if(ag)rt.again=function(){this._hb={pts:0};return ag.apply(this,arguments);};
 const sr=rt.showResult;if(sr)rt.showResult=function(){const was=this.state==='result',out=sr.apply(this,arguments);if(!was&&this.state==='result')try{settle(this);}catch(e){}return out;};
 const dt=rt.drawTitle;if(dt)rt.drawTitle=function(c){dt.apply(this,arguments);try{titleBadge(c,this);}catch(e){}};
 const dr=rt.drawResult;if(dr)rt.drawResult=function(c){dr.apply(this,arguments);try{resultBadge(c,this);}catch(e){}};}
/* a round has ended: his run in Daniel mode, her best and medals otherwise */
function settle(rt){const pts=roundPts(rt),less=lessOf(rt),hb=rt._hb;hb.final=pts;hb.medal=0;
 if(pts==null||rt.auto||rt.opts.autoplay)return;
 if(DANIEL){recordHis(rt.name,pts,less);hb.his=true;return;}
 const g=rt.gsave;if(!g)return;
 if(g.pts==null||!Number.isFinite(g.pts)||better(pts,g.pts,less)&&pts!==g.pts){hb.newBest=g.pts!=null;g.pts=pts;}
 const n=HB.beaten(rt.name,pts),was=Math.max(0,Math.min(3,g.vs|0));
 if(n>was){g.vs=n;hb.medal=n;try{const E=global.ET;if(E&&E.save)E.save();}catch(e){}
  setTimeout(()=>{try{if(global.Snd&&global.Snd.say)global.Snd.say('Good job!','bf');}catch(e){}},1400/(rt.timeScale||1));}}
HB.mine=function(name){const S=global.ET&&global.ET.S&&global.ET.S(),g=S&&S.games&&S.games[name];return g?{pts:Number.isFinite(g.pts)?g.pts:null,vs:g.vs|0}:{pts:null,vs:0};};

/* ---------- drawing (logical 320x180 units, like every card) ---------- */
const MEDAL=[null,['#c77b3e','#8a4f22'],['#c9ced6','#7d848f'],['#ffd43b','#c9861a']]; /* bronze, silver, gold */
function medal(c,x,y,n,on){const m=MEDAL[n];R(c,x-1,y-3,8,10,K);R(c,x-3,y-1,12,6,K);R(c,x-2,y-2,10,8,K);
 const a=on?m[0]:'#e2dccd',b=on?m[1]:'#b9b2a5';R(c,x-1,y-1,8,6,a);R(c,x,y-2,6,8,a);R(c,x+4,y+1,2,4,b);R(c,x,y-1,2,2,on?'#fff6c0':'#f2eee4');}
function face(c,x,y,s){const im=L.pic(FACE);if(!im){frame(c,x,y,s,s,'#f4ecd8');return;}frame(c,x-1,y-1,s+2,s+2,'#f4ecd8');c.imageSmoothingEnabled=false;c.drawImage(im,x,y,s,s);}
/* a score as the game writes it ('12 stones'), when that fits the space; else the bare number */
function num(c,rt,v,max){if(v==null)return '';const u=rt._funO&&rt._funO.unit;if(u){try{const s=String(u(v));if(txtW(c,s,9,true)<=(max||34))return s;}catch(e){}}return String(v);}
function medals(c,x,y,n,vs){for(let i=0;i<n;i++)medal(c,x+i*12,y,3-n+1+i,vs>=i+1);}
/* the title card: his face and best under Play (or under the older plain card) */
function titleBadge(c,rt){const h=HB.runs(rt.name);
 if(DANIEL){const y=rt.game.card?140:150;wtxt(c,his()+"'s run: it counts as yours",160,y,rt.game.card?'#8a5a32':'#ffd43b',9);return;}
 if(!h.runs.length)return;const me=HB.mine(rt.name),y=rt.game.card?130:146,x=rt.game.card?152:110;
 if(!rt.game.card){c.globalAlpha=0.85;R(c,x-4,y-2,108,22,'#14161c');c.globalAlpha=1;}
 face(c,x,y,18);const ink=rt.game.card?K:'#fff';
 wtxt(c,his()+': '+num(c,rt,h.runs[0],60),x+24,y+5,ink,9,'left');
 if(me.pts!=null)wtxt(c,'You: '+num(c,rt,me.pts,60),x+24,y+14,rt.game.card?'#5d5850':'#d9d4c7',9,'left');
 medals(c,x+88,y+6,h.runs.length,me.vs);}
/* the result card: her points on the left of the card, his on the right; medals; a stamp for a new one */
function resultBadge(c,rt){const hb=rt._hb||{},pts=hb.final;if(pts==null&&!DANIEL)return;const h=HB.runs(rt.name);
 if(DANIEL){if(pts==null)return;side(c,2,'Your run',num(c,rt,pts),null);wtxt(c,'Saved',20,92,'#7fe0b0',9);return;}
 if(!h.runs.length){side(c,2,rt._funO&&rt._funO.label||'Points',num(c,rt,pts),null);return;}
 side(c,2,'You',num(c,rt,pts),null);side(c,282,his(),num(c,rt,h.runs[0]),FACE);
 const n=h.runs.length;medals(c,300-n*6+3,124,n,HB.mine(rt.name).vs);
 if(hb.medal){const s=['','Bronze!','Silver!','Gold!'][3-n+hb.medal]||'Bronze!';R(c,282,139,36,16,K);R(c,283,140,34,14,'#d2483c');
  let fs=9;while(fs>7&&txtW(c,s,fs,true)>32)fs-=0.5;wtxt(c,s,300,147,'#fff',fs);}}
function side(c,x,label,val,img){const w=36,cx=x+w/2,V=(MG.active&&MG.active()||{}).view&&MG.parts;
 if(V){V.panel(c,x-1,26,w+2,img?114:62,V.CREAM);let y=37;if(img){face(c,cx-12,y-3,24);y+=32;}
  let fs=9;while(fs>7&&V.textW(c,label,fs)>w-4)fs-=0.5;V.text(c,label,cx,y,fs,'#6b5a45','center');
  /* "14 bags" at this size is wider than the card: the number, and the unit small under it */const two=/^(\S+) (.+)$/.exec(val);
  if(two&&V.textW(c,val,18)>w-4){let us=9;while(us>7&&V.textW(c,two[2],us)>w-4)us-=0.5;V.text(c,two[1],cx,y+15,18,V.INK,'center','J');V.text(c,two[2],cx,y+29,us,'#6b5a45','center');}
  else V.text(c,val,cx,y+17,18,V.INK,'center','J');return;}
 c.globalAlpha=0.9;R(c,x,26,w,img?110:70,'#14161c');c.globalAlpha=1;
 let y=34;if(img){face(c,cx-12,y,24);y+=32;}
 {let fs=9;while(fs>7&&txtW(c,label,fs,true)>w-2)fs-=0.5;wtxt(c,label,cx,y,'#d9d4c7',fs);}
 {let fs=13.5;while(fs>9&&txtW(c,val,fs)>w-2)fs-=0.5;txt(c,val,cx,y+16,'#ffd43b',fs);}}

/* ---------- hooks ---------- */
const start=MG.start;MG.start=function(name,opts){const rt=start.apply(this,arguments);try{attach(rt);}catch(e){}return rt;};
if(MG.fun){const fun=MG.fun;MG.fun=function(rt,g,o){if(rt)rt._funO=o||{};return fun.apply(this,arguments);};}

/* ---------- Daniel mode: a list of every game, his runs, the code to send ---------- */
function titleOf(n){return (MG.titles&&MG.titles[n])||n;}
function allWords(){const D=(global.DATA&&global.DATA.WORDS)||{};return L.shuffle(Object.keys(D));}
function playAs(name,back){const box=document.getElementById('box');if(!box||!global.UI)return;
 const E=global.ET,S=E&&E.S&&E.S(),keep=S?JSON.stringify(S.games||{}):null;
 UI.open(true);box.classList.add('full');
 try{MG.start(name,{words:allWords(),ctx:{known:Object.keys((global.DATA&&global.DATA.WORDS)||{}),shopWords:[]},level:1,mount:box,
  onDone:()=>{try{if(S&&keep!=null){S.games=JSON.parse(keep);E.save();}}catch(e){}UI.close();setTimeout(back,50);}});}
 catch(e){console.warn('Daniel mode: '+name+' needs its own place to start',e);UI.close();setTimeout(()=>back(name+" starts only in its own place."),50);}}
function panel(note){if(!global.UI||!global.UIKit)return;css();UI.open(true);const box=document.getElementById('box');box.classList.add('hb-list');
 const Kit=global.UIKit,el=(t,cl,s,p)=>{const e=document.createElement(t);if(cl)e.className=cl;if(s!=null)e.textContent=s;if(p)p.appendChild(e);return e;};
 el('div','hb-h',his()+"'s runs",box);
 el('div','hb-p','Play each game three times. Your three best runs become the scores she tries to beat. Nothing here changes her game.',box);
 if(note)el('div','hb-p hb-warn',note,box);
 const grid=el('div','hb-grid',null,box);
 MG.names.slice().sort((a,b)=>titleOf(a).localeCompare(titleOf(b))).forEach(n=>{const b=el('button','hb-g',null,grid);b.type='button';
  el('span','hb-t',titleOf(n),b);const h=HB.runs(n);el('span','hb-s',h.runs.length?h.runs.join(' · '):'not played',b);
  b.onclick=()=>playAs(n,m=>panel(m));});
 const code=HB.code(),row=el('div','hb-row',null,box);
 const ta=el('textarea','hb-code',code,row);ta.readOnly=true;ta.rows=2;
 const send=Kit.button({label:'Send to Claude',icon:'go',kind:'teal'});row.appendChild(send);
 send.onclick=()=>{const t='EnglishTown, '+his()+"'s best scores: "+code;
  if(navigator.share)navigator.share({text:t}).catch(()=>{});else{ta.select();try{navigator.clipboard.writeText(t);}catch(e){document.execCommand('copy');}send.textContent='Copied';}};
 const close=Kit.button({label:'Close',kind:'red',key:'Esc'});close.dataset.go='1';row.appendChild(close);close.onclick=()=>UI.close();
 UI.onKey=k=>{if(k==='escape')close.click();return true;};}
HB.panel=panel;
const CSS='#hb-open{position:fixed;left:8px;top:8px;z-index:60;font:16px "Andika",system-ui,sans-serif;padding:6px 12px;border:2px solid #2a1a12;background:#ffd43b;border-radius:4px}'+
 '#box.hb-list{overflow:auto}#box.hb-list .hb-h{font-size:1.4em;font-weight:bold;margin-bottom:4px}#box.hb-list .hb-p{font-size:.8em;margin:2px 0 6px}#box.hb-list .hb-warn{color:#b0282e}'+
 '#box.hb-list .hb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px}#box.hb-list .hb-g{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:6px 8px;margin:0;text-align:left}'+
 '#box.hb-list .hb-s{font-size:.75em;color:#5d5850}#box.hb-list .hb-row{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}#box.hb-list .hb-code{flex:1;min-width:160px;font:12px monospace}';
function css(){if(document.getElementById('hb-css'))return;const st=document.createElement('style');st.id='hb-css';st.textContent=CSS;document.head.appendChild(st);}
function danielButton(){if(!DANIEL||document.getElementById('hb-open'))return;css();const b=document.createElement('button');b.id='hb-open';b.type='button';
 b.textContent=his()+"'s runs";b.onclick=()=>{if(!(global.UI&&UI.isOpen))panel();};document.body.appendChild(b);}
if(DANIEL){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(danielButton,800));else setTimeout(danielButton,800);}
})(window);

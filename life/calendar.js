/* Her wall calendar (game/life/calendar.js): a day counts after five minutes of play, a sticker goes on the calendar,
   and two rest-day tickets cover the days she can't play. No broken chain, no sad screen, and the number of days
   played never goes down.
   Why: plans/research/what-makes-it-great.md, ideas 1 and 2 (Duolingo: one short lesson keeps the day, two freezes
   raised daily play and did not make people skip more; a broken streak stops people starting again).

   The rules
     A day counts once she has played five minutes of it (real minutes of her own calendar day, counted only while the
     game is on screen and she has touched or pressed something in the last 90 seconds). It does not need the whole
     day's tasks; the full day still gives its own stars and diary page.
     A day that didn't count uses a rest-day ticket by itself, the next time she opens the game: the calendar shows a
     deckchair on that day, not a gap. She holds at most two. Every 5 days played gives one back.
     With no ticket left a missed day stays blank. Nothing is taken away and nothing says she failed.
   Where she sees it
     the wall calendar in her room (a stand-in drawn here, on the wall between the window and the mirror; Francis may
     paint his own: ideas/from-daniel.md); walk to it and press E, or tap it on the phone
     a small note when today counts ("Day 12" with its sticker), which never blocks play
     the picture she sends Daniel from tonight's diary page (ui/parts/sendpage.js) carries this week's row
   API (window.DayCal)
     DayCal.open()            the calendar screen (UI box); resolves when closed
     DayCal.state()           {days:{'2026-12-17':1 played | 2 rest}, tickets, earn, total, sec, on, seen}
     DayCal.week(date)        the seven days (Monday first) around date: [{key, n, mark: 0 | 1 | 2, today}]
     DayCal.sticker(key)      which sticker a played day has (an Icons name)
     DayCal.wall(c)           draws the wall calendar on her painted room (js/core/rooms.js calls ROOM.home.draw)
     DayCal.add(sec)          for checks: adds seconds of play now
   Saved in the save's `cal` field, written on its own (like Memory does with `mem`), so a half-played shop visit is
   never saved by accident. Added when missing, so old saves keep working. Plain script, offline. Load after
   js/core/rooms.js and ui/kit.js. */
(function(){
'use strict';
const NEED=300,IDLE=90000,MAXT=2,EARN=5,SAVE='englishtown.save.v1';
const TEST=!!window.TEST;
const DayCal={NEED,MAXT,EARN};window.DayCal=DayCal;
const ET=()=>window.ET,S=()=>{const e=ET();return e&&e.S&&e.loaded?e.S():null};// not before main.js has read her save: on the start screen S is still an empty one, and storing its calendar wiped hers (22 Dec)
const pad=n=>(n<10?'0':'')+n;
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dateOf=k=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(k||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const today=()=>keyOf(new Date());
const addDays=(k,n)=>{const d=dateOf(k);d.setDate(d.getDate()+n);return keyOf(d)};
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,a,b,d)=>Number.isFinite(x)?Math.max(a,Math.min(b,Math.floor(x))):d;

/* ---------- the saved state ---------- */
function cal(){const s=S();if(!s)return null;let c=s.cal;
 if(!obj(c)){c=s.cal={days:{},tickets:MAXT,earn:0,total:0,sec:0,on:today(),seen:addDays(today(),-1)}}
 if(!c._ok){const d={};if(obj(c.days))for(const k in c.days)if(dateOf(k)&&(c.days[k]===1||c.days[k]===2))d[k]=c.days[k];c.days=d;
  c.tickets=int(c.tickets,0,MAXT,MAXT);c.earn=int(c.earn,0,EARN-1,0);c.sec=int(c.sec,0,86400,0);
  c.total=Math.max(int(c.total,0,1e5,0),Object.keys(d).filter(k=>d[k]===1).length);
  if(!dateOf(c.on))c.on=today();if(!dateOf(c.seen))c.seen=addDays(today(),-1);
  Object.defineProperty(c,'_ok',{value:true,enumerable:false,configurable:true})}
 return c}
DayCal.state=cal;
/* written on its own: only the `cal` field of the stored save changes */
function store(){const s=S();if(!s||!s.cal)return;try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(j&&typeof j==='object'&&j.v===1){j.cal=s.cal;localStorage.setItem(SAVE,JSON.stringify(j));if(window.SaveCopy&&!TEST)SaveCopy.put(SAVE)}}catch(e){}}

/* a new calendar day: last day's seconds are dropped, and the days she missed take a ticket each (oldest first) */
function roll(){const c=cal();if(!c)return;const t=today();let changed=false;
 if(c.on!==t){c.on=t;c.sec=0;changed=true}
 const yest=addDays(t,-1);
 if(c.seen<yest){let k=addDays(c.seen,1),n=0;while(k<=yest&&n<400){if(!c.days[k]&&c.tickets>0){c.days[k]=2;c.tickets--}k=addDays(k,1);n++}c.seen=yest;changed=true}
 else if(c.seen>yest){c.seen=yest;changed=true}
 if(changed)store()}
function count(){const c=cal();if(!c)return;const t=today();if(c.days[t]===1)return;
 c.days[t]=1;c.total++;c.earn++;if(c.earn>=EARN){c.earn=0;if(c.tickets<MAXT)c.tickets++}
 store();note()}
let last=Date.now(),tick=0;
DayCal.add=function(sec){roll();const c=cal();if(!c)return;c.sec=Math.min(86400,c.sec+(sec|0));if(c.sec>=NEED&&c.days[today()]!==1)count();else if(++tick%15===0)store()};
function step(){if(document.hidden||Date.now()-last>IDLE)return;if(!S())return;DayCal.add(1)}
['pointerdown','keydown','touchstart','wheel'].forEach(ev=>window.addEventListener(ev,()=>{last=Date.now()},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)roll();else store()});

/* ---------- stickers ---------- */
const STICK=['star','heart','sun','cflower','tune'];
DayCal.sticker=k=>{let h=0;for(const ch of String(k))h=(h*31+ch.charCodeAt(0))>>>0;return STICK[h%STICK.length]};
// our own icons, in the kit's colours (ui/icons.js): a deckchair for a rest day, a flower sticker, a little calendar
function icons(){const G=window.Icons&&Icons.grids;if(!G||G.deckchair)return;
 G.deckchair=['..kk........','.kbbk.......','.kbtk.......','..kwtk......','..ktwk......','...kwtk.....','...ktwtkkkk.','....kkkbbbbk','....kb..kb..','...kb....kb.','..kb......kb','..k........k'];
 G.cflower=['....kkk.....','...krrrk....','.kkkrwrkkk..','krrrkgkrrrk.','krwkgggkrwk.','krrrkgkrrrk.','.kkkrrrkkk..','...krrrk....','....kkk.....'];
 G.cal=['.k..k..k..k.','kkkkkkkkkkkk','krrrrrrrrrrk','kkkkkkkkkkkk','kwkwwkwwkwwk','kwwwwwwwwwwk','kwkwwkwwkrrk','kwwwwwwwwrrk','kwkwwkwwkwwk','kwwwwwwwwwwk','kkkkkkkkkkkk']}

/* ---------- the week, for the diary picture ---------- */
DayCal.week=function(k){roll();const c=cal()||{days:{}},t=today();k=k||t;const d=dateOf(k),wd=(d.getDay()+6)%7;
 const out=[];for(let i=0;i<7;i++){const kk=addDays(k,i-wd);out.push({key:kk,n:dateOf(kk).getDate(),mark:c.days[kk]||0,today:kk===t,future:kk>t})}return out};

/* ---------- the small note when today counts (never blocks play) ---------- */
function note(){if(TEST)return;icons();const c=cal();if(!c)return;
 const n=document.createElement('div');n.className='dc-note';n.setAttribute('role','status');
 const ic=window.Icons&&Icons.el?Icons.el(DayCal.sticker(today()),3):null;if(ic)n.appendChild(ic);
 const t=document.createElement("span");t.textContent="Days played "+c.total;n.appendChild(t);
 (document.getElementById('stage')||document.body).appendChild(n);
 try{if(window.Snd&&Snd.beep)Snd.beep('star')}catch(e){}
 setTimeout(()=>n.classList.add('go'),3200);setTimeout(()=>n.remove(),4200)}

/* ---------- the calendar screen ---------- */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function h(tag,cls,text,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null&&text!=='')e.textContent=String(text);if(parent)parent.appendChild(e);return e}
function ic(n,s){return window.Icons&&Icons.el?Icons.el(n,s):h('span')}
DayCal.open=function(){roll();icons();const c=cal();if(!c||!window.UI)return Promise.resolve();
 const now=new Date();let y=now.getFullYear(),m=now.getMonth();
 return new Promise(res=>{UI.open(true);const box=document.getElementById('box');box.classList.add('dc');
  const page=h('div','dc-page et-panel',null,box);
  const head=h('div','dc-head',null,page);
  const prev=h('button','dc-arrow',null,head);prev.type='button';prev.appendChild(ic('back',2));prev.setAttribute('aria-label','Last month');
  const title=h('span','dc-title','',head);
  const next=h('button','dc-arrow',null,head);next.type='button';next.appendChild(ic('go',2));next.setAttribute('aria-label','Next month');
  const grid=h('div','dc-grid',null,page);
  const foot=h('div','dc-foot',null,page);
  const first=Object.keys(c.days).sort()[0]||today();
  function draw(){title.textContent=MONTHS[m]+' '+y;grid.textContent='';
   const t=today(),startKey=keyOf(new Date(y,m,1)),lead=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
   WD.forEach(w=>h('span','dc-wd',w,grid));
   for(let i=0;i<lead;i++)h('span','dc-cell dc-blank',null,grid);
   for(let d=1;d<=n;d++){const k=addDays(startKey,d-1),mk=c.days[k]||0,cell=h('span','dc-cell'+(k===t?' dc-today':'')+(k>t?' dc-future':''),null,grid);
    h('span','dc-n',d,cell);
    if(mk===1){cell.classList.add('dc-played');cell.appendChild(ic(DayCal.sticker(k),2))}
    else if(mk===2){cell.classList.add('dc-rest');cell.appendChild(ic('deckchair',2))}
    else if(k===t){const bar=h('span','dc-bar',null,cell);const f=h('i',null,null,bar);f.style.width=Math.min(100,Math.round(c.sec/NEED*100))+'%';cell.title=Math.floor(c.sec/60)+' of 5 minutes'}}
   const fm=dateOf(first);prev.disabled=y<fm.getFullYear()||(y===fm.getFullYear()&&m<=fm.getMonth());next.disabled=y>now.getFullYear()||(y===now.getFullYear()&&m>=now.getMonth())}
  // what she has: days played, the rest tickets, how close the next one is
  {const a=h('div','dc-stat',null,foot);a.appendChild(ic('cflower',2));h('span','dc-k','Days played',a);h('span','dc-v',c.total,a)}
  {const b=h('div','dc-stat',null,foot);h('span','dc-k','Rest days',b);for(let i=0;i<MAXT;i++){const e=ic('deckchair',2);if(i>=c.tickets)e.classList.add('dc-off');b.appendChild(e)}
   if(c.tickets<MAXT){const dots=h('span','dc-dots',null,b);dots.title='Play '+(EARN-c.earn)+' more days for a rest day';for(let i=0;i<EARN;i++)h('i',i<c.earn?'on':'',null,dots)}}
  const ok=window.UIKit?UIKit.button({label:'OK',kind:'red',key:'E'}):h('button',null,'OK');ok.dataset.go='1';ok.classList.add('dc-ok');foot.appendChild(ok);
  let done=false;const close=()=>{if(done)return;done=true;UI.close();res()};
  ok.addEventListener('click',close);
  prev.addEventListener('click',()=>{if(prev.disabled)return;m--;if(m<0){m=11;y--}draw()});
  next.addEventListener('click',()=>{if(next.disabled)return;m++;if(m>11){m=0;y++}draw()});
  UI.onKey=k=>{if(k==='e'||k==='enter'||k==='escape'){close();return true}if(k==='a'||k==='arrowleft'){prev.click();return true}if(k==='d'||k==='arrowright'){next.click();return true}return true};
  draw()})};

/* ---------- the wall calendar in her room: a stand-in, drawn on the wall between the window and the mirror ---------- */
// buffer pixels of the 640x360 painting (assets/world/room-home.png); Francis may paint his own (ideas/from-daniel.md)
const WX=339,WY=17;
function px(c,x,y,w,hh,col){c.fillStyle=col;c.fillRect(WX+x,WY+y,w,hh)}
DayCal.wall=function(c){const st=cal();const wk=st?DayCal.week():[];
 px(c,8,0,2,2,'#5a3a2a');                                           // the nail
 px(c,4,2,1,1,'#3a2a2e');px(c,5,1,1,1,'#3a2a2e');px(c,12,1,1,1,'#3a2a2e');px(c,13,2,1,1,'#3a2a2e'); // the string
 px(c,0,3,18,27,'#2a1a12');px(c,1,4,16,25,'#fdf8ec');px(c,16,5,1,24,'#e6dcc4');px(c,1,28,16,1,'#e6dcc4'); // the paper
 px(c,1,4,16,6,'#d2483c');px(c,1,9,16,1,'#a8352c');                // the red top
 px(c,4,3,1,3,'#2a1a12');px(c,13,3,1,3,'#2a1a12');                 // the rings
 px(c,6,6,6,1,'#fdf8ec');                                           // the month, as a line
 // four weeks of little squares; this week's row shows what she did: a coloured dot played, blue rest, pale nothing
 const STK={star:'#f2b632',heart:'#d2483c',sun:'#f2b632',cflower:'#e05a8a',tune:'#3fa283'};
 for(let r=0;r<4;r++)for(let i=0;i<7;i++){const x=2+i*2,y=12+r*4;let col='#d9cfb8';
  if(r===3&&wk[i]){const w=wk[i];col=w.mark===1?(STK[DayCal.sticker(w.key)]||'#f2b632'):w.mark===2?'#5aa0d8':w.today?'#8a5a32':'#d9cfb8'}
  else if(r<3&&st){const k=wk[i]&&addDays(wk[i].key,(r-3)*7),mk=k&&st.days[k];col=mk===1?'#c9a36a':mk===2?'#9ec3e0':'#d9cfb8'}
  px(c,x,y,1,2,col);if(r===3&&wk[i]&&wk[i].mark===1)px(c,x,y-1,1,1,col)}};
/* her room: the drawing above, and the place she stands to look at it (map units = painting pixels / 2) */
function hook(){const R=window.Rooms&&Rooms.ROOM&&Rooms.ROOM.home;if(!R)return;R.draw=DayCal.wall;
 R.uses=R.uses||[];if(!R.uses.some(u=>u.use==='calendar'))R.uses.push({use:'calendar',x:170,y:96,r:11})}
hook();
DayCal.target=function(){return {label:'Calendar',act:()=>{const e=ET();if(e&&e.run)e.run(()=>DayCal.open());else DayCal.open()}}};

/* ---------- start ---------- */
function boot(){icons();if(!S()){setTimeout(boot,500);return}roll();setInterval(step,1000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,300));else setTimeout(boot,300);
})();

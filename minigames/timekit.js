/* EnglishTown mini-games: the time kit (August, Stillwater; plans/08-august/mini-games.md). window.MiniGames.time.
   What several of August's games need, in one place, so a clock looks and a time is said the same in all of them:
     say(h, m, o)     a clock time in words: "seven o'clock", "half past two", "twenty to nine". o.way 'digits': "eight forty",
                      "six oh five" (on the hour: "seven o'clock" either way). h may be 0 to 23
     num(n), ord(n)   thirteen, thirty; first, thirtieth. nth(n): 1st, 30th (only for signs, never in a line she reads)
     DAY, MONTH       the names, Monday first; dayId(i), monthId(i): their word ids in curriculum/words.csv
     part(h)          'morning' 'afternoon' 'evening' 'night' for an hour 0 to 23
     date(d, m)       "the third of May"; date(d, m, day): "Saturday the thirtieth of August" (m, day count from 0)
     short(h, m)      7:30, for boards and labels
     face(c,x,y,r,h,m,o)   a clock face with hands, whole art pixels. m may have a fraction. o {rim, dial, ink, hour (colour), minute
                      (colour), nums (true: 1 to 12; 'four': 12 3 6 9; false: marks only), grab ('h' or 'm': that hand glows),
                      hAngle (the hour hand's own angle in turns, when she holds it), sec}
     tip(x,y,r,k)     where a hand ends: k turns (0 to 1) clockwise from twelve, r long -> [x, y]
     turns(x,y,cx,cy) the other way: a point -> turns from twelve, 0 to 1
     hourTurns(h, m)  where the hour hand belongs: (h % 12 + m / 60) / 12
     gold(c)          Stillwater's light: lay it over a daytime painting once (S.back's o.over). night(c), dawn(c): days 29 and 30
     who              the town's people: {name, voice, sprite, face}: sprite is char-<sprite>-walk.png and -talk.png, face the
                      painted title-card face. Voices: game/tools/make_voices.py
   Art pixels, like parts.js. Needs minigames.js and parts.js first. Plain script, offline. */
(function(global){
'use strict';
const MG=global.MiniGames;if(!MG)return;
const TM={};MG.time=TM;
const ONE=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TEN=['','','twenty','thirty','forty','fifty'];
const ORD={one:'first',two:'second',three:'third',five:'fifth',eight:'eighth',nine:'ninth',twelve:'twelfth',twenty:'twentieth',thirty:'thirtieth',forty:'fortieth',fifty:'fiftieth'};
TM.num=n=>{n=Math.max(0,Math.min(59,n|0));return n<20?ONE[n]:TEN[Math.floor(n/10)]+(n%10?'-'+ONE[n%10]:'');};
TM.ord=n=>{const w=TM.num(n),i=w.lastIndexOf('-'),a=i<0?'':w.slice(0,i+1),b=i<0?w:w.slice(i+1);return a+(ORD[b]||b+'th');};
TM.nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
TM.DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
TM.MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
TM.dayId=i=>TM.DAY[i].toLowerCase();TM.monthId=i=>TM.MONTH[i].toLowerCase();
TM.part=h=>h<5||h>=21?'night':h<12?'morning':h<17?'afternoon':'evening';
TM.hour=h=>TM.num(((h%12)+12)%12||12);
TM.say=function(h,m,o){m=((m|0)%60+60)%60;const H=TM.hour(h),N=TM.hour(h+1);
 if(!m)return H+" o'clock";
 if(o&&o.way==='digits')return H+' '+(m<10?'oh ':'')+TM.num(m);
 if(m===30)return 'half past '+H;if(m===15)return 'quarter past '+H;if(m===45)return 'quarter to '+N;
 return m<30?TM.num(m)+' past '+H:TM.num(60-m)+' to '+N;};
TM.date=(d,m,day)=>(day==null?'':TM.DAY[day]+' ')+'the '+TM.ord(d)+' of '+TM.MONTH[m];
TM.short=(h,m)=>(((h%12)+12)%12||12)+':'+(m<10?'0':'')+m;
TM.hourTurns=(h,m)=>((((h%12)+12)%12)+(m||0)/60)/12;
TM.tip=(x,y,r,k)=>[x+Math.sin(k*6.283185)*r,y-Math.cos(k*6.283185)*r];
TM.turns=(x,y,cx,cy)=>{const a=Math.atan2(x-cx,cy-y)/6.283185;return a<0?a+1:a;};

/* ---------- a clock face, in whole art pixels ---------- */
const disc=(c,x,y,r,f)=>{c.fillStyle=f;x=Math.round(x);y=Math.round(y);for(let j=-Math.floor(r);j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));if(w>0)c.fillRect(x-w,y+j,w*2,1);}};
TM.disc=disc;
/* a straight hand made of small squares, so it stays pixel art at any angle */
function hand(c,x,y,k,len,back,w,f){const a=k*6.283185,dx=Math.sin(a),dy=-Math.cos(a);c.fillStyle=f;for(let i=-back;i<=len;i+=0.5){const s=i>len-4&&w>3?w-2:w;c.fillRect(Math.round(x+dx*i-s/2),Math.round(y+dy*i-s/2),s,s);}}
TM.face=function(c,x,y,r,h,m,o){o=o||{};const ink=o.ink||'#2e1a10',rim=o.rim||'#b9763f';x=Math.round(x);y=Math.round(y);
 disc(c,x,y+2,r+1,'rgba(26,12,5,.35)');disc(c,x,y,r+1,ink);disc(c,x,y,r-0.5,rim);disc(c,x-1,y-1,r-2,o.lip||'#e6b071');disc(c,x,y,r-Math.max(3,r*0.12),ink);disc(c,x,y,r-Math.max(4,r*0.12+1),o.dial||'#fff6e0');
 const R1=r-Math.max(4,r*0.12+1),big=r>=26,nums=o.nums===undefined?true:o.nums;
 for(let i=0;i<60;i++){const five=i%5===0;if(!five&&r<40)continue;const p=TM.tip(x,y,R1-(five?3:2),i/60),s=five&&r>=20?2:1;c.fillStyle=five?ink:'#b8a789';c.fillRect(Math.round(p[0]-s/2),Math.round(p[1]-s/2),s,s);}
 if(nums&&big){const z=Math.max(12,Math.round(r*0.26));c.font=z+'px "Jersey 15","Press Start 2P",ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;for(let n=1;n<=12;n++){if(nums==='four'&&n%3)continue;const p=TM.tip(x,y,R1-3-z*0.55,n/12);c.fillText(String(n),Math.round(p[0]),Math.round(p[1])+1);}}
 const hk=o.hAngle!=null?o.hAngle:TM.hourTurns(h,m),mk=(m%60)/60,w=r>=40?5:r>=22?3:2;
 if(o.grab==='h')hand(c,x,y,hk,R1*0.52,r*0.1,w+4,'#ffc93c');if(o.grab==='m')hand(c,x,y,mk,R1*0.8,r*0.12,w+3,'#ffc93c');
 hand(c,x,y,hk,R1*0.52,r*0.1,w+(r>=22?1:0),o.hour||ink);hand(c,x,y,mk,R1*0.8,r*0.12,Math.max(1,w-1),o.minute||(o.hour?ink:'#8e2f22'));
 if(o.sec!=null)hand(c,x,y,o.sec,R1*0.84,r*0.18,1,'#cf4436');
 disc(c,x,y,Math.max(2,r*0.07),ink);if(r>=22)disc(c,x,y,Math.max(1,r*0.035),'#ffc93c');};

/* ---------- Stillwater's light, over a painting made for the day ---------- */
const wash=(c,col,mode)=>{c.save();c.globalCompositeOperation=mode;c.fillStyle=col;c.fillRect(-700,-10,2100,1100);c.restore();};
TM.gold=c=>{wash(c,'#ffcf94','multiply');wash(c,'rgba(255,150,40,.10)','source-over');};
TM.night=c=>{wash(c,'#5b68a8','multiply');};
TM.dawn=c=>{wash(c,'#dfe2f4','multiply');wash(c,'rgba(255,190,200,.12)','source-over');};

/* ---------- the people of Stillwater (plans/08-august/story.md, 4) ---------- */
const f=n=>'assets/characters/face-'+n+'.png',p=n=>'assets/characters/portrait-'+n+'.png';
TM.who={
 song:{name:'Mr Song',voice:'song',sprite:'sw-song',face:f('lau')},ling:{name:'Mrs Song',voice:'ling',sprite:'sw-ling',face:f('yip')},
 lin:{name:'Master Lin',voice:'lin',sprite:'sw-lin',face:f('bo')},tan:{name:'Mr Tan',voice:'tan',sprite:'sw-tan',face:f('kwok')},
 iris:{name:'Iris',voice:'iris',sprite:'sw-iris',face:f('lily')},paul:{name:'Paul',voice:'paul',sprite:'sw-paul',face:p('barista')},
 dot:{name:'Dot',voice:'dot',sprite:'sw-dot',face:p('boutique-owner')},ho:{name:'Miss Ho',voice:'missho',sprite:'sw-ho',face:f('chen')},
 fan:{name:'Auntie Fan',voice:'fan',sprite:'sw-fan',face:f('fong')},conductor:{name:'The Conductor',voice:'conductor',sprite:'sw-conductor',face:f('wong')},
 boy:{name:'Ming',voice:'kidboy',sprite:'sw-boy',face:p('passer-bo')},girl:{name:'Mei',voice:'kidgirl',sprite:'sw-girl',face:p('student')},
 daniel:{name:'Daniel',voice:'bf',sprite:'him',face:p('him')},her:{name:'Chloe',voice:'nar',sprite:'her',face:p('her')}};
})(window);

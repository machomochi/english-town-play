/* EnglishTown fun break: Guest Night Dance (November, The Crossing, the dance floor of the Dining Room, day 20 on, on the one evening
   when luggage may be taken out for some air). Plan: plans/11-november/mini-games.md, "The fun breaks".
   Chloe leads Daniel in a waltz across the floor, among guests of every century. Lantern light falls on the floor, now here, now
   there, and a ring closes round it with the music: one, two, three. If the two of them are in the light on the next "one", a
   lantern on the string is lit, she turns under his arm, and the harp runs up the strings. 24 lanterns, one waltz, about a minute.
     - The band grows with her: the harp plays alone, 5 lanterns wake the pipa, 12 wake the saxophone. In the middle of the song the
       light itself starts to dance, and she follows it.
     - The other couples go round the floor, and more of them come. Bump into one and both spin off: the knight and the astronaut
       float up, the pirate loses his gold. It costs a moment, never the round.
     - Not a falling-notes game (Busker Beat, Drum Song and Ballroom Steps are): she leads through the room, by hand.
   Levels: a quicker waltz, smaller lights, more couples. 14 lanterns or more is a good round. No English to test.
   Controls: a finger (or the mouse) on the floor, and they dance to it; or the arrow keys. Two keys are enough: with only left
   and right held, Daniel finds the way up and down to the next light by himself.
   The music is an original tune made here with the browser's own sound, on the sound clock, like Ballroom Steps: harp, pipa,
   saxophone, bass, each on its own loudness. Nothing recorded.
   Pictures: nov-nightdance.png, nov-nightdance-band.png (tools/draft/november/nightdance.py); the room is the hotel's own
   (places/the-crossing-kit.js). On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL}=P;
const A='assets/world/nov-nightdance',COUPLES=A+'.png',BAND=A+'-band.png',CAT='assets/world/nov-popup-cat.png';
const HER='nar',HIM='bf',TAU=Math.PI*2,LAMPS=24,WIN=14;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);

/* ================= the waltz ================= */
const SONG={bar:3,bpm:[0,98,108,119],
 chords:'G|Em|Am|D7|G|C|D7|G|G|Em|C|Cm|G|D7|G|G7|C|C|Bm|Em|Am|D7|G|D7|G|Em|Am|D7|G|C|D7|G',
 tune:'D5:2 B4:1 G5:2 E5:1 E5:1 D5:1 C5:1 A4:3 B4:2 D5:1 E5:1 G5:1 E5:1 D5:1 C5:1 A4:1 G4:3 '+
  'D5:2 B4:1 G5:2 B5:1 A5:1 G5:1 E5:1 G5:2 D#5:1 D5:1 B4:1 G4:1 A4:1 B4:1 C5:1 B4:3 .:1 D5:1 F5:1 '+
  'E5:2 G5:1 A5:2 G5:1 F#5:2 D5:1 B4:3 C5:1 E5:1 A5:1 G5:1 F#5:1 E5:1 D5:3 A5:1.5 F#5:0.5 D5:1 '+
  'D5:2 B4:1 G5:2 E5:1 E5:1 D5:1 C5:1 A5:2 F#5:1 G5:1 B5:1 D6:1 C6:1 A5:1 E5:1 G5:1 F#5:1 A5:1 G5:3'};
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>SEMI[n[0]]+(n[1]==='#'?1:0)+(+n[n.length-1]+1)*12,HZ=m=>440*Math.pow(2,(m-69)/12);
const KIND={'':[0,4,7],m:[0,3,7],'7':[0,4,10]};
const chord=s=>{const m=/^([A-G])(.*)$/.exec(s),r=SEMI[m[1]],b=r<4?r+48:r+36;return {bass:b,n:KIND[m[2]].map(k=>{let n=r+k+48;while(n<55)n+=12;while(n>66)n-=12;return n;}).sort((a,c)=>a-c)};};
/* everything the band plays, [seconds, who, pitch, length, loudness, layer]. Layers: 0 always, 1 the harp's tune, 2 pipa, 3 saxophone */
function write(level){const bl=60/SONG.bpm[level],ev=[],cs=SONG.chords.split('|').map(chord),n=cs.length,at=b=>b*bl;
 cs.forEach((c,q)=>{const b=q*3,[x,y,z]=c.n;ev.push([at(b),'bass',HZ(c.bass),bl*2.6,1,0]);[[0.5,x],[1,y],[1.5,z],[2,x+12],[2.5,z]].forEach(([d,m],i)=>ev.push([at(b+d),'harp',HZ(m),bl*1.6,i%2?0.62:0.44,0]));
  if(q>=16&&q<24)[1,2].forEach(d=>ev.push([at(b+d),'brush',0,0.08,0.4,3]));
  ev.push([at(b),'sax',HZ(c.n[1]),q>=16&&q<24?bl*1.4:bl*(q%2?1.9:2.8),0.5,3]);if(q%2&&!(q>=16&&q<24))ev.push([at(b+2),'sax',HZ(c.n[0]),bl*0.9,0.42,3]);});
 let b=0;SONG.tune.split(' ').forEach(s=>{const [m,l]=s.split(':'),len=+l;if(m!=='.'){const f=HZ(midi(m)),mid=b>=48&&b<72;ev.push([at(b),'harp',f,len*bl*1.5,1.1,1]);
   /* a long pipa note is a tremolo */if(len>=2)for(let k=0;k<len*4;k++)ev.push([at(b+k/4),'pipa',f,0.3,k?0.42+0.3*Math.sin(k/len/4*3.14):0.9,2]);else ev.push([at(b),'pipa',f,0.7,0.95,2]);
   if(mid)ev.push([at(b),'sax',f/2,len*bl*0.95,0.95,3]);}b+=len;});
 /* the way in: the harp alone, two bars; and the last chord */
 for(let k=0;k<2;k++)[43,50,55,59,62,59].forEach((m,i)=>ev.push([at(-6+k*3+i/2),i?'harp':'bass',HZ(m),bl*1.8,i?0.6:0.9,0]));
 const T=at(n*3);[43,50,55,59,62,67,71,74,79,83].forEach((m,i)=>ev.push([T+i*0.05,'harp',HZ(m),2.6,0.9,0]));ev.push([T,'bass',HZ(43),2.6,1.1,0],[T,'pipa',HZ(79),1,1,2],[T,'sax',HZ(59),2.4,0.8,3],[T,'sax',HZ(67),2.4,0.6,3]);
 return {ev:ev.sort((p,q)=>p[0]-q[0]),bl,bars:n,cs,begin:-6*bl,last:T,end:T+bl*4};}

/* ---------- the instruments ---------- */
const now=(function(){let desk=null,noise=null;
 const hiss=a=>{if(noise&&noise.sampleRate===a.sampleRate)return noise;const n=a.sampleRate|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noise=b;};
 const fall=(a,out,t,v,d,up)=>{const g=a.createGain(),p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(v,t+(up||0.004));p.exponentialRampToValueAtTime(0.0005,t+d);g.connect(out);return g;};
 const osc=(a,type,f,t,d,to)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+d+0.05);return o;};
 const filt=(a,type,f,q,to)=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
 const puff=(type,f,q,v0,d0)=>(a,out,t,_,d,v)=>{const n=a.createBufferSource();n.buffer=hiss(a);n.connect(filt(a,type,f,q,fall(a,out,t,v0*v,d0)));n.start(t,Math.random()*0.5);n.stop(t+d0+0.02);};
 const PLAY={
  harp(a,out,t,f,d,v){d=clamp(d,0.5,2.4);const g=fall(a,out,t,0.13*v,d);osc(a,'triangle',f,t,d,g);osc(a,'sine',f*2.001,t,d*0.5,fall(a,g,t,0.5,d*0.45));osc(a,'sine',f*4.01,t,0.09,fall(a,g,t,0.25,0.09));},
  /* silk strings and a finger nail: bright at first, soon gone */
  pipa(a,out,t,f,d,v){const g=fall(a,out,t,0.115*v,Math.max(0.25,d)),b=filt(a,'lowpass',f*5,1.2,g);b.frequency.setValueAtTime(Math.min(9000,f*7),t);b.frequency.exponentialRampToValueAtTime(f*1.7,t+0.16);const o=osc(a,'sawtooth',f*1.012,t,Math.max(0.25,d),b);o.frequency.exponentialRampToValueAtTime(f,t+0.03);},
  sax(a,out,t,f,d,v){d=Math.max(0.16,d);const g=a.createGain(),p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(0.1*v,t+0.07);p.setValueAtTime(0.09*v,t+d-0.09);p.linearRampToValueAtTime(0.0001,t+d+0.03);g.connect(out);const b=filt(a,'lowpass',f*3.4,1.4,g),h=filt(a,'peaking',900,1,b);h.gain.value=7;const o=osc(a,'sawtooth',f*0.97,t,d,h);o.frequency.linearRampToValueAtTime(f,t+0.06);
   const w=a.createGain();w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(f*0.009,t+Math.min(d,0.5));w.connect(o.frequency);osc(a,'sine',5.2,t,d,w);},
  bass(a,out,t,f,d,v){d=clamp(d,0.4,1.6);const g=fall(a,out,t,0.19*v,d);osc(a,'triangle',f,t,d,filt(a,'lowpass',700,0.6,g));osc(a,'sine',f,t,d,g);},
  bell(a,out,t,f,d,v){for(const [q,k,l] of [[1,0.11,0.9],[2.76,0.03,0.3]])osc(a,'sine',f*q,t,l,fall(a,out,t,k*v,l));},
  /* a string that slips */
  sour(a,out,t,f,d,v){const o=osc(a,'sawtooth',f,t,0.42,filt(a,'lowpass',1500,1,fall(a,out,t,0.09*v,0.42)));o.frequency.exponentialRampToValueAtTime(f*0.62,t+0.36);},
  bonk(a,out,t,f,d,v){const o=osc(a,'sine',f||210,t,0.2,fall(a,out,t,0.34*v,0.2));o.frequency.exponentialRampToValueAtTime((f||210)*0.5,t+0.13);},
  clang(a,out,t,f,d,v){for(const [q,k] of [[523,0.06],[811,0.07],[1322,0.05],[2140,0.03]])osc(a,'square',q,t,0.5,filt(a,'bandpass',q,8,fall(a,out,t,k*v,0.5)));},
  boing(a,out,t,f,d,v){const o=osc(a,'triangle',180,t,0.5,fall(a,out,t,0.16*v,0.5));o.frequency.linearRampToValueAtTime(620,t+0.4);},
  brush:puff('highpass',5200,0.5,0.1,0.07),
  clap(a,out,t,f,d,v){for(let i=0;i<d*60;i++){const q=Math.random();PLAY.one(a,out,t+q*d,0,0,v*(1-q*0.75)*(0.4+Math.random()*0.6));}},one:puff('bandpass',1500,1.4,0.07,0.035)};
 const quiet=()=>!Sound.ctx||Sound.ctx.state!=='running'||!!(window.Snd&&window.Snd.muted);
 const out=()=>{const a=Sound.ctx;if(!desk||desk.context!==a){desk=a.createDynamicsCompressor();desk.threshold.value=-15;desk.ratio.value=7;desk.attack.value=0.004;desk.release.value=0.16;const g=a.createGain();g.gain.value=0.85;desk.connect(g);g.connect(a.destination);}return desk;};
 const f=(who,hz,d,v,late)=>{if(quiet())return;try{const a=Sound.ctx;PLAY[who](a,out(),a.currentTime+(late||0)+0.004,hz||0,d||0.4,v==null?1:v);}catch(e){}};
 f.quiet=quiet;f.out=out;f.PLAY=PLAY;return f;})();
/* plays the song on the sound clock (at = seconds into it as she hears it), four layers with their own loudness; with no sound it just counts */
function Band(rt){this.rt=rt;this.on=null;this.at=0;this.want=1;this.lay=[1,1,0,0];if(rt.offs)rt.offs.push(()=>this.stop(0));}
Band.prototype.play=function(song){this.stop(0.05);this.on=song;this.at=song.begin-0.25;this.t0=null;this.i=0;};
Band.prototype.cut=function(f){const g=this.g;this.g=null;this.t0=null;if(g)try{const a=g.context,t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(f||0.02));setTimeout(()=>{try{g.disconnect();}catch(e){}},(f||0.02)*1000+80);}catch(e){}};
Band.prototype.stop=function(f){this.cut(f);this.on=null;};
Band.prototype.hold=function(){if(this.on&&this.t0!=null)this.cut(0.03);};
Band.prototype.step=function(dt){if(!this.on)return;const a=Sound.ctx,live=!now.quiet()&&!this.rt.auto,ev=this.on.ev;
 if(!live){if(this.t0!=null)this.cut(0.03);this.at+=dt;return;}
 if(this.t0==null){this.t0=a.currentTime-this.at+0.03;this.g=a.createGain();this.g.gain.value=0;this.g.connect(now.out());this.ch=this.lay.map(v=>{const q=a.createGain();q.gain.value=v;q.connect(this.g);return q;});this.lv=this.lay.slice();this.vol=0;this.i=0;while(this.i<ev.length&&ev[this.i][0]<this.at-0.01)this.i++;}
 const lag=Math.min(0.2,a.outputLatency||a.baseLatency||0),real=a.currentTime-this.t0-lag,guess=this.at+dt,er=real-guess;this.at=Math.abs(er)>0.07?real:guess+er*0.12;
 try{if(this.vol!==this.want){this.vol=this.want;this.g.gain.setTargetAtTime(this.want,a.currentTime,0.1);}this.lay.forEach((v,i)=>{if(this.lv[i]!==v){this.lv[i]=v;this.ch[i].gain.setTargetAtTime(v,a.currentTime,0.12);}});}catch(e){}
 for(let k=0;k<90&&this.i<ev.length;k++){const e=ev[this.i];if(!(e[0]<real+lag+0.25))break;this.i++;if(e[0]>real+lag-0.05&&(e[5]<2||this.lay[e[5]]>0))try{now.PLAY[e[1]](a,this.ch[e[5]],Math.max(a.currentTime,this.t0+e[0]),e[2],e[3],e[4]);}catch(x){}}};

/* ================= the game ================= */
const SAY={hi:[HER,"If anyone asks, you're only luggage."],hi2:[HIM,'Luggage that can dance? I like this hotel.'],how:[HER,'Come on. Follow me to the light!'],
 ow:[HIM,'Ow! That was my foot!'],bump:[HIM,'Sorry! Luggage coming through!'],bump2:[HER,'Oh no! Sorry, sorry!'],pipa:[HIM,'Listen! The pipa is playing now!'],sax:[HER,'And here comes the saxophone!'],
 move:[HER,'The light is dancing, too. Come on!'],last:[HER,'One last turn!'],great:[HIM,'Look at all those lights! That was you!'],good:[HER,'You dance very well for a suitcase.'],bad:[HIM,'My feet are still here. One more dance?']};
/* v: how fast they can go, r: how wide a light is, lead: how many beats before its "one" it falls, n: couples at the start and at the end */
const LV=[null,{v:196,r:46,lead:5.4,n:[1,3],lap:25},{v:222,r:41,lead:4.6,n:[2,4],lap:20},{v:250,r:37,lead:4,n:[2,5],lap:16.5}];
/* on which bar's "one" each of the 24 lights closes; 16 to 23 is the light that dances */
const BARS=[null,[1,3,5,7,9,11,13,15],[1,3,5,7,8,9,11,12,13,15],[1,2,4,5,7,8,10,11,12,13,14,15]];
/* the guests: the row in the picture, what falls out of them when they are bumped, and the noise it makes */
const GUESTS=[{r:1,drop:'bolt',snd:'clang',up:1},{r:4,drop:'gold',snd:'bonk'},{r:2,drop:'petal',snd:'bonk'},{r:3,drop:'key',snd:'boing'},{r:5,drop:'paper',snd:'bonk'}];
const NOTE=['..##.','..#.#','..#..','..#..','###..','###..'];

MiniGames.titles.nightdance='Guest Night Dance';
MiniGames.register('nightdance',function(){
 const g={voice:HER,controls:'four',outro:true,view:{minH:288},cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'GUEST NIGHT DANCE',hearHint:false,hintKey:false,
  card:{host:'Chloe',face:'assets/characters/face-cx-her.png',goal:'Dance into each light before its ring closes.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+' lanterns'});this.frame(rt);S.preload([COUPLES,BAND,CAT].concat(['cxli','cxhal'].map(w=>'assets/characters/char-'+w+'-walk.png')));
  this.lv=LV[this.level];this.song=write(this.level);this.band=new Band(rt);this.lamps=new Array(LAMPS).fill(0);this.lit=0;this.run=0;this.lights=this.place();
  this.p={u:0.5,w:0.62,vx:0,vy:0,ang:0,tw:0,trip:0,dip:0,n:0,free:0,trail:0};this.goal=null;this.keyT=0;
  this.guests=[];for(let i=0;i<this.lv.n[0];i++)this.come(i,true);this.fx=[];this.fly=[];this.prints=[];this.ph='play';this.w=0;this.tq=[];this.talk=null;this.cool=0;this.said={};this.miss=0;this.shine=0;this.dark=1;
  this.onView(rt.vw);};
 g.begin=function(){this.band.play(this.song);this.tell('hi','how');};g.drawHelp=function(){};
 /* the room on this screen: wf the foot of the wall, sf the front of the stage, and the floor they may dance on */
 g.onView=function(v){const H=Math.round(v.H-v.bot),more=Math.max(0,H-296);this.fl=H;this.wf=Math.round(106+v.top+more*0.2);this.sf=this.wf+30;this.x0=54;this.x1=586;this.y0=this.sf+24;this.y1=H-12;this._room=null;};
 g.X=function(u){return this.x0+u*(this.x1-this.x0);};g.Y=function(w){return this.y0+w*(this.y1-this.y0);};
 /* where the 24 lights fall: never farther than they can dance in time */
 g.place=function(){const lv=this.lv,bar=this.song.bl*3,out=[],first=BARS[this.level],mid=[];for(let b=16;b<16+(16-first.length-1<8?16-first.length:8);b++)mid.push(b);const bars=first.concat(mid);for(let b=24;b<31&&bars.length<LAMPS-1;b++)bars.push(b);bars.push(32);
  let q={u:0.5,w:0.62},pb=-1;bars.forEach((b,i)=>{const t=b*bar,go=b>16&&b<24,far=Math.min(lv.v*0.58*(b-pb)*bar,360);let c=null;
   if(i===bars.length-1)c={u:0.5,w:0.5};else for(let k=0;k<60&&!c;k++){const n={u:rnd(0.05,0.95),w:rnd(0.06,0.86)},d=Math.hypot((n.u-q.u)*532,(n.w-q.w)*190);if(d<=far&&d>=Math.min(far*0.55,go?70:130)||k===59)c=k===59?{u:clamp(q.u+(q.u>0.5?-1:1)*far*0.6/532,0.05,0.95),w:rnd(0.2,0.8)}:n;}
   if(i===0)c={u:0.70,w:0.42};out.push({i,b,t,u:c.u,w:c.w,go:b>16&&b<24,on:t-lv.lead*this.song.bl,hit:0,done:0,r:i===bars.length-1?lv.r*1.5:lv.r});q=c;pb=b;});return out;};
 /* where a light is now: in the middle part it glides from one "one" to the next */
 g.lightAt=function(l,at){if(!l.go)return l;const p=this.lights[l.i-1],k=ease((at-p.t)/(l.t-p.t));return {u:mix(p.u,l.u,k),w:mix(p.w,l.w,k)-Math.sin(k*Math.PI)*0.08};};
 g.come=function(i,here){const o=GUESTS[i];if(!o)return;const inner=i%2===1,k=i>>1,first=this.guests[i%2];/* the couples of one ring keep their distance */this.guests.push({o,i,a:first?first.a+k*(inner?Math.PI:TAU/3):inner?rnd(0,6):0.6,ru:inner?0.23:0.45,rw:inner?0.2:0.44,s:inner?1.25:1,in:here?1:0,f:rnd(0,4),wob:0,up:0,cool:0,x:0,y:0,ox:0,oy:0});};

 /* ---------- leading ---------- */
 g.onDown=function(x,y){if(this.ph!=='play'||y<this.wf)return false;this.lead(x,y);this.held=true;return true;};g.onMove=function(x,y){if(this.ph==='play')this.lead(x,y);};g.onUp=function(){this.held=false;};
 g.lead=function(x,y){this.goal={x:clamp(x,this.x0,this.x1),y:clamp(y-(L.keysHints()?2:16),this.y0,this.y1)};this.led=true;};
 g.onDir=function(){this.goal=null;this.led=true;};
 g.onHear=function(){this.tell('how');};g.onHint=function(){this.hintT=6;this.tell('how');};
 g.tell=function(...k){k.forEach(q=>{if(this.said[q]>3)return;this.said[q]=(this.said[q]||0)+1;this.tq.push(SAY[q]);});};
 g.next=function(){const l=this.lights.find(l=>!l.done);return l||null;};

 /* ---------- a light, a lantern ---------- */
 const LAMPX=i=>16+i*608/23;
 g.lampY=function(i){const k=(i%6)/6+1/12;return this.wf-68+Math.round(30*k*(1-k));};
 g.gliss=function(l){const c=this.song.cs[Math.min(31,l.b)].n;[0,1,2,3,4,5,6,7].forEach(i=>now('harp',HZ(c[i%3]+12*(1+Math.floor(i/3))),0.9,0.62,i*0.045));now('bell',HZ(c[(this.run*2)%3]+24),0.9,0.7,0.36);};
 g.catch=function(l){const q=this.lightAt(l,l.t),x=this.X(q.u),y=this.Y(q.w),p=this.p;l.done=1;l.hit=1;this.lit++;this.run++;this.shine=1;p.tw=0.86;this.gliss(l);this.fly.push({x,y:y-34,i:l.i,t:0});
  for(let i=0;i<14;i++){const a=rnd(0,TAU);this.puff(x+Math.cos(a)*l.r*0.8,y+Math.sin(a)*l.r*0.4,Math.cos(a)*rnd(14,50),rnd(-90,-30),pick(['#fff3b0','#ffd43b','#ffffff']),rnd(0.4,0.8));}
  if(this.lit===5){this.band.lay[2]=1;this.band.lay[1]=0.35;this.tell('pipa');}if(this.lit===12){this.band.lay[3]=1;this.tell('sax');}if(this.lit===1)this.tell('hi2');
  if(this.run>0&&this.run%6===0)for(let i=0;i<16;i++)this.petal();};
 g.lose=function(l){const q=this.lightAt(l,l.t);l.done=1;this.run=0;this.miss++;this.lamps[l.i]=-1;now('sour',HZ(62),0.4,0.9);const x=LAMPX(l.i),y=this.lampY(l.i);for(let i=0;i<5;i++)this.puff(x+rnd(-3,3),y,rnd(-8,8),rnd(-30,-14),'#8f8a93',rnd(0.5,0.9),-20);
  for(let i=0;i<6;i++)this.puff(this.X(q.u)+rnd(-20,20),this.Y(q.w)+rnd(-6,6),rnd(-8,8),rnd(-26,-8),'#6d6272',0.5,-10);if(this.p.trip<=0)this.p.ow=0.5;if(this.cool<=0&&(this.miss===1||this.miss%4===0)){this.tell('ow');this.cool=8;}};
 g.puff=function(x,y,vx,vy,col,l,gr,k){if(this.fx.length<220)this.fx.push({x,y,vx,vy,col,t:0,l,g:gr==null?170:gr,k:k||0,a:rnd(0,6)});};
 g.petal=function(){this.puff(rnd(60,580),rnd(-40,this.wf-30),rnd(-10,10),rnd(24,56),pick(['#ea8aa8','#f8b9cc','#ffd43b','#ffffff','#ea5c5b']),4.5,0,'petal');};
 /* two couples meet */
 g.bump=function(q){const p=this.p,px=this.X(p.u),py=this.Y(p.w),dx=(px-q.x)||1,n=Math.hypot(dx,(py-q.y)*2)||1;p.vx=dx/n*230;p.vy=(py-q.y)*2/n*120;p.trip=0.62;p.safe=2.4;q.cool=2.6;q.wob=1.1;q.kick=-Math.sign(dx);if(q.o.up)q.up=1.7;this.run=0;
  now(q.o.snd,0,0.4,1);now('bonk',150,0.2,0.8);const mx=(px+q.x)/2,my=(py+q.y)/2-40,C={bolt:['#ccd1d7','#6f7374'],gold:['#ffd43b','#f6cf4e'],petal:['#ea5c5b','#f8b9cc'],key:['#f6cf4e','#c99130'],paper:['#fdf6e0','#e5d3b7']}[q.o.drop];
  for(let i=0;i<15;i++){const a=rnd(0,TAU);this.puff(mx,my,Math.cos(a)*rnd(40,130),rnd(-170,-50),pick(C),rnd(0.7,1.2),420,q.o.drop);}for(let i=0;i<6;i++){const a=i/6*TAU;this.puff(mx+Math.cos(a)*6,my+Math.sin(a)*6,Math.cos(a)*90,Math.sin(a)*90,'#fff3b0',0.3,0);}
  if(this.cool<=0){this.tell((this.hits=(this.hits|0)+1)%2?'bump':'bump2');this.cool=7;}};

 g.move=function(dt){const p=this.p,lv=this.lv,rt=this.rt,x=this.X(p.u),y=this.Y(p.w),at=this.band.at,V=lv.v,VY=V*0.66;let tx=0,ty=0;
  if(p.trip>0){p.trip-=dt;p.vx*=Math.exp(-dt*2.2);p.vy*=Math.exp(-dt*2.2);}
  else{const k={l:rt.held('left'),r:rt.held('right'),u:rt.held('up'),d:rt.held('down')};
   if(k.l||k.r||k.u||k.d){tx=((k.r?1:0)-(k.l?1:0))*V;ty=((k.d?1:0)-(k.u?1:0))*VY;if(!k.u&&!k.d){/* two keys are enough: he finds the way up and down to the next light */const l=this.next();if(l&&at>l.on-0.6){const q=this.lightAt(l,at);ty=clamp((this.Y(q.w)-y)*3.2,-VY*0.75,VY*0.75);}}else if(tx){tx*=0.8;ty*=0.8;}}
   else if(this.goal){const dx=this.goal.x-x,dy=(this.goal.y-y);tx=dx*5.2;ty=dy*5.2;const s=Math.hypot(tx/V,ty/VY);if(s>1){tx/=s;ty/=s;}}
   const e=Math.min(1,dt*6.5);p.vx+=(tx-p.vx)*e;p.vy+=(ty-p.vy)*e;}
  /* a waltz step: far on "one", small on "two" and "three" */
  const b=at/this.song.bl,ph=((b%3)+3)%3,q=p.trip>0?1:ph<1?1.16:ph<2?0.94:0.9,nx=clamp(x+p.vx*q*dt,this.x0,this.x1),ny=clamp(y+p.vy*q*dt,this.y0,this.y1);p.u=(nx-this.x0)/(this.x1-this.x0);p.w=(ny-this.y0)/(this.y1-this.y0);
  const sp=Math.min(1,Math.hypot(p.vx/V,p.vy/VY));p.sp=sp;p.ang+=dt/this.song.bl*(p.trip>0?3.2:0.34+sp*0.62);if(p.tw>0)p.tw=Math.max(0,p.tw-dt);if(p.ow>0)p.ow-=dt;if(p.safe>0)p.safe-=dt;
  p.trail+=dt*(0.4+sp*1.3);if(p.trail>0.17&&sp>0.25){p.trail=0;p.n++;this.prints.push({x:nx+(p.n%2?7:-7),y:ny+(p.n%3)-1,t:0});if(this.prints.length>40)this.prints.shift();}};
 g.others=function(dt){const p=this.p,px=this.X(p.u),py=this.Y(p.w),bl=this.song.bl,l=this.ph==='play'?this.next():null,at=this.band.at,lq=l&&at>l.t-bl*3?this.lightAt(l,at):null,lx=lq?this.X(lq.u):0,ly=lq?this.Y(lq.w):0;
  for(const q of this.guests){q.in=Math.min(1,q.in+dt*0.35);q.cool-=dt;q.wob=Math.max(0,q.wob-dt);q.up=Math.max(0,q.up-dt);/* good manners: nobody dances into her light just before it closes */
   const ax=lx-q.x,ay=(ly-q.y)*2,nx=Math.sin(q.a)*q.ru*532,ny=-Math.cos(q.a)*q.rw*2*(this.y1-this.y0),wait=lq&&Math.hypot(ax,ay)<l.r+52&&ax*nx+ay*ny>0,still=q.wob>0.5||q.up>0||wait;if(!still)q.a-=dt*TAU/this.lv.lap*q.s*(this.ph==='play'?1:0.25);q.f+=dt/bl*(q.wob>0?3.4:0.78);const far=mix(1.55,1,ease(q.in));
   /* they make room for her and for each other, but slowly: who runs still bumps */
   let mx=-q.ox*0.7,my=-q.oy*0.7;const off=(x,y,w,v)=>{const dx=(q.x-x)||(q.i%2?1:-1),dy=(q.y-y)*1.7||(q.i%2?-1:1),d=Math.hypot(dx,dy);if(q.x&&d<w){mx+=dx/d*v;my+=dy/d*v*0.6;}};off(px,py,86,[0,64,52,42][g.level]);for(const o of this.guests)if(o!==q&&o.x)off(o.x,o.y,74,34);
   q.ox=clamp(q.ox+mx*dt,-70,70);q.oy=clamp(q.oy+my*dt,-44,44);
   q.x=clamp(this.X(0.5+Math.cos(q.a)*q.ru*far)+q.ox,far>1.01?-60:this.x0-4,far>1.01?700:this.x1+4)+(q.kick||0)*Math.sin(Math.min(1,q.wob)*Math.PI)*16;q.y=clamp(this.Y(0.5+Math.sin(q.a)*q.rw)+q.oy,this.y0-4,this.y1);
   /* the last chord: everyone makes room for the two of them */
   if(this.ph!=='play'){const h=[[0.15,0.2],[0.85,0.2],[0.07,0.72],[0.93,0.72],[0.33,0]][q.i],k=ease(this.w/1.3);if(q.fx==null){q.fx=q.x;q.fy=q.y;}q.x=mix(q.fx,this.X(h[0]),k);q.y=mix(q.fy,this.Y(h[1]),k);}
   if(this.ph==='play'&&q.cool<=0&&q.in>0.8&&p.trip<=0&&!(p.safe>0)&&!(p.tw>0)&&Math.abs(q.x-px)<29&&Math.abs(q.y-py)<12)this.bump(q);}};

 g.update=function(dt){const rt=this.rt,b=this.band,p=this.p,so=this.song,talk=rt.talkT>0;
  if(this.rest){this.rest=0;if(b.on&&this.ph==='play')b.at=Math.max(so.begin,b.at-0.6);}
  if(this.cool>0)this.cool-=dt;if(this.hintT>0)this.hintT-=dt;if(this.shine>0)this.shine-=dt*1.6;
  /* one sentence after the other; each stays up long enough to read, also when there is no voice */
  if(this.talk)this.talk.t-=dt;if(!talk&&(!this.talk||this.talk.t<=0)){this.gap=(this.gap||0)+dt;if(this.talk&&this.gap>0.25)this.talk=null;if(this.tq.length&&this.gap>0.35){const l=this.tq.shift();this.talk={v:l[0],s:l[1],t:1.1+l[1].length*0.05};this.gap=0;S.speak(rt,[l]);}}else this.gap=0;
  b.want=talk&&this.ph==='play'?0.6:1;b.step(dt);
  for(const f of this.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;if(f.k==='petal'&&!f.g)f.x+=Math.sin(rt.t*2+f.a)*14*dt;}this.fx=this.fx.filter(f=>f.t<f.l&&f.y<this.fl+8);
  this.prints.forEach(q=>q.t+=dt);this.prints=this.prints.filter(q=>q.t<1.5);
  for(const f of this.fly){f.t+=dt/0.55;if(f.t>=1){this.lamps[f.i]=1;this.pop=f.i;this.popT=0.4;for(let i=0;i<7;i++)this.puff(LAMPX(f.i),this.lampY(f.i)+4,rnd(-40,40),rnd(-40,20),'#ffe9a0',rnd(0.25,0.5),60);}}this.fly=this.fly.filter(f=>f.t<1);if(this.popT>0)this.popT-=dt;
  this.dark+=((1-this.lit/LAMPS)-this.dark)*Math.min(1,dt*2);
  if(this.ph==='play'){const at=b.at;if(rt.isAuto())this.auto(at);this.move(dt);this.others(dt);
   const want=this.lv.n[0]+(at>so.bl*3*8?1:0)+(at>so.bl*3*16?1:0)+(at>so.bl*3*24?1:0);if(this.guests.length<Math.min(want,this.lv.n[1]))this.come(this.guests.length);
   if(at>so.bl*3*15.3&&!this.said.move)this.tell('move');if(at>so.bl*3*30.2&&!this.said.last)this.tell('last');
   for(const l of this.lights){if(l.done)continue;if(at<l.t-0.17)break;const q=this.lightAt(l,Math.min(at,l.t)),dx=(this.X(p.u)-this.X(q.u))/(l.r+9),dy=(this.Y(p.w)-this.Y(q.w))/(l.r*0.5+7);if(dx*dx+dy*dy<=1)l.in=1;if(at>=l.t&&l.in)this.catch(l);else if(at>l.t+0.15)this.lose(l);}
   if(at>=so.last+0.2&&!this.next()){this.ph='fin';this.w=0;this.goal=null;this.talk=null;this.tq=[];}}
  else{this.others(dt);this.w+=dt;p.tw=0;p.vx*=0.9;p.vy*=0.9;const ok=this.lit>=WIN;p.dip=this.w<2.1?Math.min(1,p.dip+dt*3):Math.max(0,p.dip-dt*4);
   if(this.w>0.7&&!this.clapped){this.clapped=1;now('clap',0,ok?2.4:1.2,ok?1:0.5);if(ok)for(let i=0;i<46;i++)this.petal();this.tell(this.lit>=22?'great':ok?'good':'bad');}
   if(this.ph==='fin'&&(this.w>3.4&&!talk&&!this.tq.length||this.w>9)){this.ph='over';const n=this.lit;rt.funEnd({won:n>=WIN,score:n,text:n>=22?'What a night!':n>=WIN?'Beautiful dancing!':n>=9?'Nearly! One more dance?':'One more dance?'});}}};
 /* it dances by itself: to the next light, round the others; in a sloppy round it is late */
 g.auto=function(at){const l=this.next();if(!l)return;if(l.lazy==null)l.lazy=!!(this.rt.err&&Math.random()<this.rt.err);if(l.lazy){this.goal={x:this.X(0.5+0.3*Math.cos(at*0.7)),y:this.Y(0.5)};return;}
  const q=this.lightAt(l,Math.min(l.t,at+0.15)),x=this.X(this.p.u),y=this.Y(this.p.w);let gx=this.X(q.u),gy=this.Y(q.w);if(at<l.on-0.4){gx=mix(x,gx,0.5);gy=mix(y,gy,0.5);}
  for(const o of this.guests){const dx=o.x-x,dy=o.y-y;if(o.cool<=0&&l.t-at>this.song.bl*1.7&&Math.abs(dx)<92&&Math.abs(dy)<34){const s=dy>0?-1:1;gy=clamp(y+s*70,this.y0,this.y1);if((gy===this.y0&&s<0||gy===this.y1&&s>0)&&Math.abs(y-gy)<4)gx=x-Math.sign(dx)*70;}}this.goal={x:gx,y:gy};};

 /* ================= the picture ================= */
 const cell=(c,im,sx,sy,w,h,x,y,flip)=>{if(!im)return;if(flip){c.save();c.translate(Math.round(x)+w/2,Math.round(y));c.scale(-1,1);c.drawImage(im,sx,sy,w,h,-w/2,0,w,h);c.restore();}else c.drawImage(im,sx,sy,w,h,Math.round(x),Math.round(y),w,h);};
 const couple=(c,row,f,x,y)=>cell(c,pic(COUPLES),f*96,row*80,96,80,x-48,y-76);
 const oval=(c,x,y,rx,ry,col,a)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,7);c.fill();c.globalAlpha=1;};
 const shade=(c,x,y,w)=>oval(c,x,y,w,w*0.24,'#1a0806',0.36);

 /* the Dining Room, painted once for each screen: cream wall with snowy windows, the stage in front of its curtain, the parquet with the compass rose */
 g.room=function(c){const v=this.rt.vw,CX=window.CX,key=[v.W,v.H,v.S,v.l,CX?1:0].join('|');if(!this._room||this._room.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d'),off=Math.ceil((v.l+1)/32)*32;q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);this.paint(q,CX,off,Math.ceil(v.W)+66,Math.ceil(v.H)+2);this._room={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this._room.cv,0,0);c.restore();};
 g.paint=function(q,CX,off,W,H){const wf=this.wf,sf=this.sf,C=(CX&&CX.C)||{};
  if(CX&&CX.room){q.save();q.translate(-off,0);CX.room(q,{W,H,wall:'cream',wallH:wf,floor:'wood',x0:0,t:0,things:[14,98,478,562].map(x=>({p:'cx-cwindow',x:x+off,y:wf}))});q.restore();}
  else{R(q,-off,0,W,wf,'#f7e9ce');R(q,-off,wf-26,W,26,'#5a2c28');R(q,-off,wf,W,H,'#734528');}
  /* the curtain and the stage */
  const sx=192,sw=256,top=0;for(let x=0;x<sw;x++){const k=Math.abs(((x+4)%16)/16-0.5)*2,s=x%16===0?'#38090d':k>0.7?'#5a1019':k>0.35?'#781b29':'#9c3340';R(q,sx+x,top,1,wf+4,s);}R(q,sx-2,0,2,wf+4,INK);R(q,sx+sw,0,2,wf+4,INK);
  for(let i=0;i<4;i++)for(let x=0;x<64;x++){const k=x/63,h=Math.round(34+18*4*k*(1-k)*0.5);R(q,sx+i*64+x,0,1,h,x%8<2?'#4c0e13':x%8<5?'#8a2331':'#781b29');R(q,sx+i*64+x,h,1,3,'#f6cf4e');R(q,sx+i*64+x,h+3,1,1,'#82592d');}
  R(q,sx-8,wf+2,sw+16,sf-wf-2,INK);for(let j=0;j*7<sf-wf-17;j++){const b=['#b98050','#ad7446','#b57b4b'][j%3],h=Math.min(7,sf-wf-17-j*7);R(q,sx-7,wf+3+j*7,sw+14,h,b);R(q,sx-7,wf+3+j*7,sw+14,1,'#d59a66');for(let i=0;i<8;i++)R(q,sx+4+i*36+(j%2)*18,wf+3+j*7,1,h,'#8a5a34');}
  R(q,sx-8,sf-14,sw+16,14,INK);R(q,sx-7,sf-13,sw+14,12,'#4c0e13');R(q,sx-7,sf-13,sw+14,2,'#f6cf4e');for(let i=0;i<sw+10;i+=6){R(q,sx-5+i,sf-10,3,8,'#781b29');R(q,sx-5+i,sf-10,1,8,'#9c3340');}R(q,sx-7,sf-2,sw+14,1,'#c99130');
  for(let i=0;i<8;i++){const x=sx+6+i*33;R(q,x-1,sf-19,13,7,INK);R(q,x,sf-18,11,5,'#c99130');R(q,x+1,sf-18,9,2,'#fff2c0');}q.globalAlpha=0.3;R(q,sx-10,sf,sw+20,5,'#180a14');q.globalAlpha=1;
  /* the dance floor */
  const fx=30,fy=sf+9,fw=580,fh=this.fl-fy-3;R(q,fx-3,fy-3,fw+6,fh+6,'#3a2015');R(q,fx,fy,fw,fh,'#c99130');R(q,fx,fy,fw,1,'#f6cf4e');R(q,fx+3,fy+3,fw-6,fh-6,'#4a2818');q.save();q.beginPath();q.rect(fx+5,fy+5,fw-10,fh-10);q.clip();
  for(let j=0;j*16<fh;j++)for(let i=0;i*16<fw;i++){const x=fx+5+i*16,y=fy+5+j*16,a=(i+j)%2,z=(i*7+j*13)%5;for(let k=0;k<4;k++){const b=a?['#b67d4b','#ae7645'][(k+z)%2]:['#9f6839','#a77041'][(k+z)%2];if(a){R(q,x,y+k*4,16,4,b);R(q,x,y+k*4,16,1,'#c48c58');R(q,x,y+k*4+3,16,1,'#8c5a33');}else{R(q,x+k*4,y,4,16,b);R(q,x+k*4,y,1,16,'#b57e4b');R(q,x+k*4+3,y,1,16,'#82522e');}}}
  const cx=320,cy=Math.round(fy+fh/2),rx=112,ry=Math.min(56,fh*0.36);[[1,'#4a2818'],[0.975,'#c99130'],[0.945,'#7d3f2a'],[0.76,'#82592d'],[0.74,'#8f5236']].forEach(([k,col])=>oval(q,cx,cy,rx*k,ry*k,col,1));
  for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-rx;x<=rx;x++){const X=x/rx,Y=y/ry,d=Math.hypot(X,Y),an=Math.atan2(Y,X)/(Math.PI/4),n=Math.round(an),of=(an-n)*Math.PI/4,Q=n%2?0.58:0.9,u=d*Math.cos(of),w=Math.abs(d*Math.sin(of));if(u>0&&w<=(n%2?0.34:0.3)*Math.min(u,(Q-u)*0.62))R(q,cx+x,cy+y,1,1,n%2?(of>0?'#4c0e13':'#9c3340'):(of>0?'#c99a5a':'#f3dcae'));}
  oval(q,cx,cy,9,5,'#82592d',1);oval(q,cx,cy,7,4,'#f6cf4e',1);q.restore();
  /* polish */
  q.globalAlpha=0.09;for(let i=0;i<6;i++)for(let k=0;k<26;k++)R(q,70+i*92+k*2,fy+fh*0.35-k*2+(i%3)*30,12-i,2,'#fff4d6');q.globalAlpha=1;};
 /* tables, people who don't dance: Old Li claps, Hal looks at the wall (he sees nothing), the cat */
 g.sides=function(c,t){const CX=window.CX,b=this.band.at/this.song.bl,wf=this.wf;if(CX&&CX.draw){const y=this.y0+18;CX.draw(c,'cx-round',-38,y+34,{},t);CX.draw(c,'cx-round',614,y+34,{},t);if(this.fl>330||true){CX.draw(c,'cx-round',-38,this.fl-2,{},t);CX.draw(c,'cx-round',614,this.fl-2,{},t);}CX.draw(c,'cx-plant',462,wf+22,{},t);}
  const hop=this.lit>0&&this.ph==='play'?Math.round(Math.max(0,Math.sin(b*Math.PI*2/3))*2):0;P.sprite(c,'cxli',150,wf+26-hop,0,0);const cat=pic(CAT);if(cat){P.shadow(c,114,wf+28,9);c.drawImage(cat,b>0&&Math.floor(b)%3===0?38:0,0,38,40,95,wf-11,38,40);}
  P.sprite(c,'cxhal',540,wf+24,3,0);};
 const lantern=(c,x,y,on,k,t)=>{R(c,x-1,y-3,2,3,INK);R(c,x-4,y,8,12,INK);R(c,x-5,y+2,10,8,INK);const a=on?'#ffb347':'#5a1c22',b=on?'#ffe9a0':'#74262c';R(c,x-3,y+1,6,10,a);R(c,x-4,y+3,8,6,a);R(c,x-1,y+2,2,8,b);if(on)R(c,x-2,y+3,4,5,'#fff6d0');R(c,x-3,y,6,1,'#c99130');R(c,x-3,y+11,6,1,'#c99130');R(c,x-0.5,y+12,1,3,'#c99130');};
 g.string=function(c,t){const wf=this.wf;for(let i=0;i<4;i++){const a=LAMPX(i*6)-13,b=LAMPX(i*6+5)+13;for(let x=a;x<b;x++){const k=(x-a)/(b-a);R(c,x,this.wf-73+Math.round(30*k*(1-k)),1,1,'#3a2015');R(c,x,this.wf-72+Math.round(30*k*(1-k)),1,1,'#c99130');}}
  for(let i=0;i<LAMPS;i++){const x=Math.round(LAMPX(i)),s=this.lamps[i],y=this.lampY(i)+(s>0?Math.round(Math.sin(t*1.7+i)*0.7):0);if(s>0){c.save();c.globalCompositeOperation='lighter';const z=this.pop===i&&this.popT>0?this.popT*30:0;oval(c,x,y+6,17+z,16+z,'#ff9a3c',0.20);oval(c,x,y+6,11+z*0.6,11+z*0.6,'#ffd27a',0.22);c.restore();}
   c.globalAlpha=s<0?0.75:1;lantern(c,x,y,s>0,0,t);c.globalAlpha=1;}};
 /* the band: lit=false is the dim stage, lit=true those who play now, in their own light, above the dark */
 g.players=function(c,t,lit){const im=pic(BAND),y=this.wf+18,b=this.band.at/this.song.bl,on=this.ph==='play',CX=window.CX,lay=this.band.lay,h=Math.floor(b*2),bob=k=>on?Math.round(Math.max(0,Math.sin((b+k)*Math.PI*2/3))*1.4):0,plays=[lay[2]>0,true,lay[3]>0];
  const seat=(f,x,yy,flip)=>{shade(c,x,yy,13);cell(c,im,f*64,0,64,80,x-32,yy-76,flip);},glow=x=>{c.save();c.globalCompositeOperation='lighter';c.fillStyle='#ffd890';c.globalAlpha=0.10;c.beginPath();c.moveTo(x-7,0);c.lineTo(x+7,0);c.lineTo(x+33,y+1);c.lineTo(x-33,y+1);c.closePath();c.fill();oval(c,x,y-1,33,8,'#ffd890',0.26);c.restore();};
  if(plays[0]===lit){if(lit)glow(248);seat(lit&&on?((h%2)+2)%2:0,248,y-(lit?bob(0):0),false);}
  if(lit){glow(322);seat(on?2+(h%2+2)%2:2,342,y,false);if(CX&&CX.draw)CX.draw(c,'cx-harp',296,y+3,{},t);}
  if(plays[2]===lit){if(lit)glow(412);seat(lit&&on?4+(Math.floor(b)%2+2)%2:4,412,y-(lit?bob(1):0),true);}
  if(!lit||!on)return;
  [312,226,392].forEach((x,i)=>{if(!plays[[1,0,2][i]])return;for(let k=0;k<2;k++){const q=(t*0.55+i*0.37+k*0.5)%1,nx=x+Math.sin(q*7+i*2)*7+(i===0?0:i===1?-1:1)*q*16,ny=y-50-q*30;c.globalAlpha=q<0.15?q/0.15:1-q;P.map(c,NOTE,nx+1,ny+1,1.6,INK);P.map(c,NOTE,nx,ny,1.6,['#ffe08a','#9fe0c0','#f8b9cc'][i]);c.globalAlpha=1;}});
  /* those who don't play yet: so many more lanterns, please */
  [[248,5,plays[0]],[412,12,plays[2]]].forEach(([x,n,p])=>{if(p)return;const s=String(n-this.lit),w=textW(c,s,20,'J')+27;panel(c,x-w/2,this.sf-15,w,22,'#fff4dc',{flat:1});lantern(c,x-w/2+10,this.sf-10,true);text(c,s,x-w/2+19,this.sf-5,20,INK,'left','J');});};
 /* night in the room: the more lanterns, the brighter; the light of each lantern on the floor */
 g.light=function(c,t){const v=this.rt.vw,at=this.band.at,so=this.song;c.globalAlpha=0.08+0.40*this.dark;R(c,-v.l-2,0,v.W+6,v.H+2,'#1a1038');c.globalAlpha=1;if(this.ph!=='play')return;
  const ls=this.lights.filter(l=>!l.done&&at>l.on&&!(l.go&&at<this.lights[l.i-1].t-0.02)).slice(0,2);
  /* the way to the next light */
  const n=ls[0];if(n&&(this.lit<2||this.hintT>0)&&!this.rt.auto){const q=this.lightAt(n,at),x=this.X(q.u),y=this.Y(q.w),a=this.X(this.p.u),b=this.Y(this.p.w),d=Math.hypot(x-a,y-b),m=Math.floor(d/15);for(let i=2;i<m-1;i++){const k=(i+(t*2%1))/m;oval(c,mix(a,x,k),mix(b,y,k),3.4,2.2,'#2a1206',0.5);oval(c,mix(a,x,k),mix(b,y,k)-0.6,2.6,1.7,'#ffe08a',0.95);}}
  ls.reverse().forEach(l=>{const q=this.lightAt(l,at),x=Math.round(this.X(q.u)),y=Math.round(this.Y(q.w)),r=l.r,ry=r*0.5,left=(l.t-at)/so.bl,near=l===n,a=near?1:0.5,inn=this.inside(l,q),k=clamp((at-l.on)/0.4,0,1);
   c.save();c.globalCompositeOperation='lighter';c.fillStyle='#ffd890';c.globalAlpha=0.075*a*k;c.beginPath();c.moveTo(x-5,this.wf-58);c.lineTo(x+5,this.wf-58);c.lineTo(x+r,y);c.lineTo(x-r,y);c.closePath();c.fill();c.globalAlpha=1;
   oval(c,x,y,r*k,ry*k,'#ffc766',0.26*a);oval(c,x,y,r*0.76*k,ry*0.76*k,'#ffd890',0.18*a);oval(c,x,y,r*0.45*k,ry*0.45*k,'#fff0c0',0.16*a);c.restore();c.globalAlpha=1;
   const ring=(rr,col,w,al)=>{c.globalAlpha=al;c.strokeStyle=INK;c.lineWidth=w+2.4;c.beginPath();c.ellipse(x,y,rr,rr*0.5,0,0,7);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rr,rr*0.5,0,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;};
   if(near){ring(r,inn?'#8fe0a8':'#ffe9a0',2.4,k);const f=clamp(left/Math.min(3,this.lv.lead),0,1);if(left>0)ring(r+f*46,inn?'#5fd08a':'#ffc93c',3.2,clamp(1.25-f*0.6,0,1)*k);
    /* one, two, three: three small lamps on the edge */for(let i=0;i<3;i++){const on=left<3-i,X=x+(i-1)*17,Y=Math.min(y+ry+7,this.fl-8);step(c,X-4,Y-3.5,9,8,INK);step(c,X-3,Y-2.5,7,6,on?(i===2?'#fff6d0':'#ffc93c'):'#5a3a2a');}}
   else ring(r*0.8,'#c9a24a',1.4,0.55*k);});};
 g.inside=function(l,q){const dx=(this.X(this.p.u)-this.X(q.u))/(l.r+9),dy=(this.Y(this.p.w)-this.Y(q.w))/(l.r*0.5+7);return dx*dx+dy*dy<=1;};
 const FACE4=[0,3,6,9];
 g.pair=function(c,t){const p=this.p,b=this.band.at/this.song.bl,x=this.X(p.u)+(p.trip>0?Math.sin(p.trip*46)*2:0)+(p.ow>0?Math.sin(p.ow*40)*1.6:0),y=this.Y(p.w);
  c.save();c.globalCompositeOperation='lighter';oval(c,x,y-1,34,13,'#ffe2a0',0.13+Math.max(0,this.shine)*0.16);c.restore();shade(c,x,y,p.dip>0.5?27:21);let f,up=0;
  if(this.ph!=='play'&&p.dip<=0.02)f=18;else if(p.dip>0)f=p.dip<0.5?16:17;else if(p.tw>0)f=12+Math.floor(p.tw/0.09)%4;else{const n=Math.floor(p.ang)%4,s=p.sp>0.12||p.trip>0?1+(Math.floor(b*2)%2+2)%2:Math.floor(b)%3===0?1:0;f=FACE4[n]+s;up=Math.max(0,Math.sin(((b%3)+3)%3/3*Math.PI))*2.4;}
  couple(c,0,f,x+(f===16||f===17?5:0),y-Math.round(up));
  if(p.tw>0){const q=1-p.tw/0.86;c.strokeStyle='#fff3b0';for(let i=0;i<3;i++){c.globalAlpha=(1-q)*0.85;c.lineWidth=1.8;c.beginPath();c.ellipse(x+12,y-(10+i*17),17+i*1.5,5,0,q*9+i*2,q*9+i*2+2.4);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}
  if(p.trip>0)for(let i=0;i<3;i++){const a=t*9+i*TAU/3;R(c,x+Math.cos(a)*18-1.5,y-66+Math.sin(a)*5-1.5,4,4,INK);R(c,x+Math.cos(a)*18-0.5,y-66+Math.sin(a)*5-0.5,2,2,'#ffd43b');}};
 g.guest=function(c,q,t){const x=q.x,fl=q.up>0?Math.sin(Math.min(1,q.up/1.7)*Math.PI)*26:0,y=q.y;shade(c,x,y,21-fl*0.3);const s=q.wob>0?1:1+Math.floor(q.f*1.3)%2;couple(c,q.o.r,this.ph!=='play'&&this.w>1.6?18:FACE4[Math.floor(q.f)%4]+s,x,y-Math.round(fl+Math.max(0,Math.sin(q.f*2))*1.6));};
 g.bit=function(c,f){const x=Math.round(f.x),y=Math.round(f.y),k=f.k;if(k==='petal'){const w=Math.abs(Math.sin(f.t*4+f.a))*3+2;R(c,x-w/2,y,w,3,f.col);}
  else if(k==='gold'){const w=Math.abs(Math.cos(f.t*12+f.a))*5+2;step(c,x-w/2-1,y-4,w+2,8,INK);R(c,x-w/2,y-3,w,6,f.col);R(c,x-w/2+1,y-2,1,3,'#fff6c0');}else if(k==='key'){R(c,x-3,y-3,5,5,INK);R(c,x-2,y-2,3,3,f.col);R(c,x+2,y-1,5,2,f.col);R(c,x+5,y+1,1,2,f.col);}
  else if(k==='paper'){R(c,x-4,y-3,8,7,INK);R(c,x-3,y-2,6,5,f.col);R(c,x-2,y-1,4,1,'#b9a98a');}else if(k==='bolt'){R(c,x-3,y-2,6,5,INK);R(c,x-2,y-1,4,3,f.col);}else step(c,x-2,y-2,4,4,f.col);};
 g.draw=function(c,t){const rt=this.rt,b=this.band;if(rt.paused||document.hidden){b.hold();this.rest=1;}c.imageSmoothingEnabled=false;
  this.room(c);this.players(c,t,false);this.sides(c,t);this.light(c,t);this.players(c,t,true);this.string(c,t);
  for(const q of this.prints){const a=(1-q.t/1.5)*0.6;oval(c,q.x,q.y,3.4,1.8,'#ffe08a',a);}
  const all=this.guests.map(q=>({y:q.y,q}));all.push({y:this.Y(this.p.w),me:1});all.sort((m,n)=>this.ph==='play'?m.y-n.y:(m.me?1:n.me?-1:m.y-n.y)).forEach(o=>o.me?this.pair(c,t):this.guest(c,o.q,t));
  for(const f of this.fx){c.globalAlpha=clamp((f.l-f.t)*4,0,1);this.bit(c,f);}c.globalAlpha=1;
  for(const f of this.fly){const k=ease(f.t),tx=LAMPX(f.i),ty=this.lampY(f.i)+6,x=mix(f.x,tx,k),y=mix(f.y,ty,k)-Math.sin(k*Math.PI)*18;c.save();c.globalCompositeOperation='lighter';oval(c,x,y,10,10,'#ff9a3c',0.4);c.restore();oval(c,x,y,4.5,4.5,'#fff6d0',1);if(Math.random()<0.6)this.puff(x,y,rnd(-10,10),rnd(-10,10),'#ffd43b',0.35,40);}
  if(this.p.ow>0&&!this.talk){const x=this.X(this.p.u),y=this.Y(this.p.w)-70;text(c,'!',x,y,20,INK,'center','J');}
  if(this.run>=4&&this.ph==='play'){const s=this.run+' in a row!',w=textW(c,s,14)+20,y=this.fl-27;panel(c,320-w/2,y,w,22,'#fff8d6',{flat:1});text(c,s,320,y+10,14,'#8a4a12','center');}
  if(this.talk&&this.ph!=='over'){const him=this.talk.v===HIM,x=this.X(this.p.u)+(him?-10:12),y=this.Y(this.p.w)-(this.p.dip>0?62:68);S.bubble(c,rt,{x,y:Math.max(76+rt.vw.top,y),text:this.talk.s,shown:true,min:4,max:636});}
  /* before she has led them once: a hand shows how */
  if(this.ph==='play'&&!this.led&&!rt.isAuto()&&b.at>-3){const l=this.lights[0],k=ease(((t*0.55)%1)*1.5),x=mix(this.X(this.p.u),this.X(l.u),k),y=mix(this.Y(this.p.w),this.Y(l.w),k);if(L.keysHints())this.keys(c,320,this.fl-34,t);S.hand(c,x+4,y+14,true);}};
 g.keys=function(c,x,y,t){[['left',-1],['right',1]].forEach(([d,s])=>{const X=x+s*20,on=Math.floor(t*1.6)%2===(s>0?1:0);panel(c,X-14,y-12+(on?2:0),28,24,on?GOLD:P.CREAM,{flat:1});for(let k=0;k<5;k++)R(c,X-s*(k-3)-1,y-k-1+(on?2:0),2,k*2+1,INK);});};

 /* ---------- the top bar and the card at the end ---------- */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:LAMPS,done:me.lights?me.lights.filter(l=>l.done).length:0,open:0});};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(480,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();const s=this.lit+' / '+LAMPS;wood(c,6,y,86,28);lantern(c,22,y+6,true);text(c,s,38,y+13.5,20,this.lit>=WIN?'#ffe08a':'#fff','left','J');
  const so=this.song,k=clamp((this.band.on?this.band.at-so.begin:0)/(so.last-so.begin),0,1);wood(c,96,y,88,28);step(c,104,y+10,72,9,INK);R(c,105,y+11,70*(this.ph==='play'?k:1),7,'#e8bc42');R(c,105,y+11,70*(this.ph==='play'?k:1),2,'#ffe9a0');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,n=this.lit;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* the string of lanterns she lit, and the two of them under it */
  R(c,43,25,234,62,'#2b1a3a');for(let i=0;i<LAMPS;i++){const x=54+i*9.2,y=30+Math.round(Math.sin(((i%6)+0.5)/6*Math.PI)*4),o=this.lamps[i]>0&&rt.stateT>i*0.035;if(o){c.save();c.globalCompositeOperation='lighter';oval(c,x,y+4,7,7,'#ff9a3c',0.3);c.restore();}c.save();c.translate(x,y);c.scale(0.62,0.62);lantern(c,0,0,o);c.restore();}
  const cp=pic(COUPLES);R(c,43,83,234,4,'#7d4c2e');c.save();c.beginPath();c.rect(43,25,234,60);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(cp){[[0,160,n>=WIN?17:18],[1,96,18],[2,222,18]].forEach(([w,x,f])=>{c.globalAlpha=w?0.75:1;c.drawImage(cp,f*96,w*80,96,80,x-24,46,48,40);});}c.globalAlpha=1;c.imageSmoothingEnabled=false;c.restore();
  text(c,n+(n===1?' lantern':' lanterns'),160,99,22,INK,'center','J');const dark=LAMPS-n,s=n<5?'The pipa player is still waiting.':n<12?'The saxophone is still waiting.':r.best!=null&&!r.newBest&&r.best>n?'Your best: '+r.best:dark===0?'Not one dark lantern!':dark===1?'Only one lantern is still dark.':dark+' lanterns are still dark.';text(c,r.newBest&&r.won&&dark?'Your best so far! '+s:s,160,115,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,124);text(c,'+'+r.coins,158,130,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){return Object.keys(SAY).map(k=>SAY[k]);};
 return g;
});
})();

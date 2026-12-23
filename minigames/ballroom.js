/* EnglishTown fun break: Ballroom Steps (June, Shanghai 1937; the dance floor of the Paramount). Plan: plans/06-june/mini-games.md,
   "Fun breaks", A. Chloe and Daniel dance to Mr Bao's band. Footprints slide over the sprung floor from the stage to two brass
   plates, the left foot to the left and the right foot to the right, and she taps each side as its foot lands: a tap for a step,
   a hold for a long glide, a swipe for a turn. Every good one is a step the couple really takes; the last one is the dip.
   One round is one song in three dances without a stop: a slow foxtrot, a waltz, a fast one. Each level is quicker, with more
   steps and a little less time. Seven in ten (70%) is a good round, like Busker Beat. No English to test.
   The music is made here with the browser's own sound (original tunes; nothing recorded), and time comes from the sound clock,
   so a foot lands exactly when its beat is heard. What she steps on time she also hears: a bell in tune with the band.
   Controls: tap the left or the right half of the picture (two thumbs at once are fine), or the left and right arrows; a turn is
   a swipe anywhere on that side, or the up arrow. Pictures: june-ballroom* (tools/draft/june/ballroom.py).
   On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins. Needs parts.js, stage.js, fun.js. Offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL}=P;
const A='assets/world/june-ballroom',HALL=A+'.png',COUPLES=A+'-couples.png',BAND=A+'-band.png',BITS=A+'-bits.png';
const BAO='shbao',LEFT=0,RIGHT=1,EDGE=[0,0.21,0.18,0.15],GREAT=0.075,LEAD=[0,2.4,2.1,1.8],SWIPE=16;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;

/* ================= the song: three dances, one after the other =================
   chords: one entry a bar ('C6 A7' is half a bar each); tune: note:beats, '.' is a rest.
   steps: two marks a beat. L R a step; l r a glide, held through every '-'; < > a turn on the left or the right side */
const DANCES=[
 {id:'fox',name:'Slow foxtrot',bar:4,bpm:[0,92,98,106],lead:'clar',chords:'C6|A7|Dm7|G7|C6 C7|F6 Fm6|C6 A7|Dm7 G7',
  tune:'E5:2 G5:1 A5:1 G5:1.5 E5:0.5 C#5:2 D5:2 F5:1 A5:1 G5:3 B4:0.5 D5:0.5 E5:1.5 G5:0.5 C6:1 A#5:1 A5:2 G#5:1 C6:1 G5:1 E5:1 A5:1 G5:1 F5:1 D5:1 B4:2',
  steps:[0,'L...R... L...R... L.R.l--. R...L... R...<... r-----.. L.R.L... R...<...','L...R... L.R.L... R.L.r--. L...>... L.R.L.R. l----.R. L.R.L.R. <...R...','L...R.L. R.L.R... L.R.l--. R.L.>... L.R.L.RL r----.L. R.L.R.LR L.R.<...']},
 {id:'waltz',name:'Waltz',bar:3,bpm:[0,96,104,114],lead:'violin',chords:'F|D7|Gm7|C7|F|F7|Bb|Bbm6|F|D7|Gm7|C7',
  tune:'A5:2 G5:1 F#5:2 A5:1 A#5:1 A5:1 G5:1 E5:2 C5:1 C6:2 A5:1 A5:1 G5:1 F5:1 D5:2 F5:1 C#5:2 F5:1 C5:1 F5:1 A5:1 C6:1 A5:1 F#5:1 G5:1 A#5:1 A5:1 G5:1 E5:2',
  steps:[0,'L..... R..... L.R.L. R..... l----. R..... L.R.L. >..... L.R.L. R..... l----. R...L.','L.R.L. R..... L.R.L. R...L. r----. L.R.L. R.L.R. <...R. L.R.L. R...L. r----. L.R.L.','L.R.L. R.L.R. L.RLR. l----. R.L.R. L.RLR. L.R.L. >...L. R.L.R. L.RLR. l----. R.L.R.']},
 {id:'quick',name:'Quickstep',bar:4,bpm:[0,132,144,158],lead:'horn',chords:'G6|G6|Am7|D7|G6|E7|Am7|D7|C6|Cm6|G6 E7|Am7 D7',
  tune:'D5:0.5 E5:0.5 G5:1 B5:1 A5:1 G5:1.5 E5:0.5 D5:2 E5:0.5 G5:0.5 A5:1 C6:1 B5:1 A5:1.5 F#5:0.5 D5:2 B5:1 D6:1 B5:1 G5:1 G#5:1.5 B5:0.5 E5:2 A5:0.5 B5:0.5 C6:1 A5:1 E5:1 F#5:1 A5:1 D5:2 G5:1 E5:1 C6:2 D#5:1 G5:1 C6:2 B5:1 G5:1 G#5:1 B5:1 A5:1 F#5:1 E5:0.5 F#5:0.5 A5:1',
  steps:[0,'L...R... L.R.L... R...L... R.L.R... l-----.. R...<... L.R.L... R.L.R... L...R... >....... L.R.L.R. L...R...','L.R.L.R. L...R... L.R.L.R. l---..R. L.R.L... >...L... R.L.R.L. r---..L. R.L.R... <...R... L.R.L.R. L.R.L...','L.R.L.RL R.L.R... L.R.L.RL r---..L. R.L.RLR. >...L... R.L.R.LR l---..R. L.RLR.L. <...R... L.R.LRL. R.LRL...']}];
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>SEMI[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)+(+n[n.length-1]+1)*12,HZ=m=>440*Math.pow(2,(m-69)/12);
const KIND={'6':[0,4,7,9],m6:[0,3,7,9],'7':[0,4,7,10],m7:[0,3,7,10],'':[0,4,7,12]};
const chord=s=>{const m=/^([A-G][#b]?)(.*)$/.exec(s),root=SEMI[m[1][0]]+(m[1][1]==='#'?1:m[1][1]==='b'?-1:0);return {bass:36+(root<5?root+12:root),fifth:36+(root<5?root+12:root)-5,notes:KIND[m[2]].map(k=>{let n=48+(root+k)%12;while(n<55)n+=12;return n;}).sort((a,b)=>a-b)};};

/* the whole song at one level: what the band plays (ev), what she steps (notes), where each dance begins (secs) */
function write(level){
 const ev=[],notes=[],secs=[];let T=0;
 DANCES.forEach((d,i)=>{const bl=60/d.bpm[level],bars=d.chords.split('|'),at=b=>T+b*bl,n=bars.length*d.bar,prev=secs[i-1];
  /* the way in: the band counts, or turns the corner from one dance into the next */
  const lead=i===0?4:d.bar===3?3:4;if(i>0){T+=lead*bl;}
  for(let k=1;k<=lead;k++){ev.push([at(-k),i?'snare':'block',0,0.1,i?0.5:1]);if(i&&k<=2)ev.push([at(-k+0.5),'snare',0,0.1,0.4]);}
  if(i){const up=chord(d.id==='waltz'?'C7':'D7');for(let k=0;k<lead;k++)ev.push([at(-lead+k),'bass',HZ(k%2?up.fifth:up.bass),bl*0.9,0.7]);up.notes.forEach((m,j)=>ev.push([at(-lead)+j*0.05,'keys',HZ(m),bl*lead,0.8]));ev.push([at(0),'cym',0,1,0.5]);}
  secs.push({i,t:T,bl,bar:d.bar,n,end:T+n*bl,from:T-lead*bl,name:d.name,id:d.id});if(prev)prev.next=T;
  const cs=[];bars.forEach((b,q)=>{const p=b.split(' ');p.forEach((c,k)=>cs.push([q*d.bar+k*d.bar/p.length,d.bar/p.length,chord(c)]));});
  const chordAt=b=>{let r=cs[0][2];cs.forEach(c=>{if(b>=c[0]-0.01)r=c[2];});return r;};secs[i].chordAt=chordAt;
  for(let b=0;b<n;b++){const c=chordAt(b),q=b%d.bar;
   if(d.id==='fox'){if(q%2===0)ev.push([at(b),'bass',HZ(q?c.fifth:c.bass),bl*1.6,0.95]);else c.notes.forEach((m,j)=>ev.push([at(b)+j*0.012,'keys',HZ(m),bl*0.7,0.62]));ev.push([at(b),q%2?'brush':'swish',0,0.2,0.6]);ev.push([at(b+0.5),'brush',0,0.08,0.26]);if(q===0)c.notes.slice(1,3).forEach(m=>ev.push([at(b),'reed',HZ(m),bl*(cs.find(o=>o[0]===b)||[0,4])[1]*0.95,0.42]));}
   if(d.id==='waltz'){if(q===0){ev.push([at(b),'bass',HZ(c.bass),bl*2.2,1]);c.notes.slice(0,3).forEach(m=>ev.push([at(b),'strings',HZ(m),bl*2.9,0.5]));ev.push([at(b),'swish',0,0.3,0.6]);}else{c.notes.forEach((m,j)=>ev.push([at(b)+j*0.01,'keys',HZ(m),bl*0.8,0.5]));ev.push([at(b),'brush',0,0.08,0.4]);}}
   if(d.id==='quick'){const w=[c.bass,c.notes[1]-12,c.fifth,c.notes[3]-12];ev.push([at(b),'bass',HZ(w[q]),bl*0.85,0.9]);c.notes.forEach((m,j)=>ev.push([at(b+0.5)+j*0.008,'keys',HZ(m),bl*0.3,0.5]));ev.push([at(b),q%2?'snare':'kick',0,0.1,q%2?0.7:0.8]);ev.push([at(b),'brush',0,0.05,0.5]);ev.push([at(b+0.5),'brush',0,0.05,0.35]);if(q===0)c.notes.slice(1,3).forEach(m=>ev.push([at(b),'reed',HZ(m),bl*(cs.find(o=>o[0]===b)||[0,4])[1]*0.8,0.4]));}}
  let b=0;d.tune.split(' ').forEach(s=>{const [m,l]=s.split(':'),len=+l;if(m!=='.'){const f=HZ(midi(m));ev.push([at(b),d.lead,f,len*bl*0.94,1,1]);if(d.id==='waltz')ev.push([at(b),'voice',f/2,len*bl*0.96,b<n/2?0.45:0.7,1]);if(d.id==='quick')ev.push([at(b),'clar',f/2,len*bl*0.85,0.6,1]);if(d.id==='fox'&&b>=n/2)ev.push([at(b),'violin',f,len*bl*0.95,0.55,1]);}b+=len;});
  const st=d.steps[level].replace(/ /g,'');for(let k=0;k<st.length;k++){const ch=st[k];if(ch==='.'||ch==='-')continue;let e=k+1;while(st[e]==='-')e++;const kind=ch==='<'||ch==='>'?'turn':ch==='l'||ch==='r'?'glide':'step';notes.push({l:'Rr>'.indexOf(ch)>=0?RIGHT:LEFT,k:kind,t:at(k/2),len:kind==='glide'?(e-k)*bl/2:0,sec:i});}
  T+=n*bl;});
 /* the last chord: she holds on, and he dips her */
 const bl=secs[2].bl,g=chord('G6');notes.push({l:RIGHT,k:'glide',t:T,len:Math.max(1.5,bl*4),sec:2,dip:1});ev.push([T,'cym',0,2.4,1],[T,'kick',0,0.2,1.2],[T,'bass',HZ(31),2.4,1.2]);
 g.notes.concat([67,71,74,79]).forEach((m,j)=>{ev.push([T+j*0.045,'keys',HZ(m),2.2,0.85]);if(j<4)ev.push([T,'strings',HZ(m),2.3,0.7]);});ev.push([T,'horn',HZ(79),2.1,0.8],[T,'violin',HZ(83),2.2,0.7]);for(let j=0;j<14;j++)ev.push([T+0.25+j*0.075,'bell',HZ([67,69,71,74,76,79,81,83,86,88,91,93,95,98][j]),0.5,0.3]);
 return {ev:ev.sort((x,y)=>x[0]-y[0]),notes:notes.sort((x,y)=>x.t-y.t),secs,last:T,end:T+Math.max(1.5,bl*4)+0.25,begin:secs[0].from};}

/* ================= the band: every sound is made here ================= */
const now=(function(){
 let desk=null,noise=null;
 const hiss=a=>{if(noise&&noise.sampleRate===a.sampleRate)return noise;const n=a.sampleRate,b=a.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noise=b;};
 const env=(a,out,t,v,up,d,down)=>{const g=a.createGain(),p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(v,t+up);p.setValueAtTime(v,t+Math.max(up,d-down));p.linearRampToValueAtTime(0.0001,t+d+0.02);g.connect(out);return g;};
 const fall=(a,out,t,v,d)=>{const g=a.createGain(),p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(v,t+0.005);p.exponentialRampToValueAtTime(0.0006,t+d);g.connect(out);return g;};
 const osc=(a,type,f,t,d,to)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+d+0.06);return o;};
 const filt=(a,type,f,q,to)=>{const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
 const shake=(a,os,f,t,d,depth,rate)=>{const w=a.createGain();w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(f*depth,t+Math.min(d,0.45));os.forEach(o=>w.connect(o.frequency));osc(a,'sine',rate,t,d,w);};
 const wind=(type,cut,q,vol,up,vib)=>(a,out,t,f,d,v)=>{d=Math.max(0.12,d);const g=env(a,out,t,vol*v,up,d,0.07),b=filt(a,'lowpass',Math.min(6000,Math.max(cut,f*1.6)),q,g),o=osc(a,type,f*0.985,t,d,b);o.frequency.linearRampToValueAtTime(f,t+0.05);shake(a,[o],f,t,d,vib,5.4);};
 const puff=(type,cut,q,vol,d0)=>(a,out,t,f,d,v)=>{const n=a.createBufferSource();n.buffer=hiss(a);const g=fall(a,out,t,vol*v,d0);n.connect(filt(a,type,cut,q,g));n.start(t,Math.random()*0.5);n.stop(t+d0+0.02);};
 const PLAY={
  clar:wind('square',1350,0.7,0.088,0.04,0.005),reed:wind('sawtooth',900,0.6,0.085,0.09,0.006),strings:wind('sawtooth',1300,0.4,0.062,0.18,0.007),
  violin:wind('sawtooth',2400,0.5,0.105,0.09,0.009),
  /* a trumpet with a mute in it: thin and close */
  horn(a,out,t,f,d,v){d=Math.max(0.12,d);const g=env(a,out,t,0.2*v,0.025,d,0.06),b=filt(a,'bandpass',1500,1.1,g),h=filt(a,'highpass',420,0.5,b),o=osc(a,'sawtooth',f*0.97,t,d,h);o.frequency.linearRampToValueAtTime(f,t+0.04);shake(a,[o],f,t,d,0.007,5.8);},
  voice(a,out,t,f,d,v){const g=env(a,out,t,0.8*v,0.08,d,0.12),m=a.createGain();m.gain.value=0.28;for(const [q,z,k] of [[430,6,1],[900,7,0.42],[2500,9,0.07]]){const s=a.createGain();s.gain.value=k;s.connect(g);m.connect(filt(a,'bandpass',q,z,s));}const o=osc(a,'sawtooth',f*0.97,t,d,m);o.frequency.linearRampToValueAtTime(f,t+0.08);shake(a,[o],f,t,d,0.012,5.3);},
  keys(a,out,t,f,d,v){const l=Math.max(0.35,Math.min(1.6,d*1.3)),g=fall(a,out,t,0.15*v,l);osc(a,'triangle',f,t,l,g);const h=a.createGain();h.gain.value=0.25;h.connect(g);osc(a,'sine',f*2.003,t,l,h);},
  bass(a,out,t,f,d,v){const l=Math.max(0.3,Math.min(1.1,d)),g=fall(a,out,t,0.17*v,l);osc(a,'triangle',f,t,l,filt(a,'lowpass',900,0.6,g));const h=a.createGain();h.gain.value=0.3;h.connect(g);osc(a,'triangle',f*2,t,l*0.7,h);osc(a,'sine',f,t,l,g);},
  bell(a,out,t,f,d,v){for(const [q,k,l] of [[1,0.13,0.7],[4,0.03,0.25]])osc(a,'sine',f*q,t,l,fall(a,out,t,k*v,l));},
  block(a,out,t,f,d,v){for(const [q,k] of [[1180,0.16],[1770,0.07]])osc(a,'triangle',q,t,0.08,fall(a,out,t,k*v,0.08));},
  heel(a,out,t,f,d,v){osc(a,'triangle',340,t,0.05,fall(a,out,t,0.16*v,0.05));osc(a,'sine',150,t,0.07,fall(a,out,t,0.2*v,0.07));},
  kick(a,out,t,f,d,v){const o=osc(a,'sine',110,t,0.16,fall(a,out,t,0.3*v,0.16));o.frequency.exponentialRampToValueAtTime(48,t+0.1);},
  brush:puff('highpass',5200,0.5,0.12,0.07),swish:puff('bandpass',3600,0.6,0.13,0.24),snare:puff('bandpass',2100,0.7,0.12,0.1),cym:puff('highpass',6000,0.4,0.085,1.5),
  /* a room full of people clapping */
  clap(a,out,t,f,d,v){for(let i=0;i<d*70;i++){const q=Math.random();PLAY.one(a,out,t+q*d,0,0,v*(1-q*0.75)*(0.4+Math.random()*0.6));}},one:puff('bandpass',1500,1.4,0.07,0.035)};
 const quiet=()=>!Sound.ctx||Sound.ctx.state!=='running'||!!(window.Snd&&window.Snd.muted);
 const out=()=>{const a=Sound.ctx;if(!desk||desk.context!==a){desk=a.createDynamicsCompressor();desk.threshold.value=-16;desk.ratio.value=8;desk.attack.value=0.004;desk.release.value=0.16;const g=a.createGain();g.gain.value=0.8;desk.connect(g);g.connect(a.destination);}return desk;};
 const f=(who,hz,d,v,late)=>{if(quiet())return;try{const a=Sound.ctx;PLAY[who](a,out(),a.currentTime+(late||0)+0.004,hz||0,d||0.4,v||1);}catch(e){}};
 f.quiet=quiet;f.out=out;f.PLAY=PLAY;return f;})();
/* plays one written song. at = seconds into it as she HEARS it. The tune has its own loudness: it steps back when she misses */
function Band(rt){this.rt=rt;this.on=null;this.at=0;this.want=1;this.tune=1;if(rt.offs)rt.offs.push(()=>this.stop(0));}
Band.prototype.play=function(song){this.stop(0.05);this.on=song;this.at=song.begin-0.5;this.t0=null;this.i=0;};
Band.prototype.cut=function(f){const g=this.g;this.g=this.gt=null;this.t0=null;if(g)try{const a=g.context,t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(f||0.02));setTimeout(()=>{try{g.disconnect();}catch(e){}},(f||0.02)*1000+80);}catch(e){}};
Band.prototype.stop=function(f){this.cut(f);this.on=null;};
Band.prototype.hold=function(){if(this.on&&this.t0!=null)this.cut(0.03);};
Band.prototype.step=function(dt){if(!this.on)return;const a=Sound.ctx,live=!now.quiet()&&!this.rt.auto,ev=this.on.ev;
 if(!live){if(this.t0!=null)this.cut(0.03);this.at+=dt;return;}
 if(this.t0==null){this.t0=a.currentTime-this.at+0.03;this.g=a.createGain();this.g.gain.value=0;this.g.connect(now.out());this.gt=a.createGain();this.gt.gain.value=1;this.gt.connect(this.g);this.vol=0;this.tv=1;this.i=0;while(this.i<ev.length&&ev[this.i][0]<this.at-0.01)this.i++;}
 const lag=Math.min(0.2,a.outputLatency||a.baseLatency||0),real=a.currentTime-this.t0-lag,guess=this.at+dt,er=real-guess;this.at=Math.abs(er)>0.07?real:guess+er*0.12;
 try{if(this.vol!==this.want){this.vol=this.want;this.g.gain.setTargetAtTime(this.want,a.currentTime,0.08);}if(this.tv!==this.tune){this.tv=this.tune;this.gt.gain.setTargetAtTime(this.tune,a.currentTime,0.05);}}catch(e){}
 for(let k=0;k<90&&this.i<ev.length;k++){const e=ev[this.i];if(!(e[0]<real+lag+0.25))break;this.i++;if(e[0]>real+lag-0.05)try{now.PLAY[e[1]](a,e[5]?this.gt:this.g,Math.max(a.currentTime,this.t0+e[0]),e[2],e[3],e[4]);}catch(x){}}};

/* ================= the game ================= */
const SAY={hi:'Take his hand. The band is ready!',s0:'First, a slow dance.',s1:'Now, a waltz!',s2:'And now, a fast one!',great:'What a dance! Everyone is looking at you!',good:'Beautiful! Come and dance with us again.',bad:"That's all right. Do you want one more dance?"};
/* couples round the floor: row in the sheet, side, where they go round, when they come */
const ROUND=[{r:2,x:128,y:0.17,rx:22,ph:0,from:0},{r:3,x:514,y:0.19,rx:22,ph:2.2,from:0},{r:5,x:206,y:0.0,rx:20,ph:0.5,from:1},{r:4,x:436,y:0.0,rx:20,ph:2.6,from:1.7}];
const LIGHT=[['#ffd27a','#ff9a5c'],['#9fc4ff','#c9b4ff'],['#ff8fb4','#ffe08a']];
const SIZES=[10,12,15,18,21,24,27,30,36,42];
let DOTS=null;

MiniGames.titles.ballroom='Ballroom Steps';
MiniGames.register('ballroom',function(){
 const g={voice:BAO,controls:'tap',outro:true,view:{minH:288},cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'BALLROOM STEPS',hearHint:false,hintKey:false,
  card:{host:'Mr Bao',who:BAO,face:'assets/characters/face-shbao.png',goal:'Tap each foot when it lands on its plate.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+'%'});this.frame(rt);S.preload([HALL,COUPLES,BAND,BITS].concat(S.hostPics(BAO)));this.band=new Band(rt);this.song=write(this.level);this.notes=this.song.notes.map(n=>Object.assign({},n));
  this.fingers={};this.down=[null,null];this.kick=[0,0];this.pop=[null,null];this.ringT=[9,9];this.fx=[];this.prints=[];this.petals=[];this.combo=0;this.bestRun=0;this.sec=0;this.got=DANCES.map(()=>({hit:0,of:0}));this.ph='hello';this.w=0.35;this.said=false;this.mood=0.2;this.dark=0;this.tune=1;this.quiet=0;
  this.me={x:0,tx:0,face:0,f:0,ft:0,n:0,tw:0,trip:0,dip:0,glide:null,y:0};this.seen={step:0,glide:0,turn:0};this.name=null;this.row=null;
  this.listen(rt);this.onView(rt.vw);};
 g.begin=function(){};g.drawHelp=function(){};
 /* the floor on this screen: oy how far the painting is moved up, fl its lowest row, fy the brass plates, cy the couple's feet */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>420;this.oy=-S.shift(this.rt,64);this.k=big?3:2;this.z=big?42:30;this.fy=fl-(big?56:40);this.fx0=big?178:186;this.y0=208+this.oy;this.cy=Math.round(mix(200+this.oy,fl,big?0.55:0.43));};
 /* a foot on its way: s 0 at the stage, 1 on the plate */
 g.lane=function(l,s){const q=Math.max(0,s);return {x:320+(l?1:-1)*(38+(this.fx0-38)*Math.pow(q,1.25)),y:this.y0+(this.fy-this.y0)*Math.pow(q,1.5),w:9+(this.z-9)*Math.pow(q,1.3)};};

 /* ---------- fingers: two thumbs, so the game listens to the picture itself while the band plays ---------- */
 g.listen=function(rt){const cv=rt.cv;if(!cv||!cv.addEventListener)return;const at=e=>rt.toGame(e.clientX,e.clientY),
  down=e=>{if(rt.dead||rt.paused||rt.state!=='play'||rt.auto||this.ph!=='play')return;const p=at(e);if(!p||P.hudHit(rt,p.x,p.y))return;e.preventDefault();e.stopImmediatePropagation();Sound.init();const l=p.x<320?LEFT:RIGHT;this.fingers[e.pointerId]={l,x:p.x,y:p.y};this.press(l,'p'+e.pointerId);},
  move=e=>{const f=this.fingers[e.pointerId];if(!f)return;const p=at(e);if(p&&Math.hypot(p.x-f.x,p.y-f.y)>SWIPE){f.x=p.x;f.y=p.y;this.swipe(f.l);}},
  up=e=>{const f=this.fingers[e.pointerId];if(!f)return;delete this.fingers[e.pointerId];this.lift(f.l,'p'+e.pointerId);};
  cv.addEventListener('pointerdown',down,true);window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  if(rt.offs)rt.offs.push(()=>{cv.removeEventListener('pointerdown',down,true);window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',up,true);});};
 g.onDown=function(x,y){if(this.ph!=='play')return false;this.hl={l:x<320?LEFT:RIGHT,x,y};this.press(this.hl.l,'h');return true;};
 g.onMove=function(x,y){const h=this.hl;if(h&&Math.hypot(x-h.x,y-h.y)>SWIPE){h.x=x;h.y=y;this.swipe(h.l);}};
 g.onUp=function(){if(this.hl)this.lift(this.hl.l,'h');this.hl=null;};
 g.onDir=function(a){if(a==='left'||a==='right'){const l=a==='left'?LEFT:RIGHT;this.press(l,'k');(this.keyed=this.keyed||{})[a]=l;}else if(a==='up'||a==='down')this.swipe(-1);};
 g.onAct=function(){this.swipe(-1);};

 /* ---------- a step ---------- */
 g.speak=function(s){this.talk=s;S.speak(this.rt,[[BAO,s]]);};
 g.start=function(){this.ph='play';this.talk=null;this.band.play(this.song);this.nameIt(0);this.me.f=0;};
 g.nameIt=function(i){this.sec=i;this.name={s:DANCES[i].name,t:0,l:i?2.6:3.4};};
 g.live=function(l,kind,win){const at=this.band.at;let best=null,bd=9;for(const n of this.notes){if((l>=0&&n.l!==l)||n.hit||n.miss||(kind==='turn')!==(n.k==='turn'))continue;const d=Math.abs(n.t-at);if(d<bd){bd=d;best=n;}}return best&&bd<=win?best:null;};
 g.press=function(l,by){const rt=this.rt;if(this.ph!=='play'||rt.state!=='play'||rt.paused)return;const at=this.band.at,W=EDGE[this.level];if(at<this.song.secs[0].t-W)return;this.kick[l]=0.16;this.down[l]={by,note:null};
  const n=this.live(l,'step',W);if(n){this.land(n,Math.abs(n.t-at)<=GREAT);if(n.k==='glide')this.down[l].note=n;return;}
  if(this.live(l,'turn',W+0.3))return; /* the start of a swipe */
  const near=this.live(l,'step',0.42),other=this.live(1-l,'step',W);now('heel',0,0.1,0.4);this.stray(l,other?'Other foot!':near?(near.t>at?'Too early!':'Too late!'):'');};
 g.stray=function(l,s){const o=this.got[this.sec];o.of+=this.level===1?0.4:0.8;this.combo=0;this.mood=Math.max(0,this.mood-0.05);if(s)this.pop[l]={s,t:0.55,bad:1};};
 g.swipe=function(l){if(this.ph!=='play')return;const n=this.live(l,'turn',EDGE[this.level]+0.14);if(!n)return;this.kick[n.l]=0.2;this.land(n,Math.abs(n.t-this.band.at)<=0.13);};
 g.land=function(n,great){const o=this.got[n.sec],me=this.me,c=this.song.secs[n.sec],m=c.chordAt(clamp((n.t-c.t)/c.bl,0,c.n-0.1)).notes;n.hit=1;o.hit++;o.of++;this.combo++;this.bestRun=Math.max(this.bestRun,this.combo);this.mood=Math.min(1,this.mood+0.05);this.tune=1;this.quiet=0;this.seen[n.k]++;
  now('heel',0,0.1,0.8);if(n.k==='turn')for(let i=0;i<6;i++)now('bell',HZ(m[i%4]+12+(i>3?12:0)),0.5,0.75,i*0.05);else{now('bell',HZ(m[(this.combo*2)%4]+12),0.5,great?1:0.7);if(great)now('bell',HZ(m[(this.combo*2+2)%4]+12),0.5,0.5,0.05);}
  this.pop[n.l]={s:great?'Great!':'Good!',t:0.5,great};this.ringT[n.l]=0;this.spark(320+(n.l?1:-1)*this.fx0,this.fy-6,great?12:6,great);
  /* and the couple takes it */
  const dir=n.l?1:-1,wz=DANCES[n.sec].id==='waltz';me.trip=0;me.n++;me.f=1+(me.n&1);me.ft=wz?0.26:0.2;me.tx=clamp(me.x+dir*(wz?15:19)*this.k/2,-26*this.k/2,26*this.k/2);
  if(n.k==='turn'){me.tw=n.sec===2?0.64:0.8;me.tx=0;this.spark(320+me.x,this.cy-40*this.k,14,true);}else if(n.k==='glide'){me.glide=n;me.tx=dir*30*this.k/2;}else if(wz||me.n%2===0)me.face=(me.face+1)%4;
  this.prints.push({x:320+me.x+dir*13*this.k/2,y:this.cy+2+(me.n&1)*3,l:n.l,t:0});if(this.prints.length>16)this.prints.shift();
  if(this.combo%12===0){this.spark(320+me.x,this.cy-60*this.k,16,true);for(let i=0;i<10;i++)this.petal();}};
 g.lose=function(n,s){n.miss=1;this.got[n.sec].of++;this.combo=0;this.mood=Math.max(0,this.mood-0.09);this.tune=0.3;this.quiet=0.5;if(!this.me.tw)this.me.trip=0.4;if(s)this.pop[n.l]={s,t:0.6,bad:1};};
 g.lift=function(l,by){const d=this.down[l];if(!d||d.by!==by)return;this.down[l]=null;if(d.note)this.tail(d.note,this.band.at);};
 /* the end of a glide: a third of a second early is fine */
 g.tail=function(n,at){if(n.gone)return;n.gone=1;const o=this.got[n.sec];o.of++;if(this.me.glide===n)this.me.glide=null;if(at>=n.t+n.len-0.34){o.hit++;this.ringT[n.l]=0;this.pop[n.l]={s:'Great!',t:0.5,great:1};this.spark(320+(n.l?1:-1)*this.fx0,this.fy-6,8,true);}else{n.cut=1;this.combo=0;this.pop[n.l]={s:'Hold it longer!',t:0.8,bad:1};}};
 g.spark=function(x,y,n,gold){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(30,120);this.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.7-50,t:0,l:rnd(0.3,0.65),col:pick(gold?['#fff3b0','#ffd43b','#ffffff']:['#ffd98a','#f6b6ae'])});}};
 g.petal=function(){this.petals.push({x:rnd(90,550),y:rnd(-70,-6),v:rnd(34,62),a:rnd(0,6),col:pick(['#ea8aa8','#f8b9cc','#ffd43b','#ffffff','#ea5c5b'])});if(this.petals.length>90)this.petals.shift();};
 g.pct=function(i){const o=this.got[i];return o.of?Math.round(o.hit/o.of*100):0;};
 g.total=function(){let h=0,o=0;this.got.forEach(q=>{h+=q.hit;o+=q.of;});return o?Math.round(h/o*100):this.ph==='play'||this.ph==='hello'?100:0;};

 g.update=function(dt){const rt=this.rt,b=this.band,me=this.me,talk=rt.talkT>0;
  if(this.rest){this.rest=0;if(this.ph==='play'&&b.on)b.at=Math.max(b.on.begin,b.at-1.2);} /* after a pause the song goes back a little */
  for(let l=0;l<2;l++){if(this.kick[l]>0)this.kick[l]-=dt;this.ringT[l]+=dt;const p=this.pop[l];if(p&&(p.t-=dt)<=0)this.pop[l]=null;}
  if(this.keyed)for(const a in this.keyed)if(!rt.keys[a]){this.lift(this.keyed[a],'k');delete this.keyed[a];}
  this.fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=230*dt;});this.fx=this.fx.filter(f=>f.t<f.l);this.prints.forEach(p=>p.t+=dt);this.prints=this.prints.filter(p=>p.t<2.6);
  this.petals.forEach(p=>{p.y+=p.v*dt;p.x+=Math.sin(rt.t*2+p.a)*14*dt;});this.petals=this.petals.filter(p=>p.y<this.fl+6);if(this.name&&(this.name.t+=dt)>this.name.l)this.name=null;
  if(this.quiet>0&&(this.quiet-=dt)<=0)this.tune=1;b.tune=this.tune;b.want=talk&&this.ph!=='hello'?0.55:1;b.step(dt);
  /* the couple */
  me.x+=(me.tx-me.x)*Math.min(1,dt*(me.glide?2.2:9));if(me.ft>0&&(me.ft-=dt)<=0)me.f=0;if(me.tw>0)me.tw=Math.max(0,me.tw-dt);if(me.trip>0)me.trip-=dt;
  if(me.glide){me.gt=(me.gt||0)+dt;if(me.gt>0.24&&!me.glide.dip){me.gt=0;me.n++;me.f=1+(me.n&1);me.ft=0.3;}if(Math.random()<dt*22)this.fx.push({x:320+me.x+rnd(-26,26),y:this.cy-rnd(0,6),vx:rnd(-12,12),vy:rnd(-46,-16),t:0,l:0.6,col:pick(['#fff3b0','#ffd43b'])});}
  if(this.ph==='hello'){this.w-=dt;if(this.w<=0&&!talk){if(!this.said){this.said=true;this.speak(SAY.hi);this.w=0.25;}else this.start();}}
  else if(this.ph==='play'){const at=b.at,W=EDGE[this.level],so=this.song;
   for(let i=this.sec+1;i<3;i++)if(at>=so.secs[i].from){this.nameIt(i);this.speak(SAY['s'+i]);}
   if(this.talk&&at>so.secs[this.sec].t+0.5)this.talk=null;
   this.auto(at);
   for(const n of this.notes){if(!n.hit&&!n.miss&&at>n.t+W+(n.k==='turn'?0.12:0))this.lose(n,n.k==='turn'?(L.keysHints()?'Press Up!':'Swipe!'):'');
    if(n.hit&&n.len&&!n.gone&&at>=n.t+n.len)this.tail(n,at);}
   if(at>=so.last-0.05){const d=this.notes[this.notes.length-1];if(d.hit&&!d.cut)me.dip=Math.min(1,me.dip+dt*3.2);this.dark=Math.min(1,this.dark+dt*1.6);}
   if(at>=so.end)this.finish();}
  else if(this.ph==='fin'){this.w+=dt;const good=this.total()>=70;if(this.w<1.25){if(good){me.dip=Math.min(1,me.dip+dt*3.2);me.tx=0;}}else{this.dark=Math.max(0,this.dark-dt*2.2);if(!this.clapped){this.clapped=true;if(good){now('clap',0,2.6,1);for(let i=0;i<60;i++)this.petal();}else now('clap',0,1.2,0.5);this.speak(this.total()>=90?SAY.great:good?SAY.good:SAY.bad);}if(this.w>2.5)me.bow=true;}
   if(this.w>3.2&&!talk||this.w>8){this.ph='over';const a=this.total();rt.funEnd({won:a>=70,score:a,text:a>=90?'What a dance!':a>=70?'Beautiful dancing!':a>=50?'Nearly! One more dance?':'One more dance?'});}}};
 g.finish=function(){this.notes.forEach(n=>{if(n.hit&&n.len&&!n.gone)this.tail(n,this.band.at);});this.down=[null,null];this.fingers={};this.talk=null;this.ph='fin';this.w=0;this.name=null;};
 /* the checks dance it too: both thumbs, on the beat (or a sloppy round) */
 g.auto=function(at){const rt=this.rt;if(!rt.isAuto())return;for(const n of this.notes){if(n.tried||n.miss||at<n.t-0.015)continue;n.tried=1;if(rt.err&&Math.random()<rt.err){if(Math.random()<0.35){this.press(1-n.l,'a');this.lift(1-n.l,'a');}continue;}
   this.press(n.l,'a');if(n.k==='turn')this.swipe(n.l);if(!n.len)this.lift(n.l,'a');}};

 /* ================= the picture ================= */
 g.beat=function(){const s=this.song.secs[this.sec],b=this.band;return this.ph==='play'&&b.on?(b.at-s.t)/s.bl:null;};
 const cell=(c,im,sx,sy,w,h,x,y,k,flip)=>{if(!im)return;c.imageSmoothingEnabled=false;if(flip){c.save();c.translate(Math.round(x)+w*k/2,Math.round(y));c.scale(-1,1);c.drawImage(im,sx,sy,w,h,-w*k/2,0,w*k,h*k);c.restore();}else c.drawImage(im,sx,sy,w,h,Math.round(x),Math.round(y),w*k,h*k);};
 const couple=(c,row,f,x,y,k)=>cell(c,pic(COUPLES),f*96,row*80,96,80,x-48*k,y-76*k,k);
 const player=(c,col,row,x,y)=>cell(c,pic(BAND),col*128,row*96,128,96,x-64,y-92,1);
 const bit=(c,row,w,x,y)=>{let i=0;while(i<SIZES.length-1&&SIZES[i+1]<=w+1)i++;cell(c,pic(BITS),i*84,row*100,84,100,x-42,y-50,1);};
 const oval=(c,x,y,rx,ry,col,a)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;};
 const shade=(c,x,y,w)=>{oval(c,x,y,w,w*0.24,'#1a0806',0.34);};

 g.players=function(c,t){const oy=this.oy,b=this.beat(),on=b!=null&&b>=-0.02||this.ph==='play'&&this.sec>0,q=on?b:t*0.8,h=on?Math.floor(q*2):0,id=DANCES[this.sec].id,bob=(k)=>on?Math.round(Math.max(0,Math.sin((q+k)*Math.PI))*1.6):0;
  const sh=(x,y)=>shade(c,x,y,15);
  sh(126,161+oy);player(c,on&&(id==='quick'?Math.floor(q):Math.floor(q/2))%2?1:0,0,130,160+oy);
  sh(172,165+oy);player(c,2+(on&&h%4<2?1:0),0,172,164+oy);sh(214,168+oy);player(c,on&&(id==='quick'||id==='fox'&&q>=16)&&Math.floor(q)%4<2?1:0,1,214,167+oy);
  player(c,!on?0:id==='waltz'?(Math.floor(q)%3===0?1:Math.floor(q)%3===1?2:0):1+(h%(id==='quick'?2:4)<(id==='quick'?1:2)?0:1),2,320,162+oy);
  sh(440,167+oy);player(c,on&&Math.floor(q)%2?1:0,3,478,166+oy);
  sh(402,171+oy);const sing=this.ph==='play'&&this.sec===1&&on;player(c,3+(sing&&Math.floor(t*3.2)%3?1:0),4,402+Math.round(Math.sin(q*Math.PI/(id==='waltz'?3:2))*1.4),170+oy);
  /* Mr Bao: he beats the time, and he looks round to speak */
  sh(252,173+oy);if(this.talk&&this.rt.speaking>0&&!(on&&this.ph==='play'))S.host(c,BAO,252,172+oy,1,{talk:true,t});else player(c,this.ph==='play'?(DANCES[this.sec].bar===3?[1,2,0][((Math.floor(q)%3)+3)%3]:[1,0,2,0][((Math.floor(q)%4)+4)%4]):1,4,252,172+oy-bob(0));};
 /* the lights over the floor: pools of colour, the dots of the mirror ball, a spotlight on the two of them */
 g.lights=function(c,t){const oy=this.oy,b=this.beat(),pulse=b!=null&&b>=0?clamp(1-(b%1)*1.5,0,1):0,col=LIGHT[this.sec],wz=this.sec===1,fast=this.sec===2,top=200+oy,mid=mix(top,this.fl,0.45),ry=(this.fl-top)*0.4;
  if(!DOTS){DOTS=[];for(let i=0;i<64;i++){const q=Math.sin(i*127.1)*43758.5,u=Math.sin(i*311.7)*24634.6;DOTS.push([(q-Math.floor(q))*6.283,0.25+(u-Math.floor(u))*0.95,i]);}}
  const v=this.rt.vw;c.save();c.beginPath();c.rect(-v.l-2,0,v.W+4+v.l,this.fl+80);c.clip();
  this.wz=mix(this.wz||0,wz&&this.ph==='play'?1:0,0.04);if(this.wz>0.01){c.globalAlpha=0.4*this.wz;R(c,-v.l-2,0,v.W+6,v.H+2,'#141a4a');c.globalAlpha=1;}
  c.globalCompositeOperation='lighter';
  const sw=Math.sin(t*(fast?1.6:0.5));for(let i=0;i<2;i++)oval(c,(i?452:188)+sw*(i?-34:34),mid+Math.cos(t*0.7+i*2)*8,96,ry*0.62,col[i],(wz?0.2:0.13)+pulse*(fast?0.1:0.04));
  /* dots go round, small and slow far away */
  const n=wz?64:fast?48:26,al=(wz?0.62:fast?0.42:0.2)*(1-this.dark*0.8),w=t*(fast?0.5:0.22);for(let i=0;i<n;i++){const d=DOTS[i],a=d[0]+w,x=320+Math.cos(a)*d[1]*330,y=mid+Math.sin(a)*d[1]*ry*1.25,s=clamp((y-top)/(this.fl-top),0,1);if(y<top+6)continue;c.globalAlpha=al*(0.55+0.45*Math.sin(t*2+i));const z=Math.round(4+s*6);c.fillStyle=i%5===0?col[1]:i%3===0?'#ffffff':col[0];step(c,Math.round(x-z/2),Math.round(y-z/4),z+2,Math.max(5,Math.round(z*0.55)),c.fillStyle);}
  for(let i=0;i<(wz?26:12);i++){const x=((i*53+t*(fast?46:20))%700)-30,y=(60+(i*37)%84)+oy;if(y<4)continue;c.globalAlpha=al*0.5;step(c,Math.round(x),Math.round(y),5,5,i%3?col[0]:'#ffffff');}
  c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
  /* the footlights jump on the beat */
  if(pulse>0.05){c.save();c.globalCompositeOperation='lighter';for(let x=96,i=0;x<556;x+=28,i++)if(!fast||(i+Math.floor(b))%2===0)oval(c,x,165+oy,9+pulse*5,8+pulse*5,'#ffd98a',0.16+0.3*pulse);c.restore();}};
 g.ball=function(c,t){const im=pic(BITS),oy=this.oy,y=Math.round(oy<-30?15:mix(15,76,clamp((oy+64)/64,0,1))),glow=this.sec===1&&this.ph==='play'?0.34:0.16;R(c,319.5,0,1.5,y-14,'#1a1018');c.save();c.globalCompositeOperation='lighter';oval(c,320,y,30,30,'#bcd4ff',glow);c.restore();if(im)cell(c,im,(Math.floor(t*9)%8)*36,880,34,34,303,y-17,1);
  for(let i=0;i<3;i++){const q=(t*0.9+i*0.37)%1,x=320+[-8,6,1][i],yy=y+[-3,-7,6][i];if(q<0.35){const z=Math.round((0.35-Math.abs(q-0.17))*9);R(c,x-z,yy,z*2+1,1,'#fff');R(c,x,yy-z,1,z*2+1,'#fff');}}};
 g.others=function(c,t){const b=this.beat(),pr=this.ph==='play'?this.sec+clamp((this.band.at-this.song.secs[this.sec].t)/(this.song.secs[this.sec].end-this.song.secs[this.sec].t),0,1):this.ph==='hello'?0:3,k=1,top=this.y0-4,H=this.fl-top;
  ROUND.map((o,i)=>{const q=b==null?t*0.5:b,come=clamp((pr-o.from)*4+(o.from?0:1),0,1),a=o.ph+t*(this.sec===2?0.95:0.6)*(this.ph==='play'?1:0.4),side=o.x<320?-1:1,x=o.x+Math.cos(a)*o.rx+side*(1-come)*230,y=top+18+H*o.y*(this.big?0.7:1)+Math.sin(a)*4,f=((Math.floor(q/ (this.sec===1?1.5:2)+i)%4)+4)%4;return {o,x,y,f:f*3+(b!=null&&(q%1+1)%1<0.5?1+(((Math.floor(q)%2)+2)%2):0),come};}).filter(q=>q.come>0).sort((p,q)=>p.y-q.y).forEach(q=>{shade(c,q.x,q.y,24*k);couple(c,q.o.r,q.f,q.x,q.y-(b!=null?Math.round(Math.abs(Math.sin(b*Math.PI))):0),k);});};

 /* two inlaid paths, the brass plates, and the feet that come down them */
 g.floor=function(c,t){const v=this.rt.vw,play=this.ph==='play',at=this.band.at,b=this.beat(),pulse=b!=null&&b>=0?clamp(1-(b%1)*2,0,1):0,lead=LEAD[this.level],im=pic(BITS);if(this.ph==='fin'||this.ph==='over'){this.pathA=Math.max(0,(this.pathA==null?1:this.pathA)-0.05);}else this.pathA=1;const pa=this.pathA;if(pa<=0)return;
  for(let l=0;l<2;l++){const L1=[],L2=[];for(let i=0;i<=16;i++){const p=this.lane(l,i/16),w=p.w*0.62;L1.push([p.x-w,p.y]);L2.unshift([p.x+w,p.y]);}
   const path=(q)=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));};c.globalAlpha=(this.down[l]||this.kick[l]>0?0.4:0.26)*pa;c.fillStyle=l?'#0f2038':'#3a0d1c';path(L1.concat(L2));c.closePath();c.fill();c.globalAlpha=0.75*pa;c.strokeStyle='#e8bc42';c.lineWidth=1.4;path(L1);c.stroke();path(L2);c.stroke();c.lineWidth=1;c.globalAlpha=1;}
  /* the beats, as brass pins going by */
  if(play){const s=this.song.secs;for(const q of s)for(let i=0;i<=q.n;i++){const d=(q.t+i*q.bl-at)/lead;if(d<0||d>1)continue;for(let l=0;l<2;l++){const p=this.lane(l,1-d),w=p.w*0.62;c.globalAlpha=(i%q.bar?0.22:0.5)*pa;R(c,p.x-w,p.y,w*2,i%q.bar?1:1.6,'#faeb66');}}c.globalAlpha=1;}
  /* the plates */
  const W=this.big?109:78,H=this.big?94:67,sy=this.big?776:700;for(let l=0;l<2;l++){const x=320+(l?1:-1)*this.fx0,on=this.down[l]||this.kick[l]>0;c.globalAlpha=0.35*pa;oval(c,x+2,this.fy+5,W*0.52,H*0.52,'#1a0806',0.35*pa);c.globalAlpha=pa;cell(c,im,(l*2+(on?1:0))*(W+3),sy,W,H,x-W/2,this.fy-H/2,1);
   if(pulse>0){c.globalAlpha=pulse*0.7*pa;c.strokeStyle='#fff3b0';c.lineWidth=2;c.beginPath();c.ellipse(x,this.fy,W/2+1,H/2+1,0,0,7);c.stroke();}const rt=this.ringT[l];if(rt<0.35){c.globalAlpha=(1-rt/0.35)*pa;c.strokeStyle='#ffe08a';c.lineWidth=3;c.beginPath();c.ellipse(x,this.fy,W/2+rt*90,H/2+rt*74,0,0,7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}
  if(!play)return;
  for(let i=this.notes.length-1;i>=0;i--){const n=this.notes[i];if(n.gone&&!n.cut)continue;if(n.hit&&!n.len)continue;const s0=1-(n.t-at)/lead,s1=1-(n.t+n.len-at)/lead,bad=n.miss||n.cut;if(s0<0||(n.len?s1:s0)>1.3)continue;const live=n.hit&&!n.cut,s=live?1:s0,a=bad?clamp(1-((n.len&&n.cut?s1:s0)-1)/0.28,0,0.8):clamp(s0*7,0,1);if(a<=0)continue;
   if(n.len){/* the long glide: a ribbon of light behind the foot */const A1=[],A2=[],from=Math.max(0,s1),to=Math.min(1.12,s);if(to>from){for(let j=0;j<=12;j++){const p=this.lane(n.l,mix(from,to,j/12)),w=p.w*0.42;A1.push([p.x-w,p.y]);A2.unshift([p.x+w,p.y]);}
     const all=A1.concat(A2),draw=(q,col,al)=>{c.globalAlpha=al*a;c.fillStyle=col;c.beginPath();all.forEach((p,j)=>{const m=j<13?-q:q;j?c.lineTo(p[0]+m,p[1]):c.moveTo(p[0]+m,p[1]-(j===0?q:0));});c.closePath();c.fill();};draw(3,INK,0.95);draw(1.5,bad?'#a3927b':'#fff4dc',1);draw(0,bad?'#6a5a50':live?'#ffe27a':n.l?'#638ab1':'#ea8aa8',1);
     if(live)for(let j=0;j<4;j++){const p=this.lane(n.l,mix(from,to,(t*1.6+j/4)%1));c.globalAlpha=0.9;R(c,p.x-p.w*0.2,p.y-1,p.w*0.4,2.5,'#ffffff');}
     c.globalAlpha=a;const m=this.lane(n.l,mix(from,to,0.42));if(!bad&&!live&&m.w>13&&to-from>0.2){const w=n.dip?'The last one!':'Hold',tw=textW(c,w,14)+12;panel(c,m.x-tw/2+(n.l?1:-1)*(m.w*0.42+tw/2+7),m.y-10,tw,20,'#fff4dc',{flat:1});text(c,w,m.x+(n.l?1:-1)*(m.w*0.42+tw/2+7),m.y-1,14,INK,'center');}c.globalAlpha=1;}
    if(live){const p=this.lane(n.l,1);bit(c,n.l,this.z,p.x+Math.sin(t*40)*0.8,p.y);continue;}}
   const p=this.lane(n.l,s0);c.globalAlpha=a;if(n.k==='turn'){const near=clamp((s0-0.5)*2,0,1);bit(c,bad?6:4+n.l,p.w,p.x+(bad?0:Math.sin(t*9)*1.5*near),p.y-(bad?0:3));if(!bad&&p.w>17){const w=L.keysHints()?'Up key':'Swipe',tw=textW(c,w,14)+12,x=p.x+(n.l?1:-1)*(p.w*0.9+tw/2+4);panel(c,x-tw/2,p.y-12,tw,20,GOLD,{flat:1});text(c,w,x,p.y-3,14,INK,'center');}}
   else bit(c,(bad?2:0)+n.l,p.w,p.x,p.y);c.globalAlpha=1;}};
 /* the two of them */
 g.pair=function(c,t){const me=this.me,k=this.k,b=this.beat(),x=320+me.x+(me.trip>0?Math.sin(me.trip*50)*2.5:0),y=this.cy;if(this.row==null){const h=window.SH&&SH.costume&&SH.costume.her;this.row=h==='shuniform'?1:0;}
  /* the spotlight */
  const sp=this.ph==='hello'?0.5:1;c.save();c.globalCompositeOperation='lighter';oval(c,x,y-2,62*k/2+18,17*k/2+5,'#ffe2a0',0.2*sp+this.dark*0.24);oval(c,x,y-2,46*k/2+12,12*k/2+3,'#fff0c8',0.16*sp+this.dark*0.2);c.globalAlpha=0.05*sp+this.dark*0.12;c.fillStyle='#fff0c8';c.beginPath();c.moveTo(312,-4);c.lineTo(328,-4);c.lineTo(x+62*k/2+14,y);c.lineTo(x-62*k/2-14,y);c.closePath();c.fill();c.restore();c.globalAlpha=1;
  for(const p of this.prints){c.globalAlpha=clamp(1-p.t/2.6,0,1)*0.55;bit(c,p.l,this.big?18:12,p.x,p.y);}c.globalAlpha=1;
  shade(c,x,y,30*k*(me.dip>0.5?1.25:1));let f,up=0;
  if(me.bow||this.ph==='hello')f=18;else if(me.dip>0)f=me.dip<0.5?16:17;else if(me.tw>0)f=12+Math.floor(me.tw/0.08)%4;else{f=me.face*3+(me.trip>0?0:me.f);if(b!=null&&b>=0)up=this.sec===1?Math.max(0,Math.sin((b%3)/3*Math.PI))*3:Math.abs(Math.sin(b*Math.PI))*1.6;if(me.ft>0)up+=1.5;}
  couple(c,this.row,f,x+(f>=16&&f<18?6*k:0),y-Math.round(up*k/2),k);
  if(me.tw>0){const q=1-me.tw/0.8;c.strokeStyle='#fff3b0';for(let i=0;i<3;i++){c.globalAlpha=(1-q)*0.8;c.lineWidth=2;c.beginPath();c.ellipse(x+14*k,y-(12+i*18)*k,(17+i)*k,5*k,0,q*9+i*2,q*9+i*2+2.4);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw;if(rt.paused||document.hidden){this.band.hold();this.fingers={};this.down=[null,null];this.rest=1;}
  S.back(this,c,HALL,{y:64,low:24});this.players(c,t);this.lights(c,t);this.ball(c,t);this.others(c,t);
  if(this.dark>0){c.globalAlpha=this.dark*0.62;R(c,-v.l-2,0,v.W+6,v.H+2,'#0c0a1c');c.globalAlpha=1;}
  this.floor(c,t);this.pair(c,t);
  for(const p of this.petals){const w=Math.abs(Math.sin(t*3+p.a))*4+2;R(c,Math.round(p.x-w/2),Math.round(p.y),w,3,p.col);}
  for(const f of this.fx){c.globalAlpha=1-f.t/f.l;step(c,Math.round(f.x)-2,Math.round(f.y)-2,5,5,f.col);}c.globalAlpha=1;
  for(let l=0;l<2;l++){const p=this.pop[l];if(!p||!p.s)continue;const u=Math.min(1,Math.max(0,0.5-p.t)*8),z=p.bad?15:18,w=textW(c,p.s,z)+18,x=320+(l?1:-1)*this.fx0,y=this.fy-(this.big?84:66)-u*6;c.globalAlpha=Math.min(1,p.t*6);panel(c,x-w/2,y,w,25,p.bad?'#fff4dc':p.great?GOLD:'#dff3e6',{flat:1});text(c,p.s,x,y+11.5,z,p.bad?'#8a3a2a':INK,'center');c.globalAlpha=1;}
  if(this.ph==='play')for(let l=0;l<2;l++){const h=this.notes.find(n=>n.l===l&&n.hit&&n.len&&!n.gone);if(!h||this.pop[l]&&this.pop[l].s||h.t+h.len-this.band.at<0.2)continue;const w=textW(c,'Hold',15)+18,x=320+(l?1:-1)*this.fx0,y=this.fy-(this.big?84:66)-6;panel(c,x-w/2,y,w,25,'#fff4dc',{flat:1});text(c,'Hold',x,y+11.5,15,INK,'center');}
  /* the name of the dance, the count, and how many steps in a row */
  const n=this.name,yy=this.fl-(this.big?44:31),b=this.beat();if(n&&this.ph==='play'){const a=clamp(Math.min(n.t*5,(n.l-n.t)*4),0,1),w=textW(c,n.s,22,'J')+36;c.globalAlpha=a;wood(c,320-w/2,yy-3,w,30);text(c,n.s,320,yy+11,22,'#ffe08a','center','J');c.globalAlpha=1;}
  else if(this.combo>=6&&this.ph==='play'){const s=this.combo+' in a row!',w=textW(c,s,14)+20;panel(c,320-w/2,yy,w,22,'#fff8d6',{flat:1});text(c,s,320,yy+10,14,'#8a4a12','center');}
  if(b!=null&&b<0&&this.sec===0){const q=5-Math.ceil(-b);if(q>0)S.beside(c,rt,{x:270,y:46+this.oy+64,lines:[{s:['One','Two','Three','Four!'][q-1]}],shown:true,ty:22});}
  else if(this.talk&&this.ph!=='over')S.beside(c,rt,{x:270,y:46+this.oy+64,lines:this.wrap(c,this.talk,170).map(s=>({s})),shown:true,ty:22});
  /* the first of each kind: a hand shows it */
  if(this.ph==='play'&&!rt.isAuto()){const at=this.band.at,q=this.notes.find(o=>!o.hit&&!o.miss);if(q&&q.t-at<1.1&&this.seen[q.k]<(q.k==='step'?3:1)&&this.level===1){const d=q.t-at,x=320+(q.l?1:-1)*this.fx0,sw=q.k==='turn'?clamp(1-Math.abs(d)*2.4,0,1)*34*(q.l?1:-1):0;S.hand(c,x+16+sw,this.fy+4,Math.abs(d)<0.16||q.k==='turn'&&d<0.4);}
   const h=this.notes.find(o=>o.hit&&o.len&&!o.gone);if(h&&this.seen.glide<=1&&this.level===1)S.hand(c,320+(h.l?1:-1)*this.fx0+16,this.fy+4,true);}};
 g.wrap=function(c,s,max){const out=[];let l='';s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(l&&textW(c,n,14)>max){out.push(l);l=w;}else l=n;});out.push(l);return out;};

 /* ---------- the top bar and the card at the end ---------- */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:me.ph==='play'||me.ph==='hello'?me.sec:3,open:0});};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(480,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();const a=this.total(),so=this.song;
  wood(c,6,y,60,28);text(c,a+'%',36,y+13.5,20,a>=70?'#ffe08a':'#ff9a85','center','J');
  /* how far the song is: three dances, three pieces of the bar */
  const x=70,w=150,b=so.secs[0].t,e=so.end-b;wood(c,x,y,w,28);DANCES.forEach((d,i)=>{const s=so.secs[i],p=x+7+(s.from-(i?0:s.from)-b*(i?1:0))/e*(w-14),q=x+7+((i<2?so.secs[i+1].from:so.end)-b)/e*(w-14)-2,k=clamp((this.band.on?this.band.at:-9)-s.from,0,(i<2?so.secs[i+1].from:so.end)-s.from)/((i<2?so.secs[i+1].from:so.end)-s.from);step(c,p,y+9,q-p,10,INK);if(this.ph==='fin'||this.ph==='over'||k>0)R(c,p+1,y+10,(q-p-2)*(this.ph==='fin'||this.ph==='over'?1:k),8,['#e8bc42','#85aacc','#ea8aa8'][i]);});};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  DANCES.forEach((d,i)=>{const y=36+i*17,o=this.got[i],a=this.pct(i);text(c,d.name,54,y,12,INK);step(c,150,y-5,78,10,INK);if(o.of){R(c,151,y-4,76*a/100,8,['#e8bc42','#638ab1','#cf5f84'][i]);R(c,151,y-4,76*a/100,2,'rgba(255,255,255,0.45)');}text(c,o.of?a+'%':'...',266,y,12,INK,'right');});
  text(c,(r.points==null?this.total():r.points)+'%',160,99,26,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+'%',160,117,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,126);text(c,'+'+r.coins,158,132,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Mr Bao can say, for the recordings */
 g.allLines=function(){return Object.keys(SAY).map(k=>[BAO,SAY[k]]);};
 return g;
});
})();

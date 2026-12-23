/* EnglishTown mini-game: Three Songs (May, Bianjing 1102; the big stage in Sang's Yard). Plan: plans/05-may/mini-games.md, game 7.
   Lily tries three songs before tonight's show: a slow, sad one on the flute, a fast, happy one on the lute and a noisy one on
   her drum. She asks what Chloe thinks, and what the people in the two side seats think (they clap, yawn or cover their ears).
     L  "Do you like this song?"          Yes, I do. / No, I don't.
     T  "What do you think, Chloe?"        I like it. / I don't like it. / I really like it.
     K  "How is this song?"               It's very sad.
     H  "Look at him! Does he like it?"   Yes, he does. / No, he doesn't.
     G  "And him? Tell me!"               He likes it. / He doesn't like it.
     B  "And them? Tell me!"              He likes it, but she doesn't.          levels 2 and 3
     M  "Do you like music?"   C "Can you sing?" / "Can you dance?"
     R  "Do you like the slow song?"      an earlier song: Lily remembers what she said, level 2 up
     F  "What's your favourite song?"     I like the slow one.  Lily plays that one to end the show
   No opinion is ever wrong, only a broken sentence is (a heart, once a question). What she thinks hangs on the beam as a heart
   or a cross.
   She answers on the hanging chimes: every iron plate carries a word, and a good sentence rings up the scale of the song, so
   right English is in tune; a word that can't come next only clunks. With a microphone she may also just say it: what the
   phone can't make out is never a mistake, and a broken sentence said out loud costs only the coin.
   Levels: 1 five or six plates, the question written; 2 up to eight, written in the first half; 3 nine, voice only, shorter songs.
   The songs are made by code (MiniGames.yard below, also used by drumsong.js): no sound files, silent when the sound is off.
   Pictures: scene-stage, item-threesongs-* (tools/draft/bianjing/scene_stage.py, item_threesongs.py), item-tongue-her.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL}=P;

/* ================= the band: three songs, every note one of C D E G A, so the chimes are in tune with all of them ================= */
const yard=MiniGames.yard=(function(){
 const HZ=n=>440*Math.pow(2,({C:-9,D:-7,E:-5,G:-2,A:0}[n[0]]+(+n[1]-4)*12)/12);
 /* times and lengths in beats. who plays the tune; low = the deep string; big, tap = the drum and the wooden clappers */
 const SONG={
  river:{beat:0.92,n:16,by:'flute',tune:[[0,1.5,'E5'],[1.5,0.5,'G5'],[2,1,'E5'],[3,1,'D5'],[4,0.5,'C5'],[4.5,0.5,'D5'],[5,2.7,'A4'],[8,1,'C5'],[9,0.5,'D5'],[9.5,0.5,'E5'],[10,1.5,'G5'],[11.5,0.5,'E5'],[12,0.5,'D5'],[12.5,0.5,'C5'],[13,2.7,'A4']],
   low:[[0,'A2'],[1,'E3'],[2,'A3'],[4,'D3'],[5,'A2'],[6,'E3'],[7,'C4'],[8,'A2'],[9,'E3'],[10,'C3'],[11,'G3'],[12,'D3'],[13,'A2'],[14,'E3'],[15,'A3']],big:[],tap:[]},
  market:{beat:0.42,n:16,by:'lute',tune:[[0,0.5,'G4'],[0.5,0.5,'A4'],[1,0.5,'C5'],[1.5,0.5,'D5'],[2,0.5,'E5'],[2.5,0.5,'D5'],[3,1,'C5'],[4,0.5,'D5'],[4.5,0.5,'E5'],[5,0.5,'G5'],[5.5,0.5,'E5'],[6,1,'D5'],[7,0.5,'A4'],[7.5,0.5,'C5'],[8,0.5,'G5'],[8.5,0.5,'A5'],[9,0.5,'G5'],[9.5,0.5,'E5'],[10,0.5,'D5'],[10.5,0.5,'E5'],[11,1,'G5'],[12,0.5,'A5'],[12.5,0.5,'G5'],[13,0.5,'E5'],[13.5,0.5,'D5'],[14,0.5,'C5'],[14.5,0.5,'G4'],[15,1,'C5']],
   low:[[0,'C3'],[1,'G3'],[2,'C3'],[3,'G3'],[4,'G2'],[5,'D3'],[6,'G2'],[7,'D3'],[8,'C3'],[9,'G3'],[10,'C3'],[11,'E3'],[12,'A2'],[13,'E3'],[14,'G2'],[15,'C3']],big:[0,4,8,12],tap:[0.5,1.5,2.5,3.5,4.5,5.5,6.5,8.5,9.5,10.5,12.5,13.5,14.5,15]},
  drum:{beat:0.5,n:16,by:'voice',tune:[[0,1.5,'D5'],[1.5,0.5,'C5'],[2,1,'A4'],[3,1,'C5'],[4,1,'D5'],[5,0.5,'E5'],[5.5,0.5,'G5'],[6,1.8,'D5'],[8,1.5,'A5'],[9.5,0.5,'G5'],[10,1,'E5'],[11,1,'D5'],[12,0.5,'C5'],[12.5,0.5,'D5'],[13,1,'E5'],[14,1.8,'D5']],
   low:[[0,'D3'],[2,'A2'],[4,'D3'],[6,'A2'],[8,'D3'],[10,'C3'],[12,'G2'],[14,'D3']],big:[0,1.5,2,4,5.5,6,8,9.5,10,12,13,14,14.5,15],tap:[1,3,3.5,5,7,7.5,9,11,11.5,12.5,13.5]}};
 const cache={};
 /* a plucked string: a short burst of noise that goes round and round a delay as long as the note */
 function string(a,f){const k=Math.round(f)+'|'+a.sampleRate;if(cache[k])return cache[k];const sr=a.sampleRate,n=Math.floor(sr*1.5),N=Math.max(2,Math.round(sr/f-0.5)),b=a.createBuffer(1,n,sr),d=b.getChannelData(0),l=new Float32Array(N);let p=0;
  for(let i=0;i<N;i++){const w=Math.random()*2-1;p=p*0.45+w*0.55;l[i]=p;}let j=0,q=0;for(let i=0;i<n;i++){const v=l[j],nx=l[(j+1)%N];l[j]=(v+nx)*0.5*0.9965;j=(j+1)%N;q=v;d[i]=q*Math.min(1,(n-i)/2000)*0.9;}cache[k]=b;return b;}
 function hiss(a){if(cache.hiss&&cache.hiss.sampleRate===a.sampleRate)return cache.hiss;const n=a.sampleRate,b=a.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;cache.hiss=b;return b;}
 const env=(a,t,v,up,d,down)=>{const g=a.createGain(),p=g.gain;p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(v,t+up);p.setValueAtTime(v,t+Math.max(up,d-down));p.linearRampToValueAtTime(0.0001,t+d);return g;};
 const osc=(a,type,f,t,d,to)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(to);o.start(t);o.stop(t+d+0.05);return o;};
 const PLAY={
  flute(a,out,t,f,d,v){d=d*0.98+0.05;const g=env(a,t,0.17*v,0.08,d,0.12);g.connect(out);const o=osc(a,'sine',f,t,d,g),h=a.createGain();h.gain.value=0.16;h.connect(g);const o2=osc(a,'triangle',f*2,t,d,h),w=a.createGain();w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(f*0.009,t+Math.min(d,0.5));w.connect(o.frequency);w.connect(o2.frequency);osc(a,'sine',5.1,t,d,w);
   const n=a.createBufferSource();n.buffer=hiss(a);n.loop=true;const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=f*2;b.Q.value=3;const q=env(a,t,0.035*v,0.03,d,0.1);n.connect(b);b.connect(q);q.connect(out);n.start(t);n.stop(t+d+0.05);},
  lute(a,out,t,f,d,v){const s=a.createBufferSource(),g=a.createGain();s.buffer=string(a,f);s.playbackRate.value=f*(Math.max(2,Math.round(a.sampleRate/f-0.5))+0.5)/a.sampleRate;g.gain.value=0.42*v;s.connect(g);g.connect(out);s.start(t);s.stop(t+1.5);},
  /* somebody singing "ah": a rough tone through the two hollows of an open mouth */
  voice(a,out,t,f,d,v){d=d*0.96+0.04;const g=env(a,t,0.8*v,0.06,d,0.12),mix=a.createGain();mix.gain.value=0.3;for(const [q,z,k] of [[820,5,1],[1250,7,0.6],[2700,8,0.16]]){const b=a.createBiquadFilter(),m=a.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=z;m.gain.value=k;mix.connect(b);b.connect(m);m.connect(g);}g.connect(out);
   const o=osc(a,'sawtooth',f*0.97,t,d,mix);o.frequency.linearRampToValueAtTime(f,t+0.07);const w=a.createGain();w.gain.setValueAtTime(0,t);w.gain.linearRampToValueAtTime(f*0.012,t+Math.min(d,0.4));w.connect(o.frequency);osc(a,'sine',5.4,t,d,w);const s=a.createGain();s.gain.value=0.05;s.connect(g);osc(a,'sine',f,t,d,s);},
  big(a,out,t,f,d,v){const g=a.createGain();g.gain.setValueAtTime(0.5*v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.42);g.connect(out);const o=osc(a,'sine',165,t,0.42,g);o.frequency.exponentialRampToValueAtTime(66,t+0.1);const n=a.createBufferSource(),b=a.createBiquadFilter(),q=a.createGain();n.buffer=hiss(a);b.type='lowpass';b.frequency.value=1100;q.gain.setValueAtTime(0.22*v,t);q.gain.exponentialRampToValueAtTime(0.001,t+0.05);n.connect(b);b.connect(q);q.connect(out);n.start(t,Math.random()*0.8);n.stop(t+0.06);},
  tap(a,out,t,f,d,v){for(const [q,k] of [[1180,0.13],[1870,0.07]]){const g=a.createGain();g.gain.setValueAtTime(k*v,t);g.gain.exponentialRampToValueAtTime(0.0008,t+0.07);g.connect(out);osc(a,'triangle',q,t,0.07,g);}},
  /* a struck iron plate */
  chime(a,out,t,f,d,v){for(const [q,k,l] of [[1,0.2,1.3],[2.76,0.07,0.6],[5.4,0.03,0.25]]){const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(k*v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0005,t+l);g.connect(out);osc(a,'sine',f*q,t,l,g);}},
  clunk(a,out,t,f,d,v){for(const [q,k] of [[196,0.2],[287,0.12],[431,0.06]]){const g=a.createGain();g.gain.setValueAtTime(k*v,t);g.gain.exponentialRampToValueAtTime(0.0008,t+0.16);g.connect(out);osc(a,'triangle',q,t,0.16,g);}}};
 const quiet=()=>!Sound.ctx||Sound.ctx.state!=='running'||!!(window.Snd&&window.Snd.muted);
 let desk=null;
 /* everything goes through one soft limiter, so nothing can ever be too loud */
 function out(){const a=Sound.ctx;if(!desk||desk.context!==a){desk=a.createDynamicsCompressor();desk.threshold.value=-16;desk.ratio.value=8;desk.attack.value=0.004;desk.release.value=0.16;const g=a.createGain();g.gain.value=0.65;desk.connect(g);g.connect(a.destination);}return desk;}
 const now=(who,note,v,delay)=>{if(quiet())return;try{const a=Sound.ctx;PLAY[who](a,out(),a.currentTime+(delay||0)+0.005,note?HZ(note):0,0.5,v||1);}catch(e){}};
 /* one player of songs for one game. at = seconds into the song as she HEARS it; beat = the same in beats */
 function Band(rt){this.rt=rt;this.on=null;this.at=0;this.beat=0;this.want=1;this.gain=null;this.ev=[];this.i=0;if(rt.offs)rt.offs.push(()=>this.stop(0));}
 /* o: {loop, rate, skip: parts that she plays herself, times: how often the song goes round (one long run then), count: beats counted in on the clappers first} */
 Band.prototype.play=function(id,o){o=o||{};this.stop(0.08);const s=this.song=SONG[id];this.on=id;this.o=o;this.len=s.beat/(o.rate||1);this.times=o.loop?1e9:o.times||1;this.at=-(o.count?o.count*this.len+0.5:0);this.i=0;this.t0=null;this.over=false;const b=this.len,skip=o.skip||'',ev=[];
  s.tune.forEach(n=>ev.push([n[0]*b,s.by,HZ(n[2]),n[1]*b,s.by==='lute'?1:0.95]));s.low.forEach(n=>ev.push([n[0]*b,'lute',HZ(n[1]),b,id==='river'?0.55:0.6]));if(skip.indexOf('big')<0)s.big.forEach(q=>ev.push([q*b,'big',0,0,id==='market'?0.5:0.8]));if(skip.indexOf('tap')<0)s.tap.forEach(q=>ev.push([q*b,'tap',0,0,0.6]));
  this.round=s.n*b;if(!o.loop){const all=[];for(let r=0;r<this.times;r++)ev.forEach(e=>all.push([e[0]+r*this.round].concat(e.slice(1))));for(let i=1;i<=(o.count|0);i++)all.push([-i*b,'tap',0,0,1.3]);ev.length=0;all.forEach(e=>ev.push(e));this.round*=this.times;this.times=1;}
  this.ev=ev.sort((x,y)=>x[0]-y[0]);};
 Band.prototype.stop=function(f){const g=this.gain;this.on=null;this.gain=null;if(g)try{const a=g.context,t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(f||0.02));setTimeout(()=>{try{g.disconnect();}catch(e){}},(f||0.02)*1000+60);}catch(e){}};
 /* a pause: what was already sent to the loudspeaker is cut, and step() starts again from here */
 Band.prototype.hold=function(){if(!this.on||this.t0==null)return;const o=this.on;this.stop(0.03);this.on=o;this.t0=null;};
 Band.prototype.step=function(dt){if(!this.on)return;const a=Sound.ctx,live=!quiet()&&!this.rt.auto;
  if(live&&this.t0==null){this.t0=a.currentTime-this.at+0.03;this.gain=a.createGain();this.gain.gain.value=0;this.gain.connect(out());this.i=Math.max(0,Math.floor(this.at/this.round))*this.ev.length;while(this.i<1e6&&this.when(this.i)<this.at-0.01)this.i++;this.vol=0;}
  if(!live&&this.t0!=null){this.stopKeep();}
  if(live){const lag=Math.min(0.2,a.outputLatency||a.baseLatency||0),real=a.currentTime-this.t0-lag,guess=this.at+dt,er=real-guess;this.at=Math.abs(er)>0.07?real:guess+er*0.12;
   const v=this.want;if(this.vol!==v){this.vol=v;try{this.gain.gain.setTargetAtTime(v,a.currentTime,0.09);}catch(e){}}
   for(let k=0;k<60;k++){const w=this.when(this.i);if(!(w<real+lag+0.22))break;const e=this.ev[this.i%this.ev.length];this.i++;if(w>real+lag-0.05)try{PLAY[e[1]](a,this.gain,Math.max(a.currentTime,this.t0+w),e[2],e[3],e[4]);}catch(x){}}}
  else this.at+=dt;
  this.beat=this.at/this.len;if(this.at>=this.round*this.times+0.4){this.over=true;this.stop(0.6);}};
 Band.prototype.stopKeep=function(){const o=this.on;this.stop(0.03);this.on=o;this.t0=null;};
 Band.prototype.when=function(i){const n=this.ev.length,r=Math.floor(i/n);return r>=this.times?1e9:this.ev[i%n][0]+r*this.round;};
 return {SONG,HZ,Band,now,quiet};
})();

/* ================= the pictures both games share ================= */
const M='assets/may/',BG=M+'scene-stage.png',PLAYERS=M+'item-threesongs-players.png',CROWD=M+'item-threesongs-crowd.png',DRUM=M+'item-threesongs-drum.png',CHIMES=M+'item-threesongs-chimes.png',MALLET=M+'item-threesongs-mallet.png',HERS=M+'item-tongue-her.png';
yard.pics={BG,PLAYERS,CROWD,DRUM,CHIMES,MALLET,HERS};
/* one person of a sheet, feet at (x, y); a = lean, k = size (1 = 235 high) */
yard.person=function(c,src,row,col,x,y,k,a,clip){const im=pic(src);if(!im)return;c.save();if(clip!=null){c.beginPath();c.rect(-300,0,1300,clip);c.clip();}c.translate(x,y);if(a)c.rotate(a);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,col*150,row*235,150,235,-75*k,-235*k,150*k,235*k);c.imageSmoothingEnabled=false;c.restore();};
const NOTE=[['..##','..#.','..#.','..#.','###.','###.'],['.#####','.#...#','.#...#','.#...#','##..##','##..##']];
yard.note=function(c,x,y,i,col,z){const m=NOTE[i%2];z=z||2;for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])P.map(c,m,x+a*z*0.6,y+b*z*0.6,z,INK);P.map(c,m,x,y,z,col);};
const PETAL=[[0,-3.6],[3.6,-0.8],[2.3,3.2],[-2.3,3.2],[-3.6,-0.8]];
yard.flower=function(c,x,y,i){const col=['#f7a9a4','#ffe08a','#fff4ea'][i%3],dot=(a,b,r)=>{c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill();};c.fillStyle='#7a3040';for(const [a,b] of PETAL)dot(a,b,3.6);c.fillStyle=col;for(const [a,b] of PETAL)dot(a,b,2.7);c.fillStyle='#d98a1e';dot(0,0,1.7);};
/* a soft light, brightest in the middle */
yard.glow=function(c,x,y,r,a,col){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba('+(col||'255,222,150')+','+a+')');g.addColorStop(1,'rgba('+(col||'255,222,150')+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
/* a tall screen shows more benches: people sit there, seen from behind. low = the row where the game's own things begin */
yard.backs=function(c,b,low){[[271,[['w2',192],['m1',236],['kid',392],['w3',446],['m4',560]]],[331,[['m3',240],['w1',404],['kid2',520],['m2',566]]]].forEach(([seat,l],r)=>{if(low<seat+(r?36:10))return;l.forEach(([w,x],i)=>{const im=pic('assets/characters/char-song-'+w+'-walk.png');if(!im)return;const k=1.15+r*0.1,y=seat+3-Math.abs(Math.sin(b*Math.PI*0.5+i))*1.6;c.globalAlpha=0.3;R(c,x-15*k,seat,30*k,4,'#1a0c05');c.globalAlpha=1;c.drawImage(im,0,192,48,50,Math.round(x-24*k),Math.round(y-50*k),Math.round(48*k),Math.round(50*k));});});};
yard.drum=function(c,x,y,k,hit){const im=pic(DRUM);if(!im)return;const q=hit>0?hit*0.05:0;c.imageSmoothingEnabled=true;c.drawImage(im,x-60*k*(1+q),y-124*k*(1-q),120*k*(1+q),124*k*(1-q));c.imageSmoothingEnabled=false;};

/* ================= what they say ================= */
const LILY='lily',HER='nar';
/* who plays which song, where they stand, and what a person can truly say about it */
const SONGS=[{id:'river',one:'slow',row:1,x:176,is:['slow','sad','quiet'],hello:'First, a slow song.'},{id:'market',one:'fast',row:2,x:234,is:['fast','happy','funny'],hello:'Now, a fast song!'},{id:'drum',one:'noisy',row:0,x:440,is:['noisy','happy','fast','funny'],hello:'This song is noisy!'}];
const FEEL=['slow','fast','noisy','happy','sad','quiet','funny'];
const PEOPLE=[{row:0,he:1,x:36,k:0.6},{row:1,he:0,x:103,k:0.6},{row:2,he:0,x:537,k:0.54},{row:3,he:1,x:603,k:0.6}];
const HELLO=['Listen to this one!','Now this one!','And one more!'];
const Q={L:'Do you like this song?',T:'What do you think, Chloe?',K:'How is this song?',M:'Do you like music?',C0:'Can you sing?',C1:'Can you dance?',F:"What's your favourite song?",
 H:p=>p.he?'Look at him! Does he like it?':'Look at her! Does she like it?',G:p=>p.he?'And him? Tell me!':'And her? Tell me!',B:'And them? Tell me!',R:s=>'Do you like the '+s.one+' song?'};
const YES=['You like it! Thank you!','Good! I like it, too.'],NO=["No? Okay. Thank you. That's honest!","That's okay! I have more songs."];
const HOW={slow:'Yes. A slow song for a slow river.',sad:'Yes. It always makes me sad.',quiet:'Shh. Yes, very quiet.',fast:'Yes! Look at those hands!',happy:"Good! It's a happy song.",funny:'Ha, ha! Yes, it is.',noisy:'Yes! My drum is very noisy!'};
const SAY={seeYes:'Yes! What a happy face!',seeNo:'Ha, ha! No, no, no!',both:'One yes and one no. Thank you!',musicYes:'Me, too! Music every day!',musicNo:'No? Oh, no! This is a music show!',singYes:'Good! Come and sing with me!',singNo:"That's okay. You can listen!",danceYes:'Good! Dance with us tonight!',danceNo:"That's okay. You can clap!",
 same:'Yes! I remember that.',newYes:'Oh! Now you like it? Good!',newNo:"Oh! Now you don't like it? Okay!",him:'Look at him again!',her:'Look at her again!',them:'Look at them again!',ear:'Hmm. Listen again!',end:'Thank you, Chloe! Now we are ready.'};
const LAST=s=>'The '+s.one+' one! This is for you, Chloe!',KNEW=s=>'The '+s.one+' one! I remember!';
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* the plates' words in order, as a written sentence */
const show=(w,end)=>{if(!w.length)return '';const n=w.length;return cap(w.map((x,i)=>x+(i<n-1&&(i===0&&/^(yes|no)$/.test(x)||w[i+1]==='but')?',':'')).join(' '))+(end?'.':'');};
const LIKE={"yes I do":1,"no I don't":0,"I like it":1,"I don't like it":0,"I really like it":1,"I really don't like it":0,"I don't really like it":0,"yes I like it":1,"no I don't like it":0};
/* what she may say into the microphone, a little wider than the plates */
const ALSO={L:['yes I like it','yes I really like it','I like it','I really like it','yes I like this song','I like this song','yes',"no I don't like it","I don't like it","no I don't like this song","I don't like this song",'no'],M:['yes I like music','I like music','yes I really like music',"I don't like music",'yes','no'],C:['yes',"I can sing","I can dance","I can't sing","I can't dance",'yes I can sing','yes I can dance',"no I can't sing","no I can't dance",'no']};
/* broken sentences the phone may hear: they cost the coin, and she is shown the right one */
const SLIP=[[/\bi very like\b/,1],[/\bi no like\b|\bi not like\b/,0],[/\b(he|she) like\b/,2],[/\b(he|she) (don't|dont|not|no) like/,3],[/\byes i am\b/,1],[/\bit very\b|\bit's is\b/,2],[/\bi can't? to\b|\bi no can\b/,1]];
const TUNE=['G4','C5','D5','E5','G5','A5','C6','D6','E6','G6'];
const HARD={'not-allowed':1,'service-not-allowed':1,network:1,'audio-capture':1,unsupported:1,broken:1,'language-not-supported':1};let micOff='';
/* the round, by level: * = a new song first */
const SEQ=[null,['L*','H','T*','K','G','L*','C','M'],['T*','K','G','L*','B','T*','H','R','C'],['T*','K','B','L*','G','T*','B','R','K','C']];
const WORD={L:'song',T:'like',K:'listen',H:'do',G:'like',B:'like',M:'music',R:'song',C0:'sing',C1:'dance',F:'favourite'},KIND={song:'L',like:'G',listen:'K',do:'H',music:'M',sing:'C0',dance:'C1',favourite:'F'};
const FACE={calm:0,shut:1,talk:2,happy:9,sweet:4,sour:5,no:10,oh:11};

MiniGames.titles.threesongs='Three Songs';
MiniGames.register('threesongs',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:LILY,capX:360,clock:[0,24,21,18],cfg:{warm:2,rush:8},minWords:5,maxWords:12,title:'THREE SONGS',
  /* the shared title card puts January's Lily on every card with her name; in 1102 she keeps her own face */
  card:{host:'Lily',get face(){return 'assets/characters/face-bj-lily.png';},set face(v){},goal:'Listen. Then say what you think!'}};
 g.entry=function(id){const o=Object.assign({},S.word(id)||{id,t:id==='do'?'does':id});o.isNew=this.known.length?this.known.indexOf(id)<0:/^(song|music|sing|dance)$/.test(id);if(o.pic!==true)o.draw=(c,x,y,s)=>this.icon(c,id,x,y,s);return o;};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.known=(ctx&&ctx.known||[]).map(String);return ['song','music','sing','dance','favourite','listen','like','do'].map(id=>this.entry(id));};
 /* on the result card: a head, an instrument or a note cut from the game's own pictures */
 g.icon=function(c,id,x,y,s){const W=12*s,cut=(src,sx,sy,q)=>{const im=pic(src);if(im){c.imageSmoothingEnabled=true;c.drawImage(im,sx,sy,q,q,x,y,W,W);c.imageSmoothingEnabled=false;}};
  if(id==='song')yard.note(c,x+2.4*s,y+2*s,1,'#ffd43b',1.25*s);else if(id==='music')cut(PLAYERS,24,566,100);else if(id==='sing')cut(PLAYERS,150+24,14,102);else if(id==='dance')cut(CROWD,750+20,470+38,112);else if(id==='listen')cut(HERS,256+76,56,146);else if(id==='like')P.heart(c,x+2.2*s,y+2.6*s,true,1.1*s);else if(id==='favourite'){P.heart(c,x+2.2*s,y+3*s,true,1.1*s);R(c,x+5.4*s,y+0.4*s,1.2*s,3*s,GOLD);R(c,x+4.5*s,y+1.3*s,3*s,1.2*s,GOLD);}else cut(CROWD,150+34,38,82);};
 g.init=function(rt){this.rt=rt;S.preload([BG,PLAYERS,CROWD,DRUM,CHIMES,MALLET,HERS]);this.fin=new S.Finger(this);this.band=new yard.Band(rt);
  this.plates=[];this.seq=[];this.ph='gap';this.w=0.3;this.talk=null;this.fx=[];this.floor=[];this.tags={};this.cur=null;this.had=[];this.over=false;this.fix=null;this.show=0;this.nod=0;this.act=0;this.face='calm';this.faceT=0;this.mic=null;this.tok=0;this.fails=0;this.note=null;this.who=null;this.done='';this.nq={};this.arm=0;this.drumT=0;this.askd=null;
  this.cast=SONGS.map(s=>({s,x:s.x,to:s.x,bow:0}));
  /* tonight every song has somebody who likes it and somebody who doesn't, on each side of the stage */
  this.likes={};SONGS.forEach(s=>{const a=Math.random()<0.5,b=Math.random()<0.5;this.likes[s.id]=[a,!a,b,!b];});
  this.order=this.level===1?[SONGS[0]].concat(shuffle([SONGS[1],SONGS[2]])):shuffle(SONGS.slice());
  const demo=!!(rt.dir.q[0]&&rt.dir.q[0].demo),q=[],W=id=>rt.words.find(w=>w.id===id);if(demo)q.push({demo:true,phase:'show',pic:true,text:true,kind:'M'});
  const can=pick(['C0','C1']);SEQ[this.level].forEach((k,i)=>q.push({kind:k==='C'?can:k,phase:i<2?'warm':'rush',pic:false,text:i<2}));if(demo&&this.level===1)q.forEach(o=>{if(!o.demo&&o.kind==='M')o.kind=can==='C0'?'C1':'C0';});q.forEach(o=>o.word=W(WORD[o.kind.replace('*','')]));rt.dir.q=q;
  if(rt.offs)rt.offs.push(()=>this.hush());this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>420,mid=fl>330;this.fh=big?112:mid?90:78;this.fy=fl-this.fh-(big?10:1);const bs=this.bs=big?0.86:mid?0.6:0.46;this.bx=Math.round(3-44*bs);this.by=Math.round(fl-256*bs);this.fx0=Math.round(this.bx+214*bs+4);this.lay();};
 g.lay=function(){const c=this.rt&&this.rt.c;if(!c)return;const ear=this.canHear(),X=this.fx0+10,W=626-X-(ear?82:0),n=this.plates.length,gap=5;let z=this.big?21:18,w;for(;;z--){w=this.plates.map(o=>Math.max(z>16?46:40,textW(c,o.s,z)+16));if(z<=14||w.reduce((a,b)=>a+b+gap,-gap)<=W)break;}this.fz=z;
  const sum=w.reduce((a,b)=>a+b+gap,-gap),add=Math.max(0,Math.min(this.big?30:20,(W-sum)/Math.max(1,n)));let x=X+(W-sum-add*n)/2;this.plates.forEach((o,i)=>{o.x=Math.round(x);o.w=Math.floor(w[i]+add);o.y=this.fy+21;o.h=this.fh-30;x+=o.w+gap;});this.mb=ear?{id:'mic',x:634-79,y:this.fy+13,w:77,h:this.fh-18}:null;};

 /* ---------- the round ---------- */
 g.speak=function(s,slow){this.talk=s;this.nod=0.3;S.speak(this.rt,[[LILY,s]],slow);};
 g.go=function(ph,w){this.ph=ph;this.w=w||0;};
 g.next=function(){const rt=this.rt;if(rt.ending)return;const t=rt.nextTurn();if(!t){this.finish();return;}
  this.clk=t.clock;t.clock=null;this.plates=[];this.seq=[];this.fix=null;this.show=0;this.tries=0;this.act=0;this.who=null;this.face='calm';this.done='';this.said='';this.fails=0;this.kick=null;
  let k=t.phase==='finale'?'F':t.kind||KIND[t.word.id];const fresh=k.indexOf('*')>0;k=k.replace('*','');if(t.phase==='finale'){t.word=rt.words.find(w=>w.id==='favourite');t.special=true;}
  this.kind=k;if(k==='R'){const old=this.had.filter(s=>this.tags[s.id]!=null&&s!==this.cur);this.askd=old.length?pick(old):this.cur||SONGS[0];if(!this.cur)this.kind='M';}
  if(fresh||/^[LTKHGB]$/.test(k)&&!this.cur){this.song(fresh&&this.order.length?this.order.shift():this.cur||pick(SONGS));}else{this.go('wait',0.3/rt.speed());}};
 /* a player comes to the middle, and the yard is quiet */
 g.song=function(s){this.cur=s;if(this.had.indexOf(s)<0)this.had.push(s);this.cast.forEach(a=>a.to=a.s===s&&s.row?318:a.s.x);this.band.stop(0.3);this.speak(this.level===1?s.hello:HELLO[Math.min(HELLO.length-1,this.had.length-1)]);this.go('walk',0.5);};
 g.start=function(){const s=this.cur;this.band.play(s.id,{loop:true});this.go('song',[0,7.4,6.2,4.8][this.level]/Math.max(1,(this.rt.speed()+1)/2));this.heardT=0;};
 g.ask=function(){const rt=this.rt,t=rt.turn;if(!t)return;this.cast.forEach(a=>a.to=a.s.x);const k=this.kind;
  if(k==='H'||k==='G'){const p=pick(PEOPLE.filter(o=>o!==this.lastP));this.lastP=p;this.who=[p];}else if(k==='B'){const side=pick([[0,1],[3,2]]);this.who=side.map(i=>PEOPLE[i]);}
  const q=Q[k],s=this.line=typeof q==='function'?q(k==='R'?this.askd:this.who[0]):q;this.plates=shuffle(this.words()).map((w,i)=>({s:w,on:0,in:-0.05*i,sw:0,bad:0}));this.lay();this.seq=[];this.ph='ask';this.act=0;t.clock=this.clk;t.said=s;this.speak(s,t.slow||rt.dir.slow);};
 g.like=function(p){return this.likes[this.cur.id][PEOPLE.indexOf(p)];};
 /* the words on the plates */
 g.words=function(){const k=this.kind,lv=this.level,add=(a,b,c)=>a.concat(lv>1?b:[],lv>2?c:[]);
  if(k==='L'||k==='M'||k==='R')return add(['yes','no','I','do',"don't",'like'],['am'],["can't",'not']);
  if(k==='T')return add(['I','like',"don't",'it','no'],['really','very'],['am','likes']);
  if(k==='K'){const good=shuffle(this.cur.is.slice()),bad=shuffle(FEEL.filter(f=>this.cur.is.indexOf(f)<0));return add(["it's",'it','very',good[0],bad[0]],[good[1],bad[1]],['too',"he's"]);}
  if(k==='H'){const he=this.who[0].he?'he':'she';return add(['yes','no',he,'does',"doesn't",'do'],["don't"],[he==='he'?'she':'he','like']);}
  if(k==='G')return add(['he','she','likes','like',"doesn't",'it'],["don't"],['no','is']);
  if(k==='B')return add(['he','she','likes','it','but',"doesn't"],['like','does'],["don't"]);
  if(k==='F')return add(['I','like','the','slow','fast','noisy','one'],['really'],['likes']);
  return add(['yes','no','I','can',"can't",'do'],["don't"],['am','like']);};
 /* every sentence that is right now, and those that are good English but not true */
 g.right=function(){const k=this.kind,w=this.plates.map(o=>o.s),fits=s=>s.split(' ').every(x=>w.indexOf(x)>=0),p=this.who&&this.who[0],he=p&&(p.he?'he':'she');let a;
  if(k==='L'||k==='M'||k==='R')a=['yes I do',"no I don't"];else if(k==='T')a=['I like it',"I don't like it",'I really like it',"I don't really like it","I really don't like it"];
  else if(k==='K')a=[].concat(...this.cur.is.map(f=>["it's very "+f,"it's "+f,"it's too "+f]));else if(k==='H')a=[this.like(p)?'yes '+he+' does':'no '+he+" doesn't"];else if(k==='G')a=[this.like(p)?he+' likes it':he+" doesn't like it"];
  else if(k==='B'){const y=this.who.find(o=>this.like(o)),n=this.who.find(o=>!this.like(o));const Y=y.he?'he':'she',N=n.he?'he':'she';a=[Y+' likes it but '+N+" doesn't",N+" doesn't like it but "+Y+' does'];}
  else if(k==='F')a=[].concat(...SONGS.map(s=>['I like the '+s.one+' one','I really like the '+s.one+' one']));else a=['yes I can',"no I can't"];return a.filter(fits);};
 g.untrue=function(){const k=this.kind;if(k==='K')return [].concat(...FEEL.map(f=>["it's very "+f,"it's "+f,"it's too "+f]));if(k==='H')return ['yes he does',"no he doesn't",'yes she does',"no she doesn't"];if(k==='G')return ['he likes it',"he doesn't like it",'she likes it',"she doesn't like it"];if(k==='B')return ["he likes it but she doesn't","she likes it but he doesn't","he doesn't like it but she does","she doesn't like it but he does"];return [];};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.ending;};
 g.onHear=function(){const rt=this.rt;if(this.mic)return;if(this.ph==='ask')this.speak(this.line,true);else if(this.talk)this.speak(this.talk,true);};
 g.onHint=function(){if(!this.live()||this.mic)return;this.rt.hint();this.show=1;this.speak(this.line,true);};

 /* ---------- the chimes ---------- */
 g.nextWords=function(){const n=this.seq.length,a=this.seq.map(o=>o.s).join(' ');return this.right().filter(s=>!n||s.indexOf(a+' ')===0).map(s=>s.split(' ')[n]).filter((s,i,z)=>s&&z.indexOf(s)===i);};
 g.model=function(){const a=this.seq.map(o=>o.s).join(' ');const r=this.right();return r.find(s=>!a||s===a||s.indexOf(a+' ')===0)||r[0];};
 g.strike=function(o){if(!this.live()||o.on||o.in<1||this.mic)return;const a=this.seq.map(q=>q.s).concat(o.s).join(' '),ok=this.right(),starts=l=>l.some(s=>s===a||s.indexOf(a+' ')===0);this.hit={x:o.x+o.w/2,y:o.y+o.h*0.55,t:0.22};o.sw=1;
  if(starts(ok)){o.on=1;this.seq.push(o);yard.now('chime',TUNE[this.seq.length-1],1);this.ping(o.x+o.w/2,o.y);if(ok.indexOf(a)>=0)this.complete(a);return;}
  o.bad=0.7;yard.now('clunk',null,1);if(yard.quiet())Sound.wrong();this.miss(starts(this.untrue())&&!starts(ok)?1:0,o);};
 g.ping=function(x,y){for(let i=0;i<2;i++)this.fx.push({k:'note',i:i+(x|0),x:x+rnd(-10,10),y:y-4,vx:rnd(-14,14),vy:rnd(-46,-26),t:0,l:0.9,col:pick(['#ffe08a','#fff6dc','#a8e6d0'])});};
 /* a word that can't come next (0), or good English that isn't true (1) */
 /* the middle of a stamp just right of her bubble, so that it never covers what she said */
 g.beside=function(s){const c=this.rt.c;return Math.min(600,this.fx0+34+Math.max(60,textW(c,show(this.seq.map(q=>q.s)),17)+22,s?textW(c,s,17)+40:0));};
 g.miss=function(untrue,o){const rt=this.rt,t=rt.turn;rt.fxWrong(this.beside(untrue?'':show(this.model().split(' '),true)),this.fy-16);if(!t.missed)rt.markMiss();this.tries++;if(rt.failed||rt.ending)return;if(this.tries>1)this.show=1;this.face='oh';this.faceT=1.1;
  if(untrue){const l=this.kind==='K'?SAY.ear:this.kind==='B'?SAY.them:this.who[0].he?SAY.him:SAY.her;this.speak(l);this.fix={s:''};this.go('fix',0.5);return;}
  const m=this.model();this.fix={s:show(m.split(' '),true)};S.speak(rt,[[HER,this.fix.s]]);this.go('fix',1);};
 /* a whole sentence: what she says is what happens */
 g.complete=function(a,voice){const rt=this.rt,t=rt.turn,k=this.kind,s=show(a.split(' '),true);this.done=a;this.said=s;let line,like=null;this.show=0;rt.fxRight(this.beside(s),this.fy-14);if(t.special)rt.fxHearts(318,110);
  yard.now('chime','C5',0.6,0.16);yard.now('chime','G5',0.6,0.24);yard.now('chime','C6',0.7,0.32);
  if(!t.missed&&!t.demo&&!t.hint)[['like',/like/],['do',/\b(do|does|don't|doesn't)\b/]].forEach(([id,r])=>{if(id!==t.word.id&&r.test(a)&&S.word(id))rt.test(id,true);});rt.endTurn();
  if(k==='L'||k==='T'){like=/^no|don't/.test(a)?0:1;this.tags[this.cur.id]=like;line=(like?YES:NO)[this.nq[like]=(this.nq[like]|0)+1&1];}
  else if(k==='R'){like=/^no|don't/.test(a)?0:1;const was=this.tags[this.askd.id];line=was==null||was===like?SAY.same:like?SAY.newYes:SAY.newNo;this.tags[this.askd.id]=like;}
  else if(k==='K')line=HOW[a.split(' ').pop()]||HOW.happy;else if(k==='H'||k==='G')line=this.like(this.who[0])?SAY.seeYes:SAY.seeNo;else if(k==='B')line=SAY.both;
  else if(k==='M'){like=/don't|^no/.test(a)?0:1;line=like?SAY.musicYes:SAY.musicNo;}else if(k==='C0'||k==='C1'){const y=!/can't|^no/.test(a),n=k==='C0'?'sing':'dance';like=y?1:null;line=SAY[n+(y?'Yes':'No')];this.can=y?n:'';}
  else{const f=SONGS.find(q=>a.indexOf(' '+q.one)>0)||SONGS[0];this.fav=f;line=this.tags[f.id]===1?KNEW(f):LAST(f);}
  this.face=like===0?'no':like||k==='F'?'happy':'talk';this.faceT=9;if(like||k==='F')this.throwFlowers((k==='R'?this.askd:k==='F'?this.fav:this.cur)||SONGS[2],k==='F'?9:5);
  if(like===0&&this.cur)this.cast.forEach(q=>{if(q.s===(k==='R'?this.askd:this.cur))q.sad=1.6;});
  S.speak(rt,[[HER,s],[LILY,line]]);this.talk=line;this.go('react',0.7);};
 g.throwFlowers=function(s,n){const a=this.cast.find(q=>q.s===s);for(let i=0;i<n;i++)this.fx.push({k:'flower',i,x0:this.fx0-10,y0:this.by+60*this.bs,x1:a.x+rnd(-34,34),y1:rnd(172,184),t:-0.08*i,l:0.75});a.bow=1.5;};
 g.onTimeUp=function(turn){this.hush();this.fin.stop();const m=this.model();this.fix={s:show(m.split(' '),true),late:1};this.seq=[];this.show=0;S.speak(this.rt,[[HER,this.fix.s]]);this.rt.endTurn(turn);this.go('react',1.6);};
 g.finish=function(){if(this.over)return;this.over=true;this.plates=[];this.fix=null;this.who=null;const f=this.fav||SONGS.find(s=>this.tags[s.id])||SONGS[1];this.fav=f;this.cur=f;this.cast.forEach(a=>a.to=a.s===f&&f.row?318:a.s.x);this.band.play(f.id,{loop:true,rate:f.id==='river'?1.15:1});this.face='happy';this.faceT=99;this.go('party',6.4);this.talk=null;};

 /* ---------- her voice ---------- */
 g.hearing=function(){const H=window.Hear;if(!this.rt||window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{return !!(H.can?H.can():H.ok);}catch(e){return false;}};
 g.canHear=function(){let own=false,down='';try{own=!!(window.Hear&&Hear.builtIn&&Hear.builtIn());down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';}catch(e){}return this.hearing()&&!down&&(own||String(location.protocol)!=='file:');};
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.listen=function(){const rt=this.rt;if(!this.live())return;if(this.mic){if(this.mic.st==='on'&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}
  if(!this.hearing()){this.noMic('unsupported');return;}
  /* Lily and the music stop first: the microphone must not hear them */
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;this.band.stop(0.05);try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}
  const id=++this.tok,m=this.mic={st:'open',t:0,api:null,heard:''},mine=()=>this.tok===id&&this.mic===m&&!rt.dead;this.note=null;
  /* she paused, closed the game or put the phone away: the drawing stops then, so a slow timer looks */
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.dead||rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const all=this.right().concat(this.also());
  const api=Hear.listen({choices:all.map(s=>show(s.split(' '),true)),listening:()=>{if(mine()){m.st='on';Sound.pop();}},thinking:()=>{if(mine())m.st='think';},heard:s=>{if(mine())m.heard=String(s||'');},
   fits:(gs,final)=>mine()&&!!this.judge(gs),done:r=>{if(!mine())return;const hold=this.hand;this.hush();this.heardIt(r||{},hold);}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 g.also=function(){const k=this.kind;if(k==='L'||k==='R')return ALSO.L;if(k==='T')return ALSO.L.concat("yes I do","no I don't");if(k==='M')return ALSO.M;if(k==='C0'||k==='C1')return ALSO.C.filter(s=>k==='C0'?!/dance/.test(s):!/sing/.test(s));
  if(k==='K')return [].concat(...this.cur.is.map(f=>["it's "+f,"it's very "+f,"it's too "+f,"it is "+f]));if(k==='F')return [].concat(...SONGS.map(s=>['I like the '+s.one+' song','the '+s.one+' one','the '+s.one+' song','my favourite is the '+s.one+' one']));
  if(k==='H'||k==='G'){const p=this.who[0],he=p.he?'he':'she';return this.like(p)?['yes '+he+' does','yes '+he+' likes it',he+' likes it']:['no '+he+" doesn't",'no '+he+" doesn't like it",he+" doesn't like it"];}return [];};
 /* a fitting sentence in any of the phone's guesses, or null */
 g.judge=function(gs){const N=s=>Hear.norm(s),all=this.right().concat(this.also()).sort((a,b)=>b.length-a.length);for(const x of gs||[]){const h=N(x);if(!h)continue;const f=all.find(s=>N(s)===h);if(f)return f;}
  for(const x of gs||[]){const h=' '+N(x)+' ';const f=all.find(s=>s.split(' ').length>1&&h.indexOf(' '+N(s)+' ')>=0);if(f)return f;}return null;};
 g.heardIt=function(r,hold){const rt=this.rt,gs=(r.guesses&&r.guesses.length?r.guesses:r.text?[r.text]:[]).slice(),err=r.error;
  /* some phones only open the microphone when the finger lifts: try once more then, before believing "not allowed" */
  if(HARD[err]&&hold&&!this.again&&rt.hand){this.again=1;return;}
  if(HARD[err]){this.noMic(err);return;}if(!this.live())return;
  let a=this.judge(gs);const all=this.right().concat(this.also());if(!a&&r.choice>=0)a=all[r.choice]||null;
  if(a){const f=a==='yes'?(this.kind[0]==='C'?'yes I can':'yes I do'):a==='no'?(this.kind[0]==='C'?"no I can't":"no I don't"):a;f.split(' ').forEach((w,i)=>yard.now('chime',TUNE[Math.min(i,9)],0.8,i*0.09));this.seq=f.split(' ').map(s=>({s}));this.plates.forEach(o=>{o.sw=1;});this.complete(f,true);return;}
  this.fails++;Sound.boing();
  if(gs[0]){const h=Hear.norm(gs[0]);if(SLIP.some(s=>s[0].test(h))){rt.slip();const m=this.model();this.fix={s:show(m.split(' '),true)};S.speak(rt,[[HER,this.fix.s]]);this.tell('Nearly! Say it like this.',2.6);this.go('fix',1.2);return;}}
  if(this.fails>1)this.show=1;this.tell(this.fails>1?'Never mind. You can play the words, too!':gs[0]?'I heard "'+String(gs[0]).slice(0,24)+'". Again!':"I didn't hear you. Again!",3);};
 g.noMic=function(err){micOff=err||'broken';this.hush();this.lay();this.tell(window.Hear&&Hear.why?Hear.why(micOff,'Play the words.'):'Play the words.',3.6);};
 g.tell=function(s,t){this.note={s,t:t||2.4};};

 /* ---------- her hand ---------- */
 g.onDown=function(x,y){const rt=this.rt;if(rt.ending)return false;if(this.mb&&this.live()&&P.inBox(this.mb,x,y,3)&&!rt.isAuto()){this.again=0;this.listen();this.hand=true;this.press='mic';this.held=0;return true;}
  if(this.live()){for(const o of this.plates)if(P.inBox(o,x,y,3)){this.strike(o);return true;}}
  if(this.ph==='song'||this.ph==='party'){if(this.skipB&&this.heardT>2.4&&P.inBox(this.skipB,x,y,4)&&this.ph==='song'){this.w=0;Sound.pick();return true;}if(y<this.fy){yard.now('tap',null,0.9);this.clap=0.4;this.fx.push({k:'flower',i:(x|0)%3,x0:this.fx0-10,y0:this.by+60*this.bs,x1:Math.max(150,Math.min(488,x)),y1:rnd(172,184),t:0,l:0.7});return true;}}return false;};
 g.onMove=function(){};
 g.onUp=function(x,y,cancel){const k=this.press;this.press=null;this.hand=false;if(k!=='mic'||cancel)return;if(this.again===1&&!this.mic&&this.live()){this.again=2;this.listen();return;}if(this.mic&&this.held>0.5)this.mic.let=0;};
 g.targets=function(){return this.live()?this.plates.filter(o=>!o.on).map((o,i)=>({id:'p'+this.plates.indexOf(o),x:o.x,y:o.y,w:o.w,h:o.h})):[];};
 g.pick=function(id){const o=this.plates[+id.slice(1)];if(o)this.strike(o);};
 g.onAct=function(){};

 g.update=function(dt){const rt=this.rt,talk=rt.talkT>0,b=this.band;for(const k of['nod','clap','drumT'])if(this[k]>0)this[k]-=dt;if(this.hit&&(this.hit.t-=dt)<=0)this.hit=null;if(this.note&&(this.note.t-=dt)<=0)this.note=null;
  if(this.faceT>0&&(this.faceT-=dt)<=0)this.face='calm';b.want=this.mic?0:talk?0.16:this.ph==='song'||this.ph==='party'?1:0.22;const was=Math.floor(b.beat*2);b.step(dt);
  if(b.on){const n=Math.floor(b.beat*2);if(n!==was&&n>=0){this.half=n;const loud=this.ph==='song'||this.ph==='party';if(loud){const s=this.cur,x=s.row?this.cast.find(a=>a.s===s).x+(n%4?38:-38):s.x-52;if(s.id==='river'?n%3===0:n%2===0)this.fx.push({k:'note',i:n,x,y:96,vx:rnd(-26,26),vy:rnd(-24,-12),t:0,l:1.9,col:s.id==='river'?'#a9c8e2':s.id==='market'?'#ffd98a':'#f2a08c'});}
    const sg=b.song,q=(n/2)%sg.n;if(sg.big.indexOf(q)>=0){this.arm^=1;if(this.cur.id==='drum')this.drumT=0.14;}}}
  for(const o of this.plates){if(o.in<1)o.in=Math.min(1,o.in+dt*3.4);if(o.sw>0)o.sw=Math.max(0,o.sw-dt*1.4);if(o.bad>0)o.bad-=dt;}
  for(const a of this.cast){const v=150*Math.max(1,rt.speed())*dt,d=a.to-a.x;a.go=Math.abs(d)>1;a.x=a.go?a.x+Math.sign(d)*Math.min(v,Math.abs(d)):a.to;if(a.bow>0&&!a.go)a.bow-=dt;if(a.sad>0)a.sad-=dt;}
  this.fx.forEach(f=>{f.t+=dt;if(f.k==='note'&&f.t>0){f.x+=f.vx*dt;f.y+=f.vy*dt;}else if(f.k==='flower'&&f.t>=f.l&&!f.down){f.down=1;this.floor.push({x:f.x1,y:f.y1,i:f.i});if(this.floor.length>26)this.floor.shift();}});this.fx=this.fx.filter(f=>f.t<f.l);
  const m=this.mic;if(m){rt.talkT=Math.max(rt.talkT,0.06);m.t+=dt;if(this.press==='mic')this.held+=dt;if(m.let!=null&&(m.let+=dt)>0.5&&m.api&&!m.cut){m.cut=1;try{m.api.stop();}catch(e){}}if(m.t>14)this.hush();}
  else if(this.ph!=='song'&&this.ph!=='walk'&&!b.on&&this.cur&&this.live()&&!this.note)b.play(this.cur.id,{loop:true});
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.next();}
  else if(this.ph==='wait'){this.w-=dt;if(this.w<=0)this.ask();}
  else if(this.ph==='walk'){this.w-=dt;if(this.w<=0&&!talk&&!this.cast.some(a=>a.go)){this.talk=null;this.start();}}
  else if(this.ph==='song'){this.heardT+=dt;if(rt.auto)this.w-=dt;this.w-=dt;if(this.w<=0)this.ask();}
  else if(this.ph==='fix'){if(!talk&&!rt.ending){this.w-=dt;if(this.w<=0){this.fix=null;this.talk=this.line;this.ph='ask';this.act=0;}}}
  else if(this.ph==='react'){if(!talk){this.w-=dt;if(this.w<=0){this.fix=null;this.talk=null;this.plates=[];this.seq=[];this.said='';this.who=null;this.face='calm';this.go('gap',0.3/Math.max(0.8,rt.speed()));}}}
  else if(this.ph==='party'){this.w-=dt;if(Math.random()<dt*2.2)this.fx.push({k:'flower',i:(Math.random()*3)|0,x0:rnd(0,640),y0:20,x1:rnd(160,480),y1:rnd(172,184),t:0,l:1.1});if(this.w<=0){this.speak(SAY.end);this.go('end',1);}}
  else if(this.ph==='end'){if(!talk){this.w-=dt;if(this.w<=0){this.ph='done';b.stop(0.8);rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger, the same plates */
 g.auto=function(dt){const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||rt.lockT>0||!this.live())return;const demo=t&&t.demo;this.act+=dt;if(this.act<(demo?0.55:this.seq.length?0.24:0.6))return;this.act=0;
  if(this.planT!==t){this.planT=t;this.bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);}const w=this.nextWords();let o;
  if(this.bad&&!t.missed&&this.seq.length>0){o=this.plates.find(p=>!p.on&&w.indexOf(p.s)<0);this.bad=false;}if(!o){const n=pick(w);o=this.plates.find(p=>!p.on&&p.s===n);}if(!o||o.in<1)return;f.go([[o.x+o.w/2,o.y+o.h/2+3,0.08]],null,demo?340:760);};

 /* ---------- the picture ---------- */
 g.lines=function(c,s,max){const out=[];let l='';s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(l&&textW(c,n,14)>max||/[?!.]$/.test(l)&&out.length<2){out.push(l);l=w;}else l=n;});out.push(l);return out;};
 g.crowd=function(c,t){const b=this.band,loud=this.cur&&this.ph!=='walk'&&(b.on||this.who||this.mic),beat=b.on?b.beat:t*1.2,party=this.ph==='party'||this.ph==='end';PEOPLE.forEach((p,i)=>{let col=0,a=0,y=0;const river=this.cur&&this.cur.id==='river';
   if(party){col=(Math.floor(beat*2)+i)%2?1:2;if(Math.floor(beat/4+i*0.5)%2)col=5;y=-Math.abs(Math.sin(beat*Math.PI))*3;}
   else if(loud){if(this.like(p)){col=Math.floor(beat*(river?1:2)+i)%2?1:2;if(!river&&Math.floor(beat/4+i)%3===0)col=5;y=-Math.abs(Math.sin(beat*Math.PI*(river?0.5:1)))*2.4;a=Math.sin(beat*Math.PI*0.5+i)*0.03;}else{col=river?(Math.sin(t*0.9+i)>-0.3||this.who&&this.who.indexOf(p)>=0?4:0):3;a=river?0:Math.sin(t*11+i)*0.012;}}
   if(this.clap>0&&col===0)col=2;const hot=this.who&&this.who.indexOf(p)>=0&&(this.ph==='ask'||this.ph==='fix');if(hot)yard.glow(c,p.x,106,50,0.85,'255,236,170');
   yard.person(c,CROWD,p.row,col,p.x,(p.row===2?192:196)+y,p.k,a,150);if(hot){const q=Math.round(Math.sin(t*6)*2.5)+(p.row===2?66:58);for(const [z,f] of [[0,INK],[1.6,GOLD]]){c.fillStyle=f;c.beginPath();c.moveTo(p.x-8+z,q+z*0.6);c.lineTo(p.x+8-z,q+z*0.6);c.lineTo(p.x,q+10-z*1.3);c.fill();}}});};
 g.stage=function(c,t){const b=this.band,k=0.585,loud=(this.ph==='song'||this.ph==='party')&&b.on,h=this.half|0;for(const a of this.cast.slice().sort((x,y)=>(x.to===318)-(y.to===318))){const s=a.s,mine=loud&&(this.cur===s||this.ph==='party');let col=0,lean=0,y=177+(a.to===318?4:0);
   if(s.row===1)col=mine||b.on==='river'?1+(Math.floor(h/3)%2):0;else if(s.row===2)col=mine||b.on==='market'?1+h%2:0;
   if(a.bow>0&&!a.go){lean=Math.sin(Math.min(1,(1.5-a.bow)/1.5)*Math.PI)*0.16*(s.x>320?-1:1);}else if(a.go)y-=Math.abs(Math.sin(a.x*0.12))*3;else if(mine)lean=Math.sin(b.beat*Math.PI*(s.id==='river'?0.5:1))*0.03;if(a.sad>0)lean=Math.sin(t*3)*0.05;
   if(s.row===0){const tk=this.talk&&(this.rt.speaking>0||this.nod>0);if(b.on==='drum'&&(mine||this.cur===s))col=(mine?4:2)+this.arm;else if(this.ph==='party')col=6;else if(a.bow>0)col=7;else if(tk)col=Math.floor(t*8)%2;y-=L.hopY(this.nod);}
   c.globalAlpha=0.3;c.fillStyle='#2a0f0a';c.beginPath();c.ellipse(a.x,178+(a.to===318?4:0),30,5,0,0,7);c.fill();c.globalAlpha=1;yard.person(c,PLAYERS,s.row,col,a.x,y,k,lean);if(s.row===0)yard.drum(c,a.x+1,183,0.47,this.drumT/0.14);}
  for(const f of this.floor)yard.flower(c,Math.round(f.x),Math.round(f.y),f.i);};
 g.tagsDraw=function(c,t){SONGS.forEach(s=>{const v=this.tags[s.id];if(v==null)return;const x=s.x,y=44+Math.round(Math.sin(t*1.6+s.x)*0.8);R(c,x-0.5,36,1.5,y-34,'#c9a24e');panel(c,x-10,y,20,19,'#fff4dc',{flat:1});if(v)P.heart(c,x-5,y+5,true,1.4);else{c.strokeStyle='#8a5a4a';c.lineWidth=2.6;c.beginPath();c.moveTo(x-4,y+5);c.lineTo(x+4,y+13);c.moveTo(x+4,y+5);c.lineTo(x-4,y+13);c.stroke();c.lineWidth=1;}});};
 g.mike=function(c,x,y,z,f){const r=(a,b,w,h,q)=>R(c,x+a*z,y+b*z,w*z,h*z,q||f);r(-3,-10,6,1);r(-4,-9,8,9);r(-3,0,6,1);r(-7,-4,1.5,5);r(5.5,-4,1.5,5);r(-6,1,2,2);r(4,1,2,2);r(-4,3,8,1.5);r(-1,4,2,3);r(-4,7,8,1.5);r(-2,-8,1.5,5,'rgba(255,255,255,0.6)');};
 g.frame=function(c,t){const v=this.rt.vw,x0=this.fx0,y=this.fy,h=this.fh,x1=632,im=pic(CHIMES),turn=this.rt.turn;
  c.globalAlpha=0.45;R(c,-v.l,y+2,Math.ceil(v.W),h+20,'#1a0c08');c.globalAlpha=1;
  /* the wooden frame the iron plates hang in */
  for(const x of [x0,x1-9]){panel(c,x,y+4,9,h-6,'#8c4a2c',{lip:'#d09060',foot:'#55281a',flat:1});}panel(c,x0-4,y+h-9,x1-x0+8,8,'#8c4a2c',{lip:'#d09060',foot:'#55281a',flat:1});panel(c,x0-6,y,x1-x0+12,12,'#a65f36',{lip:'#e0a870',foot:'#6a3420'});
  for(const x of [x0-7,x1+1])step(c,x,y+1,7,10,INK),step(c,x+1,y+2,5,8,'#e2ab42');
  if(!this.plates.length){if(this.ph==='song'){const on=this.heardT>2.4;text(c,'Listen to the song!',(x0+x1)/2-(on?60:0),y+h/2+4,18,'#ffe9c0','center');this.skipB=on?{x:(x0+x1)/2+50,y:y+18,w:96,h:h-30}:null;if(on){const b=this.skipB;panel(c,b.x,b.y,b.w,b.h,TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});text(c,'Go on',b.x+b.w/2,b.y+b.h/2-1,18,'#fff','center');}}
   else if(this.ph==='party')text(c,'Tap the stage. Throw flowers!',(x0+x1)/2,y+h/2+4,18,'#ffe9c0','center');return;}
  const glow=this.show>0||turn&&turn.demo?this.nextWords():[],live=this.ph==='ask';
  for(const o of this.plates){if(o.in<=0)continue;const e=1-Math.pow(1-o.in,3),dy=(1-e)*-26,sw=Math.sin(o.sw*16)*o.sw*4,bad=o.bad>0,hot=live&&!o.on&&glow.indexOf(o.s)>=0,cel=bad?2:o.on?1:0,x=o.x+sw+(bad?Math.sin(t*60)*2:0),yy=o.y+dy;
   c.globalAlpha=e;for(const q of [o.x+o.w*0.2,o.x+o.w*0.8]){c.strokeStyle='#e8c98a';c.lineWidth=1.6;c.beginPath();c.moveTo(q,y+11);c.lineTo(q+sw,yy+5);c.stroke();c.lineWidth=1;}
   if(hot){c.globalAlpha=0.6+0.4*Math.sin(t*8);step(c,x-3,yy-3,o.w+6,o.h+6,GOLD);c.globalAlpha=1;}
   if(im){c.imageSmoothingEnabled=true;const s=o.h/52,e1=Math.min(18*s,o.w*0.36);c.drawImage(im,cel*72,0,18,52,x,yy,e1,o.h);c.drawImage(im,cel*72+18,0,36,52,x+e1-0.4,yy,o.w-2*e1+0.8,o.h);c.drawImage(im,cel*72+54,0,18,52,x+o.w-e1,yy,e1,o.h);c.imageSmoothingEnabled=false;}
   const m=yy+o.h*0.58;text(c,o.s,x+o.w/2,m+1.4,this.fz,cel===0?'rgba(20,26,36,0.75)':'rgba(255,255,255,0.25)','center');text(c,o.s,x+o.w/2,m,this.fz,cel===1?'#4a2a10':'#ffffff','center');c.globalAlpha=1;}
  if(this.mb){const b=this.mb,q=this.mic,on=q&&q.st==='on',lv=this.live()||q,p=on?0.5+0.5*Math.sin(t*7):0;if(on){c.globalAlpha=0.35+0.35*p;step(c,b.x-4,b.y-4,b.w+8,b.h+8,'#ff8a75');c.globalAlpha=1;}panel(c,b.x,b.y,b.w,b.h,on?'#c8453c':lv?TEAL:'#8a6a4a',{lip:on?'#ffb0a0':'#8fdcc0',foot:on?'#7c2420':'#1c5c49'});this.mike(c,b.x+b.w/2,b.y+b.h/2-5,1.7,'#fff');text(c,on?'Listening':q?'...':'Say it',b.x+b.w/2,b.y+b.h-13,14,'#fff','center');}};
 /* what she has said so far, in her own bubble */
 g.mine=function(c,t){const z=17,late=this.fix&&this.fix.late,ws=late?[]:this.seq.map(o=>o.s),m=this.fix&&this.fix.s,cur=this.ph==='ask';if(!ws.length&&!m&&!cur&&!this.said)return;const s=this.mic?(this.mic.heard||(this.mic.st==='on'?'Listening...':'...')):this.said||show(ws),x=this.fx0+6,sw=s?textW(c,s,z):0,mw=m?textW(c,m,z)+20:0,w=Math.max(60,sw+(cur?30:0)+20,mw+18),h=28,two=m&&s,y=this.fy-(two?58:33);
  panel(c,x,y,w,two?53:h,'#ffffff',{foot:'#d9cdb8'});const ty=this.fy-20;for(let i=0;i<5;i++){R(c,x-i-0.7,ty+i,1.4,12-2*i,INK);if(i<4)R(c,x-i+0.4,ty+1.5+i,1.4,9-2*i,'#fff');}
  if(s)text(c,s,x+9,y+13,z,this.mic?'#8f8375':INK);if(cur&&!this.mic){R(c,x+9+(sw?sw+5:0),y+20,20,2,Math.floor(t*2.4)%2?TEAL:'#d9c49a');}if(m){const yy=y+(two?38:13);P.tick(c,x+9,yy-6,1.6,'#2f9e68');text(c,m,x+25,yy,z,'#1d6a45');}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn;if(rt.paused||document.hidden){this.band.hold();if(this.mic)this.hush();}S.back(this,c,BG,{y:0,low:30});
  /* the lanterns breathe with the music */
  const beat=this.band.on?Math.max(0,1-(this.band.beat%1)*1.6)*this.band.want:0;for(const [x,y] of [[38,60],[172,56],[464,58],[606,62]])yard.glow(c,x,y,40,0.12+0.3*beat);
  this.crowd(c,t);this.stage(c,t);this.tagsDraw(c,t);if(this.big)yard.backs(c,this.band.on?this.band.beat:t*0.6,this.fy);
  for(const f of this.fx){if(f.t<0)continue;if(f.k==='note'){c.globalAlpha=Math.min(1,(1-f.t/f.l)*2);yard.note(c,Math.round(f.x),Math.round(f.y),f.i,f.col,1.7);c.globalAlpha=1;}}
  this.frame(c,t);
  /* Chloe, at the end of the chimes */
  const im=pic(HERS),lis=(this.ph==='song'||this.ph==='party')&&this.band.on,fi=this.mic?FACE.talk:this.face==='calm'?(lis&&this.heardT>1.2?FACE.shut:(t%3.3)>3.18?FACE.shut:0):this.face==='talk'?(rt.speaking>0&&Math.floor(t*8)%2?FACE.talk:0):FACE[this.face]||0,bs=this.bs;
  if(im){const sway=lis?Math.sin(this.band.beat*Math.PI*0.5)*0.035:0;c.save();c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(this.bx+140*bs,this.by+206*bs,84*bs,66*bs,0,0,7);c.fill();c.globalAlpha=1;c.translate(this.bx+128*bs,this.by+256*bs+1);c.rotate(sway);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,(fi%4)*256,(fi>>2)*256,256,256,-128*bs,-256*bs+Math.sin(t*1.9)*0.6,256*bs,256*bs);c.restore();c.imageSmoothingEnabled=false;}
  for(const f of this.fx){if(f.t<0||f.k!=='flower')continue;const u=Math.min(1,f.t/f.l),x=f.x0+(f.x1-f.x0)*u,y=f.y0+(f.y1-f.y0)*u-Math.sin(u*Math.PI)*70*(f.y0>100?1:0);yard.flower(c,Math.round(x),Math.round(y),f.i);}
  this.mine(c,t);
  if(this.talk&&this.ph!=='gap'&&this.ph!=='song'){const q=this.ph==='ask'||this.ph==='fix'&&this.talk===this.line,ln=this.lines(c,this.talk,102);S.beside(c,rt,{x:402,side:'right',y:46,lines:ln.map(s=>({s})),shown:q?rt.written(turn):true,p:q?S.left(rt):null,ty:30});}
  if(this.note){const w=textW(c,this.note.s,14)+22,x=Math.min(628-w,Math.max(this.fx0+4,360-w/2));panel(c,x,this.fy-62,w,25,'#fff8d6');text(c,this.note.s,x+w/2,this.fy-51,14,INK,'center');}
  const h=this.hit,ml=pic(MALLET);if(h&&ml&&!rt.isAuto()){c.save();c.translate(h.x+4,h.y);c.rotate(-0.5*(h.t/0.22));c.drawImage(ml,-12,-12,56,40);c.restore();}
  this.fin.draw(c);};
 /* what the top bar counts: songs and answers, as a note */
 g.countPic=(c,x,y)=>yard.note(c,x+2,y+3,1,'#ffd43b',2.4);
 /* every line this game can say, for the voice builder */
 g.allLines=function(){const out=[],ly=s=>out.push([LILY,s]),me=s=>out.push([HER,show(s.split(' '),true)]);SONGS.forEach(s=>{ly(s.hello);ly(Q.R(s));ly(LAST(s));ly(KNEW(s));me('I like the '+s.one+' one');me('I really like the '+s.one+' one');});HELLO.forEach(ly);['L','T','K','M','C0','C1','F','B'].forEach(k=>ly(Q[k]));[{he:1},{he:0}].forEach(p=>{ly(Q.H(p));ly(Q.G(p));});YES.concat(NO,Object.values(HOW),Object.values(SAY)).forEach(ly);
  ['yes I do',"no I don't",'yes I can',"no I can't",'I like it',"I don't like it",'I really like it',"I don't really like it","I really don't like it"].forEach(me);['he','she'].forEach(h=>['yes '+h+' does','no '+h+" doesn't",h+' likes it',h+" doesn't like it",h+' likes it but '+(h==='he'?'she':'he')+" doesn't",h+" doesn't like it but "+(h==='he'?'she':'he')+' does'].forEach(me));FEEL.forEach(f=>["it's very ","it's ","it's too "].forEach(a=>me(a+f)));return out;};
 return g;
});
})();

/* EnglishTown: the living town.
   Sound made in the browser (no files), small movements, weather, daily details, secrets,
   the nap ritual, shopkeepers who remember, the word album, passers-by, town changes,
   the companion cat and her room.
   Loaded after js/games.js and before js/main.js. main.js calls Alive.* in a few places.
   Everything she reads or hears comes from DATA.TOWN in js/data.js. Runs offline from file://. */
(function(){
'use strict';
const A={};window.Alive=A;
const D=()=>window.DATA,TOWN=()=>(window.DATA&&window.DATA.TOWN)||{};
const ET=()=>window.ET,ST=()=>(window.ET?window.ET.S():null);
const TEST=!!window.TEST,W=320,H=180,T=16,OW=40,OH=22,K='#2b2b2b';
const now=()=>performance.now()/1000;
const V34=()=>!!(window.View&&View.queue&&window.Actors);// the 3/4 view (js/core/view.js) is in

const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const $=id=>document.getElementById(id);
// Alive's own part of the saved game. main.js saves the whole S object, so this rides along.
function mem(){const S=ST();if(!S)return{};if(!S.alive||typeof S.alive!=='object')S.alive={};const m=S.alive;
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);['found','album','ms','decor','place','said','thanks','ff'].forEach(k=>{if(!obj(m[k]))m[k]={}});return m}
function save(){try{const S=ST();if(S)localStorage.setItem('englishtown.save.v1',JSON.stringify(S))}catch(e){}}
// January has 25 days now (levels/01-january.js); after the town's list of days runs out, its weather and posters start again from day 1.
const dayIx=()=>{const S=ST(),n=(TOWN().days||[]).length||12;return S?Math.max(0,(S.day||1)-1)%n:0};
const today=()=>(TOWN().days||[])[dayIx()]||{};
const knows=id=>{const S=ST();return !!(S&&S.known&&S.known[id])};

/* ================= words she knows (for lines from data) ================= */
// A line may use only words she has learned, plus a few glue words that already appear in the game's built-in lines.
const GLUE=new Set(['a','the','welcome','see','you','here','are','okay','very','good','nice','it','to','is','this','again','oh','morning','night','tomorrow','for','gift','now','look','listen','say','i','me','my','and','wow','yay','meow','hmm']);
function wordIndex(){if(A._wi)return A._wi;const ix={};const Wd=D().WORDS;for(const id in Wd){const t=Wd[id].t.toLowerCase();ix[t]=id}A._wi=ix;return ix}
function canSay(line){if(!line)return false;const ix=wordIndex(),Wd=D().WORDS;const s=String(line).toLowerCase().replace(/[’']/g,"'");
 // A line waits only for curriculum words that are things to order or colours; everyday words are always fine (Daniel, 15 Dec).
 for(const t of s.split(/[^a-zé]+/).filter(Boolean)){const id=ix[t]||ix[t.replace(/s$/,'')];if(id&&Wd[id]&&(Wd[id].thing||Wd[id].col)&&!knows(id))return false}return true}
A.canSay=canSay;
// {thing}: picks a word id from her known words that the data allows.
function fill(line,vars){return String(line).replace(/\{(\w+)\}/g,(m,k)=>vars&&vars[k]!=null?vars[k]:m)}
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;

/* ======================================================================
   1. SOUND. Music, ambience and soft effects, synthesised with Web Audio.
   ====================================================================== */
const AU={x:null};
function ac(){if(AU.x||TEST)return AU.x;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AU.x=new C()}catch(e){return null}buildAudio();return AU.x}
function noiseBuf(x,sec){const b=x.createBuffer(1,x.sampleRate*sec,x.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.04*w)/1.04;d[i]=w*.6+last*3}return b}
function impulse(x,sec,decay){const n=x.sampleRate*sec,b=x.createBuffer(2,n,x.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)}return b}
function buildAudio(){const x=AU.x;
 AU.master=x.createGain();AU.master.gain.value=0;const comp=x.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;AU.master.connect(comp);comp.connect(x.destination);
 AU.verb=x.createConvolver();AU.verb.buffer=impulse(x,2.4,3);const vg=x.createGain();vg.gain.value=.35;AU.verb.connect(vg);vg.connect(AU.master);
 AU.music=x.createGain();AU.music.gain.value=0;AU.mlp=x.createBiquadFilter();AU.mlp.type='lowpass';AU.mlp.frequency.value=5000;AU.music.connect(AU.mlp);AU.mlp.connect(AU.master);
 const ms=x.createGain();ms.gain.value=.5;AU.mlp.connect(ms);ms.connect(AU.verb);
 AU.amb=x.createGain();AU.amb.gain.value=0;AU.alp=x.createBiquadFilter();AU.alp.type='lowpass';AU.alp.frequency.value=12000;AU.amb.connect(AU.alp);AU.alp.connect(AU.master);
 AU.sfx=x.createGain();AU.sfx.gain.value=.9;AU.sfx.connect(AU.master);const ss=x.createGain();ss.gain.value=.4;AU.sfx.connect(ss);ss.connect(AU.verb);
 AU.noise=noiseBuf(x,3);
 // Steady beds: city hum, breeze, water, rain, café murmur. Each is a looping noise through a filter.
 const bed=(type,f,q)=>{const s=x.createBufferSource();s.buffer=AU.noise;s.loop=true;s.loopStart=rnd(0,1);const fl=x.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=x.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AU.amb);s.start(0,rnd(0,2.5));return{g,fl}};
 AU.hum=bed('lowpass',260);AU.breeze=bed('bandpass',1400,.4);AU.water=bed('bandpass',520,1.2);AU.rain=bed('highpass',900);AU.rain2=bed('lowpass',600);AU.murmur=bed('bandpass',380,2.2);
 AU.mus={next:0,bar:0,step:0,mode:'',deg:4};
 setInterval(schedule,90)}
// Turn the sound on at the first key or click (browsers block sound until then).
function wake(){const x=ac();if(x&&x.state==='suspended')x.resume()}
['keydown','pointerdown'].forEach(ev=>window.addEventListener(ev,wake,{capture:true}));
const mtof=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function tone(dest,f,t,o){o=o||{};const x=AU.x,os=x.createOscillator(),g=x.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
 if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+(o.glide||.1));if(o.det)os.detune.value=o.det;env(g,t,o.a||.005,o.v||.1,o.d||.3);os.connect(g);g.connect(dest);os.start(t);os.stop(t+(o.a||.005)+(o.d||.3)+.05);return os}
function noiseHit(dest,t,o){const x=AU.x,s=x.createBufferSource();s.buffer=AU.noise;const f=x.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+(o.d||.1));f.Q.value=o.q||1;const g=x.createGain();env(g,t,o.a||.003,o.v||.05,o.d||.06);s.connect(f);f.connect(g);g.connect(dest);s.start(t,rnd(0,2.5));s.stop(t+(o.a||.003)+(o.d||.06)+.05)}
// A soft bell or music-box note: a sine with a quiet overtone.
function bell(dest,f,t,v,d){tone(dest,f,t,{v:v||.06,d:d||1.2,a:.004});tone(dest,f*2.01,t,{v:(v||.06)*.25,d:(d||1.2)*.5,a:.004});tone(dest,f*3.98,t,{v:(v||.06)*.08,d:(d||1.2)*.25,a:.002})}
function pad(dest,f,t,len,v){const x=AU.x;[0,-7,7].forEach((det,i)=>{const os=x.createOscillator(),g=x.createGain();os.type=i?'sine':'triangle';os.frequency.value=f;os.detune.value=det;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(i?2:1),t+len*.35);g.gain.linearRampToValueAtTime(0,t+len*1.1);os.connect(g);g.connect(dest);os.start(t);os.stop(t+len*1.15)})}

// Music: a slow, soft loop that changes with the time of day and the weather.
const MUSIC={
 day:{bpm:74,chords:[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]],scale:[72,74,76,79,81,84,86,88],mel:.42},
 rain:{bpm:66,chords:[[45,52,60,64],[41,48,57,64],[48,55,64,67],[43,50,59,62]],scale:[69,72,74,76,79,81,84],mel:.3},
 eve:{bpm:62,chords:[[41,48,57,64],[43,50,59,62],[45,52,60,64],[40,47,55,62]],scale:[69,72,74,76,79,81],mel:.3},
 night:{bpm:54,chords:[[41,48,57,60],[48,55,60,64],[46,53,58,62],[48,55,60,67]],scale:[72,74,77,79,81,84],mel:.22},
 shop:{bpm:80,chords:[[50,57,60,65],[43,50,59,65],[48,55,64,71],[45,52,60,67]],scale:[74,76,77,79,81,84,86],mel:.35}};
function musicMode(){const S=ST(),G=ET()&&ET().G;if(!S||!G)return'day';if(S.phase==='asleep')return'night';if(A.night)return'night';
 if(G.scene!=='out'&&G.scene!=='home')return'shop';if(S.phase==='nap')return'eve';if(today().rain)return'rain';return'day'}
function schedule(){const x=AU.x;if(!x||x.state!=='running')return;const m=AU.mus,mode=musicMode(),P=MUSIC[mode];m.mode=mode;
 const beat=60/P.bpm;if(m.next<x.currentTime)m.next=x.currentTime+.1;
 while(m.next<x.currentTime+.4){const t=m.next,s=m.step%8,ch=P.chords[m.bar%P.chords.length];
  if(s===0){ch.forEach((n,i)=>pad(AU.music,mtof(n+12*(i?0:0)),t,beat*4,i?.018:.026));tone(AU.music,mtof(ch[0]-12),t,{v:.07,d:beat*2.6,a:.02})}
  if(s===4)tone(AU.music,mtof(ch[0]-12+(m.bar%2?7:0)),t,{v:.05,d:beat*2,a:.02});
  // a little music-box melody that wanders over the scale
  if(Math.random()<P.mel&&!(s===7&&Math.random()<.5)){m.deg=Math.max(0,Math.min(P.scale.length-1,m.deg+pick([-2,-1,-1,1,1,2,0])));const n=P.scale[m.deg];bell(AU.music,mtof(n),t,.035,beat*2.2)}
  if(mode==='night'&&s%2===0)bell(AU.music,mtof(ch[(s/2)%4]+24),t,.018,beat*3);
  m.step++;if(m.step%8===0)m.bar++;m.next+=beat/2}}

// Effects. kind: tap, ok, no, star, coin, door, bell, step, secret, meow, jingle, page, pop, sparkle, honk, splash, chirp, sit, dim
function sfx(kind,o){const x=ac();if(!x||x.state!=='running'||muted())return;const t=x.currentTime+.01,d=AU.sfx;o=o||{};
 switch(kind){
 case'tap':tone(d,1046,t,{v:.045,d:.07});tone(d,2093,t,{v:.012,d:.05});break;
 case'ok':bell(d,659,t,.07,.5);bell(d,988,t+.09,.07,.7);break;
 case'no':tone(d,330,t,{type:'triangle',v:.06,d:.18,to:262,glide:.15});tone(d,247,t+.13,{type:'triangle',v:.05,d:.25});break;
 case'star':[1047,1319,1568,2093].forEach((f,i)=>bell(d,f,t+i*.09,.06,1.3));break;
 case'coin':bell(d,1319,t,.05,.25);bell(d,1976,t+.06,.05,.4);break;
 case'door':noiseHit(d,t,{type:'lowpass',f:300,to:1400,v:.05,d:.28,q:.5});tone(d,110,t,{v:.06,d:.12,to:70});break;
 case'bell':bell(d,1568,t,.05,1.4);bell(d,2093,t+.12,.045,1.6);break;
 case'step':noiseHit(d,t,{f:o.wood?520:rnd(850,1250),v:o.wood?.05:.035,d:.045,q:1.4});break;
 case'secret':[0,2,4,7,9,12].forEach((n,i)=>bell(d,mtof(84+n),t+i*.05,.035,.6));break;
 case'sparkle':[0,4,7,12,16].forEach((n,i)=>bell(d,mtof(88+n),t+i*.04,.025,.5));break;
 case'meow':{const os=x.createOscillator(),f=x.createBiquadFilter(),g=x.createGain();os.type='sawtooth';os.frequency.setValueAtTime(o.f||520,t);os.frequency.linearRampToValueAtTime((o.f||520)*1.6,t+.12);os.frequency.linearRampToValueAtTime((o.f||520)*.95,t+.38);
  f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1800,t+.12);f.frequency.linearRampToValueAtTime(1100,t+.38);f.Q.value=4;env(g,t,.03,.05,.38);os.connect(f);f.connect(g);g.connect(d);os.start(t);os.stop(t+.5);break}
 case'jingle':for(let i=0;i<3;i++)tone(d,rnd(3200,4200),t+i*.045,{v:.018,d:.12});break;
 case'page':noiseHit(d,t,{type:'highpass',f:2500,v:.035,d:.12});break;
 case'pop':tone(d,520,t,{v:.05,d:.08,to:900,glide:.05});break;
 case'honk':tone(d,392,t,{type:'square',v:.018,d:.12});tone(d,392,t+.18,{type:'square',v:.018,d:.14});break;
 case'splash':noiseHit(d,t,{f:1800,to:600,v:.07,d:.25,q:.6});tone(d,rnd(900,1300),t+.05,{v:.03,d:.08,to:2200,glide:.06});break;
 case'chirp':{const n=2+(Math.random()*3|0),b=rnd(2600,3400);for(let i=0;i<n;i++)tone(d,b,t+i*.11,{v:.022*(o.v||1),d:.07,to:b*1.25,glide:.05});break}
 case'leaves':noiseHit(d,t,{f:3000,v:.04,d:.35,q:.4});break;
 case'sit':tone(d,196,t,{v:.05,d:.1,to:150});break;
 case'dim':[72,67,64,60].forEach((n,i)=>bell(d,mtof(n),t+i*.28,.04,1.6));break;
 case'clink':bell(d,rnd(2400,2900),t,.02,.25);break;
 case'cricket':for(let i=0;i<3;i++)tone(d,4300,t+i*.06,{v:.006,d:.04});break;
 case'drip':tone(d,rnd(1500,2600),t,{v:.012,d:.06,to:rnd(2600,3200),glide:.03});break;
 default:tone(d,660,t,{v:.04,d:.1})}}
A.sfx=sfx;
function iconBtn(icon,label,parent){const b=window.UI.el('button',label,'alive-ib',parent);if(window.Icons&&Icons.el){try{const i=Icons.el(icon,2);if(label)b.appendChild(document.createTextNode(' '));b.appendChild(i)}catch(e){b.textContent=(label?label+' ':'')+(icon==='back'?'<':'')}}else if(!label)b.textContent='<';b.setAttribute('aria-label',label||'Back');return b}
function hudNum(){const S=ST();if(!S)return;const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};set('co',S.coins);set('st',S.stars);set('hp',S.hp)}
const muted=()=>!!(window.Snd&&Snd.muted)||TEST;
// Keep the old beep names working, with softer sounds.
if(window.Snd){const oldBeep=Snd.beep;Snd.beep=function(kind){if(muted())return;if(ac())sfx(kind==='tap'?'tap':kind);else oldBeep&&oldBeep.call(Snd,kind)};
 const oldSay=Snd.say;Snd.say=function(){A.talking=(A.talking||0)+1;const p=Promise.resolve(oldSay.apply(Snd,arguments));A._lastSay=p;p.then(()=>{A.talking=Math.max(0,A.talking-1)});return p}}
// Volumes follow where she is and what is on screen. Called every frame.
function mixer(){const x=AU.x;if(!x)return;const t=x.currentTime,S=ST(),G=ET()&&ET().G;if(!S||!G)return;const r=.6;
 const UIo=window.UI&&UI.isOpen,out=G.scene==='out',home=G.scene==='home',rain=!!today().rain&&S.phase!=='asleep',eve=S.phase==='nap',night=S.phase==='asleep'||A.night;
 const vol=muted()?0:(A.vol==null?1:A.vol);AU.master.gain.setTargetAtTime(vol,t,.15);
 let mv=out?.55:home?.4:.35;if(UIo)mv*=.6;if(A.talking)mv*=.35;if(A.minigame)mv*=.4;AU.music.gain.setTargetAtTime(mv,t,r);
 AU.mlp.frequency.setTargetAtTime(out?5200:night?1600:2600,t,r);
 AU.amb.gain.setTargetAtTime(A.talking?.5:1,t,r);AU.alp.frequency.setTargetAtTime(out?12000:700,t,r);
 const P=ET().P,nearWater=out?Math.max(0,1-Math.max(0,P.y-40)/90):0,nearPond=out?Math.max(0,1-Math.hypot(P.x-29*T,P.y-17.5*T)/70):0;
 AU.hum.g.gain.setTargetAtTime(out?(night?.02:.05):.02,t,r);AU.breeze.g.gain.setTargetAtTime(out?(eve?.02:.012)+.01*Math.sin(t*.13):0,t,r);
 AU.water.g.gain.setTargetAtTime(out?.004+.05*nearWater+.03*nearPond:0,t,r);AU.water.fl.frequency.setTargetAtTime(480+90*Math.sin(t*.7),t,.3);
 AU.rain.g.gain.setTargetAtTime(rain?(out?.06:.03):0,t,1.2);AU.rain2.g.gain.setTargetAtTime(rain?(out?.05:.04):0,t,1.2);
 AU.murmur.g.gain.setTargetAtTime(G.scene==='cafe'?.035:G.scene==='mart'?.015:0,t,r)}
// Birds by day, crickets in the evening, drips in the rain, cups in the café.
let nextBird=0,nextCrick=0,nextDrip=0,nextClink=0;
function ambientEvents(){const x=AU.x;if(!x||x.state!=='running'||muted())return;const S=ST(),G=ET().G,t=now(),out=G.scene==='out',rain=!!today().rain;
 if(out&&!rain&&S.phase==='tasks'&&t>nextBird){nextBird=t+rnd(3,9);sfx('chirp',{v:rnd(.5,1)})}
 if((S.phase==='nap'||S.phase==='asleep')&&(out||G.scene==='home')&&t>nextCrick){nextCrick=t+rnd(.6,2.5);sfx('cricket')}
 if(rain&&t>nextDrip){nextDrip=t+rnd(.15,.9);sfx('drip')}
 if(G.scene==='cafe'&&t>nextClink){nextClink=t+rnd(3,8);sfx('clink')}}

/* ======================================================================
   Overlay layer over the canvas: bubbles, key hints, small labels.
   ====================================================================== */
let layer=null;
function getLayer(){if(layer&&layer.isConnected)return layer;const st=$('stage');if(!st)return null;layer=document.createElement('div');layer.className='alive-layer';layer.setAttribute('aria-hidden','true');
 const cv=$('cv');if(cv&&cv.nextSibling)st.insertBefore(layer,cv.nextSibling);else st.appendChild(layer);return layer}
function cam(){if(window.View&&View.cam)return[View.cam[0],View.cam[1]];const G=ET().G,P=ET().P;return G.scene==='out'?[Math.max(0,Math.min(OWn()*T-View.UW,P.x-View.UW/2))|0,Math.max(0,Math.min(OHn()*T-View.UH,P.y-View.UH/2))|0]:[0,0]}
// A floating label in world coordinates. Returns the element so it can be moved or removed.
function tag(cls,text){const L=getLayer();if(!L)return null;const e=document.createElement('div');e.className='alive-tag '+(cls||'');if(text!=null)e.textContent=text;L.appendChild(e);return e}
function placeTag(e,wx,wy){if(!e)return;placeTag0(e,wx,wy);keepIn(e)}
// A word or bubble near the edge of the picture stays whole on screen (QA, 16 Dec: "Look! The stre..." was cut off at the
// right edge of a phone). The tag is centred on its x (translate -50%), so its centre keeps half its width from each side.
function keepIn(e){const L=e.parentNode,lw=L&&L.clientWidth,w=e.offsetWidth;if(!lw||!w)return;const x=e.offsetLeft;// offsetLeft is the unshifted left
 const lo=w/2+4,hi=lw-w/2-4;if(hi<lo)return;const c=Math.min(hi,Math.max(lo,x));if(c!==x)e.style.left=c+'px'}
function placeTag0(e,wx,wy){if(window.View&&View.toScreen&&V34()){const[sx,sy]=View.toScreen(wx,wy),cv=$('cv');
  // the canvas may be cropped and moved inside the stage (phone), so place by its real box
  if(cv&&cv.offsetWidth){e.style.left=(cv.offsetLeft+sx/View.W*cv.offsetWidth)+'px';e.style.top=(cv.offsetTop+sy/View.H*cv.offsetHeight)+'px'}else{e.style.left=(sx/View.W*100)+'%';e.style.top=(sy/View.H*100)+'%'}return}const[cx,cy]=cam();e.style.left=((wx-cx)/View.UW*100)+'%';e.style.top=((wy-cy)/View.UH*100)+'%'}
// A short-lived word that pops up over something she poked.
// No emoji on screen (text check, 17 Dec: the town's "New!" toast showed a lantern emoji, the pop-ups waving hands):
// a pic becomes the matching pixel icon (ui/icons.js), or a small star when there is none.
const PIC_ICON={'👋':'person','🙋':'person','👪':'person','🚶':'person','😊':'heart','❤️':'heart','💗':'heart','☀️':'sun','📱':'phone','🏦':'shop','🧥':'bag','✨':'star'};
function picIcon(pic){if(!window.Icons)return null;const p=document.createElement('span');p.className='alive-pic alive-ic';p.appendChild(Icons.el(PIC_ICON[pic]||'star',1.5));return p}
function popWord(text,wx,wy,pic,col,wid){const e=tag('alive-pop',null);if(!e)return;if(col){const q=document.createElement('span');q.className='alive-sw';q.style.background=col;e.appendChild(q)}if(wid&&window.UI&&UI.pic){const p=document.createElement('span');p.className='alive-pic alive-card';UI.pic(wid,true,p);e.appendChild(p);pic=''}if(pic){const p=picIcon(pic);if(p)e.appendChild(p)}
 const s=document.createElement('span');s.textContent=text;e.appendChild(s);const born=now(),scene=ET().G.scene;
 pops.push({e,wx,wy,born,scene,life:2.4})}
const pops=[];A.pop=(t,x,y)=>popWord(t,x,y);// for checks
function updatePops(){const t=now(),sc=ET().G.scene;for(let i=pops.length-1;i>=0;i--){const p=pops[i],a=t-p.born;if(a>p.life||sc!==p.scene){p.e.remove();pops.splice(i,1);continue}
 placeTag(p.e,p.wx,p.wy-a*6);p.e.style.opacity=a>p.life-.4?String((p.life-a)/.4):'1'}}

/* ======================================================================
   9. First five minutes: W A S D key caps over her until she walks.
   ====================================================================== */
let walkHint=null;
A.walkHint=function(){const m=mem();if(m.walked||window.PHONE)return;// the phone has its own joystick hint
 walkHint={start:null}};
function updateWalkHint(){const P=ET().P,G=ET().G;if(!walkHint)return;if(!walkHint.el){walkHint.el=tag('alive-keys',null);if(!walkHint.el)return;
  const top=document.createElement('div'),bot=document.createElement('div');top.className=bot.className='alive-krow';
  const k=(r,l)=>{const e=document.createElement('span');e.className='et-key alive-key';e.textContent=l;r.appendChild(e);return e};k(top,'W');['A','S','D'].forEach(l=>k(bot,l));walkHint.el.append(top,bot);walkHint.x=P.x;walkHint.y=P.y}
 const moved=Math.hypot(P.x-walkHint.x,P.y-walkHint.y);const hide=window.UI&&UI.isOpen||ET().G.busy;walkHint.el.style.display=hide?'none':'';
 placeTag(walkHint.el,P.x,P.y-(V34()?48:30)); /* above her head: at 30 the 3/4 view's taller sprite had the keys over her face */if(moved>40){walkHint.el.classList.add('gone');const e=walkHint.el;setTimeout(()=>e.remove(),500);walkHint=null;mem().walked=1;save();sfx('sparkle')}}

/* ======================================================================
   10. Fewer key presses: short spoken lines move on when the voice ends.
   ====================================================================== */
function shortLine(name,text){if(TOWN().autoNext===false)return false;text=String(text||'');if(!text)return false;
 if(/^(MORNING TEST|JANUARY|SETTINGS)/i.test(name||''))return false;
 return text.split(/\s+/).length<=5}
if(window.UI&&UI.say&&!TEST){const oldUISay=UI.say;UI.say=function(name,text,voice,pic){A._lastSay=null;const p=oldUISay.apply(UI,arguments);const voiceP=A._lastSay||Promise.resolve();
  if(!shortLine(name,text))return p;const tok={};A._sayTok=tok;const t0=now(),stars=/[★☆]/.test(text);
  const minShow=stars?2.4:1.6,quiet=muted()||!A._lastSay;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  Promise.all([voiceP,wait(quiet?1400+String(text).length*45:0)]).then(()=>wait(Math.max(650,(minShow-(now()-t0))*1000))).then(()=>{
   if(A._sayTok!==tok||!UI.isOpen||!UI.onKey)return;A.autoNexts=(A.autoNexts||0)+1;UI.onKey('e')});
  p.then(()=>{if(A._sayTok===tok)A._sayTok=null});return p}}

/* ======================================================================
   Drawing helpers (same pixel look as main.js)
   ====================================================================== */
let c=null;
const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w,h)};
function spr(m,x,y,p,flip){x|=0;y|=0;for(let j=0;j<m.length;j++){const r=m[j];for(let i=0;i<r.length;i++){const col=p[r[i]];if(col){c.fillStyle=col;c.fillRect(flip?x+r.length-1-i:x+i,y+j,1,1)}}}}
// Draw something at a map point. In the 3/4 view it is sorted by feet (footY) with trees, people and furniture.
function at(footY,fn){if(V34()){View.queue(footY,cc=>{const old=c;c=cc;try{fn(cc)}finally{c=old}})}else fn(c)}
// A small code sprite scaled up (the 3/4 view draws people about 4 times bigger than the old ones). Feet at (ux,uy).
function sprBig(m,ux,uy,p,flip,scale){if(!V34())return spr(m,ux-(m[0].length>>1),uy-m.length,p,flip);View.at(c,ux,uy);const k=scale||4;c.save();c.scale(k,k);spr(m,-(m[0].length>>1),-m.length,p,flip);c.restore();View.world(c)}
function emoji(ch,x,y,size){c.save();c.font=(size||10)+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,x,y);c.restore()}

/* ---------- sprites ---------- */
// town cat, orange, sitting (o = fur, d = stripes)
const TCAT=[".k...k.....","kok.kok....","kooooook...","koeoeoko...","koopooko..k",".kooook..kok","koddoook.kok","koooodokkok.","koddoooook..",".kkkkkkkk..."];
const TCAT_SLEEP=["..........","..k.k.....",".kokok....","kooookkkk.","koooooooodk","kodooddoook",".kkkkkkkkk."];
// companion cat, white with a red collar and a gold bell
const CAT=[".k.....k.","kpk...kpk","kwwkkkwwk","kwwwwwwwk","kwewwwewk","kwwwpwwwk",".krrgrrk.","kwwwwwwwk","kwwwwwwwk",".kwkkkwk.",".kk...kk."];
const CAT_B=[".k.....k.","kpk...kpk","kwwkkkwwk","kwwwwwwwk","kwewwwewk","kwwwpwwwk",".krrgrrk.","kwwwwwwwk","kwwwwwwwk",".kwk.kwk.","..kk.kk.."];
const CAT_SIT=[".k.....k.","kpk...kpk","kwwkkkwwk","kwwwwwwwk","kwewwwewk","kwwwpwwwk",".krrgrrk.","kwwwwwwwkk","kwwwwwwwkwk","kwwwwwwwkk",".kkkkkkk."];
const CAT_HAPPY=[".k.....k.","kpk...kpk","kwwkkkwwk","kwwwwwwwk","kwkwwwkwk","kwwwpwwwk",".krrgrrk.","kwwwwwwwk","kwwwwwwwk",".kwkkkwk.",".kk...kk."];
const CATPAL={k:K,w:'#fbfbf7',p:'#f2a7b8',e:'#2a1a12',r:'#c62a2f',g:'#f2c230',o:'#f0a040',d:'#c8741e'};
// people (same frame as main.js: 10 by 14)
const PERSON=["..kkkkkk..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","kssssssssk",".kssppssk.",".kpppppppk","kppppppppk","ksppppppsk",".kbbbbbbk.",".kbbkkbbk.",".kbk..kbk.",".kkk..kkk."];
const PERSON_B=["..kkkkkk..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","kssssssssk",".kssppssk.",".kpppppppk","kppppppppk","ksppppppsk",".kbbbbbbk.",".kbbkkbbk.","..kbk.kbk.","..kkk.kkk."];
const KID=["..kkkkk..",".khhhhhk.","khssssshk","kskssskSk","ksssssssk",".kppppk..","kpppppppk","kspppppsk",".kbbbbbk.",".kbk.kbk."];
const SITTER=["..kkkkkk..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","kssssssssk",".kssppssk.",".kpppppppk","kppppppppk","ksppppppsk","kbbbbbbbbk","kbbbbbbbbk",".kk....kk."];

/* ======================================================================
   2. Feel: dust, door fade, steam, sign flicker, water shine, flying stars.
   ====================================================================== */
const parts=[];
function puff(x,y,n,col){for(let i=0;i<(n||2);i++)parts.push({x:x+rnd(-3,3),y:y+rnd(-1,1),vx:rnd(-8,8),vy:rnd(-10,-3),life:rnd(.3,.5),age:0,col:col||'rgba(235,228,215,0.9)',s:rnd(1,2.2)|0||1})}
function heart(x,y){parts.push({x,y,vx:rnd(-4,4),vy:-14,life:1.1,age:0,heart:1})}
function sparkleAt(x,y,n){for(let i=0;i<(n||8);i++){const a=Math.PI*2*i/(n||8);parts.push({x,y,vx:Math.cos(a)*rnd(15,30),vy:Math.sin(a)*rnd(15,30),life:.6,age:0,col:'#ffd43b',s:1})}}
function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>p.life){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.heart?0:6*dt;
 const a=1-p.age/p.life;c.globalAlpha=Math.max(0,a);if(p.heart){R(p.x-2,p.y-1,2,2,'#e84a5f');R(p.x+1,p.y-1,2,2,'#e84a5f');R(p.x-2,p.y,5,2,'#e84a5f');R(p.x-1,p.y+2,3,1,'#e84a5f');R(p.x,p.y+3,1,1,'#e84a5f')}
 else R(p.x,p.y,p.s,p.s,p.col);c.globalAlpha=1}}
function steam(x,y,t,n){for(let i=0;i<(n||3);i++){const ph=(t*.55+i/(n||3))%1,yy=y-ph*12,xx=x+Math.sin(t*2+i*2+ph*5)*1.6;c.globalAlpha=(1-ph)*.65;R(xx,yy,1,2,'#ffffff');c.globalAlpha=1}}
let fade=0;
// Stars and coins fly up to the counters when she earns them.
function flyTo(targetId,ch,n,from){const tg=$(targetId);const st=$('stage');if(!tg||!st)return;const tr=tg.getBoundingClientRect(),sr=st.getBoundingClientRect();
 for(let i=0;i<Math.min(n,6);i++){const e=document.createElement('div');e.className='alive-fly';e.textContent=ch;document.body.appendChild(e);
  const x0=(from?from[0]:sr.left+sr.width/2)+rnd(-30,30),y0=(from?from[1]:sr.top+sr.height*.45)+rnd(-20,20);e.style.left=x0+'px';e.style.top=y0+'px';
  setTimeout(()=>{e.style.transform='translate('+(tr.left+tr.width/2-x0)+'px,'+(tr.top+tr.height/2-y0)+'px) scale(.6)';e.style.opacity='.2'},30+i*110);
  setTimeout(()=>{e.remove();tg.classList.remove('alive-bump');void tg.offsetWidth;tg.classList.add('alive-bump')},950+i*110)}}
function floatText(targetId,text){const tg=$(targetId),st=$('stage');if(!tg||!st)return;const hud=tg.closest('.hud')||tg,r=tg.getBoundingClientRect(),hr=hud.getBoundingClientRect(),sr=st.getBoundingClientRect(),e=document.createElement('div');e.className='alive-plus';e.textContent=text;e.style.left=(r.left+r.width/2-sr.left)+'px';e.style.top=(hr.bottom-sr.top+4)+'px';st.appendChild(e);setTimeout(()=>e.remove(),1400)}

/* ======================================================================
   World details drawn every frame.
   ====================================================================== */
const BLD=()=>ET().B;
function bld(id){return BLD().find(b=>b.id===id)}
// 7. One small new thing every day: the town cat moves, a new poster, a new thing in the café window.
// Positions for the place she is in. A place file sets Town.alive = {lamps, benches, board, flowers, secrets,
// walkers, cats, fountain} (tiles) and Town.OW/OH; without Town.alive the old 40x22 street's numbers below are used.
// With Town.alive, a missing field means that place has none of it.
const PL=()=>window.Town&&Town.alive;
const pl=(k,def)=>{const a=PL();return a?(a[k]||(Array.isArray(def)?[]:null)):def};
const OWn=()=>(window.Town&&Town.OW)||OW,OHn=()=>(window.Town&&Town.OH)||OH;
const BOARD={tx:22,ty:9};
function board(){const b=pl('board',[BOARD.tx,BOARD.ty]);return b&&{tx:b[0],ty:b[1]}}
function drawDaily(t){const d=today(),m=mem();
 // notice board with today's poster
 {const BD=board();if(BD)at(BD.ty*T+18,()=>{View&&V34()&&View.world(c);const bx=BD.tx*T+1,by=BD.ty*T-2;R(bx+2,by+12,2,8,'#7a4a24');R(bx+11,by+12,2,8,'#7a4a24');R(bx,by,15,14,K);R(bx+1,by+1,13,12,'#c08a4e');
 // today's plan pinned up: three paper notes with red pins and lines of writing (no picture on it: the poster word's emoji
 // looked like an eye painting on a stand, Daniel, 18 Dec; the plan itself opens with E, boardScreen)
 [[2,2,6,5,'#fdf8ec'],[8,3,5,4,'#fff3c4'],[3,8,5,4,'#e8f4fb']].forEach(([x,y,w,h,col])=>{R(bx+x,by+y,w,h,col);R(bx+x+1,by+y+2,w-2,1,'#b8ae9e');if(h>4)R(bx+x+1,by+y+3,w-3,1,'#b8ae9e');R(bx+x+(w>>1),by+y,1,1,'#d2483c')});
 R(bx+9,by+8,4,3,'#fdf8ec');R(bx+9,by+9,3,1,'#b8ae9e')})}
 // café window: today's special
 const cf=bld('cafe');if(cf&&d.window&&!V34()){const w=D().WORDS[d.window];if(w){const X=cf.x*T+65,Y=cf.y*T+33;R(X+3,Y+12,16,2,'#c08a4e');if(w.col)R(X+7,Y+5,8,7,w.col);else emoji(w.p,X+11,Y+8,11)}}
 // steam from the café cup in the window
 if(cf&&!V34())steam(cf.x*T+19,cf.y*T+39,t,3);
 // the town cat
 const cs=catSpot(d);if(cs&&V34()){const poked=A.catPoke&&t-A.catPoke<1.2,ux=cs[0]*T+8,uy=cs[1]*T+14,sleep=cs[2]==='sleep'&&!poked;at(uy,()=>{const hop=poked?Math.abs(Math.sin((t-A.catPoke)*9))*4:0;const me=ET().P,near=me&&Math.abs(me.x-ux)<70&&Math.abs(me.y-uy)<50;townCat(ux,uy-hop,sleep,t,sleep?null:near&&Math.abs(me.x-ux)>6?(me.x<ux?'left':'right'):cs[2]==='right'?'right':((t+(ST().day||1)*1.3)%9<2.2?((ST().day||1)%2?'left':'right'):null));if(sleep&&Math.floor(t)%3!==2)popZ(ux,uy,t)})}
 else if(cs){const x=cs[0]*T+3,y=cs[1]*T+2;const poked=A.catPoke&&t-A.catPoke<1.2;
  if(cs[2]==='sleep'&&!poked){spr(TCAT_SLEEP,x,y+5,CATPAL);if(Math.floor(t)%3===0){c.globalAlpha=.8;R(x+10,y-1-(t%1)*3,3,1,'#fff');R(x+12,y-3-(t%1)*3,1,1,'#fff');c.globalAlpha=1}}
  else{const hop=poked?Math.abs(Math.sin((t-A.catPoke)*9))*3:0;spr(TCAT,x,y-hop,CATPAL,cs[2]==='right');if(!poked&&Math.floor(t*1.3)%6===0)R(x+(cs[2]==='right'?6:3),y+3,3,1,'#c8741e')}}}

// Lights, signs and water.
function drawFixtures(t){const S=ST(),dark=S.phase==='nap'||S.phase==='asleep'||today().rain;
 if(V34()&&window.Props){A.lights=[];for(const[lx,ly]of pl('lamps',LAMPS)){Props.place(c,{p:'street-lamp',x:lx,y:ly},t);if(dark)A.lights.push([lx*T+8,ly*T-20,22])}View.world(c);return}
 // water shine on the harbour
 for(let i=0;i<14;i++){const x=((i*53+t*(6+i%3*3))%(OWn()*T)),y=4+(i*7)%22;c.globalAlpha=.5+.4*Math.sin(t*2+i);R(x,y,3+(i%3),1,'#e6f4ff');c.globalAlpha=1}
 // Lumi's sign glows pink, and flickers now and then
 const lu=bld('lumi');if(lu){const X=lu.x*T,Y=lu.y*T,w=lu.w*T,fl=Math.sin(t*23)>.96||((t%9)>8.6&&Math.sin(t*40)>0);
  c.globalAlpha=fl?.15:(.35+.1*Math.sin(t*2));R(X+4,Y+2,w-8,1,'#ff8fc7');R(X+4,Y+15,w-8,1,'#ff8fc7');R(X+4,Y+2,1,14,'#ff8fc7');R(X+w-5,Y+2,1,14,'#ff8fc7');c.globalAlpha=1}
 // hotel and shop windows light up in the evening, in the rain and at night
 A.lights=[];if(dark){const a=S.phase==='asleep'?.85:.55;c.globalAlpha=a;
  const ho=bld('hotel');if(ho){const X=ho.x*T,Y=ho.y*T,w=ho.w*T,dx=ho.dx*T;for(const j of[24,40])for(let i=8;i<w-12;i+=14){if(Math.abs(X+i+4-(dx+8))<14&&j>30)continue;R(X+i+1,Y+j+1,6,7,'#ffd76a')}}
  const cf=bld('cafe');if(cf){R(cf.x*T+8,cf.y*T+33,24,20,'#ffd28a');R(cf.x*T+65,cf.y*T+33,22,20,'#ffd28a')}
  const cl=bld('clinic');if(cl)R(cl.x*T+67,cl.y*T+31,20,20,'#fff2c4');
  const hm=bld('home');if(hm){const X=hm.x*T,w=hm.w*T;for(const i of[8,w-28])R(X+i+6,hm.y*T+29,8,18,'#ffd28a')}
  c.globalAlpha=1}
 // street lamps (glow when it is dark)
 for(const[lx,ly]of pl('lamps',LAMPS)){const X=lx*T+7,Y=ly*T-6;R(X,Y,2,16,'#3a3f4b');R(X-2,Y-3,6,3,'#3a3f4b');R(X-1,Y,4,2,dark?'#ffe9a8':'#cfd6e0');
  if(dark)A.lights.push([X+1,Y+2,16])}}
const LAMPS=[[10,10],[19,13],[31,10],[2,13]];

/* ======================================================================
   8. Curiosity secrets: things that answer when she pokes them.
   ====================================================================== */
// Each secret: id, where (tile x, y, radius in pixels), the word it says, and its little animation.
function catSpot(d){const a=PL();if(!a)return d.cat;const cs=a.cats||[];return cs.length?cs[((ST().day||1)-1)%cs.length]:null}
function secrets(){return pl('secrets',TOWN().secrets||[])}
function pokeSecret(s){if(s.id==='board'&&V34()&&window.UI){const e=ET();A.poke={id:s.id,t:now()};sfx('page');const first=!mem().found.board;if(first){mem().found.board=1;save()}e.run(boardScreen);return}
const m=mem(),first=!m.found[s.id];const x=s.x*T+8,y=s.y*T+4;A.poke={id:s.id,t:now()};
 if(s.sound)sfx(s.sound);if(s.id==='cat'){A.catPoke=now();sfx('meow');heart(x,y-6)}
 const wid=s.id==='board'?today().poster:s.word,w=wid&&D().WORDS[wid];const line=s.say||(w?w.t:'');
 if(line){setTimeout(()=>window.Snd&&Snd.say(line),s.sound?250:0);popWord(line,x,y-6,s.pic||'',w&&w.col,!s.pic&&w&&!w.col?wid:null)}
 if(s.id==='bench')sfx('sit');
 if(first){m.found[s.id]=1;const S=ST();S.coins+=1;hudNum();save();setTimeout(()=>{sfx('secret');sparkleAt(x,y,10);const n=Object.keys(m.found).length,tot=secrets().length;popWord('✨ '+n+' / '+tot,x,y-20)},500)}}
function nearSecret(){const P=ET().P,d=today();let best=null,bd=1e9;
 for(const s of secrets()){let sx=s.x,sy=s.y;if(s.id==='cat'){const cs=catSpot(d);if(!cs)continue;sx=cs[0];sy=cs[1]}
  if(s.id==='board'&&!d.poster&&!V34())continue;if(s.needsMs&&!mem().ms[s.needsMs])continue;
  if(s.row!=null){if(Math.abs(P.y-(s.row*T+12))<10){return Object.assign({},s,{x:P.x/T-.5,y:s.row})}continue}
  const dd=Math.hypot(P.x-(sx*T+8),P.y-(sy*T+12));if(dd<(s.r||20)&&dd<bd){bd=dd;best=Object.assign({},s,{x:sx,y:sy})}}return best}
function drawPokes(t){const p=A.poke;if(!p)return;const a=t-p.t;if(a>1.5){A.poke=null;return}const s=secrets().find(s=>s.id===p.id);if(!s)return;
 if(s.id==='tree'||s.anim==='shake'){}// trees are drawn by main.js; leaves fly instead
 if(s.anim==='leaves'&&a<.05)for(let i=0;i<6;i++)parts.push({x:s.x*T+8+rnd(-6,6),y:s.y*T+rnd(-2,6),vx:rnd(-10,10),vy:rnd(-6,4),life:1,age:0,col:pick(['#4caf50','#2f7d32','#8bc34a']),s:2});
 if(s.anim==='splash'&&a<.05){for(let i=0;i<10;i++)parts.push({x:A.lastPokeX||s.x*T+8,y:(s.row!=null?s.row*T-6:s.y*T+6),vx:rnd(-14,14),vy:rnd(-30,-14),life:.7,age:0,col:'#bfe4fa',s:1})}
 if(s.anim==='fish'){const x=(A.lastPokeX||s.x*T+8),y=(s.row!=null?s.row*T-10:s.y*T)-Math.sin(Math.min(1,a/.9)*Math.PI)*14;if(a<.9){R(x-3,y,6,3,'#f28c28');R(x+3,y-1,2,5,'#f28c28');R(x-2,y+1,1,1,K)}}
 if(s.anim==='lights'&&Math.floor(a*6)%2===0){R(s.x*T+1,s.y*T+12,3,2,'#fff7b0');R(s.x*T+25,s.y*T+12,3,2,'#fff7b0')}
 if(s.anim==='bird'&&a<1.4){const x=s.x*T+8+a*40,y=s.y*T-a*30;R(x,y,3,1,K);R(x+1,y+(Math.floor(a*10)%2?-1:1),1,1,K)}}
// flowers and bench in the park (part of the street from the start)
function drawPark(t){const ms=mem().ms;if(V34()&&window.Props){for(const b of pl('benches',[BENCH]))Props.place(c,{p:'bench',x:b[0],y:b[1]},t);View.world(c)}
 // 3/4 view: the flower beds are the flowers prop picture, like the rest of the street
 if(V34()&&window.Props&&Props.defs.flowers){for(const[fx,fy]of pl('flowers',FLOWERS))Props.place(c,{p:'flowers',x:fx,y:fy},t);View.world(c)}
 else for(const[fx,fy,col]of pl('flowers',FLOWERS)){const X=fx*T,Y=fy*T,sw=Math.sin(t*2+fx)*.6;for(let i=0;i<3;i++){R(X+3+i*4+sw,Y+6+(i%2)*3,1,4,'#2f7d32');R(X+2+i*4+sw,Y+4+(i%2)*3,3,3,col);R(X+3+i*4+sw,Y+5+(i%2)*3,1,1,'#fff7b0')}}
 const b=BENCH;if(!V34()&&!PL()){R(b[0]*T,b[1]*T+6,28,3,'#a0522d');R(b[0]*T,b[1]*T+2,28,2,'#7a4a24');R(b[0]*T+2,b[1]*T+9,2,4,K);R(b[0]*T+24,b[1]*T+9,2,4,K)}}
const FLOWERS=[[23,20,'#ffd43b'],[33,16,'#e03a2a'],[27,20,'#ffd43b']],BENCH=[25,16];

/* ======================================================================
   11. Evening light and rainy days
   ====================================================================== */
const drops=[];for(let i=0;i<90;i++)drops.push({x:Math.random()*View.UW,y:Math.random()*View.UH,v:rnd(150,220),l:rnd(4,7)});
function drawWeatherTop(dt,t){const S=ST(),G=ET().G,out=G.scene==='out',rain=!!today().rain&&S.phase!=='asleep',night=S.phase==='asleep'||A.night,eve=S.phase==='nap';
 // core/light.js (the street thread's) does the day, evening, night and rain grade and the lamp and window light when it is there
 const own=!window.Light;
 if(own&&(out||G.scene==='home')){
  if(night){c.globalCompositeOperation='multiply';c.fillStyle=G.scene==='home'?(A.lampOn?'#8a86a8':'#4a4f7a'):'#4b5590';c.fillRect(0,0,View.UW,View.UH);c.globalCompositeOperation='source-over'}
  else if(eve&&out){c.globalCompositeOperation='multiply';c.fillStyle='#ffd0a0';c.fillRect(0,0,View.UW,View.UH);c.globalCompositeOperation='source-over';
   const g=c.createLinearGradient(0,0,0,View.UH);g.addColorStop(0,'rgba(255,150,90,0.22)');g.addColorStop(1,'rgba(255,150,90,0)');c.fillStyle=g;c.fillRect(0,0,View.UW,View.UH)}
  else if(rain&&out){c.globalCompositeOperation='multiply';c.fillStyle='#b8c4d4';c.fillRect(0,0,View.UW,View.UH);c.globalCompositeOperation='source-over'}}
 if(own&&out&&A.lights&&A.lights.length&&(night||eve||rain)){const[cx,cy]=cam();c.globalCompositeOperation='lighter';for(const[x,y,rr]of A.lights){const g=c.createRadialGradient(x-cx,y-cy,1,x-cx,y-cy,rr);g.addColorStop(0,'rgba(255,214,120,0.55)');g.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=g;c.fillRect(x-cx-rr,y-cy-rr,rr*2,rr*2)}c.globalCompositeOperation='source-over'}
 if(rain&&out){c.strokeStyle='rgba(210,228,255,0.55)';c.lineWidth=1;c.beginPath();for(const d of drops){d.y+=d.v*dt;d.x-=d.v*dt*.18;if(d.y>View.UH){d.y=-8;d.x=Math.random()*View.UW*1.2}if(d.x<-10)d.x+=View.UW+20;c.moveTo(d.x|0,d.y|0);c.lineTo((d.x+d.l*.18)|0,(d.y-d.l)|0)}c.stroke()}
 if(night&&out){for(let i=0;i<10;i++){const x=(i*37)%View.UW,y=(i*13)%30+2;c.globalAlpha=.5+.5*Math.sin(t*2+i*3);R(x,y,1,1,'#fff');c.globalAlpha=1}}}
// splashes on the ground and rain on room windows (world space)
function drawRainWorld(t){const S=ST(),G=ET().G;if(!today().rain||S.phase==='asleep')return;if(V34()&&G.scene!=='out')return;
 if(G.scene==='out'){const[cx,cy]=cam();for(let i=0;i<10;i++){const ph=(t*1.7+i*.37)%1,x=cx+((i*71+Math.floor(t*1.7+i*.37)*53)%View.UW),y=cy+((i*43+Math.floor(t*1.7+i*.37)*29)%View.UH);c.globalAlpha=1-ph;R(x-ph*3,y,1+ph*6,1,'#dbe8ff');c.globalAlpha=1}
  // puddles
  for(const[px,py]of[[7,13],[24,10],[16,20],[34,13]]){c.globalAlpha=.55;R(px*T+2,py*T+8,13,4,'#8fa6c4');R(px*T+4,py*T+7,9,1,'#8fa6c4');c.globalAlpha=.8;R(px*T+5+Math.sin(t*3+px)*2,py*T+9,3,1,'#dbe8ff');c.globalAlpha=1}}
 else{const wins=G.scene==='home'?[[122,10,52,26]]:[[274,14,32,22]];if(G.scene==='cafe')wins.push([234,12,24,26]);
  for(const[x,y,w,h]of wins){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();R(x,y,w,h,'rgba(80,100,140,0.35)');c.strokeStyle='rgba(230,240,255,0.7)';c.beginPath();
   for(let i=0;i<8;i++){const xx=x+(i*7+t*20)%w,yy=y+((i*11+t*90)%(h+8))-6;c.moveTo(xx,yy);c.lineTo(xx-1,yy+4)}c.stroke();c.restore()}}}

/* ======================================================================
   12. The nap ritual: the lamp goes off, a diary page, then sleep.
   ====================================================================== */
A.dim=function(){return new Promise(res=>{const st=$('stage');sfx('dim');A.lampOn=true;A.night=true;A.dimming=now();
  setTimeout(()=>{st&&st.classList.add('alive-diary');A.lampOn=false;setTimeout(()=>{diaryExtras();},0);res()},TEST?10:1300)})};
A.undim=function(){const st=$('stage');st&&st.classList.remove('alive-diary');A.night=false};
function diaryExtras(){/* stickers come with the album (item 4) */if(A.diaryStickers)A.diaryStickers()}
function drawNightHome(t){/* the 3/4 room has its own lamp, window and bed; night comes from the tint in drawTop */}

/* ======================================================================
   The frame hooks called from main.js
   ====================================================================== */
let lastT=0,prevScene=null,prevStars=null,prevCoins=null,prevLost=null,lastStep=0,lastPX=0,lastPY=0;
// Inside the camera transform, after the town or room and before her.
A.drawWorld=function(ctx,scene){c=ctx;const t=now(),dt=Math.min(.05,t-(lastT||t));lastT=t;const e=ET();if(!e)return;const S=e.S(),P=e.P,G=e.G;mem();
 try{
 // what changed since the last frame
 if(prevScene!==null&&prevScene!==scene){fade=1;sfx('door');if(scene!=='out'&&scene!=='home')sfx('bell');onScene(scene,prevScene)}prevScene=scene;
 if(prevStars!==null&&S.stars>prevStars){A.pendStars=(A.pendStars||0)+S.stars-prevStars;A.onGood&&A.onGood()}prevStars=S.stars;
 if(prevCoins!==null&&S.coins>prevCoins){A.pendCoins=(A.pendCoins||0)+S.coins-prevCoins;sfx('coin');hudNum()}prevCoins=S.coins;
 // the counters are hidden behind full screens, so wait until the screen closes
 const bx=$('box'),full=window.UI&&UI.isOpen&&bx&&bx.classList.contains('full');if(!full){if(A.pendStars){flyTo('st','⭐',A.pendStars);A.pendStars=0}if(A.pendCoins){floatText('co','+'+A.pendCoins);A.pendCoins=0}}
 const lostNow=(S.lost||[]).map(l=>l.w).join(',');if(prevLost!==null&&lostNow.length<prevLost.length){const gone=prevLost.split(',').filter(w=>w&&!lostNow.split(',').includes(w));gone.forEach(w=>{const sh=shopOf(w);if(sh)mem().thanks[sh]=w});save()}prevLost=lostNow;
 // footsteps and dust
 const moved=Math.hypot(P.x-lastPX,P.y-lastPY);lastPX=P.x;lastPY=P.y;
 if(moved>.2&&moved<8&&!(window.UI&&UI.isOpen)){const st=Math.floor(P.step);if(st!==lastStep){lastStep=st;sfx('step',{wood:scene!=='out'});if(scene==='out'&&st%2===0)puff(P.x,P.y-1,2)}}
 if(scene==='out'){drawFixtures(t);drawPark(t);drawDaily(t);drawChanges(t);drawRainWorld(t);drawPokes(t);drawPassers(t,dt)}
 if(scene==='out')drawFireflies(t);
 else{drawRoomExtras(t,scene);drawRainWorld(t)}
 drawCompanion(t,dt);drawParts(dt);
 }catch(err){if(!A._err){A._err=1;console.error('Alive',err)}}};
// After everything, in screen space.
A.drawTop=function(ctx){c=ctx;const t=now(),dt=Math.min(.05,t-(A._lt2||t));A._lt2=t;const e=ET();if(!e)return;
 try{drawWeatherTop(dt,t);if(e.G.scene==='out')glowFireflies(t);
 if(fade>0){c.globalAlpha=Math.min(1,fade);R(0,0,View.UW,View.UH,'#1a1410');c.globalAlpha=1;fade-=dt*3.2}
 if(A.dimming){const a=Math.min(1,(t-A.dimming)/1.2);const S=e.S();if(S.phase==='asleep'||!A.night&&a>=1)A.dimming=0;else{c.globalAlpha=a*.55;R(0,0,View.UW,View.UH,'#0b0d1c');c.globalAlpha=1}}
 updatePops();updateWalkHint();bookButton();updateBubbles(t);updateToast(t);mixer();ambientEvents();
 }catch(err){if(!A._err2){A._err2=1;console.error('Alive',err)}}};
function onScene(scene,from){if(scene!=='out')A.sitting=null;companionScene(scene,from)}
function drawRoomExtras(t,kind){const S=ST();
 if(kind==='home'){drawNightHome(t);drawDecor(t)}
 if(kind==='clinic'&&V34())drawPatients(t);else patientBye()}
// People waiting at the clinic: townspeople in the new art style, beside the two waiting chairs.
// They show up only once their sheets exist (Actors.WHO['passer-'+id]). Each says one line when she comes close.
const patients={said:{},el:null,until:0};
function patientBye(){if(patients.el){patients.el.remove();patients.el=null}patients.said={}}
function drawPatients(t){regPassers();const list=TOWN().patients||[],P=ET().P,W=window.Actors&&Actors.WHO;
 list.forEach((pt,i)=>{const who='passer-'+pt.id;if(!W||!W[who])return;const x=pt.at[0],y=pt.at[1];
  at(y,cc=>Actors.draw(cc,who,x,y,{dir:'down',seed:i+7}));
  if(!patients.said[pt.id]&&!patients.el&&Math.hypot(P.x-x,P.y-y)<36&&!(window.UI&&UI.isOpen)){const ok=(pt.lines||[]).filter(canSay);if(!ok.length)return;const line=pick(ok);
   patients.said[pt.id]=1;patients.el=tag('alive-bub',line);patients.pos=[x,y-34*(window.Rooms&&Rooms.scaleOf?Rooms.scaleOf('clinic'):1)];patients.until=now()+3;window.Snd&&Snd.say(line,(TOWN().passers.find(p=>p.id===pt.id)||{}).voice)}});
 if(patients.el){placeTag(patients.el,patients.pos[0],patients.pos[1]);if(now()>patients.until){patients.el.remove();patients.el=null}}}

/* ======================================================================
   3. Shopkeepers who remember
   ====================================================================== */
function shopOf(w){const SH=D().SHOPS;for(const id in SH)if(SH[id].words.includes(w))return id;return null}
// The first thing a shopkeeper says on a visit.
A.greet=function(id){const S=ST(),m=mem(),sh=D().SHOPS[id],G=TOWN().greet||{},g=G[id]||{},n=(S.vis&&S.vis[id])||0;let line='Hello! Welcome!';
 try{
 if(!n)return line;
 // a thank-you for a lost thing she found
 const th=m.thanks[id];if(th&&D().WORDS[th]){delete m.thanks[id];save();const TW=D().WORDS[th],l=TW.thing?fill(g.thanks||'You found the {word}! Thank you!',{word:TW.t}):(g.thanksAny||'You found it! Thank you so much!');if(canSay(l)){A.greetPic=TW.p||null;return l}}
 // what she asked for last time
 const last=m.said[id];if(last&&last.day===S.day-1&&D().WORDS[last.w]&&g.again){const l=fill(g.again,{word:cap(D().WORDS[last.w].t)});if(canSay(l)){A.greetPic=D().WORDS[last.w].p;return l}}
 // a line for today
 // the third visit is the evening one, so no "Good morning!" then (she is tested on good morning against good night)
 const daily=(g.daily||[]).filter(l=>canSay(l)&&!((S.visit||0)>=2&&/morning/i.test(l)));if(daily.length){return daily[(S.day*7+n)%daily.length]}
 }catch(e){}
 return line};
// main.js calls this for the first line of a shop visit.
A.greetSay=function(sh,id){let line='Hello! Welcome!',pic;try{A.greetPic=null;line=A.greet(id);pic=A.greetPic||undefined}catch(e){}return window.UI.say(sh.npc,line,sh.voice,pic)};
// main.js tells Alive what she typed or said in a shop conversation.
A.heard=function(sh,text){try{const id=Object.keys(D().SHOPS).find(k=>D().SHOPS[k]===sh);if(!id)return;const ix=wordIndex();const toks=String(text).toLowerCase().split(/[^a-z]+/);
 for(const tk of toks){const w=ix[tk];if(w&&(D().WORDS[w].thing||D().WORDS[w].col)){mem().said[id]={w,day:ST().day};save();return}}}catch(e){}};

/* ======================================================================
   5. Passers-by with their own routines
   ====================================================================== */
const passers=[];
function placeKey(){const G=ET().G;return (G&&G.place)||''}
let passerPlace=null;
function walkPath(p,i){const a=PL();if(!a)return p.path;const w=a.walkers;if(!w)return null;if(!Array.isArray(w))return w[p.id]||null;if(!w.length)return null;
 const k=(i*Math.max(1,Math.floor(w.length/3)))%w.length;return w.slice(k).concat(w.slice(0,k))}
function initPassers(){const pk=placeKey();if(passerPlace!==pk){passers.length=0;passerPlace=pk;convs.forEach(cv=>cv.el&&cv.el.remove());convs.length=0}
 if(passers.length||!TOWN().passers)return;TOWN().passers.concat((PL()&&PL().strangers)||[]).forEach((p0,i)=>{const path=p0.quiet?p0.path:walkPath(p0,i);if(!path||!path.length)return;const p=Object.assign({},p0,{path});passers.push({def:p,i:0,x:p.path[0][0]*T+8,y:p.path[0][1]*T+12,wait:rnd(0,3),hidden:false,f:0,talk:null,lastTalk:0})})}
function passerStep(p,dt){const path=p.def.path,pt=path[p.i];if(p.talk)return;
 if(p.wait>0){p.wait-=dt;if(p.wait<=0){p.wait=0;p.hidden=false;p.i=(p.i+1)%path.length;p.route=null}return}
 // walk tile by tile along a route that goes around fences, walls and buildings, like she has to
 if(!p.route){p.route=route(Math.floor(p.x/T),Math.floor(p.y/T),pt[0],pt[1]);if(!p.route){p.route=null;p.i=(p.i+1)%path.length;return}}
 const nx=p.route.length?p.route[0]:[pt[0],pt[1]],tx=nx[0]*T+8,ty=nx[1]*T+12,dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),sp=(p.def.speed||28)*dt;
 if(d<=sp){p.x=tx;p.y=ty;if(p.route.length){p.route.shift();if(p.route.length)return}
  p.route=null;const w=pt[2]||0;if(w){p.wait=w;p.hidden=pt[3]==='in';p.sit=pt[3]==='sit';if(p.hidden)sfx('door')}else{p.i=(p.i+1)%path.length};return}
 p.sit=false;p.vx=dx;p.vy=dy;p.x+=dx/d*sp;p.y+=dy/d*sp;p.f+=sp/6;p.dir=dx<0?-1:1}// one walk frame per 6 units, like her
// Shortest walk on free tiles from (fx,fy) to (tx,ty). The goal may be a door tile (they go inside);
// every tile on the way must be free. No way through: they stay where they are.
function route(fx,fy,tx,ty){const W=OWn(),H=OHn(),blk=(x,y)=>window.Town&&Town.blocked?Town.blocked(x,y):false;if(fx===tx&&fy===ty)return[];
 const prev=new Map(),key=(x,y)=>x+','+y,q=[[fx,fy]];prev.set(key(fx,fy),null);
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty){const out=[];let k=key(x,y);while(k&&k!==key(fx,fy)){const[a,b]=k.split(',').map(Number);out.unshift([a,b]);k=prev.get(k)}return out}
  for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ax,ny=y+ay,k=key(nx,ny);if(nx<0||ny<0||nx>=W||ny>=H||prev.has(k))continue;if(blk(nx,ny)&&!(nx===tx&&ny===ty))continue;prev.set(k,key(x,y));q.push([nx,ny])}}
 return null}
// the townspeople's sheets (assets/characters/char-passer-<id>-walk/talk.png)
function regPassers(){const W=window.Actors&&Actors.WHO;if(!W)return;['lily','lee','bo'].forEach(id=>{if(!W['passer-'+id])W['passer-'+id]={walk:1,talk:1}})}
function passerArt(p){regPassers();const w=window.Actors&&Actors.WHO,id=p.def.art||'passer-'+p.def.id;return w&&w[id]&&w[id].walk?id:null}
// While Lily's street lesson is waiting, she stands at her flowers stall (main.js), so the walking Lily stays home.
function lilyBusy(p){try{const e=ET();return p.def.id==='lily'&&!!e&&e.S().phase==='tasks'&&e.quest().stop==='street'}catch(_){return false}}
function gone(p){return p.hidden||(V34()&&!passerArt(p))||lilyBusy(p)}
// Held things, drawn in pixels from the hand (hx, hy) up (realism review #11: the umbrella's stick ran through Lily's
// face under a big flat half-circle, and Bo's balloon was a red box on a thick pole).
function umbrella(hx,hy,col){const top=hy-36,r=19,h=9,cx=hx;
 R(hx,top+h,1,hy-top-h,'#3a2a22');R(hx-1,hy-1,3,3,'#e8b890');// the stick to her hand, and the hand
 for(let j=0;j<=h;j++){const w=Math.round(r*Math.sqrt(1-Math.pow((h-j)/h,2)));if(w<1)continue;R(cx-w,top+j,w*2+1,1,K);if(w>1)R(cx-w+1,top+j,w*2-1,1,j===h?Pix.shade(col,-.25):col)}
 for(let k=-2;k<=2;k++)R(cx+k*7,top+h,1,1,K);R(cx-r+3,top+3,5,1,Pix.shade(col,.3));R(cx,top-2,1,2,K)}
function balloon(hx,hy,t){const bx=hx+2+Math.round(Math.sin(t*1.6)*1),by=hy-40+Math.round(Math.sin(t*2)*1.5);
 for(let y=by+6;y<hy;y++)R(hx+Math.round((bx-hx)*(hy-y)/(hy-by-6)),y,1,1,'#7a7a7a');// the string
 const rows=[3,5,6,6,6,6,5,4,2];rows.forEach((w,j)=>{R(bx-w-1,by-4+j,w*2+3,1,K)});rows.forEach((w,j)=>{if(j<rows.length-1)R(bx-w,by-4+j,w*2+1,1,'#e84a5f')});
 R(bx-3,by-2,2,2,'#ffb3bd');R(bx,by+5,1,2,K)}
function drawPassers(t,dt){initPassers();const S=ST(),rain=!!today().rain&&S.phase!=='asleep';if(S.phase==='asleep')return;
 // 3/4 view: a passer-by only walks the street once they have a real 48x64 walk sheet (Actors.WHO['passer-'+id]),
 // so every person on screen is in the same art style. Until then they stay home, and so do their chats.
 if(V34()){passers.forEach(p=>{if(!(window.UI&&UI.isOpen))passerStep(p,dt);if(gone(p))return;const who=passerArt(p),moving=!p.sit&&!p.talk&&!(p.wait>0);// a wait that ran out a hair below zero is not a wait (realism review #2: everyone slid)
   const dir=moving?(Math.abs(p.vy||0)>Math.abs(p.vx||0)?(p.vy<0?'up':'down'):(p.dir<0?'left':'right')):'down';
   at(p.y,cc=>{Actors.draw(cc,who,p.x,p.y,{dir,moving,step:p.f,seed:p.i+3,talk:!!(p.talk&&p.talk.sp===p)});View.at(cc,p.x,p.y);
    if(p.def.balloon)balloon(12,-30,t);else if(rain)umbrella(11,-30,p.def.umbrella||'#3f6fa8');View.world(cc)})});chatTick(t);return}
 passers.forEach(p=>{if(!(window.UI&&UI.isOpen))passerStep(p,dt);if(p.hidden)return;const pal=Object.assign({k:K},p.def.pal);const bob=p.sit||p.talk?0:Math.floor(p.f)%2;const x=p.x-5,y=p.y-14;
  if(p.def.kid){spr(Math.floor(p.f)%2?KID:KID,x+1,y+4-bob,pal);if(p.def.balloon){R(x+9,y-6-bob,1,10,'#888');R(x+7,y-12-bob+Math.sin(t*2)*1,5,6,'#e84a5f');R(x+8,y-11-bob,1,1,'#fff')}}
  else if(p.sit)spr(SITTER,x,y+2,pal);else spr(Math.floor(p.f)%2?PERSON_B:PERSON,x,y-bob,pal);
  if(p.def.cane&&!p.sit){R(x+10,y+7,1,7,'#7a4a24')}
  if(rain&&!p.def.kid){c.fillStyle=p.def.umbrella||'#3f6fa8';c.beginPath();c.arc(x+5,y-2,9,Math.PI,0);c.fill();R(x+5,y-2,1,8,K)}});
 chatTick(t)}
// Two passers-by who meet swap a short line. She hears it when she is close.
function chatTick(t){const pairs=TOWN().chats||[];if(!pairs.length)return;
 for(let a=0;a<passers.length;a++)for(let b=a+1;b<passers.length;b++){const p=passers[a],q=passers[b];if(gone(p)||gone(q)||p.talk||q.talk||p.def.quiet||q.def.quiet)continue;
  if(Math.hypot(p.x-q.x,p.y-q.y)<30&&t-p.lastTalk>25&&t-q.lastTalk>25){const ok=pairs.filter(l=>l.every(canSay));if(!ok.length)continue;const lines=pick(ok);
   const conv={lines,who:[p,q],k:0,next:t+.3};p.talk=q.talk=conv;p.lastTalk=q.lastTalk=t;convs.push(conv)}}}
const convs=[];
function updateBubbles(t){const P=ET().P,G=ET().G;for(let i=convs.length-1;i>=0;i--){const cv=convs[i];
  if(t>=cv.next){if(cv.el){cv.el.remove();cv.el=null}if(cv.k>=cv.lines.length){cv.who.forEach(p=>{p.talk=null});convs.splice(i,1);continue}
   const sp=cv.who[cv.k%2],line=cv.lines[cv.k];cv.sp=sp;const near=G.scene==='out'&&Math.hypot(P.x-sp.x,P.y-sp.y)<110;
   if(near&&!(window.UI&&UI.isOpen)){cv.el=tag('alive-bub',line);if(window.Snd&&Math.hypot(P.x-sp.x,P.y-sp.y)<80&&!A.talking)Snd.say(line,sp.def.voice)}
   cv.k++;cv.next=t+Math.max(2.2,line.length*.12)}
  if(cv.el&&cv.sp)placeTag(cv.el,cv.sp.x,cv.sp.y-20);if(cv.el&&G.scene!=='out'){cv.el.remove();cv.el=null}}
 // a passer-by she talks to
 if(A.pbub){if(t>A.pbub.until||G.scene!=='out'){A.pbub.el.remove();A.pbub=null}else placeTag(A.pbub.el,A.pbub.p.x,A.pbub.p.y-20)}}
function nearPasser(){const P=ET().P;for(const p of passers){if(gone(p)||p.def.quiet)continue;if(Math.hypot(P.x-p.x,P.y-p.y)<20)return p}return null}
function talkToPasser(p){const t=now();const lines=(p.def.lines||['Hello!']).filter(canSay);const line=lines.length?pick(lines):'Hello!';
 if(A.pbub)A.pbub.el.remove();A.pbub={p,el:tag('alive-bub',line),until:t+2.6};placeTag(A.pbub.el,p.x,p.y-20);p.wait=Math.max(p.wait,2.5);window.Snd&&Snd.say(line,p.def.voice);heart(p.x,p.y-18)}

/* ======================================================================
   6. A town that changes because of her
   ====================================================================== */
function checkMilestones(){const S=ST(),m=mem(),list=TOWN().changes||[];let got=null;
 for(const ch of list){if(m.ms[ch.id])continue;const ok=(ch.stars==null||S.stars>=ch.stars)&&(ch.day==null||(S.day>ch.day||S.day===ch.day&&S.phase!=='tasks'&&S.phase!=='new'))&&(ch.words==null||Object.keys(S.known||{}).length>=ch.words);
  if(ok){m.ms[ch.id]=2;if(ch.decor&&!m.decor[ch.decor])m.decor[ch.decor]=1;got=ch}}
 if(got)save();return got}
let toast=null;
function updateToast(t){if(toast&&t>toast.until){toast.el.remove();toast=null}}
function showToast(text,pic){const st=$('stage');if(!st)return;if(toast)toast.el.remove();const e=document.createElement('div');e.className='alive-toast';
 if(pic){const p=picIcon(pic);if(p)e.appendChild(p)}const s=document.createElement('span');s.textContent=text;e.appendChild(s);getLayer().appendChild(e);toast={el:e,until:now()+3.2}}
function drawChanges(t){const m=mem();const list=TOWN().changes||[];
 for(const ch of list){if(!m.ms[ch.id])continue;const fresh=m.ms[ch.id]===2;if(fresh&&ET().G.scene==='out'){m.ms[ch.id]=1;save();revealChange(ch)}drawChange(ch.id,t)}}
function revealChange(ch){sfx('star');const x=(ch.at?ch.at[0]:20)*T+8,y=(ch.at?ch.at[1]:10)*T;setTimeout(()=>{sparkleAt(x,y,14);popWord(ch.say||'Look!',x,y-8,ch.pic||'✨');showToast('New! ',ch.pic||'✨');window.Snd&&Snd.say(ch.say||'Look!')},400)}
function drawChange(id,t){const b=bld;
 if(V34()){switch(id){
  case'cafeflowers':{const cf=b('cafe');if(!cf)break;const fy=(cf.y+cf.h)*T+4;for(const ox of[-14,30]){const ux=cf.dx*T+ox;at(fy,cc=>{View.at(cc,ux,fy);R(-10,-12,20,12,K);R(-9,-11,18,10,'#a0522d');for(let i=0;i<4;i++){R(-8+i*5,-20+Math.sin(t*2+i),4,4,i%2?'#ffd43b':'#e84a5f');R(-7+i*5,-16,1,4,'#2f7d32')}View.world(cc)})}return}
  case'fountain':{const fo=pl('fountain',[32,17]);if(!fo)break;const ux=fo[0]*T+8,uy=(fo[1]+1)*T;at(uy,cc=>{View.at(cc,ux,uy);View.oval(cc,0,-2,26,6,.3);R(-24,-14,48,14,K);R(-22,-12,44,10,'#9fb6e0');R(-4,-34,8,22,'#cfd6e0');R(-3,-34,3,22,'#e8edf2');
    for(let i=0;i<6;i++){const ph=(t*1.4+i/6)%1;cc.globalAlpha=1-ph;R((i%2?-1:1)*ph*18,-38-Math.sin(ph*Math.PI)*14,2,3,'#dff3ff');cc.globalAlpha=1}View.world(cc)});return}
  case'lumisign':{const lu=b('lumi');if(!lu)break;const fy=(lu.y+lu.h)*T;at(fy+1,cc=>{View.at(cc,lu.dx*T+8,fy);const a=.75+.25*Math.sin(t*3),fl=Math.sin(t*23)>.97;cc.globalAlpha=fl?.3:a;R(-9,-58,18,14,'#ff5fa2');R(-7,-56,14,10,'#ffb3d1');R(-5,-54,4,4,'#fff');R(1,-54,4,4,'#fff');R(-3,-50,6,3,'#fff');cc.globalAlpha=1;View.world(cc)});return}
  case'trees':{for(const[x,y]of[[22,4],[36,4]])at((y+1)*T,cc=>{View.at(cc,x*T+8,(y+1)*T);R(-3,-26,6,26,'#7a4a24');R(-20,-58,40,34,'#1f5a22');R(-18,-56,36,30,'#e88fb0');R(-12,-52,10,8,'#ffd1e0');R(4,-44,8,6,'#ffd1e0');View.world(cc)});return}
  case'lanterns':{for(let i=0;i<10;i++){const x=4*T+i*36,y=13*T+4+Math.sin(t*1.5+i);R(x,y-6,1,6,'#6b5a4a');R(x-3,y,7,8,K);R(x-2,y+1,5,6,i%2?'#e84a5f':'#f28c28');A.lights&&A.lights.push([x+.5,y+4,10])}return}
 }}
 switch(id){
 case'cafeflowers':{const cf=b('cafe');if(!cf)break;const X=cf.x*T,Y=cf.y*T;for(const wx of[7,64]){R(X+wx,Y+54,26,4,'#7a4a24');for(let i=0;i<6;i++){R(X+wx+2+i*4,Y+51+Math.sin(t*2+i)*.5,3,3,i%2?'#ffd43b':'#e84a5f')}}break}
 case'bunting':{const cl=['#e84a5f','#ffd43b','#3f6fa8','#2e9b57','#ff8fc7'];for(let i=0;i<34;i++){const x=3*T+i*16,y=9*T+6+Math.sin(i/33*Math.PI)*5;R(x,y,16,1,'#6b5a4a');const s=Math.sin(t*2+i)*.6;R(x+5+s,y+1,5,3,cl[i%5]);R(x+6+s,y+4,3,1,cl[i%5]);R(x+7+s,y+5,1,1,cl[i%5])}break}
 case'fountain':{const X=32*T-2,Y=17*T-2;R(X,Y+6,20,6,K);R(X+1,Y+7,18,4,'#9fb6e0');R(X+8,Y-2,4,9,'#cfd6e0');for(let i=0;i<4;i++){const ph=(t*1.5+i/4)%1;c.globalAlpha=1-ph;R(X+10+(i%2?-1:1)*ph*7,Y-3-Math.sin(ph*Math.PI)*6,1,2,'#dff3ff');c.globalAlpha=1}break}
 case'lumisign':{const lu=b('lumi');if(!lu)break;const X=lu.x*T+lu.w*T-12,Y=lu.y*T+22;c.globalAlpha=.6+.3*Math.sin(t*3);R(X,Y,9,8,'#ff8fc7');c.globalAlpha=1;R(X+2,Y+2,2,2,'#fff');R(X+5,Y+2,2,2,'#fff');R(X+3,Y+4,3,2,'#fff');break}
 case'trees':{for(const[x,y]of[[22,3],[36,3]]){const X=x*T,Y=y*T;R(X+6,Y+7,4,8,'#7a4a24');R(X+1,Y-4,14,12,'#1f5a22');R(X+2,Y-3,12,10,'#e88fb0');R(X+4,Y-1,3,3,'#ffd1e0')}break}
 case'lanterns':{for(let i=0;i<10;i++){const x=4*T+i*36,y=13*T+4+Math.sin(t*1.5+i)*1;R(x,y-6,1,6,'#6b5a4a');R(x-3,y,7,8,K);R(x-2,y+1,5,6,i%2?'#e84a5f':'#f28c28');c.globalAlpha=.25;c.fillStyle='#ffd76a';c.beginPath();c.arc(x+.5,y+4,8,0,7);c.fill();c.globalAlpha=1}break}
 }}
A.checkMilestones=checkMilestones;

/* ======================================================================
   13. The companion: a white cat who follows her.
   ====================================================================== */
const trail=[];const pet={x:0,y:0,on:false,mood:'',moodT:0,hint:null,still:0,lastProg:0,lastQuest:''};
function companionOn(){const S=ST(),ch=TOWN().companion;if(!ch)return false;return (S.day||1)>=(ch.fromDay||1)}
function companionScene(scene){const P=ET().P;trail.length=0;pet.x=P.x+(scene==='out'?-10:-14);pet.y=P.y+4;pet.hint=null}
A.onGood=function(){pet.mood='happy';pet.moodT=now()+2.2;setTimeout(()=>{if(companionOn()){heart(pet.x,pet.y-14);sfx('jingle')}},300)};
function drawCompanion(t,dt){if(!companionOn())return;const e=ET(),P=e.P,G=e.G,S=e.S();if(!pet.on){pet.on=true;pet.x=P.x-12;pet.y=P.y+2;mem().metCat=mem().metCat||0}
 const last=trail[trail.length-1];if(!last||Math.hypot(last[0]-P.x,last[1]-P.y)>1.5)trail.push([P.x,P.y]);if(trail.length>60)trail.shift();
 // stuck: no progress on today's task for a while, so the cat runs ahead toward the goal
 const q=e.quest(),qk=S.phase+'|'+S.visit+'|'+G.scene;if(qk!==pet.lastQuest){pet.lastQuest=qk;pet.lastProg=now();pet.hint=null}
 const stuckAfter=(TOWN().companion||{}).stuckAfter||35;
 if(G.scene==='out'&&q.target&&!(window.UI&&UI.isOpen)&&!G.busy&&now()-pet.lastProg>stuckAfter&&!pet.hint){const b=e.B.find(b=>b.id===q.target);let tx,ty;if(b){tx=b.dx*T+8;ty=b.dy*T+12}else if(q.target==='bus'){tx=e.DRIVER.tx*T+8;ty=e.DRIVER.ty*T+18}
  if(tx!=null){const dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy);if(d>40){pet.hint={x:P.x+dx/d*Math.min(56,d-20),y:P.y+dy/d*Math.min(56,d-20),until:now()+6,pic:q.pic};sfx('meow',{f:620})}}}
 if(pet.hint&&now()>pet.hint.until){pet.hint=null;pet.lastProg=now()}
 let gx,gy;if(pet.hint){gx=pet.hint.x;gy=pet.hint.y}else{const tp=trailBack(P,30);[gx,gy]=petSpot(P,tp[0],tp[1],G.scene)}
 // already resting beside her: stay put instead of shuffling
 if(!pet.hint&&!inHerBox(P,pet.x,pet.y)&&Math.hypot(P.x-pet.x,P.y-pet.y)<34&&Math.hypot(gx-pet.x,gy-pet.y)<16){gx=pet.x;gy=pet.y}
 let dx=gx-pet.x,dy=gy-pet.y,d=Math.hypot(dx,dy),sp=(pet.hint?95:Math.max(40,d*3))*dt;let moving=false;
 // she walked onto the cat: it hops aside at once, so it is never under her feet
 if(inHerBox(P,pet.x,pet.y)){const sd=pet.x<P.x?-1:1,nx=P.x+sd*SIDE;if(World.free?World.free(G.scene,nx,pet.y):true){pet.x+=Math.sign(nx-pet.x)*Math.min(Math.abs(nx-pet.x),160*dt)}}
 if(d>1){const s=Math.min(d,sp);pet.x+=dx/d*s;pet.y+=dy/d*s;moving=true;pet.dir=dx<-.3?-1:dx>.3?1:pet.dir||1;pet.f=(pet.f||0)+dt*10}
 if(moving){pet.still=0;if(Math.random()<dt*.4)sfx('jingle')}else pet.still+=dt;
 const happy=pet.mood==='happy'&&now()<pet.moodT;const hop=happy?Math.abs(Math.sin(t*10))*3:moving?Math.floor(pet.f)%2:0;
 const fr=happy?CAT_HAPPY:moving?(Math.floor(pet.f)%2?CAT_B:CAT):pet.still>1.5?CAT_SIT:CAT;
 if(V34()){const px=pet.x,py=pet.y,dir=pet.hint?(pet.dir<0?'left':'right'):moving?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):'down';at(py,cc=>{Actors.draw(cc,'companion',px,py-hop,{dir,moving,step:pet.f||0,seed:5})})}
 else{c.globalAlpha=.25;R(pet.x-4,pet.y-1,9,2,'#000');c.globalAlpha=1;spr(fr,pet.x-4,pet.y-11-hop,CATPAL,pet.dir<0)}
 if(!V34()&&pet.still>1.5&&!moving&&Math.floor(t*1.5)%4===0)R(pet.x+(pet.dir<0?-6:5),pet.y-4,2,1,'#e8e8e8');
 if(pet.hint&&pet.hint.pic){if(!pet.hint.el){pet.hint.el=tag('alive-think',pet.hint.pic)}placeTag(pet.hint.el,pet.x,pet.y-(V34()?34:16))}
 else{const els=getLayer()&&getLayer().querySelectorAll('.alive-think');els&&els.forEach(e=>e.remove())}}
// Her body covers about 20 map units across and reaches 34 up from her feet. The cat keeps out of it:
// beside her (left or right), never under her feet or hidden behind her legs.
const SIDE=21;
function inHerBox(P,x,y){return Math.abs(x-P.x)<SIDE-3&&y-P.y>-34&&y-P.y<14}
// the point on her path about n map units behind her (frame rate doesn't matter)
function trailBack(P,n){let x=P.x,y=P.y,left=n;for(let i=trail.length-1;i>=0;i--){const[a,b]=trail[i],d=Math.hypot(a-x,b-y);if(d>=left){const k=left/d;return[x+(a-x)*k,y+(b-y)*k]}left-=d;x=a;y=b}return[x,y]}
function petSpot(P,x,y,scene){if(!inHerBox(P,x,y))return[x,y];
 const side=pet.x<P.x?-1:1,yy=Math.max(P.y-10,Math.min(P.y+2,y)),ok=(a,b)=>!window.World||!World.free||World.free(scene,a,b);
 for(const [a,b] of [[P.x+side*SIDE,yy],[P.x-side*SIDE,yy],[P.x+side*SIDE,P.y],[P.x-side*SIDE,P.y],[P.x,P.y-38]])if(ok(a,b))return[a,b];
 return[x,P.y-38]}
// The town cat is the companion cat's sheet tinted ginger (multiply keeps the outline and shading).
// Done with composite modes only, since file:// pages can't read pixels back.
const tints={};
function tinted(im,col){const k=im.src+col;if(tints[k])return tints[k];const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext('2d');
 x.drawImage(im,0,0);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);return tints[k]=cv}
// face: 'left' or 'right' turns her to the side (the walk sheet's standing frame): towards Chloe when she comes close,
// 'right' on days the cat sits that way, and now and then a look round; otherwise she sits facing front (realism review #20).
function townCat(ux,uy,sleep,t,face){const im=View.img('assets/characters/char-companion-talk.png'),side=face&&View.img('assets/characters/char-companion-walk.png');View.at(c,ux,uy);View.oval(c,0,-1,11,3,.38);
 if(side){c.drawImage(tinted(side,'#f2a65a'),0,(face==='left'?1:2)*64,48,64,-24,-63,48,64)}else if(im){const ph=(t*.7)%4.6;c.drawImage(tinted(im,'#f2a65a'),(sleep||ph<.15?1:0)*48,0,48,64,-24,-63,48,64)}View.world(c)}
function popZ(ux,uy,t){View.at(c,ux,uy);const k=t%1;c.globalAlpha=.85*(1-k);c.fillStyle='#fff';c.font='bold 10px sans-serif';c.fillText('z',8,-34-k*8);View.world(c);c.globalAlpha=1}
/* The clinic check-up moment: a picture of the nurse looking in her mouth, the nurse's line, tap or a key to go on
   (or it goes on by itself after a few seconds). Called from heal() in main.js before the nurse's questions. */
A.mouthCheck=function(sh){const st=$('stage'),pic=TOWN().mouthCheck;if(!st||!pic)return Promise.resolve();A.lockBook(true);
 return new Promise(res=>{const o=document.createElement('div');o.className='alive-moment';const card=document.createElement('div');card.className='alive-moment-card';
  const img=document.createElement('img');img.src=pic.img;img.alt='';const cap=document.createElement('div');cap.className='alive-moment-say';cap.textContent=pic.say;card.append(img,cap);o.appendChild(card);st.appendChild(o);
  let done=false;const t0=now();const end=()=>{if(done||now()-t0<.8)return;done=true;o.classList.add('out');window.removeEventListener('keydown',key,true);A.lockBook(false);setTimeout(()=>{o.remove();res()},250)};
  const key=ev=>{ev.preventDefault();ev.stopPropagation();end()};window.addEventListener('keydown',key,true);o.addEventListener('pointerdown',ev=>{ev.stopPropagation();end()});
  sfx('door');setTimeout(()=>{const p=window.Snd&&Snd.say(pic.say,sh&&sh.voice);const go=()=>setTimeout(end,1400);if(p&&p.then)p.then(go,go);else setTimeout(end,3200)},300)})};

/* ======================================================================
   Fireflies (from Francis's idea, made to teach): six fireflies in Old Town. She catches one by answering a quick
   question about a word she knows (hear it, pick the picture; or read it). Right: +1 coin and it's hers. Wrong: it
   flies off and comes back in a while. All six: 5 coins more, and three fireflies circle her from then on.
   Spots: Town.alive.fireflies (tiles) if the place sets them, else the Old Town list below. Saved in S.alive.ff.
   ====================================================================== */
// each spot checked to be free floor with nothing else to press E on
const FF_OLD=[{id:'park',at:[8,16]},{id:'garden',at:[23,25]},{id:'alley',at:[35,31]},{id:'pier',at:[51,40]},{id:'wish',at:[50,9]},{id:'banyan',at:[37,22]}];
const ffAway={};let ffSpots=null,ffPlace=null;
function ffList(){const pk=(window.Town&&Town.place)||'';if(ffPlace===pk&&ffSpots)return ffSpots;ffPlace=pk;
 const a=PL(),raw=a&&a.fireflies?a.fireflies.map((x,i)=>Array.isArray(x)?{id:'f'+i,at:x}:x):pk==='old-town'?FF_OLD:[];
 const free=(x,y)=>!window.World||!World.free||World.free('out',x,y);
 ffSpots=raw.map(f=>{let x=f.at[0]*T+8,y=f.at[1]*T+12;for(const[dx,dy]of[[0,0],[16,0],[-16,0],[0,16],[0,-16],[32,0],[-32,0]])if(free(x+dx,y+dy)){x+=dx;y+=dy;break}return{id:pk+':'+f.id,x,y}});return ffSpots}
function ffWords(){const S=ST(),W=D().WORDS,ok=w=>W[w]&&W[w].pic!==false;const known=Object.keys(S.known||{}).filter(ok);return known}
function ffLive(){const m=mem();return ffList().filter(f=>!m.ff[f.id]&&!(ffAway[f.id]>now()))}
function nearFirefly(){if(ffWords().length<3)return null;const P=ET().P;let best=null,bd=22;for(const f of ffLive()){const d=Math.hypot(P.x-f.x,P.y-(f.y-10));if(d<bd){bd=d;best=f}}return best}
function ffPos(f,t,i){return[f.x+Math.sin(t*1.3+i*2.1)*5,f.y-14+Math.sin(t*2.1+i)*4]}
// the bug itself, in the world (sorted with people)
function drawFireflies(t){if(ffWords().length<3)return;ffLive().forEach((f,i)=>{const[x,y]=ffPos(f,t,i);at(f.y,()=>{R(x-1,y-1,2,2,'#5a4a1a');R(x-.5,y-1.8,1,1,'#cfe6f0')})});
 if(ffAll())for(let i=0;i<3;i++){const P=ET().P,a=t*1.6+i*2.09;at(P.y+1,()=>{const x=P.x+Math.cos(a)*14,y=P.y-22+Math.sin(a)*6+Math.sin(t*3+i)*2;R(x-1,y-1,2,2,'#5a4a1a')})}}
// the glow, after the light layer so it shines in the evening
function glowFireflies(t){if(ffWords().length<3||!window.View||!View.toScreen)return;const pts=[];ffLive().forEach((f,i)=>pts.push(ffPos(f,t,i).concat([i])));
 if(ffAll()){const P=ET().P;for(let i=0;i<3;i++){const a=t*1.6+i*2.09;pts.push([P.x+Math.cos(a)*14,P.y-22+Math.sin(a)*6+Math.sin(t*3+i)*2,i+7])}}
 const dark=A.night||ST().phase==='nap'||ST().phase==='asleep';
 pts.forEach(([x,y,i])=>{const[sx,sy]=View.toScreen(x,y),hx=sx/2,hy=sy/2,pulse=.55+.45*Math.sin(t*3+i*1.7),r=(dark?11:8)*(.8+.3*pulse);
  const g=c.createRadialGradient(hx,hy,0,hx,hy,r);g.addColorStop(0,'rgba(255,250,170,'+(dark?.95:.9)*pulse+')');g.addColorStop(.35,'rgba(230,255,120,'+(dark?.55:.45)*pulse+')');g.addColorStop(1,'rgba(200,255,100,0)');
  c.fillStyle=g;c.fillRect(hx-r,hy-r,r*2,r*2);c.fillStyle='rgba(255,255,220,'+(.6+.4*pulse)+')';c.fillRect(hx-1,hy-1,2,2)})}
function ffAll(){const l=ffList();return l.length>0&&l.every(f=>mem().ff[f.id])}
async function catchFirefly(f){const S=ST(),m=mem(),UI=window.UI,G=window.Games;if(!G||!G.pickRound)return;
 const ws=ffWords(),miss=(S.mistakes||[]).filter(w=>ws.includes(w)),w=miss.length&&Math.random()<.6?pick(miss):pick(ws);
 const got=Object.keys(m.ff).filter(k=>ffList().some(x=>x.id===k)).length,tot=ffList().length;sfx('chirp');
 const ok=await G.pickRound({title:'Firefly',count:(got+1)+' / '+tot,word:w,mode:Math.random()<.5?'hear':'read',ctx:{known:Object.keys(S.known||{})}});
 if(window.Memory&&Memory.result)try{Memory.result(w,!!ok,{mode:'firefly'})}catch(e){}
 if(ok){m.ff[f.id]=1;S.coins+=1;const n=got+1;let bonus=0;if(n>=tot){S.coins+=5;bonus=5}save();hudNum();
  await UI.say('Fireflies',n>=tot?(TOWN().ffAll||'You caught all the fireflies!'):(TOWN().ffGot||'You caught a firefly!'),'nar','✨ '+n+' / '+tot+(bonus?'  +'+(bonus+1):'  +1'))}
 else{ffAway[f.id]=now()+40;await UI.say('Fireflies',TOWN().ffAway||'Oh! It flew away. Try again later!','nar','')}}
function petTarget(){const P=ET().P;if(!companionOn())return null;if(Math.hypot(P.x-pet.x,P.y-pet.y)<30)return{label:'🐱',act:()=>{A.onGood();sfx('meow',{f:700});popWord('Meow!',pet.x,pet.y-14)}};return null}

/* ======================================================================
   14. Her room to decorate
   ====================================================================== */
const SLOT_PIC={wallL:'🖼️',shelf:'🪵',floorL:'⬅️',floorR:'➡️',rug:'🟫',sill:'🪟'};
const SLOTS={wallL:[196,12],shelf:[94,20],floorL:[104,118],floorR:[256,110],rug:[180,137],sill:[140,34]};
// 3/4 view: her room is tiles 5-14 by 6-10, zoomed 2x. Spots are the CENTRE of the thing, in map units.
// The rug spot covers the room's own rug; the shelf spot sits on the wall shelf.
const SLOTS34={wallL:[121,74],shelf:[105,58],sill:[146,72],floorL:[100,160],floorR:[196,128],rug:[150,135]};
// things that already have room art are drawn with it, so they match the furniture
// the art thread's room decorations (assets/world/prop-decor-*.png, 15 Dec); the clock reuses the clinic clock
const DECOR_PIC={starbed:'home-bed-star',flowerrug:'home-rug-flower',poster:'prop-decor-poster',heart:'prop-decor-heart',fish:'prop-decor-fish',teddy:'prop-decor-teddy',flowers:'prop-decor-flowers',books:'prop-decor-books',radio:'prop-decor-radio',cactus:'prop-decor-cactus',clock:'prop-clock'};
const SHELF_TOP=66;
const ART34={plant:{p:'plant-tall',w:.7,h:.5},cactus:{p:'plant-small',w:.3,h:.3},lamp:{p:'lamp',w:.6,h:.6}};
const SIZE={poster:[22,28],lamp:[14,26],fish:[18,22]};
// where she stands to decorate: the right end of the rug
const DECO34=[176,140];
// Her painted room (js/core/rooms.js) has Francis's own decorations; what she buys there are skins it draws itself.
const painted=()=>!!(window.Rooms&&Rooms.paints&&Rooms.paints('home'));
A.placed=slot=>{try{return mem().place[slot]||null}catch(e){return null}};
function drawDecor(t){const m=mem();if(painted())return;if(m.place.shelf&&!V34()){R(80,38,30,3,'#7a4a24');R(82,41,2,3,'#54301c');R(106,41,2,3,'#54301c')}for(const slot in m.place){const id=m.place[slot],it=(TOWN().decor||[]).find(d=>d.id===id);if(!it)continue;
 if(V34()){const xy=SLOTS34[slot];if(!xy)continue;const[w,h]=it.draw==='rug'?[0,0]:SIZE[it.draw]||[16,16],x=xy[0]-w/2,y=xy[1]-h/2,wall=slot==='wallL'||slot==='sill'||slot==='shelf';
  // floor things are sorted by their bottom edge so she can walk in front of and behind them
  const pic=DECOR_PIC[it.id]&&View.img('assets/world/'+DECOR_PIC[it.id]+'.png');
  if(pic){const pw=pic.naturalWidth,ph=pic.naturalHeight,bot=slot==='shelf'?SHELF_TOP:xy[1]+ph/4;// pictures: 1 px = half a map unit, anchored bottom-centre
   const put=cc=>{View.at(cc,xy[0],bot);cc.drawImage(pic,-Math.round(pw/2),-ph);View.world(cc)};if(wall)put(c);else at(bot,put);continue}
  const art=ART34[it.id];if(art&&!wall&&window.Props&&Props.defs[art.p]){Props.place(c,{p:art.p,x:xy[0]/T-art.w/2,y:(xy[1]+4)/T-art.h,w:art.w,h:art.h},t);continue}
  if(it.draw==='rug'){rug34(it.col||'#e8a0b4');continue}
  if(wall)drawItem(it,x,y,t);else at(y+h,()=>drawItem(it,x,y,t));continue}
 if(!SLOTS[slot])continue;const[x,y]=SLOTS[slot];drawItem(it,x,y,t)}}
// her new rug lies exactly over the room's own rug, drawn in the same layered style in the new colour
function rug34(col){const th=window.Rooms&&Rooms.thing&&Rooms.thing('home','rug');if(!th)return;const x=th.x*T,y=th.y*T,w=th.w*T,h=th.h*T,sh=window.Pix&&Pix.shade||((a)=>a);
 [[0,sh(col,-.55)],[1,sh(col,-.3)],[4,col],[7,sh(col,.25)]].forEach(([i,cl])=>R(x+i,y+i,w-2*i,h-2*i,cl))}
function drawItem(it,x,y,t){if(it.draw==='rug'){R(x-26,y-8,52,20,K);R(x-25,y-7,50,18,it.col||'#e8a0b4');R(x-21,y-4,42,12,'#fff3');return}
 if(it.draw==='poster'){R(x,y,22,28,K);R(x+1,y+1,20,26,it.col||'#fdf8ec');emoji(it.pic,x+11,y+14,12);return}
 if(it.draw==='lamp'){R(x+6,y+10,2,16,K);R(x+1,y,12,10,K);R(x+2,y+1,10,8,'#ffe9a8');c.globalAlpha=.15;c.fillStyle='#ffd76a';c.beginPath();c.arc(x+7,y+8,18,0,7);c.fill();c.globalAlpha=1;return}
 if(it.draw==='fish'&&V34()){R(x+2,y+14,2,8,'#5a3a22');R(x+14,y+14,2,8,'#5a3a22');R(x,y+12,18,3,'#7a4a24');R(x,y+12,18,1,'#9a6a3a');R(x,y,18,13,K);R(x+1,y+1,16,11,'#7fb8e0');R(x+1,y+1,16,2,'#c8e6f6');R(x+1,y+9,16,3,'#d8c49c');R(x+3,y+7,2,3,'#3f8f4a');R(x+12,y+6,2,4,'#3f8f4a');R(x+15,y+2,1,6,'#e8f4fb');const fx=x+6+Math.sin(t*1.3)*4;R(fx,y+5,4,2,'#f28c28');R(fx+(Math.cos(t*1.3)>0?4:-1),y+4,1,4,'#f28c28');return}
 if(it.draw==='fish'){R(x,y,18,14,K);R(x+1,y+3,16,10,'#9fd0f0');const fx=x+5+Math.sin(t*1.3)*4;R(fx,y+7,4,2,'#f28c28');R(fx+(Math.cos(t*1.3)>0?4:-1),y+6,1,4,'#f28c28');return}
 emoji(it.pic,x+8,y+8,it.size||14)}
// Decorating her room: a row of things under the room. Tap one she has and it appears in its spot; tap again to take it away.
// Things with a price can be bought with coins; gifts from town changes show a lock until she gets them.
/* The noticeboard (January polish 4c): today's three stops as pictures with a tick when done, today's errand,
   and a stamp for every job she has tried (jobs/errand.js Errand.today()). */
const STOP_PIC={cafe:'world/building-cafe',lumi:'world/building-boutique',clinic:'world/building-clinic',bus:'world/building-stop',mart:'world/building-shop',
 home:'world/building-home',street:'characters/portrait-passer-lily',bakery:'world/building-bakery',noodles:'world/building-noodles',farmhouse:'world/building-farmhouse',
 tailor:'world/building-tailor',barber:'world/building-barber',school:'world/building-school'};
const niceName=n=>String(n||'').toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase());
function boardScreen(){const UI=window.UI,S=ST(),Dd=D();return new Promise(res=>{UI.open(false);
 const hd=UI.el('div','','nm alive-room-h');UI.el('span','Today','',hd);UI.el('span','Day '+(S.day||1),'alive-n',hd);
 const day=(Dd.DAYS||[])[(S.day||1)-1]||[],row=UI.el('div','','alive-board');
 day.forEach((id,i)=>{const sh=Dd.SHOPS[id]||{},done=S.phase!=='tasks'||i<S.visit,now_=S.phase==='tasks'&&i===S.visit;
  const c=UI.el('div','','alive-stop'+(done?' done':'')+(now_?' now':''),row);UI.el('span',String(i+1),'alive-stop-n',c);
  const f=STOP_PIC[id];if(f){const im=document.createElement('img');im.src='assets/'+f+'.png';im.alt='';c.appendChild(im)}
  UI.el('span',niceName(sh.name||id),'alive-stop-t',c);UI.el('span',sh.npc?niceName(sh.npc):'','alive-stop-w',c);if(done)UI.el('span','✓','alive-stop-ok',c)});
 const er=window.Errand&&Errand.today&&Errand.today();
 if(er&&er.goal){const e=UI.el('div','','alive-errand'+(er.state==='done'?' done':''));UI.el('span','Favour','alive-errand-h',e);UI.el('span',er.goal+(er.boss?'  ('+er.boss+')':''),'alive-errand-t',e);if(er.state==='done')UI.el('span','✓','alive-stop-ok',e)}
 const jobs=window.Jobs&&Jobs.list?Object.values(Jobs.list).filter(j=>!window.Town||!Town.place||j.place===Town.place):[];
 if(jobs.length){const tried=new Set((er&&er.tried)||[]);const st=UI.el('div','','alive-stamps');UI.el('div','Jobs tried  ·  '+jobs.filter(j=>tried.has(j.id)).length+' / '+jobs.length,'alive-stamps-h',st);
  const g=UI.el('div','','alive-stamps-g',st);jobs.forEach(j=>{const b=UI.el('span','','alive-stamp'+(tried.has(j.id)?' on':''),g);UI.el('span',tried.has(j.id)?'★':'','alive-stamp-i',b);UI.el('span',j.title||j.id,'alive-stamp-t',b)})}
 const cc=UI.el('div','','center');const x=iconBtn('tick','OK',cc);x.dataset.go=1;x.onclick=()=>res();
 UI.onKey=k=>{if(k==='escape'||k==='e'){res();return true}};
 window.Snd&&Snd.say(TOWN().boardSay||"Here's your plan for today!",'nar')})}
function roomScreen(){const UI=window.UI,S=ST(),m=mem();return new Promise(res=>{const all=(TOWN().decor||[]).filter(d=>painted()?!!d.skin:!d.skin);
 const placedSlot=id=>Object.keys(m.place).find(s=>m.place[s]===id);
 const placeIt=it=>{const slot=(it.slots||[]).find(s=>!m.place[s])||(it.slots||[])[0];if(!slot)return;m.place[slot]=it.id;const xy=V34()?SLOTS34[slot]:SLOTS[slot];if(xy)sparkleAt(xy[0]+(V34()?0:8),xy[1]+(V34()?0:8),10);sfx('star')};
 const draw=()=>{UI.open(false);const hd=UI.el('div','','nm alive-room-h');UI.el('span','Decorate','',hd);{const n=UI.el('span','','alive-n',hd);if(window.Icons)n.appendChild(Icons.el('coin',2));n.appendChild(document.createTextNode(' '+S.coins))}
  const row=UI.el('div','','alive-room');
  all.forEach((it,i)=>{const own=!!m.decor[it.id],at=placedSlot(it.id),b=UI.el('button','','alive-thing'+(at?' on':'')+(own?'':' shop'),row);if(i<9)b.dataset.k=i+1;
   const e=UI.el('span',DECOR_PIC[it.id]||ART34[it.id]||it.id==='rug'?'':it.pic,'alive-pic',b);if(!own&&!it.price)b.classList.add('locked');
   // the same picture as in her room, not an emoji
   {const f=DECOR_PIC[it.id]||(ART34[it.id]&&'prop-'+ART34[it.id].p)||(it.id==='rug'&&'prop-rug');if(f){const im=document.createElement('img');im.src='assets/world/'+f+'.png';im.alt='';im.className='alive-thing-img'+(it.skin?' skin':'');e.appendChild(im)}}
   {const tg=UI.el('span','','alive-tag2',b),ic=n=>{if(window.Icons)tg.appendChild(Icons.el(n,2))};if(at)ic('tick');else if(!own){if(it.price){ic('coin');tg.appendChild(document.createTextNode(String(it.price)))}else ic('lock')}}
   b.onclick=()=>{if(at){delete m.place[at];sfx('pop')}else if(own)placeIt(it);else if(it.price&&S.coins>=it.price){S.coins-=it.price;m.decor[it.id]=1;hudNum();placeIt(it)}
    else{sfx('no');b.classList.remove('alive-shake');void b.offsetWidth;b.classList.add('alive-shake');return}save();draw()}});
  const cc=UI.el('div','','center');const x=iconBtn('tick','OK',cc);x.dataset.go=1;x.onclick=()=>res();
  UI.onKey=k=>{if(k==='escape'||k==='e'){res();return true}}};
 draw();if(!m.roomHello){m.roomHello=1;save()}window.Snd&&Snd.say(TOWN().roomSay||'Make your room cozy!','nar')})}

/* ======================================================================
   4. The word album: every word she learns becomes a sticker.
   ====================================================================== */
function albumScreen(){const UI=window.UI,S=ST(),m=mem(),Dd=D();return new Promise(res=>{UI.open(true);const known=Object.keys(S.known||{}),all=Object.keys(Dd.WORDS);
 const gold=w=>!!(window.Memory&&Memory.mastered(w)),nGold=known.filter(gold).length;
 UI.head('My words  ·  '+known.length+' / '+all.length+(nGold?'  ·  Mastered '+nGold:''));const wrap=UI.el('div','','alive-album');let cards=[],sel=0;
 const inShop=new Set();Object.values(Dd.SHOPS).forEach(sh=>sh.words.forEach(w=>inShop.add(w)));const extra=known.filter(w=>Dd.WORDS[w]&&!inShop.has(w));
 const secs=Object.keys(Dd.SHOPS).map(id=>({id,sh:Dd.SHOPS[id]}));if(extra.length)secs.push({id:'more',sh:{name:'More words',goPic:'📒',words:extra}});
 secs.forEach(({id,sh})=>{const sec=UI.el('div','','alive-sec',wrap);const hd=UI.el('div','','alive-sec-h',sec);{const ic=UI.el('span','','ico',hd),nm=({cafe:'shop',lumi:'bag',clinic:'heart',bus:'map',mart:'shop',home:'house',street:'map',more:'book'})[id]||'book';if(window.Icons&&Icons.el)ic.appendChild(Icons.el(nm,2));else ic.textContent=sh.goPic}UI.el('span',({cafe:'Café'})[id]||(UI.nice?UI.nice(sh.name):sh.name),'',hd);
  const n=sh.words.filter(w=>S.known[w]).length;if(id==='more')sh.words=sh.words.filter(w=>S.known[w]);UI.el('span',n+' / '+sh.words.length,'alive-n',hd);const grid=UI.el('div','','alive-grid',sec);
  sh.words.forEach((w,i)=>{const have=!!S.known[w],fresh=have&&!m.album[w]&&(S.todayWords||[]).includes(w),wd=Dd.WORDS[w];const b=UI.el('button','','alive-st'+(have?'':' empty')+(fresh?' fresh':''),grid);
   if(have){b.style.setProperty('--tilt',(((i*37)%7)-3)+'deg');const p=UI.el('span','','alive-pic alive-card',b);UI.pic(w,false,p);UI.el('span',wd.t,'alive-w',b);if(gold(w)){b.classList.add('gold');const g=UI.el('span','','alive-gold',b);if(window.Icons&&Icons.el)g.appendChild(Icons.el('star',1))}
    b.onclick=()=>{sfx('pop');window.Snd&&Snd.say(wd.t);m.album[w]=1;b.classList.remove('fresh')}}
   else{UI.el('span','?','alive-q',b);b.disabled=true}cards.push(b)})});
 known.forEach(w=>{});setTimeout(()=>{known.forEach(w=>m.album[w]=m.album[w]||0);},0);
 const cc=UI.el('div','','center');const x=iconBtn('tick','OK',cc);x.dataset.go=1;x.onclick=()=>{known.forEach(w=>m.album[w]=1);save();res()};sfx('page');
 const live=cards.filter(b=>!b.disabled);const focus=i=>{if(!live.length)return;sel=(i+live.length)%live.length;live.forEach(b=>b.classList.remove('sel'));live[sel].classList.add('sel');live[sel].scrollIntoView({block:'nearest'})};
 UI.onKey=k=>{if(k==='escape'||k==='b'){x.click();return true}if(k==='arrowright'||k==='d'){focus(sel+1);return true}if(k==='arrowleft'||k==='a'){focus(sel-1);return true}
  if(k==='arrowdown'||k==='s'){focus(sel+6);return true}if(k==='arrowup'||k==='w'){focus(sel-6);return true}if((k==='e'||k===' ')&&live[sel]){live[sel].click();return true}};
 if(live.length)focus(0)})}
// The book can only be opened while she walks freely: never during a game, a test, a lesson or any other screen.
A.locks=0;A.lockBook=on=>{A.locks=Math.max(0,A.locks+(on?1:-1))};
A.bookLocked=()=>{const e=ET();return !e||e.G.busy||!!(window.UI&&UI.isOpen)||A.locks>0||!!document.querySelector('#box.full[style*="flex"]')};
A.album=()=>{if(A.bookLocked())return;ET().run(albumScreen)};
function bookButton(){const b=$('b-album');if(!b)return;const lk=A.bookLocked();if(b.classList.contains('alive-locked')!==lk){b.classList.toggle('alive-locked',lk);b.setAttribute('aria-disabled',lk?'true':'false');b.title=lk?'My words: after the game':'My words (B)'}}
// Today's stickers on the diary page before sleep.
A.diaryStickers=function(){const box=$('box');if(!box)return;const S=ST();const n=(S.todayWords||[]).length;if(!n)return;const head=box.querySelector('.nm');if(!head)return;
 const s=document.createElement('div');s.className='alive-diary-note';if(window.Icons&&Icons.el){s.appendChild(Icons.el('book',2));s.appendChild(document.createTextNode(' +'+n))}else s.textContent='📒 +'+n;head.appendChild(s);setTimeout(()=>sfx('page'),300)};

/* ======================================================================
   What she can press E on (called from main.js findTarget)
   ====================================================================== */
A.target=function(scene){try{const e=ET();if(!e)return null;
 if(scene==='out'){const pt=null;const f=nearFirefly();if(f)return{label:'Firefly',act:()=>e.run(()=>catchFirefly(f))};const p=nearPasser();if(p)return{label:'Talk',act:()=>talkToPasser(p)};const s=nearSecret();if(s)return{label:s.label||'Look',act:()=>{A.lastPokeX=e.P.x;pokeSecret(s)}};return pt}
 if(scene==='home'){const P=e.P;const dp=painted()?[158,112]:V34()?DECO34:[200,138];if(Math.hypot(P.x-dp[0],P.y-dp[1])<16)return{label:'Decorate',act:()=>e.run(roomScreen)};return null}
 return null}catch(err){return null}};

/* ======================================================================
   Start: HUD album button, B key, milestones check.
   ====================================================================== */
function boot(){const map=$('b-map');if(map&&!$('b-album')){const b=document.createElement('button');b.id='b-album';b.title='My words (B)';b.setAttribute('aria-label','My words');b.textContent='📒';
  if(window.Icons&&Icons.el){try{b.textContent='';b.appendChild(Icons.el('book',2))}catch(e){b.textContent='📒'}}b.className=map.className;const lk=document.createElement('span');lk.className='alive-lock';if(window.Icons&&Icons.el){try{lk.appendChild(Icons.el('lock',1))}catch(e){lk.textContent='🔒'}}else lk.textContent='🔒';b.appendChild(lk);
  map.parentNode.insertBefore(b,map.nextSibling);b.onclick=()=>{if(A.bookLocked()){sfx('no');b.classList.remove('alive-shake');void b.offsetWidth;b.classList.add('alive-shake');return}A.album()}}
 window.addEventListener('keydown',ev=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName))return;if(A.bookLocked())return;if(ev.key.toLowerCase()==='b'){ev.preventDefault();A.album()}});
 setInterval(()=>{const e=ET();if(e&&e.S()&&!e.G.busy)checkMilestones()},1500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
// For tests: lets a script see Alive's state.
A._debug={passers,pet,trail,route,petSpot:(...a)=>petSpot(...a),mem,today,MUSIC,AU,canSay,checkMilestones};
})();

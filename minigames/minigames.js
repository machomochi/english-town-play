/* EnglishTown action mini-games: Barista Rush, Stock the Shelf, Minibus Run, Kitchen Catch.
   Plain script, no modules, no network: works from file://.
   Hook:  MiniGames.start(name, {words, ctx, mount, onDone})
     name   'barista' | 'shelf' | 'minibus' | 'kitchen'
     words  [{id, t, p, thing, col, key}]  (DATA.WORDS entries) or plain strings
     ctx    {known:[ids], shopWords:[ids], hints}  optional
     mount  element to draw in (the open #box overlay); a canvas fills it
     onDone({score, total, missed:[ids], stars, coins, noHeart:true, quit})
   Shared game feel (sounds, coins, tip jar, streak notes, round shape, adapting speed) lives in Feel, Director and Runner.
*/
(function(global){
'use strict';
const W=320,H=180,K='#2b2b2b',S=2; /* logical 320x180 pixel grid drawn at 2x so text stays sharp */
const FONT='"Jersey 15","Press Start 2P",ui-monospace,monospace';   /* titles, numbers, key caps (UI spec) */
const WFONT='"Andika","Segoe UI",system-ui,sans-serif';            /* any word she is learning (UI spec) */
/* card look for the built-in Match game (js/games.js); loaded once, from this folder */
try{if(document.head&&!document.getElementById('et-cards-css')){const l=document.createElement('link');l.id='et-cards-css';l.rel='stylesheet';const me=document.currentScript&&document.currentScript.src;l.href=me?me.replace(/[^/]*$/,'cards.css'):'minigames/cards.css';document.head.appendChild(l);}}catch(e){}
const reduceMotion=!!(global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ================= drawing helpers ================= */
function R(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);}
function txt(c,s,x,y,col,size,align,word){c.font=(size||9)+'px '+(word?WFONT:FONT);c.textAlign=align||'center';c.textBaseline='middle';c.fillStyle=col||'#fff';c.fillText(s,Math.round(x),Math.round(y)+(word?0:0.5));}
function wtxt(c,s,x,y,col,size,align){txt(c,s,x,y,col,size||9,align,true);}
function txtW(c,s,size,word){c.font=(size||9)+'px '+(word?WFONT:FONT);return c.measureText(s).width;}
function spr(c,m,x,y,p,flip){x=Math.round(x);y=Math.round(y);for(let j=0;j<m.length;j++){const r=m[j];for(let i=0;i<r.length;i++){const col=p[r[flip?r.length-1-i:i]];if(col){c.fillStyle=col;c.fillRect(x+i,y+j,1,1);}}}}
function frame(c,x,y,w,h,fill,edge){R(c,x,y,w,h,edge||K);R(c,x+1,y+1,w-2,h-2,fill);}
function glow(c,x,y,w,h,t){const a=0.55+0.45*Math.sin(t*6);c.globalAlpha=a;c.strokeStyle='#ffd43b';c.lineWidth=2;c.strokeRect(Math.round(x)-2,Math.round(y)-2,w+4,h+4);c.globalAlpha=1;}
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ================= pixel icons (12x12) ================= */
const IP={k:K,w:'#f7f7f5',b:'#6b3f1f',B:'#c08a4e',y:'#f2c230',Y:'#ffe9a8',r:'#d8343a',R:'#8e1c22',g:'#2e9b57',G:'#7ec850',o:'#f28c28',O:'#ffb35c',s:'#c9c9c9',l:'#9aa3ad',u:'#5aa0d8',U:'#bfe4fa',p:'#ef8fb4',n:'#f3d98b',e:'#fff3d6'};
const ICON={
coffee:["...s...s....","....s...s...","...s...s....","............",".kkkkkkkkk..",".kbbbbbbbkkk",".kwwwwwwwk.k",".kwwwwwwwk.k",".kwwwwwwwkkk","..kwwwwwk...","kkkkkkkkkkk.",".kkkkkkkkk.."],
tea:["............",".....kk.....","....kRRk....","...kkkkkk...","..krrrrrrk.k","kkrwrrrrrkkk","k.krwrrrrrk.","kkrrrrrrrrk.","..krrrrrrrk.","..krrrrrrrk.","...kkkkkkk..","............"],
milk:["............","....kkkk....","...kwwwwk...","..kwwwwwwk..","..kkkkkkkk..","..kwwwwwwk..","..kuuuuuuk..","..kuwwwwuk..","..kuwwwwuk..","..kuuuuuuk..","..kwwwwwwk..","..kkkkkkkk.."],
water:["....kkkk....","....kllk....","....kkkk....","...kUUUUk...","..kUUUUUUk..","..kUwUUUUk..","..kuuuuuuk..","..kuwuuuuk..","..kuuuuuuk..","..kuuuuuuk..","..kuuuuuuk..","...kkkkkk..."],
juice:["........rr..",".......r....","..kkkkkrkk..","..kYYYYrYk..","..koooorok..","..koyooook..","..kooooook..","..kooooook..","...kooook...","...kooook...","...kkkkkk...","............"],
cake:["............","............",".....kk.....","....krrk....","..kkkkkkkk..",".kppppppppk.",".kwwwwwwwwk.",".kYYYYYYYYk.",".kppppppppk.",".kYYYYYYYYk.",".kkkkkkkkkk.","............"],
egg:["............","....kkkk....","...keeeek...","..keeeeeek..","..keeeeeek..",".keeeeeeeek.",".keweeeeeek.",".keeeeeeeek.",".keeeeeeesk.","..keeeeesk..","...kkkkkk...","............"],
bread:["............","............","...kkkkkk...","..kBBBBBBk..",".kBByBBBBBk.",".kBBBBBBBBk.",".kBBBBBBBBk.",".kBYYYYYYBk.",".kBYYYYYYBk.",".kBYYYYYYBk.",".kkkkkkkkkk.","............"],
rice:["............","............","...kkkkkk...","..kwwwwwwk..",".kwwwswwwwk.","kkkkkkkkkkkk","kuuuuuuuuuuk",".kuwuuuuuuk.",".kuuuuuuuuk.","..kuuuuuuk..","...kkkkkk...","............"],
noodles:["...........k","..........k.",".........k..","..nnnnnnk...",".nnknnnknn..","kkkkkkkkkkkk","krrrrrrrrrrk",".krrwrrrrrk.",".krrrrrrrrk.","..krrrrrrk..","...kkkkkk...","............"],
apple:["......k.....",".....kGG....","...kkkkkk...","..krrrrrrk..",".krwrrrrrrk.",".krwrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.","..krrrrrrk..","...kk..kk...","............"],
banana:["............","..........kk","..........kk",".........kyk","........kyyk","......kkyyk.","...kkkyyyyk.",".kkyyyyyyk..","kyyyyyyykk..","kkyyyyykk...",".kkkkkk.....","............"],
orange:["............",".....kGk....","...kkkkkk...","..kooooook..",".kOoooooook.",".kOoooooook.",".kooooooook.",".kooooooook.",".kooooooook.","..kooooook..","...kkkkkk...","............"],
bag:["............","....kkkk....","...k....k...","...k....k...",".kkkkkkkkkk.",".kcccccccck.",".kcwcccccck.",".kcccccccck.",".kcccyyccck.",".kcccccccck.",".kcccccccck.",".kkkkkkkkkk."],
hat:["............","............","............","....kkkk....","...kcccck...","..kcwcccck..","..kcccccck..","..kyyyyyyk..","kkkkkkkkkkkk","kcccccccccck","kkkkkkkkkkkk","............"],
shoes:["............","............","............","..kkkk......","..kcck......","..kcckkkk...","..kccccccck.","..kcccccccck","..kwwwwwwwwk","..kkkkkkkkkk","............","............"],
dress:["....k..k....","....kkkk....","...kcccck...","...kcwcck...","...kcccck...","..kkyyyykk..","..kcccccck..",".kccwcccccK.",".kcccccccck.","kccccccccccK","kkkkkkkkkkkk","............"],
shirt:["............","..kkk..kkk..",".kcccwwccck.","kccccwwcccck","kckcccccckck","kk.kcccck.kk","...kcccck...","...kcccck...","...kcccck...","...kcccck...","...kkkkkk...","............"],
left:["............","............","....k.......","...kuk......","..kuukkkkkk.",".kuuuuuuuuuk",".kuuuuuuuuuk","..kuukkkkkk.","...kuk......","....k.......","............","............"],
stop:["...kkkkkk...","..krrrrrrk..",".krrrrrrrrk.","krrrrrrrrrrk","krrrrrrrrrrk","krwwwwwwwwrk","krwwwwwwwwrk","krrrrrrrrrrk","krrrrrrrrrrk",".krrrrrrrrk.","..krrrrrrk..","...kkkkkk..."]
};
ICON.right=ICON.left.map(r=>r.split('').reverse().join(''));
(function(){const m=ICON.left,n=m.length,out=[];for(let i=0;i<n;i++){let s='';for(let j=n-1;j>=0;j--)s+=m[j][i];out.push(s.replace(/u/g,'g'));}ICON.go=out;ICON.up=out;
 const d=[];for(let i=n-1;i>=0;i--)d.push(out[i]);ICON.down=d;})();
const ALIAS={'milk tea':'tea',shoe:'shoes',noodle:'noodles',straight:'go','go straight':'go'};
const COLOURS={red:'#e03a2a',blue:'#2f6fd0',green:'#2e9b57',yellow:'#ffd43b',black:'#1a1a1a',white:'#ffffff',pink:'#ef8fb4',orange:'#f28c28',brown:'#8a5a32'};
/* what kind of word: only things you can hand over, shelve or catch go into those games */
const FOOD=new Set(['coffee','tea','milk','water','juice','cake','bread','egg','apple','banana','orange','rice','noodles','milk tea']);
const CLOTHES=new Set(['hat','bag','shoes','shoe','dress','shirt','cap','skirt','jacket','scarf','sunglasses']);
function baseNoun(w){let t=(w.t||w.id||'').toLowerCase().trim();const p=t.split(' ');if(p.length>1&&COLOURS[p[0]])t=p.slice(1).join(' ');return ALIAS[t]||t;}
function isFood(w){return !w.key&&(FOOD.has(baseNoun(w))||FOOD.has(String(w.id)));}
const DRINKS=new Set(['coffee','tea','milk','water','juice','milk tea']);
/* things that make sense falling from the kitchen pass and landing on a tray: solid food, not drinks or words like hello */
function isSolid(w){return isFood(w)&&!DRINKS.has(baseNoun(w))&&!DRINKS.has(String(w.id));}
function isThing(w){return !w.key&&(isFood(w)||CLOTHES.has(baseNoun(w)));}
/* pixel word cards from assets/cards/card-<id>.png (48x48), drawn at 24 logical px = 48 screen px */
const CARD_DIR=(function(){try{const me=document.currentScript&&document.currentScript.src;if(me)return me.replace(/minigames\/[^/]*$/,'assets/cards/');}catch(e){}return 'assets/cards/';})();
const cardCache={};
function cardImg(word){const id=String(word.id||'');if(!id||/\s/.test(id))return null;let im=cardCache[id];
 if(im===undefined){im=new Image();im.onerror=()=>{cardCache[id]=null;};im.src=CARD_DIR+'card-'+id+'.png';cardCache[id]=im;}
 return im&&im.complete&&im.naturalWidth?im:null;}
const iconCache={};
function iconCanvas(word){
 const key=(word.t||'')+'|'+(word.col||'')+'|'+(word.p||'');
 if(iconCache[key])return iconCache[key];
 const cv=document.createElement('canvas');cv.width=12;cv.height=12;const c=cv.getContext('2d');
 let t=(word.t||'').toLowerCase().trim();t=ALIAS[t]||t;
 let tint=word.tint||'#d8343a',noun=t;
 const parts=t.split(' ');
 if(parts.length>1&&COLOURS[parts[0]]){tint=COLOURS[parts[0]];noun=ALIAS[parts.slice(1).join(' ')]||parts.slice(1).join(' ');}
 if(ICON[noun]){spr(c,ICON[noun],0,0,Object.assign({},IP,{c:tint}));}
 else if(word.col||COLOURS[t]){const col=word.col||COLOURS[t];c.fillStyle=K;c.beginPath();c.arc(6,6,5.5,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(6,6,4.5,0,7);c.fill();}
 else{iconCache[key]=null;return null;}
 iconCache[key]=cv;return cv;
}
/* draws a word's picture at x,y with size s*12; falls back to the emoji from DATA */
function drawIcon(c,word,x,y,s){
 s=s||1;if(word.draw){word.draw(c,Math.round(x),Math.round(y),s);return;} /* a game's own pixel picture (Barista Rush drinks) */const card=cardImg(word);
 if(card){c.imageSmoothingEnabled=false;c.drawImage(card,Math.round(x),Math.round(y),12*s,12*s);return;}
 const ic=iconCanvas(word);
 if(ic){c.imageSmoothingEnabled=false;c.drawImage(ic,Math.round(x),Math.round(y),12*s,12*s);return;}
 if(word.p){c.font=(11*s)+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(word.p,Math.round(x+6*s),Math.round(y+6.5*s));return;}
 drawIcon.misses=(drawIcon.misses|0)+1; /* counted by the checks: a letter box means a missing picture */
 frame(c,x,y,12*s,12*s,'#fff');txt(c,(word.t||'?')[0].toUpperCase(),x+6*s,y+6*s+1,K,8);
}

/* ================= people sprites (same as the street) ================= */
const GF=["..gggggg..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","khssmmsshk","hkrrwwrrkh","krrrwwrrrk","kswwRRwwsk","kswtRRwwsk",".kjjRRjjk.",".kjjkkjjk.",".kjk..kjk.",".kbk..kbk."];
const NS=["..kkkkkk..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","kssssssssk",".kssppssk.",".kpppppppk","kppppppppk","ksppppppsk",".kbbbbbbk.",".kbbkkbbk.",".kbk..kbk.",".kkk..kkk."];
const PAL={me:{k:K,h:'#3b2418',s:'#f5d2b8',m:'#d46a72',g:'#1e1e1e',w:'#f7f7f5',r:'#c62a2f',R:'#8e1c22',t:'#a3202c',j:'#4b5160',b:'#f0f0ee'},
 bf:{k:K,h:'#1e1e1e',s:'#e8c4a0',p:'#3f6fa8',b:'#2b3e5c'},
 chef:{k:K,h:'#f7f7f5',s:'#f0c9a0',p:'#f7f7f5',b:'#333'},
 driver:{k:K,h:'#666',s:'#e8b88a',p:'#2e8b57',b:'#333'}};
const CUST=[{k:K,h:'#3b2418',s:'#f5d2b8',p:'#e07a5f',b:'#3d405b'},{k:K,h:'#1e1e1e',s:'#e8b88a',p:'#81b29a',b:'#333'},{k:K,h:'#8a5a32',s:'#f0c9a0',p:'#f2cc8f',b:'#5a3a22'},
 {k:K,h:'#555',s:'#f5d2b8',p:'#9b8ec4',b:'#2b2b2b'},{k:K,h:'#c08a4e',s:'#f5d2b8',p:'#5aa0d8',b:'#2b3e5c'},{k:K,h:'#1e1e1e',s:'#d9a77c',p:'#ef8fb4',b:'#444'}];
function person(c,x,y,pal,hop,flip,big){if(!big){spr(c,pal===PAL.me?GF:NS,x-5,y-14-(hop||0),pal,flip);return;}c.save();c.translate(Math.round(x)-10,Math.round(y)-28-(hop||0));c.scale(2,2);spr(c,pal===PAL.me?GF:NS,0,0,pal,flip);c.restore();}
function hopY(t){return t>0?Math.round(Math.sin(Math.PI*(1-t/0.3))*4):0;}
function heart(c,x,y){const m=[".kk.kk.","krrkrrk","krrrrrk",".krrrk.","..krk..","...k..."];spr(c,m,x,y,{k:K,r:'#e84a5f'});}
function speaker(c,x,y,on,t){R(c,x,y+3,3,4,K);R(c,x+3,y+1,1,8,K);R(c,x+4,y,1,10,K);if(on){const a=Math.floor(t*6)%3;if(a>=0)R(c,x+6,y+3,1,4,K);if(a>=1)R(c,x+8,y+2,1,6,K);if(a>=2)R(c,x+10,y+1,1,8,K);}else{R(c,x+6,y+4,1,2,K);}}
const PH_CAP={W:'↑',A:'←',S:'↓',D:'→'}; /* phones: arrows for the joystick, a round tap mark for the action button */
function keycap(c,x,y,label,on,lit,t){if(global.PHONE&&typeof label==='string'){if(PH_CAP[label])label=PH_CAP[label];else{const cx=x+7,cy=y+7;c.fillStyle=K;c.beginPath();c.arc(cx,cy,7,0,7);c.fill();c.fillStyle=on?'#ffd43b':'#f4ecd8';c.beginPath();c.arc(cx,cy,6,0,7);c.fill();c.fillStyle=K;c.beginPath();c.arc(cx,cy,2.5,0,7);c.fill();if(lit)glow(c,x,y,14,14,t);return;}}frame(c,x,y,14,14,on?'#ffd43b':'#f4ecd8');R(c,x+1,y+12,12,1,'#bdb4a6');if(typeof label==='string')txt(c,label,x+7,y+6.5,K,13.5);else label(x+1,y+1);if(lit)glow(c,x,y,14,14,t);}

/* ================= Feel: sounds made by the browser ================= */
const Sound={ctx:null,
 init(){try{if(!this.ctx){const A=global.AudioContext||global.webkitAudioContext;if(A)this.ctx=new A();}if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();}catch(e){this.ctx=null;}},
 tone(f,d,type,vol,f2,delay){const a=this.ctx;if(!a||(global.Snd&&global.Snd.muted))return;try{const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.06,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.03);}catch(e){}},
 right(n){const N=[523,587,659,784,880,1047,1175,1319,1568,1760,2093];const f=N[Math.min(n,N.length-1)];this.tone(f,0.08,'square',0.05);this.tone(f*1.5,0.12,'square',0.045,null,0.07);},
 wrong(){this.tone(260,0.22,'triangle',0.09,170);},
 pick(){this.tone(620,0.06,'square',0.04,880);},
 place(){this.tone(330,0.08,'triangle',0.08,240);},
 coin(){this.tone(1319,0.05,'square',0.03);this.tone(1760,0.08,'square',0.03,null,0.05);},
 boing(){this.tone(160,0.22,'sine',0.12,540);this.tone(540,0.14,'sine',0.07,180,0.2);},
 star(i){const f=[784,988,1319][i]||1319;this.tone(f,0.16,'square',0.05);this.tone(f*2,0.12,'triangle',0.03,null,0.06);},
 honk(){this.tone(392,0.1,'square',0.04);this.tone(494,0.12,'square',0.04,null,0.11);},
 brake(){this.tone(150,0.14,'sawtooth',0.03,90);},
 pop(){this.tone(880,0.05,'triangle',0.05,440);},
 bang(){const a=this.ctx;if(!a||(global.Snd&&global.Snd.muted))return;try{const n=Math.floor(a.sampleRate*0.35),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const src=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=900;gn.gain.value=0.35;src.connect(f);f.connect(gn);gn.connect(a.destination);src.start();}catch(e){}
  this.tone(110,0.25,'sine',0.2,45);}
};
function speakFallback(text,slow){try{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=slow?0.55:0.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}

/* ================= Director: the shape of a round ================= */
function Director(words,isNew,cfg){
 this.words=words;this.cfg=cfg;
 const fresh=words.filter(isNew),known=words.filter(w=>!isNew(w));
 this.fresh=fresh;
 const q=[];
 q.push({word:fresh[0]||words[0],phase:'show',pic:true,text:true,demo:true});
 let warm=shuffle(known.length?known:words).slice(0,cfg.warm);
 while(warm.length<cfg.warm&&words.length)warm.push(pick(words));
 warm.forEach(w=>q.push({word:w,phase:'warm',pic:false,text:true,slow:true}));
 fresh.slice(0,2).forEach(w=>q.push({word:w,phase:'new',pic:false,text:true}));
 let rush=[];fresh.slice(0,2).forEach(w=>{rush.push(w,w);});
 const pool=shuffle(words);let i=0;while(rush.length<cfg.rush){rush.push(pool[i%pool.length]);i++;}
 rush=shuffle(rush.slice(0,cfg.rush));
 for(let k=1;k<rush.length;k++)if(rush[k]===rush[k-1]){const j=(k+1)%rush.length;[rush[k],rush[j]]=[rush[j],rush[k]];}
 rush.forEach(w=>q.push({word:w,phase:'rush',pic:false,text:false}));
 this.q=q;this.finale=false;this.cur=null;
 this.total=0;this.right=0;this.streak=0;this.best=0;this.missRun=0;this.rightRun=0;
 this.miss={};this.again={};this.met=[];this.slow=false;this.speed=1;
}
Director.prototype.next=function(){
 let t;
 if(this.q.length)t=Object.assign({},this.q.shift());
 else if(!this.finale){this.finale=true;
  let best=null,n=0;for(const id in this.miss)if(this.miss[id]>n){n=this.miss[id];best=id;}
  const w=(best&&this.words.find(x=>x.id===best))||this.fresh[this.fresh.length-1]||pick(this.words);
  t={word:w,phase:'finale',pic:false,text:false,special:true};}
 else return null;
 if(this.slow)t.text=true; /* struggling: the written word comes back; the picture still only as a hint */
 if(this.met.indexOf(t.word)<0)this.met.push(t.word);
 this.cur=t;return t;
};
Director.prototype.result=function(ok,turn){
 const t=turn||this.cur;if(!t||t.demo)return;
 this.total++;
 if(ok){this.right++;this.streak++;this.best=Math.max(this.best,this.streak);this.rightRun++;this.missRun=0;
  if(this.slow&&this.rightRun>=2){this.slow=false;this.speed=Math.max(this.speed,0.85);}
  if(this.rightRun>=5){this.speed=Math.min(1.5,this.speed+0.15);this.rightRun=0;}}
 else{this.streak=0;this.rightRun=0;this.missRun++;const id=t.word.id;this.miss[id]=(this.miss[id]||0)+1;
  if((this.again[id]||0)<2&&t.phase!=='finale'){this.again[id]=(this.again[id]||0)+1;this.q.splice(Math.min(1,this.q.length),0,{word:t.word,phase:'again',pic:false,text:true});}
  if(this.missRun>=3){this.slow=true;this.speed=Math.max(0.7,this.speed-0.2);}}
};
Director.prototype.stars=function(){if(!this.total)return 1;const pct=this.right/this.total;let s=1;if(pct>=0.8)s=2;if(s===2&&this.best>=5)s=3;return s;};

/* ================= Runner: shared frame, input, coins, captions, result ================= */
const GAMES={};
const MAXCOINS=10; /* a round pays at most 10 coins (shop prices are 30 to 80) */
let active=null;
const KEYMAP={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};

function Runner(name,opts){
 this.name=name;this.opts=opts||{};this.ctx=this.opts.ctx||{};
 this.game=GAMES[name]();
 /* a game may build its own word list (Barista Rush: the drinks on its menu at her level) */
 this.words=this.game.makeWords?this.game.makeWords(this.opts.words,this.ctx,this.opts):prepWords(this.opts.words,this.game,this.ctx,name);
 const known=new Set((this.ctx.known||[]).map(String));
 const anyFlag=this.words.some(w=>w.isNew!==undefined);
 const fallbackNew=new Set(known.size||anyFlag?[]:this.words.slice(-2).map(w=>w.id));
 const isNew=w=>w.isNew!==undefined?!!w.isNew:(known.size?!known.has(w.id):fallbackNew.has(w.id));
 this.dir=new Director(this.words,isNew,this.game.cfg);
 this.auto=!!this.opts.autoplay;this.err=this.opts.autoplayErrors||0;this.timeScale=this.opts.timeScale||1;
 this.t=0;this.state='title';this.stateT=0;this.keys={};this.parts=[];this.combo=0;
 this.bubbles={};this.lives=3;this.lifeRun=0;this.lifeT=0;this.failed=false;this.jar=0;this.jarPending=0;this.jarBump=0;this.cap=null;this.speaking=0;this.turn=null;this.lastWasDemo=false;this.dead=false;this.resultSel=0;
 // canvas
 const mount=this.opts.mount;
 this.cv=document.createElement('canvas');this.cv.width=W*S;this.cv.height=H*S;
 /* the game draws on a 640x360 buffer; present() copies it to the page canvas at a whole multiple (2x, 3x) with no smoothing,
    and the browser fits that to the screen, so every pixel stays the same size (text check, 16 Dec; same as js/core/view.js) */
 this.buf=document.createElement('canvas');this.buf.width=W*S;this.buf.height=H*S;
 const st=this.cv.style;st.width='100%';st.height='100%';st.display='block';st.imageRendering='pixelated';st.background='#000';st.objectFit='contain';
 if(mount){this.prevMount={html:mount.innerHTML,pad:mount.style.padding,ov:mount.style.overflow,css:mount.style.cssText};mount.innerHTML='';mount.style.padding='0';mount.style.overflow='hidden';
  /* the town's panel (#box.full) is inset from the stage edge; a game fills the whole 16:9 stage instead (no black bars). Phones keep their own layout (css/phone.css). */
  if(mount.classList.contains('full')&&!document.body.classList.contains('phone')){const ms=mount.style;ms.left=ms.right=ms.top=ms.bottom='0';ms.maxHeight='none';ms.marginTop='0';ms.boxShadow='none';ms.background='#000';}
  mount.appendChild(this.cv);}
 else document.body.appendChild(this.cv);
 this.mark=document.createElement('span');this.mark.hidden=true;this.mark.className='mg-progress';(mount||document.body).appendChild(this.mark);
 this.c=this.buf.getContext('2d');this.c.imageSmoothingEnabled=false;this.dc=this.cv.getContext('2d');
 // a click on the picture (laptop mouse); phones call tap() from ui/parts/touch.js
 this.cv.addEventListener('pointerdown',e=>{if(this.pauseTap(e.clientX,e.clientY)||this.resultTap(e.clientX,e.clientY)){e.preventDefault();e.stopPropagation();return;} /* a word on the result card: say it, and keep the tap from closing the card */
  if(e.pointerType==='mouse'&&!document.body.classList.contains('phone')&&this.tap(e.clientX,e.clientY))e.preventDefault();});
 // keys
 this.kd=e=>this.onKey(e,true);this.ku=e=>this.onKey(e,false);this.bl=()=>{this.keys={};};
 global.addEventListener('keydown',this.kd,true);global.addEventListener('keyup',this.ku,true);global.addEventListener('blur',this.bl);
 /* pause by itself when she switches app or tab */
 this.vis=()=>{if(document.hidden)this.pause(true);};document.addEventListener('visibilitychange',this.vis);
 if(global.UI){this.prevOnKey=global.UI.onKey;global.UI.onKey=()=>true;}
 Sound.init();
 this.game.init(this);
 try{if(document.fonts&&document.fonts.load){document.fonts.load('27px "Jersey 15"');document.fonts.load('18px "Andika"');}}catch(e){}
 this.last=0;this.raf=global.requestAnimationFrame(t=>this.loop(t));
}
function wordFrom(x,ctx){
 if(x&&typeof x==='object'){const w=Object.assign({},x);w.id=String(w.id||w.t);w.t=w.t||w.word||w.id;return w;}
 const D=global.DATA&&global.DATA.WORDS;if(D&&D[x])return Object.assign({},D[x]);
 return {id:String(x),t:String(x),p:'',thing:true,col:COLOURS[x]||'',key:['left','right','go','stop','up','down'].indexOf(x)>=0?x:''};
}
function prepWords(list,game,ctx,name){
 let ws=(list&&list.length?list:DEFAULT_WORDS[name]).map(x=>wordFrom(x,ctx));
 ws=ws.filter(game.accepts);
 /* in a lesson the pool is every word she knows: the words of the place she is in come first (shelf at the tailor = clothes) */
 const shopSet=new Set((ctx.shopWords||[]).map(x=>String(x&&typeof x==='object'?x.id:x)));
 if(shopSet.size){const here=ws.filter(w=>shopSet.has(String(w.id))),rest=ws.filter(w=>!shopSet.has(String(w.id)));ws=here.length>=game.minWords?here:here.concat(rest);}
 // top up from the shop's words, then from the defaults, so a round always has enough to choose between
 const mastered=w=>{try{return !!(global.Memory&&global.Memory.mastered&&global.Memory.mastered(w.id));}catch(e){return false;}};
 /* words she has mastered (js/core/memory.js) are used only when nothing else fills the round */
 const extra0=[].concat((ctx.shopWords||[]),(ctx.known||[]),DEFAULT_WORDS[name]).map(x=>wordFrom(x,ctx)).filter(game.accepts);
 const extra=extra0.filter(w=>!mastered(w)).concat(extra0.filter(mastered));
 for(const w of extra){if(ws.length>=game.minWords)break;if(!ws.some(v=>v.id===w.id||v.t===w.t)){w.isNew=false;ws.push(w);}}
 const seen={};ws=ws.filter(w=>seen[w.t]?false:(seen[w.t]=1));
 return ws.slice(0,game.maxWords);
}
const DEFAULT_WORDS={barista:['coffee','tea','milk','water','juice','cake'],shelf:['apple','banana','orange','rice','noodles'],kitchen:['apple','banana','orange','egg','bread'],minibus:['left','right','go','stop']};
Runner.prototype.onKey=function(e,down){
 if(this.dead)return;const k=(e.key||'').toLowerCase();
 const handled=KEYMAP[k]||k==='p'||k==='e'||k==='enter'||k===' '||k==='q'||k==='h'||k==='escape'||k==='tab';
 if(!handled)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!down){if(KEYMAP[k])this.keys[KEYMAP[k]]=false;return;}
 Sound.init();
 if(e.repeat&&!KEYMAP[k])return;
 if(k==='escape'){this.finish(true);return;}
 if(this.paused){if(k==='p'||k==='e'||k==='enter'||k===' ')this.pause(false);return;}
 if(k==='p'){this.pause(true);return;}
 if(this.state==='title'){if(k==='e'||k==='enter'||k===' ')this.begin();return;}
 if(this.state==='result'){
  if(k==='e'||k==='enter'||k===' ')this.close();
  else if(KEYMAP[k]==='left')this.resultSel=Math.max(0,this.resultSel-1);
  else if(KEYMAP[k]==='right')this.resultSel=Math.min(this.dir.met.length-1,this.resultSel+1);
  if(KEYMAP[k]==='left'||KEYMAP[k]==='right'||k==='q'){const w=this.dir.met[this.resultSel];if(w)this.say(w);}
  return;}
 if(this.state!=='play')return;
 if(KEYMAP[k]){const d=KEYMAP[k];if(!e.repeat&&!this.keys[d]&&!this.isAuto()&&this.game.onDir&&!(this.lockT>0))this.game.onDir(d);this.keys[d]=true;return;}
 if(this.isAuto())return;
 if(k==='q'){this.game.onHear&&this.game.onHear();return;}
 if(k==='h'){if(this.game.onHint)this.game.onHint();else this.hint();return;}
 if(this.lockT>0)return;
 if(this.game.onKeyName&&this.game.onKeyName(k))return; /* a game may give Enter or Space its own meaning (Minibus: GO and STOP) */
 if(k==='e'||k==='enter'||k===' ')this.game.onAct&&this.game.onAct();
};
/* a tap or click on the picture: a game with onTap(x,y) picks the thing under the finger (Card Table, Hopscotch).
   Returns true when the game used it. x,y are game pixels (W x H), the canvas is drawn with object-fit: contain. */
Runner.prototype.tap=function(cx,cy){if(this.state==='title'&&this.game.card&&!this.auto){this.begin();return true;}
 if(this.state==='result'&&!this.auto&&this.stateT>0.8){this.close();return true;}
 if(this.state!=='play'||this.isAuto()||this.lockT>0||!this.game.onTap)return false;
 const r=this.cv.getBoundingClientRect();if(!r.width||!r.height)return false;const s=Math.min(r.width/W,r.height/H),ox=(r.width-W*s)/2,oy=(r.height-H*s)/2;
 return !!this.game.onTap((cx-r.left-ox)/s,(cy-r.top-oy)/s);};
/* progress marker for checks: grows with game time so a watcher sees the round moving */
Runner.prototype.tick=function(){if(this.mark)this.mark.textContent=this.state+' '+'.'.repeat(Math.floor(this.t*2)%40+1);};
/* the picture as a hint: costs that word's first-try point and its coin */
Runner.prototype.hint=function(turn){turn=turn||this.turn;if(!turn||turn.done||turn.hint)return;turn.hint=true;this.markMiss(turn);if(!turn.demo)this.ctx.hints=(this.ctx.hints|0)+1;Sound.pop();this.say(turn.word);};
Runner.prototype.isAuto=function(){return this.auto||!!(this.turn&&this.turn.demo);};
Runner.prototype.held=function(d){return !this.isAuto()&&!!this.keys[d];};
Runner.prototype.begin=function(){if(this.state!=='title')return;this.state='play';this.stateT=0;this.game.begin&&this.game.begin();};
/* pause (from Francis's version): P, the button at the right edge, or by itself when the app is hidden. Nothing moves until she taps or presses P or E. */
const PB={x:302,y:46,w:15,h:15};
Runner.prototype.pause=function(on){if(on&&(this.state!=='play'||this.auto||this.dead))return;this.paused=!!on;this.keys={};if(on)Sound.pop&&Sound.pop();};
Runner.prototype.pauseTap=function(cx,cy){if(this.paused){this.pause(false);return true;}
 if(this.state!=='play'||this.auto)return false;
 const r=this.cv.getBoundingClientRect();if(!r.width||!r.height)return false;const s=Math.min(r.width/W,r.height/H),x=(cx-r.left-(r.width-W*s)/2)/s,y=(cy-r.top-(r.height-H*s)/2)/s;
 if(x>=PB.x-5&&x<=PB.x+PB.w+3&&y>=PB.y-5&&y<=PB.y+PB.h+5){this.pause(true);return true;}return false;};
Runner.prototype.drawPause=function(c){
 if(!this.paused){if(this.state==='play'&&!this.auto){frame(c,PB.x,PB.y,PB.w,PB.h,'#fdf8ec');R(c,PB.x+4,PB.y+4,2,7,K);R(c,PB.x+9,PB.y+4,2,7,K);}return;}
 c.globalAlpha=0.7;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 frame(c,100,56,120,64,'#fdf8ec');R(c,101,57,118,18,'#8e1c22');txt(c,'Paused',160,66,'#fff',13.5);
 const ph=!!global.PHONE,bx=112,by=88,bw=96,bh=20,on=Math.sin(this.t*4+Date.now()/250)>0.6;frame(c,bx,by,bw,bh,on?'#25917f':'#1f7a6c');
 if(ph)wtxt(c,'Tap to go on',bx+bw/2,by+bh/2,'#fff',9);else{txt(c,'Go on',bx+bw/2-12,by+bh/2,'#fff',12);keycap(c,bx+bw/2+18,by+3,'E',true,false,this.t);}};
/* the progress line along the bottom: how far through the round she is */
Runner.prototype.drawLine=function(c){if(this.state!=='play')return;const pl=this.plan();if(!(pl.n>0))return;
 const f=Math.min(1,pl.done/pl.n);R(c,0,H-2,W,2,'rgba(20,22,28,0.45)');R(c,0,H-2,Math.round(W*f),2,'#ffd43b');};
Runner.prototype.loop=function(t){
 if(this.dead)return;
 let left=Math.min(0.05,(t-this.last)/1000||0)*this.timeScale;this.last=t;
 /* small steps, so a fast check run (timeScale up to 12) never skips a catch */
 if(this.paused)left=0;
 while(left>0&&!this.dead){const dt=Math.min(0.05,left);left-=dt;this.t+=dt;this.stateT+=dt;this.update(dt);}
 if(this.dead)return;this.draw();
 this.raf=global.requestAnimationFrame(x=>this.loop(x));
};
Runner.prototype.update=function(dt){
 if(this.speaking>0)this.speaking-=dt;if(this.lockT>0)this.lockT-=dt;
 if(this.cap){this.cap.t-=dt;if(this.cap.t<=0)this.cap=null;}
 if(this.jarBump>0)this.jarBump-=dt;
 for(const p of this.parts)p.update(dt,this);
 this.parts=this.parts.filter(p=>!p.done);
 if(this.state==='title'){if((!this.game.card&&this.stateT>2.2)||this.auto)this.begin();return;} /* a title card waits for her tap (Daniel 16 Dec) */
 if(this.state==='play'){this.game.update(dt);if(this.ending){this.ending-=dt;if(this.ending<=0)this.showResult();}}
 if(this.state==='result'&&this.auto&&this.stateT>1.5)this.close();
};
Runner.prototype.draw=function(){
 const c=this.c;c.setTransform(S,0,0,S,0,0);c.imageSmoothingEnabled=false;R(c,0,0,W,H,'#000');
 if(this.shakeT>0){this.shakeT-=1/60;c.translate(Math.round(rnd(-2,2)),Math.round(rnd(-2,2)));}
 this.game.draw(c,this.t);
 if(this.shakeT>0)c.setTransform(S,0,0,S,0,0);
 for(const p of this.parts)p.draw(c,this);
 this.drawJar(c);
 if(this.state==='play'&&this.game.hearHint!==false)this.drawHear(c);
 if(this.cap){const w=txtW(c,this.cap.s,13.5)+16,cx=this.game.capX||160;frame(c,cx-w/2,4,w,16,'#14161c','#ffd43b');txt(c,this.cap.s,cx,12,'#ffd43b',13.5);} // capX: a game whose own top-centre bubble would sit under the caption moves it
 if(this.state==='title')this.drawTitle(c);
 if(this.state==='result')this.drawResult(c);
 this.drawLine(c);this.drawPause(c);
 this.present();
};
Runner.prototype.present=function(){const cv=this.cv,dc=this.dc;if(!dc)return;
 if(!(this.fitN>0)||(this.fitT=(this.fitT|0)+1)%30===0){const r=cv.getBoundingClientRect(),dpr=global.devicePixelRatio||1,dev=Math.min(r.width||W*S,(r.height||H*S)*W/H)*dpr;
  const n=Math.max(1,Math.ceil(dev/(W*S)-0.02));if(cv.width!==W*S*n){cv.width=W*S*n;cv.height=H*S*n;}cv.style.imageRendering=Math.abs(dev-W*S*n)<1.5?'pixelated':'auto';this.fitN=n;}
 dc.setTransform(1,0,0,1,0,0);dc.imageSmoothingEnabled=false;dc.drawImage(this.buf,0,0,cv.width,cv.height);};
Runner.prototype.drawJar=function(c){
 const x=294,y=4,b=this.jarBump>0?1:0;
 R(c,x+3,y-b,16,3,K);R(c,x+4,y+1-b,14,1,'#c08a4e');
 frame(c,x,y+3-b,22,24,'#d8eef7');
 const fill=Math.min(20,Math.round(this.jar*2));
 if(fill>0){R(c,x+2,y+25-b-fill,18,fill,'#ffd43b');for(let i=0;i<fill;i+=3)R(c,x+3+(i%9),y+25-b-fill+i,3,1,'#f2a91a');}
 R(c,x+3,y+6-b,2,10,'#fff');
 /* the jar holds coins, not points: a coin beside the number */
 const nw=txtW(c,String(this.jar),13.5);{const px=Math.floor(x-18-nw);frame(c,px,y+6,x-1-px,17,'#14161c','#14161c');}txt(c,String(this.jar),x-4,y+15,'#ffd43b',13.5,'right');{const cx=x-11-nw,cy=y+14;R(c,cx-3,cy-4,7,9,K);R(c,cx-4,cy-3,9,7,K);R(c,cx-2,cy-3,5,7,'#ffd43b');R(c,cx-3,cy-2,7,5,'#ffd43b');R(c,cx-1,cy-2,2,3,'#fff6c0');R(c,cx+1,cy+1,1,2,'#f2a91a');}
 /* the round's length: "4 of 12" under the jar (hidden while the first one is shown) */
 if(this.state==='play'&&!(this.turn&&this.turn.demo&&!this.dir.total)){const pl=this.plan(),k=this.game.concurrent?pl.done:Math.min(pl.n,pl.done+Math.min(1,pl.open));
  if(pl.n>0){const s=k+' of '+pl.n,w=Math.ceil(txtW(c,s,8,true))+16,bx=W-4-w,by=y+29;frame(c,bx,by,w,11,'#fdf8ec');
   R(c,bx+3,by+2,1,7,K);R(c,bx+4,by+2,4,3,'#d2483c');wtxt(c,s,bx+10+(w-12)/2,by+5.5,K,8);}}
};
Runner.prototype.drawHear=function(c){
 const x=4,y=163,ph=!!global.PHONE;if(!ph)keycap(c,x,y,'Q',false,false,this.t);speaker(c,x+18,y+2,this.speaking>0,this.t); /* phones: touch buttons instead of key caps (ui/parts/touch.js) */
 if(this.game.hintKey!==false){if(!ph)keycap(c,x+34,y,'H',false,false,this.t);frame(c,x+51,y+1,12,12,'#fff');R(c,x+53,y+8,8,3,'#7ec850');R(c,x+54,y+3,3,3,'#ffd43b');}
 if(this.lifeT>0)this.lifeT-=1/60;
 for(let i=0;i<3;i++){const hx=x+70+i*10,hy=y+4-(this.lifeT>0?1:0);if(i<this.lives)heart(c,hx,hy);else{c.globalAlpha=0.3;heart(c,hx,hy);c.globalAlpha=1;}}
};
/* a picture under assets/ by path, loaded once; null until it has loaded (or when it is missing, so the code-drawn look stays).
   The outdoor games' painted backgrounds are assets/world/bg-<game>.png, from the art thread in Francis's style. */
const pics={};
function pic(src){let im=pics[src];if(!im){im=pics[src]=new Image();im.onerror=()=>{im.bad=1;};im.src=src;}return im.complete&&im.naturalWidth&&!im.bad?im:null;}
/* a painted background drawn over the whole screen; false until it has loaded, so each game keeps its code-drawn scene as the fallback */
function paint(c,src){const im=pic(src);if(!im)return false;c.imageSmoothingEnabled=false;c.drawImage(im,0,0,W,H);return true;}
/* the host's face for a title card: the talking strip assets/characters/bust-<art>.png (6 frames of 144x144), drawn at half size (native pixels) */
const busts={};
function faceImg(src){let im=busts['@'+src];if(!im){im=busts['@'+src]=new Image();im.onerror=()=>{im.bad=1;};im.src=src;}return im.complete&&im.naturalWidth&&!im.bad?im:null;}
function bustImg(art){let im=busts[art];if(!im){im=busts[art]=new Image();im.onerror=()=>{im.bad=1;};im.src='assets/characters/bust-'+art+'.png';}return im.complete&&im.naturalWidth&&!im.bad?im:null;}
/* Title card for a game with card:{art,host,goal,zh} (Daniel 16 Dec: his friend's card style, minimal text).
   The host's face and name on the left, one short goal line with a small Chinese line under it, and Play. No key list. */
Runner.prototype.drawCard=function(c){
 const g=this.game,cd=g.card,t=this.t;
 c.globalAlpha=0.7;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 frame(c,26,22,268,136,'#e9b949');frame(c,29,25,262,130,'#fdf8ec');
 R(c,30,26,260,22,'#3b2a4d');txt(c,g.title,160,37,'#ffd43b',13.5);
 /* no picture of this host yet: the name, the goal and Play, in the middle */
 if(!cd.face&&!cd.art){const nw=Math.ceil(txtW(c,cd.host,8,true))+14;frame(c,160-nw/2,56,nw,14,'#1f7a6c');wtxt(c,cd.host,160,63,'#fff',8);
  {let fs=11;while(fs>7&&txtW(c,cd.goal,fs,true)>240)fs-=0.5;wtxt(c,cd.goal,160,84,K,fs);}if(cd.zh)wtxt(c,cd.zh,160,99,'#7b6a8c',8);
  const ph=!!global.PHONE,bx=102,by=114,bw=116,bh=20,on=Math.sin(t*4)>0.6;frame(c,bx,by,bw,bh,on?'#25917f':'#1f7a6c');
  if(ph)wtxt(c,'Tap to play',bx+bw/2,by+bh/2,'#fff',10);else{txt(c,'Play',bx+bw/2-12,by+bh/2,'#fff',13.5);keycap(c,bx+bw/2+12,by+3,'E',true,false,t);}return;}
 /* face, blinking now and then */
 frame(c,38,56,76,76,'#f4ecd8');const pf=cd.face&&faceImg(cd.face),im=!pf&&bustImg(cd.art);
 if(pf){c.save();c.beginPath();c.rect(39,57,74,74);c.clip();c.imageSmoothingEnabled=true;const w=74,h=w*pf.naturalHeight/pf.naturalWidth;c.drawImage(pf,39,57+74-h,w,h);c.imageSmoothingEnabled=false;c.restore();}
 else if(im){const f=(t%3.4)>3.25?1:0;c.imageSmoothingEnabled=false;c.drawImage(im,f*144,0,144,144,40,58,72,72);}
 else{c.save();c.translate(60,66);c.scale(3,3);spr(c,NS,0,0,PAL.driver);c.restore();}
 const nw=Math.ceil(txtW(c,cd.host,8,true))+14;frame(c,76-nw/2,126,nw,14,'#1f7a6c');wtxt(c,cd.host,76,133,'#fff',8);
 /* goal */
 {let fs=11;while(fs>7&&txtW(c,cd.goal,fs,true)>160)fs-=0.5;wtxt(c,cd.goal,206,72,K,fs);} /* shrink a long goal line to fit */
 if(cd.zh)wtxt(c,cd.zh,206,88,'#7b6a8c',8);
 const ph=!!global.PHONE,bx=148,by=106,bw=116,bh=20,on=Math.sin(t*4)>0.6;
 frame(c,bx,by,bw,bh,on?'#25917f':'#1f7a6c');
 if(ph)wtxt(c,'Tap to play',bx+bw/2,by+bh/2,'#fff',10);
 else{txt(c,'Play',bx+bw/2-12,by+bh/2,'#fff',13.5);keycap(c,bx+bw/2+12,by+3,'E',true,false,t);}
};
Runner.prototype.drawTitle=function(c){
 if(this.game.card){this.drawCard(c);return;}
 c.globalAlpha=0.75;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 frame(c,60,40,200,100,'#fdf8ec');R(c,61,41,198,18,'#8e1c22');
 txt(c,this.game.title,160,50,'#fff',13.5);
 this.game.drawHelp(c,this.t);
 keycap(c,152,118,'E',true,false,this.t);
};
/* the result card (Francis-style, 16 Dec): a cheer, the stars, the score and best run, the words she met (a red border on
   the ones she missed; tap or click one to hear it again), the coins, and Tap / E to go on */
const CHEER=['Good try!','Nice work!','Well done!','Brilliant!'];
Runner.prototype.resultSpots=function(){const met=this.dir.met,per=Math.min(met.length,6),cw=36,x0=160-per*cw/2;
 return met.map((w,i)=>({w,i,x:x0+(i%6)*cw+cw/2,y:64+Math.floor(i/6)*36}));};
Runner.prototype.resultTap=function(cx,cy){if(this.state!=='result'||this.auto)return false;
 const r=this.cv.getBoundingClientRect();if(!r.width||!r.height)return false;const s=Math.min(r.width/W,r.height/H),x=(cx-r.left-(r.width-W*s)/2)/s,y=(cy-r.top-(r.height-H*s)/2)/s;
 const hit=this.resultSpots().find(p=>x>=p.x-17&&x<=p.x+17&&y>=p.y-2&&y<=p.y+40);if(!hit)return false;
 this.resultSel=hit.i;this.say(hit.w);return true;};
Runner.prototype.drawResult=function(c){
 c.globalAlpha=0.8;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 const s=this.res.stars,shown=Math.min(3,Math.floor(this.stateT/0.35)),ph=!!global.PHONE;
 frame(c,40,6,240,168,'#fdf8ec');R(c,41,7,238,18,'#8e1c22');txt(c,CHEER[this.res.failed?0:s],160,16,'#fff',13.5);
 for(let i=0;i<3;i++){const on=i<s&&i<shown;drawStar(c,132+i*28,29,on);}
 wtxt(c,this.res.score+' of '+this.res.total+' right   ·   best run '+(this.res.bestStreak|0),160,57,'#5d5850',8);
 const missN=this.dir.met.filter(w=>this.res.missedIds.indexOf(w.id)>=0).length;
 for(const p of this.resultSpots()){const missed=this.res.missedIds.indexOf(p.w.id)>=0;
  frame(c,p.x-15,p.y,30,30,p.i===this.resultSel?'#ffe9a8':'#fff',missed?'#d8343a':K);
  drawIcon(c,p.w,p.x-12,p.y+2,2);
  wtxt(c,p.w.t,p.x,p.y+36,missed?'#b0282e':K,p.w.t.length>6?7:8);}
 if(missN)wtxt(c,(ph?'Tap':'Click')+' a missed word to hear it again.',160,143,'#8a5a32',8); /* not "a red one": in Pier Fishing red is one of the words */
 const cy=162;bigCoin(c,66,cy);
 txt(c,'+'+this.res.coins,78,cy,'#8a5a32',13.5,'left');
 const bx=184,by=152,bw=86,bh=18,on=Math.sin(this.t*4)>0.6;frame(c,bx,by,bw,bh,on?'#25917f':'#1f7a6c');
 if(ph)wtxt(c,'Tap to go on',bx+bw/2,by+bh/2,'#fff',9);else{txt(c,'Next',bx+bw/2-12,by+bh/2,'#fff',12);keycap(c,bx+bw/2+12,by+2,'E',true,false,this.t);}
};
function bigCoin(c,cx,cy){R(c,cx-4,cy-6,9,13,K);R(c,cx-6,cy-4,13,9,K);R(c,cx-5,cy-5,11,11,K);R(c,cx-3,cy-5,7,11,'#ffd43b');R(c,cx-5,cy-3,11,7,'#ffd43b');R(c,cx-4,cy-4,9,9,'#ffd43b');
 R(c,cx-3,cy-4,2,4,'#fff6c0');R(c,cx+2,cy+1,2,3,'#f2a91a');R(c,cx-1,cy+3,4,1,'#f2a91a');}
function coinPx(c,x,y){R(c,x-2,y-2,5,5,K);R(c,x-1,y-1,3,3,'#ffd43b');R(c,x-1,y-1,1,1,'#fff6c0');}
function drawStar(c,x,y,on){const m=["....k....","...kyk...","...kyk...","kkkkyykkk","kyyyyyyyk",".kyyyyyk.","..kyyyk..",".kyykyyk.","kyk...kyk","kk.....kk"];
 c.save();c.translate(x-18,y);c.scale(2,2);spr(c,m,0,0,{k:K,y:on?'#ffd43b':'#c9c4b6'});c.restore();}

/* turns */
Runner.prototype.nextTurn=function(){
 if(this.ending||this.state!=='play')return null;
 const t=this.dir.next();
 if(!t){this.noMore=true;if(!this.game.concurrent&&!this.game.outro)this.ending=0.9;return null;} /* game.outro: the game plays its own ending, then calls endRound() (Minibus pulls in at the last stop) */
 this.turn=Object.assign(t,{missed:false,start:this.t});if(!t.demo)this.openN=(this.openN|0)+1;
 if(global.UI)try{global.UI.answer=t.word.id;}catch(e){}
 if(t.demo)this.caption('Watch.',99);
 else if(this.lastWasDemo){this.caption('Your turn.',1.6);}
 else if(this.cap&&this.cap.s==='Watch.')this.cap=null;
 if(t.phase==='finale')this.caption('Last one!',1.6);
 this.lastWasDemo=!!t.demo;
 return this.turn;
};
Runner.prototype.endTurn=function(turn){turn=turn||this.turn;if(!turn||turn.done)return;turn.done=true;if(!turn.demo)this.openN=Math.max(0,(this.openN|0)-1);this.dir.result(!turn.missed,turn);
 if(!turn.missed&&!turn.demo&&++this.lifeRun>=5&&this.lives<3){this.lifeRun=0;this.lives++;this.lifeT=0.6;Sound.coin();}};
/* hearts (Daniel's rule 3): 3 per round. From the new words on, each question she misses costs one; 5 right in a row
   gives one back. No hearts left = the round ends early with 1 star. Mini-games never cost the town's hearts. */
Runner.prototype.markMiss=function(turn){turn=turn||this.turn;if(turn&&!turn.missed&&!turn.demo){turn.missed=true;this.lifeRun=0;
 if(turn.phase!=='show'&&turn.phase!=='warm'&&!this.failed){this.lives--;this.lifeT=0.6;if(this.lives<=0){this.failed=true;this.caption('Out of hearts!',2);this.endRound();}}}};
/* games with several requests at once (game.concurrent) end the round themselves */
Runner.prototype.endRound=function(){if(!this.ending&&this.state==='play')this.ending=0.9;};
/* speed of the round: rises from 1x to about 1.8x as the round goes on (faster orders, shorter windows, more items),
   times her own pace (Director.speed: up after 5 right in a row, down after 3 misses), slower only while she struggles */
/* how far through the round she is, for the "4 of 12" counter under the coin jar: done = answered,
   n = answered + in play + still to come (a missed word comes back once or twice, so n can grow by one) */
Runner.prototype.plan=function(){const d=this.dir,open=this.openN|0,left=d.q.filter(x=>!x.demo).length;
 return {done:d.total,open,n:d.total+open+left+(d.finale?0:1)};};
Runner.prototype.progress=function(){const d=this.dir,n=d.total+d.q.length+(d.finale?0:1);return n?Math.min(1,d.total/n):0;};
Runner.prototype.speed=function(){const ph=this.turn&&this.turn.phase;return this.dir.speed*(this.dir.slow?0.8:1)*(ph==='warm'||ph==='show'?0.85:1)*(1+0.8*this.progress());};
Runner.prototype.shake=function(t){if(!reduceMotion)this.shakeT=t||0.3;};
Runner.prototype.caption=function(s,t){this.cap={s,t:t||1.4};};
Runner.prototype.say=function(w,slow){
 const text=typeof w==='string'?w:(w.t||w.id);this.speaking=slow?1.6:0.9;
 if(this.opts.silent)return;
 const S=global.Snd;
 if(S&&S.say){try{const r=S.say(text,'nar',!!slow);if(r&&r.catch)r.catch(()=>{});return;}catch(e){}}
 speakFallback(text,slow);
};
/* every right action answers at once: note, hop (done by the game) and coins flying to the jar */
Runner.prototype.fxRight=function(x,y,coins){
 this.combo++;Sound.right(this.combo-1);
 coins=Math.max(0,Math.min(coins|0,MAXCOINS-this.jar-this.jarPending));this.jarPending+=coins;for(let i=0;i<coins;i++)this.parts.push(new CoinFly(x,y,i*0.08));
 for(let i=0;i<8;i++)this.parts.push(new Px(x,y,rnd(-60,60),rnd(-80,-20),0.3,pick(['#ffd43b','#fff','#7fe0b0'])));this.parts.push(new Mark(x,y,true));
};
/* coins without the right-answer note (tips, bonuses) */
Runner.prototype.addCoins=function(x,y,n){n=Math.max(0,Math.min(n|0,MAXCOINS-this.jar-this.jarPending));this.jarPending+=n;for(let i=0;i<n;i++)this.parts.push(new CoinFly(x,y,i*0.08));};
Runner.prototype.fxWrong=function(x,y){this.combo=0;this.lockT=0.8; /* no spamming: after a wrong action, actions pause briefly */Sound.wrong();this.parts.push(new Mark(x,y,false));for(let i=0;i<6;i++)this.parts.push(new Px(x,y,rnd(-40,40),rnd(-40,10),0.3,'#9aa3ad'));};
Runner.prototype.fxHearts=function(x,y){for(let i=0;i<5;i++)this.parts.push(new Heart(x+rnd(-10,10),y,i*0.12));};
Runner.prototype.poof=function(x,y){Sound.pop();for(let i=0;i<8;i++)this.parts.push(new Px(x,y,rnd(-50,50),rnd(-50,50),0.25,'#d9d4c7'));};
Runner.prototype.finish=function(quit){
 if(this.dead)return;
 if(quit){this.res=this.makeResult(true);this.close();return;}
 this.showResult();
};
Runner.prototype.makeResult=function(quit){
 const d=this.dir,D=global.DATA&&global.DATA.WORDS,inData=id=>!D||!!D[id]; /* the host only knows its own word ids */
 const missedIds=Object.keys(d.miss);
 return {score:d.right,total:Math.max(d.total,1),missed:missedIds.filter(inData),missedIds,stars:quit?0:this.failed?1:d.stars(),failed:!!this.failed,coins:this.jar+this.jarPending,noHeart:true,quit:!!quit,game:this.name,words:d.met.map(w=>w.id).filter(inData),bestStreak:d.best};
};
Runner.prototype.showResult=function(){
 if(this.state==='result')return;
 this.jar+=this.jarPending;this.jarPending=0;
 this.res=this.makeResult(false);this.state='result';this.stateT=0;this.ending=0;this.cap=null;
 if(this.game.onResult)try{this.game.onResult(this.res);}catch(e){}
 for(let i=0;i<this.res.stars;i++)setTimeout(()=>Sound.star(i),350*(i+1)/this.timeScale);
};
Runner.prototype.close=function(){
 if(this.dead)return;this.dead=true;
 global.cancelAnimationFrame(this.raf);
 global.removeEventListener('keydown',this.kd,true);global.removeEventListener('keyup',this.ku,true);global.removeEventListener('blur',this.bl);document.removeEventListener('visibilitychange',this.vis);
 if(global.UI&&global.UI.onKey&&this.prevOnKey!==undefined)global.UI.onKey=this.prevOnKey;
 if(this.cv.parentNode)this.cv.parentNode.removeChild(this.cv);if(this.mark&&this.mark.parentNode)this.mark.parentNode.removeChild(this.mark);
 // give the box back its own padding and overflow: left at 0 / hidden, every later dialogue box lost its padding
 // and clipped the talking bust and its name tag for the rest of the day (text check, 15 Dec)
 if(this.opts.mount&&this.prevMount){const ms=this.opts.mount.style,disp=ms.display;ms.cssText=this.prevMount.css||'';ms.display=disp;ms.padding=this.prevMount.pad;ms.overflow=this.prevMount.ov;}
 if(active===this)active=null;
 const res=Object.assign({},this.res||this.makeResult(true));delete res.missedIds;
 if(this.opts.onDone)try{this.opts.onDone(res);}catch(e){console.error(e);}
};

/* particles */
function CoinFly(x,y,delay){this.x0=x;this.y0=y;this.t=-delay;this.d=0.5;}
CoinFly.prototype.update=function(dt,rt){this.t+=dt;if(this.t>=this.d){this.done=true;rt.jarPending--;rt.jar++;rt.jarBump=0.15;Sound.coin();}};
CoinFly.prototype.draw=function(c){if(this.t<0)return;const k=this.t/this.d,x=this.x0+(305-this.x0)*k,y=this.y0+(18-this.y0)*k-Math.sin(Math.PI*k)*30;coinPx(c,x,y);};
function Px(x,y,vx,vy,life,col){this.x=x;this.y=y;this.vx=vx;this.vy=vy;this.l=reduceMotion?0.12:life;this.col=col;}
Px.prototype.update=function(dt){this.x+=this.vx*dt;this.y+=this.vy*dt;this.vy+=200*dt;this.l-=dt;if(this.l<=0)this.done=true;};
Px.prototype.draw=function(c){R(c,this.x,this.y,2,2,this.col);};
/* a tick in green for right, a small cross for wrong (never colour alone) */
const TICK=["........kk",".......kgk","......kggk","k....kggk.","kk..kggk..","kgkkggk...",".kgggk....","..kgk.....","...k......"];
const CROSS=["kk....kk","krk..krk",".krkkrk.","..krrk..","..krrk..",".krkkrk.","krk..krk","kk....kk"];
function Mark(x,y,ok){this.x=x;this.y=y;this.ok=ok;this.t=0;}
Mark.prototype.update=function(dt){this.t+=dt;this.y-=14*dt;if(this.t>0.7)this.done=true;};
Mark.prototype.draw=function(c){const m=this.ok?TICK:CROSS;R(c,this.x-7,this.y-22,16,14,K);R(c,this.x-6,this.y-21,14,12,'#fff');spr(c,m,this.x-(this.ok?5:4),this.y-20+(this.ok?0:1),{k:K,g:'#2e9b57',r:'#9aa3ad'});};
function Heart(x,y,delay){this.x=x;this.y=y;this.t=-delay;}
Heart.prototype.update=function(dt){this.t+=dt;if(this.t>0)this.y-=22*dt;if(this.t>1)this.done=true;};
Heart.prototype.draw=function(c){if(this.t>0)heart(c,this.x,this.y);};

/* speech bubble with picture or speaker */
/* A speech bubble. Picture only as a hint (or in the demo); the written word in the early part of a round;
   in the rush a complete "listen" bubble (speaker with sound waves, Q key). Never empty.
   Returns the bubble's width. Records what it showed in rt.bubbles for the checks. */
function bubbleKind(turn){return turn&&(turn.pic||turn.hint)?'pic':turn&&turn.text?'text':'listen';}
function bubbleW(c,turn){const k=bubbleKind(turn);return k==='text'?Math.max(30,Math.ceil(txtW(c,turn.word.t,11,true))+12):k==='listen'?40:30;}
function bubble(c,rt,x,y,turn,tailLeft,big){
 const w=turn.word,kind=bubbleKind(turn),bh=28,bw=bubbleW(c,turn);
 if(!tailLeft&&x+bw>W-2)x=W-2-bw;
 frame(c,x,y,bw,bh,'#fff');
 if(tailLeft){R(c,x-3,y+bh-9,4,3,K);R(c,x-1,y+bh-8,2,1,'#fff');}else{R(c,x+6,y+bh-1,4,4,K);R(c,x+7,y+bh-1,2,2,'#fff');}
 if(kind==='pic')drawIcon(c,w,x+bw/2-12,y+2,2);
 else if(kind==='text')wtxt(c,w.t,x+bw/2,y+bh/2,K,11);
 else listenIcon(c,x+5,y+5,rt.speaking>0,rt.t);
 if(turn.special)heart(c,x+bw-5,y-3);
 rt.bubbles[kind]=(rt.bubbles[kind]||0)+1;
 return bw;
}
/* speaker with three sound waves, 30x18: always complete; the waves pulse while the word plays */
function listenIcon(c,x,y,on,t){
 const ink=K;R(c,x+1,y+6,5,6,ink);R(c,x+6,y+4,2,10,ink);R(c,x+8,y+2,2,14,ink);R(c,x+10,y,2,18,ink);R(c,x+2,y+7,3,4,'#9aa3ad');
 const a=on?Math.floor(t*6)%3:2;
 const wave=(dx,h,lit)=>{const col=lit?'#2f8f73':ink;R(c,x+dx,y+9-h/2,2,h,col);R(c,x+dx-1,y+9-h/2-1,1,1,col);R(c,x+dx-1,y+9+h/2,1,1,col);};
 wave(15,6,on&&a>=0);wave(20,10,on&&a>=1);wave(25,14,on&&a>=2);
}

/* ================= shared movement for the counter games ================= */
function moveToward(p,gx,gy,sp,dt){const dx=gx-p.x,dy=gy-p.y,d=Math.hypot(dx,dy);if(d<1.5)return true;const s=Math.min(d,sp*dt);p.x+=dx/d*s;p.y+=dy/d*s;if(Math.abs(dx)>0.5)p.face=dx<0?-1:1;p.step+=dt*8;return false;}

/* ================= Barista Rush and Stock the Shelf ================= */
/* shop scenery for Stock the Shelf: a mini-mart, or a clothes shop when the words are clothes */
/* the mini-mart painted by Francis (his PR ab7fa5b, arcade-v1.png), baked to the game's size with our shelf, floor and counter rows */
let shopImg=null;
function shopPic(){if(!shopImg){shopImg=new Image();shopImg.onerror=()=>{shopImg.bad=1;};shopImg.src='assets/world/shelf-shop.png';}return shopImg.complete&&shopImg.naturalWidth&&!shopImg.bad?shopImg:null;}
function shopBack(c,t,bq){
 if(!bq){R(c,0,0,W,58,'#fff3e0');R(c,0,0,W,6,'#f28c28');for(let x=6;x<W;x+=40)R(c,x,7,24,1,'#f6d9b0');}
 else if(bq==='tailor'){R(c,0,0,W,58,'#efe3cf');for(let y=8;y<56;y+=8)R(c,0,y,W,1,'#e2d3ba');R(c,0,0,W,5,'#6b4f8a');}
 else{R(c,0,0,W,58,'#fbe3ea');for(let x=0;x<W;x+=12)R(c,x,0,6,58,'#f7d5df');R(c,0,0,W,5,'#c2557a');}
 R(c,0,56,W,2,K);
 if(!bq){/* fridge with drinks */R(c,2,6,26,50,K);R(c,3,7,24,48,'#dfe7ee');R(c,5,9,20,44,'#bfe3f2');
  for(let r=0;r<3;r++){R(c,5,22+r*13,20,1,'#8a9aa8');for(let i=0;i<4;i++){const col=['#e84a5f','#f2b632','#4f7cc9','#2f8f73'][(i+r)%4];R(c,6+i*5,15+r*13,3,7,col);R(c,6+i*5,14+r*13,3,1,'#fff');}}
  c.globalAlpha=0.35;R(c,7,10,3,40,'#fff');c.globalAlpha=1;}
 else if(bq==='tailor'){/* rolls of cloth on a rack */R(c,2,8,26,48,K);R(c,3,9,24,46,'#a8743f');
  ['#d2483c','#4f7cc9','#f2b632','#2f8f73','#c2557a','#ece6da'].forEach((col,i)=>{const ry=11+i*7;R(c,4,ry,22,6,K);R(c,5,ry+1,20,4,col);R(c,5,ry+1,20,1,'rgba(255,255,255,0.35)');});}
 else{/* mirror */R(c,4,6,22,48,K);R(c,5,7,20,46,'#d9b46a');R(c,7,9,16,42,'#cfe6f0');c.globalAlpha=0.5;R(c,9,11,3,30,'#fff');c.globalAlpha=1;}
 /* her floor */
 for(let y=58;y<108;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+(y>>3))%2?(bq?'#d9b48c':'#eef1f4'):(bq?'#cfa67c':'#dfe4ea'));
}
function shopFront(c,t,bq){
 /* customer side */
 for(let y=124;y<H;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+((y-124)>>3))%2?(bq?'#f3e6d8':'#d3dbe3'):(bq?'#e6d2bf':'#c7d0d9'));
 R(c,0,124,W,2,bq?'#c9a88a':'#a9b4bf');
 /* till on the counter */
 const tx=W-34;R(c,tx,95,24,14,K);R(c,tx+1,96,22,12,'#3a3f4a');R(c,tx+3,97,11,5,'#9fe0b8');R(c,tx+16,98,5,2,'#ffd43b');R(c,tx+3,103,18,3,'#5a606c');
 /* shop sign on the counter front */
 const lab=bq==='tailor'?'TAILOR':bq?'CLOTHES':'MART',sw=bq?44:34,sx=8;R(c,sx,111,sw,11,K);R(c,sx+1,112,sw-2,9,bq==='tailor'?'#6b4f8a':bq?'#c2557a':'#f28c28');txt(c,lab,sx+sw/2,116.5,'#fff',8);
 if(bq==='tailor'){/* a sewing machine on the counter, and a dress form by the door */const mx=W-70;R(c,mx,98,22,11,K);R(c,mx+1,99,20,9,'#2b2b2b');R(c,mx+14,92,6,8,K);R(c,mx+15,93,4,6,'#3a3f4a');R(c,mx+2,104,12,2,'#c9a46a');R(c,mx+16,100,1,6,'#c9ced6');
  R(c,W-24,140,14,20,K);R(c,W-23,141,12,18,'#e8d2b0');R(c,W-22,143,10,2,'#d2483c');R(c,W-18,160,2,14,'#555');R(c,W-24,174,14,2,'#555');}
 if(!bq){/* stacked baskets */for(let i=0;i<3;i++){const by=168-i*4;R(c,W-26,by,20,8,K);R(c,W-25,by+1,18,6,'#d2483c');R(c,W-23,by+2,14,1,'#f28c78');}}
 else if(bq!=='tailor'){/* clothes rail */R(c,W-36,138,32,2,'#555');R(c,W-36,138,2,40,'#555');R(c,W-6,138,2,40,'#555');R(c,W-38,176,36,2,'#555');
  ['#4f7cc9','#e84a5f','#f2b632','#2f8f73'].forEach((col,i)=>{const hx=W-32+i*7;R(c,hx+2,140,1,3,'#333');R(c,hx,143,6,14,K);R(c,hx+1,144,4,12,col);});}
}
function CounterGame(mode){
 const shelf=mode==='shelf';
 const g={cfg:{warm:3,rush:shelf?9:6},minWords:3,maxWords:6,
  title:shelf?'STOCK THE SHELF':'BARISTA RUSH',
  accepts:shelf?isThing:isFood};
 g.init=function(rt){
  this.rt=rt;const ws=rt.words,n=ws.length,L=shelf?32:14,Rt=shelf?278:272,sp=(Rt-L)/n;
  this.boutique=shelf&&ws.some(w=>CLOTHES.has(baseNoun(w))); /* clothes words: a clothes shop, not a supermarket */
  this.tailor=shelf&&rt.ctx.place==='tailor';if(this.tailor)this.boutique='tailor'; /* Mrs Yip's tailor shop: cloth rolls, a sewing machine, a dress form */
  if(shelf)shopPic();
  if(shelf)this.card=this.boutique?null:{art:'clerk',face:'assets/characters/spring-clerk.png',host:'May',goal:'Listen. Put it on the right shelf.',zh:'听一听，放到对的货架上。'};
  this.st=ws.map((w,i)=>({w,x:Math.round(L+sp*(i+0.5)),stock:0,hop:0}));
  this.p={x:140,y:92,face:1,step:0,hop:0,carry:null};
  this.cust=null;this.box=null;this.wait=0.5;this.glowId=null;this.autoT=0;this.bf=null;
 };
 g.drawHelp=function(c,t){
  // a tiny picture of the job: walk to the thing, bring it to the counter
  const w=this.rt.words[0];
  drawIcon(c,w,92,70,2);txt(c,'→',138,82,K);person(c,160,96,PAL.me,0);txt(c,'→',182,82,K);
  if(shelf){frame(c,200,72,26,18,'#e9c58f');wtxt(c,w.t,213,81,K,7);}else{person(c,214,96,CUST[0],0);}
  ['W','A','S','D'].forEach((k,i)=>keycap(c,74+i*16,100,k,false,false,t));keycap(c,232,100,'E',false,false,t);
 };
 g.stationNear=function(){const p=this.p;if(p.y>90)return null;let best=null,bd=17;for(const s of this.st){const d=Math.abs(s.x-p.x);if(d<bd){bd=d;best=s;}}return best;};
 g.counterNear=function(){const p=this.p;if(p.y<100)return false;const tx=shelf?(this.box&&this.box.x):(this.cust&&this.cust.x);return tx!=null&&Math.abs(tx-p.x)<18;};
 g.targetStation=function(){const w=this.rt.turn&&this.rt.turn.word;return w&&this.st.find(s=>s.w.id===w.id);};
 g.begin=function(){this.wait=0.3;};
 g.onHear=function(){const t=this.rt.turn;if(!t)return;
  if(shelf){if(this.box||this.p.carry)this.rt.say(t.word,this.rt.dir.slow);}
  else if(this.cust&&this.cust.state==='wait')this.rt.say(t.word,this.rt.dir.slow);};
 g.onAct=function(){
  const rt=this.rt,p=this.p,turn=rt.turn;if(!turn)return;
  const s=this.stationNear();
  if(!shelf){
   if(s){if(p.carry&&p.carry.id===s.w.id)return;p.carry=s.w;p.hop=0.3;s.hop=0.3;Sound.pick();return;}
   if(this.counterNear()&&this.cust&&this.cust.state==='wait'){
    if(!p.carry){this.rt.say(turn.word,rt.dir.slow);return;}
    if(p.carry.id===turn.word.id){const age=(rt.t-this.cust.since)/rt.speed();const tip=turn.missed?0:1+(turn.special&&age<10?1:0);
     rt.fxRight(this.cust.x,this.cust.y-18,tip);if(turn.special)rt.fxHearts(this.cust.x,this.cust.y-22);
     p.carry=null;this.cust.state='happy';this.cust.hop=0.3;this.cust.t=0;this.glowId=null;rt.endTurn();}
    else{rt.fxWrong(this.cust.x,this.cust.y-18);rt.markMiss();rt.poof(p.x,p.y-26);p.carry=null;this.cust.shake=0.3;this.glowId=turn.word.id;}
   }
  }else{
   if(!p.carry&&this.box&&this.box.state==='wait'&&this.counterNear()){p.carry=this.box.word;this.box=null;p.hop=0.3;Sound.pick();return;}
   if(p.carry&&s){
    if(s.w.id===turn.word.id){const age=(rt.t-turn.start)/rt.speed();const tip=turn.missed?0:1+(turn.special&&age<12?1:0);
     s.stock++;s.hop=0.3;Sound.place();rt.fxRight(s.x,34,tip);if(turn.special)rt.fxHearts(s.x,30);
     p.carry=null;this.glowId=null;rt.endTurn();this.wait=0.6;if(this.bf)this.bf.state='out';
     if((turn.phase==='rush'||turn.phase==='finale')&&this.st.length>2){ /* rush: two shelves swap places, so she reads the label every time */
      const a=pick(this.st),b=pick(this.st.filter(x=>x!==a&&x!==s)),ax=a.x;a.x=b.x;b.x=ax;a.hop=b.hop=0.3;rt.poof(a.x,30);rt.poof(b.x,30);}}
    else{rt.fxWrong(s.x,34);rt.markMiss();turn.hint=true;s.shake=0.3;this.glowId=turn.word.id;}
   }
  }
 };
 g.update=function(dt){
  const rt=this.rt,p=this.p,turn=rt.turn;
  if(p.hop>0)p.hop-=dt;for(const s of this.st){if(s.hop>0)s.hop-=dt;if(s.shake>0)s.shake-=dt;}
  // next request
  if(!shelf){
   if(!this.cust){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t){let tx;do{tx=rnd(36,284);}while(Math.abs(tx-p.x)<50);
     this.cust={x:t.special?-12:332,y:166,tx:Math.round(tx),state:'in',pal:t.special?PAL.bf:pick(CUST),hop:0,shake:0,t:0,said:0};
     if(t.special)rt.caption('♥',1.5);}}}
   else{const cu=this.cust;cu.t+=dt;if(cu.hop>0)cu.hop-=dt;if(cu.shake>0)cu.shake-=dt;
    if(cu.state==='in'){const d=cu.tx-cu.x;if(d<0)cu.face=-1;cu.x+=Math.sign(d)*Math.min(Math.abs(d),70*dt*rt.speed());cu.step=(cu.step||0)+dt*8;if(Math.abs(d)<1){cu.state='wait';cu.since=rt.t;cu.t=0;rt.say(turn.word,turn.slow||rt.dir.slow);if(turn.demo||this.rt.dir.slow)this.glowId=turn.word.id;}}
    else if(cu.state==='wait'){if(cu.t>7/rt.speed()&&cu.said<2){cu.said++;cu.t=0;if(cu.said>=2)this.glowId=turn.word.id;}} /* no timed repeats: the word is said once; Q replays it */
    else if(cu.state==='happy'){if(cu.t>0.5)cu.state='out';}
    else if(cu.state==='out'){cu.x-=80*dt;cu.step=(cu.step||0)+dt*8;if(cu.x<-14){this.cust=null;this.wait=0.4;}}
   }
  }else{
   if(!this.box&&!p.carry&&rt.turn&&!rt.turn.done&&rt.turn.start&&rt.turn.boxGone){}
   if(!this.box&&!p.carry&&(!turn||turn.done)){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t){let tx;do{tx=rnd(40,280);}while(Math.abs(tx-p.x)<40);
     this.box={word:t.word,x:332,tx:Math.round(tx),state:'in'};
     /* the van has to leave: stock the box before the bar runs out (shorter as the round speeds up). Running out costs the coin, never the round. */
     const base={warm:14,new:12,again:12,rush:8,finale:8}[t.phase];t.limit=t.demo||!base?0:Math.max(4,base/rt.speed())*(rt.dir.slow?1.5:1);t.left=t.limit;
     if(t.special){this.bf={x:-12,tx:Math.round(tx)+22,state:'in',hop:0};rt.caption('♥',1.5);}
     if(t.demo||rt.dir.slow)this.glowId=t.word.id;}}}
   if(turn&&!turn.done&&turn.limit&&turn.left>0){turn.left-=dt;if(turn.left<=0){rt.markMiss(turn);turn.hint=true;this.glowId=turn.word.id;Sound.wrong();}}
   if(this.box&&this.box.state==='in'){const b=this.box,d=b.tx-b.x;b.x+=Math.sign(d)*Math.min(Math.abs(d),110*dt*rt.speed());if(Math.abs(d)<1){b.state='wait';Sound.place();}}
   if(this.bf){const f=this.bf;if(f.state==='in'){const d=f.tx-f.x;f.x+=Math.sign(d)*Math.min(Math.abs(d),70*dt);if(Math.abs(d)<1)f.state='wait';}else if(f.state==='out'){f.x-=80*dt;if(f.x<-14)this.bf=null;}}
  }
  // move
  if(rt.isAuto())this.autopilot(dt);
  else{let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);
   if(dx&&dy){dx*=0.707;dy*=0.707;}const sp=90*dt;p.x+=dx*sp;p.y+=dy*sp;if(dx)p.face=dx<0?-1:1;if(dx||dy)p.step+=dt*8;}
  p.x=Math.max(12,Math.min(308,p.x));p.y=Math.max(84,Math.min(107,p.y));
 };
 g.autopilot=function(dt){
  const rt=this.rt,p=this.p,turn=rt.turn;if(!turn||turn.done)return;
  this.autoT-=dt;if(this.autoT>0)return;
  const wrongPick=()=>{if(rt.auto&&rt.err&&!turn.missed&&Math.random()<rt.err){const o=this.st.filter(s=>s.w.id!==turn.word.id);return o.length?pick(o):null;}return null;};
  let goal=null;
  if(!shelf){if(!this.cust||this.cust.state!=='wait')return;
   if(!p.carry){if(!this.autoStation)this.autoStation=wrongPick()||this.targetStation();goal={x:this.autoStation.x,y:86};}
   else{this.autoStation=null;goal={x:this.cust.x,y:105};}}
  else{if(!p.carry){if(!this.box||this.box.state!=='wait')return;goal={x:this.box.x,y:105};}
   else{if(!this.autoStation)this.autoStation=wrongPick()||this.targetStation();goal={x:this.autoStation.x,y:86};}}
  if(moveToward(p,goal.x,goal.y,(turn.demo?60:90)*rt.speed(),dt)){this.autoT=turn.demo?0.45:0.15;const had=p.carry;this.onAct();
   if(shelf&&had&&!p.carry)this.autoStation=null;if(shelf&&had&&p.carry)this.autoStation=null;}
 };
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,turn=rt.turn;
  // room
  if(!shelf){R(c,0,0,W,58,'#7a4a24');for(let x=0;x<W;x+=16)R(c,x,0,1,58,'#6b3f1f');R(c,0,56,W,2,K);
   for(let y=58;y<108;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+(y>>3))%2?'#e8d9b8':'#dcc9a0');
   R(c,8,4,40,10,K);R(c,9,5,38,8,'#1e1e1e');txt(c,'CAFE',28,9,'#ffd43b',8);}
  else if(!this.boutique&&shopPic())c.drawImage(shopPic(),0,0,W,H); /* Francis's painted shop (Daniel 16 Dec) */
  else shopBack(c,t,this.boutique);
  // stations or shelf slots
  for(const s of this.st){const sx=s.x+(s.shake>0?(Math.floor(s.shake*40)%2?1:-1):0),hy=hopY(s.hop);
   if(!shelf){frame(c,sx-15,36,30,20,'#a8743f');R(c,sx-14,37,28,3,'#c08a4e');frame(c,sx-14,12-hy,28,26,'#f4ecd8');drawIcon(c,s.w,sx-12,13-hy,2);}
   else{frame(c,sx-16,10,32,44,this.boutique?'#e8d2b0':'#c9a46a');R(c,sx-15,37,30,2,'#8a5a32');R(c,sx-15,52,30,1,'#8a5a32');R(c,sx+8,54,7,4,'#fdf8ec');R(c,sx+9,55,2,2,'#d2483c');
    drawIcon(c,s.w,sx-12,12-hy,2);
    for(let i=0;i<Math.min(s.stock,3);i++)drawIcon(c,s.w,sx-14+i*9,40,1);}
   if(this.glowId===s.w.id)glow(c,sx-16,10,32,46,t);}
  // counter
  const painted=shelf&&!this.boutique&&shopPic();
  if(!painted){R(c,0,108,W,16,K);R(c,0,109,W,4,shelf?'#f6c08a':'#c08a4e');R(c,0,113,W,10,shelf?'#e0a060':'#8a5a32');}
  // customer side floor
  if(painted){}else if(shelf)shopFront(c,t,this.boutique);else for(let y=124;y<H;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+(y>>3))%2?'#e8d9b8':'#dcc9a0');
  // player (behind counter)
  person(c,p.x,p.y,PAL.me,hopY(p.hop)+(Math.floor(p.step)%2),p.face<0,true);
  if(p.carry){const cy=p.y-46-hopY(p.hop);
   if(!shelf){frame(c,p.x-8,cy,16,16,'#fff');drawIcon(c,p.carry,p.x-6,cy+2,1);}
   else{frame(c,p.x-10,cy+2,20,14,'#e9c58f');R(c,p.x-1,cy+3,2,12,'#c79a5a');
    const lab=p.carry.t,lw=txtW(c,lab,10,true)+10,lx=Math.max(2,Math.min(W-lw-2,p.x-lw/2));frame(c,lx,cy-15,lw,15,'#fdf8ec');wtxt(c,lab,lx+lw/2,cy-8,K,10);}}
  // customer or box
  if(!shelf&&this.cust){const cu=this.cust,sx=cu.x+(cu.shake>0?(Math.floor(cu.shake*40)%2?1:-1):0);
   person(c,sx,cu.y,cu.pal,hopY(cu.hop)+(cu.state==='in'||cu.state==='out'?Math.floor(cu.step||0)%2:0),cu.state==='out',true);
   if(cu.state==='wait'){const left=sx>250,bx=left?sx-46:sx+15;bubble(c,rt,bx,cu.y-40,turn,!left);}}
  if(shelf){
   if(this.bf){person(c,this.bf.x,170,PAL.bf,0,false,true);heart(c,this.bf.x-3,134);}
   if(this.box){const b=this.box;frame(c,b.x-11,96,22,14,'#e9c58f');R(c,b.x-1,97,2,12,'#c79a5a');
    const lab=b.word.t,pic=turn&&(turn.pic||turn.hint),tw=txtW(c,lab,11,true),lw=tw+12+(pic?16:0),lx=Math.max(2,Math.min(W-lw-2,b.x-lw/2));
    frame(c,lx,128,lw,18,'#fdf8ec');wtxt(c,lab,lx+6+(pic?16:0)+tw/2,137,K,11);
    if(pic){R(c,lx+3,129,14,16,'#fff');drawIcon(c,b.word,lx+4,131,1);}
    if(turn&&turn.special)heart(c,lx+lw-4,124);}
   if(turn&&!turn.done&&turn.limit&&(this.box||p.carry)){const f=Math.max(0,turn.left/turn.limit),col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c';
    const vx=W/2-32,vy=111;frame(c,vx,vy,64,12,'#fdf8ec');R(c,vx+2,vy+2,11,7,K);R(c,vx+3,vy+3,9,4,'#f28c28');R(c,vx+9,vy+3,3,2,'#9ad0ec');R(c,vx+3,vy+8,3,2,K);R(c,vx+9,vy+8,3,2,K);R(c,vx+16,vy+4,44,4,'#3a3f4a');R(c,vx+16,vy+4,Math.round(44*f),4,col);}
  }
 };
 return g;
}

/* ================= public API ================= */
const MiniGames={
 names:[],
 titles:{barista:'Barista Rush',shelf:'Stock the Shelf',minibus:'Minibus Run',kitchen:'Kitchen Catch'},
 start(name,opts){if(!GAMES[name])throw new Error('Unknown mini-game: '+name);if(active)active.finish(true);active=new Runner(name,opts||{});return active;},
 stop(){if(active)active.finish(true);},
 active(){return active;},
 drawIcon,iconCanvas,Sound,
 /* each game file calls MiniGames.register(name, factory); factory() returns {cfg,minWords,maxWords,title,accepts,init,begin,update,draw,drawHelp,onAct,onDir,onHear} */
 register(name,factory){GAMES[name]=factory;if(MiniGames.names.indexOf(name)<0)MiniGames.names.push(name);},
 has(name){return !!GAMES[name];},
 /* for checks/playthrough.js: turns on autoplay for the running round (one call is enough; it then plays itself) */
 autoplay(box,o){const a=active;if(!a||a.dead)return false;if(!a.auto){a.auto=true;a.err=o&&o.sloppy?0.3:0;a.timeScale=Math.max(a.timeScale,10);}a.tick();return true;},
 /* shared parts for the game files */
 lib:{pic,paint,isFood,isSolid,isThing,bubbleW,listenIcon,W,H,K,R,txt,wtxt,txtW,spr,frame,glow,rnd,pick,shuffle,drawIcon,iconCanvas,person,hopY,heart,speaker,keycap,Sound,PAL,CUST,NS,GF,bubble,moveToward,Px,CounterGame}
};
global.MiniGames=Object.assign(global.MiniGames||{},MiniGames);
})(window);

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
let CNT=null; /* the running round's counts while it draws (rt.counts): words under 9 game pixels */
function txt(c,s,x,y,col,size,align,word){if(CNT&&(size||9)<9)CNT.smallText++;c.font=(size||9)+'px '+(word?WFONT:FONT);c.textAlign=align||'center';c.textBaseline='middle';c.fillStyle=col||'#fff';c.fillText(s,Math.round(x),Math.round(y)+(word?0:0.5));}
function wtxt(c,s,x,y,col,size,align){txt(c,s,x,y,col,size||9,align,true);}
/* Chinese (the title card's goal line): only in the bundled pixel font "ET Pixel SC" (plans/ui-spec.md, Fonts), on its
   12 px grid: 6 here is 12 pixels of the 640x360 picture, which the runner copies at a whole multiple. Never bold. */
const ZFONT='"ET Pixel SC",monospace';
try{if(document.fonts&&document.fonts.load)document.fonts.load('12px "ET Pixel SC"','中');}catch(e){}
/* never under 12 real pixels: a small phone shows a card's 320 units in little more than 500 pixels, so the line steps up to 7 or 8 (look check, 22 Dec) */
function ztxt(c,s,x,y,col){const g=global.MiniGames&&global.MiniGames.active(),b=c.canvas,q=g&&g.cv.getBoundingClientRect(),k=(q?c.getTransform().a*Math.min(q.width/b.width,q.height/b.height):2)||2;let fs=6;do c.font=fs+'px '+ZFONT;while(fs*k<11.9&&fs<8&&c.measureText(s).width*(fs+1)/fs<=164&&++fs);c.textBaseline='middle';c.fillStyle=col;c.textAlign='left';c.fillText(s,Math.round(x-c.measureText(s).width/2),Math.round(y));}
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
/* the ids that have a card in assets/cards (16 Dec): asking for one that does not exist is a missing-file error on every page
   (found by checks/minigames.js). Add the id here when a new card lands. */
const CARD_IDS=new Set('apple arm baby back bag ball banana bank bathroom bed big bike bird book bottle boy bread bridge brother bus butter bye cake cap car carrot cat chair cheese chicken chocolate clinic clock close cloud coat coffee cold come cookie corn cup doctor dog door down dress drink ear eat egg eight eye face family fast father finger fish five flower foot four friend girl glasses go good goodmorning goodnight grape grass hair hand hat head hello help here home hot hotel i ice jacket juice key kitchen knee left leg lemon letter light look love man mango market meat menu milk mirror moon more mother mouth name neck nine no noodles nose nurse okay one onion open orange pants park peach pear people phone photo plate please potato pretty rain rice right ring road room run salt sandwich scarf sea seven shirt shoes shop shoulder sister sit six skirt sky sleep slow small socks sorry soup spoon stand star station stop strawberry street sugar sun table taxi tea ten thankyou there three toast tomato tooth tree tv two umbrella up wait walk wash water wind window woman yes you'.split(' '));
/* a card: the January list, or any word the curriculum marks as having its card (words.csv: pic, e.g. February's cabbage) */
/* does this word have a picture card the game trusts? (a file alone is not enough: Spelling Bee showed a letter box for "old", 22 Dec) */
function cardId(word){const id=String(word.id||''),DW=(global.DATA&&global.DATA.WORDS)||{};if(id&&!DW[id]&&word.pic===undefined){/* a later month's word (fifty, on the practice page in January) */const M=(global.DATA&&global.DATA.MONTH_WORDS)||{};for(const k in M)if(M[k].words&&M[k].words[id]){word.pic=M[k].words[id].pic===true;break;}}if(!id||/\s/.test(id)||!(CARD_IDS.has(id)||(!DW[id]&&word.pic===true&&!word.col)||(DW[id]&&DW[id].pic===true&&!DW[id].col)))return '';return id;}
function cardImg(word){const id=cardId(word);if(!id)return null;let im=cardCache[id];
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
 if(card){c.imageSmoothingEnabled=s%2!==0;c.imageSmoothingQuality='high';c.drawImage(card,Math.round(x),Math.round(y),12*s,12*s);c.imageSmoothingEnabled=false;return;} /* the 48-pixel card is crisp at even sizes (2 = its own pixels, 4 = doubled); at other sizes it is smoothed, never uneven pixels */
 if(cardId(word)&&cardCache[word.id]){frame(c,x,y,12*s,12*s,'#fff','#fff');return;}/* its card is on the way: a white card for a moment, never a letter box (Spelling Bee, 22 Dec) */
 const ic=iconCanvas(word);
 if(ic){c.imageSmoothingEnabled=false;c.drawImage(ic,Math.round(x),Math.round(y),12*s,12*s);return;}
 if(word.p){c.font=(11*s)+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(word.p,Math.round(x+6*s),Math.round(y+6.5*s));return;}
 drawIcon.misses=(drawIcon.misses|0)+1; /* counted by the checks: a letter box means a missing picture */
 frame(c,x,y,12*s,12*s,'#fff');txt(c,(word.t||'?')[0].toUpperCase(),x+6*s,y+6*s+1,K,9);
}

/* ================= people sprites (same as the street) ================= */
const GF=["..gggggg..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","khssmmsshk","hkrrwwrrkh","krrrwwrrrk","kswwRRwwsk","kswtRRwwsk",".kjjRRjjk.",".kjjkkjjk.",".kjk..kjk.",".kbk..kbk."];
const NS=["..kkkkkk..",".khhhhhhk.","khhhhhhhhk","khsssssshk","kskssssksk","kssssssssk",".kssppssk.",".kpppppppk","kppppppppk","ksppppppsk",".kbbbbbbk.",".kbbkkbbk.",".kbk..kbk.",".kkk..kkk."];
const PAL={me:{k:K,h:'#3b2418',s:'#f5d2b8',m:'#d46a72',g:'#1e1e1e',w:'#f7f7f5',r:'#c62a2f',R:'#8e1c22',t:'#a3202c',j:'#4b5160',b:'#f0f0ee'},
 bf:{k:K,h:'#1e1e1e',s:'#e8c4a0',p:'#3f6fa8',b:'#2b3e5c',sheet:'him'},
 chef:{k:K,h:'#f7f7f5',s:'#f0c9a0',p:'#f7f7f5',b:'#333'},
 driver:{k:K,h:'#666',s:'#e8b88a',p:'#2e8b57',b:'#333'}};
const CUST=[{k:K,h:'#3b2418',s:'#f5d2b8',p:'#e07a5f',b:'#3d405b',sheet:'student'},{k:K,h:'#1e1e1e',s:'#e8b88a',p:'#81b29a',b:'#333',sheet:'office-man'},{k:K,h:'#8a5a32',s:'#f0c9a0',p:'#f2cc8f',b:'#5a3a22',sheet:'passer-lily'},
 {k:K,h:'#555',s:'#f5d2b8',p:'#9b8ec4',b:'#2b2b2b',sheet:'grandma'},{k:K,h:'#c08a4e',s:'#f5d2b8',p:'#5aa0d8',b:'#2b3e5c',sheet:'passer-lee'},{k:K,h:'#1e1e1e',s:'#d9a77c',p:'#ef8fb4',b:'#444',sheet:'passer-bo'}];
/* twelve more townspeople in other clothes (assets/characters/char-look-<n>, made by tools/looks.py), so a queue of
   customers is never a row of twins (Daniel, 18 Dec); the first six keep their places, games pick some by number */
for(let n=1;n<=12;n++)CUST.push({k:K,h:'#2b2b2b',s:'#f0c9a0',p:['#5aa0d8','#81b29a','#e07a5f','#9b8ec4'][n%4],b:'#3d405b',sheet:'look-'+n});
/* People at the world's size (look consistency, 16 Dec): a big person is drawn from the real walking sheet
   assets/characters/char-<who>-walk.png (48x64 frames, row 0 = facing her), front frame, at 24x32 here = one sheet pixel
   per screen pixel of the 640x360 picture, the same size and look as in the street. Her own sheet for PAL.me; anyone else
   whose palette names a sheet (pal.sheet). Until the sheet has loaded, or for small people, the code-drawn figure stays. */
function walkSheet(pal){const who=pal===PAL.me?'her':pal&&pal.sheet;return who?pic('assets/characters/char-'+who+'-walk.png'):null;}
/* Walking (Daniel's playtest, 18 Dec: in Stock the Shelf "she isn't running, she is just hovering"): walkOf(p) watches a
   mover's x and y from frame to frame and gives the walk sheet's frame (rows down, left, right, up; 4 steps a row, one
   step every 5 pixels walked); person(..., walkOf(p)) draws it. Standing still: the first frame of the last way she faced. */
const WALK_ROW={down:0,left:1,right:2,up:3};
function walkOf(p,face){const px=+p.x||0,py=+p.y||0,dx=px-(p._wx==null?px:p._wx),dy=py-(p._wy==null?py:p._wy);p._wx=px;p._wy=py;
 const d=Math.abs(dx)+Math.abs(dy),moving=d>0.05&&d<40;if(moving){p._wd=(p._wd||0)+d;p._wdir=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');}
 const dir=face||p._wdir||'down';return{i:WALK_ROW[dir]*4+(moving?Math.floor((p._wd||0)/5)%4:0)};}
function person(c,x,y,pal,hop,flip,big,walk){const fi=walk?walk.i|0:0,fx=(fi%4)*48,fy=(fi>>2)*64;
 /* big 2: twice that, one sheet pixel per canvas pixel, for painted rooms drawn at a closer scale (Daniel's playtest, 18 Dec:
    Mrs Lee and her customers were "far too small" next to the bakery's counter and door) */
 if(big===2){const im=walkSheet(pal);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,fx,fy,48,64,Math.round(x)-24,Math.round(y)-64-(hop||0),48,64);return;}}
 if(big){const im=walkSheet(pal);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,fx,fy,48,64,Math.round(x)-12,Math.round(y)-32-(hop||0),24,32);return;}}
 /* a small person: the same walking sheet at half size (12x16 here = 24x32 on the 640x360 picture, an exact half, smoothed),
    so every January game shows the town's real people (Daniel, 18 Dec: "the characters are weird"); code-drawn only without a sheet */
 if(!big){const im=walkSheet(pal);if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,fx,fy,48,64,Math.round(x)-6,Math.round(y)-16-(hop||0),12,16);c.imageSmoothingEnabled=false;return;}
  spr(c,pal===PAL.me?GF:NS,x-5,y-14-(hop||0),pal,flip);return;}c.save();c.translate(Math.round(x)-10,Math.round(y)-28-(hop||0));c.scale(2,2);spr(c,pal===PAL.me?GF:NS,0,0,pal,flip);c.restore();}
function hopY(t){return t>0?Math.round(Math.sin(Math.PI*(1-t/0.3))*4):0;}
function heart(c,x,y){const m=[".kk.kk.","krrkrrk","krrrrrk",".krrrk.","..krk..","...k..."];spr(c,m,x,y,{k:K,r:'#e84a5f'});}
function speaker(c,x,y,on,t){R(c,x,y+3,3,4,K);R(c,x+3,y+1,1,8,K);R(c,x+4,y,1,10,K);if(on){const a=Math.floor(t*6)%3;if(a>=0)R(c,x+6,y+3,1,4,K);if(a>=1)R(c,x+8,y+2,1,6,K);if(a>=2)R(c,x+10,y+1,1,8,K);}else{R(c,x+6,y+4,1,2,K);}}
const PH_CAP={W:'↑',A:'←',S:'↓',D:'→'}; /* phones: arrows for the joystick, a round tap mark for the action button */
/* key caps or touch marks: the one Input.hints switch (js/core/input.js, plans/ui-spec.md "Controls"); phone mode if it is missing */
function keysHints(){const I=global.Input;if(I&&I.hints)return I.hints==='keys';return !global.PHONE;}
function keycap(c,x,y,label,on,lit,t){if(!keysHints()&&typeof label==='string'){if(PH_CAP[label])label=PH_CAP[label];else{const cx=x+7,cy=y+7;c.fillStyle=K;c.beginPath();c.arc(cx,cy,7,0,7);c.fill();c.fillStyle=on?'#ffd43b':'#f4ecd8';c.beginPath();c.arc(cx,cy,6,0,7);c.fill();c.fillStyle=K;c.beginPath();c.arc(cx,cy,2.5,0,7);c.fill();if(lit)glow(c,x,y,14,14,t);return;}}frame(c,x,y,14,14,on?'#ffd43b':'#f4ecd8');R(c,x+1,y+12,12,1,'#bdb4a6');if(typeof label==='string')txt(c,label,x+7,y+6.5,K,13.5);else label(x+1,y+1);if(lit)glow(c,x,y,14,14,t);}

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
 this.total++;if(!ok&&!t.missed){this.helped=this.helped||{};this.helped[t.word.id]=1;} /* a hint: needed help, not an English mistake */
 if(ok){this.right++;this.streak++;this.best=Math.max(this.best,this.streak);this.rightRun++;this.missRun=0;
  if(this.slow&&this.rightRun>=2){this.slow=false;this.speed=Math.max(this.speed,0.85);}
  if(this.rightRun>=5){this.speed=Math.min(1.5,this.speed+0.15);this.rightRun=0;}}
 else{this.streak=0;this.rightRun=0;this.missRun++;const id=t.word.id;if(t.missed)this.miss[id]=(this.miss[id]||0)+1;
  if((this.again[id]||0)<2&&t.phase!=='finale'){this.again[id]=(this.again[id]||0)+1;this.q.splice(Math.min(1,this.q.length),0,{word:t.word,phase:'again',pic:false,text:true});}
  if(this.missRun>=3){this.slow=true;this.speed=Math.max(0.7,this.speed-0.2);}}
};
/* stars, one meaning (rulebook 8): 3 = 9 in 10 right first try and no heart lost, 2 = 7 in 10, 1 = anything less */
Director.prototype.stars=function(lost){if(!this.total)return 1;const pct=this.right/this.total;return pct>=0.9&&!lost?3:pct>=0.7?2:1;};

/* ================= Runner: shared frame, input, coins, captions, result ================= */
const GAMES={};
const MAXCOINS=10; /* a round pays at most 10 coins (shop prices are 30 to 80) */
let active=null;
/* a game with letter keys on its picture (g.onType, September's diary): a laptop keyboard types on them, too */
global.addEventListener('keydown',e=>{const rt=active,g=rt&&rt.game;if(!g||!g.onType||rt.dead||rt.state!=='play'||rt.paused||rt.auto||rt.lockT>0||e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^([a-z' ]|Backspace|Enter)$/i.test(e.key||'')&&g.onType(e.key)){e.preventDefault();e.stopImmediatePropagation();}},true);
const KEYMAP={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};

function Runner(name,opts){
 this.name=name;this.opts=opts||{};this.ctx=this.opts.ctx||{};
 this.game=GAMES[name]();
 /* the game's level lives in the main save (S.games[name], rulebook 6); a caller that passes one (a paid shift) wins */
 this.gsave=gameSave(name);if(this.opts.level==null&&this.gsave)this.opts.level=this.gsave.lv;
 this.level=Math.max(1,Math.min(3,this.opts.level|0||1));
 /* a game with view:{minH} draws its own full-screen picture (640 art pixels wide, no black bars) with the shared parts in
    parts.js; a game without it keeps the 320x180 picture and nothing below changes for it. See fitView. */
 this.view=this.game.view&&global.MiniGames&&global.MiniGames.parts?this.game.view:null;this.vw=null;
 this.FX=this.view?global.MiniGames.parts.FX:{CoinFly,Px,Mark,Heart};
 /* a game may build its own word list (Barista Rush: the drinks on its menu at her level) */
 this.words=this.game.makeWords?this.game.makeWords(this.opts.words,this.ctx,this.opts):prepWords(this.opts.words,this.game,this.ctx,name);
 /* the person who is asking says the lines (rulebook 10.5); Snd falls back to the narrator's recording of a word.
    After makeWords, which may set it (Card Table: Mr Wu, or Nurse Amy at the clinic). */
 this.voice=this.game.voice||this.game.bossVoice||this.ctx.voice||this.opts.voice||'nar';
 const known=new Set((this.ctx.known||[]).map(String));
 const anyFlag=this.words.some(w=>w.isNew!==undefined);
 const fallbackNew=new Set(known.size||anyFlag?[]:this.words.slice(-2).map(w=>w.id));
 const isNew=w=>w.isNew!==undefined?!!w.isNew:(known.size?!known.has(w.id):fallbackNew.has(w.id));
 this.isNew=isNew;this.dir=new Director(this.words,isNew,this.game.cfg);
 /* Watch (the example) only the first three times she plays this game; a tap fast-forwards it */
 this.watch=this.opts.watch!=null?!!this.opts.watch:!(this.gsave&&this.gsave.n>=3);if(!this.watch)this.dir.q=this.dir.q.filter(x=>!x.demo);
 this.auto=!!this.opts.autoplay;this.err=this.opts.autoplayErrors||0;this.timeScale=this.opts.timeScale||1;
 this.t=0;this.state='title';this.stateT=0;this.keys={};this.parts=[];this.combo=0;
 this.bubbles={};this.lives=3;this.lifeRun=0;this.lifeT=0;this.failed=false;this.jar=0;this.jarPending=0;this.jarBump=0;this.cap=null;this.speaking=0;this.turn=null;this.lastWasDemo=false;this.dead=false;this.resultSel=-1;
 this.bank=0;this.round=1;this.talkT=0;this.lostAny=false;this.selId=null;this.pauseSel=0;this.drag=null;
 this.counts={smallText:0,smallTargets:0,keepClear:0,rounds:0};
 // canvas
 const mount=this.opts.mount;
 this.cv=document.createElement('canvas');this.cv.width=W*S;this.cv.height=H*S;
 /* the game draws on a 640x360 buffer; present() copies it to the page canvas at a whole multiple (2x, 3x) with no smoothing,
    and the browser fits that to the screen, so every pixel stays the same size (text check, 16 Dec; same as js/core/view.js) */
 this.buf=this.view?this.cv:document.createElement('canvas');this.buf.width=W*S;this.buf.height=H*S;
 const st=this.cv.style;st.width='100%';st.height='100%';st.display='block';st.imageRendering='pixelated';st.background='#000';st.objectFit='contain';if(this.view){st.position='absolute';st.left=st.top='0';}
 if(mount){this.prevMount={html:mount.innerHTML,pad:mount.style.padding,ov:mount.style.overflow,css:mount.style.cssText};mount.innerHTML='';mount.style.padding='0';mount.style.overflow='hidden';
  /* the town's panel (#box.full) is inset from the stage edge; a game fills the whole 16:9 stage instead (no black bars). Phones keep their own layout (css/phone.css). */
  if(mount.classList.contains('full')&&(this.view||!document.body.classList.contains('phone'))){const ms=mount.style;ms.left=ms.right=ms.top=ms.bottom='0';ms.maxHeight='none';ms.marginTop='0';ms.boxShadow='none';ms.background='#000';}
  /* on a phone the smaller picture stands on dark wood, not on the cream paper of the town's panel (it looked like a page half empty) */
  else if(mount.classList.contains('full')){const ms=mount.style;ms.left=ms.right=ms.top=ms.bottom='0';ms.maxHeight='none';ms.marginTop='0';ms.boxShadow='none';ms.background='#24140c';}
  mount.appendChild(this.cv);}
 else document.body.appendChild(this.cv);
 this.mark=document.createElement('span');this.mark.hidden=true;this.mark.className='mg-progress';(mount||document.body).appendChild(this.mark);
 this.c=this.buf.getContext('2d');this.c.imageSmoothingEnabled=false;this.dc=this.cv.getContext('2d');if(this.view)this.fitView();
 /* every finger and mouse click on the picture comes here, on every device (rulebook 1.5): ui/parts/touch.js sends taps
    outside the picture to rt.pointer() too, and its buttons press named actions through Input (rt.input) */
 this.cv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.pointer(e.clientX,e.clientY,e);});
 /* games that are played with a finger held down (opt in: g.onDown, with g.onMove and g.onUp) get the finger or the mouse until it lifts */
 this.pm=e=>{if(this.hand&&e.pointerId===this.hand.id){const p=this.toGame(e.clientX,e.clientY);if(p&&!this.paused&&!this.dead){this.hand.x=p.x;this.hand.y=p.y;this.game.onMove&&this.game.onMove(p.x,p.y);}return;}if(this.drag&&e.pointerId===this.drag.id){const p=this.toGame(e.clientX,e.clientY);if(p)this.drag.x=p.x;}};
 this.pu=e=>{if(this.hand&&e.pointerId===this.hand.id){const p=e.type==='pointerup'&&this.toGame(e.clientX,e.clientY);if(p){this.hand.x=p.x;this.hand.y=p.y;}this.letGo(e.type!=='pointerup');return;}if(this.drag&&e.pointerId===this.drag.id){this.drag=null;this.keys.left=this.keys.right=false;}};
 this.cv.addEventListener('pointermove',this.pm);this.cv.addEventListener('pointerup',this.pu);this.cv.addEventListener('pointercancel',this.pu);
 // keys
 this.kd=e=>this.onKey(e,true);this.ku=e=>this.onKey(e,false);this.bl=()=>{this.keys={};};
 global.addEventListener('keydown',this.kd,true);global.addEventListener('keyup',this.ku,true);global.addEventListener('blur',this.bl);
 /* touch buttons (ui/parts/touch.js) press named actions; while a round runs they come here */
 this.offs=[];const I=global.Input;if(I&&I.on)['go','use','hear','hint','pause','back','up','down','left','right'].forEach(a=>this.offs.push(I.on(a,(act,down)=>{this.input(a==='go'?'use':a==='back'?'pause':a,down!==false);if(down===undefined)setTimeout(()=>this.input(a,false),60);})));
 /* pause by itself when she switches app or tab, or turns the phone upright */
 this.vis=()=>{if(document.hidden)this.pause(true);};document.addEventListener('visibilitychange',this.vis);
 this.rs=()=>{if(global.PHONE&&global.innerHeight>global.innerWidth)this.pause(true);this.fitT=-1;};global.addEventListener('resize',this.rs);
 if(global.UI){this.prevOnKey=global.UI.onKey;global.UI.onKey=()=>true;}
 Sound.init();
 this.rtReady=true;this.game.init(this);
 try{if(this.view)document.fonts.load('700 14px "Andika"');if(document.fonts&&document.fonts.load){document.fonts.load('27px "Jersey 15"');document.fonts.load('18px "Andika"');}}catch(e){}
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
/* Words come from the curriculum, by id (rulebook 10.1): a game says which kinds it takes (the group column of
   curriculum/words.csv) and how many. Order: the place's words and the caller's list, then words she knows, then (only when the
   round can't be filled otherwise) other curriculum words of those kinds with a picture; mastered words last of all.
   o: {takes:[groups], n, only: id => bool (an extra test, e.g. has a picture card)} */
/* English plurals for whole lines ("Three peaches, please!"): peach, peaches; mango, mangoes; strawberry, strawberries */
function plural(w,n){const t=typeof w==='string'?w:(w.t||w.id);if(n===1)return t;if(/[^aeiou]y$/.test(t))return t.slice(0,-1)+'ies';if(/(ch|sh|ss|x|o)$/.test(t))return t+'es';if(/s$/.test(t))return t;return t+'s';}
function takeWords(list,ctx,o){ctx=ctx||{};const D=(global.DATA&&global.DATA.WORDS)||{},T=new Set(o.takes||[]),n=o.n||8;
 const fits=id=>{const w=D[id];return !!w&&T.has(w.group)&&w.pic!==false&&(!o.only||o.only(w));};
 const mastered=id=>{try{return !!(global.Memory&&global.Memory.mastered&&global.Memory.mastered(id));}catch(e){return false;}};
 const ids=[],late=[];const add=x=>{const id=String(x&&typeof x==='object'?x.id:x);if(!fits(id)||ids.indexOf(id)>=0||late.indexOf(id)>=0)return;if(mastered(id))late.push(id);else ids.push(id);};
 const known=(ctx.known||[]).map(String),kset=new Set(known);
 (ctx.shopWords||[]).forEach(add);shuffle((list||[]).slice()).forEach(x=>{const id=String(x&&typeof x==='object'?x.id:x);if(!kset.size||kset.has(id)||(ctx.shopWords||[]).map(String).indexOf(id)>=0)add(x);});
 shuffle(known).forEach(add);
 if(ids.length<n)shuffle(Object.keys(D)).forEach(add);
 return ids.concat(late).slice(0,n).map(id=>{const w=Object.assign({},D[id]);if(kset.size)w.isNew=!kset.has(id);return w;});}
/* tricky wrong choices (rulebook 10.4): the same kind of word, words she mixed up before, look-alikes and sound-alikes
   (Memory.wrong), never a word she hasn't met unless it is in this round. At least 2 wrong ones, so 3 choices. */
Runner.prototype.choices=function(word,n,pool){const ids=(pool||this.words).map(w=>w.id),out=[];
 try{if(global.Memory&&global.Memory.wrong)global.Memory.wrong(word.id,n,{known:ids.concat((this.ctx.known||[]).map(String)),pool:ids}).forEach(id=>{if(id!==word.id&&ids.indexOf(id)>=0&&out.indexOf(id)<0)out.push(id);});}catch(e){}
 const D=(global.DATA&&global.DATA.WORDS)||{},g=(D[word.id]||{}).group;
 shuffle(ids.filter(id=>id!==word.id&&(D[id]||{}).group===g)).concat(shuffle(ids.filter(id=>id!==word.id))).forEach(id=>{if(out.length<n&&out.indexOf(id)<0)out.push(id);});
 return out.slice(0,Math.max(2,n)).map(id=>(pool||this.words).find(w=>w.id===id)).filter(Boolean);};
const DEFAULT_WORDS={barista:['coffee','tea','milk','water','juice','cake'],shelf:['apple','banana','orange','rice','noodles'],kitchen:['apple','banana','orange','egg','bread'],minibus:['left','right','go','stop']};
/* the game's save (S.games[name] = {lv, good, n}): made here, once, from the level she reached in a paid job with this game */
function gameSave(name){try{const E=global.ET,S=E&&E.S&&E.S();if(!S)return null;
 if(!S.games||typeof S.games!=='object'||Array.isArray(S.games))S.games={};let g=S.games[name];
 if(!g||typeof g!=='object'){g=S.games[name]={lv:1,good:0,n:0};
  const J=global.Jobs&&global.Jobs.list,sj=S.jobs||{};if(J)for(const id in J)if(J[id]&&J[id].game===name&&sj[id]){g.lv=Math.max(g.lv,sj[id].lv|0||1);g.n=Math.max(g.n,sj[id].n|0);}}
 g.lv=Math.max(1,Math.min(3,g.lv|0||1));g.good=Math.max(0,g.good|0);g.n=Math.max(0,g.n|0);return g;}catch(e){return null;}}
const DIRS={up:1,down:1,left:1,right:1};
/* the action a key means: window.Input's table (js/core/input.js) when it is loaded; Q is a silent extra for hear */
function keyAction(k){const I=global.Input;
 if(I&&I.is){if(I.is(k,'up'))return 'up';if(I.is(k,'down'))return 'down';if(I.is(k,'left'))return 'left';if(I.is(k,'right'))return 'right';
  if(I.is(k,'pause'))return 'pause';if(I.is(k,'hear')||k==='q')return 'hear';if(I.is(k,'hint'))return 'hint';if(I.is(k,'go')||I.is(k,'use'))return 'use';return '';}
 return KEYMAP[k]||({e:'use',enter:'use',' ':'use',r:'hear',q:'hear',h:'hint',p:'pause',escape:'pause'})[k]||'';}
Runner.prototype.onKey=function(e,down){
 if(this.dead)return;const k=(e.key||'').toLowerCase(),a=keyAction(k);
 if(!a&&k!=='tab')return;
 e.preventDefault();e.stopImmediatePropagation();if(!a)return;
 if(down&&e.repeat&&!DIRS[a])return;
 /* a game may give a key its own meaning while it plays (Minibus Run: Enter is GO, Space is STOP) */
 if(down&&a==='use'&&this.state==='play'&&!this.paused&&!this.isAuto()&&!(this.lockT>0)&&this.game.onKeyName&&this.game.onKeyName(k))return;
 this.input(a,down,e.repeat);
};
/* one named action from a key, a touch button or the checks: use, hear, hint, pause, up, down, left, right */
Runner.prototype.input=function(a,down,repeat){
 if(this.dead||this.auto&&this.state!=='result')return;
 if(DIRS[a]&&!down){this.keys[a]=false;return;}
 if(!down)return;Sound.init();
 if(this.paused){if(a==='up'||a==='down'){this.pauseSel=this.pauseSel?0:1;return;}if(a==='pause'){this.pause(false);return;}if(a==='use'){if(this.pauseSel===1)this.finish(true);else this.pause(false);}return;}
 if(this.state==='title'){if(a==='use')this.begin();return;}
 if(this.state==='result'){if(this.stateT<0.8||this.auto)return;this.resultKey(a);return;}
 if(this.state!=='play')return;
 if(a==='pause'){this.pause(true);return;}
 if(DIRS[a]){if(!repeat&&!this.keys[a]&&!this.isAuto()&&!(this.lockT>0)){if(this.game.targets&&this.controls()==='tap')this.moveSel(a);else if(this.game.onDir)this.game.onDir(a);}this.keys[a]=true;return;}
 if(this.turn&&this.turn.demo&&!this.auto){if(a==='use')this.skipDemo();return;}
 if(this.isAuto())return;
 if(a==='hear'){if(this.game.onHear)this.game.onHear();else this.hear();return;}
 if(a==='hint'){if(this.game.onHint)this.game.onHint();else this.hint();return;}
 if(this.lockT>0)return;
 if(a==='use'){const t=this.selId!=null&&this.targetList().find(x=>x.id===this.selId);if(t&&this.game.pick){this.game.pick(t.id);return;}this.game.onAct&&this.game.onAct();}
};
/* the control style (rulebook 1.1): 'walk', 'slide', 'tap' or 'four'. ui/parts/touch.js reads this, never a game's name. */
Runner.prototype.controls=function(){const g=this.game;return g.controls||(this.name==='kitchen'?'slide':this.name==='minibus'?'four':g.onTap||g.targets?'tap':'walk');};
Runner.prototype.toGame=function(cx,cy){if(this.view){const r=this.cv.getBoundingClientRect(),v=this.vw;if(!r.width||!r.height)return null;
  const x=(cx-r.left)*v.W/r.width-v.l,y=(cy-r.top)*v.H/r.height,k=this.cardBox();return k?{x:(x-k.x)/k.k,y:(y-k.y)/k.k}:{x,y};}
 const r=this.cv.getBoundingClientRect();if(!r.width||!r.height)return null;const s=Math.min(r.width/W,r.height/H);return {x:(cx-r.left-(r.width-W*s)/2)/s,y:(cy-r.top-(r.height-H*s)/2)/s};};
/* the other way round: where a point of the picture is on the page (the checks tap with it) */
Runner.prototype.toPage=function(x,y){const r=this.cv.getBoundingClientRect();
 if(this.view){const v=this.vw,k=this.cardBox();if(k){x=x*k.k+k.x;y=y*k.k+k.y;}return {x:r.left+(x+v.l)*r.width/v.W,y:r.top+y*r.height/v.H};}
 const s=Math.min(r.width/W,r.height/H);return {x:r.left+(r.width-W*s)/2+x*s,y:r.top+(r.height-H*s)/2+y*s};};
/* Full-screen view. The safe part of the screen (clear of the notch) is always 640 wide, x 0 to 640; v.l and v.r are the extra
   strips left and right of it (under the notch), v.top and v.bot what the clock and the swipe bar take. The height follows the
   screen's shape: about 290 on a long phone, 360 on a laptop, 480 on a tablet. The game lays itself out again in onView(v). */
Runner.prototype.fitView=function(){const r=this.cv.getBoundingClientRect(),w=r.width||1280,h=r.height||720,ph=global.PHONE&&global.PHONE_VIEW,s=ph&&ph.safe||{l:0,r:0,t:0,b:0};
 let u=(w-s.l-s.r)/640;const minH=this.view.minH||288;if(h/u<minH)u=h/minH;
 const spare=Math.max(0,(w-s.l-s.r)/u-640)/2,v={W:w/u,H:h/u,l:s.l/u+spare,r:s.r/u+spare,top:s.t/u,bot:s.b/u,u},o=this.vw,dev=u*(global.devicePixelRatio||1);
 v.S=Math.max(2,Math.min(4,Math.ceil(dev-0.02)));if(o&&Math.abs(o.W-v.W)<0.5&&Math.abs(o.H-v.H)<0.5&&o.S===v.S&&Math.abs(o.l-v.l)<0.5&&Math.abs(o.bot-v.bot)<0.5)return;
 this.vw=v;this.cv.width=Math.round(v.W*v.S);this.cv.height=Math.round(v.H*v.S);this.cv.style.objectFit='fill';this.cv.style.imageRendering=Math.abs(dev-v.S)<0.01?'pixelated':'auto';
 if(this.game.onView&&this.rtReady)this.game.onView(v);};
/* the title, pause and result cards are drawn on the usual 320x180 grid, as big as fits, in the middle of a full-screen view */
Runner.prototype.cardBox=function(){if(!this.view||(this.state==='play'&&!this.paused))return null;const v=this.vw,k=Math.min(2,v.H/H);return {k,x:(640-W*k)/2,y:(v.H-H*k)/2};};
Runner.prototype.drawView=function(){const c=this.c,P=global.MiniGames.parts;if((this.fitT=(this.fitT|0)+1)<90||this.fitT%30===0)this.fitView();const v=this.vw;
 c.setTransform(v.S,0,0,v.S,v.l*v.S,0);c.imageSmoothingEnabled=false;
 if(this.shakeT>0){this.shakeT-=1/60;c.translate(Math.round(rnd(-3,3)),Math.round(rnd(-3,3)));}
 this.game.draw(c,this.t);c.setTransform(v.S,0,0,v.S,v.l*v.S,0);
 if(this.state==='play'&&!this.paused)P.hud(c,this);
 for(const p of this.parts)p.draw(c,this);
 this.drawTargets(c);
 if(this.cap&&this.state==='play'&&!this.paused)P.caption(c,this);
 const k=this.cardBox();if(!k)return;
 c.globalAlpha=0.7;R(c,-v.l,0,Math.ceil(v.W),Math.ceil(v.H),'#1d1009');c.globalAlpha=1;
 c.save();c.translate(k.x,k.y);c.scale(k.k,k.k);
 if(this.state==='title')this.drawTitle(c);else if(this.state==='result')this.drawResult(c);else this.drawPause(c);
 c.restore();c.globalAlpha=1;};
const inBox=(b,x,y,m)=>!!b&&x>=b.x-(m|0)&&x<=b.x+b.w+(m|0)&&y>=b.y-(m|0)&&y<=b.y+b.h+(m|0);
/* a finger or a mouse click anywhere on (or beside) the picture */
Runner.prototype.pointer=function(cx,cy,e){
 if(this.dead||this.auto)return false;Sound.init();const p=this.toGame(cx,cy);if(!p)return false;const x=p.x,y=p.y;
 if(this.paused){const b=this.pauseButtons();if(inBox(b.stop,x,y,2))this.finish(true);else this.pause(false);return true;}
 if(this.state==='title'){this.begin();return true;}
 if(this.state==='result'){if(this.stateT<0.8)return true;const sp=this.resultSpots().find(s=>inBox({x:s.x-17,y:s.y-2,w:34,h:42},x,y));
  if(sp){this.resultSel=sp.i;this.say(sp.w);return true;}const bt=this.resultButtons();if(inBox(bt.again,x,y,2)){this.again();return true;}this.close();return true;}
 if(this.state!=='play')return false;
 if(this.view){const b=global.MiniGames.parts.hudHit(this,x,y);if(b==='pause'||b&&!(this.turn&&this.turn.demo)){this.input(b,true);return true;}}
 else if(inBox(PBHIT,x,y)){this.pause(true);return true;}
 if(this.turn&&this.turn.demo){this.skipDemo();return true;}
 if(this.isAuto()||this.lockT>0)return true;
 const g=this.game;
 /* one finger at a time: a second one (a palm, another thumb) took the thing the first was holding (QA 22 Dec) */
 if(this.hand&&g.onDown){if(e&&!e.isPrimary&&e.pointerId!==this.hand.id)return true;this.letGo(true);}
 if(g.onDown&&!this.hand&&g.onDown(x,y)){this.selId=null;this.hand={id:e&&e.pointerId,x,y};if(e&&e.pointerId!=null)try{this.cv.setPointerCapture(e.pointerId);}catch(er){}else this.letGo();return true;}
 if(g.targets&&g.pick){const t=this.targetAt(x,y);if(t){this.selId=null;g.pick(t.id);return true;}}
 if(g.onTap&&g.onTap(x,y))return true;
 if(this.controls()==='slide'&&e&&e.pointerId!=null){this.drag={id:e.pointerId,x};try{this.cv.setPointerCapture(e.pointerId);}catch(er){}return true;}
 return false;};
/* the finger lifts, or the game takes it away (a pause, the end of the round): cancel is true then */
Runner.prototype.letGo=function(cancel){const h=this.hand;if(!h)return;this.hand=null;if(!this.dead&&this.game.onUp)try{this.game.onUp(h.x,h.y,!!cancel);}catch(e){console.error(e);}};
/* old name, kept for callers that still use it */
Runner.prototype.tap=function(cx,cy){return this.pointer(cx,cy,null);};
/* tappable things (rulebook 1.2): g.targets() gives {id,x,y,w,h} in game pixels; the runner does the tap, the click, the gold outline for keys and the size check */
Runner.prototype.targetList=function(){const g=this.game;if(!g.targets||this.state!=='play')return [];try{return g.targets()||[];}catch(e){return [];}};
Runner.prototype.targetAt=function(x,y){let best=null,bd=1e9;for(const t of this.targetList()){if(inBox(t,x,y,3)){const d=Math.hypot(x-t.x-t.w/2,y-t.y-t.h/2);if(d<bd){bd=d;best=t;}}}return best;};
Runner.prototype.moveSel=function(dir){const ts=this.targetList();if(!ts.length)return;const cur=ts.find(t=>t.id===this.selId);if(!cur){this.selId=ts[0].id;return;}
 const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[dir],cx=cur.x+cur.w/2,cy=cur.y+cur.h/2;let best=null,bs=1e9;
 for(const t of ts){if(t===cur)continue;const dx=t.x+t.w/2-cx,dy=t.y+t.h/2-cy,along=dx*v[0]+dy*v[1];if(along<=2)continue;const sc=along+Math.abs(dx*v[1]-dy*v[0])*2;if(sc<bs){bs=sc;best=t;}}
 if(best)this.selId=best.id;};
Runner.prototype.drawTargets=function(c){if(this.state!=='play'||this.paused)return;const ts=this.targetList();
 let small=0;for(const t of ts)if(t.w<25||t.h<25)small++;this.counts.smallTargets=Math.max(this.counts.smallTargets,small);
 if(!keysHints()||this.selId==null||this.isAuto())return;const t=ts.find(x=>x.id===this.selId);if(!t){this.selId=null;return;}
 c.strokeStyle='#ffd43b';c.lineWidth=2;c.strokeRect(Math.round(t.x)-1,Math.round(t.y)-1,t.w+2,t.h+2);c.lineWidth=1;};
/* progress marker for checks: grows with game time so a watcher sees the round moving */
Runner.prototype.tick=function(){if(this.mark)this.mark.textContent=this.state+' '+'.'.repeat(Math.floor(this.t*2)%40+1);};
/* the picture as a hint: costs that word's first-try point and its coin */
/* a hint costs the coin, never a heart (rulebook 4); the word counts as "needed help" */
Runner.prototype.hint=function(turn){turn=turn||this.turn;if(!turn||turn.done||turn.hint)return;turn.hint=true;if(!turn.demo)this.ctx.hints=(this.ctx.hints|0)+1;Sound.pop();this.say(turn.word);};
/* hear it again: the line that asked the question, or the word */
Runner.prototype.hear=function(){const t=this.turn;if(!t)return;this.say(t.said||t.word);};
/* a slip of the hand (a box tips over, a car bumps her): costs time and the coin, never a heart or the word (rulebook 4) */
Runner.prototype.slip=function(turn){turn=turn||this.turn;if(turn&&!turn.demo)turn.slip=true;};
Runner.prototype.skipDemo=function(){this.ff=true;};
/* the written word (rulebook 6): level 1 always, level 2 in the first half of the round, level 3 never.
   Watch, a hint and a struggling spell (3 misses in a row) bring it back. Games ask this instead of keeping their own rule. */
Runner.prototype.written=function(turn){turn=turn||this.turn;if(!turn)return false;if(turn.demo||turn.hint||this.dir.slow)return true;
 const lv=this.level||1;return lv<=1||(lv===2&&this.progress()<0.5);};
Runner.prototype.isAuto=function(){return this.auto||!!(this.turn&&this.turn.demo);};
Runner.prototype.held=function(d){return !this.isAuto()&&!!this.keys[d];};
Runner.prototype.begin=function(){if(this.state!=='title')return;this.state='play';this.stateT=0;this.game.begin&&this.game.begin();};
/* pause (rulebook 7, Controls spec): P, Esc or the pause button under the coin jar; by itself when she leaves the app or turns
   the phone upright. One card, "Go on" and "Stop"; Stop is the only way out of a round. */
const PB={x:299,y:46,w:18,h:18},PBHIT={x:292,y:42,w:28,h:28};
Runner.prototype.pause=function(on){if(on&&(this.state!=='play'||this.auto||this.dead||this.paused))return;if(!on&&!this.paused)return;this.paused=!!on;this.keys={};this.drag=null;this.letGo(true);this.pauseSel=0;this.sayId=(this.sayId|0)+1;
 if(on){Sound.pop&&Sound.pop();try{global.Snd&&global.Snd.stop&&global.Snd.stop();}catch(e){}}else this.last=performance.now();};
Runner.prototype.pauseButtons=function(){return {go:{x:112,y:86,w:96,h:22},stop:{x:128,y:114,w:64,h:18}};};
Runner.prototype.drawPause=function(c){
 if(this.view){global.MiniGames.parts.pauseCard(c,this);return;}
 if(!this.paused){if(this.state==='play'&&!this.auto){frame(c,PB.x,PB.y,PB.w,PB.h,'#fdf8ec');R(c,PB.x+5,PB.y+5,3,8,K);R(c,PB.x+10,PB.y+5,3,8,K);}return;}
 c.globalAlpha=0.7;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 frame(c,96,52,128,88,'#fdf8ec');R(c,97,53,126,18,'#8e1c22');txt(c,'Paused',160,62,'#fff',13.5);
 const b=this.pauseButtons(),k=keysHints();
 frame(c,b.go.x,b.go.y,b.go.w,b.go.h,'#c62a2f','#5e1418');txt(c,'Go on',b.go.x+b.go.w/2-(k?9:0),b.go.y+b.go.h/2,'#fff',13.5);if(k)keycap(c,b.go.x+b.go.w-22,b.go.y+4,'E',true,false,this.t);
 frame(c,b.stop.x,b.stop.y,b.stop.w,b.stop.h,'#f4ecd8');wtxt(c,'Stop',b.stop.x+b.stop.w/2,b.stop.y+b.stop.h/2,K,10);
 if(k){const s=this.pauseSel?b.stop:b.go;c.strokeStyle='#ffd43b';c.lineWidth=2;c.strokeRect(s.x-2,s.y-2,s.w+4,s.h+4);c.lineWidth=1;}};
/* the progress line along the bottom: how far through the round she is */
Runner.prototype.drawLine=function(c){if(this.state!=='play')return;const pl=this.plan();if(!(pl.n>0))return;
 const f=Math.min(1,pl.done/pl.n);R(c,0,H-2,W,2,'rgba(20,22,28,0.45)');R(c,0,H-2,Math.round(W*f),2,'#ffd43b');};
/* one bad moment must not freeze the picture for good: say it once, and go on with the next frame, so Pause and Stop still work */
Runner.prototype.broke=function(e){if(!this.saidBroke){this.saidBroke=true;console.error(e);}};
Runner.prototype.loop=function(t){
 if(this.dead)return;
 if(this.ff&&!(this.turn&&this.turn.demo))this.ff=false;
 let left=Math.min(0.05,(t-this.last)/1000||0)*this.timeScale*(this.ff?6:1);this.last=t;
 /* small steps, so a fast check run (timeScale up to 12) never skips a catch */
 if(this.paused)left=0;
 while(left>0&&!this.dead){const dt=Math.min(0.05,left);left-=dt;this.t+=dt;this.stateT+=dt;try{this.update(dt);}catch(e){this.broke(e);break;}}
 if(this.dead)return;try{this.draw();}catch(e){this.broke(e);}
 this.raf=global.requestAnimationFrame(x=>this.loop(x));
};
Runner.prototype.update=function(dt){
 if(this.speaking>0)this.speaking-=dt;if(this.lockT>0)this.lockT-=dt;if(this.talkT>0)this.talkT-=dt;
 if(this.cap){this.cap.t-=dt;if(this.cap.t<=0)this.cap=null;}
 if(this.jarBump>0)this.jarBump-=dt;
 for(const p of this.parts)p.update(dt,this);
 this.parts=this.parts.filter(p=>!p.done);
 if(this.state==='title'){if((!this.game.card&&this.stateT>2.2)||this.auto)this.begin();return;} /* a title card waits for her tap (Daniel 16 Dec) */
 if(this.state==='play'){
  /* slide games (Kitchen Catch, Farm Basket): the basket follows a finger or the mouse held down anywhere */
  if(this.drag&&this.game.p){const dx=this.drag.x-this.game.p.x;this.keys.left=dx<-4;this.keys.right=dx>4;}
  this.clockStep(dt);
  this.game.update(dt);if(this.ending){this.ending-=dt;if(this.ending<=0)this.showResult();}}
 if(this.state==='result'&&this.auto&&this.stateT>1.5)this.close();
};
Runner.prototype.draw=function(){
 if(this.view){this.drawView();return;}
 const c=this.c;c.setTransform(S,0,0,S,0,0);c.imageSmoothingEnabled=false;R(c,0,0,W,H,'#000');
 if(this.shakeT>0){this.shakeT-=1/60;c.translate(Math.round(rnd(-2,2)),Math.round(rnd(-2,2)));}
 CNT=this.counts;this.game.draw(c,this.t);
 if(this.shakeT>0)c.setTransform(S,0,0,S,0,0);
 for(const p of this.parts)p.draw(c,this);
 this.drawJar(c);
 if(this.state==='play')this.drawHud(c);
 const cy=this.drawClock(c)?14:4;
 if(this.cap){const w=txtW(c,this.cap.s,13.5)+16,cx=this.game.capX||160;frame(c,cx-w/2,cy,w,16,'#14161c','#ffd43b');txt(c,this.cap.s,cx,cy+8,'#ffd43b',13.5);} // capX: a game whose own top-centre bubble would sit under the caption moves it
 this.drawTargets(c);
 if(this.state==='title')this.drawTitle(c);
 if(this.state==='result')this.drawResult(c);
 this.drawLine(c);this.drawPause(c);CNT=null;
 this.present();
};
Runner.prototype.present=function(){const cv=this.cv,dc=this.dc;if(!dc)return;
 if(!(this.fitN>0)||(this.fitT=(this.fitT|0)+1)%30===0){const r=cv.getBoundingClientRect(),dpr=global.devicePixelRatio||1,dev=Math.min(r.width||W*S,(r.height||H*S)*W/H)*dpr;
  const n=Math.max(1,Math.ceil(dev/(W*S)-0.02));if(cv.width!==W*S*n){cv.width=W*S*n;cv.height=H*S*n;}cv.style.imageRendering=Math.abs(dev-W*S*n)<1.5?'pixelated':'auto';this.fitN=n;}
 dc.setTransform(1,0,0,1,0,0);dc.imageSmoothingEnabled=false;dc.drawImage(this.buf,0,0,cv.width,cv.height);};
Runner.prototype.drawJar=function(c){
 /* a smooth glass jar (Daniel, 19 Dec: "the jar still looks pixelated"): drawn with soft paths, not pixel blocks; it fills with
    round coins as she earns them. Same place and size as before (x 294-316, y 4-28), so the pause button under it stays put. */
 const x=294,y=4,b=this.jarBump>0?1:0,top=y+3-b,bot=y+27-b,L=x+1,Rt=x+21;
 c.save();
 const body=()=>{c.beginPath();c.moveTo(L+3,top+3);c.lineTo(Rt-3,top+3);c.quadraticCurveTo(Rt,top+4,Rt,top+8);c.lineTo(Rt,bot-3);c.quadraticCurveTo(Rt,bot,Rt-3,bot);
  c.lineTo(L+3,bot);c.quadraticCurveTo(L,bot,L,bot-3);c.lineTo(L,top+8);c.quadraticCurveTo(L,top+4,L+3,top+3);c.closePath();};
 /* the glass */
 const g=c.createLinearGradient(L,0,Rt,0);g.addColorStop(0,'rgba(205,232,244,0.95)');g.addColorStop(0.5,'rgba(236,247,252,0.9)');g.addColorStop(1,'rgba(184,216,232,0.95)');
 body();c.fillStyle=g;c.fill();
 /* coins inside, from the bottom up */
 const n=Math.min(10,Math.max(0,this.jar|0));
 if(n>0){c.save();body();c.clip();
  for(let i=0;i<n;i++){const row=Math.floor(i/2),col=i%2,cx=L+6+col*8+(row%2?2:0),cy=bot-3-row*4.2;
   c.fillStyle='#c98a12';c.beginPath();c.ellipse(cx,cy+0.7,4,2.2,0,0,Math.PI*2);c.fill();
   c.fillStyle='#ffd43b';c.beginPath();c.ellipse(cx,cy,4,2.2,0,0,Math.PI*2);c.fill();
   c.fillStyle='rgba(255,250,210,0.9)';c.beginPath();c.ellipse(cx-1.2,cy-0.6,1.5,0.7,0,0,Math.PI*2);c.fill();}
  c.restore();}
 /* outline, shine and the lid */
 body();c.lineWidth=1.2;c.strokeStyle='#3a4a56';c.stroke();
 c.fillStyle='rgba(255,255,255,0.75)';c.beginPath();c.moveTo(L+3,top+7);c.quadraticCurveTo(L+2.2,top+13,L+3,bot-5);c.lineTo(L+5,bot-5);c.quadraticCurveTo(L+4.2,top+13,L+5,top+7);c.closePath();c.fill();
 const lg=c.createLinearGradient(0,top-3,0,top+3);lg.addColorStop(0,'#d9a15c');lg.addColorStop(1,'#a8702f');
 c.fillStyle=lg;c.beginPath();c.moveTo(L+2,top-2);c.lineTo(Rt-2,top-2);c.quadraticCurveTo(Rt-1,top-2,Rt-1,top);c.lineTo(Rt-1,top+2);c.quadraticCurveTo(Rt-1,top+3.5,Rt-2.5,top+3.5);
 c.lineTo(L+2.5,top+3.5);c.quadraticCurveTo(L+1,top+3.5,L+1,top+2);c.lineTo(L+1,top);c.quadraticCurveTo(L+1,top-2,L+2,top-2);c.closePath();c.fill();c.lineWidth=1;c.strokeStyle='#5a3a1a';c.stroke();
 c.restore();
 /* the jar holds coins, not points: a coin beside the number */
 const nw=txtW(c,String(this.jar),13.5);{const px=Math.floor(x-18-nw);frame(c,px,y+6,x-1-px,17,'#14161c','#14161c');}txt(c,String(this.jar),x-4,y+15,'#ffd43b',13.5,'right');
 {const cx=x-11-nw,cy=y+14.5;c.save();c.fillStyle='#c98a12';c.beginPath();c.arc(cx,cy+0.6,4.4,0,Math.PI*2);c.fill();c.fillStyle='#ffd43b';c.beginPath();c.arc(cx,cy,4.2,0,Math.PI*2);c.fill();
  c.strokeStyle='#e9a81c';c.lineWidth=0.8;c.beginPath();c.arc(cx,cy,2.6,0,Math.PI*2);c.stroke();c.fillStyle='rgba(255,250,210,0.9)';c.beginPath();c.arc(cx-1.4,cy-1.4,1.1,0,Math.PI*2);c.fill();c.restore();}
 /* the round's length: "4 of 12" under the jar (hidden while the first one is shown) */
 if(this.state==='play'&&!(this.turn&&this.turn.demo&&!this.dir.total)){const pl=this.plan(),k=this.game.concurrent?pl.done:Math.min(pl.n,pl.done+Math.min(1,pl.open));
  if(pl.n>0){const s=k+' of '+pl.n,w=Math.ceil(txtW(c,s,9,true))+16,bx=W-4-w,by=y+29;frame(c,bx,by,w,12,'#fdf8ec');
   R(c,bx+3,by+2,1,8,K);R(c,bx+4,by+2,4,3,'#d2483c');wtxt(c,s,bx+10+(w-12)/2,by+6,K,9);}}
};
/* the frame (rulebook 11): hearts top left on every device; with a keyboard the R and H caps under them.
   On touch the ear and bulb are buttons beside the picture (ui/parts/touch.js), so nothing sits by the joystick. */
Runner.prototype.drawHud=function(c){
 if(this.lifeT>0)this.lifeT-=1/60;
 for(let i=0;i<3;i++){const hx=5+i*10,hy=5-(this.lifeT>0?1:0);if(i<this.lives)heart(c,hx,hy);else{c.globalAlpha=0.3;heart(c,hx,hy);c.globalAlpha=1;}}
 if(!keysHints())return;const y=15;
 if(this.game.hearHint!==false){keycap(c,4,y,'R',false,false,this.t);speaker(c,21,y+2,this.speaking>0,this.t);}
 if(this.game.hintKey!==false){keycap(c,35,y,'H',false,false,this.t);frame(c,52,y+1,12,12,'#fff');R(c,54,y+8,8,3,'#7ec850');R(c,55,y+3,3,3,'#ffd43b');}
};
Runner.prototype.drawHear=Runner.prototype.drawHud;
/* one clock per question (rulebook 3): the game gives clock:[0,l1,l2,l3] seconds; the runner counts and draws it.
   It starts when the spoken line has finished, stops while paused, is off during Watch, 1.5 times longer while she struggles. */
Runner.prototype.clockStep=function(dt){const tu=this.turn,cl=tu&&tu.clock;if(!cl||tu.done||tu.timeUp||this.talkT>0)return;
 const before=cl.t;cl.t-=dt;if(cl.t<3&&Math.ceil(cl.t)!==Math.ceil(before)&&cl.t>0)Sound.tone&&Sound.tone(1200,0.03,'square',0.03);
 if(cl.t<=0){cl.t=0;tu.timeUp=true;this.timeUp(tu);}};
/* time up is the same everywhere: a miss, the right answer shown for a moment (the game's onTimeUp), the question ends, the word comes back */
Runner.prototype.timeUp=function(turn){this.markMiss(turn);this.caption("Time's up!",1.2);Sound.wrong();
 if(this.game.onTimeUp){try{this.game.onTimeUp(turn);}catch(e){console.error(e);}}else this.endTurn(turn);};
function clockBar(c,x,y,w,f){const col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c';frame(c,x,y,w,7,'#fdf8ec');R(c,x+1,y+1,Math.max(0,Math.round((w-2)*f)),5,col);}
Runner.prototype.drawClock=function(c){const tu=this.turn,cl=tu&&tu.clock;if(this.state!=='play'||!cl||tu.done)return false;clockBar(c,110,4,100,cl.max?cl.t/cl.max:0);return true;};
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
/* a host with no portrait yet: their town figure's head and shoulders, from the talking sheet they use in the street
   (assets/characters/char-<who>-talk.png, 48x64 frames: still, blink, talk, talk wide), cut 36x36 and drawn at 4x.
   Who they are is looked up by name in the place files (people standing outdoors, and the person in each building). */
function hostWho(name){const P=global.Places&&Places.all;if(!P||!name)return null;
 for(const id in P){const pl=P[id];for(const q of pl.people||[])if(q.name===name&&q.who)return q.who;
  for(const b of pl.B||[])if(b.who===name&&b.npc)return b.npc;}return null;}
const HEAD_TOP={'passer-bo':14};   /* the child is shorter: his head starts lower in the frame */
/* every host's painted face for the title card, by name (Daniel, 18 Dec: one look on every card, no blown-up town sprites).
   assets/characters/face-<id>.png or spring-<art>.png: a painted head and shoulders, drawn smoothly into the 74x74 frame.
   A host missing here keeps the old fallbacks below.
   22 Dec (Daniel's review board: "the uncle wong here and the uncle wong character looks completely different"): Uncle Wong's
   face is face-wong, cut from his own master sheet (references/characters/char-driver-master.jpg), black hair and red jacket like
   in town and on the bus snippet; Mrs Lee's face-mrslee is re-cut from her whole figure so her hair is no longer cut off. */
const FACES={'Nurse Amy':'spring-nurse','Ben':'spring-barista','May':'face-may','Uncle Wong':'face-wong','Daniel':'spring-him',
 'Coco':'face-coco','Mrs Lee':'face-mrslee',
 /* painted on 18 Dec (references/gen-2026-12-18/cast-a and cast-b, cut by tools/cut_gen.py) */
 'Mr Kwok':'face-kwok','Mr Wu':'face-wu','Mrs Yip':'face-yip','Grandpa Lau':'face-lau','Auntie Fong':'face-fong','Uncle Chan':'face-chan',
 /* drawn big in their own games already, so the card shows the same face (22 Dec; it was their small town figure blown up) */
 'Kiki':'portrait-passer-lily','Mr Luk':'portrait-driver',
 'Mr Ho':'face-ho','Farmer Jo':'face-jo','Uncle Bo':'face-bo','Lily':'face-lily','Miss Chen':'face-chen','Mr Tam':'face-tam'};
Runner.prototype.drawCard=function(c){
 const g=this.game,cd=g.card,t=this.t;
 if(FACES[cd.host]&&!/\/face-(bj-|sh|si-|sw-|kh-|cx-|ying-)/.test(cd.face||''))cd.face='assets/characters/'+FACES[cd.host]+'.png';// one painted face per person, whatever the game passed (May's card was still the old man's, 18 Dec); a face in another month's clothes stays (May to December)
 if(cd.who===undefined)cd.who=(!cd.face&&!cd.art&&hostWho(cd.host))||null;
 if(!this.view){c.globalAlpha=0.7;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;}
 frame(c,26,22,268,136,'#e9b949');frame(c,29,25,262,130,'#fdf8ec');
 R(c,30,26,260,22,'#3b2a4d');txt(c,g.title,160,37,'#ffd43b',13.5);
 /* no picture of this host yet: the name, the goal and Play, in the middle */
 if(!cd.face&&!cd.art&&!cd.who){const nw=Math.ceil(txtW(c,cd.host,9,true))+14;frame(c,160-nw/2,56,nw,14,'#1f7a6c');wtxt(c,cd.host,160,63,'#fff',9);
  {let fs=11;while(fs>9&&txtW(c,cd.goal,fs,true)>240)fs-=0.5;wtxt(c,cd.goal,160,84,K,fs);}const zh0=cardZh(cd);if(zh0)ztxt(c,zh0,160,99,'#7b6a8c');
  playButton(c,102,114,t);return;}
 /* face, blinking now and then */
 frame(c,38,56,76,76,'#f4ecd8');const pf=cd.face&&faceImg(cd.face),im=!pf&&cd.art&&bustImg(cd.art);
 if(pf){c.save();c.beginPath();c.rect(39,57,74,74);c.clip();c.imageSmoothingEnabled=true;const w=74,h=w*pf.naturalHeight/pf.naturalWidth;c.drawImage(pf,39,57+74-h,w,h);c.imageSmoothingEnabled=false;c.restore();}
 else if(im){const f=(t%3.4)>3.25?1:0;c.imageSmoothingEnabled=false;c.drawImage(im,f*144,0,144,144,40,58,72,72);}
 else if(cd.who){const ts=pic('assets/characters/char-'+cd.who+'-talk.png');if(ts){const f=(t%3.4)>3.25?1:0;c.imageSmoothingEnabled=false;c.drawImage(ts,f*48+6,HEAD_TOP[cd.who]||1,36,36,40,58,72,72);}}
 else{c.save();c.translate(60,66);c.scale(3,3);spr(c,NS,0,0,PAL.driver);c.restore();}
 const nw=Math.ceil(txtW(c,cd.host,9,true))+14;frame(c,76-nw/2,126,nw,14,'#1f7a6c');wtxt(c,cd.host,76,133,'#fff',9);
 /* goal */
 /* a long goal line steps down to 10, then wraps onto two lines (text check, 17 Dec: Stepping Stones, Market Counter, Bargain
    Street, Leo's Scoops and Lucky Draw ran past the card's edge on one line) */
 let two=false;{const GW=160;let fs=11;while(fs>10&&txtW(c,cd.goal,fs,true)>GW)fs-=0.5;
  if(txtW(c,cd.goal,fs,true)<=GW)wtxt(c,cd.goal,206,72,K,fs);
  else{const split=f=>{const ws=String(cd.goal).split(' ');let best=null,bw=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(txtW(c,a,f,true),txtW(c,b,f,true));if(m<bw){bw=m;best=[a,b];}}return best||[cd.goal];}; /* two even lines */
   let ls=split(fs);while(fs>8.5&&(ls.length>2||ls.some(l=>txtW(c,l,fs,true)>GW))){fs-=0.5;ls=split(fs);}
   two=true;ls.slice(0,2).forEach((l,i)=>wtxt(c,l,206,64+i*13,K,fs));}}
 const zh=cardZh(cd);if(zh)ztxt(c,zh,206,two?92:88,'#7b6a8c');
 playButton(c,148,106,t);
};
/* the card's Chinese line: curriculum/goals-zh.csv (window.GOALS_ZH) first, the game's own line until that has a row */
// From April on (objectiveLang '') the card is English like the lesson goals: April showed Chinese on some cards and not on others.
function cardZh(cd){const Z=global.GOALS_ZH,L=(global.DATA&&DATA.LEVEL)||{};if(L.objectiveLang===''||L.help==='off')return '';return (Z&&Z[cd.goal])||cd.zh||'';}
/* Play: the same word on every device, with the E cap only when she is using keys (Controls spec, row 16) */
function playButton(c,bx,by,t){const bw=116,bh=20,on=Math.sin(t*4)>0.6,k=keysHints();frame(c,bx,by,bw,bh,on?'#25917f':'#1f7a6c');
 txt(c,'Play',bx+bw/2-(k?12:0),by+bh/2,'#fff',13.5);if(k)keycap(c,bx+bw/2+12,by+3,'E',true,false,t);}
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
Runner.prototype.resultSpots=function(){const met=this.dir.met,per=Math.min(met.length,6),cw=38,x0=160-per*cw/2;
 if(this.view){const two=met.length>5,n=two?Math.ceil(met.length/2):met.length;return met.map((w,i)=>({w,i,x:160-(n*45)/2+(i%n)*45+22.5,y:two?62+Math.floor(i/n)*41:76}));}
 return met.map((w,i)=>({w,i,x:x0+(i%6)*cw+cw/2,y:met.length>6?60+Math.floor(i/6)*42:62}));};
/* two buttons, the same words on every device (rulebook 8): Again and Go on; when she ran out of hearts, Try again and Stop */
Runner.prototype.resultButtons=function(){return {again:{x:48,y:150,w:76,h:20},go:{x:196,y:150,w:76,h:20}};};
/* keys on the result card: left and right go through the words and the two buttons; E picks; R says the word picked */
Runner.prototype.resultKey=function(a){const n=this.dir.met.length,last=n+1;let i=this.resultSel<0?last:this.resultSel;
 if(a==='left')i=Math.max(0,i-1);else if(a==='right')i=Math.min(last,i+1);else if(a==='down'&&i<n)i=last;else if(a==='up'&&i>=n&&n)i=0;
 else if(a==='use'){if(i<n)this.say(this.dir.met[i]);else if(i===n)this.again();else this.close();return;}
 else if(a==='hear'){if(i<n)this.say(this.dir.met[i]);return;}else return;
 this.resultSel=i;if(i<n&&(a==='left'||a==='right'||a==='up'))this.say(this.dir.met[i]);};
Runner.prototype.drawResult=function(c){
 if(this.view){global.MiniGames.parts.resultCard(c,this,CHEER);return;}
 c.globalAlpha=0.8;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
 const r=this.res,s=r.stars,shown=Math.min(3,Math.floor(this.stateT/0.35)),k=keysHints();
 frame(c,40,6,240,168,'#fdf8ec');R(c,41,7,238,18,'#8e1c22');txt(c,r.failed?'Out of hearts':CHEER[r.score*2<r.total?0:s],160,16,'#fff',13.5);
 for(let i=0;i<3;i++){const on=i<s&&i<shown;drawStar(c,132+i*28,29,on);}
 wtxt(c,r.score+' of '+r.total+' right   ·   best run '+(r.bestStreak|0),160,55,'#5d5850',9);
 const missN=this.dir.met.filter(w=>r.missedIds.indexOf(w.id)>=0).length,n=this.dir.met.length;
 for(const p of this.resultSpots()){const missed=r.missedIds.indexOf(p.w.id)>=0,sel=k&&p.i===this.resultSel;
  frame(c,p.x-15,p.y,30,30,sel?'#ffe9a8':'#fff',missed?'#d8343a':K);
  drawIcon(c,p.w,p.x-12,p.y+2,2);
  {let fs=9;while(fs>7&&txtW(c,p.w.t,fs,true)>37)fs-=0.5;CNT=null;wtxt(c,p.w.t,p.x,p.y+(n>6?35:36),missed?'#b0282e':K,fs);}}
 /* not "a red one": in Pier Fishing red is one of the words. Under the words, clear of the Coins label (text check 16 Dec:
    at y 141 its descenders touched "Coins"); with a second row of words it takes the Coins label's place */
 const rows2=n>6;if(missN)wtxt(c,'Pick a missed word to hear it again.',160,rows2?145:113,'#8a5a32',9);
 const b=this.resultButtons(),on=Math.sin(this.t*4)>0.6,ready=this.stateT>=0.8;
 bigCoin(c,140,160);txt(c,'+'+r.coins,151,160,'#8a5a32',13.5,'left');if(!(rows2&&missN))wtxt(c,this.opts.paid?'Tips':'Coins',140,148,'#8a5a32',9);
 frame(c,b.again.x,b.again.y,b.again.w,b.again.h,'#f4ecd8');wtxt(c,r.failed?'Try again':'Again',b.again.x+b.again.w/2,b.again.y+b.again.h/2,K,10);
 frame(c,b.go.x,b.go.y,b.go.w,b.go.h,ready&&on?'#25917f':'#1f7a6c');txt(c,r.failed?'Stop':'Go on',b.go.x+b.go.w/2-(k?9:0),b.go.y+b.go.h/2,'#fff',13.5);
 if(k)keycap(c,b.go.x+b.go.w-21,b.go.y+3,'E',true,false,this.t);
 if(k&&this.resultSel>=n){const q=this.resultSel===n?b.again:b.go;c.strokeStyle='#ffd43b';c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}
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
 /* the question's clock (rulebook 3): from the game's one number per level, divided by the round's speed */
 const cl=this.game.clock;if(cl&&!t.demo){const base=cl[this.level]||cl[cl.length-1]||0;if(base>0){const m=base/Math.max(0.6,this.speed())*(this.dir.slow?1.5:1);t.clock={t:m,max:m};}}
 if(global.UI)try{global.UI.answer=t.word.id;}catch(e){}
 if(t.demo)this.caption('Watch.',99);
 else if(this.lastWasDemo){this.caption('Your turn.',1.6);}
 else if(this.cap&&this.cap.s==='Watch.')this.cap=null;
 if(t.phase==='finale')this.caption('Last one!',1.6);
 this.lastWasDemo=!!t.demo;
 return this.turn;
};
Runner.prototype.endTurn=function(turn){turn=turn||this.turn;if(!turn||turn.done)return;turn.done=true;if(!turn.demo)this.openN=Math.max(0,(this.openN|0)-1);this.dir.result(!turn.missed&&!turn.hint,turn);
 /* coins (rulebook 9): one for each question right first try with no hint (and no slip), at most 10 a round. Barista Rush keeps its own. */
 if(!this.game.concurrent&&!turn.demo&&!turn.missed&&!turn.hint&&!turn.slip){const f=this.fxAt||{x:160,y:90};this.payCoin(f.x,f.y);}
 if(!turn.missed&&!turn.demo&&++this.lifeRun>=5&&this.lives<3){this.lifeRun=0;this.lives++;this.lifeT=0.6;Sound.coin();}};
/* hearts (Daniel's rule 3): 3 per round. From the new words on, each question she misses costs one; 5 right in a row
   gives one back. No hearts left = the round ends early with 1 star. Mini-games never cost the town's hearts. */
Runner.prototype.markMiss=function(turn){turn=turn||this.turn;if(turn&&!turn.missed&&!turn.demo){turn.missed=true;this.lifeRun=0;
 if(turn.phase!=='show'&&turn.phase!=='warm'&&!this.failed&&this.lives>0){this.lives--;this.lostAny=true;this.lifeT=0.6;if(this.lives<=0){this.failed=true;this.caption('Out of hearts!',2);this.endRound();}}}};
/* games with several requests at once (game.concurrent) end the round themselves */
Runner.prototype.endRound=function(){if(!this.ending&&this.state==='play')this.ending=0.9;};
/* speed of the round: rises from 1x to about 1.8x as the round goes on (faster orders, shorter windows, more items),
   times her own pace (Director.speed: up after 5 right in a row, down after 3 misses), slower only while she struggles */
/* how far through the round she is, for the "4 of 12" counter under the coin jar: done = answered,
   n = answered + in play + still to come (a missed word comes back once or twice, so n can grow by one) */
Runner.prototype.plan=function(){const d=this.dir,open=this.openN|0,left=d.q.filter(x=>!x.demo).length;
 return {done:d.total,open,n:d.total+open+left+(d.finale?0:1)};};
Runner.prototype.progress=function(){const d=this.dir,n=d.total+d.q.length+(d.finale?0:1);return n?Math.min(1,d.total/n):0;};
/* one speed number (rulebook 5): the round's rise, her pace, and the level's speed from one table; never over 2.5.
   The level's part is only for games on the rulebook (g.rulebook); the others still multiply their own table until they move over. */
const LVSPEED=[1,0.85,1,1.2];
Runner.prototype.speed=function(){const ph=this.turn&&this.turn.phase;let v=this.dir.speed*(this.dir.slow?0.8:1)*(ph==='warm'||ph==='show'?0.85:1)*(1+0.8*this.progress());
 if(this.game.rulebook)v*=LVSPEED[this.level]||1;return Math.min(2.5,v);};
Runner.prototype.shake=function(t){if(!reduceMotion)this.shakeT=t||0.3;};
Runner.prototype.caption=function(s,t){this.cap={s,t:t||1.4};};
/* a line made of recordings that play one after the other (opt in: a list instead of a string, Stock the Shelf). A new line, a
   pause or the end of the round stops the rest */
Runner.prototype.sayParts=function(list,slow){const id=this.sayId=(this.sayId|0)+1,tk=this._talk|0,len=list.join(' ').length,S=global.Snd;this.speaking=(0.4+len*0.06)*(slow?1.4:1);
 this.talkT=this.opts.silent?0:(0.6+len*0.07)*(slow?1.4:1);if(this.opts.silent)return;
 if(!(S&&S.say)){speakFallback(list.join(' '),slow);return;}
 const next=i=>{if(this.dead||this.sayId!==id||(this._talk|0)!==tk)return;if(i>=list.length){this.talkT=0;this.speaking=0;return;}let r=null;try{r=S.say(list[i],this.voice,!!slow);}catch(e){}Promise.resolve(r).then(()=>next(i+1),()=>next(i+1));};next(0);};
Runner.prototype.say=function(w,slow){
 if(Array.isArray(w)){this.sayParts(w,slow);return;}const id=this.sayId=(this.sayId|0)+1,tk=this._talk|0;
 const text=typeof w==='string'?w:(w.t||w.id);this.speaking=slow?1.6:0.9;
 /* the clock waits for the line to end: until Snd says it has, or a guess from its length */
 this.talkT=this.opts.silent?0:(0.6+text.length*0.07)*(slow?1.4:1);
 if(this.opts.silent)return;
 const S=global.Snd;
 if(S&&S.say){try{const r=S.say(text,this.voice,!!slow);/* only its own end starts the clock: a line cut off by a newer one ends late (js/audio.js, 8 s) */const end=()=>{if(this.sayId===id&&(this._talk|0)===tk)this.talkT=0;};if(r&&r.then)r.then(end,end);return;}catch(e){}}
 speakFallback(text,slow);
};
/* every right action answers at once: note, hop (done by the game) and coins flying to the jar */
Runner.prototype.fxRight=function(x,y,coins){
 this.combo++;Sound.right(this.combo-1);this.fxAt={x,y};
 if(this.game.concurrent){coins=Math.max(0,Math.min(coins|0,MAXCOINS-this.jar-this.jarPending));this.jarPending+=coins;for(let i=0;i<coins;i++)this.parts.push(new this.FX.CoinFly(x,y,i*0.08));}
 for(let i=0;i<8;i++)this.parts.push(new this.FX.Px(x,y,rnd(-60,60),rnd(-80,-20),0.3,pick(['#ffd43b','#fff','#7fe0b0'])));this.parts.push(new this.FX.Mark(x,y,true));
};
/* coins without the right-answer note (tips, bonuses) */
Runner.prototype.payCoin=function(x,y){if(this.jar+this.jarPending>=MAXCOINS)return;this.jarPending++;this.parts.push(new this.FX.CoinFly(x,y,0.1));};
/* bonus coins: gone for games on the coin rule; Barista Rush (game.concurrent) keeps its tips */
Runner.prototype.addCoins=function(x,y,n){if(!this.game.concurrent)return;n=Math.max(0,Math.min(n|0,MAXCOINS-this.jar-this.jarPending));this.jarPending+=n;for(let i=0;i<n;i++)this.parts.push(new this.FX.CoinFly(x,y,i*0.08));};
Runner.prototype.fxWrong=function(x,y){this.combo=0;this.lockT=0.8; /* no spamming: after a wrong action, actions pause briefly */Sound.wrong();this.parts.push(new this.FX.Mark(x,y,false));for(let i=0;i<6;i++)this.parts.push(new this.FX.Px(x,y,rnd(-40,40),rnd(-40,10),0.3,'#9aa3ad'));};
Runner.prototype.fxHearts=function(x,y){for(let i=0;i<5;i++)this.parts.push(new this.FX.Heart(x+rnd(-10,10),y,i*0.12));};
Runner.prototype.poof=function(x,y){Sound.pop();for(let i=0;i<8;i++)this.parts.push(new this.FX.Px(x,y,rnd(-50,50),rnd(-50,50),0.25,'#d9d4c7'));};
Runner.prototype.finish=function(quit){
 if(this.dead)return;
 /* Stop in a round played Again: the round she finished before it still counts, with its coins (QA 22 Dec) */
 if(quit){this.res=this.kept||this.makeResult(true);this.close();return;}
 this.showResult();
};
Runner.prototype.makeResult=function(quit){
 /* one card for each word: a word a later month's game made twice counts once (Postcard Counter showed "city" two times) */
 const met=this.dir.met=this.dir.met.filter((w,i,a)=>a.findIndex(m=>m.id===w.id)===i);
 const d=this.dir,D=global.DATA&&global.DATA.WORDS,inData=id=>!D||!!D[id]; /* the host only knows its own word ids */
 const missedIds=Object.keys(d.miss),helped=Object.keys(d.helped||{}),tested=this.tested||{};
 /* every word she had to understand (rulebook 10.2): the turn's word, and anything a game reports with rt.test(id, ok) */
 const right=d.met.map(w=>w.id).filter(id=>!d.miss[id]&&!(d.helped&&d.helped[id]));for(const id in tested){if(tested[id])right.push(id);else if(missedIds.indexOf(id)<0)missedIds.push(id);}
 const perfect=!quit&&!this.failed&&d.total>0&&d.right===d.total&&!this.lostAny;
 /* what the card shows: one "hurt", not two (the verb and the feeling are two words to the game), and ten words at most, which is
    what fits; the ones she missed stay. The town still hears about every word (words, below) */
 const bad=w=>missedIds.indexOf(w.id)>=0;let show=met.filter((w,i)=>met.findIndex(m=>m.t===w.t&&bad(m)===met.some(q=>q.t===w.t&&bad(q)))===i);
 for(let i=show.length-1;show.length>10&&i>=0;i--)if(!bad(show[i]))show.splice(i,1);this.dir.met=show.slice(0,10);
 return {score:d.right,total:Math.max(d.total,1),missed:missedIds.filter(inData),missedIds,right:[...new Set(right)].filter(inData),helped:helped.filter(inData),
  stars:quit?0:this.failed?1:d.stars(this.lostAny),perfect,failed:!!this.failed,coins:Math.min(MAXCOINS*this.round,this.bank+this.jar+this.jarPending),noHeart:true,quit:!!quit,game:this.name,level:this.level,rounds:this.round,
  words:met.map(w=>w.id).filter(inData),bestStreak:d.best};
};
Runner.prototype.showResult=function(){
 if(this.state==='result')return;
 this.letGo(true);this.jar+=this.jarPending;this.jarPending=0;
 this.res=this.makeResult(false);this.state='result';this.stateT=0;this.ending=0;this.cap=null;this.resultSel=-1;this.paused=false;this.drag=null;
 /* the level in the main save (rulebook 6): up after 2 good rounds (2 stars or more) at her saved level */
 const g=this.gsave;if(g){g.n++;if(this.level===g.lv&&this.res.stars>=2&&!this.res.failed){if(++g.good>=2&&g.lv<3){g.lv++;g.good=0;}}
  try{const E=global.ET;if(E&&E.save&&!this.auto)E.save();}catch(e){}}
 if(this.game.onResult)try{this.game.onResult(this.res);}catch(e){}
 for(let i=0;i<this.res.stars;i++)setTimeout(()=>Sound.star(i),350*(i+1)/this.timeScale);
};
/* Again / Try again: the same round again, same words, same level, as often as she likes; the coins so far are kept */
Runner.prototype.again=function(){if(this.dead)return;if(this.res&&!this.res.quit)this.kept=this.res;
 this.bank+=this.jar+this.jarPending;this.jar=0;this.jarPending=0;this.round++;
 this.dir=new Director(this.words,this.isNew,this.game.cfg);this.dir.q=this.dir.q.filter(x=>!x.demo);
 this.lives=3;this.lifeRun=0;this.failed=false;this.lostAny=false;this.tested={};this.parts=[];this.turn=null;this.openN=0;this.ending=0;this.noMore=false;
 this.res=null;this.cap=null;this.combo=0;this.selId=null;this.resultSel=-1;this.keys={};this.lastWasDemo=false;this.bubbles={};
 this.game.then=null;/* what the lost round was still waiting to do must not run in the new one */
 try{this.game.init(this);}catch(e){console.error(e);}this.state='play';this.stateT=0;this.game.begin&&this.game.begin();};
/* a word the round also tested (the number in "three red roses", the size in "a big fish"): reaches her word memory */
Runner.prototype.test=function(id,ok){if(!id)return;this.tested=this.tested||{};const k=String(id);this.tested[k]=(this.tested[k]===false)?false:!!ok;};
Runner.prototype.close=function(){
 if(this.dead)return;this.dead=true;
 global.cancelAnimationFrame(this.raf);(this.offs||[]).forEach(f=>{try{f();}catch(e){}});this.offs=[];global.removeEventListener('resize',this.rs);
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

/* Stock the Shelf lives in shelf.js since 16 Dec (rulebook Part 4, step 5); Barista Rush in barista.js. */

/* ================= public API ================= */
const MiniGames={FACES,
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
 lib:{inBox,drawStar,plan:rt=>rt.plan(),bigCoin,walkOf,pic,paint,keysHints,clockBar,takeWords,plural,walkSheet,isFood,isSolid,isThing,bubbleW,listenIcon,W,H,K,R,txt,wtxt,txtW,spr,frame,glow,rnd,pick,shuffle,drawIcon,iconCanvas,cardId,cardImg,person,hopY,heart,speaker,keycap,Sound,PAL,CUST,NS,GF,bubble,moveToward,Px}
};
global.MiniGames=Object.assign(global.MiniGames||{},MiniGames);
})(window);

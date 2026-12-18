/* EnglishTown mini-games: small shared pieces for the January picks (hurt, window, late, bakerybox, rail, barber).
   MiniGames.call.bubble(c, rt, said, word, o)  the spoken line as a strip under the clock (rulebook 10.3 and 11): written while
                                               rt.written() says so, otherwise the listen icon; the picture only as a hint or in Watch
   MiniGames.call.auto(rt, st, dt, right, all, pick)  a fair self-play for tap games: waits for the line, a person's pace, then picks
                                               the right target (or, in a sloppy check run, sometimes a wrong one)
   MiniGames.call.say(g, s, t)                 the host's short reaction under the picture (not something she must read)
   MiniGames.call.sayDraw(c, g)                draws it
   MiniGames.call.room / prop / tile           the painted rooms, props and textures that exist, as the games' rooms
   Needs minigames.js loaded first. Plain script, offline. */
(function(){
'use strict';
const MG=window.MiniGames;if(!MG||!MG.lib)return;
const L=MG.lib;
function R2(c,x,y,w,h){L.R(c,x,y,w,h,L.K);L.R(c,x,y+1,w-1,h-2,'#fff');}
function bubble(c,rt,said,word,o){o=o||{};const turn=rt.turn;if(!turn||!said)return;
 const showText=rt.written(turn),showPic=!!(word&&(turn.hint||turn.demo||o.pic)),pw=o.picW||18;
 let fs=9;const tw0=s=>Math.ceil(L.txtW(c,s,s===said?fs:9,true))+14;
 const tw=showText?tw0(said):36,bw=Math.min(312,tw+(showPic?pw:0)),bx=Math.max(4,Math.min(316-bw,Math.round(o.right?o.right-bw:(o.x||160)-bw/2))),by=o.y||31;
 L.frame(c,bx,by,bw,20,'#fff');if(o.tail==='right'){R2(c,bx+bw-1,by+8,4,4);}
 if(showPic){if(o.drawPic)o.drawPic(c,bx+3,by+3);else L.drawIcon(c,word,bx+3,by+3,1.2);}
 if(showText)L.wtxt(c,said,bx+(showPic?pw:0)+(bw-(showPic?pw:0))/2,by+10,L.K,fs);else L.listenIcon(c,bx+(showPic?pw:0)+8,by+1,rt.speaking>0,rt.t);
 const kind=showPic?'pic':showText?'text':'listen';rt.bubbles[kind]=(rt.bubbles[kind]|0)+1;}
function auto(rt,st,dt,right,all,pick){if(rt.talkT>0||right==null)return;
 if(st.w==null)st.w=rt.turn&&rt.turn.demo?1.1:0.7+Math.random()*0.9;st.w-=dt;if(st.w>0)return;st.w=null;
 let id=right;if(rt.auto&&rt.err&&Math.random()<rt.err){const o=(all||[]).filter(x=>x!==right);if(o.length)id=L.pick(o);}
 rt.selId=id;pick(id);}
function say(g,s,t){g.sayS=s;g.sayT=t||1.6;}
function sayDraw(c,g,dt){if(!(g.sayT>0)||!g.sayS)return;const sw=Math.min(240,L.txtW(c,g.sayS,9,true)+14);L.frame(c,160-sw/2,165,sw,13,'#fff8d6');L.wtxt(c,g.sayS,160,171.5,L.K,9);}
/* a plain, readable caption chip anywhere (a price, a size, a count) at 9 px or more */
function chip(c,s,x,y,bg,col){const w=Math.ceil(L.txtW(c,s,9,true))+8;L.frame(c,Math.round(x-w/2),y,w,12,bg||'#fff');L.wtxt(c,s,x,y+6,col||L.K,9);return w;}

/* clothes as 12x12 pixel pictures in any colour (c = the colour, d = its dark shade, w = shine, y = trim), for Window Dresser and
   Collection Rail. Drawn at s times size. */
const CL={
hat:["............","............","............","....kkkk....","...kcccck...","..kcwcccck..","..kcccccck..","..kyyyyyyk..","kkkkkkkkkkkk","kcccccccccck","kkkkkkkkkkkk","............"],
cap:["............","............","............","...kkkkk....","..kcwccck...",".kccccccck..",".kccccccck..",".kdddddddkkk",".kkkkkkkkcck","..........kk","............","............"],
bag:["............","....kkkk....","...k....k...","...k....k...",".kkkkkkkkkk.",".kcccccccck.",".kcwcccccck.",".kcccccccck.",".kcccyyccck.",".kcccccccck.",".kdddddddck.",".kkkkkkkkkk."],
shoes:["............","............","............","..kkkk......","..kcck......","..kcckkkk...","..kccccccck.","..kcccccccck","..kwwwwwwwwk","..kkkkkkkkkk","............","............"],
dress:["....k..k....","....kkkk....","...kcccck...","...kcwcck...","...kcccck...","..kkyyyykk..","..kcccccck..",".kccwccccck.",".kcccccccck.","kcccccccccck","kkkkkkkkkkkk","............"],
shirt:["............","..kkk..kkk..",".kcccwwccck.","kccccwwcccck","kckcccccckck","kk.kcccck.kk","...kcccck...","...kcccck...","...kcccck...","...kdddddk..","...kkkkkkk..","............"],
skirt:["............","............","...kkkkkk...","...kyyyyk...","...kcccck...","..kcwcccck..","..kcccccck..",".kccccdccck.",".kccccdccck.","kcccccdcccck","kkkkkkkkkkkk","............"],
coat:["..kkk..kkk..",".kcccwwccck.","kcccckkcccck","kckcckkcckck","kckcckkcckck","kk.kcyckck.k","...kcckcck..","...kcyckck..","...kcckcck..","...kcckcck..","...kkkkkkk..","............"],
scarf:["............","............","...kkkkkk...","..kcwccccck.","..kcccccccck","...kkkkcck..","......kcck..","......kcck..","......kdyk..","......kcck..","......kyyk..","......kkkk.."],
socks:["............","..kkkk......","..kwwk......","..kcck..kkkk","..kcck..kwwk","..kdck..kcck","..kcck..kdck",".kccck..kcck","kccccck.kcck","kkkkkk.kccck","......kccccc","......kkkkkk"],
pants:["............","..kkkkkkkk..","..kyyyyyyk..","..kccwccck..","..kccccccck.","..kcckkccck.","..kcck.kcck.","..kcck.kcck.","..kcck.kcck.","..kcck.kcck.","..kkkk.kkkk.","............"]};
function dk(hex){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.round(v*0.7));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');}
/* the painted word card of the garment (assets/cards/card-<id>.png, 48x48), recoloured to the asked colour with the 'color'
   blend (keeps the painting's light and shade, takes the colour's hue), cut back to the garment's shape. Daniel, 18 Dec: no
   code-drawn clothes. Black is darkened and white lightened after, since 'color' alone would leave them grey. */
const tinted={};
function paintedClothes(id,tint){const k=id+tint;if(tinted[k])return tinted[k];const im=L.pic('assets/cards/card-'+id+'.png');if(!im)return null;
 const cv=document.createElement('canvas');cv.width=cv.height=48;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,48,48);
 x.globalCompositeOperation='color';x.fillStyle=tint;x.fillRect(0,0,48,48);
 const n=parseInt(tint.slice(1),16),lum=((n>>16)&255)*0.3+((n>>8)&255)*0.59+(n&255)*0.11;
 if(lum<70){x.globalCompositeOperation='multiply';x.fillStyle='#5a5a5a';x.fillRect(0,0,48,48);}
 else if(lum>225){x.globalCompositeOperation='screen';x.fillStyle='#8c8c8c';x.fillRect(0,0,48,48);}
 x.globalCompositeOperation='destination-in';x.drawImage(im,0,0,48,48);return tinted[k]=cv;}
function clothes(c,id,tint,x,y,s){const m=CL[id];if(!m)return false;s=s||1;
 const pc=paintedClothes(id,tint);if(pc){c.imageSmoothingEnabled=s!==2;c.imageSmoothingQuality='high';c.drawImage(pc,Math.round(x),Math.round(y),12*s,12*s);c.imageSmoothingEnabled=false;return true;}const p={k:L.K,c:tint,d:dk(tint),w:'#ffffff',y:'#e8bc42'};
 if(tint==='#ffffff'||tint==='#f3f5f6'){p.w='#d9dde2';p.d='#c9ced6';}
 x=Math.round(x);y=Math.round(y);for(let j=0;j<12;j++){const r=m[j];for(let i=0;i<12;i++){const col=p[r[i]];if(col)L.R(c,x+i*s,y+j*s,s,s,col);}}return true;}
/* paint colours for the colour words (only how each is drawn; the words come from the curriculum) */
const PAINT={red:'#d8343a',blue:'#2f6fd0',green:'#2e9b57',yellow:'#f2c230',black:'#2b2b2b',white:'#f3f5f6',pink:'#ef8fb4',purple:'#8e5ac8',brown:'#8a5a32',grey:'#9aa3ad'};
/* the room behind a game, from the art that exists (no paid art): a painted room (assets/world/<name>.png) drawn over the screen,
   a prop (assets/world/prop-<name>.png) at its own size with its feet at x,y, a texture (assets/world/tex-<name>.png) tiled over
   a box. Each returns false until its picture has loaded, so the game keeps its code drawing as the fallback. A painted room
   from Francis (update #42) replaces a game's room in one line. */
function room(c,name){return L.paint(c,'assets/world/'+name+'.png');}
function prop(c,name,x,y,flip){const im=L.pic('assets/world/prop-'+name+'.png');if(!im)return false;c.imageSmoothingEnabled=false;
 x=Math.round(x-im.naturalWidth/2);y=Math.round(y-im.naturalHeight);
 if(flip){c.save();c.translate(x+im.naturalWidth,y);c.scale(-1,1);c.drawImage(im,0,0);c.restore();}else c.drawImage(im,x,y);return true;}
function tile(c,name,x,y,w,h,s){const im=L.pic('assets/world/tex-'+name+'.png');if(!im)return false;s=s||1;c.imageSmoothingEnabled=false;
 const tw=im.naturalWidth*s,th=im.naturalHeight*s;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let j=y;j<y+h;j+=th)for(let i=x;i<x+w;i+=tw)c.drawImage(im,i,j,tw,th);c.restore();return true;}
MG.call={bubble,auto,say,sayDraw,chip,clothes,CLOTHES:Object.keys(CL),PAINT,room,prop,tile};
})();

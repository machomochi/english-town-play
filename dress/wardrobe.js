/* EnglishTown: her wardrobe and dress-up screen (plans/dress-up-plan.md). Opens any time from the dress button
   at the top, from the furniture in her room, and at the shops that sell clothes (Lumi, the tailor, the shoe shop)
   and hair (the barber). A big mirror shows her; tap it or the arrows to turn her. Five tabs: Hair, Clothes,
   Skirts (skirts, pants, socks, shoes), Face, Things. Everything she owns can be worn at any time; a thing she
   doesn't own shows its price, she can try it on in the mirror, and buy it right there ("Buy it for 120?").
   A shop opens on its own goods, and its person greets her and thanks her in their voice.

   Wardrobe.open({tab, shop, furniture}) → Promise, resolves when she closes it (OK or Esc)
   Also: the new accessories (cap, hat, bow, glasses) are drawn over her here (wraps Actors.worn),
   and the shop counters of the barber, tailor and shoe shop offer a look (wraps Visits.counter).
   Needs: dress/looks.js, dress/paperdoll.js, js/core/view.js, js/core/actors.js, js/games.js (UI), js/audio.js (Snd).
   Plain script, registers window.Wardrobe. */
(function(){
'use strict';
const W={};window.Wardrobe=W;
const L=()=>window.Looks,ET=()=>window.ET,TEST=!!window.TEST;
const $=id=>document.getElementById(id);

/* ---------- shops ---------- */
// voice: the shop person's voice key (DATA.STORES / js/data.js); lines are said in it (recorded, or the offline voice)
W.SHOPS={lumi:{who:'Coco',voice:'coco',tab:'clothes',hi:'Hello! Do you want to try something on?',
  ask:'Would you like to try on some clothes?'},
 barber:{who:'Mr Kwok',voice:'kwok',tab:'hair',hi:'Hello! Take a seat. Which hairstyle would you like?',ask:'Would you like a new hairstyle today?'},
 tailor:{who:'Mrs Yip',voice:'yip',tab:'clothes',hi:'Hello! Have a look. Coats, skirts and pants.',ask:'Would you like to see my coats and skirts?'},
 shoes:{who:'Uncle Ming',voice:'ming',tab:'legs',hi:'Hello! Which shoes do you like?',ask:'Would you like to try on some shoes?'}};
const THANKS=['Here you are. It looks great on you!','Thank you! You look lovely.','Here you go. Very nice!'];
const FURN_TAB={wardrobe:'clothes','makeup-desk':'face','hat-stand':'things','bag-hooks':'things','shoe-rack':'legs',rack:'clothes'};

/* ---------- accessories: groups, so she wears one hat and one pair of glasses at a time ---------- */
const GROUPS=[['beret','cap','hat'],['kucci','shades','glasses'],['bagb','bagr']];
W.wearThing=function(S,id){S.worn=Array.isArray(S.worn)?S.worn:[];if(S.worn.includes(id)){S.worn=S.worn.filter(x=>x!==id);return false}
 const g=GROUPS.find(g=>g.includes(id));if(g)S.worn=S.worn.filter(x=>!g.includes(x));S.worn.push(id);return true};

/* ---------- drawing the new accessories on her (frame coordinates as in js/core/actors.js) ---------- */
const HEAD={down:[24,3],up:[23,3],left:[21,3],right:[26,3]},K='#2a1a12';
function drawThings(c,worn,dir,step,moving){if(!worn||!worn.length||!window.Pix)return;const R=(x,y,w,h,col)=>Pix.r(c,x,y,w,h,col);dir=dir||'down';
 const[hx,ht]=HEAD[dir]||HEAD.down,bob=moving&&(Math.floor(step||0)%2)?1:0,X=hx-24,Y=ht-63+bob,has=id=>worn.includes(id);
 if(has('glasses')&&dir!=='up'){const ey=Y+13,rim=(x,y,w,h)=>{R(x,y,w,1,K);R(x,y+h-1,w,1,K);R(x,y,1,h,K);R(x+w-1,y,1,h,K);R(x+1,y+1,w-2,h-2,'rgba(220,236,255,.28)')};
  if(dir==='down'){rim(X,ey+1,5,4);rim(X+6,ey+1,5,4);R(X+5,ey+2,1,1,K)}else{const sx=dir==='left'?X-11:X+3;rim(sx+(dir==='left'?0:2),ey+1,7,5);R(dir==='left'?sx+8:sx-6,ey+1,7,1,K)}}
 if(has('bagr')){const sx=dir==='left'?X-12:X+9,Rd='#c8323a';// February's red bag, the same shape as the blue bag in js/core/actors.js
  R(sx+3,Y+26,2,14,'#8a1f26');R(sx-1,Y+38,11,10,K);R(sx,Y+39,9,8,Rd);R(sx,Y+39,9,2,'#e8636a');R(sx+3,Y+42,3,2,'#f1d413')}
 if(has('bow')){const bx=dir==='right'?X-8:dir==='left'?X+4:dir==='up'?X-4:X+7,by=Y+1,P='#f07aa8',D='#b0406e';
  R(bx-5,by,5,6,K);R(bx+2,by,5,6,K);R(bx-4,by+1,3,4,P);R(bx+3,by+1,3,4,P);R(bx-4,by+1,1,1,'#ffc4dc');R(bx+3,by+1,1,1,'#ffc4dc');R(bx-1,by+1,3,4,K);R(bx,by+2,1,2,D)}
 if(has('cap')){const cx=X+(dir==='left'?-1:dir==='right'?1:0),cy=Y-3,C='#d2483c',Dk='#8f2a26';
  R(cx-11,cy+1,22,8,K);R(cx-9,cy-1,18,3,K);R(cx-10,cy+1,20,7,C);R(cx-8,cy,16,2,C);R(cx-6,cy+1,6,2,'#ec7a6a');R(cx-1,cy-2,2,2,K);
  if(dir==='down'){R(cx-8,cy+8,16,3,K);R(cx-7,cy+8,14,2,Dk)}else if(dir==='left'){R(cx-16,cy+6,9,3,K);R(cx-15,cy+7,8,1,Dk)}else if(dir==='right'){R(cx+7,cy+6,9,3,K);R(cx+7,cy+7,8,1,Dk)}else{R(cx-6,cy+8,12,2,K)}}
 if(has('hat')){const cx=X+(dir==='left'?-1:dir==='right'?1:0),cy=Y-4,Y1='#f5d55a',Y2='#c9a232';
  R(cx-16,cy+7,32,4,K);R(cx-15,cy+8,30,2,Y1);R(cx-15,cy+9,30,1,Y2);R(cx-9,cy-1,18,9,K);R(cx-8,cy,16,8,Y1);R(cx-6,cy+1,6,2,'#fff1b8');R(cx-8,cy+5,16,2,'#d2483c')}}
function wrapWorn(){const A=window.Actors;if(!A||A.__dressWorn||!A.worn)return;A.__dressWorn=true;const orig=A.worn;
 A.worn=function(c,worn,dir,step,moving){orig.apply(this,arguments);try{drawThings(c,worn,dir,step,moving)}catch(e){}}}

/* ---------- small helpers ---------- */
function el(tag,cls,parent,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function icon(name,s){return window.Icons&&Icons.grids[name]?Icons.el(name,s||2,'et-ic'):el('span')}
function save(){const e=ET();if(e&&e.save)e.save();if(e&&e.hud)e.hud()}
// Says a thing's name with the recorded words when each one has a file ("pink" + "dress"), else the offline voice.
function sayName(t){if(!window.Snd)return Promise.resolve();const M=window.VOICE_MANIFEST||{},ws=String(t).toLowerCase().split(/\s+/);
 if(ws.length>1&&ws.every(w=>M['nar|'+w]))return ws.reduce((p,w)=>p.then(()=>Snd.say(w)),Promise.resolve());return Snd.say(t)}

// Pixel icons for the tabs and the dress button (added to ui/icons.js's set, same letters and colours).
function addIcons(){const I=window.Icons;if(!I||!I.grids||I.grids['dr-dress'])return;const C=I.colours;C.m=C.m||'#ef8fb6';C.M=C.M||'#b0527a';C.h=C.h||'#3d2a20';C.f=C.f||'#f1c9a5';
 I.grids['dr-dress']=['..kk...kk..','..kmk.kmk..','..kmmkmmk..','..kmmmmmk..','...kmmmk...','...kMMMk...','..kmmmmmk..','..kmmmmmk..','.kmmmmmmmk.','.kmmmmmmMk.','kmmmmmmmmMk','kkkkkkkkkkk'];
 I.grids['dr-hair']=['...kkkkk...','..khhhhhk..','.khhhhhhhk.','khhkkkkkhhk','khkffffkhhk','khkfkfkfkhk','khkffffffhk','khhkfffkhhk','khhkkkkkhhk','khhk...khhk','.kk.....kk.'];
 I.grids['dr-skirt']=['..kkkkkkk..','..kMMMMMk..','..kmmmmmk..','.kmmmmmmmk.','.kmkmmkmmk.','kmmkmmkmmmk','kmmkmmkmmmk','kmmmmmmmmMk','kkkkkkkkkkk'];
 I.grids['dr-face']=['...kkkkk...','..kfffffk..','.kfffffffk.','kffkfffkffk','kfffffffffk','kfmfffffmfk','kfffffffffk','.kffkkkffk.','..kffffffk.','...kkkkk...'];
 I.grids['dr-turn']=['....kk.....','...kgk.....','..kggkkkk..','.kggggggk..','..kggkkgk..','...kgk.kgk.','....kk..kk.']}

/* ---------- the screen ---------- */
W.open=function(o){o=o||{};return new Promise(res=>{const e=ET(),S=e&&e.S&&e.S(),Lk=L(),UI=window.UI;
 if(!S||!Lk||!UI||!window.Paperdoll||!Paperdoll.ready()){res();return}
 addIcons();Lk.repair(S);S.worn=Array.isArray(S.worn)?S.worn:[];S.owned=Array.isArray(S.owned)?S.owned:[];
 const shop=o.shop&&W.SHOPS[o.shop]?o.shop:null,SH=shop?W.SHOPS[shop]:null;
 const st={tab:o.tab||(o.furniture&&FURN_TAB[o.furniture])||(SH&&SH.tab)||'clothes',dir:'down',sel:0,zone:'grid',trial:null,ask:null,note:'',noteT:0};
 UI.open(true);const box=$('box');box.classList.add('closeup','dressup');
 const root=el('div','dr',box);
 // the mirror
 const mir=el('div','dr-mirror',root),cv=el('canvas','dr-me',mir);cv.setAttribute('aria-label','Mirror: tap to turn');
 const turn=el('div','dr-turn',mir),tl=el('button','et-btn sq dr-tl',turn),tr=el('button','et-btn sq dr-tr',turn);
 tl.setAttribute('aria-label','Turn left');tr.setAttribute('aria-label','Turn right');tl.appendChild(icon('cursor',2));tr.appendChild(icon('cursor',2));
 const side=el('div','dr-side et-panel',root);
 const tabs=el('div','dr-tabs',side);
 const head=el('div','dr-head',side),nm=el('div','dr-name',head),coins=el('div','dr-coins',head);
 const grid=el('div','dr-grid',side);
 const bar=el('div','dr-bar',side),msg=el('div','dr-msg',bar),yes=el('button','et-btn red dr-yes',bar,'Yes'),no=el('button','et-btn dr-no',bar,'No'),ok=el('button','et-btn red dr-ok',bar,'OK');ok.dataset.go=1;
 const DIRS=['down','left','up','right'];
 const turnBy=k=>{st.dir=DIRS[(DIRS.indexOf(st.dir)+k+4)%4];if(window.Snd)Snd.beep('tap')};
 tl.onclick=ev=>{ev.stopPropagation();turnBy(1)};tr.onclick=ev=>{ev.stopPropagation();turnBy(-1)};cv.onclick=ev=>{ev.stopPropagation();turnBy(1)};
 // which tabs: a shop shows only the tabs with its goods
 const TABS=Lk.TABS.filter(t=>!shop||itemsOf(t).length);
 if(!TABS.some(t=>t.id===st.tab))st.tab=TABS[0].id;
 function itemsOf(t){let list=[];for(const s of t.slots){if(s==='things'){const D=window.DATA;list=list.concat((D&&D.ITEMS||[]).filter(it=>(!it.old||S.owned.includes(it.id))&&(!shop||it.shop===shop||(shop==='lumi'&&it.price>0&&!it.shop))).map(it=>({thing:true,it})))}
   else list=list.concat(Lk.inSlot(s).filter(it=>!shop||it.shop===shop).map(it=>({thing:false,it})))}return list}
 const tabBtns=TABS.map(t=>{const b=el('button','et-btn dr-tab',tabs);b.appendChild(icon(t.id==='things'?'bag':'dr-'+(t.id==='clothes'?'dress':t.id==='legs'?'skirt':t.id),2));el('span','',b,t.name);
  b.onclick=ev=>{ev.stopPropagation();st.tab=t.id;st.sel=0;st.zone='grid';st.ask=null;build();if(window.Snd)Snd.beep('tap')};return b});
 // what she sees in the mirror: her look, or the thing she is trying on
 const owns=x=>x.thing?S.owned.includes(x.it.id):Lk.owns(S,x.it.id);
 const wearing=x=>x.thing?S.worn.includes(x.it.id):S.look[x.it.slot]===x.it.id;
 function lookNow(){const l=Object.assign({},S.look);if(st.trial&&!st.trial.thing)l[st.trial.it.slot]=st.trial.it.id;return l}
 function wornNow(){let w=S.worn.slice();if(st.trial&&st.trial.thing){const id=st.trial.it.id,g=GROUPS.find(g=>g.includes(id));if(g)w=w.filter(x=>!g.includes(x));if(!w.includes(id))w.push(id)}return w}
 // the cards
 let cards=[],list=[];
 // Each card shows the part of her where the thing is, the same part for every card in a slot, so the pictures
 // line up; every thing fits wholly inside its part (frame pixels, 48x64, measured from the parts). The picture is
 // then trimmed to her drawn pixels, scaled by a whole number of screen pixels and centred in the card.
 const HEADR=[6,-3,36,32],AREA={hair:[8,-3,34,48],hairCol:[8,-3,34,48],eyes:[12,2,26,27],lips:[12,2,26,27],cheeks:[12,2,26,27],marks:[12,2,26,27],
  top:[9,1,30,57],coat:[9,1,30,57],bottom:[11,30,30,32],socks:[13,47,26,17],shoes:[13,47,26,17]};
 const thingArea=id=>/^bag/.test(id)?[10,2,36,54]:id==='scarf'?[8,-3,32,44]:/beret|cap|hat|bow|flower|glasses|shades|kucci/.test(id)?HEADR:[6,-3,40,68];
 const PAD=8,PADT=12;// room around the 48x64 frame for things that reach past it (the hat's brim)
 function cardPic(x,cvs){const r=cvs.getBoundingClientRect();if(!r.width||!r.height)return;
  const dpr=window.devicePixelRatio||1,W=Math.max(1,Math.round(r.width*dpr)),H=W;// square, as wide as the card
  const look=Object.assign({},S.look);let worn=[],a;
  if(x.thing){worn=[x.it.id];a=thingArea(x.it.id)}
  else{look[x.it.slot]=x.it.id;a=AREA[x.it.slot]||[6,-3,40,68];if(x.it.slot==='hairCol')look.hair=S.look.hair==='pony'?'pony':S.look.hair}
  const f=Paperdoll.frame(look,'down','talk');if(!f)return;
  const src=document.createElement('canvas');src.width=48+PAD*2;src.height=64+PADT+4;const g=src.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(f,PAD,PADT);
  if(worn.length&&window.Actors){g.save();g.translate(PAD+24,PADT+63);Actors.worn(g,worn,'down',0,false);g.restore()}
  // her drawn pixels inside the area (the area itself if, oddly, nothing is drawn there)
  let ax=Math.max(0,a[0]+PAD),ay=Math.max(0,a[1]+PADT),aw=Math.min(src.width,a[0]+PAD+a[2])-ax,ah=Math.min(src.height,a[1]+PADT+a[3])-ay;
  const d=g.getImageData(ax,ay,aw,ah).data;let x0=aw,y0=ah,x1=-1,y1=-1;
  for(let yy=0;yy<ah;yy++)for(let xx=0;xx<aw;xx++)if(d[(yy*aw+xx)*4+3]){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}
  if(x1>=0){ax+=x0;ay+=y0;aw=x1-x0+1;ah=y1-y0+1}
  // a whole number of screen pixels per picture pixel, with a margin all round, centred
  const m=Math.round(Math.min(W,H)*.05),k=Math.max(1,Math.floor(Math.min((W-2*m)/aw,(H-2*m)/ah)));
  cvs.width=W;cvs.height=H;const c=cvs.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
  c.drawImage(src,ax,ay,aw,ah,Math.round((W-aw*k)/2),Math.round((H-ah*k)/2),aw*k,ah*k)}
 // the cards are redrawn when their size changes (turning the phone, a new window size), so they stay crisp
 // (each row is as tall as a card is wide: the grid alone squeezes the rows to fit the panel)
 let cardSize='';const redraw=()=>{const b=cards[0];if(!b)return;const cw=b.offsetWidth+'px';if(grid.style.gridAutoRows!==cw)grid.style.gridAutoRows=cw;const r=b.getBoundingClientRect(),key=Math.round(r.width*100)+'x'+Math.round(r.height*100)+'@'+(window.devicePixelRatio||1);
  if(key===cardSize)return;cardSize=key;cards.forEach((b,i)=>{try{cardPic(list[i],b.firstChild)}catch(err){}})};
 const RO=window.ResizeObserver?new ResizeObserver(()=>requestAnimationFrame(redraw)):null;if(RO)RO.observe(grid);
 // a soft fade at the bottom of the cards while more are below, so she knows she can scroll down
 const more=()=>{const b=cards[cards.length-1];grid.classList.toggle('dr-more',!!b&&b.getBoundingClientRect().bottom>grid.getBoundingClientRect().bottom+2)};grid.addEventListener('scroll',more,{passive:true});
 function build(){grid.innerHTML='';tabBtns.forEach((b,i)=>{b.classList.toggle('on',TABS[i].id===st.tab);b.setAttribute('aria-pressed',TABS[i].id===st.tab)});
  const t=TABS.find(t=>t.id===st.tab)||TABS[0];list=itemsOf(t);cards=list.map((x,i)=>{const b=el('button','dr-card',grid);b.dataset.id=x.it.id;
   const pc=el('canvas','dr-pic',b);pc.width=pc.height=40;
   if(!owns(x)){b.classList.add('shop');const tag=el('span','dr-price',b);if(x.it.price){tag.appendChild(icon('coin',1));el('span','',tag,String(x.it.price))}else{tag.appendChild(icon('lock',1))}}
   b.onclick=ev=>{ev.stopPropagation();st.sel=i;st.zone='grid';pick(x)};b.setAttribute('aria-label',x.it.name);return b});
  if(st.sel>=cards.length)st.sel=0;grid.scrollTop=0;cardSize='';requestAnimationFrame(()=>{redraw();more()});refresh()}
 function refresh(){cards.forEach((b,i)=>{const x=list[i];b.classList.toggle('on',wearing(x));b.classList.toggle('sel',st.zone==='grid'&&i===st.sel);b.classList.toggle('shop',!owns(x))});
  tabBtns.forEach((b,i)=>b.classList.toggle('sel',st.zone==='tabs'&&TABS[i].id===st.tab));
  coins.textContent='';coins.appendChild(icon('coin',2));el('span','et-num',coins,String(S.coins|0));
  const x=list[st.sel];nm.textContent=st.note&&performance.now()<st.noteT?st.note:(x?x.it.name:'');
  const asking=!!st.ask;yes.style.display=no.style.display=asking?'':'none';msg.style.display=asking?'':'none';ok.style.display=asking?'none':'';
  if(asking){msg.textContent='';el('span','',msg,'Buy it for ');msg.appendChild(icon('coin',2));el('span','et-num',msg,String(st.ask.it.price));el('span','',msg,'?')}}
 function note(t){st.note=t;st.noteT=performance.now()+2600;refresh();setTimeout(refresh,2700)}
 function pick(x){st.ask=null;const id=x.it.id;
  if(owns(x)){st.trial=null;if(x.thing)W.wearThing(S,id);else Lk.wear(S,id);if(window.Snd)Snd.beep('tap');sayName(x.it.name);save();refresh();return}
  st.trial=x;sayName(x.it.name);
  if(!x.it.price){note(x.it.prize?'Finish '+x.it.prize+' to win it.':'Not for sale.');return}
  if((S.coins|0)<x.it.price){if(window.Snd)Snd.beep('no');note('You need '+x.it.price+' coins.');return}
  st.ask=x;refresh()}
 function answer(y){const x=st.ask;st.ask=null;if(!x){refresh();return}
  if(y){let paid=false;if(x.thing){if(!S.owned.includes(x.it.id)&&(S.coins|0)>=x.it.price){S.coins-=x.it.price;S.owned.push(x.it.id);W.wearThing(S,x.it.id);if(!S.worn.includes(x.it.id))W.wearThing(S,x.it.id);paid=true}}
   else if(Lk.buy(S,x.it.id)){Lk.wear(S,x.it.id);if(S.look[x.it.slot]!==x.it.id)Lk.wear(S,x.it.id);paid=true}
   if(paid){st.trial=null;if(window.Snd){Snd.beep('star');Snd.say(SH?THANKS[(Math.random()*THANKS.length)|0]:'Thank you!',SH?SH.voice:'coco')}save();build();return}}
  st.trial=null;if(window.Snd)Snd.beep('tap');refresh()}
 yes.onclick=ev=>{ev.stopPropagation();answer(true)};no.onclick=ev=>{ev.stopPropagation();answer(false)};
 let done=false,raf=0;const close=()=>{if(done)return;done=true;cancelAnimationFrame(raf);if(RO)RO.disconnect();UI.close();res()};ok.onclick=ev=>{ev.stopPropagation();close()};
 // keys: W A S D or arrows move the gold outline (up from the top row goes to the tabs), E or Enter picks, Esc closes
 const cols=()=>{if(!cards.length)return 1;const t0=cards[0].offsetTop;let n=0;for(const b of cards){if(b.offsetTop!==t0)break;n++}return Math.max(1,n)};
 UI.onKey=k=>{if(st.ask){if(k==='e'||k==='enter'||k==='y'||k===' ')answer(true);else if(k==='escape'||k==='n')answer(false);return true}
  if(k==='escape'){close();return true}
  const m={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'}[k];
  if(st.zone==='tabs'){const i=TABS.findIndex(t=>t.id===st.tab);
   if(m==='l'||m==='r'){st.tab=TABS[(i+(m==='r'?1:-1)+TABS.length)%TABS.length].id;st.sel=0;build();if(window.Snd)Snd.beep('tap')}
   else if(m==='d'||k==='e'||k==='enter'){st.zone='grid';refresh()}return true}
  if(m){const n=cols();let i=st.sel;if(m==='l')i--;else if(m==='r')i++;else if(m==='d')i+=n;else if(m==='u'){if(i<n){st.zone='tabs';refresh();return true}i-=n}
   st.sel=Math.max(0,Math.min(cards.length-1,i));st.trial=null;refresh();const b=cards[st.sel];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});const x=list[st.sel];if(x)sayName(x.it.name);return true}
  if(k==='e'||k==='enter'||k===' '){const x=list[st.sel];if(x)pick(x);return true}
  if(k==='q'||k==='r'){turnBy(k==='q'?1:-1);return true}return true};
 // the mirror: her, turning on a tap, blinking now and then
 const c=View.crisp(cv,64,76);
 // Painting a frame costs a little, so the mirror repaints only when something changed.
 let lastKey='';const loop=()=>{if(done)return;if(!cv.isConnected){done=true;if(RO)RO.disconnect();res();return}const k=JSON.stringify([lookNow(),wornNow(),st.dir,cv.clientWidth,cv.clientHeight]);if(k!==lastKey){lastKey=k;c.fit();
  const look=lookNow(),f=st.dir==='down'?Paperdoll.frame(look,'down','talk'):Paperdoll.frame(look,st.dir,0);
  c.fillStyle='rgba(40,24,30,.28)';c.fillRect(18,69,28,3);if(f){c.save();c.translate(32,71);c.drawImage(f,-24,-63,48,64);if(window.Actors)Actors.worn(c,wornNow(),st.dir,0,false);c.restore()}}
  raf=requestAnimationFrame(loop)};
 build();loop();
 if(SH){nm.textContent=SH.hi;if(window.Snd)Snd.say(SH.hi,SH.voice)}
 if(TEST)box.dataset.dress='open'})};

/* ---------- the dress button at the top: open it any time she is walking ---------- */
function addButton(){const tools=document.querySelector('.stage > .tools');if(!tools||$('b-dress'))return;addIcons();
 const b=document.createElement('button');b.id='b-dress';b.className='et-btn sq';b.title='My clothes';b.setAttribute('aria-label','My clothes');
 b.appendChild(icon('dr-dress',2));tools.insertBefore(b,tools.firstChild);
 b.addEventListener('click',ev=>{ev.stopPropagation();const e=ET();if(!e||!window.UI||UI.isOpen||(e.G&&e.G.busy))return;e.run(()=>W.open({}))})}

/* ---------- the shop counters: the barber, the tailor and the shoe shop offer a look ---------- */
const offered={};
function ask(SH){return new Promise(res=>{const UI=window.UI;UI.open(false);UI.el('div',UI.nice?UI.nice(SH.who):SH.who,'nm');UI.el('div',SH.ask,'big');
 const row=UI.el('div','','row');const y=UI.el('button','Yes, please.','et-btn red',row),n=UI.el('button','No, thank you.','et-btn',row);
 y.onclick=ev=>{ev.stopPropagation();UI.close();res(true)};n.onclick=ev=>{ev.stopPropagation();UI.close();res(false)};
 UI.onKey=k=>{if(k==='1'||k==='e'||k==='enter'){UI.close();res(true);return true}if(k==='2'||k==='escape'){UI.close();res(false);return true}return true};
 if(window.Snd)Snd.say(SH.ask,SH.voice)})}
function wrapCounter(){const V=window.Visits;if(!V||V.__dress||!V.counter)return;V.__dress=true;const orig=V.counter;
 V.counter=async function(id){await orig.apply(this,arguments);const SH=W.SHOPS[id];if(!SH||id==='lumi'||TEST)return;
  const e=ET(),S=e&&e.S&&e.S(),day=S?S.day:0;if(offered[id]===day)return;offered[id]=day;
  if(await ask(SH))await W.open({shop:id})}}

function boot(){wrapWorn();addButton();wrapCounter();const e=ET(),S=e&&e.S&&e.S();if(S&&L())L().repair(S)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,0));else setTimeout(boot,0);
})();

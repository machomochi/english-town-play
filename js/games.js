/* Screens drawn over the game: the helper UI and the mini-games. English only, pictures carry the meaning. */
(function(){
const D=window.DATA,$=id=>document.getElementById(id),box=$('box');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const UI={isOpen:false,onKey:null,answer:null,
 // Interface helpers for the pixel look (game/ui). Each falls back to plain text if ui/ is missing.
 nice(s){s=String(s==null?'':s);if(s&&s===s.toUpperCase())return s.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());return s.charAt(0).toUpperCase()+s.slice(1)},
 icon(btn,name,txt,title){if(title)btn.title=title;if(window.Icons){btn.textContent='';btn.appendChild(Icons.el(name,2));btn.setAttribute('aria-label',btn.title||name)}else btn.textContent=txt;return btn},
 pix(parent,name,txt,s){if(window.Icons)parent.appendChild(Icons.el(name,s||1));else parent.appendChild(document.createTextNode(txt));return parent},
 cap(parent,k){if(window.UIKit)parent.appendChild(UIKit.key(k));else parent.appendChild(document.createTextNode(k+' '));return parent},
 stars(parent,n,max){const s=UI.el('span','','stars',parent);for(let i=0;i<max;i++)UI.pix(s,i<n?'star':'starE',i<n?'★':'☆');return s},
 open(full){UI._said=new Set();box.className='box'+(full?' full':'');box.innerHTML='';box.style.display=full?'flex':'block';box.onclick=null;UI.isOpen=true;UI.onKey=null;$('prompt').style.display='none'},
 close(){box.style.display='none';box.innerHTML='';UI.isOpen=false;UI.onKey=null;$('stage').focus()},
 el(tag,text,cls,parent){const e=document.createElement(tag);if(text!=null&&text!=='')e.textContent=text;if(cls)e.className=cls;(parent||box).appendChild(e);return e},
 wait(ms){return new Promise(r=>setTimeout(r,window.TEST?Math.min(ms,20):ms))},
 // After a right answer: move on when the word has been said (trailing silence is not waited for), at most cap ms, then a short beat.
 // Sound rule (plans/ui-spec.md): a word is said once per question. UI.once says it unless this screen already did;
 // only the speaker, slow and hint buttons replay it (they call Snd.say directly). UI.open starts a new question.
 once(text,voice,slow){if(UI._said.has(text))return Promise.resolve();UI._said.add(text);return Snd.say(text,voice,slow)},_said:new Set(),
 next(said,cap,beat){return Promise.race([said,UI.wait(cap||1000)]).then(()=>UI.wait(beat==null?150:beat))},
 // picture for a word: its pixel card (assets/cards/card-<id>.png), the emoji if that file is missing, or a colour square.
 // The card art is centred on its visible pixels; CSS centres the picture box in its card (checks/pictures.js).
 pic(id,small,parent){const w=D.WORDS[id];if(w.col){const s=UI.el('span','','sw'+(small?' sm':''),parent);s.style.background=w.col;return s}
  const e=UI.el('span','',(small?'ico':'e')+' pix',parent),im=document.createElement('img');im.alt=w.t;im.draggable=false;
  im.onerror=()=>{e.classList.remove('pix');e.textContent=w.p};im.src='assets/cards/card-'+id+'.png';e.appendChild(im);return e},
 head(title,count,word){const h=UI.el('div','','nm');UI.el('span',title+(count?'  '+count:''),'',h);
  if(word){const r=UI.el('span','','',h);const a=UI.icon(UI.el('button','','ico',r),'speaker','🔊','Listen');a.onclick=()=>Snd.say(D.WORDS[word].t);const b=UI.icon(UI.el('button','','ico',r),'turtle','🐢','Slow');b.onclick=()=>Snd.say(D.WORDS[word].t,'nar',true)}return h},
 // A line from a person or the game, then E / click to go on.
 say(name,text,voice,pic){return new Promise(res=>{UI.open(false);UI.el('div',UI.nice(name),'nm');if(pic)UI.el('div',pic,'pic');UI.el('div',text,'big');const more=UI.cap(UI.el('div','','more'),'E');if(window.Icons)more.appendChild(Icons.el('down',1,'et-cur'));
  Snd.say(text,voice);let gone=false;const go=()=>{if(gone)return;gone=true;UI.close();res()};setTimeout(()=>{if(!gone)box.onclick=go},0);UI.onKey=k=>{if(k==='e'||k==='enter'||k===' ')go()};if(window.TEST)setTimeout(go,10)})},
 keys(k){if(!UI.isOpen)return false;if(UI.onKey&&UI.onKey(k)===true)return true;
  if(/^[1-9]$/.test(k)){const b=box.querySelector('button[data-k="'+k+'"]:not(:disabled)');if(b){b.click();return true}}
  if(k==='enter'){const b=box.querySelector('button[data-go]:not(:disabled)');if(b){b.click();return true}}return true}
};
// Wrong choices: words she already knows come first, then this shop's picture words, then anything.
// So a picture she has never been taught does not show up among the answers early on.
function distract(word,n,ctx,filter){const ok=w=>w!==word&&(!filter||filter(D.WORDS[w])),known=shuffle([...new Set(ctx.known||[])].filter(ok));
 const shop=shuffle((ctx.shopWords||[]).filter(w=>ok(w)&&!known.includes(w))).sort((a,b)=>(D.WORDS[b].thing?1:0)-(D.WORDS[a].thing?1:0));
 const rest=shuffle(Object.keys(D.WORDS).filter(w=>ok(w)&&!known.includes(w)&&!shop.includes(w)));return known.concat(shop,rest).slice(0,n)}

// One question. mode: hear = listen then pick a picture, see = read the word then pick a picture, read = see the picture then pick the word.
function pickRound(o){return new Promise(res=>{const w=D.WORDS[o.word],ctx=o.ctx||{};UI.open(true);UI.answer=o.word;UI.head(o.title,o.count,o.word);
 if(o.mode==='read'){const p=UI.el('div','','pic');UI.pic(o.word,false,p)}
 else if(o.mode==='see')UI.el('div',w.t,'big');
 else{const p=UI.el('div','','center');const b=UI.icon(UI.el('button','','ico hear',p),'speaker','🔊','Listen');b.onclick=()=>Snd.say(w.t)}
 const row=UI.el('div','','row'),fb=UI.el('div','','fb');let first=true,lock=false;
 const opts=shuffle([o.word].concat(distract(o.word,o.n||2,ctx)));
 const wd=o.mode==='read'||opts.some(id=>window.Speaker&&Speaker.NOPIC[id]);// talk words (hello, no...) as words, no picture
 opts.forEach((id,i)=>{const b=UI.el('button','','opt',row);b.dataset.k=i+1;b.dataset.w=id;if(wd)UI.el('span',D.WORDS[id].t,'',b);else UI.pic(id,false,b);UI.el('span',String(i+1),'n',b);
  b.onclick=()=>{if(lock)return;if(id===o.word){lock=true;b.classList.add('right');Snd.beep('ok');fb.className='fb ok';fb.textContent=w.t;(o.mode==='read'?UI.next(UI.once(w.t)):UI.wait(650)).then(()=>res(first))}
   else{first=false;b.classList.add('wrong');b.disabled=true;Snd.beep('no');fb.className='fb no';fb.textContent=D.WORDS[id].t+'?  No.'}}});
 const hb=UI.icon(UI.el('button','','ico'),'hint','💡','Hint');hb.onclick=()=>{ctx.hints=(ctx.hints||0)+1;const bad=[...row.children].find(b=>b.dataset.w!==o.word&&!b.disabled);if(bad){bad.disabled=true}hb.disabled=true};
 if(o.mode!=='read')UI.once(w.t)})}

const Games={shuffle,pickRound,
 // Showing first: the word, its picture and its sound. Then she picks it.
 async learn(words,ctx){for(let i=0;i<words.length;i++){const id=words[i],w=D.WORDS[id];await new Promise(res=>{UI.open(true);UI.head('New word',(i+1)+'/'+words.length,id);
   const p=UI.el('div','','pic');p.style.fontSize='6em';UI.pic(id,false,p);UI.el('div',w.t,'big');const c=UI.el('div','','center');const b=UI.el('button','OK','',c);b.dataset.go=1;
   b.disabled=true;UI.once(w.t).then(()=>UI.wait(300)).then(()=>{b.disabled=false;if(window.TEST)b.click()});b.onclick=()=>res()})}
  for(const id of shuffle(words))await pickRound({title:'Look. Listen. Pick.',word:id,mode:'see',ctx:{shopWords:words,known:ctx.known}})},
 async listen(pool,ctx){const r=shuffle(pool).slice(0,6);let s=0;const missed=[];for(let i=0;i<r.length;i++){const ok=await pickRound({title:'Listen. Pick.',count:(i+1)+'/'+r.length,word:r[i],mode:'hear',ctx});ok?s++:missed.push(r[i])}return{score:s,total:r.length,missed}},
 async catch(pool,ctx){const r=shuffle(pool).slice(0,6);let s=0;const missed=[];
  for(let i=0;i<r.length;i++){const ok=await new Promise(res=>{const id=r[i];UI.open(true);UI.answer=id;UI.head('Catch the word',(i+1)+'/'+r.length,id);const p=UI.el('div','','pic');UI.pic(id,false,p);
    const lane=UI.el('div','','lane'),fall=UI.el('div','','fall',lane),fb=UI.el('div','','fb');let first=true,over=false;
    const end=ok=>{if(over)return;over=true;fb.className='fb '+(ok?'ok':'no');fb.textContent=D.WORDS[id].t;Snd.beep(ok?'ok':'no');(ok?UI.next(UI.once(D.WORDS[id].t)):UI.once(D.WORDS[id].t).then(()=>UI.wait(600))).then(()=>res(ok&&first))};
    shuffle([id].concat(distract(id,2,ctx))).forEach((o,k)=>{const b=UI.el('button',D.WORDS[o].t,'',fall);b.dataset.k=k+1;b.onclick=()=>{if(over)return;if(o===id){b.classList.add('right');end(true)}else{first=false;b.classList.add('wrong');b.disabled=true;Snd.beep('no')}}});
    fall.style.transitionDuration=(window.TEST?600:11)+'s';requestAnimationFrame(()=>requestAnimationFrame(()=>{fall.style.top='calc(100% - 3.4em)'}));fall.addEventListener('transitionend',()=>{first=false;end(false)})});ok?s++:missed.push(r[i])}
  return{score:s,total:r.length,missed}},
 // Match: real cards (5:7) face down in 2 rows (2x2, 3x2 or 4x2), numbered keys 1-8. Card look: minigames/cards.css.
 match(pool){return new Promise(res=>{const ids=shuffle(pool).slice(0,pool.length>=4?4:pool.length);UI.open(true);UI.head('Match');const g=UI.el('div','','deck');g.style.setProperty('--cols',ids.length);let open=[],left=ids.length,flips=0,busy=false;
  shuffle(ids.flatMap(id=>[{id,k:'p'},{id,k:'t'}])).forEach((c,i)=>{const b=UI.el('button','','card down',g);b.dataset.w=c.id;b.dataset.kind=c.k;b.dataset.k=i+1;b.setAttribute('aria-label','Card '+(i+1));
   const inn=UI.el('span','','in',b),front=UI.el('span','','face front',inn),back=UI.el('span','','face back',inn);
   if(c.k==='p')UI.pic(c.id,false,front);else UI.el('span',D.WORDS[c.id].t,'word',front);
   if(window.UIKit)UI.cap(back,String(i+1));else UI.el('span',String(i+1),'num',back);
   b.onclick=()=>{if(busy||!b.classList.contains('down'))return;b.classList.remove('down');flips++;Snd.beep('tap');if(c.k==='t')Snd.say(D.WORDS[c.id].t);open.push(b);
    if(open.length===2){const[a,z]=open;open=[];if(a.dataset.w===z.dataset.w&&a.dataset.kind!==z.dataset.kind){a.classList.add('done');z.classList.add('done');a.disabled=z.disabled=true;Snd.beep('ok');
      if(--left===0)UI.wait(500).then(()=>res({score:ids.length,total:ids.length,missed:[],perfect:flips<=ids.length*3}))}
     else{busy=true;UI.wait(900).then(()=>{a.classList.add('down');z.classList.add('down');busy=false})}}}})})},
 async spell(pool,ctx){const r=shuffle(pool.filter(id=>/^[a-z]{2,7}$/.test(D.WORDS[id].t))).slice(0,4);if(!r.length)return Games.listen(pool,ctx);let s=0;const missed=[];
  for(let i=0;i<r.length;i++){const ok=await new Promise(res=>{const id=r[i],t=D.WORDS[id].t;UI.open(true);UI.answer=t;UI.head('Spell it',(i+1)+'/'+r.length,id);const p=UI.el('div','','pic');UI.pic(id,false,p);
    const slots=UI.el('div','','slots'),tiles=UI.el('div','','row tiles'),fb=UI.el('div','','fb');let n=0,first=true;const show=()=>{slots.textContent=t.slice(0,n)+'_'.repeat(t.length-n)};show();
    let order=shuffle(t.split(''));if(order.join('')===t&&t.length>1)order=order.reverse();
    order.forEach(ch=>{const b=UI.el('button',ch,'',tiles);b.dataset.ch=ch;b.onclick=()=>{if(ch===t[n]){b.disabled=true;n++;show();Snd.beep('tap');if(n===t.length){fb.className='fb ok';fb.textContent=t;Snd.beep('ok');UI.wait(650).then(()=>res(first))}}
      else{first=false;Snd.beep('no');fb.className='fb no';fb.textContent=''}}});
    const hb=UI.icon(UI.el('button','','ico'),'hint','💡','Hint');hb.onclick=()=>{ctx.hints=(ctx.hints||0)+1;first=false;const b=[...tiles.children].find(b=>!b.disabled&&b.dataset.ch===t[n]);if(b)b.click()};
    UI.onKey=k=>{if(/^[a-z]$/.test(k)){const b=[...tiles.children].find(b=>!b.disabled&&b.dataset.ch===k);if(b)b.click();else{first=false;Snd.beep('no')}return true}};UI.once(t)});ok?s++:missed.push(r[i])}
  return{score:s,total:r.length,missed}},
 // Catch the Order: she hears two things and puts them on the tray.
 async order(pool,ctx){const things=pool.filter(id=>D.WORDS[id].thing);if(things.length<2)return Games.listen(pool,ctx);let s=0;const missed=[],R=3;
  for(let i=0;i<R;i++){const ok=await new Promise(res=>{const want=shuffle(things).slice(0,2);// The two things she is asked for are always among the six pictures.
    const opts=shuffle([...new Set(want.concat(shuffle(things),distract('',6,ctx,w=>w.thing)))].slice(0,6));
    UI.open(true);UI.answer=want;const h=UI.head('Listen. Put it here.',(i+1)+'/'+R);const play=slow=>Snd.seq(want.map(w=>D.WORDS[w].t),'nar',slow);
    const a=UI.icon(UI.el('button','','ico',h),'speaker','🔊','Listen');a.onclick=()=>play();const tray=UI.el('div','','tray'),row=UI.el('div','','row six'),fb=UI.el('div','','fb');let got=[],done=false;
    const draw=()=>{tray.innerHTML='';got.forEach(w=>UI.pic(w,false,tray))};
    opts.forEach((id,k)=>{const b=UI.el('button','','opt',row);b.dataset.k=k+1;b.dataset.w=id;UI.pic(id,false,b);UI.el('span',String(k+1),'n',b);b.onclick=()=>{if(done||got.includes(id))return;got.push(id);Snd.beep('tap');draw()}});
    const c=UI.el('div','','center');const cl=UI.icon(UI.el('button','','',c),'back','↺','Again');cl.onclick=()=>{if(!done){got=[];draw()}};const go=UI.el('button','OK','',c);go.dataset.go=1;
    go.onclick=()=>{if(done||!got.length)return;done=true;const ok=got.length===want.length&&want.every(w=>got.includes(w));fb.className='fb '+(ok?'ok':'no');fb.textContent=want.map(w=>D.WORDS[w].t).join(' + ');
     if(!ok){got=want.slice();draw()}Snd.beep(ok?'ok':'no');UI.wait(ok?600:1300).then(()=>res(ok?true:want))};play()});
   if(ok===true)s++;else missed.push(...ok)}
  return{score:s,total:R,missed}},
 // Do it: she hears a command and does it with the keys.
 async doit(pool,ctx){const cmds=pool.filter(id=>D.WORDS[id].key);if(cmds.length<2)return Games.listen(pool,ctx);let s=0;const missed=[],R=Math.min(8,cmds.length*3);let last='';
  const KEYMAP={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',' ':'stop',g:'go',enter:'go'};
  for(let i=0;i<R;i++){const ok=await new Promise(res=>{let id;do{id=cmds[Math.floor(Math.random()*cmds.length)]}while(id===last&&cmds.length>1);last=id;
    UI.open(true);UI.answer=id;UI.head('Listen. Do it!',(i+1)+'/'+R,id);const pad=UI.el('div','','pad'),fb=UI.el('div','','fb');let first=true,over=false;
    const press=k=>{if(over)return;if(k===id){over=true;fb.className='fb ok';fb.textContent=D.WORDS[id].t;Snd.beep('ok');UI.wait(400).then(()=>res(first))}else{first=false;Snd.beep('no');fb.className='fb no';fb.textContent=''}};
    // Layout (Daniel): the four ways on W A S D at the left, STOP and GO side by side at the right (Space and Enter).
    pad.className='dpad2';const ways=UI.el('div','','ways',pad),sg=UI.el('div','','stopgo',pad);
    const btn=(par,k,key,cls)=>{const b=UI.el('button','',cls||'',par);b.dataset.cmd=k;b.dataset.w=k;UI.pic(k,false,b);UI.cap(b,key);b.onclick=()=>press(k);return b};
    [['',''],['up','W'],['',''],['left','A'],['down','S'],['right','D']].forEach(([k,key])=>{if(!k){UI.el('span','','',ways);return}btn(ways,k,key)});
    btn(sg,'stop','Space','stop');btn(sg,'go','Enter','go');
    UI.onKey=k=>{if(KEYMAP[k]){press(KEYMAP[k]);return true}};UI.once(D.WORDS[id].t)});
   if(ok)s++;else if(!missed.includes(last))missed.push(last)}
  return{score:s,total:R,missed}}
};
window.UI=UI;window.Games=Games;
})();

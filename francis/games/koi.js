/* Koi Camera · Sea view. Everything in the pond is drawn on the runner's pixel grid. */
(function () {
'use strict';
const {R, wtxt, frame, speaker, pick, shuffle, Sound} = MiniGames.lib;
const INK = '#11293c', PAPER = '#fff7da', GOLD = '#ffdc62';
const ROW = [53, 95, 137];
const INKS = {
  red:    ['#8d1b3e', '#d42b44', '#ff4940', '#ff9a78'],
  blue:   ['#152b79', '#294bb9', '#438bff', '#8cdcff'],
  yellow: ['#b36728', '#eca919', '#ffe142', '#fff899'],
  orange: ['#ad441d', '#e96816', '#ff9023', '#ffca61']
};
const COLOURS = Object.keys(INKS), SIZES = ['big', 'small'], COUNTS = ['one', 'two', 'three'];
const POOL = COLOURS.concat(SIZES, COUNTS);
const round = Math.round, sin = Math.sin;

function oval(c, x, y, a, b, col) {
  for (let j = -b; j <= b; j++) {
    const w = round(a * Math.sqrt(1 - j*j / ((b+.35)*(b+.35))));
    R(c, x-w, y+j, 2*w+1, 1, col);
  }
}
function glint(c, x, y, s, colour) {
  R(c, x-s, y, 2*s+1, 1, colour);
  R(c, x, y-s-1, 1, 2*s+3, colour);
  R(c, x, y, 1, 1, '#fff');
}

function lotus(c, x, y, r, flower, flip) {
  const h = round(r*.63);
  oval(c, x+2, y+4, r+1, h, '#12465a');
  oval(c, x, y+1, r, h, '#0e3545');
  oval(c, x, y, r, h, '#357950');
  oval(c, x-1, y-2, r-1, h-1, '#91cd54');
  oval(c, x, y-1, r-1, h-2, flip ? '#66b552' : '#50ab65');
  for (let i=1; i<r; i++) {
    R(c, x-i, y-round(i*.27), 1, 1, '#9fd863');
    R(c, x+i, y-round(i*.34), 1, 1, '#368958');
    R(c, x+(flip ? -i : i), y+round(i*.22), 1, 1+Math.floor(i*.2), '#144859');
  }
  R(c, x-r+3, y-3, 3, 1, '#deff98');
  if (!flower) return;
  oval(c,x,y,8,3,'#317654');
  for (const [dx,dy] of [[0,-8],[-4,-6],[4,-6],[-7,-3],[7,-3],[0,-4],[-4,-2],[4,-2],[0,0]]) {
    const px = x+dx;
    oval(c,px,y+dy,3,3,'#ac4773');
    oval(c,px,y+dy-1,3,2,'#ff86a0');
    oval(c,px-1,y+dy-2,2,1,'#ffcad2');
    R(c,px-2,y+dy-3,2,1,'#fffce3');
  }
  oval(c,x,y-4,3,2,'#ffb233');
  R(c,x-2,y-5,4,1,'#fff28a');
}

// Cache the pebble bed, refracted sunlight and the garden. Only the surface moves.
function garden() {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 180;
  const c = cv.getContext('2d');
  let seed = 71;
  const rand = n => { seed = seed*16807 % 2147483647; return Math.floor(seed*n/2147483647); };
  const water = ['#103952','#134860','#13556c','#146378','#167183','#19808a','#229294','#39a5a0','#55b9aa','#76cdb6'];
  for (let y=0; y<180; y++) {
    for (let x=0; x<320; x+=2) {
      const v = 4.6 + 1.3*sin(x*.034+y*.054) + .8*sin(y*.13-x*.029) +
        .55*sin(x*.15+y*.09+sin(y*.42)) + .45*sin(x*.05-y*.28) - Math.abs(x-160)/85 + rand(5)*.08;
      R(c,x,y,2,1,water[Math.max(0,Math.min(9,Math.floor(v)))]);
    }
  }
  for (let i=0; i<470; i++) {
    const x=rand(320), y=rand(180), r=1+rand(7);
    oval(c,x+1,y+1,r,Math.ceil(r*.5),'#09274928');
    oval(c,x,y,r,Math.ceil(r*.5),'#8cd4b51c');
    R(c,x-r/2,y-r*.4,Math.ceil(r*.7),1,'#baffe629');
  }
  for (let i=0; i<620; i++) {
    const x=rand(320), y=rand(180);
    R(c,x,y,rand(14)+1,1,i%4 ? '#b8ffdf20' : '#04376632');
    if (i%6===0) R(c,x+2,y-1,rand(7)+2,1,'#ceffee53');
  }
  for (let i=0; i<55; i++) {
    const x = rand(320), y = i%2 ? rand(14)-5 : 178+rand(12);
    const r=8+rand(14);
    oval(c,x+2,y+4,r,10,'#103148');
    oval(c,x,y,r,10,'#415566');
    oval(c,x-2,y-3,r-2,7,'#668285');
    oval(c,x-4,y-5,r-6,4,'#95a991');
    R(c,x-5,y-8,7,1,'#d3d6a0');
  }
  for (const [x,y,r,f] of [[7,32,18,1],[30,23,12],[52,13,16,1],[71,18,9],[93,8,13],
    [298,20,20],[271,18,12,1],[245,7,18],[222,13,8],[317,78,13],[307,92,10],
    [3,115,12],[23,152,15],[45,161,17,1],[74,171,11],[310,148,19,1],[282,162,14],[258,173,17,1]]) {
    lotus(c,x,y,r,f,rand(2));
  }
  // Blossoms overhang two opposite corners.
  for (const side of [0,1]) {
    for (let i=0; i<83; i++) {
      const x=rand(70), y=rand(18)+round(25*Math.exp(-x/20));
      const a=side?319-x:x, b=side?179-y:y;
      oval(c,a,b,3+rand(6),4,'#542f56');
      oval(c,a-1,b-2,4+rand(4),3,'#bd5379');
      oval(c,a-2,b-3,3+rand(3),2,'#f68498');
      R(c,a-3,b-5,4,2,'#ffbdba');
      R(c,a-2,b-5,2,1,'#fff1cf');
    }
  }
  return cv;
}
function surface(c,t) {
  for (let i=0; i<45; i++) {
    const x=(73*i+47)%320, y=(139*i+38)%180;
    const u=(t*.45+i*.31)%1, r=round(2+u*11);
    c.globalAlpha=.32*sin(u*Math.PI);
    for (const d of [-1,1]) {
      R(c,x-r/2,y+d*r*.39,r,1,'#a8ffef');
      R(c,x+r/2,y+d*(r*.39-1),3,1,'#a8ffef');
      R(c,x-r/2-3,y+d*(r*.39-1),3,1,'#a8ffef');
    }
    c.globalAlpha=1;
    const k=sin(t*2.3+i*13.8);
    if (k>.79) glint(c,x+3,y+4,k>.96?2:1,'#d0fff2');
  }
  for (let i=0; i<22; i++) {
    const x=(i*97+t*4+sin(i+t)*2)%332-6, y=(i*61+t*1.7)%190-5;
    R(c,x,y,3,2,'#fb899c');
    R(c,x+sin(i+t),y-1,2,2,'#ffccbf');
  }
}

// Each column follows the spine. The tail swings furthest while the head stays steady.
function koi(c,x,y,dir,len,colour,phase,pattern) {
  const p=INKS[colour], h=round(len*.18), tail=round(len*.27);
  const px=i=>round(x+dir*i), py=i=>round(y+sin(phase+i*.14)*len*.13*Math.pow(.5-i/len,2));
  const rear=round(-len*.5), front=round(len*.5), root=rear+tail;
  oval(c,x+3,y+5,round(len*.41),h,'#07284570');
  for (const s of [-1,1]) {
    for (let j=0; j<tail; j++) {
      const i=root-j, f=j/tail, b=round(h*f*.93);
      const span=1+round(h*.33*sin(f*3.14));
      R(c,px(i),py(i)+s*b-span,1,2*span+1,INK);
      R(c,px(i),py(i)+s*b-span+1,1,2*span-1,j%3===0?p[3]:'#ffe4c1');
    }
    for (let j=0; j<=h; j++) {
      const i=round(len*.27)-j, f=j/h;
      const a=py(i)+s*round(h*(.79+.61*f)+sin(phase)*.8);
      const span=1+round(h*.32*sin(f*Math.PI));
      R(c,px(i),a-span,1,2*span+1,INK);
      R(c,px(i),a-span+1,1,2*span-1,j%3?p[3]:PAPER);
    }
    R(c,px(rear)-dir*6,py(rear)+s*h,5,1,'#c0fff985');
  }
  for (let i=root; i<=front; i++) {
    const u=(i-root)/(front-root), a=px(i), b=py(i);
    const profile=u<.6 ? .23+.77*(1-Math.cos(u*5.24))*.5 : Math.sqrt(1-Math.pow((u-.6)/.41,2));
    const radius=Math.max(2,round(h*profile));
    R(c,a,b-radius,1,2*radius+1,INK);
    for (let j=1-radius; j<radius; j++) {
      const v=j/radius;
      const spot = (u>.24 && u<.92) &&
        (sin(14*u+v*1.9+pattern)+.65*sin(27*u-v*3.2) > .89 || (u>.67 && u<.79 && v>.46));
      const shade=v>.66 ? 0 : v>.32 ? 1 : v<-.55 ? 3 : 2;
      const paint=spot ? ['#9c8791','#e6c6b2','#fff5d7','#ffffff'][shade] : p[shade];
      R(c,a,b+j,1,1,paint);
    }
    if (u>.3 && u<.64 && i%3===0) R(c,a,b-1,1,2,'#fff7df77');
    if (u>.8 && u<.92) R(c,a,b-1,1,1,p[3]);
  }
  for (const s of [-1,1]) {
    const eye=px(front-round(len*.105)), ey=y+s*round(h*.64);
    R(c,eye-1,ey-1,3,3,INK); R(c,eye-1,ey-1,1,1,'#fff');
    R(c,px(front)+dir, y+2*s,2,1,'#ffefbd');
  }
}
function school(c,group,y,t) {
  const {x,dir,count,colour,len}=group;
  for (let i=0; i<count; i++) {
    const dx=count===1?0:count===2?i*20-10:i===0?13:-12;
    const dy=count===1?0:count===2?i*16-8:i===0?0:i===1?-8:8;
    const beat=t*4.5+i*2.7+y;
    koi(c,x+dx*dir,y+dy+round(1.5*sin(t*2+i+y)),dir,len,colour,beat,i+y);
  }
}
function brackets(c,x,y,r,h,colour) {
  for (const d of [-1,1]) for (const s of [-1,1]) {
    const a=x+d*r, b=y+s*h;
    R(c,a-(d>0?10:1),b-1,12,4,INK); R(c,a-1,b-(s>0?8:1),4,11,INK);
    R(c,a-(d>0?9:0),b,11,2,colour); R(c,a,b-(s>0?7:0),2,9,colour);
  }
}
function camera(c,x,y) {
  frame(c,x-8,y-5,17,12,'#faaf41',INK);
  frame(c,x-5,y-7,7,3,GOLD,INK);
  oval(c,x,y,5,5,INK); oval(c,x,y,3,3,'#3b93ac');
  R(c,x-2,y-2,2,2,PAPER); R(c,x+5,y-3,2,1,PAPER);
}
// A visitor stays by the album after three perfectly timed photos.
function dragonfly(c,t) {
  const x=round(248+23*sin(t*.97)), y=round(27+4*sin(t*2.3));
  const wing=round(2*sin(t*22));
  for (const s of [-1,1]) {
    for (const d of [-1,1]) {
      const a=x+d*5, b=y+s*(2+wing);
      oval(c,a,b,4,1,'#b5fffa');
      R(c,a-1,b,4,1,'#ffffff');
    }
  }
  R(c,x-1,y-3,3,10,INK);
  R(c,x,y-3,1,9,GOLD);
  R(c,x-2,y-4,5,3,INK);
  R(c,x-1,y-4,3,1,'#77ffe7');
}
function photo(c,g,x,y,perfect) {
  frame(c,x-17,y-12,35,27,PAPER,INK);
  R(c,x-14,y-9,29,17,'#197788');
  R(c,x-12,y-7,9,1,'#51b6b4');
  for (let i=0; i<g.count; i++) {
    const u=x+(i-(g.count-1)*.5)*8;
    const v=y-1+(g.count>1?(i%2?4:-3):0);
    koi(c,u,v,1,g.count===1?19:11,g.colour,0,i);
  }
  R(c,x-5,y+10,10,1,'#c99c6e');
  if (perfect) glint(c,x+14,y-10,3,GOLD);
}

// Only the first two player shots have a written prompt. All later calls use the same
// recorded vocabulary, including the colour shared by a pair of look-alikes.
MiniGames.titles.koi='Koi Camera';
MiniGames.register('koi', function () {
  const g={
    title:'KOI CAMERA', cfg:{warm:2,rush:13}, minWords:4, maxWords:9,
    card:{host:'Mr Tam', goal:'Listen. Take a photo when the frame turns gold.'},
    accepts:w=>!!w && POOL.includes(w.id),
    capX:52
  };
  g.makeWords=function(list,ctx,opts) {
    this.level=Math.max(1,Math.min(3,opts.level|0));
    this.cfg.rush=12+this.level;
    const data=window.DATA && DATA.WORDS;
    return POOL.map(id=>{
      const w=(list||[]).find(item=>item && item.id===id);
      return Object.assign({id,t:id},w || (data && data[id]));
    });
  };
  g.init=function(rt) {
    this.rt=rt;
    this.bg=garden();
    this.row=1;
    this.album=[];
    this.perfectCount=0;
    this.shot=0;
    this.groups=[];
    this.voice=0;
    // Build a colour -> size -> count sequence, leaving retries, hearts, and the
    // finale to the shared Director. Track the word that is actually being tested.
    const deck=rt.dir.q;
    const run=ids=>{
      const a=shuffle(ids), b=shuffle(ids);
      if (a[a.length-1]===b[0]) b.push(b.shift());
      return a.concat(b);
    };
    const order=run(COLOURS).slice(0,6).concat(run(SIZES),run(COUNTS),run(COUNTS));
    deck.forEach((turn,i)=>{
      turn.word=rt.words.find(w=>w.id===order[i]);
      turn.text=i<3;
    });
    // The standalone playground doesn't load the town's touch controller.
    if (window.FRANCIS_PLAYGROUND) rt.cv.addEventListener('pointerdown', e=>{
      if (e.pointerType==='touch' && !e.defaultPrevented) rt.tap(e.clientX,e.clientY);
    });
  };
  g.begin=function() { this.next(); };
  g.next=function() {
    const rt=this.rt, turn=rt.nextTurn();
    if (!turn) return;
    const id=turn.word.id, size=SIZES.includes(id), number=COUNTS.includes(id);
    const close=this.level>1 || rt.dir.total>=4;
    const palette=close?COLOURS:COLOURS.slice(0,3);
    const colour=size||number?pick(palette):id;
    const others=shuffle(palette.filter(k=>k!==colour));
    if (close && (colour==='red'||colour==='orange')) {
      const twin=colour==='red'?'orange':'red';
      others.splice(others.indexOf(twin),1);
      others.unshift(twin);
    }
    const count=number?COUNTS.indexOf(id)+1:1;
    const len=number?21:size?(id==='big'?49:24):40;
    const target={colour,count,len};
    const contrast={colour:others[0],count,len};
    const other=number ? {colour,count:pick([1,2,3].filter(n=>n!==count)),len} :
      size ? {colour,count,len:id==='big'?24:49} : {colour:others[1],count,len};
    this.call=size||number?[id,colour,'fish']:[colour];
    this.written=turn.demo || rt.dir.total<2;
    this.age=0;
    this.early=0;
    this.hint=0;
    this.shot=0;
    this.pass=0;
    this.radius=24-this.level*3;
    // Vary the crossing time, keeping every choice in focus together.
    this.period=Math.max(3.25,5.85-.27*this.level-1.2*(rt.speed()-1)+Math.random()*.9-.45);
    this.groups=shuffle([target,contrast,other]);
    this.goal=this.groups.indexOf(target);
    const side=pick([-1,1]);
    this.groups.forEach((school,i)=>{
      school.dir=i===1?-side:side;
      school.start=102+Math.random()*16;
      school.drift=Math.random()*.12-.06;
      school.x=160-school.dir*school.start;
    });
    this.blunder=rt.auto && Math.random()<rt.err;
    this.onHear();
  };
  g.onHear=function() {
    const rt=this.rt;
    if (!this.call || this.shot || rt.ending || rt.opts.silent) return;
    const slow=!!(rt.turn.slow || this.hint || rt.dir.slow);
    const token=++this.voice, line=this.call.join(' ');
    const snd=window.Snd, manifest=window.VOICE_MANIFEST || {};
    if (this.call.length===1 || manifest['nar|'+line] || !snd || !snd.say) {
      rt.say(line,slow);
      return;
    }
    // A replay, a new turn or leaving the game cancels remaining words.
    const say=async words=>{
      for (const word of words) {
        if (rt.dead || rt.paused || rt.ending || this.voice!==token) return;
        rt.speaking=slow?1.6:1;
        await snd.say(word,'nar',slow);
      }
    };
    say(this.call).catch(()=>{ if (!rt.dead && this.voice===token) rt.say(line,slow); });
  };
  g.onHint=function() {
    if (this.shot || this.rt.ending) return;
    this.hint=2.5;
    this.rt.hint();
    this.onHear();
  };
  g.onDir=function(d) {
    if (this.shot || this.rt.ending) return;
    this.row=(this.row+(d==='up'||d==='left'?2:1))%3;
  };
  g.onTap=function(x,y) {
    if (this.shot || this.rt.ending) return true;
    if (y<32 || (y>157 && x<36)) this.onHear();
    else if (y>157 && x<70) this.onHint();
    else if (y>157) this.onAct();
    else {
      this.row=Math.max(0,Math.min(2,round((y-ROW[0])/42)));
      if (this.ready(this.row)) this.onAct();
    }
    return true;
  };
  g.ready=function(i) { return Math.abs(this.groups[i].x-160)<=this.radius; };
  g.onAct=function() {
    const rt=this.rt;
    if (this.shot || rt.ending || rt.lockT>0) return;
    if (!this.ready(this.row)) {
      this.early=.75;
      return;
    }
    this.finish(this.row===this.goal);
  };
  g.finish=function(ok) {
    const rt=this.rt, y=ROW[this.row];
    this.voice++;
    this.shot=ok?1.18:1.65;
    this.good=ok;
    this.perfect=ok && Math.abs(this.groups[this.row].x-160)<5;
    if (ok) {
      if (!rt.opts.silent) {
        Sound.tone(760,.035,'square',.022,210);
        Sound.tone(500,.04,'square',.018,130,.07);
      }
      if (!rt.turn.demo) {
        if (this.perfect) this.perfectCount++;
        rt.fxRight(160,y,this.perfect?2:1);
        this.album.unshift({fish:this.groups[this.row],perfect:this.perfect});
      }
    } else {
      rt.markMiss();
      rt.fxWrong(160,y);
    }
    rt.endTurn();
  };
  g.autopilot=function() {
    if (this.age<this.period*.36) return;
    this.row=this.blunder?(this.goal+1)%3:this.goal;
    if (Math.abs(this.groups[this.row].x-160)<2) this.onAct();
  };
  g.update=function(dt) {
    const rt=this.rt;
    if (rt.ending) return;
    if (this.shot>0) {
      this.shot-=dt;
      if (this.shot<=0) this.next();
      return;
    }
    this.age+=dt;
    if (this.hint>0) this.hint-=dt;
    if (this.early>0) this.early-=dt;
    for (const school of this.groups) {
      const u=this.age/this.period;
      school.x=160+school.dir*school.start*(u-1+school.drift*sin(2*Math.PI*u));
    }
    if (rt.isAuto()) this.autopilot();
    if (this.age>this.period*1.47 && !this.shot) {
      if (this.pass++ && !rt.turn.demo) { this.finish(false); return; }
      this.age=0;
      this.period*=.7;
      this.groups.forEach(s=>{ s.dir*=-1; s.start*=.47; });
      this.onHear();
    }
  };
  g.drawHelp=function(c,t) {
    brackets(c,160,86,38,18,GOLD);
    koi(c,160,86,1,39,'red',t*4,1);
    camera(c,201,96);
  };
  g.draw=function(c,t) {
    const rt=this.rt;
    c.drawImage(this.bg,0,0);
    surface(c,t);
    if (this.perfectCount>=3) dragonfly(c,t);
    if (!this.groups.length) {
      koi(c,72,62,1,40,'red',4*t,1);
      koi(c,242,138,-1,43,'yellow',4*t,3);
      return;
    }
    const ph=window.PHONE || (window.FRANCIS_PLAYGROUND && navigator.maxTouchPoints>0);
    const ready=this.ready(this.row), y=ROW[this.row], shot=this.shot>0;
    const live=ready?GOLD:PAPER;
    for (let i=0; i<3; i++) {
      const active=this.row===i, cy=ROW[i];
      if (active) {
        R(c,116,cy-18,89,37,ready?'#ffe98526':'#9bfff51c');
        for (const side of [-1,1]) {
          const x=160+side*50;
          for (let j=-4;j<=4;j++) R(c,x+side*Math.abs(j),cy+j,3,1,live);
        }
      } else {
        for (const d of [-1,1]) R(c,159,cy+d*16,3,2,'#defffaba');
      }
      school(c,this.groups[i],cy,t);
      if (active) brackets(c,160,cy,43,18,shot?(this.good?'#8dffad':'#ff7a77'):live);
      if (i===this.goal && ((this.hint>0 && !shot) || (shot && !this.good))) {
        const x=this.groups[i].x;
        brackets(c,round(x),cy,31,17,'#8dffad');
        glint(c,x,cy-13,3,GOLD);
      }
    }

    // Keep the listening control in the same place as the two practice words.
    frame(c,103,5,115,24,INK,INK);
    frame(c,104,4,113,23,PAPER,INK);
    frame(c,107,7,20,17,rt.speaking>0?GOLD:'#8ce0cb',INK);
    speaker(c,111,10,rt.speaking>0,t);
    if (this.written) wtxt(c,this.call.join(' '),171,15,INK,11);
    else {
      for (let i=0;i<8;i++) {
        const h=rt.speaking>0?round(3+sin(t*13+i*4)*2):[1,2,4,2,5,3,2,1][i];
        R(c,133+i*3,15-h,2,h*2+1,'#197567');
      }
      wtxt(c,'Replay',184,15,INK,9);
    }
    frame(c,0,159,320,21,'#122738ed',INK);
    frame(c,20,163,16,14,PAPER,INK);
    camera(c,119,169);
    const cue=shot ? (this.good ? (this.perfect?'Perfect!':'Nice shot!') : 'Try again!') :
      ready ? (ph?'Tap the fish!':'E   Take photo') :
      this.early>0?'Wait for gold' : ph?'Tap a row':'Up / Down   Aim';
    wtxt(c,cue,169,168,ready?GOLD:PAPER,9);
    for (let i=0;i<Math.min(3,this.album.length);i++) {
      const p=this.album[i];
      if (!i && shot && this.good && this.shot>.26) continue;
      photo(c,p.fish,234+33*i,164,p.perfect);
    }
    if (shot && this.good) {
      const u=Math.max(0,Math.min(1,(.71-this.shot)/.45));
      if (this.shot>1.03) R(c,117,y-17,86,35,'#fffbe9ac');
      if (this.shot>.26 && !rt.turn.demo) {
        photo(c,this.groups[this.row],round(160+74*u),round(y+(164-y)*u-13*sin(u*Math.PI)),this.perfect);
      }
    }
  };
  return g;
});
})();

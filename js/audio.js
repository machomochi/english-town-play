/* Sound. Bundled voice files first; the laptop's own offline voice is the fallback for lines with no file. */
(function(){
const TEST=/[?&]test=1/.test(location.search);
let cur=null,ac=null;
const Snd={muted:false,voice:null,
 turn:0,// goes up whenever a line starts or is stopped: a chain of lines ends when somebody else has spoken in between (a line that was cut off only resolves after its 8 s)
 stop(){Snd.turn++;if(cur){try{cur.pause()}catch(e){}cur=null}try{speechSynthesis.cancel()}catch(e){}},
// ¥300 is read as "300 yuan": the sign alone comes out as "yen"
 tts(text,slow){return new Promise(res=>{try{const u=new SpeechSynthesisUtterance(String(text).replace(/¥(\d+)/g,'$1 yuan'));u.lang='en-US';u.rate=slow?.6:.85;
   const v=speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang)&&v.localService)||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;
   let done=false;const end=()=>{if(!done){done=true;res()}};u.onend=u.onerror=end;setTimeout(end,1500+text.length*120);speechSynthesis.speak(u)}catch(e){res()}})},
 // Her own name can't be recorded: "Good morning, Mei!" is said as "Good morning!" in the recorded voice, never whole in the robot voice (the screen keeps the name).
 noName(text){const n=window.ET&&ET.S&&(ET.S()||{}).name;return n?String(text).split(', '+n).join(''):text},
 // The same for her own money, which is a new number every day: "Rent: ¥300 on day 10. You have ¥495." is said without the second sentence.
 noMoney(text){return String(text).replace(/\s*\b(You have|There is) (¥\d+|\d+ coins?)( left)?\./g,'').replace(/, but you have (¥\d+|\d+ coins?)\./,'.').trim()},
 // Says one line. voice is a key from the voice manifest ("nar", "ben", ...). Resolves when it ends.
 say(text,voice,slow){if(Snd.muted||TEST||!text)return Promise.resolve();Snd.stop();
  // a microphone held open between tries turns the speaker down: let it go before the game speaks (speech/mic.js)
  try{if(window.SpeechMic&&SpeechMic.release)SpeechMic.release()}catch(e){}
  const M=window.VOICE_MANIFEST||{};
  // Snd.voice = the shopkeeper she is with: plain words are said in that voice when a recording exists.
  const file=t=>((!voice||voice==='nar')&&Snd.voice&&M[Snd.voice+'|'+t])||M[(voice||'nar')+'|'+t]||M['nar|'+t];
  const f=file(text)||file(Snd.noName(text))||file(Snd.noMoney(text));
  if(!f)return Snd.tts(text,slow);
  return new Promise(res=>{const a=Snd.el||new Audio();a.onended=a.onerror=null;a.src='audio/voice/'+f;cur=a;a.playbackRate=slow?.7:1;let done=false;const end=()=>{if(!done){done=true;res()}};
   a.onended=end;a.onerror=()=>{Snd.tts(text,slow).then(end)};setTimeout(end,8000);a.play().catch(()=>end())})},
 // Phones: sound only starts after a tap. On that tap one audio element is played silently and then reused for every line,
 // and the beep and speech engines are woken (ui/parts/touch.js calls this on every lifted finger).
 unlock(){if(TEST)return;try{if(!Snd.el){Snd.el=new Audio();Snd.el.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';const p=Snd.el.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}
  try{if(!Snd._tts&&window.speechSynthesis){Snd._tts=1;const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}},
 async seq(texts,voice,slow){let me=Snd.turn;for(const t of texts){if(me!==Snd.turn)return;const p=Snd.say(t,voice,slow);me=Snd.turn;await p;if(!TEST)await new Promise(r=>setTimeout(r,180))}},
 beep(kind){if(Snd.muted||TEST)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
   const notes={ok:[660,880],no:[220,180],star:[660,880,1100],tap:[520]}[kind]||[440];
   notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(ac.destination);
    const t=ac.currentTime+i*.09;o.start(t);g.gain.setValueAtTime(.05,t);g.gain.linearRampToValueAtTime(0,t+.085);o.stop(t+.09)})}catch(e){}}
};
window.Snd=Snd;window.TEST=TEST;
})();

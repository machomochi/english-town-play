/* AI conversation behind a provider switch. Works with any OpenAI-compatible chat endpoint
   (DeepSeek and Qwen both are). If it is off, offline, slow or fails, the game uses its built-in replies. */
(function(){
const KEY='englishtown.ai';
const AI={
 load(){try{return Object.assign({provider:'off',baseUrl:'',model:'',key:''},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{provider:'off',baseUrl:'',model:'',key:''}}},
 save(s){localStorage.setItem(KEY,JSON.stringify(s))},
 // The key is only ever sent over https (or to a model running on this laptop).
 safeUrl(u){return typeof u==='string'&&/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$))/i.test(u.trim())},
 on(){const s=AI.load();return s.provider!=='off'&&AI.safeUrl(s.baseUrl)&&typeof s.key==='string'&&!!s.key&&navigator.onLine!==false},
 // Only short, plain English lines reach the screen. Anything else (Chinese, other scripts, markup, a long speech) is
 // dropped, and the game uses its built-in line instead.
 clean(t){if(typeof t!=='string')return null;t=t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)[0]||'';
  t=t.replace(/[*_`#]/g,'').replace(/^["'\u201c\u2018]+|["'\u201d\u2019]+$/g,'').trim();
  if(!t||t.length>60||t.split(/\s+/).length>10)return null;
  if(/[^\x20-\x7E\u2018\u2019\u201c\u201d\u00e9\u2026]/.test(t)||/[<>{}\\]/.test(t))return null;return t},
 async chat(messages,maxTokens){const s=AI.load();if(!AI.on())return null;
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),CONFIG.aiTimeoutMs||8000);
  try{const r=await fetch(s.baseUrl.replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal:ctl.signal,
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.key},
    body:JSON.stringify({model:s.model,messages,max_tokens:maxTokens||40,temperature:.6,stream:false})});
   if(!r.ok){AI.lastError='HTTP '+r.status;return null}
   const j=await r.json();const t=j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;
   AI.lastError='';return AI.clean(t)}
  catch(e){AI.lastError=e.name==='AbortError'?'Timed out':String(e.message||e);return null}
  finally{clearTimeout(timer)}},
 // One in-character reply. knownWords keeps the model inside her vocabulary.
 reply(shop,history,knownWords,nextTask){
  const sys='You are '+shop.npc+', who works at the '+shop.name.toLowerCase()+' in a game that teaches English to an adult absolute beginner. '+
   'Rules: reply in English only, never Chinese. One short line of at most 6 words. Use only very simple words, mostly from this list: '+knownWords.join(', ')+
   ', hello, okay, good, here, this. Be warm. If she writes Chinese or is not clear, say "Sorry?" and offer two simple words to choose from. '+
   (nextTask?'Now lead her to do this: '+nextTask.label+'. For example she could say: "'+nextTask.hint+'".':'She has finished. Say goodbye.');
  return AI.chat([{role:'system',content:sys}].concat(history.slice(-8)),40)},
 async test(){const s=AI.load();if(s.provider!=='off'&&s.baseUrl&&!AI.safeUrl(s.baseUrl))return 'Failed: the address must start with https://';
  const t=await AI.chat([{role:'user',content:'Say only the word: hello'}],10);return t?('OK: '+t):('Failed: '+(AI.lastError||'not set up'))}
};
window.AI=AI;
})();

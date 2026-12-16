/* EnglishTown: the speech recognizer's background worker (plans/speech-plan.md, step 2). A module worker:
     new Worker('speech/worker.js', { type: 'module' })
   It reads the model files from the game's own folder only (through the 'et-voice' cache, where sw.js keeps the
   voice pack and models forever), never from any other site.

   Messages in:   { cmd: 'load', model: 'moonshine' | 'whisper', threads }      progress, then 'loaded' or 'error'
                  { cmd: 'hear', id, samples (Float32Array, 16 kHz), choices: [..], short }   -> 'heard'
                  { cmd: 'unload' }
                  { cmd: 'have', model }          -> 'have' { model, bytes, total } (how much is downloaded)
   Messages out:  { type: 'progress', loaded, total, file } | { type: 'loaded', model, ms } |
                  { type: 'heard', id, text, textLP, scores, ms } | { type: 'error', id, message } */
import * as E from './engine.js';

const PACK = 'et-voice';
const FILES = {
  moonshine: ['models/moonshine-tiny/encoder_model.onnx', 'models/moonshine-tiny/decoder_model_merged.onnx'],
  whisper: ['models/whisper-tiny.en/tokens.txt', 'models/whisper-tiny.en/encoder.int8.onnx', 'models/whisper-tiny.en/decoder.int8.onnx'],
};
const RUNTIME = 'models/runtime/ort-wasm-simd-threaded.wasm';
// sizes, for the progress bar before the server has said (get-speech.sh, 16 Dec)
const SIZE = {
  'models/moonshine-tiny/encoder_model.onnx': 7937661, 'models/moonshine-tiny/decoder_model_merged.onnx': 20243286,
  'models/whisper-tiny.en/tokens.txt': 835554, 'models/whisper-tiny.en/encoder.int8.onnx': 12937772,
  'models/whisper-tiny.en/decoder.int8.onnx': 30314125, [RUNTIME]: 14848852,
};
const here = p => new URL(p, self.location.href).href.replace(/[?#].*$/, '');

let model = null, name = '', ready = false, set = false;

// one file as bytes: from the cache if it is there, else from the game's own server (and kept in the cache)
async function bytes(p, onBytes) {
  const url = here(p);
  let c = null; try { c = await caches.open(PACK); } catch (e) {}
  const hit = c && await c.match(url);
  if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); onBytes(b.length); return b; }
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) { throw new Error(p + ': ' + r.status); }
  const parts = []; let n = 0;
  if (r.body && r.body.getReader) {
    const rd = r.body.getReader();
    for (;;) { const x = await rd.read(); if (x.done) { break; } parts.push(x.value); n += x.value.length; onBytes(x.value.length); }
  } else { const b = new Uint8Array(await r.arrayBuffer()); parts.push(b); n = b.length; onBytes(n); }
  const all = new Uint8Array(n); let o = 0; for (const x of parts) { all.set(x, o); o += x.length; }
  if (c) { try { await c.put(url, new Response(all, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) {} }
  return all;
}

async function load(m, threads) {
  if (ready && name === m) { postMessage({ type: 'loaded', model: m, ms: 0 }); return; }
  if (model) { await model.unload(); model = null; ready = false; }
  const t0 = performance.now(), list = FILES[m].concat(set ? [] : [RUNTIME]);
  const total = list.reduce((s, p) => s + (SIZE[p] || 0), 0);
  let loaded = 0, last = 0;
  const tick = n => { loaded += n; const t = performance.now(); if (t - last > 120) { last = t; postMessage({ type: 'progress', loaded, total }); } };
  const got = {};
  for (const p of list) { got[p] = await bytes(p, tick); }
  postMessage({ type: 'progress', loaded: total, total });
  if (!set) {
    E.setup({ threads: threads || 1, wasmBinary: got[RUNTIME].buffer, wasmPaths: { mjs: here('lib/ort-wasm-simd-threaded.mjs') } });
    set = true;
  }
  const files = {};
  for (const p of FILES[m]) { const k = p.split('/').pop(); files[k] = /\.txt$/.test(k) ? new TextDecoder().decode(got[p]) : got[p]; }
  model = m === 'moonshine' ? new E.Moonshine() : new E.Whisper();
  await model.load(files);
  name = m; ready = true;
  postMessage({ type: 'loaded', model: m, ms: Math.round(performance.now() - t0) });
}

async function have(m) {
  let c = null; try { c = await caches.open(PACK); } catch (e) {}
  const list = FILES[m].concat([RUNTIME]); let b = 0, total = 0;
  for (const p of list) { total += SIZE[p] || 0; if (c && await c.match(here(p))) { b += SIZE[p] || 0; } }
  postMessage({ type: 'have', model: m, bytes: b, total });
}

self.onmessage = async ev => {
  const d = ev.data || {};
  try {
    if (d.cmd === 'load') { await load(d.model, d.threads); }
    else if (d.cmd === 'have') { await have(d.model); }
    else if (d.cmd === 'unload') { if (model) { await model.unload(); } model = null; ready = false; name = ''; }
    else if (d.cmd === 'hear') {
      if (!ready) { throw new Error('not loaded'); }
      const t0 = performance.now();
      const r = await model.hear(d.samples, d.choices || [], { short: !!d.short });
      r.ms.total = Math.round(performance.now() - t0);
      postMessage(Object.assign({ type: 'heard', id: d.id, model: name }, r));
    }
  } catch (e) {
    postMessage({ type: 'error', id: d.id, message: String(e && e.message || e) });
  }
};

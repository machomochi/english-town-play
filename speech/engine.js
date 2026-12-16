/* EnglishTown: the built-in speech recognizer's engine (plans/speech-plan.md). An ES module, used by speech/worker.js
   (and by a Node check). It never fetches anything itself: the caller hands it the model files as bytes.

   Two models, both 8-bit, both run with onnxruntime-web's plain WASM build on one thread:
     Moonshine tiny (English)  raw 16 kHz samples in; its work grows with the clip length.
     Whisper tiny.en           an 80-band log-mel picture of 30 seconds in (sherpa-onnx export), or a shorter window
                               (`short`), which is faster but may repeat itself when guessing freely.
   For each clip it gives:
     text     its own free guess (greedy decoding), and that guess's log-likelihood (`textLP`);
     scores   for every choice the screen offers, the log-likelihood that this clip says exactly that phrase
              (teacher forcing: one decoder pass per choice, written two ways, best kept). The best choice wins;
              if the free guess is far likelier than the best choice, she probably said something else.
     ms       encoder, free guess and choice scoring, each in milliseconds. */
import * as ort from './lib/ort.wasm.min.mjs';
import llama from './lib/llama-tokenizer.mjs';

export { ort };

export function setup(o) {
  ort.env.wasm.numThreads = o.threads || 1;
  ort.env.wasm.proxy = false;
  if (o.wasmBinary) { ort.env.wasm.wasmBinary = o.wasmBinary; }
  if (o.wasmPaths) { ort.env.wasm.wasmPaths = o.wasmPaths; }
  ort.env.logLevel = 'error';
}

const OPTS = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

// log-softmax of one row of logits, at one token
function logProb(logits, off, V, tok) {
  let max = -Infinity;
  for (let i = 0; i < V; i++) { const v = logits[off + i]; if (v > max) { max = v; } }
  let sum = 0;
  for (let i = 0; i < V; i++) { sum += Math.exp(logits[off + i] - max); }
  return logits[off + tok] - max - Math.log(sum);
}
function argMax(logits, off, V, banned) {
  let best = -Infinity, at = 0;
  for (let i = 0; i < V; i++) { const v = logits[off + i]; if (v > best && !(banned && banned(i))) { best = v; at = i; } }
  return at;
}
// a choice written the way the models write: as given, and with plain end punctuation
// (Daniel's test, 16 Dec: "No, sorry. My hand." is written "No, sorry, my hand." by the models, so also try
// sentence breaks as commas)
function variants(text) {
  const t = String(text).trim().replace(/\s+/g, ' ');
  const end = /\?$/.test(t) ? '?' : '.';
  const joined = t.replace(/[.!?]\s+(\w)/g, (m, c) => ', ' + (c === 'I' ? c : c.toLowerCase())).replace(/[!?.]+$/, '') + end;
  const plain = t.replace(/[!?.]+$/, '').replace(/,/g, '') + end;
  return [t, joined, plain].filter((v, i, a) => a.indexOf(v) === i);
}

/* ---------------- Moonshine tiny ---------------- */
export class Moonshine {
  constructor() { this.L = 6; this.H = 8; this.D = 36; this.V = 0; this.BOS = 1; this.EOS = 2; }
  async load(files) {
    this.enc = await ort.InferenceSession.create(files['encoder_model.onnx'], OPTS);
    this.dec = await ort.InferenceSession.create(files['decoder_model_merged.onnx'], OPTS);
  }
  emptyPast() {
    const p = {};
    for (let i = 0; i < this.L; i++) {
      for (const a of ['decoder', 'encoder']) {
        for (const b of ['key', 'value']) { p[`past_key_values.${i}.${a}.${b}`] = new ort.Tensor('float32', new Float32Array(0), [0, this.H, 1, this.D]); }
      }
    }
    return p;
  }
  async run(ids, hidden, past, cached) {
    const feeds = Object.assign({
      input_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      encoder_hidden_states: hidden,
      use_cache_branch: new ort.Tensor('bool', [cached]),
    }, past);
    return this.dec.run(feeds);
  }
  async hear(audio, choices, o) {
    o = o || {};
    const ms = {}; let t = now();
    const out = await this.enc.run({ input_values: new ort.Tensor('float32', audio, [1, audio.length]) });
    const hidden = out.last_hidden_state; ms.encode = Math.round(now() - t);

    // free guess, greedy, with the cache (as moonshine-js does)
    t = now();
    const maxLen = Math.max(4, Math.trunc(audio.length / 16000 * 6));
    let past = this.emptyPast(), ids = [this.BOS], toks = [], lp = 0;
    for (let i = 0; i < maxLen; i++) {
      const r = await this.run(ids, hidden, past, i > 0);
      const lg = r.logits.data, V = r.logits.dims[2], off = (r.logits.dims[1] - 1) * V;
      this.V = V;
      // never "nothing" as the first word: on Daniel's test (16 Dec) Moonshine sometimes ended at once on clear speech
      const nx = argMax(lg, off, V, i === 0 ? (id => id === this.EOS) : null);
      lp += logProb(lg, off, V, nx);
      if (nx === this.EOS) { break; }
      toks.push(nx); ids = [nx];
      const next = {};
      for (const k of Object.keys(past)) {
        const pk = k.replace('past_key_values', 'present');
        next[k] = (i === 0 || k.includes('.decoder.')) ? r[pk] : past[k];
      }
      past = next;
    }
    const text = llama.decode(toks, false, true).trim();
    ms.guess = Math.round(now() - t);

    // each choice: the whole phrase in one pass, no cache
    t = now();
    const scores = [];
    for (const c of (choices || [])) {
      let best = -Infinity;
      for (const v of variants(c)) {
        const tk = llama.encode(v, false, true);
        const r = await this.run([this.BOS].concat(tk), hidden, this.emptyPast(), false);
        const lg = r.logits.data, V = r.logits.dims[2], seq = tk.concat([this.EOS]);
        let s = 0; for (let j = 0; j < seq.length; j++) { s += logProb(lg, j * V, V, seq[j]); }
        if (s > best) { best = s; }
      }
      scores.push(best);
    }
    ms.choices = Math.round(now() - t);
    return { text, textLP: lp, scores, ms };
  }
  async unload() { try { await this.enc.release(); await this.dec.release(); } catch (e) {} this.enc = this.dec = null; }
}

/* ---------------- Whisper tiny.en (sherpa-onnx export) ---------------- */
// Whisper's 80 mel bands (librosa's "slaney" mel scale and area normalisation), for n_fft 400 at 16 kHz
function melFilters() {
  const sr = 16000, nfft = 400, nm = 80, nb = nfft / 2 + 1;
  const hz2mel = f => f < 1000 ? f / (200 / 3) : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27);
  const mel2hz = m => m < 15 ? m * 200 / 3 : 1000 * Math.exp((Math.log(6.4) / 27) * (m - 15));
  const top = hz2mel(sr / 2), pts = [];
  for (let i = 0; i < nm + 2; i++) { pts.push(mel2hz(top * i / (nm + 1))); }
  const W = new Float32Array(nm * nb);
  for (let m = 0; m < nm; m++) {
    const lo = pts[m], c = pts[m + 1], hi = pts[m + 2], norm = 2 / (hi - lo);
    for (let k = 0; k < nb; k++) {
      const f = k * sr / nfft, w = Math.max(0, Math.min((f - lo) / (c - lo), (hi - f) / (hi - c)));
      W[m * nb + k] = w * norm;
    }
  }
  return W;
}
let MEL = null, COS = null, SIN = null, HANN = null;
function tables() {
  if (MEL) { return; }
  MEL = melFilters(); COS = new Float32Array(400 * 201); SIN = new Float32Array(400 * 201); HANN = new Float32Array(400);
  for (let n = 0; n < 400; n++) { HANN[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / 400); }
  for (let k = 0; k < 201; k++) { for (let n = 0; n < 400; n++) { COS[k * 400 + n] = Math.cos(2 * Math.PI * k * n / 400); SIN[k * 400 + n] = Math.sin(2 * Math.PI * k * n / 400); } }
}
// log-mel picture [80 x frames], as Whisper's own code makes it. Frames past the end of the clip are silence,
// so they are filled in without any arithmetic: that keeps a 2 second clip cheap even in a 30 second window.
export function logMel(audio, frames) {
  tables();
  const N = audio.length, out = new Float32Array(80 * frames), frame = new Float32Array(400), pw = new Float32Array(201);
  const at = i => { if (i < 0) { i = -i; } return i < N ? audio[i] : 0; };   // reflect at the start, zeros after the end
  const live = Math.min(frames, Math.ceil((N + 200) / 160) + 1);
  let max = -Infinity;
  for (let f = 0; f < frames; f++) {
    if (f < live) {
      const s = f * 160 - 200;
      for (let n = 0; n < 400; n++) { frame[n] = at(s + n) * HANN[n]; }
      for (let k = 0; k < 201; k++) {
        let re = 0, im = 0; const o = k * 400;
        for (let n = 0; n < 400; n++) { re += frame[n] * COS[o + n]; im -= frame[n] * SIN[o + n]; }
        pw[k] = re * re + im * im;
      }
      for (let m = 0; m < 80; m++) {
        let v = 0; const o = m * 201;
        for (let k = 0; k < 201; k++) { v += MEL[o + k] * pw[k]; }
        v = Math.log10(Math.max(v, 1e-10)); out[m * frames + f] = v; if (v > max) { max = v; }
      }
    } else {
      for (let m = 0; m < 80; m++) { out[m * frames + f] = -10; }
      if (-10 > max) { max = -10; }
    }
  }
  const floor = max - 8;
  for (let i = 0; i < out.length; i++) { out[i] = (Math.max(out[i], floor) + 4) / 4; }
  return out;
}

// Whisper's English word pieces (GPT-2's byte-level BPE): tokens.txt lists each piece's bytes and id, and in this
// scheme the id is also the merge rank, so encoding needs nothing else.
class Gpt2 {
  constructor(txt) {
    this.ids = new Map(); this.bytes = [];
    for (const line of txt.split('\n')) {
      const sp = line.trim().split(' '); if (sp.length !== 2) { continue; }
      const b = atob(sp[0]), id = +sp[1]; this.ids.set(b, id); this.bytes[id] = b;
    }
    this.re = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
    this.utf8 = new TextEncoder(); this.dec = new TextDecoder();
  }
  encode(text) {
    const out = [];
    for (const m of String(text).matchAll(this.re)) {
      let parts = Array.from(this.utf8.encode(m[0]), b => String.fromCharCode(b));
      while (parts.length > 1) {
        let best = Infinity, at = -1;
        for (let i = 0; i < parts.length - 1; i++) { const r = this.ids.get(parts[i] + parts[i + 1]); if (r !== undefined && r < best) { best = r; at = i; } }
        if (at < 0) { break; }
        parts.splice(at, 2, parts[at] + parts[at + 1]);
      }
      for (const p of parts) { const id = this.ids.get(p); if (id !== undefined) { out.push(id); } }
    }
    return out;
  }
  decode(ids) {
    const s = ids.filter(i => i < 50256).map(i => this.bytes[i] || '').join('');
    return this.dec.decode(Uint8Array.from(s, c => c.charCodeAt(0)));
  }
}

export class Whisper {
  constructor() { this.SOT = [50257, 50362]; this.EOT = 50256; this.L = 4; this.S = 384; this.CTX = 448; }
  async load(files) {
    this.tok = new Gpt2(files['tokens.txt']);
    this.enc = await ort.InferenceSession.create(files['encoder.int8.onnx'], OPTS);
    this.dec = await ort.InferenceSession.create(files['decoder.int8.onnx'], OPTS);
  }
  zeros() { return new ort.Tensor('float32', new Float32Array(this.L * this.CTX * this.S), [this.L, 1, this.CTX, this.S]); }
  async step(tokens, ck, cv, sk, sv, offset) {
    return this.dec.run({
      tokens: new ort.Tensor('int64', BigInt64Array.from(tokens.map(BigInt)), [1, tokens.length]),
      in_n_layer_self_k_cache: sk, in_n_layer_self_v_cache: sv, n_layer_cross_k: ck, n_layer_cross_v: cv,
      offset: new ort.Tensor('int64', BigInt64Array.from([BigInt(offset)]), [1]),
    });
  }
  async hear(audio, choices, o) {
    o = o || {};
    const ms = {}; let t = now();
    // the full 30 s window, or (short) the clip plus half a second, in whole pairs of frames
    const frames = o.short ? Math.min(3000, 2 * Math.ceil((audio.length / 160 + 50) / 2)) : 3000;
    const mel = logMel(audio, frames); ms.mel = Math.round(now() - t);
    t = now();
    const e = await this.enc.run({ mel: new ort.Tensor('float32', mel, [1, 80, frames]) });
    const ck = e.n_layer_cross_k, cv = e.n_layer_cross_v; ms.encode = Math.round(now() - t);

    // free guess, greedy with the self-attention cache; no special tokens, and not "nothing" at the start
    t = now();
    const maxLen = o.short ? Math.max(6, Math.ceil(audio.length / 16000 * 5) + 3) : 60;
    let sk = this.zeros(), sv = this.zeros(), toks = this.SOT.slice(), offset = 0, out = [], lp = 0;
    for (let i = 0; i < maxLen; i++) {
      const r = await this.step(toks, ck, cv, sk, sv, offset);
      offset += toks.length; sk = r.out_n_layer_self_k_cache; sv = r.out_n_layer_self_v_cache;
      const lg = r.logits.data, V = r.logits.dims[2], off = (r.logits.dims[1] - 1) * V;
      const nx = argMax(lg, off, V, id => id > this.EOT || (i === 0 && (id === this.EOT || id === 220)));
      lp += logProb(lg, off, V, nx);
      if (nx === this.EOT) { break; }
      out.push(nx); toks = [nx];
    }
    const text = this.tok.decode(out).trim();
    ms.guess = Math.round(now() - t);

    t = now();
    const scores = [];
    for (const c of (choices || [])) {
      let best = -Infinity;
      for (const v of variants(c)) {
        const tk = this.tok.encode(' ' + v);
        const r = await this.step(this.SOT.concat(tk), ck, cv, this.zeros(), this.zeros(), 0);
        const lg = r.logits.data, V = r.logits.dims[2], seq = tk.concat([this.EOT]), base = this.SOT.length - 1;
        let s = 0; for (let j = 0; j < seq.length; j++) { s += logProb(lg, (base + j) * V, V, seq[j]); }
        if (s > best) { best = s; }
      }
      scores.push(best);
    }
    ms.choices = Math.round(now() - t);
    return { text, textLP: lp, scores, ms };
  }
  async unload() { try { await this.enc.release(); await this.dec.release(); } catch (e) {} this.enc = this.dec = null; }
}

// which choice it heard: the likeliest one, unless the free guess is far likelier than every choice
// sim(a, b) -> 0..1, how alike its free guess and a choice read (the page passes Hear.sim); when they read alike,
// a large margin is only punctuation or a name ("Hello, man." for "Hello, May!"), not a different answer
export function pick(r, choices, sim, gap) {
  let at = -1, best = -Infinity;
  r.scores.forEach((s, i) => { if (s > best) { best = s; at = i; } });
  const margin = r.textLP - best;   // > 0: its own guess beats every choice by this much (natural log units)
  const alike = at >= 0 && sim ? sim(r.text, choices[at]) : 0;
  return { at, margin, alike, refused: at < 0 || (margin > (gap == null ? 4 : gap) && alike < 0.65) };
}

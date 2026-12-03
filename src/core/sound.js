// Greek site sound. Everything is synthesized with Web Audio: no audio files.
// Picks (Nov 26): hover = pebble tick, press = marble tap, pull = inhale then a bell,
// crinkle = a sheet of paper scrunched (a project page's left navigator moving a step),
// room = "Lyre in the hall" loop. Silent (fahmi, Nov 26): the page's appearance, the text,
// the scroll burn and a project opening.
// Browsers only allow sound after a click, tap or key press (scrolling does not count),
// so the engine wakes on the first gesture. wake() tries once at the reveal's start to start
// the room loop, and stays silent where the browser blocks it.
// The sound icon turns only the room loop on and off; every other sound always plays.

// (fahmi, Dec 2: room sound off for now) false: the room loop never plays, its samples are not made
// and its icon is not shown; every other sound is as before. Back: true.
const ROOM_LOOP = false;

const KEY = 'greek-room-loop'; // 'off' when the visitor turned the loop off
const MASTER = 0.7;

let ctx = null, master = null, LG = null, R = {}, NB = {}, BUF = {};
let loopOff = false, loopRig = null;
let lastHover = 0, lastCrinkle = 0, loopStartedAt = -1e9;
const listeners = new Set();
try { loopOff = localStorage.getItem(KEY) === 'off'; } catch (e) {}

/* ---------- context ---------- */
function build(c) {
  ctx = c; BUF = {};
  master = ctx.createGain(); master.gain.value = MASTER;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.2;
  master.connect(comp); comp.connect(ctx.destination);
  NB.white = makeNoise('white', 2); NB.pink = makeNoise('pink', 2); NB.brown = makeNoise('brown', 2);
  R.room = makeVerb(0.7, 3.2, master); R.hall = makeVerb(2.4, 2.2, master);
  LG = ctx.createGain(); LG.gain.value = 1; LG.connect(master);
  if (ROOM_LOOP) R.loop = makeVerb(3.4, 2.0, LG);
}
const AC = () => window.AudioContext || window.webkitAudioContext;
const ready = () => !!ctx && ctx.state === 'running';

// first click / tap / key: create (or resume) the context, then start the room loop
function unlock() {
  const C = AC(); if (!C) return;
  if (!ctx) { try { build(new C()); } catch (e) { return; } }
  const go = () => { if (ctx.state === 'running') { detach(); startLoop(); } };
  if (ctx.state !== 'running') ctx.resume().then(go, () => {}); else go();
}
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'];
function attach() { GESTURES.forEach(t => window.addEventListener(t, unlock, { capture: true, passive: true })); }
function detach() { GESTURES.forEach(t => window.removeEventListener(t, unlock, { capture: true })); }
attach();

// a hidden tab fades the loop out and sleeps; it fades back in when the tab returns
// (fahmi, Nov 26: the room loop keeps playing in a hidden tab or window; only a context a browser suspended by itself
// is resumed when the page is seen again)
document.addEventListener('visibilitychange', () => {
  if (ctx && !document.hidden && ctx.state === 'suspended') ctx.resume().catch(() => {});
});

/* ---------- building blocks ---------- */
// The noise and reverb samples are made ahead in idle time after the page loads (a few ms a slice,
// no AudioContext needed), so the first click only wraps them in buffers. A click that comes earlier
// finishes the rest right then, the same as before. The same generators make the samples either way.
function* noiseGen(kind, d) {
  const len = d.length;
  let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w * 0.5;
    else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else {
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    if ((i & 4095) === 4095) yield;
  }
}
function* verbGen(decay, chans) {
  for (const d of chans) {
    const len = d.length;
    for (let i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); if ((i & 4095) === 4095) yield; }
  }
}
const PRE_SR = 48000; // the usual output rate; a context at another rate makes its samples at the click, as before
const PRE = new Map();
function job(key, chans, len, mk) {
  const data = Array.from({ length: chans }, () => new Float32Array(len));
  return { len, data, gen: mk(data) };
}
const JOBS = [
  ['nwhite2', 1, 2, d => noiseGen('white', d[0])], ['npink2', 1, 2, d => noiseGen('pink', d[0])], ['nbrown2', 1, 2, d => noiseGen('brown', d[0])],
  ['v0.7', 2, 0.7, d => verbGen(3.2, d)], ['v2.4', 2, 2.4, d => verbGen(2.2, d)], ['v3.4', 2, 3.4, d => verbGen(2.0, d)],
  ['npink13.7', 1, 13.7, d => noiseGen('pink', d[0])]
];
// the samples for key: the idle-made ones (finished now if still part done), or made fresh
function samples(key, chans, len, mk) {
  let j = PRE.get(key); PRE.delete(key);
  if (!j || j.len !== len) j = job(key, chans, len, mk);
  while (!j.gen.next().done);
  return j.data;
}
function idleMake() {
  if (ctx) return;
  JOBS.filter(([key]) => ROOM_LOOP || (key !== 'v3.4' && key !== 'npink13.7')).forEach(([key, chans, sec, mk]) => PRE.set(key, job(key, chans, Math.floor(PRE_SR * sec), mk)));
  const queue = [...PRE.values()];
  const ric = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 4 }), 30));
  const step = dl => {
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < 4 && dl.timeRemaining() > 1) {
      if (queue[0].gen.next().done) queue.shift();
    }
    if (queue.length && !ctx) ric(step);
  };
  ric(step);
}
if (document.readyState === 'complete') idleMake(); else window.addEventListener('load', idleMake, { once: true });

function makeNoise(kind, sec) {
  const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, len, ctx.sampleRate);
  b.copyToChannel(samples('n' + kind + sec, 1, len, d => noiseGen(kind, d[0]))[0], 0);
  return b;
}
function makeVerb(sec, decay, dest) {
  const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
  samples('v' + sec, 2, len, d => verbGen(decay, d)).forEach((d, c) => b.copyToChannel(d, c));
  const conv = ctx.createConvolver(); conv.buffer = b;
  const out = ctx.createGain(); out.gain.value = 0.9;
  conv.connect(out); out.connect(dest);
  return conv;
}
const cached = (key, make) => BUF[key] || (BUF[key] = make());
const rnd = (a, b) => a + Math.random() * (b - a);
const amp = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
function filt(type, f, q) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
function bus(pan = 0, wet = 0.15, verb = 'room') {
  const g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master);
  if (wet > 0) { const s = amp(wet); g.connect(s); s.connect(R[verb]); }
  return g;
}
function shape(p, t, a, peak, d) {
  p.setValueAtTime(0.0001, t);
  p.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
  p.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function src(kind) { const s = ctx.createBufferSource(); s.buffer = NB[kind]; s.loop = true; return s; }
function noise(t, o) {
  const s = src(o.kind || 'white');
  const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q == null ? 1 : o.q;
  f.frequency.setValueAtTime(o.f || 1000, t);
  if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + (o.fTime || 0.5));
  const a = o.a || 0.005, d = o.d || 0.1;
  const g = ctx.createGain(); shape(g.gain, t, a, o.gain || 0.2, d);
  s.connect(f); f.connect(g); g.connect(o.out);
  s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05);
}
function tone(t, o) {
  const osc = ctx.createOscillator(); osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(o.f, t);
  if (o.fTo) osc.frequency.exponentialRampToValueAtTime(o.fTo, t + (o.glide || 0.1));
  const a = o.a || 0.003, d = o.d || 0.2;
  const g = ctx.createGain(); shape(g.gain, t, a, o.gain || 0.2, d);
  osc.connect(g); g.connect(o.out); osc.start(t); osc.stop(t + a + d + 0.05);
}
function modal(t, base, ratios, decays, amps, gain, out) {
  ratios.forEach((r, i) => tone(t, { f: base * r, a: 0.001, d: decays[i], gain: gain * amps[i], out }));
}
function bowl(t, f, gain, out) {
  const P = [1, 2.76, 5.4, 8.93], D = [2.8, 1.7, 1.0, 0.6], A = [1, 0.45, 0.22, 0.1];
  P.forEach((p, i) => tone(t, { f: f * p, a: 0.004, d: D[i], gain: gain * A[i], out }));
  tone(t, { f: f * 1.004, a: 0.004, d: 2.6, gain: gain * 0.6, out });
}
const marble = (t, base, gain, out) => modal(t, base, [1, 2.32, 4.25, 6.63], [0.16, 0.08, 0.05, 0.03], [1, 0.5, 0.3, 0.15], gain, out);

// the Dorian octave of ancient Greece (E to E on the white keys), Pythagorean tuning
const DORIAN = [1, 256 / 243, 32 / 27, 4 / 3, 3 / 2, 128 / 81, 16 / 9];
const dor = step => 164.81 * DORIAN[((step % 7) + 7) % 7] * Math.pow(2, Math.floor(step / 7));
// a plucked gut string (Karplus-Strong), rendered once per pitch, tuned exactly by playback rate
function pluck(f) {
  return cached('p' + f.toFixed(2), () => {
    const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / f + 0.5)), len = Math.floor(sr * 2.6);
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), line = new Float32Array(N);
    let p = 0, mean = 0;
    for (let i = 0; i < N; i++) { p += 0.5 * ((Math.random() * 2 - 1) - p); line[i] = p; mean += p; }
    mean /= N; for (let i = 0; i < N; i++) line[i] -= mean;
    const S = Math.pow(10, -3 / (f * 2.2));
    for (let i = 0, k = 0; i < len; i++) {
      const n = k + 1 === N ? 0 : k + 1, y = line[k];
      d[i] = y; line[k] = S * 0.5 * (y + line[n]); k = n;
    }
    let pk = 1e-6; for (let i = 0; i < N * 6 && i < len; i++) pk = Math.max(pk, Math.abs(d[i]));
    const fl = Math.floor(sr * 0.2);
    for (let i = 0; i < len; i++) d[i] = d[i] / pk * Math.min(1, (len - 1 - i) / fl);
    return { buf, rate: f * (N - 0.5) / sr };
  });
}
function lyreString(t, f, gain, pan, wet, dest) {
  const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 230; body.Q.value = 1.2; body.gain.value = 4;
  const soft = filt('lowpass', 3400, 0.6);
  body.connect(soft); soft.connect(dest || bus(pan, wet, 'hall'));
  const { buf, rate } = pluck(f);
  const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
  const g = amp(gain); s.connect(g); g.connect(body); s.start(t);
  noise(t, { type: 'bandpass', f: Math.min(5000, f * 8), q: 2.5, a: 0.001, d: 0.014, gain: gain * 0.18, out: body });
}

// Match: tuned to the bencho crinkle. Thirteen crackles in four bunches at the measured moments and levels,
// each bunch with its own brightness, filtered inside the buffer, played completely dry.
const CR_HITS = [[[0.5, 0], [2, -1.7], [5, -9.2]], [[35, -2.3], [38, -13.8], [39.5, -19.6]],
                 [[61.5, -3.3], [63.5, -12.1], [66, -19.7]], [[91, -16.5], [92.5, -1.7], [96, -9.9], [100, -18.5]]];
const CRM = {"f": 3915.4, "r": 0.6668, "qa": 1.27, "qb": 0.9315, "tone": [1, 0.7623, 1.3695, 0.8331], "norm": [1.0, 1.1292, 0.879, 1.0843], "fh": 450, "flp": 13147, "floor": 0.14741, "tau1": [0.25, 0.4], "tau2": [3.0, 4.0], "tail": 0.1, "lvj": 1.5, "onj": 1.5, "gain": 0.33};
function crCoef(kind, f, q, sr) {
  const w = 2 * Math.PI * f / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * q);
  const b = kind === 'bp' ? [al, 0, -al] : kind === 'hp' ? [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2] : [(1 - cw) / 2, 1 - cw, (1 - cw) / 2];
  const a0 = 1 + al;
  return [b[0] / a0, b[1] / a0, b[2] / a0, -2 * cw / a0, (1 - al) / a0];
}
function crBiq(x, c) {
  const [b0, b1, b2, a1, a2] = c, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
  return y;
}
function matchBuffer(c) {
  const sr = c.sampleRate, L = Math.floor(sr * 0.13), buf = c.createBuffer(1, L, sr), out = buf.getChannelData(0);
  const segL = Math.floor(sr * 0.020), fade = Math.floor(sr * 0.004);
  CR_HITS.forEach((hits, k) => {
    const seg = new Float32Array(segL), t0 = hits[0][0], cl = rnd(-CRM.lvj, CRM.lvj);
    hits.forEach(([ms, db]) => {
      const at = Math.max(0, Math.round((ms - t0 + rnd(-0.25, 0.25)) * sr / 1000));
      const a = Math.pow(10, (db + cl + rnd(-1, 1)) / 20) * (Math.random() < 0.5 ? -1 : 1);
      const t1 = sr * rnd(CRM.tau1[0], CRM.tau1[1]) / 1000, t2 = sr * rnd(CRM.tau2[0], CRM.tau2[1]) / 1000;
      const n = Math.min(segL - at, Math.floor(t2 * 9));
      for (let j = 0; j < n; j++) seg[at + j] += a * (Math.random() * 2 - 1) * (Math.exp(-j / t1) + CRM.tail * Math.exp(-j / t2));
    });
    const f = CRM.f * CRM.tone[k] * rnd(0.94, 1.06);
    const y = crBiq(crBiq(seg, crCoef('bp', f, CRM.qa, sr)), crCoef('bp', f * CRM.r, CRM.qb, sr));
    const fl = crBiq(crBiq(seg, crCoef('hp', CRM.fh, 0.7071, sr)), crCoef('lp', CRM.flp, 0.7071, sr));
    const st = Math.max(0, Math.round((t0 - 0.5 + (k ? rnd(-CRM.onj, CRM.onj) : 0)) * sr / 1000));
    for (let i = 0; i < segL && st + i < L; i++) {
      let v = y[i] * CRM.norm[k] + fl[i] * CRM.floor;
      if (i >= segL - fade) v *= 1 - (i - (segL - fade)) / (fade - 1);
      out[st + i] += v;
    }
  });
  let pk = 1e-9; for (let i = 0; i < L; i++) pk = Math.max(pk, Math.abs(out[i]));
  for (let i = 0; i < L; i++) out[i] /= pk;
  return buf;
}
function playCrinkle(t) {
  const s = ctx.createBufferSource(); s.buffer = matchBuffer(ctx);
  const g = ctx.createGain(); g.gain.value = CRM.gain;
  s.connect(g); g.connect(bus(0, 0)); s.start(t);
}

/* ---------- the picked sounds ---------- */
const SND = {
  hover(t) { // Quarry: pebble tick
    const out = bus(rnd(-0.2, 0.2), 0.15, 'room');
    noise(t, { type: 'bandpass', f: rnd(3400, 4200), q: 9, a: 0.001, d: 0.022, gain: 0.16, out });
    noise(t + 0.045, { type: 'bandpass', f: rnd(2700, 3300), q: 9, a: 0.001, d: 0.02, gain: 0.08, out });
  },
  press(t) { // Quarry: marble tap
    const out = bus(0, 0.18, 'room');
    marble(t, 980, 0.2, out);
    noise(t, { type: 'highpass', f: 4500, q: 0.7, a: 0.0005, d: 0.004, gain: 0.22, out });
    tone(t, { f: 150, fTo: 110, glide: 0.05, a: 0.002, d: 0.05, gain: 0.18, out });
  }
};

/* ---------- pull: an inhale that follows the circle, then a bell ---------- */
function breathPull() {
  const t = ctx.currentTime, out = bus(0, 0.45, 'hall');
  const s = src('pink'), f = filt('bandpass', 450, 1.1), g = amp(0.0001);
  const o = ctx.createOscillator(); o.frequency.value = 220; const og = amp(0.0001);
  s.connect(f); f.connect(g); g.connect(out); o.connect(og); og.connect(out);
  s.start(t, Math.random()); o.start(t);
  let done = false;
  const stopAt = at => { try { s.stop(at); } catch (e) {} try { o.stop(at); } catch (e) {} };
  return {
    set(v) {
      if (done) return; const n = ctx.currentTime;
      f.frequency.setTargetAtTime(450 + 1400 * v, n, 0.06); g.gain.setTargetAtTime(0.04 + 0.3 * v, n, 0.06);
      o.frequency.setTargetAtTime(220 + 110 * v, n, 0.08); og.gain.setTargetAtTime(0.01 + 0.05 * v, n, 0.08);
    },
    release() { if (done) return; done = true; const n = ctx.currentTime; g.gain.setTargetAtTime(0.0001, n, 0.12); og.gain.setTargetAtTime(0.0001, n, 0.1); stopAt(n + 0.9); },
    complete() {
      if (done) return; done = true; const n = ctx.currentTime;
      g.gain.setTargetAtTime(0.0001, n, 0.05); og.gain.setTargetAtTime(0.0001, n, 0.05); stopAt(n + 0.5);
      bowl(n + 0.03, 440, 0.16, bus(0, 0.5, 'hall'));
    }
  };
}
const NO_PULL = { set() {}, release() {}, complete() {} };

/* ---------- room: "Lyre in the hall", made live so it never repeats ---------- */
function rig(fadeIn) {
  const t = ctx.currentTime, fd = amp(0), fw = amp(0), nodes = [];
  let alive = true, timers = [];
  fd.connect(LG); fw.connect(R.loop);
  [fd, fw].forEach(g => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + fadeIn); });
  return {
    bus(pan = 0, wet = 0.6) {
      const g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan;
      g.connect(p); p.connect(fd);
      if (wet > 0) { const w = amp(wet); g.connect(w); w.connect(fw); }
      return g;
    },
    own(n) { nodes.push(n); return n; },
    later(fn, ms) { const id = setTimeout(() => { timers = timers.filter(x => x !== id); if (alive) fn(); }, ms); timers.push(id); },
    stop(fadeOut = 1.2) {
      if (!alive) return; alive = false; timers.forEach(clearTimeout); timers = [];
      const n = ctx.currentTime;
      [fd, fw].forEach(g => { g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + fadeOut); });
      nodes.forEach(x => { try { x.stop(n + fadeOut + 0.1); } catch (e) {} });
      setTimeout(() => { try { fd.disconnect(); fw.disconnect(); } catch (e) {} }, (fadeOut + 5) * 1000);
    }
  };
}
function lsrc(kind) { const s = ctx.createBufferSource(); s.buffer = cached('L' + kind, () => makeNoise(kind, 13.7)); s.loop = true; return s; }
function lyreHall(r) {
  const t = ctx.currentTime;
  // slow breathing air in a big stone room; two unrelated slow cycles so it never pulses in step
  const level = 0.2;
  const a = r.own(lsrc('pink')), fa = filt('bandpass', 360, 0.7), ga = amp(level);
  a.connect(fa); fa.connect(ga); ga.connect(r.bus(-0.25, 0.7));
  const b = r.own(lsrc('pink')), fb = filt('bandpass', 1100, 0.9), gb = amp(level * 0.25);
  b.connect(fb); fb.connect(gb); gb.connect(r.bus(0.3, 0.8));
  const lfo = (period, depth, param) => { const o = r.own(ctx.createOscillator()); o.frequency.value = 1 / period; const g = amp(depth); o.connect(g); g.connect(param); o.start(t); };
  lfo(9.3, level * 0.45, ga.gain); lfo(13.1, level * 0.12, gb.gain); lfo(17, 90, fa.frequency); lfo(23, 220, fb.frequency);
  a.start(t, Math.random() * 12); b.start(t, Math.random() * 12);
  // a very low hum far away, on E with its fifth
  const lp = filt('lowpass', 240, 0.7), hg = amp(0.007); lp.connect(hg); hg.connect(r.bus(0, 0.6));
  [[82.41, 1], [82.62, 0.8], [123.6, 0.35]].forEach(([f, x]) => { const o = r.own(ctx.createOscillator()); o.frequency.value = f; const g = amp(x); o.connect(g); g.connect(lp); o.start(t); });
  lfo(21, 0.007 * 0.4, hg.gain);
  // a lyre string every few seconds, wandering the Dorian scale and leaning home to E, A and B
  // (planned up to 10 s ahead on the audio clock: it keeps time while a hidden tab's timers are slowed)
  let step = 7, at = ctx.currentTime + 1.8;
  const pluckAt = n => {
    const x = Math.random();
    step += x < 0.35 ? -1 : x < 0.7 ? 1 : x < 0.82 ? -2 : x < 0.94 ? 2 : 0;
    if (step < 2 || step > 12) step = [4, 7, 10, 11][Math.floor(Math.random() * 4)];
    const pan = rnd(-0.6, 0.6);
    lyreString(n, dor(step), rnd(0.035, 0.055), 0, 0, r.bus(pan, 0.75));
    if (Math.random() < 0.25) {
      let two = step % 7 === 4 ? step - 4 : step - 3; if (two < 0) two = step + 4;
      lyreString(n + rnd(0.12, 0.3), dor(two), rnd(0.02, 0.032), 0, 0, r.bus(-pan * 0.6, 0.75));
    }
  };
  const fill = () => {
    if (at < ctx.currentTime) at = ctx.currentTime + 0.1;
    while (at < ctx.currentTime + 10) { pluckAt(at); at += rnd(2.6, 6.2); }
    r.later(fill, 2000);
  };
  fill();
}
function startLoop() {
  if (!ROOM_LOOP || loopRig || loopOff || !ready()) return;
  loopRig = rig(3); lyreHall(loopRig); loopStartedAt = performance.now(); notify();
}
function stopLoop() { if (loopRig) { loopRig.stop(0.8); loopRig = null; notify(); } }
function notify() { const on = !!loopRig; listeners.forEach(fn => { try { fn(on); } catch (e) {} }); }

/* ---------- public ---------- */
function play(name) { if (ready()) SND[name](ctx.currentTime + 0.01); }
export const sound = {
  room: ROOM_LOOP,
  // wake: at the reveal's start, tries once to start the engine and the room loop (no sound of its own);
  // silent if the browser blocks it (the first click then starts it)
  wake() {
    if (ctx || !ROOM_LOOP) return;   // (Dec 3: no room loop to start, and making the context took up to 0.3 s at the reveal: the first gesture makes it)
    const C = AC(); if (!C) return;
    let c; try { c = new C(); } catch (e) { return; }
    const start = () => { build(c); detach(); startLoop(); };
    if (c.state === 'running') { start(); return; }
    setTimeout(() => {
      if (ctx) { if (c !== ctx) try { c.close(); } catch (e) {} return; }
      if (c.state === 'running') start(); else try { c.close(); } catch (e) {}
    }, 250);
  },
  hover() { const n = performance.now(); if (n - lastHover < 90) return; lastHover = n; play('hover'); },
  press() { play('press'); },
  crinkle() { const n = performance.now(); if (n - lastCrinkle < 90) return; lastCrinkle = n; if (ready()) playCrinkle(ctx.currentTime + 0.005); },
  pull() { return ready() ? breathPull() : NO_PULL; },
  // the icon: is the room loop playing right now? (false before the first click)
  loopOn: () => !!loopRig,
  onLoopChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  // clicking the icon is itself a gesture: before any sound it starts everything,
  // afterwards it turns only the room loop off or back on (remembered for the next visit)
  toggleLoop() {
    // the same click that woke the engine (pointerdown) must not turn the loop straight off again
    if (loopRig && performance.now() - loopStartedAt < 700) return;
    if (loopRig) {
      loopOff = true; stopLoop();
    } else {
      loopOff = false;
      if (!ready()) unlock(); else startLoop();
    }
    try { localStorage.setItem(KEY, loopOff ? 'off' : 'on'); } catch (e) {}
  }
};

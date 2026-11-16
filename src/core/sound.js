// The home page's appear sound, made here with Web Audio: no audio files, nothing fetched, no UI. Quiet and dry,
// one master gain into a gentle limiter. Nothing here touches the canvas or the layout: the hero only reports two
// moments (the reveal's start, the text's bloom) and the sounds are scheduled on the audio clock.
//
//   stone rise  each of the intro's 11 objects, at its own reveal time (tools/make_reveal_times2.py): grainy noise
//               (brown-ish rumble with white grit, its level wandering in 2-7 ms grains) through a low-pass that
//               opens as it swells (~0.3-0.4 s) and closes as it settles, then a tiny dry settle tick (a few ms of
//               band-passed noise, 2.6-4 kHz). Pitch, filter, level and stereo place differ a little per object.
//   shimmer     the text blooming in: air (white noise, high-passed) through two narrow band-passes gliding up,
//               swelling over 0.45 s and fading over about a second.
//
// Browsers only let audio start after the visitor has clicked or tapped the page. The context is tried once, at
// the reveal's start: if the browser does not let it run, it is closed and the intro plays silently (no error,
// no prompt, no later retry). Once the shimmer is over the context is closed: no audio work at rest.

const VOL = 0.55;                      // master level
const WAIT_RUNNING = 0.25;             // s, how long a new context may take to start before it counts as blocked

// the intro's objects: their reveal starts (s after the reveal's t0; seed 4 of make_reveal_times2.py, 0.12-0.18 s
// apart) and where they sit across the wall (-1 left .. 1 right, from the script's boxes)
export const APPEAR = [
  ['Athena', 0, -0.85], ['olive tree', 0.177, -0.55], ['victor, amphora and Nike', 0.327, 0.85], ['bust', 0.506, -0.5],
  ['warriors', 0.631, -0.45], ['top key band', 0.787, 0.0], ['medallion', 0.93, 0.45], ['pomegranate', 1.098, 0.65],
  ['owl and rock', 1.228, 0.6], ['bottom key band', 1.401, 0.1], ['free words', 1.553, 0.25],
];

function rng(seed) {                   // small deterministic random (mulberry32)
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createSound({ test = false } = {}) {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, bus = null, grain = null, air = null, state = 'idle', closeTimer = 0;
  const stats = { voices: 0, shimmer: 0 };

  function close(why) {
    clearTimeout(closeTimer);
    if (ctx) { ctx.close().catch(() => {}); ctx = null; }
    state = why;
  }

  function build() {
    const sr = ctx.sampleRate, r = rng(7);
    const make = (sec, fill) => { const b = ctx.createBuffer(1, Math.round(sec * sr), sr); fill(b.getChannelData(0)); return b; };
    grain = make(3, (d) => {
      let b = 0, g = 1, left = 0, m = 0;
      for (let i = 0; i < d.length; i++) {
        if (left-- <= 0) { left = Math.round((0.002 + 0.005 * r()) * sr); g = 0.45 + 0.55 * r(); }
        const w = r() * 2 - 1; b = (b + 0.02 * w) / 1.02;
        d[i] = (6 * b + 0.35 * w) * g; m = Math.max(m, Math.abs(d[i]));
      }
      for (let i = 0; i < d.length; i++) d[i] /= m;
    });
    air = make(3, (d) => { for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; });
    const lim = ctx.createDynamicsCompressor();          // a gentle limiter for the stacked objects
    lim.threshold.value = -12; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.25;
    bus = ctx.createGain(); bus.gain.value = VOL;
    bus.connect(lim).connect(ctx.destination);
  }

  const src = (buf, offset, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; s._offset = offset % buf.duration; return s; };
  const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gainN = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const pan = (x) => { if (!ctx.createStereoPanner) return gainN(1); const p = ctx.createStereoPanner(); p.pan.value = x; return p; };
  const play = (s, at, dur) => { s.start(at, s._offset); s.stop(at + dur); };

  function stoneRise(at, k, panX) {
    const r = rng(100 + k);
    const f0 = 230 * (0.85 + 0.35 * r()), rate = 0.88 + 0.24 * r(), peak = 0.2 * (0.8 + 0.3 * r()), swell = 0.32 + 0.1 * r();
    const s = src(grain, 3 * r(), rate), lp = filt('lowpass', f0 * 0.55, 0.8), g = gainN(0), p = pan(panX * 0.6);
    lp.frequency.setValueAtTime(f0 * 0.55, at);
    lp.frequency.exponentialRampToValueAtTime(f0 * 1.9, at + swell);             // opens as it rises
    lp.frequency.exponentialRampToValueAtTime(f0 * 0.8, at + swell + 0.7);       // and closes as it settles
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + swell);
    g.gain.setTargetAtTime(0, at + swell + 0.04, 0.2);
    s.connect(lp).connect(g).connect(p).connect(bus); play(s, at, swell + 1.4);
    const ta = at + swell + 0.06 + 0.04 * r();                                    // the settle tick
    const t = src(air, 3 * r()), bp = filt('bandpass', 2600 + 1400 * r(), 1.3), tg = gainN(0);
    tg.gain.setValueAtTime(0, ta); tg.gain.linearRampToValueAtTime(0.05 + 0.03 * r(), ta + 0.0015);
    tg.gain.exponentialRampToValueAtTime(0.0001, ta + 0.035);
    t.connect(bp).connect(tg).connect(p); play(t, ta, 0.05);
    stats.voices++;
  }

  function shimmer(at) {
    const out = gainN(0), hp = filt('highpass', 4200, 0.6);
    out.gain.setValueAtTime(0, at); out.gain.linearRampToValueAtTime(0.055, at + 0.45); out.gain.setTargetAtTime(0, at + 0.5, 0.32);
    [[5600, -0.3, 0], [7900, 0.3, 0.09]].forEach(([f, x, d], i) => {
      const s = src(air, 1.1 * i + 0.4), b = filt('bandpass', f, 5), p = pan(x);
      b.frequency.setValueAtTime(f, at + d); b.frequency.exponentialRampToValueAtTime(f * 1.18, at + 1.6);
      s.connect(b).connect(p).connect(hp); play(s, at + d, 2.2);
    });
    hp.connect(out).connect(bus);
    stats.shimmer++;
    return at + 2.3;
  }

  function schedule(t0) {                                // the objects, on the audio clock
    const t = ctx.currentTime, lead = t0 - performance.now() / 1000;
    for (let k = 0; k < APPEAR.length; k++) {
      const at = t + lead + APPEAR[k][1];
      if (at >= t - 0.05) stoneRise(Math.max(at, t + 0.005), k, APPEAR[k][2]);  // (one already past is left out)
    }
    closeTimer = setTimeout(() => close('done'), (lead + 8) * 1000);              // in case the text never blooms
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && ctx) close('hidden'); });

  const api = {
    // the reveal starts at t0 (performance.now() / 1000): try the audio once
    introStart(t0) {
      if (state !== 'idle' || !AC || document.hidden) return;
      if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy('audiocontext') === 'disallowed') { state = 'blocked'; return; }
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch { state = 'blocked'; return; }
      state = 'starting';
      const go = () => { if (state !== 'starting' || !ctx || ctx.state !== 'running') return; state = 'playing'; build(); schedule(t0); };
      if (ctx.state === 'running') { go(); return; }
      ctx.onstatechange = go;                            // no resume(): a pending resume would start it on a later click
      setTimeout(() => { if (state === 'starting') close('blocked'); }, WAIT_RUNNING * 1000);
    },
    textReveal() {
      if (state !== 'playing' || !ctx) return;
      const end = shimmer(ctx.currentTime + 0.01);
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => close('done'), (end - ctx.currentTime + 0.3) * 1000);
    },
  };
  if (test) api.state = () => ({ state, ctx: ctx ? ctx.state : 'none', ...stats });
  return api;
}

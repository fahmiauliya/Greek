# Builds src/demo-medallion.js from src/hero-v7.js: a square demo of the hover on the medallion only.
#   - a 1080x1080 window of v7's 4096x2176 maps at 1:1 source pixels (no scaling in the render), centred
#     on the medallion; the page shows it centred and scaled to fit the browser window, on the wall colour
#   - reveal3's hover look: the cursor's light leaves the stone as baked (stoneGain 0); the metal unchanged
#   - the hover works on the medallion disc only (public/demo-medallion/mask.png)
#   - a scripted cursor on a closed, smooth 8 s path, on a fixed 1/60 s clock (the same timeline the
#     video export will use), warmed up for five cycles so the loop is seamless; a small ring cursor on top
# Run: python3 build_demo_medallion_js.py
import pathlib

X0, Y0, SIZE = 2445, 18, 1080           # the window in v7 map px (4096 x 2176)
s = pathlib.Path('src/hero-v7.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7';", "document.title = 'Medallion hover demo';")
rep("  stoneGain: 0.30,         // how much the torch brightens the stone", "  stoneGain: 0.0,          // demo (as reveal3): the cursor's light leaves the stone as baked")
rep("  torchSway: 0.004,        // small wander of the flame (image heights)", "  torchSway: 0.0,          // demo: no wander, so the loop repeats exactly")
rep("  flicker: 0.10,           // flicker strength (share of brightness)", "  flicker: 0.0,            // demo: steady light, so the loop repeats exactly")
rep("const MANUAL = params.has('manual');", "const MANUAL = true;                                  // demo: a fixed-step clock, the same timeline as the export")
rep("  html, body { margin: 0; height: 100%; background: #e9e9e8; overflow: hidden; }",
    "  html, body { margin: 0; height: 100%; background: #ecebe9; overflow: hidden; }")
rep("  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }",
    "  canvas { position: fixed; display: block; }")
rep("renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));", "renderer.setPixelRatio(1);")
rep("""function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  renderer.setSize(vw, vh, false);
  const h = Math.max(vh, vw / IMG_ASPECT), w = h * IMG_ASPECT;
  fit = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  showMat.uniforms.view.value.set(vw, vh);
  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
}""", """const DEMO = { X0: %d, Y0: %d, SIZE: %d };               // the 1:1 window in v7 map px
function resize() {
  const S = DEMO.SIZE;
  renderer.setSize(S, S, false);
  fit = { x: 128 - DEMO.X0, y: 128 - DEMO.Y0, w: 3840, h: 1920 };   // one canvas px = one map px
  showMat.uniforms.view.value.set(S, S);
  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
  const css = Math.min(window.innerWidth, window.innerHeight);      // shown centred, scaled to fit
  for (const c of document.querySelectorAll('canvas')) {
    c.style.width = c.style.height = css + 'px';
    c.style.left = (window.innerWidth - css) / 2 + 'px'; c.style.top = (window.innerHeight - css) / 2 + 'px';
  }
}""" % (X0, Y0, SIZE))
for l in ("window.addEventListener('pointermove', addPoint);\n", "window.addEventListener('pointerdown', addPoint);\n",
          "window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });\n",
          "window.addEventListener('blur', clearPath);\n",
          "window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') clearPath(); });\n",
          "window.addEventListener('pointercancel', clearPath);\n"):
    rep(l, '')                                          # the demo cursor is scripted, not the mouse
rep("map((f) => load('/hero-v7/' + f))", "map((f) => load((f === 'mask.png' ? '/demo-medallion/' : '/hero-v7/') + f))")
rep("function frame() { step(); requestAnimationFrame(frame); }", """// ---------------------------------------------------------------- the scripted cursor
const DT = 1 / 60, CYCLE = 8.0, STEPS = Math.round(CYCLE / DT);
// a closed path in window px: part of the rim, then across Achilles' face, the joined hands,
// Patroclus' face, and back to the rim
const CTRL = [[795, 330], [690, 236], [545, 205], [395, 240], [300, 330], [372, 420], [455, 450],
              [520, 560], [548, 655], [598, 560], [640, 448], [728, 392]];
function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
}
const PATH = [];                                        // dense closed polyline, then arc length
for (let i = 0; i < CTRL.length; i++) {
  const n = CTRL.length, p0 = CTRL[(i - 1 + n) %% n], p1 = CTRL[i], p2 = CTRL[(i + 1) %% n], p3 = CTRL[(i + 2) %% n];
  for (let j = 0; j < 60; j++) PATH.push(catmull(p0, p1, p2, p3, j / 60));
}
const ARC = [0];
for (let i = 1; i <= PATH.length; i++) { const a = PATH[i - 1], b = PATH[i %% PATH.length]; ARC.push(ARC[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const LEN = ARC[ARC.length - 1];
function cursorAt(phase) {                              // phase 0..1 of the cycle, slow hand-like speed changes
  const u = phase - 0.5 * Math.sin(2 * Math.PI * 3 * phase) / (2 * Math.PI * 3);
  const s = ((u %% 1) + 1) %% 1 * LEN;
  let lo = 0, hi = ARC.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC[m] <= s) lo = m; else hi = m; }
  const f = (s - ARC[lo]) / Math.max(ARC[lo + 1] - ARC[lo], 1e-9), a = PATH[lo %% PATH.length], b = PATH[(lo + 1) %% PATH.length];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
// the ring cursor, drawn on its own canvas on top
const cur = document.createElement('canvas'); cur.width = cur.height = DEMO.SIZE; document.body.appendChild(cur);
const cctx = cur.getContext('2d');
function drawCursor(p) {
  cctx.clearRect(0, 0, DEMO.SIZE, DEMO.SIZE);
  cctx.beginPath(); cctx.arc(p[0], p[1], 15, 0, 2 * Math.PI);
  cctx.lineWidth = 4; cctx.strokeStyle = 'rgba(40, 40, 40, 0.75)'; cctx.stroke();       // dark outline: reads on the white stone
  cctx.lineWidth = 1.8; cctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; cctx.stroke();   // light core: reads on the dark metal
}
let tick = 0;                                           // the whole timeline is this step counter
function demoStep() {
  const p = cursorAt((tick %% STEPS) / STEPS);
  addPoint({ clientX: p[0], clientY: p[1] });
  manualClock += DT; step(); drawCursor(p); tick++;
}
function frame() { step(); requestAnimationFrame(frame); }""")
rep("  if (MANUAL) step(); else requestAnimationFrame(frame);\n});", """  resize();
  for (let i = 0; i < 5 * STEPS; i++) demoStep();         // warm-up: five full cycles (at 1/60 s every cycle is identical from the 4th on, measured), so the loop is seamless
  tick = 0;
  window.__hero.ready = true;
  let acc = 0, last = performance.now();
  const loop = (now) => {                                 // real-time playback of the fixed-step timeline
    acc += Math.min(0.25, (now - last) / 1000); last = now;
    while (acc >= DT) { demoStep(); acc -= DT; }
    requestAnimationFrame(loop);
  };
  if (!params.has('paused')) requestAnimationFrame(loop);
});""")
rep("window.__hero = {", "window.__demo = { step: () => demoStep(), get tick() { return tick; }, STEPS, cursorAt };\nwindow.__hero = {")
s = s.replace('%%', '%')                                 # the cursor block is not %-formatted
pathlib.Path('src/demo-medallion.js').write_text(s, encoding='utf-8')
print('src/demo-medallion.js written')

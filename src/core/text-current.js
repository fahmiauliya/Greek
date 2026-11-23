// The intro text's cursor current, as a warp through water: the cursor stirs a small 2D fluid over the text block and
// the text is seen through it, bent by where the water has carried it. Words in the cursor's path are pulled along and
// smeared sideways (a motion blur along the water's flow), then lean like italics and slide back into place as the
// water calms. The letters always come from the clean text (no ink is mixed), so they stay whole. Strength follows the
// cursor's speed: a slow cursor barely bends anything.
//
// The fluid is a stable-fluids solver (semi-Lagrangian advection with dissipation, gentle vorticity confinement, Jacobi
// pressure projection) on a coarse grid (about 1 cell per 3.5 CSS px) over the text's canvas plus a margin, in the
// unscaled wall's coordinates, so it zooms with the wall as the text does. A displacement field D (CSS px) on the same
// grid is carried by the flow, gains v dt each frame and relaxes back to 0 (exponential, plus a small linear floor so it
// lands exactly). A smear memory S is laid down by the stirring water and fades on its own, more slowly than the bend.
// The composite pass (composite9.frag.glsl) samples the text at uv - D, averaged along S (curTex: RG = D, BA = S, CSS px),
// and the letters lose a little strength with |S| and come back with it. Once D and the water are still everywhere
// (checked on the GPU, or after a fixed time: offAfter) the current switches off and the text is drawn exactly as before.
// Off under reduced motion, without a hovering mouse ((hover: none), touch and pen), and in the still image (no WebGL).
import * as THREE from 'three';
import { LINE } from '../sections/intro-text.js';

const LP = LINE;                         // the text's line pitch (CSS px): the lp-based sizes below follow the font
export const CURRENT = {
  // the stirring
  sigma: 0.9 * LP,     // gaussian cross-profile of the cursor's push (CSS px): about +-2 lp of the path is moved
  gain: 0.15,          // the water under the cursor takes this share of the cursor's velocity
  fullAt: 150 * LP,    // CSS px/s: below this cursor speed the push fades with speed (a slow cursor barely stirs)
  splatK: 1.0,         // how fully the water under the cursor's centre line is set to that (0..1)
  vorticity: 0,        // vorticity confinement off: the flow's own broad, soft turns only (no thin curls)
  // the water calming
  tauV: 0.16,          // s, velocity dissipation
  floorV: 30,          // CSS px/s per s: a linear floor on the velocity's decay (it reaches 0)
  pressureIters: 4,    // Jacobi iterations of the pressure solve (few: little return flow, no bowing baselines)
  pressureKeep: 0.8,   // the last pressure, kept as the first guess
  // the warp
  tauD: 0.13,          // s, the displacement relaxing back to 0
  floorD: 6,           // CSS px per s: a linear floor on that (it lands exactly)
  maxD: 0.45 * LP,     // the displacement's cap (CSS px)
  // the motion blur: a smear memory S, deposited from the water during the stir, fading on its own afterwards
  blur: 0.007,         // s: deposited blur length = the cursor-equivalent speed (water speed / gain) x this
  maxBlur: 1.0 * LP,   // the blur's cap (CSS px)
  smearTail: 2.0,      // CSS px: above this the smear memory falls fast (smearFast); below it, it lingers (smearTau)
  smearFast: 0.12,     // s, the fast fall of the big smear right after the pass
  smearTau: 0.75,      // s, the slow fade of the lingering tail
  smearFloor: 0.45,    // CSS px per s: a linear floor on that (it lands exactly)
  smearAdvect: 0,      // share of the water's motion that carries the smear memory along (0: it stays put)
  inkLoss: 0.12,       // the letters' strength drops by this share at a full smear and comes back with it
  // the grid
  margin: 4 * LP,      // the field reaches this far around the text's canvas (CSS px; rounded to whole device px)
  cell: 3.5,           // CSS px per velocity cell
  // cursor
  velTau: 0.03,        // s, smoothing of the cursor's speed over bursty pointer events
  stopAfter: 0.06,     // s without a pointer event: the cursor counts as stopped
  maxPts: 16,          // pointer samples per frame in the splat (coalesced events)
  // switching off
  dEps: 0.02,          // CSS px: the warp and the blur must be this small everywhere, and
  vEps: 0.05,          // the water this still (CSS px/s), for the current to switch off
  checkAfter: 0.6,     // s after the last stir before the GPU is asked (then every few frames)
  offAfter: 0,         // s: if set, the current switches off this long after the last stir instead (no GPU read-back;
                       // long enough for the warp, the blur and the water to have landed exactly by their floors)
};
export const CURRENT_TAPS = 12;          // samples along the blur in the composite pass

// ---------------------------------------------------------------- shaders
const COMMON = `
  uniform vec4 box;                      // the field on the wall: x, y (CSS px from the top left), w, h
  varying vec2 vUv;
  vec2 posOf(vec2 uv) { return box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw; }     // CSS px, y down
  vec2 uvOf(vec2 q) { vec2 f = (q - box.xy) / box.zw; return vec2(f.x, 1.0 - f.y); }
`;
const VEL_STEP = COMMON + `           // advect the water, dissipate, stir
  uniform sampler2D vel;
  uniform vec2 pts[MAXP];
  uniform int count;
  uniform vec2 target;
  uniform float dt, decay, floorStep, sigma, splatOn, splatK;
  void main() {
    vec2 q = posOf(vUv);
    vec2 v = texture2D(vel, vUv).xy;
    vec2 a = texture2D(vel, uvOf(q - v * dt)).xy * decay;
    float l = length(a);
    a *= max(l - floorStep, 0.0) / max(l, 1e-6);
    if (splatOn > 0.0) {
      float dist = 1e9;
      if (count == 1) dist = length(q - pts[0]);
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec2 p = pts[i], ab = pts[i + 1] - p;
        float h = clamp(dot(q - p, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
        dist = min(dist, length(q - p - ab * h));
      }
      a = mix(a, target, splatK * exp(-0.5 * dist * dist / (sigma * sigma)));
    }
    gl_FragColor = vec4(a, 0.0, 1.0);
  }
`;
const CURL = COMMON + `
  uniform sampler2D vel;
  uniform float h;
  vec2 V(vec2 q) { return texture2D(vel, uvOf(q)).xy; }
  void main() {
    vec2 q = posOf(vUv);
    float w = (V(q + vec2(h, 0.0)).y - V(q - vec2(h, 0.0)).y - V(q + vec2(0.0, h)).x + V(q - vec2(0.0, h)).x) / (2.0 * h);
    gl_FragColor = vec4(w, 0.0, 0.0, 1.0);
  }
`;
const VORT = COMMON + `
  uniform sampler2D vel, curl;
  uniform float h, dt, strength;
  float W(vec2 q) { return texture2D(curl, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    vec2 g = vec2(abs(W(q + vec2(h, 0.0))) - abs(W(q - vec2(h, 0.0))), abs(W(q + vec2(0.0, h))) - abs(W(q - vec2(0.0, h)))) / (2.0 * h);
    vec2 n = g / (length(g) + 1e-5);
    float w = W(q);
    vec2 v = texture2D(vel, vUv).xy + strength * h * vec2(n.y * w, -n.x * w) * dt;
    gl_FragColor = vec4(v, 0.0, 1.0);
  }
`;
const DIV = COMMON + `
  uniform sampler2D vel;
  uniform float h;
  vec2 V(vec2 q) { return texture2D(vel, uvOf(q)).xy; }
  void main() {
    vec2 q = posOf(vUv);
    float d = (V(q + vec2(h, 0.0)).x - V(q - vec2(h, 0.0)).x + V(q + vec2(0.0, h)).y - V(q - vec2(0.0, h)).y) / (2.0 * h);
    gl_FragColor = vec4(d, 0.0, 0.0, 1.0);
  }
`;
const SCALE = `                       // the last pressure as the first guess
  uniform sampler2D src;
  uniform float k;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4(texture2D(src, vUv).x * k, 0.0, 0.0, 1.0); }
`;
const JACOBI = COMMON + `
  uniform sampler2D pres, divg;
  uniform float h;
  float P(vec2 q) { return texture2D(pres, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    float p = (P(q + vec2(h, 0.0)) + P(q - vec2(h, 0.0)) + P(q + vec2(0.0, h)) + P(q - vec2(0.0, h)) - texture2D(divg, vUv).x * h * h) * 0.25;
    gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
  }
`;
const GRAD = COMMON + `
  uniform sampler2D vel, pres;
  uniform float h;
  float P(vec2 q) { return texture2D(pres, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    vec2 g = vec2(P(q + vec2(h, 0.0)) - P(q - vec2(h, 0.0)), P(q + vec2(0.0, h)) - P(q - vec2(0.0, h))) / (2.0 * h);
    gl_FragColor = vec4(texture2D(vel, vUv).xy - g, 0.0, 1.0);
  }
`;
const DISP_STEP = COMMON + `           // carry the warp with the water, add v dt, relax it; pack the blur vector
  uniform sampler2D disp, vel;
  uniform float dt, relax, floorStep, maxD, blurK, maxBlur, decayS, decayF, tailS, floorS, advS;
  void main() {
    vec2 q = posOf(vUv);
    vec2 v = texture2D(vel, vUv).xy;
    vec2 d = texture2D(disp, uvOf(q - v * dt)).xy * relax + v * dt;
    float l = length(d);
    d *= min(max(l - floorStep, 0.0), maxD) / max(l, 1e-6);
    vec2 b = v * blurK;
    float lb = length(b);
    if (lb > maxBlur) b *= maxBlur / lb;
    vec2 s = texture2D(disp, uvOf(q - v * dt * advS)).zw;             // the smear memory: fades on its own,
    float ls = length(s);                                              // fast above the tail, slowly below it
    float ln = ls > tailS ? tailS + (ls - tailS) * decayF : ls * decayS;
    s *= max(ln - floorS, 0.0) / max(ls, 1e-6);
    if (length(b) > length(s)) s = b;                                  // and the stirring water lays down more
    gl_FragColor = vec4(d, s);
  }
`;
const REDUCE = `                       // the largest warp, blur and water speed in each block (for switching off)
  uniform sampler2D disp, vel;
  uniform vec2 size, blocks;
  varying vec2 vUv;
  void main() {
    vec2 cell = floor(vUv * blocks), n = ceil(size / blocks);
    float md = 0.0, mv = 0.0;
    for (int j = 0; j < 40; j++) { if (float(j) >= n.y) break;
      for (int i = 0; i < 40; i++) { if (float(i) >= n.x) break;
        vec2 px = cell * n + vec2(float(i), float(j)) + 0.5;
        if (px.x > size.x || px.y > size.y) continue;
        vec4 m = texture2D(disp, px / size);
        md = max(md, max(length(m.xy), length(m.zw)));
        mv = max(mv, length(texture2D(vel, px / size).xy));
      } }
    gl_FragColor = vec4(md, mv, 0.0, 1.0);
  }
`;

// opts: renderer, VERT (the shared vertex shader), clock() (s), enabled (false: never on)
// tune (optional): values over CURRENT for this instance (e.g. the room's covers: larger spatial sizes); without it the
// instance uses CURRENT itself
export function createTextCurrent({ renderer, VERT, clock, enabled = true, tune = null }) {
  const C = tune ? { ...CURRENT, ...tune } : CURRENT;
  const uniforms = {
    curTex: { value: null }, curBox: { value: new THREE.Vector4(0, 0, 1, 1) }, curOn: { value: 0 },
    curInk: { value: C.inkLoss / C.maxBlur },   // the letters' strength lost per CSS px of smear
  };
  const api = { uniforms, alive: false, dirty: false, stats: { splats: 0, steps: 0, checks: 0 }, peak: 0, tune: C };
  if (!enabled) { api.update = () => { api.dirty = false; }; api.field = () => null; return api; }

  const rt = (w, h, linear = true) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat,
    minFilter: linear ? THREE.LinearFilter : THREE.NearestFilter, magFilter: linear ? THREE.LinearFilter : THREE.NearestFilter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, depthBuffer: false, generateMipmaps: false });
  const T = { velA: rt(4, 4), velB: rt(4, 4), curl: rt(4, 4), div: rt(4, 4), pA: rt(4, 4), pB: rt(4, 4), dA: rt(4, 4), dB: rt(4, 4) };
  const BLOCKS = 16, red = rt(BLOCKS, BLOCKS, false), redBuf = new Uint16Array(BLOCKS * BLOCKS * 4);

  const box = new THREE.Vector4(0, 0, 1, 1);
  const ptsU = Array.from({ length: C.maxPts }, () => new THREE.Vector2());
  const mk = (frag, u, defines) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: { box: { value: box }, ...u }, defines });
  const M = {
    vel: mk(VEL_STEP, { vel: { value: null }, pts: { value: ptsU }, count: { value: 0 }, target: { value: new THREE.Vector2() },
      dt: { value: 0 }, decay: { value: 1 }, floorStep: { value: 0 }, sigma: { value: C.sigma }, splatOn: { value: 0 }, splatK: { value: C.splatK } }, { MAXP: C.maxPts }),
    curl: mk(CURL, { vel: { value: null }, h: { value: C.cell } }),
    vort: mk(VORT, { vel: { value: null }, curl: { value: null }, h: { value: C.cell }, dt: { value: 0 }, strength: { value: C.vorticity } }),
    div: mk(DIV, { vel: { value: null }, h: { value: C.cell } }),
    scale: mk(SCALE, { src: { value: null }, k: { value: C.pressureKeep } }),
    jacobi: mk(JACOBI, { pres: { value: null }, divg: { value: null }, h: { value: C.cell } }),
    grad: mk(GRAD, { vel: { value: null }, pres: { value: null }, h: { value: C.cell } }),
    disp: mk(DISP_STEP, { disp: { value: null }, vel: { value: null }, dt: { value: 0 }, relax: { value: 1 }, floorStep: { value: 0 },
      maxD: { value: C.maxD }, blurK: { value: 0 }, maxBlur: { value: C.maxBlur }, decayS: { value: 1 }, decayF: { value: 1 }, tailS: { value: 3 },
      floorS: { value: 0 }, advS: { value: 0 } }),
    reduce: mk(REDUCE, { disp: { value: null }, vel: { value: null }, size: { value: new THREE.Vector2() }, blocks: { value: new THREE.Vector2(BLOCKS, BLOCKS) } }),
  };
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const scene = new THREE.Scene(); scene.add(quad);
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(scene, camera); }
  const swap = (a, b) => { const t = T[a]; T[a] = T[b]; T[b] = t; };

  // ---------------------------------------------------------------- the pointer (client px; mapped each frame)
  const queue = [];
  let gone = true;
  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (gone) { queue.length = 0; queue.push({ x: e.clientX, y: e.clientY, start: true }); gone = false; return; }
    if (list && list.length) for (const c of list) queue.push({ x: c.clientX, y: c.clientY });
    else queue.push({ x: e.clientX, y: e.clientY });
    if (queue.length > 256) queue.splice(0, queue.length - 256);
  }
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) gone = true; }, { passive: true });
  window.addEventListener('blur', () => { gone = true; });

  let last = null, lastT = 0, lastStir = -1e9, framesSinceCheck = 0;
  const v = { x: 0, y: 0 };
  let boxKey = '', velW = 4, velH = 4;

  function clearVel() {
    for (const k of ['velA', 'velB', 'pA', 'pB', 'dA', 'dB']) { renderer.setRenderTarget(T[k]); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false); }
  }

  // each frame: dt (s), allowed (new stirs may land), textBox ({ x, y, w, h }, CSS px, unscaled wall), pr (device px per
  // CSS px, for the margin), the wall's scale k and the window's size (for the pointer)
  api.update = function update(dt, { allowed, textBox, pr = 1, k = 1, vw, vh }) {
    api.dirty = false;
    const now = clock();
    const toWall = (p) => ({ x: vw / 2 + (p.x - vw / 2) / k, y: vh / 2 + (p.y - vh / 2) / k });
    // the field's box: the text's canvas plus the margin
    const m = Math.round(C.margin * pr) / pr;
    const bw = textBox.w + 2 * m, bh = textBox.h + 2 * m;
    const key = [textBox.x, textBox.y, bw, bh, pr].join(',');
    if (key !== boxKey) {
      boxKey = key;
      box.set(textBox.x - m, textBox.y - m, bw, bh);
      velW = Math.ceil(bw / C.cell); velH = Math.ceil(bh / C.cell);
      for (const k2 of ['velA', 'velB', 'curl', 'div', 'pA', 'pB', 'dA', 'dB']) T[k2].setSize(velW, velH);
      M.reduce.uniforms.size.value.set(velW, velH);
      uniforms.curBox.value.copy(box);
      if (api.alive) { api.alive = false; uniforms.curOn.value = 0; api.dirty = true; }
    }

    // the pointer since the last frame
    const samples = queue.splice(0, queue.length);
    let path = null;
    if (samples.length) {
      if (samples[0].start || !last) { const p = toWall(samples.shift()); last = { x: p.x, y: p.y }; lastT = now; v.x = v.y = 0; }
      if (samples.length) {
        path = [last, ...samples.map(toWall)];
        const end = path[path.length - 1], span = Math.max(now - lastT, 1e-3);
        const a = 1 - Math.exp(-Math.min(span, 0.1) / C.velTau);
        const vx = span > 0.25 ? 0 : (end.x - last.x) / span, vy = span > 0.25 ? 0 : (end.y - last.y) / span;
        v.x += (vx - v.x) * a; v.y += (vy - v.y) * a;
        last = { x: end.x, y: end.y }; lastT = now;
      }
    } else if (now - lastT > C.stopAfter) {
      const a = 1 - Math.exp(-dt / C.velTau); v.x -= v.x * a; v.y -= v.y * a;
    }
    const soft = Math.min(Math.hypot(v.x, v.y) / C.fullAt, 1);
    const tx = v.x * C.gain * soft, ty = v.y * C.gain * soft, speed = Math.hypot(tx, ty);
    // a path inside the field (with its reach) that moves the water at all
    const r = 3 * C.sigma;
    const near = path && path.some((p) => p.x > box.x - r && p.y > box.y - r && p.x < box.x + box.z + r && p.y < box.y + box.w + r);
    const stir = !!(allowed && near && speed > C.vEps);
    if (!api.alive && !stir) return;

    const prevRT = renderer.getRenderTarget();
    if (!api.alive) { clearVel(); api.alive = true; framesSinceCheck = 0; }   // start: still water, no warp
    if (stir) {
      lastStir = now;
      const pts = path.length > C.maxPts ? path.filter((_, i) => i % Math.ceil(path.length / C.maxPts) === 0 || i === path.length - 1).slice(-C.maxPts) : path;
      pts.forEach((p, i) => ptsU[i].set(p.x, p.y));
      M.vel.uniforms.count.value = pts.length;
      M.vel.uniforms.target.value.set(tx, ty);
      api.stats.splats++;
    }
    // the water
    const h = Math.max(box.z / velW, box.w / velH);
    const uv = M.vel.uniforms;
    uv.vel.value = T.velA.texture; uv.dt.value = dt; uv.decay.value = Math.exp(-dt / C.tauV); uv.floorStep.value = C.floorV * dt;
    uv.sigma.value = C.sigma; uv.splatK.value = C.splatK; uv.splatOn.value = stir ? 1 : 0;
    pass(M.vel, T.velB); swap('velA', 'velB');
    M.curl.uniforms.vel.value = T.velA.texture; M.curl.uniforms.h.value = h; pass(M.curl, T.curl);
    const uw = M.vort.uniforms;
    uw.vel.value = T.velA.texture; uw.curl.value = T.curl.texture; uw.h.value = h; uw.dt.value = dt; uw.strength.value = C.vorticity;
    pass(M.vort, T.velB); swap('velA', 'velB');
    M.div.uniforms.vel.value = T.velA.texture; M.div.uniforms.h.value = h; pass(M.div, T.div);
    M.scale.uniforms.src.value = T.pA.texture; M.scale.uniforms.k.value = C.pressureKeep; pass(M.scale, T.pB); swap('pA', 'pB');
    M.jacobi.uniforms.divg.value = T.div.texture; M.jacobi.uniforms.h.value = h;
    for (let i = 0; i < C.pressureIters; i++) { M.jacobi.uniforms.pres.value = T.pA.texture; pass(M.jacobi, T.pB); swap('pA', 'pB'); }
    M.grad.uniforms.vel.value = T.velA.texture; M.grad.uniforms.pres.value = T.pA.texture; M.grad.uniforms.h.value = h;
    pass(M.grad, T.velB); swap('velA', 'velB');
    // the warp and the blur
    const ud = M.disp.uniforms;
    ud.disp.value = T.dA.texture; ud.vel.value = T.velA.texture; ud.dt.value = dt;
    ud.relax.value = Math.exp(-dt / C.tauD); ud.floorStep.value = C.floorD * dt; ud.maxD.value = C.maxD;
    ud.blurK.value = C.blur / C.gain; ud.maxBlur.value = C.maxBlur;
    ud.decayS.value = Math.exp(-dt / C.smearTau); ud.decayF.value = Math.exp(-dt / C.smearFast); ud.tailS.value = C.smearTail;
    ud.floorS.value = C.smearFloor * dt; ud.advS.value = C.smearAdvect;
    uniforms.curInk.value = C.inkLoss / C.maxBlur;
    pass(M.disp, T.dB); swap('dA', 'dB');
    api.stats.steps++;

    // switching off: once nothing has stirred for a while, ask the GPU every few frames
    let off = false;
    if (C.offAfter) off = !stir && now - lastStir > C.offAfter;   // (by time: no GPU read, which stalls the frame)
    else if (!stir && now - lastStir > C.checkAfter && ++framesSinceCheck >= 6) {
      framesSinceCheck = 0;
      const ur = M.reduce.uniforms; ur.disp.value = T.dA.texture; ur.vel.value = T.velA.texture;
      pass(M.reduce, red);
      renderer.readRenderTargetPixels(red, 0, 0, BLOCKS, BLOCKS, redBuf);
      let md = 0, mv = 0;
      for (let i = 0; i < BLOCKS * BLOCKS; i++) { md = Math.max(md, half(redBuf[i * 4])); mv = Math.max(mv, half(redBuf[i * 4 + 1])); }
      api.peak = md; api.stats.checks++;
      off = md < C.dEps && mv < C.vEps;
    }
    renderer.setRenderTarget(prevRT);
    if (off) { api.alive = false; uniforms.curOn.value = 0; api.dirty = true; return; }
    uniforms.curTex.value = T.dA.texture; uniforms.curOn.value = 1;
    api.dirty = true;
  };
  api.field = () => T.velA;              // (for measuring)
  api.disp = () => T.dA;
  return api;
}

function half(x) {                       // a half float's bits -> number
  const s = x & 0x8000 ? -1 : 1, e = (x >> 10) & 31, m = x & 1023;
  return s * (e === 0 ? (m / 1024) * 2 ** -14 : e === 31 ? Infinity : (1 + m / 1024) * 2 ** (e - 15));
}

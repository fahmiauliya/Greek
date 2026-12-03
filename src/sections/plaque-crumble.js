// About's plaque as it comes in (fahmi, Dec 3: "for this part too", then "go implement"): instead of the soft blurred
// front, running circles of different sizes open in the pale wall and join into the whole plaque. The look is
// sections/story-reveal.js's (its shader parts copied here, that file left alone). relief-mesh.js draws the plaque as ever; over
// it, while it is part-way, one pass keeps only what has opened (its colour and alpha x gone: the page's own wall shows
// elsewhere), then a little pale dust of the wall falls over the dark stone. Nothing of it is drawn once the plaque is in.
import * as THREE from 'three';
import NOISE from '../core/glsl/burn7-noise.glsl?raw';
import { createBurnEdges, EDGE_N } from '../core/burn-edges.js';

const SEED = [17.2, 28.9], TONE = [0.7, 0.16];       // (the worn band's width, its grains' softness: dark on pale, so softer)
// x, y in the plaque, when it opens, its size (the middle first, as the rise; three small ones)
const SPOTS = [[0.46, 0.52, 0, 1.6], [0.74, 0.36, 0.05, 1.3], [0.20, 0.30, 0.08, 1.2], [0.26, 0.78, 0.06, 1.35], [0.80, 0.80, 0.10, 1.25], [0.54, 0.12, 0.14, 1.05], [0.94, 0.56, 0.16, 0.9],
  [0.60, 0.66, 0.01, 0.55], [0.36, 0.22, 0.03, 0.6], [0.07, 0.56, 0.07, 0.55]];
const SHAPE_P = 0.6, SHAPE_N = 60, BN = 10, ROWS = BN * (SHAPE_N + 1), RUN = 5;   // (RUN: the outlines' clock, quicker than the covers': it is over in 0.8 s)
export const DUST_AFTER = 0.7;                       // s the last grains need once it is in
const FIELD = `
${NOISE}
const int BP = ${BN};
uniform vec4 uSpot[BP]; uniform sampler2D uEdge; uniform vec2 uSize, uSeed;
vec2 wander(float t, float s) { return vec2(sin(t * .23 * s) + .6 * sin(t * .37 * s + 1.7), cos(t * .19 * s) + .6 * cos(t * .31 * s + .4)); }   // (burn7.glsl bwander)
float edgeAt(float turn, float row) {                // the hole's edge over its radius, in a direction (16 bits in rg, the next direction's in ba)
  float x = fract(turn) * ${EDGE_N}.0 - 0.5; x += x < 0.0 ? ${EDGE_N}.0 : 0.0;
  vec4 e = texture2D(uEdge, vec2((floor(x) + 0.5) / ${EDGE_N}.0, (row + 0.5) / ${ROWS}.0)) * 255.0;
  return mix(e.r * 256.0 + e.g, e.b * 256.0 + e.a, fract(x)) / 65535.0 * 4.0;
}
// the joined edge, in CSS px: above 0 the cover, below 0 gone (u: how far, st: its shape's step, t: the clock, s)
float burnD(vec2 pt, float u, float st, float t) {
  float E = uSize.y, asp = uSize.x / uSize.y, K = 0.03, acc = 0.0; vec2 q = pt / E;
  for (int i = 0; i < BP; i++) {
    vec4 s = uSpot[i]; float k = clamp((u - s.z) / (1.0 - s.z), 0.0, 1.0);
    if (k <= 0.0) continue;
    float R = (0.23 * asp + 0.16) * (0.34 * k + 0.54 * k * k) * s.w, fi = float(i);
    vec2 v = q - vec2(s.x * asp, s.y); float r = length(v) + 1e-4;
    float spin = (.0045 + .0018 * fi) * (mod(fi, 2.0) < .5 ? 1.0 : -1.0);   // (turns a second: the hero's, x 3.4 and more for a small hole below: under the grain a slower run did not show)
    acc += exp(-max(r - edgeAt(atan(v.y, v.x) / 6.28318 + 0.5 + spin * t * 3.4 / s.w, st * ${BN}.0 + fi) * R, -1.2) / K);
  }
  q += uSeed;
  vec2 w1 = .008 * wander(t * 2.5, 1.5);            // (the hero's crinkle wandering)
  float late = 0.34 * (0.66 - 0.72 * smoothstep(0.10, 1.0, u) - bgn(q * 6.4 + 13.0) - 0.35 * bgn(q * 14.0 + 4.0 + w1 * 14.0));   // (small holes of their own, between the seeds)
  acc += exp(-clamp(late, -1.2, 2.0) / K) * step(0.10, u);
  if (acc <= 1e-12) return 1e3;
  float d = -K * log(acc), end = 0.45 * pow(smoothstep(0.62, 1.0, u), 2.0);     // (nothing left at the end)
  if (abs(d - end) < 0.13)                           // (the finer edge only near it; nothing finer than this: it boiled)
    d += (0.055 * bgn(q * 5.0 + 2.0) + 0.030 * (abs(bgn(q * 13.0 + 5.0 + w1 * 24.0)) - 0.25) + 0.014 * (abs(bgn(q * 31.0 + 8.0 + w1 * 55.0)) - 0.25)) * smoothstep(0.0, 0.1, u);
  return (d - end) * E;
}
`;
const WORN = `// how far it has worn away at a pixel: in a band of uneven width along the edge, through a fixed grain (inkUp's fine one)
float worn(vec2 pt, float d) {
  float k = clamp(uGrain, 0.55, 1.0), W = (34.0 + 50.0 * rv01(1.4 * bgn(pt / (52.0 * k) + 21.0))) * k * uTone.x;   // (the field is steeper than 1 and the grain is mostly mid: about 12 to 30 px to see)
  float v = clamp(0.5 - d / W, 0.0, 1.0);
  if (v <= 0.0 || v >= 1.0) return v;
  float f = max(k, 0.75), g = rv01(0.75 * bgn(pt / (2.4 * f) + 2.7) + 0.8 * bgn(pt / (6.5 * f) + 9.1) + 0.5 * bgn(pt / (15.0 * f) + 4.3));
  return smoothstep(g - uTone.y, g + uTone.y, (1.0 + 2.0 * uTone.y) * v - uTone.y);
}
`;
const DUST_VERT = `attribute vec4 aSeed, aBorn;                         // x, y 0..1, two random numbers; its u, step, clock, and how far on to look (u)
uniform float uT, uDpr, uGrain; uniform vec3 uDust; varying float vA; varying vec3 vC;
${FIELD}
void main() {
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 1.0; vA = 0.0; vC = vec3(1.0);
  float age = uT - aBorn.z, life = 0.6 + 0.6 * aSeed.z;
  if (aBorn.x <= 0.0 || age < 0.0 || age >= life) return;
  vec2 p = aSeed.xy * uSize, g = vec2(0.0); float d = 0.0;
  for (int i = 0; i < 5; i++) {
    d = burnD(p, aBorn.x, aBorn.y, aBorn.z * RUN);
    if (abs(d) > 90.0) return;                       // (not near an edge: none here)
    g = vec2(burnD(p + vec2(1.5, 0.0), aBorn.x, aBorn.y, aBorn.z * RUN), burnD(p + vec2(0.0, 1.5), aBorn.x, aBorn.y, aBorn.z * RUN)) - d;
    g /= 1.5; p -= g * clamp(d / max(dot(g, g), 0.25), -30.0, 30.0);
  }
  if (abs(burnD(p, aBorn.x, aBorn.y, aBorn.z * RUN)) > 3.0) return;
  if (burnD(p, aBorn.x + aBorn.w, aBorn.y, (aBorn.z + 0.02) * RUN) > -0.15) return;       // (only where it moves on)
  if (bgn(p / 46.0 + 5.0 + 0.4 * aBorn.z) < 0.5 * aSeed.w - 0.22) return;       // (in soft puffs along it, not evenly)
  vec2 n = -g / max(length(g), 1e-3); float a = age / life, e = 1.0 - (1.0 - a) * (1.0 - a), k = clamp(uGrain, 0.6, 1.0);
  vC = uDust;
  vec2 air = vec2(bgn(p / 150.0 + vec2(0.16 * uT, 3.0)), 0.5 * bgn(p / 150.0 + vec2(8.0, 0.16 * uT)));
  p += (n * (5.0 + 13.0 * aSeed.w) * e + vec2(0.0, 1.0) * (6.0 * a + (14.0 + 20.0 * aSeed.w) * a * a) + air * 22.0 * a) * k;
  vec2 m = min(p, uSize - p);                        // (gone before the canvas ends)
  vA = smoothstep(0.0, 0.12, a) * (1.0 - smoothstep(0.45, 1.0, a)) * (0.75 + 0.2 * aSeed.w) * smoothstep(0.0, 14.0, min(m.x, m.y)) * (1.0 - smoothstep(0.62, 0.88, aBorn.x));
  p = (p / uSize + PAD) / (1.0 + 2.0 * PAD);             // (the plaque in its canvas)
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  gl_PointSize = (1.0 + 1.5 * aSeed.w) * mix(0.7, 1.0, smoothstep(0.47, 1.0, uGrain)) * uDpr + 1.0;
}`;
const DUST_FRAG = `precision highp float; varying float vA; varying vec3 vC;
void main() { float k = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * vA; gl_FragColor = vec4(vC * k, k); }`;

const VERT = 'varying vec2 vQ; void main() { vQ = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FRAG = `uniform float uU, uT, uStep, uGrain; uniform vec3 uTone; varying vec2 vQ;
${FIELD}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
${WORN}
void main() {
  vec2 pt = (vec2(vQ.x, 1.0 - vQ.y) * (1.0 + 2.0 * PAD) - PAD) * uSize; float gone = 0.0;
  if (uU > 0.0 && all(greaterThan(pt, vec2(-40.0))) && all(lessThan(pt, uSize + 40.0))) gone = worn(pt, burnD(pt, uU, uStep, uT * RUN)) * smoothstep(0.0, 0.02, uU);   // (past its edge there is nothing to keep)
  gl_FragColor = vec4(gone);
}`;

// wall: the wall's colour (rgb 0..1); pad: how far the canvas reaches past the plaque (of its size); dur: s, the rise's
export function createPlaqueCrumble({ wall, pad, dur }) {
  const data = new Uint8Array(EDGE_N * ROWS * 4), tex = new THREE.DataTexture(data, EDGE_N, ROWS);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  // the holes' torn shapes, a few steps at a time while the plaque's pictures load
  const edges = createBurnEdges(SPOTS.map(([x, y, s]) => [x, y, s * SHAPE_P, 0.75]));
  const bake = (step) => {
    edges.update(step / SHAPE_N * SHAPE_P);
    const src = edges.tex.image.data, n16 = (x) => Math.max(0, Math.min(65535, Math.round(x / 4 * 65535)));
    for (let i = 0; i < BN; i++) for (let j = 0; j < EDGE_N; j++) {
      const a = n16(src[i * EDGE_N + j]), b = n16(src[i * EDGE_N + (j + 1) % EDGE_N]), o = ((step * BN + i) * EDGE_N + j) * 4;
      data[o] = a >> 8; data[o + 1] = a & 255; data[o + 2] = b >> 8; data[o + 3] = b & 255;
    }
  };
  const ready = new Promise((done) => {
    let s = 0; const go = () => { const t0 = performance.now(); while (s <= SHAPE_N && performance.now() - t0 < 5) bake(s++); if (s <= SHAPE_N) setTimeout(go, 0); else { tex.needsUpdate = true; done(); } };
    setTimeout(go, 0);
  });
  const U = (v) => ({ value: v }), sizeU = U(new THREE.Vector2(1, 1)), grainU = U(1), tU = U(0);
  const shared = { uSpot: U(SPOTS.map((s) => new THREE.Vector4(...s))), uEdge: U(tex), uSize: sizeU, uSeed: U(new THREE.Vector2(...SEED)), uGrain: grainU, uT: tU };
  const defines = { PAD: pad.toFixed(4), RUN: RUN.toFixed(1) };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const mask = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor,
    uniforms: { ...shared, uU: U(0), uStep: U(0), uTone: U(new THREE.Vector3(...TONE, 0)) } }));
  // the dust: each grain's birth set beforehand, over the first 80% (so its way is the same each time)
  const N = window.innerWidth < 760 ? 450 : 1100, seed = new Float32Array(N * 4).map(() => Math.random()), born = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const u = 0.04 + 0.76 * Math.random(); born.set([u, Math.round(u * SHAPE_N), u * dur, 0.015], i * 4); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  dg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4)); dg.setAttribute('aBorn', new THREE.BufferAttribute(born, 4));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, defines, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...shared, uDpr: U(1), uDust: U(new THREE.Vector3(...wall)) } }));
  mask.frustumCulled = dust.frustumCulled = false; mask.renderOrder = 10; dust.renderOrder = 11; mask.visible = dust.visible = false;
  return {
    mask, dust, ready,
    size(w, h, dpr) { sizeU.value.set(w, h); grainU.value = Math.min(w, h) / 640; dust.material.uniforms.uDpr.value = dpr; },
    // u: how far it has opened (1: all, nothing drawn); t: its clock, s; falling: the dust too (only as it comes in)
    set(u, t, falling) {
      const m = mask.material.uniforms; m.uU.value = u; m.uStep.value = Math.round(u * SHAPE_N); tU.value = t;
      mask.visible = u < 1; dust.visible = falling;
    },
  };
}

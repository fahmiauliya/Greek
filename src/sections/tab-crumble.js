// The room's tabs, Selected and Recent (fahmi, Dec 3, the last place of his plan: "good, continue"): the cards on screen
// wear away in running circles and the other set's come in the same way, each inside its own picture. The look is
// sections/story-reveal.js's and plaque-crumble.js's (its shader parts copied here, those files left alone). project-list.js has
// it in the cards' own shader (WEAR: off, it costs one branch and the card is exactly as before); the dust of the cards that
// go, in their own colours, is a few points over them.
import * as THREE from 'three';
import NOISE from '../core/glsl/burn7-noise.glsl?raw';
import { createBurnEdges, EDGE_N } from '../core/burn-edges.js';

// x, y in the card, when it opens, its size (three small ones); each card turns them round its own way
const SPOTS = [[0.44, 0.50, 0, 1.6], [0.76, 0.32, 0.05, 1.3], [0.18, 0.28, 0.08, 1.2], [0.24, 0.80, 0.06, 1.35], [0.82, 0.82, 0.10, 1.25], [0.54, 0.10, 0.14, 1.05], [0.95, 0.58, 0.16, 0.9],
  [0.62, 0.66, 0.01, 0.55], [0.36, 0.20, 0.03, 0.6], [0.06, 0.56, 0.07, 0.55]];
const SHAPE_P = 0.6, SHAPE_N = 40, BN = 10, ROWS = BN * (SHAPE_N + 1), RUN = 5, TONE = [0.8, 0.12];
const DUST_LIFE = 1.2;
const FIELD = `
${NOISE}
const int BP = ${BN};
uniform vec4 uSpot[BP]; uniform sampler2D uEdge; uniform vec2 uWSeed;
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
  q += uWSeed;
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
  float k = clamp(uGrain, 0.55, 1.0), W = (34.0 + 50.0 * rv01(1.4 * bgn(pt / (52.0 * k) + 21.0))) * k * uWTone.x;   // (the field is steeper than 1 and the grain is mostly mid: about 12 to 30 px to see)
  float v = clamp(0.5 - d / W, 0.0, 1.0);
  if (v <= 0.0 || v >= 1.0) return v;
  float f = max(k, 0.75), g = rv01(0.75 * bgn(pt / (2.4 * f) + 2.7) + 0.8 * bgn(pt / (6.5 * f) + 9.1) + 0.5 * bgn(pt / (15.0 * f) + 4.3));
  return smoothstep(g - uWTone.y, g + uWTone.y, (1.0 + 2.0 * uWTone.y) * v - uWTone.y);
}
`;
const DUST_VERT = `attribute vec4 aSeed, aBorn;                         // x, y 0..1, two random numbers; its u, step, clock, and how far on to look (u)
uniform float uT, uDpr, uGrain; uniform sampler2D uCover; uniform vec2 uSize, uWin; uniform vec4 uBox; varying float vA; varying vec3 vC;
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
  vC = texture2D(uCover, vec2(p.x, uSize.y - p.y) / uSize + vec2(-n.x, n.y) * 3.0 / uSize).rgb;
  vec2 air = vec2(bgn(p / 150.0 + vec2(0.16 * uT, 3.0)), 0.5 * bgn(p / 150.0 + vec2(8.0, 0.16 * uT)));
  p += (n * (5.0 + 13.0 * aSeed.w) * e + vec2(0.0, 1.0) * (6.0 * a + (14.0 + 20.0 * aSeed.w) * a * a) + air * 22.0 * a) * k;
  vec2 m = min(p, uSize - p) + 14.0;                        // (gone before the canvas ends)
  vA = smoothstep(0.0, 0.12, a) * (1.0 - smoothstep(0.45, 1.0, a)) * (0.75 + 0.2 * aSeed.w) * smoothstep(0.0, 14.0, min(m.x, m.y)) * (1.0 - smoothstep(0.62, 0.88, aBorn.x));
  p = (p + uBox.xy) / uWin; gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);   // (the card in the window)
  gl_PointSize = (1.0 + 1.5 * aSeed.w) * mix(0.7, 1.0, smoothstep(0.47, 1.0, uGrain)) * uDpr + 1.0;
}`;
const DUST_FRAG = `precision highp float; varying float vA; varying vec3 vC;
void main() { float k = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * vA; gl_FragColor = vec4(vC * k, k); }`;

// in the cards' fragment shader (its uSize: the card, CSS px)
export const WEAR_DECL = `uniform float uWear, uWearIn, uWStep, uWT, uGrain; uniform vec3 uWTone;   // uWear: -1 off, 0 .. 1 how far the circles have opened; uWearIn 1: the card shows in them, 0: where they are not
${FIELD}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
${WORN}
float wearAt(vec2 pt) {
  float g = uWear <= 0.0 ? 0.0 : uWear >= 1.0 ? 1.0 : worn(pt, burnD(pt, uWear, uWStep, uWT * RUN)) * smoothstep(0.0, 0.02, uWear);
  return uWearIn > 0.5 ? g : 1.0 - g;
}
`;
export const WEAR_DEFINES = { RUN: RUN.toFixed(1) };
// the holes' torn shapes, one table for every card, made in idle time (or at once, if a tab is pressed before)
const data = new Uint8Array(EDGE_N * ROWS * 4), tex = new THREE.DataTexture(data, EDGE_N, ROWS);
tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
let edges = null, made = 0;
function bake(ms) {
  edges = edges || createBurnEdges(SPOTS.map(([x, y, s]) => [x, y, s * SHAPE_P, 0.75]));
  const n16 = (x) => Math.max(0, Math.min(65535, Math.round(x / 4 * 65535))), t0 = performance.now();
  while (made <= SHAPE_N && performance.now() - t0 < ms) {
    edges.update(made / SHAPE_N * SHAPE_P); const src = edges.tex.image.data;
    for (let i = 0; i < BN; i++) for (let j = 0; j < EDGE_N; j++) {
      const a = n16(src[i * EDGE_N + j]), b = n16(src[i * EDGE_N + (j + 1) % EDGE_N]), o = ((made * BN + i) * EDGE_N + j) * 4;
      data[o] = a >> 8; data[o + 1] = a & 255; data[o + 2] = b >> 8; data[o + 3] = b & 255;
    }
    made++;
  }
  if (made > SHAPE_N) tex.needsUpdate = true;
  return made > SHAPE_N;
}
export function warmWear(renderer, then) {
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 100);
  const go = () => { if (bake(5)) { renderer.initTexture(tex); idle(then); } else idle(go); }; idle(go);
}
export const wearReady = () => { if (made <= SHAPE_N) bake(1e9); };
const U = (v) => ({ value: v });
export function wearUniforms() {
  const mx = Math.random() < 0.5, my = Math.random() < 0.5, j = () => (Math.random() - 0.5) * 0.1;
  return { uWear: U(-1), uWearIn: U(0), uWStep: U(0), uWT: U(0), uGrain: U(1), uWTone: U(new THREE.Vector3(...TONE, 0)), uEdge: U(tex), uWSeed: U(new THREE.Vector2(5 + 40 * Math.random(), 5 + 40 * Math.random())),
    uSpot: U(SPOTS.map(([x, y, s, k]) => new THREE.Vector4((mx ? 1 - x : x) + j(), (my ? 1 - y : y) + j(), s, k))) };
}
// u: -1 off; t: its clock (s); w, h: the card (CSS px)
export function setWear(un, u, isIn, t, w, h) {
  un.uWear.value = u; if (u < 0) return;
  un.uWearIn.value = isIn ? 1 : 0; un.uWStep.value = Math.round(Math.min(1, u) * SHAPE_N); un.uWT.value = t; un.uGrain.value = Math.min(w, h) / 640;
}
// the dust of the cards that go: cards [{ m: the card's uniforms, tex, box: [x, y, w, h] }], over dur s
export function createWearDust(scene) {
  let geo = null, geoDur = 0; const pool = []; let live = [];
  return {
    start(cards, dur, dpr, vw, vh) {
      const N = vw < 700 ? 260 : 620;
      if (!geo || geoDur !== dur) {
        if (geo) geo.dispose(); geoDur = dur; geo = new THREE.BufferGeometry();
        const seed = new Float32Array(N * 4).map(() => Math.random()), born = new Float32Array(N * 4);
        for (let i = 0; i < N; i++) { const u = 0.04 + 0.76 * Math.random(); born.set([u, Math.round(u * SHAPE_N), u * dur, 0.015], i * 4); }
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4)); geo.setAttribute('aBorn', new THREE.BufferAttribute(born, 4));
      }
      this.stop();
      live = cards.map((c, i) => {
        let p = pool[i];
        if (!p) {
          p = pool[i] = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, defines: WEAR_DEFINES, transparent: true, depthTest: false, depthWrite: false,
            blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
            uniforms: { uT: U(0), uDpr: U(1), uGrain: U(1), uCover: U(null), uSize: U(new THREE.Vector2()), uWin: U(new THREE.Vector2()), uBox: U(new THREE.Vector4()), uEdge: U(tex), uWSeed: U(null), uSpot: U(null) } }));
          p.frustumCulled = false; p.renderOrder = 5; scene.add(p);
        }
        p.geometry = geo; const u = p.material.uniforms, [x, y, w, h] = c.box;
        u.uDpr.value = dpr; u.uGrain.value = Math.min(w, h) / 640; u.uCover.value = c.tex; u.uSize.value.set(w, h); u.uWin.value.set(vw, vh); u.uBox.value.set(x, y, w, h); u.uWSeed.value = c.m.uWSeed.value; u.uSpot.value = c.m.uSpot.value;
        return { p, y, at: c.at || 0 };
      });
    },
    move(t, dy) { for (const l of live) { l.p.visible = t < geoDur + DUST_LIFE; l.p.material.uniforms.uT.value = t - l.at; l.p.material.uniforms.uBox.value.y = l.y - dy; } },
    hold() { for (const l of live) { l.p.visible = true; l.p.material.uniforms.uT.value = 1e3; } },   // (every grain long gone: nothing to see, its program made)
    stop() { for (const l of live) l.p.visible = false; live = []; },
  };
}

// The story page's first switch (fahmi, Nov 24: "make the thumbnail switch with the text using the reveal of the home
// hero text"; 21:33 "this section should follow the scroll"): as the page scrolls, the cover dissolves into the wall and
// the intro text comes up in its place, both in the hero text's uneven blotches (core/glsl/composite9.frag.glsl inkUp, the same noise and ramps; the
// cover's cells 2.5x larger); scrolling back up rewinds it exactly (one seed both ways, so turning round mid-way never
// pops). One small WebGL canvas over the cover box draws the wall colour over the (still running) live cover where
// it has gone, and the text over that. p runs 0 (the cover) .. 1 (the text), set from the scroll (set(): stops where the scroll stops,
// nothing runs on); to() plays it on a clock, kept for the close's quick way back to the cover. The page's
// picture for the open and close (project-detail.js paint) leaves this canvas out: those always show the cover.
import NOISE from '../core/glsl/burn7-noise.glsl?raw';
import { createBurnEdges, EDGE_N } from '../core/burn-edges.js';
import { stoneImg, stoneSize, stoneVeil } from './project-stone.js';

const FWD = 2.0, BACK = 1.4, LIGHT_WALL = [236, 235, 233], DARK_WALL = [16, 16, 16];

const VERT = 'attribute vec2 a; varying vec2 vUv; void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }';
const FRAG = `precision highp float;
uniform sampler2D uText, uStone; uniform vec2 uSize, uOff, uTile; uniform float uP, uK, uStoneOn, uBare; uniform vec3 uWall; varying vec2 vUv;
${NOISE}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
float inkUp(vec2 pt, float u, vec2 o) {
  float big = rv01(bgn(pt / 30.0 + o) + 0.3 * bgn(pt / 13.0 + o.yx));
  float rise = 0.35 + 0.2 * rv01(bgn(pt / 34.0 + o + 6.4));
  float s0 = 0.5 * big - 0.12;
  float aL = smoothstep(s0, s0 + rise, u);
  float fine = rv01(bgn(pt / 3.2 + o.yx + 2.7) + 0.4 * bgn(pt / 7.0 + o + 9.1));
  float aF = smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
  return aL * aF * smoothstep(0.0, 0.06, u);       // (exactly nothing at u 0: the cover untouched at rest)
}
void main() {
  vec2 pt = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float uc = clamp(uP / 0.55, 0.0, 1.0), ut = clamp((uP - 0.2) / 0.8, 0.0, 1.0);
  float aw = inkUp(pt / uK, uc, vec2(11.3, 4.1));  // the wall over the cover, in blotches
  vec4 t = texture2D(uText, vUv) * inkUp(pt, ut, vec2(3.1, 7.7));
  // the page's own stone, where it lies under this box (uOff, CSS px), so what covers the cover is the wall round it; once
  // the cover is gone (uBare) nothing: the page itself shows
  vec3 wall = mix(uWall, texture2D(uStone, fract((pt + uOff) / uTile)).rgb, uStoneOn);
  gl_FragColor = t + vec4(wall, 1.0) * aw * (1.0 - uBare) * (1.0 - t.a);
}`;

// reduced motion (his plan, Dec 3): a plain fade instead, by the scroll: the cover out, then the text in
const FADE_FRAG = FRAG.slice(0, FRAG.indexOf('void main()')) + `void main() {
  vec2 pt = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec4 t = texture2D(uText, vUv) * smoothstep(0.35, 0.6, uP);
  vec3 wall = mix(uWall, texture2D(uStone, fract((pt + uOff) / uTile)).rgb, uStoneOn);
  gl_FragColor = t + vec4(wall, 1.0) * smoothstep(0.0, 0.42, uP) * (1.0 - uBare) * (1.0 - t.a);
}`;

// (fahmi, Dec 3: "dissolve at several point and like burned image", then "dinamic ... like our transition Hero to the
// showcase", then "not smooth, not like appear arthefact from the dust ... more match with our site style"; Beam's cover
// for now) the same switch as crumbling plaster: the cover breaks away near its middle, then in more places, small late
// holes open between them, all grow and meet and leave the stone, and the intro inks in where it has gone. The holes are
// the hero burn's (burn-multi.glsl, burn-edges.js: its torn shapes, each turning slowly about its hole, a wandering
// crinkle), on a clock that runs only part-way through; the edge wears away grain by grain, as the intro text comes in
// (fahmi, Dec 3 10:35: "drop shadow make it bad, not natural look": no shadow, no lip, no cut), and grains of it drift
// off. (10:52: "dinamic is mean like before, the circle running with different size") small and big holes at once, each
// edge running round its hole, the small ones quicker. How far it has gone is p's alone.
// (11:30: the other story pages' covers too, each with holes of its own; seed: where its noise is read;
// tone: the worn band's width, its grains' softness and how much dark dust shows; a black cover's on pale stone read as ink
// specks at the others' values)
const COVERS = {                                     // (a hole: in the box, x and y 0..1 from the top left; when it opens; its size; ten each)
  'selected-01': { seed: [0, 0], spots: [[0.54, 0.46, 0, 1.15], [0.20, 0.27, 0.08, 1.6], [0.83, 0.70, 0.14, 0.8], [0.30, 0.84, 0.20, 0.55], [0.80, 0.14, 0.27, 1.45], [0.05, 0.66, 0.34, 0.65], [0.60, 0.97, 0.40, 1.5],
    [0.40, 0.09, 0.05, 0.5], [0.68, 0.84, 0.03, 0.55], [0.94, 0.37, 0.10, 0.5]] },
  'selected-02': { seed: [17.3, 5.1], spots: [[0.72, 0.34, 0, 1.25], [0.24, 0.74, 0.06, 1.5], [0.34, 0.20, 0.13, 0.75], [0.93, 0.82, 0.18, 1.3], [0.07, 0.36, 0.25, 0.9], [0.55, 0.92, 0.32, 0.65], [0.50, 0.02, 0.36, 1.5],
    [0.50, 0.58, 0.04, 0.5], [0.12, 0.10, 0.09, 0.55], [0.74, 0.66, 0.11, 0.5]] },
  'selected-03': { seed: [4.7, 23.9], tone: [0.6, 0.2, 0.12], spots: [[0.30, 0.50, 0, 1.2], [0.76, 0.76, 0.07, 1.55], [0.64, 0.22, 0.12, 0.8], [0.12, 0.10, 0.20, 1.35], [0.95, 0.40, 0.26, 0.7], [0.16, 0.90, 0.30, 0.95], [0.90, 0.04, 0.38, 1.4],
    [0.50, 0.66, 0.04, 0.5], [0.40, 0.14, 0.08, 0.55], [0.46, 0.92, 0.12, 0.5]] },
  'selected-04': { seed: [31.1, 12.7], spots: [[0.44, 0.66, 0, 1.1], [0.80, 0.30, 0.07, 1.6], [0.16, 0.42, 0.13, 0.85], [0.78, 0.88, 0.19, 0.6], [0.22, 0.05, 0.24, 1.4], [0.08, 0.92, 0.31, 1.3], [0.98, 0.64, 0.37, 1.2],
    [0.52, 0.16, 0.05, 0.5], [0.28, 0.80, 0.03, 0.55], [0.62, 0.48, 0.10, 0.5]] },
  // (fahmi, Dec 8: Ovid and Floral crumble as the Selected covers do, not a fade; holes of their own)
  'recent-01': { seed: [9.4, 27.2], spots: [[0.50, 0.40, 0, 1.2], [0.18, 0.70, 0.07, 1.5], [0.84, 0.24, 0.13, 0.85], [0.70, 0.86, 0.19, 0.6], [0.10, 0.12, 0.25, 1.4], [0.92, 0.60, 0.31, 1.25], [0.38, 0.98, 0.37, 1.45],
    [0.62, 0.62, 0.04, 0.5], [0.30, 0.30, 0.09, 0.55], [0.56, 0.08, 0.12, 0.5]] },
  'recent-02': { seed: [22.6, 8.3], spots: [[0.46, 0.54, 0, 1.15], [0.78, 0.20, 0.06, 1.55], [0.20, 0.36, 0.12, 0.8], [0.86, 0.80, 0.18, 0.65], [0.14, 0.88, 0.24, 1.35], [0.96, 0.46, 0.30, 1.2], [0.52, 0.02, 0.36, 1.5],
    [0.34, 0.68, 0.05, 0.5], [0.66, 0.38, 0.03, 0.55], [0.28, 0.12, 0.10, 0.5]] },
};
const TONE = [1, 0.07, 0.35];
const BURN_END = 0.55, SHAPE_P = 0.6, SHAPE_N = 240;   // (the cover's share of p; the hero burn's p at the cover's end; the shapes' steps to there: the same shape at the same p both ways)
const BN = 10, ROWS = BN * (SHAPE_N + 1);   // (the shapes' table: a row a hole, a step, each step made when first needed and kept, so a grain of dust keeps the edge it came off)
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
const BURN_FRAG = FRAG.slice(0, FRAG.indexOf('void main()')).replace(NOISE, () => FIELD).replace('uniform vec2 uSize, uOff', 'uniform vec2 uOff') + `
uniform float uT, uStep; uniform vec3 uTone;
// how far it has worn away at a pixel: in a band of uneven width along the edge, through a fixed grain (inkUp's fine one)
float worn(vec2 pt, float d) {
  float k = clamp(uSize.y / 640.0, 0.55, 1.0), W = (34.0 + 50.0 * rv01(1.4 * bgn(pt / (52.0 * k) + 21.0))) * k * uTone.x;   // (the field is steeper than 1 and the grain is mostly mid: about 12 to 30 px to see)
  float v = clamp(0.5 - d / W, 0.0, 1.0);
  if (v <= 0.0 || v >= 1.0) return v;
  float f = max(k, 0.75), g = rv01(0.75 * bgn(pt / (2.4 * f) + 2.7) + 0.8 * bgn(pt / (6.5 * f) + 9.1) + 0.5 * bgn(pt / (15.0 * f) + 4.3));
  return smoothstep(g - uTone.y, g + uTone.y, (1.0 + 2.0 * uTone.y) * v - uTone.y);
}
void main() {
  vec2 pt = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float uc = clamp(uP / ${BURN_END}, 0.0, 1.0), ut = clamp((uP - 0.2) / 0.8, 0.0, 1.0);   // (the cover's and the text's shares: as in FRAG)
  float on = smoothstep(0.0, 0.02, uc), d = uc >= 1.0 ? -1e3 : burnD(pt, uc, uStep, uT), gone = uc >= 1.0 ? 1.0 : worn(pt, d) * on;
  vec4 t = texture2D(uText, vUv) * inkUp(pt, ut, vec2(3.1, 7.7)) * gone;   // (only where it has gone)
  vec3 wall = mix(uWall, texture2D(uStone, fract((pt + uOff) / uTile)).rgb, uStoneOn);
  vec4 hole = vec4(wall, 1.0) * (1.0 - uBare);
  gl_FragColor = t + hole * gone * (1.0 - t.a);
}`;
// The dust (the coin's soft round grains, relief-mesh.js DUST_VERT): grains of the cover in its own colour there (its still,
// .pd-big). Each is let go at a random place and finds the edge as it was then (the same field), only where that edge was
// moving on into the cover; it drifts a little out into the hole, falls gently and fades over 0.6 to 1.2 s, on one slow
// air. Its whole path is worked out from its birth: no flicker.
const DUST = 4096, DUST_LIFE = 1.2;                  // (places: about a tenth of them show at once)
const DUST_VERT = `precision highp float;
attribute vec4 aSeed, aBorn;                         // x, y 0..1, two random numbers; its u, step, clock, and how far on to look (u)
uniform float uT, uDpr, uFade; uniform vec3 uTone; uniform sampler2D uCover; varying float vA; varying vec3 vC;
${FIELD}
void main() {
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 1.0; vA = 0.0; vC = vec3(1.0);
  float age = uT - aBorn.z, life = 0.6 + 0.6 * aSeed.z;
  if (aBorn.x <= 0.0 || age < 0.0 || age >= life) return;
  vec2 p = aSeed.xy * uSize, g = vec2(0.0); float d = 0.0;
  for (int i = 0; i < 5; i++) {
    d = burnD(p, aBorn.x, aBorn.y, aBorn.z);
    if (abs(d) > 90.0) return;                       // (not near an edge: none here)
    g = vec2(burnD(p + vec2(1.5, 0.0), aBorn.x, aBorn.y, aBorn.z), burnD(p + vec2(0.0, 1.5), aBorn.x, aBorn.y, aBorn.z)) - d;
    g /= 1.5; p -= g * clamp(d / max(dot(g, g), 0.25), -30.0, 30.0);
  }
  if (abs(burnD(p, aBorn.x, aBorn.y, aBorn.z)) > 3.0) return;
  if (burnD(p, aBorn.x + aBorn.w, aBorn.y, aBorn.z + 0.5) > -0.15) return;       // (only where it moves on)
  if (bgn(p / 46.0 + 5.0 + 0.4 * aBorn.z) < 0.5 * aSeed.w - 0.22) return;       // (in soft puffs along it, not evenly)
  vec2 n = -g / max(length(g), 1e-3); float a = age / life, e = 1.0 - (1.0 - a) * (1.0 - a), k = clamp(uSize.y / 640.0, 0.6, 1.0);
  vC = texture2D(uCover, (p - n * 3.0) / uSize).rgb;
  float soft = mix(uTone.z, 1.0, smoothstep(0.1, 0.8, vC.g));       // (the logo's black grains: faint, or they read as dirt)
  vec2 air = vec2(bgn(p / 150.0 + vec2(0.16 * uT, 3.0)), 0.5 * bgn(p / 150.0 + vec2(8.0, 0.16 * uT)));
  p += (n * (5.0 + 13.0 * aSeed.w) * e + vec2(0.0, 1.0) * (6.0 * a + (14.0 + 20.0 * aSeed.w) * a * a) + air * 22.0 * a) * k;
  vec2 m = min(p, uSize - p);                        // (gone before the canvas ends)
  vA = smoothstep(0.0, 0.12, a) * (1.0 - smoothstep(0.45, 1.0, a)) * (0.75 + 0.2 * aSeed.w) * soft * uFade * smoothstep(0.0, 14.0, min(m.x, m.y)) * (1.0 - smoothstep(0.62, 0.88, aBorn.x));
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = (1.0 + 1.5 * aSeed.w) * mix(0.7, 1.0, smoothstep(300.0, 640.0, uSize.y)) * uDpr + 1.0;
}`;
const DUST_FRAG = `precision highp float; varying float vA; varying vec3 vC;
void main() { float k = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * vA; gl_FragColor = vec4(vC * k, k); }`;

// The intro's Visit site: fahmi's Figma Intro pill 538:149 (83 x 39, a 1.5 px bevel round a 36 px face), drawn here in
// its three states (Rest, Hover, Pressed: the link laid over it sets which, no move on press). The same stone as the
// bar's and the footer's CSS pills (project-detail.js .stone): the bevel's and face's gradients, the face's three soft
// lights, a faint procedural grain, its label (GFS 12/24, -0.24 px, caps, a 0.4 px light under it) and the inset shadows.
const STONE = {
  rest: { b: [['#fbfaf8', 0], ['#e3e1dc', 0.45], ['#ada9a1', 1]], f: [['#f5f4f1', 0], ['#ecebe8', 0.55], ['#dedcd7', 1]], k: 1, tc: '#34312c', ty: 0.4,
    sh: [[0, -4, 5, 'rgba(0,0,0,0.05)'], [-0.75, -1.5, 1.6, 'rgba(0,0,0,0.13)'], [0.5, 1, 0.6, 'rgba(255,255,255,0.95)']] },
  hover: { b: [['#efeeeb', 0], ['#dddbd6', 0.45], ['#bdbab3', 1]], f: [['#ebeae7', 0], ['#e4e3df', 0.55], ['#d8d6d1', 1]], k: 0.6, tc: '#2b2925', ty: 0.4,
    sh: [[-0.75, -1.25, 1.4, 'rgba(0,0,0,0.11)'], [0.5, 1, 0.6, 'rgba(255,255,255,0.6)']] },
  pressed: { b: [['#a9a59d', 0], ['#d2d0ca', 0.5], ['#f7f6f3', 1]], f: [['#d4d2cd', 0], ['#dddbd7', 0.4], ['#e5e4e0', 1]], k: 0.4, tc: '#837e78', ty: 1,
    sh: [[-0.5, -1, 0.5, 'rgba(255,255,255,0.5)'], [0.75, 2, 2.5, 'rgba(0,0,0,0.26)']] },
};
// the face's lights (Figma's radial fills, as fractions of the face: centre x, y, radius x, y; colour, alpha at rest)
const LIGHTS = [[0.5, 1, 1, 0.625, '255,255,255', 0.2], [0.2, 0.3667, 0.625, 0.3333, '143,138,128', 0.1], [0.7444, 0.625, 0.5556, 0.3125, '255,255,255', 0.35]];
const PILL_H = 39, PILL_R = 21, FACE_R = 18, BEVEL = 1.5, BORDER_DEG = 172.45, FACE_DEG = 172.77;
let grainTile = null;
function grain() {                                   // a small tile of dark specks (made once, at random)
  if (grainTile) return grainTile;
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), im = g.createImageData(96, 96);
  for (let i = 0; i < im.data.length; i += 4) { const r = Math.random(); im.data[i] = 51; im.data[i + 1] = 48; im.data[i + 2] = 43; im.data[i + 3] = Math.round(r * r * 255 * 0.5); }
  g.putImageData(im, 0, 0); return (grainTile = c);
}
const cssGrad = (g, deg, x, y, w, h, stops) => {     // a CSS linear-gradient(deg) over the box x, y, w, h
  const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), L = Math.abs(w * dx) + Math.abs(h * dy), cx = x + w / 2, cy = y + h / 2;
  const lg = g.createLinearGradient(cx - dx * L / 2, cy - dy * L / 2, cx + dx * L / 2, cy + dy * L / 2);
  for (const [c, o] of stops) lg.addColorStop(o, c);
  return lg;
};
export function drawStonePill(g, x, y, w, label, state, dpr) {
  const S = STONE[state] || STONE.rest, h = PILL_H;
  g.save();
  g.fillStyle = cssGrad(g, BORDER_DEG, x, y, w, h, S.b); g.beginPath(); g.roundRect(x, y, w, h, PILL_R); g.fill();
  const fx = x + BEVEL, fy = y + BEVEL, fw = w - 2 * BEVEL, fh = h - 2 * BEVEL;
  const face = () => { g.beginPath(); g.roundRect(fx, fy, fw, fh, FACE_R); };
  face(); g.clip();
  g.fillStyle = cssGrad(g, FACE_DEG, fx, fy, fw, fh, S.f); g.fillRect(fx, fy, fw, fh);
  for (const [cx, cy, rx, ry, rgb, a] of LIGHTS) {
    g.save(); g.translate(fx + cx * fw, fy + cy * fh); g.scale(rx * fw, ry * fh);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, `rgba(${rgb},${a * S.k})`); rg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = rg; g.fillRect(-2, -2, 4, 4); g.restore();
  }
  g.save(); g.globalAlpha = 0.1; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(fx, fy, fw, fh); g.restore();
  g.font = '400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '-0.24px';
  const t = label.toUpperCase(), lw = g.measureText(t).width, m = g.measureText('HG'), A = m.fontBoundingBoxAscent || 9.6, D = m.fontBoundingBoxDescent || 2.4;
  g.save(); g.shadowColor = 'rgba(255,255,255,0.85)'; g.shadowBlur = 0; g.shadowOffsetX = 0.4 * dpr; g.shadowOffsetY = S.ty * dpr;
  g.fillStyle = S.tc; g.fillText(t, x + (w - lw) / 2, fy + (fh - 24) / 2 + (24 - A - D) / 2 + A); g.restore();
  for (const [ox, oy, b, c] of S.sh) {               // inset shadows: a ring round the face, only its shadow falls inside
    g.save(); g.shadowColor = c; g.shadowBlur = b * dpr; g.shadowOffsetX = ox * dpr; g.shadowOffsetY = oy * dpr; g.fillStyle = '#000';
    g.beginPath(); g.rect(fx - 20, fy - 20, fw + 40, fh + 40); g.roundRect(fx, fy, fw, fh, FACE_R); g.fill('evenodd'); g.restore();
  }
  g.restore();
}
export const stonePillWidth = (g, label) => {        // the pill's width for its label (14 px each side of it, and the bevel)
  g.save(); g.font = '400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '-0.24px';
  const w = Math.round(g.measureText(label.toUpperCase()).width + 28 + 2 * BEVEL); g.restore(); return w;
};

// box: the cover's box (the canvas goes in it); cover: the cover itself (hidden once fully gone); paras: the intro;
// visit: the Visit site link (laid over the drawn pill, clickable once the text is in)
export function createStoryReveal({ box, cover, paras, visit, reducedMotion = false, page = null, burn = '', dark = false }) {   // (dark: a Recent Work page, fahmi Dec 8)
  const WALL = dark ? DARK_WALL : LIGHT_WALL, INK = dark ? 'rgb(236, 235, 233)' : 'rgb(29, 27, 24)';   // (burn: the project's slug, for its holes)
  const holes = COVERS[burn], burning = !!holes && !reducedMotion;
  const cv = document.createElement('canvas');
  cv.className = 'ps-gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { set() {}, to() {}, resize() {}, destroy() {}, p: 0 };   // (no WebGL: the cover stays; Visit site is on the bar. Dec 27: set() too, project-detail.js calls it on every scroll)
  box.appendChild(cv);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, burning ? BURN_FRAG : reducedMotion ? FADE_FRAG : FRAG)); gl.linkProgram(pr);
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const uP = U('uP'), uSize = U('uSize'), uK = U('uK');
  gl.uniform3f(U('uWall'), WALL[0] / 255, WALL[1] / 255, WALL[2] / 255); gl.uniform1i(U('uText'), 0); gl.uniform1i(U('uStone'), 1); gl.uniform1f(uK, 2.5);
  const uOff = U('uOff'), uTile = U('uTile'), uStoneOn = U('uStoneOn'), uBare = U('uBare');
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  // the stone as a texture at the screen's own size (the browser's own smoothing: the same grain as the page's background)
  const stoneTex = gl.createTexture(); let stoneKey = '';
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, stoneTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...WALL, 255]));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  // the crumbling: the hero's torn shapes (burn-edges.js), as a 16-bit table; its clock (s), running only part-way
  const edges = burning ? createBurnEdges(holes.spots.map(([x, y, s]) => [x, y, s * SHAPE_P, 0.75])) : null;
  const edgeTex = burning ? gl.createTexture() : null, edgePx = burning ? new Uint8Array(EDGE_N * BN * 4) : null, uT = U('uT'), uStep = U('uStep');
  const made = new Set(); let step = 0, clock = 0, liveRaf = 0, liveLast = 0;
  let du = null, dp = null, dBuf = null, dNext = 0, dOwed = 0, dLast = -9, uLast = 0, fade = 1, closing = false;   // (the dust)
  if (burning) {
    gl.uniform4fv(U('uSpot'), holes.spots.flat()); gl.uniform2fv(U('uSeed'), holes.seed); gl.uniform3fv(U('uTone'), holes.tone || TONE); gl.uniform1i(U('uEdge'), 2);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, edgeTex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, EDGE_N, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) > 2) {
      dp = gl.createProgram(); gl.attachShader(dp, sh(gl.VERTEX_SHADER, DUST_VERT)); gl.attachShader(dp, sh(gl.FRAGMENT_SHADER, DUST_FRAG));
      gl.bindAttribLocation(dp, 0, 'aSeed'); gl.bindAttribLocation(dp, 1, 'aBorn'); gl.linkProgram(dp); gl.useProgram(dp);
      du = Object.fromEntries(['uSize', 'uT', 'uDpr', 'uFade'].map((n) => [n, gl.getUniformLocation(dp, n)]));
      gl.uniform4fv(gl.getUniformLocation(dp, 'uSpot'), holes.spots.flat()); gl.uniform2fv(gl.getUniformLocation(dp, 'uSeed'), holes.seed); gl.uniform3fv(gl.getUniformLocation(dp, 'uTone'), holes.tone || TONE); gl.uniform1i(gl.getUniformLocation(dp, 'uEdge'), 2);
      dBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferData(gl.ARRAY_BUFFER, DUST * 32, gl.DYNAMIC_DRAW);
      gl.uniform1i(gl.getUniformLocation(dp, 'uCover'), 3);
      const ct = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, ct);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([250, 250, 250, 255]));
      gl.useProgram(pr);
    }
  }
  let coverIn = false;
  function coverTex() {                              // the cover's still, small, once (a grain keeps its colour)
    const big = cover && cover.querySelector('canvas.pd-big'); if (coverIn || !big || !big.width) return;
    coverIn = true;
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(1, Math.round(512 * big.height / big.width));
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, c.width, c.height);
    gl.activeTexture(gl.TEXTURE3); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.activeTexture(gl.TEXTURE0);
  }
  function shapes() { step = Math.round(Math.min(1, p / BURN_END) * SHAPE_N); bake(step); }
  function bake(step) {
    if (made.has(step)) return;
    made.add(step); edges.update(step / SHAPE_N * SHAPE_P);
    const src = edges.tex.image.data, n16 = (x) => Math.max(0, Math.min(65535, Math.round(x / 4 * 65535)));
    for (let i = 0; i < BN; i++) for (let j = 0; j < EDGE_N; j++) {
      const a = n16(src[i * EDGE_N + j]), b = n16(src[i * EDGE_N + (j + 1) % EDGE_N]), o = (i * EDGE_N + j) * 4;
      edgePx[o] = a >> 8; edgePx[o + 1] = a & 255; edgePx[o + 2] = b >> 8; edgePx[o + 3] = b & 255;
    }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, edgeTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, step * BN, EDGE_N, BN, gl.RGBA, gl.UNSIGNED_BYTE, edgePx);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.activeTexture(gl.TEXTURE0);
  }
  const alive = () => burning && !dead && p > 0 && p < BURN_END, dusty = () => !!dp && !dead && clock - dLast < DUST_LIFE;
  // ready before the first scroll, while the page is idle: the shapes' table, the cover's colours, both shaders drawn once
  // (unseen: the canvas is hidden at 0), or the first scroll would wait for them
  let warm = 0, warmT = 0, warmed = false;
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(() => f({ timeRemaining: () => 4 }), 24);
  function warmUp(d) {
    if (dead || warm > SHAPE_N) return;
    if (!liveRaf && !warmed && p === 0) {
      warmed = true; if (dp) coverTex();
      const q = p, l = dLast; p = BURN_END * 0.5; dLast = clock; draw(); p = q; dLast = l; gl.clear(gl.COLOR_BUFFER_BIT);
    } else do bake(warm++); while (warm <= SHAPE_N && d.timeRemaining() > 5);
    idle(warmUp);
  }
  if (burning) warmT = setTimeout(() => idle(warmUp), 1200);   // (after the page has opened)
  const births = new Float32Array(64 * 8);
  function shed(dt) {                                // new grains: as many as the edge has moved on since the last frame, and a few at rest
    const u = Math.min(1, p / BURN_END), on = u - uLast; uLast = u;
    if (!dp || !alive() || closing) { dOwed = 0; return; }
    dOwed = Math.min(44, dOwed + (Math.max(0, on) * 5200 + dt * 260) * Math.min(1, Math.max(0.2, w * h / 9e5)));   // (a smaller cover, fewer)
    const n = Math.min(Math.floor(dOwed), DUST - dNext); if (n < 1) return;
    dOwed -= n; coverTex();
    for (let i = 0; i < n; i++) births.set([Math.random(), Math.random(), Math.random(), Math.random(), u, step, clock, Math.max(0, on) > 0 ? 0.01 : 0], i * 8);
    gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferSubData(gl.ARRAY_BUFFER, dNext * 32, births.subarray(0, n * 8));
    dNext = (dNext + n) % DUST; dLast = clock;
  }
  function liveTick(now) {                           // (a hidden tab gets no frames: it rests)
    liveRaf = 0;
    if (!alive() && !dusty()) { liveLast = 0; uLast = Math.min(1, p / BURN_END); if (!dead) { cv.style.visibility = p > 0 ? '' : 'hidden'; if (p > 0) draw(); } return; }
    const dt = liveLast ? Math.min(0.05, (now - liveLast) / 1000) : 0; clock += dt; liveLast = now;
    fade = Math.min(1, Math.max(0, fade + (closing ? -dt / 0.15 : dt / 0.3)));
    shapes(); shed(dt); draw(); liveRaf = requestAnimationFrame(liveTick);
  }
  gl.activeTexture(gl.TEXTURE0);
  function stone() {                                 // 0 .. 1: how far the page shows its stone; its texture made when first needed
    const im = page && stoneImg(), k = im ? 1 - stoneVeil(page) : 0;
    if (k <= 0) return 0;
    const [tw, th] = stoneSize(), dpr = Math.min(window.devicePixelRatio || 1, 2), key = tw + '@' + dpr;
    if (key !== stoneKey) {
      stoneKey = key;
      const c = document.createElement('canvas'); c.width = Math.round(tw * dpr); c.height = Math.round(th * dpr);
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, stoneTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.activeTexture(gl.TEXTURE0);
    }
    const b = box.getBoundingClientRect(), e = page.getBoundingClientRect();   // (the wall is still, tiled from the page's box: fahmi, Dec 2)
    gl.uniform2f(uTile, tw, th); gl.uniform2f(uOff, b.left - e.left, b.top - e.top);
    return k;
  }
  let w = 0, h = 0, p = 0, target = 0, raf = 0, last = 0, rate = 0, dead = false, pillState = 'rest', hovered = false;
  // the link over the pill sets its state: hovered (a mouse), pressed (any pointer, held); drawn again on each change
  const setPill = (st) => { if (dead || st === pillState) return; pillState = st; drawText(); apply(); };
  if (visit) {
    visit.addEventListener('pointerenter', (e) => { hovered = e.pointerType === 'mouse'; setPill(hovered ? 'hover' : 'rest'); });
    visit.addEventListener('pointerleave', () => { hovered = false; setPill('rest'); });
    visit.addEventListener('pointerdown', () => setPill('pressed'));
    for (const ev of ['pointerup', 'pointercancel']) visit.addEventListener(ev, () => setPill(hovered ? 'hover' : 'rest'));
  }
  // the intro as the page set it (his Figma: GFS Neohellenic 20/24 caps, 1.3 px tracking, 480 wide, 16 between
  // paragraphs, Visit site 60 below), in ink on the wall, centred in the box; phones smaller
  function drawText() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), c = document.createElement('canvas');
    c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // (fahmi, Dec 2 22:40, phones: "text for the content and text for image look same") at 13 px caps the intro read
    // like the 12 px caps captions: phones now draw it at 16/22 across the box's width, a step smaller (14, then 13) only
    // when an intro would not fit its box at that size
    const small = w < 600, pillH = PILL_H;
    let fs, lh, pg, gv, tw, blocks, textH;
    const lines = (t) => {                           // wrapped as the browser would, at word gaps
      const out = [];
      for (const part of small ? [t] : t.split('\n')) {   // (fahmi, Dec 3: the copy's own enters hold on desktop; phones wrap on their own)
        let cur = '';
        for (const word of part.toUpperCase().split(/\s+/).filter(Boolean)) { const next = cur ? cur + ' ' + word : word; if (cur && g.measureText(next).width > tw) { out.push(cur); cur = word; } else cur = next; }
        if (cur) out.push(cur);
      }
      return out;
    };
    for (const [f, l, gp, gg, tr] of small ? [[16, 22, 12, 20, 0.8], [16, 20, 10, 16, 0.8], [14, 20, 12, 20, 0.7], [13, 17, 10, 20, 0.6]] : [[20, 24, 16, 60, 1.3]]) {
      fs = f; lh = l; pg = gp; gv = gg; tw = small ? w - 16 : Math.min(480, w - 48);
      g.font = `400 ${fs}px "GFS Neohellenic", "Iowan Old Style", Georgia, serif`;
      if ('letterSpacing' in g) g.letterSpacing = tr + 'px';
      blocks = paras.map(lines); textH = blocks.reduce((s, b) => s + b.length * lh, 0) + pg * Math.max(0, blocks.length - 1);
      if (textH + (visit ? gv + pillH : 0) <= h - 8) break;
    }
    const m = g.measureText('HG'), A = m.fontBoundingBoxAscent || fs * 0.8, D = m.fontBoundingBoxDescent || fs * 0.2;
    let y = Math.round((h - textH - (visit ? gv + pillH : 0)) / 2);
    g.fillStyle = INK;
    blocks.forEach((b, i) => {
      for (const ln of b) { const lw = g.measureText(ln).width; g.fillText(ln, (w - lw) / 2, y + (lh - A - D) / 2 + A); y += lh; }
      if (i < blocks.length - 1) y += pg;
    });
    if (visit) {                                     // the stone pill (Figma 538:149), in the state the link has
      y += gv;
      const pw = stonePillWidth(g, 'Visit site'), px = Math.round((w - pw) / 2);
      drawStonePill(g, px, y, pw, 'Visit site', pillState, dpr);
      Object.assign(visit.style, { left: px + 'px', top: y + 'px', width: pw + 'px', height: pillH + 'px' });
    }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  function draw() {
    if (dead) return;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(uP, p); gl.uniform2f(uSize, w, h);
    if (burning) { shapes(); gl.uniform1f(uT, clock); gl.uniform1f(uStep, step); }
    gl.uniform1f(uStoneOn, stone()); gl.uniform1f(uBare, cover && p >= 1 ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!dusty()) return;
    gl.useProgram(dp); gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.uniform2f(du.uSize, w, h); gl.uniform1f(du.uT, clock); gl.uniform1f(du.uDpr, cv.width / w); gl.uniform1f(du.uFade, fade);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, DUST); gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(1); if (aLoc !== 0) gl.disableVertexAttribArray(0);
  }
  function apply() {
    cv.style.visibility = p > 0 || dusty() ? '' : 'hidden';   // (the last dust may still be falling away)
    if (cover) cover.style.visibility = p >= 1 ? 'hidden' : '';   // (gone under the wall: not drawn at all)
    if (visit) visit.classList.toggle('on', p > 0.6);   // (the text is whole by about 0.6)
    if (alive() || dusty()) { if (liveRaf) return; liveRaf = requestAnimationFrame(liveTick); }   // (the clock's own frame draws it: once a frame)
    if (p > 0) draw();
  }
  function resize() {
    if (dead) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.clientWidth; h = box.clientHeight;
    cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    drawText(); apply();
  }
  function tick(now) {
    raf = 0; if (dead) return;
    const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60; last = now;   // (a long frame never jumps it)
    p = target > p ? Math.min(target, p + dt * (rate || 1 / FWD)) : Math.max(target, p - dt * (rate || 1 / BACK));
    apply();
    if (p !== target) raf = requestAnimationFrame(tick); else last = 0;
  }
  function set(v) {                                  // the scroll's own position, drawn now (cancels any clock)
    if (dead) return;
    v = Math.min(1, Math.max(0, v));
    if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
    target = v; closing = false;
    if (v === p) return;
    p = v; apply();
  }
  function to(t, dur = 0) {                          // dur: this run's own length in s (the close: quickly back to the cover)
    if (dead) return;
    rate = dur > 0 ? 1 / dur : 0;
    if (t === target) return;
    target = t; closing = t < p;                     // (no dust left over the cover)
    if (reducedMotion) { p = t; apply(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  }
  resize();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 20px "GFS Neohellenic"'), document.fonts.load('400 14px "Geist"')]).then(() => { if (!dead) { drawText(); apply(); } }, () => {});
  return {
    set, to, resize,
    destroy() { dead = true; clearTimeout(warmT); if (raf) cancelAnimationFrame(raf); raf = 0; if (liveRaf) cancelAnimationFrame(liveRaf); liveRaf = 0; if (cover) cover.style.visibility = ''; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); },
    get p() { return p; },
  };
}

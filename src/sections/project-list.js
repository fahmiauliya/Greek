// Section part: the project cards of the dark room (scroll 11) drawn in WebGL, bending as they scroll, and the open:
// the page growing out around its project's image (fahmi's three frames).
//
// - The DOM cards (project-swap.js) stay as the layout: their boxes place the cards, take the clicks, the keyboard and
//   screen readers, and are the cards themselves where there is no WebGL. Here each card is a subdivided plane laid
//   exactly over its box and wrapped onto one shared cylinder about a horizontal axis: flat in the middle 70% of the
//   window, curving toward the viewer above and below (seen from inside the cylinder), in real perspective. Each shows its
//   project's whole cover, fitted to the card (project-detail.js makes that picture; the page shows the very same one).
// - Gooey scroll: the scroll's speed deepens the bend (toward 32 degrees) and stretches the cards along the scroll (up
//   to 3%, 1% squash across); when the scroll stops a spring settles it, barely overshooting. Drawn in
//   the scroll handler itself (in step with the page's own scroll); a frame loop only while that settles.
// - Open: the page blooms out around the image like ink in water. A picture of the page (painted by project-detail.js
//   from its own layout, without its image) is revealed behind a soft smoke front growing out from the card's box:
//   billowy, slowly curling lobes, a soft edge and thin wisps ahead. The other cards are covered by it. The image stays
//   clean on top and glides to its place on the page, growing about its centre to its size there (15% bigger than the
//   card). 1.1 s, slow in and out; where it lands the page itself takes over in the same frame. Close: the page goes
//   back to its top, then the smoke draws back into the card. Reduced motion: both are instant.
// - The cards' scroll effect waits until the room has arrived (the burn done): until then they sit still.
// - The cursor's water (the hero text's current, src/core/text-current.js, its own instance on this canvas): moving the
//   mouse over a cover (or a title) stirs it like water, bent and smeared along the cursor's path, calming back to the
//   exact picture. The hero's timings; its spatial sizes x COVER_WATER.scale (the covers are pictures, not 12 px letters).
//   One field over the window; new stirs only while the page is still (after a scroll, only once the water has calmed).
//   Off on touch screens, with reduced motion and while a page opens, is open or closes.
// Nothing runs at rest.
import { sound } from '../core/sound.js';
import { projectInfo } from '../projects/shell.js';
import * as THREE from 'three';
import { TEST, DPR_MAX } from '../core/hero-core.js';
import QUAD_VERT from '../core/glsl/hero.vert.glsl?raw';
import { createTextCurrent, CURRENT, CURRENT_TAPS } from '../core/text-current.js';
import { WEAR_DECL, WEAR_DEFINES, wearUniforms, setWear, warmWear, wearReady, createWearDust } from './tab-crumble.js';

// the water over the hero text's: its spatial sizes x scale (the push's width, the warp's cap, the blur's cap, the field's
// margin) and the push's share of the cursor's speed x push (the hero's moves 12 px letters; the same gesture must move a
// picture about as visibly); every timing is the hero's. The pictures keep their strength (no ink loss as on the letters)
export const COVER_WATER = { scale: 3.0, push: 3.0 };
const coverTune = ({ scale: k, push }) => ({ sigma: CURRENT.sigma * k, maxD: CURRENT.maxD * k, maxBlur: CURRENT.maxBlur * k, margin: CURRENT.margin * k,
  gain: CURRENT.gain * push });

// (Nov 29) the open's length and the end of its glide (curves(): glide = sine(s / 0.28)), shared with the project
// page's top bar, which slides in just after the cover has grown (project-detail.js BAR)
export const OPEN_S_SHARED = 1.6, OPEN_GLIDE = 0.28;
const OPEN_S = OPEN_S_SHARED, CLOSE_S = 1.2, TILT = 32 * Math.PI / 180, TILT_FAST = 44 * Math.PI / 180;   // (fahmi's reel reference: a deeper curve past the flat middle)
const BOW = 0.3, ZOOM = 0.14, WOB = 3.5;    // (the ends' cards x (1 + BOW (1 - cos th)) wide about their middle; the reel at least 1 - ZOOM small while it scrolls; the card's own move: WOB of the water's, max 10 px at 1800)
const SCROLL_SMOKE = false;                 // the cards (and titles) turning into smoke away from the window's middle
const FAST = 3.0;                          // px per ms of scroll that counts as a fast flick (the gooey look in full)
// ?trace=1 (debug only): every frame of an open or a close logged in window.__openTrace (its values per frame)
const TRACE = new URLSearchParams(location.search).has('trace') ? (window.__openTrace = []) : null;

const VERT = `
uniform vec4 uRect;                // the card's box: left, top, width, height (CSS px, from the window's top left)
uniform float uVW, uVH, uY0, uR, uG, uBendK;
uniform float uZoom, uBow, uRr;     // (fahmi's reel: the whole reel drawn smaller while it scrolls; the ends' cards wider about their own middle, by the curve at rest: uRr)
uniform sampler2D curTex;          // the cursor's water (as in FRAG): here the card itself moves with it (fahmi: the card is the water)
uniform vec4 curBox;
uniform float curOn, curShift, uCur, uWob;   // uWob: px of the card's own move per px of the water's, capped at uWobMax
uniform float uWobMax;
uniform vec2 uJelly;               // the open's image only: its edges bowed out (+) or in (-), px: sides, top and bottom
uniform float uPad;                // the room's cards: the quad reaches this far (CSS px) past the card, for its smoke
varying vec2 vUv;
varying vec2 vWin;                 // the window position where this point is drawn (CSS px, from the top left): the water's
vec3 bend(vec2 p) {                // flat in the middle (V.y0 each side); beyond it, onto a cylinder seen from inside (coming toward)
  float yc = p.y - 0.5 * uVH, ay = abs(yc), Y = yc, Z = 0.0;
  if (ay > uY0) {
    float L = ay - uY0, th = L / uR, T = 1.75;
    if (th <= T) { Y = sign(yc) * (uY0 + uR * sin(th)); Z = uR * (1.0 - cos(th)); }
    else {                         // (past a quarter turn, off the window's edge: on along its tangent, not round again)
      float l = min(L - T * uR, 0.5 * uVH);
      Y = sign(yc) * (uY0 + uR * sin(T) + l * cos(T)); Z = uR * (1.0 - cos(T)) + l * sin(T);
    }
  }
  float zr = 0.0;                  // (the bow: by where the point sits on the curve at rest, not with the scroll's pulse)
  if (ay > uY0) zr = 1.0 - cos(min((ay - uY0) / max(uRr, 1.0), 1.75));
  float sx = 1.0 - 0.02 * uG, cx = (uRect.x + 0.5 * uRect.z - 0.5 * uVW) * sx;
  vec3 b = vec3(cx + ((p.x - 0.5 * uVW) * sx - cx) * (1.0 + uBow * zr), -Y * (1.0 + 0.06 * uG), Z);   // gooey: stretched along, squashed across; the ends' cards wider about their own middle
  vec3 o = mix(vec3(p.x - 0.5 * uVW, -yc, 0.0), b, uBendK);
  o.xy *= uZoom;                   // (about the window's middle)
  return o;
}
void main() {
  vUv = uv;
  // jelly: each edge pushed along its normal by a parabola across it (none at the corners, so they lag), the picture
  // following the mesh
  vec2 u = uv * 2.0 - 1.0;
  vec2 j = vec2(uJelly.x * (1.0 - u.y * u.y) * u.x, -uJelly.y * (1.0 - u.x * u.x) * u.y);
  vec4 rc = uRect + vec4(-uPad, -uPad, 2.0 * uPad, 2.0 * uPad);
  if (uPad > 0.0) vUv = (uv * rc.zw - uPad) / uRect.zw;            // (the card's own uv: outside 0-1 in the margin)
  vec2 P = vec2(rc.x + uv.x * rc.z, rc.y + (1.0 - uv.y) * rc.w) + j;
  if (uWob > 0.0 && curOn > 0.0 && uCur > 0.5) {   // the water moves the card's own mesh, its edges too (the picture's smear stays in FRAG)
    vec2 f = (P + vec2(0.0, curShift) - curBox.xy) / curBox.zw, fc = clamp(f, 0.0, 1.0);
    vec2 ef = 40.0 / curBox.zw;    // (fading out over the field's last 40 px only: the cards' left and right edges alike)
    vec2 e2 = smoothstep(vec2(0.0), ef, fc) * smoothstep(vec2(0.0), ef, 1.0 - fc);
    // the field low-passed (9 taps over 48 px): the outline bends in long smooth waves, no corners or notches
    vec2 rr = 48.0 / curBox.zw, q = vec2(fc.x, 1.0 - fc.y), acc = texture2D(curTex, q).xy * 2.0;
    for (int i = 0; i < 8; i++) {
      float a = 1.5707963 * float(i) + (i < 4 ? 0.0 : 0.7853982);   // (two rings of four: 48 px and 24 px, turned 45 degrees)
      acc += texture2D(curTex, clamp(q + rr * (i < 4 ? 1.0 : 0.5) * vec2(cos(a), sin(a)), 0.0, 1.0)).xy;
    }
    vec2 d = acc / 10.0 * uWob * e2.x * e2.y;
    float l = length(d);           // soft cap (fahmi: no clipped swell): cap * tanh(l / cap)
    if (l > 1e-4) { float t = exp(-2.0 * l / uWobMax); d *= uWobMax * (1.0 - t) / (1.0 + t) / l; }
    // (Dec 8, rec 15.39.46: a fast stir holds the field at its cap over a long stretch of an edge, and that stretch came out
    // one straight line, as if cut. Each edge's push eased toward its corners and given one slow wave along it, so a held
    // stretch still swells and dips: water, never a cut. At rest nothing changes: it only scales the push)
    vec2 ue = uv * 2.0 - 1.0;
    d *= vec2((1.0 - 0.3 * ue.y * ue.y) * (1.0 + 0.22 * sin(3.6 * ue.y + 0.8)), (1.0 - 0.3 * ue.x * ue.x) * (1.0 + 0.22 * sin(3.6 * ue.x + 2.1)));
    P += d;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(bend(P), 1.0);
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vWin = vec2((0.5 + 0.5 * ndc.x) * uVW, (0.5 - 0.5 * ndc.y) * uVH);
}`;
// A card. While another opens (uSink 0 to 1) it sinks back into the stone: it darkens toward the room's tone and is
// eaten away from its edges inward by a ragged, low-frequency front, the stone showing where it has gone; no fade.
// On scroll (fahmi: one project at a time; the picture itself turns into smoke, no cloud over it): away from the middle
// of the window a card's cover (and its title, letter by letter) is carried off along a curling flow into wisps of
// its own colours, and as it nears the middle they gather back into the picture (uSmoke 1 to 0; scrolling back plays
// it backward). The flow churns with the scroll itself (uTime: the card's own progress), so at rest nothing moves.
const FRAG = `
uniform sampler2D uImg;
uniform float uHas, uSink, uSeed, uSmoke, uTime, uCloud;   // uCloud: the smoke's strength (a card's title: lighter)
uniform float uFeat, uDisp;        // the smoke's lobe size and how far it carries at the end (CSS px): a card's, or a letter's
uniform vec2 uSize;                // the card's size (CSS px)
uniform vec4 uCrop;                // the part of the image shown: offset, scale (the open's image: the page's 4 : 3 cropped to its box)
uniform sampler2D curTex;          // the cursor's water (text-current.js): RG the warp, BA the smear (CSS px), over curBox
uniform vec4 curBox;               // (window CSS px)
uniform float curOn, curInk, curShift, uCur;
uniform float uTxt, uRev;          // (outline) a title or category drawn in two channels (R fill, G outline): uRev 0 none, 1 solid
uniform vec4 uTxtCol;              // its colour and strength
uniform float uTxtDir;             // 1: the reveal starts at the text's left end (it sits right of its card), -1: at its right end
uniform vec2 uTxtX;                // the text's own extent across its box (uv x): the reveal travels across it, left to right
uniform float uTxtBg;              // (a tag) its box's strength under the text (B channel), black: 0 none
uniform float uBandTop;             // 1: only the window's top band (phones)
uniform float uBand, uBandH, uVH;  // (a room card's cover) swallowed by the window's top and bottom: uBandH px bands where it fades to the edge; uBand its strength
uniform float uRelic;              // (locked) the cover as an excavated relic: greyscale, chipped edges, hairline cracks, dust
uniform float uFade;               // the card's strength as it comes in (1: full); premultiplied, so the room behind shows, never a grey   // curShift: the page's scroll since the field was laid; uCur 0: not this mesh
varying vec2 vUv;
varying vec2 vWin;
${WEAR_DECL}vec4 pic(vec2 uv) {               // (a title's: nothing outside its box, so the water never stretches its edge texels)
  if (uTxt > 0.5 && (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0)) return vec4(0.0);
  return texture2D(uImg, uCrop.xy + clamp(uv, 0.0, 1.0) * uCrop.zw); }
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm2(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.0625; }
// a title, its category or a tag coming in (fahmi, Nov 24: the hero text's own appear on every text): the blotch
// reveal (composite9.frag.glsl inkUp): a large noise gives each region of the line its own start and rise, a fine one
// breaks the strokes into fragments that close up; uRev 0: nothing, 1: exactly the solid text (the outline unused)
float txE(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
vec4 txtOf(vec4 raw, vec2 uv) {
  vec2 pt = uv * uSize + uSeed * 37.0;                               // (CSS px on the text, its own place in the noise)
  float u = uRev;
  float big = txE(2.0 * vnoise(pt / 30.0) - 1.0 + 0.3 * (2.0 * vnoise(pt / 13.0 + 5.0) - 1.0));
  float rise = 0.35 + 0.2 * txE(2.0 * vnoise(pt / 34.0 + 6.4) - 1.0);
  float s0 = 0.5 * big - 0.12;
  float fine = txE(2.0 * vnoise(pt / 3.2 + 2.7) - 1.0 + 0.4 * (2.0 * vnoise(pt / 7.0 + 9.1) - 1.0));
  float k = smoothstep(s0, s0 + rise, u) * smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
  float ta = raw.r * k * uTxtCol.a;
  float ba = raw.b * uTxtBg * k;                                     // (a tag's dark box: with its text)
  float a = ta + ba * (1.0 - ta);
  return vec4(uTxtCol.rgb * ta / max(a, 1e-4), a);
}
// (locked) an excavated relic: the picture kept, greyed toward old stone with a faint grain, a little dust; thin
// branching fractures across it (some of the borders of a Voronoi tiling, so they branch at junctions and never close
// into loops), each with a dark side and a light lip toward the light (upper left), dust in them; its edges straight
// stone, chipped in small angular bites, the corners broken off, with a 2 px bevel (lit above and left, shaded below
// and right). px: CSS px on the card; returns the colour and the alpha
vec2 rh2(vec2 p) { return vec2(hash(p), hash(p + 19.19)) * 0.8 + 0.1; }
vec4 vorEdge(vec2 x) {                                  // (border distance in cells, the border's pair hash, its normal)
  vec2 n = floor(x), f = fract(x), mg = vec2(0.0), mr = vec2(0.0); float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), r = g + rh2(n + g) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0; float ph = 0.0; vec2 nn = vec2(0.0);
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)), r = g + rh2(n + g) - f;
    if (dot(mr - r, mr - r) > 1e-5) {
      vec2 nr = normalize(r - mr); float d = dot(0.5 * (mr + r), nr);
      if (d < md) { md = d; nn = nr; ph = hash((n + mg) * 1.7 + (n + g) * 1.7 + 0.3); }
    }
  }
  return vec4(md, ph, nn);
}
vec4 relicOf(vec3 c, vec2 px) {
  vec2 sp = px + uSeed * 97.0;                                             // (each card its own cracks and chips)
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 g = vec3(0.07 + 0.76 * lum);                                        // greyscale, a little softened (the picture clear)
  g *= 0.93 + 0.07 * (0.6 * vnoise(sp / 3.0) + 0.4 * vnoise(sp / 11.0));  // the stone's grain
  g = mix(g, vec3(0.52), 0.04 + 0.08 * smoothstep(0.35, 0.65, fbm2(sp / 90.0) + 0.1875));   // a little dust, in patches
  // the fractures: borders of a jittered Voronoi tiling (cells ~150 px), about 40% of them kept (so they branch and
  // never close), a fine jag on them; px-wide, varying along their length
  const float CELL = 150.0;
  vec2 q = sp / CELL + 0.022 * vec2(vnoise(sp / 6.0), vnoise(sp / 6.0 + 5.0)) + 0.05 * vec2(vnoise(sp / 40.0 + 2.0), vnoise(sp / 40.0 + 8.0));
  vec4 v = vorEdge(q);
  float keep = step(0.6, v.y), dpx = v.x * CELL, w = 0.35 + 0.55 * vnoise(sp / 45.0);
  float crack = keep * (1.0 - smoothstep(w, w + 0.8, dpx));
  float side = dot(-v.zw, normalize(vec2(-0.6, -0.8)));                    // (this side of it faces the light: y runs down)
  float lip = keep * smoothstep(w, w + 0.6, dpx) * (1.0 - smoothstep(w + 0.8, w + 2.0, dpx));
  g = mix(g, g * 0.38, crack);
  g += lip * (side > 0.0 ? 0.07 : -0.05);                                  // the light lip, the dark side
  g = mix(g, vec3(0.5), 0.18 * keep * (1.0 - smoothstep(w, w + 4.0, dpx)) * step(side, 0.0));   // dust caught in them
  // the edges: straight stone, small angular bites out of them here and there, the corners broken off at an angle
  vec2 e = min(px, uSize - px);
  float m = min(e.x, e.y), t = (e.x < e.y ? px.y : px.x) + (e.x < e.y ? 0.0 : 500.0) + uSeed * 31.0;
  float seg = floor(t / 64.0), fr = fract(t / 64.0), hs = hash(vec2(seg, 5.7));
  float lo = 0.15 + 0.4 * hs, hi = lo + 0.2 + 0.3 * hash(vec2(seg, 9.1));   // (a bite: steep in, a flat floor, a slanted way out)
  float notch = step(0.8, hash(vec2(seg, 3.1))) * (1.5 + 4.5 * hash(vec2(seg, 7.3))) * clamp(min((fr - lo) * 9.0, (hi - fr) * 4.0), 0.0, 1.0);
  float chip = 1.0 + notch + 0.6 * vnoise(vec2(t / 2.5, 1.0));
  vec2 cid = step(0.5 * uSize, px);                                        // (which corner)
  float ck = hash(cid + uSeed), cut = 10.0 + 28.0 * ck, ang = 0.6 + 0.8 * hash(cid + uSeed + 3.0);
  float dc = (e.x * ang + e.y * (2.0 - ang)) * 0.5 - 0.5 * cut;           // (the corner's break: a slanted cut)
  float dist = min(m - chip, dc * 1.4);
  float a = smoothstep(-0.7, 0.7, dist);
  float bev = 1.0 - smoothstep(0.0, 2.2, dist);                            // the 2 px bevel along the break
  float lit = e.x < e.y ? (px.x < 0.5 * uSize.x ? 1.0 : -1.0) : (px.y < 0.5 * uSize.y ? 1.0 : -1.0);
  if (dc * 1.4 < m - chip) lit = cid.y < 0.5 ? 0.6 : -0.6;                 // (a top corner's cut faces up, a bottom one down)
  g = lit > 0.0 ? mix(g, g + 0.14, bev * lit) : g * (1.0 + 0.32 * bev * lit);
  return vec4(clamp(g, 0.0, 1.0), a);
}
// the flow's potential: a large slow layer and a smaller faster one, each churning at its own speed
// (quintic: smooth enough that its curl has no creases along the noise's cells, which read as a ripple grid)
// (its gradient exact, in the same pass: one noise lookup per layer instead of three for a finite difference)
vec2 qgrad(vec2 p) { vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f - 1.0) * (f - 1.0);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1)), k = a - b - c + d;
  return du * vec2(b - a + k * u.y, c - a + k * u.x); }
vec2 psiGrad(vec2 g, float t) { return 0.7 * qgrad(g * 0.7 + vec2(0.0, 0.25 * t)) + 0.64 * qgrad(g * 1.6 + vec2(5.2, 1.3) - vec2(0.55 * t, -0.3 * t)); }
void main() {
  vec2 ib = step(vec2(0.0), vUv) * step(vUv, vec2(1.0));
  float inBox = ib.x * ib.y;                                         // 1 on the card, 0 in the smoke's margin
  vec4 tx = uHas > 0.5 ? texture2D(uImg, uCrop.xy + clamp(vUv, 0.0, 1.0) * uCrop.zw) : vec4(vec3(27.0 / 255.0), 1.0);
  if (uTxt > 0.5 && inBox < 0.5) tx = vec4(0.0);                     // (a title's margin: only what the water carries into it)
  vec3 c = tx.rgb; float ta = tx.a;                                  // (a title's picture has its own alpha; a cover's is 1)
  vec4 raw = tx;
  if (uSmoke <= 0.0) {
    if (inBox < 0.5 && uTxt < 0.5) discard;                         // (a title keeps its margin: its letters carried past the box by the water)
    if (curOn > 0.0 && uCur > 0.5 && uHas > 0.5) {                   // the water: the picture seen through it (the hero's way)
      vec2 f = (vWin + vec2(0.0, curShift) - curBox.xy) / curBox.zw;
      if (f.x >= 0.0 && f.y >= 0.0 && f.x <= 1.0 && f.y <= 1.0) {
        vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
        vec2 dT = vec2(m.x, -m.y) / uSize, bT = vec2(m.z, -m.w) / uSize;
        float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);   // under 0.75 px it eases into the exact texels
        if (uTxt < 0.5) { vec2 ed = min(vUv, 1.0 - vUv) * uSize; w *= smoothstep(0.0, 24.0, min(ed.x, ed.y)); }   // (a card: none at its edges, no stretched band)
        vec4 sm = vec4(0.0);
        for (int i = 0; i < CUR_TAPS; i++) sm += pic(vUv - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5));
        vec4 wt = mix(tx, sm / float(CUR_TAPS), w);
        c = wt.rgb; ta = wt.a; raw = wt;                                // (the picture keeps its strength)
      }
    }
    if (uTxt > 0.5) { vec4 q = txtOf(raw, vUv); c = q.rgb; ta = q.a; }
    else if (uRelic > 0.5) { vec4 q = relicOf(c, vUv * uSize); c = q.rgb; ta *= q.a; }
    if (uWear >= 0.0) ta *= wearAt(vec2(vUv.x, 1.0 - vUv.y) * uSize);   // (the tabs' swap: tab-crumble.js)
    if (uBand > 0.0) {                                 // (the part nearest the window's top or bottom goes first, per pixel)
      float e = clamp((uBandTop > 0.5 ? vWin.y : min(vWin.y, uVH - vWin.y)) / uBandH, 0.0, 1.0);
      ta *= mix(1.0, e * e * (3.0 - 2.0 * e), uBand);
    }
    if (uSink <= 0.0) { gl_FragColor = vec4(c * ta, ta) * uFade; return; }
    vec2 px = vUv * uSize;
    float inset = min(min(px.x, uSize.x - px.x), min(px.y, uSize.y - px.y)) / (0.5 * min(uSize.x, uSize.y));   // 0 at the edge, 1 mid
    float n = 0.7 * vnoise(px / 110.0 + uSeed) + 0.3 * vnoise(px / 48.0 + uSeed * 1.7);           // one soft, low-frequency front
    float keep = smoothstep(-0.14, 0.14, inset + 0.3 * (n - 0.5) - 1.3 * uSink + 0.12);
    c = mix(c, vec3(0.085), 0.8 * smoothstep(0.0, 0.8, uSink));          // darkening into the stone
    gl_FragColor = vec4(c * keep * ta, keep * ta) * uFade;               // premultiplied
    return;
  }
  // the smoke (fahmi: one effect, the picture itself turning into smoke; no cloud over it, no fade): the cover (or a
  // title's letters) is carried along a curling flow (curl noise, advected in four small steps so it curls rather than
  // shifts), in its own colours, softening and paling toward a warm grey as it thins; its rectangle breaks into soft
  // lobes and its thin parts go first, the dense ones last. Sized to the thing itself (uFeat: a card's lobes, or a
  // letter's), so letters curl apart one by one. p 0: the plain picture (the branch above); 1: gone. Each layer churns
  // at its own speed with the scroll (uTime).
  float p = uSmoke, t = uTime, F = uFeat;
  vec2 x = vUv * uSize;
  float A = uDisp * p * sqrt(p);                                     // how far it has been carried (CSS px, ~p^1.5)
  vec2 d0 = abs(x - 0.5 * uSize) - 0.5 * uSize;
  if (max(d0.x, d0.y) > A + 2.0) discard;                            // (the margin nothing has reached yet: the flow moves under 1 px per px)
  vec2 lastDir = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec2 g = x / F + uSeed;
    vec2 gr = psiGrad(g, t);
    vec2 curl = vec2(gr.y, -gr.x);                                   // divergence-free: swirls, no sinks
    vec2 dc = x - 0.5 * uSize;
    vec2 v = curl * 0.45 + 0.35 * dc / (length(dc) + 0.5 * F);      // (leaning outward: it spills past the box)
    v /= max(1.0, length(v));                                        // (under 1 px per px: see the discard above)
    lastDir = v;
    x -= v * (A / 3.0);
  }
  // the density front at the carried point: lobed, thin parts first (p rising eats into it)
  vec2 gx = x / F + uSeed;
  float dens = fbm2(gx * 0.8 + vec2(0.2 * t, -0.15 * t)) - 0.3125 + 0.5 * (fbm2(gx * 2.3 + vec2(-0.7 * t, 0.5 * t) + 3.1) - 0.3125);
  float e = 1.0 - 1.6 * p + 1.1 * dens;               // (the last wisps linger to the end)
  float keep = smoothstep(-0.05, 0.35, e);
  // the rectangle's edge, at the carried point, broken into lobes as it goes (straight only at p 0)
  vec2 dd = abs(x - 0.5 * uSize) - 0.5 * uSize;
  float sd = length(max(dd, 0.0)) + min(max(dd.x, dd.y), 0.0);
  float edge = 1.0 - smoothstep(-0.5 - 0.15 * F * p, 0.5, sd + 0.9 * F * p * (0.3 - dens));   // (lobes eaten inward)
  // its colour: sampled where it came from, softened along the flow as it thins (four taps, dithered per pixel so they
  // blur rather than repeat); only what lies on the picture counts (nothing smeared out from its edge)
  vec2 sdir = lastDir / (length(lastDir) + 1e-3) * (0.11 * F * p);
  float jit = hash(gl_FragCoord.xy) - 0.5;
  vec3 col = vec3(0.0); float ca = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 u2 = (x + sdir * (float(i) - 1.5 + jit)) / uSize;
    vec2 b2 = smoothstep(vec2(-0.5), vec2(0.5), u2 * uSize) * smoothstep(vec2(-0.5), vec2(0.5), (1.0 - u2) * uSize);
    vec4 s2 = uHas > 0.5 ? texture2D(uImg, uCrop.xy + clamp(u2, 0.0, 1.0) * uCrop.zw) : vec4(vec3(27.0 / 255.0), 1.0);
    float k2 = s2.a * b2.x * b2.y;
    col += s2.rgb * k2; ca += k2;
  }
  col /= max(ca, 1e-4); ca /= 4.0;
  float thin = 1.0 - smoothstep(0.0, 0.6, e);
  col = mix(col, vec3(0.80, 0.78, 0.75), 0.4 * thin * p);           // paling toward a warm grey as it thins
  float al = ca * keep * edge * uCloud;
  gl_FragColor = vec4(col * al, al) * uFade;                         // premultiplied
}`;

// The open (fahmi's reference: white smoke, layered dark > grey > white). From the clicked card the smoke floods the whole window
// (uR: its reach from the image's box, a fast start that settles), its edge in large billowing lobes advected over
// time with fine wisps streaking ahead, its core darker; the image rides above it (its own mesh). Then the ink draws
// away (see main(): the plaster page's coming): it thins all over through big soft lobes, a little sooner in the middle, the last of it
// thinning to wisps at the edges, and the page's picture (painted from its own layout, without its image) shows through, the part below
// the image rising the last uRise px into place. At the end it is the page, exactly. The close plays it backwards.
const REVEAL_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const REVEAL_FRAG = `
uniform sampler2D uPic;
uniform vec4 uBox;                 // the image's box: left, top, width, height (CSS px)
uniform float uR, uInk, uRise, uRiseY, uTime, uDpr, uDrawW, uDrawH, uVW, uVH;
uniform float uBright, uRelief, uColour, uPageOut, uFill;   // the plaster page's coming: see main()
uniform vec3 uPlaster;
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm3(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.125 * vnoise(p * 4.07 + 31.7); }
float fbm2(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.0625; }   // (cheaper: two octaves, same mean)
float sdBox(vec2 p) { vec2 c = uBox.xy + 0.5 * uBox.zw, d = abs(p - c) - 0.5 * uBox.zw; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void main() {
  vec2 ip = vec2(gl_FragCoord.x - 0.5, uDrawH - gl_FragCoord.y - 0.5);
  vec2 p = (ip + 0.5) / uDpr;                                        // CSS px from the top left
  float sd = sdBox(p), t = uTime;
  // (about 12 noise lookups a pixel, fewer outside the clearing: it runs full screen at up to 4096 x 2112 px)
  // The smoke (fahmi's reference: a plume over plaster, churning in place). Its reach is a front grown out of the
  // image's box (uR), shaped by big billowing lobes; inside it, a density from three advected layers, each moving at its
  // own speed and warped by the others: large slow billows (a slow curl about the source), medium detail (faster), and
  // fine fibres combed along the flow (anisotropic: long along it, fine across it, the fastest, only near the edge).
  vec2 dc = p - (uBox.xy + 0.5 * uBox.zw);
  float rad = length(dc) + 1e-3;
  float ca = cos(0.05 * t), sa = sin(0.05 * t);
  vec2 q = mat2(ca, -sa, sa, ca) * dc / 300.0;                       // (the billows' slow roll about the source)
  vec2 w = vec2(fbm2(q + vec2(0.0, 0.22 * t)), fbm2(q + vec2(5.2, 1.3) - vec2(0.18 * t, 0.0)));
  float big = fbm3(q * 1.1 + 2.2 * w + vec2(0.06 * t, -0.05 * t)) - 0.4375;      // large billows
  float mid = fbm2(dc / 95.0 + 1.6 * w + vec2(-0.32 * t, 0.26 * t)) - 0.3125;    // medium detail, faster
  float amp = 70.0 + min(uR * 0.35, 260.0);                          // big lobes from the first frame
  float f = uR + amp * (2.6 * big + 0.6 * mid);
  float e = (f - sd) / (0.8 * uR + 160.0);                           // depth into the smoke: 0 at its edge (deep, black, only near its source)
  float bill = 1.0 - abs(2.0 * (big + 0.4375) - 1.0);                // rounded billows (cauliflower), from the large layer
  float fine = vnoise(dc / 34.0 + 2.0 * w + vec2(-0.55 * t, 0.42 * t)) - 0.5;   // fine fast wisps (low weight)
  // density: three translucent layers, each advected at its own speed (large slow billows, medium churn, fine wisps)
  float D = e + 0.4 * mid + 0.35 * (bill - 0.5) + 0.3 * big + 0.05 * fine;
  // coverage: a wide soft feather, streaked faintly along the flow inside the feather only, so it melts into the room
  float edge = 1.0 - smoothstep(0.0, 0.45, D);
  float streak = vnoise(vec2(rad / 90.0 - 0.9 * t, atan(dc.y, dc.x) * 160.0 + 40.0 * w.y)) - 0.5;
  float flood = smoothstep(-0.22, 0.5, D + 0.04 * streak * edge) * uInk;
  flood = mix(flood, uInk, uFill);   // (the far corners: filled in before the hand-over, so the page takes over with no jump)
  // tone (fahmi: a smooth layered gradient, dark > grey > white): the light the smoke holds builds up through its
  // depth (Beer-Lambert: 1 - exp(-k depth)), read through two gently stacked soft bands (the second shifted by the
  // medium layer, so they overlap unevenly, never as a contour): thin = a dark-grey veil over the room, thicker =
  // grey, the dense middle = the plaster's white, where it already is the page
  float sm = 1.0 - exp(-2.4 * max(D + 0.08, 0.0));
  float L = 0.5 * smoothstep(0.05, 0.6, sm) + 0.5 * smoothstep(0.5, 0.92, sm + 0.12 * mid);
  // depth: a soft self-shadow, a few percent darker where the large layer above-right of it is denser (one blurred tap)
  float bigS = fbm3((q + vec2(0.12, -0.12)) * 1.1 + 2.2 * w + vec2(0.06 * t, -0.05 * t)) - 0.4375;
  L *= 1.0 - 0.06 * smoothstep(0.0, 0.12, bigS - big) * smoothstep(0.1, 0.5, sm);
  vec3 ink = mix(vec3(0.085), uPlaster, L);
  // drawing away: from the middle outward through the lobes; the edges' wisps go last
  // the page (its picture: painted from its own layout, without its image), the part below the image rising into place
  float lift = uRise * smoothstep(uRiseY, uRiseY + 90.0, p.y);
  vec2 sp = vec2(ip.x, ip.y - lift * uDpr);
  vec3 pic = texture2D(uPic, vec2((sp.x + 0.5) / uDrawW, 1.0 - (sp.y + 0.5) / uDrawH)).rgb;
  vec3 page = pic;
  // the content condensing out of the plaster: its shape first as white embossed relief (the picture's content, all
  // that isn't plaster, as a height), its colour then coming through where the dust has settled (a dissolve through the
  // dust field, not a fade). Lit from the top right as the hero's relief; exactly the picture once relief is 0 and the
  // colour is in.
  if (uRelief > 0.0 || uColour < 1.0) {
    float m = smoothstep(0.03, 0.14, length(pic - uPlaster));       // the content: anything not plaster
    float dust = fbm2(p / 140.0 + 1.3 * w - vec2(0.0, 0.25 * t));
    float col = smoothstep(dust - 0.45, dust + 0.45, uColour * 1.9 - 0.45);   // (a soft, slow dissolve: no dark area flips at once)
    float H = m * uRelief * 6.0;
    vec3 nrm = normalize(vec3(-dFdx(H), -dFdy(H), 1.0));             // (window y is up: the light's y is up too)
    vec3 L = normalize(vec3(0.55, 0.55, 0.63));
    float sh = 1.0 + 0.7 * (dot(nrm, L) - L.z);                      // 1 on the flat
    vec3 white = mix(pic, uPlaster, m);                              // the content's shape in white plaster
    page = mix(white, pic, col) * sh;
  }
  // inside the smoke: from its white-grey shading into the page (uBright); outside it: the room (open) or the page
  // itself (the close, until its ink has the window: uPageOut)
  vec3 inside = mix(ink, page, uBright);
  float a = flood + (1.0 - flood) * uPageOut;
  gl_FragColor = vec4(inside * flood + page * (1.0 - flood) * uPageOut, a);   // premultiplied
}`;

// enter: a card's cover is swallowed by the window's top and bottom (fahmi: as if eaten by the roof): per pixel, the part
// in the band nearest the edge fades out toward it (ENTER.band of the window's height), the middle stays whole; its size
// never changes; the first card also comes in with the burn (setBurn). Its title and category come in as the hero's text
// does (outline, then fill), starting from the side nearest the card, with its growth (enterK), going out backwards.
export const ENTER = { band: 0.18, reach: 0.25 };   // (reach: window heights outside the middle 64% over which the text comes in)
const FLAT = 0.54, WATER_OFF = 4;                  // (the share of the height the cards stay flat in; the covers' water off after 4 s still)
// the gooey stretch and its spring are half strength and settle soon (fahmi: less boing); the open and close start from
// (and land on) the card exactly as it is drawn; the image's boing in between at half strength
const GOO = 0.5, GOO_Z = 0.85, JELLY = 0.5;   // (JELLY: the open's boing, of its old strength)
// phones (under 700 px wide; fahmi, Nov 26): the covers lie flat (no bend under the nav, no band at the window's edges,
// no smoke); each comes in sliding up y px and fading in, with its text's own scroll-driven growth (enterK, eased)
// (fahmi, Dec 2 22:59 WIB: "top tab not have gradient") the top band is back on phones, top only: covers and labels go into
// the stone under the tab, still flat
// (Dec 3 10:56, fahmi: "scroll experience feel bad", "text leave in bad way") the way in is no longer tied to where the
// card is (it faded and slipped 24 px at both ends of the window, against the finger, and the text dissolved on its way
// out): it plays once, over PHONE_IN.ms, as a card first comes up past PHONE_IN.at of the window; then the card moves with
// the scroll exactly (phoneK)
const PHONE_IN = { y: 24, ms: 600, at: 0.85 }, PHONE_BAND = 100;
const phone = () => window.innerWidth < 700;
export function createProjectList({ room, cards, reducedMotion = false, active = () => true, onOpenStart, onLanded }) {
  // the reel's zoom (fahmi: with the hand, not after it; Nov 25: "not smooth", it pumped in and out with every flick):
  // from the page's own scroll speed each frame (wheel, trackpad and its momentum alike), smoothed over ZOOM_TAU so a
  // flick gives one soft dip and quick flicks in a row hold one steady zoom; the size then eases to that with no
  // overshoot (ZOOM_EASE; ZOOM_BACK once the page is still) and never faster than the full ZOOM in ZOOM_MIN_S (no jolt
  // as a scroll starts). 1 - ZOOM at ZOOM_FAST and over. Once the page is still, back to exactly 1 in ZOOM_BACK_S,
  // easing out (the cap only holds the zoom-out). No hold, no spring. A frame loop only while it moves.
  const ZOOM_FAST = 2.0, ZOOM_TAU = 200, ZOOM_EASE = 90, ZOOM_BACK = 70, ZOOM_MIN_S = 0.35, ZOOM_BACK_S = 0.2;   // px/ms, ms, ms, ms, s, s
  const zs = { z: 1, vs: 0, y: 0, last: 0, still: 0, raf: 0 };
  if (TEST) window.__zoom = zs;
  const zoomNow = () => zs.z;
  const restR = () => (V.vh / 2 - V.y0) / TILT;
  function zoomTick(now) {
    zs.raf = 0;
    const y = window.scrollY;
    if (!zs.last) { zs.last = now - 16.7; zs.y = y; }
    const dtm = Math.min(50, Math.max(1, now - zs.last)); zs.last = now;
    const v = Math.abs(y - zs.y) / dtm; zs.y = y;
    zs.still = v === 0 ? zs.still + 1 : 0;
    zs.vs += (v - zs.vs) * (1 - Math.exp(-dtm / ZOOM_TAU));                    // the speed, smoothed
    let done = false;
    if (zs.still >= 2) {                                                       // the page still: back to 1 in ZOOM_BACK_S, easing out
      if (!zs.back) zs.back = { z0: zs.z, t: 0 };
      zs.back.t += dtm;
      const k = Math.min(1, zs.back.t / (ZOOM_BACK_S * 1000));
      zs.z = zs.back.z0 + (1 - zs.back.z0) * (1 - (1 - k) ** 3);
      done = k >= 1;
    } else {
      zs.back = null;
      const goal = 1 - ZOOM * Math.min(1, zs.vs / ZOOM_FAST), cap = ZOOM * dtm / (ZOOM_MIN_S * 1000);
      zs.z += Math.max(-cap, Math.min(cap, (goal - zs.z) * (1 - Math.exp(-dtm / (goal > zs.z ? ZOOM_BACK : ZOOM_EASE)))));
    }
    if (done) zs.z = 1;
    if (!run && !covered) draw();
    if (!done) zs.raf = requestAnimationFrame(zoomTick); else { zs.vs = 0; zs.last = 0; zs.still = 0; zs.back = null; }
  }
  const bendR = () => (V.vh / 2 - V.y0) / (TILT + (TILT_FAST - TILT) * goo.g);
  let burnK = 1;                                         // (enter: the burn's progress, eased: the room arriving)
  const canvas = document.createElement('canvas');
  canvas.className = 'pl-canvas'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:0;pointer-events:none;display:none';
  room.appendChild(canvas);

  let renderer = null, scene, cam, blankTex, ready = false, failed = false, detail = null;
  // the water's uniforms, shared by every card's material (set up with the renderer; until then off)
  const water = { current: null, uniforms: { curTex: { value: null }, curBox: { value: new THREE.Vector4(0, 0, 1, 1) }, curOn: { value: 0 }, curInk: { value: 0 } },
    shift: { value: 0 }, ref: 0, raf: 0, lastT: 0, lastMove: 0 };
  const meshes = new Map();                              // card element -> mesh
  const texs = new Map();                                // slug -> { tex, src } (the card's picture)
  let geo = null, V = {};

  function meshFor(el) {
    let m = meshes.get(el);
    if (!m) {
      m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        uniforms: { uRect: { value: new THREE.Vector4() }, uVW: { value: 1 }, uVH: { value: 1 }, uY0: { value: 1 }, uR: { value: 1 }, uG: { value: 0 }, uBendK: { value: 1 }, uZoom: { value: 1 }, uBow: { value: BOW }, uRr: { value: 1 }, uWob: { value: 0 }, uWobMax: { value: 10 }, uFade: { value: 1 }, uBand: { value: 0 }, uBandTop: { value: 0 }, uBandH: { value: 1 }, uTxtDir: { value: 1 },
          uTxt: { value: 0 }, uRelic: { value: 0 }, uRev: { value: 1 }, uTxtCol: { value: new THREE.Vector4(1, 1, 1, 1) }, uTxtX: { value: new THREE.Vector2(0, 1) }, uTxtBg: { value: 0 },
          uImg: { value: blankTex }, uHas: { value: 0 }, uSink: { value: 0 }, uSeed: { value: Math.random() * 50 }, uSize: { value: new THREE.Vector2(1, 1) }, uCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uJelly: { value: new THREE.Vector2(0, 0) }, uPad: { value: 0 }, uSmoke: { value: 0 }, uTime: { value: 0 }, uCloud: { value: 1 }, uFeat: { value: 100 }, uDisp: { value: 0 },
          ...water.uniforms, ...wearUniforms(), curShift: water.shift, uCur: { value: 1 } },
        defines: { CUR_TAPS: CURRENT_TAPS, ...WEAR_DEFINES },
        vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
        transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
      m.frustumCulled = false; meshes.set(el, m); scene.add(m);
    }
    return m;
  }
  function size() {
    const vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false);
    const D = (vh / 2) / Math.tan(15 * Math.PI / 180);
    cam.aspect = vw / vh; cam.position.set(0, 0, D); cam.near = D * 0.05; cam.far = D * 4; cam.updateProjectionMatrix();
    V = { vw, vh, dpr, y0: vh * FLAT / 2 };
    placeReveal();
  }
  function placeReveal() {                               // a quad over the whole window, at the 1:1 depth
    if (!revealMesh) return;
    revealMesh.scale.set(V.vw, V.vh, 1);
    const u = revealMesh.material.uniforms; u.uVW.value = V.vw; u.uDpr.value = V.dpr; u.uDrawW.value = Math.round(V.vw * V.dpr); u.uDrawH.value = Math.round(V.vh * V.dpr);
  }
  // A card's title or its category (the DOM's .ct, transparent there), painted as a picture with its own alpha at
  // its box's size, in the DOM's fonts and places, so it can come out of (and melt into) the card's smoke
  const txts = new Map();                                // the .ct element -> { tex, cv, key }
  let fontsOk = false;
  Promise.all([document.fonts.load("44px 'GFS Neohellenic'"), document.fonts.load("13px 'Geist'")]).catch(() => {}).then(() => { fontsOk = true; txts.forEach((t) => { t.key = ''; }); if (ready) draw(); });
  function txtTexFor(el, w, h) {
    if (!fontsOk || !w || !h) return null;
    const key = `${w}x${h}@${V.dpr}`;
    let t = txts.get(el);
    if (t && t.key === key) return t.tex;
    const cv = (t && t.cv) || document.createElement('canvas'), dpr = V.dpr;
    // (fahmi, Nov 26: phone captions squeezed or stretched) a texture keeps the size it was first uploaded at (three's
    // texStorage), so a canvas of another size (a new width: a resize, a phone's layout) gets a new texture
    if (t && (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr))) { t.tex.dispose(); txts.delete(el); t = null; }
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const cs = getComputedStyle(el), right = cs.textAlign === 'right' || cs.textAlign === 'end';
    const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, iw = w - pl - pr;   // (a tag: its text inside its padding)
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = el.classList.contains('ct-sub') ? 'rgba(232, 228, 222, 0.5)' : 'rgba(232, 228, 222, 0.88)';
    { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
      if (el.classList.contains('ct-tag')) { g.fillStyle = '#00f'; g.fillRect(0, 0, w, h); }   // (B: a tag's box)
      g.fillStyle = '#f00'; g.strokeStyle = '#0f0';
      g.lineWidth = Math.max(0.6, 0.022 * parseFloat(cs.fontSize)); g.lineJoin = 'round'; }   // (two channels: R the fill, G the outline)
    g.textBaseline = 'middle'; g.textAlign = right ? 'right' : 'left';
    if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2, x = right ? w - pr : pl, lines = [];
    const text0 = cs.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
    for (const para of /pre/.test(cs.whiteSpace) ? text0.split('\n') : [text0.replace(/\s*\n\s*/g, ' ')]) {   // (pre-line: its own breaks too)
      let line = '';                                                   // (wrapped as the DOM wraps it, at its width)
      for (const word of para.trim().split(/ +/)) {
        const tryL = line ? line + ' ' + word : word;
        if (line && g.measureText(tryL).width > iw + 0.5) { lines.push(line); line = word; } else line = tryL;
      }
      if (line) lines.push(line);
    }
    lines.forEach((l, i) => { g.fillText(l, x, lh / 2 + i * lh); g.strokeText(l, x, lh / 2 + i * lh); });
    if (el.dataset.lock !== undefined) {               // (Recent's next project: the small lock after the name, Figma 822:1087, 12 px, 6 px on, .64 of the name's .88)
      g.save(); g.translate(w - 12, (lh - 12) / 2); g.fillStyle = g.strokeStyle = 'rgb(185, 0, 0)'; g.lineWidth = 1.1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(3.5, 5.5); g.lineTo(3.5, 4); g.arc(6, 4, 2.5, Math.PI, 0); g.lineTo(8.5, 5.5); g.stroke();
      g.beginPath(); g.roundRect(2.25, 5.5, 7.5, 5.25, 1.2); g.fill(); g.restore();
    }
    g.globalCompositeOperation = 'source-over';
    const tw = Math.min(iw, Math.max(0, ...lines.map((l) => g.measureText(l).width))), ext = right ? [(w - pr - tw) / w, (w - pr) / w] : [pl / w, (pl + tw) / w];
    if (!t) { const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; t = { tex, cv, key }; txts.set(el, t); }
    else { t.tex.needsUpdate = true; t.key = key; }
    t.key = key; t.ext = ext;
    return t.tex;
  }
  function texFor(p, w, h, src0) {                      // the card's picture: the page's own image at the card's size
    const info = projectInfo(p.slug), src = detail.cardCover(src0 || (info && info.soon ? { ...p, slug: 'recent-soon' } : p), w, h, V.dpr); if (!src) return null;
    let t = texs.get(p.slug);
    if (!t || t.src !== src) {
      if (t) t.tex.dispose();
      let pic = src;
      if (p.key === 'recent') {                          // (Recent: a 1 px edge inside the picture, white 8%)
        pic = document.createElement('canvas'); pic.width = src.width; pic.height = src.height;
        const g = pic.getContext('2d'), d = V.dpr; g.drawImage(src, 0, 0); g.strokeStyle = 'rgba(255, 255, 255, 0.08)'; g.lineWidth = d; g.strokeRect(d / 2, d / 2, pic.width - d, pic.height - d);
      }
      const tex = new THREE.CanvasTexture(pic); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      renderer.initTexture(tex); t = { tex, src }; texs.set(p.slug, t);
    }
    return t.tex;
  }

  // ---------------------------------------------------------------- drawing (scroll, resize, the swap's slide, a move)
  let lifted = null;                                    // (Recent) the card whose cover is open full screen: not drawn here
  const shift = { el: null };                            // during a move: the card that became the page's image
  // the smoke's progress for a card at r (where it rests: its top at htop): clear within 0.2 of a window of its rest
  // spot; the cover breaks up from there and is hidden by 0.6, the cloud thickest about 0.55-0.65, a drift gone by 0.9
  // SCROLL_SMOKE off (fahmi: hide the dust on scroll): the cards and titles scroll as plain pictures, as with reduced
  // motion; the open's smoke stays
  const smokeOf = (r, htop) => {
    const off = (r.top - htop) / V.vh, sk = reducedMotion || !SCROLL_SMOKE ? 0 : Math.min(1, Math.max(0, (Math.abs(off) - 0.2) / 0.7));
    return { off, u: sk * sk * (3 - 2 * sk) };
  };
  // The smoke trails the scroll a little (fahmi: a fast flick should still show it): each card's value eases toward
  // its scroll-derived target (smokeOf) with a 0.12 s time constant (about 0.3 s to settle, no overshoot). Only the
  // smoke lags: the cards and their titles sit exactly where the native scroll puts them. A frame loop only while some
  // card's value is still on its way; nothing at rest.
  const smokeV = new Map();                              // card element -> its smoke value now
  let smokeT = 0, smokeRaf = 0;
  if (TEST) window.__smoke = smokeV;                    // (tests: read the trail)
  function smokeTick() { smokeRaf = 0; if (ready && !covered) draw(); }
  const fontSizes = new Map();                          // (a title's font size: read once, again after a resize, its clamp() in vw)
  const fontPx = (te) => { let v = fontSizes.get(te); if (!v) { v = parseFloat(getComputedStyle(te).fontSize) || 16; fontSizes.set(te, v); } return v; };
  window.addEventListener('resize', () => fontSizes.clear(), { passive: true });
  // (enter) a card's growth as it comes in: 0 entering .. 1 with its centre in the window's middle 64% (the gallery
  // wall: several cards to a screen), over ENTER.reach of a window outside it (and no more than the burn has opened)
  function enterK(r) {
    if (reducedMotion) return 1;
    const d = Math.max(0, Math.abs((r.top + r.height / 2) / V.vh - 0.5) * zs.z - 0.32);   // (where it is drawn: the zoom too)
    const e = Math.min(Math.max(1 - d / ENTER.reach, 0), 1), k = Math.min(e, burnK);
    return k * k * (3 - 2 * k);
  }
  // the room's arrival (fahmi): the cards and their titles rise into place from 80 px below as the burn clears, eased out (backwards if it goes back)
  const riseY = () => (reducedMotion ? 0 : 80 * (1 - burnFade()));   // (on the fade's own curve: at half strength still 40 px low)
  if (TEST) window.__arrive = () => ({ fade: burnFade(), rise: riseY() });
  // (Dec 4, fahmi's iPhone: the first card brightened on through the scroll's glide) phones: whole by 80% of the burn
  const burnFade = () => { if (reducedMotion) return 1; const b = phone() ? Math.min(burnK / 0.8, 1) : burnK; return b * b * (3 - 2 * b); };   // (the first card: in with the burn)
  function setCover(u) { u.uFade.value = burnFade(); u.uBandTop.value = 0; u.uBand.value = reducedMotion ? 0 : 1; u.uBandH.value = ENTER.band * V.vh; }
  // (phones) a card's way in, once: 0 until it first comes up past PHONE_IN.at of the window, then 0 .. 1 over
  // PHONE_IN.ms (eased out), then 1 for good, wherever it is. Cards there as the room arrives come in with the burn.
  const phoneSeen = new WeakMap();
  function phoneK(el, r) {
    if (reducedMotion) return 1;
    let t0 = phoneSeen.get(el);
    if (t0 === undefined) {
      if (!r.width || r.top >= PHONE_IN.at * V.vh || r.bottom <= 0) return 0;
      t0 = burnK < 1 ? -Infinity : performance.now(); phoneSeen.set(el, t0);
    }
    const t = Math.min(Math.max((performance.now() - t0) / PHONE_IN.ms, 0), 1);
    if (t < 1) animate(40);
    return 1 - Math.pow(1 - t, 3);
  }
  const setIn = {};                                     // (phones' tab swap) a set's strength and its px below its place: { a, y }
  const WHOLE = { a: 1, y: 0 };
  function phoneBand(u) { u.uBand.value = reducedMotion ? 0 : 1; u.uBandTop.value = 1; u.uBandH.value = PHONE_BAND; }
  // (the tabs' swap, project-swap.js) how far each set's cards have worn: wears[key] = { isIn, at(i): 0 .. 1, t: s }; its
  // texts go and come with the titles' own blotches
  const wears = {}; let dust = null;
  const wearOfTxt = (w, i) => (w ? (w.isIn ? w.at(i) : 1 - w.at(i)) : 1);
  function drawTxt(te, s, off, k = 1, si = WHOLE, wk = 1) {   // a card's title: out of the same smoke as its card, at the same time
    const r = te.getBoundingClientRect();
    if (!r.width || r.bottom < -Math.max(200, 0.25 * V.vh) || r.top > V.vh * 1.25 + 200) return;   // (the zoom and the curve show past the window)
    const tex = txtTexFor(te, Math.round(r.width), Math.round(r.height)); if (!tex) return;
    const m = meshFor(te), u = m.material.uniforms;
    const fs = fontPx(te), pad = Math.round(1.6 * fs);   // (a letter's margin: its wisps drift past the line's box)
    m.visible = true;
    const ph = phone();                                  // (phones: flat, as their card)
    u.uBendK.value = ph ? 0 : 1; u.uRect.value.set(r.left, r.top + riseY() + si.y, r.width, r.height); u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0;
    u.uR.value = bendR(); u.uG.value = ph ? 0 : goo.g * GOO; u.uZoom.value = ph ? 1 : zoomNow(); u.uRr.value = restR(); u.uWob.value = 0;
    u.uSink.value = run && run.sink ? run.sink : 0; u.uSize.value.set(r.width, r.height); u.uImg.value = tex; u.uHas.value = 1;
    u.uSmoke.value = s; u.uPad.value = s > 0 ? pad : Math.round(16 * V.vw / 1800); u.uTime.value = 1.1 * off + 7.0; u.uCloud.value = 1;   // (no smoke: room for the water)
    u.uFeat.value = 0.9 * fs; u.uDisp.value = 2.2 * fs;   // (letter-sized curls, carried about a letter's height)
    u.uFade.value = burnFade() * si.a; if (ph) phoneBand(u); else { u.uBand.value = 0; u.uBandTop.value = 0; }
    {                                                    // (outline then fill, with the card's growth: solid well before its rest place)
      const t = txts.get(te), sub = te.classList.contains('ct-sub'), tag = te.classList.contains('ct-tag'), dim = te.classList.contains('ct-dim'), white = tag || te.classList.contains('ct-desc');
      u.uTxt.value = 1; u.uRev.value = reducedMotion ? 1 : Math.min(Math.max((k - 0.1) / 0.8, 0), 1) * wk;
      u.uTxtCol.value.set(white ? 1 : 232 / 255, white ? 1 : 228 / 255, white ? 1 : 222 / 255, tag ? 0.64 : dim ? 0.56 : sub ? 0.5 : 0.88); u.uTxtBg.value = tag ? 0.4 : 0;   // (Selected's preview: his white)
      if (t && t.ext) u.uTxtX.value.set(t.ext[0], t.ext[1]);
      const cl = te.closest('.card').classList;       // (from the end nearest its card; under it, from the left)
      u.uTxtDir.value = cl.contains('t-left') ? -1 : cl.contains('t-right') || cl.contains('t-below') || cl.contains('t-above') ? 1 : r.left + r.width / 2 < V.vw / 2 ? -1 : 1;
    }
  }
  function draw() {
    if (!ready) return;
    for (const m of meshes.values()) m.visible = false;
    if (!covered) {
      const R = bendR();
      let after = false, pending = false;
      const htop = parseFloat(document.documentElement.style.getPropertyValue('--htop')) || cssPx('--htop');   // (where a card rests: its smoke is clear there; Dec 4: read from the root's own style (project-swap.js sets it there), no style pass each frame)
      const PH = phone();
      const now = performance.now(), dt = smokeT && now - smokeT < 100 ? (now - smokeT) / 1000 : 1 / 60;   // (after a rest: one frame's step)
      const k = 1 - Math.exp(-dt / 0.12); smokeT = now;
      for (const { el, key, n } of cards()) {
        const r = el.getBoundingClientRect(), dy = riseY();
        const { off, u: target } = smokeOf(r, htop);
        let sv = smokeV.get(el);
        if (sv === undefined || reducedMotion) sv = target;   // (a card first seen: where it is)
        else { sv += (target - sv) * k; if (Math.abs(target - sv) < 0.002) sv = target; else pending = true; }
        smokeV.set(el, sv);
        const ek = el === shift.el ? 1 : PH ? phoneK(el, r) : enterK(r);
        if (PH && (r.bottom < -0.25 * V.vh - 400 || r.top > 1.25 * V.vh + 400)) continue;   // (Dec 4, phones: a card far off screen, no reads of its titles)
        for (const te of el.querySelectorAll('.ct')) drawTxt(te, el === shift.el ? 0 : sv, off, ek, setIn[key], wearOfTxt(wears[key], n - 1));
        if (el === lifted) continue;                     // (its cover is open full screen: visual-zoom.js)
        if (el === shift.el) { after = true; continue; }   // (the card in the move is the page itself now)
        const pad = Math.round(0.2 * r.width);          // (the quad about 40% wider: the smoke drifts past the card)
        if (r.bottom + dy < -0.25 * V.vh - pad || r.top + dy > 1.25 * V.vh + pad || !r.width) continue;   // (drawn, not the DOM's: the zoom and the curve show past the window)
        const m = meshFor(el), u = m.material.uniforms, tex = texFor(detail.project(key, n), Math.round(r.width), Math.round(r.height));
        m.visible = true;
        const ph = phone();
        u.uBendK.value = 1; u.uRect.value.set(r.left, r.top + dy + (ph ? PHONE_IN.y * (1 - ek) + (setIn[key] || WHOLE).y : 0), r.width, r.height); u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0; u.uR.value = R; u.uG.value = goo.g * GOO; u.uZoom.value = zoomNow(); u.uRr.value = restR();
        u.uWob.value = run || reducedMotion ? 0 : WOB; u.uWobMax.value = 10 * V.vw / 1800;   // (the card itself in the water; still while a page opens)
        u.uSink.value = run && run.sink ? run.sink : 0; u.uSize.value.set(r.width, r.height);   // (sinking while another opens)
        u.uImg.value = tex || blankTex; u.uHas.value = tex ? 1 : 0;
        u.uSmoke.value = sv; u.uPad.value = sv > 0 ? pad : 0; u.uTime.value = 1.1 * off; u.uCloud.value = 1;   // its smoke (trailing)
        { const w = wears[key]; setWear(u, w ? w.at(n - 1) : -1, w && w.isIn, w ? w.t : 0, r.width, r.height); }
        u.uRelic.value = 0;   // (fahmi, Dec 2: Recent Work like Selected, every cover in full colour; relicOf kept, unused)
        u.uFeat.value = 0.35 * Math.min(r.width, r.height); u.uDisp.value = 0.4 * r.width;   // (carried about a fifth of its width at the end)
        setCover(u);
        if (ph) {                                        // (phones, fahmi Nov 26: no bend, band or water; up PHONE_IN.y px and in, with the scroll)
          u.uBendK.value = 0; u.uG.value = 0; u.uZoom.value = 1; u.uWob.value = 0; phoneBand(u); u.uPad.value = 0; u.uSmoke.value = 0;
          u.uFade.value = burnFade() * ek * (setIn[key] || WHOLE).a;
        }
      }
      if (pending && !smokeRaf) smokeRaf = requestAnimationFrame(smokeTick);
    }
    renderer.render(scene, cam);
  }
  let covered = false;                                  // a page is open over the room: nothing of the list is drawn
  let loopUntil = 0, raf = 0;
  // (Dec 3, fahmi's iPhone 13: the cards moved in jumps) phones: one drawing per frame, whatever asks for it (the scroll,
  // the burn, a card's way in). A scroll's frame callbacks run in its own frame, so the cards stay in step with it
  let soonRaf = 0;
  function soon() {
    if (!phone()) { draw(); return; }
    if (!soonRaf && !raf) soonRaf = requestAnimationFrame(() => { soonRaf = 0; if (ready && !run && !covered) draw(); });
  }
  function loop() { raf = 0; if (soonRaf) { cancelAnimationFrame(soonRaf); soonRaf = 0; } draw(); if (!raf && performance.now() < loopUntil) raf = requestAnimationFrame(loop); }
  function animate(ms) { loopUntil = Math.max(loopUntil, performance.now() + ms); if (!raf) raf = requestAnimationFrame(loop); }

  // ---------------------------------------------------------------- the open: the page blooms out around the image
  let revealMesh = null, imgMesh = null;
  // The pages' pictures, without their images (painted from their own layout), one per project, the last three kept:
  // so each card in view can have its picture made ahead (atRest), and its open has nothing heavy to do at the click.
  const pics = new Map();                                // slug -> { canvas, tex, key }
  if (TEST) window.__pics = pics;                       // (tests: which pictures are made)
  function slotFor(slug) {
    let s = pics.get(slug);
    if (s) { pics.delete(slug); pics.set(slug, s); return s; }   // (most recent last)
    if (pics.size >= 3) { const [k, old] = pics.entries().next().value; if (old.tex) old.tex.dispose(); pics.delete(k); }
    s = { canvas: document.createElement('canvas'), tex: null, key: '' }; s.canvas.width = s.canvas.height = 1;
    pics.set(slug, s); return s;
  }
  const picKey = (p) => `${p.slug}-${V.vw}x${V.vh}`;
  const picReady = (p) => { const s = pics.get(p.slug); return !!s && s.key === picKey(p); };
  function ensurePic(p, { live = false } = {}) {
    const key = picKey(p), s = slotFor(p.slug);
    if (live || s.key !== key) {
      detail.paint(p, s.canvas, { live, noImage: true });
      if (!s.tex || s.tex.image.width !== s.tex.userData.w || s.tex.image.height !== s.tex.userData.h) {
        if (s.tex) s.tex.dispose();
        s.tex = new THREE.CanvasTexture(s.canvas); s.tex.colorSpace = THREE.NoColorSpace; s.tex.generateMipmaps = false;
        s.tex.minFilter = s.tex.magFilter = THREE.NearestFilter; s.tex.userData = { w: s.canvas.width, h: s.canvas.height };
      } else s.tex.needsUpdate = true;
      renderer.initTexture(s.tex);
      s.key = live ? '' : key;
    }
    revealMesh.material.uniforms.uPic.value = s.tex;
  }
  let prepTimer = 0;
  function prepare(p) { if (detail && detail.warm) detail.warm(p); if (!ready || run || covered || detail.current) return; clearTimeout(prepTimer); prepTimer = setTimeout(() => { if (!run && !covered && !detail.current) ensurePic(p); }, 80); }
  const cssPx = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
  let run = null;                                        // { p, el, c (the card's box), spot, big, dir, t0, rmax, done }
  // The open's timeline (1.3 s), from its linear progress t (0 = the card, 1 = the page; the close runs it from 1 to 0,
  // so it mirrors): the other cards sink into the stone (0 to 0.33 s); the ink blooms out of the card in one move (soft
  // big lobes from the start, its density rising from nothing) and has the whole window by about 0.55 s, while the
  // image glides and grows to its place on the page, opening up from the card's crop to the page's 4 : 3 (by 0.8 s);
  // as soon as the ink has the window it starts to thin away into soft wisps (0.55 to 1.3 s) and the page rises its
  // last 28 px into place: no flat black hold.
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const sine = (x) => (1 - Math.cos(Math.PI * clamp01(x))) / 2;
  const outCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  // The close (1 s), its own timeline from its elapsed share s, moving from the click: the image shrinks back to its
  // card at once, while the ink takes the page (0 to 0.3 s) and then draws back into the card
  // as soft wisps (0.2 to 1 s), thinning to nothing at the very end (no ring left round the card); the other cards rise
  // back out of the stone in its last half.
  function curves(s) {
    // Something always moves. The open (1.6 s): the other cards sink, the white smoke blooms out of the card over the
    // dark room and the image grows (0 to 0.45 s); the smoke's grey layers even out into the
    // flat plaster page (0.3 to 1 s); its content condenses out of the plaster, white relief first, then its colour
    // where the dust settles (0.6 to 1.5 s); all flat and in colour at the hand-over.
    // The close (1.2 s): the content melts back into the plaster (0 to 0.35 s) while the page turns back into the
    // smoke's soft layers (0 to 0.4 s) and the image shrinks back; then the smoke draws back
    // into the card over the room (0.38 to 1.2 s), the other cards rising out of the stone as it lands.
    const sw = (a, b, c, d) => sine((s - a) / b) * (1 - sine((s - c) / d));   // up, then down (a bump)
    if (run.dir > 0) return { glide: sine(s / 0.28), sink: sine(s / 0.19), R: sine(s / 0.3), ink: sine(s / 0.06), pageOut: 0, fill: sine((s - 0.4) / 0.42),
      bright: sine((s - 0.2) / 0.4), relief: sw(0.4, 0.16, 0.68, 0.32), colour: sine((s - 0.34) / 0.62),
      rise: 28 * (1 - outCubic((s - 0.44) / 0.56)) };   // (all ending at the hand-over itself: no still frames before it)
    const flooding = s < 0.32;                           // (the ink has the window by then: the page behind it becomes the room)
    return { glide: 1 - sine((s - 0.1) / 0.45), sink: 1 - sine((s - 0.4) / 0.55), ink: sine(s / 0.06) * (1 - sine((s - 0.85) / 0.15)),
      R: flooding ? sine(s / 0.3) : 1 - outCubic((s - 0.32) / 0.68), pageOut: flooding ? 1 : 0, fill: flooding ? 1 : 1 - sine((s - 0.32) / 0.35), bright: 1 - sine((s - 0.04) / 0.3),   // (the page turning back into the white smoke's shading)   // (its edge comes in fast at first: the room soon shows)
      relief: sw(0, 0.1, 0.16, 0.22), colour: 1 - sine(s / 0.2), rise: 28 * sine(s / 0.3) };
  }
  function frame(s) {                                   // s: the move's elapsed share, 0 to 1 (an open or a close)
    const { c, spot } = run, cv = curves(s);
    const glide = cv.glide, k = 1 - glide;
    run.sink = cv.sink;
    const box = new THREE.Vector4(spot.left + (c.left - spot.left) * k, spot.top + (c.top - spot.top) * k, spot.width + (c.width - spot.width) * k, spot.height + (c.height - spot.height) * k);
    const ru = revealMesh.material.uniforms;
    const zz = 1 - (1 - (run.z0 ?? 1)) * k, cx = V.vw / 2, cy = V.vh / 2;   // (the smoke round the card where it is drawn: its zoom too)
    ru.uBox.value.set(cx + (box.x - cx) * zz, cy + (box.y - cy) * zz, box.z * zz, box.w * zz); ru.uR.value = cv.R * run.rmax; ru.uInk.value = cv.ink; ru.uTime.value = run.el || 0;
    ru.uBright.value = cv.bright; ru.uRelief.value = cv.relief; ru.uColour.value = cv.colour; ru.uPageOut.value = cv.pageOut; ru.uFill.value = cv.fill;
    ru.uRise.value = cv.rise; ru.uRiseY.value = spot.top + spot.height; ru.uVH.value = V.vh;
    const iu = imgMesh.material.uniforms;
    // the page's image throughout, cropped to the box's shape (centred, as the card's own crop is): the card's crop at
    // the start, opening up to the whole 4 : 3 as the box grows
    const A = box.z / box.w, T = spot.width / spot.height;
    if (A >= T) iu.uCrop.value.set(0, (1 - T / A) / 2, 1, T / A); else iu.uCrop.value.set((1 - A / T) / 2, 0, A / T, 1);
    iu.uRect.value.copy(box); iu.uBendK.value = phone() ? 0 : k;   // (bent exactly as the card was, easing flat; phones: flat)
    iu.uFade.value = 1; iu.uBand.value = reducedMotion ? 0 : k; iu.uBandTop.value = phone() ? 1 : 0; iu.uBandH.value = phone() ? PHONE_BAND : ENTER.band * V.vh;   // (the band as on the card, easing off)
    iu.uImg.value = run.big; iu.uHas.value = 1;
    // jelly (fahmi: the boing, back at half its old strength): the image's growth speed (px/s, from its box frame to
    // frame) is the target of a spring per axis (w 14, z 0.65): growing bows the edges out, shrinking (the close) bows
    // them in; when it stops, one small bounce and then exactly flat (well before the page takes over)
    const now = TEST && window.__stripAt != null ? window.__stripAt : performance.now() / 1000;
    const J = run.jelly || (run.jelly = { x: 0, vx: 0, y: 0, vy: 0, last: now, w: box.z, h: box.w });
    const dt = Math.min(0.05, Math.max(0, Math.abs(now - J.last)));
    const tx = dt ? run.jk * 0.03 * (box.z - J.w) / dt : 0, ty = dt ? run.jk * 0.035 * (box.w - J.h) / dt : 0;
    for (let n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; n > 0; n--) {
      J.vx += (196 * (tx - J.x) - 2 * 0.65 * 14 * J.vx) * h; J.x += J.vx * h;
      J.vy += (196 * (ty - J.y) - 2 * 0.65 * 14 * J.vy) * h; J.y += J.vy * h;
    }
    J.last = now; J.w = box.z; J.h = box.w;
    const flat = s >= 0.999 || s <= 0.001;                // (at the hand-overs, the run's ends: exactly flat, so no jump)
    iu.uJelly.value.set(flat ? 0 : Math.max(-60 * JELLY, Math.min(60 * JELLY, J.x)), flat ? 0 : Math.max(-80 * JELLY, Math.min(80 * JELLY, J.y)));
    if (TRACE) TRACE.push({ t: Math.round(performance.now() - run.t0), dir: run.dir, s: +s.toFixed(4), x: +box.x.toFixed(2), y: +box.y.toFixed(2), w: +box.z.toFixed(2), h: +box.w.toFixed(2),
      bend: +iu.uJelly.value.y.toFixed(3), bendX: +iu.uJelly.value.x.toFixed(3),      ink: +(cv.R * cv.ink).toFixed(4), bright: +cv.bright.toFixed(4),
      relief: +cv.relief.toFixed(4), colour: +cv.colour.toFixed(4), pageOut: cv.pageOut, fill: +cv.fill.toFixed(4), rise: +cv.rise.toFixed(3), sink: +cv.sink.toFixed(4) });
    for (const u of [iu]) { u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0; u.uR.value = run.R0; u.uG.value = run.g0 * k; u.uZoom.value = 1 - (1 - run.z0) * k; u.uRr.value = restR(); u.uWob.value = 0; }   // (from the card's zoom, easing to 1)
    draw();
  }
  function tick() {
    if (!run) return;
    const el = TEST && window.__stripAt != null ? window.__stripAt : (performance.now() - run.t0) / 1000;   // (tests: hold a moment)
    const t = Math.min(1, el / (run.dir > 0 ? OPEN_S : CLOSE_S)); run.el = el;   // (the ink's own clock)
    frame(t);
    if (t < 1) { requestAnimationFrame(tick); return; }
    if (TEST && window.__stripHold === 'landing' && run.dir > 0) return;   // (tests: hold the last frame)
    finish();
  }
  function finish() {
    const r = run; run = null;
    revealMesh.visible = imgMesh.visible = false; shift.el = null; canvas.style.zIndex = '0';
    if (r.dir > 0) { covered = true; onLanded(r.p); }    // the page itself takes over in this same frame
    else { covered = false; atRest(); }
    draw();
  }
  const onScreen = (r) => r && r.width && r.bottom > 0 && r.top < window.innerHeight;
  function begin(p, el, c, dir) {
    const box = detail.coverBox ? detail.coverBox(p) : { w: Math.round(cssPx('--bw')), h: Math.round(cssPx('--bh')), top: cssPx('--btop') };   // (a story page has its own)
    const bw = box.w, bh = box.h;
    const spot = { left: (V.vw - bw) / 2, top: box.top, width: bw, height: bh };
    const big = texFor({ ...p, slug: p.slug + '@page' }, bw, bh, p);
    const corners = [[0, 0], [V.vw, 0], [0, V.vh], [V.vw, V.vh]];
    const far = (bx) => Math.max(...corners.map(([x, y]) => Math.hypot(Math.max(bx.left - x, 0, x - bx.left - bx.width), Math.max(bx.top - y, 0, y - bx.top - bx.height))));
    const small = texFor(p, Math.round(c.width), Math.round(c.height));
    run = { p, el, c, spot, big, small, dir, t0: performance.now(), rmax: Math.max(far(c), far(spot)) + 0.015 * V.vw + 420,
      jk: detail.isStory && detail.isStory(p) ? 0 : JELLY,   // (a story page's cover lands still: no boing, fahmi Nov 24)
      R0: bendR(), g0: goo.g * GOO, z0: zoomNow() };   // (the card as drawn now)
    shift.el = el; revealMesh.visible = imgMesh.visible = true; canvas.style.zIndex = '3';
  }
  function open(p, el) {
    if (run) return;
    onOpenStart(p);
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || !onScreen(c)) { covered = true; draw(); onLanded(p); return; }
    // a picture not painted ahead (no hover first: a tap, or a click straight on): painted (and uploaded) in this
    // frame, and the move starts in the next, so neither frame carries both
    const fresh = !picReady(p);
    ensurePic(p);
    const go = () => { run = null; begin(p, el, c, 1); frame(0); requestAnimationFrame(tick); };
    if (fresh) { run = { pending: true }; requestAnimationFrame(() => requestAnimationFrame(go)); } else go();   // (a rAF asked for from the click would run in this same frame)
  }
  // the page asks to close: back to its top, then the smoke draws back around the image, into the card
  function close(p, el, hidePage) {
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || run || !onScreen(c)) { covered = false; hidePage(); draw(); return; }
    const pd = detail.el, go = () => {
      ensurePic(p, { live: !picReady(p) });              // (the open's own picture when it is still there: the page at its top, as the
                                                         // close shows it, its tiles as their stills either way; nothing to paint at the close)
      covered = false; begin(p, el, c, -1);
      frame(0); hidePage();                              // the picture takes over from the page in the same frame
      requestAnimationFrame(tick);
    };
    if (pd.scrollTop > 1) {
      pd.scrollTo({ top: 0, behavior: 'smooth' });
      const t0 = performance.now(), wait = () => { if (pd.scrollTop <= 1 || performance.now() - t0 > 900) { pd.scrollTop = 0; go(); } else requestAnimationFrame(wait); };
      requestAnimationFrame(wait);
    } else go();
  }

  // ---------------------------------------------------------------- loading: after the columns, shader compiled ahead
  function load(d) {
    if (ready || failed) return false;
    detail = d;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: TEST }); }
    catch (e) { failed = true; return false; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // the shader writes display values itself
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, 10, 100000);
    geo = new THREE.PlaneGeometry(1, 1, 64, 96);   // (fine enough for the water's swell on the edges)
    const b = document.createElement('canvas'); b.width = b.height = 1; blankTex = new THREE.CanvasTexture(b);
    const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    water.current = createTextCurrent({ renderer, VERT: QUAD_VERT, clock: () => performance.now() / 1000,
      enabled: !reducedMotion && FINE, tune: { ...coverTune(COVER_WATER), offAfter: WATER_OFF } });
    water.uniforms = water.current.uniforms; water.uniforms.curTex.value = water.uniforms.curTex.value || blankTex;
    size();
    for (const { el } of cards()) meshFor(el);

    revealMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uPic: { value: blankTex }, uBox: { value: new THREE.Vector4() }, uR: { value: 0 }, uTime: { value: 0 }, uVW: { value: 1 }, uVH: { value: 1 }, uDpr: { value: 1 }, uDrawW: { value: 1 }, uDrawH: { value: 1 },
        uInk: { value: 0 }, uRise: { value: 0 }, uRiseY: { value: 0 },
        uBright: { value: 0 }, uRelief: { value: 0 }, uColour: { value: 1 }, uPageOut: { value: 0 }, uFill: { value: 0 }, uPlaster: { value: new THREE.Vector3(232 / 255, 230 / 255, 231 / 255) } },
      vertexShader: REVEAL_VERT, fragmentShader: REVEAL_FRAG, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    revealMesh.frustumCulled = false; revealMesh.renderOrder = 10; revealMesh.visible = false; scene.add(revealMesh);
    if (TEST) window.__reveal = revealMesh;
    imgMesh = meshFor(document.createElement('i')); imgMesh.renderOrder = 11; imgMesh.visible = false; imgMesh.material.uniforms.uCur.value = 0;
    imgMesh.material.transparent = true;                  // (drawn after the page's reveal: the image stays clean on top)
    scene.remove(imgMesh); scene.add(imgMesh); meshes.delete([...meshes.keys()].pop());   // (not one of the cards)
    placeReveal();
    // the reveal's and the image's programs too (hidden, compile() would skip them): built, linked and checked now,
    // not in the first frame of the first open (where three's first use of a program waits on its link status)
    revealMesh.visible = imgMesh.visible = true; revealMesh.material.uniforms.uR.value = 0; imgMesh.material.uniforms.uHas.value = 0;
    renderer.compile(scene, cam); renderer.render(scene, cam);
    revealMesh.visible = imgMesh.visible = false;
    dust = createWearDust(scene); warmWear(renderer, () => {       // (the dust's program too, drawn once with nothing to see)
      if (run || covered || Object.keys(wears).length) return;
      const m = meshes.values().next().value.material.uniforms;
      dust.start([{ m, tex: blankTex, box: [0, 0, 10, 10] }], 0.36, V.dpr, V.vw, V.vh); dust.hold(); draw(); dust.stop();
    });
    ready = true;
    atRest();
    canvas.style.display = 'block';
    draw();
    return true;
  }
  // the gooey scroll: the scroll's speed (smoothed) drives g through an underdamped spring (one small overshoot when
  // the scroll stops). A frame loop only while it moves.
  const goo = { g: 0, gv: 0, vs: 0, y: 0, t: 0, raf: 0, last: 0 };
  if (TEST) window.__goo = goo;                         // (tests: read the motion)
  function gooTick(now) {
    goo.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - (goo.last || now)) / 1000)); goo.last = now;
    if (now - goo.t > 60) goo.vs *= Math.exp(-dt / 0.05);                    // no scroll lately: the speed falls away
    const target = Math.min(1, Math.abs(goo.vs) / FAST), w = 14, z = GOO_Z;    // ~0.55 s to rest, one visible overshoot
    goo.gv += (w * w * (target - goo.g) - 2 * z * w * goo.gv) * dt; goo.g += goo.gv * dt;
    const moving = Math.abs(goo.g) > 1e-3 || Math.abs(goo.gv) > 1e-3 || Math.abs(goo.vs) > 0.01;
    if (!moving) { goo.g = goo.gv = goo.vs = 0; goo.last = 0; }
    if (!run && !covered) draw();
    if (moving) goo.raf = requestAnimationFrame(gooTick);
  }
  // A tap opens with no hover first (nothing painted ahead): so whenever the list comes to rest, the picture of the
  // card nearest the window's middle is painted and uploaded in idle time (one picture, reused by its open), and a
  // tap on it has nothing heavy left to do at the click.
  let restTimer = 0, restIdle = 0;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const unidle = window.cancelIdleCallback || clearTimeout;
  function atRest() {
    clearTimeout(restTimer); unidle(restIdle);
    restTimer = setTimeout(() => { restIdle = idle(() => {
      if (!ready || run || covered || detail.current) return;   // (not active(): the first card is opened from just before the burn's end too;
      //                                                            never while a page is open, e.g. from its link: painting another page's picture would replace it)
      let best = null, bestD = Infinity; const real = [];
      for (const c of cards()) {
        const r = c.el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > V.vh) continue;
        const p = detail.project(c.key, c.n);
        if (detail.firstStills) detail.firstStills(p);   // (every card in view: its first tiles' stills, a few small images)
        const d = Math.abs(r.top + r.height / 2 - V.vh / 2);
        if (detail.isReal && detail.isReal(p)) real.push([d, p]);
        if (d < bestD) { bestD = d; best = p; }
      }
      // the pictures: the real projects' cards in view, nearest the middle first, and the one nearest the middle; no more
      // than the pictures kept (3), so none pushes out another; one per idle moment
      const todo = real.sort((a, b) => a[0] - b[0]).map(([, p]) => p);
      if (best && !todo.some((p) => p.slug === best.slug)) todo.unshift(best);
      todo.length = Math.min(todo.length, 3);
      const next = () => {
        const p = todo.shift(); if (!p) return;
        (detail.firstStills ? detail.firstStills(p) : Promise.resolve()).then(() => idle(() => {   // (its first tiles' stills in it)
          if (ready && !run && !covered && !detail.current && !picReady(p)) ensurePic(p);
          next();
        }, { timeout: 1500 }));
      };
      next();
    }, { timeout: 1500 }); }, 250);
  }
  window.addEventListener('scroll', () => {                                 // in step with the page's scroll
    if (ready && !run && !covered) atRest();
    if (!ready || run || covered) return;
    const now = performance.now(), y = window.scrollY;
    if (!reducedMotion && active() && !phone()) {                    // (still while the burn is on: only once the room has arrived)
      const py = goo.t && now - goo.t < 120 ? goo.y : y;   // (where the page was before this move: the zoom's first frame counts it)
      if (goo.t && now - goo.t < 100) goo.vs = goo.vs * 0.6 + 0.4 * (y - goo.y) / Math.max(1, now - goo.t);
      goo.y = y; goo.t = now;
      if (!goo.raf) goo.raf = requestAnimationFrame(gooTick);
      // (fahmi, Nov 25: no zoom-out while the reel scrolls: "it makes the scroll experience bad"; the reel stays its size: zs.z = 1)
    } else { goo.t = 0; goo.vs = 0; }                    // (phones: no stretch, flat cards)
    soon();
  }, { passive: true });
  window.addEventListener('resize', () => { if (ready) { size(); draw(); } }, { passive: true });

  // ---------------------------------------------------------------- the cursor's water on the covers
  // One field over the window (text-current.js, window CSS px). A frame loop only while the pointer moves or the water
  // is still settling. The field stays where it was laid while the page scrolls (curShift moves the pictures' lookup
  // with the page); new stirs only while the page has not moved since (and with the room in, no page opening or open).
  function waterTick(now) {
    water.raf = 0;
    const cur = water.current; if (!cur || !ready) return;
    const dt = Math.min(Math.max((now - (water.lastT || now)) / 1000, 0), 0.05); water.lastT = now;
    if (!cur.alive) water.ref = window.scrollY;
    water.shift.value = window.scrollY - water.ref;
    const allowed = !covered && !run && !lifted && !Object.keys(wears).length && active() && Math.abs(water.shift.value) < 0.5;
    cur.update(dt, { allowed, textBox: { x: 0, y: 0, w: V.vw, h: V.vh }, pr: V.dpr, k: 1, vw: V.vw, vh: V.vh });
    if (cur.dirty && !covered && !run) draw();
    if (cur.alive || now - water.lastMove < 120) water.raf = requestAnimationFrame(waterTick);
    else water.lastT = 0;
  }
  let soundOn = null;                                    // (the card the pointer is on: its water wakes with a pebble tick)
  window.addEventListener('pointermove', (e) => {
    if (!water.current || !ready || (e.pointerType && e.pointerType !== 'mouse')) return;
    const card = e.target && e.target.closest ? e.target.closest('#room .card') : null;
    if (card !== soundOn) { soundOn = card; if (card && !covered && !lifted) sound.hover(); }
    water.lastMove = performance.now();
    if (!water.raf) water.raf = requestAnimationFrame(waterTick);
  }, { passive: true });

  // (enter) the burn's progress: the first card grows with it
  function setBurn(p) { const k = Math.min(Math.max(p, 0), 1); if (k !== burnK) { burnK = k; if (ready && !run && !covered) soon(); } if (k >= 1) warmTxts(); }
  // (Dec 4, fahmi's iPhone: the cards jerked as they came in) phones: every card title's picture made and uploaded once the
  // room is there, one at a time in idle moments, not as each card scrolls in
  let warmed = false;
  function warmTxts() {
    if (warmed || !phone() || !ready) return; warmed = true;
    const list = []; for (const { el } of cards()) list.push(...el.querySelectorAll('.ct'));
    const next = () => {
      if (!list.length) return;
      if (run || covered || !fontsOk) { setTimeout(next, 500); return; }
      const te = list.shift(), r = te.getBoundingClientRect(), tex = txtTexFor(te, Math.round(r.width), Math.round(r.height));
      if (tex) renderer.initTexture(tex);
      setTimeout(next, 60);
    };
    setTimeout(next, 800);
  }
  // (warm) a card of the set not shown: its cover resampled and uploaded now (an idle moment), not in the tab swap's
  // first frame, at that card's own size (the wall's cards differ)
  function warm(key, n, w0, h0) {
    if (!ready || run || covered) return;
    const w = Math.round(w0 || cssPx('--cw')), h = Math.round(h0 || cssPx('--ch')); if (!w || !h) return;
    texFor(detail.project(key, n), w, h);
  }
  // wear(key, w): that set's cards worn (none: whole); the dust of those on screen, over dur s from now (delay(i): s)
  function wear(key, w) { if (w) { wearReady(); wears[key] = w; } else delete wears[key]; }
  function wearDust(key, dur, delay = () => 0) {
    if (!ready || run || covered) return;
    wearReady(); const on = [];
    for (const c of cards()) {
      if (c.key !== key) continue;
      const r = c.el.getBoundingClientRect(); if (!r.width || r.bottom <= 0 || r.top >= V.vh) continue;
      const tex = texFor(detail.project(key, c.n), Math.round(r.width), Math.round(r.height));
      if (tex) on.push({ m: meshFor(c.el).material.uniforms, tex, box: [r.left, r.top, r.width, r.height], at: delay(c.n - 1) });
    }
    dust.start(on, dur, V.dpr, V.vw, V.vh);
  }
  function lift(el) { lifted = el; if (ready && !covered) draw(); }
  return { lift, wear, wearDust, dustAt: (t, dy) => dust && dust.move(t, dy), dustStop: () => dust && dust.stop(), load, draw, animate, setIn: (key, a, y) => { if (a === 1 && !y) delete setIn[key]; else setIn[key] = { a, y }; }, prepare, open, close, setBurn, warm, get ready() { return ready; }, get busy() { return !!run; },
    release() { if (run) finish(); } };            // (tests: let a held landing go)
}

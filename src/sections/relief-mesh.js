// Section part: the About page's plaque as a real 3D object (fahmi: it turns toward the cursor, "goyang-goyang"), the
// hero pipeline's bake (pack_relief.py: public/about/plaque{,-normal,-shape,-aux,-ink}.webp, and plaquen* without the
// inscription) on a dense plane displaced by its own height map, with a slab's thickness behind it, in a perspective
// view framed as the flat plaque was at rest.
// - Its surface: stone.frag.glsl (exact replacements, as relief-object.js), the metal all over (metalAll: the hover's
//   look, always), lit by one light fixed in the room at the top left (the hero's torch held still); the light and the
//   view are turned into the plaque's own frame each frame, so as it turns the highlights slide over the mouldings and
//   the letters.
// - The inscription: cut in the bake; it comes in (letters(u), the page's blotch timing) as the no-letters maps blend
//   to the lettered ones per blotch and its fill (the ink map, the Figma's #e1dfdb) comes up with them.
// - The turn: toward the cursor (up to TILT about each axis, from the cursor against the plaque's centre over the
//   window), an underdamped spring (a little overshoot, then still); back to flat when the cursor leaves the window.
//   Frames only while the spring moves. Off on touch screens and with reduced motion (the plaque still).
// - The canvas reaches PAD past the plaque's box each side, so the turning corners never clip.
import * as THREE from 'three';
import STONE_FRAG from '../core/glsl/stone.frag.glsl?raw';
import { REDUCED_MOTION, TEST } from '../core/env.js';
import { RELIEF_TUNE } from './relief-object.js';
import { createPlaqueCrumble, DUST_AFTER } from './plaque-crumble.js';

const TILT = 6 * Math.PI / 180, PAD = 0.14, FOV = 16;
const SPRING = { w: 9.0, z: 0.38 };                      // rad/s, damping ratio (under 1: one soft overshoot)
const LIGHT = new THREE.Vector3(-1.6, 1.6, 1.4);          // the fixed light, in the room (plaque units: half its width = 1)
const THICK = 0.05, LAYERS = 12;                          // the slab behind the face (2.5% of its width), drawn in layers
const INK = [0.95, 0.945, 0.935];
// the moss (step 1, its look): all grown with ?moss=full, none otherwise; its look (albedo gain, ambient, light, bump)
const MOSS_LIFE = /[?&]moss=(full|rich)\b/.test(location.search) ? 1 : 0;   // (rich: about.js's second, fuller set)
const MOSS_LOOK = [1.0, 0.6, 1.2, 6.0];                         // the letters' fill (fahmi: a little whiter than the Figma's #e1dfdb)

// the moss (fahmi, Nov 26: the About plaque, desktop): its maps (make_plaque_moss.py: public/about/plaque-moss.webp
// albedo + coverage, plaque-moss-h.webp height, growth order, ferns) over the stone, lit by the plaque's own light. The
// plaque has no base and no morph, so with the moss its base/morph samplers are its own face's (#define): the face's
// maps already fill the GPU's 16 texture units, and this frees the two the moss needs. Coins and phones never take it.
const MOSS_DEFS = `    #define plasterB plaster
    #define normalMapB normalMap
    #define shapeNormalB shapeNormal
    #define plaster2 plaster
    #define normalMap2 normalMap
    #define shapeNormal2 shapeNormal
    #define maskB mask
    #define mask2 mask
`;
const MOSS_DECL = MOSS_DEFS + `    uniform sampler2D mossMap, mossH;
    uniform float mossLife;              // its growth: 0 none (the plaque exactly as without it) .. 1 all
    uniform vec2 mossTex;                // one texel of its maps
    uniform vec4 mossLook;               // albedo gain, ambient, light gain, bump
`;
// the moss on hover (fahmi, Nov 26: the baked moss, make_mossplaque.py + bake_mossplaque.sh, grown where the cursor is):
// the baked set's maps (mossplaque colour, normal, shape) mixed over the plaque's per pixel by its growth map
// (mossplaque-grow.webp: R the moss's time, G the ferns', B its cover) against the life field (lifeTex: R how far the
// growth has got here, G how dry it is), the Let's Talk button's order: soil first, young moss, then the full moss
const HOVER_END = 1.34;
// the hover's life field (fahmi, Nov 26: as the Let's Talk button): full growth within core CSS px of the cursor, none
// past edge; a spot fed grows over grow s (its growth eased out to END); left, it holds hold s, then dries back over dry
// s (browner, thinner); res: the field's texels across the plaque
const MOSS_HOVER = { core: 140, edge: 220, rag: 45, grow: 0.9, hold: 0.35, dry: 0.7, END: HOVER_END, res: 256 };   // (rag: the edge's wander, CSS px)
const HOVER_DECL = MOSS_DEFS + `    uniform sampler2D plasterM, normalM, shapeM, growMap, lifeTex;
    float hvN = 0.0, hvM = 0.0;          // (the moss here: its normal's share, its share out of the metal)
`;
const HOVER_PRE = `      {
        vec2 lf = texture2D(lifeTex, muv).rg;
        float hp = lf.r * ${HOVER_END.toFixed(2)}, dry = lf.g;
        if (hp > 0.0) {
          vec3 gw = texture2D(growMap, muv).rgb;
          float r8 = gw.r * 255.0, g8 = gw.g * 255.0, cov = gw.b;
          float tm = r8 < 254.5 ? r8 / 254.0 * ${HOVER_END.toFixed(2)} : 9.0, tf = g8 < 254.5 ? g8 / 254.0 * ${HOVER_END.toFixed(2)} : 9.0;
          float am = hp - tm - 0.25 * dry, af = hp - tf - 0.25 * dry;   // (its age here; drying thins it)
          float isF = g8 < 254.5 ? 1.0 : 0.0;
          float a = mix(am, af, isF);
          float soil = smoothstep(-0.05, 0.0, am) * cov;
          float m = smoothstep(0.0, 0.05, a) * cov, young = smoothstep(0.0, 0.30, a);
          vec3 base = mix(pl.rgb, toDisplay(toLinear(pl.rgb) * vec3(1.17, 0.63, 0.30)), soil * (1.0 - m));   // (the dark soil, lit as the stone)
          vec3 moss = texture2D(plasterM, muv).rgb * mix(0.76, 1.0, young);                              // (young moss: darker, thinner)
          float e = (moss.g - (moss.r + moss.b) * 0.5) * 0.7;
          moss = mix(moss, moss + vec3(e * 0.8, -e * 0.15, -e * 0.35), dry);                              // (drying: toward straw)
          pl.rgb = mix(base, moss, m);
          hvM = max(m, soil); hvN = m * mix(0.5, 1.0, young);
        }
      }
`;
const MOSS_GLSL = `      if (mossLife > 0.0) {
        vec4 ms = texture2D(mossMap, muv), mh = texture2D(mossH, muv);
        float cov = ms.a * smoothstep(mh.g - 0.08, mh.g + 0.02, mossLife);   // (the order: the deepest crevices first)
        float damp = texture2D(mossMap, muv, 3.0).a * mossLife;             // the stone round it a little darker, damp
        c *= 1.0 - 0.18 * damp * (1.0 - cov);
        if (cov > 0.002) {
          float hx = texture2D(mossH, muv + vec2(mossTex.x, 0.0)).r, hy = texture2D(mossH, muv + vec2(0.0, mossTex.y)).r;
          vec3 mn = normalize(n + vec3((mh.r - hx) * mossLook.w, (mh.r - hy) * mossLook.w, 0.0));
          float md = max(dot(mn, L), 0.0);
          float self = 1.0 - 0.35 * smoothstep(0.3, 0.9, mh.r) * (1.0 - md);   // (under thick moss, away from the light)
          vec3 lit = toLinear(ms.rgb) * mossLook.x * (mossLook.y + mossLook.z * light * md) * self;
          c = mix(c, toDisplay(lit), cov);
        }
      }
`;
function faceFrag(src, letters = true, moss = false) {
  let s = src;
  const rep = (a, b, all = false) => { const k = s.split(a).length - 1; if (all ? k < 1 : k !== 1) throw new Error('plaque: ' + k + 'x ' + a.slice(0, 60)); s = all ? s.split(a).join(b) : s.replace(a, b); };
  rep('    uniform float hoverOn;\n', `    uniform float hoverOn;
    uniform sampler2D plasterN, normalMapN, shapeNormalN, inkMap;
    uniform vec3 viewObj;                // the view direction in the plaque's frame
    uniform vec2 objPx;                  // the plaque's size (CSS px): the blotches' size
    uniform float letters;               // the inscription coming in: 0 none .. 1 all (>= 1: all, no noise)
    uniform float fillGain;
    uniform vec3 wallCol;                // the page's background here: the object rises out of it
    uniform float baseMode;              // 1: the face rises out of a base (the coin's blank disc: plasterB, normalMapB, shapeNormalB), not the wall
${moss ? (moss === 'hover' ? HOVER_DECL : MOSS_DECL) : `    uniform sampler2D plasterB, normalMapB, shapeNormalB;
    uniform sampler2D plaster2, normalMap2, shapeNormal2;   // (the morph's other face)
`}    uniform float wA, wB;                // the morph: this face's share over the base, the other's (a shape-key blend, every point at once)
${moss ? '' : `    uniform sampler2D maskB, mask2;
`}    float WA = 1.0, WB = 0.0;            // (the morph's weights here: 0 on the rim and beyond, so the rim is the shared blank's, identical on every face)
    float rimLock(vec2 uv) { return 1.0 - smoothstep(0.86, 0.872, length(uv - 0.5) * 2.0); }
    uniform float hbMin, hbScale, h2Min, h2Scale;
    vec4 auxAt(vec2 uv, float b) {      // the aux map (height, fold, mask) under the morph's same weights: no trace of a face at weight 0
      vec4 a = texture2D(mask, uv, b);
      if (baseMode < 0.5) return a;
      vec4 b0 = texture2D(maskB, uv, b);
      return b0 + (a - b0) * WA + (texture2D(mask2, uv, b) - b0) * WB;
    }
    float hAt(vec2 uv, float b) {       // the height in units (the faces' own ranges), under the same weights
      float hA = heightMin + texture2D(mask, uv, b).r * heightScale;
      if (baseMode < 0.5) return hA;
      float hb = hbMin + texture2D(maskB, uv, b).r * hbScale;
      return hb + (hA - hb) * WA + (h2Min + texture2D(mask2, uv, b).r * h2Scale - hb) * WB;
    }
    uniform vec4 key2;                   // a soft fixed key light (xyz, strength) beside the torch
    varying float vRise;                 // the rise here (the vertex shader's front)              // a soft second light from the lower right, on the metal (so it never goes murky)
    float aHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
    float aNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(aHash(i), aHash(i + vec2(1, 0)), f.x), mix(aHash(i + vec2(0, 1)), aHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
    float aEven(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
    float lettersAt(vec2 pt) {           // the page's blotch appear (about.js reveal(): the hero text's inkUp)
      float u = letters;
      float big = aEven(aNoise(pt / 30.0) + 0.3 * aNoise(pt / 13.0 + 5.0)) * 0.5 - 0.12;
      float rise = 0.35 + 0.2 * aEven(aNoise(pt / 34.0 + 6.4));
      float fine = aEven(aNoise(pt / 7.0 + 2.7) + 0.4 * aNoise(pt / 15.0 + 9.1));
      return smoothstep(big, big + rise, u) * smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
    }
`);
  rep('      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);', '      vec2 tuv = vUv, muv = vUv;\n'
    + '      float lt = letters >= 1.0 ? 1.0 : letters <= 0.0 ? 0.0 : lettersAt(vec2(vUv.x, 1.0 - vUv.y) * objPx);\n'
    + (letters ? '      vec4 pl = mix(texture2D(plasterN, muv), texture2D(plaster, muv), lt);' : '      vec4 pl = texture2D(plaster, muv);')
    + '\n      if (baseMode > 0.5) { float mm = rimLock(muv); WA = wA * mm; WB = wB * mm; vec4 b0 = texture2D(plasterB, muv); pl = b0 + (pl - b0) * WA + (texture2D(plaster2, muv) - b0) * WB; }\n      if (pl.a < 0.02) discard;\n      /*');
  rep('      vec3 stone = toLinear(texture2D(plaster, muv).rgb);\n', '      */\n      vec3 stone = toLinear(pl.rgb);\n');
  if (letters) {
    rep('texture2D(normalMap, muv)', 'mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt)', true);
    rep('texture2D(shapeNormal, muv)', 'mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt)', true);
  }
  rep('float k = texture2D(mask, muv).r;', 'float k = auxAt(muv, 0.0).b;');
  rep('float fold = texture2D(foldMap, muv).r;', 'float fold = auxAt(muv, 0.0).g;');
  // (one sampler for the aux map's three uses, and no hover trail: the faces' maps fit the GPU's 16 texture units)
  rep('heightMin + texture2D(heightMap, muv).r * heightScale', 'hAt(muv, 0.0)');
  rep('(texture2D(heightMap, muv).r - texture2D(heightMap, muv, 5.0).r) * heightScale', '(hAt(muv, 0.0) - hAt(muv, 5.0))');
  rep('texture2D(trail, tuv).r', '0.0');
  rep('      vec3 V = vec3(0.0, 0.0, 1.0);', '      if (baseMode > 0.5) { vec3 nb = texture2D(normalMapB, muv).xyz * 2.0 - 1.0; n = normalize(nb + (n - nb) * WA + (texture2D(normalMap2, muv).xyz * 2.0 - 1.0 - nb) * WB); }\n      else n = normalize(mix(vec3(0.0, 0.0, 1.0), n, vRise));\n      vec3 V = viewObj;');
  rep('      float ndlm = max(dot(nm, L), 0.0);', '      if (baseMode > 0.5) { vec3 sb = texture2D(shapeNormalB, muv).xyz * 2.0 - 1.0; nm = normalize(sb + (nm - sb) * WA + (texture2D(shapeNormal2, muv).xyz * 2.0 - 1.0 - sb) * WB); }\n      else nm = normalize(mix(vec3(0.0, 0.0, 1.0), nm, vRise));\n      float ndlm = max(dot(nm, L), 0.0);');
  rep('* k * hoverOn;', '* k * hoverOn;\n      a = max(a, k);');
  rep('      metal *= mix(0.30, 1.0, fold);\n', '      metal *= mix(0.30, 1.0, fold);\n      { vec3 Lk = normalize(key2.xyz); vec3 Hk = normalize(Lk + V); metal += silver * key2.w * (lobe(max(dot(nm, Hk), 0.0), rough) * 0.10 + lobe(max(dot(nm, Hk), 0.0), glint) * 0.02 * glintGain + 0.05) * max(dot(nm, Lk), 0.0) * mix(0.3, 1.0, fold); }\n      metal += silver * fillGain * (0.35 + 0.65 * max(dot(nm, normalize(vec3(0.55, -0.35, 0.75))), 0.0)) * mix(0.35, 1.0, fold);\n');
  rep('      gl_FragColor = vec4(c, 1.0);', `${moss === true ? MOSS_GLSL : ''}      float ink = ${letters ? 'texture2D(inkMap, muv).r * lt' : '0.0'};          // the letters' fill, worn a little by the stone's grain
      ink *= smoothstep(0.02, 0.35, pl.r + 0.08);
      c = mix(c, vec3(${INK.map((v) => v.toFixed(3)).join(', ')}) * (0.86 + 0.22 * ndl), ink * 0.96);
      if (baseMode < 0.5) c = mix(wallCol, c, vRise);   // (still the wall where the front has not come)
      float ea = clamp((pl.a - 0.5) / max(fwidth(pl.a) * 1.2, 1e-4) + 0.5, 0.0, 1.0);   // (the outline: one screen pixel wide, smooth)
      gl_FragColor = vec4(c * ea, ea);`);
  if (moss === 'hover') {                                // (the moss on hover: after the colour, its normals and its metal)
    rep('      if (pl.a < 0.02) discard;\n', '      if (pl.a < 0.02) discard;\n' + HOVER_PRE);
    rep('mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt)', 'mix(mix(texture2D(normalMapN, muv), texture2D(normalMap, muv), lt), texture2D(normalM, muv), hvN)', true);
    rep('mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt)', 'mix(mix(texture2D(shapeNormalN, muv), texture2D(shapeNormal, muv), lt), texture2D(shapeM, muv), hvN)', true);
    rep('float k = auxAt(muv, 0.0).b;', 'float k = auxAt(muv, 0.0).b * (1.0 - hvM);');
  }
  return s;
}
const RISE_GLSL = `
  uniform float rise;                    // the plaque rising out of the wall: 0 flat wall .. 1 carved (>= 1: all)
  uniform vec2 riseAsp;                  // (its width / height, 1: the front's shape)
  float rHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
  float rNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rHash(i), rHash(i + vec2(1, 0)), f.x), mix(rHash(i + vec2(0, 1)), rHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
  float riseAt(vec2 uv) {                // the hero's wavy front from the centre (composite9 textArrival's character), each point eased up behind it
    if (rise >= 1.0) return 1.0;
    vec2 d = (uv - 0.5) * riseAsp;
    float r = length(d) / length(0.5 * riseAsp);
    float w = 0.2 * rNoise(uv * 3.0 + 3.1) + 0.08 * rNoise(uv * 9.0 + 7.7);
    float u = clamp((rise * 1.4 - (0.9 * r + w + 0.1)) / 0.22, 0.0, 1.0);
    return u * u * (3.0 - 2.0 * u);
  }
`;
const FACE_VERT = `
  uniform sampler2D mask, maskB;         // (the aux maps: r height) the face's, its base's
  uniform sampler2D mask2;
  uniform float heightMin, heightScale, hbMin, hbScale, baseMode, h2Min, h2Scale, wA, wB;
  varying vec2 vUv;
  varying float vRise;
  ${RISE_GLSL}
  void main() {
    vUv = uv; vRise = riseAt(uv);
    float hb = baseMode > 0.5 ? hbMin + texture2D(maskB, uv).r * hbScale : 0.0;
    float hA = heightMin + texture2D(mask, uv).r * heightScale;
    float mm = 1.0 - smoothstep(0.86, 0.872, length(uv - 0.5) * 2.0);   // (the rim: the shared blank's)
    float z = baseMode > 0.5 ? hb + (hA - hb) * wA * mm + (h2Min + texture2D(mask2, uv).r * h2Scale - hb) * wB * mm : hA * vRise;
    vec3 p = position + vec3(0.0, 0.0, z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const SIDE_VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SIDE_FRAG = `
  uniform sampler2D plaster; uniform float shade; uniform vec3 wallCol;
  varying vec2 vUv;
  ${RISE_GLSL.replace('uniform float rise;', 'uniform float rise; // (the slab: 1 when it has a base)')}
  void main() { float a = texture2D(plaster, vUv).a; float ea = clamp((a - 0.5) / max(fwidth(a) * 1.2, 1e-4) + 0.5, 0.0, 1.0); if (ea < 0.004) discard;
    gl_FragColor = vec4(mix(wallCol, vec3(0.055, 0.054, 0.052) * shade, riseAt(vUv)) * ea, ea); }`;
// the dust (fahmi: the object sinks away into dust, then the next one rises): fine stone dust from the object's own
// surface, each grain let go as the sinking front passes it (where the rise there falls to a half), drifting a little
// out and down, settling and fading within about 0.7 s
const DUST_VERT = `
  uniform sampler2D mask, maskB;         // (the aux maps: r height)
  uniform float heightMin, heightScale, hbMin, hbScale, baseMode, dustT, outDur, rise0, dpr, fh;
  uniform vec2 riseAsp;
  attribute vec4 seed;                   // uv, two random numbers
  varying float vA; varying float vTone;
  float rHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
  float rNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rHash(i), rHash(i + vec2(1, 0)), f.x), mix(rHash(i + vec2(0, 1)), rHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
  void main() {
    vec2 uv = seed.xy;
    vec2 d = (uv - 0.5) * riseAsp; float r = length(d) / length(0.5 * riseAsp);
    float w = 0.2 * rNoise(uv * 3.0 + 3.1) + 0.08 * rNoise(uv * 9.0 + 7.7);
    float R0 = clamp((0.9 * r + w + 0.1 + 0.11) / 1.4, 0.0, 1.0);          // (the rise at which the front passes here)
    float tRel = (1.0 - min(R0 / max(rise0, 1e-3), 1.0)) * outDur;
    float age = dustT - tRel;
    vec3 p = vec3(uv.x * 2.0 - 1.0, (uv.y - 0.5) * fh, heightMin + texture2D(mask, uv).r * heightScale);
    vec2 out2 = normalize(d + 1e-3) * (0.06 + 0.16 * seed.z);
    vec3 vel = vec3(out2.x + 0.05 * rNoise(uv * 40.0), out2.y - 0.1 - 0.12 * seed.w, 0.06 + 0.1 * seed.z);
    float a = max(age, 0.0);
    p += vel * a + vec3(0.04 * rNoise(uv * 23.0 + a * 3.0), -0.42 * a * a, 0.0);
    vA = step(0.0, age) * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.25, 0.75, age));
    if (baseMode > 0.5) vA *= smoothstep(0.002, 0.006, p.z - (hbMin + texture2D(maskB, uv).r * hbScale));   // (only the motif's own grains)
    vTone = 0.5 + 0.3 * seed.w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = vA > 0.0 ? (1.1 + 2.2 * seed.z) * dpr * (1.0 - 0.35 * min(a, 1.0)) : 0.0;
  }`;
const DUST_FRAG = `
  varying float vA; varying float vTone;
  void main() { vec2 q = gl_PointCoord - 0.5; float k = smoothstep(0.5, 0.15, length(q)) * vA; if (k <= 0.003) discard;
    gl_FragColor = vec4(vec3(vTone) * k, k); }`;

// faces: the objects it shows, one at a time (show(name): the current one sinks into dust, the next rises); letters:
// the plaque's inscription maps (NAME-ink, NAMEn-*); wall: the page's colour behind it (rgb 0..1)
// base: a face (its maps) the others rise out of and sink into (the coins' blank disc); torch: a light held close at
// the top left (the hero hover's, still), with a soft key beside it
// lazy: only the first face is loaded at the start; the others on show() (or prefetch()), their files fetched ahead in idle
// time by prefetchAll(); a face not on screen is taken off the GPU after a morph
export function createPlaqueMesh({ el, dir = '/about/', name = 'plaque', faces = [name], letters = true, letterMaps = true, wall = [0.925, 0.922, 0.914], shadowRGB = '29, 27, 24', tune = {}, base = null, torch = null, lazy = false, mapDir = dir, moss = null, nName = null, mossHover = null, lettersAfter = null }) {
  const T = { ...RELIEF_TUNE, ...tune };
  const MOVE = !REDUCED_MOTION && !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = `position:absolute;left:${-PAD * 100}%;top:${-PAD * 100}%;width:${(1 + 2 * PAD) * 100}%;height:${(1 + 2 * PAD) * 100}%;display:block;pointer-events:none`;
  el.appendChild(canvas);
  let renderer = null, failed = false, ready = null, face = null, group = null, FH = 1, lettersV = 1, sizeDirty = true;
  const riseU = { value: 1 }, aspU = { value: new THREE.Vector2(1, 1) }, wallU = { value: new THREE.Vector3(...wall) }, plU = { value: null };
  const crumble = base || REDUCED_MOTION ? null : createPlaqueCrumble({ wall, pad: PAD, dur: 0.8 });   // (Dec 3: the plaque comes in through running circles; never the coins; dur: about.js RISE)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const U = (v) => ({ value: v });
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: TEST });   // (tests read it back)
    renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  } catch (e) { failed = true; }
  // a file: the download about.html's head already started (window.__aPre; once, and asked for again if it failed), or a new one
  const ask = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); });
  const get = (u) => { const pre = window.__aPre && window.__aPre[u]; if (!pre) return ask(u); delete window.__aPre[u]; return pre.catch(() => ask(u)); };
  const json = (u) => get(u).then((b) => b.text()).then(JSON.parse);
  const bitmap = (u) => get(u)
    .then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
    .then((bm) => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; });
  const black = () => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; };
  const clear = () => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; };   // (the moss before its maps: none)
  // letterMaps false (perf, 26 Nov: phones, whose inscription stays at 0): only the no-letters maps are loaded and stand
  // in for the lettered ones. At letters 0 the shader's mix() takes the no-letters side exactly and the ink is x 0; the
  // slab reads only the plaster's alpha, which is the same in both (checked): the same pixels, 2.8 MB less
  // lettersAfter (Dec 2, speed: a promise, the page has appeared): the plaque is ready with its no-letters maps alone (the
  // same stand-in as above; the rise has no letters); the lettered ones are loaded after it, then `lettered` resolves
  const loadBare = (f) => Promise.all([
    json(dir + f + '.json'),
    ...['', '-normal', '-shape'].map((x) => bitmap(dir + (nName || f + 'n') + x + '.webp')), bitmap(dir + f + '-aux.webp'),
  ]).then(([meta, plN, nmN, shN, aux]) => { plN.premultiplyAlpha = false; return { meta, pl: plN, nm: nmN, sh: shN, aux, ink: black(), plN, nmN, shN }; });
  const loadFace = (f) => (letters && letterMaps && lettersAfter ? loadBare(f) : letters && !letterMaps ? Promise.all([
    json(dir + f + '.json'),
    ...['n', 'n-normal', 'n-shape', '-aux'].map((x) => bitmap(mapDir + f + x + '.webp')),   // (mapDir: phones, public/about/phone/: the same maps 1152 wide)
  ]).then(([meta, plN, nmN, shN, aux]) => { plN.premultiplyAlpha = false; return { meta, pl: plN, nm: nmN, sh: shN, aux, ink: black(), plN, nmN, shN }; }) : Promise.all([
    json(dir + f + '.json'),
    ...['', '-normal', '-shape', '-aux'].map((x) => bitmap(dir + f + x + '.webp')),
    ...(letters ? [bitmap(dir + f + '-ink.webp'), ...['', '-normal', '-shape'].map((x) => bitmap(dir + (nName || f + 'n') + x + '.webp'))] : []),   // (nName: another set's no-letters maps, e.g. the moss preview's)
  ]).then(([meta, pl, nm, sh, aux, ink, plN, nmN, shN]) => {
    pl.premultiplyAlpha = false; if (plN) plN.premultiplyAlpha = false;
    return { meta, pl, nm, sh, aux, ink: ink || black(), plN: plN || pl, nmN: nmN || nm, shN: shN || sh };
   }));
  let sets = null, cur = 0, dust = null;
  const first = lazy ? [faces[0]] : faces;
  ready = failed ? Promise.reject(new Error('no WebGL')) : Promise.all([...first, ...(base ? [base] : [])].map(loadFace)).then((all) => {
    const bs = base ? all.pop() : null;
    sets = faces.map((f, i) => all[i] || null);
    const { meta, pl, nm, sh, aux, ink, plN, nmN, shN } = all[0];
    FH = 2 * meta.height / meta.width; aspU.value.set(2 / FH, 1);
    const k = meta.frameW / meta.panelW;
    group = new THREE.Group(); scene.add(group);
    const fm = new THREE.ShaderMaterial({ vertexShader: FACE_VERT, fragmentShader: crumble ? faceFrag(STONE_FRAG, letters, mossHover ? 'hover' : !!moss).replace('if (baseMode < 0.5) c = mix(wallCol, c, vRise);', '') : faceFrag(STONE_FRAG, letters, mossHover ? 'hover' : !!moss), defines: { FH: FH.toFixed(6) },
      transparent: true, premultipliedAlpha: true, depthTest: true, depthWrite: true,
      uniforms: { plaster: U(pl), normalMap: U(nm), shapeNormal: U(sh), heightMap: U(aux), foldMap: U(aux), mask: U(aux), trail: U(null), inkMap: U(ink),
        plasterN: U(plN), normalMapN: U(nmN), shapeNormalN: U(shN),
        view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(0, 0, 1, 1)), zoom: U(1),
        introA: U(null), introB: U(null), introMix: U(0), introOn: U(0), heightMin: U(meta.heightMin * k), heightScale: U(meta.heightScale * k),
        torch: U(new THREE.Vector4(LIGHT.x, LIGHT.y, LIGHT.z, 1)), torchColor: U(new THREE.Vector3(1, 1, 1)), torchFar: U(12),
        stoneGain: U(T.stoneGain), metalGain: U(T.metalGain), rough: U(T.rough), glint: U(T.glint), glintGain: U(T.glintGain),
        envDark: U(T.envDark), envLight: U(T.envLight), envKey: U(T.envKey), edge: U(T.edge), breakup: U(T.breakup), pewter: U(T.pewter),
        metalGrain: U(T.metalGrain ?? 0), fillGain: U(T.fillGain ?? 0), wallCol: wallU, baseMode: U(bs ? 1 : 0), key2: U(new THREE.Vector4(-0.5, 0.6, 0.65, torch ? torch.key : 0)),
        plasterB: U(bs ? bs.pl : pl), normalMapB: U(bs ? bs.nm : nm), shapeNormalB: U(bs ? bs.sh : sh), maskB: U(bs ? bs.aux : aux),
        hbMin: U(bs ? bs.meta.heightMin * k : 0), hbScale: U(bs ? bs.meta.heightScale * k : 0),
        plaster2: U(pl), normalMap2: U(nm), shapeNormal2: U(sh), mask2: U(aux), h2Min: U(0), h2Scale: U(0), wA: U(1), wB: U(0), mode: U(0), hoverOn: U(0), viewObj: U(new THREE.Vector3(0, 0, 1)), objPx: U(new THREE.Vector2(1, 1)), letters: U(lettersV), rise: riseU, riseAsp: aspU,
        ...(mossHover ? { plasterM: U(clear()), normalM: U(clear()), shapeM: U(clear()), growMap: U(clear()), lifeTex: U(life.tex) } : {}),
        ...(moss ? { mossMap: U(clear()), mossH: U(clear()), mossLife: U(MOSS_LIFE), mossTex: U(new THREE.Vector2(1, 1)), mossLook: U(new THREE.Vector4(...MOSS_LOOK)) } : {}) } });
    const gw = 512, gh = Math.round(512 * FH / 2);
    face = new THREE.Mesh(new THREE.PlaneGeometry(2, FH, gw, gh), fm);
    face.renderOrder = 1; group.add(face);
    // the slab behind the face: the plaque's outline in LAYERS steps back to THICK, darker as it goes back
    const sideGeo = new THREE.PlaneGeometry(2, FH, 1, 1);
    for (let i = 1; i <= LAYERS; i++) {
      const m = new THREE.Mesh(sideGeo, new THREE.ShaderMaterial({ vertexShader: SIDE_VERT, fragmentShader: SIDE_FRAG, transparent: true, premultipliedAlpha: true, extensions: { derivatives: true }, uniforms: { plaster: plU, shade: U(1.0 - 0.45 * i / LAYERS), rise: bs || crumble ? U(1) : riseU, riseAsp: aspU, wallCol: wallU } }));
      m.position.z = -THICK * i / LAYERS + meta.heightMin * k; m.renderOrder = -i; group.add(m);   // (back to front, the face last: its soft outline over them)
    }
    plU.value = pl;
    if (bs) { face.material.uniforms.plaster2.value = pl; }
    // the dust: grains on the object (its mask), DUST of them
    const DUST = 4200, m = meta, bits = Uint8Array.from(atob(m.mask), (c) => c.charCodeAt(0));
    const on = (u, v) => { const i = Math.floor(u * m.maskW), j = Math.floor((1 - v) * m.maskH), q = j * m.maskW + i; return (bits[q >> 3] >> (7 - (q & 7))) & 1; };
    const sd = new Float32Array(DUST * 4); let n = 0;
    for (let tries = 0; n < DUST && tries < DUST * 8; tries++) { const u = Math.random(), v = Math.random(); if (!on(u, v)) continue; sd.set([u, v, Math.random(), Math.random()], n * 4); n++; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('seed', new THREE.BufferAttribute(sd.subarray(0, n * 4), 4)); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { mask: U(aux), maskB: fm.uniforms.maskB, hbMin: fm.uniforms.hbMin, hbScale: fm.uniforms.hbScale, baseMode: fm.uniforms.baseMode, heightMin: fm.uniforms.heightMin, heightScale: fm.uniforms.heightScale, dustT: U(1e3), outDur: U(0.5), rise0: U(1), dpr: U(1), fh: U(FH), riseAsp: aspU } }));
    dust.frustumCulled = false; dust.renderOrder = 5;   // (fahmi: no dust; kept out of the scene)
    // its textures onto the GPU one per frame, then its programs compiled, before the page shows it (no long frame)
    if (crumble) scene.add(crumble.mask, crumble.dust);
    const frame1 = () => new Promise((r) => requestAnimationFrame(r));
    return [...all.filter(Boolean), ...(bs ? [bs] : [])].flatMap((f) => [f.pl, f.nm, f.sh, f.aux, f.ink, f.plN, f.nmN, f.shN]).filter((t, i, a) => a.indexOf(t) === i).reduce((q, t) => q.then(frame1).then(() => renderer.initTexture(t)), Promise.resolve())
      .then(() => crumble && crumble.ready).then(frame1).then(() => (renderer.compileAsync ? renderer.compileAsync(scene, cam) : renderer.compile(scene, cam))).then(frame1)
      .then(() => { for (let i = sets.length - 1; i >= 0; i--) { if (!sets[i]) continue; useFace(i); if (bs) { setFace('2', sets[i]); face.material.uniforms.wB.value = 0.5; draw(); face.material.uniforms.wB.value = 0; } draw(); } })   // (each face drawn once: its textures bound before any swap)
      .then(frame1).then(() => { if (crumble) { crumble.set(0.5, 0.4, true); draw(); crumble.set(riseU.value, 0, false); } draw(); });   // (the circles drawn once, unseen)
  });
  ready.catch((e) => { failed = true; console.warn('plaque:', e); });
  const lettered = !(letters && letterMaps && lettersAfter) ? ready : ready.then(() => lettersAfter)
    .then(() => Promise.all(['', '-normal', '-shape', '-ink'].map((x) => bitmap(dir + faces[0] + x + '.webp'))))
    .then(([pl, nm, sh, ink]) => {
      pl.premultiplyAlpha = false;
      const frame1 = () => new Promise((r) => requestAnimationFrame(r));
      return [pl, nm, sh, ink].reduce((q, t) => q.then(frame1).then(() => renderer.initTexture(t)), Promise.resolve())   // (one per frame, as above)
        .then(() => { Object.assign(sets[0], { pl, nm, sh, ink }); useFace(0); draw(); });                                 // (letters 0: the same pixels)
    });
  lettered.catch((e) => console.warn('plaque letters:', e));
  // ---------------------------------------------------------------- the moss on hover (mossHover: { dir, name, grow })
  // the life field: R how far the moss has grown here (0..1 of END), G how dry; fed round the cursor's point on the
  // plaque (a ray onto the tilted face), held, then dried back; the loop runs only while some of it is alive or the
  // cursor is on the plaque, and at 0 everywhere the frame is the bare plaque's exactly
  const H = MOSS_HOVER;
  const life = (() => {                                  // (made only for the hovered plaque: none for the coins)
    const fw = mossHover ? H.res : 1, fh = mossHover ? Math.round(H.res * 0.8286) : 1, tex = new THREE.DataTexture(new Uint8Array(fw * fh * 4), fw, fh, THREE.RGBAFormat);
    tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
    // (an uneven reach: the radius x (1 + 0.25 noise), a few soft blobs across the plaque, fixed)
    const nk = new Float32Array(fw * fh);
    for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { const x = i / fw, y = j / fh * 0.83;
      nk[j * fw + i] = 1 + 0.25 * (0.55 * Math.sin(6.283 * (1.3 * x + 0.4 * y) + 1.1) + 0.45 * Math.sin(6.283 * (-0.7 * x + 1.2 * y) + 2.3) * Math.cos(6.283 * 0.9 * x + 0.6)); }
    // (and a finer ragged edge: the distance itself wanders +-H.rag CSS px, over a few texels)
    let nr = new Float32Array(fw * fh); let seed = 7; for (let k = 0; k < nr.length; k++) { seed = (seed * 16807) % 2147483647; nr[k] = seed / 2147483647 * 2 - 1; }
    for (let pass = 0; pass < 3; pass++) { const o = new Float32Array(fw * fh);
      for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { let a = 0, c = 0;
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= fw || jj >= fh) continue; a += nr[jj * fw + ii]; c++; }
        o[j * fw + i] = a / c; } nr = o; }
    let ns = 1e-6; for (let k = 0; k < nr.length; k++) ns = Math.max(ns, Math.abs(nr[k])); for (let k = 0; k < nr.length; k++) nr[k] /= ns;
    return { fw, fh, tex, nk, nr, u: new Float32Array(fw * fh), idle: new Float32Array(fw * fh), dry: new Float32Array(fw * fh), on: false, uv: null, raf: 0, last: 0, ready: false, alive: false };
  })();
  if (mossHover && MOVE && window.innerWidth >= 1024) lettered.then(() => mossHover.after).then(() => new Promise((r) => (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(r, { timeout: 3000 })))
    .then(() => Promise.all([...['', '-normal', '-shape'].map((x) => bitmap(mossHover.dir + mossHover.name + x + '.webp')), bitmap(mossHover.grow)]))
    .then(([pm, nm, sm, gm]) => {
      pm.premultiplyAlpha = false; for (const t of [gm]) { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; }   // (the times: never blended into 'never')
      const u = face.material.uniforms; u.plasterM.value = pm; u.normalM.value = nm; u.shapeM.value = sm; u.growMap.value = gm;
      const f1 = () => new Promise((r) => requestAnimationFrame(r));
      return [pm, nm, sm, gm].reduce((q, t) => q.then(f1).then(() => renderer.initTexture(t)), Promise.resolve());
    }).then(() => { if (mossHover && face) { life.ready = true; if (TEST) window.__mossHover = life; } }).catch((e) => console.warn('moss:', e));
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let mossBits = null;
  function mossAim(e) {                                   // the cursor's point on the plaque (uv), or none
    if (!life.ready || !face) return;
    const cr = canvas.getBoundingClientRect();
    ndc.set((e.clientX - cr.left) / cr.width * 2 - 1, -((e.clientY - cr.top) / cr.height * 2 - 1));
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObject(face, false)[0];
    let uv = hit && hit.uv ? hit.uv : null;
    if (uv && mossBits) { const m = mossBits, i = Math.floor(uv.x * m.w), j = Math.floor((1 - uv.y) * m.h), q = j * m.w + i; if (!((m.bits[q >> 3] >> (7 - (q & 7))) & 1)) uv = null; }
    life.uv = uv ? { x: uv.x, y: uv.y } : null; life.on = !!uv;
    mossKick();
  }
  function mossStep(now) {
    life.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - (life.last || now)) / 1000)); life.last = now;
    const { fw, fh, u, idle, dry, nk, nr } = life, d = life.tex.image.data;
    const r = el.getBoundingClientRect(), pw = Math.max(1, r.width), ph = Math.max(1, r.height);
    let alive = false;
    const cx = life.uv ? life.uv.x * fw : -1e9, cy = life.uv ? life.uv.y * fh : -1e9;
    const sx = pw / fw, sy = ph / fh;                     // CSS px per texel
    for (let j = 0; j < fh; j++) {
      const dy = (j + 0.5 - cy) * sy, dy2 = dy * dy;
      for (let i = 0; i < fw; i++) {
        const k = j * fw + i;
        // the cursor's reach here sets how far the moss may grow (a cap, not a rate): the outer ring stays partly grown, so
        // only its deepest moss shows and the patch's edge follows the moss's own order, never a circle
        let f = 0; const ek = H.edge * nk[k];
        if (life.on && dy2 < (ek + H.rag) * (ek + H.rag)) { const dx = (i + 0.5 - cx) * sx, dd = Math.sqrt(dx * dx + dy2) + H.rag * nr[k], ck = H.core * nk[k];
          if (dd < ek) { const t = Math.min(1, Math.max(0, (dd - ck) / (ek - ck))); f = 1 - t * t * (3 - 2 * t); } }
        if (f > 0 && u[k] < f) { u[k] = Math.min(f, u[k] + dt / H.grow); idle[k] = 0; dry[k] = Math.max(0, dry[k] - dt / H.dry); }
        else if (u[k] > f) { idle[k] += dt; if (idle[k] > H.hold) { u[k] = Math.max(f, u[k] - dt / H.dry); dry[k] = Math.min(1, dry[k] + dt / H.dry); } }
        else if (f > 0) idle[k] = 0;                      // (held at its cap while the cursor is near)
        if (u[k] <= 0) { u[k] = 0; dry[k] = 0; }
        const p = 1 - Math.pow(1 - u[k], 2.2);           // (eased out: 0..1 of END)
        d[k * 4] = Math.round(p * 255); d[k * 4 + 1] = Math.round(dry[k] * 255);
        if (u[k] > 0) alive = true;
      }
    }
    life.alive = alive; life.tex.needsUpdate = true;
    draw();
    if (alive || life.on) life.raf = requestAnimationFrame(mossStep); else life.last = 0;
  }
  function mossKick() { if (!life.raf && (life.on || life.alive)) { life.raf = requestAnimationFrame(mossStep); } }
  if (mossHover && MOVE) {
    window.addEventListener('pointermove', mossAim, { passive: true });
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { life.on = false; life.uv = null; mossKick(); } });
    window.addEventListener('blur', () => { life.on = false; life.uv = null; mossKick(); });
    ready.then(() => { const m = sets && sets[0] && sets[0].meta; if (m) mossBits = { w: m.maskW, h: m.maskH, bits: Uint8Array.from(atob(m.mask), (c) => c.charCodeAt(0)) }; }).catch(() => {});
  }
  // the moss's maps: only where it can grow (a mouse that hovers), once the plaque is in
  if (moss && MOVE) ready.then(() => Promise.all([bitmap(moss.map), bitmap(moss.hmap)])).then(([mm, mh]) => {
    mm.premultiplyAlpha = false; const u = face.material.uniforms;
    u.mossMap.value = mm; u.mossH.value = mh; u.mossTex.value.set(1 / mm.image.width, 1 / mm.image.height);
    renderer.initTexture(mm); renderer.initTexture(mh); draw();
  }).catch((e) => console.warn('moss:', e));

  // ---------------------------------------------------------------- the view and the light
  const inv = new THREE.Quaternion(), tmp = new THREE.Vector3();
  function size() {
    sizeDirty = false;
    const r = el.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = r.width * (1 + 2 * PAD), ch = r.height * (1 + 2 * PAD);
    renderer.setPixelRatio(dpr); renderer.setSize(Math.max(1, Math.round(cw)), Math.max(1, Math.round(ch)), false);
    if (dust) dust.material.uniforms.dpr.value = dpr;
    if (crumble) crumble.size(r.width, r.height, dpr);
    // framed as the flat plaque: its 2 units across fill r.width of the canvas's cw
    cam.aspect = cw / ch;
    const visH = FH * (1 + 2 * PAD);
    cam.position.set(0, 0, visH / 2 / Math.tan(FOV * Math.PI / 360)); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    face.material.uniforms.objPx.value.set(r.width, r.height);
  }
  function draw() {
    if (!face || failed) return;
    if (sizeDirty) size();
    inv.copy(group.quaternion).invert();
    const u = face.material.uniforms;
    if (torch) { tmp.set(tc.x, tc.y, tc.z).applyQuaternion(inv); u.torch.value.set(tmp.x, tmp.y, tmp.z, tc.w); u.torchFar.value = tc.far;
      tmp.set(-0.5, 0.6, 0.65).applyQuaternion(inv); u.key2.value.set(tmp.x, tmp.y, tmp.z, torch.key); }
    else { tmp.copy(LIGHT).applyQuaternion(inv); u.torch.value.set(tmp.x, tmp.y, tmp.z, 1); }
    tmp.set(0, 0, 1).applyQuaternion(inv); u.viewObj.value.copy(tmp);
    u.letters.value = lettersV;
    renderer.render(scene, cam);
  }

  // ---------------------------------------------------------------- the turn toward the cursor (a spring)
  const st = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  // (torch) the hero hover's light: held over the cursor while it is near the object, eased (the hero's torch lag), and
  // back to a soft light resting high at the top left once it leaves
  const R5 = torch ? torch.rest : null;
  const tc = torch ? { x: R5[0], y: R5[1], z: R5[2], far: R5[3], w: R5[4], tx: R5[0], ty: R5[1], tz: R5[2], tf: R5[3], tw: R5[4] } : null;
  function aimTorch(e) {
    if (!tc || torch.follow === false) return;          // (a still light: it never follows the cursor)
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (0.5 - (e.clientY - r.top) / r.height) * FH;
    const near = Math.hypot(x, y / Math.max(FH / 2, 1e-3)) < 1.35;
    if (near) { tc.tx = x; tc.ty = y; tc.tz = torch.z; tc.tf = torch.far; tc.tw = torch.w ?? 1; } else { [tc.tx, tc.ty, tc.tz, tc.tf, tc.tw] = torch.rest; }
  }
  const shadow = { x: '1.0', y: '6.0', a: '0.280' };
  function setShadow(sx = shadow.x, sy = shadow.y) {        // (its strength grows with the rise)
    const a = (0.28 * Math.min(1, Math.max(0, crumble ? (riseU.value - 0.88) / 0.12 : (riseU.value - 0.6) / 0.4))).toFixed(3);   // (the crumble: only once it is whole, none in its holes)
      // (only once most of it has risen)   // (only once most of it has risen)
    if (sx === shadow.x && sy === shadow.y && a === shadow.a) return;
    shadow.x = sx; shadow.y = sy; shadow.a = a; el.style.filter = `drop-shadow(${sx}px ${sy}px 9px rgba(${shadowRGB}, ${a}))`;
  }
  let loop = false, last = 0;
  function aim(e) {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const fx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2))), fy = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)));
    st.ty = fx * TILT; st.tx = fy * TILT;               // (turn about y with x, about x with y: the face looks toward the cursor)
    aimTorch(e);
    kick();
  }
  function rest() { st.tx = st.ty = 0; if (tc) [tc.tx, tc.ty, tc.tz, tc.tf, tc.tw] = torch.rest; kick(); }
  if (MOVE) {
    window.addEventListener('pointermove', aim, { passive: true });
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) rest(); });
    window.addEventListener('blur', rest);
  }
  function frame(now) {
    loop = false;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
    const w = SPRING.w, z = SPRING.z;
    for (let i = 0, n = Math.ceil(dt / 0.004), h = dt / n; i < n; i++) {
      st.vx += (w * w * (st.tx - st.x) - 2 * z * w * st.vx) * h; st.x += st.vx * h;
      st.vy += (w * w * (st.ty - st.y) - 2 * z * w * st.vy) * h; st.y += st.vy * h;
    }
    if (group) group.rotation.set(st.x, st.y, 0);
    let tm = false;
    if (tc) { const a = 1 - Math.exp(-dt / 0.07); for (const [p, q] of [['x', 'tx'], ['y', 'ty'], ['z', 'tz'], ['far', 'tf'], ['w', 'tw']]) { tc[p] += (tc[q] - tc[p]) * a; if (Math.abs(tc[q] - tc[p]) > 1e-4) tm = true; } }
    // its shadow on the wall moves a little opposite the turn (at the full TILT: 4 px across, 3 px up or down), the
    // same blur and strength as the stylesheet's at rest (about.js .a-stone: 1px 6px 9px); written only when it changes
    const sx = (1 - 4 * st.y / TILT).toFixed(1), sy = (6 - 3 * st.x / TILT).toFixed(1);
    setShadow(sx, sy);
    draw();
    const moving = tm || Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) > 1e-4 || Math.abs(st.vx) + Math.abs(st.vy) > 1e-4;
    if (moving) kick();
  }
  // ---------------------------------------------------------------- the swap (show(name)): a shape-key morph
  // (fahmi: no mask, no dust, only the middle changing, as a Blender shape key) the face's relief melts into the coin's
  // field while the next one grows out of it, at every point at once over MORPH s: wA = 1 - ease(t / 0.6), wB =
  // ease((t - 0.4) / 0.6), a little overlap, never a half-and-half double. A click back mid-way reverses from there.
  const MORPH = 1.0;
  const ease = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
  const sw = { t: 0, dir: 0, next: -1, last: 0, raf: 0 };
  function setFace(prefix, f) {
    const u = face.material.uniforms, k = f.meta.frameW / f.meta.panelW;
    if (prefix === '') {
      for (const [n, t] of [['plaster', f.pl], ['normalMap', f.nm], ['shapeNormal', f.sh], ['heightMap', f.aux], ['foldMap', f.aux], ['mask', f.aux],
        ['inkMap', f.ink], ['plasterN', f.plN], ['normalMapN', f.nmN], ['shapeNormalN', f.shN]]) u[n].value = t;
      u.heightMin.value = f.meta.heightMin * k; u.heightScale.value = f.meta.heightScale * k; plU.value = f.pl;
    } else {
      u.plaster2.value = f.pl; u.normalMap2.value = f.nm; u.shapeNormal2.value = f.sh; u.mask2.value = f.aux;
      u.h2Min.value = f.meta.heightMin * k; u.h2Scale.value = f.meta.heightScale * k;
    }
  }
  function useFace(i) { cur = i; setFace('', sets[i]); }
  // (sequential, fahmi: the face sinks fully into the field, ease-in, then the next rises out of it, ease-out; never both)
  const easeIn = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x; }, easeOut = (x) => { x = Math.min(Math.max(x, 0), 1); return 1 - (1 - x) * (1 - x); };
  function weights() { const u = face.material.uniforms; u.wA.value = sw.next < 0 ? 1 : 1 - easeIn(sw.t / 0.45); u.wB.value = sw.next < 0 ? 0 : easeOut((sw.t - 0.47) / 0.53); }
  const loading = new Map();
  function ensure(i) {                                   // a face's maps loaded and on the GPU (one texture per frame)
    if (sets[i]) return Promise.resolve(sets[i]);
    if (!loading.has(i)) {
      const frame1 = () => new Promise((r) => requestAnimationFrame(r));
      loading.set(i, loadFace(faces[i]).then((f) => [f.pl, f.nm, f.sh, f.aux].reduce((q, t) => q.then(frame1).then(() => renderer.initTexture(t)), Promise.resolve()).then(() => f))
        .then((f) => { sets[i] = f; loading.delete(i); return f; }, (e) => { loading.delete(i); throw e; }));
    }
    return loading.get(i);
  }
  function drop() {                                      // (after a morph: only the face on screen stays on the GPU)
    if (!lazy) return;
    for (let i = 0; i < sets.length; i++) if (sets[i] && i !== cur && i !== sw.next) { for (const t of ['pl', 'nm', 'sh', 'aux']) sets[i][t].dispose(); sets[i] = null; }
  }
  let want = -1;
  function show(nm) {
    const i = faces.indexOf(nm); if (i < 0 || !sets) return;
    want = i;
    if (!sets[i]) { ensure(i).then(() => { if (want === i) show(nm); }).catch(() => {}); return; }
    if (REDUCED_MOTION) { useFace(i); sw.t = 0; sw.next = -1; weights(); draw(); return; }
    if (sw.next < 0) { if (i === cur) return; sw.next = i; setFace('2', sets[i]); sw.t = 0; sw.dir = 1; }
    else sw.dir = i === sw.next ? 1 : i === cur ? -1 : sw.dir;      // (the latest click wins: on to the next, or back)
    if (!sw.raf) { sw.last = performance.now(); sw.raf = requestAnimationFrame(swapStep); }
  }
  function swapStep(now) {
    sw.raf = 0;
    const dt = Math.min((now - sw.last) / 1000, 0.05); sw.last = now;
    sw.t = Math.min(Math.max(sw.t + sw.dir * dt / MORPH, 0), 1);
    weights();
    let done = false;
    if (sw.t >= 1) { useFace(sw.next); sw.next = -1; sw.t = 0; weights(); drop(); done = true; }
    else if (sw.t <= 0 && sw.dir < 0) { sw.next = -1; weights(); drop(); done = true; }
    draw();
    if (sw.next >= 0) sw.raf = requestAnimationFrame(swapStep);
    else if (done && want >= 0 && want !== cur) show(faces[want]);   // (a third click during the morph: on to it now)
  }
  function kick() { if (!loop && group) { loop = true; if (!last) last = performance.now(); requestAnimationFrame(frame); } }
  if (window.ResizeObserver) new ResizeObserver(() => { sizeDirty = true; draw(); }).observe(el);

  let fallT = 0, falling = false, playN = 0;             // (the crumble's clock, its dust, which play)
  return {
    canvas, ready, lettered,
    get failed() { return failed; },
    get face() { return sets ? faces[cur] : null; },   // the face on the coin now (and the one it is turning to): for checks
    get toward() { return sw.next >= 0 ? faces[sw.next] : null; },
    letters(u) { lettersV = u; draw(); },             // the inscription: 0 .. 1
    rise(u) { riseU.value = u; if (import.meta.env.DEV) window.__plaqueRise = u; if (crumble) crumble.set(u, fallT, falling); setShadow(); draw(); },   // the plaque out of the wall: 0 .. 1
    // the rise played over dur s (dir 1 up, -1 back into the wall); at its middle onHalf(), at its end onDone()
    play(dir, dur, onHalf = () => {}, onDone = () => {}) {
      const t0 = performance.now(), n = ++playN; let half = false;
      const fall = (now) => {                           // (the last grains, after it is in)
        if (n !== playN || !crumble) return;
        fallT = (now - t0) / 1000; falling = fallT < dur + DUST_AFTER; crumble.set(riseU.value, fallT, falling); draw();
        if (falling) requestAnimationFrame(fall);
      };
      const step = (now) => {
        const k = Math.min((now - t0) / 1000 / dur, 1);
        fallT = dir > 0 ? k * dur : (1 - k) * dur; falling = dir > 0;
        this.rise(dir > 0 ? k : 1 - k);
        if (!half && k >= 0.5) { half = true; onHalf(); }
        if (k < 1) requestAnimationFrame(step); else { if (dir > 0 && crumble) requestAnimationFrame(fall); onDone(); }
      };
      requestAnimationFrame(step);
    },
    appear(u) { lettersV = u; draw(); },               // (as relief-object's, for about.js's blocks)
    show,                                              // show(name): morph to that face
    prefetch(nm) { const i = faces.indexOf(nm); if (i >= 0 && sets) ensure(i).catch(() => {}); },
    prefetchAll() {                                    // the faces' files into the HTTP cache, one per idle moment
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)), q = faces.slice(1);
      const next = () => { const f = q.shift(); if (!f) return; idle(() => Promise.all(['.json', '.webp', '-normal.webp', '-shape.webp', '-aux.webp'].map((x) => fetch(dir + f + x, { priority: 'low' }).catch(() => {}))).finally(next), { timeout: 4000 }); };
      next();
    },
  };
}

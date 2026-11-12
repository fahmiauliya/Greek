// Greek hero background, Option 1 (carved words), with Variant B2's white torch and metal.
// A full-screen background: the stone relief covers the window; the torch follows the cursor,
// and the carving turns to metal only where the cursor touches it (mask.png).
// public/hero/ holds the maps from make_hero.py (same view, pixel aligned, 2:1; the sketch is the middle 3:2):
//   plaster.jpg, normal.png, shape.png, height.png, fold.png, mask.png, relief.json
// Built from src/v4b2.js by build_hero_js.py.
import * as THREE from 'three';

const CORE = [128 / 4096, 128 / 2176, 3840 / 4096, 1920 / 2176];   // v7 maps: the frame inside the margin
const IMG_ASPECT = 2;           // the maps are 2:1 (v2: the wall runs on left and right)
const FH = 2 / IMG_ASPECT;      // frame height (the frame is 2 wide, as in B2)
const POT = 0.42;               // brush scale: the hero's objects are smaller than B2's pot (0.71); v1 was 0.55 on a 3:2 frame
const REACH = 0.6;              // metal reach compared with the reference brush (sized to the torch glow)

const TUNE = {
  // trail (the reference numbers, scaled to the pot and to the torch glow)
  brushFull: 0.31 * POT * REACH,   // full metal inside this radius (image heights)
  brushZero: 0.52 * POT * REACH,   // no metal outside this radius
  trailLength: 0.83 * POT * REACH, // how much of the recent path stays metal
  spread: 0.35,            // s, the metal grows out from the touch point over this time
  touchPad: 0.015,         // the cursor counts as touching the pot this close to its edge (image heights)
  rise: 0.13,              // s, fade-in time constant
  fall: 0.99,             // s, eased fall (about 1.6 s from metal to stone)
  leaveFall: 0.99,        // s, the same eased fall after the pointer leaves
  torchFadeOut: 1.6,       // s, the torch's light on the metal fades with the metal, not faster
  hold: 4.0,               // s, slow decay of the trail behind the cursor
  step: 0.008,             // new path point after this much movement
  edge: 0.30,              // softness of the metal edge (wider: areas dissolve through pewter)
  breakup: 0.30,           // how strongly the carving leads the metal edge

  // torch
  torchHeight: 0.15,       // how far in front of the wall the torch is held (image heights)
  torchLag: 16.0,          // spring stiffness of the hand: lower = the torch trails further behind
  torchSway: 0.0,          // demo: no wander, so the loop repeats exactly
  flicker: 0.0,            // demo: steady light, so the loop repeats exactly
  torchFar: 0.62 * POT,    // the torch light is gone past this distance
  torchFade: 0.25,         // s, torch fade in / out when the pointer enters or leaves
  warmth: 0.0,             // 0 = white light (B2), 1 = full torch orange
  stoneGain: 0.0,          // demo (as reveal3): the cursor's light leaves the stone as baked
  metalGain: 3.3,          // how much the torch brightens the metal
  rough: 0.42,             // metal roughness for the broad glow
  glint: 0.16,             // metal roughness for the crisp edge glints
  glintGain: 0.7,          // strength of the glints
  envDark: 0.08,           // cave seen in the metal: facing down / at the viewer
  envLight: 0.24,          // cave seen in the metal: facing up
  pewter: 0.78,            // the in-between tone as stone turns to metal (share of the stone brightness)
  metalGrain: 0.0,         // B's faint grain is already in shape.png, so the metal looks like B
  envKey: 0.22,            // soft daylight from the top left, as on the stone
};

const MAXP = 128;
const params = new URLSearchParams(location.search);
const MANUAL = true;                                  // demo: a fixed-step clock, the same timeline as the export
const VIEW = params.has('trail') ? 1 : params.has('mask') ? 2 : params.has('metal') ? 3 : params.has('normal') ? 4 : 0;

// ---------------------------------------------------------------- page
document.title = 'Medallion hover demo 2';
const style = document.createElement('style');
style.textContent = `
  html, body { margin: 0; height: 100%; background: #ecebe9; overflow: hidden; }
  canvas { position: fixed; display: block; }
`;
document.head.appendChild(style);

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: MANUAL });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shader writes display values itself
document.body.appendChild(renderer.domElement);

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const scene = new THREE.Scene();
scene.add(quad);

const VERT = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// ---------------------------------------------------------------- trail buffer
// each path point: x, y, strength, brush size (the size grows after the cursor touches the pot)
const rtOpts = {
  type: THREE.HalfFloatType, format: THREE.RGBAFormat,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
};
let rtA = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);
let rtB = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);

const ptsData = new Float32Array(MAXP * 4);
const trailMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    prev: { value: null }, pts: { value: ptsData }, count: { value: 0 },
    rFull: { value: TUNE.brushFull }, rZero: { value: TUNE.brushZero },
    riseK: { value: 0 }, fallStep: { value: 0 },
  },
  defines: { MAXP, FH: FH.toFixed(6) },
  fragmentShader: `
    uniform sampler2D prev;
    uniform vec4 pts[MAXP];
    uniform int count;
    uniform float rFull, rZero, riseK, fallStep;
    varying vec2 vUv;
    float brush(float d, float s) { return 1.0 - smoothstep(rFull * s, max(rZero * s, 1e-4), d); }
    void main() {
      vec2 q = vec2(vUv.x * 2.0, (1.0 - vUv.y) * FH);
      float target = 0.0;
      if (count == 1) target = pts[0].z * brush(length(q - pts[0].xy), pts[0].w);
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec4 a = pts[i];
        vec4 b = pts[i + 1];
        vec2 ab = b.xy - a.xy;
        float h = clamp(dot(q - a.xy, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
        float d = length(q - a.xy - ab * h);
        target = max(target, mix(a.z, b.z, h) * brush(d, mix(a.w, b.w, h)));
      }
      float v = texture2D(prev, vUv).r;
      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep * (0.35 + 0.65 * v));   // eased fall
      gl_FragColor = vec4(v, 0.0, 0.0, 1.0);
    }
  `,
});

// ---------------------------------------------------------------- composite: stone, metal, torch
const loader = new THREE.TextureLoader();
function load(url) {
  return new Promise((resolve, reject) => loader.load(url, (t) => {
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    resolve(t);
  }, undefined, reject));
}

const U = (v) => ({ value: v });
const showMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    plaster: U(null), normalMap: U(null), shapeNormal: U(null), heightMap: U(null), foldMap: U(null), mask: U(null), trail: U(null),
    view: U(new THREE.Vector2(1, 1)),
    fit: U(new THREE.Vector4(0, 0, 1, 1)),
    core: U(new THREE.Vector4(...CORE)), zoom: U(1),
    heightMin: U(0), heightScale: U(0.04),
    torch: U(new THREE.Vector4(0, 0, TUNE.torchHeight, 0)),    // x, y (frame units), height, brightness
    torchColor: U(new THREE.Vector3(1, 1, 1)),
    torchFar: U(TUNE.torchFar), stoneGain: U(TUNE.stoneGain), metalGain: U(TUNE.metalGain),
    rough: U(TUNE.rough), glint: U(TUNE.glint), glintGain: U(TUNE.glintGain),
    envDark: U(TUNE.envDark), envLight: U(TUNE.envLight), envKey: U(TUNE.envKey), edge: U(TUNE.edge), breakup: U(TUNE.breakup),
    pewter: U(TUNE.pewter), metalGrain: U(TUNE.metalGrain),
    mode: U(VIEW),
  },
  defines: { FH: FH.toFixed(6) },
  fragmentShader: `
    uniform sampler2D plaster, normalMap, shapeNormal, heightMap, foldMap, mask, trail;
    uniform vec2 view;
    uniform vec4 fit, torch, core;
    uniform float zoom;
    uniform vec3 torchColor;
    uniform float heightMin, heightScale, torchFar, stoneGain, metalGain, rough, glint, glintGain;
    uniform float envDark, envLight, envKey, edge, breakup, pewter, metalGrain;
    uniform int mode;
    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    // GGX highlight, normalised so its peak is 1
    float lobe(float ndh, float a) {
      float a2 = a * a;
      float d = ndh * ndh * (a2 - 1.0) + 1.0;
      return a2 / (d * d);
    }
    // the dark cave seen in the metal, with the same soft top-left daylight as the stone
    float cave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    // soft shoulder before white, and very bright light turns paler
    vec3 tone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }

    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;                 // zoom < 1 shows the rendered margin around the frame
      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps
      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
      float k = texture2D(mask, muv).r;
      float t = texture2D(trail, tuv).r;
      vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
      float fold = texture2D(foldMap, muv).r;
      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * FH, heightMin + texture2D(heightMap, muv).r * heightScale);
      vec3 V = vec3(0.0, 0.0, 1.0);

      // torch: soft inverse-square light from a point held in front of the wall
      vec3 Lv = torch.xyz - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      float ndl = max(dot(n, L), 0.0);
      vec3 light = torchColor * fall;

      // stone lit by the torch (the shapes facing it catch more)
      vec3 stoneLit = stone * (1.0 + stoneGain * light * (0.35 + 0.65 * ndl / max(L.z, 0.35)));

      // metal: dark cave reflections, plus a broad warm glow and crisp glints from the torch
      // the metal follows the polished carving and sees the stone grain only faintly
      vec3 nm = normalize(mix(texture2D(shapeNormal, muv).xyz * 2.0 - 1.0, n, metalGrain));
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (lobe(ndh, rough) * 0.10 + lobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(cave(R)) + metalGain * light * (spec + 0.05 * ndlm));
      metal *= mix(0.30, 1.0, fold);
      vec3 m = tone(metal);

      // the metal comes and goes along the carved shapes instead of pale stone and dark
      // metal mixing into a grey haze
      // raised carving keeps its metal longest and turns first; pits and grooves stay stone longest
      float hl = (texture2D(heightMap, muv).r - texture2D(heightMap, muv, 5.0).r) * heightScale;
      float th = 0.5 - breakup * clamp(hl / 0.003, -1.0, 1.0);
      float a = smoothstep(th - edge, th + edge, t) * k;

      // stone -> soft pewter -> lit metal, so the change never shows as a dark patch
      vec3 pew = vec3(dot(stoneLit, vec3(0.2126, 0.7152, 0.0722)) * pewter) * vec3(0.96, 0.98, 1.02);
      vec3 c = toDisplay(mix(mix(stoneLit, pew, smoothstep(0.0, 0.5, a)), m, smoothstep(0.35, 1.0, a)));
      if (mode == 1) c = mix(toDisplay(stone) * 0.6, vec3(1.0, 0.35, 0.2), t);
      if (mode == 2) c = vec3(k);
      if (mode == 3) c = toDisplay(mix(stoneLit, m, k));
      if (mode == 4) c = n * 0.5 + 0.5;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
});

// ---------------------------------------------------------------- pointer
let fit = { x: 0, y: 0, w: 1, h: 1 };
const DEMO = { X0: 2445, Y0: 18, SIZE: 1080 };               // the 1:1 window in v7 map px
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
}
window.addEventListener('resize', resize);
resize();

const path = [];
let manualClock = 0;
const clock = () => (MANUAL ? manualClock : performance.now() / 1000);
let leaving = false;
const pointer = { x: 0, y: 0, on: false };             // frame units
const torch = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };    // the torch follows the pointer on a spring

// the pot's outline on the CPU (from mask.png), to know when the cursor touches the pot
let potMask = null, maskW = 0, maskH = 0;
function readMask(img) {
  maskW = 1024; maskH = 512;
  const cv = document.createElement('canvas'); cv.width = maskW; cv.height = maskH;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, CORE[0] * img.width, CORE[1] * img.height, CORE[2] * img.width, CORE[3] * img.height, 0, 0, maskW, maskH);
  const d = cx.getImageData(0, 0, maskW, maskH).data;
  potMask = new Uint8Array(maskW * maskH);
  for (let i = 0; i < potMask.length; i++) potMask[i] = d[i * 4] > 127 ? 1 : 0;
}
function onPotAt(x, y) {        // frame coords: x 0..2, y 0..FH from the top
  const i = Math.floor((x / 2) * maskW), j = Math.floor((y / FH) * maskH);
  return i >= 0 && j >= 0 && i < maskW && j < maskH && potMask[j * maskW + i] === 1;
}
function touchesPot(p) {
  if (!potMask) return false;
  if (onPotAt(p.x, p.y)) return true;
  const r = TUNE.touchPad;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    if (onPotAt(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r)) return true;
  }
  return false;
}
let touching = false, touchT = -1e9;

function toImage(e) {
  return { x: ((e.clientX - fit.x) / fit.w) * 2, y: ((e.clientY - fit.y) / fit.h) * FH };
}
function addPoint(e) {
  const p = toImage(e), now = clock();
  leaving = false;
  pointer.x = p.x - 1; pointer.y = FH / 2 - p.y;
  if (!pointer.on && torch.on < 0.02) { torch.x = pointer.x; torch.y = pointer.y; torch.vx = torch.vy = 0; }
  pointer.on = true;
  const on = touchesPot(p);
  if (on && !touching) touchT = now;               // the metal grows out from here
  touching = on;
  const last = path[path.length - 1];
  if (last && Math.hypot(p.x - last.x, p.y - last.y) < TUNE.step && path.length > 1 && last.on === on) {
    last.x = p.x; last.y = p.y; last.t = now;
  } else {
    path.push({ x: p.x, y: p.y, t: now, born: now, on });
  }
}
function clearPath() { path.length = 0; leaving = true; pointer.on = false; touching = false; }


function trimPath() {
  // no hard cut: the tail's strength is tapered to 0 (pathTaper), so only points beyond it are dropped
  let len = 0;
  for (let i = path.length - 1; i > 0; i--) {
    len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (len > TUNE.trailLength * 1.02) { path.splice(0, i); break; }
  }
  if (path.length > MAXP) path.splice(0, path.length - MAXP);
}
const pathDist = new Float32Array(MAXP);
function pathTaper(i) {                                  // 1 near the head, easing to 0 at the tail
  const L = TUNE.trailLength, a = L * (1 - 0.5);
  const t = Math.min(Math.max((pathDist[i] - a) / (L - a), 0), 1);
  return 1 - t * t * (3 - 2 * t);
}

// smooth 1D noise for the flame, -1..1
function noise1(x, seed) {
  const h = (i) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
}

// warm torch colour: 0 = white, 1 = deep orange; dims a little redder
function torchColor(warm, dim) {
  const w = warm > 0 ? Math.min(1, Math.max(0, warm + dim * 0.4)) : 0;   // white light stays white when it dims
  return [1.0, 1.0 - 0.32 * w, 1.0 - 0.62 * w];
}

// ---------------------------------------------------------------- loop
let lastT = clock();
function step() {
  const now = clock();
  const dt = Math.min(0.05, Math.max(0.001, now - lastT));
  lastT = now;

  trimPath();
  const g = Math.min(1, Math.max(0, (now - touchT) / TUNE.spread));
  const grow = 0.06 + 0.94 * (1 - Math.pow(1 - g, 3));   // ease out: quick at first, settling
  pathDist[path.length - 1] = 0;                        // distance along the path from the head
  for (let i = path.length - 2; i >= 0; i--) pathDist[i] = pathDist[i + 1] + Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    ptsData[i * 4] = p.x;
    ptsData[i * 4 + 1] = p.y;
    // only points on the pot count; the point under the cursor stays full, older points fade slowly
    ptsData[i * 4 + 2] = (!p.on ? 0 : i === path.length - 1 ? 1 : Math.exp(-(now - p.t) / TUNE.hold)) * pathTaper(i);
    ptsData[i * 4 + 3] = p.born >= touchT ? grow : 1;
  }
  const u = trailMat.uniforms;
  u.count.value = path.length;
  u.riseK.value = 1 - Math.exp(-dt / TUNE.rise);
  u.fallStep.value = dt / (leaving ? TUNE.leaveFall : TUNE.fall);
  u.prev.value = rtA.texture;
  quad.material = trailMat;
  renderer.setRenderTarget(rtB);
  renderer.render(scene, camera);
  [rtA, rtB] = [rtB, rtA];

  // torch: a critically damped spring (the hand), a small wander and a flicker
  const w = TUNE.torchLag;
  for (let s = 0, n = Math.ceil(dt / 0.004), h = dt / n; s < n; s++) {
    torch.vx += (w * w * (pointer.x - torch.x) - 2 * w * torch.vx) * h;
    torch.vy += (w * w * (pointer.y - torch.y) - 2 * w * torch.vy) * h;
    torch.x += torch.vx * h; torch.y += torch.vy * h;
  }
  torch.on += ((pointer.on ? 1 : 0) - torch.on) * (1 - Math.exp(-dt / (pointer.on ? TUNE.torchFade : TUNE.torchFadeOut)));
  const fl = 1 + TUNE.flicker * (0.55 * noise1(now * 3.1, 1) + 0.30 * noise1(now * 7.7, 2) + 0.15 * noise1(now * 15.3, 3));
  const sx = TUNE.torchSway * noise1(now * 1.7, 4), sy = TUNE.torchSway * noise1(now * 2.3, 5);
  const s = showMat.uniforms;
  s.torch.value.set(torch.x + sx, torch.y + sy, TUNE.torchHeight, torch.on * fl);
  s.torchColor.value.set(...torchColor(TUNE.warmth, 1 - fl));

  s.trail.value = rtA.texture;
  quad.material = showMat;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}
// ---------------------------------------------------------------- the scripted cursor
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
  const n = CTRL.length, p0 = CTRL[(i - 1 + n) % n], p1 = CTRL[i], p2 = CTRL[(i + 1) % n], p3 = CTRL[(i + 2) % n];
  for (let j = 0; j < 60; j++) PATH.push(catmull(p0, p1, p2, p3, j / 60));
}
const ARC = [0];
for (let i = 1; i <= PATH.length; i++) { const a = PATH[i - 1], b = PATH[i % PATH.length]; ARC.push(ARC[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
const LEN = ARC[ARC.length - 1];
function cursorAt(phase) {                              // phase 0..1 of the cycle, slow hand-like speed changes
  const u = phase - 0.5 * Math.sin(2 * Math.PI * 3 * phase) / (2 * Math.PI * 3);
  const s = ((u % 1) + 1) % 1 * LEN;
  let lo = 0, hi = ARC.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC[m] <= s) lo = m; else hi = m; }
  const f = (s - ARC[lo]) / Math.max(ARC[lo + 1] - ARC[lo], 1e-9), a = PATH[lo % PATH.length], b = PATH[(lo + 1) % PATH.length];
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
  const p = cursorAt((tick % STEPS) / STEPS);
  addPoint({ clientX: p[0], clientY: p[1] });
  manualClock += DT; step(); drawCursor(p); tick++;
}
function frame() { step(); requestAnimationFrame(frame); }

// test hooks: stepped frames for measuring
window.__demo = { step: () => demoStep(), get tick() { return tick; }, STEPS, cursorAt };
window.__hero = {
  TUNE,
  tick(dt) { manualClock += dt; step(); },
  setTune(k, v) { TUNE[k] = v; const u = showMat.uniforms; if (u[k]) u[k].value = v; },
  ready: false,
};

Promise.all([
  fetch('/hero-v7/relief.json').then((r) => r.json()),
  ...['plaster.jpg', 'normal.png', 'shape.png', 'height.png', 'fold.png', 'mask.png'].map((f) => load((f === 'mask.png' ? '/demo-medallion/' : '/hero-v7/') + f)),
]).then(([info, plasterT, normalT, shapeT, heightT, foldT, maskT]) => {
  const s = showMat.uniforms;
  s.plaster.value = plasterT; s.normalMap.value = normalT; s.shapeNormal.value = shapeT; s.heightMap.value = heightT;
  s.foldMap.value = foldT; s.mask.value = maskT;
  readMask(maskT.image);
  s.heightMin.value = info.heightMin; s.heightScale.value = info.heightScale;
  window.__hero.ready = true;
  resize();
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
});

// Plaster to metal reveal on pre-rendered Blender images (method 2).
// public/pot/plaster.jpg, metal.jpg and mask.png come from make_pot.py and
// share one camera, so the same pixel is the same point of the pot in all three.
// A cursor trail is kept in a small buffer; the page shows mix(plaster, metal, trail * mask).
import * as THREE from 'three';

// Sizes are fractions of the displayed image height. Numbers measured from
// the reference clip (frieze 540 px tall): full metal within 170 px of the
// cursor, nothing past 280 px, the last 450 px of path stays metal.
const TUNE = {
  brushFull: 0.31,    // full metal inside this radius
  brushZero: 0.52,    // no metal outside this radius (smooth falloff between)
  trailLength: 0.83,  // how much of the recent cursor path stays metal
  rise: 0.13,         // s, fade-in time constant (10 to 90% in about 0.3 s)
  fall: 0.50,         // s, full fade-out time of the buffer (a pixel fades 90 to 10% in about 0.55 s at normal cursor speed)
  leaveFall: 0.45,    // s, full fade-out time after the pointer leaves the page
  hold: 4.0,          // s, slow decay of the trail behind the cursor
  step: 0.008,        // new path point after this much movement
};

const IMG_ASPECT = 2;          // the renders are 2880 x 1440
const MAXP = 128;              // path points sent to the GPU
const params = new URLSearchParams(location.search);
const MANUAL = params.has('manual');   // test mode: frames are stepped by window.__greek.tick(dt)
const VIEW = params.has('trail') ? 1 : params.has('mask') ? 2 : params.has('metal') ? 3 : 0;

// ---------------------------------------------------------------- page
document.title = 'Greek pot';
const style = document.createElement('style');
style.textContent = `
  html, body { margin: 0; height: 100%; background: #c2c1bf; overflow: hidden; }
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }
`;
document.head.appendChild(style);

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // images pass through untouched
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
// Lives in image space (1024 x 512), so it lines up with the renders at any window size.
const rtOpts = {
  type: THREE.HalfFloatType, format: THREE.RGBAFormat,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
};
let rtA = new THREE.WebGLRenderTarget(1024, 512, rtOpts);
let rtB = new THREE.WebGLRenderTarget(1024, 512, rtOpts);

const ptsData = new Float32Array(MAXP * 3);
const trailMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    prev: { value: null },
    pts: { value: ptsData },
    count: { value: 0 },
    rFull: { value: TUNE.brushFull },
    rZero: { value: TUNE.brushZero },
    riseK: { value: 0 },
    fallStep: { value: 0 },
  },
  defines: { MAXP },
  fragmentShader: `
    uniform sampler2D prev;
    uniform vec3 pts[MAXP];
    uniform int count;
    uniform float rFull, rZero, riseK, fallStep;
    varying vec2 vUv;
    float brush(float d) { return 1.0 - smoothstep(rFull, rZero, d); }
    void main() {
      vec2 q = vec2(vUv.x * 2.0, 1.0 - vUv.y);   // image-height units, y down
      float target = 0.0;
      if (count == 1) target = pts[0].z * brush(length(q - pts[0].xy));
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec3 a = pts[i];
        vec3 b = pts[i + 1];
        vec2 ab = b.xy - a.xy;
        float h = clamp(dot(q - a.xy, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
        float d = length(q - a.xy - ab * h);
        target = max(target, mix(a.z, b.z, h) * brush(d));
      }
      float v = texture2D(prev, vUv).r;
      v = target > v ? v + (target - v) * riseK : max(target, v - fallStep);
      gl_FragColor = vec4(v, 0.0, 0.0, 1.0);
    }
  `,
});

// ---------------------------------------------------------------- composite
const loader = new THREE.TextureLoader();
function load(url) {
  return new Promise((resolve, reject) => loader.load(url, (t) => {
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    resolve(t);
  }, undefined, reject));
}

const showMat = new THREE.ShaderMaterial({
  vertexShader: VERT,
  uniforms: {
    plaster: { value: null }, metal: { value: null }, mask: { value: null }, trail: { value: null },
    view: { value: new THREE.Vector2(1, 1) },
    fit: { value: new THREE.Vector4(0, 0, 1, 1) },
    mode: { value: VIEW },
  },
  fragmentShader: `
    uniform sampler2D plaster, metal, mask, trail;
    uniform vec2 view;
    uniform vec4 fit;   // image left, top, width, height in CSS px ("cover")
    uniform int mode;
    varying vec2 vUv;
    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      vec3 p = texture2D(plaster, tuv).rgb;
      vec3 m = texture2D(metal, tuv).rgb;
      float k = texture2D(mask, tuv).r;
      float t = texture2D(trail, tuv).r;
      vec3 c = mix(p, m, t * k);
      if (mode == 1) c = mix(p * 0.6, vec3(1.0, 0.35, 0.2), t);
      if (mode == 2) c = vec3(k);
      if (mode == 3) c = mix(p, m, k);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
});

// ---------------------------------------------------------------- pointer path
let fit = { x: 0, y: 0, w: 1, h: 1 };
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  renderer.setSize(vw, vh, false);
  const h = Math.max(vh, vw / IMG_ASPECT), w = h * IMG_ASPECT;
  fit = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  showMat.uniforms.view.value.set(vw, vh);
  showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
}
window.addEventListener('resize', resize);
resize();

// points in image-height units: x 0..2, y 0..1, newest last
const path = [];
let manualClock = 0;
const clock = () => (MANUAL ? manualClock : performance.now() / 1000);
let leaving = false;

function toImage(e) {
  return { x: ((e.clientX - fit.x) / fit.w) * IMG_ASPECT, y: (e.clientY - fit.y) / fit.h };
}
function addPoint(e) {
  const p = toImage(e), now = clock();
  leaving = false;
  const last = path[path.length - 1];
  if (last && Math.hypot(p.x - last.x, p.y - last.y) < TUNE.step && path.length > 1) {
    last.x = p.x; last.y = p.y; last.t = now;      // small move: the head follows the cursor
  } else {
    path.push({ x: p.x, y: p.y, t: now });
  }
}
function clearPath() { path.length = 0; leaving = true; }

window.addEventListener('pointermove', addPoint);
window.addEventListener('pointerdown', addPoint);
window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });
window.addEventListener('blur', clearPath);
window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') clearPath(); });
window.addEventListener('pointercancel', clearPath);

function trimPath() {
  // keep only the last trailLength of path
  let len = 0;
  for (let i = path.length - 1; i > 0; i--) {
    len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (len > TUNE.trailLength) { path.splice(0, i); break; }
  }
  if (path.length > MAXP) path.splice(0, path.length - MAXP);
}

// ---------------------------------------------------------------- loop
let lastT = clock();
function step() {
  const now = clock();
  const dt = Math.min(0.05, Math.max(0.001, now - lastT));
  lastT = now;

  trimPath();
  for (let i = 0; i < path.length; i++) {
    ptsData[i * 3] = path[i].x;
    ptsData[i * 3 + 1] = path[i].y;
    // the point under the cursor stays full; older points fade slowly
    ptsData[i * 3 + 2] = i === path.length - 1 ? 1 : Math.exp(-(now - path[i].t) / TUNE.hold);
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

  showMat.uniforms.trail.value = rtA.texture;
  quad.material = showMat;
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
}
function frame() { step(); requestAnimationFrame(frame); }

// debug hooks for measuring: trail value (0..1) under a CSS pixel, stepping, grabbing
const half = new Uint16Array(4);
let grabRT = null, grabMat = null;
window.__greek = {
  TUNE,
  probe(cx, cy) {
    const u = (cx - fit.x) / fit.w, v = (cy - fit.y) / fit.h;
    const x = Math.round(u * 1023), y = Math.round((1 - v) * 511);
    if (x < 0 || y < 0 || x > 1023 || y > 511) return 0;
    renderer.readRenderTargetPixels(rtA, x, y, 1, 1, half);
    return THREE.DataUtils.fromHalfFloat(half[0]);
  },
  tick(dt) { manualClock += dt; step(); },
  grab() {   // the trail buffer scaled to 128 x 64, values 0..255, rows from the top
    if (!grabRT) {
      grabRT = new THREE.WebGLRenderTarget(128, 64, { depthBuffer: false });
      grabMat = new THREE.ShaderMaterial({
        vertexShader: VERT, uniforms: { src: { value: null } },
        fragmentShader: 'uniform sampler2D src; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(src, vUv).rrr, 1.0); }',
      });
    }
    grabMat.uniforms.src.value = rtA.texture;
    quad.material = grabMat;
    renderer.setRenderTarget(grabRT);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    const buf = new Uint8Array(128 * 64 * 4);
    renderer.readRenderTargetPixels(grabRT, 0, 0, 128, 64, buf);
    const out = [];
    for (let y = 63; y >= 0; y--) for (let x = 0; x < 128; x++) out.push(buf[(y * 128 + x) * 4]);
    return out;
  },
  ready: false,
};

Promise.all(['/pot/plaster.jpg', '/pot/metal.jpg', '/pot/mask.png'].map(load)).then(([p, m, k]) => {
  showMat.uniforms.plaster.value = p;
  showMat.uniforms.metal.value = m;
  showMat.uniforms.mask.value = k;
  window.__greek.ready = true;
  if (MANUAL) step(); else requestAnimationFrame(frame);
});

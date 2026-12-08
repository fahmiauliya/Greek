// The showcase cards' cursor water, for pictures laid out as HTML (fahmi, Nov 25: "the effect at the project showcase
// when hovering, on the project details"). The same field (text-current.js, the covers' tune: COVER_WATER) and the
// same look as a room card (project-list.js): the card's own mesh moved by the low-passed field (soft cap, faded at
// the field's edge) so its outline bows, and the picture seen through the water inside, faded 24 px from its edges.
// Here the picture is a snapshot: while the water is alive over one target, that target's picture (its canvas, or its
// still image) is drawn as a mesh exactly over it on one fixed canvas, and the HTML under it is hidden; as the water
// calms the mesh is exactly the picture again and the HTML comes back (nothing drawn, nothing running at rest).
// - targets(): [{ el, src: () => canvas | img }] the hoverable pictures now (the caller leaves out what must not ripple)
// - allowed(): false while the page moves (scroll, its open or close, an intro over the picture)
// Mouse only (no hover on touch), off with reduced motion. The water only while the page is still, as on the cards.
import * as THREE from 'three';
import QUAD_VERT from './glsl/hero.vert.glsl?raw';
import { createTextCurrent, CURRENT, CURRENT_TAPS } from './text-current.js';
import { COVER_WATER } from '../sections/project-list.js';

const WOB = 3.5, WATER_OFF = 1.0;   // (off 1 s after the last stir: the live picture is back soon; the swell has settled by then)
const VERT = `
uniform vec4 uRect;
uniform float uVW, uVH, uWob, uWobMax, curOn, curShift;
uniform sampler2D curTex;
uniform vec4 curBox;
varying vec2 vUv, vWin;
void main() {
  vUv = uv;
  vec2 P = vec2(uRect.x + uv.x * uRect.z, uRect.y + (1.0 - uv.y) * uRect.w);
  if (uWob > 0.0 && curOn > 0.0) {                 // (project-list.js VERT: the card's own mesh in the water)
    vec2 f = (P + vec2(0.0, curShift) - curBox.xy) / curBox.zw, fc = clamp(f, 0.0, 1.0);
    vec2 ef = 40.0 / curBox.zw;
    vec2 e2 = smoothstep(vec2(0.0), ef, fc) * smoothstep(vec2(0.0), ef, 1.0 - fc);
    vec2 rr = 48.0 / curBox.zw, q = vec2(fc.x, 1.0 - fc.y), acc = texture2D(curTex, q).xy * 2.0;
    for (int i = 0; i < 8; i++) {
      float a = 1.5707963 * float(i) + (i < 4 ? 0.0 : 0.7853982);
      acc += texture2D(curTex, clamp(q + rr * (i < 4 ? 1.0 : 0.5) * vec2(cos(a), sin(a)), 0.0, 1.0)).xy;
    }
    vec2 d = acc / 10.0 * uWob * e2.x * e2.y;
    float l = length(d);
    if (l > 1e-4) { float t = exp(-2.0 * l / uWobMax); d *= uWobMax * (1.0 - t) / (1.0 + t) / l; }
    // (Dec 8, rec 15.39.46: a fast stir holds the field at its cap over a long stretch of an edge, and that stretch came out
    // one straight line, as if cut. Each edge's push eased toward its corners and given one slow wave along it, so a held
    // stretch still swells and dips: water, never a cut. At rest nothing changes: it only scales the push)
    vec2 ue = uv * 2.0 - 1.0;
    d *= vec2((1.0 - 0.3 * ue.y * ue.y) * (1.0 + 0.22 * sin(3.6 * ue.y + 0.8)), (1.0 - 0.3 * ue.x * ue.x) * (1.0 + 0.22 * sin(3.6 * ue.x + 2.1)));
    P += d;
  }
  vWin = P;
  gl_Position = vec4(P.x / uVW * 2.0 - 1.0, 1.0 - P.y / uVH * 2.0, 0.0, 1.0);
}`;
const FRAG = `
uniform sampler2D uImg, curTex;
uniform vec4 curBox;
uniform vec2 uSize;
uniform float curOn, curShift;
varying vec2 vUv, vWin;
vec4 pic(vec2 uv) { return texture2D(uImg, clamp(uv, 0.0, 1.0)); }
void main() {
  vec4 tx = pic(vUv), c = tx;
  if (curOn > 0.0) {                               // (project-list.js FRAG: the picture seen through the water)
    vec2 f = (vWin + vec2(0.0, curShift) - curBox.xy) / curBox.zw;
    if (f.x >= 0.0 && f.y >= 0.0 && f.x <= 1.0 && f.y <= 1.0) {
      vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
      vec2 dT = vec2(m.x, -m.y) / uSize, bT = vec2(m.z, -m.w) / uSize;
      float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);
      vec2 ed = min(vUv, 1.0 - vUv) * uSize; w *= smoothstep(0.0, 24.0, min(ed.x, ed.y));
      vec4 sm = vec4(0.0);
      for (int i = 0; i < CUR_TAPS; i++) sm += pic(vUv - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5));
      c = mix(tx, sm / float(CUR_TAPS), w);
    }
  }
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;

export function createWaterTiles({ targets, allowed, zIndex = 42 }) {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  if (RM || !FINE) return { stop() {}, hide() {} };
  let renderer = null, scene, cam, mesh, cur, raf = 0, lastT = 0, lastMove = 0, hit = null, shown = null, dead = false, onPic = null;
  const texs = new Map();                                   // source element -> { tex, w, h }
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:${zIndex};pointer-events:none;display:none`;
  function init() {
    if (renderer) return true;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true }); }
    catch (e) { dead = true; return false; }
    renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    document.body.appendChild(canvas);
    scene = new THREE.Scene(); cam = new THREE.Camera();
    const tune = { sigma: CURRENT.sigma * COVER_WATER.scale, maxD: CURRENT.maxD * COVER_WATER.scale, maxBlur: CURRENT.maxBlur * COVER_WATER.scale,
      margin: CURRENT.margin * COVER_WATER.scale, gain: CURRENT.gain * COVER_WATER.push, offAfter: WATER_OFF };
    cur = createTextCurrent({ renderer, VERT: QUAD_VERT, clock: () => performance.now() / 1000, tune });
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
    cur.uniforms.curTex.value = cur.uniforms.curTex.value || blank;
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 64, 96), new THREE.ShaderMaterial({
      uniforms: { uRect: { value: new THREE.Vector4() }, uVW: { value: 1 }, uVH: { value: 1 }, uWob: { value: WOB }, uWobMax: { value: 10 },
        uImg: { value: blank }, uSize: { value: new THREE.Vector2(1, 1) }, curShift: { value: 0 }, ...cur.uniforms },
      defines: { CUR_TAPS: CURRENT_TAPS }, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
      transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    mesh.frustumCulled = false; scene.add(mesh);
    return true;
  }
  function texOf(t) {
    const src = t.src(); if (!src) return null;
    const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    if (!w || !h || (src.complete === false)) return null;
    let e = texs.get(src);
    if (!e) {
      const tex = new THREE.Texture(src); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = false;
      tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.premultiplyAlpha = false; tex.needsUpdate = true;
      e = { tex }; texs.set(src, e);
      if (texs.size > 6) { const [k, v] = texs.entries().next().value; v.tex.dispose(); texs.delete(k); }
    }
    return e.tex;
  }
  function under(x, y) {
    for (const t of targets()) { const r = t.el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && r.width && r.height) return t; }
    return null;
  }
  function show(t) {                                       // the HTML back (or another target's)
    if (shown && shown !== t) { shown.el.style.visibility = ''; shown = null; }
    if (!t) { canvas.style.display = 'none'; return; }
  }
  function tick(now) {
    raf = 0; if (dead) return;
    const dt = Math.min(Math.max((now - (lastT || now)) / 1000, 0), 0.05); lastT = now;
    const vw = window.innerWidth, vh = window.innerHeight, pr = Math.min(window.devicePixelRatio || 1, 2);
    const ok = allowed();
    cur.update(dt, { allowed: ok && !!hit, textBox: { x: 0, y: 0, w: vw, h: vh }, pr, k: 1, vw, vh });
    if (!ok) { finish(); return; }
    if (cur.alive && hit) {
      const tex = texOf(hit);
      if (tex) {
        if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
        const sz = renderer.getSize(new THREE.Vector2()); if (sz.x !== vw || sz.y !== vh) renderer.setSize(vw, vh, false);
        const r = hit.el.getBoundingClientRect(), u = mesh.material.uniforms;
        u.uRect.value.set(r.left, r.top, r.width, r.height); u.uVW.value = vw; u.uVH.value = vh; u.uImg.value = tex; u.uSize.value.set(r.width, r.height);
        u.uWobMax.value = 10 * vw / 1800;
        renderer.render(scene, cam);
        if (shown !== hit) { show(hit); shown = hit; hit.el.style.visibility = 'hidden'; }
        canvas.style.display = 'block';
      }
    }
    if (cur.alive || now - lastMove < 120) raf = requestAnimationFrame(tick);
    else finish();
  }
  function finish() { show(null); if (shown) { shown.el.style.visibility = ''; shown = null; } lastT = 0; }
  const onMove = (e) => {
    if (dead || (e.pointerType && e.pointerType !== 'mouse')) return;
    const t = under(e.clientX, e.clientY);
    const te = t && t.el; if (te !== onPic) onPic = te;   // (fahmi, Dec 8: silent on project pages, no pebble tick)
    if (t && !cur && !init()) return;
    if (!cur) return;
    if (t && t !== hit) { if (shown) { shown.el.style.visibility = ''; shown = null; } hit = t; }   // (one picture at a time: the one under the pointer)
    lastMove = performance.now();
    if (!raf && (t || cur.alive)) raf = requestAnimationFrame(tick);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return {
    hide() { finish(); },                                   // (the page moves: the HTML at once)
    stop() { window.removeEventListener('pointermove', onMove); if (raf) cancelAnimationFrame(raf); raf = 0; finish(); hit = null; },
  };
}

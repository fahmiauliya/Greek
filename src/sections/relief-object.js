// Section part: one carved object on a page (the About page's plaque and coin), the hero's way: baked once by the hero
// pipeline (tools/make_plaque_height.py / make_coin_height.py -> prep_panel_bake.py -> make_hero.py column mode ->
// pack_relief.py: public/about/NAME{,-normal,-shape,-aux}.webp and NAME.json) and drawn still, in its element's box,
// with the hero's own hover on it: stone.frag.glsl, trail.frag.glsl and the torch spring (as room-columns.js, its
// levels for dark stone), only on the object. `metal` 1: the object is metal all over (the coin: silver at rest, the
// torch's glints on hover); 0: stone that turns to metal along the cursor's trail (the plaque).
// One canvas inside the element (it scrolls with the page: nothing is drawn on scroll); frames run only while the
// hover moves or fades; off on touch screens and with reduced motion (the object is drawn once, still).
import * as THREE from 'three';
import STONE_FRAG from '../core/glsl/stone.frag.glsl?raw';
import TRAIL_FRAG from '../core/glsl/trail.frag.glsl?raw';
import VERT from '../core/glsl/hero.vert.glsl?raw';
import { REDUCED_MOTION } from '../core/hero-core.js';

const MAXP = 128, BUSY_AFTER_INPUT = 3.5, TRAIL_SETTLED = 0.004;
const POT = 0.42, REACH = 0.6, DARK = 0.13;
// the hover's knobs: the hero's (hero-core.js TUNE) with its levels for dark stone, as the room columns' (COL_TUNE)
export const RELIEF_TUNE = {
  brushFull: 0.31 * POT * REACH, brushZero: 0.52 * POT * REACH, trailLength: 0.83 * POT * REACH,
  spread: 0.35, rise: 0.13, fall: 0.99, hold: 4.0, step: 0.008, edge: 0.30, breakup: 0.30,
  torchHeight: 0.15, torchLag: 16.0, torchFar: 0.62 * POT, torchFade: 0.25, torchFadeOut: 1.6,
  stoneGain: 0.0, metalGain: 3.3 * DARK, rough: 0.42, glint: 0.16, glintGain: 2.8,
  envDark: 0.08 * DARK, envLight: 0.24 * DARK, envKey: 0.22 * DARK, pewter: 0.78,
};

// stone.frag.glsl with exact replacements (each must match once; the hero's file stays as it is): the object's own
// maps in the quad's uv, one aux map (r height, g fold, b mask), the colour's alpha, premultiplied output, and the
// metal everywhere on the object when metalAll is 1
function reliefFrag(src) {
  let s = src;
  const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('relief: ' + k + 'x ' + a.slice(0, 60)); s = s.replace(a, b); };
  rep('    uniform float hoverOn;\n', `    uniform float hoverOn;
    uniform float metalAll;
    uniform float appear;                // the arrival: 0 .. 1 (as the hero text's inkUp: soft blotches at random places); >= 1 whole
    float aHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
    float aNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(aHash(i), aHash(i + vec2(1, 0)), f.x), mix(aHash(i + vec2(0, 1)), aHash(i + vec2(1, 1)), f.x), f.y) * 2.0 - 1.0; }
    float aEven(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
    float appearAt(vec2 pt) {            // pt: CSS px on the object
      float u = appear;
      float big = aEven(aNoise(pt / 30.0) + 0.3 * aNoise(pt / 13.0 + 5.0)) * 0.5 - 0.12;
      float rise = 0.35 + 0.2 * aEven(aNoise(pt / 34.0 + 6.4));
      float fine = aEven(aNoise(pt / 9.0 + 2.7) + 0.4 * aNoise(pt / 20.0 + 9.1));   // (an object is big: its fragments a little bigger than the text's)
      return smoothstep(big, big + rise, u) * smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
    }
`);
  rep('      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);', '      vec2 tuv = vUv, muv = vUv;\n      vec4 pl = texture2D(plaster, muv);\n      /*');
  rep('      vec3 stone = toLinear(texture2D(plaster, muv).rgb);\n', '      */\n      vec3 stone = toLinear(pl.rgb);\n');
  rep('float k = texture2D(mask, muv).r;', 'float k = texture2D(mask, muv).b;');
  rep('float fold = texture2D(foldMap, muv).r;', 'float fold = texture2D(foldMap, muv).g;');
  rep('* k * hoverOn;', '* k * hoverOn;\n      a = max(a, metalAll * k);');
  rep('      gl_FragColor = vec4(c, 1.0);', '      float ap = appear >= 1.0 ? 1.0 : appearAt(vUv * view);\n      gl_FragColor = vec4(c * pl.a, pl.a) * ap;');
  return s;
}

// `light`: a fixed light instead of the cursor's torch ({ x, y, z, far, on }: x -1 .. 1 left to right, y up from the
// object's middle in its own units (half its width = 1), z its height over it, far its reach), for an object without hover
export function createRelief({ el, name, dir = '/about/', metal = 0, tune = {}, hover = true, light = null }) {
  const T = { ...RELIEF_TUNE, ...tune };
  const HOVER = hover && !REDUCED_MOTION && !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const clock = () => performance.now() / 1000;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  el.appendChild(canvas);
  let renderer = null, obj = null, failed = false, loopOn = false, lastT = 0, sizeDirty = true, appearV = 1;
  const U = (v) => ({ value: v });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const scene = new THREE.Scene(); scene.add(quad);
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false });
    renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  } catch (e) { failed = true; }

  const bitmap = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
    .then((bm) => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; });
  const ready = failed ? Promise.reject(new Error('no WebGL')) : Promise.all([
    fetch(dir + name + '.json').then((r) => r.json()),
    ...['', '-normal', '-shape', '-aux'].map((x) => bitmap(dir + name + x + '.webp')),
  ]).then(([meta, pl, nm, sh, aux]) => {
    pl.premultiplyAlpha = false;
    const FH = 2 * meta.height / meta.width;
    const bits = Uint8Array.from(atob(meta.mask), (c) => c.charCodeAt(0)), mask = new Uint8Array(meta.maskW * meta.maskH);
    for (let i = 0; i < mask.length; i++) mask[i] = (bits[i >> 3] >> (7 - (i & 7))) & 1;
    const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    const pts = new Float32Array(MAXP * 4), k = meta.frameW / meta.panelW;
    obj = { meta, FH, mask, pts, path: [], touching: false, touchT: -1e9, torch: { x: 0, y: 0, vx: 0, vy: 0, on: 0 }, ptr: null, tail: 0, kk: 1,
      rtA: new THREE.WebGLRenderTarget(512, Math.round(512 * FH / 2), rtOpts), rtB: new THREE.WebGLRenderTarget(512, Math.round(512 * FH / 2), rtOpts) };
    obj.trailMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: TRAIL_FRAG, defines: { MAXP, FH: FH.toFixed(6) },
      uniforms: { prev: U(null), pts: U(pts), count: U(0), rFull: U(0), rZero: U(0), riseK: U(0), fallStep: U(0) } });
    obj.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: reliefFrag(STONE_FRAG), defines: { FH: FH.toFixed(6) },
      transparent: true, premultipliedAlpha: true, depthTest: false,
      uniforms: { plaster: U(pl), normalMap: U(nm), shapeNormal: U(sh), heightMap: U(aux), foldMap: U(aux), mask: U(aux), trail: U(obj.rtA.texture),
        view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(0, 0, 1, 1)), zoom: U(1),
        introA: U(null), introB: U(null), introMix: U(0), introOn: U(0), heightMin: U(meta.heightMin * k), heightScale: U(meta.heightScale * k),
        torch: U(new THREE.Vector4(0, 0, 0, 0)), torchColor: U(new THREE.Vector3(1, 1, 1)), torchFar: U(0),
        stoneGain: U(T.stoneGain), metalGain: U(T.metalGain), rough: U(T.rough), glint: U(T.glint), glintGain: U(T.glintGain),
        envDark: U(T.envDark), envLight: U(T.envLight), envKey: U(T.envKey), edge: U(T.edge), breakup: U(T.breakup), pewter: U(T.pewter),
        metalGrain: U(T.metalGrain || 0), mode: U(0), hoverOn: U(HOVER ? 1 : 0), metalAll: U(metal), appear: U(appearV) } });
    for (const t of [pl, nm, sh, aux]) renderer.initTexture(t);
    for (const rt of [obj.rtA, obj.rtB]) { renderer.setRenderTarget(rt); renderer.clear(); }   // (the trail starts empty)
    draw();
    return api;
  });
  ready.catch((e) => { failed = true; console.warn('relief ' + name + ':', e); });

  function size() {
    sizeDirty = false;
    const r = el.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)), false);
    obj.kk = window.innerWidth / Math.max(1, r.width);    // the hero's brush and torch, sized to the window
    obj.trailMat.uniforms.rFull.value = T.brushFull * obj.kk; obj.trailMat.uniforms.rZero.value = T.brushZero * obj.kk;
    obj.mat.uniforms.torchFar.value = T.torchFar * obj.kk;
    obj.mat.uniforms.view.value.set(r.width, r.height);   // (CSS px: the arrival's blotch size)
    if (light) { obj.mat.uniforms.torch.value.set(light.x, light.y, light.z, light.on); obj.mat.uniforms.torchFar.value = light.far; }
  }
  function draw() {
    if (!obj) return;
    if (sizeDirty) size();
    renderer.setRenderTarget(null); renderer.clear();
    quad.material = obj.mat; renderer.render(scene, cam);
  }

  // ---------------------------------------------------------------- the hover (the hero's trail and torch)
  let lastInputT = -1e9;
  const onMask = (x, y) => { const m = obj.meta, i = Math.floor(x / 2 * m.maskW), j = Math.floor(y / obj.FH * m.maskH);
    return i >= 0 && j >= 0 && i < m.maskW && j < m.maskH && obj.mask[j * m.maskW + i] === 1; };
  function addPoint(e) {
    if (!obj) return;
    const r = el.getBoundingClientRect();
    const near = e.clientX > r.left - 0.25 * r.width && e.clientX < r.right + 0.25 * r.width && e.clientY > r.top - 0.25 * r.height && e.clientY < r.bottom + 0.25 * r.height;
    if (!near) { if (obj.ptr) clearPath(); return; }
    const now = clock(); lastInputT = now;
    const p = { x: (e.clientX - r.left) / r.width * 2, y: (e.clientY - r.top) / r.height * obj.FH };
    obj.ptr = p;
    if (obj.torch.on < 0.02) { obj.torch.x = p.x - 1; obj.torch.y = obj.FH / 2 - p.y; obj.torch.vx = obj.torch.vy = 0; }
    const hit = onMask(p.x, p.y);
    if (hit && !obj.touching) obj.touchT = now;
    obj.touching = hit;
    const last = obj.path[obj.path.length - 1];
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < T.step * obj.kk && obj.path.length > 1 && last.on === hit) { last.x = p.x; last.y = p.y; last.t = now; }
    else obj.path.push({ x: p.x, y: p.y, t: now, born: now, on: hit });
    kick();
  }
  function clearPath() { if (!obj) return; obj.path.length = 0; obj.touching = false; obj.ptr = null; lastInputT = clock(); kick(); }
  if (HOVER) {
    window.addEventListener('pointermove', addPoint, { passive: true });
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });
    window.addEventListener('blur', clearPath);
    window.addEventListener('scroll', () => { if (obj && obj.ptr) clearPath(); }, { passive: true });
  }
  function stepHover(now, dt) {
    const c = obj, L = T.trailLength * c.kk, P = c.path;
    let len = 0;
    for (let i = P.length - 1; i > 0; i--) { len += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); if (len > L * 1.02) { P.splice(0, i); break; } }
    if (P.length > MAXP) P.splice(0, P.length - MAXP);
    const dist = new Float32Array(P.length); if (P.length) dist[P.length - 1] = 0;
    for (let i = P.length - 2; i >= 0; i--) dist[i] = dist[i + 1] + Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y);
    const g = Math.min(1, Math.max(0, (now - c.touchT) / T.spread)), grow = 0.06 + 0.94 * (1 - Math.pow(1 - g, 3));
    let tail = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i], a = L * 0.5, t = Math.min(Math.max((dist[i] - a) / (L - a), 0), 1), taper = 1 - t * t * (3 - 2 * t);
      const str = (!q.on ? 0 : i === P.length - 1 ? 1 : Math.exp(-(now - q.t) / T.hold)) * taper;
      c.pts[i * 4] = q.x; c.pts[i * 4 + 1] = q.y; c.pts[i * 4 + 2] = str; c.pts[i * 4 + 3] = q.born >= c.touchT ? grow : 1;
      if (i < P.length - 1 && str > tail) tail = str;
    }
    c.tail = tail;
    const u = c.trailMat.uniforms;
    u.count.value = P.length; u.riseK.value = 1 - Math.exp(-dt / T.rise); u.fallStep.value = dt / T.fall; u.prev.value = c.rtA.texture;
    quad.material = c.trailMat; renderer.setRenderTarget(c.rtB); renderer.render(scene, cam);
    [c.rtA, c.rtB] = [c.rtB, c.rtA];
    const tc = c.torch, px = c.ptr ? c.ptr.x - 1 : tc.x, py = c.ptr ? c.FH / 2 - c.ptr.y : tc.y, w = T.torchLag;
    for (let s = 0, n = Math.ceil(dt / 0.004), h = dt / n; s < n; s++) {
      tc.vx += (w * w * (px - tc.x) - 2 * w * tc.vx) * h; tc.vy += (w * w * (py - tc.y) - 2 * w * tc.vy) * h;
      tc.x += tc.vx * h; tc.y += tc.vy * h;
    }
    tc.on += ((c.ptr ? 1 : 0) - tc.on) * (1 - Math.exp(-dt / (c.ptr ? T.torchFade : T.torchFadeOut)));
    c.mat.uniforms.torch.value.set(tc.x, tc.y, T.torchHeight * c.kk, tc.on);
    c.mat.uniforms.trail.value = c.rtA.texture;
  }
  const busy = (now) => obj && (now - lastInputT < BUSY_AFTER_INPUT || (obj.ptr ? 1 - obj.torch.on > 0.002 : obj.torch.on > 0.002) || obj.tail > TRAIL_SETTLED);
  function frame() {
    loopOn = false;
    if (!obj) return;
    const now = clock(), dt = Math.min(0.05, Math.max(0.001, now - lastT)); lastT = now;
    const b = HOVER && busy(now);
    if (b) stepHover(now, dt);
    draw();
    if (b) kick();
  }
  function kick() { if (!loopOn && obj) { loopOn = true; lastT = lastT || clock(); requestAnimationFrame(frame); } }
  if (window.ResizeObserver) new ResizeObserver(() => { sizeDirty = true; if (obj) draw(); }).observe(el);

  // the arrival (about.js drives it, as its blocks' blotch masks): 0 nothing .. 1 whole
  function appear(u) { appearV = u; if (obj) { obj.mat.uniforms.appear.value = u; draw(); } }
  const api = { canvas, ready, get failed() { return failed; }, draw, appear };
  return api;
}

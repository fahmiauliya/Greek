// Section part: the contact section's endless carved wall (behind project-cta.js's text, in its .cta-bg). One big
// mural that tiles in both axes (tools/make_mural_3d.py -> prep_mural_bake.py -> bake_mural.sh (make_hero.py, the room
// columns' stone and light) -> pack_mural.py -> public/cta-wall/mural*) drifts steadily up and to the left (fahmi's
// reference, measured on an 1800-wide screen: 36 CSS px/s across, 56 down: about 65 px/s), at a constant speed, for
// ever, with no seam: Athena's panel, acanthus sprays, flowers, rosettes, column pieces and calm stretches of cracked
// open plaster go by.
// - The look: the hero's hover metal (silver over the dark cave, GGX and glints, the fold) over the whole carving, toned
//   dark; the open wall between is the stone's colour.
// - The cursor carries a white torch (eased); inside its reach the raised edges catch colour-shifting thin-film
//   glints; round it the wall splits along its fracture map: pieces tilt and drift, warm white light through the gaps
//   (large jagged openings with a blown-out core near the cursor, slivers further out), beams along the cracks. It
//   settles about 1 s after the cursor leaves.
// - The maps load only when the section is within a screen of the window (never at page load), decoded off the main
//   thread (createImageBitmap). Frames run only while the section is in view and the tab is visible; nowhere else.
// - Phones and touch screens: the drift, no cursor light, DPR 1.5 at most. Reduced motion: the still wall.
import * as THREE from 'three';
import FRAG from '../core/glsl/cta-wall.frag.glsl?raw';
import { TEST, REDUCED_MOTION } from '../core/hero-core.js';

const DIR = '/cta-wall/';
const DARK = 0.13;                                   // (the room columns' levels: the hero's x 0.13 for the dark stone)
export const CTA_WALL = {
  hover: false,                                      // the cursor's torch, fracture and thin-film (off: only the drift, a fixed light)
  keyDir: [0.4, 0.58, 0.71], keyPower: 0.5,          // the fixed light when hover is off: upper right (the faces read best)
  keyDiffuse: 0.4, keyEnv: 0.18,                     // (hover off) its soft share, and how much of the cave light stays
  speed: [36, 56],                                   // CSS px/s: the wall moves up and to the left
  tileScale: 0.8,                                    // CSS px per map px (the 6144 tile repeats every 4915 CSS px)
  dprMax: 1.5,
  metalGain: 3.3 * DARK * 1.9, rough: 0.42, glint: 0.16, glintGain: 2.8, film: 1.1, exposure: 0.85, stoneLevel: 0.42,
  envDark: 0.08 * DARK * 0.6, envLight: 0.24 * DARK * 0.6, envKey: 0.22 * DARK * 0.6,
  torchHeight: 120, torchFar: 520, torchPower: 0.85, // CSS px: how high over the wall, how far it reaches
  restTorch: [0.5, 0.42], restPower: 0.35,           // the torch when no cursor: share of the section, and its strength
  reach0: 140, reach1: 290,                          // CSS px: the split full within reach0, gone by reach1
  drift: 6.0, tilt: 0.2, gapLight: 1.25, beamLight: 1.3,
  rise: 0.35, fall: 1.0, torchLag: 9.0,
};
const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0); }`;

export function createCtaWall({ section, bg }) {
  const T = CTA_WALL;
  const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const MOVE = !REDUCED_MOTION;
  let renderer = null, mesh = null, scene = null, cam = null, uniforms = null, meta = null;
  let loading = false, loaded = false, inView = false, raf = 0, last = 0, time = 0;
  let offset = [0, 0], hover = 0, cursor = [-1e4, -1e4], torch = null, inside = false, rect = null;
  const stats = { frames: 0 };

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  bg.appendChild(canvas);

  async function bitmapTex(url, nearest = false) {
    const blob = await fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.blob(); });
    const bmp = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(bmp);
    t.flipY = false; t.colorSpace = THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const near = nearest === true, plain = nearest === 'lin';         // (true: nearest; 'lin': linear, no mipmaps)
    t.generateMipmaps = !near && !plain;
    t.minFilter = near ? THREE.NearestFilter : plain ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
    t.magFilter = near ? THREE.NearestFilter : THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  async function load() {
    if (loading || loaded) return;
    loading = true;
    try {
      const blank = () => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };
      const m = await fetch(DIR + 'mural.json').then((r) => r.json());
      const files = m.files || { shape: 'mural-shape.webp', aux: 'mural-aux.webp' };
      const [colorMap, shapeMap, aux, frac, fracLin, pieces] = await Promise.all([
        bitmapTex(DIR + 'mural.webp'), bitmapTex(DIR + files.shape), bitmapTex(DIR + files.aux),
        ...(T.hover ? [bitmapTex(DIR + 'mural-fracture.webp', true), bitmapTex(DIR + 'mural-fracture.webp', 'lin'), bitmapTex(DIR + 'mural-pieces.webp', true)]
          : [blank(), blank(), blank()])]);   // (hover off: the fracture maps are never fetched)
      meta = m;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
      uniforms = {
        colorMap: { value: colorMap }, shapeMap: { value: shapeMap }, aux: { value: aux }, frac: { value: frac }, fracLin: { value: fracLin }, pieces: { value: pieces },
        view: { value: new THREE.Vector2(1, 1) }, offset: { value: new THREE.Vector2() }, tileCss: { value: m.tile * T.tileScale },
        torch: { value: new THREE.Vector4() }, cursor: { value: new THREE.Vector2(-1e4, -1e4) },
        hover: { value: 0 }, time: { value: 0 }, heightMin: { value: m.heightMin }, heightScale: { value: m.heightScale },
        pxPerUnit: { value: m.tile * T.tileScale / m.frameUnitsWide }, fracDmax: { value: m.frDmax }, fracPx: { value: m.frWidth / (m.tile * T.tileScale) },
        torchFar: { value: T.torchFar }, metalGain: { value: T.metalGain }, rough: { value: T.rough }, glint: { value: T.glint },
        glintGain: { value: T.glintGain }, envDark: { value: T.envDark }, envLight: { value: T.envLight }, envKey: { value: T.envKey },
        exposure: { value: T.exposure }, stoneLevel: { value: T.stoneLevel }, reach0: { value: T.reach0 }, reach1: { value: T.reach1 }, drift: { value: T.drift },
        tilt: { value: T.tilt }, gapLight: { value: T.gapLight }, beamLight: { value: T.beamLight }, film: { value: T.film },
        fixedKey: { value: T.hover ? 0 : 1 }, keyDiffuse: { value: T.hover ? 0.05 : T.keyDiffuse }, keyEnv: { value: T.hover ? 1 : T.keyEnv }, keyDir: { value: new THREE.Vector3(...T.keyDir).normalize() },
        torchColor: { value: new THREE.Vector3(1, 1, 1) }, gapColor: { value: new THREE.Vector3(1.0, 0.9, 0.76) },
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
      scene = new THREE.Scene(); cam = new THREE.Camera();
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
      geo.setIndex([0, 1, 2, 2, 1, 3]);
      mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
      loaded = true; layout(); draw(); wake();
    } catch (e) { console.warn('cta wall:', e); }
    loading = false;
  }

  function layout() {
    if (!renderer) return;
    const w = section.clientWidth, h = section.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, T.dprMax));
    renderer.setSize(w, h, false);
    uniforms.view.value.set(w, h);
  }

  function draw() {
    if (!loaded) return;
    const r = section.getBoundingClientRect(); rect = r;
    const u = uniforms;
    const tx = torch ? torch[0] : T.restTorch[0] * r.width, ty = torch ? torch[1] : T.restTorch[1] * r.height;
    const power = T.hover ? T.restPower + (T.torchPower - T.restPower) * hover : T.keyPower;
    u.torch.value.set(tx, ty, T.torchHeight, power);
    u.cursor.value.set(cursor[0] - r.left, cursor[1] - r.top);
    u.offset.value.set(offset[0], offset[1]); u.hover.value = hover; u.time.value = time;
    renderer.render(scene, cam);
    stats.frames++;
  }

  function tick(now) {
    raf = 0;
    if (!inView || document.hidden || !loaded) { last = 0; return; }
    const dt = Math.min(0.05, Math.max(0.001, (now - (last || now)) / 1000)); last = now;
    if (MOVE) {
      const tile = meta.tile * T.tileScale;
      offset[0] = (offset[0] + T.speed[0] * dt) % tile; offset[1] = (offset[1] + T.speed[1] * dt) % tile;
    }
    const target = inside ? 1 : 0;
    hover = target > hover ? Math.min(1, hover + dt / T.rise) : Math.max(0, hover - dt / T.fall);
    time += dt;
    if (inside) {
      const r = rect || section.getBoundingClientRect(), cx = cursor[0] - r.left, cy = cursor[1] - r.top;
      if (!torch) torch = [cx, cy];
      const k = 1 - Math.exp(-dt * T.torchLag);
      torch[0] += (cx - torch[0]) * k; torch[1] += (cy - torch[1]) * k;
    } else if (hover === 0) torch = null;
    draw();
    if (MOVE || hover > 0 || inside) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake() { if (!raf && inView && !document.hidden && loaded) raf = requestAnimationFrame(tick); }

  // load within a screen of the window; run only while in view
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { load(); near.disconnect(); } }, { rootMargin: '100% 0px' });
  near.observe(section);
  new IntersectionObserver((es) => {
    inView = es.some((e) => e.isIntersecting);
    if (inView) { layout(); draw(); wake(); }
  }).observe(section);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.addEventListener('resize', () => { if (loaded) { layout(); draw(); } }, { passive: true });
  if (T.hover && FINE && MOVE) {
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      cursor = [e.clientX, e.clientY];
      const r = section.getBoundingClientRect(); rect = r;
      inside = e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom;
      wake();
    }, { passive: true });
    document.addEventListener('pointerleave', () => { inside = false; wake(); });
    window.addEventListener('blur', () => { inside = false; wake(); });
  }
  const api = { setOffset(x, y) { offset = [x, y]; draw(); },   // (tests: a still of any part of the mural)
    set(k, v) { if (k === 'keyPower') T.keyPower = v; else if (uniforms[k].value.set) uniforms[k].value.set(...v); else uniforms[k].value = v; draw(); },
    get state() { return { loaded, inView, raf: !!raf, hover, frames: stats.frames, offset: offset.slice() }; } };
  if (TEST) window.__ctaWall = api;
  return api;
}

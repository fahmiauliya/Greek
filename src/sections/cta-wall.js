// Section part: the contact section's carved wall (behind project-cta.js's text, in its .cta-bg): "The gods' gifts to
// Athens", carved in high relief on dark veined marble, wrapped round a giant column that turns slowly while it
// drifts up. The story runs once round the column, in order: Apollo at dawn (bust, laurel, lyre, swans, the rayed
// sun), the warrior (a hoplite walking from the laurel to the olive), Athena's grove (Athena, her olive tree, the owl,
// the snake), the offering (owl and lyre coins spilling from a basket, an amphora, a dove), the garden (peonies,
// acanthus, dragonflies, bees, a broken column on a meander plinth); then Apollo again. The story is staged three
// times round the column with different casts (the kneeling warrior and a horse, an olive picker, a youth with an
// amphora, a lion, an eagle...), each scene framed by an Ionic column, and deep acanthus, olive and laurel scrolls
// run on between them; the slab is broken into plates: real cracks, chips, broken corners, loose lifted plates
// (tools/mural3d: story_parts.py, story_meshes.py -> story_compose.py -> story_bake.py (story_fracture.py) ->
// public/cta-wall/story*). The carvings are dark stone with a satin sheen, the wall dark marble.
// - The look (cta-column.frag.glsl): a perspective camera on the column (the middle moves ~25% faster than the
//   edges), parallax depth through the height map, a FIXED raking light from the upper left with soft shadows, the
//   baked occlusion, dark marble with light veins and a satin sheen; kept dark so the email reads.
// - Speeds: fahmi's reference, measured on an 1800-wide window: 36 CSS px/s round and 56 up; on any other width the
//   same share of the window per second (the column is sized to the window).
// - No hover: the cursor changes nothing (the hover and the 3D pillar were removed to keep the page light).
// - The maps load only when the section is within a screen of the window (never at page load), decoded off the main
//   thread; small windows and phones get the half-size set. Frames run only while the section is in view and the tab
//   is visible. DPR 1.5 at most. Reduced motion: the still wall.
import * as THREE from 'three';
import FRAG from '../core/glsl/cta-column.frag.glsl?raw';
import { TEST, REDUCED_MOTION } from '../core/hero-core.js';

const DIR = '/cta-wall/';
export const CTA_WALL = {
  speed: [36, 56], refWidth: 1800,                   // CSS px/s on an 1800-wide window (round, up)
  camD: 12.0, edgeAngle: 65,                         // camera distance (radii); the column's angle at the window's edges
  portrait: 1.4,                                     // (narrow windows: the column fits max(width, 1.4 x height))
  light: [-0.6, 0.64, 0.3], keyPower: 2.6, ambient: 0.04, exposure: 0.15, albedo: 0.014, veinLevel: 0.0,
  sheen: 1.0, rough: 0.3, shadowSoft: 0.1, pomScale: 0.4, steps: 20,
  envDark: 0.03, envLight: 0.32, envKey: 0.35, metalKey: 3.2, mRough: 0.3, glint: 0.35, mDiff: 0.12, carveTint: 0.17, fill: 0.18,
  microW: 1.0, ridgeGain: 0.8, specGain: 0.4,                      // the hero's hover detail on the carvings: its grain, the edge term   // the silver carvings
  crackWhite: 0.6, hairWhite: 0.3,                   // the fresh pale stone in the breaks, the fine white hairlines
  dprMax: 1.5, smallBelow: 1100,                     // (device px across below which the half-size maps load)
};
const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0); }`;

// The column rises out of the room's own darkness as the section comes up (its canvas see-through,
// cta-column.frag.glsl riseK), so the room's wall carries on into the section with no edge; and the email comes in as the
// project titles do (outline, then fill, across it), scroll-linked, backwards on the way up. The maps load in idle
// time once the room has arrived (not a screen before the section), each one uploaded in an idle moment of its own
export function createCtaWall({ section, bg }) {
  const T = CTA_WALL;
  const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const MOVE = !REDUCED_MOTION;
  let renderer = null, scene = null, cam = null, uniforms = null, meta = null;
  let loading = false, loaded = false, inView = false, raf = 0, last = 0;
  let turn = 0, drift = 0, paused = false;
  const stats = { frames: 0, ms: 0 };

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  bg.appendChild(canvas);
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 2000 }) : (f) => setTimeout(f, 50);
  const idleP = () => new Promise((r) => idle(r));
  // the section's share of the window (0 entering .. 1 filling it)
  const riseK = () => { const vh = window.innerHeight; return Math.min(Math.max((vh - section.getBoundingClientRect().top) / vh, 0), 1); };
  // the email: a faint ghost outline across it, the fill following (the project titles' reveal: project-list.js txtOf),
  // from riseK 0.45 to 0.95; at 1 its own style exactly (the inline styles taken off)
  const mail = section.querySelector('.cta-mail');
  let mailR = -1;
  function mailReveal() {
    if (!mail) return;
    const r = REDUCED_MOTION ? 1 : Math.min(Math.max((riseK() - 0.45) / 0.5, 0), 1);
    if (r === mailR) return; mailR = r;
    const st = mail.style;
    if (r >= 1) { st.transition = st.color = st.webkitTextStroke = st.backgroundImage = st.webkitBackgroundClip = st.backgroundClip = st.webkitMaskImage = st.maskImage = ''; return; }
    const S = 14, L = 45, g = r * (100 + S + L), o = g, f = g - L;        // (percent of its width: the outline's front, the fill's)
    st.transition = 'none'; st.color = 'transparent'; st.webkitTextStroke = '0.6px rgba(232, 228, 222, 0.5)';
    st.backgroundImage = `linear-gradient(90deg, rgba(232, 228, 222, 0.86) ${f - S}%, rgba(232, 228, 222, 0) ${f}%)`;
    st.webkitBackgroundClip = st.backgroundClip = 'text';
    st.webkitMaskImage = st.maskImage = `linear-gradient(90deg, #000 ${o - S}%, transparent ${o}%)`;
  }
  if (mail) { addEventListener('scroll', mailReveal, { passive: true }); addEventListener('resize', mailReveal); mailReveal(); }
  // (no flip: the texture's v runs down the image, as the shader's tile y does)
  async function bitmapTex(url, mips) {
    const blob = await fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.blob(); });
    const bmp = await createImageBitmap(blob, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(bmp);
    t.flipY = false; t.colorSpace = THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = mips;
    t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  async function load() {
    if (loading || loaded) return;
    loading = true;
    try {
      const m = await fetch(DIR + 'story.json').then((r) => r.json());
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      const dev = section.clientWidth * Math.min(window.devicePixelRatio || 1, T.dprMax);
      const small = dev < T.smallBelow || !FINE || renderer.capabilities.maxTextureSize < m.tile[0];
      const files = small ? m.small : m.files;
      const [normalMap, auxMap, toneMap, microMap] = await Promise.all([
        bitmapTex(DIR + files.normal, small), bitmapTex(DIR + files.aux, small), bitmapTex(DIR + files.tone, true), bitmapTex(DIR + (m.micro || 'story-micro.webp'), true)]);
      meta = m;
      const e = T.edgeAngle * Math.PI / 180;
      uniforms = {
        normalMap: { value: normalMap }, auxMap: { value: auxMap }, toneMap: { value: toneMap }, microMap: { value: microMap },
        microSp: { value: m.microStonePx || 0.44 }, microGain: { value: m.microGain || 6 }, microW: { value: T.microW }, ridgeGain: { value: T.ridgeGain }, specGain: { value: T.specGain },
        view: { value: new THREE.Vector2(1, 1) }, tile: { value: new THREE.Vector2(m.tile[0], m.tile[1]) },
        phi: { value: 0 }, vOff: { value: 0 },
        camD: { value: T.camD }, camF: { value: (T.camD - Math.cos(e)) / Math.sin(e) }, scaleS: { value: 1 },
        hMin: { value: m.heightMin }, hMax: { value: m.heightMax },
        lightDir: { value: new THREE.Vector3(...T.light).normalize() },
        keyPower: { value: T.keyPower }, ambient: { value: T.ambient }, exposure: { value: T.exposure }, albedo: { value: T.albedo },
        veinLevel: { value: T.veinLevel }, sheen: { value: T.sheen }, rough: { value: T.rough }, shadowSoft: { value: T.shadowSoft },
        pomScale: { value: T.pomScale }, steps: { value: T.steps },
        envDark: { value: T.envDark }, envLight: { value: T.envLight }, envKey: { value: T.envKey }, metalKey: { value: T.metalKey },
        mRough: { value: T.mRough }, glint: { value: T.glint }, mDiff: { value: T.mDiff }, carveTint: { value: T.carveTint }, fill: { value: T.fill },
        crackWhite: { value: T.crackWhite }, hairWhite: { value: T.hairWhite },
        riseK: { value: 1 },
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
      scene = new THREE.Scene(); cam = new THREE.Camera();
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
      geo.setIndex([0, 1, 2, 2, 1, 3]);
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
      // start on Apollo (the story's first scene) in the window's middle
      const s0 = (m.scenes && m.scenes[0]) || { x: 0, y: 0 };
      turn = s0.x / m.tile[0] * Math.PI * 2; drift = s0.y;
      {                                              // (each map onto the GPU in an idle moment of its own, then the program)
        for (const t of [normalMap, auxMap, toneMap, microMap]) { await idleP(); renderer.initTexture(t); }
        await idleP(); renderer.compile(scene, cam);
        await idleP();
      }
      loaded = true; layout(); draw(); wake();
    } catch (err) { console.warn('cta wall:', err); }
    loading = false;
  }

  function layout() {
    if (!renderer) return;
    const w = section.clientWidth, h = section.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, T.dprMax));
    renderer.setSize(w, h, false);
    uniforms.view.value.set(w, h);
    uniforms.scaleS.value = Math.max(w, T.portrait * h) / 2;
    uniforms.steps.value = w * h < 600000 ? 8 : T.steps;
  }

  function draw() {
    if (!loaded) return;
    const t0 = performance.now();
    uniforms.phi.value = turn; uniforms.vOff.value = drift;
    uniforms.riseK.value = riseK();
    renderer.render(scene, cam);
    stats.frames++; stats.ms = performance.now() - t0;
  }

  // texels per second round the column: the reference CSS speed, scaled with the window, over the CSS px per texel
  // at the column's middle (a radius there is scaleS * camF / (camD - 1) CSS px)
  function texRate() {
    const u = uniforms, radiusCss = u.scaleS.value * u.camF.value / (T.camD - 1);
    const cssPerTex = 2 * Math.PI * radiusCss / meta.tile[0];
    return T.speed[0] * (section.clientWidth / T.refWidth) / cssPerTex;
  }

  function tick(now) {
    raf = 0;
    if (!inView || document.hidden || !loaded) { last = 0; return; }
    const dt = Math.min(0.05, Math.max(0.001, (now - (last || now)) / 1000)); last = now;
    if (MOVE && !paused) {                              // the slow drift, always (the wheel scrolls the page)
      const W = meta.tile[0], H = meta.tile[1], r = texRate();
      turn = (turn + r / W * 2 * Math.PI * dt) % (2 * Math.PI);
      drift = (drift + r * (meta.vslope || T.speed[1] / T.speed[0]) * dt) % H;   // (vslope: 4 tiles down per turn)
    }
    draw();
    if (MOVE) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake() { if (!raf && inView && !document.hidden && loaded) raf = requestAnimationFrame(tick); }

  // load within a screen of the window; run only while in view
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { load(); near.disconnect(); } }, { rootMargin: '100% 0px' });
  near.observe(section);
  {                                                  // (once the room has arrived: the burn's 3 window heights scrolled)
    const arrive = () => { if (window.scrollY >= 3 * window.innerHeight - 1) { removeEventListener('scroll', arrive); setTimeout(() => idle(load), 400); } };
    addEventListener('scroll', arrive, { passive: true }); arrive();
  }
  if (!MOVE) addEventListener('scroll', () => { if (inView && loaded) draw(); }, { passive: true });   // (reduced motion: still, but the rise follows the scroll)
  new IntersectionObserver((es) => {
    inView = es.some((e) => e.isIntersecting);
    if (inView) { layout(); draw(); wake(); }
  }).observe(section);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.addEventListener('resize', () => { if (loaded) { layout(); draw(); } }, { passive: true });
  const api = {
    // (tests and stills) a place on the tile (texels) in the window's middle, or a scene by number (1..5)
    setOffset(x, y) { turn = x / meta.tile[0] * 2 * Math.PI; drift = y; draw(); },
    scene(i) { const s = meta.scenes[i - 1]; api.setOffset(s.x, s.y); },
    set(k, v) { if (uniforms[k].value && uniforms[k].value.set) uniforms[k].value.set(...v); else uniforms[k].value = v; draw(); },
    draw,
    pause(on) { paused = !!on; },                      // (tests: hold the turn and the rise)
    get state() { return { loaded, inView, raf: !!raf, frames: stats.frames, ms: stats.ms, turn, drift, small: !!(meta && uniforms && uniforms.normalMap.value.image.width < meta.tile[0]) }; },
  };
  if (TEST) window.__ctaWall = api;
  return api;
}

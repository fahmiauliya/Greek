// Greek hero core (v7 relief): renderer, map loading with error handling, the stone pass and its cache,
// the cursor trail and torch, the streamed intro reveal and the idle loop.
// A page (src/hero-v7-scroll8.js) adds its own final pass on top (the scroll burn) through the hooks below.
// The shaders are the files in src/glsl/ (imported as text), the same code as hero-v7-scroll7.
import * as THREE from 'three';
import { params, MANUAL, TEST, REDUCED_MOTION } from './env.js';
import VERT from './glsl/hero.vert.glsl?raw';
import TRAIL_FRAG from './glsl/trail.frag.glsl?raw';
import STONE_FRAG from './glsl/stone.frag.glsl?raw';
import STONE_PLAIN_FRAG from './glsl/stone-plain.frag.glsl?raw';

export { VERT };
export const CORE = [128 / 4096, 128 / 2176, 3840 / 4096, 1920 / 2176];   // v7 maps: the frame inside the margin
export const ZOOM0 = 0.94;
export const IMG_ASPECT = 2;           // the maps are 2:1 (the wall runs on left and right)
export const FH = 2 / IMG_ASPECT;      // frame height (the frame is 2 wide, as in B2)
const POT = 0.42;                      // brush scale: the hero's objects are smaller than B2's pot (0.71)
const REACH = 0.6;                     // metal reach compared with the reference brush (sized to the torch glow)

export const TUNE = {
  // trail (the reference numbers, scaled to the pot and to the torch glow)
  brushFull: 0.31 * POT * REACH,   // full metal inside this radius (image heights)
  brushZero: 0.52 * POT * REACH,   // no metal outside this radius
  trailLength: 0.83 * POT * REACH, // how much of the recent path stays metal
  spread: 0.35,            // s, the metal grows out from the touch point over this time
  touchPad: 0.015,         // the cursor counts as touching the pot this close to its edge (image heights)
  rise: 0.13,              // s, fade-in time constant
  fall: 0.99,              // s, eased fall (about 1.6 s from metal to stone)
  leaveFall: 0.99,         // s, the same eased fall after the pointer leaves
  torchFadeOut: 1.6,       // s, the torch's light on the metal fades with the metal, not faster
  hold: 4.0,               // s, slow decay of the trail behind the cursor
  step: 0.008,             // new path point after this much movement
  edge: 0.30,              // softness of the metal edge (wider: areas dissolve through pewter)
  breakup: 0.30,           // how strongly the carving leads the metal edge

  // torch
  torchHeight: 0.15,       // how far in front of the wall the torch is held (image heights)
  torchLag: 16.0,          // spring stiffness of the hand: lower = the torch trails further behind
  torchSway: 0.004,        // small wander of the flame (image heights)
  flicker: 0.10,           // flicker strength (share of brightness)
  torchFar: 0.62 * POT,    // the torch light is gone past this distance
  torchFade: 0.25,         // s, torch fade in / out when the pointer enters or leaves
  warmth: 0.0,             // 0 = white light (B2), 1 = full torch orange
  stoneGain: 0.0,          // the cursor's light leaves the stone as baked (no glow); it still lights the metal
  metalGain: 3.3,          // how much the torch brightens the metal
  rough: 0.42,             // metal roughness for the broad glow
  glint: 0.16,             // metal roughness for the crisp edge glints
  glintGain: 0.7,          // strength of the glints
  envDark: 0.08,           // cave seen in the metal: facing down / at the viewer
  envLight: 0.24,          // cave seen in the metal: facing up
  envKey: 0.22,            // soft daylight from the top left, as on the stone
  pewter: 0.78,            // the in-between tone as stone turns to metal (share of the stone brightness)
  metalGrain: 0.0,         // B's faint grain is already in shape.png, so the metal looks like B
};

export { params, MANUAL, TEST, REDUCED_MOTION };                 // (env.js: the About page takes them without this file)
const VIEW = !TEST ? 0 : params.has('trail') ? 1 : params.has('mask') ? 2 : params.has('metal') ? 3 : params.has('normal') ? 4 : 0;

const MAXP = 128;
const BUSY_AFTER_INPUT = 3.5;   // s, the stone keeps drawing this long after the cursor moves
const TRAIL_SETTLED = 0.004;    // the trail behind a resting cursor still fades until its strength is below this
const INTRO_DEADLINE = 6.0;     // s, the intro hands over to the live stone if it has not started by then
const REV_N = 48, T_END = 2.605, HOLD = 0.3;
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
export const U = (v) => ({ value: v });

// the v7 relief's files: scroll7's folder (plaster, mask, relief.json, the 48 reveal frames) and the
// lighter maps (8-bit height, normal, shape and fold), all lossless WebP except the JPEGs; the mask and height
// were PNGs (identical pixels, now in archive/maps/)
const V7 = '/hero-v7-reveal2/', V8 = '/hero-v8/';
// (Dec 16, fahmi: "make it as light as possible") the computer's files, lighter (/hero-v9/, tools: tmp/bk-1612-speed):
// the reveal frames as WebP q85 (19 MB of JPEG -> 8.6 MB; a 2048-wide set, 2.9 MB, for a canvas at most 2100 px wide,
// which never shows more), and the shape, fold and height maps as AVIF 4:4:4 (shape q95: 9.8 MB -> 3.6 MB; fold and
// height q90: 2.3 MB -> 0.7 MB). Same sizes, same pixels to the eye. ?old=1 on the dev server loads the old files to compare.
export const OLD_FILES = !!import.meta.env.DEV && /[?&]old=1(&|$)/.test(location.search);
const V9 = '/hero-v9/';
export const V7_MAPS = {
  info: V7 + 'relief.json',
  files: OLD_FILES
    ? { plaster: V7 + 'plaster.jpg', normal: V8 + 'normal.webp', shape: V8 + 'shape.webp', height: V8 + 'height8.webp', fold: V8 + 'fold.webp', mask: V7 + 'mask.webp' }
    : { plaster: V7 + 'plaster.jpg', normal: V8 + 'normal.webp', shape: V9 + 'shape.avif', height: V9 + 'height8.avif', fold: V9 + 'fold.avif', mask: V7 + 'mask.webp',
      // (Dec 16, phones held upright) the wall's middle cut out ahead (jpegtran, lossless: the same pixels) and a 512 copy of all of it
      plasterCut: V9 + 'plaster-cut.jpg', plasterSmall: V9 + 'plaster-512.webp' },
};
// (Dec 3) about how big each of those files is (bytes): the Home preloader's count weighs a file by this until its
// download says its real size (src/core/load-progress.js); only the count's pace depends on it
// the canvas's width in device px (the 2:1 frame covering the window, at most DPR_MAX): 2048-wide frames show all of it up to 2100
// (Dec 16) a slow line (measured as the wall's first files came in: lineSlow below) takes the 2048 frames on any screen
let slowLine = false;
export const setSlowLine = (on) => { slowLine = !!on; };
const frames2k = () => slowLine || Math.max(viewH(), window.innerWidth / IMG_ASPECT) * IMG_ASPECT * Math.min(window.devicePixelRatio || 1, DPR_MAX) <= 2100;
export const V7_BYTES = OLD_FILES
  ? { info: 200, plaster: 531e3, normal: 7.49e6, shape: 10e6, height: 925e3, fold: 1.45e6, mask: 26e3, frame0: 180e3, frame: 412e3 }
  : { info: 200, plaster: 531e3, normal: 7.49e6, shape: 3.65e6, height: 297e3, fold: 392e3, mask: 26e3, frame0: 36e3, frame: 180e3, frame2k: 62e3 };
export const v7Frame = (i) => (OLD_FILES ? V7 + 'frames/f' + String(i).padStart(2, '0') + '.jpg'
  : V9 + (frames2k() ? 'frames-2k/f' : 'frames/f') + String(i).padStart(2, '0') + '.webp');
// (Dec 3, fahmi: "phone version so heavy", "still heavy") a phone held upright shows only about the middle quarter of the 2:1
// frame: its reveal frames are the middle 42% alone (/hero-crop/, WebP q90, f00 to f46; f00 is the poster too), and the
// plaster (the wall, also the last frame: the same pixels as f47.jpg) is cut to it as it is decoded, so each texture
// takes 42% of the memory. CROP: x and width in the 4096 x 2176 maps (a multiple of 32: the same mip levels). Phones have
// no metal under the finger: no shape, fold, height or mask, no trail.
export const CROP = { x: 1184, w: 1728, full: (i) => i === 47 };
const touchOnly = () => !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
export const isPhone = () => touchOnly() && Math.min(window.innerWidth, window.innerHeight) < 600;
// (Dec 4, fahmi "hero to showcase feel hard scroll like stuck"): the burn's scroll, in screens: phones 2, else 3
export const heroScreens = () => (isPhone() ? 2 : 3);
export const DPR_MAX = 2;   // (the hero and the room at most 2 px per CSS px)
// (Dec 4, fahmi's iPhone: "that page need stay fix not scroll like that") phones: Safari's toolbar going away as the scroll
// starts changes the window's height, and the hero re-fitted to it (it slid ~37 px). The hero takes the window's largest
// height instead (100lvh), so the toolbar coming and going moves nothing; a bigger change (a keyboard) still counts
let lvH = 0, lvW = 0;
export function viewH() {
  const ih = window.innerHeight;
  if (!isPhone()) return ih;
  if (window.innerWidth !== lvW) {
    lvW = window.innerWidth; lvH = 0;
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
    document.documentElement.appendChild(d); lvH = d.getBoundingClientRect().height || 0; d.remove();
  }
  lvH = Math.max(lvH, ih);
  return ih < lvH - 150 ? ih : lvH;
}
export const phoneFits = () => window.innerWidth < 760 && window.innerWidth / window.innerHeight < 0.75;
export const PHONE_BYTES = { ...V7_BYTES, frame0: 24e3, frame: 52e3 };
export const phoneFrame = (i) => (i === 47 ? V7_MAPS.files.plaster : '/hero-crop/f' + String(i).padStart(2, '0') + '.webp');
// (Dec 3, fahmi on his iPhone: "make it default") phones held upright play frame 0 and every odd frame, at 3/4 size (1296 x 1632, WebP q90): the same frames the exit plays
export const phoneLite = (i) => (i === 0 ? phoneFrame(0) : '/hero-crop2/f' + String(i).padStart(2, '0') + '.webp');
export const STILL = V7 + 'plaster.jpg';     // the finished stone (q82 JPEG, the live layer): the still image
export const POSTER = OLD_FILES ? V7 + 'frames/f00.jpg' : V9 + 'frames/f00.webp'; // the first reveal frame, shown until the canvas draws (index.html names it too)
// (phones held upright) its middle alone, the reveal's own frame 0: where index.html's media query (the same one) picks it
export const POSTER_CUT = { src: '/hero-crop/f00.webp', media: '(hover: none) and (max-width: 599px) and (max-aspect-ratio: 3/4)' };

// the page background (poster or still image), placed where the frame is drawn
export function placePoster(fit, zoom, cut = 1) {   // (cut: the share of its width the picture is, about its middle)
  const pw = fit.w * zoom / CORE[2] * cut, ph = fit.h * zoom / CORE[3];
  document.body.style.backgroundSize = pw + 'px ' + ph + 'px';
  document.body.style.backgroundPosition = (fit.x + fit.w / 2 - pw / 2) + 'px ' + (fit.y + fit.h / 2 - ph / 2) + 'px';
}

// the fit of the 2:1 frame in the window (cover), in CSS pixels
export function computeFit() {
  const vw = window.innerWidth, vh = viewH();
  const h = Math.max(vh, vw / IMG_ASPECT), w = h * IMG_ASPECT;
  return { vw, vh, x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

// opts:
//   maps    { base, files: { plaster, normal, shape, height, fold, mask }, info }   (URLs; info = relief.json)
//   frames  (i) => URL of intro frame i (0..47), or null for no intro
//   page    hooks, all optional:
//     update(dt, introRunning)   before each frame: set page state and hero.uniforms.hoverOn
//     draw(drewStone)            the final pass to the screen (default: copy the cached stone)
//     busy()                     the page still moves (keeps the loop running)
//     firstStone()               the first live stone frame is in the cache
//     resize(fit, introZoom)     after a resize
//     fail(reason)               the live stone cannot run: 'webgl' | 'maps' | 'context'
//   onIntroStart(t0)   the reveal's start time is set (s, performance.now() / 1000): object k rises at t0 + its start
//   (Dec 3, the Home preloader, src/sections/preloader.js; all optional)
//   progress           src/core/load-progress.js: told of every file the reveal and the live stone wait for (sizes
//                      guessed from bytes: { info, plaster, ..., frame0, frame }) and of their bytes as they come in
//   onIntroReady()     all the reveal needs is in (the moment it would start)
//   holdStart()        true holds the reveal's start on its first frame a little longer (the count reaching 100%);
//                      once all is in, the 6 s deadline no longer skips the reveal
//   (Dec 3, phones; all optional)
//   metal              false: no metal under the pointer and none of its maps
//   crop               CROP: the frames and the wall are the middle of the maps only
//   wide               { when(), frames }: once when() is true after a resize, the whole wall and the full frames
//   hold               a promise: nothing is downloaded before it resolves, and no reveal (a project link opened the page)
// Returns null when WebGL is missing (page.fail('webgl') was called).
// (Dec 29) the hero's WebGL 2 context, made once and kept: src/pages/home.js asks for it first, to know whether there is
// WebGL at all (its own test context had cost up to 1.3 s on a machine without a GPU, PageSpeed's), and createHero draws
// in it. The attributes are the ones three.js asks for itself (WebGLRenderer: alpha always, depth, no stencil); null: none
let heroGl, heroGlTaken = false;
export function heroGL() {
  if (heroGl === undefined) {
    const canvas = document.createElement('canvas');
    let context = null;
    try { context = canvas.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: false, premultipliedAlpha: true,
      preserveDrawingBuffer: MANUAL, powerPreference: 'default', failIfMajorPerformanceCaveat: false }); } catch (e) { context = null; }
    heroGl = context ? { canvas, context } : null;
  }
  return heroGl;
}
export function createHero(opts) {
  const page = opts.page || {};
  let renderer;
  try {
    const own = heroGlTaken ? null : heroGL(); heroGlTaken = true;   // (a second hero on the page: a context of its own, as before)
    renderer = new THREE.WebGLRenderer({ ...(own ? { canvas: own.canvas, context: own.context } : {}), antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: MANUAL });
  } catch (e) {
    console.warn('Greek hero: no WebGL, showing the still image.', e && e.message);
    if (page.fail) page.fail('webgl');
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, DPR_MAX));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shader writes display values itself
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const scene = new THREE.Scene();
  scene.add(quad);
  function render(material, target) { quad.material = material; renderer.setRenderTarget(target); renderer.render(scene, camera); }

  // ---------------------------------------------------------------- trail buffer
  // each path point: x, y, strength, brush size (the size grows after the cursor touches the pot)
  const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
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
    fragmentShader: TRAIL_FRAG,
  });

  // ---------------------------------------------------------------- the stone: plaster, metal, torch
  const showMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    uniforms: {
      plaster: U(null), normalMap: U(null), shapeNormal: U(null), heightMap: U(null), foldMap: U(null), mask: U(null), trail: U(null),
      view: U(new THREE.Vector2(1, 1)),
      fit: U(new THREE.Vector4(0, 0, 1, 1)),
      core: U(new THREE.Vector4(...CORE)), zoom: U(1),
      introA: U(null), introB: U(null), introMix: U(0), introOn: U(0),
      heightMin: U(0), heightScale: U(0.04),
      torch: U(new THREE.Vector4(0, 0, TUNE.torchHeight, 0)),    // x, y (frame units), height, brightness
      torchColor: U(new THREE.Vector3(1, 1, 1)),
      torchFar: U(TUNE.torchFar), stoneGain: U(TUNE.stoneGain), metalGain: U(TUNE.metalGain),
      rough: U(TUNE.rough), glint: U(TUNE.glint), glintGain: U(TUNE.glintGain),
      envDark: U(TUNE.envDark), envLight: U(TUNE.envLight), envKey: U(TUNE.envKey), edge: U(TUNE.edge), breakup: U(TUNE.breakup),
      pewter: U(TUNE.pewter), metalGrain: U(TUNE.metalGrain),
      mode: U(VIEW),
      hoverOn: U(1),
    },
    defines: { FH: FH.toFixed(6) },
    fragmentShader: STONE_FRAG,
  });
  // with the hover off (the burn) the stone pass is stone.frag.glsl's plaster alone: the same pixels without the
  // torch, metal and trail work (same uniforms; the reveal and the ?trail/?mask/... views keep the full pass)
  const plainMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: showMat.uniforms, fragmentShader: STONE_PLAIN_FRAG });
  const stoneMat = () => (VIEW === 0 && (opts.metal === false || !(showMat.uniforms.hoverOn.value > 0)) && !(showMat.uniforms.introOn.value > 0.5) ? plainMat : showMat);
  // the stone is drawn into this cache only when it changes; the page's pass reads it every frame
  const heroRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false });
  const copyMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { heroTex: U(heroRT.texture) },
    fragmentShader: 'uniform sampler2D heroTex; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(heroTex, vUv).rgb, 1.0); }' });

  // (phones) the maps' x inside the cut (cropX: its start and width, 0 and 1 = the whole maps); past it, the wall's small copy
  // (plasterS), so a turned phone's sides are only soft until the whole wall is in
  let wideOn = false;
  const cropOn = () => !!opts.crop && !wideOn;
  if (opts.crop) {
    Object.assign(showMat.uniforms, { cropX: U(new THREE.Vector2(CROP.x / 4096, CROP.w / 4096)), plasterS: U(null) });
    const cut = (src) => src.replace('void main() {', `uniform vec2 cropX; uniform sampler2D plasterS;
    vec4 cutTex(sampler2D t, vec2 m) { float x = (m.x - cropX.x) / cropX.y; return x < 0.0 || x > 1.0 ? texture2D(plasterS, m) : texture2D(t, vec2(x, m.y)); }
    void main() {`).replace(/texture2D\((plaster|introA|introB), muv\)/g, 'cutTex($1, muv)');
    showMat.fragmentShader = cut(STONE_FRAG); plainMat.fragmentShader = cut(STONE_PLAIN_FRAG);
  }
  const stats = { hero: 0, comp: 0, trail: 0, raf: 0 };
  let heroDirty = true, firstStone = false, dead = false, ready = false, mapsState = 'loading';
  let introZoom = 1;

  // ---------------------------------------------------------------- size
  let fit = computeFit();
  let sized = false;
  // (Dec 4, phones: one WebGL scene at a time) sleep: past the burn, in the room, the hero gives back its
  // trail buffers, its stone cache and its drawing buffer (its maps stay); waking sizes them again and redraws the stone,
  // under the room, before the burn can show it
  // (its maps too: three.js uploads them again from the decoded pictures it keeps, one a frame on waking; extra: the
  // page's own, greek-hero.js's composite)
  let asleep = false, napped = [];
  function sleep(on, extra = []) {
    if (on === asleep || dead || !ready) return;
    asleep = on;
    if (on) {
      napped = [...new Set([...Object.values(showMat.uniforms), ...extra].map((u) => u && u.value).filter((t) => t && t.isTexture && !t.isRenderTargetTexture && t.image))];
      for (const t of napped) t.dispose();
      rtA.dispose(); rtB.dispose(); heroRT.setSize(1, 1); renderer.setSize(1, 1, false);
    } else {
      sized = false; resize();
      const up = napped; napped = [];
      up.reduce((q, t) => q.then(frame1).then(() => { if (!asleep && !dead) renderer.initTexture(t); }), Promise.resolve());
    }
  }
  function resize() {
    if (asleep) return;
    const f = computeFit();
    if (sized && f.vw === fit.vw && f.vh === fit.vh) return;   // (phones: the toolbar alone changes nothing)
    fit = f; sized = true;
    renderer.setSize(fit.vw, fit.vh, false);
    if (isPhone()) { canvas.style.bottom = 'auto'; canvas.style.height = fit.vh + 'px'; }
    showMat.uniforms.view.value.set(fit.vw, fit.vh);
    showMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h);
    const sz = renderer.getDrawingBufferSize(new THREE.Vector2()); heroRT.setSize(sz.x, sz.y);
    heroDirty = true; kick();
    if (page.resize) page.resize(fit, introZoom);
    if (opts.wide && !wideOn && opts.wide.when()) goWide();
  }

  // ---------------------------------------------------------------- pointer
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
    if (opts.touchesMore && opts.touchesMore(p.x, p.y)) return true;   // (optional: more carved shapes, e.g. the intro's tablet)
    if (!potMask) return false;
    if (onPotAt(p.x, p.y)) return true;
    const r = TUNE.touchPad;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      if (onPotAt(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r)) return true;
    }
    return false;
  }
  let touching = false, touchT = -1e9, lastInputT = -1e9;
  function toImage(e) {               // a page that scales the wall (scroll9) maps the cursor through the scale
    const k = opts.wallScale ? opts.wallScale() : 1;
    const cx = k === 1 ? e.clientX : fit.vw / 2 + (e.clientX - fit.vw / 2) / k;
    const cy = k === 1 ? e.clientY : fit.vh / 2 + (e.clientY - fit.vh / 2) / k;
    return { x: ((cx - fit.x) / fit.w) * 2, y: ((cy - fit.y) / fit.h) * FH };
  }
  function addPoint(e) {
    if (intro && !intro.done) return;
    lastInputT = clock(); kick();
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
  function clearPath() { path.length = 0; leaving = true; pointer.on = false; touching = false; lastInputT = clock(); kick(); }
  if (opts.metal !== false) {
  window.addEventListener('pointermove', addPoint);
  window.addEventListener('pointerdown', addPoint);
  window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });
  window.addEventListener('blur', clearPath);
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') clearPath(); });
  window.addEventListener('pointercancel', clearPath);
  }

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
  // warm torch colour: 0 = white, 1 = deep orange; white light stays white when it dims
  function torchColor(warm, dim) {
    const w = warm > 0 ? Math.min(1, Math.max(0, warm + dim * 0.4)) : 0;
    return [1.0, 1.0 - 0.32 * w, 1.0 - 0.62 * w];
  }

  // ---------------------------------------------------------------- the live stone
  let trailTail = 0;                 // strongest point behind the cursor's own point (still fading)
  function stoneBusy(now) {          // the stone changes only while the hover moves, grows or fades
    if (!(showMat.uniforms.hoverOn.value > 0)) return false;
    if (now - lastInputT < BUSY_AFTER_INPUT) return true;
    if (pointer.on ? 1 - torch.on > 0.002 : torch.on > 0.002) return true;   // torch fading in or out
    return trailTail > TRAIL_SETTLED;                                         // the trail behind a resting cursor
  }
  let lastT = clock(), lastHoverOn = -1, lastZoom = -1;
  function step() {
    const now = clock();
    const dt = Math.min(0.05, Math.max(0.001, now - lastT));
    lastT = now;
    if (page.update) page.update(dt, false);
    const s = showMat.uniforms;
    if (!metalIn) s.hoverOn.value = 0;                    // (Dec 16) the plain stone until the metal's maps are in
    const exiting = !!(exit && exit.t0 !== null && !exit.done);   // (either way)
    if (exiting) exitTick();
    if (s.hoverOn.value !== lastHoverOn || s.zoom.value !== lastZoom) { heroDirty = true; lastHoverOn = s.hoverOn.value; lastZoom = s.zoom.value; }
    const busy = stoneBusy(now);
    if (busy) {
      trimPath();
      const g = Math.min(1, Math.max(0, (now - touchT) / TUNE.spread));
      const grow = 0.06 + 0.94 * (1 - Math.pow(1 - g, 3));   // ease out: quick at first, settling
      pathDist[path.length - 1] = 0;                        // distance along the path from the head
      for (let i = path.length - 2; i >= 0; i--) pathDist[i] = pathDist[i + 1] + Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
      let tail = 0;
      for (let i = 0; i < path.length; i++) {
        const p = path[i];
        ptsData[i * 4] = p.x;
        ptsData[i * 4 + 1] = p.y;
        // only points on the pot count; the point under the cursor stays full, older points fade slowly
        const str = (!p.on ? 0 : i === path.length - 1 ? 1 : Math.exp(-(now - p.t) / TUNE.hold)) * pathTaper(i);
        ptsData[i * 4 + 2] = str;
        ptsData[i * 4 + 3] = p.born >= touchT ? grow : 1;
        if (i < path.length - 1 && str > tail) tail = str;
      }
      trailTail = tail;
      const u = trailMat.uniforms;
      u.count.value = path.length;
      u.riseK.value = 1 - Math.exp(-dt / TUNE.rise);
      u.fallStep.value = dt / (leaving ? TUNE.leaveFall : TUNE.fall);
      u.prev.value = rtA.texture;
      render(trailMat, rtB);
      [rtA, rtB] = [rtB, rtA];

      // torch: a critically damped spring (the hand), a small wander and a flicker (none under reduced motion)
      const w = TUNE.torchLag;
      for (let k = 0, n = Math.ceil(dt / 0.004), h = dt / n; k < n; k++) {
        torch.vx += (w * w * (pointer.x - torch.x) - 2 * w * torch.vx) * h;
        torch.vy += (w * w * (pointer.y - torch.y) - 2 * w * torch.vy) * h;
        torch.x += torch.vx * h; torch.y += torch.vy * h;
      }
      torch.on += ((pointer.on ? 1 : 0) - torch.on) * (1 - Math.exp(-dt / (pointer.on ? TUNE.torchFade : TUNE.torchFadeOut)));
      const fl = REDUCED_MOTION ? 1 : 1 + TUNE.flicker * (0.55 * noise1(now * 3.1, 1) + 0.30 * noise1(now * 7.7, 2) + 0.15 * noise1(now * 15.3, 3));
      const sx = REDUCED_MOTION ? 0 : TUNE.torchSway * noise1(now * 1.7, 4), sy = REDUCED_MOTION ? 0 : TUNE.torchSway * noise1(now * 2.3, 5);

      stats.trail++;
      s.torch.value.set(torch.x + sx, torch.y + sy, TUNE.torchHeight, torch.on * fl * s.hoverOn.value);
      s.torchColor.value.set(...torchColor(TUNE.warmth, 1 - fl));
      s.trail.value = rtA.texture;
      heroDirty = true;
    }
    let drew = false;
    if (heroDirty) {
      if (!busy) s.torch.value.w = s.torch.value.w * s.hoverOn.value;
      render(stoneMat(), heroRT);
      heroDirty = false; stats.hero++; drew = true;
      if (!firstStone) { firstStone = true; if (page.firstStone) page.firstStone(); }
    }
    if (page.draw) page.draw(drew);
    else if (drew) { render(copyMat, null); stats.comp++; }
    return busy || exiting;
  }

  // ---------------------------------------------------------------- the reveal, streamed
  // 48 Blender frames (JPEG). They are fetched after the first frame is on screen, kept as compressed
  // blobs, decoded a few frames ahead of the playhead and uploaded to the GPU just in time: only the
  // 2-3 frames around the playhead live on the GPU, and all of them go after the reveal.
  // A frame that fails counts as done (its neighbour is shown); if the reveal has not started after
  // INTRO_DEADLINE seconds it is skipped and the live stone takes over.
  const REDUCED = params.has('nointro') || REDUCED_MOTION || !!opts.hold;
  const intro = REDUCED || MANUAL || !opts.frames ? null : {
    blob: new Array(REV_N).fill(null), bmp: new Array(REV_N).fill(null), tex: new Array(REV_N).fill(null),
    st: new Array(REV_N).fill(0),     // 0 waiting, 1 fetched, 2 decoding, 3 decoded, 4 on the GPU, 5 gone, -1 failed
    src: new Array(REV_N).fill(null), leave: false,   // (src: the frames' files, kept while the reveal plays: a click in it sinks the carvings back from where they are)
    settled: 0, t0: null, ready: false, done: false, first: false, warm: false, fetching: false, shown: -1, boot: performance.now() / 1000,
  };
  const lite = !!(intro && opts.lite), skip = (i) => lite && i > 0 && i % 2 === 0;   // (phones) the frames not played
  if (lite) for (let i = 0; i < REV_N; i++) if (skip(i)) { intro.st[i] = -1; intro.settled++; }
  const frameUrl = intro ? Array.from({ length: REV_N }, (_, i) => opts.frames(i)) : [];   // (the reveal's own, whatever the window does meanwhile)
  // a frame or the wall as a bitmap: (phones) a full picture cut to CROP as it is decoded
  const bitmap = (blob, full, o) => (opts.crop && full ? createImageBitmap(blob, CROP.x, 0, CROP.w, 2176, o) : createImageBitmap(blob, o));
  const LOOKAHEAD = 4;                 // frames decoded ahead of the playhead (CPU)
  function frameTexture(bmp, flat = false) {           // (flat: about the screen's own size, no mipmaps)
    const t = new THREE.Texture(bmp);
    if (flat) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    t.flipY = false;                   // the bitmap is decoded flipped already
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;              // mipmapped as in scroll7 (without mipmaps the minified frames differ by up to 23 levels)
    return t;
  }
  function frameFailed(i) { if (intro.st[i] !== -1) { intro.st[i] = -1; intro.blob[i] = null; intro.settled++; if (P) P.done(frameUrl[i]); metalWhenFree(); } }
  // (phones, 26 Nov) the hero's own downloads (the reveal's frames, the wall's maps) on one signal: the hand-off to a linked
  // page stops what is still coming (stopDownloads) so the page's files go first; back from it, resumeDownloads
  let net = new AbortController(), netPending = 0;
  const P = opts.progress || null;                    // (Dec 3) the Home preloader's count: each download streams through it
  const netFetch = (url, o) => { netPending++; return fetch(url, { ...o, signal: net.signal }).then((r) => (P ? P.wrap(url, r) : r)).finally(() => { netPending--; }); };
  function fetchFrame(i) {
    return netFetch(frameUrl[i], { priority: 'low' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => { if (intro.done) return; intro.blob[i] = b; intro.st[i] = 1; intro.settled++; pump(); metalWhenFree(); })
      .catch(() => { if (!intro.done) frameFailed(i); });
  }
  function decodeFrame(i) {
    intro.st[i] = 2; intro.src[i] = intro.blob[i];
    bitmap(intro.blob[i], !lite && CROP.full(i), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
      .then((bmp) => {
        if (intro.done) { bmp.close(); return; }
        intro.bmp[i] = bmp; intro.blob[i] = null; intro.st[i] = 3; kick();
      })
      .catch(() => { intro.st[i] = -1; intro.blob[i] = null; });
  }
  function pump(from = Math.max(0, intro.shown)) {      // keep the next frames decoding
    if (!intro || intro.done) return;
    for (let i = from; i < Math.min(REV_N, from + LOOKAHEAD * (lite ? 2 : 1) + 1); i++) if (intro.st[i] === 1) decodeFrame(i);
  }
  function upload(i) {                                  // decoded -> GPU now (the bitmap is freed)
    if (intro.st[i] !== 3) return intro.st[i] === 4;
    const t = frameTexture(intro.bmp[i], lite && i > 0);
    renderer.initTexture(t);
    intro.bmp[i].close(); intro.bmp[i] = null;
    intro.tex[i] = t; intro.st[i] = 4;
    return true;
  }
  function dropFrame(i) {
    if (intro.tex[i]) { intro.tex[i].dispose(); intro.tex[i] = null; }
    if (intro.bmp[i]) { intro.bmp[i].close(); intro.bmp[i] = null; }
    intro.blob[i] = null;
    if (intro.st[i] !== -1) intro.st[i] = 5;
  }
  function finishIntro() {                              // hand over to the live stone (or the still image)
    if (!intro || intro.done) return;
    intro.done = true; intro.src.fill(null);
    if (P) for (let i = 0; i < REV_N; i++) if (intro.st[i] === 0) P.drop(frameUrl[i]);   // (the count waits no more for frames not played)
    loadMaps();                                            // (already asked for, unless frame 0 never came)
    metalWhenFree();
    const s = showMat.uniforms;
    s.introOn.value = 0; s.zoom.value = 1; introZoom = 1; resize();
    s.introA.value = null; s.introB.value = null;
    TUNE.torchFade = 0.4;                                  // the torch comes in softly once the cursor moves
    setTimeout(() => { for (let i = 0; i < REV_N; i++) dropFrame(i); }, 1000);   // after the swap, not in it
    if (mapsState === 'failed') fail('maps');
    else kick();
  }
  // a click while the reveal plays (introLeave): the reveal stands where it is and the exit's frames take the carvings back
  // down from there (exitTick), the page's layer (the text) over them as before
  function introLeaveTick() {
    if (exit) exitTick();
    if (!intro.first) return;                            // (nothing drawn yet: the poster shows the same bare wall)
    if (page.draw && page.overlay && page.overlay(intro.p || 0)) { render(showMat, heroRT); page.draw(true); }
    else render(showMat, null);
  }
  function introTick() {
    if (intro.leave) { introLeaveTick(); return; }
    const s = showMat.uniforms;
    const now = performance.now() / 1000;
    if (intro.t0 === null && !intro.ready && now - intro.boot > INTRO_DEADLINE) { finishIntro(); return; }   // too slow: skip it
    if (intro.st[0] === -1) { finishIntro(); return; }   // no first frame: no reveal
    if (!intro.first) { if (!upload(0)) return; intro.first = true; }   // waits for frame 0
    // (phones) turned before or in the reveal: its frames are the middle only, so it is left out, the preloader as ever; the
    // poster shows meanwhile. Measured again once the preloader's zoom is over: a page at 120% widens a phone's window
    if (wideOn) {
      if (intro.t0 === null) {
        if (intro.settled < REV_N || mapsState === 'loading') return;
        if (!intro.ready) { intro.ready = true; if (opts.onIntroReady) opts.onIntroReady(); }
        if (opts.holdStart && opts.holdStart()) return;
        if (opts.onIntroStart) opts.onIntroStart(now);
      }
      finishIntro();
      setTimeout(() => { if (window.innerWidth !== fit.vw || viewH() !== fit.vh) resize(); }, 1000);
      return;
    }
    s.introOn.value = 1;
    let t = 0;
    if (intro.settled === REV_N && mapsState !== 'loading' && intro.st[1] !== 2 && intro.st[1] !== 1) {
      if (!intro.warm) {
        if (ready && opts.metal !== false) {   // warm up the trail pass now, not at the swap
          trailMat.uniforms.prev.value = rtA.texture; trailMat.uniforms.count.value = 0;
          render(trailMat, rtB); renderer.setRenderTarget(null);
        }
        intro.warm = true;
      }
      if (intro.t0 === null && !intro.ready) { intro.ready = true; if (opts.onIntroReady) opts.onIntroReady(); }
      if (intro.t0 === null && !(opts.holdStart && opts.holdStart())) { intro.t0 = now + HOLD; if (opts.onIntroStart) opts.onIntroStart(intro.t0); }
      t = intro.t0 === null ? 0 : Math.max(0, now - intro.t0);   // (held: the first frame stands)
      if (t >= T_END) { finishIntro(); return; }       // the last frame is v7's own plaster: hand over
    }
    const x = (t / T_END) * (REV_N - 1);
    const a = !lite ? Math.floor(x) : x < 1 ? 0 : Math.floor((x - 1) / 2) * 2 + 1, b = Math.min(a + (lite && a > 0 ? 2 : 1), REV_N - 1);
    const c = lite ? b + 2 : a + 2;                      // (the one after them)
    // the frames on screen: a and b if they are ready, else the newest frame before them
    let A = -1;
    for (let i = a; i >= 0 && A < 0; i--) if (upload(i)) A = i;
    let B = b > A && upload(b) ? b : A;
    if (A < 0) A = B = 0;
    if (c < REV_N) upload(c);                    // the next one goes up a frame early
    for (let i = 0; i < REV_N; i++) if (intro.st[i] === 4 && (i < A || i > c)) dropFrame(i);   // 2-3 frames on the GPU
    intro.shown = A;
    pump(a);
    s.introA.value = intro.tex[A]; s.introB.value = intro.tex[B]; s.introMix.value = B === b && b > a ? (x - a) / (b - a) : 0;
    s.zoom.value = ZOOM0 + (1 - ZOOM0) * easeOutCubic(Math.min(t / T_END, 1));   // lands as the last carving settles
    intro.p = t / T_END;
    // the page's layer over the reveal (opts.page.overlay(p): e.g. its text coming in while the wall still appears):
    // the frame into the cached stone and the page draws over it, as after the reveal
    if (page.draw && page.overlay && page.overlay(intro.p)) { render(showMat, heroRT); page.draw(true); }
    else render(showMat, null);
  }
  function startFrames() {                              // after the first frame is on screen
    if (intro.fetching) return;
    intro.fetching = true;
    // the wall's maps first, then the frames in playing order: fetched alongside, the frames would take the line
    // from the maps and a slow link would see the live stone later than before.
    // A frame that is not needed any more (the reveal was skipped) is not fetched.
    const frames = () => {
      // (Dec 16) a slow line: the 2048 frames (a third of the bytes), so the reveal plays instead of being skipped
      if (!lite && !slowLine && lineSlow()) {
        setSlowLine(true);
        for (let i = 1; i < REV_N; i++) if (intro.st[i] === 0) { const u = opts.frames(i); if (u !== frameUrl[i]) { if (P) { P.drop(frameUrl[i]); P.expect(u, (opts.bytes && opts.bytes.frame2k) || 6e4); } frameUrl[i] = u; } }
      }
      for (let i = 1; i < REV_N; i++) if (!intro.done && !skip(i)) fetchFrame(i);
    };
    mapsAfterPoster().then(frames, frames);
  }

  // ---------------------------------------------------------------- the exit: the reveal backwards
  // For a page linked from the text (greek-hero.js: the "Fahmi" link to /about): the carvings sink back into the wall,
  // the intro played backwards over EXIT.dur from its last frame to its first, every EXIT.stride-th frame, blended
  // as in the intro. The frames come again from the browser's cache (the intro dropped them), decoded at half size
  // (fast motion: no softness shows; a quarter of the upload) a few ahead of the playhead and uploaded just in time;
  // shown through the stone pass (showMat's intro path), so the page's composite (the text) still draws over them.
  // exitPrepare() at the click (fetching starts), exitStart(onDone) when the text is nearly gone, exitCancel() on the
  // way back (the live stone at once).
  const EXIT = { dur: 0.5, back: 0.9, stride: 2, w: 2048, h: 1088, ahead: 4 };
  let exit = null;
  function exitPump(from, dir = 1) {                     // (dir -1, the way back: the frames below from)
    const lo = dir > 0 ? from : Math.max(0, from - EXIT.ahead), hi = dir > 0 ? Math.min(exit.list.length - 1, from + EXIT.ahead) : from;
    for (let k = lo; k <= hi; k++) {
      if (exit.st[k] !== 1) continue;
      exit.st[k] = 2;
      const own = exit.own;                              // (phones: its frames are the cut ones)
      bitmap(exit.blob[k], own && !lite && CROP.full(exit.list[k]), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
        resizeWidth: own ? EXIT.w * CROP.w / 4096 : EXIT.w, resizeHeight: EXIT.h, resizeQuality: 'medium' })
        .then((bm) => { if (!exit || exit.gone) { bm.close(); return; } exit.bmp[k] = bm; exit.blob[k] = null; exit.st[k] = 3; kick(); })
        .catch(() => { if (exit) exit.st[k] = -1; });
    }
  }
  function exitFetch(e, k) {
    fetch((e.own || !opts.wide ? opts.frames : opts.wide.frames)(e.list[k]), e.cached ? { cache: 'force-cache' } : undefined).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => { if (e.gone || e !== exit) return; e.blob[k] = b; e.st[k] = 1;
        if (e.dir > 0 ? k <= EXIT.ahead : k >= e.list.length - 1 - EXIT.ahead) exitPump(e.dir > 0 ? 0 : e.list.length - 1, e.dir); else kick(); })
      .catch(() => { if (!e.gone) e.st[k] = -1; });
  }
  function exitUpload(k) {
    if (exit.st[k] !== 3) return exit.st[k] === 4;
    const t = frameTexture(exit.bmp[k]); renderer.initTexture(t);
    exit.bmp[k].close(); exit.bmp[k] = null; exit.tex[k] = t; exit.st[k] = 4;
    return true;
  }
  function exitDrop(k) {
    if (exit.tex[k]) { exit.tex[k].dispose(); exit.tex[k] = null; }
    if (exit.bmp[k]) { exit.bmp[k].close(); exit.bmp[k] = null; }
    exit.blob[k] = null; if (exit.st[k] > 0) exit.st[k] = 5;
  }
  function exitTick() {                                 // in step(): the frames on the stone pass
    const s = showMat.uniforms, now = clock(), n = exit.list.length, back = exit.dir < 0;
    if (exit.t0 === null || exit.done) return;
    if (exit.t0 < 0) {                                  // waiting for its first two frames
      if (!back) { if (!(exitUpload(0) && (exitUpload(1) || exit.st[1] === -1))) { exitPump(0); return; } }
      else if (!exitUpload(n - 1)) { exitPump(n - 1, -1); return; }   // (the way back: the bare wall it left on is still there)
      exit.t0 = now;
    }
    const p = Math.min((now - exit.t0) / (back ? EXIT.back : exit.dur || EXIT.dur), 1);
    // the way back (back from the linked page, fahmi: no pop): the same frames the other way, eased, bare wall to the
    // carvings, from the first restored frame
    const x = back ? (n - 1) * (1 - (0.5 - 0.5 * Math.cos(Math.PI * p))) : p * (n - 1);
    let A = -1, a, b;
    if (!back) {
      a = Math.floor(x); b = Math.min(a + 1, n - 1);
      for (let k = a; k >= 0 && A < 0; k--) if (exitUpload(k)) A = k;
    } else {                                            // (A: the frame shown, nearest the wall's side; b: the next one on)
      a = Math.ceil(x); b = Math.max(a - 1, 0);
      for (let k = a; k < n && A < 0; k++) if (exitUpload(k)) A = k;
    }
    const B = b !== A && exitUpload(b) ? b : A;
    if (A < 0) return;
    for (let k = 0; k < n; k++) if (exit.st[k] === 4 && (back ? (k > A || k < b) : (k < A || k > b))) exitDrop(k);
    exitPump(a, back ? -1 : 1);
    s.introOn.value = 1; s.introA.value = exit.tex[A]; s.introB.value = exit.tex[B]; s.introMix.value = B === b ? Math.abs(x - a) : 0;
    heroDirty = true;
    if (back ? (x <= 0 && B === 0) : (x >= n - 1 && B === n - 1)) {
      exit.done = true; const f = exit.onDone;
      if (back) exitClear();                            // (the last frame is the live stone's own: on to it)
      if (f) f();
    }
  }
  function exitClear() {
    exit.gone = true; for (let k = 0; k < exit.list.length; k++) exitDrop(k);
    const s = showMat.uniforms; s.introOn.value = 0; s.introA.value = null; s.introB.value = null;
    exit = null; heroDirty = true; kick();
  }

  // ---------------------------------------------------------------- loop
  let loopOn = false;
  function frame() {
    stats.raf++;
    let more = true;
    if (dead) more = false;
    else if (intro && !intro.done) {
      if (page.update) page.update(Math.min(0.05, Math.max(0, clock() - lastT)), true);   // (the page's own clocks run on)
      introTick();
      lastT = clock();
      if (intro.first && !intro.fetching) requestAnimationFrame(() => setTimeout(startFrames, 0));
    } else if (ready && !asleep) {                     // (asleep: nothing drawn, nothing uploaded again)
      const busy = step();
      more = busy || (page.busy && page.busy()) || heroDirty;
    } else more = false;                                // waiting for the maps: they kick the loop
    if (more) requestAnimationFrame(frame); else loopOn = false;
  }
  function kick() { if (!loopOn && !MANUAL && !dead) { loopOn = true; lastT = clock(); requestAnimationFrame(frame); } }
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('pointermove', kick);
  window.addEventListener('resize', resize);

  function fail(reason) {
    if (dead) return;
    if (reason === 'maps' && intro && !intro.done) return;   // the reveal plays on; the still image follows it
    dead = true;
    canvas.style.display = 'none';
    if (page.fail) page.fail(reason);
  }
  canvas.addEventListener('webglcontextlost', () => { if (intro && !intro.done) finishIntro(); });   // the frames can't come back

  // ---------------------------------------------------------------- maps
  const loader = new THREE.TextureLoader();
  function load(url) {
    return new Promise((resolve, reject) => loader.load(url, (t) => {
      t.colorSpace = THREE.NoColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      resolve(t);
    }, undefined, () => reject(new Error('could not load ' + url))));
  }
  // With an intro the maps are asked for once the poster is decoded and on screen (mapsAfterPoster), at low priority, so
  // the first picture never shares the line with the maps (Dec 2: they raced it since Nov 30); the reveal waits for them
  // as before. Without an intro, now.
  const M = opts.maps;
  let mapsLoaded = null;
  function loadMaps() {
    if (!mapsLoaded) mapsLoaded = fetchMaps();
    return mapsLoaded;
  }
  // (perf, 26 Nov) the five GPU-only maps are decoded off the main thread (createImageBitmap, flipped and unconverted
  // as the <img> path's UNPACK_FLIP_Y / no colour conversion: the same texels, as the intro frames) and uploaded one per
  // frame before they are used: no 1.3 s decode-and-upload task on a phone. The mask stays an <img>: it is also read on
  // the CPU (readMask). Without createImageBitmap, the <img> path as before.
  const frame1 = () => new Promise((r) => requestAnimationFrame(() => r()));
  let afterPoster = null;
  function mapsAfterPoster() {
    if (!afterPoster) {
      const img = document.querySelector('#hero-poster img');
      afterPoster = Promise.resolve(img && img.decode ? img.decode().catch(() => {}) : null).then(frame1).then(frame1).then(loadMaps);
    }
    return afterPoster;
  }
  // (Dec 2) the surface normals (7 MB) only reach the screen through stoneGain, metalGrain, the open hole's light and the
  // dev view ?normal: all off, a flat normal (the shaders read xyz * 2 - 1) stands in and the file is not fetched
  const needNormal = () => VIEW === 4 || TUNE.stoneGain > 0 || TUNE.metalGrain > 0 || opts.holeLight > 0 || (TEST && window.__reliefK > 0);
  const flatNormal = () => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t; };
  function loadBitmap(url) {
    if (!window.createImageBitmap) return load(url);
    return netFetch(url, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error('could not load ' + url); return r.blob(); })
      .then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((bm) => {
        const t = new THREE.Texture(bm);
        t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
        return t;
      }, (err) => { throw err && err.name === 'AbortError' ? err : new Error('could not load ' + url); });
  }
  const fetchMaps = () => Promise.all([
    netFetch(M.info, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error('could not load ' + M.info); return r.json(); }),
    ...['plaster', 'normal', 'shape', 'height', 'fold'].map((k) => ((k === 'normal' && !needNormal()) || (k !== 'plaster' && opts.metal === false) || METAL.includes(k) ? flatNormal() : k === 'plaster' && cropOn() ? loadCut() : loadBitmap(M.files[k]))),
    opts.metal === false ? null : P ? P.track(M.files.mask, load(M.files.mask)) : load(M.files.mask),
  ]).then((all) => all.slice(1).reduce((q, t) => q.then(frame1).then(() => { if (!dead && t) renderer.initTexture(t); }), Promise.resolve()).then(() => all))
    .then(([info, plasterT, normalT, shapeT, heightT, foldT, maskT]) => {
    const s = showMat.uniforms;
    s.plaster.value = plasterT; s.normalMap.value = normalT; s.shapeNormal.value = shapeT; s.heightMap.value = heightT;
    s.foldMap.value = foldT; s.mask.value = maskT;
    if (maskT) readMask(maskT.image);
    s.heightMin.value = info.heightMin; s.heightScale.value = info.heightScale;
    mapsState = 'ready'; ready = true; hero.ready = true;
    { const sc = new THREE.Scene(); sc.add(new THREE.Mesh(quad.geometry, plainMat));   // compiled now, not at the burn's first frame
      if (renderer.compileAsync) renderer.compileAsync(sc, camera).catch(() => {}); else renderer.compile(sc, camera); }
    if (MANUAL) step(); else if (!intro || intro.done) kick();
    metalWhenFree();
    return hero;
  }, (err) => {
    if (err && err.name === 'AbortError') { mapsState = 'stopped'; mapsLoaded = null; return hero; }   // (stopped for a hand-off: resumeDownloads)
    console.warn('Greek hero: ' + err.message + ', showing the still image.');
    mapsState = 'failed';
    fail('maps');
    return hero;
  });
  // (Dec 16) the metal's maps (shape, height, fold: 4 MB) are only seen under the cursor, after the reveal: they come once
  // the reveal's frames are in (or at once without a reveal), outside the preloader's count; until then the hover stays off
  // (the plain stone, as at rest), then the torch fades in as ever
  const METAL = ['shape', 'height', 'fold'];
  let metalIn = opts.metal === false, metalP = null;
  function metalWhenFree() { if (!metalIn && !metalP && mapsState === 'ready' && (!intro || intro.done || intro.settled >= REV_N)) loadMetal(); }
  function loadMetal() {
    if (dead) return;
    const sig = net.signal;
    const one = (url) => fetch(url, { priority: 'low', signal: sig }).then((r) => { if (!r.ok) throw new Error('could not load ' + url); return r.blob(); })
      .then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((bm) => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; });
    metalP = Promise.all(METAL.map((k) => (window.createImageBitmap ? one(M.files[k]) : load(M.files[k]))))
      .then((ts) => ts.reduce((q, t) => q.then(frame1).then(() => { if (!dead) renderer.initTexture(t); }), Promise.resolve()).then(() => ts))
      .then(([shapeT, heightT, foldT]) => {
        if (dead) return;
        const s = showMat.uniforms;
        for (const [k, t] of [['shapeNormal', shapeT], ['heightMap', heightT], ['foldMap', foldT]]) { const old = s[k].value; s[k].value = t; if (old && old.dispose) old.dispose(); }
        metalIn = true; heroDirty = true; kick();
      }, (err) => { metalP = null; if (!(err && err.name === 'AbortError')) { metalP = Promise.resolve(); console.warn('Greek hero: ' + err.message + ', no metal under the cursor.'); } });
  }
  // a slow line: the bytes of the files in so far over the time the line was busy with them (overlaps counted once).
  // Nothing measured (all from the cache) counts as fast.
  function lineSlow() {
    if (navigator.connection && navigator.connection.saveData) return true;
    const rs = performance.getEntriesByType('resource').filter((e) => e.transferSize > 0 && e.responseEnd > e.responseStart).map((e) => [e.responseStart, e.responseEnd, e.transferSize]).sort((a, b) => a[0] - b[0]);
    let bytes = 0, busy = 0, a = -1, b = -1;
    for (const [s0, s1, n] of rs) { bytes += n; if (s0 > b) { if (b > a) busy += b - a; a = s0; b = s1; } else b = Math.max(b, s1); }
    if (b > a) busy += b - a;
    if (bytes < 4e5 || busy <= 0) return false;
    const mbps = bytes * 8 / 1e3 / busy;
    if (TEST) console.log('[hero] line', mbps.toFixed(1), 'Mbps');
    return mbps < 20;
  }
  // (phones) the wall cut to CROP, and a small copy of all of it for what is past the cut
  async function loadCut() {
    const o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    if (M.files.plasterCut) {
      const get = (u) => netFetch(u, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error('could not load ' + u); return r.blob(); });
      const [cutB, smallB] = await Promise.all([get(M.files.plasterCut), get(M.files.plasterSmall)]);
      const small = frameTexture(await createImageBitmap(smallB, o));
      renderer.initTexture(small); showMat.uniforms.plasterS.value = small;
      return frameTexture(await createImageBitmap(cutB, o));
    }
    const url = M.files.plaster;
    const blob = await netFetch(url, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error('could not load ' + url); return r.blob(); });
    const small = frameTexture(await createImageBitmap(blob, { ...o, resizeWidth: 512, resizeHeight: 272, resizeQuality: 'medium' }));
    renderer.initTexture(small); showMat.uniforms.plasterS.value = small;
    return frameTexture(await bitmap(blob, true, o));
  }
  // (phones) the window is wider than the cut: the reveal ends on the stone (introTick); the whole wall (in the browser's
  // cache) takes the cut one's place, at once for all that is drawn
  function goWide() {
    wideOn = true;
    const swap = () => loadBitmap(M.files.plaster).then((t) => {
      if (dead) return;
      renderer.initTexture(t);
      const s = showMat.uniforms, old = s.plaster.value;
      s.plaster.value = t; s.cropX.value.set(0, 1); if (old) old.dispose();
      heroDirty = true; kick();
    }, () => {});                                          // (failed: the sides stay soft)
    (opts.hold ? opts.hold.then(loadMaps) : loadMaps()).then(() => { if (ready && showMat.uniforms.cropX && showMat.uniforms.cropX.value.y < 1) swap(); });
  }
  // (after a hold) the exit's frames into the browser's cache: the reveal did not play
  async function exitAhead() {
    for (let i = REV_N - 1; i > 0; i -= EXIT.stride) { if (dead || wideOn || net.signal.aborted) return; await fetch(opts.frames(i), { priority: 'low', signal: net.signal }).then((r) => r.blob()).catch(() => {}); }
  }
  if (!intro) { if (opts.hold) opts.hold.then(loadMaps).then(exitAhead); else loadMaps(); }

  const hero = {
    renderer, canvas, uniforms: showMat.uniforms, heroTex: heroRT.texture, stats, ready: false, get loaded() { return loadMaps(); },
    get metalIn() { return metalIn; },   // (Dec 28) the metal's maps are in (tests: the stone at rest shifts by up to 4/255 when they land)
    get fit() { return fit; },
    render(material) { render(material, null); stats.comp++; },
    readStone(fx, fy) {                 // the cached stone's colour at a point of the window (0..1 from the top left)
      const sz = renderer.getDrawingBufferSize(new THREE.Vector2()), buf = new Uint8Array(4);
      renderer.readRenderTargetPixels(heroRT, Math.round(fx * sz.x), Math.round((1 - fy) * sz.y), 1, 1, buf);
      return [buf[0], buf[1], buf[2]];
    },
    clock, kick, sleep, get asleep() { return asleep; },
    // the hand-off (phones): the hero's own downloads still coming are stopped; true if any were. resumeDownloads() asks
    // again for what was stopped (the maps; the reveal's frames are only for the intro, over by then)
    stopDownloads() { const any = netPending > 0 || mapsState === 'loading'; net.abort(); return any; },
    resumeDownloads() {
      if (!net.signal.aborted) return;
      net = new AbortController();
      if (mapsState === 'stopped') { mapsState = 'loading'; loadMaps(); }
      else metalWhenFree();
    },
    // the click: fetch the frames again (from the cache), every EXIT.stride-th, last first. { cached: true } (phones): from
    // the browser's cache as they are, not asked of the server again (no revalidation round trips on a slow link)
    exitPrepare(o) {
      if (exit || !opts.frames || dead) return false;
      const list = []; for (let i = REV_N - 1; i > 0; i -= EXIT.stride) list.push(i); list.push(0);
      exit = { list, blob: list.map(() => null), bmp: list.map(() => null), tex: list.map(() => null), st: list.map(() => 0), t0: null, done: false, gone: false, onDone: null, dir: 1, cached: !!(o && o.cached), own: cropOn() };
      list.forEach((f, k) => exitFetch(exit, k));
      return true;
    },
    // the click while the reveal still plays: it stops where it is. 'sink': the frames shown so far are ready to play back
    // (exitStart), from its own files; 'bare': nothing has risen yet (the wall is bare). False: the reveal is not playing
    introLeave() {
      if (!intro || intro.done || intro.leave || dead) return false;
      intro.leave = true;
      const i0 = intro.t0 === null ? 0 : Math.max(0, intro.shown);
      if (i0 < 1 || !intro.src[0] || exit) return 'bare';
      const list = []; for (let i = i0; i > 0; i -= EXIT.stride) if (intro.src[i]) list.push(i); list.push(0);
      if (list.length < 2) return 'bare';
      exit = { list, blob: list.map((i) => intro.src[i]), bmp: list.map(() => null), tex: list.map(() => null), st: list.map(() => 1), t0: null, done: false, gone: false, onDone: null, dir: 1, cached: false, own: cropOn(),
        dur: Math.max(0.25, EXIT.dur * i0 / (REV_N - 1)) };
      exitPump(0);
      return 'sink';
    },
    // back on a page left that way: the reveal plays again from its start. False: it was not left that way
    introReturn() {
      if (!intro || !intro.leave) return false;
      if (exit) { exit.gone = true; for (let k = 0; k < exit.list.length; k++) exitDrop(k); exit = null; }
      intro.leave = false;
      if (intro.t0 !== null) {
        const s = showMat.uniforms; s.introA.value = s.introB.value = null;
        for (let i = 0; i < REV_N; i++) { if (intro.tex[i]) { intro.tex[i].dispose(); intro.tex[i] = null; } if (intro.bmp[i]) { intro.bmp[i].close(); intro.bmp[i] = null; }
          if (intro.st[i] !== -1 && intro.st[i] !== 1) { intro.blob[i] = intro.src[i]; intro.st[i] = intro.src[i] ? 1 : -1; } }
        intro.first = false; intro.shown = -1; intro.p = 0; intro.t0 = performance.now() / 1000 + HOLD;
      }
      for (let i = 1; i < REV_N; i++) if (intro.st[i] === -1 && !intro.src[i] && !skip(i)) { intro.st[i] = 0; intro.settled--; fetchFrame(i); }   // (what the click stopped)
      pump(0); kick();
      return true;
    },
    // back from the linked page (the back/forward cache: the bare wall it left on): the carvings rise again, the exit's
    // frames the other way over EXIT.back, from the first frame shown; then the live stone. False: nothing to play (the stone as it is)
    exitReturn(onDone) {
      if (!exit || !exit.done || dead) { if (exit) this.exitCancel(); return false; }
      const e = exit, n = e.list.length;
      e.done = false; e.dir = -1; e.t0 = -1; e.onDone = onDone || null;
      for (let k = n - 1; k >= 0; k--) if (e.st[k] !== 4 && e.st[k] !== 3 && e.st[k] !== 2) { e.st[k] = 0; e.blob[k] = null; exitFetch(e, k); }
      heroDirty = true; kick();
      return true;
    },
    exitStart(onDone) { if (!exit) return; exit.onDone = onDone; exit.t0 = -1; kick(); },
    exitCancel() {                      // the live stone at once
      if (!exit) return;
      exitClear();
    },
  };
  if (TEST) {                          // test hooks: stepped frames for measuring (dev and ?manual only)
    Object.assign(hero, {
      TUNE,
      tick(dt) { manualClock += dt; step(); },
      setTune(k, v) { TUNE[k] = v; const u = showMat.uniforms; if (u[k]) u[k].value = v; },
      stoneBusy: () => stoneBusy(clock()),
      intro: () => intro && { st: intro.st.slice(), t0: intro.t0, done: intro.done, shown: intro.shown },
    });
  }

  if (P) {                             // (Dec 3) every file the preloader's count waits for, weighed until its download says
    const B = opts.bytes || {};
    if (intro) for (let i = 0; i < REV_N; i++) if (!skip(i)) P.expect(opts.frames(i), (i ? B.frame : B.frame0) || 4e5);
    P.expect(M.info, B.info || 200);
    for (const k of ['plaster', 'normal', 'shape', 'height', 'fold', 'mask']) if (opts.metal === false ? k === 'plaster' : !METAL.includes(k) && (k !== 'normal' || needNormal())) {
      if (k === 'plaster' && cropOn() && M.files.plasterCut) { P.expect(M.files.plasterCut, 167e3); P.expect(M.files.plasterSmall, 8e3); }
      else P.expect(M.files[k], B[k] || 1e6);
    }
  }
  if (intro) {
    introZoom = ZOOM0; resize();
    netFetch(opts.frames(0)).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => { intro.blob[0] = b; intro.st[0] = 1; intro.settled++; decodeFrame(0); mapsAfterPoster(); })   // (the maps once the poster is on screen)
      .catch(() => { frameFailed(0); finishIntro(); });
    loopOn = true; requestAnimationFrame(frame);       // waits for frame 0 (or the deadline)
  } else resize();
  hero.introRunning = () => !!(intro && !intro.done);
  hero.introProgress = () => (intro && !intro.done ? intro.p || 0 : 1);   // the reveal's share played (1: done or none)
  return hero;
}

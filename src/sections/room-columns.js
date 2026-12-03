// Section part: the dark room's wall with its two half-buried ruined columns (scroll 11), the hero's way: ONE carved
// surface baked once by the hero pipeline (tools/make_columns_3d.py height, make_sides.py --column-model and
// --column-room, make_hero.py COLUMN=room with the room's stone recipe), cut into a left and a right half. Each half is
// 100vh tall and pinned to its own window edge; they overlap on plain wall in the middle, where the right half fades
// in (its alpha), and at 2560 x 1306 they line up pixel for pixel. A half slides outward only if its column would
// come within 32 px of the cards, and both are hidden on phones (the plain room-stone background shows there).
//
// One fixed canvas inside the room, over its CSS background and under the cards; the nav and the hero canvas sit
// above it, so the burn uncovers it. Until the nav's moment it shows the halves' flat bake (the same wall with nothing
// carved); then the columns rise out of it the hero's way: a wavy front blooms from each column (composite9's
// textRise: 0.5 s across, each pixel rising over 0.25 s) and behind it each pixel goes from the flat bake to the
// carved one. reset() puts them back silently below touchP, so the next pass rises fresh.
// The hover is the hero's own (stone.frag.glsl, trail.frag.glsl and the torch spring) with its levels for the dark
// stone: the cave env and metalGain x 0.1, glintGain 2.8; only on the columns' exposed parts. Off on touch screens and
// with reduced motion. Nothing is drawn at rest: frames run only while they rise or the hover moves or fades.
import * as THREE from 'three';
import STONE_FRAG from '../core/glsl/stone.frag.glsl?raw';
import TRAIL_FRAG from '../core/glsl/trail.frag.glsl?raw';
import VERT from '../core/glsl/hero.vert.glsl?raw';
import NOISE from '../core/glsl/burn7-noise.glsl?raw';
import { TEST, REDUCED_MOTION, heroScreens } from '../core/hero-core.js';

const DIR = '/room-v5/';
const SIDES = ['left', 'right'];
const GAP = 32, MIN_SHOW = 60;                      // px from the card grid; hidden below this much showing
const SPREAD = 0.5, RAMP = 0.25;                    // the rise: s for the front to cross a column, s per pixel
const RISE_END = SPREAD * 1.35 + 0.22 * SPREAD + RAMP + 0.05;
const POT = 0.42, REACH = 0.6;                      // the hero's brush (hero-core.js TUNE), sized to the window
// the hover's knobs: the hero's (hero-core.js TUNE), with its absolute levels scaled for the dark stone
const DARK = 0.13;                                  // (wall about 35 of 255: the hero's levels x 0.13)
export const COL_TUNE = {
  brushFull: 0.31 * POT * REACH, brushZero: 0.52 * POT * REACH, trailLength: 0.83 * POT * REACH,
  spread: 0.35, rise: 0.13, fall: 0.99, hold: 4.0, step: 0.008, edge: 0.30, breakup: 0.30,
  torchHeight: 0.15, torchLag: 16.0, torchFar: 0.62 * POT, torchFade: 0.25, torchFadeOut: 1.6,
  stoneGain: 0.0, metalGain: 3.3 * DARK, rough: 0.42, glint: 0.16, glintGain: 2.8,
  envDark: 0.08 * DARK, envLight: 0.24 * DARK, envKey: 0.22 * DARK, pewter: 0.78,
};
const MAXP = 128, BUSY_AFTER_INPUT = 3.5, TRAIL_SETTLED = 0.004;

// The room halves' pass: stone.frag.glsl with exact replacements (each must match once), so the hero's file (checked
// against scroll7 by npm test) stays as it is: the maps are the half's own, in the quad's uv; the plaster goes from the
// flat bake to the carved one with the rise, and carries the half's alpha; one aux map holds height (r), fold (g) and
// mask (b); the output is premultiplied. The metal, torch, trail and edge are the hero's lines, untouched.
function columnFrag(src) {
  let s = src;
  const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('room halves: ' + k + 'x ' + a.slice(0, 60)); s = s.replace(a, b); };
  rep('    uniform float hoverOn;\n', `    uniform float hoverOn;
    uniform float riseT;
    uniform sampler2D flatMap;
    uniform vec4 quad, front;            // the quad (CSS px: left, top, w, h); the rise's centre (x, y), reach, px scale
    uniform vec4 front2;                 // (left half: unused) the second column's front, if any
${NOISE}
    float colRise(vec2 pt, vec4 fr) {    // composite9's textRise, for a column
      vec2 d = pt - fr.xy;
      float s = fr.w;
      float r = clamp(length(d) / max(fr.z, 1.0), 0.0, 1.35);
      vec2 f = pt / s;
      vec2 w = 110.0 * vec2(bgn(f / 440.0 + vec2(12.3, 4.1)), bgn(f / 440.0 + vec2(1.7, 13.9))) * 3.2;
      float liquid = clamp(bgn((f + w) / 300.0 + vec2(5.5, 2.2)) * 3.2, -3.0, 3.0);
      float a = atan(d.y, d.x);
      float polar = (0.83 * cos(3.0 * a + 1.9) + 0.48 * cos(4.0 * a + 4.4) + 0.37 * cos(5.0 * a + 0.7)
                   + 0.40 * cos(6.0 * a + 2.8) + 0.25 * cos(7.0 * a + 5.6)) / 0.80;
      float T = max(${SPREAD.toFixed(2)} * (r + 0.22 * liquid * clamp(r * 3.0, 0.0, 1.0) + 0.10 * polar * clamp(r * 2.0, 0.0, 1.0)), 0.0);
      float u = clamp((riseT - T) / ${RAMP.toFixed(2)}, 0.0, 1.0);
      return 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
    }
`);
  rep('      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);', '      vec2 tuv = vUv, muv = vUv;\n'
    + '      vec2 pp = quad.xy + vec2(vUv.x, 1.0 - vUv.y) * quad.zw;\n'
    + '      float u = colRise(pp, front);\n'
    + '      vec4 pl = texture2D(plaster, muv);\n      vec3 flatC = texture2D(flatMap, muv).rgb;\n      /*');
  rep('      vec3 stone = toLinear(texture2D(plaster, muv).rgb);\n', '      */\n      vec3 stone = toLinear(mix(flatC, pl.rgb, u));\n');
  rep('float k = texture2D(mask, muv).r;', 'float k = texture2D(mask, muv).b * step(0.999, u);');
  rep('float fold = texture2D(foldMap, muv).r;', 'float fold = texture2D(foldMap, muv).g;');
  rep('      gl_FragColor = vec4(c, 1.0);', '      gl_FragColor = vec4(c * pl.a, pl.a);');
  return s;
}

export function createRoomColumns({ room, cards }) {
  const HOVER = !REDUCED_MOTION && !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  let renderer = null, cols = null, loading = false, failed = false;
  let on = false, riseStart = -1, risen = false, layoutDirty = true;
  const stats = { frames: 0, raf: 0 };
  const clock = () => performance.now() / 1000;
  const canvas = document.createElement('canvas');
  canvas.className = 'rc-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:0;display:none';
  room.prepend(canvas);

  // ---------------------------------------------------------------- loading (after the hero is ready)
  // Loading, kept off the intro: load() (the hero is ready) only arms it; the maps are fetched once the hero's text
  // reveal is over (window.__heroTextRevealed / 'hero:text-revealed', fired at once for reduced motion, the still image
  // and an early scroll) and the page is calm (settle()), at once if the reader scrolls toward the room, or 8 s after
  // load at the latest. They are decoded off the main thread (createImageBitmap,
  // no premultiplying or colour conversion: they are data maps, and the plaster's colour is used as stored, as before)
  // and uploaded one texture per frame; if the reader is already near the room, everything left goes up at once.
  // Until then the room's CSS stone shows (public/room-v5/wall.jpg, the same wall).
  let armed = false, started = false;
  function makeRenderer() {                             // the canvas's WebGL context: made early, apart from the maps
    if (renderer || failed) return;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: TEST });
    } catch (e) { failed = true; return; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // the shader writes display values itself
    renderer.autoClear = false;
  }
  // compile the halves' program now (the hero is ready, before its reveal): with 1x1 placeholder maps, nothing big is
  // allocated; three keeps the program, so the real material later links nothing (the link cost ~120 ms on the GPU side)
  function warm() {
    if (!renderer) return;
    const px = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); px.needsUpdate = true;
    const m = colMaterial(2 * 2400 / 3452, { plaster: px, normalMap: px, shapeNormal: px, aux: px, trail: px, flat: px }, { heightMin: 0, heightScale: 1, frameW: 1, width: 1 });
    const sc = new THREE.Scene(); sc.add(new THREE.Mesh(quadMesh.geometry, m));
    if (renderer.compileAsync) renderer.compileAsync(sc, cam).catch(() => {}); else renderer.compile(sc, cam);
  }
  // Where neither half would show (phones: the card grid leaves under MIN_SHOW px beside it; layout()'s own test),
  // nothing is made: no WebGL context, no maps. The halves' small JSON files decide it, and a resize that makes room
  // for a half (a phone turned to landscape) starts the load then. The cards' WebGL waits for the columns
  // (project-swap.js loadList): `skipped` lets it go at the moment the maps would have started loading, as before.
  let metas = null, skipped = false, skip = false;    // skip: no half shows in this window; skipped: its moment came
  const metaP = () => metas || (metas = Promise.all(SIDES.map((side) => fetch(DIR + `col-${side}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }))));
  function wouldShow(ms) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const set = cards.querySelector('.set:not([hidden])') || cards.querySelector('.set');
    if (!set || !set.children.length) return true;
    const first = set.children[0], last = set.children[set.children.length - 1];
    const gl = set.offsetLeft + first.offsetLeft, gr = set.offsetLeft + last.offsetLeft + last.offsetWidth;
    return ms.some((m, i) => {
      const w = vh * m.width / m.height, lo = m.lo, hi = m.hi;            // (as makeColumn's c.lo, c.hi)
      if (SIDES[i] === 'left') { const left = Math.min(0, gl - GAP - hi * w); return left + hi * w >= MIN_SHOW; }
      const left = Math.max(vw - w, gr + GAP - lo * w); return vw - (left + lo * w) >= MIN_SHOW;
    });
  }
  function load() {
    if (armed || failed) return;
    armed = true;
    metaP().then((ms) => {
      if (wouldShow(ms)) { arm(); return; }
      skip = true; arm();
      const re = () => {
        if (!wouldShow(ms)) return;
        removeEventListener('resize', re); skip = false; skipped = false;
        if (window.__colEarlyCtx !== false) makeRenderer();
        warm();
        if (started) { started = false; begin(); }
      };
      addEventListener('resize', re);
    }, () => { failed = true; });
  }
  function arm() {
    if (!skip) {
      if (window.__colEarlyCtx !== false) makeRenderer();
      warm();
    }
    if (TEST && window.__colAtReady === true) { begin(); return; }   // (tests: decode at hero-ready instead)
    if (window.__heroTextRevealed === true) settle();
    else window.addEventListener('hero:text-revealed', settle, { once: true });
    setTimeout(begin, Math.max(0, 8000 - performance.now()));            // the safety net: 8 s after load
    addEventListener('scroll', () => { if (nearRoom()) begin(); }, { passive: true });   // scrolled early: at once
  }
  // after the reveal, wait for a calm moment (the pointer still and no scroll for 300 ms) so the decode's frames land
  // where nobody is watching anything move; 3 s after the reveal at the latest
  function settle() {
    if (started) return;
    const t0 = performance.now(); let last = t0, timer = 0;
    const poke = () => { last = performance.now(); };
    const off = () => { removeEventListener('pointermove', poke); removeEventListener('scroll', poke); clearTimeout(timer); };
    addEventListener('pointermove', poke, { passive: true }); addEventListener('scroll', poke, { passive: true });
    const check = () => {
      const now = performance.now();
      if (started || now - last >= 300 || now - t0 >= 3000) { off(); begin(); return; }
      timer = setTimeout(check, Math.min(300 - (now - last), 3000 - (now - t0)) + 5);
    };
    timer = setTimeout(check, 305);
  }
  const nearRoom = () => window.scrollY > 0.3 * heroScreens() * window.innerHeight;   // the burn under way: the room is coming
  function begin() {
    if (started || failed) return;
    started = true;
    if (skip) { skipped = true; return; }
    if (TEST && window.__noCols) return;                 // (tests: the page without the columns)
    const mark = (k) => { if (TEST) (window.__colT = window.__colT || []).push([k, Math.round(performance.now())]); };
    mark('begin');
    makeRenderer(); if (failed) return;
    mark('renderer');
    const aniso = renderer.capabilities.getMaxAnisotropy();
    // a decoded map as a texture: fetched and decoded in a worker (a bitmap made there stays in plain memory; made on
    // the page, Chrome builds it on the GPU side and the page's frames stall meanwhile), flipped while decoding (three
    // ignores flipY for ImageBitmap), so it lands as before
    const worker = new Worker(URL.createObjectURL(new Blob([`onmessage = async (e) => {
      try { const r = await fetch(e.data.u); if (!r.ok) throw new Error(r.status);
        const bm = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        postMessage({ id: e.data.id, bm }, [bm]);
      } catch (err) { postMessage({ id: e.data.id, err: String(err) }); } };`], { type: 'text/javascript' })));
    const waiting = new Map(); let nextId = 0;
    worker.onmessage = (e) => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); if (e.data.err) w.no(new Error(e.data.err)); else w.ok(e.data.bm); };
    const bitmap = (u) => new Promise((ok, no) => { const id = nextId++; waiting.set(id, { ok, no }); worker.postMessage({ id, u: new URL(u, location.href).href }); })
      .then((bm) => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = aniso; t.needsUpdate = true; return t; });
    const one = (u) => (TEST && window.__colStop === 'json' ? Promise.reject(new Error('stop')) : bitmap(u));
    Promise.all(SIDES.map((side, i) => Promise.all([
      metaP().then((ms) => ms[i]),
      ...['', '-normal', '-shape', '-aux', '-flat'].map((x) => one(DIR + `col-${side}${x}.webp`)),
    ]).then(([meta, pl, nm, sh, aux, fl]) => (TEST && window.__colStop === 'decode' ? Promise.reject(new Error('stop')) : makeColumn(side, meta, pl, nm, sh, aux, fl)))))
      .then((list) => { mark('decoded'); upload(list, mark); }, () => { failed = true; });
  }
  function upload(list, mark = () => {}) {                               // one texture to the GPU per frame (all at once near the room)
    const queue = list.flatMap((c) => c.textures);
    const finish = () => { cols = list; layoutDirty = true; canvas.style.display = 'block'; if (on) start(); else draw(); };
    let warmed = false;
    const tick = () => {
      if (failed) return;
      if (!warmed) {                                    // the first frame compiles the halves' shader (its own frame)
        warmed = true; mark('warm'); quadMesh.material = list[0].mat;
        if (renderer.compileAsync) renderer.compileAsync(scene, cam).catch(() => {}); else renderer.compile(scene, cam);
        if (!(nearRoom() || on)) { requestAnimationFrame(tick); return; }
      }
      const n = nearRoom() || on ? queue.length : 1;
      for (let k = 0; k < n && queue.length; k++) { const t = queue.shift(); renderer.initTexture(t); if (t.image && t.image.close) t.image.close(); }
      mark('up' + queue.length);
      if (queue.length) requestAnimationFrame(tick); else { finish(); mark('first draw'); }
    };
    requestAnimationFrame(tick);
  }

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const scene = new THREE.Scene(); scene.add(quadMesh);
  const U = (v) => ({ value: v });

  function makeColumn(side, meta, pl, nm, sh, aux, fl) {
    pl.premultiplyAlpha = false;
    const FH = 2 * meta.height / meta.width;
    // the column's shape on the CPU, written at pack time (col-NAME.json): the hover's "on the column" test (the aux
    // map's mask at maskW x maskH, packed bits) and where the shaft is
    const cw = meta.maskW, ch = meta.maskH, bits = Uint8Array.from(atob(meta.mask), (ch_) => ch_.charCodeAt(0)), mask = new Uint8Array(cw * ch);
    for (let i = 0; i < mask.length; i++) mask[i] = (bits[i >> 3] >> (7 - (i & 7))) & 1;
    const shaft = meta.shaft, x0 = meta.lo * cw, x1 = meta.hi * cw - 1;
    const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    const pts = new Float32Array(MAXP * 4);
    const c = {
      side, meta, FH, mask, mw: cw, mh: ch, shaft, lo: x0 / cw, hi: (x1 + 1) / cw, textures: [pl, nm, sh, aux, fl],
      rtA: new THREE.WebGLRenderTarget(512, 1024, rtOpts), rtB: new THREE.WebGLRenderTarget(512, 1024, rtOpts), pts,
      path: [], touching: false, touchT: -1e9, torch: { x: 0, y: 0, vx: 0, vy: 0, on: 0 }, ptr: null, tail: 0,
      box: { left: 0, top: 0, w: 0, h: 0, show: false },
    };
    c.trailMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: TRAIL_FRAG, defines: { MAXP, FH: FH.toFixed(6) },
      uniforms: { prev: U(null), pts: U(pts), count: U(0), rFull: U(0), rZero: U(0), riseK: U(0), fallStep: U(0) } });
    const T = COL_TUNE;
    c.mat = colMaterial(FH, { plaster: pl, normalMap: nm, shapeNormal: sh, aux, trail: c.rtA.texture, flat: fl }, meta);
    return c;
  }
  // the halves' material; the same program for both, compiled early (warm()) so its link doesn't stall a frame later
  function colMaterial(FH, x, meta) {
    const T = COL_TUNE;
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: columnFrag(STONE_FRAG), defines: { FH: FH.toFixed(6) },
      transparent: true, premultipliedAlpha: true, depthTest: false,
      uniforms: { plaster: U(x.plaster), normalMap: U(x.normalMap), shapeNormal: U(x.shapeNormal), heightMap: U(x.aux), foldMap: U(x.aux), mask: U(x.aux), trail: U(x.trail),
        view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(0, 0, 1, 1)), zoom: U(1),
        introA: U(null), introB: U(null), introMix: U(0), introOn: U(0), heightMin: U(meta.heightMin * meta.frameW / meta.width), heightScale: U(meta.heightScale * meta.frameW / meta.width),   // (the bake's units -> the half's)
        torch: U(new THREE.Vector4(0, 0, 0, 0)), torchColor: U(new THREE.Vector3(1, 1, 1)), torchFar: U(0),
        stoneGain: U(T.stoneGain), metalGain: U(T.metalGain), rough: U(T.rough), glint: U(T.glint), glintGain: U(T.glintGain),
        envDark: U(T.envDark), envLight: U(T.envLight), envKey: U(T.envKey), edge: U(T.edge), breakup: U(T.breakup), pewter: U(T.pewter),
        metalGrain: U(0), mode: U(0), hoverOn: U(HOVER ? 1 : 0), flatMap: U(x.flat),
        riseT: U(-1), quad: U(new THREE.Vector4(0, 0, 1, 1)), front: U(new THREE.Vector4(0, 0, 1, 1)), front2: U(new THREE.Vector4(0, 0, 1, 1)) } });
  }

  // ---------------------------------------------------------------- layout
  function layout() {
    layoutDirty = false;
    const vw = window.innerWidth, vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false);
    // the card grid's sides (offsetLeft: unmoved by the swap's transforms)
    const set = cards.querySelector('.set:not([hidden])') || cards.querySelector('.set');
    const first = set.children[0], last = set.children[set.children.length - 1];
    const gl = set.offsetLeft + first.offsetLeft, gr = set.offsetLeft + last.offsetLeft + last.offsetWidth;
    for (const c of cols) {
      const h = vh, w = h * c.meta.width / c.meta.height, b = c.box;
      if (c.side === 'left') {                              // pinned to the left edge; further out only if the cards need it
        b.left = Math.min(0, gl - GAP - c.hi * w);
        b.show = b.left + c.hi * w >= MIN_SHOW;
      } else {                                              // pinned to the right edge
        b.left = Math.max(vw - w, gr + GAP - c.lo * w);
        b.show = vw - (b.left + c.lo * w) >= MIN_SHOW;
      }
      b.top = vh - h; b.w = w; b.h = h;
      b.visible = Math.max(0, Math.min(1, (Math.min(vw, b.left + c.hi * w) - Math.max(0, b.left + c.lo * w)) / ((c.hi - c.lo) * w)));
      const u = c.mat.uniforms, s = w / c.meta.width * (c.meta.frameW / 3840);   // CSS px per px of a 3840 frame
      u.quad.value.set(b.left, b.top, w, h); u.view.value.set(vw, vh);
      // the rise blooms from the column's own centre: the shaft at mid-height; it reaches the far corner
      const fx = b.left + c.shaft * w, fy = b.top + h * 0.55;
      u.front.value.set(fx, fy, Math.hypot((c.hi - c.lo) * w * 0.6, h * 0.5), s);
      const kk = vw / w;                                    // the hero's brush and torch, sized to the window
      c.trailMat.uniforms.rFull.value = COL_TUNE.brushFull * kk; c.trailMat.uniforms.rZero.value = COL_TUNE.brushZero * kk;
      c.kk = kk; u.torchFar.value = COL_TUNE.torchFar * kk;
    }
  }

  // ---------------------------------------------------------------- the hover (the hero's trail and torch, per column)
  let pointerOn = false, lastInputT = -1e9, leaving = false;
  function toCol(c, e) {
    const b = c.box;
    return { x: (e.clientX - b.left) / b.w * 2, y: (e.clientY - b.top) / b.h * c.FH };
  }
  function onMask(c, x, y) {
    const i = Math.floor(x / 2 * c.mw), j = Math.floor(y / c.FH * c.mh);
    return i >= 0 && j >= 0 && i < c.mw && j < c.mh && c.mask[j * c.mw + i] === 1;
  }
  let paused = false;                                 // a layer covers the room (the project detail): no hover
  function addPoint(e) {
    if (!cols || !risen || !on || paused) return;
    const now = clock();
    lastInputT = now; leaving = false; pointerOn = true;
    for (const c of cols) {
      if (!c.box.show) continue;
      const p = toCol(c, e);
      c.ptr = p;
      if (c.torch.on < 0.02) { c.torch.x = p.x - 1; c.torch.y = c.FH / 2 - p.y; c.torch.vx = c.torch.vy = 0; }
      const r = 0.015 * c.kk;
      let hit = onMask(c, p.x, p.y);
      for (let a = 0; a < 12 && !hit; a++) hit = onMask(c, p.x + Math.cos(a * Math.PI / 6) * r, p.y + Math.sin(a * Math.PI / 6) * r);
      if (hit && !c.touching) c.touchT = now;
      c.touching = hit;
      const last = c.path[c.path.length - 1];
      if (last && Math.hypot(p.x - last.x, p.y - last.y) < COL_TUNE.step * c.kk && c.path.length > 1 && last.on === hit) { last.x = p.x; last.y = p.y; last.t = now; }
      else c.path.push({ x: p.x, y: p.y, t: now, born: now, on: hit });
    }
    kick();
  }
  function clearPath() {
    if (!cols) return;
    for (const c of cols) { c.path.length = 0; c.touching = false; c.ptr = null; }
    pointerOn = false; leaving = true; lastInputT = clock(); kick();
  }
  if (HOVER) {
    window.addEventListener('pointermove', addPoint, { passive: true });
    window.addEventListener('pointerdown', addPoint, { passive: true });
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPath(); });
    window.addEventListener('blur', clearPath);
  }

  function stepHover(c, now, dt) {
    const T = COL_TUNE, L = T.trailLength * c.kk, P = c.path;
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
    quadMesh.material = c.trailMat; renderer.setRenderTarget(c.rtB); renderer.render(scene, cam);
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
  const hoverBusy = (now) => cols && risen && (now - lastInputT < BUSY_AFTER_INPUT
    || cols.some((c) => (c.ptr ? 1 - c.torch.on > 0.002 : c.torch.on > 0.002) || c.tail > TRAIL_SETTLED));

  // ---------------------------------------------------------------- drawing (only while something changes)
  function draw() {
    if (layoutDirty) layout();
    renderer.setRenderTarget(null);
    renderer.clear();
    for (const c of cols) {
      const b = c.box;
      if (!b.show) continue;
      renderer.setViewport(b.left, window.innerHeight - b.top - b.h, b.w, b.h);
      quadMesh.material = c.mat; renderer.render(scene, cam);
    }
    stats.frames++;
  }
  let loopOn = false, lastT = 0;
  function frame() {
    loopOn = false;
    if (!cols) return;
    stats.raf++;
    const now = clock(), dt = Math.min(0.05, Math.max(0.001, now - lastT)); lastT = now;
    let busy = false;
    if (!risen) {
      const t = now - riseStart;
      for (const c of cols) c.mat.uniforms.riseT.value = t;
      if (t >= RISE_END) { risen = true; for (const c of cols) c.mat.uniforms.riseT.value = 1e3; } else busy = true;
    }
    if (HOVER && !paused && hoverBusy(now)) {
      busy = true;
      for (const c of cols) if (c.box.show) stepHover(c, now, dt);
    }
    draw();
    if (busy) kick();
  }
  function kick() { if (!loopOn && cols) { loopOn = true; lastT = lastT || clock(); requestAnimationFrame(frame); } }

  function start() {                                    // the rise, fresh
    layoutDirty = true;
    if (REDUCED_MOTION) { risen = true; for (const c of cols) c.mat.uniforms.riseT.value = 1e3; draw(); return; }
    risen = false; riseStart = clock(); lastT = riseStart;
    for (const c of cols) c.mat.uniforms.riseT.value = 0;
    kick();
  }

  window.addEventListener('resize', () => { if (!cols) return; layoutDirty = true; draw(); });

  const api = {
    canvas, stats, tune: COL_TUNE,
    load,                                               // once the hero is ready
    show(v) {                                           // the nav's moment: rise once, then stay
      if (v === on) return;
      on = v;
      if (on && cols && riseStart < 0) start();
      else if (on && cols && !risen) { lastT = clock(); kick(); }                       // a rise that was under way goes on
      else if (on && cols) { layoutDirty = true; draw(); }
    },
    reset() {                                           // the wall covers the room again: put away, rise fresh next time
      if (riseStart < 0 && !on) return;
      on = false; risen = false; riseStart = -1; loopOn = false;
      if (cols) {
        for (const c of cols) c.mat.uniforms.riseT.value = -1;   // back to the flat wall
        clearPath();
        for (const c of cols) { c.tail = 0; c.torch.on = 0; for (const rt of [c.rtA, c.rtB]) { renderer.setRenderTarget(rt); renderer.clear(); } }
        renderer.setRenderTarget(null);
        draw();
      }
      pointerOn = false;
    },
    pause(v) {                                          // a layer covers the room: the hover stops at once (nothing runs under it)
      if (v === paused) return; paused = v;
      if (!v || !cols) return;
      for (const c of cols) { c.path.length = 0; c.touching = false; c.ptr = null; c.tail = 0; c.torch.on = 0; for (const rt of [c.rtA, c.rtB]) { renderer.setRenderTarget(rt); renderer.clear(); } }
      renderer.setRenderTarget(null);
      pointerOn = false; leaving = false; lastInputT = -1e9;
      if (risen) draw();
    },
    get state() { return { loaded: !!cols, failed, skipped, on, risen, boxes: cols ? cols.map((c) => ({ side: c.side, ...c.box })) : null }; },
  };
  if (TEST) window.__cols = api;
  return api;
}

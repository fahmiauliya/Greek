// Section part (scroll 12): the dark room's two half-buried ruined columns (scroll 11's room-columns.js, the same
// bake, maps, layout and loader), hidden in the wall until the cursor comes near. At rest the room is only its wall
// (public/room-v5/wall.jpg, the room's CSS background): this canvas draws nothing there. Near the cursor the column's
// carved relief rises out of the wall, and a moment later, closer in, the grey-metal hover comes.
//
// The reveal field: one persistent ping-pong render target at a quarter of the window's CSS size, stepped every frame
// from the cursor. Per texel it keeps
//   R (red)   the relief: target 1 within about 300 CSS px of the cursor, with a soft liquid edge (composite9's liquid
//             noise, the one the hero's reveals use); rises over 0.6 s; once the cursor has gone it holds 1.5 s, then
//             falls over 1 s (blue: the seconds since the cursor left that texel);
//   D (alpha) the nearest the cursor has come to the texel since it last was wall, as a share of the 300 px, with the
//             same liquid noise: where the front is;
//   M (green) the metal: target 1 within about 140 CSS px, and only where R is nearly 1, so it comes about 0.3 s after
//             the stone; rises over 0.3 s, fades over 0.6 s once the cursor has gone.
// The halves' pass reads the field at each pixel. The stone comes up the hero's way (composite9's textRise, as the
// stone objects and the intro text): a liquid front that spreads out from the cursor over R's 0.6 s (each pixel starts
// once R passes 0.75 x D) and behind it a short per-pixel rise, 0.15 s (a quarter of R), from the flat bake to the
// carved one. On the way down the same front closes back in toward where the cursor was.
// Where R is 0 the pass writes nothing (exactly wall.jpg); where R is 1 it writes exactly scroll 11's column. The metal
// is scroll 11's hover (the hero's stone.frag.glsl recipe and torch spring, the room's levels), with M in place of the
// trail. Frames run only while the pointer moves or the field is still changing; at rest nothing is drawn.
// Off (the plain wall) on touch screens and with reduced motion.
import * as THREE from 'three';
import STONE_FRAG from '../core/glsl/stone.frag.glsl?raw';
import VERT from '../core/glsl/hero.vert.glsl?raw';
import NOISE from '../core/glsl/burn7-noise.glsl?raw';
import { TEST, REDUCED_MOTION } from '../core/hero-core.js';
import { COL_TUNE } from './room-columns.js';

const DIR = '/room-v5/';
const SIDES = ['left', 'right'];
const GAP = 32, MIN_SHOW = 60;                      // px from the card grid; hidden below this much showing
// the reveal's knobs (CSS px, seconds)
export const REVEAL = {
  reliefR: 300, metalR: 140,                        // reach of the relief and of the metal around the cursor
  rise: 0.6, hold: 1.5, fall: 1.0,                  // the relief: up, held once the cursor has gone, down
  metalRise: 0.3, metalFade: 0.6, metalGate: 0.85,  // the metal: up, down; it needs R above metalGate
  ramp: 0.25,                                       // one pixel's rise, as a share of R (0.25 x 0.6 s = 0.15 s)
  edge: 0.3,                                        // the soft edge, as a share of the reach
  fieldScale: 4,                                    // the field's texel, CSS px
};
const BUSY_TAIL = REVEAL.hold + REVEAL.fall + 0.3;  // after the last move, the field can change this long

// composite9's liquid noise (the hero's reveals), at a point in CSS px; s: CSS px per px of a 3840 frame
const LIQUID = `
    float liquidAt(vec2 pt, float s) {
      vec2 f = pt / s;
      vec2 w = 110.0 * vec2(bgn(f / 440.0 + vec2(12.3, 4.1)), bgn(f / 440.0 + vec2(1.7, 13.9))) * 3.2;
      return clamp(bgn((f + w) / 300.0 + vec2(5.5, 2.2)) * 3.2, -3.0, 3.0);
    }
`;

// the field's step
const FIELD_FRAG = `
    uniform sampler2D prev;
    uniform vec2 view;
    uniform vec4 seg;                    // the cursor's path this frame (CSS px): from (x, y) to (z, w)
    uniform float present, dt, nscale;
    uniform vec4 reach;                  // relief reach, metal reach, soft edge, metal gate
    uniform vec4 rate;                   // rise, hold, fall, (ramp: the halves' pass)
    uniform vec2 mrate;                  // metal rise, metal fade
    varying vec2 vUv;
${NOISE}${LIQUID}
    void main() {
      vec2 p = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec4 f = texture2D(prev, vUv);
      vec2 a = seg.xy, ab = seg.zw - seg.xy;
      float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
      float d = length(p - a - ab * h);
      float L = 0.12 * liquidAt(p, nscale);
      float dn = clamp(d / reach.x + L, 0.0, 1.0);
      float tR = present * (1.0 - smoothstep(1.0 - reach.z, 1.0, d / reach.x + L));
      float tM = present * (1.0 - smoothstep(1.0 - reach.z, 1.0, d / reach.y + L));
      float R = f.r, held = f.b;
      float D = f.r < 0.001 ? 1.0 : f.a;                 // the nearest the cursor has come (shares of the reach)
      if (present > 0.5) D = min(D, dn);
      if (tR > R) { R = min(tR, R + dt / rate.x); held = 0.0; }
      else if (tR > R - 0.002) held = 0.0;
      else { held = min(held + dt, 60.0); if (held > rate.y) R = max(tR, R - dt / rate.z); }
      tM *= smoothstep(reach.w, 1.0, R);
      float M = tM > f.g ? min(tM, f.g + dt / mrate.x) : max(tM, f.g - dt / mrate.y);
      gl_FragColor = vec4(R, M, held, D);
    }
`;

// The room halves' pass: stone.frag.glsl with exact replacements (each must match once), so the hero's file stays as it
// is: the maps are the half's own, in the quad's uv; the plaster goes from the flat bake to the carved one as the field
// rises, and carries the half's alpha; one aux map holds height (r), fold (g) and mask (b); the field's M stands in for
// the trail; the output is premultiplied. The metal and torch are the hero's lines, untouched.
function columnFrag(src) {
  let s = src;
  const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error('room halves: ' + k + 'x ' + a.slice(0, 60)); s = s.replace(a, b); };
  rep('    uniform float hoverOn;\n', `    uniform float hoverOn;
    uniform sampler2D flatMap, field;
    uniform vec4 quad;                   // the quad (CSS px: left, top, w, h)
    uniform float nscale, ramp;          // CSS px per px of a 3840 frame; one pixel's rise, as a share of R
${NOISE}${LIQUID}
`);
  rep('      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);', '      vec2 tuv = vUv, muv = vUv;\n'
    + '      vec2 pp = quad.xy + vec2(vUv.x, 1.0 - vUv.y) * quad.zw;\n'
    + '      vec4 fv = texture2D(field, vec2(pp.x / view.x, 1.0 - pp.y / view.y));\n'
    + '      if (fv.r < 0.001) { gl_FragColor = vec4(0.0); return; }   // the plain wall: nothing drawn\n'
    + '      float T = clamp((1.0 - ramp) * fv.a, 0.0, 1.0 - ramp);   // the liquid front: out from the cursor\n'
    + '      float u = clamp((fv.r - T) / ramp, 0.0, 1.0);\n'
    + '      u = 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);\n'
    + '      vec4 pl = texture2D(plaster, muv);\n      vec3 flatC = texture2D(flatMap, muv).rgb;\n      /*');
  rep('      vec3 stone = toLinear(texture2D(plaster, muv).rgb);\n', '      */\n      vec3 stone = toLinear(mix(flatC, pl.rgb, u));\n');
  rep('float k = texture2D(mask, muv).r;', 'float k = texture2D(mask, muv).b * step(0.999, u);');
  rep('float t = texture2D(trail, tuv).r;', 'float t = fv.g;');
  rep('float fold = texture2D(foldMap, muv).r;', 'float fold = texture2D(foldMap, muv).g;');
  // the flat bake fades in over the wall in the first quarter of the pixel's rise (the two are the same wall), so
  // R = 0 is the wall exactly and R = 1 is scroll 11's column exactly
  rep('      gl_FragColor = vec4(c, 1.0);', '      float al = pl.a * clamp(u * 4.0, 0.0, 1.0);\n      gl_FragColor = vec4(c * al, al);');
  return s;
}

export function createRoomColumnsReveal({ room, cards, home } = {}) {
  const HOVER = !REDUCED_MOTION && !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  let renderer = null, cols = null, failed = false;
  let on = false, layoutDirty = true;
  const stats = { frames: 0, raf: 0, field: 0 };
  let simNow = null;                                  // (tests: a clock stepped by hand)
  const clock = () => (simNow !== null ? simNow : performance.now() / 1000);
  const canvas = document.createElement('canvas');
  canvas.className = 'rc-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:0;display:none';
  room.prepend(canvas);

  // ---------------------------------------------------------------- loading (after the hero is ready): scroll 11's
  // load() (the hero is ready) only arms it; the maps are fetched once the hero's text reveal is over
  // (window.__heroTextRevealed / 'hero:text-revealed') and the page is calm (settle(): the pointer still and no scroll
  // for 300 ms), at once if the reader scrolls toward the room, or 8 s after load at the latest; decoded in a worker
  // and uploaded one texture per frame. Until then (and wherever the field is 0 after) the room's CSS wall shows.
  let armed = false, started = false;
  function makeRenderer() {
    if (renderer || failed) return;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: TEST });
    } catch (e) { failed = true; return; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // the shader writes display values itself
    renderer.autoClear = false;
  }
  function warm() {                                   // compile both programs early, with 1x1 placeholder maps
    if (!renderer) return;
    const px = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); px.needsUpdate = true;
    const m = colMaterial(2 * 2400 / 3452, { plaster: px, normalMap: px, shapeNormal: px, aux: px, flat: px }, { heightMin: 0, heightScale: 1, frameW: 1, width: 1 });
    const sc = new THREE.Scene(); sc.add(new THREE.Mesh(quadMesh.geometry, m));
    const sc2 = new THREE.Scene(); sc2.add(new THREE.Mesh(quadMesh.geometry, fieldMat));
    for (const x of [sc, sc2]) { if (renderer.compileAsync) renderer.compileAsync(x, cam).catch(() => {}); else renderer.compile(x, cam); }
  }
  function load() {
    if (armed || failed) return;
    armed = true;
    if (window.__colEarlyCtx !== false) makeRenderer();
    warm();
    if (TEST && window.__colAtReady === true) { begin(); return; }   // (tests: decode at hero-ready instead)
    if (window.__heroTextRevealed === true) settle();
    else window.addEventListener('hero:text-revealed', settle, { once: true });
    setTimeout(begin, Math.max(0, 8000 - performance.now()));            // the safety net: 8 s after load
    addEventListener('scroll', () => { if (nearRoom()) begin(); }, { passive: true });   // scrolled early: at once
  }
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
  const nearRoom = () => window.scrollY > 0.3 * 3 * window.innerHeight;
  function begin() {
    if (started || failed) return;
    started = true;
    if (TEST && window.__noCols) return;
    const mark = (k) => { if (TEST) (window.__colT = window.__colT || []).push([k, Math.round(performance.now())]); };
    mark('begin');
    makeRenderer(); if (failed) return;
    mark('renderer');
    const aniso = renderer.capabilities.getMaxAnisotropy();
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
    Promise.all(SIDES.map((side) => Promise.all([
      fetch(DIR + `col-${side}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      ...['', '-normal', '-shape', '-aux', '-flat'].map((x) => one(DIR + `col-${side}${x}.webp`)),
    ]).then(([meta, pl, nm, sh, aux, fl]) => (TEST && window.__colStop === 'decode' ? Promise.reject(new Error('stop')) : makeColumn(side, meta, pl, nm, sh, aux, fl)))))
      .then((list) => { mark('decoded'); upload(list, mark); }, () => { failed = true; });
  }
  function upload(list, mark = () => {}) {
    const queue = list.flatMap((c) => c.textures);
    const finish = () => { cols = list; layoutDirty = true; canvas.style.display = 'block'; draw(); };
    let warmed = false;
    const tick = () => {
      if (failed) return;
      if (!warmed) {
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

  // ---------------------------------------------------------------- the reveal field
  const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  const field = { a: new THREE.WebGLRenderTarget(4, 4, rtOpts), b: new THREE.WebGLRenderTarget(4, 4, rtOpts), w: 0, h: 0 };
  const fieldMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FIELD_FRAG,
    uniforms: { prev: U(null), view: U(new THREE.Vector2(1, 1)), seg: U(new THREE.Vector4()), present: U(0), dt: U(0), nscale: U(1),
      reach: U(new THREE.Vector4(REVEAL.reliefR, REVEAL.metalR, REVEAL.edge, REVEAL.metalGate)),
      rate: U(new THREE.Vector4(REVEAL.rise, REVEAL.hold, REVEAL.fall, REVEAL.ramp)), mrate: U(new THREE.Vector2(REVEAL.metalRise, REVEAL.metalFade)) } });
  function clearField() {
    if (!renderer) return;
    for (const rt of [field.a, field.b]) { renderer.setRenderTarget(rt); renderer.clear(); }
    renderer.setRenderTarget(null);
  }
  function sizeField(vw, vh) {
    const w = Math.max(1, Math.ceil(vw / REVEAL.fieldScale)), h = Math.max(1, Math.ceil(vh / REVEAL.fieldScale));
    if (w === field.w && h === field.h) return;
    field.w = w; field.h = h;
    field.a.setSize(w, h); field.b.setSize(w, h);
    clearField();
  }
  function stepField(dt) {
    const u = fieldMat.uniforms;
    u.prev.value = field.a.texture; u.dt.value = dt;
    u.present.value = cur ? 1 : 0;
    if (cur) { const p = stamp || cur; u.seg.value.set(p.x, p.y, cur.x, cur.y); stamp = { x: cur.x, y: cur.y }; }
    quadMesh.material = fieldMat; renderer.setRenderTarget(field.b); renderer.render(scene, cam);
    [field.a, field.b] = [field.b, field.a];
    for (const c of cols) c.mat.uniforms.field.value = field.a.texture;
    stats.field++;
  }

  function makeColumn(side, meta, pl, nm, sh, aux, fl) {
    pl.premultiplyAlpha = false;
    const FH = 2 * meta.height / meta.width;
    const c = {
      side, meta, FH, shaft: meta.shaft, textures: [pl, nm, sh, aux, fl],
      torch: { x: 0, y: 0, vx: 0, vy: 0, on: 0 }, ptr: null,
      box: { left: 0, top: 0, w: 0, h: 0, show: false },
    };
    const x0 = meta.lo * meta.maskW, x1 = meta.hi * meta.maskW - 1;
    c.lo = x0 / meta.maskW; c.hi = (x1 + 1) / meta.maskW;
    c.mat = colMaterial(FH, { plaster: pl, normalMap: nm, shapeNormal: sh, aux, flat: fl }, meta);
    return c;
  }
  function colMaterial(FH, x, meta) {
    const T = COL_TUNE;
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: columnFrag(STONE_FRAG), defines: { FH: FH.toFixed(6) },
      transparent: true, premultipliedAlpha: true, depthTest: false,
      uniforms: { plaster: U(x.plaster), normalMap: U(x.normalMap), shapeNormal: U(x.shapeNormal), heightMap: U(x.aux), foldMap: U(x.aux), mask: U(x.aux), trail: U(null),
        view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(0, 0, 1, 1)), zoom: U(1),
        introA: U(null), introB: U(null), introMix: U(0), introOn: U(0), heightMin: U(meta.heightMin * meta.frameW / meta.width), heightScale: U(meta.heightScale * meta.frameW / meta.width),
        torch: U(new THREE.Vector4(0, 0, 0, 0)), torchColor: U(new THREE.Vector3(1, 1, 1)), torchFar: U(0),
        stoneGain: U(T.stoneGain), metalGain: U(T.metalGain), rough: U(T.rough), glint: U(T.glint), glintGain: U(T.glintGain),
        envDark: U(T.envDark), envLight: U(T.envLight), envKey: U(T.envKey), edge: U(T.edge), breakup: U(T.breakup), pewter: U(T.pewter),
        metalGrain: U(0), mode: U(0), hoverOn: U(HOVER ? 1 : 0), flatMap: U(x.flat),
        field: U(field.a.texture), quad: U(new THREE.Vector4(0, 0, 1, 1)), nscale: U(1), ramp: U(REVEAL.ramp) } });
  }

  // ---------------------------------------------------------------- layout (scroll 11's)
  function layout() {
    layoutDirty = false;
    const vw = window.innerWidth, vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false);
    sizeField(vw, vh);
    const set = cards.querySelector('.set:not([hidden])') || cards.querySelector('.set');
    const first = set.children[0], last = set.children[set.children.length - 1];
    const gl = set.offsetLeft + first.offsetLeft, gr = set.offsetLeft + last.offsetLeft + last.offsetWidth;
    // (the strip on top, home(): the columns stay at their edges, hidden on phones as with the grid there; room-columns.js)
    const atHome = !!(home && home());
    for (const c of cols) {
      const h = vh, w = h * c.meta.width / c.meta.height, b = c.box;
      if (c.side === 'left') {
        b.left = atHome ? 0 : Math.min(0, gl - GAP - c.hi * w);
        b.show = b.left + c.hi * w >= MIN_SHOW && !(atHome && vw < 700);
      } else {
        b.left = atHome ? vw - w : Math.max(vw - w, gr + GAP - c.lo * w);
        b.show = vw - (b.left + c.lo * w) >= MIN_SHOW && !(atHome && vw < 700);
      }
      b.top = vh - h; b.w = w; b.h = h;
      b.visible = Math.max(0, Math.min(1, (Math.min(vw, b.left + c.hi * w) - Math.max(0, b.left + c.lo * w)) / ((c.hi - c.lo) * w)));
      const u = c.mat.uniforms, s = w / c.meta.width * (c.meta.frameW / 3840);   // CSS px per px of a 3840 frame
      u.quad.value.set(b.left, b.top, w, h); u.view.value.set(vw, vh); u.nscale.value = s;
      fieldMat.uniforms.nscale.value = s; fieldMat.uniforms.view.value.set(vw, vh);
      const kk = vw / w;
      c.kk = kk; u.torchFar.value = COL_TUNE.torchFar * kk;
    }
  }

  // ---------------------------------------------------------------- the pointer
  let cur = null, stamp = null, lastMoveT = -1e9, paused = false;
  function addPoint(e) {
    if (!cols || !on || paused) return;
    lastMoveT = clock();
    cur = { x: e.clientX, y: e.clientY };
    for (const c of cols) {
      const b = c.box, p = { x: (e.clientX - b.left) / b.w * 2, y: (e.clientY - b.top) / b.h * c.FH };
      if (c.torch.on < 0.02) { c.torch.x = p.x - 1; c.torch.y = c.FH / 2 - p.y; c.torch.vx = c.torch.vy = 0; }
      c.ptr = p;
    }
    kick();
  }
  function clearPointer() {
    cur = null; stamp = null;
    if (cols) for (const c of cols) c.ptr = null;
    lastMoveT = clock(); kick();
  }
  if (HOVER) {
    window.addEventListener('pointermove', addPoint, { passive: true });
    window.addEventListener('pointerdown', addPoint, { passive: true });
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) clearPointer(); });
    window.addEventListener('blur', clearPointer);
  }
  function stepTorch(c, dt) {                         // scroll 11's torch spring, for the metal's light
    const T = COL_TUNE, tc = c.torch, px = c.ptr ? c.ptr.x - 1 : tc.x, py = c.ptr ? c.FH / 2 - c.ptr.y : tc.y, w = T.torchLag;
    for (let s = 0, n = Math.ceil(dt / 0.004), h = dt / n; s < n; s++) {
      tc.vx += (w * w * (px - tc.x) - 2 * w * tc.vx) * h; tc.vy += (w * w * (py - tc.y) - 2 * w * tc.vy) * h;
      tc.x += tc.vx * h; tc.y += tc.vy * h;
    }
    tc.on += ((c.ptr ? 1 : 0) - tc.on) * (1 - Math.exp(-dt / (c.ptr ? T.torchFade : T.torchFadeOut)));
    c.mat.uniforms.torch.value.set(tc.x, tc.y, T.torchHeight * c.kk, tc.on);
  }
  // the field can still change for BUSY_TAIL after the last move (hold + fall); the torch settles meanwhile
  const busy = (now) => cols && on && !paused && (now - lastMoveT < BUSY_TAIL
    || cols.some((c) => (c.ptr ? 1 - c.torch.on > 0.002 : c.torch.on > 0.002) || Math.hypot(c.torch.vx, c.torch.vy) > 1e-3));

  // ---------------------------------------------------------------- drawing (only while something changes)
  function draw() {
    if (layoutDirty) layout();
    renderer.setRenderTarget(null);
    renderer.clear();
    if (on) for (const c of cols) {
      const b = c.box;
      if (!b.show) continue;
      renderer.setViewport(b.left, window.innerHeight - b.top - b.h, b.w, b.h);
      quadMesh.material = c.mat; renderer.render(scene, cam);
    }
    stats.frames++;
  }
  let loopOn = false, lastT = 0;
  function step(now) {
    const dt = Math.min(0.05, Math.max(0.001, now - lastT)); lastT = now;
    if (layoutDirty) layout();
    const b = busy(now);
    if (b) { stepField(dt); for (const c of cols) if (c.box.show) stepTorch(c, dt); }
    draw();
    return b;
  }
  function frame() {
    loopOn = false;
    if (!cols || simNow !== null) return;
    stats.raf++;
    if (step(clock())) kick();
  }
  function kick() { if (!loopOn && cols && simNow === null) { loopOn = true; lastT = lastT || clock(); requestAnimationFrame(frame); } }

  window.addEventListener('resize', () => { if (!cols) return; layoutDirty = true; draw(); });

  const api = {
    canvas, stats, tune: COL_TUNE, reveal: REVEAL,
    load,
    show(v) {                                           // the nav's moment: the room is live from here
      if (v === on) return;
      on = v;
      if (cols) { layoutDirty = true; draw(); }
    },
    reset() {                                           // the wall covers the room again: everything back to the wall
      if (!on && !cur) return;
      on = false; loopOn = false; cur = null; stamp = null; lastMoveT = -1e9;
      if (cols) {
        for (const c of cols) { c.ptr = null; c.torch.on = 0; c.torch.vx = c.torch.vy = 0; }
        clearField(); draw();
      }
    },
    relayout() { layoutDirty = true; if (cols) draw(); },   // (the layout's inputs changed: the strip came up; the field is in
                                                        // window px, so it needs nothing)
    pause(v) { if (v === paused) return; paused = v; if (v) clearPointer(); },
    get state() { return { loaded: !!cols, failed, on, risen: on, boxes: cols ? cols.map((c) => ({ side: c.side, ...c.box })) : null, loop: loopOn }; },
  };
  if (TEST) {
    // a clock stepped by hand: manual(true) stops the frames; advance(s) runs s seconds of 60 fps frames at once
    api.manual = (v) => { simNow = v ? performance.now() / 1000 : null; lastT = clock(); loopOn = false; if (!v) kick(); };
    api.advance = (sec) => { for (let k = 0, n = Math.round(sec * 60); k < n; k++) { simNow += 1 / 60; step(simNow); } };
    api.readField = () => {                             // the field's max R and M (tests)
      const w = field.w, h = field.h, buf = new Uint16Array(w * h * 4);
      renderer.readRenderTargetPixels(field.a, 0, 0, w, h, buf);
      let r = 0, m = 0; const f = THREE.DataUtils.fromHalfFloat;
      for (let i = 0; i < buf.length; i += 4) { r = Math.max(r, f(buf[i])); m = Math.max(m, f(buf[i + 1])); }
      return { r, m };
    };
    window.__cols = api;
  }
  return api;
}

// (Dec 2 10:11 WIB, fahmi, rec 10.06.45, Immersive Garden's home: "I want make the hovering automation like random shape
// not just circle like our CTA section"): the wanderer's brush is torn and uneven (a slow noise fixed on the stone breaks
// its reach; it swells and thins along the way), the carving's tall parts lead its edge (balloon-common.glsl), and it
// wanders in longer, curving strokes at the same pace. The cursor's own brush is unchanged.
// (Dec 2 00:06 WIB) .cta-bg is pinned to the screen (project-cta.js #pcta.pin): sizes and the cursor come from bg, not the
// section; after the section leaves the window the wall still finishes its fade, and bg is hidden whenever the wall is out
// (a pinned canvas must never keep a lit frame over the page).
// Section part: the contact section's column on the home page (behind project-cta.js's text, in its .cta-bg): round 9
// of the balloon column (fahmi Dec 1 17:45 WIB: "that result are good"), moved here from the test page
// archive/src/cta-balloon9 on his word (Dec 1 21:42 WIB: "go update the CTA to the code"). Its maps: public/cta-column/.
// The story column before it (cta-wall.js, public/cta-wall/) is kept, unused. The test rounds' notes follow.
// archive/cta-balloon9.html (dev only, never built): round 9 of the contact section's balloon column. Round 9 (fahmi Dec 1
// 17:30, rec 17.28.45: "remove the wall textture that you create with code and make it just implement it at code"): the
// wall is the room's own stone again (as rounds 1-5, nothing generated on it); the risen carving is that stone, lit as round 8.
// Round 8 (fahmi Dec 1
// 17:04, rec 16.58.56 "the object is still grey", his pick "Same dark stone as the wall"): the risen carving is the wall's own
// dark stone, shown only by light and shadow (formK: stronger modelling once crisp; swellDim: the soft swelling stays dim).
// Round 7 (fahmi Dec 1
// 16:16, rec 16.16.31: "are you working at the 3d file? the result looks not natural"): the stone re-baked at the hero's own
// settings (tmp/cta-balloon-3011/bake7), its fine detail lit the hero's way (make_hero.py's Blender light), the big forms in
// the room's low light; the colour with the hero's white-stone tint. Round 6 (fahmi
// Dec 1 15:29, rec 15.25.32 on round 5: "that so good result, now lets make this quality more bigger"): one surface for the
// wall and the carving (no grey haze while it swells), the hero's stone detail made the hero's way (tools/stone.py on the
// pillar's own carving, plus cracks, broken corners, pits, broad unevenness: tmp/cta-balloon-3011/bake6), raised grey ~#58595a.
// Round 5 of the contact section's balloon column (round 3: fahmi Nov 30 19:11,
// rec 19.09.44: "the result are awesome but why the color is like that grey and using light at the cursor, and make
// the bg still running during hovering ... so it will very dinamic"; 19:13: "walls own dark stone but little bit grey
// color like home page but must strong for this CTA"). Round 4 (19:26, rec 19.25.21): "need more black", and nothing faint
// at rest. Round 5 (19:30, rec 19.26.35, his hero's Achilles medallion): "make the pillar having that detail on some
// place, to achieve our style greek design": the scenes' tablets carry pieces of the hero's own carving (scenes.py).
// cta-balloon.html .. cta-balloon8.html are kept, to compare.
// - The carving is the live column's own design, rebuilt crisp: the two mouldings modelled in Blender (egg-and-dart in
//   shells over a bead-and-reel; the running key) baked at 5 samples a texel, the flutes and the scenes' tablets
//   computed exactly in the shader (balloon-common.glsl); 2/3 the live size (round 2), the column filling the window.
// - At rest the column is the flat wall (the room's stone). Under a small soft spot (the cursor's, or the hidden
//   wanderer's) the carving swells out as a soft blurred shape and sharpens as it comes fully out; about a second after
//   the spot has gone it softens and sinks back flat. No fades.
// - Round 3: the risen carving is the wall's own stone, lit only by the room's fixed light with its real shadows, turned
//   a strong grey (like the home page's stone) as it comes out; no light follows the cursor.
// - Round 3: the column keeps turning all the time, under the cursor too; what is out turns away with the stone.
// - The trail lives ON the column (tile space). Reduced motion: the carving out, still.
// Dec 1 22:34 WIB (fahmi, rec 22.19.37, Immersive Garden's footer: "when it come the content first appear and then the bg
// fading but use our approach like fading have several place"): the column no longer rises from the bottom with the
// scroll. The section arrives on black (project-swap.js dims the room), its content comes in (project-cta.js), and then
// it sends 'cta:wall' (1): the wall comes in at several places at once (balloon.frag.glsl wallAppear: five soft areas
// growing until they join; 23:14 "not smooth": no noise) over BG.inS; 'cta:wall' (-1) fades it out plainly over BG.outS.
// Out of view it is put away at once, so the next arrival plays fresh.
import * as THREE from 'three';
import COMMON from '../core/glsl/balloon-common.glsl?raw';
import VERT0 from '../core/glsl/balloon.vert.glsl?raw';
import FRAG0 from '../core/glsl/balloon.frag.glsl?raw';
import TRAIL from '../core/glsl/balloon-trail.frag.glsl?raw';
import { REDUCED_MOTION, heroScreens } from '../core/hero-core.js';

const VERT = COMMON + '\n' + VERT0, FRAG = COMMON + '\n' + FRAG0;
const DIR = '/cta-column/';
const WALL = '/cta-column/wall.webp';            // the room's stone (public/room-v5/wall.jpg at half size)
const TAU = Math.PI * 2;
export const COL = {
  speed: [18, 28], refWidth: 1800,                   // CSS px/s on an 1800-wide window (round, up): half the live 36/56
  camD: 12.0, edgeAngle: 65, portrait: 1.4,          // as the live column: camera distance (radii), the angle at the window's edges
  light: [-0.6, 0.64, 0.24], vslope: 1.5556,         // the fixed light (13:13: a little lower, longer shadows); texels up per texel round
  dprMax: 1.5, smallBelow: 1100,
};
export const UNC = {
  depthK: 1.25, hTop: 42,                            // the carving's depth (x its height over the band's field, texels); its tallest
  softC: 2.0, shAmt: 0.9, cavK: 0.06, formLift: 0.65, // the light's modelling; the shadows; the hollows' shade; the risen forms' light
  shadow: 2048, shadowSmall: 1024, shadowR: 9,       // the shadow map; its softness (shadow texels)
  gridS: 6, gridSSmall: 12, hStep: 0.5, hStepSmall: 1.0, // texels between the mesh's vertices (2/3 carving: as many on screen); between the slope's samples
  rFull: 0.06, rZero: 0.13,                          // a brush: full inside, none outside (x the window's width; ref spot ~0.2 W across, soft edge)
  holdS: 0.8, fadeS: 0.5, wUp: 6.0, wDown: 5.0,     // s: full for holdS - fadeS after a brush leaves, then back (ref: a trail gone in ~1 s); the springs
  dust: [0.5, 0.5, 0.5], dustPhone: [0.62, 0.62, 0.62],   // (Dec 4: phones a little lighter, it read as black on a small screen)
  dustBlack: [0.35, 0.35, 0.35],   // (round 9 = round 4/5: the room's stone, half as bright / near black)
  // round 9: wallC, greyC, wallRake gone (the wall is the room's stone). round 8: greyC = wallC (his pick: the carving is the wall's own dark stone); formK, swellDim: see the frag.
  // round 7: the wall's colour (as round 5's), the risen carving's grey (fahmi: "#555658 but little bit grey", with the
  // hero's white-stone tint: stone.colour(.., WHITE 1)), the bake's tone (1 = as baked, the hero's) and fine slope, how much
  // of the wall's unevenness the room's low light shows, the hero's light for the detail (make_hero.py: sun, FILL, KEY / pi),
  // where the grey comes in (k; the raised carving a little first: edge x breakup), on the dark / black room
  look: { formK: 4.5, swellDim: 0.7, toneK: 1.0, detK: 1.0, heroSun: [-0.55, 0.62, 1.6], heroFill: 0.59, heroKey: 0.42, gateA: 0.55, gateB: 0.9, edge: 0.30, breakup: 0.30 },
  lookBlack: { formK: 4.5, swellDim: 0.7, toneK: 1.0, detK: 1.0, heroSun: [-0.55, 0.62, 1.6], heroFill: 0.59, heroKey: 0.42, gateA: 0.55, gateB: 0.9, edge: 0.30, breakup: 0.30 },
  wander: { speed: 0.13, turn: 1.5, margin: [0.1, 0.16], minLeg: 0.4, wob: 1.1 },  // the hidden wanderer: x window width /s; rad/s; where it may go; its legs (x width); its curving (rad/s)
  // (Dec 2) the wanderer's brush: its reach where the stone's noise is low / high (x rFull, rZero), the noise's cell (x
  // rZero), how far the edge is pushed about (x rZero); its width along the way (between w, a new one every wS s); how far
  // the carving's height leads its reveal (0 = a plain soft spot, at most 1); its swell's spring (wUp: the cursor's)
  // (10:32, rec 10.30.04 "need more smooth": lo .3 -> .5 and warp .7 -> .5 (fewer tiny loose bits), lead .8 on a smooth
  // curve (balloon-common.glsl) -> .6, and its own slower swell wUp 4: a piece comes out in ~0.7 s (tall) to ~0.9 s (low)
  // where the cursor's takes ~0.3 s, as the ref's; peak pace 1.9/s vs the first try's 3.8, its jolts gone)
  shape: { lo: 0.5, hi: 1.55, cell: 1.0, warp: 0.5, w: [0.6, 1.4], wS: [0.7, 1.8], lead: 0.6, wUp: 4.0 },
};
export const BG = { inS: 1.6, outS: 0.4, inPhone: 0.8 };   // (Dec 4) phones: in over 0.8 s, with the text          // s in (the areas spreading); s out (one plain fade)
const QVERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0); }`;
const mod = (a, n) => ((a % n) + n) % n;

export function createBalloonWall({ section, bg, black = false, sleep = false }) {
  const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const MOVE = !REDUCED_MOTION;
  let renderer = null, scene = null, cam = null, uniforms = null, mesh = null, depthMesh = null;
  let depthScene = null, shadowCam = null, shadowRT = null, gridKey = '', grid = { offU: 0, offV: 0, s: 4, nu: 1 };
  let rtA = null, rtB = null, trailMat = null, trailScene = null, quadCam = null;
  let loading = false, loaded = false, inView = false, raf = 0, last = 0, small = false;
  let turn = 0, vAbs = 0, paused = false;
  let bgU = MOVE ? 0 : 1, bgK = 1, bgDir = 0, vigA = -1;   // the wall's appear: spread, fade (reduced motion: there at once)
  let shownBg = null;
  const vig = () => {
    const a = Math.round(bgU * bgU * bgK * 1000) / 1000; if (a !== vigA) { vigA = a; bg.style.setProperty('--wall-a', a); }
    const v = bgU > 0 || bgDir > 0; if (v !== shownBg) { shownBg = v; bg.style.visibility = v ? '' : 'hidden'; }   // (out = hidden)
  };   // (project-cta.js's vignette, with the wall)
  vig();
  let W = 8192, H = 1152, rT = W / TAU, scaleS = 1, camF = 1, pxT = 1;
  const stats = { frames: 0, ms: 0 };
  const ptr = { cx: 0, cy: 0, on: false, touch: false, first: true, last: null };
  const ghost = { x: 0, y: 0, hx: 1, hy: 0, tx: 0, ty: 0, init: false, last: null, off: false, t: 0, ph: [0, 0], w: 1, wT: 1, wN: 0 };
  const onMove = (e) => { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.on = true; ptr.touch = e.pointerType !== 'mouse'; if (inView) wake(); };
  const onOff = () => { ptr.on = false; };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') onOff(); });
  addEventListener('pointercancel', onOff);
  addEventListener('pointerout', (e) => { if (!e.relatedTarget) onOff(); });
  addEventListener('blur', onOff);

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  bg.appendChild(canvas);
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 2000 }) : (f) => setTimeout(f, 50);
  const idleP = () => new Promise((r) => idle(r));
  const riseK = () => { const vh = window.innerHeight; return Math.min(Math.max((vh - section.getBoundingClientRect().top) / vh, 0), 1); };
  // the email (as cta-wall.js): a faint outline across it, the fill following, from riseK 0.45 to 0.95
  const mail = section.querySelector('.cta-mail');
  let mailR = -1;
  function mailReveal() {
    if (!mail) return;
    const r = REDUCED_MOTION ? 1 : Math.min(Math.max((riseK() - 0.45) / 0.5, 0), 1);
    if (r === mailR) return; mailR = r;
    const st = mail.style;
    if (r >= 1) { st.transition = st.color = st.webkitTextStroke = st.backgroundImage = st.webkitBackgroundClip = st.backgroundClip = st.webkitMaskImage = st.maskImage = ''; return; }
    const S = 14, L = 45, g = r * (100 + S + L), o = g, f = g - L;
    st.transition = 'none'; st.color = 'transparent'; st.webkitTextStroke = '0.6px rgba(232, 228, 222, 0.5)';
    st.backgroundImage = `linear-gradient(90deg, rgba(232, 228, 222, 0.86) ${f - S}%, rgba(232, 228, 222, 0) ${f}%)`;
    st.webkitBackgroundClip = st.backgroundClip = 'text';
    st.webkitMaskImage = st.maskImage = `linear-gradient(90deg, #000 ${o - S}%, transparent ${o}%)`;
  }
  if (mail) { addEventListener('scroll', mailReveal, { passive: true }); addEventListener('resize', mailReveal); mailReveal(); }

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
  // a moulding cell: float16 pairs (R sharp, G blurred), gzipped; filtered, wrapping along the band
  async function cellTex(url, w, h) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' ' + r.status);
    const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const src = new Uint16Array(buf), t = new THREE.DataTexture(src, w, h, THREE.RGFormat, THREE.HalfFloatType);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.mipmaps = await cellMips(src, w, h);                // (read at the level as fine as the screen's pixels: no sparkle on fine edges)
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false; t.flipY = false; t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
  }
  // a cell's smaller levels (each texel the mean of the ones it covers; round the band it wraps, across it clamps)
  // (Dec 3, phones: one 0.4 s freeze as the section loaded) on phones made in slices of SLICE ms, the page moving between them
  const SLICE = 5;
  async function cellMips(src, w, h) {
    let t0 = performance.now();
    const rest = FINE ? null : () => (performance.now() - t0 < SLICE ? null : new Promise((r) => setTimeout(r, 4)).then(() => { t0 = performance.now(); }));
    const H2F = THREE.DataUtils.fromHalfFloat, F2H = THREE.DataUtils.toHalfFloat, levels = [{ data: src, width: w, height: h }];
    let cur, cw = w, ch = h;
    if (!rest) cur = Float32Array.from(src, H2F);
    else { cur = new Float32Array(src.length); for (let i = 0; i < src.length; i++) { cur[i] = H2F(src[i]); if ((i & 8191) === 8191) { const p = rest(); if (p) await p; } } }
    while (cw > 1 || ch > 1) {
      const nw = Math.max(1, cw >> 1), nh = Math.max(1, ch >> 1), sx = cw / nw, sy = ch / nh;
      const nf = new Float32Array(nw * nh * 2), nd = new Uint16Array(nw * nh * 2);
      for (let y = 0; y < nh; y++) {
        const y0 = Math.floor(y * sy), y1 = Math.min(Math.ceil((y + 1) * sy), ch);
        for (let x = 0; x < nw; x++) {
          const x0 = Math.floor(x * sx), x1 = Math.ceil((x + 1) * sx);
          let r = 0, g = 0, n = 0;
          for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * cw + (xx % cw)) * 2; r += cur[i]; g += cur[i + 1]; n++; }
          const o = (y * nw + x) * 2; nf[o] = r / n; nf[o + 1] = g / n; nd[o] = F2H(r / n); nd[o + 1] = F2H(g / n);
        }
        if (rest) { const p = rest(); if (p) await p; }
      }
      levels.push({ data: nd, width: nw, height: nh });
      cur = nf; cw = nw; ch = nh;
    }
    return levels;
  }
  function gridGeo(nu, nv) {
    const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
    let p = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos[p++] = i; pos[p++] = j; pos[p++] = 0; }
    const idx = new Uint32Array(nu * nv * 6);
    let q = 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return g;
  }

  async function load() {
    if (loading || loaded) return;
    loading = true;
    try {
      const [m, bk] = await Promise.all(['balloon.json', 'bake.json'].map((f) => fetch(DIR + f).then((r) => r.json())));
      [W, H] = m.tile; rT = W / TAU;
      // (the maps first; phones: the drawing itself once the section is a screen away, or the room has been still 1 s)
      const maps = Promise.all([cellTex(DIR + 'egg.f16z', ...m.egg), cellTex(DIR + 'mea.f16z', ...m.mea), bitmapTex(WALL, true), FINE ? scenesTex(m) : flatTex([0, 0], THREE.RGFormat, THREE.HalfFloatType, Uint16Array), FINE ? carveTex() : flatTex([128, 128, 128, 255], THREE.RGBAFormat, THREE.UnsignedByteType, Uint8Array)]);
      const [eggMap, meaMap, wallMap, sceneMap, carveMap] = await maps;
      if (!FINE) await gpuGate();
      renderer = new THREE.WebGLRenderer({ canvas, antialias: FINE, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      const dev = bg.clientWidth * Math.min(window.devicePixelRatio || 1, COL.dprMax);
      small = dev < COL.smallBelow || !FINE;
   // (carve-m: phones, 6144 wide, about a texel a screen pixel)
      eggMap.wrapT = meaMap.wrapT = THREE.ClampToEdgeWrapping;
      wallMap.wrapT = THREE.MirroredRepeatWrapping;   // (the room's stone tiles across; up and down it mirrors, no seam)
      grid.s = small ? UNC.gridSSmall : UNC.gridS;
      const SM = small ? UNC.shadowSmall : UNC.shadow;
      shadowRT = new THREE.WebGLRenderTarget(SM, SM, { depthBuffer: true, depthTexture: new THREE.DepthTexture(SM, SM), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
      uniforms = {
        eggMap: { value: eggMap }, meaMap: { value: meaMap }, sceneMap: { value: sceneMap }, sceneN: { value: new THREE.Vector3(m.sc[2], m.sc[0], m.sc[1]) }, sceneLod: { value: 0 }, trailMap: { value: null }, wallMap: { value: wallMap }, carveMap: { value: carveMap }, brkMax: { value: bk.brkMax }, slopeK: { value: new THREE.Vector2(...bk.slope) }, shadowMap: { value: shadowRT.depthTexture },
        tile: { value: new THREE.Vector2(W, H) }, phi: { value: 0 }, vAbs: { value: 0 },
        depthK: { value: UNC.depthK }, kMin: { value: REDUCED_MOTION ? 1 : 0 }, cellLod: { value: 0 },
        grid0: { value: new THREE.Vector2() }, gridS: { value: grid.s },
        wallK: { value: new THREE.Vector2(1e-3, 1e-3) }, view: { value: new THREE.Vector2(1, 1) }, dpr: { value: 1 }, riseK: { value: 1 },
        bgU: { value: bgU }, bgK: { value: bgK },
        softC: { value: UNC.softC }, shAmt: { value: UNC.shAmt }, cavK: { value: UNC.cavK },
        shadowR: { value: UNC.shadowR }, formLift: { value: UNC.formLift }, shadowTexel: { value: 1 / SM }, shBias: { value: 0.0005 }, nOff: { value: 0.003 }, hStep: { value: small ? UNC.hStepSmall : UNC.hStep },
        lightDir: { value: new THREE.Vector3(...COL.light).normalize() }, lightVP: { value: new THREE.Matrix4() },
        dustTone: { value: new THREE.Vector3(...(black ? UNC.dustBlack : FINE ? UNC.dust : UNC.dustPhone)) },
        counts: { value: new THREE.Vector4(...m.n) }, hover: { value: REDUCED_MOTION ? 0 : 1 },
        lead: { value: new THREE.Vector2(UNC.shape.lead, UNC.hTop) },
        ...Object.fromEntries(Object.entries(black ? UNC.lookBlack : UNC.look).map(([k, v]) => [k, { value: Array.isArray(v) ? new THREE.Vector3(...v) : v }])),
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
      const depthMat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', side: THREE.DoubleSide });
      scene = new THREE.Scene(); depthScene = new THREE.Scene();
      cam = new THREE.PerspectiveCamera(30, 1, COL.camD - 1.4, COL.camD + 1.2); cam.position.set(0, 0, COL.camD);
      shadowCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      const g0 = gridGeo(1, 1);
      mesh = new THREE.Mesh(g0, mat); mesh.frustumCulled = false; scene.add(mesh);
      depthMesh = new THREE.Mesh(g0, depthMat); depthMesh.frustumCulled = false; depthScene.add(depthMesh);
      // the trail on the column: two buffers, an eighth of the tile round x two tile heights
      quadCam = new THREE.Camera();
      const quad = new THREE.BufferGeometry();
      quad.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
      quad.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
      quad.setIndex([0, 1, 2, 2, 1, 3]);
      trailMat = new THREE.ShaderMaterial({
        uniforms: { prev: { value: null },
          ring: { value: new THREE.Vector2(W, 2 * H) }, a: { value: new THREE.Vector2() }, b: { value: new THREE.Vector2() },
          a2: { value: new THREE.Vector2() }, b2: { value: new THREE.Vector2() },
          on: { value: 0 }, on2: { value: 0 }, rFull: { value: 1 }, rZero: { value: 2 }, fx: { value: 1 }, fx2: { value: 1 }, dt: { value: 0 },
          holdS: { value: UNC.holdS }, fadeS: { value: UNC.fadeS }, wUp: { value: UNC.wUp }, wDown: { value: UNC.wDown },
          nCell: { value: new THREE.Vector2(1, 1) }, gW: { value: 1 }, gLo: { value: UNC.shape.lo }, gHi: { value: UNC.shape.hi }, gWarp: { value: UNC.shape.warp }, gUp: { value: UNC.shape.wUp } },
        vertexShader: QVERT, fragmentShader: TRAIL, depthTest: false, depthWrite: false });
      trailScene = new THREE.Scene();
      { const tm = new THREE.Mesh(quad, trailMat); tm.frustumCulled = false; trailScene.add(tm); }
      const rtOpts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
      rtA = new THREE.WebGLRenderTarget(W / 8, (2 * H) / 8, rtOpts); rtB = new THREE.WebGLRenderTarget(W / 8, (2 * H) / 8, rtOpts);
      for (const rt of [rtA, rtB]) { rt.texture.wrapS = rt.texture.wrapT = THREE.RepeatWrapping; renderer.setRenderTarget(rt); renderer.clear(); }
      renderer.setRenderTarget(null);
      uniforms.trailMap.value = rtA.texture;
      // start where the live column starts (Apollo, story.json's first scene) in the window's middle
      turn = 819.2 / W * TAU; vAbs = 691.2;
      for (const t of [eggMap, meaMap, wallMap, sceneMap, carveMap]) { await idleP(); renderer.initTexture(t); }
      await idleP();
      loaded = true; layout(); renderer.compile(scene, cam); renderer.compile(depthScene, shadowCam);
      await idleP();
      draw(); wake();
    } catch (err) { console.warn('cta balloon:', err); }
    loading = false;
    if (loaded && !FINE) loadRest();
    if (loaded && sleep) naps();
  }
  // (Dec 4, fahmi's iPhone: stalls right after the burn) the wall's setup (its context, textures, shaders) waited there for
  // nothing: on phones it waits until the section is within a screen, or the page has been still for a second
  function gpuGate() {
    return new Promise((res) => {
      let t = 0, io = null;
      const done = () => { clearTimeout(t); removeEventListener('scroll', still); if (io) io.disconnect(); res(); };
      const still = () => { clearTimeout(t); t = setTimeout(done, 1000); };
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) done(); }, { rootMargin: '100% 0px' });
      io.observe(section); addEventListener('scroll', still, { passive: true }); still();
    });
  }
  // (Dec 3, fahmi on his iPhone: "the CTA bg not show there") phones: the wall waited for all its maps, ~6 MB: 11-14 s on a
  // 5 Mbps line, black meanwhile. Now it shows with the small ones (~0.25 MB); the scenes' reliefs and the carving's fine
  // detail (the two big files) come in after, one by one (until then flat: no scene, no detail, no broken corners).
  // (Dec 4, fahmi "push" after the side-by-side) phones: the two big files lighter: the scenes at half size (a phone reads
  // them a level down anyway: sceneLod ~1.1 at 393 wide, so the same texels), the carving lossy (3.8 MB -> 0.5 MB, q92:
  // the smallest change of the ones tried). Tablets and desktop keep the full files.
  const LW = !FINE && Math.min(screen.width, screen.height) < 600 ? '' : null;
  let sceneDrop = 0;
  const scenesTex = async (m) => {
    const h = LW !== null, t = await cellTex(DIR + (h ? 'scenes-h.f16z' : 'scenes.f16z'), h ? m.sc[0] / 2 : m.sc[0], h ? m.sc[1] / 2 : m.sc[1]);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; sceneDrop = h ? 1 : 0; return t;
  };
  const carveTex = () => bitmapTex(DIR + (FINE ? 'carve.webp' : LW !== null ? "carve-p92.webp" : 'carve-m.webp'), true);
  function flatTex(v, format, type, A) { const t = new THREE.DataTexture(new A(v), 1, 1, format, type); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }
  let restOn = false, restLeft = ['sceneMap', 'carveMap'];
  async function loadRest() {                           // (a file that fails is tried again at the next arrival)
    if (restOn || !restLeft.length) return;
    restOn = true;
    try {
      while (restLeft.length) {
        const k = restLeft[0], t = await (k === 'sceneMap' ? scenesTex({ sc: [uniforms.sceneN.value.y, uniforms.sceneN.value.z] }) : carveTex());
        await idleP(); renderer.initTexture(t);
        const old = uniforms[k].value; uniforms[k].value = t; old.dispose(); restLeft.shift();
        if (k === 'sceneMap' && sceneDrop) uniforms.sceneLod.value = Math.max(0, uniforms.sceneLod.value - sceneDrop);   // (layout's own sum takes it from here)
        if (inView) draw();
      }
    } catch (err) { console.warn('cta balloon:', err); }
    restOn = false;
  }

  // the window's framing (as the live column), the mesh's extent, the shadow camera round it, the brush
  function layout() {
    if (!loaded || asleep) return;
    const w = bg.clientWidth, h = bg.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, COL.dprMax);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    uniforms.view.value.set(w, h); uniforms.dpr.value = dpr;
    const e = COL.edgeAngle * Math.PI / 180;
    camF = (COL.camD - Math.cos(e)) / Math.sin(e);
    scaleS = Math.max(w, COL.portrait * h) / 2;
    cam.fov = 2 * Math.atan(h / 2 / scaleS / camF) * 180 / Math.PI; cam.aspect = w / h; cam.updateProjectionMatrix();
    pxT = scaleS * camF / (COL.camD - 1) / rT;                    // CSS px per texel, the column's middle
    uniforms.cellLod.value = Math.max(0, Math.log2(5 / (pxT * dpr)));   // (the cells: 5 samples a texel; read a pixel's worth)
    uniforms.sceneLod.value = Math.max(0, Math.log2(1 / (pxT * dpr)) - sceneDrop);  // (the scenes: 1 a texel)
    {                                                              // the room's stone at the room's size on screen, a whole number of times round
      const img = uniforms.wallMap.value.image, asp = img.width / img.height;
      const n = Math.max(1, Math.round(W * pxT / (window.innerHeight * asp)));
      uniforms.wallK.value.set(n / W, n / W * asp);
    }
    // what the window sees: the angle where its side edge meets the column, the height at its top (texels), plus room on
    // the light's side (up and left) for the forms that cast shadows into it
    const hit = tileAt(w, h / 2, true), thE = hit ? Math.abs(hit.th) : e;
    const halfV = (h / 2 / scaleS) * (COL.camD - Math.cos(thE)) / camF * rT * 1.04 + 24;
    const L = uniforms.lightDir.value, sideU = (thE + 0.05) * rT, reach = (UNC.hTop * UNC.depthK + 12) * Math.hypot(L.x, L.y) / L.z, s = grid.s;
    grid.offU = sideU + reach; grid.offV = halfV + reach;
    const nu = Math.ceil((2 * sideU + reach) / s) + 1, nvView = Math.ceil((2 * halfV + reach) / s) + 1;
    const nv = nvView + Math.ceil(nu * H / W) + 1;                 // (the rows slope with the band: a few more to cover the window)
    grid.nu = nu;
    const key = nu + 'x' + nv;
    if (key !== gridKey) {
      gridKey = key;
      mesh.geometry.dispose();
      mesh.geometry = depthMesh.geometry = gridGeo(nu, nv);
    }
    {                                                              // the shadow camera: an orthographic box round the mesh, seen from the light
      const Ld = uniforms.lightDir.value, c = new THREE.Vector3(0, 0, 0.7);
      shadowCam.position.copy(c).addScaledVector(Ld, 4); shadowCam.up.set(0, 1, 0); shadowCam.lookAt(c); shadowCam.updateMatrixWorld(true);
      const inv = shadowCam.matrixWorldInverse, v = new THREE.Vector3();
      const th0 = -(grid.offU + s) / rT, th1 = (nu * s - grid.offU) / rT, y0 = (grid.offV + s) / rT, y1 = -(nvView * s - grid.offV) / rT;
      const rMax = 1 + (UNC.hTop * UNC.depthK + 4) / rT;
      let x0 = Infinity, x1 = -Infinity, yy0 = Infinity, yy1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let i = 0; i <= 32; i++) for (const y of [y0, y1]) for (const r of [1, rMax]) {
        const th = th0 + (th1 - th0) * i / 32;
        v.set(r * Math.sin(th), y, r * Math.cos(th)).applyMatrix4(inv);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); yy0 = Math.min(yy0, v.y); yy1 = Math.max(yy1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
      }
      shadowCam.left = x0; shadowCam.right = x1; shadowCam.bottom = yy0; shadowCam.top = yy1;
      shadowCam.near = -z1 - 0.05; shadowCam.far = -z0 + 0.05; shadowCam.updateProjectionMatrix();
      uniforms.lightVP.value.multiplyMatrices(shadowCam.projectionMatrix, shadowCam.matrixWorldInverse);
      const texW = Math.max(x1 - x0, yy1 - yy0) / shadowRT.width;
      uniforms.shadowTexel.value = 1 / shadowRT.width;
      uniforms.nOff.value = 0.6 * UNC.shadowR * texW;
      uniforms.shBias.value = (1.5 / rT) / (shadowCam.far - shadowCam.near);
    }
    const tu = trailMat.uniforms, bw = FINE ? w : 2.3 * w;           // (phones: bigger, so the carving reads on a small screen; Dec 3, fahmi: "for mobile make the hovering part more bigger", was 1.3)
    tu.rFull.value = UNC.rFull * bw / pxT; tu.rZero.value = UNC.rZero * bw / pxT;
    const cell = UNC.shape.cell * tu.rZero.value;                   // (the noise's cells: a whole number round the ring)
    tu.nCell.value.set(Math.max(1, Math.round(W / cell)), Math.max(1, Math.round(2 * H / cell)));
  }

  // a point of the canvas (CSS px) -> the place on the column under it: tile texels (U unwrapped, V unwrapped), its angle
  function tileAt(x, y, edgeOnly) {
    const w = bg.clientWidth, h = bg.clientHeight;
    const sx = (x - w / 2) / scaleS, sy = (h / 2 - y) / scaleS, n = Math.hypot(sx, sy, camF);
    const dx = sx / n, dy = sy / n, dz = -camF / n, D = COL.camD;
    const a = dx * dx + dz * dz, b = 2 * D * dz, c = D * D - 1, disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / (2 * a), Px = t * dx, Py = t * dy, Pz = D + t * dz, th = Math.atan2(Px, Pz);
    if (edgeOnly) return { th };
    return { U: (th + turn) * rT, V: vAbs - Py * rT, th };
  }

  // the hidden wanderer (fahmi Nov 30: "random auto hover running to trigger user"): a spot that glides on its own, at a
  // steady pace on soft curves, toward one random place after another, all over the section, all the time
  function ghostStep(dt) {
    const w = bg.clientWidth, h = bg.clientHeight, G = UNC.wander;
    const pick = () => {
      for (let i = 0; i < 12; i++) {
        const x = w * (G.margin[0] + Math.random() * (1 - 2 * G.margin[0])), y = h * (G.margin[1] + Math.random() * (1 - 2 * G.margin[1]));
        if (Math.hypot(x - ghost.x, y - ghost.y) > G.minLeg * w || i === 11) { ghost.tx = x; ghost.ty = y; return; }
      }
    };
    const S = UNC.shape, rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
    if (!ghost.init) {
      ghost.x = w * 0.72; ghost.y = h * 0.3; const a0 = Math.random() * TAU; ghost.hx = Math.cos(a0); ghost.hy = Math.sin(a0);
      ghost.ph = [Math.random() * TAU, Math.random() * TAU]; ghost.w = ghost.wT = rnd(S.w); ghost.wN = rnd(S.wS);
      pick(); ghost.init = true;
    }
    if (Math.hypot(ghost.tx - ghost.x, ghost.ty - ghost.y) < 0.05 * w) pick();
    // (Dec 2) its width wanders too: a new one every so often, eased toward
    ghost.t += dt; ghost.wN -= dt;
    if (ghost.wN <= 0) { ghost.wT = rnd(S.w); ghost.wN = rnd(S.wS); }
    ghost.w += (ghost.wT - ghost.w) * (1 - Math.exp(-2.5 * dt));
    const cur = Math.atan2(ghost.hy, ghost.hx);
    let da = Math.atan2(ghost.ty - ghost.y, ghost.tx - ghost.x) - cur;
    da -= TAU * Math.round(da / TAU);
    // (Dec 2) on its way it curves a little to and fro (two slow waves), as a hand's stroke does, not a straight glide
    const wob = G.wob * (0.6 * Math.sin(ghost.t * 1.3 + ghost.ph[0]) + 0.4 * Math.sin(ghost.t * 0.55 + ghost.ph[1]));
    const na = cur + Math.max(-G.turn * dt, Math.min(G.turn * dt, da)) + wob * dt, v = G.speed * w;
    ghost.hx = Math.cos(na); ghost.hy = Math.sin(na);
    ghost.x += ghost.hx * v * dt; ghost.y += ghost.hy * v * dt;
    // (a leg that would leave the section turns back in)
    if (ghost.x < 0 || ghost.x > w || ghost.y < 0 || ghost.y > h) { ghost.x = Math.min(Math.max(ghost.x, 0), w); ghost.y = Math.min(Math.max(ghost.y, 0), h); pick(); }
  }

  // one brush's stroke this frame, on the column: from its last place there to where it is now (the ring wraps)
  function stroke(st, x, y, A, B, key) {
    const hit = tileAt(x, y);
    if (!hit) { st.last = null; return 0; }
    const R2 = 2 * H, prev = st.last || hit;
    let dU = hit.U - prev.U, dV = hit.V - prev.V;
    dU -= W * Math.round(dU / W); dV -= R2 * Math.round(dV / R2);
    const aU = mod(prev.U, W), aV = mod(prev.V, R2);
    A.set(aU, aV); B.set(aU + dU, aV + dV); trailMat.uniforms[key].value = Math.max(Math.cos(hit.th), 0.3);
    st.last = hit;
    return 1;
  }

  // one step of the trail: the cursor (or a finger) and the wanderer
  function trailStep(dt) {
    if (REDUCED_MOTION) return;
    const w = bg.clientWidth, h = bg.clientHeight, tu = trailMat.uniforms;
    let on = 0;
    if (ptr.on && (FINE || ptr.touch)) {
      const r = bg.getBoundingClientRect(), x = ptr.cx - r.left, y = ptr.cy - r.top;
      if (x > -0.2 * w && x < 1.2 * w && y > -0.2 * h && y < 1.2 * h) {
        if (ptr.first) ptr.last = null;
        on = stroke(ptr, x, y, tu.a.value, tu.b.value, 'fx');
      }
    }
    if (!on) ptr.last = null;
    ptr.first = !on;
    ghostStep(dt);
    tu.on.value = on; tu.on2.value = ghost.off ? 0 : stroke(ghost, ghost.x, ghost.y, tu.a2.value, tu.b2.value, 'fx2'); tu.gW.value = ghost.w;
    if (ghost.off) ghost.last = null;
    tu.dt.value = dt; tu.prev.value = rtA.texture;
    renderer.setRenderTarget(rtB); renderer.render(trailScene, quadCam); renderer.setRenderTarget(null);
    [rtA, rtB] = [rtB, rtA];
    uniforms.trailMap.value = rtA.texture;
  }

  function draw() {
    vig();
    if (!loaded || asleep) return;
    const t0 = performance.now(), s = grid.s;
    uniforms.phi.value = turn; uniforms.vAbs.value = vAbs;
    const g0x = s * Math.floor((turn * rT - grid.offU) / s);        // (rows sheared along the band: V = g0y + j s + U H / W)
    uniforms.grid0.value.set(g0x, s * Math.floor((vAbs - grid.offV - (g0x + grid.nu * s) * H / W) / s));
    uniforms.riseK.value = riseK(); uniforms.bgU.value = bgU; uniforms.bgK.value = bgK;
    renderer.setRenderTarget(shadowRT); renderer.render(depthScene, shadowCam);
    renderer.setRenderTarget(null); renderer.render(scene, cam);
    stats.frames++; stats.ms = performance.now() - t0;
  }

  // texels per second round the column: the reference CSS speed, scaled with the window
  function texRate() {
    const radiusCss = scaleS * camF / (COL.camD - 1);
    return COL.speed[0] * (bg.clientWidth / COL.refWidth) / (TAU * radiusCss / W);
  }

  function tick(now) {
    raf = 0;
    if (!(inView || bgDir < 0) || document.hidden || !loaded || asleep) { last = 0; return; }   // (a fade out finishes off screen too)
    if (!FINE && MOVE && bgU <= 0 && bgDir <= 0) { vig(); last = 0; return; }   // (phones: nothing drawn while the wall is put away; 'cta:wall' wakes it)
    const dt = Math.min(0.05, Math.max(0.001, (now - (last || now)) / 1000)); last = now;
    if (MOVE && !paused) {                              // (round 3: it keeps turning under the cursor too)
      const r = texRate();
      turn = mod(turn + r / W * TAU * dt, TAU);
      vAbs += r * COL.vslope * dt;
    }
    if (bgDir > 0) {                                     // the wall's appear, in time (not with the scroll)
      bgU = Math.min(bgU + dt / (FINE ? BG.inS : BG.inPhone), 1); bgK = Math.min(bgK + dt / BG.outS, 1);   // (back in from a half-done out: it fades back up)
      if (bgU >= 1 && bgK >= 1) bgDir = 0;
    } else if (bgDir < 0) {                              // out: one plain fade, then put away
      bgK = Math.max(bgK - dt / BG.outS, 0);
      if (bgK <= 0) { bgU = 0; bgK = 1; bgDir = 0; }
    }
    trailStep(dt);
    draw();
    if (MOVE) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake() { if (!raf && (inView || bgDir < 0) && !document.hidden && loaded) raf = requestAnimationFrame(tick); }

  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { load(); near.disconnect(); } }, { rootMargin: '100% 0px' });
  near.observe(section);
  {
    const arrive = () => { if (window.scrollY >= heroScreens() * window.innerHeight - 1) { removeEventListener('scroll', arrive); setTimeout(() => idle(load), 400); } };
    addEventListener('scroll', arrive, { passive: true }); arrive();
  }
  if (!MOVE) addEventListener('scroll', () => { if (inView && loaded) draw(); }, { passive: true });
  new IntersectionObserver((es) => {
    inView = es.some((e) => e.isIntersecting);
    if (!inView && MOVE) {                              // (gone: the next arrival plays fresh; a lit wall fades out first)
      if (bgU > 0 && loaded) { if (bgDir >= 0) bgDir = -1; wake(); } else { bgU = 0; bgK = 1; bgDir = 0; vig(); }
    }
    if (inView) { layout(); draw(); wake(); if (!FINE) { if (!loaded) load(); else loadRest(); } }
  }).observe(section);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.addEventListener('resize', () => { if (loaded) { layout(); draw(); } }, { passive: true });
  section.addEventListener('cta:wall', (e) => {        // from project-cta.js: 1 once the content is in, -1 when it goes
    if (!MOVE) return;
    // (Dec 4, phones: the section joins the showcase) 2: there as it scrolls in, no appear (one still loading: its quick
    // appear); -2: put away at once (it is off screen, below)
    if (e.detail === 2) { if (loaded) { bgU = 1; bgK = 1; bgDir = 0; vig(); if (inView) draw(); } else bgDir = 1; wake(); return; }
    if (e.detail === -2) { bgU = 0; bgK = 1; bgDir = 0; vig(); return; }
    bgDir = e.detail > 0 ? 1 : -1; wake();
  });
  // (Dec 4, phones: one WebGL scene at a time) sleep: while the section is over 2.2 screens below the window's
  // top, the wall gives its GPU memory back (its maps, its trail and shadow buffers, its drawing buffer; the maps stay
  // in memory as files decoded); within 2 screens (where its first setup starts, gpuGate) the maps go back up one per
  // idle moment, then it is laid out and drawn. The hero sleeps in the room the same way (hero-core.js sleep).
  let asleep = false, waking = false;
  const MAPS = ['eggMap', 'meaMap', 'wallMap', 'sceneMap', 'carveMap'];
  function nap() {
    if (!loaded || asleep || waking || restOn) return;
    asleep = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } last = 0;
    for (const k of MAPS) uniforms[k].value.dispose();
    for (const rt of [rtA, rtB, shadowRT]) rt.dispose();
    renderer.setSize(1, 1, false);
    bgU = 0; bgK = 1; bgDir = 0; vig();
  }
  async function rouse() {
    if (!asleep || waking) return;
    waking = true;
    for (const k of MAPS) { await idleP(); renderer.initTexture(uniforms[k].value); }
    await idleP();
    asleep = false; waking = false;
    for (const rt of [rtA, rtB]) { renderer.setRenderTarget(rt); renderer.clear(); }
    renderer.setRenderTarget(null);
    layout(); if (inView) draw(); wake(); naps();
  }
  const naps = () => {
    if (!sleep || !loaded) return;
    const t = section.getBoundingClientRect().top / window.innerHeight;
    if (t > 2.2) nap(); else if (t < 2) rouse();
  };
  if (sleep) addEventListener('scroll', naps, { passive: true });
  const api = {
    setOffset(x, y) { turn = mod(x / W * TAU, TAU); vAbs = y; draw(); },
    set(k, v) { if (uniforms[k].value && uniforms[k].value.set) uniforms[k].value.set(...v); else uniforms[k].value = v; draw(); },
    draw,
    pause(on) { paused = !!on; },
    get uniforms() { return uniforms; },              // (checks)
    get state() { return { asleep, waking, bgU, bgK, bgDir, loaded, inView, raf: !!raf, frames: stats.frames, ms: stats.ms, turn, vAbs, small, grid: gridKey, ghost: [ghost.x, ghost.y], ghostW: ghost.w, fine: FINE, ptr: [ptr.cx, ptr.cy, ptr.on] }; },
    ghost(on) { ghost.off = !on; },                    // (checks: the wanderer off/on)
    bgAt(u) { bgU = Math.min(Math.max(u, 0), 1); bgK = 1; bgDir = 0; draw(); },   // (checks: the wall's appear held at u)
    spot(x, y, secs, step = 0.05, show = true) {       // (checks: the cursor held at x, y (wall px) for secs, then drawn)
      const r = bg.getBoundingClientRect();
      ptr.cx = r.left + x; ptr.cy = r.top + y; ptr.on = true; ptr.touch = !FINE;
      for (let i = 0, n = Math.max(1, Math.round(secs / step)); i < n; i++) trailStep(step);
      if (show) draw();
    },
    leave(secs, step = 0.05) {                         // (checks: the cursor gone for secs, then drawn)
      ptr.on = false;
      for (let i = 0, n = Math.max(1, Math.round(secs / step)); i < n; i++) trailStep(step);
      draw();
    },
  };
  window.__ctaWall = api;
  return api;
}

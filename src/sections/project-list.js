// Section part: the project cards of the dark room (scroll 11) drawn in WebGL, bending as they scroll, and the open:
// the page growing out around its project's image (fahmi's three frames).
//
// - The DOM cards (project-swap.js) stay as the layout: their boxes place the cards, take the clicks, the keyboard and
//   screen readers, and are the cards themselves where there is no WebGL. Here each card is a subdivided plane laid
//   exactly over its box and wrapped onto one shared cylinder about a horizontal axis: flat in the middle third of the
//   window, curving away above and below (about 22 degrees at the window's edge), in real perspective. Each shows its
//   project's whole cover, fitted to the card (project-detail.js makes that picture; the page shows the very same one).
// - Gooey scroll: the scroll's speed deepens the bend (toward 32 degrees) and stretches the cards along the scroll (up
//   to 6%, 2% squash across); when the scroll stops a spring settles it with one small wobble (about 0.5 s). Drawn in
//   the scroll handler itself (in step with the page's own scroll); a frame loop only while that settles.
// - Open: the page blooms out around the image like ink in water. A picture of the page (painted by project-detail.js
//   from its own layout, without its image) is revealed behind a soft smoke front growing out from the card's box:
//   billowy, slowly curling lobes, a soft edge and thin wisps ahead. The other cards are covered by it. The image stays
//   clean on top and glides to its place on the page, growing about its centre to its size there (15% bigger than the
//   card). 1.1 s, slow in and out; where it lands the page itself takes over in the same frame. Close: the page goes
//   back to its top, then the smoke draws back into the card. Reduced motion: both are instant.
// - The cards' scroll effect waits until the room has arrived (the burn done): until then they sit still.
// Nothing runs at rest.
import * as THREE from 'three';
import { TEST } from '../core/hero-core.js';

const OPEN_S = 1.3, CLOSE_S = 1.0, TILT = 22 * Math.PI / 180, TILT_FAST = 32 * Math.PI / 180;
const FAST = 3.0;                          // px per ms of scroll that counts as a fast flick (the gooey look in full)

const VERT = `
uniform vec4 uRect;                // the card's box: left, top, width, height (CSS px, from the window's top left)
uniform float uVW, uVH, uY0, uR, uG, uBendK;
uniform vec2 uJelly;               // the open's image only: its edges bowed out (+) or in (-), px: sides, top and bottom
varying vec2 vUv;
vec3 bend(vec2 p) {                // flat in the middle third; beyond it, onto a cylinder curving away
  float yc = p.y - 0.5 * uVH, ay = abs(yc), Y = yc, Z = 0.0;
  if (ay > uY0) { float th = (ay - uY0) / uR; Y = sign(yc) * (uY0 + uR * sin(th)); Z = -uR * (1.0 - cos(th)); }
  vec3 b = vec3((p.x - 0.5 * uVW) * (1.0 - 0.02 * uG), -Y * (1.0 + 0.06 * uG), Z);   // gooey: stretched along, squashed across
  return mix(vec3(p.x - 0.5 * uVW, -yc, 0.0), b, uBendK);
}
void main() {
  vUv = uv;
  // jelly: each edge pushed along its normal by a parabola across it (none at the corners, so they lag), the picture
  // following the mesh
  vec2 u = uv * 2.0 - 1.0;
  vec2 j = vec2(uJelly.x * (1.0 - u.y * u.y) * u.x, -uJelly.y * (1.0 - u.x * u.x) * u.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(bend(vec2(uRect.x + uv.x * uRect.z, uRect.y + (1.0 - uv.y) * uRect.w) + j), 1.0);
}`;
// A card. While another opens (uSink 0 to 1) it sinks back into the stone: it darkens toward the room's tone and is
// eaten away from its edges inward by a ragged, low-frequency front, the stone showing where it has gone; no fade.
const FRAG = `
uniform sampler2D uImg;
uniform float uHas, uSink, uSeed;
uniform vec2 uSize;                // the card's size (CSS px)
uniform vec4 uCrop;                // the part of the image shown: offset, scale (the open's image: the page's 4 : 3 cropped to its box)
varying vec2 vUv;
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec3 c = uHas > 0.5 ? texture2D(uImg, uCrop.xy + vUv * uCrop.zw).rgb : vec3(27.0 / 255.0);
  if (uSink <= 0.0) { gl_FragColor = vec4(c, 1.0); return; }
  vec2 px = vUv * uSize;
  float inset = min(min(px.x, uSize.x - px.x), min(px.y, uSize.y - px.y)) / (0.5 * min(uSize.x, uSize.y));   // 0 at the edge, 1 mid
  float n = 0.7 * vnoise(px / 110.0 + uSeed) + 0.3 * vnoise(px / 48.0 + uSeed * 1.7);           // one soft, low-frequency front
  float keep = smoothstep(-0.14, 0.14, inset + 0.3 * (n - 0.5) - 1.3 * uSink + 0.12);
  c = mix(c, vec3(0.085), 0.8 * smoothstep(0.0, 0.8, uSink));          // darkening into the stone
  gl_FragColor = vec4(c * keep, keep);                                 // premultiplied
}`;

// The open (fahmi's reference: ink dropped in water). From the clicked card a near-black ink floods the whole window
// (uR: its reach from the image's box, a fast start that settles), its edge in large billowing lobes advected over
// time with fine wisps streaking ahead, its core darker; the image rides above it (its own mesh). Then the ink draws
// away (uClear 0 to 1): it thins all over through big soft lobes, a little sooner in the middle, the last of it
// thinning to wisps at the edges, and the page's picture (painted from its own layout, without its image) shows through, the part below
// the image rising the last uRise px into place. At the end it is the page, exactly. The close plays it backwards.
const REVEAL_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const REVEAL_FRAG = `
uniform sampler2D uPic;
uniform vec4 uBox;                 // the image's box: left, top, width, height (CSS px)
uniform float uR, uInk, uClear, uRise, uRiseY, uTime, uDpr, uDrawW, uDrawH, uVW, uVH;
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm3(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.125 * vnoise(p * 4.07 + 31.7); }
float fbm2(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.0625; }   // (cheaper: two octaves, same mean)
float sdBox(vec2 p) { vec2 c = uBox.xy + 0.5 * uBox.zw, d = abs(p - c) - 0.5 * uBox.zw; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void main() {
  vec2 ip = vec2(gl_FragCoord.x - 0.5, uDrawH - gl_FragCoord.y - 0.5);
  vec2 p = (ip + 0.5) / uDpr;                                        // CSS px from the top left
  float sd = sdBox(p), t = uTime;
  // (about 12 noise lookups a pixel, fewer outside the clearing: it runs full screen at up to 4096 x 2112 px)
  // the flood's front: big billowing lobes (a domain warp advected over time), smaller ones, wisps streaking outward
  vec2 q = p / 300.0;
  vec2 w = vec2(fbm2(q + vec2(0.0, 0.3 * t)), fbm2(q + vec2(5.2, 1.3) - vec2(0.24 * t, 0.0)));
  float big = fbm3(q * 1.1 + 2.2 * w + vec2(0.09 * t, -0.07 * t)) - 0.4375;
  float small = 0.875 * vnoise(p / 80.0 + 2.5 * w - vec2(0.0, 0.3 * t)) - 0.4375;
  vec2 dc = p - (uBox.xy + 0.5 * uBox.zw);
  float ang = atan(dc.y, dc.x), rad = length(dc);
  float streak = fbm2(vec2(ang * 11.0, rad / 420.0 - 0.45 * t) + w) - 0.4375;
  float amp = 70.0 + min(uR * 0.35, 260.0);                          // big soft lobes from the first frame
  float f = uR + amp * (2.6 * big + 0.9 * small) + amp * 1.1 * max(streak, 0.0);
  float soft = 28.0 + min(uR * 0.05, 70.0);                          // a soft, wide edge (no thin ring)
  float flood = smoothstep(-soft, soft, f - sd) * uInk;             // (uInk: its density, from nothing at the card)
  // the ink: near-black, darker in its core, a touch lighter in the thin lobes of its edge
  float edge = 1.0 - smoothstep(0.0, 0.18 * uR + 1.0, f - sd);
  vec3 ink = mix(vec3(0.022), vec3(0.06), edge);
  // drawing away: from the middle outward through the lobes; the edges' wisps go last
  float reach = length(vec2(dc.x / uVW, dc.y / uVH)) * 1.25;
  float clr = 0.0;
  if (uClear > 0.0) {                                                // (only once it starts)
    float lob = clamp((fbm2(p / 210.0 + 1.6 * w - vec2(0.0, 0.2 * t)) - 0.25) * 2.0, 0.0, 1.0);   // 0..1, big soft lobes
    float v = 0.28 * min(reach, 1.0) + 0.64 * lob + 0.08 * max(streak + 0.3, 0.0);          // all over, the edges' wisps last
    float th = uClear * 1.16 - 0.08;
    clr = 1.0 - smoothstep(th - 0.16, th, v);                        // a soft, thinning edge
  }
  // the page, the part below the image rising into place
  float lift = uRise * smoothstep(uRiseY, uRiseY + 90.0, p.y);
  vec2 sp = vec2(ip.x, ip.y - lift * uDpr);
  vec3 page = texture2D(uPic, vec2((sp.x + 0.5) / uDrawW, 1.0 - (sp.y + 0.5) / uDrawH)).rgb;
  vec3 c = mix(ink, page, clr);
  gl_FragColor = vec4(c * flood, flood);                             // premultiplied
}`;

export function createProjectList({ room, cards, reducedMotion = false, active = () => true, onOpenStart, onLanded }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pl-canvas'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:0;pointer-events:none;display:none';
  room.appendChild(canvas);

  let renderer = null, scene, cam, blankTex, ready = false, failed = false, detail = null;
  const meshes = new Map();                              // card element -> mesh
  const texs = new Map();                                // slug -> { tex, src } (the card's picture)
  let geo = null, V = {};

  function meshFor(el) {
    let m = meshes.get(el);
    if (!m) {
      m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        uniforms: { uRect: { value: new THREE.Vector4() }, uVW: { value: 1 }, uVH: { value: 1 }, uY0: { value: 1 }, uR: { value: 1 }, uG: { value: 0 }, uBendK: { value: 1 },
          uImg: { value: blankTex }, uHas: { value: 0 }, uSink: { value: 0 }, uSeed: { value: Math.random() * 50 }, uSize: { value: new THREE.Vector2(1, 1) }, uCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uJelly: { value: new THREE.Vector2(0, 0) } },
        vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
        transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
      m.frustumCulled = false; meshes.set(el, m); scene.add(m);
    }
    return m;
  }
  function size() {
    const vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false);
    const D = (vh / 2) / Math.tan(15 * Math.PI / 180);
    cam.aspect = vw / vh; cam.position.set(0, 0, D); cam.near = D * 0.05; cam.far = D * 4; cam.updateProjectionMatrix();
    V = { vw, vh, dpr, y0: vh / 6 };
    placeReveal();
  }
  function placeReveal() {                               // a quad over the whole window, at the 1:1 depth
    if (!revealMesh) return;
    revealMesh.scale.set(V.vw, V.vh, 1);
    const u = revealMesh.material.uniforms; u.uVW.value = V.vw; u.uDpr.value = V.dpr; u.uDrawW.value = Math.round(V.vw * V.dpr); u.uDrawH.value = Math.round(V.vh * V.dpr);
  }
  function texFor(p, w, h, src0) {                      // the card's picture: the page's own image at the card's size
    const src = detail.cardCover(src0 || p, w, h, V.dpr); if (!src) return null;
    let t = texs.get(p.slug);
    if (!t || t.src !== src) {
      if (t) t.tex.dispose();
      const tex = new THREE.CanvasTexture(src); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      renderer.initTexture(tex); t = { tex, src }; texs.set(p.slug, t);
    }
    return t.tex;
  }

  // ---------------------------------------------------------------- drawing (scroll, resize, the swap's slide, a move)
  const shift = { el: null };                            // during a move: the card that became the page's image
  function draw() {
    if (!ready) return;
    for (const m of meshes.values()) m.visible = false;
    if (!covered) {
      const R = (V.vh / 2 - V.y0) / (TILT + (TILT_FAST - TILT) * goo.g);
      let after = false;
      for (const { el, key, n } of cards()) {
        if (el === shift.el) { after = true; continue; }   // (the card in the move is the page itself now)
        const r = el.getBoundingClientRect(), dy = 0;
        if (r.bottom + dy < -40 || r.top + dy > V.vh + 40 || !r.width) continue;
        const m = meshFor(el), u = m.material.uniforms, tex = texFor(detail.project(key, n), Math.round(r.width), Math.round(r.height));
        m.visible = true;
        u.uBendK.value = 1; u.uRect.value.set(r.left, r.top + dy, r.width, r.height); u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0; u.uR.value = R; u.uG.value = goo.g;
        u.uSink.value = run && run.sink ? run.sink : 0; u.uSize.value.set(r.width, r.height);   // (sinking while another opens)
        u.uImg.value = tex || blankTex; u.uHas.value = tex ? 1 : 0;
      }
    }
    renderer.render(scene, cam);
  }
  let covered = false;                                  // a page is open over the room: nothing of the list is drawn
  let loopUntil = 0, raf = 0;
  function loop() { raf = 0; draw(); if (performance.now() < loopUntil) raf = requestAnimationFrame(loop); }
  function animate(ms) { loopUntil = Math.max(loopUntil, performance.now() + ms); if (!raf) raf = requestAnimationFrame(loop); }

  // ---------------------------------------------------------------- the open: the page blooms out around the image
  let revealMesh = null, imgMesh = null;
  // The pages' pictures, without their images (painted from their own layout), one per project, the last three kept:
  // so each card in view can have its picture made ahead (atRest), and its open has nothing heavy to do at the click.
  const pics = new Map();                                // slug -> { canvas, tex, key }
  if (TEST) window.__pics = pics;                       // (tests: which pictures are made)
  function slotFor(slug) {
    let s = pics.get(slug);
    if (s) { pics.delete(slug); pics.set(slug, s); return s; }   // (most recent last)
    if (pics.size >= 3) { const [k, old] = pics.entries().next().value; if (old.tex) old.tex.dispose(); pics.delete(k); }
    s = { canvas: document.createElement('canvas'), tex: null, key: '' }; s.canvas.width = s.canvas.height = 1;
    pics.set(slug, s); return s;
  }
  const picKey = (p) => `${p.slug}-${V.vw}x${V.vh}`;
  const picReady = (p) => { const s = pics.get(p.slug); return !!s && s.key === picKey(p); };
  function ensurePic(p, { live = false } = {}) {
    const key = picKey(p), s = slotFor(p.slug);
    if (live || s.key !== key) {
      detail.paint(p, s.canvas, { live, noImage: true });
      if (!s.tex || s.tex.image.width !== s.tex.userData.w || s.tex.image.height !== s.tex.userData.h) {
        if (s.tex) s.tex.dispose();
        s.tex = new THREE.CanvasTexture(s.canvas); s.tex.colorSpace = THREE.NoColorSpace; s.tex.generateMipmaps = false;
        s.tex.minFilter = s.tex.magFilter = THREE.NearestFilter; s.tex.userData = { w: s.canvas.width, h: s.canvas.height };
      } else s.tex.needsUpdate = true;
      renderer.initTexture(s.tex);
      s.key = live ? '' : key;
    }
    revealMesh.material.uniforms.uPic.value = s.tex;
  }
  let prepTimer = 0;
  function prepare(p) { if (detail && detail.warm) detail.warm(p); if (!ready || run || covered || detail.current) return; clearTimeout(prepTimer); prepTimer = setTimeout(() => { if (!run && !covered && !detail.current) ensurePic(p); }, 80); }
  const cssPx = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
  let run = null;                                        // { p, el, c (the card's box), spot, big, dir, t0, rmax, done }
  // The open's timeline (1.3 s), from its linear progress t (0 = the card, 1 = the page; the close runs it from 1 to 0,
  // so it mirrors): the other cards sink into the stone (0 to 0.33 s); the ink blooms out of the card in one move (soft
  // big lobes from the start, its density rising from nothing) and has the whole window by about 0.55 s, while the
  // image glides and grows to its place on the page, opening up from the card's crop to the page's 4 : 3 (by 0.8 s);
  // as soon as the ink has the window it starts to thin away into soft wisps (0.55 to 1.3 s) and the page rises its
  // last 28 px into place: no flat black hold.
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const sine = (x) => (1 - Math.cos(Math.PI * clamp01(x))) / 2;
  const outCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  // The close (1 s), its own timeline from its elapsed share s, moving from the click: the image shrinks back to its
  // card at once (the jelly bowing it in), while the ink takes the page (0 to 0.3 s) and then draws back into the card
  // as soft wisps (0.2 to 1 s), thinning to nothing at the very end (no ring left round the card); the other cards rise
  // back out of the stone in its last half.
  function curves(s) {
    if (run.dir > 0) return { glide: sine(s / 0.35), sink: sine(s / 0.25), R: sine(s / 0.55), ink: sine(s / 0.1),
      clear: clamp01((s - 0.42) / 0.58) * 0.6 + sine((s - 0.42) / 0.58) * 0.4, rise: 28 * (1 - outCubic((s - 0.45) / 0.55)) };
    return { glide: 1 - sine(s / 0.55), sink: 1 - sine((s - 0.55) / 0.45), R: 1 - sine((s - 0.2) / 0.8), ink: 1 - sine((s - 0.8) / 0.2),
      clear: 1 - sine(s / 0.3), rise: 28 * sine(s / 0.3) };
  }
  function frame(s) {                                   // s: the move's elapsed share, 0 to 1 (an open or a close)
    const { c, spot } = run, cv = curves(s);
    const glide = cv.glide, k = 1 - glide;
    run.sink = cv.sink;
    const box = new THREE.Vector4(spot.left + (c.left - spot.left) * k, spot.top + (c.top - spot.top) * k, spot.width + (c.width - spot.width) * k, spot.height + (c.height - spot.height) * k);
    const ru = revealMesh.material.uniforms;
    ru.uBox.value.copy(box); ru.uR.value = cv.R * run.rmax; ru.uInk.value = cv.ink; ru.uTime.value = run.el || 0;
    ru.uClear.value = cv.clear;
    ru.uRise.value = cv.rise; ru.uRiseY.value = spot.top + spot.height; ru.uVH.value = V.vh;
    const iu = imgMesh.material.uniforms;
    // the page's image throughout, cropped to the box's shape (centred, as the card's own crop is): the card's crop at
    // the start, opening up to the whole 4 : 3 as the box grows
    const A = box.z / box.w, T = spot.width / spot.height;
    if (A >= T) iu.uCrop.value.set(0, (1 - T / A) / 2, 1, T / A); else iu.uCrop.value.set((1 - A / T) / 2, 0, A / T, 1);
    iu.uRect.value.copy(box); iu.uBendK.value = run.bend * k; iu.uImg.value = run.big; iu.uHas.value = 1;
    // jelly: the image's growth speed (px/s, from its box frame to frame) is the target of a spring per axis (as the
    // room's gooey scroll: w 14, z 0.65): growing bows the edges out, shrinking (the close) bows them in, a fast move
    // more; when it stops, one small bounce and then exactly flat (well before the page takes over)
    const now = TEST && window.__stripAt != null ? window.__stripAt : performance.now() / 1000;
    const J = run.jelly || (run.jelly = { x: 0, vx: 0, y: 0, vy: 0, last: now, w: box.z, h: box.w });
    let dt = Math.min(0.05, Math.max(0, Math.abs(now - J.last)));
    const tx = dt ? 0.03 * (box.z - J.w) / dt : 0, ty = dt ? 0.035 * (box.w - J.h) / dt : 0;
    for (let n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; n > 0; n--) {
      J.vx += (196 * (tx - J.x) - 2 * 0.65 * 14 * J.vx) * h; J.x += J.vx * h;
      J.vy += (196 * (ty - J.y) - 2 * 0.65 * 14 * J.vy) * h; J.y += J.vy * h;
    }
    J.last = now; J.w = box.z; J.h = box.w;
    const flat = glide >= 0.999 || glide <= 0.001;        // (at either end: exactly flat, the hand-overs exact)
    iu.uJelly.value.set(flat ? 0 : Math.max(-60, Math.min(60, J.x)), flat ? 0 : Math.max(-80, Math.min(80, J.y)));
    for (const u of [iu]) { u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0; u.uR.value = (V.vh / 2 - V.y0) / TILT; u.uG.value = 0; }
    draw();
  }
  function tick() {
    if (!run) return;
    const el = TEST && window.__stripAt != null ? window.__stripAt : (performance.now() - run.t0) / 1000;   // (tests: hold a moment)
    const t = Math.min(1, el / (run.dir > 0 ? OPEN_S : CLOSE_S)); run.el = el;   // (the ink's own clock)
    frame(t);
    if (t < 1) { requestAnimationFrame(tick); return; }
    if (TEST && window.__stripHold === 'landing' && run.dir > 0) return;   // (tests: hold the last frame)
    finish();
  }
  function finish() {
    const r = run; run = null;
    revealMesh.visible = imgMesh.visible = false; shift.el = null; canvas.style.zIndex = '0';
    if (r.dir > 0) { covered = true; onLanded(r.p); }    // the page itself takes over in this same frame
    else { covered = false; atRest(); }
    draw();
  }
  const onScreen = (r) => r && r.width && r.bottom > 0 && r.top < window.innerHeight;
  function begin(p, el, c, dir) {
    const bw = Math.round(cssPx('--bw')), bh = Math.round(cssPx('--bh'));
    const spot = { left: (V.vw - bw) / 2, top: cssPx('--btop'), width: bw, height: bh };
    const big = texFor({ ...p, slug: p.slug + '@page' }, bw, bh, p);
    const corners = [[0, 0], [V.vw, 0], [0, V.vh], [V.vw, V.vh]];
    const far = (bx) => Math.max(...corners.map(([x, y]) => Math.hypot(Math.max(bx.left - x, 0, x - bx.left - bx.width), Math.max(bx.top - y, 0, y - bx.top - bx.height))));
    const yc = c.top + c.height / 2 - V.vh / 2;
    const small = texFor(p, Math.round(c.width), Math.round(c.height));
    run = { p, el, c, spot, big, small, dir, t0: performance.now(), rmax: Math.max(far(c), far(spot)) + 0.015 * V.vw + 260, bend: Math.abs(yc) > V.y0 ? 1 : 0 };
    shift.el = el; revealMesh.visible = imgMesh.visible = true; canvas.style.zIndex = '3';
  }
  function open(p, el) {
    if (run) return;
    onOpenStart(p);
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || !onScreen(c)) { covered = true; draw(); onLanded(p); return; }
    // a picture not painted ahead (no hover first: a tap, or a click straight on): painted (and uploaded) in this
    // frame, and the move starts in the next, so neither frame carries both
    const fresh = !picReady(p);
    ensurePic(p);
    const go = () => { run = null; begin(p, el, c, 1); frame(0); requestAnimationFrame(tick); };
    if (fresh) { run = { pending: true }; requestAnimationFrame(() => requestAnimationFrame(go)); } else go();   // (a rAF asked for from the click would run in this same frame)
  }
  // the page asks to close: back to its top, then the smoke draws back around the image, into the card
  function close(p, el, hidePage) {
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || run || !onScreen(c)) { covered = false; hidePage(); draw(); return; }
    const pd = detail.el, go = () => {
      ensurePic(p, { live: !picReady(p) });              // (the open's own picture when it is still there: the page at its top, as the
                                                         // close shows it, its tiles as their stills either way; nothing to paint at the close)
      covered = false; begin(p, el, c, -1);
      frame(0); hidePage();                              // the picture takes over from the page in the same frame
      requestAnimationFrame(tick);
    };
    if (pd.scrollTop > 1) {
      pd.scrollTo({ top: 0, behavior: 'smooth' });
      const t0 = performance.now(), wait = () => { if (pd.scrollTop <= 1 || performance.now() - t0 > 900) { pd.scrollTop = 0; go(); } else requestAnimationFrame(wait); };
      requestAnimationFrame(wait);
    } else go();
  }

  // ---------------------------------------------------------------- loading: after the columns, shader compiled ahead
  function load(d) {
    if (ready || failed) return false;
    detail = d;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: TEST }); }
    catch (e) { failed = true; return false; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // the shader writes display values itself
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, 10, 100000);
    geo = new THREE.PlaneGeometry(1, 1, 32, 48);
    const b = document.createElement('canvas'); b.width = b.height = 1; blankTex = new THREE.CanvasTexture(b);
    size();
    for (const { el } of cards()) meshFor(el);

    revealMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uPic: { value: blankTex }, uBox: { value: new THREE.Vector4() }, uR: { value: 0 }, uTime: { value: 0 }, uVW: { value: 1 }, uVH: { value: 1 }, uDpr: { value: 1 }, uDrawW: { value: 1 }, uDrawH: { value: 1 },
        uInk: { value: 0 }, uClear: { value: 0 }, uRise: { value: 0 }, uRiseY: { value: 0 } },
      vertexShader: REVEAL_VERT, fragmentShader: REVEAL_FRAG, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    revealMesh.frustumCulled = false; revealMesh.renderOrder = 10; revealMesh.visible = false; scene.add(revealMesh);
    if (TEST) window.__reveal = revealMesh;
    imgMesh = meshFor(document.createElement('i')); imgMesh.renderOrder = 11; imgMesh.visible = false;
    imgMesh.material.transparent = true;                  // (drawn after the page's reveal: the image stays clean on top)
    scene.remove(imgMesh); scene.add(imgMesh); meshes.delete([...meshes.keys()].pop());   // (not one of the cards)
    placeReveal();
    // the reveal's and the image's programs too (hidden, compile() would skip them): built, linked and checked now,
    // not in the first frame of the first open (where three's first use of a program waits on its link status)
    revealMesh.visible = imgMesh.visible = true; revealMesh.material.uniforms.uR.value = 0; imgMesh.material.uniforms.uHas.value = 0;
    renderer.compile(scene, cam); renderer.render(scene, cam);
    revealMesh.visible = imgMesh.visible = false;
    ready = true;
    atRest();
    canvas.style.display = 'block';
    draw();
    return true;
  }
  // the gooey scroll: the scroll's speed (smoothed) drives g through an underdamped spring (one small overshoot when
  // the scroll stops). A frame loop only while it moves.
  const goo = { g: 0, gv: 0, vs: 0, y: 0, t: 0, raf: 0, last: 0 };
  if (TEST) window.__goo = goo;                         // (tests: read the motion)
  function gooTick(now) {
    goo.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - (goo.last || now)) / 1000)); goo.last = now;
    if (now - goo.t > 60) goo.vs *= Math.exp(-dt / 0.05);                    // no scroll lately: the speed falls away
    const target = Math.min(1, Math.abs(goo.vs) / FAST), w = 14, z = 0.65;    // ~0.55 s to rest, one visible overshoot
    goo.gv += (w * w * (target - goo.g) - 2 * z * w * goo.gv) * dt; goo.g += goo.gv * dt;
    const moving = Math.abs(goo.g) > 1e-3 || Math.abs(goo.gv) > 1e-3 || Math.abs(goo.vs) > 0.01;
    if (!moving) { goo.g = goo.gv = goo.vs = 0; goo.last = 0; }
    if (!run && !covered) draw();
    if (moving) goo.raf = requestAnimationFrame(gooTick);
  }
  // A tap opens with no hover first (nothing painted ahead): so whenever the list comes to rest, the picture of the
  // card nearest the window's middle is painted and uploaded in idle time (one picture, reused by its open), and a
  // tap on it has nothing heavy left to do at the click.
  let restTimer = 0, restIdle = 0;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const unidle = window.cancelIdleCallback || clearTimeout;
  function atRest() {
    clearTimeout(restTimer); unidle(restIdle);
    restTimer = setTimeout(() => { restIdle = idle(() => {
      if (!ready || run || covered || detail.current) return;   // (not active(): the first card is opened from just before the burn's end too;
      //                                                            never while a page is open, e.g. from its link: painting another page's picture would replace it)
      let best = null, bestD = Infinity; const real = [];
      for (const c of cards()) {
        const r = c.el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > V.vh) continue;
        const p = detail.project(c.key, c.n);
        if (detail.firstStills) detail.firstStills(p);   // (every card in view: its first tiles' stills, a few small images)
        const d = Math.abs(r.top + r.height / 2 - V.vh / 2);
        if (detail.isReal && detail.isReal(p)) real.push([d, p]);
        if (d < bestD) { bestD = d; best = p; }
      }
      // the pictures: the real projects' cards in view, nearest the middle first, and the one nearest the middle; no more
      // than the pictures kept (3), so none pushes out another; one per idle moment
      const todo = real.sort((a, b) => a[0] - b[0]).map(([, p]) => p);
      if (best && !todo.some((p) => p.slug === best.slug)) todo.unshift(best);
      todo.length = Math.min(todo.length, 3);
      const next = () => {
        const p = todo.shift(); if (!p) return;
        (detail.firstStills ? detail.firstStills(p) : Promise.resolve()).then(() => idle(() => {   // (its first tiles' stills in it)
          if (ready && !run && !covered && !detail.current && !picReady(p)) ensurePic(p);
          next();
        }, { timeout: 1500 }));
      };
      next();
    }, { timeout: 1500 }); }, 250);
  }
  window.addEventListener('scroll', () => {                                 // in step with the page's scroll
    if (ready && !run && !covered) atRest();
    if (!ready || run || covered) return;
    const now = performance.now(), y = window.scrollY;
    if (!reducedMotion && active()) {                    // (still while the burn is on: only once the room has arrived)
      if (goo.t && now - goo.t < 100) goo.vs = goo.vs * 0.6 + 0.4 * (y - goo.y) / Math.max(1, now - goo.t);
      goo.y = y; goo.t = now;
      if (!goo.raf) goo.raf = requestAnimationFrame(gooTick);
    } else { goo.t = 0; goo.vs = 0; }
    draw();
  }, { passive: true });
  window.addEventListener('resize', () => { if (ready) { size(); draw(); } }, { passive: true });

  return { load, draw, animate, prepare, open, close, get ready() { return ready; }, get busy() { return !!run; },
    release() { if (run) finish(); } };            // (tests: let a held landing go)
}

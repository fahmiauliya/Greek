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

const OPEN_S = 1.1, TILT = 22 * Math.PI / 180, TILT_FAST = 32 * Math.PI / 180;
const FAST = 3.0;                          // px per ms of scroll that counts as a fast flick (the gooey look in full)
const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;   // a gentle slow in, slow out

const VERT = `
uniform vec4 uRect;                // the card's box: left, top, width, height (CSS px, from the window's top left)
uniform float uVW, uVH, uY0, uR, uG, uBendK;
varying vec2 vUv;
vec3 bend(vec2 p) {                // flat in the middle third; beyond it, onto a cylinder curving away
  float yc = p.y - 0.5 * uVH, ay = abs(yc), Y = yc, Z = 0.0;
  if (ay > uY0) { float th = (ay - uY0) / uR; Y = sign(yc) * (uY0 + uR * sin(th)); Z = -uR * (1.0 - cos(th)); }
  vec3 b = vec3((p.x - 0.5 * uVW) * (1.0 - 0.02 * uG), -Y * (1.0 + 0.06 * uG), Z);   // gooey: stretched along, squashed across
  return mix(vec3(p.x - 0.5 * uVW, -yc, 0.0), b, uBendK);
}
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(bend(vec2(uRect.x + uv.x * uRect.z, uRect.y + (1.0 - uv.y) * uRect.w)), 1.0);
}`;
const FRAG = `
uniform sampler2D uImg;
uniform float uHas;
varying vec2 vUv;
void main() { gl_FragColor = vec4(uHas > 0.5 ? texture2D(uImg, vUv).rgb : vec3(27.0 / 255.0), 1.0); }`;

// the open's page: the page's picture (without its image) behind a soft front of smoke, like ink blooming in water
// (fahmi's reference). The front grows out from the image's box (a rect distance field); its edge is made of billowy
// lobes of two sizes (domain-warped fbm advected over time, so they curl, growing with the reach), streaky wisps pointing
// outward ahead of them, a soft fringe about 2.5% of the width across with a wet ink rim a little darker than the room.
// No grain, no specks, no outline.
const REVEAL_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const REVEAL_FRAG = `
uniform sampler2D uPic;
uniform vec4 uBox;                 // the image's box: left, top, width, height (CSS px)
uniform float uR, uTime, uDpr, uDrawW, uDrawH, uVW;
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm3(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.125 * vnoise(p * 4.07 + 31.7); }
float sdBox(vec2 p) { vec2 c = uBox.xy + 0.5 * uBox.zw, d = abs(p - c) - 0.5 * uBox.zw; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void main() {
  vec2 ip = vec2(gl_FragCoord.x - 0.5, uDrawH - gl_FragCoord.y - 0.5);
  vec2 p = (ip + 0.5) / uDpr;                                        // CSS px from the top left
  float sd = sdBox(p), t = uTime;
  // billowy lobes: a domain warp advected over time (they curl), big and small lobes at slightly different speeds
  vec2 q = p / 260.0;
  vec2 w = vec2(fbm3(q + vec2(0.0, 0.22 * t)), fbm3(q + vec2(5.2, 1.3) - vec2(0.18 * t, 0.0)));
  float big = fbm3(q * 1.1 + 2.0 * w + vec2(0.07 * t, -0.05 * t)) - 0.4375;
  float small = fbm3(p / 70.0 + 2.5 * w - vec2(0.0, 0.25 * t)) - 0.4375;
  // streaky wisps, pointing outward from the card's centre, reaching ahead
  vec2 dc = p - (uBox.xy + 0.5 * uBox.zw);
  float ang = atan(dc.y, dc.x), rad = length(dc);
  float streak = fbm3(vec2(ang * 9.0, rad / 520.0 - 0.35 * t) + w) - 0.4375;
  float amp = min(uR * 0.45, 180.0);                                 // the lobes grow with the reach (none at the start)
  float f = uR + amp * (2.4 * big + 0.9 * small) + amp * 0.8 * max(streak, 0.0);
  float soft = 0.5 + min(uR * 0.08, 0.0125 * uVW);                   // a soft fringe, ~2.5% of the width across
  float a = smoothstep(-soft, soft, f - sd);
  float rim = 0.65 * (1.0 - abs(2.0 * a - 1.0));                     // a wet ink edge: a little darker than the room
  vec3 c = texture2D(uPic, vec2((ip.x + 0.5) / uDrawW, 1.0 - (ip.y + 0.5) / uDrawH)).rgb;
  vec3 ink = vec3(0.095);
  gl_FragColor = vec4(c * a + ink * rim * (1.0 - a), a + rim * (1.0 - a));   // premultiplied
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
          uImg: { value: blankTex }, uHas: { value: 0 } },
        vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false }));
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
  let picCanvas = null, picTex = null, revealMesh = null, imgMesh = null;
  const pic = { key: '' };
  function ensurePic(p, { live = false } = {}) {        // the page's picture, without its image (painted from its own layout)
    const key = `${p.slug}-${V.vw}x${V.vh}`;
    if (!live && pic.key === key) return;
    detail.paint(p, picCanvas, { live, noImage: true });
    if (!picTex || picTex.image.width !== picTex.userData.w || picTex.image.height !== picTex.userData.h) {
      if (picTex) picTex.dispose();
      picTex = new THREE.CanvasTexture(picCanvas); picTex.colorSpace = THREE.NoColorSpace; picTex.generateMipmaps = false;
      picTex.minFilter = picTex.magFilter = THREE.NearestFilter; picTex.userData = { w: picCanvas.width, h: picCanvas.height };
      revealMesh.material.uniforms.uPic.value = picTex;
    } else picTex.needsUpdate = true;
    renderer.initTexture(picTex);
    pic.key = live ? '' : key;
  }
  let prepTimer = 0;
  function prepare(p) { if (!ready || run || covered) return; clearTimeout(prepTimer); prepTimer = setTimeout(() => { if (!run && !covered) ensurePic(p); }, 80); }
  const cssPx = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
  let run = null;                                        // { p, el, c (the card's box), spot, big, dir, t0, rmax, done }
  function frame(e) {                                    // e: 0 = the card, 1 = the whole page
    const { c, spot } = run, k = 1 - e;
    const box = new THREE.Vector4(spot.left + (c.left - spot.left) * k, spot.top + (c.top - spot.top) * k, spot.width + (c.width - spot.width) * k, spot.height + (c.height - spot.height) * k);
    const ru = revealMesh.material.uniforms;
    ru.uBox.value.copy(box); ru.uR.value = e * run.rmax; ru.uTime.value = run.el || 0;
    const iu = imgMesh.material.uniforms;
    iu.uRect.value.copy(box); iu.uBendK.value = run.bend * k; iu.uImg.value = e < 0.5 && run.small ? run.small : run.big; iu.uHas.value = 1;   // (the card's own picture near the card: an exact hand-over)
    for (const u of [iu]) { u.uVW.value = V.vw; u.uVH.value = V.vh; u.uY0.value = V.y0; u.uR.value = (V.vh / 2 - V.y0) / TILT; u.uG.value = 0; }
    draw();
  }
  function tick() {
    if (!run) return;
    const el = TEST && window.__stripAt != null ? window.__stripAt : (performance.now() - run.t0) / 1000;   // (tests: hold a moment)
    const t = Math.min(1, el / OPEN_S), e = ease(t); run.el = run.dir > 0 ? el : OPEN_S - Math.min(el, OPEN_S);   // (the smoke's own clock)
    frame(run.dir > 0 ? e : 1 - e);
    if (t < 1) { requestAnimationFrame(tick); return; }
    if (TEST && window.__stripHold === 'landing' && run.dir > 0) return;   // (tests: hold the last frame)
    finish();
  }
  function finish() {
    const r = run; run = null;
    revealMesh.visible = imgMesh.visible = false; shift.el = null; canvas.style.zIndex = '0';
    if (r.dir > 0) { covered = true; onLanded(r.p); }    // the page itself takes over in this same frame
    else covered = false;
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
    run = { p, el, c, spot, big, small, dir, t0: performance.now(), rmax: Math.max(far(c), far(spot)) + 0.015 * V.vw + 420, bend: Math.abs(yc) > V.y0 ? 1 : 0 };
    shift.el = el; revealMesh.visible = imgMesh.visible = true; canvas.style.zIndex = '3';
  }
  function open(p, el) {
    if (run) return;
    onOpenStart(p);
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || !onScreen(c)) { covered = true; draw(); onLanded(p); return; }
    ensurePic(p);
    begin(p, el, c, 1);
    frame(0); requestAnimationFrame(tick);
  }
  // the page asks to close: back to its top, then the smoke draws back around the image, into the card
  function close(p, el, hidePage) {
    const c = el && el.getBoundingClientRect();
    if (!ready || reducedMotion || run || !onScreen(c)) { covered = false; hidePage(); draw(); return; }
    const pd = detail.el, go = () => {
      ensurePic(p, { live: true });
      covered = false; begin(p, el, c, -1);
      frame(1); hidePage();                              // the picture takes over from the page in the same frame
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
    picCanvas = document.createElement('canvas'); picCanvas.width = picCanvas.height = 1;
    revealMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uPic: { value: blankTex }, uBox: { value: new THREE.Vector4() }, uR: { value: 0 }, uTime: { value: 0 }, uVW: { value: 1 }, uDpr: { value: 1 }, uDrawW: { value: 1 }, uDrawH: { value: 1 } },
      vertexShader: REVEAL_VERT, fragmentShader: REVEAL_FRAG, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    revealMesh.frustumCulled = false; revealMesh.renderOrder = 10; revealMesh.visible = false; scene.add(revealMesh);
    if (TEST) window.__reveal = revealMesh;
    imgMesh = meshFor(document.createElement('i')); imgMesh.renderOrder = 11; imgMesh.visible = false;
    imgMesh.material.transparent = true;                  // (drawn after the page's reveal: the image stays clean on top)
    scene.remove(imgMesh); scene.add(imgMesh); meshes.delete([...meshes.keys()].pop());   // (not one of the cards)
    placeReveal();
    renderer.compile(scene, cam);
    ready = true;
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
  window.addEventListener('scroll', () => {                                 // in step with the page's scroll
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

// Greek hero v7, scroll 9: scroll8 (the scroll7 look on the shared core) plus a zoom-out during the scroll
// burn: while the burn opens, the Greek wall (the stone and the burn's edge, one layer) shrinks from 100% at
// p = 0 to 93% at p = 1 around the hole's centre, eased like the burn. The scale is a pure function of the
// followed scroll value p, so scrolling back reverses it exactly; the cards section behind does not scale.
import * as THREE from 'three';
import { createHero, computeFit, placePoster, CORE, VERT, U, TEST, REDUCED_MOTION, V7_MAPS, v7Frame, STILL, POSTER } from './hero-core.js';
import COMP_FRAG from './glsl/composite9.frag.glsl?raw';
import BURN7_NOISE from './glsl/burn7-noise.glsl?raw';
import BURN7 from '../burn7.glsl?raw';

// ---------------------------------------------------------------- page
const style = document.createElement('style');
style.textContent = `
  html, body { margin: 0; background: #ecebe9 url(${POSTER}) no-repeat fixed; overflow-x: hidden; }
  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; z-index: 2; }
  #scroll-space { height: 400vh; }
  html { scrollbar-width: none; overflow-anchor: none; scroll-snap-type: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
  #next { position: fixed; inset: 0; z-index: 1; display: none; background: rgb(232, 230, 231); align-items: center; justify-content: center; gap: 2vw; }
  #next .card { width: min(calc((80vw - 6vw) / 4), calc(80vh * 0.75)); aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #c9c6c0; }
`;
document.head.appendChild(style);

// the scroll space and the next section (4 empty portrait rectangles), under the hero canvas
history.scrollRestoration = 'manual';
const scrollSpace = document.createElement('div'); scrollSpace.id = 'scroll-space'; document.body.appendChild(scrollSpace);
const nextSec = document.createElement('div'); nextSec.id = 'next';
nextSec.innerHTML = '<div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div>';
document.body.appendChild(nextSec);

function setSection(rgb) {          // the section takes the wall's own colour; the card lines are a little darker
  nextSec.style.background = 'rgb(' + rgb.join(',') + ')';
  const out = rgb.map((v) => Math.round(v * 0.87));
  for (const c of nextSec.querySelectorAll('.card')) c.style.borderColor = 'rgb(' + out.join(',') + ')';
  if (TEST) window.__wallRGB = rgb;
}
const WALL_SPOTS = [[0.50, 0.50], [0.50, 0.62], [0.47, 0.42]];   // 3 flat spots of the wall (window fractions)
const median3 = (px) => [0, 1, 2].map((k) => px.map((q) => q[k]).sort((a, b) => a - b)[1]);

// ---------------------------------------------------------------- the burn (composite pass)
const scrollTarget = () => Math.min(Math.max(window.scrollY / (3 * window.innerHeight), 0), 1);
function burnTarget() {
  if (TEST && window.__burnTarget !== undefined) return window.__burnTarget;          // (test hook)
  return scrollTarget();
}
const burn = { p: 0, target: 0 };
const WALL_END = 0.93;                 // the wall's scale at p = 1
const WALL_FEATHER = 24;               // px, soft edge where the shrunk wall meets the section (a hard line without it)
const ease = (x) => x * x * (3 - 2 * x);                                         // smoothstep, as the burn
const wallScale = (p) => 1 - (1 - WALL_END) * ease(Math.min(Math.max(p, 0), 1));
let compMat = null, lastCompP = -1, hero = null;

// ---------------------------------------------------------------- the still image (no WebGL, a failed map)
// The finished stone as the page background, and the cards without the burn once the page is scrolled
// half way (as under reduced motion).
let still = false;
function stillScroll() { nextSec.style.display = scrollTarget() >= 0.5 ? 'flex' : 'none'; }
function showStill() {
  if (still) return;
  still = true;
  document.body.style.backgroundImage = 'url(' + STILL + ')';
  placePoster(computeFit(), 1);
  window.addEventListener('resize', () => placePoster(computeFit(), 1));
  window.addEventListener('scroll', stillScroll, { passive: true });
  stillScroll();
  const img = new Image();
  img.onload = () => {                // the section colour from the same 3 spots of the image
    const fit = computeFit(), cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    setSection(median3(WALL_SPOTS.map(([fx, fy]) => {
      const u = (fx * fit.vw - fit.x) / fit.w, v = (fy * fit.vh - fit.y) / fit.h;
      cx.drawImage(img, (CORE[0] + u * CORE[2]) * img.width, (CORE[1] + v * CORE[3]) * img.height, 1, 1, 0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
    })));
  };
  img.src = STILL;
}

// ---------------------------------------------------------------- the hero
hero = createHero({
  maps: V7_MAPS,
  frames: v7Frame,
  wallScale: () => wallScale(burn.p),
  page: {
    update(dt, introRunning) {
      burn.target = burnTarget();
      if (introRunning) burn.p = 0;                                             // the burn waits for the reveal
      else if (REDUCED_MOTION) burn.p = burn.target > 0.5 ? 1 : 0;
      else {                                                                     // exponential follow, tau 0.08 s
        burn.p += (burn.target - burn.p) * (1 - Math.exp(-dt / 0.08));
        if (Math.abs(burn.target - burn.p) < 1e-4) burn.p = burn.target;
      }
      const p = Math.min(Math.max(burn.p, 0), 1), cu = compMat.uniforms;
      cu.burnP.value = p;
      cu.burnTime.value = TEST && window.__burnTimeOverride !== undefined ? window.__burnTimeOverride : hero.clock();   // (test hook: freeze the shimmer)
      cu.reliefK.value = TEST && window.__reliefK !== undefined ? window.__reliefK : 0.6;
      cu.normalMap.value = hero.uniforms.normalMap.value;                        // the hole lights the relief
      hero.uniforms.hoverOn.value = 1 - Math.min(Math.max(p / 0.02, 0), 1);     // the hover only before the burn
      if (!introRunning) {                                                       // the wall shrinks with the burn
        const k = wallScale(p);
        hero.uniforms.zoom.value = k; cu.zoom.value = k; cu.wallScale.value = k;
      }
      nextSec.style.display = 'flex';                                            // the burn's hole opens onto it
      hero.canvas.style.pointerEvents = p > 0.5 ? 'none' : 'auto';
      hero.canvas.style.visibility = p >= 0.999 ? 'hidden' : 'visible';
    },
    draw(drew) {
      const p = compMat.uniforms.burnP.value;
      if (drew || p !== lastCompP || (p > 0 && p < 0.995)) { hero.render(compMat); lastCompP = p; }
    },
    busy() { const p = burn.p; return p !== burnTarget() || (p > 0 && p < 0.995); },
    firstStone() { setSection(median3(WALL_SPOTS.map(([fx, fy]) => hero.readStone(fx, fy)))); },
    resize(fit, zoom) {
      if (compMat) { compMat.uniforms.view.value.set(fit.vw, fit.vh); compMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h); }
      placePoster(fit, still ? 1 : zoom);
    },
    fail: showStill,
  },
});

if (hero) {
  compMat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    uniforms: {
      heroTex: U(hero.heroTex), normalMap: U(null),
      view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(...CORE)), zoom: U(1),
      burnP: U(0), burnTime: U(0), reliefK: U(0.6), wallScale: U(1), feather: U(WALL_FEATHER),
    },
    fragmentShader: COMP_FRAG.replace('// @burn7\n', BURN7_NOISE + BURN7),
  });
  { const f = hero.fit; compMat.uniforms.view.value.set(f.vw, f.vh); compMat.uniforms.fit.value.set(f.x, f.y, f.w, f.h); }
  if (!hero.introRunning()) document.body.style.backgroundImage = 'none';
  if (TEST) { hero.burn = burn; window.__hero = hero; }
}

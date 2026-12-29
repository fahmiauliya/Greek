// Section: the Greek hero (v7 relief, scroll 9). The stone relief fills the window, with the intro reveal,
// the torch and metal hover, and the scroll burn that opens onto the section behind it (`section`, e.g.
// src/sections/cards.js). While the burn opens, the wall (the stone and the burn's edge, one layer) shrinks
// from 100% at p = 0 to `wallEnd` at p = 1 around the hole's centre, eased like the burn; the scale is a pure
// function of the followed scroll value p, so scrolling back reverses it exactly. Falls back to a still image
// of the finished stone when WebGL, a map or the intro fails.
// `intro` (src/sections/intro-text.js, optional) is text on the wall: the composite pass lays its canvas on the
// stone before the burn, so it zooms and burns with the wall; its HTML (invisible, for selecting, clicking and
// screen readers) is scaled the same way and goes inert where the hole has opened. Right after the intro's
// last object it is revealed the same way (a liquid front from its centre, each pixel rising over 0.25 s);
// without the intro (?nointro, reduced motion, ?manual) it is simply there. With the still image the HTML is
// shown instead.
import * as THREE from 'three';
import { createHero, computeFit, placePoster, CORE, VERT, U, TEST, REDUCED_MOTION, V7_MAPS, V7_BYTES, v7Frame, PHONE_BYTES, phoneLite, phoneFits, isPhone, heroScreens, CROP, STILL, POSTER, POSTER_CUT, FH, viewH } from '../core/hero-core.js';
import { METAL } from './intro-text.js';
import { openHeroGate } from '../core/hero-gate.js';
import COMP_FRAG from '../core/glsl/composite9.frag.glsl?raw';
import BURN7_NOISE from '../core/glsl/burn7-noise.glsl?raw';
import BURN7 from '../core/glsl/burn7.glsl?raw';
import BURN_MULTI from '../core/glsl/burn-multi.glsl?raw';
import { createBurnEdges } from '../core/burn-edges.js';
import { createTextCurrent, CURRENT_TAPS } from '../core/text-current.js';
import { isProjectLink } from '../core/project-path.js';

// The poster (intro frame 0) is the body's fixed background, as before. index.html also shows the same image as an
// <img> (#hero-poster) inside a wrapper 1 px smaller than the window on every side, at the same size and place
// (the same pixels: checked against the background alone), so Chrome can take it as the page's LCP element: it
// takes neither a background nor an image whose visible part fills the whole window. Before the script runs,
// POSTER_CSS places both as placePoster() will (the 2:1 frame covering the window at the intro's first zoom,
// ZOOM0 = 0.94; the frame is 3840 x 1920 of the 4096 x 2176 image). index.html inlines the same rules.
const PW = 'max(200vh, 100vw) * 0.94 * 4096 / 3840', PH = 'max(100vh, 50vw) * 0.94 * 2176 / 1920';
export const POSTER_CSS = `html, body { margin: 0; background: #ecebe9 url(${POSTER}) no-repeat fixed 50% 50% / calc(${PW}) calc(${PH}); }
#hero-poster { position: absolute; inset: 1px; overflow: hidden; z-index: 0; pointer-events: none; }
#hero-poster picture { display: block; position: absolute; inset: 0; }
#hero-poster img { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: calc(${PW}); height: calc(${PH}); max-width: none; }
@media ${POSTER_CUT.media} { html, body { background-image: url(${POSTER_CUT.src}); background-size: calc(${PW} * ${CROP.w / 4096}) calc(${PH}); }
  #hero-poster img { width: calc(${PW} * ${CROP.w / 4096}); } }`;

const HOLD_AFTER = 1500;                         // ms after a linked project closes (its move back to the card): the hero's files
const TEST_FULL = TEST && new URLSearchParams(window.location.search).has('fullhero');   // (dev: a phone as a desktop, to compare)
// Sound hooks (src/core/sound.js, optional; neither changes a pixel): `onIntroStart(t0)` gets the reveal's start,
// `onTextReveal()` fires as the text starts to bloom in.
// The burn: the wall catches fire at BURN_SPOTS at once (src/core/glsl/burn-multi.glsl in burn7's place, with burn7.glsl's
// helpers): the holes grow, fuse and clear the wall over the burn's scroll range; the hole see-through from its first
// pixel; while the burn is part-way its edges live on (the embers and sparks flicker, the torn edges creep), also with
// the page still. `holeLight` is how strongly the open hole lights the carvings around it (0: it opens onto the dark
// room, so the wall outside the hole stays as it is). `wallEdge`: 'cut' cuts the shrinking wall at its own edge, so the
// section shows around it; 'stone' never cuts it: the zoomed-out stone is drawn from the bake's rendered margin (128 px
// a side, so wallEnd can go down to 3840 / 4096 = 0.9375), the window stays full of wall and only the hole opens.
// `progress`, `onIntroReady`, `holdStart` (optional): the Home preloader's hooks into hero-core (src/sections/preloader.js).
export function mountGreekHero({ section, wallEnd = 0.94, feather = 24, intro = null, onIntroStart = null, onTextReveal = null, holeLight = 0, wallEdge = 'stone',
  progress = null, onIntroReady = null, holdStart = null }) {
  // ---------------------------------------------------------------- page styles
  const style = document.createElement('style');
  style.textContent = `
    html, body { overflow-x: hidden; }
    canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; z-index: 2; }
    html { scrollbar-width: none; overflow-anchor: none; scroll-snap-type: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
  `;
  document.head.appendChild(style);

  // the poster: the body's background, and its <img> copy for the LCP (see POSTER_CSS). The copy is not fixed
  // (a fixed layer is rasterised slightly differently), so it goes on the first scroll, for the still image and
  // when there is no intro; the body's background then shows alone, as before.
  if (!document.getElementById('hero-poster')) {   // a page without it in its markup
    const w = document.createElement('div'); w.id = 'hero-poster'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = `<picture><source media="${POSTER_CUT.media}" srcset="${POSTER_CUT.src}" /><img src="${POSTER}" alt="" /></picture>`;
    document.body.prepend(w);
  }
  const posterEl = document.getElementById('hero-poster'), posterImg = posterEl.querySelector('img');
  const posterStyle = document.createElement('style');
  posterStyle.textContent = POSTER_CSS;
  document.head.prepend(posterStyle);              // before the page's own rules, as in index.html
  const dropPosterCopy = () => { posterEl.style.display = 'none'; };
  window.addEventListener('scroll', dropPosterCopy, { once: true, passive: true });
  const cutPoster = window.matchMedia(POSTER_CUT.media);
  function placeThePoster(fit, zoom) {
    const cut = !still && cutPoster.matches ? CROP.w / 4096 : 1;   // (phones: the poster is the picture's middle; the still image never is)
    placePoster(fit, zoom, cut);
    const pw = fit.w * zoom / CORE[2] * cut, ph = fit.h * zoom / CORE[3];   // the copy: the same box, in its wrapper (1 px in)
    Object.assign(posterImg.style, { left: (fit.x + fit.w / 2 - pw / 2 - 1) + 'px', top: (fit.y + fit.h / 2 - ph / 2 - 1) + 'px',
      width: pw + 'px', height: ph + 'px', transform: 'none' });
  }

  const setSection = (rgb) => section.setColour(rgb);
  const WALL_SPOTS = [[0.50, 0.50], [0.50, 0.62], [0.47, 0.42]];   // 3 flat spots of the wall (window fractions)
  const median3 = (px) => [0, 1, 2].map((k) => px.map((q) => q[k]).sort((a, b) => a - b)[1]);

  // ---------------------------------------------------------------- the burn (composite pass)
  // (Dec 15, fahmi: "at the last process I feel still need to scroll heavy without any effect") desktop too: the burn paced by
  // what shows (it had 95% of the wall gone by 55% of the scroll, the rest only corner bits), as on phones since Dec 4
  const scrollTarget = () => evenP(Math.min(Math.max(window.scrollY / (heroScreens() * viewH()), 0), 1));
  // (Dec 4, phones: "feel hard scroll like stuck at some point") the burn's progress from the scroll, paced by what
  // shows: over 2 screens the holes eat the wall at an even rate (on a narrow phone they have it all by p ~0.55, and
  // p's later part only brightened the card), then the card brightens to full by the end. The same burn at every p;
  // only its pacing changes: s = 0.7 x the window's share inside the holes + 0.25 x the card's brightness + 0.05 x p
  let evenT = null, evenA = 0, evenPh = null;
  function evenP(s) {
    if (s <= 0 || s >= 1) return s;
    const asp = window.innerWidth / viewH();
    if (!evenT || Math.abs(asp - evenA) > 0.02 || evenPh !== isPhone()) {
      evenA = asp; evenPh = isPhone();
      const N = 200, F = new Float32Array(N + 1), GX = 20, GY = Math.round(GX / asp), pts = [];
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) pts.push([(x + 0.5) / GX * asp, (y + 0.5) / GY]);   // (window heights)
      const cover = (p) => {
        const rs = BURN_SPOTS.map(([fx, fy, st, k]) => [fx * asp, 1 - fy, holeR(Math.min(Math.max((p - st) / (1 - st), 0), 1)) * k]);
        let n = 0; for (const [x, y] of pts) if (rs.some(([ox, oy, r]) => r > 0 && Math.hypot(x - ox, y - oy) < r)) n++;
        return n / pts.length;
      };
      const card = (p) => { const t = isPhone() ? Math.min(p / 0.8, 1) : p; return t * t * (3 - 2 * t); };   // (project-list.js burnFade: phones in by 0.8, else over the whole burn)
      for (let i = 0; i <= N; i++) { const p = i / N; F[i] = 0.7 * cover(p) + 0.25 * card(p) + 0.05 * p; }
      for (let i = 0; i <= N; i++) F[i] /= F[N];
      evenT = F;
    }
    const F = evenT, N = F.length - 1;
    let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (F[m] <= s) lo = m; else hi = m; }
    return (lo + (s - F[lo]) / Math.max(F[hi] - F[lo], 1e-6)) / N;
  }
  let leaving = false;                   // the hand-off to the About page is pending (its page loading) or running: no burn
  function burnTarget() {
    if (leaving) return 0;
    if (TEST && window.__burnTarget !== undefined) return window.__burnTarget;          // (test hook)
    return scrollTarget();
  }
  const burn = { p: 0, target: 0 };
  // the burn from several points: where the wall catches fire (window fractions from its bottom left,
  // at wall scale 1), the p each starts at (all by 0.15), its radius scale (of burn7's); burn-multi.glsl's BN
  const BURN_SPOTS = [[0.38, 0.62, 0.00, 0.80], [0.82, 0.76, 0.04, 0.75], [0.17, 0.32, 0.07, 0.80],
    [0.66, 0.20, 0.10, 0.75], [0.27, 0.88, 0.12, 0.70], [0.93, 0.42, 0.15, 0.70]];
  const burnEdges = createBurnEdges(BURN_SPOTS);   // (each hole's torn edge per direction, per frame)                       // (the multi burn's shapes follow this clock: it runs only while p moves)
  const WALL_END = wallEnd;              // the wall's scale at p = 1
  const WALL_FEATHER = wallEdge === 'stone' ? 0 : feather;   // px, soft edge where the shrunk wall meets the section (a hard line without it); none when it is never cut
  const ease = (x) => x * x * (3 - 2 * x);                                         // smoothstep, as the burn
  const wallScale = (p) => 1 - (1 - WALL_END) * ease(Math.min(Math.max(p, 0), 1));
  let compMat = null, lastCompP = -1, hero = null, current = null, metalHover = false;
  // the hole's mean radius (window heights), as bholeR7 in burn7.glsl (the edge's lobes wander around it);
  // a piece of the intro text whose farthest corner is inside it counts as burned
  const bss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const holeR = (p) => 0.27 * bss(0, 0.2, p) + 0.06 * bss(0.2, 0.4, p) + 0.2 * bss(0.4, 0.52, p) + 0.08 * bss(0.52, 0.7, p)
    + 1.25 * Math.pow(bss(0.7, 0.9, p), 1.4) + 0.3 * bss(0.9, 0.97, p);
  // the text's reveal (composite9.frag.glsl): every pixel has risen by this time (front 0.5 s x at most
  // (1.35 + 0.22 x 3 + 0.10 x 1.6), plus the 0.25 s rise)
  const TEXT_REVEAL_END = 2.05;   // the text's rise (composite9: RV_T 2 s) is all in by then
  const TEXT_AT = 0.5;            // the text starts coming in halfway through the wall's own reveal (hero-core T_END 2.6 s)
  const text = { reveal: false, t0: null, rt: 0, done: false, signalled: false, tex: null, ink: null, lastBurn: -1, out: null };
  // the hand-off to a page linked from the text (the "Fahmi" link to /about): the reveal played backwards (the ink
  // shrinking back in spots to the faint ghost, then the bare wall), then the page opens on the same wall (src/pages/about.js rises the
  // other way); back from it, the text rises again. Reduced motion, a modified click or a busy page: a plain link.
  // the hand-off (fahmi: the hero leaves as it came): the text's reveal backwards (spots, ghost, gone), the carvings
  // sinking back into the wall (hero-core.js exit: the intro backwards) from CARVE_AT s into it, then the wall fades to
  // the linked page's colour and it opens; about 2 s in all
  // (fahmi 24 Nov: faster, the text and the carvings going together: about 0.8 s, then the page's plaque rises at once)
  const TEXT_OUT = 0.5, CARVE_AT = 0.05;
  const HANDOFF_COLOUR = '#ecebe9', HANDOFF_FADE = 0.12;   // the linked page's colour (pages/about.html: the wall's own), s
  const PHONE = () => window.innerWidth < 760;       // (as pages/about.js: the phone layout and its maps)
  // (fahmi, Dec 2: it must always play) a click while the text or the wall is still coming in, or a little scrolled: the same
  // leave, from where things are (LEAVE_P: the burn up to which it plays; the holes close as it starts, the scroll stays).
  // Further in: the page fades to the linked page's colour over DEEP_FADE s. EARLY_WAIT: ms the bare wall waits for the page
  const LEAVE_P = 0.1, DEEP_FADE = 0.35, EARLY_WAIT = 300, EARLY_BY = 1200;
  const PHONE_WAIT = 1000, PHONE_BARE_BY = 1500;      // ms: the bare wall waits for the page at most; the wall bare by then after the tap (phones)

  // ---------------------------------------------------------------- the still image (no WebGL, a failed map)
  // The finished stone as the page background, and the cards without the burn once the page is scrolled
  // half way (as under reduced motion).
  let still = false;
  let textEarly = false;                 // (Dec 3) the Home preloader's cap opened onto the bare wall: the text is in already (earlyText)
  // (Dec 28) half way by the scroll itself: scrollTarget's pacing (Dec 15) follows the burn's holes, which this has none of
  // (it had moved the cards to 2.33 screens on desktop)
  function stillScroll() { const on = window.scrollY / (heroScreens() * viewH()) >= 0.5; section.show(on); if (intro) intro.setMode(on ? 'hidden' : 'visible'); }
  function showStill() {
    if (still) return;
    still = true;
    openHeroGate();
    if (intro) { intro.setScale(1); intro.burn(0); intro.layout(window.innerWidth, window.innerHeight, 1); }
    dropPosterCopy();
    document.body.style.backgroundImage = 'url(' + STILL + ')';
    placeThePoster(computeFit(), 1);
    window.addEventListener('resize', () => { placeThePoster(computeFit(), 1); if (intro) intro.layout(window.innerWidth, window.innerHeight, 1); });
    if (section.noBurn) section.noBurn();   // (Dec 28) the cards that come in with the burn (lite-list.js) there whole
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
  let live = false;                      // the render loop runs the burn (the intro over, the maps in): it owns the room and the canvas
  // (Dec 3) phones: no metal under the finger; held upright, only the middle of the pictures (hero-core.js CROP); opened by a
  // project's link, the hero is not fetched before the project closes (the close lands in the room, the hero out of sight)
  const phone = isPhone() && !TEST_FULL, light = phone && phoneFits();
  const root = document.documentElement;
  const hold = light && isProjectLink() && root.classList.contains('pd-open') ? new Promise((r) => {
    const mo = new MutationObserver(() => { if (root.classList.contains('pd-open')) return; mo.disconnect(); setTimeout(r, HOLD_AFTER); });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }) : null;
  hero = createHero({
    maps: V7_MAPS, holeLight,
    frames: light ? phoneLite : v7Frame, lite: light,
    metal: !phone, crop: light ? CROP : null, hold, wide: light ? { when: () => !phoneFits(), frames: v7Frame } : null,
    onIntroStart,
    progress, bytes: light ? PHONE_BYTES : V7_BYTES, onIntroReady, holdStart,
    wallScale: () => wallScale(burn.p),
    // the intro's tablet and icons are carved shapes too: the hover's trail grows on them (composite9's tmMetal)
    touchesMore: (x, y) => !!(compMat && compMat.uniforms.tmOn.value > 0 && intro.hitMetal(hero.fit.x + x / 2 * hero.fit.w, hero.fit.y + y / FH * hero.fit.h)),
    page: {
      update(dt, introRunning) {
        if (!introRunning && !live) { live = true; openHeroGate(); if (hold) { burn.p = scrollTarget(); fadeIn(); } }   // (after a hold: the burn where the scroll is, not played from 0 over the room)   // the live stone: the room's downloads may start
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
        if (p > 0 && p < 1) burnEdges.update(p);                         // (only when p moves: the shapes are fixed)
        cu.reliefK.value = TEST && window.__reliefK !== undefined ? window.__reliefK : holeLight;
        cu.normalMap.value = hero.uniforms.normalMap.value;                        // the hole lights the relief
        hero.uniforms.hoverOn.value = 1 - Math.min(Math.max(p / 0.02, 0), 1);     // the hover only before the burn
        if (!introRunning) {                                                       // the wall shrinks with the burn
          const k = wallScale(p);
          hero.uniforms.zoom.value = k; cu.zoom.value = k; cu.wallScale.value = k; cu.edgeScale.value = wallEdge === 'stone' ? 1 : k;
        }
        section.show(p > 0);        // only once the burn opens: before it (the intro's empty canvas included) the poster shows, not the cards
        if (section.progress) section.progress(p);   // optional: the section can follow the burn (e.g. its nav drops in at p = 1)
        hero.canvas.style.pointerEvents = p > 0.5 ? 'none' : 'auto';
        hero.canvas.style.visibility = p >= 0.999 ? 'hidden' : 'visible';
        if (introRunning && scrollTarget() >= 0.999) {   // a slow first visit: the intro's frames still loading hold the burn at 0,
          section.show(true);                             // but a visitor already scrolled past the hero sees the room, not the canvas
          hero.canvas.style.pointerEvents = 'none'; hero.canvas.style.visibility = 'hidden';
        }
        if (intro) {
          const on = intro.ready && (!introRunning || hero.introProgress() >= TEXT_AT);   // (fahmi: from halfway through the wall's reveal)
          if (on && !text.done && !text.out) {                                     // revealed right after the intro
            if (!text.reveal || REDUCED_MOTION) text.done = true;
            else {
              // the reveal's own clock: a long frame (e.g. a big texture upload elsewhere) delays it, never skips it
              if (text.t0 === null) { text.t0 = hero.clock(); text.rt = 0; if (onTextReveal) onTextReveal(); }
              else text.rt += Math.min(Math.max(dt, 0), 1 / 30);
              if (text.rt >= TEXT_REVEAL_END) text.done = true;
            }
          }
          let rv = !on || text.done ? -1 : text.rt;
          if (text.out) {                                                          // the hand-off: the reveal backwards
            text.out.t += Math.min(Math.max(dt, 0), 1 / 30);
            const from = text.out.from, u = Math.min(text.out.t / (TEXT_OUT * Math.max(0.5, from / 2)), 1);   // (from: how far in it was, 2 s: all)
            if (text.out.t >= CARVE_AT && !text.out.carving) { text.out.carving = true; text.out.carve(); }
            rv = from * (1 - u);                                                    // (composite9 RV_T 2 s, backwards)
            if (u >= 1 && !text.out.gone) { text.out.gone = true; rv = 0; }
            if (text.out.gone) rv = 0;
          }
          // the text is in (or will not be revealed): heavy work elsewhere (e.g. the room's textures) may start now.
          // Once: at the reveal's end, at once with reduced motion or without the intro, or if the visitor scrolls first.
          if (!text.signalled && (text.done || p > 0)) {
            text.signalled = true; window.__heroTextRevealed = true; window.dispatchEvent(new Event('hero:text-revealed'));
          }
          if (TEST && window.__textReveal !== undefined) rv = window.__textReveal;   // (test hook: a moment of the reveal)
          cu.textReveal.value = rv; cu.textLeave.value = text.out && text.out.from >= 2 ? 1 : 0;   // (still coming in: back the way it came, on its own seed)
          cu.textOn.value = on && !(TEST && window.__noText) ? 1 : 0;              // (test hook: the wall alone)
          cu.tmOn.value = metalHover && cu.textOn.value > 0 && text.done && p === 0 ? 1 : 0;   // the tablet's metal: once the text is in, before the burn
          intro.setScale(introRunning ? 1 : wallScale(p));
          if (p !== text.lastBurn) {
            intro.burn(0, p > 0 ? spotsCover(p) : null);                            // (a piece inside any hole)
            intro.setMode(p >= 0.999 ? 'hidden' : 'ghost'); text.lastBurn = p;
          }
          // the cursor current on the text: new splats only once the text is fully in and the page is at the top;
          // past that it only dies out
          if (current) current.update(dt, { allowed: on && text.done && !text.out && cu.textOn.value > 0 && p === 0, textBox: intro.box,
            pr: hero.renderer.getPixelRatio(), k: introRunning ? 1 : wallScale(p), vw: hero.fit.vw, vh: hero.fit.vh });
        } else if (!text.signalled) {                                              // no text on this page: signal at once
          text.signalled = true; window.__heroTextRevealed = true; window.dispatchEvent(new Event('hero:text-revealed'));
        }
      },
      draw(drew) {
        const p = compMat.uniforms.burnP.value;
        const u = compMat.uniforms, t = u.textOn.value + ':' + u.textReveal.value;
        if (drew || p !== lastCompP || t !== text.drawnOn || (p > 0 && p < 0.995) || (current && current.dirty)) { hero.render(compMat); lastCompP = p; text.drawnOn = t; }
      },
      busy() { const p = burn.p; return p !== burnTarget() || (p > 0 && p < 0.995) || (!!intro && intro.ready && text.reveal && !text.done) || (!!text.out && !text.out.gone) || (!!current && current.alive); },
      firstStone() { setSection(median3(WALL_SPOTS.map(([fx, fy]) => hero.readStone(fx, fy)))); },
      resize(fit, zoom) {
        if (compMat) placeSpots(fit);
        if (compMat) { compMat.uniforms.view.value.set(fit.vw, fit.vh); compMat.uniforms.fit.value.set(fit.x, fit.y, fit.w, fit.h); }
        if (intro && hero && !still) placeText(fit);
        placeThePoster(fit, still ? 1 : zoom);
      },
      overlay: (ip) => !!intro && intro.ready && ip >= TEXT_AT,             // the text over the wall's reveal, from TEXT_AT on
      fail: showStill,
    },
  });

  // (Dec 4, phones: one WebGL scene at a time) the hero's GPU memory given back while the room is on screen,
  // over 0.9 of a screen past the burn's end; back under 0.6 (hero-core.js sleep), the canvas hidden there either way
  if (hero && section.sleepHero) {
    const naps = () => {
      const past = (window.scrollY - heroScreens() * viewH()) / window.innerHeight;
      if (past > 0.9 && burn.p >= 0.999) hero.sleep(true, compMat ? Object.values(compMat.uniforms) : []); else if (past < 0.6) hero.sleep(false);
    };
    window.addEventListener('scroll', naps, { passive: true });
  }
  // (Dec 15, fahmi: "make it auto end") the burn's last part finishes by itself: scrolling down, past FIN_FROM of its
  // scroll, and the scroll still for FIN_WAIT, the page glides to the burn's end (ease-out, FIN_MS) and the showcase
  // lands. Any wheel, touch, key or pointer input stops the glide where it is; scrolling back up never starts one.
  if (!REDUCED_MOTION) {
    const FIN_FROM = 0.7, FIN_WAIT = 150, FIN_MS = 400;
    let finT = 0, finRaf = 0, finY = -1, lastY = window.scrollY, down = false;   // finY: the glide's last scroll (its event can come after a stop)
    const finStop = () => { clearTimeout(finT); if (finRaf) { cancelAnimationFrame(finRaf); finRaf = 0; } };
    const finGo = () => {
      const end = heroScreens() * viewH(), y0 = window.scrollY, s = y0 / end;
      if (leaving || !down || s < FIN_FROM || s >= 0.999) return;
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min((now - t0) / FIN_MS, 1), e = 1 - Math.pow(1 - k, 3);
        finY = Math.round(y0 + (end - y0) * e); window.scrollTo(0, finY);
        finRaf = k < 1 && !leaving ? requestAnimationFrame(step) : 0;
      };
      finRaf = requestAnimationFrame(step);
    };
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (finY >= 0 && Math.abs(y - finY) <= 1) { lastY = y; if (!finRaf) finY = -1; return; }   // (the glide's own scroll)
      if (Math.abs(y - lastY) > 0.5) down = y > lastY;
      lastY = y; clearTimeout(finT);
      if (down) finT = setTimeout(finGo, FIN_WAIT);
    }, { passive: true });
    for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(ev, finStop, { passive: true });
  }
  if (hero) {
    // the cursor current (src/core/text-current.js): off under reduced motion and without a hovering mouse
    const hovers = !(window.matchMedia && window.matchMedia('(hover: none)').matches);
    metalHover = hovers;
    if (intro) current = createTextCurrent({ renderer: hero.renderer, VERT, clock: hero.clock, enabled: !REDUCED_MOTION && hovers });
    compMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      uniforms: {
        heroTex: U(hero.heroTex), normalMap: U(null),
        view: U(new THREE.Vector2(1, 1)), fit: U(new THREE.Vector4(0, 0, 1, 1)), core: U(new THREE.Vector4(...CORE)), zoom: U(1),
        bOrig: U(BURN_SPOTS.map(() => new THREE.Vector4())), bEdge: U(hero.renderer.extensions.has('OES_texture_float_linear') ? burnEdges.tex : burnEdges.half()),   // (burn-multi.glsl only: its spots in wall px, set in placeText)
        burnP: U(0), burnTime: U(0), reliefK: U(0.6), wallScale: U(1), edgeScale: U(1), feather: U(WALL_FEATHER),
        textTex: U(null), textBox: U(new THREE.Vector4(0, 0, 1, 1)), textOn: U(0),
        textInk: U(null), textReveal: U(-1), textLeave: U(0), textFront: U(new THREE.Vector4(0, 0, 1, 1)),
        ...(current ? current.uniforms : { curTex: U(null), curBox: U(new THREE.Vector4(0, 0, 1, 1)), curOn: U(0), curInk: U(0) }), textSize: U(new THREE.Vector2(1, 1)),
        curHold: U(new THREE.Vector2(0, 0)),             // (fahmi, Nov 25: no water on Copy Email and the icons; set in placeText)
        tmMap: U(null), tmOn: U(0), tmH: U(METAL.h), tmDepth: U(METAL.depth), tmFH: U(FH),
        // the hero's own (the same uniform objects): its trail, torch and metal levels
        ...Object.fromEntries(['trail', 'torch', 'torchColor', 'torchFar', 'stoneGain', 'metalGain', 'rough', 'glint', 'glintGain', 'envDark', 'envLight',
          'envKey', 'edge', 'breakup', 'pewter', 'hoverOn', 'heightMin', 'heightScale'].map((k) => [k, hero.uniforms[k]])),
      },
      defines: { CUR_TAPS: CURRENT_TAPS },
      fragmentShader: COMP_FRAG.replace('// @burn7\n', BURN7_NOISE + burn7Helpers() + BURN_MULTI),   // (burn7's helpers, then the burn from several points)
    });
    { const f = hero.fit; compMat.uniforms.view.value.set(f.vw, f.vh); compMat.uniforms.fit.value.set(f.x, f.y, f.w, f.h); }
    placeSpots(hero.fit);
    if (hold) {
      // held: the bare wall (the poster) stands where the hero will be; what waits for the hero's text goes on now (the room
      // under the project: its stone, columns and cards), as it did once the hidden reveal had played
      const go = () => { if (text.signalled) return; text.signalled = true; window.__heroTextRevealed = true; window.dispatchEvent(new Event('hero:text-revealed')); section.setColour(); };
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    } else if (!hero.introRunning()) { dropPosterCopy(); document.body.style.backgroundImage = 'none'; }
    if (intro) {
      text.reveal = hero.introRunning() && !textEarly;  // revealed after the intro; otherwise it is there
      // a redraw (the font in, Copy Email's label) uploads the canvases once (new textures if the block's height
      // changed with the font) and draws one frame
      intro.onRedraw(() => { if (!still) placeText(hero.fit); lastCompP = -1; hero.kick(); });
      placeText(hero.fit);
    }
    // a slow first visit: until the loop runs (the hero's maps still loading: no frames at all), a visitor scrolled
    // past the hero sees the room, not the canvas over it; scrolled back, the hero as before
    const early = () => {
      if (live || still) { window.removeEventListener('scroll', early); return; }
      const past = scrollTarget() >= 0.999;
      section.show(past);
      hero.canvas.style.pointerEvents = past ? 'none' : 'auto'; hero.canvas.style.visibility = past ? 'hidden' : 'visible';
    };
    window.addEventListener('scroll', early, { passive: true });
    if (TEST) { hero.burn = burn; hero.introText = intro; hero.textCurrent = current; window.__hero = hero; }
  }
  function fadeIn() {                    // (after a hold) the visitor is already back at the hero: the stone fades in over the bare wall
    if (scrollTarget() >= 0.999 || REDUCED_MOTION) return;
    hero.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
  }
  function burn7Helpers() {                              // burn7.glsl without its own one-hole burn7() (its last function)
    const i = BURN7.indexOf('vec4 burn7(');
    if (i < 0) throw new Error('burn7.glsl: burn7() not found');
    return BURN7.slice(0, i);
  }
  function placeText(fit) {
    intro.layout(fit.vw, fit.vh, hero.renderer.getPixelRatio());
    const b = intro.box, c = intro.canvas; compMat.uniforms.textBox.value.set(b.x, b.y, b.w, b.h);
    compMat.uniforms.curHold.value.set(intro.holdTop - 6, b.y + b.h + 1e4);   // the tablet (its shadow: 6 px above) and the icons, to below the block
    if (!text.tex || c.width !== text.w || c.height !== text.h) {        // a new size: new textures
      const make = (cv) => Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.NoColorSpace, premultiplyAlpha: true,
        generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      if (text.tex) { text.tex.dispose(); text.ink.dispose(); }
      text.tex = make(c); text.ink = make(intro.inkCanvas);
      text.w = c.width; text.h = c.height; compMat.uniforms.textSize.value.set(c.width, c.height);
      compMat.uniforms.textTex.value = text.tex; compMat.uniforms.textInk.value = text.ink;
    }
    text.tex.needsUpdate = true; text.ink.needsUpdate = true;
    if (!text.metal || text.metal.image !== intro.metalCanvas || text.metalVer !== intro.metalVer) {   // the carved shapes (new on a new layout)
      if (!text.metal || text.mw !== intro.metalCanvas.width || text.mh !== intro.metalCanvas.height) {
        if (text.metal) text.metal.dispose();
        text.metal = Object.assign(new THREE.CanvasTexture(intro.metalCanvas), { colorSpace: THREE.NoColorSpace, premultiplyAlpha: false,
          generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
        text.mw = intro.metalCanvas.width; text.mh = intro.metalCanvas.height; compMat.uniforms.tmMap.value = text.metal;
      }
      text.metal.needsUpdate = true; text.metalVer = intro.metalVer;
    }
    setFront();
  }
  function setFront() {                  // the reveal's centre (the block's), its reach, the frame's px scale
    const b = intro.box;
    compMat.uniforms.textFront.value.set(b.x + b.w / 2, b.y + b.h / 2, intro.front.R, hero.fit.w / 3840);
  }
  if (intro) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('#intro a.i-me');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (leaving) { e.preventDefault(); return; }       // (a second tap while it is under way)
      if (REDUCED_MOTION || text.out) return;            // a plain link
      e.preventDefault();
      const href = a.href, early = !text.done || !hero || hero.introRunning();
      // further into the burn, or no live wall: a fade to the page's colour. Phones, early or scrolled: as fast as the
      // plain link it was (the page is asked for at once), the fade over the wait
      if (still || !compMat || burn.p > LEAVE_P || (PHONE() && (early || burn.p > 0))) {
        if (fading) return; fading = true;
        veilIn(PHONE() ? 0.2 : DEEP_FADE);
        if (PHONE()) window.location.href = href;
        else { warmOnce(href).catch(() => {}); setTimeout(() => { window.location.href = href; }, DEEP_FADE * 1000 + 40); }
        return;
      }
      // (fahmi, Nov 26: on a slow phone the text went, then the wall sat empty for 7 s while the page loaded, and a swipe
      // then started the burn) the hero stays exactly as it is, the page held still, until the page is loaded and its
      // first screen decoded (warmPage); then the hand-off plays unchanged and the page opens from the cache. If the page
      // cannot be fetched (or takes over 60 s), a plain navigation.
      // (phones, fahmi 26 Nov: "feel hard and take many time to wait") the tap answers at once: the carving starts on the
      // tap and the page finishes loading under it (most of it is in already: warmed when the text came in, below); the
      // bare wall waits only for what is still missing, the page held still. Desktop as before: the carving once it is in.
      // (phones, fahmi 26 Nov: on a slow link the bare wall waited ~55 s) the hero's own downloads still coming stop so the
      // page's files go first, the exit's frames come from the cache as they are, and the bare wall waits at most PHONE_WAIT
      // for the page; then it opens anyway (it comes in on its own light wall)
      const phone = PHONE();
      leaving = true; holdScroll(true);
      if (phone && hero.stopDownloads && hero.stopDownloads()) stopped = true;
      const ready = warmOnce(href);
      let started = false, veiled = false, gone = false, bared = false;
      const nav = () => { if (gone) return; gone = true; window.location.href = href; };
      const go = () => {                                 // the wall bare: it fades to the page's colour, then the page opens
        if (veiled || gone) return; veiled = true; mark('go');
        // (phones) the page's own request first: the warm-up still coming (thrown away at the navigation anyway) and
        // the other sections' downloads stop now (src/projects/shell.js listens), so it is not queued behind them
        if (phone) { stopWarm(); window.dispatchEvent(new Event('hero:handoff-leave')); }
        veilIn(HANDOFF_FADE);
        setTimeout(nav, HANDOFF_FADE * 1000 + 40);
      };
      const bare = () => {                               // (the page opens once it is in; a page that fails: a plain navigation)
        if (bared) return; bared = true; mark('bare');
        if (phone || early) Promise.race([ready, new Promise((r) => setTimeout(r, phone ? PHONE_WAIT : EARLY_WAIT))]).then(go, early ? go : nav);
        else ready.then(go, nav);
      };
      // (the wall still coming in: it stops there and sinks from there; otherwise the frames are fetched again now, while the page loads)
      const inIntro = hero.introLeave && hero.introLeave();
      if (inIntro === 'bare' && hero.stopDownloads && hero.stopDownloads()) stopped = true;   // (its maps and frames would hold the page's files back)
      const sinks = inIntro ? inIntro === 'sink' : hero.exitPrepare && hero.exitPrepare(phone ? { cached: true } : undefined);
      const start = () => {
        if (started || gone) return; started = true; mark('start');
        text.out = { t: 0, gone: false, carving: false, from: text.done ? 2 : Math.min(text.rt || 0, 2),
          carve: () => { if (sinks) hero.exitStart(bare); else if (inIntro) bare(); else setTimeout(bare, (TEXT_OUT - CARVE_AT) * 1000); } };
        hero.kick && hero.kick();
      };
      if (phone) { start(); setTimeout(bare, PHONE_BARE_BY); }   // (phones: bare by then even if the exit's frames are slow)
      if (early) { start(); setTimeout(bare, EARLY_BY); }              // (at once: what is there leaves while the page loads)
      ready.then(start, () => { if (!started) nav(); });
      setTimeout(nav, 60000);
    });
    let fading = false;
    function veilIn(s) {                 // the linked page's colour over everything, in s seconds
      const veil = document.createElement('div'); veil.id = 'handoff-veil';
      veil.style.cssText = `position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:${HANDOFF_COLOUR};opacity:0;transition:opacity ${s}s ease`;
      document.body.appendChild(veil);
      requestAnimationFrame(() => requestAnimationFrame(() => { veil.style.opacity = '1'; }));
    }
    function veilOff(s = 0.25) { const veil = document.getElementById('handoff-veil'); if (veil) { veil.style.transition = `opacity ${s}s ease`; veil.style.opacity = '0'; setTimeout(() => veil.remove(), s * 1000 + 50); } }
    // (phones) the page's files on their way the moment a finger touches the link (if the prefetch has not done it yet)
    document.addEventListener('pointerdown', (e) => {
      const a = PHONE() && e.target.closest && e.target.closest('#intro a.i-me');
      if (a && !leaving) warmOnce(a.href).catch(() => {});
    }, { passive: true });
    function mark(n) { try { performance.mark('hero:handoff-' + n); } catch (e) {} }   // (timings: tap, bare wall, veil)
    // the page held still while the hand-off is pending or running (wheel, touch and keys; the burn waits on `leaving` too)
    const stop = (e) => { if (leaving) e.preventDefault(); };
    const KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
    let heldY = 0;
    const pin = () => { if (leaving && Math.abs(window.scrollY - heldY) > 0.5) window.scrollTo(0, heldY); };
    function holdScroll(on) {
      if (on) heldY = window.scrollY;
      document.documentElement.style.overflow = on ? 'hidden' : '';
      window[on ? 'addEventListener' : 'removeEventListener']('scroll', pin, { passive: true });
      const m = on ? 'addEventListener' : 'removeEventListener';
      for (const ev of ['wheel', 'touchmove']) window[m](ev, stop, { passive: false });
      window[m]('keydown', keyStop);
    }
    function keyStop(e) { if (leaving && KEYS.has(e.key)) e.preventDefault(); }
    // the About page made ready ahead: its HTML, its scripts and styles, its first screen's pictures (fetched and
    // decoded) and the plaque's maps (as the idle prefetch below, the same files). Rejects only if the page itself fails.
    // Once per page (the prefetch, the finger on the link and the tap share it; a failure lets the next one try again).
    let warm = null, stopped = false, warmAC = null, warmPics = new Set();
    function warmOnce(href) { if (warm) return warm; const p = warm = warmPage(href).catch((e) => { if (warm === p) warm = null; throw e; }); return p; }
    function stopWarm() {                // (phones, at the veil) the warm-up's fetches and pictures still coming
      if (warmAC) warmAC.abort();
      for (const i of warmPics) i.src = '';
      warmPics.clear(); warm = null;
    }
    function warmPage(href) {
      const u = new URL(href, location.href), ac = warmAC = new AbortController();
      const get = (x) => fetch(x, { credentials: 'same-origin', signal: ac.signal }).then((r) => { if (!r.ok) throw new Error(x + ' ' + r.status); return r; });
      const pic = (x) => { const i = new Image(); warmPics.add(i); i.src = x; return i.decode().catch(() => {}).finally(() => warmPics.delete(i)); };
      const soft = (x) => get(x).then((r) => r.blob()).catch(() => {});
      return get(u.href).then((r) => r.text()).then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html'), abs = (x) => new URL(x, u).href;
        const subs = [...doc.querySelectorAll('script[src], link[rel=modulepreload][href], link[rel=stylesheet][href]')].map((e) => abs(e.getAttribute('src') || e.getAttribute('href')));
        const pics = [...doc.querySelectorAll('img[src]')].map((e) => abs(e.getAttribute('src')));
        return Promise.all([...subs.map(soft), ...pics.map(pic), ...aboutFiles().map((f) => (/\.webp$/.test(f) ? pic('/about/' + f) : soft('/about/' + f)))]);
      });
    }
    function aboutFiles() {
      if (PHONE()) return ['phone/plaquep.json', 'phone/plaquep.webp', 'phone/plaquep-normal.webp', 'phone/plaquep-shape.webp', 'phone/plaquep-aux.webp'];   // (phones: the taller no-letters plaque at phone size, its text in HTML on it: about.js)
      return ['plaque.json', 'plaque.webp', 'plaque-normal.webp', 'plaque-shape.webp', 'plaque-aux.webp', 'plaque-ink.webp',
        'plaquen.webp', 'plaquen-normal.webp', 'plaquen-shape.webp'];
    }
    // the linked page's carved plaque (pages/about.html), fetched in idle time once the text is in, so it is in the
    // cache when the page opens (no empty wall, no pop)
    // (phones, 26 Nov: the whole page, all at once, as soon as the text is in, so a tap usually finds it ready)
    const prefetch = () => {
      if (PHONE()) { const a = document.querySelector('#intro a.i-me'); if (a) warmOnce(a.href).catch(() => {}); return; }
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
      const files = aboutFiles();
      const next = () => { const f = files.shift(); if (!f) return; idle(() => { fetch('/about/' + f, { priority: 'low' }).catch(() => {}).finally(next); }, { timeout: 4000 }); };
      next();
    };
    // (Dec 16, "as light as possible") only for a visitor heading there: the pointer near or over an About link, a finger
    // or the keyboard on one, or 20 s on the page; not at load for everyone (2.7 MB on a computer)
    let asked = false;
    const aboutLinks = () => [...document.querySelectorAll('a[href]')].filter((a) => /^\/about\/?$/.test(new URL(a.href, location.href).pathname));
    const go = () => { if (asked) return; asked = true; off(); prefetch(); };
    const onIntent = (e) => { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && /^\/about\/?$/.test(new URL(a.href, location.href).pathname)) go(); };
    let nearAt = 0;
    const onMove = (e) => {
      if (e.timeStamp - nearAt < 100) return; nearAt = e.timeStamp;
      for (const a of aboutLinks()) { const r = a.getBoundingClientRect(); if (r.width && e.clientX > r.left - 160 && e.clientX < r.right + 160 && e.clientY > r.top - 120 && e.clientY < r.bottom + 120) { go(); return; } }
    };
    const IEV = ['pointerover', 'pointerdown', 'touchstart', 'focusin'];
    const off = () => { for (const t of IEV) document.removeEventListener(t, onIntent, true); document.removeEventListener('pointermove', onMove, true); };
    for (const t of IEV) document.addEventListener(t, onIntent, { capture: true, passive: true });
    document.addEventListener('pointermove', onMove, { capture: true, passive: true });
    const later20 = () => setTimeout(go, 20000);
    if (window.__heroTextRevealed) later20(); else window.addEventListener('hero:text-revealed', later20, { once: true });
    // back from the page (the back/forward cache keeps this one as it was: text gone): the text rises again
    window.addEventListener('pageshow', (e) => {
      if (e.persisted && leaving) { leaving = false; holdScroll(false); }   // (back: the page scrolls again)
      if (e.persisted && stopped) { stopped = false; if (hero.resumeDownloads) hero.resumeDownloads(); }   // (what the hand-off stopped)
      // (fahmi, Dec 3 00:22 WIB "when back to home not smooth") a phone leaves with a fade, not the exit, so back here the
      // whole hero came back in one 0.25 s fade. Now the veil lifts slower and the text carves in again, as on a first visit
      if (e.persisted && fading) {
        fading = false;
        if (PHONE() && !REDUCED_MOTION) {
          if (!text.out && burn.p <= 0) { text.done = false; text.reveal = true; text.t0 = null; text.rt = 0; hero.kick && hero.kick(); }
          veilOff(0.5); return;
        }
        veilOff();
      }
      if (!e.persisted || !text.out) return;
      // (fahmi: no pop) the carvings rise back out of the bare wall the page was left on (the exit's frames the other
      // way, from the first frame shown), the veil lifting over them; then the text comes in as it does
      const textIn = () => { text.out = null; text.done = false; text.reveal = true; text.t0 = null; text.rt = 0; hero.kick && hero.kick(); };
      if (hero.introReturn && hero.introReturn()) { textIn(); veilOff(); return; }   // (left while it was coming in: it comes in again)
      const playing = hero.exitReturn && hero.exitReturn(textIn);
      veilOff();
      if (!playing) { if (hero.exitCancel) hero.exitCancel(); textIn(); }
      hero.kick && hero.kick();
    });
  }
  // the spots in wall px (y up, as composite9's wfrag: the window at wall scale 1), and the text's cover test from them
  function placeSpots(fit) {
    const vw = fit.vw, vh = fit.vh;
    BURN_SPOTS.forEach(([fx, fy, s, k], i) => compMat.uniforms.bOrig.value[i].set(fx * vw, fy * vh, s, k));
  }
  // (window px, y down) a piece is gone once its farthest corner is inside a spot's mean radius (as holeR for burn7's)
  function spotsCover(p) {
    const vw = window.innerWidth, vh = viewH();
    return (top, bottom, left, right) => BURN_SPOTS.some(([fx, fy, s, k]) => {
      const pi = Math.min(Math.max((p - s) / (1 - s), 0), 1); if (pi <= 0) return false;
      const ox = fx * vw, oy = (1 - fy) * vh, dx = Math.max(Math.abs(left - ox), Math.abs(right - ox)), dy = Math.max(Math.abs(top - oy), Math.abs(bottom - oy));
      return Math.hypot(dx, dy) / vh < holeR(pi) * k;
    });
  }
  // (Dec 3, Design II's audit: on a slow line the Home preloader held the page 14 to 24 s; it now opens at 6 s) opened
  // before the stone can show: the text shows as HTML over the bare wall meanwhile, as with the still image, and the
  // live stone takes it over when it comes, already in (no second reveal)
  if (hero) hero.earlyText = () => { if (live || still || !intro) return; textEarly = true; text.reveal = false; text.done = true; intro.setMode('visible'); };
  return hero;
}

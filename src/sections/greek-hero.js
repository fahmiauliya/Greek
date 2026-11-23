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
import { createHero, computeFit, placePoster, CORE, VERT, U, TEST, REDUCED_MOTION, V7_MAPS, v7Frame, STILL, POSTER, FH } from '../core/hero-core.js';
import { METAL } from './intro-text.js';
import COMP_FRAG from '../core/glsl/composite9.frag.glsl?raw';
import BURN7_NOISE from '../core/glsl/burn7-noise.glsl?raw';
import BURN7 from '../core/glsl/burn7.glsl?raw';
import BURN_MULTI from '../core/glsl/burn-multi.glsl?raw';
import { createBurnEdges } from '../core/burn-edges.js';
import { createTextCurrent, CURRENT_TAPS } from '../core/text-current.js';

// The poster (intro frame 0) is the body's fixed background, as before. index.html also shows the same image as an
// <img> (#hero-poster) inside a wrapper 1 px smaller than the window on every side, at the same size and place
// (the same pixels: checked against the background alone), so Chrome can take it as the page's LCP element: it
// takes neither a background nor an image whose visible part fills the whole window. Before the script runs,
// POSTER_CSS places both as placePoster() will (the 2:1 frame covering the window at the intro's first zoom,
// ZOOM0 = 0.94; the frame is 3840 x 1920 of the 4096 x 2176 image). index.html inlines the same rules.
const PW = 'max(200vh, 100vw) * 0.94 * 4096 / 3840', PH = 'max(100vh, 50vw) * 0.94 * 2176 / 1920';
export const POSTER_CSS = `html, body { margin: 0; background: #ecebe9 url(${POSTER}) no-repeat fixed 50% 50% / calc(${PW}) calc(${PH}); }
#hero-poster { position: absolute; inset: 1px; overflow: hidden; z-index: 0; pointer-events: none; }
#hero-poster img { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: calc(${PW}); height: calc(${PH}); max-width: none; }`;

// Sound hooks (src/core/sound.js, optional; neither changes a pixel): `onIntroStart(t0)` gets the reveal's start,
// `onTextReveal()` fires as the text starts to bloom in.
// The burn: the wall catches fire at BURN_SPOTS at once (src/core/glsl/burn-multi.glsl in burn7's place, with burn7.glsl's
// helpers): the holes grow, fuse and clear the wall over the burn's scroll range; the hole see-through from its first
// pixel; while the burn is part-way its edges live on (the embers and sparks flicker, the torn edges creep), also with
// the page still. `holeLight` is how strongly the open hole lights the carvings around it (0: it opens onto the dark
// room, so the wall outside the hole stays as it is). `wallEdge`: 'cut' cuts the shrinking wall at its own edge, so the
// section shows around it; 'stone' never cuts it: the zoomed-out stone is drawn from the bake's rendered margin (128 px
// a side, so wallEnd can go down to 3840 / 4096 = 0.9375), the window stays full of wall and only the hole opens.
export function mountGreekHero({ section, wallEnd = 0.94, feather = 24, intro = null, onIntroStart = null, onTextReveal = null, holeLight = 0, wallEdge = 'stone' }) {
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
    w.innerHTML = `<img src="${POSTER}" alt="" />`;
    document.body.prepend(w);
  }
  const posterEl = document.getElementById('hero-poster'), posterImg = posterEl.querySelector('img');
  const posterStyle = document.createElement('style');
  posterStyle.textContent = POSTER_CSS;
  document.head.prepend(posterStyle);              // before the page's own rules, as in index.html
  const dropPosterCopy = () => { posterEl.style.display = 'none'; };
  window.addEventListener('scroll', dropPosterCopy, { once: true, passive: true });
  function placeThePoster(fit, zoom) {
    placePoster(fit, zoom);
    const pw = fit.w * zoom / CORE[2], ph = fit.h * zoom / CORE[3];   // the copy: the same box, in its wrapper (1 px in)
    Object.assign(posterImg.style, { left: (fit.x + fit.w / 2 - pw / 2 - 1) + 'px', top: (fit.y + fit.h / 2 - ph / 2 - 1) + 'px',
      width: pw + 'px', height: ph + 'px', transform: 'none' });
  }

  const setSection = (rgb) => section.setColour(rgb);
  const WALL_SPOTS = [[0.50, 0.50], [0.50, 0.62], [0.47, 0.42]];   // 3 flat spots of the wall (window fractions)
  const median3 = (px) => [0, 1, 2].map((k) => px.map((q) => q[k]).sort((a, b) => a - b)[1]);

  // ---------------------------------------------------------------- the burn (composite pass)
  const scrollTarget = () => Math.min(Math.max(window.scrollY / (3 * window.innerHeight), 0), 1);
  function burnTarget() {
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
  const TEXT_REVEAL_END = 1.65;   // the cut, the dust and the ink (composite9: RV_*) are all done by ~1.6 s
  const text = { reveal: false, t0: null, rt: 0, done: false, signalled: false, tex: null, ink: null, lastBurn: -1, out: null };
  // the hand-off to a page linked from the text (the "Fahmi" link to /about): the reveal played backwards (the ink goes,
  // the carved outline, then the bare wall), then the page opens on the same wall (src/pages/about.js rises the
  // other way); back from it, the text rises again. Reduced motion, a modified click or a busy page: a plain link.
  // the hand-off (fahmi: the hero leaves as it came): the text's reveal backwards at 2x (ink, outline, gone), the carvings
  // sinking back into the wall (hero-core.js exit: the intro backwards) from CARVE_AT s into it, then the wall fades to
  // the linked page's colour and it opens; about 2 s in all
  const TEXT_OUT = 0.8, CARVE_AT = 0.5;
  const HANDOFF_COLOUR = '#ecebe9', HANDOFF_FADE = 0.3;   // the linked page's colour (pages/about.html: the wall's own), s

  // ---------------------------------------------------------------- the still image (no WebGL, a failed map)
  // The finished stone as the page background, and the cards without the burn once the page is scrolled
  // half way (as under reduced motion).
  let still = false;
  function stillScroll() { const on = scrollTarget() >= 0.5; section.show(on); if (intro) intro.setMode(on ? 'hidden' : 'visible'); }
  function showStill() {
    if (still) return;
    still = true;
    if (intro) { intro.setScale(1); intro.burn(0); intro.layout(window.innerWidth, window.innerHeight, 1); }
    dropPosterCopy();
    document.body.style.backgroundImage = 'url(' + STILL + ')';
    placeThePoster(computeFit(), 1);
    window.addEventListener('resize', () => { placeThePoster(computeFit(), 1); if (intro) intro.layout(window.innerWidth, window.innerHeight, 1); });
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
    onIntroStart,
    wallScale: () => wallScale(burn.p),
    // the intro's tablet and icons are carved shapes too: the hover's trail grows on them (composite9's tmMetal)
    touchesMore: (x, y) => !!(compMat && compMat.uniforms.tmOn.value > 0 && intro.hitMetal(hero.fit.x + x / 2 * hero.fit.w, hero.fit.y + y / FH * hero.fit.h)),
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
        if (intro) {
          const on = intro.ready && !introRunning;
          if (on && !text.done) {                                                  // revealed right after the intro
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
            const u = Math.min(text.out.t / TEXT_OUT, 1);
            if (text.out.t >= CARVE_AT && !text.out.carving) { text.out.carving = true; text.out.carve(); }
            rv = TEXT_REVEAL_END * (1 - u) * (1 - u * 0.15);
            if (u >= 1 && !text.out.gone) { text.out.gone = true; rv = 0; }
            if (text.out.gone) rv = 0;
          }
          // the text is in (or will not be revealed): heavy work elsewhere (e.g. the room's textures) may start now.
          // Once: at the reveal's end, at once with reduced motion or without the intro, or if the visitor scrolls first.
          if (!text.signalled && (text.done || p > 0)) {
            text.signalled = true; window.__heroTextRevealed = true; window.dispatchEvent(new Event('hero:text-revealed'));
          }
          if (TEST && window.__textReveal !== undefined) rv = window.__textReveal;   // (test hook: a moment of the reveal)
          cu.textReveal.value = rv;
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
      fail: showStill,
    },
  });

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
        bOrig: U(BURN_SPOTS.map(() => new THREE.Vector4())), bEdge: U(burnEdges.tex),   // (burn-multi.glsl only: its spots in wall px, set in placeText)
        burnP: U(0), burnTime: U(0), reliefK: U(0.6), wallScale: U(1), edgeScale: U(1), feather: U(WALL_FEATHER),
        textTex: U(null), textBox: U(new THREE.Vector4(0, 0, 1, 1)), textOn: U(0),
        textInk: U(null), textReveal: U(-1), textFront: U(new THREE.Vector4(0, 0, 1, 1)),
        ...(current ? current.uniforms : { curTex: U(null), curBox: U(new THREE.Vector4(0, 0, 1, 1)), curOn: U(0), curInk: U(0) }), textSize: U(new THREE.Vector2(1, 1)),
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
    if (!hero.introRunning()) { dropPosterCopy(); document.body.style.backgroundImage = 'none'; }
    if (intro) {
      text.reveal = hero.introRunning();               // revealed after the intro; otherwise it is there
      // a redraw (the font in, Copy Email's label) uploads the canvases once (new textures if the block's height
      // changed with the font) and draws one frame
      intro.onRedraw(() => { if (!still) placeText(hero.fit); lastCompP = -1; hero.kick(); });
      placeText(hero.fit);
    }
    if (TEST) { hero.burn = burn; hero.introText = intro; hero.textCurrent = current; window.__hero = hero; }
  }
  function burn7Helpers() {                              // burn7.glsl without its own one-hole burn7() (its last function)
    const i = BURN7.indexOf('vec4 burn7(');
    if (i < 0) throw new Error('burn7.glsl: burn7() not found');
    return BURN7.slice(0, i);
  }
  function placeText(fit) {
    intro.layout(fit.vw, fit.vh, hero.renderer.getPixelRatio());
    const b = intro.box, c = intro.canvas; compMat.uniforms.textBox.value.set(b.x, b.y, b.w, b.h);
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
      if (REDUCED_MOTION || still || !compMat || text.out || !text.done || burn.p > 0) return;   // a plain link
      e.preventDefault();
      const href = a.href;
      const go = () => {                                 // the wall bare: it fades to the page's colour, then the page opens
        const veil = document.createElement('div'); veil.id = 'handoff-veil';
        veil.style.cssText = `position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:${HANDOFF_COLOUR};opacity:0;transition:opacity ${HANDOFF_FADE}s ease`;
        document.body.appendChild(veil);
        requestAnimationFrame(() => requestAnimationFrame(() => { veil.style.opacity = '1'; }));
        setTimeout(() => { window.location.href = href; }, HANDOFF_FADE * 1000 + 40);
      };
      const sinks = hero.exitPrepare && hero.exitPrepare();   // (the frames fetched again now, while the text goes)
      text.out = { t: 0, gone: false, carving: false,
        carve: () => { if (sinks) hero.exitStart(go); else setTimeout(go, (TEXT_OUT - CARVE_AT) * 1000); } };
      hero.kick && hero.kick();
    });
    // back from the page (the back/forward cache keeps this one as it was: text gone): the text rises again
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted || !text.out) return;
      text.out = null; text.done = false; text.reveal = true; text.t0 = null; text.rt = 0;
      if (hero.exitCancel) hero.exitCancel();                                   // the live stone at once
      const veil = document.getElementById('handoff-veil'); if (veil) veil.remove();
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
    const vw = window.innerWidth, vh = window.innerHeight;
    return (top, bottom, left, right) => BURN_SPOTS.some(([fx, fy, s, k]) => {
      const pi = Math.min(Math.max((p - s) / (1 - s), 0), 1); if (pi <= 0) return false;
      const ox = fx * vw, oy = (1 - fy) * vh, dx = Math.max(Math.abs(left - ox), Math.abs(right - ox)), dy = Math.max(Math.abs(top - oy), Math.abs(bottom - oy));
      return Math.hypot(dx, dy) / vh < holeR(pi) * k;
    });
  }
  return hero;
}

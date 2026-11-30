// The About page (/about, pages/about.html), from fahmi's Figma (Portfolio v1.0, "About + Experience v3", 282:240), at
// its 1440 px frame's measures:
// - About (#ecebe9): "← Home" and "001" at the top, the plaque (1004 x 670) with the three paragraphs on it (white
//   capitals, 20 / 22 px, a 644 px column from 252 px down). The plaque is the hero pipeline's carved stone (the
//   reference: tools/ref/about/plaque.png; src/sections/relief-object.js), drawn still, with the hero's hover on it
//   (no hover on it: fahmi); the plaque is simply there, its text comes in. The design's
//   specks of dust over the wall.
// - Experience: the timeline (dates, rosette markers, roles), its line (with the zigzag crack after the first row)
//   drawn as the page scrolls, each row coming in as the line reaches it.
// - Skills (#1d1b18): "Skills" and "003", six crafts each side of the coin (the hero pipeline's again, from his coin;
//   silver all over, the torch's glints on hover), the caption under it; a craft under the cursor lights up.
// - The arrival (from the hero's "Fahmi" hand-off, which ends on this wall's colour): each block comes in as soft
//   blotches at random places (the hero text's own appear: composite9.frag.glsl inkUp), the first screen at once and
//   the rest as they scroll into view; "← Home" plays it backwards, then goes. Reduced motion: none.
// - Phones: the plaque scales down to the width and its text sits under it; the skills stack round the coin.
// (The contact footer of the page before: archive/src/about-v1.js, for later.)
import { createPlaqueMesh } from '../sections/relief-mesh.js';

const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const INK = '#1d1b18', MUTED = '#6b6862';
const CAPS = `font: 400 12px/16.8px 'GFS Neohellenic', serif; letter-spacing: 0.48px; text-transform: uppercase;`;

const style = document.createElement('style');
style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url(/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); font-weight: 400; font-display: block; }
  body { margin: 0; color: ${INK}; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #a-page { position: relative; overflow-x: clip; }
  #a-page h1, #a-page h2, #a-page p, #a-page ol, #a-page ul { margin: 0; padding: 0; font: inherit; }
  .a-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .a-bar { display: flex; justify-content: space-between; align-items: center; width: 100%; ${CAPS} color: ${MUTED}; position: relative; z-index: 2; }
  .a-back { color: inherit; text-decoration: none; }
  .a-back:hover, .a-back:focus-visible { color: ${INK}; outline: none; }

  /* 1 About */
  .a-about { position: relative; overflow: clip; background: #ecebe9; display: flex; flex-direction: column; align-items: center;
    gap: 78px; padding: 20px 24px 115px; box-sizing: border-box; }
  .a-specks { position: absolute; left: 5px; top: 5px; width: 1424.3px; height: 1379.8px; pointer-events: none; user-select: none; }
  .a-specks-light { width: 1294.5px; height: 1323.6px; }
  .a-plaque { --k: 1; position: relative; width: 1004px; height: 670px; flex: none; transform: scale(var(--k)); transform-origin: 50% 0;
    margin-bottom: calc(670px * (var(--k) - 1)); }
  /* the baked plaque: its crop (the reference's object, 12 px round it) inside the design's 1004 x 670 frame */
  .a-stone { position: absolute; left: 10.35%; top: -0.3%; width: 79.2%; height: 98.39%; filter: drop-shadow(1px 6px 9px rgba(29, 27, 24, 0.28)); }
  .a-text { position: absolute; width: 1px !important; height: 1px; overflow: hidden; clip: rect(0 0 0 0); padding: 0 !important; }   /* (the inscription is in the stone: the text for screen readers and search) */
  .a-text-x { position: relative; box-sizing: border-box; width: 644px; margin: 0 auto; padding-top: 252px; display: flex; flex-direction: column; gap: 16px;
    font: 400 20px/22px 'GFS Neohellenic', serif; text-transform: uppercase; text-align: center; color: rgba(236, 234, 230, 0.9); }   /* (the design's white, as Figma draws it on the stone: about #e1dfdb, a little thinner) */
  .a-text p { letter-spacing: 1.3px; text-shadow: 0 -0.7px 0.3px rgba(0,0,0,0.55), 0 1px 0.3px rgba(255,255,255,0.1); }
  .a-text .a-p1 { letter-spacing: -0.7px; text-shadow: 0 -0.5px 0.3px rgba(0,0,0,0.55), 0 1px 0.3px rgba(255,255,255,0.1); }

  /* the story (desktop, motion on: #a-page.story): the section pinned for 70% of a screen of scroll past the first */
  #a-page.story .a-about { display: block; height: 170vh; padding: 0; overflow: visible; }
  #a-page.story .a-pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: flex; flex-direction: column; align-items: center;
    justify-content: center; padding: 0 24px; box-sizing: border-box; }
  #a-page.story .a-pin > .a-bar { position: absolute; left: 24px; right: 24px; top: 20px; width: auto; z-index: 3; }
  #a-page.story .a-pin > canvas { z-index: 1; }
  #a-page.story .a-specks { z-index: 2; }
  .a-dust { position: absolute; inset: 0; pointer-events: none; z-index: 2; display: none; }
  #a-page.story .a-dust { display: block; }
  .a-dust i { position: absolute; display: block; border-radius: 50%; opacity: 0;
    background: radial-gradient(closest-side, rgba(247, 246, 244, 0.97), rgba(247, 246, 244, 0.55) 55%, rgba(247, 246, 244, 0)); filter: blur(14px); will-change: transform, opacity; }
  /* the text in the close-up (fahmi's frame: 20 / 22 sentence case, white, a 644 px column in the window's middle), carved in
     letter by letter: each letter cut in (blur and depth to sharp) with a small puff of stone dust off it */
  .a-story { position: absolute; left: 50%; top: 50%; width: 644px; margin-left: -322px; transform: translateY(-50%); z-index: 2; display: none;
    flex-direction: column; gap: 16px; font: 400 20px/22px 'GFS Neohellenic', serif; text-align: center; color: rgba(255, 255, 255, 0.94); pointer-events: none; }
  #a-page.story .a-story { display: flex; }
  .a-story p { margin: 0; letter-spacing: 0.2px; }
  .a-story .w { white-space: nowrap; }
  .a-story .c { display: inline-block; position: relative; opacity: 0; text-shadow: 0 -0.6px 0.3px rgba(0,0,0,0.6), 0 1px 0.3px rgba(255,255,255,0.12); }
  .a-story.carve .c { animation: a-carve 0.32s cubic-bezier(.2,.7,.3,1) var(--d) both; }
  .a-story .c::after { content: ''; position: absolute; left: 60%; top: 70%; width: 7px; height: 7px; margin: -3.5px; border-radius: 50%; opacity: 0;
    background: radial-gradient(closest-side, rgba(225, 222, 216, 0.7), rgba(225, 222, 216, 0)); }
  .a-story.carve .c::after { animation: a-puff 0.45s ease-out var(--d) both; }
  @keyframes a-carve { 0% { opacity: 0; filter: blur(1.6px); transform: translateY(0.8px) scale(0.96); color: rgba(150, 146, 140, 0.6); } 55% { opacity: 1; filter: blur(0); }
    100% { opacity: 1; filter: none; transform: none; } }
  @keyframes a-puff { 0% { opacity: 0.85; transform: scale(0.3); } 100% { opacity: 0; transform: translate(4px, 5px) scale(1.9); } }

  /* 2 Experience */
  .a-exp { position: relative; display: flex; flex-direction: column; align-items: center; gap: 29px; padding: 96px 16px 179px; }
  /* (the wall a little darker with depth through Experience: up to 14% of the night at its foot) */
  #a-page.story .a-exp::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgba(29, 27, 24, 0), rgba(29, 27, 24, 0.14)); }
  #a-page .a-exp h2 { ${CAPS} color: ${INK}; text-align: center; }
  .a-line-box { position: relative; width: 456px; }
  .a-line { position: absolute; left: 210.6px; top: 7.4px; overflow: visible; }
  .a-time { list-style: none; display: flex; flex-direction: column; gap: 31px; }
  .a-time li { display: flex; gap: 20px; align-items: flex-start; ${CAPS} }
  .a-time .a-zig { height: 51px; }
  .a-time .a-tight { margin-top: -10.5px; }
  .a-date { width: 200px; text-align: right; color: ${MUTED}; }
  .a-mark { display: block; width: 15px; height: 15.2px; padding: 1px 1px 0 0; background: url(/about/rosette.svg) no-repeat 0 1px / 15px 15.2px; flex: none; }
  .a-role { width: 200px; display: flex; flex-direction: column; white-space: nowrap; }
  .a-role b { font-weight: 400; color: ${INK}; margin-bottom: -1px; }
  .a-role span { color: ${MUTED}; }

  /* 3 Skills */
  .a-skills { position: relative; overflow: clip; display: flex; flex-direction: column; align-items: center; gap: 52px; padding: 288px 0 217px; }
  .a-bar-dark { position: absolute; left: 24px; right: 24px; top: 20px; width: auto; color: #8f8c87; }
  #a-page .a-bar-dark h2 { ${CAPS} color: inherit; }
  .a-coin-row { display: flex; align-items: center; gap: 2px; }
  .a-sk { list-style: none; width: 229px; display: flex; flex-direction: column; gap: 34px; }
  .a-sk-l { align-items: flex-end; } .a-sk-r { align-items: flex-start; }
  .a-sk li { font: 400 15px/20px 'GFS Neohellenic', serif; letter-spacing: 1.2px; text-transform: uppercase; white-space: nowrap;
    color: rgba(236, 234, 231, 0.9); opacity: 0.4; transition: opacity 0.35s ease, color 0.35s ease; cursor: default; }
  .a-sk li.on { opacity: 1; color: #fff; }   /* (the chosen craft only: no hover highlight, fahmi) */
  .a-sk-l .i1 { padding-right: 28px; } .a-sk-l .i2 { padding-right: 40px; }
  .a-sk-r .i1 { padding-left: 28px; } .a-sk-r .i2 { padding-left: 40px; }
  .a-coin { position: relative; width: 384px; height: 384px; flex: none; }
  #a-page .a-cap { font: 400 17px/normal 'GFS Neohellenic', serif; letter-spacing: 0.3px; color: rgba(237, 235, 229, 0.62); text-align: center; }
  #a-page :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; border-radius: 3px; }

  @media (max-width: 759px) {
    .a-about { gap: 40px; padding: 14px 16px 72px; }
    .a-plaque { height: auto; transform: none; margin-bottom: 0; width: 100%; }
    .a-stone { position: relative; left: auto; top: auto; width: 100%; height: auto; aspect-ratio: 795.2 / 659.2; }
    .a-text { position: relative; width: auto !important; height: auto; overflow: visible; clip: auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; text-transform: uppercase; text-align: center;
      font-family: 'GFS Neohellenic', serif; padding-top: 32px !important; font-size: 15px; line-height: 19px; color: ${INK}; }
    .a-text p, .a-text .a-p1 { letter-spacing: 0.4px; text-shadow: none; }
    .a-line-box { width: 100%; max-width: 456px; }
    .a-date, .a-role { width: calc(50% - 28px); }
    .a-line { left: calc(50% - 17.4px); }
    .a-skills { padding: 96px 16px 96px; gap: 40px; }
    .a-coin-row { flex-direction: column; gap: 32px; }
    .a-coin { order: -1; width: min(320px, 80vw); height: min(320px, 80vw); }
    .a-sk { width: auto; gap: 14px; align-items: center !important; }
    .a-sk li { padding: 0 !important; }
  }
`;
document.head.appendChild(style);

const page = document.getElementById('a-page');
const plaqueBox = page.querySelector('.a-plaque');

// ---------------------------------------------------------------- the carved objects
// the plaque (fahmi: always the hover's look, no hover): the metal all over, dark (the stone's levels), lit by one fixed
// light from the top left (as his Figma plaque is lit) instead of the cursor's torch
const PLAQUE = { metalGrain: 0 };   // (fahmi: dark, as his Figma: the dark stone's metal levels; metalGrain 0 as the hero's)
// the coin: silver all over, so the metal's own levels are the hero's (a light, open sky in it), not the dark stone's
const COIN = { envDark: 0.08, envLight: 0.24, envKey: 0.22, metalGain: 3.3, glintGain: 0.7, metalGrain: 0 };   // (the hero hover's silver, exactly)
// its light: the hero hover's torch, held close at the top left (no hover: fahmi), and a soft key beside it
// each craft's coin (fahmi's Figma, Section 299:788: its coin sheet)
const FACE = { 'Product Design': 'coinm', 'Web App Design': 'coinc2', 'Mobile App Design': 'coina1', 'Website Design': 'coinb3',
  'Design Systems': 'coinc1', 'Brand Identity': 'coinc3', 'Pitch Deck Design': 'coine2', 'Motion & Interaction': 'coin',
  'MVP Product': 'coina2', 'Design to Code': 'coind3', 'Framer Implementation': 'coina3', 'Frontend Implementation': 'coine3' };
const COIN_TORCH = { follow: false, key: 0, rest: [-0.7, 0.7, 0.9, 3.0, 0.35] };   // (fahmi: no light following the cursor: one soft still light at the top left)
// the plaque: a real 3D object (relief-mesh.js: it turns toward the cursor), its inscription cut in the bake; the coin:
// the flat relief (relief-object.js) with the hover
const PHONE = () => window.innerWidth < 760;
const stoneEl = page.querySelector('.a-stone'), coinEl = page.querySelector('.a-coin');
const STORY = !PHONE();                                   // (fahmi's story on desktop; phones: the page as before; reduced motion: its rest, still)                           // (fahmi's story: desktop with motion; phones and reduced motion: the page as before)
const pinEl = page.querySelector('.a-pin'), storyEl = page.querySelector('.a-story');
if (STORY) page.classList.add('story');
stoneEl.__relief = createPlaqueMesh({ el: stoneEl, tune: PLAQUE, name: 'plaquen', letters: false, host: STORY ? pinEl : null,
  onTilt: STORY ? (x, y) => { storyEl.style.transform = `translateY(-50%) perspective(1400px) rotateX(${(-x).toFixed(4)}rad) rotateY(${y.toFixed(4)}rad)`; } : null });
// the coins: real 3D (relief-mesh.js) as the plaque, one face at a time (show(): the face sinks into dust, the next rises)
coinEl.__relief = createPlaqueMesh({ el: coinEl, faces: ['coin', ...Object.values(FACE).filter((f) => f !== 'coin')], base: 'coinb', lazy: true, letters: false, wall: [0x1d / 255, 0x1b / 255, 0x18 / 255], shadowRGB: '0, 0, 0', tune: COIN, torch: COIN_TORCH });
coinEl.__relief.ready.then(() => { const io2 = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io2.disconnect(); coinEl.__relief.prefetchAll(); } }); io2.observe(coinEl); }).catch(() => {});
const reliefs = [stoneEl.__relief, coinEl.__relief];

// ---------------------------------------------------------------- the story (fahmi, Figma 317:4 "About · Excavation story v1")
// On arrival: wall-coloured dust clears (A1, 0-0.6 s), the dark plaque rises out of the wall (A2, 0.6-1.5 s), the camera
// pushes in until its stone fills the window as his frame 299:913 (A3, 1.5-2.5 s), the text is carved in letter by
// letter (from 2.2 s, about 1.2 s). Scrolling on (the section pinned for 70% of a screen, the native scroll): the camera
// pulls back, the text goes, the plaque sinks back into the wall (B1, the first half) and its dust drifts down to where
// Experience starts (B2); scrolling up plays it back. Reduced motion: the close-up with its text, still.
const STORY_T = { dust: 0.6, rise0: 0.6, rise1: 1.5, zoom0: 1.5, zoom1: 2.5, carve: 2.2, carveDur: 1.2 };
const smoothK = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
const inOut = (x) => { x = Math.min(Math.max(x, 0), 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const DUST = [[828, 429, 407, 125], [108, 115, 407, 125], [203, 660, 407, 125], [513, 198, 407, 125], [678, 569, 531, 202], [-16, 290, 531, 202]];   // (his clouds, in the 1440 x 900 frame)
const dustEls = [...page.querySelectorAll('.a-dust i')];
dustEls.forEach((d, i) => { const [x, y, w, h] = DUST[i]; Object.assign(d.style, { left: x / 14.4 + '%', top: y / 9 + '%', width: w / 14.4 + '%', height: h / 9 + '%' }); });
if (STORY) {                                               // the text as letters (its words kept whole for the wrapping)
  let n = 0;
  const paras = [...page.querySelectorAll('.a-text p')].map((p) => p.textContent);
  const total = paras.join('').replace(/\s/g, '').length;
  storyEl.innerHTML = paras.map((t) => `<p>${t.split(' ').map((w) => `<span class="w">${[...w].map((ch) => `<span class="c" style="--d:${(n++ / total * (STORY_T.carveDur - 0.32)).toFixed(3)}s">${ch}</span>`).join('')}</span>`).join(' ')}</p>`).join('');
}
const story = { t: -1, t0: 0, raf: 0, rise: 0, zoom: 0, carved: false, out: 0 };
// the close-up: his frame 299:913 shows 617 x 386 of the 1004 x 670 plaque frame, its middle at (502, 402); in .a-stone's box
const ZFRAME = { w: 617, h: 386, fx: (502 - 103.9) / 795.2, fy: (402 + 2) / 659.2 };
function storyZ() { const k = plaqueBox.getBoundingClientRect().width / 1004; return Math.max(window.innerWidth / (ZFRAME.w * k), window.innerHeight / (ZFRAME.h * k)); }
const scrollOut = () => { const r = page.querySelector('.a-about').getBoundingClientRect(); return Math.min(Math.max(-r.top / (0.7 * window.innerHeight), 0), 1); };
function applyStory() {
  if (!STORY) return;
  const st = stoneEl.__relief, s = RM ? 0 : scrollOut();
  story.out = s;
  const b1 = smoothK(s / 0.5), b2 = smoothK((s - 0.5) / 0.5);
  st.zoom(story.zoom * (1 - b1), storyZ(), ZFRAME.fx, ZFRAME.fy);
  st.rise(story.rise * (1 - smoothK((s - 0.12) / 0.38)));
  storyEl.style.opacity = (1 - smoothK(s / 0.25)).toFixed(3);
  // the dust: off the wall as it clears (A1), and lifting off the plaque's foot as it sinks, then down to Experience (B1, B2)
  const tA = story.t < 0 ? 1 : Math.min(story.t / STORY_T.dust, 1), clear = smoothK(tA);
  const lift = smoothK((s - 0.2) / 0.3) * (1 - smoothK((s - 0.85) / 0.15));
  dustEls.forEach((d, i) => {
    const [x, y, w, h] = DUST[i], ox = ((x + w / 2) / 1440 - 0.5), oy = ((y + h / 2) / 900 - 0.5);
    const a = Math.max(1 - clear, lift * 0.75);
    d.style.opacity = a.toFixed(3);
    d.style.transform = `translate(${(ox * 30 * clear).toFixed(1)}vw, ${(oy * 30 * clear + 28 * b2 + 10 * lift).toFixed(1)}vh) scale(${(1 + 0.4 * clear).toFixed(3)})`;
  });
}
function storyTick(now) {
  story.raf = 0;
  story.t = (now - story.t0) / 1000;
  const T = STORY_T, t = story.t;
  story.rise = smoothK((t - T.rise0) / (T.rise1 - T.rise0));
  story.zoom = inOut((t - T.zoom0) / (T.zoom1 - T.zoom0));
  if (!story.carved && t >= T.carve) { story.carved = true; storyEl.classList.add('carve'); }
  applyStory();
  if (t < T.zoom1 + 0.05) story.raf = requestAnimationFrame(storyTick); else story.t = -1;
}
function startStory() {
  cancelAnimationFrame(story.raf);
  storyEl.classList.remove('carve'); story.carved = false;
  if (RM) { story.rise = 1; story.zoom = 1; story.t = -1; storyEl.classList.add('carve'); storyEl.querySelectorAll('.c').forEach((c) => { c.style.animation = 'none'; c.style.opacity = '1'; }); applyStory(); return; }
  story.t0 = performance.now(); story.t = 0; story.rise = 0; story.zoom = 0; applyStory();
  story.raf = requestAnimationFrame(storyTick);
}
if (STORY && !RM) window.addEventListener('scroll', () => { if (story.t < 0) applyStory(); }, { passive: true });
if (STORY) window.addEventListener('resize', () => applyStory());

// the plaque scales down with the window (its text with it) until phones, where its text goes under it
function fitPlaque() {
  const k = window.innerWidth < 760 ? 1 : Math.min(1, (document.documentElement.clientWidth - 48) / 1004);
  plaqueBox.style.setProperty('--k', k.toFixed(4));
}
fitPlaque(); window.addEventListener('resize', fitPlaque);

// ---------------------------------------------------------------- the skills: one lit at a time
const skills = [...page.querySelectorAll('.a-sk li')];
for (const li of skills) li.tabIndex = -1;
// a craft with its own coin brings it up (fahmi: Product Design the youth at the drafting board; Motion & Interaction the
// hourglass); the others leave the coin as it is, for now
// (on a click, fahmi: the motif sinks into dust, the bare coin stays, the new motif rises out of it)
for (const li of skills) {
  const f = FACE[li.textContent.trim()]; if (!f) continue;
  if (f === 'coin') li.classList.add('on');            // (the hourglass shows first: Motion & Interaction chosen, as the Figma)
  li.style.cursor = 'pointer';
  li.addEventListener('click', () => { for (const o of skills) o.classList.toggle('on', o === li); coinEl.__relief.show(f); });
  li.addEventListener('pointerenter', () => coinEl.__relief.prefetch(f));   // (its maps on the GPU before the click)
}

// ---------------------------------------------------------------- the blotch appear (the hero text's, per block)
// Each point of a block: a = big(u) x fine(u) (composite9.frag.glsl inkUp: a large noise gives each region its own
// start and rise, a fine one breaks it into fragments that close up), u over D s; drawn as a CSS mask at 1/STEP.
const D = 1.4, STEP = 3;
const RISE = 0.8;                                          // s: the plaque rising out of the wall on arrival
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
const even = (n) => { n = Math.min(Math.max(0.5 + 0.8 * n, 0), 1); return 0.5 - Math.sin(Math.asin(1 - 2 * n) / 3); };
const ss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const HIDE = 'linear-gradient(transparent, transparent)';
function setMask(el, url, w = 0, h = 0) {
  el.style.webkitMaskImage = el.style.maskImage = url;
  if (!url || url === HIDE) return;
  el.style.webkitMaskSize = el.style.maskSize = `${w}px ${h}px`; el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat';
}
function fields(el, w, h, seed) {
  const key = w + 'x' + h + ':' + seed;
  if (el.__F && el.__F.key === key) return el.__F;
  const big = new Float32Array(w * h), rise = new Float32Array(w * h), fine = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * STEP + seed * 97, y = j * STEP + seed * 31, k = j * w + i;   // (CSS px: the same blotch size everywhere)
    big[k] = even(vn(x / 30, y / 30) + 0.3 * vn(x / 13 + 5, y / 13 + 2)) * 0.5 - 0.12;
    rise[k] = 0.35 + 0.2 * even(vn(x / 34 + 6.4, y / 34 + 6.4));
    fine[k] = even(vn(x / 7 + 2.7, y / 7 + 2.7) + 0.4 * vn(x / 15 + 9.1, y / 15 + 9.1));   // (a little coarser than the hero's: the mask is drawn at 1/STEP)
  }
  return (el.__F = { key, big, rise, fine });
}
function reveal(el, dir = 1, done = () => {}, dur = D) {   // dir 1: in; -1: out (backwards, faster)
  if (el.__rv) el.__rv.stop();
  if (el.__relief) {                                       // a carved object: the same blotches in its own shader
    let raf = 0; const t0 = performance.now();
    const stop = () => { cancelAnimationFrame(raf); el.__rv = null; };
    el.__rv = { stop };
    const step = (now) => {
      const k = Math.min((now - t0) / 1000 / dur, 1);
      el.__relief.appear(dir > 0 ? k : 1 - k);
      if (k >= 1) { stop(); el.__shown = dir > 0; done(); return; }
      raf = requestAnimationFrame(step);
    };
    el.__relief.appear(dir > 0 ? 0 : 1); raf = requestAnimationFrame(step);
    return;
  }
  const bw = el.offsetWidth, bh = el.offsetHeight, w = Math.max(1, Math.ceil(bw / STEP)), h = Math.max(1, Math.ceil(bh / STEP));
  const F = fields(el, w, h, dir > 0 ? 1 : 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), img = g.createImageData(w, h);
  const paint = (u) => {
    const u2 = 1.6 * u + 0.15;
    for (let k = 0, n = w * h; k < n; k++) img.data[k * 4 + 3] = Math.round(ss(F.big[k], F.big[k] + F.rise[k], u) * ss(F.fine[k] - 0.3, F.fine[k] + 0.3, u2) * 255);
    g.putImageData(img, 0, 0); setMask(el, `url(${cv.toDataURL()})`, w * STEP, h * STEP);
  };
  let raf = 0; const t0 = performance.now();
  const stop = () => { cancelAnimationFrame(raf); el.__rv = null; };
  el.__rv = { stop };
  const step = (now) => {
    const k = Math.min((now - t0) / 1000 / dur, 1), u = dir > 0 ? k : 1 - k;
    if (k >= 1) { stop(); setMask(el, dir > 0 ? '' : HIDE); el.__shown = dir > 0; done(); return; }
    paint(u); raf = requestAnimationFrame(step);
  };
  paint(dir > 0 ? 0 : 1); raf = requestAnimationFrame(step);
}

// the blocks: the first screen's come in at once; the rest as they scroll into view; the timeline's rows as its line
// reaches them
const rows = [...page.querySelectorAll('.a-time li:not(.a-zig)')];
// (the plaque itself is simply there; its inscription comes in, in its shader; on phones its HTML text instead)
const blocks = [page.querySelector('.a-about .a-bar'), PHONE() ? page.querySelector('.a-text') : stoneEl,
  page.querySelector('.a-exp h2'), ...rows,
  page.querySelector('.a-skills .a-bar'), ...page.querySelectorAll('.a-sk'), page.querySelector('.a-cap')];   // (the coin too is simply there)
const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };

// the timeline's line: follows the scroll both ways, like a progress bar (fahmi): drawn as the box's top passes 70% of
// the window, down to its bottom there, and taken back as it is scrolled back up. Each row comes in as the line's tip
// reaches its dot and goes out again (its own blotches, backwards) when the tip goes back above it, turning round
// from wherever it is.
const lineBox = page.querySelector('.a-line-box'), path = page.querySelector('.a-line path');
const LEN = path.getTotalLength();
path.style.strokeDasharray = `${LEN} ${LEN}`;
const ROW_OUT = 0.8;                                       // s: a row going out (as "← Home" takes the blocks out); in: D
function rowTo(row, dir) {                                 // dir 1: in, -1: out
  if (row.__rv && row.__rv.dir === dir) return;
  let u = row.__rv && row.__rv.dir ? row.__u : (row.__shown ? 1 : 0);
  if (row.__rv) row.__rv.stop();
  if (dir > 0 ? u >= 1 : u <= 0) return;
  const w = Math.max(1, Math.ceil(row.offsetWidth / STEP)), h = Math.max(1, Math.ceil(row.offsetHeight / STEP));
  const F = fields(row, w, h, 1);                          // (the same blotches both ways: out is in, backwards)
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), img = g.createImageData(w, h);
  const paint = (u) => {
    const u2 = 1.6 * u + 0.15;
    for (let k = 0, n = w * h; k < n; k++) img.data[k * 4 + 3] = Math.round(ss(F.big[k], F.big[k] + F.rise[k], u) * ss(F.fine[k] - 0.3, F.fine[k] + 0.3, u2) * 255);
    g.putImageData(img, 0, 0); setMask(row, `url(${cv.toDataURL()})`, w * STEP, h * STEP);
  };
  const rate = dir > 0 ? 1 / D : 1 / ROW_OUT;
  let raf = 0, last = performance.now();
  const stop = () => { cancelAnimationFrame(raf); row.__rv = null; };
  row.__rv = { stop, dir }; row.__u = u; row.__shown = false;
  const step = (now) => {
    u = Math.min(Math.max(u + dir * rate * (now - last) / 1000, 0), 1); last = now; row.__u = u;
    if (dir > 0 ? u >= 1 : u <= 0) { stop(); setMask(row, dir > 0 ? '' : HIDE); row.__shown = dir > 0; return; }
    paint(u); raf = requestAnimationFrame(step);
  };
  paint(u); raf = requestAnimationFrame(step);
}
function drawLine() {
  if (RM) { path.style.strokeDashoffset = '0'; return; }
  const r = lineBox.getBoundingClientRect(), drawn = Math.min(Math.max((window.innerHeight * 0.7 - r.top) / r.height, 0), 1);
  path.style.strokeDashoffset = (LEN * (1 - drawn)).toFixed(1);
  if (!arrived || leaving) return;
  const reach = r.top + drawn * r.height;
  for (const row of rows) rowTo(row, row.getBoundingClientRect().top + 8 <= reach ? 1 : -1);
}

// Experience to Skills (fahmi, after his reference): no edge between them. The page's colour (the two sections have
// none of their own) turns from the wall's to the Skills' dark as the Skills' top goes up the window, from 60% of it
// to 15% (after the timeline has been read), the whole screen at once, and back on the way up; the timeline sinks into the dark with it. The Skills' text
// waits for the dark (DARK) and comes in then; the coin rises out of the black once it is in sight (COIN_IN s) and
// goes back into it when the page turns light again.
const expEl = page.querySelector('.a-exp'), skillsEl = page.querySelector('.a-skills');
const skBlocks = [page.querySelector('.a-skills .a-bar'), ...page.querySelectorAll('.a-sk'), page.querySelector('.a-cap')];
const WALL = [0xec, 0xeb, 0xe9], NIGHT = [0x1d, 0x1b, 0x18], DARK = 0.85, COIN_IN = 1.6, COIN_OUT = 0.6;
const smooth = (x) => x * x * (3 - 2 * x);
const darkNow = () => smooth(Math.min(Math.max((0.6 - skillsEl.getBoundingClientRect().top / window.innerHeight) / 0.45, 0), 1));   // (fahmi: the timeline stays clear on the wall while it is read)
const waits = (b) => !RM && skBlocks.includes(b);         // (the Skills' text: blend() brings it in, and takes it out)
const LIGHT = 0.7;                                         // (below this dark the Skills' text goes out again)
let bgKey = '', coinA = RM ? 1 : 0, coinTo = coinA, coinRaf = 0, coinLast = 0;
coinEl.style.opacity = String(coinA);
function coinStep(now) {
  const dt = Math.min((now - coinLast) / 1000, 0.05); coinLast = now;
  coinA = coinTo > coinA ? Math.min(coinTo, coinA + dt / COIN_IN) : Math.max(coinTo, coinA - dt / COIN_OUT);
  coinPaint(darkNow());
  coinRaf = coinA !== coinTo ? requestAnimationFrame(coinStep) : 0;
}
// the Skills' text and coin dim with the dark (never grey on the light, however fast the scroll back up)
const lit = (dark) => Math.min(Math.max((dark - 0.5) / (DARK - 0.5), 0), 1);
function coinPaint(dark) { coinEl.style.opacity = (smooth(coinA) * lit(dark)).toFixed(3); }
function blend() {
  const dark = darkNow(), c = WALL.map((a, i) => Math.round(a + (NIGHT[i] - a) * dark)), key = c.join(',');
  if (key !== bgKey) { bgKey = key; document.documentElement.style.backgroundColor = `rgb(${key})`; }
  expEl.style.opacity = (1 - dark).toFixed(3);
  const l = lit(dark).toFixed(3);
  for (const b of skBlocks) b.style.opacity = l;
  coinPaint(dark);
  if (RM || !arrived || leaving) return;
  if (dark >= DARK) { for (const b of skBlocks) if (inView(b)) rowTo(b, 1); }   // (in: as the rows, from wherever it is)
  else if (dark < LIGHT) for (const b of skBlocks) rowTo(b, -1);
  const r = coinEl.getBoundingClientRect(), seen = (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) / r.height;
  const to = dark >= DARK && seen > 0.35 ? 1 : dark < 0.5 ? 0 : coinTo;
  if (to !== coinTo) { coinTo = to; if (!coinRaf) { coinLast = performance.now(); coinRaf = requestAnimationFrame(coinStep); } }
}
window.addEventListener('scroll', blend, { passive: true });
window.addEventListener('resize', blend);

let arrived = false, leaving = false, io = null;
function arrive() {
  for (const b of blocks) { b.__shown = false; if (b.__relief) b.__relief.appear(0); else setMask(b, HIDE); }
  const st = stoneEl.__relief;
  if (st.rise) st.rise(0);                                  // the plaque flat in the wall: it rises first
  document.documentElement.classList.remove('a-wait');
  arrived = true;
  for (const b of blocks) if (!rows.includes(b) && b !== stoneEl && inView(b) && !waits(b)) reveal(b, 1, () => {}, 1.0);
  // (fahmi: as the hero's: the plaque rises out of the wall over RISE s, its letters start halfway)
  if (STORY) { stoneEl.__shown = true; startStory(); }
  else if (st.play) st.play(1, RISE, () => { stoneEl.__shown = true; });
  else reveal(stoneEl);
  io = io || new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !e.target.__shown && !e.target.__rv && !leaving && !waits(e.target)) reveal(e.target); }, { threshold: 0.2 });
  for (const b of blocks) if (!rows.includes(b) && b !== stoneEl) io.observe(b);
  drawLine(); blend();
}
window.addEventListener('scroll', drawLine, { passive: true });
window.addEventListener('resize', drawLine);

// ← Home: the blocks in view go the same way backwards, then to the hero (back in history if that is where we came from)
const back = page.querySelector('.a-back');
back.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}
  const go = () => { if (same && history.length > 1) history.back(); else location.href = back.href; };
  if (RM) { go(); return; }
  leaving = true;
  const out = blocks.filter((b) => inView(b) && b.__shown !== false);
  if (!out.length) { go(); return; }
  // (the same timing backwards: the letters go, the plaque sinks into the wall from their middle)
  if (STORY && scrollOut() < 0.5) {                       // (the story backwards, quickly: text out, camera back, into the wall)
    const t0 = performance.now(), z0 = story.zoom, r0 = story.rise;
    const others = out.filter((b) => b !== stoneEl); others.forEach((b) => reveal(b, -1, () => {}, 0.6));
    const step = (now) => { const k = Math.min((now - t0) / 900, 1);
      storyEl.style.opacity = (1 - smoothK(k / 0.3)).toFixed(3);
      story.zoom = z0 * (1 - inOut(k / 0.6)); story.rise = r0 * (1 - smoothK((k - 0.45) / 0.55)); applyStory();
      if (k < 1) requestAnimationFrame(step); else go(); };
    requestAnimationFrame(step); return;
  }
  const st = stoneEl.__relief, sink = out.includes(stoneEl) && st.play;
  let n = out.length + (sink ? 1 : 0);
  const one = () => { if (--n === 0) go(); };
  for (const b of out) reveal(b, -1, one, b === stoneEl ? 0.6 : 0.8);
  if (sink) setTimeout(() => st.play(-1, 0.8, () => {}, one), 300);
});

// Wait for the font (and the plaque, briefly), then come in. Back/forward from the cache: come in again.
const font = document.fonts ? document.fonts.load(`20px 'GFS Neohellenic'`).catch(() => {}) : null;
const plaqueReady = Promise.race([reliefs[0] ? reliefs[0].ready.catch(() => {}) : null, new Promise((r) => setTimeout(r, 1200))]);
if (RM) { document.documentElement.classList.remove('a-wait'); drawLine(); blend(); }
else Promise.all([font, plaqueReady]).then(() => requestAnimationFrame(arrive));
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  leaving = false;
  if (RM) { document.documentElement.classList.remove('a-wait'); for (const b of blocks) if (b.__relief) b.__relief.appear(1); else setMask(b, ''); return; }
  for (const b of blocks) if (b.__rv) b.__rv.stop();
  arrive();
});

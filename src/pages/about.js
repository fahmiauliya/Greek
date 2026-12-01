// The About page (/about, pages/about.html), from fahmi's Figma (Portfolio v1.0, "About + Experience v3", 282:240), at
// its 1440 px frame's measures:
// - About (#ecebe9): "← Home" and "001" at the top, the plaque (1004 x 670) with the three paragraphs on it (white
//   capitals, 20 / 22 px, a 644 px column from 252 px down). The plaque is the hero pipeline's carved stone (the
//   reference: tools/ref/about/plaque.png; src/sections/relief-object.js), drawn still, with the hero's hover on it
//   (no hover on it: fahmi); the plaque is simply there, its text comes in. The design's
//   specks of dust over the wall.
// - Experience: the timeline (dates, rosette markers, roles), its line (with the zigzag crack after the first row)
//   drawn as the page scrolls, each row coming in as the line reaches it.
// - Skills (#101010, fahmi Dec 2: the home showcase's colour as it shows, measured 15-17 in the middle; was #1d1b18): "Skills" and "003", six crafts each side of the coin (the hero pipeline's again, from his coin;
//   silver all over, the torch's glints on hover), the caption under it; a craft under the cursor lights up.
// - The arrival (from the hero's "Fahmi" hand-off, which ends on this wall's colour): each block comes in as soft
//   blotches at random places (the hero text's own appear: composite9.frag.glsl inkUp), the first screen at once and
//   the rest as they scroll into view; "← Home" plays it backwards, then goes. Reduced motion: none.
// - Phones: a taller plaque (its plain field longer: public/about/phone/plaquep) the width of the screen, its text on
//   its field as HTML; the long roles wrap in their column; the coin sticks at the top of the screen while the skills
//   scroll up across it, the name on its middle lighting up and turning the coin to its face (scrollSkills()).
// (The contact footer of the page before: archive/src/about-v1.js, for later.)
import { createPlaqueMesh } from '../sections/relief-mesh.js';
import * as BR from '../core/blotch-reveal.js';
import { wallReady } from './about-wall.js';                               // the wall behind the sections (fahmi, Nov 30)
import { createProjectCta } from '../sections/project-cta.js';            // the contact section at the end (as the home page's)
import { createBalloonWall } from '../sections/cta-balloon-wall.js';
// the sound icon (the room loop on and off) and the buttons' tap (src/core/sound-ui.js): loaded in idle time once
// the page has shown, so it never holds the page up
(('requestIdleCallback' in window) ? (fn) => requestIdleCallback(fn, { timeout: 2500 }) : (fn) => setTimeout(fn, 800))(
  () => import('../core/sound-ui.js').then(({ mountSoundUi }) => mountSoundUi()));

const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const INK = '#1d1b18', MUTED = '#6b6862';
// the phone plaque (pack_relief.py plaquep, 1152 wide): its size, and its plain field's box less the text's margins
// (% of the stone from the left, right, top and bottom)
const PLAQUE_P = { w: 1152, h: 1437, x0: 12.2, x1: 12.2, y0: 21, y1: 7 };   // (its field: 7.3 - 92.5% across, 19.6 - 94.6% down)
const CAPS = `font: 400 12px/16.8px 'GFS Neohellenic', serif; letter-spacing: 0.48px; text-transform: uppercase;`;

const style = document.createElement('style');
style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url(/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); font-weight: 400; font-display: block; }
  body { margin: 0; color: ${INK}; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  #a-page { position: relative; overflow-x: clip; }
  #a-page h1, #a-page h2, #a-page p, #a-page ol, #a-page ul { margin: 0; padding: 0; font: inherit; }
  .a-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .a-bar { display: flex; justify-content: center; align-items: center; width: 100%; ${CAPS} color: ${MUTED}; position: relative; z-index: 2; }
  /* Back (fahmi's reference): "Back" alone in the middle; on hover "to Home" slides in after it from the right, "to" a
     little ahead, and the group stays centred ("Back" moves left by half of it); out the same way backwards, quicker */
  .a-back { position: relative; display: inline-block; color: inherit; text-decoration: none; outline: none; white-space: nowrap;
    padding: 8px calc(var(--a-tw, 0px) / 2 + 6px); margin: -8px 0; transition: color 0.35s ease; }   /* (a still hit box as wide as "Back to Home" centred, round "Back": only the words move, fahmi's flicker) */
  .a-in { position: relative; display: inline-block; transform: translateX(0); transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-to { position: absolute; left: 100%; top: 0; padding-left: 0.32em; }
  .a-to span { display: inline-block; opacity: 0; transform: translateX(30px);
    transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
  .a-back:hover, .a-back:focus-visible { color: ${INK}; transition: color 0.6s ease; }
  .a-back:hover .a-in, .a-back:focus-visible .a-in { transform: translateX(calc(var(--a-tw, 0px) / -2)); transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span, .a-back:focus-visible .a-to span { opacity: 1; transform: none;
    transition: opacity 0.35s ease, transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
  .a-back:hover .a-to span + span, .a-back:focus-visible .a-to span + span { transition-delay: 0.05s; }
  @media (hover: none) { .a-to { display: none; } .a-back { padding-inline: 6px; } .a-back:hover .a-in { transform: none; } }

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
  .a-text .a-p1 { letter-spacing: 1.3px; text-shadow: 0 -0.5px 0.3px rgba(0,0,0,0.55), 0 1px 0.3px rgba(255,255,255,0.1); }

  /* 2 Experience */
  .a-exp { position: relative; display: flex; flex-direction: column; align-items: center; gap: 29px; padding: 96px 16px 179px; }
  #a-page .a-exp h2 { ${CAPS} color: ${INK}; text-align: center; }
  .a-line-box { position: relative; width: 456px; }
  .a-line { position: absolute; left: 210.6px; top: 7.4px; overflow: visible; }
  .a-time { list-style: none; display: flex; flex-direction: column; gap: 31px; }
  .a-time li { display: flex; gap: 20px; align-items: flex-start; ${CAPS} }
  .a-time .a-zig { height: 51px; }
  .a-time .a-tight { margin-top: -10.5px; }
  .a-date { width: 200px; text-align: right; color: ${MUTED}; }
  .a-mark { display: block; position: relative; z-index: 1; width: 15px; height: 15.2px; padding: 1px 1px 0 0; flex: none; }   /* (fahmi, Nov 28: above the line) */
  /* (fahmi, Nov 28: the rosette on the line's middle, 228 px in the 456 px box; phones: the box's middle. Dec 1: "the
     flower area like a place properly provided, not the flower covering the line": no halo over the line any more, the
     line itself has a gap at every rosette from the start (lineGaps() below), and the rosette blooms into it) */
  .a-mark::after { content: ''; position: absolute; left: 0.5px; top: 1px; width: 15px; height: 15.2px; background: url(/about/rosette-mark.svg) no-repeat 0 0 / 15px 15.2px; }
  .a-role { width: 200px; display: flex; flex-direction: column; white-space: nowrap; }
  .a-role b { font-weight: 400; color: ${INK}; margin-bottom: -1px; }
  .a-role span { color: ${MUTED}; }

  /* 3 Skills */
  .a-skills { position: relative; overflow: clip; display: flex; flex-direction: column; align-items: center; gap: 52px; padding: 96px 0 217px; }
  #a-page .a-sk-title { ${CAPS} color: rgba(236, 234, 231, 0.9); text-align: center; margin-bottom: -23px; }   /* (centred like Experience's, fahmi: 96 px below the section's top, 29 px above the row, as there) */
  .a-coin-row { display: flex; align-items: center; gap: 2px; }
  .a-sk { list-style: none; width: 229px; display: flex; flex-direction: column; gap: 34px; }
  .a-sk-l { align-items: flex-end; } .a-sk-r { align-items: flex-start; }
  .a-sk li { font: 400 16px/22px 'GFS Neohellenic', serif; letter-spacing: 1.2px; text-transform: uppercase; white-space: nowrap;
    color: rgba(236, 234, 231, 0.9); opacity: 0.4; transition: opacity 0.35s ease, color 0.35s ease; cursor: default; }
  .a-sk li.on { opacity: 1; color: #fff; }   /* (the chosen craft only: no hover highlight, fahmi) */
  .a-sk-l .i1 { padding-right: 28px; } .a-sk-l .i2 { padding-right: 40px; }
  .a-sk-r .i1 { padding-left: 28px; } .a-sk-r .i2 { padding-left: 40px; }
  .a-coin { position: relative; width: 384px; height: 384px; flex: none; }
  #a-page .a-cap { font: 400 18px/normal 'GFS Neohellenic', serif; letter-spacing: 0.3px; color: rgba(237, 235, 229, 0.62); text-align: center; }
  #a-page :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; border-radius: 3px; }

  @media (max-width: 759px) {
    .a-about { gap: 40px; padding: 14px 16px 72px; }
    /* (26 Nov, fahmi: the text inside the box) the taller phone plaque (public/about/phone/plaquep: the same stone, its
       plain field longer) with the three paragraphs on its field as HTML, the desktop letters' light carved look,
       sized with the plaque (cqw: the same lines at every phone width, 12 px at 393, 11 at 360) */
    .a-plaque { height: auto; transform: none; margin-bottom: 0; width: 100%; container-type: inline-size; }
    .a-stone { position: relative; left: auto; top: auto; width: 100%; height: auto; aspect-ratio: ${PLAQUE_P.w} / ${PLAQUE_P.h}; }
    .a-text { position: absolute; left: ${PLAQUE_P.x0}%; right: ${PLAQUE_P.x1}%; top: ${PLAQUE_P.y0}%; bottom: ${PLAQUE_P.y1}%; width: auto !important; height: auto; overflow: visible; clip: auto;
      box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 0.75em; text-transform: uppercase; text-align: center;
      font-family: 'GFS Neohellenic', serif; font-size: 3.36cqw; line-height: 1.25; color: rgba(242, 241, 238, 0.92); }
    .a-text p, .a-text .a-p1 { letter-spacing: 0.033em; text-shadow: 0 -0.6px 0.3px rgba(0,0,0,0.6), 0 0.8px 0.3px rgba(255,255,255,0.1); }
    .a-line-box { width: 100%; max-width: 456px; }
    .a-date, .a-role { width: calc(50% - 28px); }
    .a-role { white-space: normal; }   /* (fahmi: the long roles on two lines in their column, never cut; the line follows: fitLine()) */
    .a-line { left: calc(50% - 17.4px); }
    /* (26 Nov, fahmi: the coin stuck at the top, the skills running up across it) the coin is sticky (24 px from the
       top) for as long as its row is on screen; the twelve names scroll over it, one every 60 px, padded so the first
       starts on the coin's middle and the last reaches it as the row ends (the coin lets go there; #a-page: over the
       page's ul reset). The name on the
       middle is the chosen one (scrollSkills()). */
    .a-skills { padding: 96px 16px max(96px, calc(100lvh - var(--cs) - 40px)); gap: 40px; --cs: min(320px, 80vw); --pitch: 60px; }   /* (the room below for the last name to reach the coin's middle: the page ends here) */
    .a-coin-row { flex-direction: column; align-items: stretch; gap: 0; width: 100%; }
    .a-coin { order: -1; position: sticky; top: 24px; z-index: 0; align-self: center; width: var(--cs); height: var(--cs); }
    .a-sk { position: relative; z-index: 1; width: auto; gap: 0; align-items: center !important; }
    #a-page .a-sk-l { margin-top: calc(var(--cs) * -1); padding-top: calc(var(--cs) / 2 - var(--pitch) / 2); }
    #a-page .a-sk-r { padding-bottom: calc(var(--cs) / 2 - var(--pitch) / 2); }
    .a-sk li { padding: 0 !important; height: var(--pitch); display: flex; align-items: center; justify-content: center;
      text-shadow: 0 0 10px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.6); }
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
stoneEl.__relief = PHONE()
  ? createPlaqueMesh({ el: stoneEl, tune: PLAQUE, name: 'plaquep', dir: '/about/phone/', letters: false })   // (phones: the taller plain plaque, its text the HTML on it)
  : /[?&]moss=baked\b/.test(location.search) ? createPlaqueMesh({ el: stoneEl, tune: PLAQUE, letterMaps: true, name: 'mossplaque', nName: 'plaquen' })   // (the moss baked in Blender: make_mossplaque.py, bake_mossplaque.sh; a preview)
  : /[?&]moss=(full|rich)\b/.test(location.search) ? createPlaqueMesh({ el: stoneEl, tune: PLAQUE, letterMaps: true, moss: /[?&]moss=rich\b/.test(location.search) ? { map: '/about/plaque-moss-rich.webp', hmap: '/about/plaque-moss-rich-h.webp' } : { map: '/about/plaque-moss.webp', hmap: '/about/plaque-moss-h.webp' } })   // (the painted moss, earlier versions to compare)
  : /[?&]moss=off\b/.test(location.search) ? createPlaqueMesh({ el: stoneEl, tune: PLAQUE, letterMaps: true })   // (no moss: the page as it was)
  : createPlaqueMesh({ el: stoneEl, tune: PLAQUE, letterMaps: true, mossHover: { dir: '/about/', name: 'mossplaque', grow: '/about/mossplaque-grow.webp' } });   // (fahmi, Nov 26: the baked moss grows round the cursor; desktop with a mouse only)
// the coins: real 3D (relief-mesh.js) as the plaque, one face at a time (show(): the face sinks into dust, the next rises)
// (perf, 26 Nov) the coin is made, and its maps fetched, once the page has come in (startCoin in arrive(), after its
// first paint; the page is hidden until then, so it is never scrolled to first): it is out of sight (opacity 0) until
// the Skills turn dark, two screens down
let coinStarted = false;
function startCoin() {
  if (coinStarted) return; coinStarted = true;
  // (phones, 26 Nov: the scrolled skills) the first face is Product Design's, the first name on the coin; the maps are
  // public/about/phone/'s, 768 px (the coin is 320 css px at most: 3.0 MB for all thirteen, not 23), and all of them are
  // fetched ahead once the Skills are two screens away, so each face is there as its name comes to the coin's middle
  const first = PHONE() ? FACE[skills[0].textContent.trim()] : 'coin';
  coinEl.__relief = createPlaqueMesh({ el: coinEl, faces: [first, ...Object.values(FACE).filter((f) => f !== first)], base: 'coinb', lazy: true, letters: false, wall: [0x10 / 255, 0x10 / 255, 0x10 / 255], shadowRGB: '0, 0, 0', tune: COIN, torch: COIN_TORCH, ...(PHONE() ? { dir: '/about/phone/' } : {}) });
  coinEl.__relief.ready.then(() => { const io2 = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io2.disconnect(); coinEl.__relief.prefetchAll(); } }, PHONE() ? { rootMargin: '0px 0px 200% 0px' } : {}); io2.observe(coinEl); }).catch(() => {});
  if (PHONE()) coinEl.__relief.ready.then(() => { if (skFace && skFace !== first) coinEl.__relief.show(skFace); }).catch(() => {});   // (the name on the middle before the coin was ready)
}
const reliefs = [stoneEl.__relief];

// the plaque scales down with the window (its text with it) until phones, where its text goes under it
function fitPlaque() {
  const k = window.innerWidth < 760 ? 1 : 0.8 * Math.min(1, (document.documentElement.clientWidth - 48) / 1004);   // (fahmi: 0.8 of the design's size)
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
  if (PHONE() ? li === skills[0] : f === 'coin') li.classList.add('on');   // (the hourglass shows first: Motion & Interaction chosen, as the Figma; phones: the first name, on the coin's middle)
  li.style.cursor = 'pointer';
  li.addEventListener('click', () => {
    if (PHONE()) { skillTo(li); return; }
    for (const o of skills) o.classList.toggle('on', o === li); startCoin(); coinEl.__relief.show(f);
  });
  li.addEventListener('pointerenter', () => { if (coinEl.__relief) coinEl.__relief.prefetch(f); });   // (its maps on the GPU before the click)
}
// (phones, 26 Nov, fahmi: "the coin stuck at the top and the skill run at the top of it") the name nearest the coin's
// middle is the chosen one: it lights up and the coin turns to its face (show(): the face sinks, the next rises; on a
// fast scroll the latest wins, one morph at a time, never a queue). Native scroll only: no snapping. A tap on a name
// scrolls it to the coin's middle (the scroll then chooses it, as any scroll).
let skActive = PHONE() ? skills[0] : null, skFace = skActive ? FACE[skActive.textContent.trim()] : null, skRaf = 0;
const coinMid = () => { const r = coinEl.getBoundingClientRect(); return r.top + r.height / 2; };
const liMid = (li) => { const r = li.getBoundingClientRect(); return r.top + r.height / 2; };
function scrollSkills() {
  skRaf = 0;
  if (!PHONE()) return;
  const sr = skillsEl.getBoundingClientRect(); if (sr.bottom < 0 || sr.top > window.innerHeight) return;
  const y = coinMid(); let best = null, bd = Infinity;
  for (const li of skills) { const d = Math.abs(liMid(li) - y); if (d < bd) { bd = d; best = li; } }
  if (!best || best === skActive) return;
  skActive = best; skFace = FACE[best.textContent.trim()];
  for (const o of skills) o.classList.toggle('on', o === best);
  startCoin(); coinEl.__relief.show(skFace);
}
// (the coin is sticky at 24 px: while its row is on screen a name's distance from the middle is the scroll it needs)
function skillTo(li) { window.scrollTo({ top: window.scrollY + liMid(li) - (24 + coinEl.offsetHeight / 2), behavior: RM ? 'auto' : 'smooth' }); }
window.addEventListener('scroll', () => { if (!skRaf) skRaf = requestAnimationFrame(scrollSkills); }, { passive: true });

// ---------------------------------------------------------------- the blotch appear (the hero text's, per block)
// Each point of a block: a = big(u) x fine(u) (composite9.frag.glsl inkUp: a large noise gives each region its own
// start and rise, a fine one breaks it into fragments that close up), u over D s; drawn as a CSS mask at 1/STEP.
const D = BR.D, STEP = BR.STEP;
const RISE = 0.8;                                          // s: the plaque rising out of the wall on arrival
const HIDE = BR.HIDE, setMask = BR.setMask, fields = BR.fields, reveal = BR.reveal, rowTo = BR.rowTo;   // (src/core/blotch-reveal.js: shared with the other pages)

// the blocks: the first screen's come in at once; the rest as they scroll into view; the timeline's rows as its line
// reaches them
const rows = [...page.querySelectorAll('.a-time li:not(.a-zig)')];
// (the plaque itself is simply there; its inscription comes in, in its shader; on phones its HTML text instead)
const plaqueText = PHONE() ? page.querySelector('.a-text') : stoneEl;   // (the plaque's text: in its shader; on phones the HTML on it)
const blocks = [page.querySelector('.a-about .a-bar'), plaqueText,
  page.querySelector('.a-exp h2'), ...rows,
  page.querySelector('.a-sk-title'), ...page.querySelectorAll('.a-sk'), page.querySelector('.a-cap')];   // (the coin too is simply there)
const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };

// the timeline's line: follows the scroll both ways, like a progress bar (fahmi): drawn as the box's top passes 70% of
// the window, down to its bottom there, and taken back as it is scrolled back up. Each row comes in as the line's tip
// reaches its dot and goes out again (its own blotches, backwards) when the tip goes back above it, turning round
// from wherever it is.
const lineBox = page.querySelector('.a-line-box'), path = page.querySelector('.a-line path');
let LEN = path.getTotalLength();
path.style.strokeDasharray = `${LEN} ${LEN}`;
// (phones, 26 Nov) the long roles wrap to two lines, so the rows below the crack sit lower: the line's last straight
// run (V380.1) is drawn on to the last rosette as it is now (373.67 px down the box when no role wraps)
const lineSvg = page.querySelector('.a-line'), lastMark = rows[rows.length - 1].querySelector('.a-mark'), D0 = path.getAttribute('d');
let lineK = '';
function fitLine() {
  const d = PHONE() ? Math.max(0, lastMark.getBoundingClientRect().top - lineBox.getBoundingClientRect().top - 373.67) : 0;
  const k = d.toFixed(1); if (k === lineK) return; lineK = k;
  const h = 380.7 + d;
  path.setAttribute('d', d ? D0.replace(/V380\.1(?=[^V]*$)/, 'V' + (380.1 + d).toFixed(2)) : D0);
  lineSvg.setAttribute('height', h.toFixed(2)); lineSvg.setAttribute('viewBox', `0 0 39.29 ${h.toFixed(2)}`);
  LEN = path.getTotalLength(); path.style.strokeDasharray = `${LEN} ${LEN}`;
}
if (PHONE()) { fitLine(); if (document.fonts) document.fonts.ready.then(() => { fitLine(); drawLine(); }); }
window.addEventListener('resize', () => { if (PHONE() || (lineK && lineK !== '0.0')) fitLine(); });
// (fahmi, Dec 1: "the flower area like a place properly provided, not the flower covering the line") a gap in the line
// at every rosette, there from the start: the line stops just above each rosette and goes on just below it, so as it is
// drawn its tip passes an empty place kept for the rosette, and the rosette blooms into it (before, the line ran through
// the spot and the rosette, with a halo in the page's colour, came in over it). A mask on the line: all of it shown but a
// short cut at each rosette's middle, as long as the halo kept clear. The cuts are placed from the rosettes themselves
// (so phones, wrapped roles and fitLine() are followed), checked each time the line is drawn, changed only if they moved
const SVGNS = 'http://www.w3.org/2000/svg', marks = rows.map((r) => r.querySelector('.a-mark'));
const GAP_UP = 9.0, GAP_DOWN = 9.5;                         // px from a rosette's middle: where the line stops, goes on
const gaps = document.createElementNS(SVGNS, 'mask');
gaps.id = 'a-line-gaps'; gaps.setAttribute('maskUnits', 'userSpaceOnUse');
lineSvg.prepend(gaps); path.setAttribute('mask', 'url(#a-line-gaps)');
let gapK = '';
function lineGaps() {
  const s = lineSvg.getBoundingClientRect(), k = s.width / 39.29 || 1, h = parseFloat(lineSvg.getAttribute('height')) || 380.7;
  const at = marks.map((m) => { const r = m.getBoundingClientRect(); return [(r.left - s.left) / k + 8, (r.top - s.top) / k + 8.6]; });
  const key = at.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' ' + h;
  if (key === gapK) return; gapK = key;
  const rect = (x, y, w, hh, fill) => {
    const e = document.createElementNS(SVGNS, 'rect');
    e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', w); e.setAttribute('height', hh); e.setAttribute('fill', fill);
    return e;
  };
  gaps.setAttribute('x', -40); gaps.setAttribute('y', -40); gaps.setAttribute('width', 120); gaps.setAttribute('height', (h + 80).toFixed(2));
  gaps.replaceChildren(rect(-40, -40, 120, (h + 80).toFixed(2), '#fff'),
    ...at.map(([x, y]) => rect((x - 6).toFixed(2), (y - GAP_UP).toFixed(2), 12, GAP_UP + GAP_DOWN, '#000')));
}
function drawLine() {
  lineGaps();
  if (RM) { path.style.strokeDashoffset = '0'; return; }
  const r = lineBox.getBoundingClientRect(), drawn = Math.min(Math.max((window.innerHeight * 0.7 - r.top) / r.height, 0), 1);
  path.style.strokeDashoffset = (LEN * (1 - drawn)).toFixed(1);
  if (!arrived || leaving) return;
  const reach = r.top + drawn * r.height;
  for (const row of rows) rowTo(row, row.getBoundingClientRect().top + 8 <= reach ? 1 : -1);
}

// Experience to Skills (fahmi, after his reference): no edge between them. The page's colour (the two sections have
// none of their own) turns from the wall's to the Skills' dark as the Skills' top goes up the window, from 55% of it
// to 30%, the whole screen at once, and back on the way up; the timeline sinks into the dark with it (its rosettes'
// backing in the same colour, every frame). The Skills' text waits for the dark (DARK) and comes in then; the coin
// rises out of the black with it (COIN_IN s) and goes back into it when the page turns light again.
const expEl = page.querySelector('.a-exp'), timeEl = page.querySelector('.a-time'), skillsEl = page.querySelector('.a-skills');
const skBlocks = [page.querySelector('.a-sk-title'), ...page.querySelectorAll('.a-sk'), page.querySelector('.a-cap')];
const WALL = [0xec, 0xeb, 0xe9], NIGHT = [0x10, 0x10, 0x10], DARK = 0.45, COIN_IN = 1.6, COIN_OUT = 0.6;   // (fahmi 24 Nov: never an empty grey screen)
const smooth = (x) => x * x * (3 - 2 * x);
const inOut3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const darkNow = () => inOut3(Math.min(Math.max((0.55 - skillsEl.getBoundingClientRect().top / window.innerHeight) / 0.25, 0), 1));   // (the dark over a quarter of a screen, the Skills' top from 55% to 30% of the window; the mid-greys pass quickly)
const waits = (b) => !RM && skBlocks.includes(b);         // (the Skills' text: blend() brings it in, and takes it out)
const LIGHT = 0.35;                                        // (below this dark the Skills' text goes out again)
let bgKey = '', coinA = RM ? 1 : 0, coinTo = coinA, coinRaf = 0, coinLast = 0;
coinEl.style.opacity = String(coinA);
function coinStep(now) {
  const dt = Math.min((now - coinLast) / 1000, 0.05); coinLast = now;
  coinA = coinTo > coinA ? Math.min(coinTo, coinA + dt / COIN_IN) : Math.max(coinTo, coinA - dt / COIN_OUT);
  coinPaint(darkNow());
  coinRaf = coinA !== coinTo ? requestAnimationFrame(coinStep) : 0;
}
// the Skills' text and coin dim with the dark (never grey on the light, however fast the scroll back up)
const lit = (dark) => Math.min(Math.max((dark - 0.35) / 0.2, 0), 1);   // (full by dark 0.55)
function coinPaint(dark) { coinEl.style.opacity = (smooth(coinA) * lit(dark)).toFixed(3); }
function blend() {
  const dark = darkNow(), c = WALL.map((a, i) => Math.round(a + (NIGHT[i] - a) * dark)), key = c.join(',');
  if (key !== bgKey) { bgKey = key; document.documentElement.style.backgroundColor = `rgb(${key})`; timeEl.style.setProperty('--a-bg', `rgb(${key})`); }
  expEl.style.opacity = (1 - smooth(Math.min(Math.max((dark - 0.08) / 0.42, 0), 1))).toFixed(3);   // (fahmi: Experience leaves with the first of the dark, gone by 0.5, both ways)
  const l = lit(dark).toFixed(3);
  for (const b of skBlocks) b.style.opacity = l;
  coinPaint(dark);
  if (RM || !arrived || leaving) return;
  if (dark >= DARK) { for (const b of skBlocks) if (inView(b)) rowTo(b, 1); }   // (in: as the rows, from wherever it is)
  else if (dark < LIGHT) for (const b of skBlocks) rowTo(b, -1);
  const to = dark >= DARK ? 1 : dark < LIGHT ? 0 : coinTo;   // (the coin rises with the Skills' text)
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
  for (const b of blocks) if (!rows.includes(b) && b !== plaqueText && inView(b) && !waits(b)) reveal(b, 1, () => {}, 1.0);
  // (fahmi: as the hero's: the plaque rises out of the wall over RISE s, its letters start halfway; on phones its HTML text)
  if (st.play) st.play(1, RISE, () => { if (!PHONE()) reveal(stoneEl, 1, () => {}, 0.8); else reveal(plaqueText, 1, () => {}, 1.0); });
  else reveal(plaqueText);
  io = io || new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && !e.target.__shown && !e.target.__rv && !leaving && !waits(e.target)) reveal(e.target); }, { threshold: 0.2 });
  for (const b of blocks) if (!rows.includes(b) && b !== plaqueText) io.observe(b);
  drawLine(); blend();
  requestAnimationFrame(() => setTimeout(startCoin, 0));   // (after the arrival's first paint)
}
window.addEventListener('scroll', drawLine, { passive: true });
window.addEventListener('resize', drawLine);

// Back: "to Home"'s width, for the hover's centring
const setTw = () => back.style.setProperty('--a-tw', page.querySelector('.a-to').offsetWidth + 'px');
// Back: the blocks in view go the same way backwards, then to the hero (back in history if that is where we came from)
const back = page.querySelector('.a-back');
setTw(); if (document.fonts) document.fonts.ready.then(setTw);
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
  const st = stoneEl.__relief, sink = out.includes(stoneEl) && st.play;
  let n = out.length + (sink ? 1 : 0);
  const one = () => { if (--n === 0) go(); };
  for (const b of out) reveal(b, -1, one, b === stoneEl ? 0.6 : 0.8);
  if (sink) setTimeout(() => st.play(-1, 0.8, () => {}, one), 300);
});

// Wait for the font (and the plaque, briefly), then for the wall's carving for the page as it now is (usually in already:
// about-wall.js), then come in. Back/forward from the cache: come in again.
const font = document.fonts ? document.fonts.load(`20px 'GFS Neohellenic'`).catch(() => {}) : null;
const plaqueReady = Promise.race([reliefs[0] ? reliefs[0].ready.catch(() => {}) : null, new Promise((r) => setTimeout(r, 1200))]);
if (RM) { document.documentElement.classList.remove('a-wait'); drawLine(); blend(); requestAnimationFrame(() => setTimeout(startCoin, 0)); }
else Promise.all([font, plaqueReady]).then(wallReady).then(() => requestAnimationFrame(arrive));
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  leaving = false;
  if (RM) { document.documentElement.classList.remove('a-wait'); for (const b of blocks) if (b.__relief) b.__relief.appear(1); else setMask(b, ''); return; }
  for (const b of blocks) if (b.__rv) b.__rv.stop();
  arrive();
});

// The contact section after the page (fahmi, Dec 1 23:15 WIB: "and also add that CTA to the about page"): the home page's
// (src/sections/project-cta.js: its arrival, black then the content then its column's wall), with its column
// (cta-balloon-wall.js). After #a-page, not in it: the carved wall (about-wall.js) measures #a-page and stays the page's own.
{
  const host = document.createElement('div'); host.className = 'a-cta';
  page.after(host);
  const cta = createProjectCta({ parent: host });
  createBalloonWall({ section: cta.el, bg: cta.bg });
}

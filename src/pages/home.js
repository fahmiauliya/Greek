// / (the home page; /hero-v7-scroll11 and /hero-v7-scroll13 forward here): the Greek hero (the intro, its text and
// sound), the wall burning from several points at once (src/core/glsl/burn-multi.glsl) and opening onto a dark room of
// project cards (src/sections/project-swap.js) with the game-style nav, whose two tabs swap the cards in place, then
// the contact section's column under the last card (cta-balloon-wall.js; ?cta=1 jumps there).
import { createProjectSwap } from '../sections/project-swap.js';
import { createIntroText } from '../sections/intro-text.js';
import { mountGreekHero } from '../sections/greek-hero.js';
import { sound } from '../core/sound.js';
import { TEST, heroGL } from '../core/hero-core.js';
import { createPreloader } from '../sections/preloader.js';
import { isProjectLink } from '../core/project-path.js';

// (Dec 3) the stone gate over the page while the hero's files come in, its count from them; it opens as the wall's
// reveal starts (index.html: its markup, on from the first paint; null when it is off)
const pre = createPreloader();

// (Dec 4 12:54 WIB, fahmi: "go with simple and remove all version that we dont use") phones (touch, under 700 px): the
// same room, its cards as plain pictures (lite-list.js), one WebGL scene at a time; tablets and desktop as before
const phone = !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && window.innerWidth < 700;
// (Dec 28) no WebGL 2 (three.js's only kind: an old or blocklisted GPU, hardware acceleration off): the cards as plain
// pictures too, as on phones; the WebGL list gives up there and left every card an empty frame (project-list.js load()).
// (Dec 29) asked of the hero's own context (hero-core.js heroGL), which the hero then draws in: a test context of its own
// had cost 0.5 s on a first visit, 1.3 s without a GPU
const noGL = !heroGL();
const room = createProjectSwap({ lite: phone || noGL });
// the contact section's column (src/sections/cta-balloon-wall.js: the carving swells out of the wall where the cursor or
// its hidden wanderer passes), its maps loaded once the section is within a screen of the window. The section's code and
// its column's come once the visitor scrolls or its place is near (Lighthouse, Dec 2: not needed for the first paint); at
// once for ?cta=1 and an address that opens a project.
const toCta = new URLSearchParams(location.search).has('cta');
{
  let io = null;
  const load = () => { removeEventListener('scroll', go); if (io) io.disconnect(); room.cta.load(); };
  const go = () => { if (window.scrollY > window.innerHeight * 0.5) load(); };
  // (Dec 16) a phone opening a project's address: the project page first, the contact section in idle time after it
  // (its place keeps its height meanwhile, so closing the page still lands on Home as before)
  const phoneLink = isProjectLink() && !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && window.innerWidth < 700;
  if (phoneLink && !toCta) addEventListener('load', () => (window.requestIdleCallback || setTimeout)(load, { timeout: 4000 }), { once: true });
  else if (toCta || isProjectLink()) load();
  else {
    addEventListener('scroll', go, { passive: true });
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) load(); }, { rootMargin: '100% 0px' });
    io.observe(room.cta.el); go();
  }
}
// ?cta=1: jump straight to the contact section (once the room's layout has settled)
if (toCta) {
  const go = () => window.scrollTo(0, room.cta.el.getBoundingClientRect().top + window.scrollY);
  addEventListener('load', () => { setTimeout(go, 600); setTimeout(go, 2500); });
}
const intro = createIntroText();
// (Dec 27) the page's words as plain HTML (index.html #static-content, scripts/seo.mjs) are for readers that run no
// JavaScript; the hero's own text (#intro-layer, its <h1>) is in now, so a screen reader hears it once
document.getElementById('static-content')?.remove();
// (Dec 4 13:31 WIB, fahmi: "add text at the Hero like scroll down for more ... at the middle, subtle color, just simple
// for guidance") a small line centred at the hero's foot, softer than the email line: in with the hero's text, gone at
// the first scroll, back at the top
{
  const hint = document.createElement('p'); hint.id = 'scroll-hint'; hint.setAttribute('aria-hidden', 'true'); hint.innerHTML = '<span>Scroll down for more</span><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v8M2.5 6.5 6 10l3.5-3.5"/></svg>';
  const st = document.createElement('style');
  st.textContent = `#scroll-hint { position: fixed; left: 0; right: 0; bottom: calc(32px + env(safe-area-inset-bottom, 0px)); z-index: 3; margin: 0;
    text-align: center; pointer-events: none; font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; text-transform: uppercase;
    color: #6F6A62; opacity: 0; transition: opacity .6s ease; }
  #scroll-hint { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  #scroll-hint svg { display: block; flex: none; }
  #scroll-hint.on { opacity: 0.6; }
  #scroll-hint.off { transition-duration: .3s; }
  @media (prefers-reduced-motion: reduce) { #scroll-hint { transition: none; } }`;
  document.head.appendChild(st); document.body.appendChild(hint);
  let ready = false;
  const set = () => { const on = ready && window.scrollY <= 4; hint.classList.toggle('on', on); hint.classList.toggle('off', !on); };
  const go = () => { ready = true; set(); };
  if (window.__heroTextRevealed) go(); else window.addEventListener('hero:text-revealed', go, { once: true });
  window.addEventListener('scroll', set, { passive: true });
}
const hero = mountGreekHero({
  section: room, intro,                             // (the wall zooms back as it burns, to 94%, the bake's margin; the window
                                                    //  stays full of stone, only the holes open; a dark hole lights nothing)
  onIntroStart: () => { sound.wake(); if (pre) pre.open(); },   // (the reveal's start: the room loop where the browser allows it; the gate opens)
  ...(pre ? pre.hooks : {}),
});
// (Dec 4) the poster's inner picture, clipped by #hero-poster: the poster box itself at 120% overflowed the window, and
// phones widened the page to 431 px for the gate's 3 s (the room's cards were sized then, 6 px too wide)
const posterEl = document.getElementById('hero-poster');
if (pre) pre.zoom(hero && hero.canvas, posterEl && (posterEl.querySelector('picture') || posterEl));   // (the page behind the gate at 120%)
if (pre) pre.onEarly(() => hero && hero.earlyText && hero.earlyText());           // (its 6 s cap, before the stone: the text meanwhile)
// the sound icon (the room loop on and off) and the buttons' tap: loaded in idle time once the page has shown (it
// never holds the page up), in once the hero's text is; dark in the room
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 800));
idle(() => import('../core/sound-ui.js').then(({ mountSoundUi }) => mountSoundUi({
  waitFor: (show) => { if (window.__heroTextRevealed) show(); else window.addEventListener('hero:text-revealed', show, { once: true }); },
  dark: () => !document.documentElement.classList.contains('pd-open') && window.scrollY > window.innerHeight * 1.5,
})));
if (TEST) window.__sound = sound;

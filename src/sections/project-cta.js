// Section part: the call to action at the end of the room's showcase (after the last project card), on the room's
// dark wall, one full screen tall. Behind the text, .cta-bg holds the background: the room's own wall, or (scroll 11)
// the endless carved wall (cta-wall.js), under a very soft darkening behind the centre (unchanged, fahmi Nov 28).
// (fahmi, Nov 28: "more narrative", "just the layout, we still use that 3d bg") a centred stack, read in order:
// - an eyebrow (TIME TO CONNECT), GFS Neohellenic 12 px capitals as the hero's text, half light;
// - a headline in his words, GFS Neohellenic 40/48 at 1512 (even sizes), sentence case, in two balanced lines;
// - "you": one link to his Telegram, the hero's stone tablet (its baked label painted out: public/cta/, made by
//   tmp/cta-2811/make_assets.py) with a round medallion pinned on its left end (the About coins' blank face with a
//   carved F; CTA_PORTRAIT a photo there later) and LET'S TALK with a paper plane. Hover: the tablet's moss (the
//   hero's full moss picture, faded in: the hero's growth would need label-free copies of its four stages); press:
//   the whole button a touch darker, nothing moves.
// - The small lines at the foot as before: Bali / open to new projects, the copyright, the links (no address yet:
//   shown but not clickable).
// - Appear: the page's blotch reveal (core/blotch-reveal.js) when the stack's middle reaches 60% of the window:
//   eyebrow, then the headline 0.1 s later, then the button and the foot 0.2 s later; backwards when scrolled back up.
import { INTRO_CONTACT, TALK_URL } from './intro-text.js';
import { hide, show, rowTo } from '../core/blotch-reveal.js';

export const CTA_EMAIL = INTRO_CONTACT.email;                   // (fahmi's own address, Nov 30: no placeholder any more)
export const CTA_EMAIL_PLACEHOLDER = !INTRO_CONTACT.email;      // (false now: kept for anything that still reads it)
const CTA_PORTRAIT = null;                                      // (later: a photo's path, in the medallion instead of the F)
const EYEBROW = 'Time to connect';
const HEADLINE = 'Whether you need a designer for your product or team, have a question, or just want to say hi';

const LINKS = [
  ['Dribbble', INTRO_CONTACT.dribbble],
  ['GitHub', INTRO_CONTACT.github],
  ['LinkedIn', INTRO_CONTACT.linkedin],
  ['Threads', INTRO_CONTACT.threads],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a paper plane (Telegram), 14 px, in the label's ink
const PLANE = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M12.6 1.6 1.4 6.1l4.1 1.5 1.6 4.6 2-2.7 2.6 1.9 0.9-9.8Z M5.5 7.6l6.9-5.8" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/></svg>';

export function createProjectCta({ parent }) {
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const style = document.createElement('style');
  style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url('/intro/fonts/GFSNeohellenic-Regular.woff2') format('woff2'); font-weight: 400; font-style: normal; font-display: swap; }
  @font-face { font-family: 'Geist'; src: url(/intro/fonts/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }
  #pcta { position: relative; z-index: 1; height: 100vh; height: 100svh; min-height: 520px; box-sizing: border-box; overflow: hidden; color: rgba(232, 228, 222, 0.86); }
  #pcta .cta-bg { position: absolute; inset: 0; z-index: 0; isolation: isolate; pointer-events: none; }     /* the carved wall (cta-wall.js), when a page gives one */
  #pcta .cta-bg canvas { z-index: 0 !important; }
  #pcta > :not(.cta-bg) { z-index: 1; }
  /* a very soft darkening under the centre text, so it reads over the carving: no visible edge (as before) */
  #pcta .cta-bg::after { content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none;
    background: radial-gradient(ellipse 46% 30% at 50% 50%, rgba(8, 7, 6, 0.55), rgba(8, 7, 6, 0.28) 55%, rgba(8, 7, 6, 0) 100%); }
  #pcta .cta-stack { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(860px, calc(100% - 48px));
    display: flex; flex-direction: column; align-items: center; text-align: center; }
  #pcta .cta-eyebrow { margin: 0 0 24px; font: 400 12px/16.8px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; text-transform: uppercase; letter-spacing: 0.04em; color: rgba(232, 228, 222, 0.5); }
  #pcta .cta-head { margin: 0; max-width: 860px; font: 400 round(up, clamp(28px, 2.645vw, 56px), 2px)/1.2 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif;
    letter-spacing: 0.01em; color: rgba(232, 228, 222, 0.86); text-wrap: balance; }
  /* "you": the medallion pinned over the tablet's left end, the label in the rest of its face */
  #pcta .cta-you { position: relative; display: block; width: 300px; height: 64px; margin-top: 40px; color: #1d1b18; text-decoration: none; -webkit-tap-highlight-color: transparent; }
  #pcta .cta-tab { position: absolute; left: 20px; top: 10px; width: 280px; height: 44px; border-radius: 3px;
    background: url(/cta/tablet-rest.webp) -26px -26px / 332px 96px no-repeat; }
  #pcta .cta-tab::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: url(/cta/tablet-moss.webp) -26px -26px / 332px 96px no-repeat;
    opacity: 0; transition: opacity .6s ease; }
  #pcta .cta-you:hover .cta-tab::before, #pcta .cta-you:focus-visible .cta-tab::before { opacity: 1; transition-duration: .9s; }
  #pcta .cta-face { position: absolute; left: 44px; right: 0; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; gap: 8px;
    font: 400 12px/16.8px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; text-transform: uppercase; letter-spacing: 0.04em; }
  #pcta .cta-face svg { display: block; flex: none; }
  #pcta .cta-medal { position: absolute; left: 0; top: 0; width: 64px; height: 64px; border-radius: 50%; overflow: hidden;
    background: url(/cta/coin.webp) center / cover no-repeat; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(0, 0, 0, 0.35);
    display: grid; place-items: center; }
  html:not(.hero-in) #pcta .cta-tab, html:not(.hero-in) #pcta .cta-tab::before, html:not(.hero-in) #pcta .cta-medal { background-image: none; }   /* (the hero first: core/hero-gate.js) */
  #pcta .cta-medal img { width: 100%; height: 100%; object-fit: cover; display: block; }
  #pcta .cta-mono { font: 400 30px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; color: rgba(14, 13, 12, 0.82); transform: translateY(1px);
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.16), 0 -1px 0 rgba(0, 0, 0, 0.55); }   /* (cut into the coin: lit edge below, shade above) */
  /* press: the tablet and the medallion a touch darker together, nothing moves */
  #pcta .cta-tab::after, #pcta .cta-medal::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: rgba(0, 0, 0, 0.06); opacity: 0; pointer-events: none; }
  #pcta .cta-you:active .cta-tab::after, #pcta .cta-you:active .cta-medal::after { opacity: 1; }
  #pcta .cta-you:focus { outline: none; } #pcta .cta-you:focus-visible .cta-tab { box-shadow: 0 0 0 1.5px rgba(232, 228, 222, 0.6); }
  #pcta .cta-small { font: 400 12px/1.5 'Geist', system-ui, sans-serif; letter-spacing: 0.02em; color: rgba(232, 228, 222, 0.5); }
  #pcta .cta-where { position: absolute; left: 50%; bottom: 40px; transform: translateX(-50%); text-align: center; margin: 0; }
  #pcta .cta-copy { position: absolute; left: 40px; bottom: 40px; margin: 0; }
  #pcta .cta-links { position: absolute; right: 40px; bottom: 40px; display: flex; gap: 20px; margin: 0; }
  #pcta .cta-links a { color: inherit; text-decoration: none; }
  #pcta .cta-links a[href]:hover, #pcta .cta-links a[href]:focus-visible { color: rgba(244, 241, 236, 0.95); outline: none; }
  #pcta .cta-links a:not([href]) { cursor: default; }
  #pcta .cta-foot { display: contents; }   /* (wide windows: the two lines placed on their own, as before) */
  #pcta .cta-foot > * { z-index: 1; }
  @media (max-width: 699px) {
    #pcta .cta-stack { top: calc(50% - 56px); width: calc(100% - 48px); }   /* (clear of the foot's strip) */
    #pcta .cta-head { font-size: 24px; line-height: 30px; }
    #pcta .cta-you { width: 288px; height: 52px; margin-top: 32px; }
    #pcta .cta-tab { left: 8px; top: 4px; }
    #pcta .cta-medal { width: 52px; height: 52px; }
    #pcta .cta-mono { font-size: 24px; }
    #pcta .cta-where { bottom: 128px; }
    /* (fahmi, Nov 26: the copyright sat on the bead frieze) the footer on a strip of the room's dark, 24 px in from the
       sides: the copyright left, the links right, wrapping to two rows where they don't fit */
    #pcta .cta-foot { position: absolute; left: 0; right: 0; bottom: 0; z-index: 1; display: flex; flex-wrap: wrap; align-items: baseline;
      justify-content: space-between; gap: 10px 20px; padding: 40px 24px 24px 64px;   /* (left: clear of the sound icon, fixed at the bottom left) */
      background: linear-gradient(rgba(29, 27, 24, 0), #1d1b18 36px); }
    #pcta .cta-copy, #pcta .cta-links { position: static; }
    #pcta .cta-links { margin-left: auto; gap: 18px; }
    #pcta .cta-small { line-height: 20px; }
    #pcta .cta-links a { padding: 6px 0; margin: -6px 0; }   /* (a bigger tap area, same line) */
  }`;
  document.head.appendChild(style);

  const el = document.createElement('section');
  el.id = 'pcta'; el.setAttribute('aria-label', 'Contact');
  el.innerHTML = `
    <div class="cta-bg" aria-hidden="true"></div>
    <div class="cta-stack">
      <p class="cta-eyebrow">${esc(EYEBROW)}</p>
      <h2 class="cta-head">${esc(HEADLINE)}</h2>
      <a class="cta-you" href="${esc(TALK_URL)}" target="_blank" rel="noopener noreferrer" aria-label="Let’s talk with Fahmi on Telegram">
        <span class="cta-tab" aria-hidden="true"><span class="cta-face"><span>Let’s Talk</span>${PLANE}</span></span>
        <span class="cta-medal" aria-hidden="true">${CTA_PORTRAIT ? `<img src="${esc(CTA_PORTRAIT)}" alt="">` : '<span class="cta-mono">F</span>'}</span>
      </a>
    </div>
    <p class="cta-small cta-where">Bali, Indonesia<br>Open to new projects</p>
    <div class="cta-foot"><p class="cta-small cta-copy">© 2026 Fahmi Auliya</p>
    <p class="cta-small cta-links">${LINKS.map(([name, url]) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name}</a>`
      : `<a aria-disabled="true">${name}</a>`).join('')}</p></div>`;
  parent.appendChild(el);

  // the appear: in reading order, close together, once the stack's middle is at 60% of the window; back out (all at
  // once, from wherever each is) when it goes below that again
  const stack = el.querySelector('.cta-stack');
  const steps = [[el.querySelector('.cta-eyebrow'), 0], [el.querySelector('.cta-head'), 100], [el.querySelector('.cta-you'), 200],
    ...[...el.querySelectorAll('.cta-where, .cta-copy, .cta-links')].map((x) => [x, 200])];
  if (RM) { for (const [x] of steps) show(x); }
  else {
    for (const [x] of steps) hide(x);
    let on = false, timers = [], raf = 0;
    const set = (v) => {
      if (v === on) return; on = v;
      timers.forEach(clearTimeout); timers = [];
      for (const [x, ms] of steps) { if (v) timers.push(setTimeout(() => rowTo(x, 1), ms)); else rowTo(x, -1); }
    };
    const check = () => { raf = 0; const r = stack.getBoundingClientRect(); set(r.top + r.height / 2 <= window.innerHeight * 0.6 && r.bottom > 0); };
    const later = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); later();
  }

  return { el, bg: el.querySelector('.cta-bg') };
}

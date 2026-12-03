// The project story pages' light stone (fahmi, Dec 2: "make the bg of this detail project having texture like at the show
// case ... light theme", his pick A soft): the showcase wall's own stone, light (tmp/proj-bg-0212/make.py: a seamless
// 2880 x 1800 tile round #ECEBE9), one repeat 1440 x 900 CSS px; under 760 px wide the showcase's grain at that size, in px
// (never vh: it can't jump with a phone's address bar). Asked for once a story page shows, never before. It lies under
// the page's flat colour (--ps-veil 1) and is let through (0) once it is decoded; gone again while the bar lifts on the
// close, so the close's flat picture takes over from a flat page. Reduced motion: at once.
// (fahmi, Dec 2 15:31: "top bar not have pattern", "the texture just like run at the top only") it stays still, as the
// showcase's wall does: tiled from the page's own box (its top, under the bar), never with its content or the pull, so
// the pinned intro holds over a still wall and a pull or a bounce opens no gap. The bar's two panels carry the same
// stone, lined up with the page's (from the window's left; the page's top is 58 px down), the darker line between kept.
export const STONE_URL = '/projects/bg/stone-light.webp';
const NARROW = '(max-width: 759.98px)';
export const stoneSize = () => (window.matchMedia(NARROW).matches ? [1200, 750] : [1440, 900]);
let img = null, got = null;
export const stoneImg = () => img;
export function loadStone() {
  if (!got) { const i = new Image(); i.src = STONE_URL; got = i.decode().then(() => { img = i; return i; }).catch(() => { got = null; return null; }); }
  return got;
}
export const STONE_CSS = `
  #pd.pd-story.st-ready { --ps-veil: 1; background: linear-gradient(rgb(236 235 233 / var(--ps-veil)) 0 0), #ecebe9 url(${STONE_URL}) repeat 0 0 / 1440px 900px;
    transition: --ps-veil .24s ease; }
  #pd.pd-story.st-ready.st-on { --ps-veil: 0; transition-duration: .35s; }
  #pd.pd-story.st-ready.st-now { transition: none; }
  #pd-bar.pd-story.st-ready :is(.pd-bar-l, .pd-bar-r) { --ps-veil: 1; background: linear-gradient(rgb(236 235 233 / var(--ps-veil)) 0 0), #ecebe9 url(${STONE_URL}) repeat 0 58px / 1440px 900px;
    transition: --ps-veil .24s ease; }
  #pd-bar.pd-story.st-ready .pd-bar-r { background-position: 0 0, calc(100% + 1440px - 100vw) 58px; }   /* (its left edge's place in the window, as the panel widens) */
  #pd-bar.pd-story.st-ready.st-on :is(.pd-bar-l, .pd-bar-r) { --ps-veil: 0; transition-duration: .35s; }
  #pd-bar.pd-story.st-ready.st-now :is(.pd-bar-l, .pd-bar-r) { transition: none; }
  #pd.pd-story::before { background: #ecebe9; }   /* (behind the bar: the flat wall, as before) */
  /* the stone ends softly in the footer's flat colour: in the section above it (its own layer, translated by the pull), behind its
     pictures and captions */
  #pd.pd-story > .pd-top { position: relative; }
  #pd.pd-story > .pd-top::after { content: ''; position: absolute; z-index: -1; left: 0; right: 0; bottom: 0; height: 120px; pointer-events: none; background: linear-gradient(rgb(236 235 233 / 0), rgb(236 235 233 / 0.15) 22%, rgb(236 235 233 / 0.85) 78%, #ecebe9); }
  @media ${NARROW} { #pd.pd-story.st-ready, #pd-bar.pd-story.st-ready :is(.pd-bar-l, .pd-bar-r) { background-size: auto, 1200px 750px; }
    #pd-bar.pd-story.st-ready .pd-bar-r { background-position: 0 0, calc(100% + 1200px - 100vw) 58px; } }
  @media (prefers-reduced-motion: reduce) { #pd.pd-story.st-ready, #pd-bar.pd-story.st-ready :is(.pd-bar-l, .pd-bar-r) { transition: none !important; } }
`;
// the number the veil's fade runs on (outside the page's own rules: a custom property is registered once)
export const STONE_PROP = "@property --ps-veil { syntax: '<number>'; inherits: false; initial-value: 1; }";
// the page shows (now: at once, for a page sliding into another's place); a newer call or stoneOff() cancels it
let turn = 0;
const withBar = (el) => [el, document.getElementById('pd-bar')].filter(Boolean);   // (the page and its bar, alike)
export function stoneOn(el, { now = false } = {}) {
  const t = ++turn;
  if (!now) for (const e of withBar(el)) e.classList.remove('st-on');
  loadStone().then((i) => {
    if (!i || t !== turn || el.hidden) return;
    const els = withBar(el);
    for (const e of els) { e.classList.toggle('st-now', now); e.classList.add('st-ready'); }
    void el.offsetWidth; for (const e of els) e.classList.add('st-on');
    if (now) requestAnimationFrame(() => { for (const e of els) e.classList.remove('st-now'); });
  });
}
export function stoneOff(el) { turn++; for (const e of withBar(el)) e.classList.remove('st-on', 'st-now'); }
export const stoneVeil = (el) => { if (!el.classList.contains('st-ready')) return 1; const v = parseFloat(getComputedStyle(el).getPropertyValue('--ps-veil')); return Number.isFinite(v) ? v : 1; };

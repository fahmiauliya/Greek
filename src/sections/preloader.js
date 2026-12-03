// The Home preloader (fahmi, Dec 3; Figma "Preloader v2", Website · Home 879:1496): the About page's stone over the
// whole window, a 1 px groove across its middle whose ink fills out from the centre as the hero's files come in
// (src/core/load-progress.js, by bytes), and a small rolling count under it, 000% to 100%. At 100%, held HOLD s, the
// count rolls on up out of its windows and the groove's ink drains away, leaving the bare carved seam (CLEAR s: fahmi,
// Dec 3 14:40 "why the text not go out first and then open sliding? ... the black lane ... fading first"); then the
// stone splits on that seam: the top half slides up and the bottom half down (SPLIT s, ease in-out) while the page
// behind zooms from 120% to 100% (ZOOM s, ease out) and the wall's reveal starts 0.3 s in (hero-core's own HOLD). The covers and the room's pictures start then too (openHeroGate), so they load while the
// reveal plays.
// The markup and its styles are in index.html, on from the first paint; its head script leaves it off for a return in
// the same tab session, a project link, ?cta, ?nopre, ?nointro, ?manual and reduced motion (then this returns null and
// the page runs as before). The page cannot scroll while the stone is shut.
// Without the reveal (too slow: hero-core skips it after 6 s; the still image) the stone opens once the live stone or
// the still image shows (heroGate).
// (fahmi, Dec 3 14:48: "loading to fast, i dont feel it load a real data / the image still looks like skeleton") the
// count also takes in the room's first pictures (its wall and its first cards' covers, started at once:
// core/load-progress.js pagePictures) and reaches 100 only once they are in; on a fast visit it is held to a run of at
// least MIN s that follows the files (sim: a stop at each big file's end). (Design II's audit: on a slow line it held the
// page 14 to 24 s) CAP s in it opens whatever is still coming: the text shows as HTML over the bare wall meanwhile
// (onEarly: greek-hero.js earlyText) and the rest comes in behind it.
import { heroGate, openHeroGate } from '../core/hero-gate.js';
import { createLoadProgress, pagePictures } from '../core/load-progress.js';
import { params, TEST } from '../core/env.js';

const MIN = 2.0;                  // s, the count's shortest run from 000 to 100 (everything cached)
const PAUSE = [0.06, 0.3];        // s: the count's stop at a mark, + this x the mark's share of all the bytes
const CAP = 6;                    // s: it opens by then, whatever is still coming
const HOLD = 0.1;                 // s at 100% before the count and the ink go
const OUT = 0.2, INK_OUT = 0.25, CLEAR = 0.25;   // s: the count rolling out, the ink fading, from then to the split
const SPLIT = 0.6, ZOOM = 0.8, Z0 = 1.2;
const FLOOR = [12, 90];            // %/s, the count's slowest pace while files come in / once all is in
const EASE_SPLIT = 'cubic-bezier(.65,0,.35,1)', EASE_ZOOM = 'cubic-bezier(.33,1,.68,1)';   // (ease in-out / ease out, cubic)
const ROW = 12;                   // px, one digit's row in its window

const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const smooth = (x) => x * x * (3 - 2 * x);

export function createPreloader() {
  const html = document.documentElement, root = document.getElementById('pre');
  if (!root || !html.classList.contains('pre-on')) return null;
  const progress = createLoadProgress();
  const top = root.querySelector('.pre-t'), bottom = root.querySelector('.pre-b'), ink = root.querySelector('.pre-ink');
  const cols = [...root.querySelectorAll('.pre-c b')];      // hundreds, tens, ones
  const num = root.querySelector('.pre-n'), wins = [...root.querySelectorAll('.pre-c')];   // (the count's windows, % too)
  // the split on a whole pixel: the groove's dark row is the top half's last, its light row the bottom half's first;
  // the count (30 px wide) on a whole pixel too
  const mid = () => {
    html.style.setProperty('--pre-mid', Math.floor(window.innerHeight / 2) + 'px');
    html.style.setProperty('--pre-cx', (Math.floor(window.innerWidth / 2) - 15) + 'px');
  };
  window.addEventListener('resize', mid); mid();

  const now = () => performance.now() / 1000;
  const log = (e) => { (window.__preLog = window.__preLog || []).push([Math.round(performance.now()), e]); };   // (dev only: the count's timeline)
  const born = now();
  let shown = 0, ready = false, live = false, at100 = 0, clearedAt = 0, state = 'count', last = born, raf = 0, lastN = -1, zoomEls = [];
  let picsIn = false, capped = false, gateIn = false, onEarly = null, run0 = 0;   // (run0: when the first bytes came in)
  // (test hook, dev only) ?prehold: the stone stays shut, the count at window.__preAt (0-100) when set, until __preOpen()
  let held = TEST && params.has('prehold');
  if (held) window.__preOpen = () => { held = false; };

  // the count as an odometer: each digit rolls up to the next over the last part of its unit (at rest it stands whole);
  // a column rolls on only as the one to its right turns from 9 to 0
  function draw(v) {
    ink.style.transform = `scaleX(${v / 100})`;
    const n = Math.floor(v + 1e-6), r = smooth(clamp01((v - n - 0.55) / 0.45)), ones = n % 10;
    const pos = [Math.floor(n / 100) + (n === 99 ? r : 0), Math.floor(n / 10) % 10 + (ones === 9 ? r : 0), ones + r];
    for (let i = 0; i < 3; i++) cols[i].style.transform = `translateY(${(-pos[i] * ROW).toFixed(2)}px)`;
    if (n !== lastN) { lastN = n; root.setAttribute('aria-valuenow', String(n)); if (TEST) log(n); }
  }
  // the run of a fast visit at tau s in (0 to 1, of all the bytes): through each stretch of bytes quickly at first, easing
  // into the next mark, then a stop there (longer at a bigger one), the stretches and stops filling MIN s
  function sim(tau) {
    const ms = progress.marks();
    const stop = ms.map(([, w]) => PAUSE[0] + PAUSE[1] * w), flow = Math.max(MIN * 0.5, MIN - stop.reduce((a, b) => a + b, 0));
    let at = 0, from = 0;
    for (let i = 0; i <= ms.length; i++) {
      const to = i < ms.length ? ms[i][0] : 1, d = flow * (to - from);
      if (d > 0 && tau < at + d) { const k = (tau - at) / d; return from + (to - from) * (1 - (1 - k) * (1 - k)); }
      at += Math.max(d, 0); from = Math.max(from, to);
      if (i < ms.length) { if (tau < at + stop[i]) return from; at += stop[i]; }
    }
    return 1;
  }
  function tick() {
    raf = 0;
    const t = now(), dt = Math.min(t - last, 0.1); last = t;
    if (held && window.__preAt !== undefined) { shown = window.__preAt; draw(shown); raf = requestAnimationFrame(tick); return; }
    const all = ready && picsIn, target = all ? 100 : Math.min(99, progress.share() * 100);   // (100 only once the hero and the room's first pictures are really in)
    // eased toward the share that is in, never slower than FLOOR %/s (no crawl on the last units)
    let v = shown + Math.max((target - shown) * (1 - Math.exp(-dt / (all ? 0.12 : 0.25))), (all ? (capped ? 2 : 1) * FLOOR[1] : FLOOR[0]) * dt);
    v = Math.min(v, target);
    if (!run0 && progress.share() > 0) run0 = t;            // (MIN counts from the first bytes: the wait for them is real)
    if (!capped) v = Math.min(v, run0 ? sim(t - run0) * 100 : 0);   // (the cap: straight on to 100)
    shown = Math.max(shown, v);
    draw(shown);
    if (shown >= 100 && !at100) at100 = t;
    if (at100 && !held && t - at100 >= HOLD) clear();
    if (clearedAt && live && t - clearedAt >= CLEAR) { open(); return; }       // (no reveal to start: open ourselves)
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  // the live stone or the still image is on (no reveal waits on us), or a scroll / project link opened the hero's gate
  heroGate.then(() => { gateIn = true; ready = true; live = true; });
  pagePictures.ready.then(() => { picsIn = true; });
  setTimeout(() => { if (state === 'count' && !held) { capped = true; ready = true; live = true; picsIn = true; if (TEST) log('cap'); } }, CAP * 1000);

  // 100% shown: the count rolls on up out of its windows (all four together, as one more turn of the odometer) and
  // the groove's ink fades out of it, so only the carved seam is left where the stone will part
  function clear() {
    if (clearedAt) return;
    clearedAt = now();
    if (TEST) log('clear');
    num.style.overflow = 'hidden';
    for (const w of wins) { w.style.transition = `transform ${OUT}s ${EASE_SPLIT}`; w.style.transform = `translateY(${-ROW - 2}px)`; }
    ink.style.transition = `opacity ${INK_OUT}s ${EASE_ZOOM}`; ink.style.opacity = '0';
  }
  function open() {
    if (state !== 'count') return;
    state = 'open';
    if (TEST) log('open');
    if (raf) cancelAnimationFrame(raf);
    draw(Math.max(shown, 100));
    try { sessionStorage.setItem('pre-seen', '1'); } catch (e) { /* (private mode: shown again next time) */ }
    if (capped && !gateIn && onEarly) onEarly();          // (opened by the cap before the stone could show: its text meanwhile)
    openHeroGate();
    clear();                                                  // (as a rule done already, CLEAR s ago)
    const wait = Math.max(0, CLEAR - (now() - clearedAt));
    if (wait > 0.01) setTimeout(split, wait * 1000); else split();
  }
  function split() {
    if (TEST) log('split');
    top.style.transition = bottom.style.transition = `transform ${SPLIT}s ${EASE_SPLIT}`;
    top.style.transform = 'translateY(-100%)'; bottom.style.transform = 'translateY(100%)';
    for (const el of zoomEls) { el.style.transition = `transform ${ZOOM}s ${EASE_ZOOM}`; el.style.transform = 'scale(1)'; }
    setTimeout(() => {
      root.remove(); html.classList.remove('pre-on'); window.removeEventListener('resize', mid);
      html.style.removeProperty('--pre-mid'); html.style.removeProperty('--pre-cx');
    }, SPLIT * 1000 + 40);
    setTimeout(() => { for (const el of zoomEls) { el.style.transition = ''; el.style.transform = ''; el.style.transformOrigin = ''; } }, ZOOM * 1000 + 40);
  }

  return {
    // for hero-core (through mountGreekHero): the count's files, the reveal ready, its start held until 100% + HOLD
    hooks: {
      progress,
      onIntroReady: () => { ready = true; if (TEST) log('ready ' + Math.round(progress.share() * 100)); },
      holdStart: () => held || (state === 'count' && !(clearedAt && now() - clearedAt >= CLEAR)),
    },
    // the page behind the stone, at 120% until the split (the hero's canvas and the poster)
    zoom(...els) {
      zoomEls = els.filter(Boolean);
      for (const el of zoomEls) { el.style.transformOrigin = '50% 50%'; el.style.transform = `scale(${Z0})`; }
    },
    open,                                                     // the reveal's start (onIntroStart)
    onEarly(fn) { onEarly = fn; },                            // called if the cap opens it before the stone shows
  };
}

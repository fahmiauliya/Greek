// (archived 24 Nov: the About page before the Figma design (Portfolio v1.0, 282:240); kept for its contact footer)
// The About page (/about, pages/about.html). No WebGL, no maps: the hero wall's flat colour (#ecebe9) and its font.
// - Arriving from the hero's "Fahmi" link: the hero's text and carvings have gone back into the wall and the wall has
//   faded to this colour (greek-hero.js), so the first frame here is the same; the text then rises the hero's way.
// - The type: the hero block's (src/sections/intro-text.js: GFS Neohellenic capitals, 12 px, tracked 0.04 em, its ink
//   and shadows) for the name, role and headings; the paragraphs in sentence case, left-aligned, 15 px / 1.55.
// - Copy Email and the icons: the hero's own (sizes, shadows, INTRO_CONTACT links; an empty value is no link).
// - The arrival: the hero's text reveal (composite9.frag.glsl's textRise and RV_*: a liquid front from the centre, a
//   carved outline coming up ahead of the ink, the ink rising behind it), done with two CSS masks drawn per frame on a
//   small canvas: the outline copy of the page and the page itself. Reduced motion: none (the page is simply there).
import { INTRO_CONTACT, INK } from '../../src/sections/intro-text.js';

const CAPS = 12, TRACK = 0.04 * CAPS;                 // the hero block's capitals
const ROLE_INK = '#6b6862';
const COL = 540;                                     // the reading column (CSS px)
const ICONS = '/intro/icons/';
const ICON = {                                       // (intro-text.js ICON: the exports' sizes, centred in a 14 px box)
  paperclip: { w: 11.887, h: 12.7084 }, github: { w: 13.5052, h: 13.113 }, linkedin: { w: 13.475, h: 11.375 },
  x: { w: 13.5885, h: 12.375 }, dribbble: { w: 12.25, h: 12.25 },
};
const IC = 14;
const LINKS = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['x', 'X'], ['dribbble', 'Dribbble']];
const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const SH_CAPS = '0.5px 0.6px 0.6px rgba(0,0,0,0.16)', SH_TEXT = '0.5px 0.5px 0.3px rgba(255,255,255,0.95)';
const TABLET = 'background: rgba(255,255,255,0.45); box-shadow: 1.5px 2.5px 4px rgba(0,0,0,0.1), inset -1px -1px 1.5px rgba(0,0,0,0.06), inset 1px 1px 1px rgba(255,255,255,0.95);';

const style = document.createElement('style');
style.textContent = `
  @font-face { font-family: 'GFS Neohellenic'; src: url(/intro/fonts/GFSNeohellenic-Regular.woff2) format('woff2'); font-weight: 400; font-display: block; }
  body { margin: 0; color: ${INK}; }
  #a-page { position: relative; min-height: 100vh; }
  .a-back { position: fixed; left: 24px; top: 20px; z-index: 2; font: 400 ${CAPS}px/1.4 'GFS Neohellenic', serif; text-transform: uppercase; letter-spacing: ${TRACK}px;
    color: ${ROLE_INK}; text-decoration: none; text-shadow: ${SH_CAPS}; -webkit-font-smoothing: antialiased; }
  .a-back:hover { color: ${INK}; }
  .a-col { box-sizing: border-box; width: min(${COL}px, calc(100% - 32px)); margin: 0 auto; padding: 96px 0 64px;
    font: 400 15px/1.55 'GFS Neohellenic', serif; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
  .a-col h1, .a-col h2, .a-col p, .a-col ol, .a-col ul { margin: 0; padding: 0; font: inherit; }
  /* capitals: the name, role, headings and the small labels */
  .a-col h1, .a-col h2, .a-col .a-role, .a-col .a-co, .a-col .a-dates, .a-col .a-what, .a-col .a-skills li, .a-col .a-copy {
    font: 400 ${CAPS}px/1.4 'GFS Neohellenic', serif; text-transform: uppercase; letter-spacing: ${TRACK}px; text-shadow: ${SH_CAPS}; }
  .a-role, .a-dates, .a-what { color: ${ROLE_INK}; }
  .a-col .a-role { margin-top: 2.4px; }
  .a-col .a-text { margin-top: 40px; }
  .a-col .a-text p { text-shadow: ${SH_TEXT}; word-spacing: -0.06em; }   /* (GFS Neohellenic's space is wide in sentence case) */
  .a-col .a-text p + p { margin-top: 0.9em; }
  /* one subtle rule between sections */
  .a-rule { display: block; width: 92px; height: 1.6px; margin: 44px 0 28px; border-radius: 0.8px; background: rgba(255,255,255,0.3);
    box-shadow: 0.9px 1.1px 1.3px rgba(0,0,0,0.22), inset -0.7px -0.7px 0.8px rgba(0,0,0,0.14), inset 0.7px 0.7px 0.5px #fff; }
  .a-col h2 { margin-bottom: 16px; }
  .a-exp { list-style: none; display: grid; gap: 14px; }
  .a-exp li { display: grid; grid-template-columns: 1fr auto; column-gap: 16px; }
  .a-dates { text-align: right; white-space: nowrap; }
  .a-what { grid-column: 1; }
  /* the skills: small tablets, left-aligned, wrapping within the column */
  .a-skills { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
  .a-col .a-skills li { padding: 5px 10px; border-radius: 999px; ${TABLET} text-shadow: ${SH_TEXT}; }
  #a-contact { margin-top: 48px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  .a-copy { width: 242px; height: 28.8px; box-sizing: border-box; padding: 6px 14px; border: 0; border-radius: 999px; ${TABLET}
    display: flex; align-items: center; justify-content: center; gap: 4px; color: inherit; cursor: pointer; }
  .a-ico { position: relative; display: block; width: ${IC}px; height: ${IC}px; flex: none; }
  .a-ico img { position: absolute; display: block; }
  .a-links { display: flex; gap: 2px; }
  .a-links > * { width: 29px; height: 33px; display: flex; align-items: center; justify-content: center; }
  #a-page :focus-visible { outline: 1.5px solid rgba(29, 27, 24, 0.55); outline-offset: 2px; border-radius: 4px; }
  #a-page ::selection { background: rgba(29, 27, 24, 0.16); }
  /* the reveal's outline copy of a block (see reveal() below): its letters in solid ink, turned by the SVG filter
     #a-contour into the hero reveal's carved contour (a thin ring just outside each letter, bare inside, a white edge) */
  .a-col, .a-col .a-text { position: relative; }
  .a-outline { position: absolute; margin: 0 !important; pointer-events: none; filter: url(#a-contour); }
  .a-outline, .a-outline * { color: ${INK} !important; text-shadow: none !important; background: transparent !important; box-shadow: none !important; }
  .a-outline .a-rule, .a-outline .a-ico, .a-outline img { visibility: hidden; }
  @media (max-width: 600px) {
    .a-back { left: 16px; top: 14px; }
    .a-col { padding-top: 64px; }
    .a-col .a-text { margin-top: 28px; }
    .a-exp li { grid-template-columns: 1fr; }
    .a-dates { text-align: left; }
  }
`;
document.head.appendChild(style);

// ---------------------------------------------------------------- the page around the HTML
const page = document.getElementById('a-page'), back = page.querySelector('.a-back'), main = document.getElementById('about');

// back: the page's text goes the hero's way backwards (leave() below), then to the page the visitor came from on this
// site (the hero, as it was), else home
back.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (err) {}
  const go = () => { if (same && history.length > 1) history.back(); else location.href = back.href; };
  if (RM) go(); else leave(go);
});

// ---------------------------------------------------------------- Copy Email and the icons
const img = (name, file = name) => {
  const i = ICON[name];
  return `<img src="${ICONS}${file}.svg" alt="" draggable="false" style="left:${(IC - i.w) / 2}px;top:${(IC - i.h) / 2}px;width:${i.w + 1}px;height:${i.h}px">`;
};
const link = ([k, label]) => {
  const url = INTRO_CONTACT[k], ico = `<span class="a-ico">${img(k, k === 'github' ? 'github-fill' : k)}</span>`;
  return url ? `<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${ico}</a>` : `<span role="img" aria-label="${label}">${ico}</span>`;
};
const contact = document.getElementById('a-contact');
contact.innerHTML = `<button class="a-copy" type="button"><span class="a-label" aria-live="polite">Copy Email</span><span class="a-ico" aria-hidden="true">${img('paperclip')}</span></button>
  <nav class="a-links" aria-label="Elsewhere">${LINKS.map(link).join('')}</nav>`;
const label = contact.querySelector('.a-label');
let copyTimer = 0;
contact.querySelector('.a-copy').addEventListener('click', () => {       // as on the hero: "Copied" for 1.5 s
  if (INTRO_CONTACT.email && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(INTRO_CONTACT.email).catch(() => {});
  label.textContent = 'Copied'; clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { label.textContent = 'Copy Email'; }, 1500);
});

// ---------------------------------------------------------------- the reveal (the hero's text reveal, per block)
// As the hero's intro text (composite9.frag.glsl: textRise and RV_*): a liquid front from the block's centre (value
// noise, as bgn; polar lobes; a little grain), each point's carved outline coming up over CUT, then its ink rising over
// FILL after WAIT while the outline goes. The hero's timings (about 1.6 s for a block). Done per block (the ← Home link,
// the header, the paragraphs, Experience, Skills, the contact row): the ones in the window on arrival, each later one
// once as it scrolls into view. Two masks per block, drawn at 1/STEP on a small canvas: the block's ink, and an outline
// copy of it laid over it (the SVG filter #a-contour). leave(): the blocks in view the same way backwards at 2x (ink,
// outline, gone). Reduced motion: none.
const RISE = { spread: 0.45, cut: 0.15, wait: 0.3, fill: 0.3, step: 4, pageStep: 6, pad: 6 };
const svgNS = 'http://www.w3.org/2000/svg';
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="a-contour" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceAlpha" operator="dilate" radius="0.9" result="out"/><feMorphology in="SourceAlpha" operator="dilate" radius="0.35" result="in"/>
  <feComposite in="out" in2="in" operator="out" result="ring"/>
  <feFlood flood-color="#1d1b18" flood-opacity="0.7"/><feComposite in2="ring" operator="in" result="line"/>
  <feOffset in="ring" dx="0.6" dy="0.7" result="lo"/><feFlood flood-color="#ffffff" flood-opacity="0.85"/><feComposite in2="lo" operator="in" result="hi"/>
  <feMerge><feMergeNode in="hi"/><feMergeNode in="line"/></feMerge></filter></svg>`);
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
// (the paragraphs one by one: a smaller outline copy each, so no frame sets up a big one)
const blocks = [back, ...main.querySelectorAll(':scope > header, .a-text > p, :scope > section:not(.a-text), :scope > footer')];
const setMask = (el, url, w, h, ox = 0, oy = 0) => {
  el.style.webkitMaskImage = el.style.maskImage = url;
  if (!url) return;
  el.style.webkitMaskSize = el.style.maskSize = `${w}px ${h}px`; el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat';
  el.style.webkitMaskPosition = el.style.maskPosition = `${ox}px ${oy}px`;
};
const HIDE = 'linear-gradient(transparent, transparent)';
// each point's arrival time (s) over a block (cached per block and size: computed once, at the arrival or when idle)
function arrival(el, w, h, bw, bh, c = null, S = RISE.step) {
  const key = w + 'x' + h + (c ? ':' + Math.round(c.x) + ',' + Math.round(c.y) : '');
  if (el.__T && el.__T.key === key) return el.__T;
  const cx = c ? c.x : bw / 2, cy = c ? c.y : bh / 2, R = c ? c.R : Math.max(1, Math.hypot(bw / 2, bh / 2) * 0.9);
  const T = new Float32Array(w * h); let tMax = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + 0.5) * S, y = (j + 0.5) * S, dx = x - cx, dy = y - cy;
    const r = Math.min(Math.hypot(dx, dy) / R, 1.35);
    const X = x + el.offsetLeft, Y = y + el.offsetTop;   // (the noise in page px: each block its own pattern)
    const wx = 110 * vn(X / 440 + 12.3, Y / 440 + 4.1) * 3.2, wy = 110 * vn(X / 440 + 1.7, Y / 440 + 13.9) * 3.2;
    const liquid = Math.max(-3, Math.min(3, vn((X + wx) / 300 + 5.5, (Y + wy) / 300 + 2.2) * 3.2));
    const an = Math.atan2(dy, dx);
    const polar = (0.83 * Math.cos(3 * an + 1.9) + 0.48 * Math.cos(4 * an + 4.4) + 0.37 * Math.cos(5 * an + 0.7) + 0.40 * Math.cos(6 * an + 2.8) + 0.25 * Math.cos(7 * an + 5.6)) / 0.8;
    const t = Math.max(RISE.spread * (r + 0.22 * liquid * Math.min(r * 3, 1) + 0.10 * polar * Math.min(r * 2, 1)) + (hash(i, j) - 0.5) * 0.04, 0);
    T[j * w + i] = t; if (t > tMax) tMax = t;
  }
  el.__T = { key, T, tMax };
  return el.__T;
}
function reveal(el, dir = 1, done = () => {}, c = null) {   // dir 1: in; -1: out (backwards, 2x); c: the front's centre (el px, R)
  if (el.__rv) el.__rv.stop();
  // (the whole page, c given: only the window's height of it, at a coarser step; what is below is hidden meanwhile)
  const S = c ? RISE.pageStep : RISE.step, P = RISE.pad, bw = el.offsetWidth + 2 * P, bh = (c ? Math.min(el.offsetHeight, window.innerHeight) : el.offsetHeight) + 2 * P;
  const w = Math.max(1, Math.ceil(bw / S)), h = Math.max(1, Math.ceil(bh / S));
  const { T, tMax } = arrival(el, w, h, bw, bh, c, S);
  const end = tMax + RISE.wait + RISE.fill;
  // the outline copy, exactly over the block (in its own parent; a fixed block, as ← Home, keeps its own place)
  const copy = el.cloneNode(true);
  copy.classList.add('a-outline'); copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
  for (const n of [copy, ...copy.querySelectorAll('[id]')]) n.removeAttribute('id');
  if (getComputedStyle(el).position !== 'fixed') Object.assign(copy.style, { left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: el.offsetWidth + 'px' });
  el.after(copy);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const inkC = mk(), lineC = mk(), ig = inkC.getContext('2d'), lg = lineC.getContext('2d');
  const inkD = ig.createImageData(w, h), lineD = lg.createImageData(w, h);
  const ease = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
  function paint(t) {
    for (let k = 0, n = w * h; k < n; k++) {
      const tk = t - T[k];
      const cut = Math.min(Math.max(tk / RISE.cut, 0), 1), fill = Math.min(Math.max((tk - RISE.wait) / RISE.fill, 0), 1);
      inkD.data[k * 4 + 3] = Math.round(ease(fill) * 255); lineD.data[k * 4 + 3] = Math.round(cut * (1 - fill) * (1 - fill) * 255);
    }
    ig.putImageData(inkD, 0, 0); lg.putImageData(lineD, 0, 0);
    setMask(el, `url(${inkC.toDataURL()})`, w * S, h * S, -P, -P); setMask(copy, `url(${lineC.toDataURL()})`, w * S, h * S, -P, -P);
  }
  let raf = 0;
  const t0 = performance.now();
  const stop = () => { cancelAnimationFrame(raf); copy.remove(); el.__rv = null; };
  el.__rv = { stop };
  const step = (now) => {
    const k = (now - t0) / 1000, t = dir > 0 ? k : end - 2 * k;
    if (dir > 0 ? t >= end : t <= 0) {
      stop(); setMask(el, dir > 0 ? '' : HIDE, 0, 0); el.__shown = dir > 0; done(); return;
    }
    paint(t); raf = requestAnimationFrame(step);
  };
  paint(dir > 0 ? 0 : end); raf = requestAnimationFrame(step);
}
const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };
// the blocks' starts, one per frame (each start computes its front and its outline copy): no frame sets up two
const queue = [];
let qRaf = 0;
function enqueue(fn) { queue.push(fn); if (!qRaf) qRaf = requestAnimationFrame(runQueue); }
function runQueue() { qRaf = 0; const fn = queue.shift(); if (fn) fn(); if (queue.length) qRaf = requestAnimationFrame(runQueue); }
let io = null;
// The first screen rises as one (the whole page masked, the front from the window's centre: two masked layers, not two
// per block); the blocks below it stay hidden until each scrolls into view.
const pageCentre = () => { const vw = window.innerWidth, vh = window.innerHeight, P = RISE.pad;
  return { x: vw / 2 + P, y: vh / 2 + P + window.scrollY, R: Math.hypot(Math.min(vw, 720) / 2, vh / 2) * 0.9 }; };
function arrive() {
  const seen = blocks.filter(inView);
  for (const b of blocks) { b.__shown = seen.includes(b); setMask(b, b.__shown ? '' : HIDE, 0, 0); }
  setMask(page, HIDE, 0, 0);
  document.documentElement.classList.remove('a-wait');
  enqueue(() => reveal(page, 1, () => {}, pageCentre()));
  const start = (b) => { if (b.__shown || b.__rv || b.__queued || leaving) return; b.__queued = true; enqueue(() => { b.__queued = false; if (!leaving) reveal(b); }); };
  io = io || new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) start(e.target); }, { threshold: 0.15 });
  for (const b of blocks) if (b !== back) io.observe(b);
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  for (const b of blocks) idle(() => { const S = RISE.step, P = RISE.pad, bw = b.offsetWidth + 2 * P, bh = b.offsetHeight + 2 * P;
    arrival(b, Math.max(1, Math.ceil(bw / S)), Math.max(1, Math.ceil(bh / S)), bw, bh); }, { timeout: 4000 });
}
let leaving = false;
function leave(go) {
  leaving = true;
  queue.length = 0;
  for (const b of blocks) if (b.__rv) { b.__rv.stop(); setMask(b, b.__shown ? '' : HIDE, 0, 0); }
  enqueue(() => reveal(page, -1, go, pageCentre()));   // (the whole page backwards, as it came)
}

// Wait for the font, then rise. Back/forward from the cache (back here after leaving): rise again.
const ready = Promise.all([document.fonts ? document.fonts.load(`15px 'GFS Neohellenic'`).catch(() => {}) : null]);
const shown = document.prerendering ? new Promise((r) => document.addEventListener('prerenderingchange', r, { once: true })) : Promise.resolve();
if (RM) document.documentElement.classList.remove('a-wait');
else Promise.all([ready, shown]).then(() => requestAnimationFrame(arrive));
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  leaving = false;
  if (RM) { document.documentElement.classList.remove('a-wait'); for (const b of blocks) setMask(b, '', 0, 0); return; }
  for (const b of [page, ...blocks]) if (b.__rv) b.__rv.stop();
  arrive();
});

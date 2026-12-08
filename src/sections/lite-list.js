// (Dec 4, fahmi on the simple version: "to many item different there make the concept look different"; 12:54 WIB: "go
// with simple") the room's cards on phones (home.js): the same room, cards, tabs and contact section as the main site
// (project-swap.js), with the cards drawn as plain pictures instead of in WebGL (project-list.js). The face is
// project-list's, so project-swap.js uses it as it is; what the WebGL list does on phones, in CSS:
// - the room's arrival: the cards fade in and rise from 80 px below with the burn (burnFade, riseY), whole by 80% of it;
// - a card's way in, once: as it first comes up past 85% of the window it slides up 24 px and fades in over 0.6 s
//   (ease-out cubic), its text drawn out from the left at the same time; cards there as the room arrives come in with it;
// - the top band: covers and text go into the stone over the top 100 px, under the tabs (a mask, only on what is there);
// - the open: the project page at once (no stretch); the close at once;
// - the tabs' swap: project-swap's own fade (no worn circles).
// Nothing is drawn per frame at rest; a frame's work is a few class and mask changes.
import { projectInfo } from '../projects/shell.js';

const IN = { y: 24, ms: 600, at: 0.85 }, BAND = 100;

export function createLiteList({ room, cards, reducedMotion = false, onLanded, later = Promise.resolve() }) {
  const panel = room.querySelector('#room-panel');
  const style = document.createElement('style');
  style.textContent = `
  #room-panel.lite .card .lc { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; background: #121110; }
  #room-panel.lite .card.t-above::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08); pointer-events: none; }
  #room-panel.lite .card span.ct { color: rgba(232, 228, 222, 0.88); }
  #room-panel.lite .card span.ct.ct-desc { color: rgba(255, 255, 255, 0.88); }
  #room-panel.lite .card span.ct.ct-dim { color: rgba(232, 228, 222, 0.56); }
  #room-panel.lite .card span.ct.ct-tag { color: rgba(255, 255, 255, 0.64); background: rgba(0, 0, 0, 0.4); }
  #room-panel.lite .card.lpre .lc { opacity: 0; transform: translateY(${IN.y}px); }
  #room-panel.lite .card.lpre .cx, #room-panel.lite .card.lgo .cx { -webkit-mask-image: linear-gradient(90deg, #000 40%, transparent 60%); mask-image: linear-gradient(90deg, #000 40%, transparent 60%);
    -webkit-mask-size: 250% 100%; mask-size: 250% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-position: 0 0; mask-position: 0 0; }
  #room-panel.lite .card.lpre .cx { -webkit-mask-position: 100% 0; mask-position: 100% 0; }
  #room-panel.lite .card.lgo .lc { transition: opacity ${IN.ms}ms cubic-bezier(0.215, 0.61, 0.355, 1), transform ${IN.ms}ms cubic-bezier(0.215, 0.61, 0.355, 1); }
  #room-panel.lite .card.lgo .cx { transition: -webkit-mask-position ${IN.ms}ms cubic-bezier(0.33, 0, 0.4, 1) 60ms, mask-position ${IN.ms}ms cubic-bezier(0.33, 0, 0.4, 1) 60ms; }
  #room-panel.lite .card .lc.lband, #room-panel.lite .card .cx.lband { -webkit-mask-image: var(--lb); mask-image: var(--lb); -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-position: 0 0; mask-position: 0 0; }
  `;
  document.head.appendChild(style);

  let ready = false, burnK = 0, covers = {};
  const seen = new WeakSet();
  const slugOf = (key, n) => `${key}-${String(n).padStart(2, '0')}`;
  const srcFor = (slug, w) => {
    const v = covers[slug]; if (!Array.isArray(v)) return `/projects/${slug}/cover.webp`;
    const need = w * Math.min(window.devicePixelRatio || 1, 2);
    return `/projects/${slug}/cover-${v.find((x) => x >= need * 0.95) || v[v.length - 1]}.webp`;
  };
  const allCards = () => [...panel.querySelectorAll('.set .card')];
  let coversIn = false, rest = false;   // rest: the other set's pictures wanted (project-swap.js recentWanted)
  later.then(() => { rest = true; pictures(); });
  function pictures() {
    if (!coversIn) return;
    for (const el of allCards()) {
      const key = el.parentElement.dataset.key, n = +el.dataset.n, slug = slugOf(key, n);
      if (key !== 'selected' && !rest) continue;
      let im = el.querySelector('img.lc');
      if (!im) {
        im = document.createElement('img'); im.className = 'lc'; im.alt = ''; im.decoding = 'async'; im.draggable = false;
        if (key !== 'selected' || n > 1) im.loading = 'lazy';
        el.insertBefore(im, el.firstChild);
        if (!reducedMotion && !seen.has(el)) el.classList.add('lpre');
      }
      const info = projectInfo(slug), soon = !!(info && info.soon);
      const src = srcFor(soon ? 'recent-soon' : slug, el.offsetWidth || window.innerWidth - 32);
      if (im.getAttribute('src') !== src) im.src = src;
    }
  }

  // ---- the arrival with the burn (project-list.js burnFade, riseY)
  const burnFade = () => { if (reducedMotion) return 1; const b = Math.min(burnK / 0.8, 1); return b * b * (3 - 2 * b); };
  let lastFade = -1;
  function arrive() {
    const f = Math.round(burnFade() * 1000) / 1000; if (f === lastFade) return; lastFade = f;
    panel.style.opacity = f < 1 ? f : '';
    panel.style.transform = f < 1 ? `translateY(${(80 * (1 - f)).toFixed(1)}px)` : '';
  }

  // ---- a card's way in (once) and the top band: one pass a frame while the page scrolls, reads first, then writes
  let raf = 0, banded = new Set();
  function pass() {
    raf = 0; if (!ready) return;
    const vh = window.innerHeight, list = cards(), go = [], band = [];
    for (const { el } of list) {
      const r = el.getBoundingClientRect();
      if (!seen.has(el) && r.width && r.top < IN.at * vh && r.bottom > 0) go.push([el, burnK < 1]);
      if (r.bottom < -200 || r.top > BAND + 400) continue;
      for (const part of el.querySelectorAll(':scope > .lc, :scope > .cx')) {
        const q = part.getBoundingClientRect();
        if (q.top < BAND && q.bottom > 0) band.push([part, q.top, q.height]);
      }
    }
    for (const [el, now] of go) {
      seen.add(el);
      if (now || reducedMotion) el.classList.remove('lpre');
      else { el.classList.add('lgo'); requestAnimationFrame(() => el.classList.remove('lpre')); setTimeout(() => el.classList.remove('lgo'), IN.ms + 200); }
    }
    const keep = new Set();
    for (const [part, top] of band) {
      keep.add(part);
      const a = (-top).toFixed(1), b = (BAND - top).toFixed(1);
      part.style.setProperty('--lb', `linear-gradient(to bottom, transparent ${a}px, #000 ${b}px)`);
      part.classList.add('lband');
    }
    for (const part of banded) if (!keep.has(part)) { part.classList.remove('lband'); part.style.removeProperty('--lb'); }
    banded = keep;
  }
  const soon = () => { if (!raf) raf = requestAnimationFrame(pass); };
  window.addEventListener('scroll', soon, { passive: true });
  window.addEventListener('resize', () => { if (ready) pictures(); soon(); }, { passive: true });

  function load(d) {
    if (ready) return true;
    void d; ready = true;
    panel.classList.add('lite');
    fetch('/projects/covers.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => { covers = j || {}; coversIn = true; pictures(); soon(); });
    arrive(); soon();
    return true;
  }
  const none = () => {};
  return {
    load, draw: soon, animate: soon, prepare: none, warm: none, lift: none,
    wear: none, wearDust: none, dustAt: none, dustStop: none,
    setIn(key, a, y) { const s = panel.querySelector('.set-' + key); if (s) s.style.transform = y ? `translateY(${y}px)` : ''; soon(); },
    setBurn(p) { const k = Math.min(Math.max(p, 0), 1); if (k !== burnK) { burnK = k; arrive(); soon(); } },
    open(p) { onLanded(p); },
    close(p, el, hidePage) { hidePage(); soon(); },
    get ready() { return false; },   // (project-swap.js: the plain paths, no WebGL calls)
    get busy() { return false; },
    release: none,
  };
}

// Section part: a project's detail page, opened from the strip in the dark room (src/sections/project-strip.js).
// Laid out like the live case studies (fahmiauliya.com/projects/beam/), in the room's dark: dummy content for now
// (outlines and placeholder words, no images, so the site stays light); the real projects fill the same slots later.
//
// - A full-screen layer over the room, scrolling inside itself (the page under it is locked, so closing lands on the
//   same scroll). The strip plays the move: its panel stretches to the window showing a picture of this page
//   (paint() below), and the page itself shows where it lands (show()); closing hands back the same way (handOff).
// - Its own link, a hash like the tabs' (#project/selected-01): opening that link loads straight into the page.
//   The x, Esc and the browser's Back all close it.
// - On top, in the tab plaque's place (the tab plaque steps aside while it is open): the same silver plaque with one
//   panel, Back (closes), the project's name, and x.
// - The wall behind it is the room's own stone tile (fixed, at the room's scale); the columns' hover pauses.
// - Overview (Beam's grid, 1480 max, 3 columns 285 / 542 / 285, 16 px gaps): the facts, an icon slot, the
//   description and Visit site. Gallery: 7 rows 12 px apart (2-up, or one wide and one narrow), empty outlined panels.
//   Footer: "Let's Talk" and the links. Phones (under 760 px): one column, 16 px sides.
// - Real projects (src/projects/shell.js: Selected 01 Beam, 02 Bifrost): their name on the plaque, their text in the
//   overview, and their gallery from the Personal Website (its tiles in its pairing and proportions, at our width).
//   While the open plays the gallery is its shell (the same layout and panel colours, no tiles), which is also what
//   the open's picture is painted from; once it has landed, React renders the real gallery into that box and the
//   live coded cover over the still (src/projects/island.jsx), and both are taken down again before the close
//   paints its picture. Nothing of it runs once the page is closed.
import { plaqueBarArt } from './game-nav.js';
import { createBoing } from '../projects/boing.js';
import { projectInfo, galleryShell, warm, coverPlace, preloadStills, stillImage, realSlugs, addStills } from '../projects/shell.js';

const ROWS = ['even', 'wide-left', 'even', 'even', 'wide-right', 'even', 'even'];
const HASH = /^#project\/([a-z]+)-(\d{2})$/;

export function createProjectDetail({ sets, count, wall, reducedMotion = false, onOpen, onClose }) {
  const style = document.createElement('style');
  style.textContent = `
  #pd { position: fixed; inset: 0; z-index: 40; overflow-y: auto; overscroll-behavior: contain;
    background: linear-gradient(rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.08)) fixed, #1b1b1b ${wall ? `url(${wall}) repeat-x fixed center top / auto 100vh` : ''};   /* the room's stone, ~18 levels lighter */
    color: rgba(255, 255, 255, 0.6); font: 400 12px/16.8px 'Geist', system-ui, sans-serif; letter-spacing: -0.24px; }
  #pd[hidden] { display: none; }
  #pd.pd-closing, #pd.pd-closing * { visibility: hidden !important; pointer-events: none !important; }   /* closed, its pieces still being taken down */
  #pd { scrollbar-width: thin; scrollbar-color: #2b2b2b transparent; }   /* a thin dark scrollbar: never a bright bar */
  #pd::-webkit-scrollbar { width: 6px; } #pd::-webkit-scrollbar-track { background: transparent; } #pd::-webkit-scrollbar-thumb { background: #2b2b2b; border-radius: 3px; }
  html.pd-open { overflow: hidden; }
  html.pd-bar-on .gn-wrap, html.pd-bar-on .gn-box { visibility: hidden !important; }
  #pd-bar[hidden] { display: none; }
  #pd-bar { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 41; width: min(407px, calc(100vw - 32px)); aspect-ratio: 740 / 110; }
  #pd-bar .gn-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  #pd-bar button { position: absolute; top: 24.79%; height: 52.07%; width: 10.1%; display: grid; place-items: center; border: 0; margin: 0; padding: 0;
    background: none; color: #c9cbce; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #pd-bar .pd-back { left: 2.4%; }
  #pd-bar .pd-x { right: 2.4%; }
  #pd-bar button svg { filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd-bar button:hover { color: #fff; }
  #pd-bar button:active svg { transform: translateY(1px); }
  #pd-bar button:focus-visible { outline: none; }
  #pd-bar button:focus-visible svg { filter: drop-shadow(0 0 2.5px rgba(236, 238, 241, .95)); }
  #pd-bar h1 { position: absolute; left: 13%; right: 13%; top: 24.79%; height: 52.07%; margin: 0; display: flex; align-items: center; justify-content: center; }
  #pd-bar h1 span { font: 400 12px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: .6px; text-transform: uppercase; white-space: nowrap;
    color: transparent; -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(#ffffff, #f1f1f1 55%, #c8c9cb);
    -webkit-text-stroke: .3px #141415; filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd .pd-hero { padding-top: var(--btop, 22.8vh); display: flex; justify-content: center; }   /* the image, 15% bigger than the card */
  #pd .pd-img { flex: none; width: var(--bw, 51.5vw); height: var(--bh, 48vh); transform-origin: 0 0; will-change: transform; }
  #pd .pd-img > * { display: block; width: 100%; height: 100%; }
  #pd .pd-img > .pd-small { position: absolute; inset: 0; }   /* during a move: the card's own picture (exact at the card's size) */
  #pd .pd-img { position: relative; }
  #pd .pd-img:not(.moving) > .pd-small, #pd .pd-img.moving > .pd-big { visibility: hidden; }
  #pd .pd-top { margin-top: var(--hgap, 8.2vh); padding: 0 4vw; }   /* the gallery: from 79.1% of the height, 4% sides, 2% gaps */
  #pd .pd-in { max-width: 1480px; margin: 0 auto; padding: 0 16px 16px; }
  #pd .pd-over { min-height: 883px; display: grid; grid-template-columns: 285px 542px 285px; justify-content: center; align-items: center; gap: 16px; }
  #pd .pd-name { margin: 0; font: inherit; letter-spacing: 0.24px; color: rgba(255, 255, 255, 0.9); }
  #pd .pd-tags { margin: 2px 0 28px; }
  #pd dl { margin: 0; }
  #pd dl div { display: grid; grid-template-columns: 80px 1fr; gap: 20px; padding: 20px 0; border-top: 1px solid rgba(255, 255, 255, 0.1); }
  #pd dl div:first-child { border-top: 0; padding-top: 0; }
  #pd dt, #pd dd { margin: 0; }
  #pd .pd-icon { aspect-ratio: 542 / 475; position: relative; display: grid; place-items: center; }
  #pd .pd-icon::before { content: ''; position: absolute; width: 250px; aspect-ratio: 1; border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.2) 0.8px, transparent 1.3px) 0 0 / 7px 7px;
    -webkit-mask: radial-gradient(closest-side, #000 30%, transparent); mask: radial-gradient(closest-side, #000 30%, transparent); }
  #pd .pd-icon i { position: relative; width: 100px; aspect-ratio: 1; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, 0.14); background: #1b1b1b; }
  #pd .pd-txt p { margin: 0 0 16px; }
  #pd .pd-pill { display: inline-block; padding: 4px 12px; border-radius: 14px; border: 1px solid rgba(255, 255, 255, 0.22); color: rgba(255, 255, 255, 0.75); text-decoration: none; }
  #pd .pd-pill:hover, #pd .pd-pill:focus-visible { border-color: rgba(255, 255, 255, 0.5); color: #fff; outline: none; }
  #pd .pd-txt .pd-pill { margin-top: 40px; }
  #pd .pd-gal { display: grid; gap: 2vw; }
  #pd .pd-row { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; }
  #pd .pd-row.wide-left, #pd .pd-row.wide-right { aspect-ratio: 1480 / 592; }
  #pd .pd-row.wide-left { grid-template-columns: 993fr 475fr; }
  #pd .pd-row.wide-right { grid-template-columns: 475fr 993fr; }
  #pd .pd-tile { position: relative; box-sizing: border-box; border: 1.5px solid rgba(255, 255, 255, 0.14); }
  #pd .pd-row.even .pd-tile { aspect-ratio: 734 / 585; }
  #pd .pd-tile span { position: absolute; left: 14px; bottom: 12px; font-size: 12px; line-height: 1; color: rgba(255, 255, 255, 0.28); }
  #pd .pd-end { padding: 120px 0 56px; display: grid; justify-items: center; gap: 28px; }
  #pd .pd-talk { display: flex; align-items: center; gap: 16px; font-size: 14px; line-height: 19.6px; letter-spacing: 0; color: rgba(255, 255, 255, 0.75); }
  #pd .pd-talk .pd-pill { font-size: 14px; padding: 6px 16px; border-radius: 17px; }
  #pd .pd-links { display: flex; gap: 20px; }
  #pd .pd-links a { color: rgba(255, 255, 255, 0.45); text-decoration: none; }
  #pd .pd-links a:hover, #pd .pd-links a:focus-visible { color: rgba(255, 255, 255, 0.85); outline: none; }
  @media (max-width: 759px) {
    #pd-bar { top: 2px; }
    #pd .pd-over { min-height: 0; grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 88px 0 56px; }
    #pd .pd-icon { order: -1; aspect-ratio: auto; height: 260px; }
    #pd .pd-txt .pd-pill { margin-top: 12px; }
    #pd .pd-row, #pd .pd-row.wide-left, #pd .pd-row.wide-right { grid-template-columns: minmax(0, 1fr); aspect-ratio: auto; }
    #pd .pd-row .pd-tile { aspect-ratio: 734 / 585; }
    #pd .pd-talk { flex-direction: column; gap: 12px; }
  }
`;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'pd'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'pd-title');
  document.body.appendChild(el);
  const boing = createBoing(el, { reducedMotion });       // the page's blocks on the room's gooey spring while it scrolls
  // the plaque sits outside the growing layer: it takes the tab plaque's place at once, for as long as it is open
  const bar = document.createElement('nav');
  bar.id = 'pd-bar'; bar.hidden = true; bar.setAttribute('aria-label', 'Project');
  document.body.appendChild(bar);
  const barOn = (v) => { bar.hidden = !v; document.documentElement.classList.toggle('pd-bar-on', v); };

  const parse = (hash) => {
    const m = HASH.exec(hash || ''); if (!m) return null;
    const set = sets.find(([key]) => key === m[1]), n = +m[2];
    return set && n >= 1 && n <= (typeof count === 'function' ? count(set[0]) : count) ? { key: set[0], label: set[1], tab: set[2], n, slug: `${set[0]}-${m[2]}` } : null;
  };
  const nn = (n) => String(n).padStart(2, '0');

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nameOf = (p) => { const info = projectInfo(p.slug); return info ? info.title : `${p.label} ${nn(p.n)}`; };
  function renderBar(p) {
    const name = esc(nameOf(p));
    bar.innerHTML = `${plaqueBarArt('pd')}
        <button type="button" class="pd-back" aria-label="Back to projects"><svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true"><path d="M6 1.5 1.5 6 6 10.5M1.5 6h11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
        <h1 id="pd-title"><span>${name}</span></h1>
        <button type="button" class="pd-x" aria-label="Close project (Esc)"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2 2 10" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>`;
    bar.querySelector('.pd-back').onclick = () => close();
    bar.querySelector('.pd-x').onclick = () => close();
  }
  function renderPage(p) {
    unmountLive();
    let img = 0;
    const tile = () => `<div class="pd-tile"><span>Image ${nn(++img)}</span></div>`;
    const info = projectInfo(p.slug), name = esc(nameOf(p));
    const shell = info && galleryShell(p.slug);
    const gallery = info
      ? (shell ? `<section class="pd-top pw-gal" aria-label="Gallery">${shell}</section>` : '')   // (a cover-only project: no gallery)
      : `<section class="pd-gal pd-top" aria-label="Gallery">${ROWS.map((r) => `<div class="pd-row ${r}">${tile()}${tile()}</div>`).join('')}</section>`;
    const facts = info
      ? (info.details || []).map(({ label, lines }) => `<div><dt>${esc(label)}</dt><dd>${lines.map(esc).join('<br>')}</dd></div>`).join('')
      : `<div><dt>Year</dt><dd>2026</dd></div>
              <div><dt>Type</dt><dd>Project type</dd></div>
              <div><dt>Role</dt><dd>Role + Role</dd></div>
              <div><dt>Deliverables</dt><dd>Deliverable · Deliverable · Deliverable · Deliverable</dd></div>`;
    const text = info
      ? `${(info.description || []).map((t) => `<p>${esc(t)}</p>`).join('')}
            ${info.url ? `<a class="pd-pill" href="${esc(info.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${name} site (opens in a new tab)">Visit site ↗</a>` : ''}`
      : `<p>A short description of the project: what it is, and who it is for.</p>
            <p>A second line on what it helps people do, and what the work covered.</p>
            <a class="pd-pill" href="#">Visit site ↗</a>`;
    el.innerHTML = `
      <div class="pd-hero"><div class="pd-img" role="img" aria-label="${name}"></div></div>
      ${gallery}
      <div class="pd-in">
        <section class="pd-over">
          <div>
            <p class="pd-name">${name}</p>
            <p class="pd-tags">${info ? esc(info.category || '') : 'Tag · Tag · Tag · Tag'}</p>
            <dl>
              ${facts}
            </dl>
          </div>
          <div class="pd-icon"><i></i></div>
          <div class="pd-txt">
            ${text}
          </div>
        </section>
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something that want to discuss</span><a class="pd-pill" href="https://t.me/fahmiauliya" target="_blank" rel="noopener">Let’s Talk</a></div>
          <div class="pd-links"><a href="#">GitHub</a><a href="#">LinkedIn</a><a href="#">X</a><a href="#">Dribbble</a></div>
        </footer>
      </div>`;
    el.querySelector('.pd-img').appendChild(coverEl(p));
    if (info) addStills(el.querySelector('section.pw-gal'), p.slug);   // (no-op when the shell has them already)
    for (const a of el.querySelectorAll('a[href="#"]')) a.onclick = (e) => e.preventDefault();
  }

  // ---------------------------------------------------------------- the covers
  // Real covers: public/projects/<slug>/cover.webp, listed in public/projects/covers.json ({ "selected-01": true, ... };
  // node tools/covers-manifest.mjs writes it from the files present). Until then a dummy, made here: the room's stone
  // (the same wall tile, at the room's scale) under a soft grey light like a studio backdrop, its pool placed, sized
  // and turned differently per project (seeded by its index), peaking about 30 levels above the room, falling off into
  // darker edges. Monochrome; never bright.
  let realCovers = {};
  const realImgs = new Map();                           // slug -> its decoded image
  // A coded cover has size-matched stills (a list of widths, tools/project-covers.mjs): the smallest at least as wide
  // as the page's cover box needs at this window and density is loaded (the same pixels as its live cover where they
  // hand over), and the choice is made again after a resize.
  const stillWidth = (list) => {                       // (the width the cover's frame is drawn at in the page's box)
    const bw = cssPx('--bw') || window.innerWidth * 0.92, bh = cssPx('--bh') || bw / 2.08;
    const need = Math.round(806 * Math.max(bw / 806, bh / 706) * Math.min(window.devicePixelRatio || 1, 2));
    return list.find((w) => w >= need) || list[list.length - 1];
  };
  const coverSrc = (slug) => { const v = realCovers[slug]; return Array.isArray(v) ? `/projects/${slug}/cover-${stillWidth(v)}.webp` : `/projects/${slug}/cover.webp`; };
  const loadCover = (slug) => {
    const src = coverSrc(slug), have = realImgs.get(slug);
    if (have && have.dataset.src === src) return Promise.resolve();
    const im = new Image(); im.dataset.src = src; im.src = src;
    return im.decode().then(() => { realImgs.set(slug, im); for (const k of [...realCache.keys()]) if (k.startsWith(slug + '-')) realCache.delete(k); },
      () => { if (!have) delete realCovers[slug]; });
  };
  const coversReady = fetch('/projects/covers.json').then((r) => (r.ok ? r.json() : {})).then((j) => {
    realCovers = j || {};
    return Promise.all(Object.keys(realCovers).map(loadCover));
  }, () => {});
  // the real projects' first-row tile stills (a few small images, the ones an open's picture shows), in idle time
  // once the covers are in: so an open's picture has them however it is opened (no hover, a tap)
  coversReady.then(() => (window.requestIdleCallback || setTimeout)(() => { for (const slug of realSlugs) preloadStills(slug, { first: true }); }, { timeout: 3000 }));
  let coverResize = 0;
  window.addEventListener('resize', () => { clearTimeout(coverResize); coverResize = setTimeout(() => { for (const slug of Object.keys(realCovers)) if (Array.isArray(realCovers[slug])) loadCover(slug); }, 400); }, { passive: true });
  // a real cover laid out as the hero shows it (object-fit: cover over the window), resampled once, smoothly: the
  // hero and the cards' shader both use these very pixels, so the two match exactly
  const realCache = new Map();
  function realCanvas(p, w, h, dpr) {
    const im = realImgs.get(p.slug); if (!im) return null;
    const key = `${p.slug}-${w}x${h}@${dpr}`;
    if (realCache.has(key)) return realCache.get(key);
    const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const info = projectInfo(p.slug);
    if (info && info.cover) {                            // a coded cover's still: its frame placed as the live cover is
      const pl = coverPlace(info.cover, w, h, dpr), k = info.cover[0] * pl.s * dpr / im.naturalWidth;
      g.fillStyle = info.panel || '#fafafa'; g.fillRect(0, 0, c.width, c.height);   // its panel colour round the whole cover
      g.drawImage(im, pl.x, pl.y, im.naturalWidth * k, im.naturalHeight * k);
    } else {
      const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
      g.drawImage(im, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    }
    if (realCache.size > 12) realCache.clear();
    realCache.set(key, c); return c;
  }
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  // the dummy's light for a project at a window of w x h CSS px (project-list.js draws the same in its shader)
  function coverLight(p, w, h) {
    const r = rng(sets.findIndex(([k]) => k === p.key) * 97 + p.n * 7919 + 13); r(); r();
    return { cx: w * (0.28 + 0.44 * r()), cy: h * (0.25 + 0.4 * r()), rad: Math.max(w, h) * (0.32 + 0.22 * r()), ang: (r() - 0.5) * 1.6, sq: 0.55 + 0.35 * r() };
  }
  // the room's stone as one tile at the room's scale (100vh tall), resampled once, smoothly: the page's hero and the
  // cards' shader both use these very pixels, so the two match exactly
  let tileCache = null;
  function wallTile(h, dpr) {
    if (!wallImg.naturalWidth) return null;
    const tw = Math.round(wallImg.naturalWidth * h / wallImg.naturalHeight * dpr), th = Math.round(h * dpr);
    if (tileCache && tileCache.width === tw && tileCache.height === th) return tileCache;
    const c = document.createElement('canvas'); c.width = tw; c.height = th;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(wallImg, 0, 0, tw, th);
    return (tileCache = c);
  }
  const coverCache = new Map();
  function dummyCover(p, w, h, dpr) {                    // a canvas of w x h CSS px at dpr
    const key = `${p.slug}-${w}x${h}@${dpr}`;
    if (coverCache.has(key)) return coverCache.get(key);
    const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext('2d');
    g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, c.width, c.height);
    const t = wallTile(h, dpr);
    if (t) {                                             // the room's stone, as the room shows it (centred tiles)
      let x = (c.width - t.width) / 2; x -= Math.ceil(x / t.width) * t.width; x = Math.round(x);
      for (; x < c.width; x += t.width) g.drawImage(t, x, 0);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = coverLight(p, w, h);
    g.save(); g.translate(L.cx, L.cy); g.rotate(L.ang); g.scale(1, L.sq);   // the light's pool: an ellipse, soft all round
    const lg = g.createRadialGradient(0, 0, 0, 0, 0, L.rad);
    lg.addColorStop(0, 'rgba(255, 255, 255, 0.125)'); lg.addColorStop(0.35, 'rgba(255, 255, 255, 0.075)'); lg.addColorStop(0.7, 'rgba(255, 255, 255, 0.022)'); lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = lg; g.fillRect(-L.rad, -L.rad / L.sq, 2 * L.rad, 2 * L.rad / L.sq); g.restore();
    g.globalCompositeOperation = 'source-over';
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.6);   // darker edges
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)'); vg.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (coverCache.size > 40) coverCache.clear();
    coverCache.set(key, c);
    return c;
  }
  const cssPx = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
  function cardCover(p, w, h, dpr) { return realCanvas(p, w, h, dpr) || dummyCover(p, w, h, dpr); }   // the card's picture
  function copyOf(c, cls) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); n.className = cls; return n; }
  function coverEl(p) {                                  // the page's image: made at its own size (sharp), and the card's picture for the move
    const dpr = Math.min(window.devicePixelRatio || 1, 2), f = document.createDocumentFragment();
    f.appendChild(copyOf(cardCover(p, Math.round(cssPx('--bw') || window.innerWidth * 0.515), Math.round(cssPx('--bh') || window.innerHeight * 0.48), dpr), 'pd-big'));
    f.appendChild(copyOf(cardCover(p, Math.round(cssPx('--cw') || window.innerWidth * 0.448), Math.round(cssPx('--ch') || window.innerHeight * 0.418), dpr), 'pd-small'));
    return f;
  }

  // ---------------------------------------------------------------- a picture of the page (for the strip's stretch)
  // Painted from the page's own layout at this window size: the wall tile (fixed, 100vh tall, centred), then every
  // element in order (backgrounds, borders with their radii, the icon's dotted halo, the text word by word at the
  // positions the browser gave it). live: the page is open, as it is scrolled; otherwise it is laid out unseen.
  const wallImg = new Image(); let wallReady = Promise.resolve();
  if (wall) { wallImg.src = wall; wallReady = wallImg.decode().catch(() => {}); }
  const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return v.length < 4 ? [...v, 1] : v; };
  // the page's elements in order, for its picture: a real project's tiles count as their panels only (the figure, and
  // a Beam tile's preview panel), as the gallery's shell has them, and the live cover not at all, so the close's
  // picture of a page with its pieces mounted is the open's picture of its shell (and walks a few dozen elements)
  const pageElements = () => {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT, { acceptNode(e) {
      if (e.classList.contains('pd-live')) return NodeFilter.FILTER_REJECT;
      const f = e.parentElement && e.parentElement.closest('section.pw-gal figure');
      return f && !(e.parentElement === f && (e.classList.contains('beam-visual-preview') || e.classList.contains('pw-still'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    } });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  };
  function paint(p, cv, { live = false, scale = 0, noImage = false } = {}) {   // scale: canvas px per CSS px (default: the screen's)
    const vw = window.innerWidth, vh = window.innerHeight, dpr = scale || Math.min(window.devicePixelRatio || 1, 2);
    if (!live) { renderPage(p); el.style.visibility = 'hidden'; el.hidden = false; el.scrollTop = 0; }
    if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }   // (kept when the size is the same: no new 24 MB buffer per paint)
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, vw, vh);
    if (wallImg.naturalWidth) {
      const tw = wallImg.naturalWidth * vh / wallImg.naturalHeight; let x = (vw - tw) / 2; x -= Math.ceil(x / tw) * tw;
      for (; x < vw; x += tw) g.drawImage(wallImg, x, 0, tw, vh);
    }
    g.fillStyle = 'rgba(255, 255, 255, 0.08)'; g.fillRect(0, 0, vw, vh);   // (the page's stone is lighter than the room's)
    const box = (r, cs, bw) => {
      const rad = cs.borderTopLeftRadius.endsWith('%') ? r.width * parseFloat(cs.borderTopLeftRadius) / 100 : parseFloat(cs.borderTopLeftRadius) || 0;
      g.beginPath(); g.roundRect(r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, Math.max(0, Math.min(rad - bw / 2, (r.height - bw) / 2)));
    };
    for (const e of pageElements()) {
      if (noImage && e.closest('.pd-img')) continue;              // (the image is drawn on its own during the open)
      const r = e.getBoundingClientRect();
      if (!r.width || r.bottom < -2 || r.top > vh + 2) continue;
      const cs = getComputedStyle(e);
      const bg = rgba(cs.backgroundColor);
      if (bg && bg[3] > 0) { g.fillStyle = cs.backgroundColor; box(r, cs, 0); g.fill(); }
      const bws = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(parseFloat);
      if (bws.every((w) => w > 0) && bws.every((w) => w === bws[0])) { g.strokeStyle = cs.borderTopColor; g.lineWidth = bws[0]; box(r, cs, bws[0]); g.stroke(); }
      else if (bws[0] > 0) { g.fillStyle = cs.borderTopColor; g.fillRect(r.left, r.top, r.width, bws[0]); }
      if (e.tagName === 'CANVAS' || e.tagName === 'IMG') {        // the cover (object-fit: cover)
        const src = e.tagName === 'CANVAS' ? (e.dataset.slug ? (realCanvas(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2)) || dummyCover(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2))) : e)
          : (e.classList.contains('pw-still') ? stillImage(e.getAttribute('src')) || e : e);   // (a tile's still: decoded ahead, shell.js)
        const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
        if (sw && sh) { const k = Math.max(r.width / sw, r.height / sh), dw = sw * k, dh = sh * k; g.save(); g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); g.drawImage(src, r.left + (r.width - dw) / 2, r.top + (r.height - dh) / 2, dw, dh); g.restore(); }
      }
      if (e.classList.contains('pd-icon')) {                       // its ::before: dots 7 px apart, faded out from the middle
        const bs = getComputedStyle(e, '::before'), D = parseFloat(bs.width), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = D / 2;
        for (let y = 3.5; y < D; y += 7) for (let x = 3.5; x < D; x += 7) {
          const q = Math.hypot(x - R, y - R) / R; if (q >= 1) continue;
          g.fillStyle = `rgba(255,255,255,${(0.2 * Math.min(1, (1 - q) / 0.7)).toFixed(3)})`;
          g.beginPath(); g.arc(cx - R + x, cy - R + y, 1.05, 0, 7); g.fill();
        }
      }
      for (const n of e.childNodes) {
        if (n.nodeType !== 3 || !n.textContent.trim()) continue;
        g.font = cs.font; g.fillStyle = cs.color; g.textBaseline = 'alphabetic';
        if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        const asc = g.measureText('Hg').fontBoundingBoxAscent, t = n.textContent, rg = document.createRange();
        for (const m of t.matchAll(/\S+/g)) {
          rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
          const wr = rg.getClientRects()[0]; if (!wr || wr.bottom < 0 || wr.top > vh) continue;
          g.fillText(m[0], wr.left, wr.top + asc);
        }
      }
    }
    if (!live) { el.hidden = true; el.style.visibility = ''; el.innerHTML = ''; }
    return cv;
  }

  // ---------------------------------------------------------------- the real projects' coded pieces (src/projects/)
  // Warmed (fetched and parsed) when the card is hovered or focused (project-list.js prepare) and when it is clicked
  // (begin), so they are ready by the landing. Nothing mounts during the open: a frame after it lands the live cover
  // mounts over the still (shown once its images are decoded, the next frame: its clocks still at 0, so the swap
  // shows no jump), then the tiles one per frame, nearest first (island.jsx). A close freezes them where they are
  // (nothing mounts or unmounts during its frames), hides the page, and takes them down one per frame once its reveal
  // has ended; the page is emptied after the last.
  let live = null;
  const warmUp = (p) => { const i = projectInfo(p.slug); if (i && i.cover) warm(p.slug).catch(() => {}); };
  function mountLive(p) {
    const info = projectInfo(p.slug); if (!info || !info.cover) return;   // (coded projects only: a cover-only one has no live pieces)
    const t = (live = { slug: p.slug });
    requestAnimationFrame(() => warm(p.slug).then(({ m, parts }) => requestAnimationFrame(() => {
      if (live !== t || !cur || cur.slug !== p.slug) return;
      t.ctl = m.createLive({ parts, coverBox: el.querySelector('.pd-img'), size: info.cover, place: coverPlace, panel: info.panel,
        gallery: el.querySelector('section.pw-gal'), scroller: el });
      const box = t.ctl.box;
      box.style.visibility = 'hidden';
      Promise.all([...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => requestAnimationFrame(() => {
        if (live !== t) return;
        box.style.visibility = ''; t.ctl.release();   // shown at t = 0: its clocks start from here
      }));
    })).catch((e) => console.warn('project pieces failed to load', e)));
  }
  function unmountLive() {                            // at once (a page rendered over one still being taken down)
    if (!live) return;
    const t = live; live = null;
    if (t.ctl) t.ctl.destroy();
    el.classList.remove('pd-closing');
  }

  // ---------------------------------------------------------------- open and close (the strip plays the move)
  let cur = null, pushed = false, began = null, handOff = null;
  const CLOSE_MS = 1150;                             // the close's reveal (project-list.js CLOSE_S, 1 s) and a little
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function begin(p, { push = true } = {}) {          // the move starts: the plaque takes the tabs' place, the link updates
    began = p; renderBar(p); barOn(true); warmUp(p);
    if (onOpen) onOpen(p);
    if (push) { history.pushState({ pd: p.slug }, '', '#project/' + p.slug); pushed = true; }
    document.addEventListener('keydown', onKey);
  }
  function show(p, { push = true } = {}) {           // the page itself, at once (where the stretch lands)
    if (!began || began.slug !== p.slug) begin(p, { push });
    cur = p; began = null;
    renderPage(p);
    el.hidden = false; el.scrollTop = 0;
    document.documentElement.classList.add('pd-open');
    bar.querySelector('.pd-x').focus({ preventScroll: true });
    mountLive(p);
  }
  function close({ fromHistory = false, animate = !reducedMotion } = {}) {
    if (el.hidden || !cur || el.classList.contains('pd-closing')) return;
    const p = cur; cur = null;
    if (live && live.ctl) live.ctl.stop();                            // nothing mounts or unmounts from here
    boing.stop();                                                     // (the page as laid out, for the close's picture and hand-over)
    document.removeEventListener('keydown', onKey);
    barOn(false); bar.innerHTML = '';
    if (!fromHistory) {
      if (pushed) history.back();                                     // the entry the open added
      else history.replaceState(null, '', '#' + p.tab);               // opened from the link: back to the room's tab
    }
    pushed = false;
    const hide = () => {
      const t = live;
      if (t && t.ctl) {                                               // hidden now, taken down after the close's reveal
        el.classList.add('pd-closing');
        setTimeout(() => t.ctl.teardown(() => { if (live !== t) return; live = null; el.classList.remove('pd-closing'); el.hidden = true; el.innerHTML = ''; }), CLOSE_MS);
      } else { unmountLive(); el.hidden = true; el.innerHTML = ''; }
      document.documentElement.classList.remove('pd-open');
      if (onClose) onClose(p);
    };
    if (animate && handOff) handOff(p, hide); else hide();
  }

  window.addEventListener('popstate', () => {
    const p = parse(location.hash);
    if (p && (!cur || cur.slug !== p.slug)) { if (cur) close({ fromHistory: true, animate: false }); show(p, { push: false }); pushed = true; }
    else if (!p && cur) close({ fromHistory: true });
  });

  // opened from its link: straight into the page
  const first = parse(location.hash);
  if (first) {
    show(first, { push: false });
    coversReady.then(() => {                        // its real cover (if it has one) arrives after this first show
      const img = cur && cur.slug === first.slug && realImgs.has(first.slug) && el.querySelector('.pd-img');
      if (!img) return;
      for (const c of img.querySelectorAll(':scope > canvas')) c.remove();
      img.insertBefore(coverEl(first), img.firstChild);
    });
  }

  const project = (key, n) => { const set = sets.find(([k]) => k === key); return { key, label: set[1], tab: set[2], n, slug: `${key}-${nn(n)}` }; };
  return { project, begin, warm: warmUp, isReal: (p) => !!projectInfo(p.slug), firstStills: (p) => preloadStills(p.slug, { first: true }), show, close, paint, parse, coverLight, wallTile, realCanvas, cardCover, get el() { return el; }, get wallReady() { return Promise.all([wallReady, coversReady]); }, setHandOff(fn) { handOff = fn; }, get current() { return cur; } };
}

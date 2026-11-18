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
import { plaqueBarArt } from './game-nav.js';

const ROWS = ['even', 'wide-left', 'even', 'even', 'wide-right', 'even', 'even'];
const HASH = /^#project\/([a-z]+)-(\d{2})$/;

export function createProjectDetail({ sets, count, wall, reducedMotion = false, onOpen, onClose }) {
  const style = document.createElement('style');
  style.textContent = `
  #pd { position: fixed; inset: 0; z-index: 40; overflow-y: auto; overscroll-behavior: contain;
    background: linear-gradient(rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.08)) fixed, #1b1b1b ${wall ? `url(${wall}) repeat-x fixed center top / auto 100vh` : ''};   /* the room's stone, ~18 levels lighter */
    color: rgba(255, 255, 255, 0.6); font: 400 12px/16.8px 'Geist', system-ui, sans-serif; letter-spacing: -0.24px; }
  #pd[hidden] { display: none; }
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
  // the plaque sits outside the growing layer: it takes the tab plaque's place at once, for as long as it is open
  const bar = document.createElement('nav');
  bar.id = 'pd-bar'; bar.hidden = true; bar.setAttribute('aria-label', 'Project');
  document.body.appendChild(bar);
  const barOn = (v) => { bar.hidden = !v; document.documentElement.classList.toggle('pd-bar-on', v); };

  const parse = (hash) => {
    const m = HASH.exec(hash || ''); if (!m) return null;
    const set = sets.find(([key]) => key === m[1]), n = +m[2];
    return set && n >= 1 && n <= count ? { key: set[0], label: set[1], tab: set[2], n, slug: `${set[0]}-${m[2]}` } : null;
  };
  const nn = (n) => String(n).padStart(2, '0');

  function renderBar(p) {
    const name = `${p.label} ${nn(p.n)}`;
    bar.innerHTML = `${plaqueBarArt('pd')}
        <button type="button" class="pd-back" aria-label="Back to projects"><svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true"><path d="M6 1.5 1.5 6 6 10.5M1.5 6h11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
        <h1 id="pd-title"><span>${name}</span></h1>
        <button type="button" class="pd-x" aria-label="Close project (Esc)"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2 2 10" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>`;
    bar.querySelector('.pd-back').onclick = () => close();
    bar.querySelector('.pd-x').onclick = () => close();
  }
  function renderPage(p) {
    let img = 0;
    const tile = () => `<div class="pd-tile"><span>Image ${nn(++img)}</span></div>`;
    const name = `${p.label} ${nn(p.n)}`;
    el.innerHTML = `
      <div class="pd-hero"><div class="pd-img" role="img" aria-label="${name}"></div></div>
      <section class="pd-gal pd-top" aria-label="Gallery">${ROWS.map((r) => `<div class="pd-row ${r}">${tile()}${tile()}</div>`).join('')}</section>
      <div class="pd-in">
        <section class="pd-over">
          <div>
            <p class="pd-name">${name}</p>
            <p class="pd-tags">Tag · Tag · Tag · Tag</p>
            <dl>
              <div><dt>Year</dt><dd>2026</dd></div>
              <div><dt>Type</dt><dd>Project type</dd></div>
              <div><dt>Role</dt><dd>Role + Role</dd></div>
              <div><dt>Deliverables</dt><dd>Deliverable · Deliverable · Deliverable · Deliverable</dd></div>
            </dl>
          </div>
          <div class="pd-icon"><i></i></div>
          <div class="pd-txt">
            <p>A short description of the project: what it is, and who it is for.</p>
            <p>A second line on what it helps people do, and what the work covered.</p>
            <a class="pd-pill" href="#">Visit site ↗</a>
          </div>
        </section>
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something that want to discuss</span><a class="pd-pill" href="https://t.me/fahmiauliya" target="_blank" rel="noopener">Let’s Talk</a></div>
          <div class="pd-links"><a href="#">GitHub</a><a href="#">LinkedIn</a><a href="#">X</a><a href="#">Dribbble</a></div>
        </footer>
      </div>`;
    el.querySelector('.pd-img').appendChild(coverEl(p));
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
  const coversReady = fetch('/projects/covers.json').then((r) => (r.ok ? r.json() : {})).then((j) => {
    realCovers = j || {};
    return Promise.all(Object.keys(realCovers).map((slug) => {
      const im = new Image(); im.src = `/projects/${slug}/cover.webp`;
      return im.decode().then(() => realImgs.set(slug, im), () => { delete realCovers[slug]; });
    }));
  }, () => {});
  // a real cover laid out as the hero shows it (object-fit: cover over the window), resampled once, smoothly: the
  // hero and the cards' shader both use these very pixels, so the two match exactly
  const realCache = new Map();
  function realCanvas(p, w, h, dpr) {
    const im = realImgs.get(p.slug); if (!im) return null;
    const key = `${p.slug}-${w}x${h}@${dpr}`;
    if (realCache.has(key)) return realCache.get(key);
    const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
    g.drawImage(im, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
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
  function paint(p, cv, { live = false, scale = 0, noImage = false } = {}) {   // scale: canvas px per CSS px (default: the screen's)
    const vw = window.innerWidth, vh = window.innerHeight, dpr = scale || Math.min(window.devicePixelRatio || 1, 2);
    if (!live) { renderPage(p); el.style.visibility = 'hidden'; el.hidden = false; el.scrollTop = 0; }
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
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
    for (const e of el.querySelectorAll('*')) {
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
        const src = e.tagName === 'CANVAS' ? (e.dataset.slug ? (realCanvas(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2)) || dummyCover(p, vw, vh, Math.min(window.devicePixelRatio || 1, 2))) : e) : e;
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

  // ---------------------------------------------------------------- open and close (the strip plays the move)
  let cur = null, pushed = false, began = null, handOff = null;
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function begin(p, { push = true } = {}) {          // the move starts: the plaque takes the tabs' place, the link updates
    began = p; renderBar(p); barOn(true);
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
  }
  function close({ fromHistory = false, animate = !reducedMotion } = {}) {
    if (el.hidden || !cur) return;
    const p = cur; cur = null;
    document.removeEventListener('keydown', onKey);
    barOn(false); bar.innerHTML = '';
    if (!fromHistory) {
      if (pushed) history.back();                                     // the entry the open added
      else history.replaceState(null, '', '#' + p.tab);               // opened from the link: back to the room's tab
    }
    pushed = false;
    const hide = () => {
      el.hidden = true; el.innerHTML = '';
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
  if (first) show(first, { push: false });

  const project = (key, n) => { const set = sets.find(([k]) => k === key); return { key, label: set[1], tab: set[2], n, slug: `${key}-${nn(n)}` }; };
  return { project, begin, show, close, paint, parse, coverLight, wallTile, realCanvas, cardCover, get el() { return el; }, get wallReady() { return Promise.all([wallReady, coversReady]); }, setHandOff(fn) { handOff = fn; }, get current() { return cur; } };
}

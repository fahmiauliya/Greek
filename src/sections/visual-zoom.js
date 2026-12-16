// The magnifier (fahmi, Dec 2: "open content in full screen and show kaca pembesar ... like greek or old classic greek
// concept"). First Beam's content 2 alone, to judge it; since Dec 2 20:49 every story visual (the last note below).
// - A click on it opens it full screen: dark ink spreads from it over the page in big soft blotches (the wall, a small
//   canvas drawn each frame and stretched over the screen) while the content flies from its place to the middle of the
//   screen, as big as the screen lets it be.
// - Once it has landed, a magnifier follows the cursor over it (eased, a heavy thing being moved, never ahead of the
//   hand). Its rim is a real 3D render (public/projects/lens/rim.webp, made in tools/lens/: the Skills coins' grey metal,
//   the Greek numerals Αʹ..Ηʹ with Ϛʹ for 6, a meander at the bottom, a bead-and-reel ring and a Φ tablet), its glass a
//   second copy of the live content at Z x, bent at its edge with a little colour fringe (an SVG displacement filter:
//   that bend is a 2D effect, not a real lens).
// - The x, Esc or a click on the wall closes it: the lens lifts off, the content flies back, the ink draws back into it.
// The page under it stays as it was (its scroll is held only while this is open).
// - (fahmi, Dec 2 23:24 "for mobile make the magnifier works with holding the part and add the text at the bottom")
//   on a touch screen a tap opens it the same way. The lens is there only while a finger holds the picture: it carves
//   in where the finger is, follows it as it drags, carves away when it lets go. It floats just above the finger and
//   shows the spot under it (a finger on it would hide it), smaller (0.5) and at 3x. A line, "Hold and drag to
//   see the details", carves in once the picture has landed (its place, words and end: the Dec 3 note below).
// - (fahmi, Dec 2 14:43: early clicks did nothing) the visuals that open are built as soon as the page has landed
//   (zoomTiles -> island.jsx createLive's eager), not when scrolled near; a click that still comes before the live
//   version is in is kept: the ink starts at once round the picture and the content flies out the moment it is in.
// - (fahmi, Dec 2 18:37 recording) the close no longer flashes the page (the ink's canvas was wiped 0.1 s before it
//   drew back), the ink draws back evenly (it went in one 0.2 s pop at the end), and the lens slips away when the
//   cursor leaves the picture (it sat on the x). Its timings are in src/tune/magnifier.json, as fahmi tuned them
//   (Dec 2, with a DialKit panel on localhost, taken out again at 21:23 once done). Motion plays them.
// - (fahmi, Dec 2 20:49 "implement to the all content") every visual of the 4 story pages opens (the cover keeps its
//   water). The copies no longer run on their own: the page's visual keeps playing under the dark (useNearView plays
//   it, and only it, while it is open) and every change it makes is made on them too, as it happens (mirror()). They
//   are laid out as big as they show landed, so they stay sharp. No tile is built ahead any more (45 at once would
//   weigh the page down): a click before its live tile is in waits for it, as above.
// - (fahmi, Dec 2 22:00 recording: "close button late to remove", "content still ... jumping and menindih tiba tiba top
//   bar") the x comes in once the content has landed and turns away the moment it closes (it sat over the page's own x
//   for a second after); the open flight starts at the click and slows into place (src/tune/magnifier.json open: it
//   used to sit still 0.35 s, then rush). (A slide of the project's top bar out of the way, tried at 22:0x, let the dark
//   room show through as a black band where it had been, the Nov 29 bug: taken out at 22:18. The bar stays put and the
//   zoom covers it, as a full-screen view does.)
// - (fahmi, Dec 2 22:21 "when it leave still bug") the close did the same: the lens carved away first (0.4 s), then the
//   flight back sat still a while (its curve), so nothing moved for ~0.6 s and then it rushed. Now the content starts
//   back the moment it closes and slows into its place (magnifier.json close), the lens carving away over it meanwhile.
// - (fahmi, Dec 3 "go": the phone's hint) it sits right under the picture (HINT_GAP px), a little bigger, with a small
//   hold mark: "Hold and drag to zoom". It stays until the first drag ends (the finger up after it moved), and comes
//   back on every open until the visitor has dragged once in the visit.
// - (fahmi, Dec 3 "go": Home's Recent Work cards) a card's cover opens the same way (openPicture, from project-swap.js):
//   the same flight, ink and x. No magnifier there ("remove magnifier at the recent work detail"): no lens, no hint.
// - (fahmi, Dec 3 14:16 "go": "take the real content at the Document/ Personal Website") a Recent card opens as its
//   live card (src/projects/recent/mount.jsx: his old site's coded card, ported), moving and sharp. It is put together
//   out of sight at the size it lands at (its own 536 x 410 shape, uncropped), takes off cut to the card's window on
//   the still's own frame (clip-path, its artwork at the grid's 0.89), so the swap from the room's still never shows,
//   and opens up to its whole shape as it flies; the close is the same backwards.
//   (Dec 3, his 17:40 recording: the picture and text jumped at both ends) its still lies over it near the room: whole at
//   the room's end, blending away as it grows, so it takes off and lands as the very picture the room shows (stillAt).
//   Not in after a moment: the ink comes
//   out round the card meanwhile (as a story visual's early click). Not in at all (2.5 s): the still opens, as before.

import { preloaderGone } from '../core/load-progress.js';
import { animate } from 'motion';
import TUNED from '../tune/magnifier.json';
import { fields, setMask, HIDE, STEP, blotchInk, reveal as carve, hide as unshow } from '../core/blotch-reveal.js';
import { slugHere } from '../core/project-path.js';

// the visuals that open: every slot of a story page's gallery (the shell's figure, where island.jsx mounts its live
// tile: .pw-host), not the cover. (The tile's own figure inside its host is not one.)
const SLOT = '#pd .pw-gal .ps-item > figure[data-tile]';
// (fahmi, Dec 2 21:10 "why the color change when it open") the gallery tokens the copies take from the page: a story
// page's panels are warmer (#pd.pd-story .pw-gal: --color-project #f5f4f2) than the galleries' default they fell back to
const TOKENS = ['--color-canvas', '--color-project', '--color-ink', '--color-muted', '--radius-control', '--radius-project', '--font-family'];
// the tuned values: open / close = the content's flights; inkIn / inkOut (+ inkOutDelay s,
// inkSoft = how soft the ink's edge is); lensIn / lensOut (its blotch carving in / out), follow (how fast it
// catches the cursor, 1/s), zoom (the glass's magnification). A flight is { type: 'easing', duration, ease } or
// { type: 'spring', visualDuration, bounce } (or stiffness / damping / mass).
export const T = { ...TUNED };
const RIM_PX = 500, GLASS_R = 0.715 * 200; // the rim picture's CSS size (its render is 1000 px, 2x) and the glass radius
const RING = 200, TOUCH_LS = 0.5, TOUCH_ZOOM = 3, LIFT = 28, HINT_GAP = 16;   // touch: the rim's outer radius (in RIM_PX), the lens's size, its zoom, its gap above the finger
const WALL_RGB = [16, 16, 16], CELL = 8;
// a tuned flight as Motion's options
const mt = (c) => {
  if (c && c.type === 'spring') { const o = { type: 'spring' }; for (const k of ['visualDuration', 'bounce', 'stiffness', 'damping', 'mass']) if (c[k] != null) o[k] = c[k]; return o; }
  return { duration: c ? c.duration : 0.5, ease: c ? c.ease : [0.65, 0, 0.35, 1] };
};
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const CSS = `
  #vz { position: fixed; inset: 0; z-index: 200; display: none; }
  #vz.on { display: block; }
  #vz .vz-wall { position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; display: block; }   /* (z-index: the site gives canvases one) */
  #vz.wait .vz-wall { cursor: progress; }   /* (a click before the live version is in: the ink waits round the picture) */
  #vz .vz-fit { position: absolute; z-index: 1; left: 0; top: 0; transform-origin: 0 0; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35); will-change: transform; }
  #vz.landed .vz-fit { will-change: auto; }
  #vz.landed.lens-on .vz-fit, #vz.landed.lens-on .vz-fit * { cursor: none !important; }   /* (the lens is the pointer: the content's own cursors too) */
  #vz .vz-lens { position: absolute; z-index: 2; left: 0; top: 0; width: ${RIM_PX}px; height: ${RIM_PX}px; pointer-events: none; visibility: hidden; transform-origin: 50% 50%; }
  #vz .vz-clip { position: absolute; left: 50%; top: 50%; width: 0; height: 0; clip-path: circle(${GLASS_R + 3}px at 0 0); }
  #vz .vz-glass { position: absolute; overflow: hidden; background: #101010; }
  #vz .vz-mag { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  #vz .vz-fit > figure, #vz .vz-mag > figure { position: relative; margin: 0; overflow: hidden; content-visibility: visible; }
  #vz .pw-still { display: none !important; }   /* (as on the story page: the live tile, never its still) */
  #vz .vz-rim { position: absolute; inset: 0; width: 100%; height: 100%; display: block; user-select: none; -webkit-user-drag: none; }
  /* (Dec 2 21:15: the content now reaches the top of the screen, so the x is a dark disc that reads over a picture too) */
  #vz .vz-x { position: absolute; z-index: 3; top: 24px; right: 24px; width: 36px; height: 36px; padding: 0; border: 1px solid rgba(236, 235, 233, 0.16); border-radius: 50%; display: grid; place-items: center;
    background: rgba(16, 16, 16, 0.72); color: #ecebe9; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #vz .vz-x:hover { background: rgba(16, 16, 16, 0.88); }
  #vz .vz-x:active { background: rgba(16, 16, 16, 0.6); }
  #vz .vz-x:focus-visible { outline: 2px solid rgba(236, 235, 233, 0.45); outline-offset: 2px; }
  #vz .vz-x:focus:not(:focus-visible) { outline: none; }
  #vz:not(.kb) .vz-x:focus-visible { outline: none; }   /* (fahmi, Dec 2 23:53: its ring only for the keyboard; a tap or a click gave it one too) */
  #vz .vz-x { visibility: hidden; transform: scale(0); }   /* (in once landed, away at the close: xTurn) */
  #vz.live .vz-fit { box-shadow: none !important; }   /* (a live Recent card: its cut would clip a shadow anyway) */
  #vz .vz-still { position: absolute; z-index: 1; left: 0; top: 0; transform-origin: 0 0; will-change: transform, opacity; object-fit: cover; pointer-events: none; user-select: none; }   /* (laid out at the room's size: sharp there) */
  .vz-stage { position: fixed; left: -100000px; top: 0; pointer-events: none; }   /* (a live Recent card being put together) */
  .vz-stage > figure { position: relative; margin: 0; overflow: hidden; }
  #vz .vz-pic > img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; user-select: none; -webkit-user-drag: none; }
  #vz.touch { touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }   /* (a hold is the lens: no scroll, no menu) */
  #vz .vz-hint { position: absolute; z-index: 3; left: 50%; top: min(var(--hy, 100%), calc(100% - 62px - env(safe-area-inset-bottom, 0px))); transform: translateX(-50%); display: none; align-items: center; gap: 8px; margin: 0; padding: 6px 16px 6px 12px;   /* (under the picture: layout(); no room there: 24 px over the bottom, it is 38 px tall) */
    border: 1px solid rgba(236, 235, 233, 0.16); border-radius: 999px; background: rgba(16, 16, 16, 0.72); color: rgba(236, 235, 233, 0.8); pointer-events: none; white-space: nowrap;
    font: 400 14px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.02em; text-transform: uppercase; }
  #vz .vz-hint svg { display: block; flex: none; }
  #vz.touch .vz-hint { display: flex; }
`;
// (the visuals that open show the zoom cursor: html[data-vz] holds the open project's slug)
const CURSOR = `@media (hover: hover) and (pointer: fine) { html[data-vz] ${SLOT}, html[data-vz] ${SLOT} * { cursor: zoom-in; } }`;   // (the whole picture: its drawing's own arrow too)
// the tiles island.jsx builds at once, wherever they are: none now (see above)
export const zoomTiles = () => [];

// value noise for the ink (the blotch-reveal look, in bigger and softer blotches: a wall, not a line of text)
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
const ss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const nowSlug = () => slugHere() || '';
const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// the glass's bend: a displacement map (R: x, G: y, 0.5 = none). Each point of the glass shows the content a little
// further out than plain magnification would, more and more towards the rim (r^3), so the edge looks squeezed the way
// a real lens's does; the red channel is pushed a hair further than green and blue a hair less (the fringe).
function warpFilter(size, pad) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'), img = g.createImageData(size, size), A = 15, MAXD = A * 1.25 ** 3, SC = 2 * MAXD + 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - size / 2, dy = y + 0.5 - size / 2, d = Math.hypot(dx, dy) || 1, rn = Math.min(d / GLASS_R, 1.25);
    const D = A * rn * rn * rn, k = (y * size + x) * 4;
    img.data[k] = Math.round((0.5 + (dx / d) * D / SC) * 255); img.data[k + 1] = Math.round((0.5 + (dy / d) * D / SC) * 255);
    img.data[k + 2] = 128; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const url = cv.toDataURL(), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  const chan = (sc, keep, name) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${sc.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/>`
    + `<feColorMatrix in="d${name}" type="matrix" values="${keep[0]} 0 0 0 0  0 ${keep[1]} 0 0 0  0 0 ${keep[2]} 0 0  0 0 0 1 0" result="${name}"/>`;
  svg.innerHTML = `<filter id="vz-warp" x="0" y="0" width="${size}" height="${size}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`
    + `<feImage href="${url}" x="0" y="0" width="${size}" height="${size}" preserveAspectRatio="none" result="map"/>`
    + chan(SC * 1.1, [1, 0, 0], 'r') + chan(SC, [0, 1, 0], 'g') + chan(SC * 0.9, [0, 0, 1], 'b')
    + `<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>`;
  return svg;
}

// A copy is laid out bigger than the page's visual: its scenes (SceneFit: a design-size stage scaled into its box by a
// transform React wrote for the page's size) are fitted again to the copy's boxes, as SceneFit fits them (fill, cover
// or contain: read off the page's own transform).
function refit(src, copy) {
  const ss = src.querySelectorAll('.scene-fit-stage'), cs = copy.querySelectorAll('.scene-fit-stage');
  cs.forEach((st, i) => {
    const t = ss[i] ? ss[i].style.transform : '', box = st.parentElement, W = parseFloat(st.style.width), H = parseFloat(st.style.height);
    const bw = box.clientWidth, bh = box.clientHeight; if (!W || !H || !bw || !bh) return;
    if (/scale\([^,)]+,/.test(t)) st.style.transform = `scale(${bw / W}, ${bh / H})`;
    else if (/translate/.test(t)) { const k = Math.max(bw / W, bh / H); st.style.transform = `translate(${(bw - W * k) / 2}px, ${(bh - H * k) / 2}px) scale(${k})`; }
    else st.style.transform = `scale(${Math.min(bw / W, bh / H)})`;
  });
}

// The copies follow the page's visual as it plays (it goes on playing under the dark, hidden). What it changes is done
// to them too, the same frame: attributes and text as they change, pieces added or taken away (copied in at their
// place), its canvases' pixels every frame (a copied canvas is blank) and its scripted animations (Element.animate),
// started on them at the same point. Its CSS animations are set to its time once, at the start; their clocks then run
// together. Returns { stop }.
function mirror(src, copies) {
  const map = new WeakMap();                           // a node of the page's -> its copies' nodes
  const pair = (s, cs) => {
    map.set(s, cs);
    let c = s.firstChild, k = cs.map((x) => x && x.firstChild);
    while (c) { pair(c, k); c = c.nextSibling; k = k.map((x) => x && x.nextSibling); }
  };
  pair(src, copies);
  let staged = false;
  const sync = (t) => {                                // t's children again in the copies: only what is new or moved
    const cs = map.get(t); if (!cs) return;
    for (let s = t.firstChild; s; s = s.nextSibling) {
      const m = map.get(s); if (m && !m.some((x) => !x)) continue;
      pair(s, cs.map(() => s.cloneNode(true)));
      if (s.nodeType === 1 && (s.matches('.scene-fit-stage') || s.querySelector('.scene-fit-stage'))) staged = true;   // (a scene that came in late: its copy fitted below)
    }
    cs.forEach((c, j) => {
      if (!c) return;
      const kids = c.childNodes; let i = 0;
      for (let s = t.firstChild; s; s = s.nextSibling, i++) { const n = map.get(s)[j]; if (kids[i] !== n) c.insertBefore(n, kids[i] || null); }
      while (kids.length > i) c.removeChild(c.lastChild);
    });
  };
  const mo = new MutationObserver((recs) => {
    const dirty = new Set();
    for (const r of recs) {
      const t = r.target;
      if (r.type === 'childList') { dirty.add(t); continue; }
      const cs = map.get(t); if (!cs) continue;        // (new: copied whole below)
      if (r.type === 'characterData') { for (const c of cs) if (c) c.data = t.data; continue; }
      if (t === src) continue;                         // (its own: the copies' size, the page's hiding)
      const n = r.attributeName, ns = r.attributeNamespace;
      if (n === 'style' && t.classList && t.classList.contains('scene-fit-stage')) continue;   // (fitted to the copy's size)
      const v = ns ? t.getAttributeNS(ns, n) : t.getAttribute(n), q = ns && v != null ? t.getAttributeNodeNS(ns, n).name : n;
      for (const c of cs) {
        if (!c) continue;
        if (v == null) { if (ns) c.removeAttributeNS(ns, n); else c.removeAttribute(n); }
        else if (ns) c.setAttributeNS(ns, q, v); else c.setAttribute(n, v);
      }
    }
    staged = false;
    for (const t of dirty) sync(t);
    if (staged) for (const c of copies) if (c) refit(src, c);
  });
  const px = (s, d) => {                               // a canvas's pixels onto its copy
    if (!d || !s.width || !s.height) return;
    if (d.width !== s.width) d.width = s.width;
    if (d.height !== s.height) d.height = s.height;
    const g = d.getContext('2d'); if (!g) return;
    g.clearRect(0, 0, d.width, d.height); g.drawImage(s, 0, 0);
  };
  const canvases = () => { for (const s of src.querySelectorAll('canvas')) { const cs = map.get(s); if (cs) for (const d of cs) px(s, d); } };
  const scripted = new Map();                          // its Element.animate animations -> the copies'
  const anims = () => {
    const seen = new Set();
    for (const a of src.getAnimations({ subtree: true })) {
      if (a instanceof CSSAnimation || a instanceof CSSTransition) continue;
      const e = a.effect, cs = e && e.target && map.get(e.target); if (!cs) continue;
      seen.add(a);
      let mine = scripted.get(a);
      if (!mine) {
        const kf = e.getKeyframes(), tm = e.getTiming(), pe = e.pseudoElement;
        mine = cs.map((c) => (c ? c.animate(kf, pe ? { ...tm, pseudoElement: pe } : tm) : null));
        scripted.set(a, mine);
      }
      for (const m of mine) {
        if (!m) continue;
        if (a.playState === 'paused' && m.playState !== 'paused') m.pause();
        else if (a.playState === 'running' && m.playState !== 'running') m.play();
        if (m.playbackRate !== a.playbackRate) m.playbackRate = a.playbackRate;
        if (a.currentTime != null) m.currentTime = a.currentTime;
      }
    }
    for (const [a, mine] of scripted) if (!seen.has(a)) { if (a.playState === 'idle') for (const m of mine) if (m) m.cancel(); scripted.delete(a); }
  };
  const cssOnce = () => {                              // the copies' CSS animations at the page's own times
    const byT = new Map();
    for (const c of copies) if (c) for (const x of c.getAnimations({ subtree: true })) if (x instanceof CSSAnimation) { const t = x.effect && x.effect.target; if (t) (byT.get(t) || byT.set(t, []).get(t)).push(x); }
    for (const a of src.getAnimations({ subtree: true })) {
      if (!(a instanceof CSSAnimation) || a.currentTime == null) continue;
      const e = a.effect, cs = e && e.target && map.get(e.target); if (!cs) continue;
      for (const c of cs) for (const x of (c && byT.get(c)) || []) if (x.animationName === a.animationName && x.effect.pseudoElement === e.pseudoElement) x.currentTime = a.currentTime;
    }
  };
  mo.observe(src, { subtree: true, childList: true, attributes: true, characterData: true });
  cssOnce(); canvases(); anims();
  let raf = requestAnimationFrame(function frame() { raf = requestAnimationFrame(frame); canvases(); anims(); });
  return { stop() { mo.disconnect(); cancelAnimationFrame(raf); for (const mine of scripted.values()) for (const m of mine) if (m) m.cancel(); scripted.clear(); } };
}

// the Recent stills that were made again (a new file name, so no cache keeps the old one): as covers.json lists them
// (Dec 8: Ovid and Floral took recent-01 and 02 and the seven moved down two, each its still under a new name)
// (Dec 8: three newer pieces took 03-05, cover-1715 (05, Atelier zoomed out: cover-1716); the seven moved down three again, cover-1714)
const NEW_STILL = Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => [`recent-${String(n).padStart(2, '0')}`, n === 5 ? 'cover-1716.webp' : n < 6 ? 'cover-1715.webp' : 'cover-1714.webp']));
let openPic = null;
// a picture of the page, opened full screen: el = where it is, src = its file, hide(on) = it is out of its place / back
export const openPicture = (o) => { if (openPic) openPic(o); };
// (fahmi, Dec 8 "why you not make the transition like other recent work, we need to achieve consistency") Ovid's and
// Floral's cards open their story pages the way the other Recent cards open their covers: the dark ink out of the card
// while its picture flies, landing on the page's cover box (the page takes over under the ink there), and close the
// same way backwards, from the cover box into the card. Both answer false when they cannot run (the caller goes on).
let storyFlyFn = null;
export const openStoryCover = (o) => (storyFlyFn ? storyFlyFn(o, 1) : Promise.resolve(false));
export const closeStoryCover = (o) => (storyFlyFn ? storyFlyFn(o, -1) : Promise.resolve(false));

export function initVisualZoom() {
  if (document.getElementById('vz')) return;
  const style = document.createElement('style'); style.textContent = CSS + CURSOR; document.head.appendChild(style);
  const PAD = 22, GS = Math.ceil(2 * (GLASS_R + PAD));          // the glass square (bigger than its circle: the bend reads past it)
  const root = document.createElement('div'); root.id = 'vz'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Visual, full screen');
  root.innerHTML = `<canvas class="vz-wall"></canvas><div class="vz-fit pw-gal"></div>
    <div class="vz-lens" aria-hidden="true"><div class="vz-clip"><div class="vz-glass" style="width:${GS}px;height:${GS}px;left:${-GS / 2}px;top:${-GS / 2}px;filter:url(#vz-warp)"><div class="vz-mag pw-gal"></div></div></div>
    <img class="vz-rim" width="${RIM_PX}" height="${RIM_PX}" alt="" draggable="false"></div>
    <button type="button" class="vz-x" aria-label="Close (Esc)"><svg width="12" height="12" viewBox="0 0 10 10" fill="none" aria-hidden="true"><g><path d="M1.66667 1.66667L8.33333 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/><path d="M8.33333 1.66667L1.66667 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/></g></svg></button>
    <p class="vz-hint"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>Hold and drag to zoom</p>`;
  document.body.appendChild(root);
  document.body.appendChild(warpFilter(GS, PAD));
  // (Dec 3) the live Recent cards: their module once asked for, each card's own chunk fetched as the pointer comes
  // onto it (or the finger goes down), and the one opening put together here, out of sight
  const stage = document.createElement('div'); stage.className = 'vz-stage'; stage.setAttribute('aria-hidden', 'true'); document.body.appendChild(stage);
  let recentMod = null;
  const recent = () => recentMod || (recentMod = import('../projects/recent/mount.jsx').catch((e) => { recentMod = null; throw e; }));
  const warmed = new Set();
  const warm = (e) => {
    const c = e.target.closest && e.target.closest('.pl-pic'), set = c && c.parentElement;
    if (!set || set.dataset.key !== 'recent') return;
    const slug = `recent-${String(c.dataset.n).padStart(2, '0')}`;
    if (warmed.has(slug)) return; warmed.add(slug);
    recent().then((R) => R.warmRecent(slug), () => warmed.delete(slug));
  };
  document.addEventListener('pointerover', warm, { passive: true }); document.addEventListener('pointerdown', warm, { passive: true });
  const wall = root.querySelector('.vz-wall'), fit = root.querySelector('.vz-fit'), lens = root.querySelector('.vz-lens'), mag = root.querySelector('.vz-mag');
  const rim = root.querySelector('.vz-rim'); rim.decoding = 'async';
  preloaderGone.then(() => { rim.src = '/projects/lens/rim.webp'; });   // (Dec 16: not while the Home preloader counts; at once elsewhere)
  const hint = root.querySelector('.vz-hint'); unshow(hint);
  // (the lens dragged once in this open: the hint goes. Dec 4, fahmi "hold info to show magnifier missing": it was once a
  // visit, so after one drag it never came back; now every open shows it again)
  let dragged = false;
  const DRAG = 8;                                      // (px the finger moves before it counts as a drag)
  let open = null;                                     // { fig, src, cw, ch, f, x0, y0, from }
  let mir = null;                                      // the copies following the page's visual (mirror)
  // the ink: each cell's start is its distance from where the visual sits (ink leaves it first) plus a big noise, so it
  // spreads out of the visual in blotches; at u = 1 every cell is ink. The canvas is CELL times smaller than the screen
  // and stretched over it (its blotches' soft edges).
  // (Dec 2 18:4x) The starts are then evened out (each cell's rank, 0..1): the same blotches in the same order, but the
  // same share of the screen turns at every moment, so the ink comes and goes over its whole time, not in one pop.
  const wg = wall.getContext('2d');
  let wf = null, wu = 0, hole = null;                  // hole: the picture's rect, kept clear while a click waits
  const A = {};                                        // the running Motion animations, by name (wall, fly, lens)
  const stop = (k) => { if (A[k]) { A[k].stop(); A[k] = null; } };
  const wallField = (ox, oy) => {
    const w = Math.ceil(innerWidth / CELL) + 1, h = Math.ceil(innerHeight / CELL) + 1, n = w * h, st = new Float32Array(n);
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(innerWidth - ox, oy), Math.hypot(ox, innerHeight - oy), Math.hypot(innerWidth - ox, innerHeight - oy));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i * CELL, y = j * CELL, nz = 0.62 * vn(x / 240, y / 240) + 0.28 * vn(x / 96 + 3.1, y / 96 + 7.7) + 0.1 * vn(x / 38 + 9.4, y / 38 + 1.3);
      st[j * w + i] = 0.5 * Math.hypot(x - ox, y - oy) / far + 0.32 * (0.5 + 0.5 * nz);
    }
    const idx = new Uint32Array(n); for (let k = 0; k < n; k++) idx[k] = k;
    idx.sort((a, b) => st[a] - st[b]);
    for (let r = 0; r < n; r++) st[idx[r]] = r / (n - 1);
    wall.width = w; wall.height = h;                   // (this wipes the canvas: paint it again in the same frame)
    return { w, h, st, img: wg.createImageData(w, h) };
  };
  const paintWall = (u) => {
    wu = u; const { w, h, st, img } = wf, d = img.data, W = T.inkSoft, x = clamp01(u) * (1 + W);
    for (let k = 0, n = w * h; k < n; k++) {
      let a = ss(st[k], st[k] + W, x);
      if (hole) { const cx = (k % w) * CELL, cy = Math.floor(k / w) * CELL; if (cx > hole.l && cx < hole.r && cy > hole.t && cy < hole.b) a = 0; }
      d[k * 4] = WALL_RGB[0]; d[k * 4 + 1] = WALL_RGB[1]; d[k * 4 + 2] = WALL_RGB[2]; d[k * 4 + 3] = Math.round(a * 255);
    }
    wg.putImageData(img, 0, 0);
  };
  const wallTo = (to, tr, done) => {                   // the ink from where it is now to 0 or 1, as tuned
    stop('wall');
    A.wall = animate(wu, to, { ...mt(tr), onUpdate: paintWall, onComplete: () => { A.wall = null; paintWall(to); if (done) done(); } });
  };
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
  const pos = { x: 0, y: 0 };
  let raf = 0, last = 0;

  const mark = () => { const slug = nowSlug(); if (slug) document.documentElement.dataset.vz = slug; else delete document.documentElement.dataset.vz; };
  addEventListener('hashchange', () => { mark(); if (open && !open.story) closeNow(); });
  // the visual, once its live tile is in and showing (island.jsx: its host's data-hold goes when the still is hidden)
  const liveOf = (fig) => {
    const host = fig.querySelector(':scope > .pw-host');
    return host && host.firstElementChild && !('hold' in host.dataset) && fig.offsetWidth ? fig : null;
  };

  // (fahmi, Dec 2 21:10 "its like just bergeser, can we make it really full of height and the scale follow") the
  // content fills the screen's whole height, edge to edge (a visual wider than the screen stops at its sides): it used
  // to keep a margin all round, so a big visual grew only ~1.3x and its open read as a slide, not a zoom
  const fitScale = (w, h) => Math.min(innerWidth / w, innerHeight / h);
  const layout = () => {                               // the content as big as the screen lets it be, in its middle
    const vw = innerWidth, vh = innerHeight, f = fitScale(open.cw, open.ch);
    open.f = f; open.x0 = Math.round((vw - open.cw * f) / 2); open.y0 = Math.round((vh - open.ch * f) / 2);
    const ls = Math.min(1, Math.max(0.72, vw / 1440));  // (the lens with the window, never smaller than 0.72)
    open.ls = open.touch && vw < 760 ? TOUCH_LS : ls;   // (a phone: a smaller lens, ~200 px)
    root.style.setProperty('--hy', `${Math.round(open.y0 + open.ch * open.f) + HINT_GAP}px`);
  };
  const fitTf = (x, y, s) => `translate(${x}px, ${y}px) scale(${s})`;

  const place = () => {                                // the lens at pos, its glass showing what lies under it
    const o = open; if (!o) return;
    let lx = pos.x, ly = pos.y;
    if (o.touch) {                                     // (above the finger, kept on the screen; its glass still shows the spot under the finger)
      const r = RING * o.ls, m = 8;
      lx = Math.min(Math.max(lx, r + m), innerWidth - r - m); ly = Math.max(ly - r - LIFT, r + m);
    }
    lens.style.transform = `translate(${lx - RIM_PX / 2}px, ${ly - RIM_PX / 2}px) scale(${o.ls * o.lsIn})`;
    const c = fitAt || { x: o.x0, y: o.y0, s: o.f };  // (where the content is now: it may be flying back under it)
    const u = (pos.x - c.x) / c.s, v = (pos.y - c.y) / c.s, s = o.touch ? c.s * TOUCH_ZOOM / o.ls : c.s * T.zoom;   // (touch: 3x on the screen, whatever the lens's size)
    mag.style.transform = `translate(${GS / 2 - u * s}px, ${GS / 2 - v * s}px) scale(${s})`;
  };
  const target = () => {
    const o = open, x = ptr.seen ? ptr.x : o.x0 + o.cw * o.f / 2, y = ptr.seen ? ptr.y : o.y0 + o.ch * o.f / 2;
    return { x: Math.min(Math.max(x, o.x0), o.x0 + o.cw * o.f), y: Math.min(Math.max(y, o.y0), o.y0 + o.ch * o.f) };
  };
  // (Dec 2 18:4x) the cursor over the content: the lens is there. Off it (towards the x, onto the wall): the lens goes
  // and the cursor shows; back on it: the lens comes back where the cursor is.
  // (fahmi, Dec 2 20:41 "make the appear and move like our text or object transition instead of jumping") it no longer
  // chases the cursor to the picture's edge (into the corner, half off the screen): it stays where it was and carves
  // away there, in the text's blotches.
  const xb = root.querySelector('.vz-x');
  // the x turning in (once the content has landed) and out (the moment it closes), as the top bar's x does
  // (project-detail.js xPlay): its disc grows from the centre while the x's two strokes grow out of it turning in from
  // -90 deg (0.3 s, the second 0.04 s behind), and out it turns on to +90 deg as both shrink back in (0.2 s)
  const xg = xb.querySelector('g'), xs = xb.querySelectorAll('path');
  let xk = 0, xShown = false;
  const xSet = (k, rot, s1 = k, s2 = k) => {
    xk = k; xb.style.visibility = k > 0.002 || xShown ? 'visible' : 'hidden';   /* (kept while it turns in: it holds the focus) */ xb.style.transform = k >= 1 ? 'none' : `scale(${k.toFixed(4)})`;
    xg.setAttribute('transform', `rotate(${rot.toFixed(2)} 5 5)`);
    [s1, s2].forEach((s, i) => { const e = xs[i]; e.style.visibility = s > 0.002 ? '' : 'hidden'; e.style.strokeDasharray = `${(2 * s).toFixed(4)} 2`; e.style.strokeDashoffset = (-(1 - s)).toFixed(4); });
  };
  xSet(0, -90);
  const xTurn = (on) => {
    if (on === xShown) return;
    xShown = on; stop('x');
    if (reduced()) { xSet(on ? 1 : 0, 0); return; }
    const k0 = xk;
    if (on) xSet(0, -90);                              // (there already, nothing drawn yet: it can take the focus now)
    A.x = animate(0, 1, on
      ? { duration: 0.3, ease: [0.2, 0.7, 0.2, 1], onUpdate: (p) => xSet(p, -90 * (1 - p), Math.min(1, p / 0.87), Math.max(0, (p - 0.13) / 0.87)), onComplete: () => { A.x = null; xSet(1, 0); } }
      : { duration: 0.2, ease: [0.4, 0, 1, 1], onUpdate: (p) => xSet(k0 * (1 - p), 90 * p), onComplete: () => { A.x = null; xSet(0, -90); } });
  };
  // (fahmi, Dec 2 21:17 recording: on the way to the x the lens followed the cursor into the screen's corner and sat
  // there, half off the screen, over the x) it carves away as soon as the cursor heads into the x's corner, 150 px round it
  const nearX = () => { const r = xb.getBoundingClientRect(); return Math.hypot(ptr.x - (r.left + r.right) / 2, ptr.y - (r.top + r.bottom) / 2) < 150; };
  const over = () => { const o = open; if (o.touch) return o.hold != null; return !ptr.seen || (ptr.x >= o.x0 && ptr.x <= o.x0 + o.cw * o.f && ptr.y >= o.y0 && ptr.y <= o.y0 + o.ch * o.f && !nearX()); };   // (near the x, over the picture now, it goes too)
  const tick = (now) => {
    raf = 0; if (!open || !open.lensOn) return;
    if (over() !== open.lensVis) lensShow(!open.lensVis);
    if (!open.lensVis) { last = 0; return; }           // (going: it holds still where it is)
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const t = target(), k = 1 - Math.exp(-dt * T.follow * (open.touch ? 1.75 : 1));   // (a finger: it keeps closer)
    pos.x += (t.x - pos.x) * k; pos.y += (t.y - pos.y) * k;
    place();
    if (Math.abs(t.x - pos.x) > 0.05 || Math.abs(t.y - pos.y) > 0.05) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const kick = () => { if (!raf && open && open.lensOn) raf = requestAnimationFrame(tick); };

  // the lens's blotch mask at k (0 gone .. 1 whole): the text's and objects' appear (core/blotch-reveal.js: the same
  // blotches, the same ramps), one seed both ways, so turning round half way never pops
  const LM = Math.ceil(RIM_PX / STEP), lmc = document.createElement('canvas'); lmc.width = lmc.height = LM;
  const lmg = lmc.getContext('2d'), lmi = lmg.createImageData(LM, LM);
  const lensMask = (k) => {
    if (k >= 1) { setMask(lens, ''); return; }
    if (k <= 0) { setMask(lens, HIDE); return; }
    const F = fields(lens, LM, LM, 1), d = lmi.data;
    for (let i = 0, n = LM * LM; i < n; i++) d[i * 4 + 3] = Math.round(blotchInk(F.big[i], F.rise[i], F.fine[i], k) * 255);
    lmg.putImageData(lmi, 0, 0); setMask(lens, `url(${lmc.toDataURL()})`, LM * STEP, LM * STEP);
  };
  // the lens carves in or carves away, as tuned (lensIn / lensOut); done: once it is there / gone
  const lensShow = (on, done) => {
    const o = open; if (!o) return;
    o.lensVis = on; stop('lens');
    const set = (k) => { o.lk = k; lensMask(k); place(); };
    if (on) {
      if (lens.style.visibility !== 'visible') { const t = target(); pos.x = t.x; pos.y = t.y; }   // (set down where the cursor is)
      // (fahmi, Dec 2 20:30 "that jumping": Motion's first frame comes a frame later, so for one frame the lens showed
      // where it was last time, at full strength, then jumped to the cursor. It is put in place, see-through, first.)
      set(o.lk || 0); lens.style.opacity = '';
      lens.style.visibility = 'visible'; root.classList.add('lens-on');
    } else root.classList.remove('lens-on');
    const end = () => {
      A.lens = null; if (open !== o) return;
      if (!on) lens.style.visibility = 'hidden';
      if (done) done(); kick();
    };
    if (reduced()) { set(on ? 1 : 0); end(); return; }
    A.lens = animate(o.lk || 0, on ? 1 : 0, { ...mt(on ? T.lensIn : T.lensOut), onUpdate: set, onComplete: end });
  };
  const lensIn = () => {                               // landed: the lens set down on the content where the cursor is
    const o = open; if (!o || o.pic) return;            // (a Recent card: no lens)
    o.lensOn = true; o.lk = 0;
    if (over()) lensShow(true);                        // (else when the cursor comes onto it)
  };

  function openZoom(fig) {
    if (open) return;
    const src = liveOf(fig);
    if (src) { flyOut(fig, src, false); return; }
    // (fahmi, Dec 2 14:43) before its live version is in: the click is kept. The ink starts at once and stops round the
    // picture (a hole in it, the page's picture showing through); the content flies out the moment it is in.
    const r = fig.getBoundingClientRect(); if (!r.width) return;
    const o = (open = { fig, pending: true });
    const bar = document.getElementById('pd-bar'), top = bar ? bar.getBoundingClientRect().bottom : 0;   // (not the bar over it)
    hole = { l: r.left, t: Math.max(r.top, top), r: r.right, b: r.bottom };
    fit.replaceChildren(); mag.replaceChildren();
    root.classList.remove('landed', 'lens-on'); lens.style.visibility = 'hidden';
    fig.dataset.vzPlay = '';                           // (it alone plays while open: useNearView)
    root.classList.add('on', 'wait'); document.documentElement.classList.add('vz-open');
    wf = wallField(r.left + r.width / 2, r.top + r.height / 2);
    if (reduced()) paintWall(1); else { paintWall(0); wallTo(1, T.inkIn); }
    const go = () => {
      if (open !== o || !liveOf(fig)) return;
      o.stop();
      requestAnimationFrame(() => requestAnimationFrame(() => {   // (its effects in: the loop's classes on)
        const s = liveOf(fig);
        if (open !== o || !s) return;
        open = null; root.classList.remove('wait'); flyOut(fig, s, true);
      }));
    };
    const mo = new MutationObserver(go);
    mo.observe(fig, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-hold'] });
    const t = setTimeout(() => { if (open === o) closeZoom(); }, 6000);   // (never came: the ink draws back)
    o.stop = () => { mo.disconnect(); clearTimeout(t); };
  }
  // a live Recent card is laid out as big as it lands: its own shape, as big as the screen lets it be
  const liveBox = ([W, H]) => { const f0 = fitScale(W, H); return [Math.round(W * f0), Math.round(H * f0)]; };
  // a live card cut to the card's window r (its still: cover-fitted there), at the content's size cw x ch: where the
  // content sits, its scale, the cut (ix, iy: its px) and the artwork's scale k
  const cropAt = (r, cw, ch, k) => {
    const s = Math.max(r.width / cw, r.height / ch), ix = (cw - r.width / s) / 2, iy = (ch - r.height / s) / 2;
    return { x: r.left - ix * s, y: r.top - iy * s, s, ix, iy, k };
  };
  // a Recent card: its live card (Dec 3), put together and painted first, else its cover's file decoded first (so it is
  // there in its first frame), then out as a visual
  openPic = async ({ el, src, alt = '', hide }) => {
    if (open || !el) return;
    let L = null, ink = 0;
    const pic = document.createElement('figure'), im = new Image(); pic.className = 'vz-pic'; im.alt = alt; im.draggable = false; im.decoding = 'sync';
    const o = (open = { fig: el, pending: true, pic: true, stop() { clearTimeout(ink); if (L) { L.unmount(); L = null; } pic.remove(); } });   // (held meanwhile: a second click does nothing)
    const slug = (/\/projects\/(recent-\d+)\//.exec(src) || [])[1];
    im.src = NEW_STILL[slug] ? `/projects/${slug}/${NEW_STILL[slug]}` : src;
    ink = setTimeout(() => {                           // (not in yet: the ink comes out and stops round the card, as openZoom's wait)
      if (open !== o) return;
      const r = el.getBoundingClientRect(); if (!r.width) return;
      o.inked = true; hole = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      fit.replaceChildren(); mag.replaceChildren();
      root.classList.remove('landed', 'lens-on'); lens.style.visibility = 'hidden';
      root.classList.add('on', 'wait'); document.documentElement.classList.add('vz-open');
      wf = wallField(r.left + r.width / 2, r.top + r.height / 2);
      if (reduced()) paintWall(1); else { paintWall(0); wallTo(1, T.inkIn); }
    }, 150);
    let live = false;
    try {
      const R = slug ? await recent() : null;
      if (open === o && R && R.hasLive(slug)) {
        const [cw, ch] = liveBox(R.shapeOf ? R.shapeOf(slug) : R.SHAPE);   // (Dec 8: each its own shape)
        pic.style.width = cw + 'px'; pic.style.height = ch + 'px'; stage.appendChild(pic);
        L = R.mountRecent(slug, pic);
        live = !!L && (await L.ready) && !!L;
      }
    } catch { live = false; }
    if (open !== o) return;                            // (closed meanwhile: o.stop() took it down)
    if (!live) { if (L) { L.unmount(); L = null; } pic.replaceChildren(im); }
    await im.decode().catch(() => {}); if (open !== o) return;
    clearTimeout(ink);
    if (!live && !im.naturalWidth) { if (o.inked) closeZoom(); else { o.stop(); open = null; } return; }
    const cont = !!o.inked;
    open = null; root.classList.remove('wait');
    flyOut(el, el, cont, { pic, hide, live: live ? L : null, still: live && im.naturalWidth ? im : null });
  };
  // o: { el: the card, src: its still, box(): the page's cover box { x, y, w, h }, hide(on): the card out of its place /
  // back, landed(): open: the page shown under the ink (it then clears off it); hidePage(): close: the page gone, the same frame }
  storyFlyFn = async (O, dir) => {
    if (open || !O.el) return false;
    const im = new Image(); im.decoding = 'sync'; im.draggable = false; im.alt = ''; im.src = O.src;
    await im.decode().catch(() => {});
    const c = O.el.getBoundingClientRect();
    if (open || !c.width || !im.naturalWidth) return false;
    const B = O.box(), cw = B.w, ch = B.h;
    const pic = document.createElement('figure'); pic.className = 'vz-pic'; pic.style.width = cw + 'px'; pic.style.height = ch + 'px'; pic.appendChild(im);
    const k = Math.max(c.width / cw, c.height / ch), card = { x: c.left + (c.width - cw * k) / 2, y: c.top + (c.height - ch * k) / 2, s: k }, page = { x: B.x, y: B.y, s: 1 };
    const o = (open = { story: true, pic: true, cw, ch, x0: B.x, y0: B.y, f: 1, lsIn: 1, lk: 0, lensOn: false, lensVis: false, touch: false, hold: null });
    root.classList.remove('landed', 'lens-on', 'touch', 'live', 'wait'); lens.style.visibility = 'hidden'; unshow(hint);
    fit.replaceChildren(pic); mag.replaceChildren(); fit.style.width = cw + 'px'; fit.style.height = ch + 'px';
    root.classList.add('on'); document.documentElement.classList.add('vz-open');
    O.hide(true);
    return new Promise((resolve) => {
      let left = 2;
      const end = () => {
        if (--left || open !== o) return;
        if (dir > 0) { O.landed(); requestAnimationFrame(() => { if (open === o) closeNow(); resolve(true); }); }   // (the page under it this frame; the ink off it the next)
        else { closeNow(); O.hide(false); resolve(true); }
      };
      if (dir > 0) {
        wf = wallField(c.left + c.width / 2, c.top + c.height / 2);
        if (reduced()) { fit.style.transform = fitTf(page.x, page.y, 1); paintWall(1); left = 1; end(); return; }
        paintWall(0); wallTo(1, T.inkIn, end);
        fly(card, page, T.open, () => 0, end);   // (no shadow: the page's cover has none)
      } else {
        wf = wallField(B.x + cw / 2, B.y + ch / 2); paintWall(1);
        fly(page, card, T.close, () => 0, end);
        O.hidePage();                                    // (the ink and the cover over it already, this frame)
        if (reduced()) { left = 1; end(); return; }
        setTimeout(() => { if (open === o) wallTo(0, T.inkOut, end); }, T.inkOutDelay * 1000);
      }
    });
  };
  function flyOut(fig, src, cont, P = null) {                     // cont: the ink is already out (a click that waited)
    const r = src.getBoundingClientRect(), sw = src.offsetWidth, sh = src.offsetHeight;
    if (!sw || !r.width) return;
    // two copies of the visual, put in together (one clock): the big one and the glass's. Laid out as big as they show
    // landed (the flight only ever shrinks them, so they stay sharp), their scenes fitted to that size (refit)
    const L = P && P.live, f0 = fitScale(sw, sh), [cw, ch] = L ? liveBox(L.shape) : [Math.round(sw * f0), Math.round(sh * f0)];
    open = { fig, src, cw, ch, from: L ? cropAt(r, cw, ch, L.art0) : { x: r.left, y: r.top, s: r.width / cw }, lsIn: 1, lk: 0, lensOn: false, lensVis: false, touch: !canHover(), hold: null, pic: !!P, hide: P && P.hide, live: L || null };
    dragged = false;
    root.classList.toggle('touch', open.touch); root.classList.toggle('live', !!L); unshow(hint);
    layout();
    const copies = P ? [P.pic] : [src.cloneNode(true), src.cloneNode(true)], [a, b] = copies;
    for (const c of copies) { c.removeAttribute('id'); c.style.visibility = ''; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
    fit.replaceChildren(a); mag.replaceChildren(...(b ? [b] : []));
    const cs = getComputedStyle(src);
    for (const k of TOKENS) { const v = cs.getPropertyValue(k).trim(); for (const el of [fit, mag]) if (v) el.style.setProperty(k, v); else el.style.removeProperty(k); }
    fit.style.width = cw + 'px'; fit.style.height = ch + 'px';
    root.classList.remove('landed', 'lens-on'); lens.style.visibility = 'hidden';
    fig.dataset.vzPlay = '';                             // (it alone plays while open: useNearView)
    root.classList.add('on'); document.documentElement.classList.add('vz-open');
    if (P && P.still && !reduced()) { P.still.className = 'vz-still'; fit.after(P.still); open.still = P.still; open.room = open.from; open.rw = r.width; open.rh = r.height; }
    if (P) { P.hide(true); if (L) L.start(); }       // (the live card takes off on the still's frame)
    else {
      refit(src, a); refit(src, b);
      src.style.visibility = 'hidden';                   // (it is the one flying)
      mir = mirror(src, [a, b]);                         // (they move as it does)
    }
    const rm = reduced();
    hole = null;
    if (!cont) wf = wallField(r.left + r.width / 2, r.top + r.height / 2);
    if (rm) { fit.style.transform = fitTf(open.x0, open.y0, open.f); paintWall(1); land(); }
    else {
      if (!cont) { paintWall(0); wallTo(1, T.inkIn); }
      else if (!A.wall) paintWall(wu);                // (still spreading: its next frame fills the hole, under the content)
      const o = open;
      fly(o.from, () => ({ x: o.x0, y: o.y0, s: o.f }), T.open, (p) => p, () => { fit.style.boxShadow = ''; land(); });
    }
  }
  // the content flies from a to b ({ x, y, s }, or a function: read each frame, a resize moves it), as tuned; its
  // shadow follows sh(p) (0 on the page, 1 landed)
  // (Dec 2 22:2x) on the page the project's top bar covers the top of a visual scrolled up under it; the content (over
  // everything here) is cut along a line that goes from the bar's edge (on the page) to the screen's top (landed), so it
  // never shows over the bar in one go as it leaves its place, and slips back under it as it lands there
  const lerp = (a, b, p) => a + (b - a) * p;
  // a live card's still over it: its place and how much of it shows (1 at the room's end, gone once half open)
  const stillAt = (o) => {
    const { room, still } = o, q = clamp01((fitAt.s - room.s) / ((o.f - room.s) || 1)), a = 1 - ss(0.02, 0.5, q), k = fitAt.s / room.s;
    still.style.width = o.rw + 'px'; still.style.height = o.rh + 'px';
    still.style.transform = `translate(${(fitAt.x + room.ix * fitAt.s).toFixed(2)}px, ${(fitAt.y + room.iy * fitAt.s).toFixed(2)}px) scale(${k.toFixed(5)})`;
    still.style.opacity = a.toFixed(3); still.style.visibility = a > 0 ? '' : 'hidden';
    return a;
  };
  let fitAt = null;                                    // where the content is now ({ x, y, s })
  function fly(a, b, tr, sh, done) {
    stop('fly');
    const bar = document.getElementById('pd-bar'), barB = bar && !bar.hidden ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    const live = open && open.live;
    const at = (p) => {
      const B = typeof b === 'function' ? b() : b, q = clamp01(sh(p));
      fitAt = { x: lerp(a.x, B.x, p), y: lerp(a.y, B.y, p), s: lerp(a.s, B.s, p) };
      fit.style.transform = fitTf(fitAt.x, fitAt.y, fitAt.s);
      if (live) {                                      // (a live Recent card: cut to the card's window at the room's end, whole landed)
        fitAt.ix = lerp(a.ix || 0, B.ix || 0, p); fitAt.iy = lerp(a.iy || 0, B.iy || 0, p); fitAt.k = lerp(a.k || 1, B.k || 1, p);
        if (open.still) { const v = stillAt(open); fitAt.ix = Math.max(fitAt.ix, v * open.room.ix); fitAt.iy = Math.max(fitAt.iy, v * open.room.iy); const k0 = open.room.k, q = clamp01((fitAt.s - open.room.s) / ((open.f - open.room.s) || 1)); fitAt.k = k0 + (1 - k0) * clamp01((q - 0.5) * 2); }   // (no edge of the live card shows round its still; its artwork grows only once the still is gone: nothing doubled)
        fit.style.clipPath = fitAt.ix > 0.25 || fitAt.iy > 0.25 ? `inset(${fitAt.iy.toFixed(2)}px ${fitAt.ix.toFixed(2)}px)` : '';
        fit.style.setProperty('--recent-work-artwork-scale', fitAt.k.toFixed(4));
      }
      const cut = fit.firstElementChild, ct = Math.max(0, (barB * (1 - q) - fitAt.y) / fitAt.s);
      if (cut) cut.style.clipPath = ct > 0.25 ? `inset(${ct.toFixed(2)}px 0 0 0)` : '';
      fit.style.boxShadow = `0 ${30 * q}px ${80 * q}px rgba(0, 0, 0, ${(0.35 * q).toFixed(3)})`;
      if (lens.style.visibility === 'visible') place();   // (the lens carving away as it goes back: its glass follows)
    };
    at(0);                                             // (this frame already: no frame of it anywhere else)
    A.fly = animate(0, 1, { ...mt(tr), onUpdate: at, onComplete: () => { A.fly = null; at(1); if (done) done(); } });
  }
  function land() {
    if (!open) return; root.classList.add('landed'); lensIn(); xTurn(true); xb.focus({ preventScroll: true });
    if (open.touch && !dragged && !open.pic) { if (reduced()) { setMask(hint, ''); hint.__shown = true; } else carve(hint, 1); }   // (how to use it, until the first drag has ended)
  }
  const hintAway = (dur) => { if (hint.__shown || hint.__rv) { if (reduced()) unshow(hint); else carve(hint, -1, () => {}, dur); } };

  function closeZoom() {
    const o = open; if (!o || o.closing) return;
    if (o.pending && o.pic && !o.inked) { o.stop(); open = null; return; }   // (a card's cover still being made ready: nothing shown yet)
    o.closing = true;
    xTurn(false);                                      // (the x goes at once, not after the content is back)
    if (o.touch) { o.hold = null; hintAway(0.4); }
    if (o.pending) {                                   // (it never flew: the ink draws back round the picture)
      o.stop(); root.classList.remove('wait');
      if (reduced()) closeNow(); else wallTo(0, T.inkOut, () => { if (open === o) closeNow(); });
      return;
    }
    o.lensOn = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    stop('fly');                                       // (closed while still flying in: it goes back from where it is)
    const rm = reduced();
    const back = () => {                               // the content goes back to where it is on the page now
      const r = o.src.getBoundingClientRect();
      const to = r.width ? (o.live ? cropAt(r, o.cw, o.ch, o.live.art0) : { x: r.left, y: r.top, s: r.width / o.cw }) : o.from;
      if (rm) { finish(); return; }
      if (o.still && r.width) { o.room = to; o.rw = r.width; o.rh = r.height; }
      let left = 2; const one = () => { if (--left === 0 && open === o) finish(); };   // (both the flight and the ink)
      fly(fitAt || { x: o.x0, y: o.y0, s: o.f }, to, T.close, (p) => 1 - p, one);
      // (the ink draws back into where it lands. Its new field wipes the canvas: painted again at once, full, the
      // same frame. Before, it stayed wiped until the ink began 0.1 s later: the page flashed through, every close)
      wf = wallField(to.x + o.cw * to.s / 2, to.y + o.ch * to.s / 2); paintWall(wu);
      setTimeout(() => { if (open === o) wallTo(0, T.inkOut, one); }, T.inkOutDelay * 1000);
    };
    if (o.lensVis && !rm) lensShow(false);            // (it carves away while the content already goes back)
    else { stop('lens'); root.classList.remove('lens-on'); lens.style.visibility = 'hidden'; }
    back();
  }
  function finish() {
    const o = open; if (!o) return;
    closeNow();
    if (o.fig && o.fig.isConnected) o.fig.focus?.({ preventScroll: true });
  }
  function closeNow() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (mir) { mir.stop(); mir = null; }
    if (open && open.fig) delete open.fig.dataset.vzPlay;
    if (open && open.hide) open.hide(false); else if (open && open.src) open.src.style.visibility = '';
    if (open && open.stop) open.stop();
    if (open && open.live) open.live.unmount();
    if (open && open.still) open.still.remove();
    open = null; hole = null;
    root.classList.remove('on', 'landed', 'lens-on', 'wait'); document.documentElement.classList.remove('vz-open');
    stop('fly'); stop('lens'); stop('wall'); fitAt = null;
    stop('x'); xShown = false; xSet(0, -90);
    unshow(hint); root.classList.remove('touch');
    fit.replaceChildren(); mag.replaceChildren(); lens.style.visibility = 'hidden'; lens.style.opacity = ''; setMask(lens, HIDE); fit.style.boxShadow = '';
    fit.style.clipPath = ''; fit.style.removeProperty('--recent-work-artwork-scale'); root.classList.remove('live');
    wu = 0;
  }

  document.addEventListener('click', (e) => {
    if (open) return;                                  // (a mouse's click or a finger's tap: Dec 2 23:24)
    const fig = e.target.closest && e.target.closest(SLOT);
    if (!fig) return;
    e.preventDefault(); e.stopPropagation();
    root.classList.toggle('kb', e.detail === 0);       // (opened from the keyboard: the x's focus ring shows)
    openZoom(fig);
  }, true);
  root.querySelector('.vz-x').addEventListener('click', () => closeZoom());
  wall.addEventListener('click', () => { if (open && !open.pending && !open.story) closeZoom(); });   // (a second click while it waits: not a close)
  addEventListener('pointermove', (e) => { if (open && open.touch && e.pointerId !== open.hold) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; if (open && open.hold != null && Math.hypot(ptr.x - open.downX, ptr.y - open.downY) > DRAG) open.moved = true; kick(); }, { passive: true });
  // touch: a finger held on the picture is the lens (on the dark, a tap closes it as before)
  root.addEventListener('pointerdown', (e) => {
    const o = open; if (!o || !o.touch || o.pending || o.closing || o.hold != null || e.target.closest('.vz-x') || o.pic) return;
    const x = e.clientX, y = e.clientY;
    if (x < o.x0 || x > o.x0 + o.cw * o.f || y < o.y0 || y > o.y0 + o.ch * o.f) return;
    o.hold = e.pointerId; ptr.x = x; ptr.y = y; ptr.seen = true;
    o.downX = x; o.downY = y; o.moved = false;
    kick();
  });
  const letGo = (e) => { const o = open; if (!o || o.hold !== e.pointerId) return;
    o.hold = null; kick();
    if (e.type === 'pointerup' && o.moved && !dragged) { dragged = true; hintAway(0.5); }
  };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  root.addEventListener('contextmenu', (e) => { if (open && open.touch) e.preventDefault(); });
  // while it is open: Esc closes it (not the project page under it), and the page under it holds still
  addEventListener('keydown', (e) => { if (open && e.key === 'Tab') root.classList.add('kb'); }, true);
  addEventListener('keydown', (e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!open.story) closeZoom(); } }, true);
  // (over Home the page scrolls by the keys too: held like the wheel)
  addEventListener('keydown', (e) => { if (open && open.pic && (/^(Arrow|Page|Home|End)/.test(e.key) || (e.key === ' ' && !e.target.closest?.('button')))) e.preventDefault(); }, true);
  const hold = (e) => { if (open) { e.preventDefault(); e.stopImmediatePropagation(); } };
  addEventListener('wheel', hold, { capture: true, passive: false });
  addEventListener('touchmove', hold, { capture: true, passive: false });
  addEventListener('resize', () => {
    if (!open || open.pending) return;
    layout(); if (!A.wall && wu >= 1) { wf = wallField(innerWidth / 2, innerHeight / 2); paintWall(1); }
    if (!A.fly) { fitAt = { x: open.x0, y: open.y0, s: open.f }; fit.style.transform = fitTf(open.x0, open.y0, open.f); }
    if (open.lensOn) { const t = target(); pos.x = t.x; pos.y = t.y; place(); }
  });
  mark();

}

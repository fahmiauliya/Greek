// The React island: the Personal Website's coded Beam and Bifrost pieces in the dark room's project page
// (src/sections/project-detail.js). This file, React and each project's chunks load only for a real project, warmed
// when its card is hovered or clicked (shell.js warm()), so by the time its open lands they are parsed.
//
// Nothing mounts during the open: once it has landed, the live cover mounts first (a frame of its own), then the
// gallery's tiles, each into its own slot of the shell (the figure the shell drew there), one per frame through the
// page's mount queue (shared/motion/mountQueue.ts): those on screen or within a screen below it first, the rest as
// the page scrolls them that near. Each tile is a React root of its own, so the close can take them down one per
// frame too, after its reveal (project-detail.js). Bifrost's 4 MB of artwork loads only when Bifrost opens.
import { startTransition, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { clearQueue, distanceFromScreen, enqueue, setFrozen } from './shared/motion/mountQueue';

const PARTS = {
  beam: () => Promise.all([import('./beam/BeamGallery'), import('./beam/beamData'), import('./beam/cover/BeamCover')])
    .then(([g, d, c]) => ({ Cover: c.BeamCoverScene, tile: (key) => { const v = d.beamVisuals.find((x) => String(x.id) === key); return <g.Visual visual={v} />; } })),
  bifrost: () => Promise.all([import('./bifrost/BifrostGallery'), import('./bifrost/cover/BifrostCover')])
    .then(([g, c]) => ({ Cover: c.BifrostCoverScene, tile: (key) => <g.MotionFrame id={key} /> })),
  almanac: () => Promise.all([import('./almanac/AlmanacGallery'), import('./almanac/cover/AlmanacCover')])
    .then(([g, c]) => ({ Cover: c.AlmanacCoverScene, tile: (key) => <g.Visual id={key} /> })),
  avea: () => Promise.all([import('./avea/AveaGallery'), import('./avea/cover/AveaCover')])
    .then(([g, c]) => ({ Cover: c.AveaCoverScene, tile: (key) => <g.Visual id={key} /> })),
  ovid: () => Promise.all([import('./ovid/OvidGallery'), import('./ovid/cover/OvidCover')])
    .then(([g, c]) => ({ Cover: c.OvidCoverScene, tile: (key) => <g.Visual id={key} /> })),
  floral: () => Promise.all([import('./floral/FloralGallery'), import('./floral/cover/FloralCover')])
    .then(([g, c]) => ({ Cover: c.FloralCoverScene, tile: (key) => <g.Visual id={key} /> })),
};
const loaded = {};
export const loadParts = (id) => (loaded[id] ||= PARTS[id]());

// the tiles that are chunks of their own (the galleries' lazy imports, the same modules): fetched ahead, so a tile
// has its code when its scene mounts
const TILES = {
  beam: () => [import('./beam/content-01/ProblemSolution'), import('./beam/content-02/Secrets'), import('./beam/content-03/BeamHero'),
    import('./beam/content-05/BeamFooter'), import('./beam/content-06/OnDemand')],
  bifrost: () => [import('./bifrost/content-01/Benchmark'), import('./bifrost/content-02/Hero'), import('./bifrost/content-03/HeroBackdrop'),
    import('./bifrost/content-04/SocialPosts'), import('./bifrost/content-05/Features'), import('./bifrost/content-06/Banner'),
    import('./bifrost/content-07/Enterprise'), import('./bifrost/content-08/Governance'), import('./bifrost/content-09/Carousel'),
    import('./bifrost/content-10/Architecture'), import('./bifrost/content-11/DropIn'), import('./bifrost/content-12/BinaryWaves'),
    import('./bifrost/content-13/Guardrails')],
  almanac: () => [import('./almanac/content-01/MarketFloor'), import('./almanac/content-02/Politics'), import('./almanac/content-03/Categories'),
    import('./almanac/content-05/TransferCrypto'), import('./almanac/content-06/Leaderboard'), import('./almanac/content-08/Referral'),
    import('./almanac/content-09/ProfitChart'), import('./almanac/content-10/SuperBowl'), import('./almanac/content-11/Notifications'),
    import('./almanac/content-12/Profile'), import('./almanac/content-13/Outcomes')],
  avea: () => [import('./avea/content-01/MarketSlide'), import('./avea/content-02/Partners'), import('./avea/content-03/SitePages'),
    import('./avea/content-05/Billboard'), import('./avea/content-06/Poster'), import('./avea/content-08/Contact'),
    import('./avea/content-09/Label'), import('./avea/content-10/ValueSection'), import('./avea/content-11/Foundation')],
  ovid: () => [],
  floral: () => [],
};
const fetched = {};
export const prefetchTiles = (id) => (fetched[id] ||= Promise.allSettled(TILES[id]()));

// A tile's root, rendered synchronously into a host laid over its slot (the shell's figure, which keeps the layout and
// shows the tile's still). The tile's own figure fills the slot, see-through, its clocks held at 0 (data-hold:
// useNearView counts it covered for play, not for mounting); once its pieces are in (a lazy scene has arrived) and
// their images decoded, the next frame hides the still and lets the clocks go, so the swap shows the same t = 0
// frame. Its images decode off the main thread. Returns unmount (the still shows again).
function mountInto(slot, element) {
  const still = slot.querySelector(':scope > .pw-still');
  const host = document.createElement('div');
  host.className = 'pw-host';
  if (still) host.dataset.hold = '';
  slot.appendChild(host);
  const root = createRoot(host);
  // rendered as a transition: React works on it in slices of a few ms between frames (a heavy tile no longer takes
  // one long frame); the still shows until it has drawn
  startTransition(() => root.render(element));
  new MutationObserver((ms, o) => { for (const img of host.querySelectorAll('img')) img.decoding = 'async'; if (host.firstChild) o.disconnect(); }).observe(host, { childList: true });
  let mo = null, timer = 0, gone = false;
  const show = () => {
    if (gone || !still || still.style.visibility === 'hidden') return;
    if (mo) mo.disconnect(); clearTimeout(timer);
    Promise.all([...host.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (gone) return;
      still.style.visibility = 'hidden';
      delete host.dataset.hold; document.documentElement.classList.toggle('pd-live-tick');   // (wakes useNearView's watch)
    })));
  };
  if (still) {
    const ready = () => host.querySelector('.scene-fit-stage > *');
    if (ready()) show();
    else { mo = new MutationObserver(() => { if (ready()) show(); }); mo.observe(host, { childList: true, subtree: true }); timer = setTimeout(show, 4000); }
  }
  const unmount = () => { gone = true; if (mo) mo.disconnect(); clearTimeout(timer); root.unmount(); host.remove(); if (still) still.style.visibility = ''; };
  unmount.host = host;                               // (its first commit is in once host has a child)
  return unmount;
}

// the live cover: the cover's scene at its design size, placed by place() (shell.js coverPlace: covering the box,
// centred, on whole device pixels, as the card's still is drawn), and placed again whenever the box changes size
function CoverStage({ Scene, size, place }) {
  const [t, setT] = useState(null);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const box = ref.current.parentElement;
    const fit = () => { const r = box.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), p = place(size, Math.round(r.width), Math.round(r.height), dpr); setT(`translate(${p.x / dpr}px, ${p.y / dpr}px) scale(${p.s})`); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(box);
    return () => ro.disconnect();
  }, [size, place]);
  return <div ref={ref} style={{ position: 'absolute', left: 0, top: 0, width: size[0], height: size[1], transformOrigin: '0 0', transform: t || 'none' }}>{t && <Scene />}</div>;
}

// The page's pieces: start() mounts the cover (now: it is called in a frame of its own) and lines the tiles up;
// stop() freezes the queue (a close begins); teardown(done) unmounts them one per frame, then calls done.
export function createLive({ parts, coverBox, size, place, panel, gallery, scroller, eager = [] }) {
  setFrozen(false);
  const mounted = [];                                 // unmounts, in mount order
  const box = document.createElement('div');
  box.className = 'pd-live pw-gal';
  if (panel) box.style.background = panel;             // (round the contained cover, as its still is drawn)
  box.dataset.hold = '';                              // its clocks held at 0 until release() (useNearView: covered)
  coverBox.appendChild(box);
  const root = createRoot(box);
  flushSync(() => root.render(<CoverStage Scene={parts.Cover} size={size} place={place} />));
  mounted.push(() => { root.unmount(); box.remove(); });

  const waiting = new Map();                          // slot -> cancel (queued to mount)
  let last = null;                                    // the last tile mounted: the next waits for its commit (one per frame)
  const queue = (slot) => {                           // (once per slot: queued to mount, nearest to the screen first)
    if (waiting.has(slot)) return;
    const job = () => {
      // a transition's commit isn't sliced: one tile's commit at a time, never two landing in the same frame
      if (last && last.host.isConnected && !last.host.firstChild) { waiting.set(slot, enqueue(job, () => distanceFromScreen(slot))); return; }
      io.unobserve(slot);
      if (!slot.isConnected) return;
      mounted.push(last = mountInto(slot, parts.tile(slot.dataset.tile)));
    };
    waiting.set(slot, enqueue(job, () => distanceFromScreen(slot)));
  };
  const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) queue(e.target); },
    { root: scroller, rootMargin: '0px 0px 100% 0px' });   // on screen, or within a screen below it
  // eager: tiles built at once wherever they are (after those on screen, the queue's order), not when scrolled near:
  // the visuals the magnifier opens (sections/visual-zoom.js, fahmi Dec 2), so a click never finds them not there yet
  for (const slot of gallery.querySelectorAll('figure[data-tile]')) {
    io.observe(slot);
    if (eager.includes(slot.dataset.tile)) { slot.dataset.eager = ''; queue(slot); }   // (its scene loads at once too: BeamGallery)
  }

  return {
    box,
    release() { delete box.dataset.hold; document.documentElement.classList.toggle('pd-live-tick'); },   // (the toggle wakes useNearView's watch)
    stop() { io.disconnect(); setFrozen(true); },
    teardown(done) {                                  // one root per frame, the tiles first and the cover last
      io.disconnect(); clearQueue(); setFrozen(false);
      const next = () => {
        const u = mounted.pop();
        if (!u) { done && done(); return; }
        u();
        if (mounted.length) requestAnimationFrame(next); else { done && done(); }
      };
      if (mounted.length) requestAnimationFrame(next); else if (done) done();
    },
    destroy() { io.disconnect(); clearQueue(); setFrozen(false); while (mounted.length) mounted.pop()(); },   // at once (a reopen mid-teardown)
  };
}

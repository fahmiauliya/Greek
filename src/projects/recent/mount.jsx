// Home's Recent Work cards, live (fahmi, Dec 3: "take the real content at the Document/ Personal Website"): his old
// site's seven coded cards (Personal Website src/works/recent-work), ported as they are into this folder; only their
// imports point at this site's copies of the shared motion parts (src/projects/shared), and useCardClock.ts can set
// where the cards' time starts (seekCardClocks). Each card is its own 536 x 410.2 scene.
// The room shows a still of each (public/projects/recent-0N/cover.webp: the card at REST s in his old grid's 343 x 300
// box, cover-fitted, its artwork at GRID_ART as there, taken at 5x). A card opened full screen
// (src/sections/visual-zoom.js) is the live card itself, started on that same frame: it leaves the room cut to the
// card's window, exactly the still, and opens up to its whole shape as it flies.
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { projectInfo } from '../shell.js';
import { recentWorkProjects } from './recentWorkData';
import { seekCardClocks } from './useCardClock';
import './recent.css';
import { EXTRA_SHAPE, EXTRA_BG, EXTRA_ART, mountExtra } from './extra';

export const SHAPE = [536, 410.2040710449219];
export const GRID_ART = 0.89;                                  // (his grid's --recent-work-artwork-scale: Velocity's panel)
const REST = { compai: 1.5 };                                  // s: the frame the stills were taken at (the rest: 0)
// each card's own chunk (the same module its Live card loads lazily): fetched ahead when the pointer comes onto it
const CONTENT = {
  compai: () => import('./compai/content/CompaiCard'),
  finova: () => import('./finova/content/FinovaCard'),
  nutrisync: () => import('./nutrisync/content/NutrisyncCard'),
  'team-security': () => import('./team-security/content/TeamSecurityCard'),
  'agent-walkthrough': () => import('./agent-walkthrough/content/AgentWalkthroughCard'),
  'career-agent': () => import('./career-agent/content/CareerAgentCard'),
  velocity: () => import('./velocity/content/VelocityCard'),
};
const idOf = (slug) => { const i = projectInfo(slug); return i && (CONTENT[i.id] || EXTRA_SHAPE[i.id]) ? i.id : null; };
export const hasLive = (slug) => !!idOf(slug);
export function warmRecent(slug) { const id = idOf(slug); if (id && CONTENT[id]) CONTENT[id]().catch(() => {}); }
// (Dec 8) its own shape: the seven cards share SHAPE, the three newer pieces have theirs (extra.tsx)
export const shapeOf = (slug) => { const id = idOf(slug); return (id && EXTRA_SHAPE[id]) || SHAPE; };

// the live card into `into` (laid out at the size it will land at); ready: its scene is in (its chunk, its pictures, and
// Compai's drawing) and painted, true, or false if not in 2.5 s
export function mountRecent(slug, into) {
  const id0 = idOf(slug);
  if (id0 && EXTRA_SHAPE[id0]) {                                 // (Dec 8: the three newer pieces, extra.tsx; no artwork scale)
    const host = document.createElement('div'); host.className = 'rw-live'; host.style.background = EXTRA_BG[id0]; into.appendChild(host);
    let gone = false, M = null;
    const ready = mountExtra(id0, host).then((m) => { M = m; if (gone && m) m.unmount(); return !!m && !gone && m.ready; }).catch(() => false);
    return { shape: EXTRA_SHAPE[id0], art0: EXTRA_ART[id0] || 1, ready,
      start() { if (M && M.start) M.start(); },
      unmount() { if (gone) return; gone = true; if (M) M.unmount(); host.remove(); } };
  }
  const id = id0, p = id && recentWorkProjects.find((x) => x.slug === id);
  if (!p) return null;
  const rest = REST[id] || 0;
  const host = document.createElement('div'); host.className = 'rw-live'; host.style.background = p.background; into.appendChild(host);
  seekCardClocks(rest);
  const root = createRoot(host);
  flushSync(() => root.render(<p.Cover eager />));
  let gone = false;
  const ready = new Promise((resolve) => {
    const t0 = performance.now();
    const check = () => {
      if (gone) { resolve(false); return; }
      const stage = host.querySelector('.scene-fit-stage');
      const done = !!(stage && stage.children.length && !host.querySelector('[data-cover-ready="pending"]'));
      if (done || performance.now() - t0 > 2500) {
        host.offsetWidth;                                // (laid out: a font its text needs starts loading now; waited for, 1.5 s at most, so the card never takes off in a stand-in font)
        const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
        Promise.all([fonts, ...[...host.querySelectorAll('img')].map((im) => im.decode().catch(() => {}))])
          .then(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve(done && !gone))));
      } else requestAnimationFrame(check);
    };
    check();
  });
  return {
    shape: SHAPE, art0: GRID_ART, ready,
    start() { if (!gone) flushSync(() => seekCardClocks(rest)); },   // (it takes off on the still's frame, drawn there before it shows)
    unmount() { if (gone) return; gone = true; root.unmount(); host.remove(); },
  };
}

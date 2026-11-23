// The real projects on the dark room's project page (src/sections/project-detail.js): which card is which project,
// its text, and its gallery's shell. Selected 01 = Beam, Selected 02 = Bifrost (the Personal Website's order); every
// other card stays a dummy.
//
// The shell is the gallery's own layout (the same classes, sizes and panel colours the React gallery renders), with
// no tiles in it: what the page shows while the open plays, and what the open's painted picture of the page is made
// from, so the picture and the page match where the page takes over. Once the open has landed, island.jsx renders
// the real gallery into the same box (the same layout, now with its tiles), and the shell comes back before a close
// paints its picture. Only the text and the layout data are here (a few kB): React and the tiles load on open.
import { beamProject, beamVisuals } from './beam/beamData';
import { bifrostProject } from './bifrost/bifrostData';
import { motionLayout, motionSlots } from './bifrost/bifrostMotions';
import './gallery.css';

// cover: the coded cover's design frame (Figma px), shown whole in its box (contained), centred, on whole device pixels, its
// panel colour around it (as the Personal Website's cover box shows it): the
// card's still (public/projects/<slug>/cover.webp, its t = 0 frame) and the live cover are placed the same way
const PROJECTS = {
  'selected-01': { id: 'beam', cover: [806, 706], panel: '#fafafa', ...beamProject },
  'selected-02': { id: 'bifrost', cover: [806, 706], panel: '#00281e', ...bifrostProject },
  // the Personal Website's other selected projects (data/portfolio.ts, in its order): a title, a category and a cover
  // image there (public/projects/<slug>/cover.webp, copied from its selected-projects/<name>/cover.webp), no page yet
  'selected-03': { id: 'lasting-learn', title: 'Lasting Learn', category: 'Web App Design' },
  'selected-04': { id: 'talentpluto', title: 'TalentPluto', category: 'Website Design + Implementation' },
  'selected-05': { id: 'avea', title: 'Avea Robotics', category: 'Website Design, Deck, VR Interface' },
  'selected-06': { id: 'almanac-market', title: 'Almanac Market', category: 'Web App Design' },
  'selected-07': { id: 'eden-ai', title: 'Eden AI', category: 'Website Design + Implementation' },
  'selected-08': { id: 'tika-security', title: 'Tika Security', category: '' },   // (its site still has a placeholder description)
};

// where the cover frame sits in a box of w x h CSS px at dpr: its scale and its top left, in device px (whole).
// Covering it, centred (as the Personal Website's SceneFit does): the card's crop, the page's 4 : 3 box.
export function coverPlace([fw, fh], w, h, dpr) {
  const s = Math.max(w / fw, h / fh);
  return { s, x: Math.round((Math.round(w * dpr) - fw * s * dpr) / 2), y: Math.round((Math.round(h * dpr) - fh * s * dpr) / 2) };
}

// Recent Work: the Personal Website's 7 recent projects (fahmiauliya.com, its Recent Work tab, in its order),
// a title, a category and a cover (public/projects/recent-0N/cover.webp: the site's own card, captured at 5x); no page.
const RECENT = {
  'recent-01': { id: 'compai', title: 'Compai', category: 'Product Design' },
  'recent-02': { id: 'finova', title: 'Finova', category: 'Mobile App' },
  'recent-03': { id: 'nutrisync', title: 'Nutrisync', category: 'Brand, Mobile App' },
  'recent-04': { id: 'team-security', title: 'Team Security', category: 'Brand Identity' },
  'recent-05': { id: 'agent-walkthrough', title: 'Agent Walkthrough', category: 'Product Design' },
  'recent-06': { id: 'career-agent', title: 'Career Agent', category: 'Landing Page' },
  'recent-07': { id: 'velocity', title: 'Velocity', category: 'Web App' },
};
export const RECENT_COUNT = Object.keys(RECENT).length;
export const projectInfo = (slug) => PROJECTS[slug] || RECENT[slug] || null;
// a project with its own page (Beam, Bifrost): the others only have a card
export const hasPage = (slug) => !!(PROJECTS[slug] && PROJECTS[slug].cover);
export const realSlugs = Object.keys(PROJECTS).filter((k) => PROJECTS[k].cover);   // (the coded ones: their tiles' stills)

const pct = (v, of) => `${(v / of) * 100}%`;

function beamShell(slug) {
  let rows = '';
  for (let row = 0; row < beamVisuals.length / 2; row++) {
    const mod = row === 1 ? ' beam-gallery-row--wide-left' : row === 4 ? ' beam-gallery-row--wide-right' : '';
    rows += `<div class="beam-gallery-row${mod}">${beamVisuals.slice(row * 2, row * 2 + 2).map((v) => {
      const p = v.preview;
      const pv = p ? `<div class="beam-visual-preview" style="left:${pct(p.x, v.width)};top:${pct(p.y, v.height)};width:${pct(p.width, v.width)};height:${pct(p.height, v.height)};background:${p.background}"></div>` : '';
      return `<figure class="beam-visual${v.dark ? ' beam-visual--dark' : ''}" data-tile="${v.id}" style="--visual-ratio:${v.width} / ${v.height}">${pv}${still(slug, v.id)}</figure>`;
    }).join('')}</div>`;
  }
  return `<section class="beam-gallery" aria-label="Beam project visuals">${rows}</section>`;
}

function bifrostShell(slug) {
  const frame = (id) => { const s = motionSlots[id]; return `<figure class="bifrost-motion" data-tile="${id}" style="--frame-width:${s.width};--frame-ratio:${s.width} / ${s.height};background:${s.background}">${still(slug, id)}</figure>`; };
  return `<section class="bifrost-gallery" aria-label="Bifrost motion gallery"><div class="bifrost-gallery-rows">${motionLayout.map((cols) =>
    `<div class="bifrost-gallery-row">${cols.map((stack) => `<div class="bifrost-gallery-column">${stack.map(frame).join('')}</div>`).join('')}</div>`).join('')}</div></section>`;
}

export function galleryShell(slug) {
  const p = PROJECTS[slug];
  return p ? (p.id === 'beam' ? beamShell(slug) : p.id === 'bifrost' ? bifrostShell(slug) : null) : null;
}

// ---------------------------------------------------------------- the tiles' stills
// Each tile's t = 0 frame at its size on the page (tools/project-covers.mjs: public/projects/<slug>/tiles-<G>/<key>.webp,
// G the gallery's width they were made at (the window's less its 4vw sides), listed in public/projects/tiles.json). The shell shows them, so the open's
// picture of the page (painted from the shell) reveals the real-looking gallery, and the page it lands on is the same;
// each live tile then mounts over its still and hides it once drawn (island.jsx). The set made nearest above this
// window's gallery width is used. Loaded only for a project about to open: its first row (what the open's picture
// shows) when its card is the one at rest in the middle or hovered, the rest when it opens.
let tileSets = null;
const tilesReady = fetch('/projects/tiles.json').then((r) => (r.ok ? r.json() : {})).then((j) => { tileSets = j || {}; }, () => { tileSets = {}; });
const decoded = new Map();                          // src -> its decoded Image
function stillSrc(slug, key) {
  const t = tileSets && tileSets[slug]; if (!t || !t.keys.includes(String(key))) return null;
  const need = Math.round(window.innerWidth * 0.92),   // (the gallery: the page's 4vw sides)
     w = t.widths.find((x) => x >= need) || t.widths[t.widths.length - 1];
  return `/projects/${slug}/tiles-${w}/${key}.webp`;
}
// (2x: its own size is half its pixels, laid at the figure's top left unscaled, so its pixels meet the live tile's)
function still(slug, key) { const src = stillSrc(slug, key); return src ? `<img class="pw-still" alt="" src="${src}" srcset="${src} 2x">` : ''; }
export const stillImage = (src) => decoded.get(src) || null;
// a page rendered before tiles.json arrived (opened from its link): its stills put in once it has (under a tile
// already mounted there, which then needs none: hidden)
export function addStills(gallery, slug) {
  if (!gallery || !PROJECTS[slug]) return;
  tilesReady.then(() => {
    if (!gallery.isConnected) return;
    for (const f of gallery.querySelectorAll('figure[data-tile]')) {
      if (f.querySelector(':scope > .pw-still')) continue;
      const src = stillSrc(slug, f.dataset.tile); if (!src) continue;
      const im = document.createElement('img'); im.className = 'pw-still'; im.alt = ''; im.src = src; im.srcset = `${src} 2x`;
      const host = f.querySelector(':scope > .pw-host');
      if (host) { im.style.visibility = 'hidden'; f.insertBefore(im, host); } else f.appendChild(im);
    }
  });
}
// first: only the tiles of the first row (the ones an open's picture can show)
export function preloadStills(slug, { first = false } = {}) {
  const p = PROJECTS[slug]; if (!p) return Promise.resolve();
  return tilesReady.then(() => {
    const t = tileSets[slug]; if (!t) return;
    const keys = first ? t.keys.slice(0, 2) : t.keys;
    return Promise.all(keys.map((k) => {
      const src = stillSrc(slug, k); if (!src || decoded.has(src)) return null;
      const im = new Image(); im.src = src;
      return im.decode().then(() => { decoded.set(src, im); }, () => {});
    }));
  });
}

// the island (React, and the project's gallery, cover and tile chunks): warmed when a real project's card is hovered,
// focused or clicked (project-detail.js), so it is fetched and parsed before its open lands; mounted only then
let island = null;
export const loadIsland = () => (island ||= import('./island.jsx'));
export function warm(slug) {
  const p = PROJECTS[slug]; if (!p || !p.cover) return Promise.resolve(null);
  preloadStills(slug);
  return loadIsland().then((m) => { m.prefetchTiles(p.id); return m.loadParts(p.id).then((parts) => ({ m, parts })); });
}

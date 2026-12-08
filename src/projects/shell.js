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
import { almanacVisuals, almanacProject } from './almanac/almanacData';
import './almanac/almanac.css';
import { aveaVisuals, aveaProject } from './avea/aveaData';
import './avea/avea.css';
import { ovidVisuals, ovidProject } from './ovid/ovidData';
import './ovid/ovid.css';
import { floralVisuals, floralProject } from './floral/floralData';
import './gallery.css';

// cover: the coded cover's design frame (Figma px), shown whole in its box (contained), centred, on whole device pixels, its
// panel colour around it (as the Personal Website's cover box shows it): the
// card's still (public/projects/<slug>/cover.webp, its t = 0 frame) and the live cover are placed the same way
// Beam's story page (fahmi's Figma 322:5, Nov 24): its facts told as four lines, one screen each, beside their own
// visuals; then the rest of the visuals scattered, a caption under each (04 and 07 are not in his design). Sizes and
// places are his, in px of a 1440 px wide window (scaled with it); line widths in px.
const BEAM_STORY = {
  beats: [
    { kind: 'right', tiles: [1], w: 973, lw: 235, line: 'Made in 2026, while Beam\nwas turning into a real product.' },
    { kind: 'left', tiles: [2], w: 919, lw: 280, line: 'It needed two things at once, the product itself\nand a website to explain it.' },
    { kind: 'under', tiles: [3], w: 888, lw: 310, line: 'I designed the product, then built the front end myself,\nso the design and the code stayed one thing.' },
    { kind: 'pair', tiles: [5, 6], w: 656, lw: 360, line: 'By the end it was a product UI, a design system\nto hold it together, and a responsive website, all shipped.' },
  ],
  rows: [[[8, 120, 814]], [[9, 58, 425], [10, 495, 888]], [[11, 664, 656]], [[12, 120, 656]], [[13, 120, 965]], [[14, 499, 821]]],
  captions: { 1: 'The workflow problem', 2: 'Secrets that travel', 3: 'The workspace demo', 5: 'The footer key visual', 6: 'Files on demand',
    8: 'App icons', 9: 'Folders in the forge', 10: 'File browser', 11: 'Choosing a plan', 12: 'Switching to Pro', 13: 'The account menu', 14: 'Upload in motion' },
  next: { slug: 'selected-02', title: 'Bifrost' },
};
// Bifrost's story page (fahmi's pick, Figma 338:5, Nov 24): Beam's shape, its four facts beside four of its motions,
// then the rest scattered with a caption each; the ring at the end opens Beam (the two stories loop). Tiles are its
// motion ids (bifrostMotions.ts); sizes in px of a 1440 px wide window.
const BIFROST_STORY = {
  beats: [
    { kind: 'right', tiles: ['motion-02'], w: 973, lw: 260, line: 'Made in 2025, for an open-source AI gateway\nthat teams run in production.' },
    { kind: 'left', tiles: ['motion-05'], w: 919, lw: 290, line: 'AI infrastructure is mostly invisible,\nso the website had to make it something you can see.' },
    { kind: 'under', tiles: ['motion-03'], w: 1200, lw: 330, line: 'I designed the site, then built it in Framer myself,\nso the motion made it to the live site intact.' },
    { kind: 'pair', tiles: ['motion-09', 'motion-11'], w: 656, lw: 360, line: 'By the end it was a full website design,\nresponsive on every screen, and live in Framer.' },
  ],
  rows: [[['motion-01', 120, 814]], [['motion-06', 58, 425], ['motion-07', 495, 692]], [['motion-08', 664, 656]],
    [['motion-10', 120, 425], ['motion-12', 665, 656]], [['motion-04', 120, 821]], [['motion-13', 355, 965]]],
  captions: { 'motion-02': 'Hero in motion', 'motion-05': 'Features', 'motion-03': 'The hero’s background', 'motion-09': 'Feature cards',
    'motion-11': 'Drop-in SDK', 'motion-01': 'The benchmark', 'motion-06': 'A vertical banner', 'motion-07': 'Built for enterprise',
    'motion-08': 'Governance', 'motion-10': 'Architecture layers', 'motion-12': 'Binary wave', 'motion-04': 'Social carousel', 'motion-13': 'Guardrails' },
  next: { slug: 'selected-03', title: 'Almanac Market' },
};
// Almanac Market's story page (fahmi's Portfolio v1.0 372:1102 and the words of "Almanac · story v2" 379:13635, Nov 25):
// Beam's shape, its four facts beside the product's markets, sign-up money and leaderboard, then six more screens.
// Tiles are its visual ids (almanac/almanacData.ts); sizes in px of a 1440 px wide window. The ring opens Beam (the
// three stories loop: Beam, Bifrost, Almanac).
const ALMANAC_STORY = {
  beats: [
    { kind: 'right', tiles: ['1'], w: 973, lw: 235, line: 'Made in 2026, as Almanac got ready for its first launch.' },
    { kind: 'left', tiles: ['2'], w: 919, lw: 280, line: 'Prediction markets all look alike, so it needed its own face while\nstill feeling familiar to traders.' },
    { kind: 'under', tiles: ['3'], w: 1320, lw: 310, line: 'I designed the product, from the market floor\nto the leaderboard, so every screen felt like one place.' },
    { kind: 'pair', tiles: ['5', '6'], w: 656, lw: 360, line: 'By the end it was a product UI and a design system\nto hold it together, from markets to rewards.' },
  ],
  rows: [[['8', 120, 814]], [['9', 58, 425], ['10', 495, 888]], [['11', 664, 656]], [['12', 120, 656]], [['13', 238, 965]]],
  captions: { 1: 'The market floor', 2: 'Questions about tomorrow', 3: 'Sports, futures and finance', 5: 'Funding in one step', 6: 'The weekly leaderboard',
    8: 'Invite and earn', 9: 'Profit over time', 10: 'One market, every outcome', 11: 'Quiet by default', 12: "A trader's profile", 13: 'Odds at a glance' },
  next: { slug: 'selected-04', title: 'Avea' },
};
// Avea's story page (fahmi's Portfolio v1.0 381:135117 and the words of "Avea · story v2" 404:15727, Nov 25): Beam's
// shape, its four facts beside the deck's market and partner slides, three pages of the website and the billboard and
// poster (a pair of two widths: ws), then five more pieces. Tiles are its visual ids (avea/aveaData.ts); sizes in px of
// a 1440 px wide window. The ring opens Beam (the four stories loop: Beam, Bifrost, Almanac, Avea).
const AVEA_STORY = {
  beats: [
    { kind: 'right', tiles: ['1'], w: 973, lw: 280, line: 'Avea was getting ready to meet investors\nand its first customers.' },
    { kind: 'left', tiles: ['2'], w: 919, lw: 300, line: 'Robot infrastructure is hard to picture,\nso every page had to make one complex idea feel simple.' },
    { kind: 'under', tiles: ['3'], w: 1320, lw: 340, line: 'I designed the pitch deck, the website\nand the VR interface operators use to take over a robot.' },
    { kind: 'pair', tiles: ['5', '6'], ws: [852, 456], lw: 360, line: 'By the end it was a pitch deck, a website\nand a VR interface, all speaking one language.' },
  ],
  rows: [[['8', 120, 814]], [['9', 58, 425], ['10', 495, 888]], [['11', 313, 814]]],
  captions: { 1: 'Sizing the market', 2: 'Building with design partners', 3: 'Three pages of the website', 5: 'One control layer, on the street',
    6: 'A poster in Avea blue', 8: 'Where teams get in touch', 9: 'A label for every robot', 10: 'Teleoperation out of the box', 11: 'The foundation of physical AI' },
  next: { slug: 'selected-01', title: 'Beam' },
};

// Ovid's story page (fahmi, Dec 8: his neo-classical data concept, Recent Work 01, his words): the shape of the others,
// its four lines beside the ledger, the chat, the Continue reading card and the Take Flight poster, then the collection
// icons. Tiles are its visual ids (ovid/ovidData.ts). No next or previous ring: it is Recent Work (fahmi, Dec 8).
const OVID_STORY = {
  beats: [
    { kind: 'right', tiles: ['1'], w: 973, lw: 270, line: 'Browse old data milestones from\nthe ledger, the timeline or the collections' },
    { kind: 'left', tiles: ['2'], w: 620, lw: 200, line: 'Ask Ovid anything and it\nanswers from the archive' },
    { kind: 'under', tiles: ['3'], w: 1200, lw: 320, line: 'The hardest part was combining the neo-classic look\nbut still easy to use and easy to understand' },
    { kind: 'right', tiles: ['4'], w: 919, lw: 300, line: 'Web app, marketing assets and motion,\nhope it finds the right people who want to use it' },
  ],
  rows: [[['5', 238, 965]]],
  captions: {},   // (fahmi, Dec 8: no text under the pictures)
};
const OVID = { id: 'ovid', cover: [836, 627], panel: '#dfe7f1', ...ovidProject,
  description: ['Ovid is a data website in a neo-classical style, just my own visual exploration'],
  story: OVID_STORY };
// Floral's story page (fahmi, Dec 8: his AI agent dashboard with the glass flower, Recent Work 02, his words): the
// flower opening as the cover, then three lines beside the Performance page, the AI Insights card and the app window.
// No next or previous ring (Recent Work, as Ovid). (No full stop at a line's end: fahmi, Dec 8)
const FLORAL_STORY = {
  beats: [
    { kind: 'right', tiles: ['1'], w: 973, lw: 200, line: 'The numbers keep rolling and\nthe chart moves day by day' },
    { kind: 'left', tiles: ['2'], w: 860, lw: 220, line: 'UI, motion and code all made by me' },
    { kind: 'under', tiles: ['3'], w: 1200, lw: 300, line: 'The hardest part was making the flower move\nlike it’s alive, simple things deserve detail too' },
  ],
  rows: [],
  captions: {},   // (fahmi, Dec 8: no text under the pictures)
};
const FLORAL = { id: 'floral', cover: [836, 627], panel: '#241e1e', ...floralProject,
  description: ['Floral is a performance dashboard for an AI agent, an exploration concept'],
  story: FLORAL_STORY };

const PROJECTS = {
  'selected-01': { id: 'beam', cover: [806, 706], panel: '#fafafa', ...beamProject,
    // the room card's preview (fahmi's Figma 299:859): a few lines (a line break where his frame breaks it) and the tags
    preview: { text: 'Beam is a shared workspace that keeps files and context available\nacross laptops, cloud environments, CI, sandboxes, and AI agents.',
      tags: ['Product UI', 'Design System', 'Website', 'Responsive Design', 'Implementation'] },
    story: BEAM_STORY },
  'selected-02': { id: 'bifrost', cover: [806, 706], panel: '#00281e', ...bifrostProject,
    preview: { text: 'Bifrost is an open-source enterprise AI gateway built to help teams run AI workloads with reliability, governance, and scale.',
      tags: ['Website Design', 'Responsive Design', 'Framer Implementation'] },
    story: BIFROST_STORY },
  // the Personal Website's other selected projects (data/portfolio.ts, in its order): a title, a category and a cover
  // image there (public/projects/<slug>/cover.webp, copied from its selected-projects/<name>/cover.webp), no page yet
  // (fahmi, Nov 25: Almanac Market is the third selected project, with its own story page; Lasting Learn takes its old
  // place, 06: their card covers were swapped with it)
  'selected-03': { id: 'almanac', cover: [836, 627], panel: '#000000', ...almanacProject,
    description: ['Almanac is a prediction market where people trade on what happens next, in crypto, sports, finance and politics.',
      'The sharpest traders climb a weekly leaderboard and earn rewards\non top of their profits.'],
    preview: { text: 'A prediction market where people trade on what happens next,\nwith a weekly leaderboard for the sharpest traders.',
      tags: ['Product UI', 'Design System', 'Web App'] },
    story: ALMANAC_STORY },
  // (fahmi, Nov 25: Avea is the fourth selected project, with its own story page; TalentPluto takes its old place, 05:
  // their card covers were swapped with it)
  'selected-04': { id: 'avea', cover: [836, 627], panel: '#ffffff', ...aveaProject,
    description: ['Avea builds the operations layer for robots out in the real world. When a robot gets stuck, a remote operator steps in and gets it moving again.',
      'Every session is recorded as data, so robotics teams can train the next generation of their robots.'],
    preview: { text: 'The operations layer for robots in the real world, told through a pitch deck, a website and the brand around them.',
      tags: ['Pitch deck', 'Website', 'VR design'] },
    story: AVEA_STORY },
  'selected-05': { id: 'talentpluto', title: 'TalentPluto', category: 'Website Design + Implementation' },
  'selected-06': { id: 'lasting-learn', title: 'Lasting Learn', category: 'Web App Design' },
  'selected-07': { id: 'eden-ai', title: 'Eden AI', category: 'Website Design + Implementation' },
  'selected-08': { id: 'tika-security', title: 'Tika Security', category: '' },   // (its site still has a placeholder description)
  'recent-01': OVID,   // (Dec 8: the Recent projects with a page; the same objects in RECENT, for their labels)
  'recent-02': FLORAL,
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
  'recent-01': OVID,   // (fahmi, Dec 8: Ovid first, with its own story page; the seven below moved down one)
  'recent-02': FLORAL,   // (fahmi, Dec 8: Floral after Ovid, with its own story page)
  'recent-03': { id: 'space-signal', title: 'Space Signal Scan', category: 'Modal 10/26' },   // (fahmi, Dec 8: three newer pieces after Floral, live as Compai: recent/extra.tsx)
  'recent-04': { id: 'liquid-nav', title: 'Liquid Navigation', category: 'Tab component 10/26' },
  'recent-05': { id: 'atelier', title: 'Atelier', category: '3D object 11/26' },
  'recent-06': { id: 'compai', title: 'Compai', category: 'Product Design' },   // (the seven below moved down three)
  'recent-07': { id: 'finova', title: 'Finova', category: 'Mobile App' },
  'recent-08': { id: 'nutrisync', title: 'Nutrisync', category: 'Brand, Mobile App' },
  'recent-09': { id: 'team-security', title: 'Team Security', category: 'Brand Identity' },
  'recent-10': { id: 'agent-walkthrough', title: 'Agent Walkthrough', category: 'Product Design' },
  'recent-11': { id: 'career-agent', title: 'Career Agent', category: 'Landing Page' },
  'recent-12': { id: 'velocity', title: 'Velocity', category: 'Web App' },
};
// (fahmi, Dec 2, his Figma 822:992) a Recent card's label over its picture: the name, the category and its number of the real
// ones (01/07), or (soon): project-swap.js
{ const real = Object.values(RECENT).filter((r) => !r.soon), two = (n) => String(n).padStart(2, '0'); real.forEach((r, i) => { r.no = `${two(i + 1)}/${two(real.length)}`; }); }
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

// one Bifrost motion's slot, as bifrostShell draws it
function motionFig(slug, id) {
  const s = motionSlots[id];
  return `<figure class="bifrost-motion" data-tile="${id}" style="--frame-width:${s.width};--frame-ratio:${s.width} / ${s.height};background:${s.background}">${still(slug, id)}</figure>`;
}
function bifrostShell(slug) {
  const frame = (id) => motionFig(slug, id);
  return `<section class="bifrost-gallery" aria-label="Bifrost motion gallery"><div class="bifrost-gallery-rows">${motionLayout.map((cols) =>
    `<div class="bifrost-gallery-row">${cols.map((stack) => `<div class="bifrost-gallery-column">${stack.map(frame).join('')}</div>`).join('')}</div>`).join('')}</div></section>`;
}

// one Almanac visual's slot (as almanac/AlmanacGallery.tsx draws its figure)
function almanacFig(slug, v) {
  return `<figure class="almanac-visual" data-tile="${v.id}" style="--r:${v.width} / ${v.height};background:${v.background}">${still(slug, v.id)}</figure>`;
}
// one Avea visual's slot (as avea/AveaGallery.tsx draws its figure)
function aveaFig(slug, v) {
  return `<figure class="avea-visual" data-tile="${v.id}" style="--r:${v.width} / ${v.height};background:${v.background}">${still(slug, v.id)}</figure>`;
}
// one Beam visual's slot, as beamShell draws it
function beamFig(slug, v) {
  const p = v.preview;
  const pv = p ? `<div class="beam-visual-preview" style="left:${pct(p.x, v.width)};top:${pct(p.y, v.height)};width:${pct(p.width, v.width)};height:${pct(p.height, v.height)};background:${p.background}"></div>` : '';
  return `<figure class="beam-visual${v.dark ? ' beam-visual--dark' : ''}" data-tile="${v.id}" style="--visual-ratio:${v.width} / ${v.height}">${pv}${still(slug, v.id)}</figure>`;
}
const escT = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a story page's visuals and lines (project-detail.js lays the page round them): one beat per fact, then the rows.
// Each visual keeps its slot (figure[data-tile]), so island.jsx mounts its live tile there as in the grid.
export function storyShell(slug) {
  const p = PROJECTS[slug], s = p && p.story; if (!s) return null;
  // a visual's slot and proportions: Beam's by its number (beamVisuals), Bifrost's by its motion id (motionSlots)
  const vis = (id) => {
    if (p.id === 'beam') { const v = beamVisuals.find((x) => x.id === id); return v && { r: v.width / v.height, fig: beamFig(slug, v) }; }
    if (p.id === 'bifrost') { const m = motionSlots[id]; return m && { r: m.width / m.height, fig: motionFig(slug, id) }; }
    if (p.id === 'almanac') { const v = almanacVisuals.find((x) => x.id === id); return v && { r: v.width / v.height, fig: almanacFig(slug, v) }; }
    if (p.id === 'avea') { const v = aveaVisuals.find((x) => x.id === id); return v && { r: v.width / v.height, fig: aveaFig(slug, v) }; }
    if (p.id === 'floral') { const v = floralVisuals.find((x) => x.id === id); return v && { r: v.width / v.height, fig: `<figure class="media-visual" data-tile="${v.id}" style="--r:${v.width} / ${v.height}">${still(slug, v.id)}</figure>` }; }
    if (p.id === 'ovid') { const v = ovidVisuals.find((x) => x.id === id); return v && { r: v.width / v.height, fig: `<figure class="media-visual" data-tile="${v.id}" style="--r:${v.width} / ${v.height}">${still(slug, v.id)}</figure>` }; }
    return null;
  };
  const item = (id, w, ml) => {
    const v = vis(id); if (!v) return '';
    return `<div class="ps-item" style="--w:${w};--r:${v.r.toFixed(4)}${ml != null ? `;--ml:${ml}` : ''}">${v.fig}${s.captions[id] ? `<p class="ps-cap">${escT(s.captions[id])}</p>` : ''}</div>`;
  };
  const beats = s.beats.map((b) => {
    const line = `<p class="ps-line" style="--lw:${b.lw}px">${escT(b.line)}</p>`, figs = b.tiles.map((id, i) => item(id, b.ws ? b.ws[i] : b.w)).join('');
    const body = b.kind === 'right' ? `${figs}<div class="ps-col">${line}</div>` : b.kind === 'left' ? `<div class="ps-col">${line}</div>${figs}`
      : b.kind === 'under' ? `${line}${figs}` : `${line}<div class="ps-two">${figs}</div>`;   // (fahmi, Nov 25: an 'under' beat's line opens it, above its visual: never just under the caption before)
    return `<div class="ps-beat ps-${b.kind}">${body}</div>`;
  }).join('');
  const rows = s.rows.map((r) => { let end = 0; return `<div class="ps-row">${r.map(([id, x, w]) => { const ml = x - end; end = x + w; return item(id, w, ml); }).join('')}</div>`; }).join('');
  return `<div class="ps-beats">${beats}</div><div class="ps-rows">${rows}</div>`;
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
const tilesReady = fetch('/projects/tiles.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).then((j) => { tileSets = j || {}; }, () => { tileSets = {}; });
const decoded = new Map();                          // src -> its decoded Image
function stillSrc(slug, key) {
  const t = tileSets && tileSets[slug]; if (!t || !t.keys.includes(String(key))) return null;
  const need = Math.round(window.innerWidth * 0.92),   // (the gallery: the page's 4vw sides)
     w = t.widths.find((x) => x >= need) || t.widths[t.widths.length - 1];
  return `/projects/${slug}/tiles-${w}/${key}.webp`;
}
// (2x: its own size is half its pixels, laid at the figure's top left unscaled, so its pixels meet the live tile's)
// (Dec 3, fahmi: phones load a project's pictures only for an open) a story page never shows its stills (display: none,
// project-detail.js): phones do not load them. The <img> stays, empty: island.jsx holds a tile's clocks by it
const noStills = (slug) => !!(PROJECTS[slug] && PROJECTS[slug].story) && window.matchMedia('(hover: none)').matches && Math.min(window.innerWidth, window.innerHeight) < 600;
function still(slug, key) { const src = stillSrc(slug, key); return src && noStills(slug) ? '<img class="pw-still" alt="">' : src ? `<img class="pw-still" alt="" src="${src}" srcset="${src} 2x">` : ''; }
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
      const im = document.createElement('img'); im.className = 'pw-still'; im.alt = ''; if (!noStills(slug)) { im.src = src; im.srcset = `${src} 2x`; }
      const host = f.querySelector(':scope > .pw-host');
      if (host) { im.style.visibility = 'hidden'; f.insertBefore(im, host); } else f.appendChild(im);
    }
  });
}
// first: only the tiles of the first row (the ones an open's picture can show)
export function preloadStills(slug, { first = false } = {}) {
  const p = PROJECTS[slug]; if (!p || noStills(slug)) return Promise.resolve();
  return tilesReady.then(() => {
    const t = tileSets[slug]; if (!t) return;
    const keys = first ? t.keys.slice(0, 2) : t.keys;
    return Promise.all(keys.map((k) => {
      const src = stillSrc(slug, k); if (!src || decoded.has(src)) return null;
      const im = new Image(); pendingStills.add(im); im.src = src;
      return im.decode().then(() => { decoded.set(src, im); }, () => {}).finally(() => pendingStills.delete(im));
    }));
  });
}
// (phones, 26 Nov) the hero's hand-off to About (greek-hero.js) stops the stills still coming, so the page's own request
// is not queued behind them on a slow link; asked again on the next preloadStills (they are not in `decoded`)
const pendingStills = new Set();
window.addEventListener('hero:handoff-leave', () => { for (const im of pendingStills) im.src = ''; pendingStills.clear(); });

// the island (React, and the project's gallery, cover and tile chunks): warmed when a real project's card is hovered,
// focused or clicked (project-detail.js), so it is fetched and parsed before its open lands; mounted only then
let island = null;
export const loadIsland = () => (island ||= import('./island.jsx'));
export function warm(slug) {
  const p = PROJECTS[slug]; if (!p || !p.cover) return Promise.resolve(null);
  preloadStills(slug);
  return loadIsland().then((m) => { m.prefetchTiles(p.id); return m.loadParts(p.id).then((parts) => ({ m, parts })); });
}

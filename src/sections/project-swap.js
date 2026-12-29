// Section: the projects in the dark room (scroll 11). Behind the Greek hero: the room's stone wall with its two ruined
// columns at the window's edges (src/sections/room-columns.js), the game-style nav (src/sections/game-nav.js), and one
// column of project cards, scrolled with the page. The cards are drawn in WebGL (src/sections/project-list.js), bending
// away near the window's top and bottom, and open each project's detail page (src/sections/project-detail.js) with a
// stretch out of the card. The nav's two tabs swap the set in place: "Selected Project" (the first) and "Recent Work";
// the outgoing cards slide out sideways and the incoming ones slide in from the other side, card by card (40 ms apart,
// 0.45 s in all), with no fade; Recent comes in from the right, Selected from the left.
//
// Scrolling: the room is position: sticky (top 0) in a track 3 window heights taller than it, so it stays pinned while
// the burn opens onto it and then scrolls on through the cards. The nav drops in once the burn's edge has cleared the
// whole window (clearP below) and rises back out above it.
//
// The contract with the hero (src/sections/greek-hero.js): show(on), setColour(rgb), progress(p) and noBurn() (the still image).
import { createGameNav } from './game-nav.js';
import { createProjectDetail } from './project-detail.js';
import { createProjectList } from './project-list.js';
import { createLiteList } from './lite-list.js';
import { createRoomColumns } from './room-columns.js';
import { heroGate } from '../core/hero-gate.js';
import { preloaderGone } from '../core/load-progress.js';
import { TEST, REDUCED_MOTION, heroScreens } from '../core/hero-core.js';
import { projectInfo, hasPage, RECENT_COUNT } from '../projects/shell.js';
import { pathOf, slugHere } from '../core/project-path.js';
import { openPicture, openStoryCover, closeStoryCover } from './visual-zoom.js';

const SETS = [['selected', 'Selected Project', 'selected-project'], ['recent', 'Recent Work', 'recent-work']];
// (Selected: Beam and Bifrost only for now (fahmi, Nov 24); the other 6 of the Personal Website's 8 stay in shell.js)
const COUNT = { selected: 4, recent: RECENT_COUNT }, MAX = Math.max(...Object.values(COUNT));
const ROOM = '#1d1b18';
// the room's wall behind everything: the same bake as the column halves' wall (tools/make_hero.py COLUMN=room with
// nothing carved, the room-v5 recipe), made to tile in x (its wrap cross-faded over 600 px), shown at the halves' scale
// (100vh tall, repeated across) so the grain matches at any window size. It shows under the halves while they load,
// in the gap between them on wide windows, and on phones. Until it loads (and if it fails) the plain colour shows.
const ROOM_STONE = '/room-v5/wall.jpg';
// one card per row, as wide as the space between the two columns where they sit pinned to the window's edges allows
// (32 px clear of each column's outermost leaf: from the room-v5 bake's mask, public/room-v5/col-*.json: lo / hi as
// shares of a half, each half 100vh tall and 3452 / 2400 as wide), and short enough that a whole 4:3 card fits under
// the nav ((100vh - 220) / 0.75); at most 1200. 14 px between the cards. On phones the width less 24 px a side.
const HALF_ASPECT = 3452 / 2400, LEFT_HI = 0.199, RIGHT_LO = 0.719, CARD_GAP = 14, COL_CLEAR = 32, CARD_MAX = 1200;
// the CTA column's darkening towards the window's sides (cta-balloon-wall.js: roundD = mix(.55, 1, smoothstep(.25, 1,
// cos th)) at the angle th the column shows at each x: camera 12 radii away, 65 deg at the edges of a window max(w, 1.4 h)
// wide), as a black gradient (alpha 1 - roundD) across the window
function shadeSides(w, h) {
  const camD = 12, e = 65 * Math.PI / 180, camF = (camD - Math.cos(e)) / Math.sin(e), S = Math.max(w, 1.4 * h) / 2;
  const sm = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const al = [];
  for (let i = 0; i <= 10; i++) {
    const s = (i / 10) * (w / 2) / (S * camF);
    let lo = 0, hi = Math.acos(1 / camD);                // (sin th / (camD - cos th) rises up to the silhouette)
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (Math.sin(m) / (camD - Math.cos(m)) < s) lo = m; else hi = m; }
    al.push(1 - (0.55 + 0.45 * sm(0.25, 1, Math.cos(lo))));
  }
  const stop = (a, x) => `rgba(0, 0, 0, ${a.toFixed(3)}) ${x.toFixed(2)}%`;
  return `linear-gradient(90deg, ${[...al.map((a, i) => stop(a, 50 - i * 5)).reverse(), ...al.slice(1).map((a, i) => stop(a, 55 + i * 5))].join(', ')})`;
}
export function cardWidth(vw, vh) {
  if (vw < 700) return vw - 48;
  const w = vh * HALF_ASPECT, free = (vw - w + RIGHT_LO * w) - LEFT_HI * w;
  return Math.max(320, Math.min(CARD_MAX, free - 2 * COL_CLEAR, (vh - 220) / 0.75));
}
const SLIDE_MS = 250, STAGGER_MS = 40;            // per card, and between cards: 0.25 + 5 x 0.04 = 0.45 s in all
// The gallery wall (fahmi, ref 14.44.53): each project one picture and one line of text, placed across the space between
// the two columns at composed spots (fixed, not random), in two sizes, about two to a screen. A pattern of 8 (Selected's
// count), by index: s the size (L or S), x where in the free width (0 its left end .. 1 its right end), t the text
// beside the picture (left / right, where there is room) or below it. WALL_GAP: window heights from one picture (or the
// text under it) to the next. Phones: one column, the text below.
const WALL = [{ s: 'L', x: 0, t: 'below' }, { s: 'S', x: 1, t: 'left' }, { s: 'L', x: 1, t: 'below' }, { s: 'S', x: 0.14, t: 'right' },
  { s: 'S', x: 0.6, t: 'below' }, { s: 'L', x: 0, t: 'right' }, { s: 'S', x: 1, t: 'below' }, { s: 'L', x: 0.35, t: 'below' }];
const WALL_GAP = [0.11, 0.15, 0.09, 0.13, 0.12, 0.10, 0.14, 0.11], TEXT_W = 240, TEXT_GAP = 40, TEXT_BELOW = 18;
// Selected (fahmi's Figma 299:473 v2, at 1440 x 900): one screen each, between 200 px edges (his guides). Beam: a
// 700 x 450 picture at the left edge, its preview under it (558 px wide); Beam itself (the first card only) in the
// middle of the window instead (fahmi, Nov 26 01:39 "first project at the center of the screen", 01:41 "just for that
// beam, dont change the other"), its preview from the picture's left edge. Bifrost, 11% of a window into its screen: a
// 600 x 400 picture at the right edge, its preview 48 px to its left (300 px wide), the text's foot on the picture's foot
// (where the window has room for it, 16 px to spare; else under it, at the left edge). Other windows: the edges scale
// with the width, the pictures with the smaller of width and height; the type stays. Phones: as the wall (one column).
const SEL = [{ w: 700, h: 450, t: 'below', tw: 558, off: 0, at: 'left' }, { w: 600, h: 400, t: 'left', tw: 300, off: 0.11, at: 'right' }];
const SEL_GAP = 48, SEL_EDGE = 200;
// Recent Work (fahmi, Dec 2, his Figma 822:992 "grid v2", at 1440): two columns of w px, gap between them, row between the
// rows, centred, its first label top px down the room; the label (label px tall, its type the same at every width) and gapT
// over each picture. All but the type scales with the window. Phones: one column, the usual 16 px a side.
const REC = { w: 343, h: 300, gap: 196, row: 80, top: 144, minTop: 96, label: 38, gapT: 12, end: 64, phoneRow: 56 };

// The burn's p at which its edge has left the window entirely, by the window's shape (it depends on how far the
// corners are from the centre). Measured in the browser for scroll 11 (corner sparkles off, the wall zooming to
// 94% and never cut): the first p (steps of 0.01) with no wall, edge or spark pixel left at three moments of the
// edge's wander, at 390x844, 800x800, 1280x720, 1280x653 (2560x1306) and 1280x540: 0.76, 0.79, 0.83, 0.84, 0.86.
// The table adds 0.01; between its rows it is interpolated, beyond them clamped.
const CLEAR = [[0.46, 0.77], [1.0, 0.80], [1.78, 0.84], [1.96, 0.85], [2.37, 0.87]];   // [width / height, p]
// Below this p nothing of the nav can show: the wall covers it, and where the hole is open, burn7's white glare
// fills the hole fully opaque (bwash7 = 1 for p <= 0.42). So the nav can be put away silently there. The hole's
// edge first reaches the nav's box at p 0.56 at every measured shape (390x844 ... 1280x540), but from 0.42 to 0.62
// the glare in it is only partly opaque, so the reset waits for 0.42, less 0.02.
const TOUCH = [[0.46, 0.40], [2.37, 0.40]];   // [width / height, p]
const byAspect = (table, aspect) => {
  if (aspect <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [a0, p0] = table[i - 1], [a1, p1] = table[i];
    if (aspect <= a1) return p0 + (p1 - p0) * (aspect - a0) / (a1 - a0);
  }
  return table[table.length - 1][1];
};
export const clearP = (aspect) => byAspect(CLEAR, aspect);
export const touchP = (aspect) => byAspect(TOUCH, aspect);

// Recent Work is the Personal Website's recent projects (shell.js RECENT). Only the projects with a page (Beam, Bifrost)
// open; the others don't (no open, default cursor, out of the Tab order, "coming soon" to screen readers). (fahmi,
// Dec 2) Recent Work looks like Selected: full-colour covers, Selected's layout and its line + tags. A little of the room's dark wall after the last card, then the
// contact section's column rises out of it (cta-wall.js).
// lite (Dec 4, phones: home.js): the cards as plain pictures (lite-list.js), not in WebGL; the hero's
// WebGL sleeps while the room is on screen and the contact wall's while it is far (one WebGL scene at a time)
export function createProjectSwap({ lite = false } = {}) {
  const openable = (key, n) => hasPage(`${key}-${String(n).padStart(2, '0')}`);
  const style = document.createElement('style');
  style.textContent = `
  /* the hero's overflow-x: hidden on html and body stops position: sticky; clip cuts the same overflow without it */
  :root, html body { overflow-x: clip; }
  #room-track { position: relative; z-index: 1; visibility: hidden; }
  #room-track.rm-on { visibility: visible; }
  #room { position: sticky; top: 0; background: ${ROOM} repeat-x fixed center top / auto 100vh; overflow: hidden;   /* fixed: the wall at its baked scale, still behind the cards */
    --cw: 560px; --gap: ${CARD_GAP}px; }
  #room-spacer { height: 300vh; }
  #room .cta-host { height: 100vh; height: 100svh; min-height: 520px; }   /* (the contact section's place, its own size (project-cta.js #pcta): its code comes later, nothing moves) */
  #room .cta-host.in { height: auto; min-height: 0; }
  @font-face { font-family: 'Geist'; src: url(/fonts/v1/Geist-Regular.woff2) format('woff2'); font-weight: 400; font-style: normal; font-display: block; }   /* (the room's own: it came with the contact section's code) */
  /* (fahmi, Dec 1 22:06 WIB: "I like the bg color from CTA and the texture please update the showcase project bg") the
     room's stone in the contact section's light (cta-balloon-wall.js at rest: the same stone at the same scale, x 0.5),
     darker towards the sides as the CTA's column turns away there (--rs-sides: shadeSides()) and under the CTA's
     vignette; over the stone and the columns, under the cards */
  #room .room-shade { position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background: radial-gradient(ellipse 71.01% 71% at 50% 50%, rgba(8, 7, 6, 0) 0%, rgba(8, 7, 6, 0) 60%, rgba(8, 7, 6, 0.45) 100%),
      var(--rs-sides, linear-gradient(transparent, transparent)), rgba(0, 0, 0, 0.5); }
  #room-panel { display: grid; padding-top: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); padding-bottom: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); }
  #room .set { grid-area: 1 / 1; display: grid; grid-template-columns: 100%; justify-items: start; align-content: start; gap: 0; }
  /* (fahmi, Nov 26, phones: a screen of empty dark after the last card; Dec 2, every width: Recent's 7 screens left 3 empty
     ones under Selected's 4) the set not shown takes no height: each tab is as long as its own cards */
  #room .set[hidden] { display: grid; visibility: hidden; height: 0; }
  #room .card { display: block; color: inherit; text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #room .card { position: relative; width: var(--w, var(--cw)); margin: var(--mt, 0px) 0 var(--mb, 0px) var(--x, 0px); aspect-ratio: 4 / 3; box-sizing: border-box; border: 1.5px solid rgba(255, 255, 255, 0.14); }
  #room .card:hover, #room .card:focus-visible { border-color: rgba(255, 255, 255, 0.3); outline: none; }
  #room-panel.gl-on .card { border-color: transparent; aspect-ratio: auto; height: var(--h, var(--ch)); }   /* drawn in WebGL (project-list.js): the project's cover; the boxes stay for layout and input */
  #room-panel.gl-on { padding-top: var(--ptop, var(--htop)); }
  #room-panel.gl-on .card span { color: transparent; }
  /* the gallery wall (fahmi, ref 14.44.53): one line of text a project in one type (the site's serif), beside its
     picture toward the open space or under it (placeCards); drawn out of the card's own smoke (project-list.js),
     transparent here */
  #room .card.pl-locked { cursor: default; }
  #room .card.pl-pic { cursor: pointer; }   /* (Recent: its cover opens full screen) */
  #room-panel.gl-on { padding-bottom: 6vh; }   /* (fahmi: a little of the same dark wall before the pillar rises) */
  #room .card .cx { position: absolute; top: auto; right: auto; bottom: auto; left: auto; transform: none; width: var(--tw, ${TEXT_W}px); display: block; pointer-events: none; text-align: left; }
  #room .card .cx .ct { position: static; display: block; transform: none; }
  #room .card .ct-title { font: 400 20px/26px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; color: rgba(232, 228, 222, 0.88); }
  /* (Selected: fahmi's Figma 299:859) the preview's lines, then its tags as small dark pills */
  #room .card .cx .ct-desc { font: 400 16px/1.4 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.02em; color: rgba(255, 255, 255, 0.88); white-space: pre-line; }
  #room .card .cx .ct-tags { position: static; display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  #room .card .cx .ct-tag { padding: 0 4px; font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; text-transform: uppercase; white-space: nowrap; color: rgba(255, 255, 255, 0.64); background: rgba(0, 0, 0, 0.4); }
  #room .card.t-below .cx { left: 0; top: calc(100% + ${TEXT_BELOW}px); }
  #room .card.t-left .cx { right: calc(100% + var(--tg, ${TEXT_GAP}px)); bottom: 0; }
  #room .card.t-right .cx { left: calc(100% + var(--tg, ${TEXT_GAP}px)); top: 0; }
  /* (Recent: REC) its label over the picture: the name, then the category and the number */
  #room .card.t-above { border-width: 0; }   /* (its edge is in the picture) */
  #room .card.t-above .cx { left: 0; bottom: calc(100% + ${REC.gapT}px); width: 100%; height: ${REC.label}px; font-family: 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; text-transform: uppercase; white-space: nowrap; }
  #room .card .cx .ct-name { width: max-content; font: 400 16px/19.2px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; color: rgba(232, 228, 222, 0.88); }
  #room .card .cx .ct-name[data-lock] { padding-right: 18px; }   /* (the lock's place: drawn with the name, project-list.js) */
  #room .card .cx .cr { position: static; display: flex; justify-content: space-between; margin-top: 2px; }
  #room .card .cx .ct-dim { font: 400 12px/16.8px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; color: rgba(232, 228, 222, 0.56); }
  #room-panel.gl-on .card .ct { color: transparent; }
  #room-panel.gl-on .card .ct-tag { background: transparent; }   /* (drawn in WebGL, the pill with its text) */
  #room .card span { position: absolute; left: 14px; bottom: 12px; font: 400 11px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.28); }
  @media (max-width: 699px) {
    #room .card .cx { width: 100%; }
    #room .card .ct-title { font-size: 17px; line-height: 23px; }
    #room .card .cx .ct-desc { white-space: normal; }
    /* (fahmi, Nov 26) the wall after the last card's text is the cards' own gap (placeCards: its --mb) */
    #room-panel.gl-on { padding-bottom: 0; }
  }
`;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';

  const track = document.createElement('div'); track.id = 'room-track';
  // placeholder cards: an outline and a faint name, so the two sets can be told apart until the real cards come
  const set = ([key, label, id], i) => `<div class="set set-${key}" data-key="${key}"${i ? ' hidden' : ''}>`
    + Array.from({ length: COUNT[key] }, (_, k) => { const n = String(k + 1).padStart(2, '0'); const info = projectInfo(`${key}-${n}`), title = info ? info.title : `${label} ${n}`, sub = info ? info.category || '' : '', line = sub ? `${title} — ${sub}` : title;
      const pv = info && info.preview, txt = key === 'recent' && info ? `<span class="ct ct-name"${info.soon ? ' data-lock' : ''}>${title}</span><span class="cr"><span class="ct ct-dim">${sub}</span><span class="ct ct-dim">${info.soon ? '(soon)' : info.no}</span></span>`
        : pv ? `<span class="ct ct-desc">${pv.text}</span><span class="ct-tags">${pv.tags.map((t) => `<span class="ct ct-tag">${t}</span>`).join('')}</span>`
        : `<span class="ct ct-title">${line}</span>`;   // (Selected: the preview and tags)
      if (key === 'recent' && info && !info.soon && !openable(key, k + 1)) return `<a class="card pl-locked pl-pic" data-n="${k + 1}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="${title}${sub ? ', ' + sub : ''}, open full screen"><span>${label} · ${n}</span>`
        + `<span class="cx" aria-hidden="true">${txt}</span></a>`;
      if (!openable(key, k + 1)) return `<a class="card pl-locked" data-n="${k + 1}" role="group" aria-label="${title}${sub ? ', ' + sub : ''}${key === 'recent' && info && !info.soon ? '' : ' (coming soon)'}"><span>${label} · ${n}</span>`
        + `<span class="cx" aria-hidden="true">${txt}</span></a>`;
      return `<a class="card" href="${pathOf(`${key}-${n}`) || `#project/${key}-${n}`}" data-n="${k + 1}"><span>${label} · ${n}</span>`
        + `<span class="cx">${txt}</span></a>`; }).join('') + '</div>';
  track.innerHTML = `<div id="room"><div id="room-panel" role="tabpanel" aria-labelledby="tab-${SETS[0][2]}">${SETS.map(set).join('')}</div></div><div id="room-spacer"></div>`;
  document.body.appendChild(track);
  const panel = track.querySelector('#room-panel');
  const setEl = Object.fromEntries(SETS.map(([key]) => [key, track.querySelector('.set-' + key)]));
  const burnEnd = () => heroScreens() * window.innerHeight;   // (Dec 4: phones 2 screens)
  const spacerFit = () => { const sp = track.querySelector('#room-spacer'); if (sp) sp.style.height = heroScreens() === 3 ? '' : heroScreens() * 100 + 'vh'; };
  spacerFit(); window.addEventListener('resize', spacerFit);

  let active = SETS[0][0], anims = [];
  // fahmi's sketch (as shares of the window at 2048 x 1056): the card 44.8% wide at 2.08 : 1, centred, 4.9% of the
  // height between cards; the open page's image 15% bigger about the card-size spot's centre (top 29.1% at the card's
  // size), the gallery 8.2% of the height below it (79.1% before the 15%).
  // Phones: the full width less 16 px a side. Whole px, so the card and the page's image land on the same pixels.
  // the wall: each card's size, place and text side (WALL), in the space between the columns where they sit pinned to
  // the window's edges (32 px clear of their leaves, as cardWidth); under 360 px of it, the window less 24 px a side.
  // Large: 40% of the window's width (at most 74% of the space, and the window's height); small: 27% (at most half the
  // space); both the cards' 2.08 : 1 made 20% taller. Whole px. Text under a card pushes the next card down by its height.
  const placeCards = (vw, vh) => {
    const phone = vw < 700, w0 = vh * HALF_ASPECT;
    let zl = LEFT_HI * w0 + COL_CLEAR, zr = vw - w0 + RIGHT_LO * w0 - COL_CLEAR;
    if (zr - zl < 360) { zl = 24; zr = vw - 24; }
    const Z = zr - zl, L = Math.round(Math.min(0.40 * vw, 0.74 * Z, 0.95 * vh)), S = Math.round(Math.min(0.27 * vw, 0.5 * Z));
    for (const [key] of SETS) {
      let below = 0;
      if (key === 'recent') {                         // (REC: two columns, phones one; y the previous card's foot)
        const s = vw / 1440, w = phone ? vw - 32 : Math.round(REC.w * s), h = Math.round(w * REC.h / REC.w), gap = Math.round(REC.gap * s), row = phone ? REC.phoneRow * (lite ? 2 : 1) : Math.round(REC.row * s);
        const x0 = phone ? 16 : Math.round((vw - 2 * w - gap) / 2), head = REC.label + REC.gapT, pad = parseFloat(document.documentElement.style.getPropertyValue('--ptop')) || 0;
        const first = Math.max(REC.minTop, Math.round(REC.top * s)) + head - pad;
        setEl[key].style.marginTop = first + 'px';        // (on the set, not its first card: a grid row can't be less than nothing)
        let y = 0;
        [...setEl[key].children].forEach((c, i) => {
          const col = phone ? 0 : i % 2, line = phone ? i : Math.floor(i / 2), top = line * (h + row + head), st = c.style;
          c.classList.remove('t-below', 't-left', 't-right'); c.classList.add('t-above');
          st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px'); st.setProperty('--x', x0 + col * (w + gap) + 'px');
          st.setProperty('--mt', (top - y) + 'px'); st.setProperty('--mb', '0px'); y = top + h;
        });
        const last = setEl[key].lastElementChild; if (last) last.style.setProperty('--mb', (phone ? REC.phoneRow : Math.round(REC.end * s)) + 'px');
        continue;
      }
      if (!phone) {                                   // (Selected: SEL, one screen each; y the previous card's foot)
        const m = Math.round(SEL_EDGE * vw / 1440), s = Math.min(vw / 1440, vh / 900);
        let y = 0;
        [...setEl[key].children].forEach((c, i) => {
          const P = i === 0 ? { ...SEL[0], at: 'centre' } : SEL[i % SEL.length], w = Math.round(P.w * s), h = Math.round(P.h * s), top = Math.round((i + P.off) * vh);
          const at = P.at === 'right' ? vw - m - w : P.at === 'centre' ? Math.round((vw - w) / 2) : m, t = P.t !== 'below' && at - SEL_GAP - P.tw >= 16 ? P.t : 'below';
          c.classList.remove('t-below', 't-left', 't-right'); c.classList.add('t-' + t);
          const st = c.style; st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px');
          st.setProperty('--x', (t === 'below' && P.at !== 'centre' ? m : at) + 'px');
          st.setProperty('--tw', (t === 'below' ? Math.min(558, w) : P.tw) + 'px'); st.setProperty('--tg', SEL_GAP + 'px');
          st.setProperty('--mt', (top - y) + 'px'); st.setProperty('--mb', '0px'); y = top + h;
        });
        const last = setEl[key].lastElementChild;     // (the last card's screen, to its end)
        if (last) last.style.setProperty('--mb', Math.max(0, setEl[key].children.length * vh - y) + 'px');
        continue;
      }
      // (perf, 26 Nov) every card's size and side written first, then the texts' heights read in one layout, then the
      // gaps: the same values as writing and reading card by card, without a forced layout per card
      const kids = [...setEl[key].children], ts = [];
      kids.forEach((c, i) => {
        const P = WALL[i % WALL.length], w = phone ? vw - 32 : P.s === 'L' ? L : S, h = Math.round(w / 2.08 * 1.2);
        const t = phone || (P.t !== 'below' && Z - w < TEXT_W + TEXT_GAP + 20) ? 'below' : P.t;
        const free = Z - w - (t === 'below' ? 0 : TEXT_W + TEXT_GAP);
        const x = phone ? 16 : Math.round(zl + (t === 'left' ? TEXT_W + TEXT_GAP : 0) + P.x * Math.max(0, free));
        c.classList.remove('t-below', 't-left', 't-right'); c.classList.add('t-' + t);
        const st = c.style; st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px'); st.setProperty('--x', x + 'px');
        const st2 = c.style; st2.removeProperty('--tw'); st2.removeProperty('--tg');   // (back from Selected's own: phones)
        ts.push(t);
      });
      const belows = kids.map((c, i) => { const cx = c.querySelector('.cx'); return ts[i] === 'below' && cx ? TEXT_BELOW + cx.offsetHeight : 0; });
      kids.forEach((c, i) => {
        c.style.setProperty('--mt', (i ? belows[i - 1] + Math.round((phone ? (lite ? 0.16 : 0.08) : WALL_GAP[(i - 1) % WALL.length]) * vh) : 0) + 'px');   // (Dec 4 12:55 WIB, fahmi on phones: "more spacing like 2x, now too close")
      });
      if (kids.length) below = belows[kids.length - 1] + (phone ? Math.round(0.08 * vh) : 0);   // (phones: the cards' gap after it, then the contact section)
      const last = setEl[key].lastElementChild; if (last) last.style.setProperty('--mb', below + 'px');   // (the last card's text)
    }
  };
  const sizeCards = () => {
    const vw = window.innerWidth, vh = window.innerHeight, el = track.querySelector('#room'), root = document.documentElement.style;
    let cw = vw < 700 ? vw - 32 : Math.round(0.448 * vw); if ((vw - cw) % 2) cw -= 1;
    // the cards: the sketch's 2.08 : 1, made 20% taller (fahmi's ask), the cover showing more of its top and bottom
    const ch = Math.round(cw / 2.08 * 1.2), htop = Math.round(0.291 * vh);
    // (--cw, --ch: the sketch's card, kept for the open page's image; the wall's cards have their own sizes, placeCards)
    for (const t of [el.style, root]) { t.setProperty('--cw', cw + 'px'); t.setProperty('--ch', ch + 'px'); }
    // the open page's image: 15% wider than the card about the same centre, and 4 : 3 (as the other project images), so
    // the cover shows more of its top and bottom than the card's crop; the gallery moves down by the extra height,
    // keeping its gap below the image
    let bw = Math.min(vw, Math.round(cw * 1.15)); if ((vw - bw) % 2) bw -= 1;   // (phones: at most the full width)
    const bh = Math.round(bw * 3 / 4), btop = Math.round(htop + ch / 2 - bh / 2);
    root.setProperty('--htop', htop + 'px'); root.setProperty('--bw', bw + 'px'); root.setProperty('--bh', bh + 'px'); root.setProperty('--btop', btop + 'px');
    // (the gallery where it was before the cards grew: the cover's centre moved down by half the extra height)
    const ch0 = Math.round(cw / 2.08);
    root.setProperty('--hgap', Math.max(16, Math.round(0.791 * vh - htop - ch0 / 2 - ch / 2)) + 'px');
    placeCards(vw, vh);
    // (fahmi, Nov 25) the showcase's first card arrives in the middle of the window: the panel's top pad centres it
    const first = track.querySelector('#room .set .card'), h0 = first ? parseFloat(first.style.getPropertyValue('--h')) || ch : ch;
    root.setProperty('--ptop', Math.max(24, Math.round((vh - h0) / 2)) + 'px');
  };
  sizeCards();
  window.addEventListener('resize', sizeCards);                 // (before the columns' own resize: they read the cards)
  const roomEl = track.querySelector('#room');
  // the contact section after the last card (both tabs): its place now, its code and then its column's wall on
  // cta.load() (home.js: once the visitor scrolls or it is near; Lighthouse, Dec 2)
  const ctaHost = document.createElement('div'); ctaHost.className = 'cta-host'; roomEl.appendChild(ctaHost);
  let ctaAsked = null;
  const cta = {
    el: ctaHost, bg: null,
    load() {
      if (!ctaAsked) ctaAsked = import('./project-cta.js').then(({ createProjectCta, loadCtaWall }) => {
        const c = createProjectCta({ parent: ctaHost }); ctaHost.classList.add('in');
        cta.el = c.el; cta.bg = c.bg;
        return loadCtaWall(c, lite ? { sleep: true } : undefined);
      }).catch((e) => console.warn('contact section:', e));
      return ctaAsked;
    },
  };
  const nav = createGameNav({ tabs: SETS, panelId: 'room-panel', onSelect: (key) => select(key) });
  // the two ruined columns at the window's edges (src/sections/room-columns.js): they rise with the nav
  const columns = createRoomColumns({ room: roomEl, cards: panel });
  // (fahmi, Dec 2) on Recent the columns step out: its grid on the bare stone (the room's own wall is right behind their
  // canvas, so they fade into it, no seam; their hover rests meanwhile)
  const stepOut = (out, animate) => {
    columns.canvas.style.transition = animate ? 'opacity .4s ease' : 'none'; columns.canvas.style.opacity = out ? '0' : '';
    if (columns.pause) columns.pause(out);
  };
  // the CTA's light on the room's stone (fahmi, Dec 1): one fixed layer, right after the columns' canvas (under the cards)
  const shade = document.createElement('div'); shade.className = 'room-shade'; shade.setAttribute('aria-hidden', 'true');
  roomEl.insertBefore(shade, roomEl.querySelector('#room-panel'));
  const sizeShade = () => shade.style.setProperty('--rs-sides', shadeSides(window.innerWidth, window.innerHeight));
  sizeShade(); window.addEventListener('resize', sizeShade);
  // (the black under the contact section as it arrives is its own: project-cta.js .cta-dark, right before it in the room)
  // a project's detail page (src/sections/project-detail.js); it opens with a stretch out of its card
  // (fahmi, Dec 8) when the Recent covers may load (project-detail.js `later`): the Recent tab under the pointer, focused or
  // touched, the showcase scrolled half in, a link straight to it, or (not on phones) Home all loaded and the browser idle
  const recentWanted = new Promise((go) => {
    let done = false;
    const want = (why) => { if (done) return; done = true; off(); go(); };
    const onTab = (e) => { if (e.target && e.target.closest && e.target.closest("#tab-recent-work")) want("tab " + e.type); };
    const onScroll = () => { const e = burnEnd(); if (e > 0 && window.scrollY > 0 && window.scrollY >= e * 0.5) want("scroll"); };
    const EV = ['pointerover', 'pointerdown', 'touchstart', 'focusin'];
    const off = () => { for (const t of EV) document.removeEventListener(t, onTab, true); window.removeEventListener('scroll', onScroll); };
    for (const t of EV) document.addEventListener(t, onTab, { capture: true, passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    if (location.hash === '#recent-work' || /^recent-/.test(slugHere() || '')) { want("hash"); return; }
    onScroll();
    if (!lite && window.innerWidth >= 700) {
      const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }));
      const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 300);
      Promise.all([heroGate, loaded, preloaderGone]).then(() => idle(() => want("idle")));   // (Dec 16: not while the preloader counts)
    }
  });
  const detail = createProjectDetail({
    later: recentWanted,
    sets: SETS, count: (key) => COUNT[key], wall: ROOM_STONE, reducedMotion: REDUCED_MOTION,
    onOpen: () => columns.pause && columns.pause(true),
    onClose: (p) => {
      if (columns.pause) columns.pause(active === 'recent');
      if (window.scrollY < burnEnd() - 1) { select(p.key, { scroll: false, animate: false }); window.scrollTo(0, burnEnd()); }   // opened from its link: land in the room
    },
  });
  const cardOf = (p) => setEl[p.key] && setEl[p.key].children[p.n - 1];
  // the cards drawn in WebGL, bending as they scroll, and the stretchy open and close (src/sections/project-list.js)
  const list = (lite ? createLiteList : createProjectList)({
    room: roomEl, reducedMotion: REDUCED_MOTION, later: recentWanted,
    // the cards' scroll effect and hover water once the burn's hole has cleared the window (fahmi, Dec 8: scrolled a
    // little back up past the room's top, the cards still showed whole but no longer answered the pointer)
    active: () => window.scrollY >= Math.min(clearP(window.innerWidth / window.innerHeight) * burnEnd(), burnEnd() - 1),
    cards: () => SETS.flatMap(([key]) => (setEl[key].hidden ? [] : [...setEl[key].children].map((el, i) => ({ el, key, n: i + 1 })))),
    onOpenStart: (p) => detail.begin(p),
    onLanded: (p) => detail.show(p),
  });
  // the close lands on the card of the project open now (it may be another one than was clicked: next / previous,
  // fahmi Nov 25): its card brought to the middle of the window first, under the page, so the move lands on it there
  detail.setHandOff((p, hide) => {
    const card = cardOf(p);
    if (card && window.scrollY < burnEnd() - 1) { select(p.key, { scroll: false, animate: false }); window.scrollTo({ top: burnEnd(), behavior: 'instant' }); }   // (opened from its link: the room under it first)
    if (card) {
      const r = card.getBoundingClientRect(), y = Math.max(burnEnd(), Math.round(window.scrollY + r.top + r.height / 2 - window.innerHeight / 2));
      if (Math.abs(y - window.scrollY) > 1) window.scrollTo({ top: y, behavior: 'instant' });
    }
    if (card && storyCard(p)) { closeStory(p, card, hide); return; }
    list.close(p, card, hide);
  });
  // (fahmi, Dec 8: "like other recent work, we need to achieve consistency") Ovid's and Floral's cards (Recent Work with
  // a story page) open and close the way the other Recent cards do (visual-zoom.js: the dark ink, the picture flying),
  // not the Selected pages' smoke; it lands on the story page's cover box, the page taking over under it
  const storyCard = (p) => p.key === 'recent' && detail.isStory(p) && !REDUCED_MOTION;
  const liftCard = (card) => (on) => { if (list.ready) list.lift(on ? card : null); else card.style.visibility = on ? 'hidden' : ''; };
  const STILLS = [717, 1485, 1672, 2005];   // (their cover-<W>.webp, covers.json)
  const storyStill = (p, w) => { const need = w * Math.min(window.devicePixelRatio || 1, 2); return `/projects/${p.slug}/cover-${STILLS.find((x) => x >= need) || STILLS[STILLS.length - 1]}.webp`; };
  const storyBox = (p) => () => { const b = detail.coverBox(p); return { x: Math.round((document.documentElement.clientWidth - b.w) / 2), y: b.top, w: b.w, h: b.h }; };
  let storyBusy = false;
  function openStory(p, card) {
    if (storyBusy || list.busy) return;
    storyBusy = true;
    detail.begin(p);
    const b = storyBox(p)();
    openStoryCover({ el: card, src: storyStill(p, b.w), box: storyBox(p), hide: liftCard(card), landed: () => detail.show(p) })
      .then((ok) => { storyBusy = false; if (!ok) detail.show(p); }, () => { storyBusy = false; detail.show(p); });
  }
  function closeStory(p, card, hidePage) {
    const pd = detail.el, b = storyBox(p)();
    const go = () => closeStoryCover({ el: card, src: storyStill(p, b.w), box: storyBox(p), hide: liftCard(card), hidePage })
      .then((ok) => { if (!ok) hidePage(); }, () => hidePage());
    if (pd.scrollTop > 1) {                               // (scrolled: back to the cover first, as the Selected pages' close)
      pd.scrollTo({ top: 0, behavior: 'smooth' });
      const t0 = performance.now(), wait = () => { if (pd.scrollTop <= 1 || performance.now() - t0 > 900) { pd.scrollTop = 0; go(); } else requestAnimationFrame(wait); };
      requestAnimationFrame(wait);
    } else go();
  }
  // (the text under a card sets the next one's place: placed again once the serif has loaded)
  if (document.fonts) document.fonts.load("19px 'GFS Neohellenic'").then(() => { sizeCards(); if (columns.relayout) columns.relayout(); if (list.ready) list.draw(); }, () => {});
  const prep = (e) => { const card = e.target.closest && e.target.closest('.card'); if (card && !card.classList.contains('pl-locked')) list.prepare(detail.project(card.parentElement.dataset.key, +card.dataset.n)); };
  panel.addEventListener('pointerover', prep); panel.addEventListener('focusin', prep);   // the page's picture, made ahead
  panel.addEventListener('click', (e) => {
    const card = e.target.closest('.card'); if (!card || card.classList.contains('pl-locked') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const p = detail.project(card.parentElement.dataset.key, +card.dataset.n);
    if (storyCard(p)) { openStory(p, card); return; }
    list.open(p, card);
  });
  let warmSoon = null;
  // (fahmi, Dec 3 "go") a Recent card opens its cover full screen, as a story page's visual (visual-zoom.js): only a real
  // click or tap (the pointer and the page still since it went down), not while the tabs switch. The soon card stays shut
  let down = null;
  panel.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, s: window.scrollY }; }, { passive: true });
  const openPic = (card) => {
    if (list.busy || wearDone || phoneA < 1 || anims.length) return;
    const slug = `${card.parentElement.dataset.key}-${String(card.dataset.n).padStart(2, '0')}`, info = projectInfo(slug);
    openPicture({ el: card, src: `/projects/${slug}/cover.webp`, alt: info ? info.title : '', hide: (on) => { if (list.ready) list.lift(on ? card : null); else card.style.visibility = on ? 'hidden' : ''; } });
  };
  panel.addEventListener('click', (e) => {
    const card = e.target.closest('.pl-pic'); if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (e.detail && down && (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || Math.abs(window.scrollY - down.s) > 4)) return;
    openPic(card);
  });
  panel.addEventListener('keydown', (e) => { const card = (e.key === 'Enter' || e.key === ' ') && e.target.closest('.pl-pic'); if (card) { e.preventDefault(); openPic(card); } });
  function loadList() {                                   // after the columns' maps (so the two never load together) and the stone
    const t0 = performance.now();
    const wait = () => {
      const c = columns.state;
      if (c.loaded || c.failed || c.skipped || performance.now() - t0 > 12000) {   // (skipped: no columns in this window)
        detail.wallReady.then(() => { panel.classList.add('gl-on'); if (!list.load(detail)) panel.classList.remove('gl-on'); else { if (columns.relayout) columns.relayout(); if (warmSoon) warmSoon(); } });
      }
      else setTimeout(wait, 250);
    };
    wait();
  }

  // (recent) the other tab's covers near the card in view, made ahead in idle time (one per idle moment) once the
  // scroll rests in the room, so the tab swap has no picture to resample and upload in its first frame
  {
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 100);
    let restT = 0;
    const warmOther = () => {
      if (!list.ready || window.scrollY < burnEnd() - 1) return;
      const other = SETS.map(([k]) => k).find((k) => k !== active), mid = window.innerHeight / 2;
      let at = 1, best = Infinity;                                    // (the card nearest the window's middle)
      [...setEl[active].children].forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < best) { best = d; at = i + 1; } });
      const todo = [at, at + 1, at - 1, at + 2].filter((n) => n >= 1 && n <= COUNT[other]);
      const next = () => { const n = todo.shift(); if (n === undefined) return; idle(() => { const c = setEl[other].children[n - 1]; if (c) list.warm(other, n, c.offsetWidth, c.offsetHeight); next(); }); };
      next();
    };
    window.addEventListener('scroll', () => { clearTimeout(restT); restT = setTimeout(warmOther, 300); }, { passive: true });
    warmSoon = () => { clearTimeout(restT); restT = setTimeout(warmOther, 300); };   // (Dec 3: also once the cards are in, if the scroll had stopped before)
  }

  // phones (fahmi, Dec 2 22:59 WIB: "switching selected project to recent work not smooth"): no slide, where the two sets
  // crossed over each other full width while the page scrolled up. The set on screen fades out, the page goes to the
  // room's top while nothing shows, then the other comes up PHONE.y px and in. A tap midway starts from where it is.
  const PHONE = { out: 160, in: 320, y: 24 };
  // (fahmi, Dec 3, his plan's last place: "good, continue") the cards wear away in running circles and the other set's come in
  // through them (tab-crumble.js), each card inside its own picture, all together (WEAR.apart s at most), instead of the
  // slide; s. Phones: in their two steps, out then in (WEAR.pOut, WEAR.pIn), the page's jump still while nothing shows.
  // No WebGL: the slide and the fade as they were
  const WEAR = { out: 0.36, inAt: 0.18, in: 0.44, apart: 0.08, pOut: 0.24, pIn: 0.36, dust: 1.2 };
  const c01 = (x) => Math.min(1, Math.max(0, x)), late = (i) => WEAR.apart * ((i * 0.618) % 1);
  let wearRaf = 0, wearDone = null;
  function wearStop() { cancelAnimationFrame(wearRaf); wearRaf = 0; list.dustStop(); for (const [k] of SETS) list.wear(k, null); const f = wearDone; wearDone = null; if (f) f(); }
  function wearSwap(from, key, done) {
    const t0 = performance.now(), y0 = window.scrollY, all = WEAR.inAt + WEAR.in + WEAR.apart, end = WEAR.out + WEAR.apart + WEAR.dust; let t = 0;
    const step = (now) => {
      t = Math.max(0, (now - t0) / 1000);
      if (t < all) {
        list.wear(from, { isIn: false, t, at: (i) => c01((t - late(i)) / WEAR.out) });
        list.wear(key, { isIn: true, t, at: (i) => c01((t - WEAR.inAt - late(i)) / WEAR.in) });
      } else if (wearDone) { for (const [k] of SETS) list.wear(k, null); wearDone = null; done(); }
      list.dustAt(t, window.scrollY - y0); list.draw();
      if (t < end) wearRaf = requestAnimationFrame(step); else { wearRaf = 0; list.dustStop(); }
    };
    wearDone = done; list.wearDust(from, WEAR.out, late); step(t0);
  }
  let shownSet = SETS[0][0], phoneA = 1, phoneY = 0, phoneRaf = 0;
  let phoneIn = false, phoneT = 0;                       // (the set on screen came in through the circles; their clock)
  const putSet = (k, a, y, isIn = false) => {
    phoneA = a; phoneY = y; phoneIn = isIn; setEl[k].style.opacity = a < 1 ? a : '';
    if (list.ready) { list.setIn(k, 1, y); list.wear(k, a < 1 ? { isIn, t: phoneT, at: () => (isIn ? a : 1 - a) } : null); } else list.setIn(k, a, y);
  };
  function phoneStop(key) { cancelAnimationFrame(phoneRaf); phoneRaf = 0; for (const [k] of SETS) putSet(k, 1, 0); shownSet = key; }
  function phoneSwap(key, scroll) {
    cancelAnimationFrame(phoneRaf);
    const a0 = phoneA, y0 = phoneY, in0 = phoneIn && a0 < 1, t0 = performance.now(), W = list.ready; let t1 = 0;
    const OUT = W ? WEAR.pOut * 1000 : PHONE.out, IN = W ? WEAR.pIn * 1000 : PHONE.in;
    if (W) { if (a0 === 1) list.wearDust(shownSet, WEAR.pOut); else list.dustStop(); }
    const step = (now) => {
      phoneT = Math.max(0, (now - t0) / 1000); if (W) list.dustAt(phoneT, 0);
      if (!t1) {
        const q = Math.min(1, Math.max(0, (now - t0) / OUT));
        putSet(shownSet, a0 * (1 - (W ? q : q * q * (3 - 2 * q))), y0, in0);
        if (q === 1) {
          putSet(shownSet, 1, 0); for (const [k] of SETS) setEl[k].hidden = k !== key;
          shownSet = key; putSet(key, 0, PHONE.y, true); t1 = now;
          if (scroll && Math.abs(window.scrollY - burnEnd()) > 1) window.scrollTo({ top: burnEnd(), behavior: 'instant' });
        }
      } else {
        const q = Math.min(1, Math.max(0, (now - t1) / IN)), e = 1 - Math.pow(1 - q, 3);
        putSet(key, W ? q : e, PHONE.y * (1 - e), true);
        if (q === 1 && !(W && phoneT < WEAR.pOut + WEAR.dust)) { phoneRaf = 0; if (W) list.dustStop(); list.draw(); return; }
      }
      list.draw();
      phoneRaf = requestAnimationFrame(step);
    };
    phoneRaf = requestAnimationFrame(step);
  }
  function select(key, { scroll = true, animate = !REDUCED_MOTION } = {}) {
    if (key === active) return;
    const from = active, dir = SETS.findIndex(([k]) => k === key) > SETS.findIndex(([k]) => k === from) ? 1 : -1;
    active = key;
    nav.setActive(key);
    stepOut(key === 'recent', animate);
    const id = SETS.find(([k]) => k === key)[2];
    panel.setAttribute('aria-labelledby', 'tab-' + id);
    if (!slugHere()) history.replaceState(null, '', '#' + id);   // (not over a project page's own address)
    wearStop();
    for (const a of anims) a.finish();
    anims = [];
    const out = setEl[from], inn = setEl[key];
    if (animate && window.innerWidth < 700) { phoneSwap(key, scroll); return; }
    phoneStop(key);
    inn.hidden = false;
    if (animate && list.ready && !list.busy) wearSwap(from, key, () => { out.hidden = true; list.draw(); });
    else if (animate) {
      const far = window.innerWidth * 1.05;           // fully out of the window
      const go = (el, x0, x1, easing) => [...el.children].map((c, i) => c.animate(
        [{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }],
        { duration: SLIDE_MS, delay: i * STAGGER_MS, easing, fill: 'both' }));
      anims = [...go(out, 0, -dir * far, 'cubic-bezier(0.55, 0, 0.85, 0.35)'), ...go(inn, dir * far, 0, 'cubic-bezier(0.15, 0.65, 0.35, 1)')];
      list.animate(SLIDE_MS + (MAX - 1) * STAGGER_MS + 80);   // the planes follow the slide
      Promise.all(anims.map((a) => a.finished)).then(() => {
        if (active !== key) return;
        out.hidden = true;
        for (const a of anims) a.cancel();
        list.draw();                // back to no transform: nothing left running
        anims = [];
      }, () => {});
    } else out.hidden = true;
    list.draw();
    if (scroll && Math.abs(window.scrollY - burnEnd()) > 1) window.scrollTo({ top: burnEnd(), behavior: animate ? 'smooth' : 'auto' });
  }
  { const h = location.hash.slice(1), s = SETS.find(([, , id]) => id === h); if (s) select(s[0], { scroll: false, animate: false }); }

  let heroP = null, stoneAsked = false;
  const NAV_CLEAR = 12 + 36 + 12;                       // (the nav's top, its height, a gap: where the CTA starts pushing it)
  function update() {
    const p = heroP !== null ? heroP : Math.min(window.scrollY / burnEnd(), 1);
    const aspect = window.innerWidth / window.innerHeight;
    nav.show(p >= clearP(aspect));                    // the nav lives under the burn: active once the hole has cleared the window
    columns.show(p >= clearP(aspect));                // the columns rise out of the wall with it
    if (p < touchP(aspect)) { nav.reset(); columns.reset(); }   // the wall covers it again: put away silently, the next reveal plays fresh
    // (fahmi, Dec 1 22:06 WIB: "remove the top navigation when meet the CTA because its not relate") the contact section's
    // top edge pushes the nav up and off with the scroll (it belongs to the showcase), and brings it back on the way up
    const ctaTop = cta.el.getBoundingClientRect().top, dy = Math.min(0, Math.round(ctaTop - NAV_CLEAR));
    nav.el.style.transform = dy ? `translateY(${dy}px)` : '';
    const gone = dy <= -NAV_CLEAR;
    nav.el.style.visibility = gone ? 'hidden' : ''; nav.el.inert = gone;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  const api = {
    el: track.querySelector('#room'),
    show(on) { track.classList.toggle('rm-on', on); },
    progress(p) {
      if (p !== heroP) { heroP = p; update(); } if (list.setBurn) list.setBurn(p);
    },
    // (Dec 28) the hero's still image (no WebGL, a failed map) has no burn to bring the cards in: they are simply there
    noBurn() { if (list.setBurn) list.setBurn(1); },
    setColour(rgb) {                                          // the room keeps its own colour; called once the hero is ready,
      if (TEST && rgb) window.__wallRGB = rgb;                // so the stone loads now, not against the hero's maps
      if (stoneAsked) return;
      stoneAsked = true;
      columns.load();                                         // the columns' maps, now that the hero has its own
      if (!(TEST && window.__noList)) loadList();   // (tests: the room without the cards' WebGL)
      const img = new Image();
      img.onload = () => { track.querySelector('#room').style.backgroundImage = `url(${ROOM_STONE})`; };
      img.src = ROOM_STONE;
    },
    nav, columns, select, clearP, detail, list, cta, sleepHero: lite,
  };
  // a slow first visit: the hero's maps still loading must not hold the room back. Once, on the first scroll into
  // the room, start what setColour starts (a no-op once it has run); not before, so they never compete at the hero
  {
    const intoRoom = () => { if (window.scrollY >= burnEnd() - 1) { window.removeEventListener('scroll', intoRoom); api.setColour(); } };
    window.addEventListener('scroll', intoRoom, { passive: true });
  }
  if (TEST) window.__room = api;
  return api;
}

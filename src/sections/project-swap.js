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
// The contract with the hero (src/sections/greek-hero.js): show(on), setColour(rgb) and progress(p).
import { createGameNav } from './game-nav.js';
import { createProjectDetail } from './project-detail.js';
import { createProjectList } from './project-list.js';
import { createRoomColumns } from './room-columns.js';
import { createProjectCta } from './project-cta.js';
import { TEST, REDUCED_MOTION } from '../core/hero-core.js';
import { projectInfo, hasPage, RECENT_COUNT } from '../projects/shell.js';

const SETS = [['selected', 'Selected Project', 'selected-project'], ['recent', 'Recent Work', 'recent-work']];
const COUNT = { selected: 8, recent: RECENT_COUNT }, MAX = Math.max(...Object.values(COUNT));   // (Selected: the Personal Website's 8)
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
export function cardWidth(vw, vh) {
  if (vw < 700) return vw - 48;
  const w = vh * HALF_ASPECT, free = (vw - w + RIGHT_LO * w) - LEFT_HI * w;
  return Math.max(320, Math.min(CARD_MAX, free - 2 * COL_CLEAR, (vh - 220) / 0.75));
}
const SLIDE_MS = 250, STAGGER_MS = 40;            // per card, and between cards: 0.25 + 5 x 0.04 = 0.45 s in all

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
// open; the others are relics (no open, default cursor, out of the Tab order, "coming soon" to screen readers;
// project-list.js draws them as excavated relics). A little of the room's dark wall after the last card, then the
// contact section's column rises out of it (cta-wall.js).
export function createProjectSwap() {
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
  #room-panel { display: grid; padding-top: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); padding-bottom: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); }
  #room .set { grid-area: 1 / 1; display: grid; grid-template-columns: var(--cw); justify-content: center; gap: var(--gap); }
  #room .set[hidden] { display: grid; visibility: hidden; }
  #room .card { display: block; color: inherit; text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #room .card { position: relative; width: var(--cw); aspect-ratio: 4 / 3; box-sizing: border-box; border: 1.5px solid rgba(255, 255, 255, 0.14); }
  #room .card:hover, #room .card:focus-visible { border-color: rgba(255, 255, 255, 0.3); outline: none; }
  #room-panel.gl-on .card { border-color: transparent; aspect-ratio: auto; height: var(--ch); }   /* drawn in WebGL (project-list.js): the project's cover; the boxes stay for layout and input */
  #room-panel.gl-on .set { gap: var(--cgap); }
  #room-panel.gl-on { padding-top: var(--htop); padding-bottom: calc(100vh - var(--htop) - var(--ch)); }
  #room-panel.gl-on .card span { color: transparent; }
  /* one project per screen, the card centred (fahmi): its title in the space on one side and its category on the
     other, swapping sides from one project to the next (title, card, category; category, card, title; ...), each
     vertically centred on the card, 48 px from it and aligned toward it; drawn out of the card's own smoke
     (project-list.js), transparent here */
  #room .card.pl-locked { cursor: default; }
  #room-panel.gl-on { padding-bottom: 6vh; }   /* (fahmi: a little of the same dark wall before the pillar rises) */
  #room .card .ct { position: absolute; top: 50%; bottom: auto; left: auto; right: auto; transform: translateY(-50%);
    width: max(120px, calc((100vw - var(--cw)) / 2 - 48px - 5vw)); display: block; pointer-events: none; }
  #room .card .ct-title { font: 400 clamp(28px, 2.9vw, 64px)/1.1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.005em; color: rgba(232, 228, 222, 0.88); }
  #room .card .ct-sub { font: 400 13px/1.45 'Geist', system-ui, sans-serif; letter-spacing: 0.02em; color: rgba(232, 228, 222, 0.5); }
  #room .card:nth-child(odd) .ct-title, #room .card:nth-child(even) .ct-sub { right: calc(100% + 48px); text-align: right; }
  #room .card:nth-child(odd) .ct-sub, #room .card:nth-child(even) .ct-title { left: calc(100% + 48px); text-align: left; }
  #room-panel.gl-on .card .ct { color: transparent; }
  #room .card span { position: absolute; left: 14px; bottom: 12px; font: 400 11px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.28); }
  @media (max-width: 699px) {
    #room { --gap: 24px; }
    #room .card .ct { transform: none; left: 0 !important; right: auto !important; width: 100%; text-align: left !important; }
    #room .card .ct-title { top: auto; bottom: calc(100% + 14px); font-size: 26px; }
    #room .card .ct-sub { top: calc(100% + 14px); }
  }
`;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';

  const track = document.createElement('div'); track.id = 'room-track';
  // placeholder cards: an outline and a faint name, so the two sets can be told apart until the real cards come
  const set = ([key, label, id], i) => `<div class="set set-${key}" data-key="${key}"${i ? ' hidden' : ''}>`
    + Array.from({ length: COUNT[key] }, (_, k) => { const n = String(k + 1).padStart(2, '0'); const info = projectInfo(`${key}-${n}`), title = info ? info.title : `${label} ${n}`, sub = info ? info.category || '' : '';
      if (!openable(key, k + 1)) return `<a class="card pl-locked" data-n="${k + 1}" role="group" aria-label="${title}${sub ? ', ' + sub : ''} (coming soon)"><span>${label} · ${n}</span>`
        + `<span class="ct ct-title" aria-hidden="true">${title}</span>${sub ? `<span class="ct ct-sub" aria-hidden="true">${sub}</span>` : ''}</a>`;
      return `<a class="card" href="#project/${key}-${n}" data-n="${k + 1}"><span>${label} · ${n}</span>`
        + `<span class="ct ct-title">${title}</span>${sub ? `<span class="ct ct-sub">${sub}</span>` : ''}</a>`; }).join('') + '</div>';
  track.innerHTML = `<div id="room"><div id="room-panel" role="tabpanel" aria-labelledby="tab-${SETS[0][2]}">${SETS.map(set).join('')}</div></div><div id="room-spacer"></div>`;
  document.body.appendChild(track);
  const panel = track.querySelector('#room-panel');
  const setEl = Object.fromEntries(SETS.map(([key]) => [key, track.querySelector('.set-' + key)]));
  const burnEnd = () => 3 * window.innerHeight;

  let active = SETS[0][0], anims = [];
  // fahmi's sketch (as shares of the window at 2048 x 1056): the card 44.8% wide at 2.08 : 1, centred, 4.9% of the
  // height between cards; the open page's image 15% bigger about the card-size spot's centre (top 29.1% at the card's
  // size), the gallery 8.2% of the height below it (79.1% before the 15%).
  // Phones: the full width less 16 px a side. Whole px, so the card and the page's image land on the same pixels.
  const sizeCards = () => {
    const vw = window.innerWidth, vh = window.innerHeight, el = track.querySelector('#room'), root = document.documentElement.style;
    let cw = vw < 700 ? vw - 32 : Math.round(0.448 * vw); if ((vw - cw) % 2) cw -= 1;
    // the cards: the sketch's 2.08 : 1, made 20% taller (fahmi's ask), the cover showing more of its top and bottom
    const ch = Math.round(cw / 2.08 * 1.2), htop = Math.round(0.291 * vh);
    // one project per screen (fahmi): the gap is the rest of the window, so each card sits alone where the first one does
    const gap = Math.max(Math.round(0.049 * vh), vh - ch);
    for (const t of [el.style, root]) { t.setProperty('--cw', cw + 'px'); t.setProperty('--ch', ch + 'px'); }
    // the open page's image: 15% wider than the card about the same centre, and 4 : 3 (as the other project images), so
    // the cover shows more of its top and bottom than the card's crop; the gallery moves down by the extra height,
    // keeping its gap below the image
    let bw = Math.min(vw, Math.round(cw * 1.15)); if ((vw - bw) % 2) bw -= 1;   // (phones: at most the full width)
    const bh = Math.round(bw * 3 / 4), btop = Math.round(htop + ch / 2 - bh / 2);
    root.setProperty('--htop', htop + 'px'); root.setProperty('--bw', bw + 'px'); root.setProperty('--bh', bh + 'px'); root.setProperty('--btop', btop + 'px');
    // (the gallery where it was before the cards grew: the cover's centre moved down by half the extra height)
    const ch0 = Math.round(cw / 2.08);
    root.setProperty('--hgap', Math.max(16, Math.round(0.791 * vh - htop - ch0 / 2 - ch / 2)) + 'px'); el.style.setProperty('--cgap', gap + 'px');
  };
  sizeCards();
  window.addEventListener('resize', sizeCards);                 // (before the columns' own resize: they read the cards)
  const roomEl = track.querySelector('#room');
  const cta = createProjectCta({ parent: roomEl });     // the contact section after the last card (both tabs)
  const nav = createGameNav({ tabs: SETS, panelId: 'room-panel', onSelect: (key) => select(key) });
  // the two ruined columns at the window's edges (src/sections/room-columns.js): they rise with the nav
  const columns = createRoomColumns({ room: roomEl, cards: panel });
  // a project's detail page (src/sections/project-detail.js); it opens with a stretch out of its card
  const detail = createProjectDetail({
    sets: SETS, count: (key) => COUNT[key], wall: ROOM_STONE, reducedMotion: REDUCED_MOTION,
    onOpen: () => columns.pause && columns.pause(true),
    onClose: (p) => {
      if (columns.pause) columns.pause(false);
      if (window.scrollY < burnEnd() - 1) { select(p.key, { scroll: false, animate: false }); window.scrollTo(0, burnEnd()); }   // opened from its link: land in the room
    },
  });
  const cardOf = (p) => setEl[p.key] && setEl[p.key].children[p.n - 1];
  // the cards drawn in WebGL, bending as they scroll, and the stretchy open and close (src/sections/project-list.js)
  const list = createProjectList({
    room: roomEl, reducedMotion: REDUCED_MOTION,
    active: () => window.scrollY >= burnEnd() - 1,          // the cards' scroll effect only once the room has arrived
    cards: () => SETS.flatMap(([key]) => (setEl[key].hidden ? [] : [...setEl[key].children].map((el, i) => ({ el, key, n: i + 1 })))),
    onOpenStart: (p) => detail.begin(p),
    onLanded: (p) => detail.show(p),
  });
  detail.setHandOff((p, hide) => list.close(p, cardOf(p), hide));
  const prep = (e) => { const card = e.target.closest && e.target.closest('.card'); if (card && !card.classList.contains('pl-locked')) list.prepare(detail.project(card.parentElement.dataset.key, +card.dataset.n)); };
  panel.addEventListener('pointerover', prep); panel.addEventListener('focusin', prep);   // the page's picture, made ahead
  panel.addEventListener('click', (e) => {
    const card = e.target.closest('.card'); if (!card || card.classList.contains('pl-locked') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    list.open(detail.project(card.parentElement.dataset.key, +card.dataset.n), card);
  });
  function loadList() {                                   // after the columns' maps (so the two never load together) and the stone
    const t0 = performance.now();
    const wait = () => {
      const c = columns.state;
      if (c.loaded || c.failed || c.skipped || performance.now() - t0 > 12000) {   // (skipped: no columns in this window)
        detail.wallReady.then(() => { panel.classList.add('gl-on'); if (!list.load(detail)) panel.classList.remove('gl-on'); else if (columns.relayout) columns.relayout(); });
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
      const other = SETS.map(([k]) => k).find((k) => k !== active), vh = window.innerHeight;
      const at = Math.round((window.scrollY - burnEnd()) / vh) + 1;   // (one card per screen: the one in view)
      const todo = [at, at + 1, at - 1].filter((n) => n >= 1 && n <= COUNT[other]);
      const next = () => { const n = todo.shift(); if (n === undefined) return; idle(() => { list.warm(other, n); next(); }); };
      next();
    };
    window.addEventListener('scroll', () => { clearTimeout(restT); restT = setTimeout(warmOther, 300); }, { passive: true });
  }

  function select(key, { scroll = true, animate = !REDUCED_MOTION } = {}) {
    if (key === active) return;
    const from = active, dir = SETS.findIndex(([k]) => k === key) > SETS.findIndex(([k]) => k === from) ? 1 : -1;
    active = key;
    nav.setActive(key);
    const id = SETS.find(([k]) => k === key)[2];
    panel.setAttribute('aria-labelledby', 'tab-' + id);
    history.replaceState(null, '', '#' + id);
    for (const a of anims) a.finish();
    anims = [];
    const out = setEl[from], inn = setEl[key];
    inn.hidden = false;
    if (animate) {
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
  function update() {
    const p = heroP !== null ? heroP : Math.min(window.scrollY / burnEnd(), 1);
    const aspect = window.innerWidth / window.innerHeight;
    nav.show(p >= clearP(aspect));                    // the nav lives under the burn: active once the hole has cleared the window
    columns.show(p >= clearP(aspect));                // the columns rise out of the wall with it
    if (p < touchP(aspect)) { nav.reset(); columns.reset(); }   // the wall covers it again: put away silently, the next reveal plays fresh
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  const api = {
    el: track.querySelector('#room'),
    show(on) { track.classList.toggle('rm-on', on); },
    progress(p) { if (p !== heroP) { heroP = p; update(); } if (list.setBurn) list.setBurn(p); },
    setColour(rgb) {                                          // the room keeps its own colour; called once the hero is ready,
      if (TEST) window.__wallRGB = rgb;                       // so the stone loads now, not against the hero's maps
      if (stoneAsked) return;
      stoneAsked = true;
      columns.load();                                         // the columns' maps, now that the hero has its own
      if (!(TEST && window.__noList)) loadList();   // (tests: the room without the cards' WebGL)
      const img = new Image();
      img.onload = () => { track.querySelector('#room').style.backgroundImage = `url(${ROOM_STONE})`; };
      img.src = ROOM_STONE;
    },
    nav, columns, select, clearP, detail, list, cta,
  };
  if (TEST) window.__room = api;
  return api;
}

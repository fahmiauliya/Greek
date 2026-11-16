// Section: the projects in the dark room (scroll 11). Behind the Greek hero: a deep warm charcoal room (#1d1b18,
// the hero text's ink) with one set of six landscape cards, two per row, and the game-style nav
// (src/sections/game-nav.js). The nav's two tabs swap the set in place: "Selected Project" (the first) and
// "Recent Work". On a swap the outgoing cards slide out sideways and the incoming ones slide in from the other
// side, card by card (40 ms apart, 0.45 s in all), with no fade; Recent comes in from the right, Selected from
// the left. The page then goes back to the set's first row, where it sat when the burn finished.
//
// Scrolling: as in scroll 10, the room is position: sticky (top 0) in a track 3 window heights taller than it,
// so it stays pinned while the burn opens onto its first row and then scrolls on through the three rows.
// The nav drops in once the burn's edge has cleared the whole window (clearP below) and rises back out above it.
//
// The contract with the hero (src/sections/greek-hero.js): show(on), setColour(rgb) and progress(p).
import { createGameNav } from './game-nav.js';
import { TEST, REDUCED_MOTION } from '../core/hero-core.js';

const SETS = [['selected', 'Selected Project', 'selected-project'], ['recent', 'Recent Work', 'recent-work']];
const N = 6;
const ROOM = '#1d1b18';
// the room's wall: the home wall's stone recipe baked plain and dark (tools/make_hero.py room mode, 2880 x 1620 JPEG
// q82); loaded once the hero has its maps, until then (and if it fails) the plain colour shows
const ROOM_STONE = '/hero-v8/room-stone.jpg';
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

export function createProjectSwap() {
  const style = document.createElement('style');
  style.textContent = `
  /* the hero's overflow-x: hidden on html and body stops position: sticky; clip cuts the same overflow without it */
  :root, html body { overflow-x: clip; }
  #room-track { position: relative; z-index: 1; visibility: hidden; }
  #room-track.rm-on { visibility: visible; }
  #room { position: sticky; top: 0; background: ${ROOM} no-repeat fixed center top / cover; overflow: hidden;   /* fixed: the wall at its baked scale, still behind the cards */
    --cw: min(36vw, calc((100vh - 220px) / 0.75), 560px); --gap: min(3vw, 40px); }
  #room-spacer { height: 300vh; }
  #room-panel { display: grid; padding-top: calc((100vh - var(--cw) * 0.75) / 2); padding-bottom: calc((100vh - var(--cw) * 0.75) / 2); }
  #room .set { grid-area: 1 / 1; display: grid; grid-template-columns: repeat(2, var(--cw)); justify-content: center; gap: var(--gap); }
  #room .set[hidden] { display: grid; visibility: hidden; }
  #room .card { position: relative; width: var(--cw); aspect-ratio: 4 / 3; box-sizing: border-box; border: 1.5px solid rgba(255, 255, 255, 0.14); }
  #room .card span { position: absolute; left: 14px; bottom: 12px; font: 400 11px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.28); }
  @media (max-width: 699px) {
    #room { --cw: 84vw; --gap: 6vw; }
    #room .set { grid-template-columns: var(--cw); }
  }
`;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';

  const track = document.createElement('div'); track.id = 'room-track';
  // placeholder cards: an outline and a faint name, so the two sets can be told apart until the real cards come
  const set = ([key, label, id], i) => `<div class="set set-${key}" data-key="${key}"${i ? ' hidden' : ''}>`
    + Array.from({ length: N }, (_, k) => `<div class="card"><span>${label} · ${String(k + 1).padStart(2, '0')}</span></div>`).join('') + '</div>';
  track.innerHTML = `<div id="room"><div id="room-panel" role="tabpanel" aria-labelledby="tab-${SETS[0][2]}">${SETS.map(set).join('')}</div></div><div id="room-spacer"></div>`;
  document.body.appendChild(track);
  const panel = track.querySelector('#room-panel');
  const setEl = Object.fromEntries(SETS.map(([key]) => [key, track.querySelector('.set-' + key)]));
  const burnEnd = () => 3 * window.innerHeight;

  let active = SETS[0][0], anims = [];
  const nav = createGameNav({ tabs: SETS, panelId: 'room-panel', onSelect: (key) => select(key) });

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
      Promise.all(anims.map((a) => a.finished)).then(() => {
        if (active !== key) return;
        out.hidden = true;
        for (const a of anims) a.cancel();                // back to no transform: nothing left running
        anims = [];
      }, () => {});
    } else out.hidden = true;
    if (scroll && Math.abs(window.scrollY - burnEnd()) > 1) window.scrollTo({ top: burnEnd(), behavior: animate ? 'smooth' : 'auto' });
  }
  { const h = location.hash.slice(1), s = SETS.find(([, , id]) => id === h); if (s) select(s[0], { scroll: false, animate: false }); }

  let heroP = null, stoneAsked = false;
  function update() {
    const p = heroP !== null ? heroP : Math.min(window.scrollY / burnEnd(), 1);
    const aspect = window.innerWidth / window.innerHeight;
    nav.show(p >= clearP(aspect));                    // the nav lives under the burn: active once the hole has cleared the window
    if (p < touchP(aspect)) nav.reset();              // the wall covers it again: put away silently, the next reveal plays fresh
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  const api = {
    el: track.querySelector('#room'),
    show(on) { track.classList.toggle('rm-on', on); },
    progress(p) { if (p !== heroP) { heroP = p; update(); } },
    setColour(rgb) {                                          // the room keeps its own colour; called once the hero is ready,
      if (TEST) window.__wallRGB = rgb;                       // so the stone loads now, not against the hero's maps
      if (stoneAsked) return;
      stoneAsked = true;
      const img = new Image();
      img.onload = () => { track.querySelector('#room').style.backgroundImage = `url(${ROOM_STONE})`; };
      img.src = ROOM_STONE;
    },
    nav, select, clearP,
  };
  if (TEST) window.__room = api;
  return api;
}

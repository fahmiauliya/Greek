// Section: the projects (scroll 10). Behind the Greek hero: two sections of six landscape cards each, two per
// row, "Selected Project" (#selected-project) then "Recent Work" (#recent-work), with the floating nav
// (src/sections/project-nav.js) that drops in once the burn has finished.
//
// How it scrolls: the block of both sections is position: sticky (top 0) inside a track that is the block's
// height plus 3 window heights. For the first 3 window heights of scroll (the burn, p = scrollY / 3vh) the block
// stays pinned to the top of the window, so the burn opens onto its first row; after that it scrolls on as normal
// content. The pinned place and the scrolled place are the same at the hand-over, so nothing jumps, and it is a
// pure function of the scroll position, so scrolling back up reverses it exactly. The browser does the pinning
// (no script on scroll for it).
//
// The contract with the hero (src/sections/greek-hero.js): show(on), setColour(rgb) and progress(p).
import { createProjectNav } from './project-nav.js';
import { TEST } from '../core/hero-core.js';

const SECTIONS = [['selected', 'Selected Project', 'selected-project'], ['recent', 'Recent Work', 'recent-work']];
const CARDS_PER_SECTION = 6;

export function createProjects() {
  const style = document.createElement('style');
  style.textContent = `
  /* the hero sets overflow-x: hidden on html and body, which makes body a scroll box of its own and stops
     position: sticky; clip cuts the same overflow without that (the selectors outrank the hero's) */
  :root, html body { overflow-x: clip; }
  #projects-track { position: relative; z-index: 1; visibility: hidden; }
  #projects-track.pj-on { visibility: visible; }
  #projects { position: sticky; top: 0; background: var(--pj-wall, rgb(232, 230, 231));
    --cw: min(36vw, calc((100vh - 200px) / 0.75), 560px); --gap: min(3vw, 40px); }
  #projects-spacer { height: 300vh; }
  #projects section { display: grid; grid-template-columns: repeat(2, var(--cw)); justify-content: center; gap: var(--gap); }
  #selected-project { padding-top: calc((100vh - var(--cw) * 0.75) / 2); }      /* the first row, centred in the window */
  #recent-work { padding-top: calc(var(--gap) * 3); padding-bottom: calc((100vh - var(--cw) * 0.75) / 2); }
  #projects .card { width: var(--cw); aspect-ratio: 4 / 3; box-sizing: border-box; border: 1.5px solid var(--pj-line, #c9c6c0); }
  @media (max-width: 699px) {
    #projects { --cw: 84vw; --gap: 6vw; }
    #projects section { grid-template-columns: var(--cw); }
  }
`;
  document.head.appendChild(style);
  history.scrollRestoration = 'manual';

  const track = document.createElement('div'); track.id = 'projects-track';
  const cards = '<div class="card"></div>'.repeat(CARDS_PER_SECTION);
  track.innerHTML = '<div id="projects">' + SECTIONS.map(([, label, id]) =>
    `<section id="${id}" aria-label="${label}">${cards}</section>`).join('') + '</div><div id="projects-spacer"></div>';
  document.body.appendChild(track);
  const block = track.querySelector('#projects');
  const sec = Object.fromEntries(SECTIONS.map(([key, , id]) => [key, track.querySelector('#' + id)]));

  const burnEnd = () => 3 * window.innerHeight;            // the scroll position where the burn is complete
  // a section's place: the scroll position that puts its first row where the first row of Selected Project sits
  // at the hand-over (centred in the window, clear of the nav)
  const rowTop = (key) => sec[key].offsetTop + parseFloat(getComputedStyle(sec[key]).paddingTop);
  const placeOf = (key) => burnEnd() + rowTop(key) - rowTop('selected');

  const nav = createProjectNav({
    labels: { selected: ['Selected Project', 'selected-project'], recent: ['Recent Work', 'recent-work'] },
    onGo: (key) => window.scrollTo({ top: placeOf(key), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }),
  });

  // the nav: in once the burn is complete (the hero's followed p; the scroll position without the hero), and the
  // section in view lit
  let heroP = null;
  function update() {
    const p = heroP !== null ? heroP : Math.min(window.scrollY / burnEnd(), 1);
    nav.show(p >= 0.999);
    const mid = (placeOf('selected') + placeOf('recent')) / 2;
    nav.setActive(window.scrollY >= mid ? 'recent' : 'selected');
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  const api = {
    el: block,
    show(on) { track.classList.toggle('pj-on', on); },
    progress(p) { if (p !== heroP) { heroP = p; update(); } },
    setColour(rgb) {                   // the wall's colour; the card lines a little darker
      block.style.setProperty('--pj-wall', 'rgb(' + rgb.join(',') + ')');
      block.style.setProperty('--pj-line', 'rgb(' + rgb.map((v) => Math.round(v * 0.87)).join(',') + ')');
      nav.setColour(rgb);
      if (TEST) window.__wallRGB = rgb;
    },
    nav,
    placeOf,
  };
  if (TEST) window.__projects = api;
  return api;
}
